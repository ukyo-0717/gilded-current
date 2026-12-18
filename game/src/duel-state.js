import { CARDS } from './cards.js';
import { comboPreview, total } from './combos.js';
import { rng, shuffle } from './rng.js';

export function create(seed = 1, difficulty = 'Swift') {
  const random = rng(seed);
  const makeDeck = (powerShift = 0) => {
    const copies = CARDS.map((card) => ({ ...card, power: Math.max(1, card.power + powerShift) }));
    for (const suit of ['Ember', 'Tide', 'Thorn', 'Star']) {
      const source = CARDS.find((card) => card.suit === suit);
      copies.push({ ...source, power: Math.max(1, source.power + powerShift) });
    }
    return shuffle(copies, random);
  };
  const enemyShift = { Calm: 0, Swift: 1, Tempest: 3 }[difficulty] ?? 0;
  const deck = makeDeck();
  const enemyDeck = makeDeck(enemyShift);
  return {
    seed, difficulty, rand: random, turn: 1,
    ink: 4, enemyInk: 3, inkCap: 4, enemyInkCap: 3, hull: 28, enemyHull: 24,
    hand: deck.splice(0, 7), enemyHand: enemyDeck.splice(0, 7),
    deck, enemyDeck, discard: [], enemyDiscard: [],
    lanes: Array.from({ length: 3 }, () => ({ you: [], them: [] })),
    selected: null, passed: false, enemyPassed: false, done: false,
    mulligan: true, peeked: false, log: 'Choose up to three cards to exchange.',
    played: 0, bestCombo: '—', wins: 0, finalYou: 0, finalThem: 0, draw: false,
  };
}

export function confirmMulligan(state, selectedIndexes = []) {
  if (!state.mulligan) return;
  const indexes = [...new Set(selectedIndexes)].sort((a, b) => b - a).slice(0, 3);
  for (const index of indexes) {
    const oldCard = state.hand[index];
    if (!oldCard) continue;
    state.discard.push(oldCard);
    state.hand[index] = state.deck.pop();
  }
  state.mulligan = false;
  state.log = indexes.length ? `You exchange ${indexes.length} card${indexes.length === 1 ? '' : 's'} before the crossing.` : 'The opening hand is set. The tide turns.';
}

export function play(state, handIndex, laneIndex, side = 'you') {
  const isPlayer = side === 'you';
  const hand = isPlayer ? state.hand : state.enemyHand;
  const inkKey = isPlayer ? 'ink' : 'enemyInk';
  const card = hand[handIndex];
  const lane = state.lanes[laneIndex];
  if (!card || !lane || card.cost > state[inkKey] || state.done || state.mulligan) return false;

  state[inkKey] -= card.cost;
  hand.splice(handIndex, 1);
  lane[side].push(card);
  if (isPlayer) {
    state.discard.push(card);
    state.played += 1;
    state.selected = null;
    state.passed = false;
  } else {
    state.enemyDiscard.push(card);
    state.enemyPassed = false;
  }
  applyCardEffect(state, card, laneIndex, side);
  state.log = `${isPlayer ? 'You play' : 'Ferryman plays'} ${card.name} to the ${['West', 'Lantern', 'Reed'][laneIndex]} Shoal.`;
  return true;
}

function applyCardEffect(state, card, laneIndex, side) {
  const ownLane = state.lanes[laneIndex][side];
  const rivalSide = side === 'you' ? 'them' : 'you';
  const rivalLane = state.lanes[laneIndex][rivalSide];
  const ownHull = side === 'you' ? 'hull' : 'enemyHull';
  const rivalHull = side === 'you' ? 'enemyHull' : 'hull';
  const ownInk = side === 'you' ? 'ink' : 'enemyInk';
  const hand = side === 'you' ? state.hand : state.enemyHand;
  const drawPile = side === 'you' ? state.deck : state.enemyDeck;
  const currentTotal = total(ownLane);
  const rivalTotal = total(rivalLane);

  if (card.effect === 'comeback' && currentTotal < rivalTotal) card.power += 2;
  if (card.effect === 'refund') state[ownInk] = Math.min(8, state[ownInk] + 1);
  if (card.effect === 'shield') state[ownHull] = Math.min(30, state[ownHull] + 2);
  if (card.effect === 'damage') state[rivalHull] = Math.max(0, state[rivalHull] - 2);
  if (card.effect === 'draw' || card.effect === 'draw-two') {
    const amount = card.effect === 'draw-two' ? 2 : 1;
    hand.push(...drawPile.splice(0, amount));
  }
  if (card.effect === 'weaken' && rivalLane.length) {
    rivalLane[0].power = Math.max(1, rivalLane[0].power - 2);
  }
  if (card.effect === 'remove' && rivalLane.length) {
    rivalLane.sort((a, b) => a.power - b.power);
    rivalLane.shift();
  }
  if (card.effect === 'ember-buff') {
    ownLane.filter((other) => other !== card && other.suit === 'Ember').forEach((other) => { other.power += 1; });
  }
  if (card.effect === 'move' && ownLane.length > 1) {
    const moved = ownLane.shift();
    state.lanes[(laneIndex + 1) % state.lanes.length][side].push(moved);
  }
  if (card.effect === 'copy-suit' || card.effect === 'copy-power') {
    const previous = [...ownLane].reverse().find((other) => other !== card);
    if (previous && card.effect === 'copy-suit') card.suit = previous.suit;
    if (previous && card.effect === 'copy-power') card.power = previous.power;
  }
  if (card.effect === 'peek' && side === 'you') state.peeked = true;
}

export function endTide(state) {
  let playerLanes = 0;
  let ferrymanLanes = 0;
  for (const lane of state.lanes) {
    const playerPower = total(lane.you);
    const ferrymanPower = total(lane.them);
    if (playerPower > ferrymanPower) {
      playerLanes += 1;
      state.enemyHull = Math.max(0, state.enemyHull - Math.max(1, Math.floor((playerPower - ferrymanPower) / 2)));
    } else if (ferrymanPower > playerPower) {
      ferrymanLanes += 1;
      state.hull = Math.max(0, state.hull - Math.max(1, Math.floor((ferrymanPower - playerPower) / 2)));
    }
    const best = comboPreview(lane.you)[0];
    if (best) state.bestCombo = best;
  }

  state.wins += playerLanes;
  state.finalYou = playerLanes;
  state.finalThem = ferrymanLanes;
  state.done = state.hull === 0 || state.enemyHull === 0 || state.turn >= 5;
  if (state.turn >= 5 && state.hull > 0 && state.enemyHull > 0) {
    if (playerLanes === ferrymanLanes) {
      state.draw = true;
      state.hull = 0;
    } else if (playerLanes > ferrymanLanes) state.enemyHull = 0;
    else state.hull = 0;
  }

  if (!state.done) {
    state.turn += 1;
    state.inkCap = Math.min(8, state.inkCap + 1);
    state.enemyInkCap = Math.min(8, state.enemyInkCap + 1);
    state.ink = state.inkCap;
    state.enemyInk = state.enemyInkCap;
    state.hand.push(...state.deck.splice(0, 2));
    state.enemyHand.push(...state.enemyDeck.splice(0, 2));
    state.passed = false;
    state.enemyPassed = false;
    state.lanes.forEach((lane) => { lane.you = []; lane.them = []; });
    state.log = `Tide ${state.turn - 1} settles. The current shifts.`;
  }
  return { playerLanes, ferrymanLanes };
}

export { total };
