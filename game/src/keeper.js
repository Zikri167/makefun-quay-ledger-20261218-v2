// The Keeper: a readable harbour rival whose next card and dock are shown face-up.
import { laneCombo, laneTotal, previewTotal } from './lanes.js';

export function scoreKeeperMove(state, card, dockIndex) {
  const dock = state.docks[dockIndex];
  if (card.special) return card.special === 'borrowed' ? 3.2 : 1.4;
  const before = laneTotal(dock.keeper);
  const after = previewTotal(dock.keeper, card);
  const playerTotal = laneTotal(dock.player);
  let score = 0;
  if (after === dock.target) score += 14;
  else if (after > dock.target) score -= 9 + (after - dock.target);
  else score += (after / dock.target) * 5;
  if (after > playerTotal && playerTotal <= dock.target) score += 3.5;
  if (before <= playerTotal && after > playerTotal) score += 2;
  const combo = laneCombo([...dock.keeper, card]);
  score += combo.chainPairs * 1.6 + (combo.ledgerRun ? 2.4 : 0);
  score -= card.cost * 0.55;
  if (dock.target <= 12) score += 0.8;
  return score;
}
export function chooseKeeperIntent(state) {
  const keeper = state.keeper;
  const affordable = keeper.hand.filter((card) => card.cost <= keeper.ink);
  if (affordable.length === 0) return null;
  const moves = [];
  for (const card of affordable) {
    for (let dockIndex = 0; dockIndex < state.docks.length; dockIndex += 1) {
      moves.push({ card, dockIndex, score: scoreKeeperMove(state, card, dockIndex) });
    }
  }
  moves.sort((a, b) => b.score - a.score);
  const skill = state.difficulty.keeperSkill;
  const poolSize = Math.max(1, Math.round(moves.length * (1.05 - skill)));
  const chosen = moves[state.random.nextInt(Math.min(poolSize, moves.length))];
  const bluff = state.random.chance(state.difficulty.bluffChance);
  const shownDock = bluff ? (chosen.dockIndex + 1 + state.random.nextInt(2)) % 3 : chosen.dockIndex;
  return { cardUid: chosen.card.uid, dockIndex: chosen.dockIndex, shownDock, bluff };
}
export const KEEPER_TAUNTS = [
  'The tide owes me, not you.',
  'Count again, ledger-keeper.',
  'That dock was mine at dusk.',
  'A lamp for every debt.',
  'Mind the bust, little clerk.',
];
