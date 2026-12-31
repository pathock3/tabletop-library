# Blockzilla

Patrick's abstract area game for 2 to 4 players. Built December 27, 2026 from his rulebook ("Blockzilla Rulebook") and his sheet of boards ("Blockzilla boards"), both in Google Drive.

## How it is built

- `data.js` every number: the boards, the pieces on a turn, the colours. `rules.js` the rules, over the engine's `TL.grid` (its `areas` finds the connected areas). The pieces each player has follow from the board: its spaces shared out evenly, the rest stay empty. A test holds them to his sheet.
- `bots.js` the computer players: they fill the rest of the board at random many times and take the space that mattered most. Easy imagines 6 endings, Medium 40, Hard 900.
- `pieces.js` the chips and the two boards for Tabletop Simulator, and the drawing of the monsters. `table.js` the screens, `theme.js` sizes and colours. The board is the engine's `t.map`, which learned square spaces for this game.
- Every piece is a move of its own (`place`), so Undo takes back one piece at a time, until your turn is over.

## What Patrick decided (his documents)

- Any empty space, touching or not. The largest area without corners wins; ties go to the next largest, and so on.
- Two players on squares: 1, then 2 each turn. On hexes: 2, then 4. Three players: 1, 2, 3, then 3. Four: 1, 2, 3, 4, then 4. With fewer pieces left, place what you have.
- Nobody uses the middle of a hex board.
- Basic is the recommended size, Mini good practice, Advanced for when Basic gets stale. Huge "should not even be defined", so it is not.
- Tap once to see the piece, again to place it, with a setting to turn that off. Choose your chip's colour.
- Whoever goes first changes from game to game.

## Readings of ours, until he says otherwise

**Confirmed by Patrick, December 27, 2026 ("Keep them all"):** a match with 3 or 4 players goes to the first to win 2 games (3 in the longer match). The rest of this list is still ours.

- A match for three or four players is "first to 2" or "first to 3" wins. His document weighs points per place (1 to 4) and knock-out tournaments and settles on neither.
- Tied all the way down: nobody gets that game and the next one decides. In a single game it is a shared win.
- The first player of the first game is chosen at random.
- Left out: his micro and "excessive" boards, the "floret" shape, and his list of wild ideas (expansions, unlocks).
- Each seat's monster has its own number of eyes (1 to 4), so nobody has to tell colours apart.

## What the computers say (December 27, 2026)

Whoever goes first wins as often as whoever goes second (two players, Basic squares, 200 games: 100 to 102). Hard beat Medium in 30 of 30 games, Medium beats random play.

## Claude's overnight review (December 31, 2026)

- After a tie, the board lights the area that decided (the second or third largest), and the line under it says at how many it was tied. At the end each seat shows its next areas in place of "0 left".
- A simple imagined person, who only looks one piece ahead, beat Easy in 38 of 40 games at Basic size, Medium in 7 of 40 and Hard in 1 of 40. Hard thinks for less than a tenth of a second a piece on the review computer.
- On the Mini square board for two, good players nearly always tie all the way down (Hard against Medium: 12 of 14). It is his practice size, so it stays.
- While you play, each monster's biggest area stands on a brighter ground, so the number beside its name can be found on the board. Areas of the same size all do; a single piece never does.
- On an iPhone the name on the main menu stands lower, clear of ‹ Library, which lay over it.
- On an iPhone on its side the names and the end stand beside the board, which has the whole height (above it they left the finished board less than an inch).

## Achievements (Patrick, December 31, 2026)

One gold, **Biggest block in town**: win a game against the computer on Hard. His words: "just beating the computer on hard difficulty one time". One Hard computer at the table is enough, on any board, and a single game or a match. A win shared with a Hard computer does not count. The title is Claude's. Platinum waits for him. In `achievements.js`; how: `spec/achievements.md`.
