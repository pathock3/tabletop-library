# Kingslayer in v2

Moved onto the engine on December 23, 2026 (roadmap step 3), with its v1 screens.

## How it is built

- `data.js`, `rules.js` and `bots.js`: the old game's data, rules (its `Engine` script) and computer houses with the Rules Lab's simulator (its `Bots` script, with `Sim`), byte for byte. `look.css.js` is the v1 stylesheet byte for byte, and `look-ui.js` is the v1 screen script with the 14 changes in `look-ui.patches.json` (each with its reason). All of them come from `node v2/tools/v1look.js kingslayer`, and a test checks that nothing else differs.
- `look.js` connects the v1 screens to the engine: your ravens, banners, council cards and Continue after a summary are engine moves; the main menu, the new-game screen, the Rules Lab and Simulate are the engine's front screen; the menu has "Undo, online play and more". The Undo buttons sit at the top left, beside the ☰ button.
- `game.js`: the old rules wrapped in `TL.defineGame`. The state is the old game's own state plus the last summary read. The computer houses play inside each of your moves, exactly as far as the old screen let them.
- `pieces.js`: the council and duration cards, a vault and a banner for each house, coins, the crown and the Royal Treasury track, for Tabletop Simulator and print and play.
- `tests/v2.test.js`: ten whole games with random taps (4 to 10 houses, every level, a changed rule), side by side with the old version and compared after every move; the scripts and screens checked against v1; the pieces drawn.

## What is the same

Everything you see and tap: the main menu, the new-game screen (houses, level, Teach me), the table of houses, the ravens with bribes, the banners (tap twice), the council cards and their modes, the round summaries, How to play, the tips, the Rules Lab with its presets and notes, and Simulate. Your settings, rule changes, presets, notes and the tips you have seen come along once.

## What differs from v1

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move.
- The menu has one more button, "Undo, online play and more"; the Rules Lab opened from the end of a game is on the front screen.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (whole games, Play again, the Rules Lab and Simulate).

## Bugs found in the old version

None so far.
