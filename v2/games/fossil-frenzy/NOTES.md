# Torn Treasure in v2

Rebuilt on the engine (December 21, 2026, roadmap step 2). The folder, ids and storage keys keep the old name `fossil-frenzy`.

## How it is built

- `data.js` and `bots.js`: the old game's data block and computer opponents, byte for byte (a test checks both), so every number and every opponent's way of playing is the same.
- `pieces.js`: the hex map tiles (enough for every board) and the table's zones: the dig site (a hex grid whose shape is the chosen board's), each player's found maps and dug maps.
- `game.js`: the rules on the engine's zones and turns. A peek is private to the player who made it (the engine's zones), a flip is public, and everything left on the board lies face down again at the end of the turn. Each seat's computer memory (what it saw, how it forgets, its slips) is kept in the game's state, so it saves, undoes and goes online with the game.
- `tests/v2.test.js`: games between computers and games of random taps played side by side with the old version, compared after every move; the engine's fuzz on every board; a peek seen only by the player who made it; carrying over an earlier v2 save.

## What is the same

- The rules, the boards, the tiles, who goes first (the die roll), the tie-breaks.
- The opponents: Beginner, Normal and Master on the new-game screen are the campaign's three kinds of opponent (levels 1, 2 to 4, and 5), with the same memory, slips and judgment.
- The Campaign: one person against one computer shows the engine's campaign screen with the five levels (Beginner to Master), each with its own board and its own opponent; beating a level outright opens the next. Progress already made on the earlier /v2/ page is kept (same storage key and shape).
- Pass & Play (any other seating): the five board sizes (Tiny to Huge, each a campaign level's board and tiles), chosen by the number of players until someone picks one.
- The old sounds, a match or a dig-up ending the turn by itself after a moment, two gems staying quiet until the third lands.
- A game saved on the earlier /v2/ page (Pass & Play first, else the campaign one) is carried over: board, maps, points and the opponent's memory.

## What changed (the engine's look and feel, for Patrick to tune)

- The table, the hex board, the new-game screen, the menu, tips and the end screen are the engine's.
- Computer opponents can also sit in Pass & Play, in a game of 2 to 4 (Beginner, Normal or Master).
- The campaign also records your best score on each level you beat.
- Not carried over yet: the two films (a map flying together, a chest being dug up) are now a flash and a short pause. Pass & Play's rings on tiles the others flipped since your last turn are not carried over yet.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only.

## Bugs found in the old version

None so far.
