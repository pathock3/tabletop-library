# Levels and rivals (SPEC 3.5d)

Who a person plays against when it is the computer: five levels with the same names in every game, one best player in each game made weaker by dials, rivals with a name and a face, and a campaign of them. What Patrick wants from it, in his words: `docs/OWNER-PREFERENCES.md`, "Levels and rivals".

Code: `engine/modules/rivals.js` (`TL.rivals`, no page) and `engine/scene-rivals.js` (what is on the screen). Their top comments list every call. The campaign's progress is `TL.campaign`'s, as before (`spec/table.md`). The example is `games/one-more`.

**On it now**, with five levels: One More…, Torn Treasure, Blockzilla, Flip Wizard, GLADIATORS, Treasures of Time, Zombie Force 2, Mountaineering, Mini Roll & Writes, This Means WAR! (no characters: see below). With three: Triathlon, OMG Babies!, Thrift Shop, Kingslayer, Stackjack, Dig Dig BOOM!, Pokémon Roll!. The others keep their own until each is moved; nothing changes for them.

**Opponents that are no characters** (This Means WAR!, where you meet a faction): `dials` for all five levels, no `campaign`, and `as: (view, seat) => ({ name, what })` says who sits there. The card then has that name, the level, its bars and your record for that level; the picture is the table's `rivals.art`. Its campaign is `game.campaign` with levels of its own (`needs`, or `any` of some: `engine/modules/campaign.js`).

**A game with three levels and no campaign** gives `levels: 3` and `dials` for `casual`, `skilled` and `master`, and no `campaign`; its choice of a level is `Rivals.levels.map(l => [l.id, l.name])`. A computer player's place at the table opens the card about them: `t.opponent(i) ? { open: 'rival', arg: i } : {}` on the part that shows their name. Where each level has a way of playing of its own, the dials are empty and the chooser goes by `Rivals.level(id)`.

## The five levels

| id | Name | In a game with three |
|---|---|---|
| `casual` | Casual | yes |
| `capable` | Capable | |
| `skilled` | Skilled | yes |
| `expert` | Expert | |
| `master` | Master | yes |

**The names stand in `LEVELS` in `engine/modules/rivals.js` and nowhere else.** A game, a help page, an achievement or a setting that says one asks: `TL.rivals.name('master')`. `tests/rivals.test.js` renames them all and fails for a game on the levels that still says an old one, or writes one in its code. An id never changes: it is in people's saves.

## In a game

```js
const Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, styles: D.styles, old: D.oldLevels, beginner: D.beginner });
```

- **Dials** are the game's own numbers for how well its one best player plays (how much it remembers, how far ahead it looks, how often it judges right), in `data.js`. A level takes them from `dials[id]`, or from the `ai` of the rival at that level, so a campaign that has `ai` in each entry needs no `dials`. The top level is the best player as it is, unless hardly anybody would ever beat that one: then it makes a few mistakes too (Patrick, January 1, 2027, of Blockzilla: "most players I feel like will never beat it. … the master difficulty level should still be worse than perfect"). Aim for a good player, about as strong as level 4, who wins one game in four against it, and a very strong one clearly more; a beginner wins a few in a hundred.
- **`defineGame`**: `...Rivals.game` and `bots: Rivals.bots((view, dials, moves, random) => move)`. `botWait` asks for the same numbers: `Rivals.dials(level, s)`.
- **`setup`**: `Rivals.setup(s, o)` writes `s.camp` (a campaign game) or `s.style`. The chooser reads only `dials`, never the level's id. Where everybody acts at once it needs its own seat, too, the last thing it is given: `(view, dials, moves, random, ctx, seat)`.
- **A level can be another game, not only another opponent**: its entry in the campaign holds whatever differs (a board, a size, a rule), and `setup` reads it from `Rivals.rival(s)`, as Blockzilla's boards and Flip Wizard's grids do from their lists.
- **Several rivals at once**: an entry of the campaign names them in `who`; `people` gives each a line of their own for the card, and `Rivals.names(level, n)` who sits at a custom table of that level. Give such a game `dials` for its custom games as well as each entry's own `ai`: four weak rivals are as hard to beat as one good one.
- **Styles** are for a game where going wrong in different ways can be felt and hardly changes how hard the level is. Leave them out otherwise: then nothing about styles shows.

## On the screen (`engine/scene-rivals.js`)

| Call | What |
|---|---|
| `rivals: { art: (t, who) => part, look, shade }` in the table | a rival's picture, used at the table and on the card; the looks of the game's own pop-ups |
| `t.face(seat, look)` | their picture at the table, always there; a touch opens the card: name, line, level, style. The computer players wait until it is closed |
| `t.about(seat)` | 'Skilled · Aggressive', where there is room for it |
| `t.opponent(seat)` | all of it as data |
| `t.campaignPage` | says level and style on each rival by itself; `high: true`: your high score against them too, won or not; `streaks: true`: your current and best streak against each, 0 too, also against one still locked (a custom game counts) |
| `t.streaks(id, look)` | those two numbers, Current streak and Best streak, anywhere else |
| `t.high(seat)` | for the end of a game: 'New high score against Flint: 14 (it was 9)'; with `best`: 'New best win against Flint: 20 to 3 (it was 20 to 7)'; before the first win, with `best.until`: 'Your best try against Flint: 18 of 20' |
| `t.levelPick(level, act, { names, art, streaks })` | the Custom game page's choice of a rival, all open, in one line (`spec/setup-page.md`); `streaks: true`: your streaks against the one picked, under it |

Put the picture where a touch does nothing yet: in One More… a touch on a pile can bank, so it stands across from the pile.

