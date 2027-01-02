# One best player who makes mistakes (SPEC 3.5d)

How the computer players of a game are written, made weaker level by level, and measured. Who they are and what shows of them: `spec/rivals.md`. What Patrick wants, in his words: `docs/OWNER-PREFERENCES.md`, "Levels and rivals".

## The rule

Patrick, January 2, 2027, of every game that was not on it yet: "we basically design a model that aspires to play perfectly, and then depending on the game, that may be our highest difficulty level, like if there's enough randomness to the game that a human can still beat it. Or if it's basically impossible to beat them playing perfectly, then we do with that the same thing we do with all the easier difficulty levels, which is we figure out which attributes a worse player, what are the ways in which we want it to be worse, ways that might reflect how human players play worse, ways that might make the game more fun for the human player. And then we basically are able to tune the difficulty by adjusting those traits, which would inherently basically guarantee, that worse difficulty levels perform worse, because we literally tell them to make more mistakes."

- **The levels are one player, and each mistake is a dial** (Patrick, January 2, 2027: "we literally tell them to make more mistakes"). Never a brain of its own for a level, and never a mix of two brains: then nothing promises that the higher one is better. Write the best player first; then ask how people play this game worse (they forget, count by feel, take the first thing that looks good, stop too soon, get greedy, mind only themselves), and let a dial say how often that happens. A weaker level has every dial at least as bad as the one above it.
- **A custom game needs dials of its own** wherever the campaign's rivals play on different boards, sizes or numbers: what makes a rival stronger on a small board can be less than the next one's on a big one. Flip Wizard's custom games once went by the campaign's numbers, and Capable beat Skilled there.
- **Whether a mistake happens this time** comes from the `random` the chooser is given, or, in a game that plays its computers inside its own rules, from a seed made of everything that lies on the table. Put in what differs from game to game (the cards on show, the dice): OMG Babies! once left that out, and the third parent never stopped to think on the first day of any game.

## Is the climb right?

`node tools/balance.js <id> --climb` sends a beginner (`beginner`: dials that play like somebody's very first game) up the campaign and says how often they beat each rival. The steps should be about even: no cliff, and the first one usually won. `--good` sends somebody who plays well instead (level 4; with three levels half-way between the last two): that is how hard the top level is.

**`node tools/balance.js <id> --ladder` says whether every level beats the one below it in a game of one's own**, with as many games as it takes to be sure. Run it after every change to a dial; `--all --ladder` does every game, and the Saturday checkup runs that (`spec/testing.md`).

## Moving a game to it

1. **Look at what it has**: the levels' ids in `bots`, in `table.js` (a `LEVELS` list for the Custom game page), in saved choices (`look-choices`), in achievements and in `tests/balance.js`.
2. **One player**: where each level has a brain of its own, keep the best one and find the dials that weaken it. The numbers of the old levels are often dials already.
3. **The campaign**: give each entry one of the five `level`s, in order; keep its `id`, name, line and board. Ids are people's progress.
4. **Wire it** as `spec/rivals.md` says; delete the game's own level names, the `LEVELS` list and the texts that say Easy, Medium or Hard. Where a text needs a name, ask for it.
5. **Old saves**: easy, medium and hard become casual, skilled and master by themselves. Where another one is nearer in strength, say so with `old`. Map what the game itself kept (`look-choices`) with `Rivals.level(id)`.
6. **The screen**: a picture for each rival, `t.face` at every computer's seat, and look at iPad and iPhone sizes.
7. **Measure** before and after (`--climb`, and the old test), record the games again, and update the game's `NOTES.md`, the list in `spec/rivals.md` and the changelog.

**What trips people up**
- A campaign game's `level` in an old save is what it was then. `Rivals.level(id, s)` and `dials(id, s)` go by `s.camp`; never read `players[i].level` yourself.
- A gold for beating Hard keeps its id and goes on counting: `beatHard` knows `master`. Its words must not name the level. One for a lower level is `TL.achievements.beat(id, x)`, a harder win counts too, and its words are `TL.rivals.orHarder(id)` (`spec/achievements.md`).
- `help` is put together when the game loads: write it with `TL.rivals.name`, not with a name.
- `viewFor` must let `camp` and `style` through, or the table cannot say who it is.
- A game with more computer players than one has a picture at each seat; `t.opponent(seat)` takes the seat's own name, and the line on the card is that of the rival with that name, if there is one.
- A game that runs by the clock: `sheets.rival` of its own, with `stops: true` (Flip Wizard).
- A rematch goes by who sat where, by name: with rivals' names, another rival is another opponent.
- Class names: `.t-face` is a side of a card. The picture is `.t-who`.
- A game with its computer players inside its own rules (`tests/balance.js`) measures with `--climb` too: `play` gets `beginner` as the level of the first seat, and `Rivals.dials('beginner')` answers.
