# Mini Roll & Writes

Moved onto the engine on December 23, 2026 (roadmap step 3), with its original screens; since December 26, 2026 the engine's table draws them.

## How it is built

- `data.js`, `rules.js` and `bots.js`: the original game's data, rules (its `Engine` script) and computer wizard (its `Bots` script). Since December 25, 2026 they are this game's own files: change them directly (every difference from the original up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `table.js`: the screens, laid out from the engine's parts (`engine/scene.js`), in the original layout; `theme.js` has their sizes and colours. Every action is an engine move: yours, the other wizard's in Pass & Play, and the computer's, which this screen makes at its own pace after each Tap to continue (`cue`; online, only the host's screen). The dice are solid ones, thrown across the table by the engine (`roll`, `engine/scene-dice.js`). The main menu is drawn just small enough to fit when a saved game makes it longer (`whole`), and a game's tile is never cut.
- `game.js`: the game's sounds (`soundBook`), and the original rules wrapped in `TL.defineGame`. The state is the original game's own state; the original rules say whose turn it is.
- `pieces.js`: a pad of sheets for each of the five games and their dice (two ten-sided, two six-sided, five with flames, skulls and blanks), for Tabletop Simulator.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu with the wizard's hat and the games, each game's setup (the computer at one of three levels, or Pass & Play; how long; the match and Teach me as I play under More options), the four boards, the Tap to continue results, the pass-the-iPad screens, the tips, How to play, and the menu. Your settings and the tips you have seen come along once.

## What differs from the original

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move.
- What Undo may not take back in Fair play (`undoStops` in `game.js`, December 26, 2026): no roll and no move of the computer wizard.
- The menu also has the engine's rows: Play with others, Report a problem.

## Survivor Dice Game (Patrick, December 29, 2026: "let's add Survivor Dice Game to mini roll and writes")

From his "Survivor dice game" doc (March 2025): five dice with flames, skulls and blanks, three contestants, seven rewards. `kind: 'survivor'`; the only one of the five with three seats (`Engine.seats`).

Calls where the doc is silent, confirmed by Patrick on January 2, 2027 ("everything that you said were your calls were all accurate"). How to play states them as plain rules:
- **Rolling again rolls every die that is not a skull.** The doc says flames and blanks "can be rerolled"; keeping some back would make it safer.
- **No winner**: each contestant keeps what they earned, as in the doc. They play one after another, and see how the others did.
- 5 flames earn what 4 do; more than 11 what 11 do; fewer than 4 nothing, and the vote is kept.
- "Playing is optional" is the Don't play button before the first roll.
- The computer: Easy stops at random once it has a reward; Normal goes for an Idol, or stops with less when few dice are left; Hard weighs each roll (a step up the rewards against losing the vote).

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (a Wizard Darts match and a Target Practice game against the computer, and random taps through all four games).
- Online, two people play together at one screen's seat; each playing one wizard on their own device is not offered yet (the original had no online play).

## Changed by Patrick (December 27, 2026)

