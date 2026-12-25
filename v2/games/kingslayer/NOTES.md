# Kingslayer in v2

Moved onto the engine on December 23, 2026 (roadmap step 3), with its v1 screens.

## How it is built

- `data.js`, `rules.js` and `bots.js`: the old game's data, rules (its `Engine` script) and computer houses with the Rules Lab's simulator (its `Bots` script, with `Sim`). `look.css.js` is its stylesheet and `look-ui.js` its screens. They started as version 1's scripts. Since December 25, 2026 they are version 2's own files: change them directly (every difference from version 1 up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `look.js` connects the v1 screens to the engine: your ravens, banners, council cards and Continue after a summary are engine moves; the main menu, the new-game screen, the Rules Lab and Simulate are the engine's front screen; the menu has "Undo, online play and more". The Undo buttons sit at the top left, beside the ☰ button.
- `game.js`: the old rules wrapped in `TL.defineGame`. The state is the old game's own state plus the last summary read. The computer houses play inside each of your moves, exactly as far as the old screen let them.
- `pieces.js`: the council and duration cards, a vault and a banner for each house, coins, the crown and the Royal Treasury track, for Tabletop Simulator and print and play.
- `tests/v2.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `v2/tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu, the new-game screen (houses, level, Teach me), the table of houses, the ravens with bribes, the banners (tap twice), the council cards and their modes, the round summaries, How to play, the tips, the Rules Lab with its presets and notes, and Simulate. Your settings, rule changes, presets, notes and the tips you have seen come along once.

## What differs from v1

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move.
- The menu has one more button, "Undo, online play and more"; the Rules Lab opened from the end of a game is on the front screen.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (whole games, Play again, the Rules Lab and Simulate).

## Bugs found in the old version

None so far.

## Friends in computer houses (Dec 24)
- Patrick asked for friends online to take the computer seats. Every house is now an engine seat: you, then a computer player for each other house, named after its house once the game is dealt (the engine's new `seatNames`). Online, the host can hand a computer house to a friend ("Play Tyrell") and take it back; the friend plays it from their own screen, with its coins and cards, and the computer carries on from where they left off when it gets the house back.
- Each person reads their own round summary; the computer houses wait until everyone has read it. The negotiation and the vote wait for every person, as they wait for you on your own.
- The screen's house is the screen's seat (v1's fixed ME follows it); every move is made by its own seat, so a house can't act for another.

## Settings (2026-12-25)

Settings is new here (v1 had none): beside How to play on the main menu, and in the menu. The rows and the parts of Reset game data are in `look.js` (`settings`, `resets`).
