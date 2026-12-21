# The Keeper's Last Tide

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/adzinsyariif/escape-room-1222-entry/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/adzinsyariif/escape-room-1222-entry/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Play in browser](https://img.shields.io/badge/play-game%2Findex.html-orange)](game/index.html)

A one-room escape game for the make.fun bounty `best-escape-room-game-20261221-1600`.
You are locked in a lighthouse keeper's flooded chart room as the tide rises under
the door. Three locks hold it shut — a brass key, a dial wheel, and a bolt lever —
and every clue is hidden in plain sight.

## The chain

1. Search the plant pot on the desk — the keeper gardened with his tools.
2. Unscrew the desk drawer: a brass key and a UV torch.
3. Shine the UV torch on the storm painting; hidden ink names the hour the light
   died, and the stopped wall clock agrees.
4. That hour opens the safe's keypad. Inside: the dial wheel's iron crank.
5. The tide chart circles three heights in red — set the door dial to them.
6. Key, dial, then turn the bolt lever toward the rising tide, as the chart's
   arrow climbs. Dawn is on the other side.

## How to play

- **Mouse:** click objects to examine them; click an inventory item to select it,
  then click where to use it. The safe keypad and door dial open as zoom panels.
- **Keyboard:** `1`–`4` select inventory, digits type the keypad, arrow keys turn
  the dial, `Tab` + `Enter` cycles and activates hotspots, `H` asks for a hint
  (offered only after 60 seconds without progress), `Esc` steps back, `R` restarts.
- Timer, objective, lock lamps and inventory are always on screen. All art is
  canvas vector drawing and all sound is WebAudio synthesis — no assets, no network.

## Run it

Serve `game/` with any static server and open `index.html`, e.g.
`python3 -m http.server -d game 8080`, then visit `http://localhost:8080`.
Screenshot scenes: `?shot=start|play|keypad|end` (see `shots.json`).

Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Structure

- `game/index.html` — the page; loads `game/src/main.js` and nothing else.
- `game/src/main.js` — boot, frame loop, HUD, wiring input into the puzzle chain.
- `game/src/room-art.js` — the whole room as vector art; owns hotspot geometry.
- `game/src/puzzles.js` — game state and the chained clue logic, hints included.
- `game/src/panels.js` — examine zooms plus the keypad and dial panels.
- `game/src/inventory.js` — the four items, their icons, and the inventory bar.
- `game/src/audio.js` — synthesized rain, clicks, clunks, creaks; no audio files.
- `game/src/input.js` — mouse/keyboard into logical room coordinates.
- `game/src/shots.js` — the four screenshot scenes staged from real game state.
- `main.ts` — copies `game/` + `screenshots/` to the output and writes the dossier.
- `vendor/makefun-game.ts` — the make.fun dossier library, vendored unchanged.

## License

MIT — see [LICENSE](LICENSE).
