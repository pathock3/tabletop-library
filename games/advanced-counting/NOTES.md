# Advanced Counting

Moved onto the engine on December 23, 2026 (roadmap step 3); its table is the engine's own since December 26, 2026, in the same layout.

## How it is built

- `data.js` and `rules.js`: the original game's data and rules (its `Engine` script). They are this game's own files now.
- `table.js` lays the screens out from the engine's parts (`engine/scene.js`) and `theme.js` holds their sizes and colours: nothing in this game draws a page of its own. The main menu, the High scores, How to play, the cards, the results and the menu. The engine tells the table when it goes out of sight (`pause`), and every move carries the time of the touch (`stamp`). Its one sound of its own, the chime that climbs with the numbers, is in `game.js` (its steps in `data.js`); the rest is the engine's shared set.
- `game.js`: the original rules wrapped in `TL.defineGame`. The state is the original round itself. One game is one climb (Next level is a move) or one practice round. Each move carries the device's time, as the original screen passed it in, so a round's clock comes out exactly the same.
- `pieces.js`: 49 number cards with the screen's cream faces and indigo back, for Tabletop Simulator.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the fan of cards on the main menu, the High Scores with practice from any level, How to play, Settings (sound), the table, Turn them down, the cards that answer as your finger lands, the wave of turning cards, the shake on a wrong tap, and the results with their records. The profiles, records and sound setting from the original game come along once, and stay on the device.

## What differs from the original

- The main menu (below).
- The engine keeps the round: Undo, online play (play together, or let someone watch) and the round saved after every move.
- The game menu also has the engine's rows: Play with others, Report a problem.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (a climb through three levels with a wrong tap, the menu, the scores, a practice round).
- Someone watching online sees the cards and the results; the clock is the host's.

## What changed with the engine's table (December 26, 2026)

- No game says which profile is playing (Patrick, December 26, 2026: profiles belong to the library only); the records are still kept for each. Undo turns the cards back (they stayed as they were). A finished level opened again shows its results (there was nothing to tap).

## Undo and the records (Claude's overnight review, December 31, 2026)

- Undo took back anything, so a wrong tap could be undone and the level still finished with 0 mistakes, a record. Now (`undoStops` in `game.js`) it takes back only cards turned while looking; a Flip, every tap while counting, the clock's stops and a dealt level stand.

## The results (Claude's overnight review, December 31, 2026)

- The results take no touch until they show (`resultsin` in `theme.js`): a quick second tap on the last card pressed the Next level button nobody could see yet, and the results, with their records, were skipped. The button answers at once when it shows.
- **Again**, beside Next level (or Main menu, or Done after practice), deals the level just finished once more, in a new order: before, beating your time took Menu, Main menu, Play and the level. It is the `deal` move with the same level, so it counts for the records like any other round; a practice round stays practice.
- How to play opens at once (it waited half a second, as the results do).

## A phone on its side (Claude's overnight review, December 31, 2026)

- The menu lies in two columns there: in one, Report a problem hung off the bottom of the screen, even scrolled. Checked at that size: the main menu, How to play, Settings, Choose a level, High scores and practice at levels C and M, to the results.

## Bugs found in the original game

None so far.

## The main menu (Patrick, December 26, 2026)

- One way in, not Start, Resume and Continue: **Play** lists the levels, and you pick any you have unlocked (the one after your highest completed level is open too). With nothing completed and no round left, Play goes straight to 2×2.
- The round you left is marked **In progress** in that list and goes on from where it stopped; its clock waits. A practice round goes on from its row in High scores. Starting another round replaces it.
- The list shows no times (Patrick, December 31, 2026: "we also don't need to say how fast you've completed each level on the level select screen"); High scores has them.
- Play, High scores, How to play and Settings are four buttons of one look, under the cards.

## Settings (2026-12-25)

Settings is the engine's screen; a reset can clear the high scores and keep the profiles. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Earlier rulings

What was settled before the move to the engine is in `games/advanced-counting/history/DECISIONS.md`. Where this file says something newer, this file wins.

## The levels (Patrick, December 31, 2026)

- "I don't think the levels should be called by letters anymore. They should just be called 2 by 2, etc." A level is called by its grid everywhere (`Engine.nameOf`). The letters are only the names of the records in a save, so they stay in `data.js`.
- "I don't think the game needs to go past 6 by 6 … I guess it can go to 7 by 7": 7×7 is the last level. 7×8 and 8×8 are gone; whoever finished one of them has every level open, and its record stays in the save, unseen (`pastLevels`). A round left on one of the two can't be gone on with.

## Achievements (Patrick, December 31, 2026)

"Give an achievement for every level", then "5 by 5 should be good enough for gold" and "platinum is for 6 by 6". So every level up to 5×5 is gold, and 5×6 and 6×6 are Midnight (5×6 is on the way there: Claude's reading). Midnight never asks for more: two extra ones are for who goes on, **Count to 49** (7×7) and **Not one slip** (5×5 or bigger with no mistake), ideas of Claude's that he had built on January 1, 2027 ("just implement them"). Elsewhere mistakes do not matter, time never does, practice does not count, and levels finished before do (from the high scores). How: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Flip and OK. The levels are pieces, with their stars and times.
