# Blockzilla

Patrick's abstract area game for 2 to 4 players. Built December 27, 2026 from his rulebook ("Blockzilla Rulebook") and his sheet of boards ("Blockzilla boards"), both in Google Drive.

## How it is built

- `data.js` every number: the boards, the pieces on a turn, the colours. `rules.js` the rules, over the engine's `TL.grid` (its `areas` finds the connected areas). The pieces each player has follow from the board: its spaces shared out evenly, the rest stay empty. A test holds them to his sheet.
- `bots.js` the computer players: they fill the rest of the board at random many times and take the space that mattered most. How well each level plays: below, The five levels.
- The campaign: `campaign` in `data.js`, the engine's `t.ladder` and `t.pips` in `table.js`. A campaign game has `camp` in its state; its opponent plays by its level's `ai`, as the same monster does in a custom game.
- `pieces.js` the chips and the two boards for Tabletop Simulator, and the drawing of the monsters. `table.js` the screens, `theme.js` sizes and colours. The board is the engine's `t.map`, which learned square spaces for this game.
- Every piece is a move of its own (`place`), so Undo takes back one piece at a time, until your turn is over.

## What Patrick decided (his documents)

- Any empty space, touching or not. The largest area without corners wins; ties go to the next largest, and so on.
- Two players on squares: 1, then 2 each turn. On hexes: 2, then 4. Three players: 1, 2, 3, then 3. Four: 1, 2, 3, 4, then 4. With fewer pieces left, place what you have.
- Nobody uses the middle of a hex board.
- Basic is the recommended size, Mini good practice, Advanced for when Basic gets stale. Huge "should not even be defined", so it is not.
- Tap once to see the piece, again to place it, with a setting to turn that off. Choose your chip's colour.
- Whoever goes first changes from game to game.

## The campaign (Patrick, December 31, 2026)

"Blockzilla, you open it up and it has a very complicated screen for starting a new game." So the main menu has Campaign first, and all there was to set is behind Custom game, with Play online (calmer since January 1, 2027: an opponent's level opens on a touch, the number of games is under More options; `spec/setup-page.md`). He said yes to these five: Mini square against somebody much easier than Easy, Basic square against Easy, Basic hex between Easy and Medium, Advanced square against Medium, Advanced hex against Hard. One game each; beating one outright opens the next, a tie doesn't.

- "When the first difficulty level is called easy, and you have to replay it 3 times, that can make you feel dumb": the first one is there to be beaten. How often a newcomer wins: below.
- Harder but not much longer, as he asked the same day: about 4, 9, 5, 16 and 8 turns each on levels 1 to 5, because a hex turn is four pieces. Rumbles is the longest.
- Claude's: the names Nibbles and Blockzilla (the other three are the computers' of a custom game), what is said about each, their colours and the two new faces. Whoever plays in an opponent's colour meets it in the next one.
- Each monster is a gold achievement (below). Until January 1, 2027 it was the best player there is; it is easier now (below), and whoever had the gold of before has all five.

## The five levels (Patrick, January 1, 2027; `spec/rivals.md`)

- One player for all five. Its dials are each monster's `ai` in `data.js`: how many endings it imagines (`times`), how often it only makes its own block bigger and does not look at yours (`own`), how often it puts a piece just anywhere (`wander`, Nibbles alone). With three spaces or fewer left every one of them looks properly (`few`).
- **The steps are even now.** A simulated newcomer (`beginner`: half their pieces only make their own block bigger) won 72, 21, 2, 0 and 0% before and wins 72, 43, 29, 10 and 0% now (400 games each, `node tools/balance.js blockzilla --climb`). Somebody who looks a piece ahead: 77, 48, 36, 8 and 0% before, 73, 72, 84, 57 and 0% now (150 games each). Nibbles is as it was.
- **Blockzilla can be beaten now** (Patrick, January 1, 2027: "Blockzilla's master difficulty level is too hard. … most players I feel like will never beat it. … I think the master difficulty level should still be worse than perfect"). It imagined 900 endings a piece and never forgot to look at your blocks; now 16, and one piece in ten it only minds its own block. To go back: `ai: { times: 900 }`. Wins against it (500 games each), before and now: the newcomer 0 and 3%; a good player, as strong as Rumbles, 0 and 26%; a better one (`times` 20, `own` .1) 0 and 66%; one that imagines 150 endings 12 and nearly 100%. Rumbles stays as it was: the newcomer beats it in 10% and the good player in about half of their games.
- **A custom game has the same five monsters**, all open, with Person in front. Each level is its own monster, with its name and face; a level that is taken twice gets another monster playing just as well, so that no two look alike (`cast` in `table.js`, `faces` in `rules.js`). Easy, Medium and Hard in somebody's choices became Skilled, Expert and Master, about as strong as they were (`oldLevels`).
- **You see who you are playing**: a touch on a monster beside its name opens the card about it. Touches on the board are as they were.