## What makes a rival somebody

Five things a game gets by filling in data; each one left out simply is not there. Patrick, January 1, 2027: "build all of it", and "if I don't like it, I'll just ask you to remove it from specific games."

| What | Comes from | To take it away |
|---|---|---|
| **What they say**: a bubble that comes out of their face on the table when they score, lose a lot, when you score, and at the end | `says: { score, lose, yours, win, beaten, think }` of a rival (`think`: before a move, when the game's `botSays` says so), each a line or several (used in turn, 60 letters at most), and `points` or `moment` | leave the line out |
| **Mood**: happy, smug or worried, by how far ahead they are | `points` with `goal`, or `standing`. A small face in the corner of the picture; with `moods: true` in the table's `rivals` the game's drawing shows it (`who.mood`, `TL.scene.rivals.expression`) | leave `points` and `standing` out |
| **Bars** on the card: how they play | `skills: [{ name, of: dials => 0 … 1 }]`, in words a player would use, from the numbers they really play by | `bars: false` |
| **Your record** on the card: won, lost, current streak, best streak, your best | by itself, in a game of one person against the computer; `points` for the best score (`lower: true` when few is good), or `best` where it is something else: in One More… the fewest gems your rival had when you won, "20 to 3". A best that only a win can set says what stands there before the first one: `until`, in One More… the most gems you had in a loss, "18 of 20" | |
| **A story** before and after a level | `story: { before, after, art }` of a rival, as in any campaign (`engine/shell.js`) | |

**The Rivals page** in the library's menu (`engine/offline/rivals-shelf.js`) has everybody from every game with a campaign of rivals: picture, line, level, bars and your record, and a dark shape for who is still locked. It fills itself: `tools/rivals.js` asks the games as the library is built, and shows what it found when it is run. A picture has to be one drawing that needs nothing else from the game's page, or a `face`; otherwise the page shows the first letter.

- **Nothing may give away what is hidden.** `points`, `moment`, `standing` get the view of the person at the screen, never the state. In One More… nothing shows the mood a computer's turn is in.
- **Something to look at first** (a castle turned over, how a fight ended): `waits(t)` in the table holds the computer players while it is true, and in a game that has it every pop-up does (This Means WAR!).
- **Nothing slows play or covers the table.** A bubble never waits and takes no touch. It comes out of the face `t.face(seat)` shows (Patrick, January 1, 2027: "it should just use the face that's already on the screen"): no second picture and no name, its tail on the face, on the side and in the size that cover least (buttons and `clear` count most, then pieces, then words). With no face on the screen, as on some end screens, it has the small picture and the name, and lies where nothing is; where there is no such place, or a pop-up is open, it is not said. So every game with rivals who speak shows `t.face` at its table, and best on its end screen too (One More…). It waits until the pieces lie still; the last word waits while `wait(t)` of the table's `rivals` says the end is not on the screen yet. `clear: [looks]` in the table's `rivals` names places it keeps off, as what you need now or where words come later. `big` is the smallest change worth a word.
- A record is kept as `rival:<id>`, one entry each, so two devices never undo each other's; Settings → Reset game data has it as a part of its own. A game counts once, also after Undo or a reload.
- **Two streaks against each rival, in every game that keeps a record** (Patrick, January 2, 2027: "each difficulty level should now also track your current win streak, which may be 0, as well as your best streak. Current streak, best streak"): wins in a row up to now, and the most there have ever been. A loss or a tie ends one; a game left counts for nothing, as in the whole record, and so does one restarted, except with `forfeit: true` (One More…), where Restart is a loss and asks first when a streak is running (`spec/menu.md`). Kept as `run` and `top`; a goal asks `TL.rivals.streak(store, id)`. A record from before there was a best one shows the least it must have been: three wins and one loss make two in a row at least. With both always called "current streak" and "best streak", nothing says "in a row" beside them.
- Several rivals at one table: `people: { Xena: { what, says } }` gives each a voice, and the record is the entry's in a campaign game.
- **No line from the next rival after a win** (Patrick, January 1, 2027: "it has a weird quote from them. Let's just remove those quotes"): the Next button says only who is next.
- New lines are Claude's drafts in each one's voice. Torn Treasure's first two each are older and are not reworded.

## Is the climb right?

`node tools/balance.js <id> --climb` sends a beginner (`beginner`: dials that play like somebody's very first game) up the campaign and says how often they beat each rival. The steps should be about even: no cliff, and the first one usually won. Then `node tools/balance.js <id>` plays the levels against each other.

## Moving a game to it

1. **Look at what it has**: the levels' ids in `bots`, in `table.js` (a `LEVELS` list for the Custom game page), in saved choices (`look-choices`), in achievements and in `tests/balance.js`.
2. **One player**: where each level has a brain of its own, keep the best one and find the dials that weaken it. The numbers of the old levels are often dials already.
3. **The campaign**: give each entry one of the five `level`s, in order; keep its `id`, name, line and board. Ids are people's progress.
4. **Wire it** as above; delete the game's own level names, the `LEVELS` list and the texts that say Easy, Medium or Hard. Where a text needs a name, ask for it.
5. **Old saves**: easy, medium and hard become casual, skilled and master by themselves. Where another one is nearer in strength, say so with `old`. Map what the game itself kept (`look-choices`) with `Rivals.level(id)`.
6. **The screen**: a picture for each rival, `t.face` at every computer's seat, and look at iPad and iPhone sizes.
7. **Measure** before and after (`--climb`, and the old test), record the games again, and update the game's `NOTES.md`, this page's list and the changelog.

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
