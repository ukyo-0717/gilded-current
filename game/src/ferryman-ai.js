import { LANE_NAMES } from './config.js';
import { total } from './combos.js';
import { play } from './duel-state.js';

function cardValue(card, state) {
  const difficultyBonus = { Calm: -0.3, Swift: 0.35, Tempest: 0.8 }[state.difficulty] ?? 0;
  const effectBonus = {
    damage: 2.5, remove: 2.2, weaken: 1.8, 'ember-buff': 1.6,
    draw: 1.2, 'draw-two': 1.8, shield: 1.1, refund: 0.8,
  }[card.effect] ?? 0;
  const laneNeed = state.lanes.some((lane) => total(lane.them) < total(lane.you)) ? 1.5 : 0;
  const saveTax = state.turn < 3 && card.cost >= 5 ? 1.2 : 0;
  return card.power + effectBonus + difficultyBonus + (card.effect === 'comeback' ? laneNeed : 0)
    - card.cost * 0.42 - saveTax;
}

function targetLane(state) {
  return state.lanes
    .map((lane, index) => ({ index, gap: total(lane.them) - total(lane.you) }))
    .sort((a, b) => Math.abs(a.gap) - Math.abs(b.gap) || a.gap - b.gap)[0]?.index ?? 0;
}

export function readFerrymanIntent(state) {
  const index = targetLane(state);
  const card = [...state.enemyHand]
    .filter((entry) => entry.cost <= state.enemyInk)
    .sort((a, b) => cardValue(b, state) - cardValue(a, state))[0];
  return {
    stance: card ? (total(state.lanes[index].them) < total(state.lanes[index].you) ? 'Pressing' : 'Scheming') : 'Holding',
    lane: index,
    laneName: LANE_NAMES[index],
    suit: card?.suit ?? 'Star',
    cardName: card?.name ?? 'No card',
  };
}

export function ferrymanTurn(state) {
  if (state.done) return false;
  const noise = { Calm: 1.5, Swift: 0.55, Tempest: 0 }[state.difficulty] ?? 1.35;
  const choices = state.enemyHand
    .map((card, index) => ({ card, index, score: cardValue(card, state) + (state.rand() - 0.5) * noise }))
    .filter(({ card }) => card.cost <= state.enemyInk)
    .sort((a, b) => b.score - a.score);
  const passChance = { Calm: 0.10, Swift: 0.08, Tempest: 0.04 }[state.difficulty] ?? 0.14;
  if (!choices.length || state.rand() < passChance) {
    state.enemyPassed = true;
    state.log = 'The Ferryman holds his oar and passes.';
    return false;
  }
  const intent = readFerrymanIntent(state);
  const choice = choices[0];
  return play(state, choice.index, intent.lane, 'them');
}
