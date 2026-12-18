import { CARDS } from './cards.js';
import { create } from './duel-state.js';

export function shotState(name, seed) {
  const state = create(seed, 'Swift');
  state.mulligan = false;
  if (name === 'win' || name === 'loss') {
    state.turn = 5;
    state.hull = name === 'win' ? 17 : 0;
    state.enemyHull = name === 'win' ? 0 : 11;
    state.wins = name === 'win' ? 2 : 1;
    state.played = 18;
    state.bestCombo = name === 'win' ? 'Ember Flush +4' : 'Tide Run +3';
    state.done = true;
    return state;
  }
  if (name === 'cover' || name === 'play') {
    state.turn = 3;
    state.ink = 4;
    state.enemyInk = 3;
    state.hull = 18;
    state.enemyHull = 15;
    state.played = 8;
    state.hand = [CARDS[0], CARDS[1], CARDS[2], CARDS[4], CARDS[8], CARDS[14], CARDS[21]];
    state.enemyHand = CARDS.slice(19, 25);
    state.lanes = [
      { you: [CARDS[0], CARDS[2], CARDS[4]], them: [CARDS[9], CARDS[17]] },
      { you: [CARDS[1], CARDS[5]], them: [CARDS[13], CARDS[21]] },
      { you: [CARDS[13]], them: [CARDS[21], CARDS[25]] },
    ];
    state.log = 'Ferryman plays Moon Koi to the Lantern Shoal.';
    return state;
  }
  return state;
}
