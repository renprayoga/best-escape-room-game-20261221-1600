# The Lantern Keeper's Last Shift — an escape room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/renprayoga/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/renprayoga/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete escape room game, played offline in a desktop browser from
static files. Built for the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

## The room

Storm tide is rising and the keeper's door is held by **three locks** —
a chain and padlock, a three-digit **keypad**, and a **symbol dial**.
Everything needed is in one frame: a porthole with rain and gulls, a
shelf of shells, a painting, a hanging lantern, a coat, signal bells,
a desk, a music box and a woven rug. The clue is hidden in plain
sight: *count what the storm cannot take* — gulls on the rail, bells
by the door, shells in their row. The **inventory** bar carries what
you find; each find opens the next part of the room, and the final
lock rewards understanding the room rather than trying everything.

## How to play

- **Mouse** — hover names a hotspot, click to search or use it.
- **Inventory** — click an item to hold it, then click its target
  (click the note to read it).
- **Keypad / dial** — click the lock for its close-up; digits can be
  typed, rings turn on click.
- **H** hint (the room helps once you stall) · **M** mute ·
  **R** restart · **Esc** close a close-up.

Sounds are synthesized in the browser — rain, lock clunks, and the
music box's three notes. No network, no build step, no assets.

## Run it

Serve `game/` with any static server and open `index.html`, or open
the file directly in desktop Chrome. `main.ts` (Node 22) hands the
game and screenshots to `/output` with the dossier, as the bounty
kit requires.

## Source layout

- `game/src/config.js` — palette, hotspots, items, lock answers
- `game/src/state.js` — the puzzle chain, pure and testable
- `game/src/render-room.js` — the room in one frame, clues painted in
- `game/src/render-ui.js` — inventory, lock tracker, close-up overlays
- `game/src/input.js` — mouse and keyboard hit-testing
- `game/src/audio.js` — synthesized rain, locks and music box
- `game/src/main.js` — game loop and screenshot staging
