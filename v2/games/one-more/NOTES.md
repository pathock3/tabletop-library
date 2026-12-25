# One More… in v2

Rebuilt on the engine (December 21, 2026, roadmap step 2). Before that it was the old page with the toolkit attached beside it.

## How it is built

- `data.js`: the old game's data block, so every number started the same (version 2's own copy now).
- `pieces.js`: the 44 cards (10 teal, 10 pink, 9 gold and 9 blue gems, 6 booms) and the table's zones: the draw pile, the row of cards dug this turn, the boom pile, booms out of the game, each player's saved gems.
- `game.js`: the rules on the engine's zones and turns, the computer players, and what the screen says. Everything you see and touch (the table, piles, the row, buttons, the menu, the new-game screen, tips, sounds, the end screen) comes from the engine.
- `tests/v2.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `v2/tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

- The rules, the deck, the shuffles and which boom leaves at each refresh: the same seed plays out exactly as before.
- The three computer players (Careful, Steady, Daring) make the same choices from the same public information. On the new-game screen they are the three levels.
- The old game's own sounds (they are built from its data block), the boom that clears itself after a moment, and the guard against tapping a boom away too fast.
- A rematch seats the loser first (after a two-player tie, whoever went second), and the end screen says who goes first next time.
- A game saved by the earlier v2 page is carried over the first time the new page opens (same cards, same seats, the computers at their old style).

## What changed (the engine's look and feel, for Patrick to tune)

- The table is the engine's: a night theme, card-sized piles with their counts, the dug row in the middle, Bank as a big button (tapping your own Saved pile also banks).
- The new-game screen is the engine's: 2 to 6 players, each a person or a computer; the old screen offered only Pass and Play (two people) or Play the AI.
- Not carried over yet (engine work to come, with the engine thread's summary screens): the counting-up scores, confetti, the "Prompts above the table" setting (the engine's first-time tips and banner do that job), the left-handed layout.
- Seat colours are the engine's Tabletop Simulator colours nearest the old ones (teal, pink, yellow, blue, purple, green).

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only.

## December 22: the table camera and the booms left

- The front screen and its New game page are places side by side in the cave: going to New game pans to the right, and back pans left.
  Starting or continuing a game moves the camera down from the front screen to the table; Main menu moves it back up (the engine's camera, SPEC 3.5).
- Beside the Bank bar: how many booms are still in the draw pile (Patrick's choice, Dec 22). It glows when a third or more of the pile is booms.

## Bugs found in the old version

None so far.

## Settings (2026-12-25)

Settings is the engine's screen, with the prompts. The rows and the parts of Reset game data are in `look.js` (`settings`, `resets`).
