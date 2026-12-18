# Quay Ledger — Duel of the Three Docks

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Zikri167/makefun-quay-ledger-20261218-v2/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Zikri167/makefun-quay-ledger-20261218-v2/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original offline card duel for the [make.fun](https://make.fun) bounty
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

Out-count the Keeper at three shifting docks. Play Anchor, Moon, Key and Bell
cards toward each dock target: exact lights the lamp for heavy damage, busting
burns your own candle, tied docks stay moored. Chain same-suit pairs, build
ledger runs, land a three-suit Full Ledger, and counter the Keeper whose next
card is shown face-up — unless he is bluffing.

## Play

Serve `game/` with any static file server and open `index.html` in a desktop
browser. No network, no build step, no external assets.

- Mouse: click a card, then click a dock. Hover previews the new dock total.
- Keys: `1`–`6` pick a card, `Q`/`W`/`E` pick a dock, `Space`/`Enter` ends
  the round, `R` restart, `M` mute, `P` pause, `H` help.
- Three difficulties: Calm, Brisk (default), Storm.

## Hand in

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory
(`MAKEFUN_OUTPUT_DIR`, or `/output` in the grader) and writes `dossier.json`
with the kit's `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
