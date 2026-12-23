# Stackjack in v2

Moved onto the engine on December 23, 2026 (roadmap step 3), with its v1 screens.

## How it is built

- `data.js`, `rules.js` and `ai.js`: the old game's data, rules (its `Engine` script) and computer players (its `AI` script), byte for byte. `look.css.js` is the v1 stylesheet byte for byte, and `look-ui.js` is the v1 screen script with the 15 changes in `look-ui.patches.json` (each with its reason). All of them come from `node v2/tools/v1look.js stackjack`, and a test checks that nothing else differs.
- `look.js` connects the v1 screens to the engine: every action at the screen is an engine move (your hits, stands and answers, and the computer players', which the screen plays each on its own clock as in v1; online, only the host's screen plays them). The main menu is the engine's front screen, and its Continue is the engine's saved game. The menu has "Undo, online play and more"; the Undo buttons sit at the top right, left of ☰ Menu.
- `game.js`: the old rules wrapped in `TL.defineGame`. The state is the old game's own state. The old rules keep one object per card and share it between the card list, the decks and the lines; every copy through JSON (each move, each save) splits them, so `decode` joins them up again.
- `pieces.js`: each player's nine number cards, the wild cards (two of each), score chips and the score track, for Tabletop Simulator and print and play.
- `tests/v2.test.js`: six whole games with the old computer in every seat, and random choices among every option, side by side with the old version and compared after every move; the scripts and screens checked against v1; the pieces drawn.

## What is the same

Everything you see and tap: the main menu with its fan of cards and chips, the table with your line and the other players', the cards and decks to look at, the leaderboard chips that slide, the round results, the draft, the end with each round's points, How to Play, the tips, the log and Settings. The tips you have seen come along once.

## What differs from v1

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move (Continue).
- The menu has one more button, "Undo, online play and more".
- A game in progress saved by the old page is not carried over (it would start fresh here).

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (a whole game against the three computer players, and random taps).

## Bugs found in the old version

- The old page saves a game as JSON and loads it back as it is (Continue). That splits each card's shared object in two, so after a Continue a card's change (who holds it) may not show everywhere it should. v2 joins them up again on every load; the old page is left as it is.
