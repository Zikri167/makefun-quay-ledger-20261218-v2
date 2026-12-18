// World state machine: title, table rounds, Keeper replies, resolution, win and loss.
import { DIFFICULTIES, DOCK_NAMES, INK_FOR_ROUND, ROUND_LIMIT, STARTING_CANDLE, STARTING_TARGETS, clamp } from './config.js';
import { drawCards, freshDeck, refillHand, takeFromHand } from './deck.js';
import { KEEPER_TAUNTS, chooseKeeperIntent } from './keeper.js';
import { laneCombo, laneTotal, resolveDock } from './lanes.js';
import { makeRandom } from './random.js';

export function makeSide(random) {
  return { candle: STARTING_CANDLE, ink: 3, score: 0, hand: [], deck: freshDeck(random), discard: [] };
}
export function createWorld(seed = 20261218) {
  const random = makeRandom(seed);
  const state = {
    screen: 'title', seed, random, difficulty: DIFFICULTIES[1], round: 1,
    player: makeSide(random), keeper: makeSide(random),
    docks: STARTING_TARGETS.map((target, i) => ({ target, tide: i === 1 ? -1 : 1, player: [], keeper: [] })),
    selectedUid: null, hoverUid: null, hoverDock: null, intent: null,
    log: ['The Keeper lights three dock lamps. Match a target exactly to light yours.'],
    banner: null, bannerUntil: 0, taunt: 'Three docks. Three debts. Begin.',
    fogRound: false, paused: false, help: false, muted: false, shake: 0,
    animations: [], particles: [], hitBoxes: [], message: '', pendingSpecial: null,
    bestScore: 0, startedAt: 0, finalStats: null, shotMode: null, time: 0,
  };
  try { state.bestScore = Number(localStorage.getItem('quay-ledger-best') || 0); } catch { state.bestScore = 0; }
  try { state.muted = localStorage.getItem('quay-ledger-muted') === '1'; } catch { state.muted = false; }
  return state;
}
export function setBanner(state, text, kind = 'gold') {
  state.banner = { text, kind };
  state.bannerUntil = state.time + 2600;
}
export function addLog(state, line) {
  state.log.push(line);
  if (state.log.length > 7) state.log.splice(0, state.log.length - 7);
}
export function startMatch(state, difficulty = state.difficulty) {
  const fresh = createWorld(state.seed + state.round * 7919 + Math.floor(state.time));
  Object.assign(state, fresh, { difficulty, screen: 'play', muted: state.muted, bestScore: state.bestScore, shotMode: state.shotMode });
  beginRound(state, true);
  addLog(state, `Round 1 — targets ${state.docks.map((d) => d.target).join(' / ')}. Keeper intent is face-up.`);
  return state;
}
export function beginRound(state, first = false) {
  if (!first) state.round += 1;
  state.player.ink = INK_FOR_ROUND(state.round);
  state.keeper.ink = clamp(INK_FOR_ROUND(state.round) + state.difficulty.keeperInkBonus, 2, 6);
  state.fogRound = false;
  state.selectedUid = null;
  state.pendingSpecial = null;
  refillHand(state.player, state.random, state.log);
  refillHand(state.keeper, state.random, state.log);
  state.intent = chooseKeeperIntent(state);
  state.message = 'Pick a card, then a dock. Exact target lights the lamp.';
}
export function intentCard(state) {
  if (!state.intent) return null;
  return state.keeper.hand.find((card) => card.uid === state.intent.cardUid) || null;
}
function burst(state, x, y, colour, count = 18) {
  for (let i = 0; i < count; i += 1) {
    state.particles.push({
      x, y, vx: (state.random.nextFloat() - 0.5) * 260, vy: -40 - state.random.nextFloat() * 180,
      life: 0.9, colour, size: 2 + state.random.nextFloat() * 4,
    });
  }
}
export function playPlayerCard(state, uid, dockIndex, sound) {
  const card = state.player.hand.find((item) => item.uid === uid);
  if (!card || state.screen !== 'play' || state.paused) return false;
  if (card.cost > state.player.ink) { state.message = `Not enough Ink for ${card.name}.`; return false; }
  if (card.special === 'borrowed' || card.special === 'fog') {
    takeFromHand(state.player, uid);
    state.player.ink -= card.cost;
    state.player.discard.push(card);
    if (card.special === 'borrowed') {
      state.player.ink = Math.min(8, state.player.ink + 2);
      drawCards(state.player, 1, state.random, state.log);
      setBanner(state, 'BORROWED LIGHT  +2 INK · DRAW 1', 'violet');
      addLog(state, 'Borrowed Light: +2 Ink, drew a card.');
    } else {
      state.fogRound = true;
      setBanner(state, 'FOG BANK — KEEPER TOTALS HIDDEN', 'violet');
      addLog(state, 'Fog Bank rolls over the Keeper side of the docks.');
    }
    sound?.play('special');
    keeperReply(state, sound);
    return true;
  }
  if (dockIndex == null || dockIndex < 0) { state.pendingSpecial = card.special ? uid : null; state.selectedUid = uid; return false; }
  const dock = state.docks[dockIndex];
  takeFromHand(state.player, uid);
  state.player.ink -= card.cost;
  state.selectedUid = null;
  state.pendingSpecial = null;
  if (card.special === 'tide') {
    const mine = laneTotal(dock.player);
    const direction = mine <= dock.target ? -1 : 1;
    dock.target = clamp(dock.target + direction * 2, 7, 22);
    state.player.discard.push(card);
    setBanner(state, `TIDE SHIFT — ${DOCK_NAMES[dockIndex].toUpperCase()} TARGET ${dock.target}`, 'violet');
    addLog(state, `Tide Shift moved ${DOCK_NAMES[dockIndex]} target to ${dock.target}.`);
    sound?.play('special');
  } else if (card.special === 'wick') {
    const total = laneTotal(dock.player);
    if (total === dock.target + 1) {
      dock.target = total;
      setBanner(state, 'SECOND WICK — BUST BECOMES EXACT', 'violet');
      addLog(state, `Second Wick relit ${DOCK_NAMES[dockIndex]} at exact ${total}.`);
    } else {
      state.message = 'Second Wick needs a dock bust by exactly 1 — it fizzles, but the turn passes.';
      addLog(state, 'Second Wick fizzled: no dock was bust by 1.');
    }
    state.player.discard.push(card);
    sound?.play('special');
  } else {
    dock.player.push(card);
    const combo = laneCombo(dock.player);
    const total = laneTotal(dock.player);
    state.animations.push({ uid: card.uid, kind: 'snap', started: state.time });
    if (total === dock.target && combo.distinctSuits >= 3) setBanner(state, 'FULL LEDGER READY — EXACT WITH 3 SUITS!', 'gold');
    else if (total === dock.target) setBanner(state, 'LAMP LIT READY — EXACT TARGET!', 'gold');
    else if (total > dock.target) { setBanner(state, `BUST RISK — ${total} OVER ${dock.target}`, 'red'); state.shake = 7; }
    else if (combo.ledgerRun) setBanner(state, 'LEDGER RUN — REFUND + DRAW AT RESOLVE', 'teal');
    else if (combo.chainPairs > 0) setBanner(state, `CHAIN PAIR — +${combo.chainBonus} TO THE DOCK`, 'teal');
    addLog(state, `You played ${card.value} ${card.suit} to ${DOCK_NAMES[dockIndex]} (total ${total}/${dock.target}).`);
    burst(state, 330 + dockIndex * 310, 392, '#ffd166', total === dock.target ? 30 : 10);
    sound?.play(total > dock.target ? 'bust' : 'place');
  }
  keeperReply(state, sound);
  return true;
}
export function keeperReply(state, sound) {
  const card = intentCard(state);
  if (card && state.intent && card.cost <= state.keeper.ink) {
    const dockIndex = state.intent.dockIndex;
    if (state.intent.bluff) {
      state.taunt = 'You watched the wrong dock.';
      setBanner(state, 'KEEPER BLUFF — INTENT SWITCHED DOCKS!', 'red');
    } else {
      state.taunt = state.random.pick(KEEPER_TAUNTS);
    }
    takeFromHand(state.keeper, card.uid);
    state.keeper.ink -= card.cost;
    if (card.special === 'borrowed') {
      state.keeper.ink = Math.min(8, state.keeper.ink + 2);
      drawCards(state.keeper, 1, state.random, state.log);
      state.keeper.discard.push(card);
      addLog(state, 'Keeper used Borrowed Light (+2 Ink, draw).');
    } else if (card.special) {
      state.keeper.discard.push(card);
      if (card.special === 'tide') {
        const dock = state.docks[dockIndex];
        dock.target = clamp(dock.target + (laneTotal(dock.keeper) <= dock.target ? -2 : 2), 7, 22);
      }
      addLog(state, `Keeper played ${card.name}.`);
    } else {
      state.docks[dockIndex].keeper.push(card);
      const total = laneTotal(state.docks[dockIndex].keeper);
      addLog(state, `Keeper played ${card.value} ${card.suit} to ${DOCK_NAMES[dockIndex]} (total ${total}/${state.docks[dockIndex].target}).`);
      state.animations.push({ uid: card.uid, kind: 'snap', started: state.time });
    }
    sound?.play('keeper');
  }
  state.intent = chooseKeeperIntent(state);
}
export function endRound(state, sound) {
  if (state.screen !== 'play' || state.paused) return [];
  keeperReply(state, sound);
  const results = state.docks.map((dock, i) => resolveDock(dock, DOCK_NAMES[i]));
  let playerHurt = 0;
  let keeperHurt = 0;
  results.forEach((result, i) => {
    playerHurt += result.playerDamage;
    keeperHurt += result.keeperDamage;
    addLog(state, `${result.headline}: ${result.detail} Damage you ${result.playerDamage}, Keeper ${result.keeperDamage}.`);
    if (result.playerRun) {
      state.player.ink = Math.min(8, state.player.ink + 1);
      drawCards(state.player, 1, state.random, state.log);
    }
    if (result.keeperRun) drawCards(state.keeper, 1, state.random, state.log);
    if (result.playerTotal === result.target && result.playerTotal > 0) drawCards(state.player, 1, state.random, state.log);
    if (result.keeperTotal === result.target && result.keeperTotal > 0) drawCards(state.keeper, 1, state.random, state.log);
    const dock = state.docks[i];
    if (!result.moored) {
      state.player.discard.push(...dock.player);
      state.keeper.discard.push(...dock.keeper);
      dock.player = [];
      dock.keeper = [];
    }
    dock.target = clamp(dock.target + dock.tide, 8, 21);
    if (state.random.chance(0.3)) dock.tide *= -1;
  });
  state.player.candle -= playerHurt;
  state.keeper.candle -= keeperHurt;
  state.player.score += keeperHurt;
  state.keeper.score += playerHurt;
  const best = results.slice().sort((a, b) => (b.keeperDamage + b.playerDamage) - (a.keeperDamage + a.playerDamage))[0];
  setBanner(state, `${best.headline}  ·  KEEPER −${keeperHurt}  ·  YOU −${playerHurt}`, keeperHurt >= playerHurt ? 'gold' : 'red');
  if (playerHurt >= 6) state.shake = 10;
  sound?.play(keeperHurt > playerHurt ? 'winRound' : 'loseRound');
  if (state.keeper.candle <= 0 || state.player.candle <= 0 || state.round >= ROUND_LIMIT) {
    finishMatch(state, sound);
  } else {
    beginRound(state);
    addLog(state, `Round ${state.round}: targets ${state.docks.map((d) => d.target).join(' / ')}, Ink refilled.`);
  }
  return results;
}
export function finishMatch(state, sound) {
  const won = state.keeper.candle <= 0 || (state.player.candle > 0 && state.player.candle >= state.keeper.candle && state.round >= ROUND_LIMIT);
  state.screen = won ? 'win' : 'loss';
  state.finalStats = {
    won, round: state.round, playerCandle: Math.max(0, state.player.candle),
    keeperCandle: Math.max(0, state.keeper.candle), score: state.player.score,
    keeperScore: state.keeper.score,
  };
  if (won && state.player.score > state.bestScore) {
    state.bestScore = state.player.score;
    try { localStorage.setItem('quay-ledger-best', String(state.bestScore)); } catch { /* offline table still plays */ }
  }
  sound?.play(won ? 'win' : 'loss');
}
