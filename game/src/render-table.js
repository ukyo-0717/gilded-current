import { LANE_NAMES, SUITS } from './config.js';
import { comboPreview, total } from './combos.js';
import { cardBack, cardMarkup, suitMark } from './render-cards.js';
import { readFerrymanIntent } from './ferryman-ai.js';

function renderLane(lane, index, state) {
  const playerPower = total(lane.you);
  const ferrymanPower = total(lane.them);
  const previews = [
    ...comboPreview(lane.you).map((text) => `<span class="preview player-preview">${text}</span>`),
    ...comboPreview(lane.them).map((text) => `<span class="preview enemy-preview">Ferryman ${text}</span>`),
  ].join('');
  const status = playerPower > ferrymanPower ? 'ahead' : playerPower < ferrymanPower ? 'behind' : 'even';
  return `<article class="lane ${status}" data-lane="${index}">
    <header class="lane-head"><span>${LANE_NAMES[index]}</span><div class="lane-score"><span class="you-score"><small>YOUR</small><b>${playerPower}</b></span><i>—</i><span class="ferryman-score"><b>${ferrymanPower}</b><small>FERRYMAN</small></span></div></header>
    <div class="lane-cards rival-lane-cards">${lane.them.map((card, cardIndex) => cardMarkup(card, cardIndex, { small: true, selectable: false })).join('') || '<span class="empty-lane">The Ferryman watches</span>'}</div>
    <div class="compare">${status === 'ahead' ? '◆ YOUR SHOAL' : status === 'behind' ? '◆ FERRYMAN LEADS' : 'EVEN TIDE'}</div>
    <div class="lane-cards player-lane-cards">${lane.you.map((card, cardIndex) => cardMarkup(card, cardIndex, { small: true, selectable: false })).join('') || '<span class="empty-lane">Choose a landing</span>'}</div>
    <div class="combo-previews">${previews || '<span>Combos appear as cards gather</span>'}</div>
  </article>`;
}

function renderFerrymanPortrait() {
  return `<div class="ferryman-portrait" role="img" aria-label="The hooded Ferryman holds a lantern">
    <div class="cloak"><div class="face"><i></i><i></i></div></div>
    <div class="lantern-handle"></div><div class="lantern"><b>✦</b></div>
  </div>`;
}

export function renderTable(state) {
  const intent = readFerrymanIntent(state);
  const backs = Array.from({ length: Math.min(7, state.enemyHand.length) }, (_, index) => cardBack(index)).join('');
  return `<section class="board">
    <header class="top">
      <div class="brand">GILDED <em>CURRENT</em><small>TIDE ${state.turn} / 5</small></div>
      <div class="enemy-hand-strip"><span>FERRYMAN’S HAND <b>${state.enemyHand.length}</b></span><div>${backs}</div></div>
      <div class="intent"><span class="pulse"></span><strong>FERRYMAN IS ${intent.stance.toUpperCase()}</strong>
        <small>eyeing ${intent.laneName} · ${suitMark(intent.suit, 'intent-mark')} ${intent.cardName}</small></div>
      ${renderFerrymanPortrait()}
      <button class="mute" id="mute" aria-label="Toggle sound">♫</button>
    </header>
    <div class="hud">
      <div class="life opponent"><div class="life-number"><small>FERRYMAN · HULL</small><strong>${state.enemyHull}</strong></div>
        <div class="bar"><i style="width:${Math.max(0, state.enemyHull / 24 * 100)}%"></i></div><label>INK ${state.enemyInk}/${state.enemyInkCap}</label>
        <small>DECK ${state.enemyDeck.length} · DISCARD ${state.enemyDiscard.length}</small></div>
      <div class="tide">✦ ${state.turn} <small>OF 5</small><span>SHOALS WON ${'●'.repeat(Math.min(3, state.wins))}${'○'.repeat(3 - Math.min(3, state.wins))}</span></div>
      <div class="life"><div class="life-number"><small>YOUR HULL</small><strong>${state.hull}</strong></div>
        <div class="bar"><i style="width:${Math.max(0, state.hull / 24 * 100)}%"></i></div><label>INK ${state.ink}/${state.inkCap}</label>
        <small>DECK ${state.deck.length} · DISCARD ${state.discard.length}</small></div>
    </div>
    <div class="lanes">${state.lanes.map((lane, index) => renderLane(lane, index, state)).join('')}</div>
    <div class="log">✦ ${state.log}</div>
    <div class="hand-head"><span>YOUR HAND <small>choose your current</small></span><span>${state.hand.length} CARDS · ${state.deck.length} IN THE DEEP</span></div>
    <div class="hand">${state.hand.map((card, index) => cardMarkup(card, index, { ink: state.ink, selected: state.selected === index })).join('')}</div>
    <footer><span>← THE RIVER REMEMBERS →</span><button id="pass">${state.passed ? 'END TIDE' : 'PASS / END TIDE'} <small>[SPACE]</small></button><span>Q / W / E · 1—7 · ESC</span></footer>
  </section>`;
}
