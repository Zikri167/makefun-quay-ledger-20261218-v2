// Mouse and keyboard input: pick a card, pick a dock, end the round, pause, help.
import { DIFFICULTIES, TABLE_HEIGHT, TABLE_WIDTH } from './config.js';
import { endRound, playPlayerCard, startMatch } from './world.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * TABLE_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * TABLE_HEIGHT,
  };
}
export function hitAt(state, point) {
  for (let i = state.hitBoxes.length - 1; i >= 0; i -= 1) {
    const box = state.hitBoxes[i];
    if (point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h) return box;
  }
  return null;
}
export function attachInput(canvas, state, sound) {
  const chooseCard = (uid) => {
    const card = state.player.hand.find((item) => item.uid === uid);
    if (!card) return;
    sound.unlock();
    if (card.special === 'borrowed' || card.special === 'fog') {
      playPlayerCard(state, uid, null, sound);
      return;
    }
    state.selectedUid = state.selectedUid === uid ? null : uid;
    state.message = card.special
      ? `${card.name}: now click the dock it should affect.`
      : `${card.name} selected — click a dock (Q/W/E). Preview shows the new total.`;
    sound.play('deal');
  };
  canvas.addEventListener('mousemove', (event) => {
    const hit = hitAt(state, canvasPoint(canvas, event));
    state.hoverUid = hit && hit.kind === 'card' ? hit.id : null;
    state.hoverDock = hit && hit.kind === 'dock' ? hit.id : null;
  });
  canvas.addEventListener('click', (event) => {
    sound.unlock();
    const hit = hitAt(state, canvasPoint(canvas, event));
    if (!hit) return;
    if (hit.kind === 'button') {
      if (hit.id === 'start') startMatch(state);
      else if (hit.id === 'resume') { state.help = false; state.paused = false; }
      else if (String(hit.id).startsWith('difficulty:')) {
        state.difficulty = DIFFICULTIES.find((d) => d.id === String(hit.id).split(':')[1]) || state.difficulty;
      }
      sound.play('deal');
      return;
    }
    if (state.screen !== 'play' || state.paused || state.help) return;
    if (hit.kind === 'card') chooseCard(hit.id);
    else if (hit.kind === 'dock' && state.selectedUid != null) playPlayerCard(state, state.selectedUid, hit.id, sound);
    else if (hit.kind === 'endRound') endRound(state, sound);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'm') {
      state.muted = !state.muted;
      try { localStorage.setItem('quay-ledger-muted', state.muted ? '1' : '0'); } catch { /* sound still toggles */ }
      return;
    }
    if (key === 'h') { state.help = !state.help; return; }
    if (key === 'p' || key === 'escape') { state.paused = !state.paused; state.help = false; return; }
    if (state.help || state.paused) return;
    if (key === 'r') { startMatch(state); return; }
    if (state.screen !== 'play') {
      if (key === 'enter' || key === ' ') { event.preventDefault(); startMatch(state); }
      return;
    }
    if (key >= '1' && key <= '6') {
      const card = state.player.hand[Number(key) - 1];
      if (card) chooseCard(card.uid);
    } else if (key === 'q' || key === 'w' || key === 'e') {
      const dockIndex = { q: 0, w: 1, e: 2 }[key];
      if (state.selectedUid != null) playPlayerCard(state, state.selectedUid, dockIndex, sound);
    } else if (key === ' ' || key === 'enter') {
      event.preventDefault();
      endRound(state, sound);
    }
  });
  return { chooseCard };
}
