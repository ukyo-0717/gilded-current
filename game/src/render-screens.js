import { SUITS } from './config.js';
import { cardMarkup, suitMark } from './render-cards.js';

const SUIT_WORDS = { Ember: 'strike', Tide: 'flow', Thorn: 'guard', Star: 'wild' };

export function renderTitle(seed) {
  const suits = Object.entries(SUITS).map(([name]) => `<div class="suit-key suit-${name.toLowerCase()}" style="--suit:${SUITS[name].color}">${suitMark(name)}<b>${name}</b><small>${SUIT_WORDS[name]}</small></div>`).join('');
  return `<section class="title screen">
    <div class="eyebrow">✦ A DUEL ON THE AFTERLIGHT ✦</div>
    <h1>Gilded <em>Current</em></h1>
    <p class="pitch">Three shoals. One ferryman. Keep your hull above water.</p>
    <div class="how"><div>
      <b>THE CROSSING</b><p>Win two lanes on Tide 5, or sink the Ferryman’s Hull.</p>
      <b>YOUR HAND</b><p>Pick a card, then Q/W/E or click a shoal. Space passes. 1–7 selects. Esc cancels.</p>
      <b>COMBINATIONS</b><p>Three of a suit: +4 · matching Power: +2 · three consecutive: +3</p>
    </div><div class="suits">${suits}</div></div>
    <div class="prefs">SEED <strong>${seed}</strong><label>FERRYMAN<select id="difficulty"><option>Calm</option><option selected>Swift</option><option>Tempest</option></select></label></div>
    <button id="start">Begin the crossing <span>↗</span></button>
    <div class="footnote">A quiet strategy game for restless waters · M toggles sound</div>
  </section>`;
}

export function renderMulligan(state, marked) {
  return `<section class="mulligan screen">
    <div class="eyebrow">✦ BEFORE THE FIRST TIDE ✦</div><h1>Trim your hand</h1>
    <p class="pitch">Mark up to three cards to exchange. Their Ink costs stay visible.</p>
    <div class="mulligan-hand">${state.hand.map((card, index) => cardMarkup(card, index, { ink: state.ink, selected: marked.includes(index) })).join('')}</div>
    <p class="mulligan-count">${marked.length} / 3 marked for exchange</p>
    <button id="confirm-mulligan">${marked.length ? 'Exchange marked cards' : 'Keep this hand'}</button>
  </section>`;
}

export function renderEnding(state, won) {
  const title = won ? 'The Current is Yours' : 'The Ferryman Collects';
  const description = state.draw ? 'The last shoal is shared; the river keeps its secret.'
    : won ? 'The lanterns follow your wake into the dawn.' : 'The old river takes its due. The lantern dims.';
  return `<section class="ending screen ${won ? 'victory' : 'defeat'}">
    <div class="eyebrow">${won ? '✦ THE CROSSING IS COMPLETE ✦' : '✦ THE TIDE HAS TURNED ✦'}</div>
    <h1>${title}</h1><p class="pitch">${description}</p>
    <div class="stats">
      <div><small>YOUR HULL</small><b>${state.hull}</b></div><div><small>FERRYMAN HULL</small><b>${state.enemyHull}</b></div>
      <div><small>SHOALS TAKEN</small><b>${state.wins}</b></div><div><small>CARDS PLAYED</small><b>${state.played}</b></div>
      <div><small>BEST COMBO</small><b>${state.bestCombo}</b></div><div><small>SEED</small><b>${state.seed}</b></div>
    </div>
    <p class="closing">${won ? 'Every current finds its sea.' : `His strongest current: ${state.bestCombo}`}</p>
    <div class="actions"><button id="rematch">Rematch · same seed</button><button id="newgame">New crossing</button></div>
    <div class="sparkles">✦　·　✧　　 ✦　·　✧　　✦</div>
  </section>`;
}
