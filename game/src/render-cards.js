import { SUITS } from './config.js';

export function suitMark(suit, extraClass = '') {
  return `<span class="suit-mark mark-${suit.toLowerCase()} ${extraClass}" role="img" aria-label="${suit} suit"></span>`;
}

export function cardMarkup(card, index, { small = false, ink = Infinity, selectable = true, selected = false } = {}) {
  const dimmed = card.cost > ink;
  const classes = ['card', card.rarity, small ? 'lane-card' : 'hand-card', dimmed ? 'unplayable' : '', selected ? 'selected' : '', selectable ? 'selectable' : ''].filter(Boolean).join(' ');
  return `<article class="${classes}" data-card="${card.id}" data-index="${index}" style="--suit:${SUITS[card.suit].color}">
    <div class="cost-orb" aria-label="${card.cost} Ink">${card.cost}</div>
    ${suitMark(card.suit, 'card-suit-mark')}
    <div class="art-panel ${card.suit.toLowerCase()}">${suitMark(card.suit)}<span class="motif">${card.name.split(' ')[0]}</span></div>
    <h3>${card.name}</h3>
    <p class="rules">${card.rule}</p>
    <strong class="power-value">${card.power}</strong>
  </article>`;
}

export function cardBack(index = 0) {
  return `<div class="card-back" aria-label="Hidden Ferryman card ${index + 1}"><span>✦</span></div>`;
}
