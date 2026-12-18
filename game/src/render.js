// Canvas rendering: night-quay table, readable cards, docks, lamps, banners and screens.
import { DIFFICULTIES, DOCK_KEYS, DOCK_NAMES, SUITS, TABLE_HEIGHT, TABLE_WIDTH, clamp } from './config.js';
import { laneCombo, laneTotal, previewTotal } from './lanes.js';
import { intentCard } from './world.js';

export const DOCK_X = [26, 340, 654];
export const DOCK_Y = 150;
export const DOCK_W = 300;
export const DOCK_H = 306;
export const HAND_Y = 544;
const FONT = 'Georgia, "Times New Roman", serif';
const SANS = 'Verdana, Geneva, sans-serif';

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, fill, stroke = 'rgba(255,209,102,.35)') {
  rounded(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
function text(ctx, value, x, y, size, colour, align = 'left', weight = 'bold', font = SANS) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}
export function drawSuitMark(ctx, suit, cx, cy, size, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.lineCap = 'round';
  if (suit === 'anchor') {
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.34, size * 0.16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - size * 0.18); ctx.lineTo(cx, cy + size * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - size * 0.3, cy - size * 0.02); ctx.lineTo(cx + size * 0.3, cy - size * 0.02); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + size * 0.05, size * 0.38, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  } else if (suit === 'moon') {
    ctx.beginPath(); ctx.arc(cx, cy, size * 0.42, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + size * 0.22, cy, size * 0.34, Math.PI * 1.45, Math.PI * 0.55, true); ctx.stroke();
  } else if (suit === 'key') {
    ctx.beginPath(); ctx.arc(cx - size * 0.24, cy, size * 0.24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + size * 0.44, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.3, cy); ctx.lineTo(cx + size * 0.3, cy + size * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.44, cy); ctx.lineTo(cx + size * 0.44, cy + size * 0.34); ctx.stroke();
  } else if (suit === 'bell') {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.36, cy + size * 0.3);
    ctx.quadraticCurveTo(cx - size * 0.3, cy - size * 0.34, cx, cy - size * 0.4);
    ctx.quadraticCurveTo(cx + size * 0.3, cy - size * 0.34, cx + size * 0.36, cy + size * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy + size * 0.44, size * 0.11, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const radius = i % 2 === 0 ? size * 0.46 : size * 0.2;
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawCandle(ctx, x, y, lit, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (lit) {
    const glow = ctx.createRadialGradient(0, -18, 2, 0, -18, 34);
    glow.addColorStop(0, 'rgba(255,214,110,.9)');
    glow.addColorStop(1, 'rgba(255,160,40,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -18, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.ellipse(0, -18, 6, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(0, -14, 3, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = lit ? '#f4e3bb' : '#5b6470';
  rounded(ctx, -8, -6, 16, 30, 4); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.fillRect(-8, 18, 16, 6);
  ctx.restore();
}
function drawInkPips(ctx, x, y, ink, max = 6) {
  for (let i = 0; i < max; i += 1) {
    ctx.beginPath();
    ctx.arc(x + i * 17, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < ink ? '#39c2d7' : 'rgba(255,255,255,.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.stroke();
  }
}
export function drawCard(ctx, card, x, y, w, h, options = {}) {
  const suit = SUITS[card.suit];
  ctx.save();
  if (options.dim) ctx.globalAlpha = 0.48;
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = options.lifted ? 22 : 10;
  ctx.shadowOffsetY = options.lifted ? 12 : 5;
  rounded(ctx, x, y, w, h, Math.min(14, w * 0.09));
  ctx.fillStyle = '#fff7df';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = options.selected ? 5 : 3;
  ctx.strokeStyle = options.selected ? '#ffd166' : suit.colour;
  ctx.stroke();
  rounded(ctx, x + 5, y + 5, w - 10, h - 10, 10);
  ctx.strokeStyle = suit.pale;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = suit.colour;
  const bandH = h < 70 ? 15 : Math.max(24, h * 0.2);
  rounded(ctx, x, y, w, bandH, 12);
  ctx.fill();
  ctx.fillRect(x, y + bandH - 7, w, 7);
  const big = w > 120;
  const tiny = h < 70;
  text(ctx, card.special ? '★' : String(card.value), x + w * 0.2, y + h * (big ? 0.42 : tiny ? 0.64 : 0.46), big ? 58 : tiny ? 24 : 34, suit.deep, 'center', 'bold', FONT);
  drawSuitMark(ctx, card.suit, x + w * 0.72, y + h * (big ? 0.4 : tiny ? 0.62 : 0.44), big ? 54 : tiny ? 24 : 34, suit.colour);
  text(ctx, suit.label.toUpperCase(), x + w / 2, y + bandH / 2, big ? 15 : 9, '#ffffff', 'center');
  if (big) {
    text(ctx, card.name, x + w / 2, y + h * 0.68, 15, '#263238', 'center', 'bold', FONT);
    const words = card.effect.split(' ');
    let line1 = '';
    let line2 = '';
    for (const word of words) {
      if ((line1 + ' ' + word).trim().length <= 22 && !line2) line1 = (line1 + ' ' + word).trim();
      else line2 = (line2 + ' ' + word).trim();
    }
    text(ctx, line1, x + w / 2, y + h * 0.8, 11.5, '#546e7a', 'center', 'normal');
    if (line2) text(ctx, line2, x + w / 2, y + h * 0.885, 11.5, '#546e7a', 'center', 'normal');
  } else if (w > 72) {
    text(ctx, card.name, x + w / 2, y + h * 0.76, 9.5, '#37474f', 'center', 'bold', FONT);
  }
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x + w - 14 - i * 15, y + h - 13, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = i < card.cost ? '#123c4a' : 'rgba(18,60,74,.18)';
    ctx.fill();
  }
  if (big) text(ctx, `INK ${card.cost}`, x + 30, y + h - 13, 11, '#123c4a', 'center');
  if (options.keyLabel) {
    ctx.beginPath(); ctx.arc(x + 16, y + 16, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#07141c'; ctx.fill();
    text(ctx, options.keyLabel, x + 16, y + 16, 13, '#ffd166', 'center');
  }
  ctx.restore();
}
function drawCardBack(ctx, x, y, w, h, label = 'KEEPER') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  rounded(ctx, x, y, w, h, 10);
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#173f5f');
  grad.addColorStop(1, '#0b2239');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawCandle(ctx, x + w / 2, y + h * 0.46, true, 0.72);
  text(ctx, label, x + w / 2, y + h - 13, 9, '#ffd166', 'center');
  ctx.restore();
}
function drawBackground(ctx, state) {
  const grad = ctx.createRadialGradient(640, 330, 80, 640, 360, 820);
  grad.addColorStop(0, '#14505a');
  grad.addColorStop(0.55, '#0b303e');
  grad.addColorStop(1, '#05131d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  ctx.strokeStyle = 'rgba(255,255,255,.045)';
  ctx.lineWidth = 1;
  for (let x = -720; x < 1280; x += 72) {
    ctx.beginPath(); ctx.moveTo(x, 720); ctx.lineTo(x + 360, 0); ctx.stroke();
  }
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 173 + 41) % 1280;
    const y = (i * 97 + 23) % 720;
    const flicker = 0.25 + 0.2 * Math.sin(state.time / 420 + i);
    ctx.fillStyle = `rgba(255,209,102,${flicker})`;
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,209,102,.5)';
  ctx.lineWidth = 3;
  rounded(ctx, 8, 8, TABLE_WIDTH - 16, TABLE_HEIGHT - 16, 18);
  ctx.stroke();
}
function drawHeader(ctx, state) {
  panel(ctx, 22, 18, 392, 82, 'rgba(4,24,36,.82)');
  drawCandle(ctx, 58, 58, state.keeper.candle > 0, 1.05);
  text(ctx, 'THE KEEPER', 92, 38, 19, '#ffd166', 'left', 'bold', FONT);
  text(ctx, `Candle ${Math.max(0, state.keeper.candle)}   Score ${state.keeper.score}`, 92, 64, 19, '#ffffff');
  text(ctx, 'Ink', 92, 86, 12, '#9adbe8');
  drawInkPips(ctx, 132, 86, Math.min(6, state.keeper.ink));
  text(ctx, 'QUAY LEDGER', 640, 38, 34, '#fff3c4', 'center', 'bold', FONT);
  text(ctx, `Duel of the Three Docks · Round ${state.round} · ${state.difficulty.label}`, 640, 72, 15, '#bfe9ef', 'center', 'normal');
  const card = intentCard(state);
  panel(ctx, 968, 18, 290, 82, 'rgba(58,18,38,.88)', 'rgba(255,120,160,.65)');
  text(ctx, 'KEEPER INTENDS →', 984, 36, 14, '#ffb3c8');
  if (card && state.intent) {
    drawCard(ctx, card, 984, 44, 44, 52, {});
    text(ctx, `${card.special ? card.name : `${card.value} ${SUITS[card.suit].label}`}`, 1040, 58, 17, '#ffffff');
    text(ctx, `to ${DOCK_NAMES[state.intent.shownDock]}  ${state.intent.bluff ? '?' : '▼'}`, 1040, 82, 15, '#ffd166');
  } else {
    text(ctx, 'No card — Keeper passes', 984, 66, 16, '#ffffff');
  }
  text(ctx, 'KEEPER HAND', 430, 125, 11, '#ffb3c8', 'right');
  for (let i = 0; i < state.keeper.hand.length; i += 1) {
    drawCardBack(ctx, 440 + i * 42, 104, 38, 42, '');
  }
  text(ctx, `“${state.taunt}”`, 815, 128, 14, '#ffe9a8', 'center', 'italic', FONT);
}
function drawDock(ctx, state, dock, index) {
  const x = DOCK_X[index];
  const y = DOCK_Y;
  const playerTotal = laneTotal(dock.player);
  const keeperTotal = laneTotal(dock.keeper);
  const selected = state.player.hand.find((card) => card.uid === (state.selectedUid || state.hoverUid));
  const preview = selected && !selected.special ? previewTotal(dock.player, selected) : null;
  const exact = playerTotal === dock.target;
  const bust = playerTotal > dock.target;
  panel(ctx, x, y, DOCK_W, DOCK_H, exact ? 'rgba(92,64,8,.9)' : bust ? 'rgba(84,18,28,.9)' : 'rgba(5,35,48,.88)',
    exact ? '#ffd166' : bust ? '#ff6b81' : 'rgba(120,220,230,.4)');
  state.hitBoxes.push({ kind: 'dock', id: index, x, y, w: DOCK_W, h: DOCK_H });
  text(ctx, `${DOCK_KEYS[index]} · ${DOCK_NAMES[index].toUpperCase()}`, x + 16, y + 24, 17, '#ffffff', 'left', 'bold', FONT);
  text(ctx, `TARGET ${dock.target}`, x + DOCK_W - 16, y + 24, 21, '#ffd166', 'right');
  text(ctx, dock.tide > 0 ? 'tide ▲ +1 next' : 'tide ▼ −1 next', x + DOCK_W - 16, y + 48, 12, '#9adbe8', 'right', 'normal');
  text(ctx, 'KEEPER', x + 16, y + 48, 12, '#ffb3c8');
  dock.keeper.forEach((card, i) => {
    drawCard(ctx, card, x + 14 + i * 68, y + 60, 62, 86, {});
  });
  if (dock.keeper.length === 0) text(ctx, '— empty —', x + 70, y + 102, 14, 'rgba(255,255,255,.45)');
  const keeperShown = state.fogRound ? '?' : String(keeperTotal);
  text(ctx, keeperShown, x + DOCK_W - 34, y + 102, 38, keeperTotal > dock.target ? '#ff8fa3' : '#ffb3c8', 'center', 'bold', FONT);
  text(ctx, keeperTotal === dock.target ? 'LAMP LIT' : keeperTotal > dock.target ? 'BUST' : 'keeper total', x + DOCK_W - 34, y + 132, 10, '#ffd6e0', 'center');
  ctx.strokeStyle = 'rgba(255,209,102,.55)';
  ctx.beginPath(); ctx.moveTo(x + 14, y + 156); ctx.lineTo(x + DOCK_W - 14, y + 156); ctx.stroke();
  drawCandle(ctx, x + DOCK_W / 2, y + 156, exact, exact ? 1.15 : 0.8);
  text(ctx, 'YOU', x + 16, y + 176, 12, '#8ff0d2');
  dock.player.forEach((card, i) => {
    drawCard(ctx, card, x + 14 + i * 68, y + 188, 62, 86, {});
  });
  if (dock.player.length === 0) text(ctx, '— play here —', x + 82, y + 230, 14, 'rgba(255,255,255,.45)');
  const previewColour = preview == null ? '#ffffff' : preview === dock.target ? '#7CFC9A' : preview > dock.target ? '#ff6b81' : '#8ff0d2';
  text(ctx, preview != null && preview !== playerTotal ? `${playerTotal}→${preview}` : String(playerTotal),
    x + DOCK_W - 42, y + 226, preview != null && preview !== playerTotal ? 27 : 40,
    preview != null ? previewColour : exact ? '#7CFC9A' : bust ? '#ff6b81' : '#ffffff', 'center', 'bold', FONT);
  const combo = laneCombo(dock.player);
  const comboLabel = exact && combo.distinctSuits >= 3 ? 'FULL LEDGER ×2'
    : exact ? 'LAMP LIT!'
    : bust ? 'BUST!'
    : combo.ledgerRun ? 'LEDGER RUN'
    : combo.chainPairs > 0 ? `CHAIN +${combo.chainBonus}` : 'your total';
  text(ctx, comboLabel, x + DOCK_W - 42, y + 258, 11, exact ? '#7CFC9A' : bust ? '#ff8fa3' : '#c8f4e8', 'center');
  if (state.intent && state.intent.shownDock === index) {
    text(ctx, '▼ KEEPER COMING HERE ▼', x + DOCK_W / 2, y + DOCK_H - 14, 13, '#ffb3c8', 'center');
  }
}
function drawLedgerAndControls(ctx, state) {
  panel(ctx, 22, 466, 934, 68, 'rgba(3,20,30,.86)');
  text(ctx, 'LEDGER LOG', 38, 482, 12, '#ffd166');
  const lines = state.log.slice(-3);
  lines.forEach((line, i) => {
    const clipped = line.length > 118 ? `${line.slice(0, 115)}…` : line;
    text(ctx, clipped, 38, 499 + i * 14, 12, i === lines.length - 1 ? '#ffffff' : 'rgba(255,255,255,.62)', 'left', 'normal');
  });
  panel(ctx, 970, 466, 288, 68, 'rgba(3,20,30,.86)');
  drawCandle(ctx, 992, 500, state.player.candle > 0, 0.85);
  text(ctx, `YOU · Candle ${Math.max(0, state.player.candle)}`, 1014, 484, 15, '#ffffff');
  text(ctx, `Score ${state.player.score}`, 1014, 502, 13, '#ffd166');
  text(ctx, 'Ink', 1014, 522, 11, '#9adbe8');
  drawInkPips(ctx, 1044, 522, Math.min(6, state.player.ink));
  const bx = 970;
  const by = 466;
  state.hitBoxes.push({ kind: 'endRound', id: 'end', x: bx + 162, y: by + 10, w: 116, h: 34 });
  rounded(ctx, bx + 162, by + 10, 116, 34, 9);
  ctx.fillStyle = '#d9930d';
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.stroke();
  text(ctx, 'END ROUND ⏎', bx + 220, by + 27, 14, '#241300', 'center');
  text(ctx, state.muted ? 'M muted' : 'M sound', bx + 220, by + 56, 11, '#bfe9ef', 'center');
  if (state.message) text(ctx, state.message, 640, 462 - 4, 13, 'rgba(255,243,196,.0)', 'center');
}
function drawHand(ctx, state) {
  const cards = state.player.hand;
  const cardW = 176;
  const gap = 14;
  const totalW = cards.length * cardW + Math.max(0, cards.length - 1) * gap;
  const startX = (TABLE_WIDTH - totalW) / 2;
  cards.forEach((card, i) => {
    const lifted = card.uid === state.hoverUid || card.uid === state.selectedUid;
    const x = startX + i * (cardW + gap);
    const y = HAND_Y - (lifted ? 13 : 0);
    state.hitBoxes.push({ kind: 'card', id: card.uid, x, y, w: cardW, h: 164 });
    drawCard(ctx, card, x, y, cardW, 164, {
      dim: card.cost > state.player.ink,
      selected: card.uid === state.selectedUid,
      lifted,
      keyLabel: String(i + 1),
    });
  });
  if (cards.length === 0) text(ctx, 'Hand empty — end the round to draw again.', 640, 620, 20, '#ffffff', 'center');
}
function drawBanner(ctx, state) {
  if (!state.banner || state.time > state.bannerUntil) return;
  const colours = { gold: '#ffd166', red: '#ff6b81', teal: '#39d0ba', violet: '#c39bff' };
  const colour = colours[state.banner.kind] || '#ffd166';
  ctx.save();
  ctx.shadowColor = colour;
  ctx.shadowBlur = 26;
  panel(ctx, 70, 292, 820, 50, 'rgba(5,18,28,.94)', colour);
  ctx.restore();
  text(ctx, state.banner.text, 480, 317, 25, colour, 'center', 'bold', FONT);
}
function drawParticles(ctx, state) {
  for (const particle of state.particles) {
    ctx.globalAlpha = clamp(particle.life, 0, 1);
    ctx.fillStyle = particle.colour;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function button(ctx, state, id, x, y, w, h, label, fill = '#d9930d', colour = '#241300') {
  state.hitBoxes.push({ kind: 'button', id, x, y, w, h });
  rounded(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 19, colour, 'center', 'bold', FONT);
}
function drawTitle(ctx, state) {
  drawBackground(ctx, state);
  for (let i = 0; i < 9; i += 1) drawCandle(ctx, 120 + i * 130, 92 + (i % 2) * 18, true, 1.1);
  text(ctx, 'QUAY LEDGER', 640, 168, 82, '#fff3c4', 'center', 'bold', FONT);
  text(ctx, 'Duel of the Three Docks', 640, 224, 30, '#8ff0d2', 'center', 'italic', FONT);
  text(ctx, 'Out-count the Keeper at three shifting docks. Exact target lights your lamp.', 640, 268, 18, '#ffffff', 'center', 'normal');
  panel(ctx, 330, 292, 620, 104, 'rgba(3,20,30,.86)');
  text(ctx, '1  Play cards to a dock — get close, never over its target.', 640, 318, 17, '#e8fbff', 'center', 'normal');
  text(ctx, '2  Exact = LAMP LIT (6 damage) · bust hurts you · tie stays moored.', 640, 346, 17, '#e8fbff', 'center', 'normal');
  text(ctx, '3  Chain pairs +2 · ledger runs refund · 3 suits exact = double.', 640, 374, 17, '#e8fbff', 'center', 'normal');
  const sample = [
    { suit: 'anchor', value: 7, cost: 2, name: 'Wreck Bell Post', effect: 'Steady: holds its dock' },
    { suit: 'moon', value: 5, cost: 1, name: 'Moon over Masts', effect: 'Tide card: loves a run' },
    { suit: 'key', value: 9, cost: 3, name: 'The Ninth Key', effect: 'Opens a ledger run' },
    { suit: 'bell', value: 4, cost: 1, name: 'Chapel Bell', effect: 'Rings louder in a chain' },
  ];
  sample.forEach((card, i) => {
    ctx.save();
    ctx.translate(400 + i * 150, 512);
    ctx.rotate((i - 1.5) * 0.07);
    drawCard(ctx, card, -68, -82, 136, 164, {});
    ctx.restore();
  });
  DIFFICULTIES.forEach((difficulty, i) => {
    const chosen = state.difficulty.id === difficulty.id;
    button(ctx, state, `difficulty:${difficulty.id}`, 430 + i * 150, 612, 132, 42,
      difficulty.label, chosen ? '#39d0ba' : 'rgba(10,50,66,.95)', chosen ? '#04231f' : '#e8fbff');
  });
  button(ctx, state, 'start', 520, 662, 240, 46, '▶  START DUEL');
  if (state.bestScore > 0) text(ctx, `Best winning score ${state.bestScore}`, 1020, 684, 15, '#ffd166', 'center');
  text(ctx, 'Mouse or keys 1–6 + Q/W/E · Space ends round · H help', 255, 684, 13, '#bfe9ef', 'center', 'normal');
}
function drawEndScreen(ctx, state, won) {
  drawBackground(ctx, state);
  for (let i = 0; i < 11; i += 1) {
    drawCandle(ctx, 100 + i * 108, 130 + (i % 2) * 26, won || i < 2, won ? 1.35 : 1.05);
  }
  text(ctx, won ? 'ALL LAMPS LIT!' : 'THE LAST CANDLE DIES', 640, 252, 64, won ? '#ffd166' : '#9fb3c8', 'center', 'bold', FONT);
  text(ctx, won ? 'The Keeper signs your ledger and bows off the quay.' : 'The Keeper collects the light you owed.', 640, 306, 21, '#ffffff', 'center', 'italic', FONT);
  const stats = state.finalStats || { round: state.round, playerCandle: 0, keeperCandle: 0, score: 0, keeperScore: 0 };
  panel(ctx, 390, 342, 500, 150, 'rgba(3,20,30,.9)');
  text(ctx, `Final score   YOU ${stats.score}  —  KEEPER ${stats.keeperScore}`, 640, 380, 24, '#fff3c4', 'center', 'bold', FONT);
  text(ctx, `Candle left   YOU ${stats.playerCandle}  —  KEEPER ${stats.keeperCandle}`, 640, 420, 20, '#e8fbff', 'center');
  text(ctx, `Rounds played ${stats.round} · ${state.difficulty.label}${state.bestScore ? ` · Best ${state.bestScore}` : ''}`, 640, 456, 17, '#bfe9ef', 'center', 'normal');
  const fan = state.player.hand.slice(0, 4);
  fan.forEach((card, i) => {
    ctx.save();
    ctx.translate(460 + i * 120, 578);
    ctx.rotate((i - 1.5) * 0.08);
    drawCard(ctx, card, -52, -62, 104, 124, { dim: !won });
    ctx.restore();
  });
  button(ctx, state, 'start', 520, 648, 240, 46, won ? '↻  PLAY AGAIN' : '↻  RETRY');
}
function drawOverlay(ctx, state) {
  if (!state.help && !state.paused) return;
  ctx.fillStyle = 'rgba(2,10,16,.78)';
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  panel(ctx, 300, 110, 680, 500, 'rgba(4,28,40,.97)', '#ffd166');
  text(ctx, state.help ? 'HOW TO PLAY QUAY LEDGER' : 'PAUSED', 640, 152, 32, '#ffd166', 'center', 'bold', FONT);
  const lines = state.help ? [
    'Click a card (or 1–6), then click a dock (or Q / W / E).',
    'Each dock has a target. Closest under it wins the dock.',
    'Exact target = LAMP LIT: 6 damage and a fresh draw.',
    'Over target = BUST: your candle takes the damage.',
    'Tied dock: cards stay moored for the next round.',
    'Same-suit pair = CHAIN +2. Three values in a row = LEDGER RUN.',
    'Exact with three suits = FULL LEDGER, double damage.',
    'The Keeper intent card is face-up — counter it, or watch for a bluff.',
    'Ink refills each round: 3, then +1 up to 6. Space / Enter ends round.',
    'R restart · M mute · P pause · H help.',
  ] : ['The tide waits for no one — except now.', 'Press P or click Resume to return to the docks.'];
  lines.forEach((line, i) => text(ctx, line, 640, 205 + i * 34, 18, '#e8fbff', 'center', 'normal'));
  button(ctx, state, 'resume', 520, 536, 240, 46, 'RESUME');
}
export function drawTable(ctx, state) {
  state.hitBoxes = [];
  ctx.save();
  if (state.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'win') drawEndScreen(ctx, state, true);
  else if (state.screen === 'loss') drawEndScreen(ctx, state, false);
  else {
    drawBackground(ctx, state);
    drawHeader(ctx, state);
    state.docks.forEach((dock, i) => drawDock(ctx, state, dock, i));
    panel(ctx, 968, 150, 290, 306, 'rgba(24,16,44,.88)', 'rgba(195,155,255,.5)');
    text(ctx, 'COMBO LEDGER', 1113, 176, 17, '#d9c2ff', 'center', 'bold', FONT);
    const comboLines = [
      ['⚓☾⚷🔔', '4 suits: shape + colour'],
      ['CHAIN pair', '+2 to that dock total'],
      ['LEDGER RUN 4-5-6', 'refund Ink + draw'],
      ['LAMP LIT exact', '6 damage + draw'],
      ['FULL LEDGER', '3 suits exact = ×2'],
      ['BUST over target', 'your candle burns'],
      ['MOORED tie', 'cards stay next round'],
    ];
    comboLines.forEach(([head, body], i) => {
      text(ctx, head, 986, 210 + i * 32, 15, '#ffffff');
      text(ctx, body, 1242, 210 + i * 32, 12.5, '#cbb8ff', 'right', 'normal');
    });
    drawLedgerAndControls(ctx, state);
    drawHand(ctx, state);
    drawBanner(ctx, state);
    drawParticles(ctx, state);
  }
  ctx.restore();
  drawOverlay(ctx, state);
}
