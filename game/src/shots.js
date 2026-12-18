// Screenshot staging: fixed-seed real table states for cover, title, win and loss.
import { buildCardCatalogue, findCard, findSpecial } from './cards.js';
import { DIFFICULTIES } from './config.js';
import { addLog, beginRound, setBanner, startMatch } from './world.js';

let shotUid = 90000;
function stagedCard(catalogue, suit, value) {
  const base = value == null ? findSpecial(catalogue, suit) : findCard(catalogue, suit, value);
  return { ...base, uid: shotUid++ };
}
function stageCover(state) {
  startMatch(state, DIFFICULTIES[1]);
  const catalogue = buildCardCatalogue();
  state.round = 4;
  state.player.candle = 21;
  state.keeper.candle = 17;
  state.player.score = 18;
  state.keeper.score = 11;
  state.player.ink = 4;
  state.keeper.ink = 3;
  state.docks = [
    { target: 14, tide: 1, player: [stagedCard(catalogue, 'anchor', 5), stagedCard(catalogue, 'moon', 6), stagedCard(catalogue, 'key', 3)], keeper: [stagedCard(catalogue, 'bell', 8), stagedCard(catalogue, 'anchor', 4)] },
    { target: 17, tide: -1, player: [stagedCard(catalogue, 'bell', 7), stagedCard(catalogue, 'bell', 5)], keeper: [stagedCard(catalogue, 'key', 9), stagedCard(catalogue, 'moon', 5)] },
    { target: 11, tide: 1, player: [stagedCard(catalogue, 'moon', 4), stagedCard(catalogue, 'anchor', 4)], keeper: [stagedCard(catalogue, 'key', 6), stagedCard(catalogue, 'bell', 3)] },
  ];
  state.player.hand = [
    stagedCard(catalogue, 'anchor', 9),
    stagedCard(catalogue, 'moon', 2),
    stagedCard(catalogue, 'key', 6),
    stagedCard(catalogue, 'bell', 8),
    stagedCard(catalogue, 'tide'),
    stagedCard(catalogue, 'anchor', 3),
  ];
  state.keeper.hand = [
    stagedCard(catalogue, 'moon', 7),
    stagedCard(catalogue, 'bell', 2),
    stagedCard(catalogue, 'key', 4),
    stagedCard(catalogue, 'anchor', 6),
    stagedCard(catalogue, 'borrowed'),
  ];
  state.intent = { cardUid: state.keeper.hand[0].uid, dockIndex: 1, shownDock: 1, bluff: false };
  state.selectedUid = state.player.hand[5].uid;
  state.hoverUid = state.player.hand[5].uid;
  state.taunt = 'Count again, ledger-keeper.';
  state.log = [
    'Round 4: targets 14 / 17 / 11. Keeper intent is face-up.',
    'You played 3 key to Salt Dock — 5+6+3 is exact, three suits!',
    'Keeper played 5 moon to Moon Dock (total 14/17).',
    'FULL LEDGER ready on Salt Dock: exact 14, damage doubled.',
  ];
  setBanner(state, 'FULL LEDGER — LAMP LIT ON SALT DOCK!', 'gold');
  state.bannerUntil = state.time + 60000;
  state.message = 'Anchor 3 selected — previews: Salt bust, Moon exact 17, Bell exact 11.';
}
function stageEnd(state, won) {
  startMatch(state, DIFFICULTIES[1]);
  const catalogue = buildCardCatalogue();
  state.round = won ? 7 : 8;
  state.player.candle = won ? 9 : 0;
  state.keeper.candle = won ? 0 : 13;
  state.player.score = won ? 31 : 17;
  state.keeper.score = won ? 15 : 29;
  state.bestScore = 31;
  state.player.hand = [
    stagedCard(catalogue, 'anchor', 8),
    stagedCard(catalogue, 'moon', 9),
    stagedCard(catalogue, 'key', 7),
    stagedCard(catalogue, 'bell', 6),
  ];
  state.finalStats = {
    won, round: state.round, playerCandle: state.player.candle,
    keeperCandle: state.keeper.candle, score: state.player.score, keeperScore: state.keeper.score,
  };
  state.screen = won ? 'win' : 'loss';
}
export function applyShotMode(state, shot) {
  if (!shot) return false;
  state.shotMode = shot;
  if (shot === 'cover') stageCover(state);
  else if (shot === 'title') { state.screen = 'title'; state.bestScore = 31; }
  else if (shot === 'win') stageEnd(state, true);
  else if (shot === 'loss') stageEnd(state, false);
  else return false;
  window.__quayShotReady = shot;
  return true;
}
export { beginRound };
