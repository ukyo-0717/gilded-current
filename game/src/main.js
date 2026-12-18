import { create, confirmMulligan, endTide, play } from './duel-state.js';
import { ferrymanTurn } from './ferryman-ai.js';
import { toggleMute, sound } from './audio.js';
import { bindInput, handleKey } from './input.js';
import { renderTable } from './render-table.js';
import { renderEnding, renderMulligan, renderTitle } from './render-screens.js';
import { shotState } from './shots.js';

const root = document.querySelector('#app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 48271;
const shot = params.get('shot');
let state;
let screen = 'title';
let difficulty = 'Swift';
let markedForMulligan = [];

function render() {
  if (shot) {
    state = shotState(shot, seed);
    root.innerHTML = shot === 'title' ? renderTitle(seed)
      : shot === 'win' || shot === 'loss' ? renderEnding(state, shot === 'win')
        : renderTable(state);
    return;
  }
  if (screen === 'title') root.innerHTML = renderTitle(seed);
  else if (screen === 'mulligan') root.innerHTML = renderMulligan(state, markedForMulligan);
  else if (screen === 'end') root.innerHTML = renderEnding(state, isWin());
  else root.innerHTML = renderTable(state);
  bindInput(root, actions);
}

function isWin() {
  return state.enemyHull <= 0 || (state.turn >= 5 && state.finalYou > state.finalThem);
}

function start(selectedDifficulty) {
  difficulty = selectedDifficulty;
  state = create(seed, difficulty);
  markedForMulligan = [];
  screen = 'mulligan';
  render();
}

function toggleMulligan(index) {
  if (markedForMulligan.includes(index)) markedForMulligan = markedForMulligan.filter((entry) => entry !== index);
  else if (markedForMulligan.length < 3) markedForMulligan = [...markedForMulligan, index];
  render();
}

function finishMulligan() {
  confirmMulligan(state, markedForMulligan);
  screen = 'game';
  markedForMulligan = [];
  render();
}

function playSelected(lane) {
  if (screen !== 'game' || state.selected === null) return;
  if (!play(state, state.selected, lane)) return;
  sound(330, 0.18);
  state.selected = null;
  ferrymanTurn(state);
  if (state.passed && state.enemyPassed) resolveTide();
  render();
  finishIfDone();
}

function pass() {
  if (screen !== 'game') return;
  state.passed = true;
  ferrymanTurn(state);
  if (state.passed && state.enemyPassed) resolveTide();
  render();
  finishIfDone();
}

function resolveTide() {
  endTide(state);
  if (state.done) return;
  sound(620, 0.25);
}

function finishIfDone() {
  if (!state.done) return;
  screen = 'end';
  render();
}

function selectCard(index) {
  if (screen !== 'game' || !state.hand[index] || state.hand[index].cost > state.ink) return;
  state.selected = index;
  sound(520, 0.08);
  render();
}

function cancelSelection() {
  state.selected = null;
  render();
}

function newGame() {
  location.href = `?seed=${Math.floor(Math.random() * 99999)}`;
}

const actions = {
  start,
  confirmMulligan: finishMulligan,
  toggleMulligan,
  selectCard,
  playSelected,
  pass,
  cancelSelection,
  toggleSound: () => { const muted = toggleMute(); sound(muted ? 180 : 620); },
  rematch: () => start(difficulty),
  newGame,
  isTitle: () => screen === 'title',
  isMulligan: () => screen === 'mulligan',
  isPlaying: () => screen === 'game',
};

window.addEventListener('keydown', (event) => handleKey(event, actions));
render();
