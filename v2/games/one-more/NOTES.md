# One More… in v2

Rebuilt on the engine (December 21, 2026, roadmap step 2). Before that it was the old page with the toolkit attached beside it.

## How it is built

- `data.js`: the old game's data block, so every number started the same (version 2's own copy now).
- `pieces.js`: the 44 cards (10 teal, 10 pink, 9 gold and 9 blue gems, 6 booms) and the table's zones: the draw pile, the row of cards dug this turn, the boom pile, booms out of the game, each player's saved gems.
- `game.js`: the rules on the engine's zones and turns, the computer players, and what the screen says.
- `tests/v2.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `v2/tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

- The rules, the deck, the shuffles and which boom leaves at each refresh: the same seed plays out exactly as before.
- The three computer players (Careful, Steady, Daring) make the same choices from the same public information. On the new-game screen they are the three levels.
- The old game's own sounds (they are built from its data block), the boom that clears itself after a moment, and the guard against tapping a boom away too fast.
- A rematch seats the loser first (after a two-player tie, whoever went second), and the end screen says who goes first next time.
- A game saved by the earlier v2 page is carried over the first time the new page opens (same cards, same seats, the computers at their old style).

## Its table

`table.js` lays Patrick's v1 screen out from the engine's parts (`engine/scene.js`), since December 26, 2026, and `theme.js` holds its sizes and colours: the cave, the seats along the top with their big scores, the draw pile, the gems dug this turn, the boom pile, the Bank bar, the main menu, How to play and the end with its confetti. Nothing in this game draws a page of its own. The 44 cards are the engine's loose pieces (`engine/scene-loose.js`), which fly between these places at version 1's pace; the score that counts up with them is `t.count`. Compared with the old screen in play, moment by moment while cards fly, and in 197 saved moments with 2 to 6 players.

What differs from the old screen: after Undo the score goes back too (it kept the old number until the next bank), and cards still landing lie in the order they will stay in.

A page that is loaded again goes back to its table, as in version 1 (`reload: 'table'`); a fresh visit shows Continue.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only.

## December 22: the table camera and the booms left

- The front screen and its New game page are places side by side in the cave: going to New game pans to the right, and back pans left.
  Starting or continuing a game moves the camera down from the front screen to the table; Main menu moves it back up (the engine's camera, SPEC 3.5).
- Beside the Bank bar: how many booms are still in the draw pile (Patrick's choice, Dec 22). It glows when a third or more of the pile is booms.

## Bugs found in the old version

None so far.

## Settings (2026-12-25)

Settings is the engine's screen, with the prompts. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Earlier rulings

What was settled in version 1 is in `v2/games/one-more/history/DECISIONS.md`. Where this file says something newer, this file wins.

## To consider when revising

Noted at Patrick's word on December 25, 2026: "We won't touch them now." Bring them up when he next revises this game, and change nothing before that. From computers playing each other (`node v2/tools/balance.js one-more`), so people may fare differently.

- **Going first helps:** the first of four players wins 32% (even would be 25%), the first of two wins 52% against 43%.
- **The three computer levels are about equal:** Careful 23%, Steady 26%, Daring 26% at a table of four.

## Play online

- **Play online** (Patrick, December 27, 2026) is under New game: two players, each on their own device.
