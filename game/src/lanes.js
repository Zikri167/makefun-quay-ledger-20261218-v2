// Dock maths: totals, chain pairs, ledger runs, full ledgers and round resolution.
import { BUST_DAMAGE, CHAIN_BONUS, EXACT_DAMAGE, LANE_WIN_CAP } from './config.js';

export function laneCombo(cards) {
  const suited = cards.filter((card) => !card.special);
  const suitCounts = {};
  for (const card of suited) suitCounts[card.suit] = (suitCounts[card.suit] || 0) + 1;
  const chainPairs = Object.values(suitCounts).filter((count) => count >= 2).length;
  const values = [...new Set(suited.map((card) => card.value))].sort((a, b) => a - b);
  let ledgerRun = false;
  for (let i = 0; i + 2 < values.length; i += 1) {
    if (values[i + 1] === values[i] + 1 && values[i + 2] === values[i] + 2) ledgerRun = true;
  }
  return {
    chainPairs,
    chainBonus: chainPairs * CHAIN_BONUS,
    ledgerRun,
    distinctSuits: Object.keys(suitCounts).length,
  };
}
export function laneTotal(cards) {
  const base = cards.reduce((sum, card) => sum + card.value, 0);
  return base + laneCombo(cards).chainBonus;
}
export function previewTotal(cards, extraCard) {
  return laneTotal(extraCard && !extraCard.special ? [...cards, extraCard] : cards);
}
export function laneVerdict(total, target) {
  if (total === target) return 'exact';
  return total > target ? 'bust' : 'safe';
}
export function resolveDock(dock, dockName) {
  const playerTotal = laneTotal(dock.player);
  const keeperTotal = laneTotal(dock.keeper);
  const playerCombo = laneCombo(dock.player);
  const keeperCombo = laneCombo(dock.keeper);
  const result = {
    dockName, playerTotal, keeperTotal, target: dock.target,
    playerDamage: 0, keeperDamage: 0, moored: false, headline: '', detail: '',
    playerRun: playerCombo.ledgerRun, keeperRun: keeperCombo.ledgerRun,
  };
  const playerBust = playerTotal > dock.target;
  const keeperBust = keeperTotal > dock.target;
  if (playerBust && keeperBust) {
    result.playerDamage = BUST_DAMAGE;
    result.keeperDamage = BUST_DAMAGE;
    result.headline = 'DOUBLE BUST';
    result.detail = `${dockName}: both crews overshot ${dock.target}.`;
  } else if (playerBust) {
    result.playerDamage = BUST_DAMAGE;
    result.keeperDamage = keeperTotal > 0 ? 0 : 0;
    result.playerDamage += keeperTotal > 0 ? 2 : 0;
    result.headline = 'BUST!';
    result.detail = `${dockName}: you reached ${playerTotal} over ${dock.target}.`;
  } else if (keeperBust) {
    result.keeperDamage = BUST_DAMAGE + (playerTotal > 0 ? 2 : 0);
    result.headline = 'KEEPER BUSTS';
    result.detail = `${dockName}: the Keeper reached ${keeperTotal} over ${dock.target}.`;
  } else if (playerTotal === dock.target && keeperTotal === dock.target) {
    result.moored = true;
    result.headline = 'TWO LAMPS LIT';
    result.detail = `${dockName}: both exact on ${dock.target}; cards stay moored.`;
  } else if (playerTotal === dock.target) {
    const full = playerCombo.distinctSuits >= 3;
    result.keeperDamage = EXACT_DAMAGE * (full ? 2 : 1);
    result.headline = full ? 'FULL LEDGER — LAMP LIT!' : 'LAMP LIT!';
    result.detail = `${dockName}: exact ${dock.target}${full ? ' with three suits, damage doubled' : ''}.`;
  } else if (keeperTotal === dock.target) {
    const full = keeperCombo.distinctSuits >= 3;
    result.playerDamage = EXACT_DAMAGE * (full ? 2 : 1);
    result.headline = full ? 'KEEPER FULL LEDGER' : 'KEEPER LAMP LIT';
    result.detail = `${dockName}: the Keeper hit exact ${dock.target}.`;
  } else if (playerTotal === keeperTotal) {
    result.moored = playerTotal > 0;
    result.headline = playerTotal > 0 ? 'MOORED — TIED' : 'QUIET DOCK';
    result.detail = `${dockName}: tied at ${playerTotal}; cards stay for next round.`;
  } else if (playerTotal > keeperTotal) {
    result.keeperDamage = Math.min(LANE_WIN_CAP, playerTotal - keeperTotal);
    result.headline = 'DOCK WON';
    result.detail = `${dockName}: ${playerTotal} beats ${keeperTotal}.`;
  } else {
    result.playerDamage = Math.min(LANE_WIN_CAP, keeperTotal - playerTotal);
    result.headline = 'DOCK LOST';
    result.detail = `${dockName}: Keeper ${keeperTotal} beats your ${playerTotal}.`;
  }
  if (playerCombo.chainPairs > 0) result.detail += ` Chain +${playerCombo.chainBonus}.`;
  if (playerCombo.ledgerRun) result.detail += ' Ledger Run: refund + draw.';
  return result;
}