- **A die is really rolled**, in all four games: tap it or fling it with a finger (December 28, 2026), and it rolls, bounces and stops (the computer's comes in from the top). In Where's the Lie? the other wizard sees only the cup shaking. The roll-off for who goes first still happens unseen.
- **"Players need to see the reroll and the result before moving on"**: `shown` in `table.js` keeps the table as it was while the dice are in the air, then the dice lie there with their total for `ai.look` ms (`beat`), then it is scored, and all of it stays until the tap. Before this the screen had already gone to the next player, with dice that always said 1 and 2, so a re-roll of one die looked like both. A die that is kept does not move.
- **Targets left** (Target Practice) beside a name counts that wizard's own targets, like the row with their name. It was the other way round.
- **No End turn in Target Practice** while a re-roll is left. Both dice can always be rolled again, so there is always a chance to hit: the button and the move are gone, and the turn ends by itself after the last re-roll.
- **Every screen fits, both ways up** ("some of the roll and write games had parts of the screen cut off or not centered in some orientations"): `board` in `table.js` makes two halves, under each other upright and side by side sideways, and `whole` draws them smaller where that is not enough. What a roll or a move brought has a place of its own (`foot`), so Tap to continue never lies over the dice.
- In Wizard Battleship too the board stays with the wizard who just moved until the tap.
- **Battleship, Pass & Play at one screen: a cover between turns** (he said yes to it): the hidden numbers of the next wizard showed as soon as the turn passed. Now the wizard who moved reads the result and taps, then "Pass to Player 2 / I'm ready" (the same screen as for hiding numbers, `holder` in `table.js`). No cover when the device stays with the same wizard, or online.
- **A win is a party**: a trophy, the winner's name, rays, confetti, fireworks and a fanfare; more of it for a match than for a game in one. When the computer wins it stays calm.

## Claude's overnight review (December 31, 2026; not Patrick's own decisions)

- **Wizard Battleship keeps your notes.** Numbers your radar found nothing at get one stroke on the board (they can still be attacked; ✕ stays for an attack that missed), and what your radar did find stays in the list below, which shows eight lines and used to drop it after four turns. The last line of that list was cut off on a sideways iPad.
- **The levels are the library's five** (January 1, 2027, `spec/rivals.md`), with the names the engine gives them. Where these notes say Easy, Normal and Hard, they mean casual, skilled and master; saves, kept choices and the gold carry over. Each of the five games has its own ways of playing for those three, as before (`bots.js`); `sharp` in `data.js` goes from 0 to 2 through them, and half-way a wizard plays now one way, now the other. Who you play and the level stand under the game's name at the table.

- **The computer's levels** (`bots.js`), measured in a few thousand games each. Before, Hard was no better than Normal in Battleship and Target Practice.

| Wins | Hard against Normal | Normal against Easy | Hard against Easy |
|---|---|---|---|
| Wizard Darts (not changed) | 57% | 66% | 72% |
| Where's the Lie? | 66% (was 54%) | 73% | 73% |
| Target Practice | 54% (was 50%) | 58% (was 63%) | 63% |
| Wizard Battleship | 71% (was 48%) | 73% (was 82%) | 82% |

- **Wizard Battleship.** Hard weighs, before every move, how far it has come against how far you have come with its own numbers (it knows only what your radar and attacks told you both), and takes the move that leaves the best chance to be first. Normal used to play nearly perfectly, so there was no room above it; now it takes the first radar die that tells it something.
- **Target Practice.** Hard was already close to perfect: with every position worked out, the best possible play wins 52% against it and against the old Normal. So Normal plays more like a person now: it keeps a die that still leaves something to hit, without counting which die leaves more. The dice decide most of this game; no level can be much stronger than that.
- **Where's the Lie?** Hard works out, for the score as it stands, how often to bluff each number and how often to accuse it, so that it can't be read; and it bluffs more where you let it pass.

## Bugs found

- Wizard Battleship in Pass & Play at one screen asked Player 1 to hide numbers for ever: the view leaves out the other wizard's numbers, so it looked as if they had none. The view now says who has hidden theirs (`hid`). Fixed December 27, 2026. Patrick met it again that day ("I chose my numbers and we tried to start the game and it didn't start"), most likely in a copy from before the fix: every way into the game was tried (loaded again halfway, the same numbers, a match, Play again) and all start.
- Battleship, each on their own device: the wizard who waits was shown the other's Hide your numbers screen, with a button that did nothing. It now says who is hiding theirs. Fixed December 27, 2026.

## Each wizard on their own device (Dec 24)
- Pass & Play is now two engine seats, so it can be played online (Menu → Play with others), each wizard on their own device. Each device is sent only what that wizard may see (the original rules' own viewFor: the other wizard's hidden Battleship numbers, an unrevealed Liar's Dice die), each wizard can act only on their own turn, and the "Pass to …" screens drop away because the device is theirs (the engine's frame.own). At one shared screen everything is as in the original, with the original's own hand-over screens.

## Settings (2026-12-25)

Settings is the engine's screen, opened by the word Settings. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Decisions from the original game that still hold

- Four two-player games in one box, from Patrick's "Mini Roll & Writes" doc. Open rules questions and earlier rulings: `games/mini-roll-writes/history/DECISIONS.md`.

## Where's the Lie?: the second wizard starts on 4 points (Patrick, December 31, 2026)

"giving the second player 4 points sounds good." Going first helped: a roll is worth about 4 points and the game is a race. Whoever goes first won 57% between Normal computers and 59% between Hard ones; with 4 points for the second it is 53% and 49% (about 6,000 games each). The number is `lie.secondStart` in `data.js`; the score shows it from the start, and the line under it says why until the first roll is settled. A game in progress keeps its scores.

## To consider when revising

Noted at Patrick's word on December 25, 2026: "We won't touch them now." Bring them up when he next revises this game, and change nothing before that. From computers playing each other (`node tools/balance.js mini-roll-writes`), so people may fare differently.

- Nothing open.

## The campaign (Patrick, January 1, 2027)

He said yes to five levels here: one wizard for each tiny game, from Target Practice (mostly luck) up to Wizard Battleship (mostly thinking). Who they are, their faces and what they say are Claude's; so is the order of the three in the middle. How often a simulated newcomer wins (`beginner` in `data.js`; `node tools/balance.js mini-roll-writes --climb`):

| | Game | Level | A newcomer wins |
|---|---|---|---|
| Tumble | Target Practice | Casual | 68% |
| Zing | Wizard Darts | Capable | 50% |
| Madame Maybe | Where's the Lie? | Skilled | 40% |
| The ember twins, Cinder and Soot | Survivor Dice Game | Expert | 20% |
| Professor Ping | Wizard Battleship | Master | 15% |

- **One game each**, no match. The Survivor Dice Game is hard to win because you must do better than both twins, whatever their level: against two of the weakest it is 23%.
- **Tumble** now and then misses that a roll hits, and rolls both dice again (`clumsy`). Without it Target Practice is close to even at any level.
- **His menu stays**: the five games as they were, each open from the start, with ✓ Beaten and a gold edge. The button Campaign took the place of the line "Beat the computer in all five", with its five dots. On December 31 he had said "Yeah, just beat them all once": so a win in a game of your own counts too, when the computer is at that wizard's level or a harder one; whoever had a game beaten keeps it, and whoever has beaten the top level in a game has beaten its wizard (`campaign` in `game.js`).
- **The computers have seats now**, so that they have a face, a card, moods, words and your record against them; whatever the level, each game's computer is its wizard. Their moves are still made by the table (`cue`), and only the person's seat is ever active. A game in progress from before has no such seats and goes on as it was. Online a friend may take the wizard's seat (`handOver`), which makes it Pass & Play; not in the Survivor Dice Game.
- **The end of a game against a wizard is the engine's too** (`isOver`, `result`); the end panels are this table's own.
- **The golds are as they were.**

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: one of its own, the pencil; the dice and the rest are the shared set's. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Online** (Patrick, December 27, 2026) is one of the answers to Who do you play?: Pass & Play's two seats, each on their own device.

## Achievements (January 1, 2027)

Gold is the campaign: one for each of the five wizards. Each is a game of its own, so none counts for another. Until then gold was the best player beaten in each game (Patrick, December 31, 2026: "Yes, go ahead and build the rest now"); those five are Midnight now, and whoever had them keeps them, with their wizards. A single game is enough, also inside a match. The Survivor Dice Game names no winner, so there it is earning a better advantage than both computers (Claude's reading). The rest of Midnight and the extra one are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| Sharpest dart, Radar master, Poker face, Bullseye, Outlast them | beat the computer on Master in each game | half the time; Outlast them (two computers) 1 in 4 |
| Nothing but the truth | win Where's the Lie? on Master without one lie | 1 in 4 when you never lie |
| Head in the clouds | win Wizard Darts on Skilled or harder, aiming at 9 or 10 every time | 3 in 10 |
| One ping only | win Wizard Battleship on Skilled or harder with 3 radar rolls at most | 1 in 8 (4 rolls: 4 in 10) |
| Until Final 5 (extra) | stop with 11 flames or more in the Survivor Dice Game | 1 in 17 when you go for it |

In `achievements.js` (its `watch` remembers the lowest number you aimed at); how: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: the gold one. The ten numbers of Where's the Lie? share two rows, as wide as the screen gives them. The games on the menu, the numbers on the wall and the squares of the sea are pieces.
