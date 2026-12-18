// Quay Ledger table constants: docks, candle life, ink, suits and colours.
export const TABLE_WIDTH = 1280;
export const TABLE_HEIGHT = 720;
export const STARTING_CANDLE = 24;
export const HAND_SIZE = 6;
export const ROUND_LIMIT = 12;
export const EXACT_DAMAGE = 6;
export const BUST_DAMAGE = 2;
export const LANE_WIN_CAP = 5;
export const CHAIN_BONUS = 2;
export const DOCK_NAMES = ['Salt Dock', 'Moon Dock', 'Bell Dock'];
export const DOCK_KEYS = ['Q', 'W', 'E'];
export const STARTING_TARGETS = [11, 14, 17];
export const DIFFICULTIES = [
  { id: 'calm', label: 'Calm', keeperSkill: 0.35, bluffChance: 0.0, keeperInkBonus: 0 },
  { id: 'brisk', label: 'Brisk', keeperSkill: 0.8, bluffChance: 0.14, keeperInkBonus: 1 },
  { id: 'storm', label: 'Storm', keeperSkill: 1.0, bluffChance: 0.28, keeperInkBonus: 2 },
];
export const SUITS = {
  anchor: { id: 'anchor', label: 'Anchor', glyph: '⚓', colour: '#159a8c', deep: '#0b5f57', pale: '#d9f4ee' },
  moon: { id: 'moon', label: 'Moon', glyph: '☾', colour: '#5b5bd6', deep: '#33338c', pale: '#e2e2fb' },
  key: { id: 'key', label: 'Key', glyph: '⚷', colour: '#d9930d', deep: '#8a5a05', pale: '#fbeecd' },
  bell: { id: 'bell', label: 'Bell', glyph: '🔔', colour: '#d64570', deep: '#8c2747', pale: '#fbe0e9' },
  special: { id: 'special', label: 'Lantern', glyph: '★', colour: '#7c4dbd', deep: '#4a2a78', pale: '#eadffb' },
};
export const INK_FOR_ROUND = (round) => Math.min(6, 2 + round);
export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
