# Torn Treasure

Rebuilt on the engine (December 21, 2026, roadmap step 2). The folder, ids and storage keys keep the old name `fossil-frenzy`.

## How it is built

- `data.js` and `bots.js`: the original game's data block and computer opponents (this game's own copies now), so every number and every opponent's way of playing started the same.
- `pieces.js`: the hex map tiles (enough for every board) and the table's zones: the dig site (a hex grid whose shape is the chosen board's), each player's found maps and dug maps.
- `game.js`: the rules on the engine's zones and turns. A peek is private to the player who made it (the engine's zones), a flip is public, and everything left on the board lies face down again at the end of the turn. Each seat's computer memory (what it saw, how it forgets, its slips) is kept in the game's state, so it saves, undoes and goes online with the game.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

- The rules, the boards, the tiles, who goes first (the die roll), the tie-breaks.
- The opponents think as they did: one player, whose seven skills are its dials (`ai` in `data.js`). Their levels are the library's since January 1, 2027 (below).
- The Campaign: one person against one computer shows the campaign's five opponents, each with its own board and its own opponent; beating a level outright opens the next. Progress already made on the page this game had earlier in December 2026 is kept (same storage key and shape).
- Pass & Play (any other seating): the five board sizes (Tiny to Huge, each a campaign level's board and tiles), chosen by the number of players until someone picks one.
- A match or a dig-up ending the turn by itself after a moment, two gems staying quiet until the third lands.
- A game saved by the page this game had earlier in December 2026 (Pass & Play first, else the campaign one) is carried over: board, maps, points and the opponent's memory.

## Its table

`table.js` lays Patrick's original screen out from the engine's parts (`engine/scene.js`), since December 26, 2026, and `theme.js` holds its sizes and colours. Nothing in this game draws a page of its own.
- The table: the scoreboard along the top (big scores, each player's found maps under them, tap one to dig it), the line that says what happened, the board of sand tiles (`t.map`, `engine/scene-map.js`) with the torn map faces, the dashed ring of a peek and the eye as a computer peeks, End turn bottom right, ☰ and Tiles bottom left, the card that says whose turn it is (`cover`, `t.covering`), the two films (`t.film`, `engine/scene-film.js`: a map flying together, a chest dug up), the rules reminders (a pop-up that points at the map, `by`), "What's that?" and the gem picture, and Pass & Play's rings on the tiles the others flipped since your last turn.
- On a screen wider than it is tall (a Mac, an iPad or a phone on its side) the players stand beside the board instead of above it, and the board has the full height: "The game board should be bigger on a laptop screen", the boxes on top took more room than the board (Patrick, December 31, 2026). You are on the left; the others go on round the table. Menu and Tiles stand under the left side, End turn under the right, never over a tile. It is all in one block at the end of `theme.js`; upright nothing changed.
- The main menu: Campaign (its pips, the five opponents with their small boards, locked until the one before is beaten), Pass & Play (2 to 4 names, board size, rules reminders), Continue or start a new game, How to play, Settings (the engine's screen, with prompts).
- The end: the board stays until a tap, then the results, confetti, Next (the next opponent), Play again, Main menu.
- A computer's turn is played one move at a time at the original pace (`botWait`), and its finished turn stays on the table until you tap (`pauseBefore`): that tap ends it and starts your own turn. A tap while it plays makes it go faster; until January 1, 2027 it skipped to the end, and you never saw what it had turned over.
- What a tile shows is worked out from what this seat may see (`read` in `table.js`).

What differs from the original: the number on the map that a reminder points at keeps its size (it shrank), the main menu's board keeps its tiles while you look around, and after Watch it again a new game shows its "goes first" card (it was left out).

What differs from the original:
- One game in progress is kept (the engine's save), not one per way of playing. Choosing Campaign or Pass & Play with a game in progress asks first and says which kind it is.
- Pass & Play's rings and the rules reminders already given are remembered while the page is open; the rings also through a reload.
- The Campaign's progress is the engine's (shared with the page this game had earlier in December 2026); an opponent opens only by beating the one before (no button unlocks them all: Patrick, December 27, 2026); the engine's Reset game data clears it (Campaign progress).
- The match chime plays as the second tile turns over (the engine's sound for the move) rather than when the halves meet in the film; for a computer's match too, once, with its second tile.
- Undo is in the ☰ menu. What an opponent says goes beside its picture, where it covers nothing (`rivals.clear` in `table.js`; the engine says it, `spec/rivals.md`).

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (whole games in the Campaign and in Pass & Play, with and without the films).

## December 22: the table camera, the rings kept

- The front screen's pages are places side by side: the Campaign to the right, Pass & Play to the left, "a game in progress" below.
  Starting or continuing a game moves the camera down from the front screen to the dig site; Main menu moves it back up (SPEC 3.5).
- Pass & Play's rings (the flips a player has not seen yet) are kept on this device, so a reload or Continue brings them back; a new game starts with none.
- The Tiles list says only how many there are of each tile, and how many in all (Patrick, December 27, 2026).
- The sand and paper of the tiles are named patterns, once on the page (`defs`): when the main menu had a copy of its own, Safari took the sand from every tile drawn before it went, and a tile looked at since had it back.

## Bugs found in the original game

None so far.

## Online with private peeks (checked Dec 24)
- Already in place: each device is sent only its own peek (viewFor gives the peeked tile only to the player whose turn it is), and while it's someone else's turn online the others see a curtain, not the peek (privateTurns).

## Playtest notes built (Dec 24)
- **Characters:** the five campaign opponents are Pip (a cheerful, forgetful sea-turtle hatchling), Captain Barnaby Gull (a seagull who thinks he's a pirate), Rosa (a beachcomber with a metal detector), Professor Odessa Finch (a precise map collector) and the Sand Sphinx (ancient, remembers everything). They're in `characters.js`. When a map is dug, the opponent says its line in a small bubble that fades by itself: its own line when it digs, the other when you do. Since January 1, 2027 the engine does that (`spec/rivals.md`), the lines unchanged, and each one also has a word when it wins, when it is beaten and when you first may play it (Claude's drafts), a face that goes by the score, bars for memory, focus and judgment from its real numbers, and your record.
- **Tiles button:** beside the menu during a game; it opens "Tiles in this game", how many of each there are. It is not in the menu as well (Patrick, December 27, 2026).
- **Top three:** every finished campaign game goes on that opponent's top three (the engine's new campaign leaderboards, `C.top`), ranked by how much you won or lost by, then the most points you scored, then whichever came first, each with its score. They show under each opponent on the Campaign screen, and the end screen says when a game made the list.
- **Pass & Play peek:** your peeked tile is for you; once your second tile is no match, it hides again, so you can show the screen to the next player, and their turn starts with no hand-over card. The card still comes for who goes first, and when a peeked tile is still showing (two gem pieces, without trying a third).
- **Tile numbers:** unchanged, as Patrick decided.
- **Ideas for later (Patrick, not built):** a timer on some levels (4 seconds a move or you lose your turn; 90 seconds in all or you lose; a high score for the fastest win), an extra goal on every level (win by 20 or more; win with 30 seconds left), and cosmetics to unlock (tables, tiles).

## Claude's overnight review (December 31, 2026; Claude's choices, not Patrick's decisions)

- **The line above the board tells an opponent's turn as it was:** "Rosa found a map (5)" (it said "The map goes up to your maps", then "It peeked at the dashed ring…"), a missed gem map, and what it dug even when you had just dug one yourself (only your own dig was told). Against the computer it says plainly whether your two tiles are both gems; in Pass & Play it doesn't, because others may be looking.
- **One map left to find and you hold some:** the line says that the next match ends the game and that maps you haven't dug score nothing. How many tiles are left is on the board; nothing about what was seen is told.
- **After a loss** it is "Your closest game yet", not "Your best yet"; "unlock the next level" is said only when there is one still to unlock.
- **Nothing hides on a phone with three or four people:** names are whole, maps shrink (never under 30 px) before they cover each other's numbers, "Tap to dig" (which lay over the name) is left to the green edge, what was dug has its own line, and "What's that?" stands above End turn and Tiles instead of over them.
- **A score that goes up grows from its left edge** (it grew out over the edge of the screen); a gem map on the results is as easy to read as the others; an opponent still locked can be read.
- **Five opponents, each tougher than the last.** Levels 2, 3 and 4 were the same opponent on a bigger board, so level 4 was no harder than level 2 for somebody with a good memory. Captain Barnaby Gull (2) now remembers less (memory 8.5 to 7.8, judgment 5 to 4: he also always goes for a third gem) and Professor Odessa Finch (4) more (memory 8.5 to 9.1, judgment 5 to 6). Pip, Rosa and the Sand Sphinx are as they were. Wins of a simulated player, levels 1 to 5, 200 to 300 games each: a fair memory (6 of 10) 59, 32, 25, 27, 4% before and 59, 47, 25, 14, 4% now; a good one (8 of 10) 64, 46, 43, 48, 10% before and 64, 57, 43, 34, 10% now. To go back: the `ai` lines of `novice` and `challenging` in `data.js`.
- **Your very first game is one you win** (Patrick, December 31, 2026: "when the first difficulty level is called easy, and you have to replay it 3 times, that can make you feel dumb"; the second level should be "more like what easy is now"). Pip remembers less (memory 5.2 to 1.5) and its mind wanders (`wander` .6: that often it taps any tile, whatever it remembers). Captain Barnaby Gull has the numbers Pip had (his were memory 7.8, judgment 4). Boards and tiles stay. A simulated first-timer (memory 1 to 3 of 10, no judgment) beat the old Pip in 36 to 41% of games and beats the new one in 72 to 76%; against the captain now 43% (24% before). This also makes the Easy computer in Pass & Play easier. To go back: the `ai` lines of `beginner` and `novice` in `data.js`.
- **Rosa plays as the captain used to** (memory 8.5 to 7.8, judgment 5 to 4), so that the step from level 2 to 3 is not a jump (Patrick agreed, December 31, 2026). The same first-timer wins 23% of games against her (11% before), somebody who has learned the game (memory 6, judgment 5) 44% (26%). The Medium computer in Pass & Play plays as she does. To go back: the `ai` line of `normal` in `data.js`.
- **The Sand Sphinx is a step above level 4, no longer a wall** (Patrick, December 31, 2026: "a little too hard if you think the human's only going to win 10% of the time"). Memory 9.85 to 9.2; the judgment (9 and 10s), the board and the tiles stay. Wins against it, before and now: a good memory (8 of 10) 10% and 24% (3,200 games), a fair one (6) 4% and 9%, a very good one (9.3) 30% and 51%. Professor Odessa Finch's own numbers win 42% against it, so it is still the strongest. To go back: `memory` in the `ai` line of `master` in `data.js`.

## The library's five levels (Patrick, January 1, 2027; `spec/rivals.md`)

- Pip, the captain, Rosa, the professor and the Sphinx are the five levels in order (`level` in `data.js`), in place of Beginner, Novice, Normal, Challenging and Master. Only the names changed: every opponent plays move for move as before, and progress, top threes and games in progress go on. `beginner` and the other ids stay: they are in people's progress.
- **You see who you are playing**: their picture (the face they already had in their bubble) stands in their box, right of the score; sideways it is at the bottom of the box. A touch opens the card about them.
- The first-timer that `node tools/balance.js fossil-frenzy --climb` sends up the campaign (`beginner` in `data.js`: memory 2 of 10, no judgment) wins 71, 43, 18, 6 and 3%.

## Decisions from the original game that still hold

- **One rule set:** peek (first tap, private), then flip (second tap, public), or dig one set. 31 tiles on a hexagon with its corners off. No pieces and no movement. Don't bring back the old rulebook's movement, delivery or a rule-set switch unless Patrick asks.
- **The theme:** a tile is sand face down and half a torn map face up; a match is a map put back together; "bank" is "dig up". The rules and numbers are the same as Fossil Frenzy's.
- **Campaign levels are shown by name only**, never as percentages.
- A match and a dig each play a short film, and the turn then ends by itself.
- Earlier rulings: `games/fossil-frenzy/history/DECISIONS.md`; how the opponents think: `games/fossil-frenzy/history/AI.md`.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: paper, sand and brass. Two gems stay quiet until the third lands: a chime would give it away. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Play online** (Patrick, December 27, 2026) is the Online answer in Pass & Play: the same names and board, each on their own device.

## Achievements (Patrick, December 31, 2026; Midnight January 1, 2027)

"Have an achievement for each level of Torn Treasure that you beat. And you have to get all the golds before you gold the game." Five golds, one for each opponent; opponents beaten before count (from the campaign's own progress). Midnight and the extra one are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

How often in one game against Rosa (Skilled), for a good player (memory 8 of 10, judgment 6), and against Professor Finch (Expert):

| | What | Rosa | Finch |
|---|---|---|---|
| No map left behind | win with every map you found dug up | 1 in 9 | 1 in 17 |
| Landslide | win by 20 points or more | 1 in 10 | rare |
| Crown jewels | dig up a gem map on each of the four boards that have them, over all games against a computer, won or lost | 4 in 10 | 2 in 10 |
| All eggs in one basket | win after holding three undug maps at once | 1 in 6 | 1 in 34 |
| Hot trail (extra) | find a map on three of your turns in a row; a turn spent digging breaks it | 1 in 13 | 1 in 100 |

The three wins ask for Skilled or harder. In `achievements.js`; how: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: the gold one of each page, and "Tap to start your turn". Tiles looks exactly like the menu button beside it. On a phone held sideways the choices of the setup page no longer lie on each other.
