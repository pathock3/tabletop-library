# One More…

Rebuilt on the engine (December 21, 2026, roadmap step 2). Before that it was the original page with the engine attached beside it.

## How it is built

- `data.js`: the original game's data block, so every number started the same (this game's own copy now).
- `pieces.js`: the 44 cards (10 teal, 10 pink, 9 gold and 9 blue gems, 6 booms) and the table's zones: the draw pile, the row of cards dug this turn, the boom pile, booms out of the game, each player's saved gems.
- `game.js`: the rules on the engine's zones and turns, and what the screen says.
- `bots.js`: the computer players.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

- The rules, the deck, the shuffles and which boom leaves at each refresh: the same seed plays out exactly as before.
- How to play says what the game does (December 31, 2026, Claude's overnight review): step 2 is Bank, like the button; a boom clears itself; the last boom never leaves.
- The boom that clears itself after a moment, and the guard against tapping a boom away too fast.
- A game saved by the page this game had earlier in December 2026 is carried over the first time the new page opens (same cards, same seats, Careful, Steady and Daring as Easy, Medium and Hard).

## Who goes first, and the 1-gem start (Patrick, December 31, 2026)

- **Whoever wins goes second in the next game against the same opponent**, after Play again (as the rulebook and the original had it) and now also after Custom game on the main menu: `rematch: true` in `game.js`, the engine's (it remembers the last finished game and who sat where; the computer is the same opponent at any level). After a tie, whoever went second goes first. Somebody new, or no game finished yet: at random. The end screen says who goes first next time.
- **Settings: Second player starts with 1 gem**, off unless switched on (his choice: with the winner going second, the gem would help the winner). On, whoever goes second starts with it saved, in the race for two only. `rules.headStart` in `data.js` is how many; the row is the engine's `headStart`. A game in progress keeps what it started with.
- Measured with the best play on both sides, worked out exactly, a tie counting half: without the gem the first player wins 54 of 100, with it 51. Two Medium computers, 1,500 games each: 53 and 51.

## Its table

`table.js` lays Patrick's original screen out from the engine's parts (`engine/scene.js`), since December 26, 2026, and `theme.js` holds its sizes and colours: the cave, the seats along the top with their big scores, the draw pile, the gems dug this turn, the boom pile, the Bank bar, the main menu, How to play and the end with its confetti. Nothing in this game draws a page of its own. The 44 cards are the engine's loose pieces (`engine/scene-loose.js`), which fly between these places at the original's pace; the score that counts up with them is `t.count`. Compared with the original screen in play, moment by moment while cards fly, and in 197 saved moments with 2 to 6 players.

Banking is a tap on Bank, on the gems themselves, or on your own pile beside your score, which glows then (the pile answers since December 31, 2026, Claude's overnight review; it only glowed before).

What differs from the original: after Undo the score goes back too (it kept the old number until the next bank), and cards still landing lie in the order they will stay in.

Since December 31, 2026 (Claude's overnight review) nothing lies over the Bank bar any more: on a sideways iPad eight or more gems covered the Bank button, so the gems keep above it; on an iPhone the line that says what happened ran over the counts of booms and cards, so it stands above Bank there. The iPad upright is as it was.

A page that is loaded again goes back to its table, as in the original (`reload: 'table'`); a fresh visit shows Continue.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only.

## December 22: the table camera and the booms left

- The front screen, Campaign (to the right) and Custom game (to the left) are places side by side in the cave.
  Starting or continuing a game moves the camera down from the front screen to the table; Main menu moves it back up (the engine's camera, SPEC 3.5).
- Beside the Bank bar: how many booms are still in the draw pile (Patrick's choice, Dec 22). It glows when a third or more of the pile is booms.

## Bugs found in the original game

None so far.

## The computer players (Claude's overnight review, December 31, 2026)

The original's Careful, Steady and Daring were about equally strong. The levels are now Easy, Medium and Hard, and really differ. They still read only what everybody at the table sees.

- **Easy** (saves at about 3 gems on a new pile) and **Medium** (about 4) weigh the gems at risk against the next card and save sooner than the odds say. They do not look at the score.
- **Hard** plays the best there is in the race for two: `bots.js` works out the exact chance of winning from every position, once, in about a tenth of a second. It saves at about 6 on a new pile, and far behind it risks 10 or more. With three or more players (not on the New game page) it weighs the odds, boldly.
- Measured, two players, thousands of games, ties left out: Hard beats Easy 67 to 33 and Medium 56 to 44; Medium beats Easy 66 to 34. It is a game of luck: the old Steady lost to the best play only 47 to 53, so nobody can be much stronger than Hard, and a person can always win.
- **On the Custom game page (New game until December 31, 2026) Play the AI holds three buttons, Easy, Medium and Hard, and each starts the game**: as many taps as before, and nothing to set (Patrick had cut the page to this few choices). At the table the level stands small under the computer's score.
- A game kept from before opens as it was; its computer plays its level's new way.

## Settings (2026-12-25)

Settings is the engine's screen, with the prompts. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Earlier rulings

What was settled before the move to the engine is in `games/one-more/history/DECISIONS.md`. Where this file says something newer, this file wins.

## To consider when revising

From computers playing each other (`node tools/balance.js one-more`), so people may fare differently.

- **Going first helps with more than two as well.** The first of four Medium computers wins 31% (even would be 25%). For two, see Who goes first above.

## The campaign (Patrick, December 31, 2026)

"And one more. Use the same size deck for all of it. Just change the difficulty level of the opponent." We read "one more" as this game. The cards and the race to 20 are the same in all five; only `risk` in `ai` differs, and the last rival plays the exact best as Hard does. `campaign` in `data.js`; a campaign game has `camp` in its state, and its computers play by the level's `ai`. How: `spec/table.md`. The names and lines are Claude's. The page that was New game is Custom game, with the same buttons.

Won by the Easy, Medium and Hard computer in your seat (700 games): Pebble 78, 84, 81%; Flint 56, 69, 72; Ruby 37, 52, 58; Sapphire 30, 44, 50; the Dragon 30, 40, 45. Luck does the rest: nobody plays better than Hard.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: glass in an empty cave, with an echo. Each gem of a run rings higher, and the boom takes the whole cave. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Play online** (Patrick, December 27, 2026) is under Custom game: two players, each on their own device.

## Achievements (Patrick, December 31, 2026)

One gold, **Nerves of steel**: win a game against the computer on Hard. His words: "just beating the computer on hard difficulty one time". A win shared with a Hard computer does not count. The title is Claude's. Platinum waits for him. In `achievements.js`; how: `spec/achievements.md`.
