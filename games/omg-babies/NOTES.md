# OMG Babies!

Moved onto the engine on December 23, 2026 (roadmap step 3). Since December 25, 2026 its screens are the engine's table in the original layout; the original screen code is gone.

## How it is built

- `data.js`, `rules.js` and `bots.js`: the original game's data, rules (its `Engine` script) and computer parents (its `Bots` script).  Since December 25, 2026 they are this game's own files: change them directly (every difference from the original up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `table.js` lays out the table, the main menu and the pop-ups from the engine's parts (`spec/table-layouts.md`), and says how a baby, a die and a Goal look; `theme.js` holds their sizes and colours. The main menu always fits the screen (`whole`): with a saved game on a sideways iPad the crib and its babies get smaller, so that none of them covers a button.
- `game.js`: the original rules wrapped in `TL.defineGame`. The state is the original game's own state plus the recap. Next (after your night) is one move: the computer parents play their whole turns inside it, exactly as the original screen ran them.
- `pieces.js`: the 40 baby cards, the 30 goal cards, the custom dice (Learn, Move, Social, Diaper, Rest, Play) and the engine's parts (Poop tokens, Energy, Joy and best-Joy dials for up to eight parents), for Tabletop Simulator.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu with the bouncing babies, the number of players, the computer parents' level and the rounds; the home with its babies, Poop and Energy; the morning tiles, Daycare picking, the afternoon dice and rerolls, the Goals (tap again to buy), the night table, the recap of the computer parents' turns, the final scores, How to play and the ☰ menu. The settings chosen in the original game come along once.

The afternoon dice are the engine's solid dice, with the six pictures on their sides (Patrick, December 28, 2026). Tap the ones to reroll, then fling them, or tap Reroll. While they roll, nothing on the screen says what they will show.

## What differs from the original

- A Goal you can't pay for says so when you tap it. The original screen marked it, asked for a second tap, and then said so.
- The engine keeps the game: Undo, online play (play together, or let someone watch) and a game saved after every move.
- What Undo may not take back in Fair play (`undoStops` in `game.js`, December 26, 2026): no roll, baby drawn or Goal turned up; Daycare, Deep Clean and finishing the afternoon may be.
- The menu also has the engine's rows: Play with others, Report a problem.

## Known limits

- Look and feel on a real iPad are unchecked. In a real browser at iPad (both ways) and iPhone size, whole games matched the original screen picture for picture on December 25, 2026.

## Bugs found in the original game

None so far.

## Continue and friends in computer seats (Dec 24)
- The main menu shows Continue when a game is saved and unfinished. New game opens a page of its own for the players, the level and the rounds (`spec/setup-page.md`; on the main menu until January 1, 2027); Start the day! there asks once more before it replaces it.
- Every parent is an engine seat. Online, the host can hand a computer parent (with its babies) to a friend and take it back; the friend plays their own turns from their own screen and sees a recap of what everyone did since their last turn. The computer picks up mid-turn if it gets the seat back.

## Settings (2026-12-25)

Settings is new here (the original had none): beside How to play on the main menu, and in the menu. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Decisions from the original game that still hold

- Emily and Patrick's game: the highest **peak** Joy wins, not the Joy at the end.
- Everything on the table is public, so there is no hidden view.
- Gaps in the rulebook (starting Energy (below), the Skill cost, seven rounds, names for twelve goal cards) were filled by Claude: `games/omg-babies/history/DECISIONS.md`. Events and Items are not built.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: the toy box. A squeak for a new baby, dice in a rattle, bubbles for Joy, a diaper's tapes, the lights out. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Play online** (Patrick, December 27, 2026) is the Online answer on the New game page: a friend takes one of the computer parents' places.

## Claude's overnight review (December 31, 2026)

Changes Claude made on its own when Patrick asked for every game to be reviewed and improved; none of the choices in this section is his yet.

- **Play dice on the last day** go to Joy first (`bestUse(…, last)`). They went to Rest or Diaper when that was worth more on any other day, but after the last afternoon Energy and Poop count for nothing, so the app was giving away the player's Joy.
- **The levels are the library's three** (January 1, 2027, `spec/rivals.md`): casual, skilled and master, with the names the engine gives them. Where these notes say Easy, Medium and Hard, they mean those, in that order; saves, kept choices and the gold carry over. All are one parent with other dials (`ai` in `data.js`). Skilled weighs its Goals on half its afternoons (`weighs` .5; Medium always did): a newcomer won 87, 7 and 0% at a table of four, now 87, 24 and 0% (`--climb`). Touch a computer parent at the top for the card about them.
- **One parent who makes mistakes** (Patrick, January 2, 2027, for every game; `ai` in `data.js`). The best one tries out in its head which dice to reroll, and weighs each Goal against what its dice would bring anyway. Two dials say how often it does not: `feel` (it rerolls whatever is not the kind it has most of, sends babies to daycare over a lot of Poop, and is careful on the last day) and `hasty` (it buys the Goal with the most Joy on it). Casual and Skilled play as they did; they have fewer babies and rerolls too.
- **Master makes mistakes too now** (`feel` .45, `hasty` .4), his answer to whether the top level should be eased. At a table of four a good player wins 13 games in 100 against three of them (4 before; an even share is 25), a newcomer 4 (0 before). Against Casual and Skilled a newcomer wins 78 and 18.
- **The third seat** won 16% of games between Skilled parents, where 25 is fair: whether a parent stopped to think came from the day, the seat and its Energy, which are the same on the first day of every game, so the third one never did. It goes by the dice and the Goals on the table too now: 21, 25, 27 and 27% (3,000 games).

- **The computer parents.** Hard could hardly play better than Normal, and neither came near a person who thinks: they broke up five of a kind for a 1 Joy Goal and rerolled by rule of thumb. Now Hard tries each reroll worth making in its head (`tries`), buys a Goal only when it beats what those dice would do anyway (`weighs`), counts a Skill by the days still to come, and fills its Home on the last day; Normal, now called Medium like in the other games, weighs its Goals too. Easy plays as it did. Best Joy in a game of 7 rounds, on average: Easy 14 (as before), Medium 26 (was 19), Hard 35 (was 21). They think with dice of their own, never the game's, and see only what lies on the table.
- **RULE: starting Energy is 3, 4, 5, 5, 5…** (`startEnergy` 3; it was 1, so 1, 2, 3, 4, 5, 5…). The rulebook contradicts itself (its Setup says 5, its Start of the Game 1, 2, 3…), and the old reading was Claude's own. It made going last a big advantage. Wins by turn order between Medium parents, before and after (an even share is 50, 33, 25 and 17%), 4,000 games each:

  | Players | Before | After |
  |---|---|---|
  | 2 | 50 · 50 | 51 · 49 |
  | 3 | 28 · 30 · 42 | 34 · 32 · 34 |
  | 4 | 19 · 19 · 30 · 32 | 26 · 26 · 25 · 23 |
  | 6 | 11 · 11 · 19 · 19 · 21 · 19 | 18 · 16 · 18 · 16 · 16 · 16 |

  Everyone starting with 5 tips it the other way (the first player, who picks Goals first, wins 31% of four-player games). To go back: `startEnergy: 1`.
- **On an iPhone the dice, Reroll and Finish afternoon stay on the screen** with a full Home and ten dice (they were under its edge from four babies on, with nothing to say so). Only there, babies are smaller from the fourth on, and dice are a little smaller. A rival's "Joy · best" stays on one line everywhere.
- **What happened is said plainly.** The night table starts from the morning and adds up: what you did, the dice, the night with how much 💩 (Joy and Energy as they really changed, since both stop at 0). The recap says where each parent's Joy came from and went. The morning's tiles say what a baby and Daycare do, and when the tenth die is reached; the last afternoon says that only Joy counts.
- **Several people at one iPad** (New game, People, Pass and Play: 2 to 4 of the players; Patrick's rule of December 27, 2026 for every game, which this one still missed). Turns go round on the one screen: the Home shown is that of whoever's turn it is, with their name on it, and the recap opens with what the others did. Everything is public, so there is no pass-the-iPad screen. Play online starts with one person at each device, as before.

## Patrick's review (December 31, 2026)

- **Goals never run out** ("just whenever you run out, you shuffle them and bring them back, or whatever makes sense"): with the deck empty, the Memories people bought are shuffled and are the deck again (`refill`). You keep their Joy and they still count as your Goals. A Skill stays with whoever bought it, because it goes on working, so nobody can get the same one twice; two different Learn Skills still add up, as before. Between Easy parents the five places were empty before the end in 9 of 10 games with 8 players. An older saved game fills its places again on the next turn.
- **What a Play die counts as is on the screen.** Nobody chooses: a Goal takes the dice it names first and Play dice for what is missing; at the end of the afternoon each one left goes where it pays best (`bestUse`). Under every ⭐ stands what it counts as right now ("= Learn", `wilds`), new after each reroll and each Goal; buying says how many ⭐ it uses, and the night says what they counted as. No rule against using them for Energy or Diapers on the last day: they go to Joy then, and the screen says so.
- Starting Energy stays 3, 4, 5, 5.
- Seen, not changed: Goals pay about what the same dice give anyway (three Move are 2 Joy, and so is a Goal for 3 Move), so parents who weigh it buy fewer than one a game.

## Achievements (January 1, 2027)

Two about winning, **Home in one piece** (gold) and **Parent of the year** (Midnight, a win on Master, which was the gold one before): the gold one is a win on Skilled or harder since January 1, 2027, so that gold means beating the game and not its best player; whoever had the old one has both. A shared win does not count. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| Parent of the year | win on Master | 1 in 8 games against three of them |
| Bundle of joy | reach 30 Joy, in any game | as good as Master: 9 in 10; as good as Skilled: 1 in 15. (35, the first idea, was 1 in 2 and 1 in 100) |
| Two is plenty | win on Skilled or harder with two babies at most | 1 in 4 |

In `achievements.js`; how: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Next, New game, Start the day. What to do in the morning is a card, with what it costs.
