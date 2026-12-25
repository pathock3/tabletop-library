# Advanced Counting in v2

Moved onto the engine on December 23, 2026 (roadmap step 3), with its v1 screens.

## How it is built

- `data.js`, `rules.js` and `sound.js`: the old game's data, rules (its `Engine` script, with the profiles) and sounds. `look.css.js` is its stylesheet and `look-ui.js` its screens. They started as version 1's scripts. Since December 25, 2026 they are version 2's own files: change them directly (every difference from version 1 up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `look.js` connects the v1 screens to the engine: a deal, a tap on a card, Turn them down, and the clock stopping for How to play (or the page going out of sight) are engine moves; the main menu and the High Scores are the engine's front screen. The Undo buttons sit at the top right.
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

## Bugs found in the old version

None so far.

## Resume (Dec 24)
- Patrick asked for a way to pick up a game where you left it. The main menu now shows **Resume · Level C** (or **Resume · Practice C**) above v1's own Continue when the saved round isn't finished. Leaving the table (Main menu) pauses its clock, and Resume starts it again from where it stopped. 

## Settings (2026-12-25)

Settings is the engine's screen; a reset can clear the high scores and keep the profiles. The rows and the parts of Reset game data are in `look.js` (`settings`, `resets`).

## Earlier rulings

What was settled in version 1 is in `games/advanced-counting/DECISIONS.md`. Where this file says something newer, this file wins.
