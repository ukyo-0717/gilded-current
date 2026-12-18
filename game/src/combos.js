const COMBO_BONUSES = { Flush: 4, Run: 3, Pair: 2 };

export function combos(cards) {
  const result = [];
  if (cards.length === 0) return result;

  const counts = new Map();
  for (const card of cards) counts.set(card.suit, (counts.get(card.suit) ?? 0) + 1);
  const wilds = cards.filter((card) => card.effect === 'wild' || card.suit === 'Star').length;
  const flushSuit = [...counts.entries()]
    .filter(([suit]) => suit !== 'Star')
    .sort((a, b) => b[1] - a[1])[0];
  if (flushSuit && flushSuit[1] + wilds >= 3) {
    result.push({ name: `${flushSuit[0]} Flush`, bonus: COMBO_BONUSES.Flush });
  }

  const powerValues = cards.map((card) => card.power).sort((a, b) => a - b);
  if (powerValues.some((value, index) => index > 0 && value === powerValues[index - 1])) {
    result.push({ name: 'Pair', bonus: COMBO_BONUSES.Pair });
  }
  const unique = new Set(powerValues);
  if ([...unique].some((value) => unique.has(value + 1) && unique.has(value + 2))) {
    result.push({ name: 'Run', bonus: COMBO_BONUSES.Run });
  }
  return result;
}

export function comboPreview(cards) {
  return combos(cards).map(({ name, bonus }) => `${name} +${bonus}`);
}

export function comboPower(cards) {
  return combos(cards).reduce((sum, combo) => sum + combo.bonus, 0);
}

export function total(cards) {
  return cards.reduce((sum, card) => sum + card.power, 0) + comboPower(cards);
}
