# Advanced Counting in v2

Moved onto the engine on December 23, 2026 (roadmap step 3); its table is the engine's own since December 26, 2026, in the same layout.

## How it is built

- `data.js` and `rules.js`: the old game's data and rules (its `Engine` script). They started as version 1's scripts and are version 2's own files.
- `table.js` lays the screens out from the engine's parts (`engine/scene.js`) and `theme.js` holds their sizes and colours: nothing in this game draws a page of its own. The main menu, the High scores, How to play, the cards, the results and the menu. The engine tells the table when it goes out of sight (`pause`), and every move carries the time of the touch (`stamp`). The sounds are in `data.js` and played by the engine.
- `game.js`: the old rules wrapped in `TL.defineGame`. The state is the old round itself. One game is one climb (Next level is a move) or one practice round. Each move carries the device's time, as the old screen passed it in, so a round's clock comes out exactly the same.
- `pieces.js`: 64 number cards with the screen's cream faces and indigo back, for Tabletop Simulator.
- `tests/v2.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `v2/tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu with its fan of cards, the name of who is playing (picked on the library's shelf since December 25, 2026: `engine/profiles.js`), Start and Continue, the High Scores with practice from any level, How to play, Settings (sound), the table, Turn them down, the cards that answer as your finger lands, the wave of turning cards, the shake on a wrong tap, the results with their records, and v1's sounds. The profiles, records and sound setting from the old game come along once, and stay on the device.

## What differs from v1

- The engine keeps the round: Undo, online play (play together, or let someone watch) and the round saved after every move.
- The game menu also has the engine's rows: Play with others, Game log and replay, Report a problem.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (a climb through three levels with a wrong tap, the menu, the scores, a practice round).
- Someone watching online sees the cards and the results; the clock is the host's.

## What changed with the engine's table (December 26, 2026)

- The High scores say who is playing (they said "undefined"). Undo turns the cards back (they stayed as they were). A finished level opened again shows its results (there was nothing to tap).

## Bugs found in the old version

None so far.

## Resume (Dec 24)
- Patrick asked for a way to pick up a game where you left it. The main menu now shows **Resume · Level C** (or **Resume · Practice C**) above v1's own Continue when the saved round isn't finished. Leaving the table (Main menu) pauses its clock, and Resume starts it again from where it stopped. 

## Settings (2026-12-25)

Settings is the engine's screen; a reset can clear the high scores and keep the profiles. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Earlier rulings

What was settled in version 1 is in `games/advanced-counting/DECISIONS.md`. Where this file says something newer, this file wins.
