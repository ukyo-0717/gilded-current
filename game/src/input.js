export function bindInput(root, actions) {
  root.querySelector('#start')?.addEventListener('click', () => actions.start(root.querySelector('#difficulty')?.value ?? 'Swift'));
  root.querySelector('#confirm-mulligan')?.addEventListener('click', actions.confirmMulligan);
  root.querySelectorAll('.mulligan-hand .card').forEach((card) => card.addEventListener('click', () => actions.toggleMulligan(+card.dataset.index)));
  root.querySelectorAll('.hand-card.selectable').forEach((card) => card.addEventListener('click', () => {
    if (card.classList.contains('unplayable')) return;
    actions.selectCard(+card.dataset.index);
  }));
  root.querySelectorAll('.lane').forEach((lane) => lane.addEventListener('click', () => actions.playSelected(+lane.dataset.lane)));
  root.querySelector('#pass')?.addEventListener('click', actions.pass);
  root.querySelector('#mute')?.addEventListener('click', actions.toggleSound);
  root.querySelector('#rematch')?.addEventListener('click', actions.rematch);
  root.querySelector('#newgame')?.addEventListener('click', actions.newGame);
}

export function handleKey(event, actions) {
  const key = event.key.toLowerCase();
  if (actions.isTitle() && event.key === 'Enter') return actions.start('Swift');
  if (actions.isMulligan() && event.key === 'Enter') return actions.confirmMulligan();
  if (!actions.isPlaying()) return;
  if (/^[1-7]$/.test(event.key)) return actions.selectCard(Number(event.key) - 1);
  const laneKeys = { q: 0, w: 1, e: 2, arrowleft: 0, arrowdown: 1, arrowright: 2 };
  if (key in laneKeys) return actions.playSelected(laneKeys[key]);
  if (event.key === ' ' || key === 'p') { event.preventDefault(); return actions.pass(); }
  if (event.key === 'Escape') return actions.cancelSelection();
  if (key === 'm') actions.toggleSound();
}
