// name, suit, Power, Ink cost, rules text, rarity, effect
const CARD_DATA = [
  ['Cinder Minnow', 'Ember', 2, 1, 'When losing here, +2 Power', 'common', 'comeback'],
  ['Lantern Wisp', 'Tide', 3, 2, 'Draw a card on landing', 'uncommon', 'draw'],
  ['Ashen Oar', 'Ember', 4, 3, 'Deal 2 Hull damage', 'common', 'damage'],
  ['Foxfire Skiff', 'Ember', 5, 4, 'Buff your other Ember cards', 'rare', 'ember-buff'],
  ['Saffron Drake', 'Ember', 7, 6, 'A heavy strike; +2 when losing', 'rare', 'comeback'],
  ['Coalfin', 'Ember', 3, 2, 'Gain 1 Ink', 'common', 'refund'],
  ['Dawn Buoy', 'Tide', 2, 1, 'Draw a card on landing', 'common', 'draw'],
  ['Glass Eel', 'Tide', 4, 3, 'Move a friend to this Shoal', 'uncommon', 'move'],
  ['Bluewake', 'Tide', 5, 4, 'Gain 1 Ink', 'common', 'refund'],
  ['Moon Koi', 'Tide', 6, 5, 'Copy your last card’s suit', 'rare', 'copy-suit'],
  ['Rain Bell', 'Tide', 3, 2, 'Peek at the Ferryman’s hand', 'uncommon', 'peek'],
  ['Drowned Crown', 'Tide', 7, 6, 'Draw two on landing', 'rare', 'draw-two'],
  ['Reed Guard', 'Thorn', 3, 2, 'Shield 2 Hull', 'common', 'shield'],
  ['Briarback', 'Thorn', 5, 4, 'Weaken rival by 2', 'uncommon', 'weaken'],
  ['Moss Bailiff', 'Thorn', 4, 3, 'Break weakest rival card', 'rare', 'remove'],
  ['Greenwake', 'Thorn', 2, 1, 'Shield 2 Hull', 'common', 'shield'],
  ['Root Anchor', 'Thorn', 6, 5, 'Weaken rival by 2', 'uncommon', 'weaken'],
  ['Hedge Witch', 'Thorn', 7, 6, 'Counts as any suit', 'rare', 'wild'],
  ['North Star', 'Star', 4, 3, 'Copy your last card’s suit', 'uncommon', 'copy-suit'],
  ['Comet Gull', 'Star', 5, 4, 'Counts as any suit', 'common', 'wild'],
  ['Night Compass', 'Star', 3, 2, 'Peek at Ferryman’s hand', 'uncommon', 'peek'],
  ['Violet Wake', 'Star', 6, 5, 'Mirror last card Power', 'rare', 'copy-power'],
  ['Orbit Fox', 'Star', 2, 1, 'Gain 1 Ink', 'common', 'refund'],
  ['Falling Light', 'Star', 7, 6, 'Deal 2 Hull damage', 'rare', 'damage'],
  ['Sunken Key', 'Tide', 2, 1, 'Draw a card on landing', 'common', 'draw'],
  ['Pearl Diver', 'Thorn', 4, 3, 'Shield 2 Hull', 'common', 'shield'],
  ['Gilded Heron', 'Ember', 6, 5, 'Buff your other Ember cards', 'uncommon', 'ember-buff'],
  ['The Last Ferry', 'Star', 7, 6, 'Counts as any suit', 'legendary', 'wild'],
];

export const CARDS = CARD_DATA.map(([name, suit, power, cost, rule, rarity, effect], id) => ({
  id, name, suit, power, cost, rule, rarity, effect,
}));

export function cardById(id) {
  return CARDS.find((card) => card.id === id);
}