## Readings of ours, until he says otherwise

**Confirmed by Patrick, December 27, 2026 ("Keep them all"):** a match with 3 or 4 players goes to the first to win 2 games (3 in the longer match). The rest of this list is still ours.

- A match for three or four players is "first to 2" or "first to 3" wins. His document weighs points per place (1 to 4) and knock-out tournaments and settles on neither.
- Tied all the way down: nobody gets that game and the next one decides. In a single game it is a shared win.
- The first player of the first game is chosen at random.
- Left out: his micro and "excessive" boards, the "floret" shape, and his list of wild ideas (expansions, unlocks).
- Each seat's monster has its own number of eyes (1 to 4), so nobody has to tell colours apart.

## What the computers say (December 27, 2026)

Whoever goes first wins as often as whoever goes second (two players, Basic squares, 200 games: 100 to 102). Hard beat Medium in 30 of 30 games, Medium beats random play. (The levels of then; those of now are above.)

## Claude's overnight review (December 31, 2026)

- After a tie, the board lights the area that decided (the second or third largest), and the line under it says at how many it was tied. At the end each seat shows its next areas in place of "0 left".
- A simple imagined person, who only looks one piece ahead, beat Easy in 38 of 40 games at Basic size, Medium in 7 of 40 and Hard in 1 of 40. Hard thinks for less than a tenth of a second a piece on the review computer.
- On the Mini square board for two, good players nearly always tie all the way down (Hard against Medium: 12 of 14). It is his practice size, so it stays.
- While you play, each monster's biggest area stands on a brighter ground, so the number beside its name can be found on the board. Areas of the same size all do; a single piece never does.
- On an iPhone the name on the main menu stands lower, clear of ‹ Library, which lay over it.
- On an iPhone on its side the names and the end stand beside the board, which has the whole height (above it they left the finished board less than an inch).

## Achievements (January 1, 2027)

Gold is the campaign, one for each monster, as in Torn Treasure. The last, **Biggest block in town**, also comes from Blockzilla beaten in a custom game (on any board, a single game or a match), and then counts for them all; a win shared with it does not count. Midnight and the extra one are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

How often in one game on the Basic boards, for a good player (as strong as Rumbles), against Skilled; a much stronger one gets each of them more often than not:

| | What | How often |
|---|---|---|
| All over town | win on Skilled or harder on Square and Hex, Basic and Advanced, over all games. Stompy, Rumbles and Blockzilla beaten in the campaign count; Basic Square takes a custom game (Chomper is Capable) | 8, 7, 4 and 3 in 10 |
| One big happy block | win on Skilled or harder, all your pieces in one block | 1 in 5 |
| Twice the town | win on Skilled or harder, your biggest block twice as big as theirs | 1 in 8 |
| Crowded town | win against three at once, all on Skilled or harder, on any board | 1 in 4 |
| Photo finish (extra) | the biggest blocks tie and the next ones decide, against anybody | 1 in 22: luck |

The two blocks don't count on a Mini board, where they are easy. In `achievements.js`; how: `spec/achievements.md`.

## Rivals with a voice and a face (Patrick, January 1, 2027: "build all of it")

Since then each monster says something when its biggest block first reaches three or grows by two or more at once (`talk` in `data.js`), when yours does, and at the end. Its mood goes by the biggest blocks; the bars are Planning (how many endings it imagines) and Attention (how seldom it forgets your blocks). Your record against each is on their card. The lines are Claude's drafts. Any of it can go again ("if I don't like it, I'll just ask you to remove it from specific games"): `spec/rivals.md` says how.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Campaign on the menu, Play, Next.
