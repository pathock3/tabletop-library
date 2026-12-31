# Advanced Counting

Moved onto the engine on December 23, 2026 (roadmap step 3); its table is the engine's own since December 26, 2026, in the same layout.

## How it is built

- `data.js` and `rules.js`: the original game's data and rules (its `Engine` script). They are this game's own files now.
- `table.js` lays the screens out from the engine's parts (`engine/scene.js`) and `theme.js` holds their sizes and colours: nothing in this game draws a page of its own. The main menu, the High scores, How to play, the cards, the results and the menu. The engine tells the table when it goes out of sight (`pause`), and every move carries the time of the touch (`stamp`). Its one sound of its own, the chime that climbs with the numbers, is in `game.js` (its steps in `data.js`); the rest is the engine's shared set.
- `game.js`: the original rules wrapped in `TL.defineGame`. The state is the original round itself. One game is one climb (Next level is a move) or one practice round. Each move carries the device's time, as the original screen passed it in, so a round's clock comes out exactly the same.
- `pieces.js`: 64 number cards with the screen's cream faces and indigo back, for Tabletop Simulator.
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

- One way in, not Start, Resume and Continue: **Play** lists levels A to M, and you pick any you have unlocked (the one after your highest completed level is open too). With nothing completed and no round left, Play goes straight to level A.
- The round you left is marked **In progress** in that list and goes on from where it stopped; its clock waits. A practice round goes on from its row in High scores. Starting another round replaces it.
- Each level you have finished shows its best time in that list (Claude's overnight review, December 31, 2026), so you see what there is to beat without a trip to High scores.
- Play, High scores, How to play and Settings are four buttons of one look, under the cards.

## Settings (2026-12-25)

Settings is the engine's screen; a reset can clear the high scores and keep the profiles. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Earlier rulings

What was settled before the move to the engine is in `games/advanced-counting/history/DECISIONS.md`. Where this file says something newer, this file wins.

## Achievements (Patrick, December 31, 2026)

"Give an achievement for every level" and "6x5 for gold": levels A to H (4 to 30 cards) are gold. Levels I to M (36 to 64) are platinum, which is Claude's reading of the two together; `GOLD` in `achievements.js` moves the line. Mistakes and time do not matter, practice does not count, and levels finished before do (from the high scores). How: `spec/achievements.md`.
