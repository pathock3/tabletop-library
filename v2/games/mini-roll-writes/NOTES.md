# Mini Roll & Writes in v2

Moved onto the engine on December 23, 2026 (roadmap step 3), with its v1 screens; since December 26, 2026 the engine's table draws them.

## How it is built

- `data.js`, `rules.js` and `bots.js`: the old game's data, rules (its `Engine` script) and computer wizard (its `Bots` script). They started as version 1's scripts. Since December 25, 2026 they are version 2's own files: change them directly (every difference from version 1 up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `table.js`: the screens, laid out from the engine's parts (`engine/scene.js`), in version 1's layout; `theme.js` has their sizes and colours. Every action is an engine move: yours, the other wizard's in Pass & Play, and the computer's, which this screen makes at its own pace after each Tap to continue (`cue`; online, only the host's screen). The dice tumble in the engine (`roll`). The Undo buttons sit at the top right. The main menu is drawn just small enough to fit when a saved game makes it longer (`whole`), and a game's tile is never cut.
- `game.js`: the game's sounds (`soundBook`), and the old rules wrapped in `TL.defineGame`. The state is the old game's own state; the old rules say whose turn it is.
- `pieces.js`: a pad of sheets for each of the four games and their dice (two ten-sided, two six-sided), for Tabletop Simulator.
- `tests/v2.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `v2/tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu with the wizard's hat and the four games, each game's setup (the computer at Easy, Normal or Hard, or Pass & Play; how long; the match; Teach me as I play), the four boards, the tumbling dice, the Tap to continue results, the pass-the-iPad screens, the tips, How to play with the judgment calls, the menu, and v1's sounds. Your settings and the tips you have seen come along once.

## What differs from v1

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move.
- What Undo may not take back in Fair play (`undoStops` in `game.js`, December 26, 2026): no roll and no move of the computer wizard.
- The menu also has the engine's rows: Play with others, Game log and replay, Report a problem.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (a Wizard Darts match and a Target Practice game against the computer, and random taps through all four games).
- Online, two people play together at one screen's seat; each playing one wizard on their own device is not offered yet (v1 had no online play).

## Bugs found in the old version

None so far.

## Each wizard on their own device (Dec 24)
- Pass & Play is now two engine seats, so it can be played online (Menu → Play with others), each wizard on their own device. Each device is sent only what that wizard may see (the old rules' own viewFor: the other wizard's hidden Battleship numbers, an unrevealed Liar's Dice die), each wizard can act only on their own turn, and the "Pass to …" screens drop away because the device is theirs (the engine's frame.own). At one shared screen everything is as in v1, with v1's own hand-over screens.

## Settings (2026-12-25)

Settings is the engine's screen, opened by v1's gear. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Decisions from version 1 that still hold

- Four two-player games in one box, from Patrick's "Mini Roll & Writes" doc. Open rules questions and earlier rulings: `games/mini-roll-writes/DECISIONS.md`.

## To consider when revising

Noted at Patrick's word on December 25, 2026: "We won't touch them now." Bring them up when he next revises this game, and change nothing before that. From computers playing each other (`node v2/tools/balance.js mini-roll-writes`), so people may fare differently.

- **Where's the Lie?: whoever starts wins 59%.** The other three games are fair.
- **Hard is no better than Normal** in Wizard Battleship (65% and 67%) and Target Practice (55% and 57%).
