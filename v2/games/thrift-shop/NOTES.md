# Thrift Shop in v2

Moved onto the engine on December 23, 2026 (roadmap step 3), with its v1 screens.

## How it is built

- `data.js`, `sheet.js`, `rules.js`, `bots.js` and `art.js`: the old game's data, card sheet (generated from the Google Sheet by `tools/sync-sheet.js`, with the invites' scoring in `tools/scoring.json`), rules (its `Engine` script), bots (its `Bots` script) and code-drawn card art (its `Art` script). `look.css.js` is its stylesheet and `look-ui.js` its screens. They started as version 1's scripts. Since December 25, 2026 they are version 2's own files: change them directly (every difference from version 1 up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `look.js` connects the v1 screens to the engine: every rules action the screen makes is an engine move, and the game that comes back takes the old one's place in the same object, so the v1 screen's own animations and quick redraws go on as before. The bots' grabs and put-backs are engine moves too, each on its own wait; the thrift's clock and the bots run on the screen that holds the game (online, the host's). The main menu and Settings are the engine's front screen; the Undo buttons sit at the bottom left.
- `game.js`: the old rules wrapped in `TL.defineGame`. The steps where v1 let the bots act at once are one move each: Start thrifting (they choose the invite they aim for), the end of the thrift (they build), Done (they swap).
- `pieces.js`: the 120 clothing and accessory cards, the 37 invites, a figure board for each player and the Likes counters, for Tabletop Simulator.
- `tests/v2.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `v2/tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu, Settings (bots, rounds, the thrift's seconds, hand limit, bot speed, coloured backs, debug), the invites, the thrift through the face-down mess with the sand timer, grabbing, multi-select Put back, dragging and reordering the hand, building the figure (with the bonus slots and trait picks), the Changing Room Key, the reveal, the final standings, the round log, the art gallery and the invite rules, all on the fixed sideways stage with its "turn your iPad" strip. Your settings come along once.

## What differs from v1

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move.
- The menu also has the engine's rows: Play with others, Game log and replay, Report a problem.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (whole games of two rounds with a short thrift, and random taps).
- The thrift's clock is the screen's, as in v1: after a reload in the middle of a thrift it starts that thrift's seconds again.
- Online, someone playing together taps on the host's game through the host's screen; the bots and the clock run there.

## Bugs found in the old version

None so far.

## Settings (2026-12-25)

Settings is the engine's screen, with v1's numbers for the next game in it. The rows and the parts of Reset game data are in `look.js` (`settings`, `resets`).

## Decisions from version 1 that still hold

- The 2026 version of Patrick, Latrelle and Emily's game: five rounds, two Invites a round that both score, four traits (Fancy, Wacky, Cute, Spooky), a 90-second thrift from one shared face-down mess, hand limit 7, up to four cards on the figure.
- **Made for a sideways iPad**: a fixed 1180 × 820 stage; upright gets a "turn your iPad" strip.
- **Cards come from the sheet tabs "Cards 2026" and "Invites 2026"**: `node v2/games/thrift-shop/tools/sync-sheet.js` refreshes `sheet.js` and stops on a bad row. Prints no longer exist.
- **Card art is drawn in code** in `art.js`. A new or changed card needs its entry there.
- Earlier rulings: `games/thrift-shop/DECISIONS.md`.
