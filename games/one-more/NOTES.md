# One More…

Rebuilt on the engine (December 21, 2026, roadmap step 2). Before that it was the original page with the engine attached beside it.

## How it is built

- `data.js`: the original game's data block, so every number started the same (this game's own copy now).
- `pieces.js`: the 45 cards (10 teal, 10 pink, 10 gold and 9 blue gems, 6 booms) and the table's zones: the draw pile, the row of cards dug this turn, the boom pile, booms out of the game, each player's saved gems.
- `back.js`: the back of every card, one picture for the deck, How to play and the physical cards. Made from `covers/backs/one-more.js` (`docs/box-art.md`, Card backs).
- `game.js`: the rules on the engine's zones and turns, and what the screen says.
- `bots.js`: the computer players.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## Winning the race (Patrick, January 1, 2027)

"If you have 20 gems, you instantly win the game. It should not give you the option to bank or keep going."

- In the race for two the game is won the moment saved gems and the gems dug this turn make `race.target`. The last gem lands, lies there for `pace.reachMs`, and all of them are banked by themselves (`reached` in `game.js`; the only move then is that bank). So the score, records and achievements count them like any other bank. The same for computers, for the 1-gem start and online.
- So nobody ends a race with more than the target: a win is always 20 gems. What tells wins apart is the rival's gems (Best win, below).
- With three or more players there is no race and nothing changed: the game ends when all gems are saved.
- **39 gems, so two players can never tie** (Patrick, January 2, 2027: "I tied, it called it a shared win, but counted it as a loss … How about we add one more gem so there are no ties"). With 38 a race could end 19 to 19. The new one is a gold gem. With 3 to 6 players two can still have the most; the end then says "A tie!", with who and how many, and no crown: not a win (ours). A game begun with 38 gems is played to its end with them (`WAS` in `game.js`).
- The computers' sums needed no change: they always banked at the target.

## Whose turn it is (Patrick, January 1, 2027)

"Sometimes I think it's the start of my turn and I'm tapping the deck to draw a card, but maybe it's skipping an animation or advancing a notification, but I wanted to just draw my first card."

- The cause: after a computer banked, the table waited for a tap ("Tap to go on"), which did nothing but go on, and a tap in a rival's turn played it out at once. Now there is no such wait when a person is next (only between two computers), the deck lights up in your colour, the line says "Your turn!", and one tap digs.
- A tap that was still meant for the rival never digs: none in the first 0.3 seconds after it banked, nor right after another such tap (`turnGuardMs`, `skipGuardMs`, `turnFreshMs`; `early` in `table.js`).
- "Sometimes the AI is drawing and banking so fast that the card never hits the table … it needs to hit the table and pause for, at least half a second": a rival's last card lies there 0.77 seconds before it banks, a boom 0.67, never less than `restMs` (0.52) however often you tap (`botSave`, `botLeast`). The cards before it still come quickly, as he asked on January 2 (below): each one lands, and they all lie there until the end of the turn.
- "Tapping could speed up the animation for the other player's turn, but it doesn't skip it": `rush: { theirs: 'faster' }` in `table.js`.
- A rival starts 0.9 seconds after you bank, when your gems have landed, and the end screen waits for the last gem (`endWait`).

## The table (Patrick, January 1, 2027)

"The discard pile should be directly above the draw pile … That should all be on the right side of the screen, and then the whole rest of it is for the cards that you've drawn, the whole left side." And: "the deck should be bigger, so that you can tap it without thinking about it."

- **Right:** one column at the bottom, the discard pile above the deck. **Left:** the gems dug, and Bank with the line that says what happened under them. The same upright, sideways and on an iPhone. `dims` in `table.js` works out every size from the screen; the cards are as big as the deck and drawn smaller everywhere else.
- **The top row**: the menu button and the scores side by side (Patrick, January 1, 2027: "a bunch of dead space at the top of the screen"), two rows of scores beside it from four players upright; the height saved goes to the piles and the numbers.
- **The deck is a stack of whole cards**: up to four under the top one, each a step lower, fewer as it runs out (`.under`). It was thin lines: "a weird drawing glitch".
- **Right above the deck, in a whole box of their own, two big numbers** (under it until January 2, 2027: "move the info with card and bomb numbers above the deck"): cards left, and how many of them are bombs, warmer as their share grows, red from a third. "The most important information you need to know when you're deciding whether or not to dig." Said there and nowhere else, without a percentage: working it out is the game.
- **The card back** (Patrick, January 1, 2027, number 6 of six ideas): "Dot, dot, boom", the game's name, its three dots two gems and the bomb of the box. The back before it had a gold dot in the middle of an outlined gem for no reason ("There's an orange dot in the middle of the card back right now. I don't know why"); it is gone from the small gem beside the cards left too.
- **The discard pile lies in the middle between the scores and the deck**, and all of it, fanned bombs too, inside that space (Patrick, January 2, 2027: "it's so big that it covers up some of the top section"). `mini` in `dims` is its size.
- **The discard pile** says how many gems and bombs lie in it ("you should be able to see how many gems are in the discard pile"), not what left the game.
- A tap on the numbers, between the piles or just beside the deck digs: it never banks (`beside`).
- **Bombs, not booms** (Patrick: "I think in this game they are bombs, not booms"; his rulebook says boom cards). Everything a player reads says bomb. BOOM! is still the big word when one goes off. In the code and in saves they stay `boom`, whose names never change.
- **No Undo** ("I don't think undo should be in one more at all"): `undo: false`, so Ctrl+Z does nothing either.

## What is the same

- The deck, the shuffles and which boom leaves at each refresh: the same seed plays out exactly as before. The rules too, but for what Patrick changed since (Winning the race, above, and Who goes first).
- How to play says what the game does (December 31, 2026, Claude's overnight review): step 2 is Bank, like the button; a boom clears itself; the last boom never leaves.
- The boom that clears itself after a moment, and the guard against tapping a boom away too fast.
- A game saved by the page this game had earlier in December 2026 is carried over the first time the new page opens (same cards, same seats, Careful, Steady and Daring as Ruby, Sapphire and The Dragon).

## Who goes first, and the 1-gem start (Patrick, December 31, 2026)

- **In the Campaign who goes first is random every time; outside it the loser goes first in a rematch, pass and play included** (Patrick, January 2, 2027). A Campaign game is never followed on, so a custom game after one is drawn by lot too (Claude's reading), and its end screen doesn't say who goes first next time.
- **Whoever wins goes second in the next game against the same opponent**, after Play again (as the rulebook and the original had it) and now also after Custom game on the main menu: `rematch: true` in `game.js`, the engine's (it remembers the last finished game and who sat where; since January 1, 2027 each rival is an opponent of its own). After a tie (only in a game begun with 38 gems), whoever went second goes first. Somebody new, or no game finished yet: at random. The end screen says who goes first next time.
- **The second player starts with 1 gem saved, always** (Patrick, January 2, 2027: "Let's make the second player starting with 1 gem standard", "It's just going to be built into the game"), in the race for two only. `rules.headStart` in `data.js` is how many. From December 31 it was a setting, off at first; the setting is gone, and a game in progress keeps what it started with. `options.evenStart` deals without it, only to measure.
- **The first game for two says so once** (the same day: "the first time you ever play, it should let you know"): `tip` in `table.js`, with who has the gem this time. It comes back after Reset game data.
- **Every way out of an unfinished game against a rival is a loss, and says so first** (the same day: "If you restart, that should end your streak", "Any way to bypass finishing and potentially losing a game counts, and should give the player a warning that it will count"): Restart, a new game of any kind, the rival's seat given to a friend online, and Reset game data for the game in progress alone. "Are you sure? This will end your streak.", or "This will count as a loss." with no streak (`forfeit`, `spec/menu.md`). The main menu costs nothing: the game waits under Continue.
- Measured with the best play on both sides, worked out exactly, a tie counting half: without the gem the first player wins 54 of 100, with it 51. Two of the old Medium computers, 1,500 games each: 53 and 51.

## Its table

`table.js` lays Patrick's original screen out from the engine's parts (`engine/scene.js`), since December 26, 2026, and `theme.js` holds its sizes and colours: the cave, the seats along the top with their big scores, the piles, the gems dug this turn, the Bank bar, the main menu, How to play and the end with its confetti. Nothing in this game draws a page of its own. The 45 cards are the engine's loose pieces (`engine/scene-loose.js`), which fly between these places at the original's pace; the score that counts up with them is `t.count`. Compared with the original screen in play, moment by moment while cards fly, and in 197 saved moments with 2 to 6 players, before the table changed on January 1, 2027.

Banking is a tap on Bank, on the gems themselves, or on your own pile beside your score, which glows then (the pile answers since December 31, 2026, Claude's overnight review; it only glowed before).

What differs from the original: no tap to go on after a rival's turn (see Whose turn it is); after Undo the score goes back too (it kept the old number until the next bank), and cards still landing lie in the order they will stay in.

Nothing lies over the Bank bar: the gems have a place of their own above it.

A page that is loaded again goes back to its table, as in the original (`reload: 'table'`); a fresh visit shows Continue.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only.

## December 22: the table camera and the booms left

- The front screen, Campaign (to the right) and Custom game (to the left) are places side by side in the cave.
  Starting or continuing a game moves the camera down from the front screen to the table; Main menu moves it back up (the engine's camera, SPEC 3.5).
- How many bombs are still in the draw pile is said (Patrick's choice, Dec 22), since January 1, 2027 on the deck itself.

## Bugs found in the original game

None so far.

## The computer players: five levels (Patrick, January 1, 2027)

"We are creating five difficulty levels, which should then be accessible for custom games. The highest level plays perfectly". And how the others go wrong: "each turn, they could play correctly, too conservatively, or too aggressively. And so they have a percent chance to play correctly", with "different percent chances of landing on aggressive or conservative". He said "Build it" to these numbers, which are `dials` and `styles` in `data.js`. The levels are the library's (`spec/rivals.md`), and this was the first game on them.

| The rival | Level's id | Right | Style | A player who goes by the plain odds wins | Perfect play wins |
|---|---|---|---|---|---|
| Pebble | `casual` | 10% of turns | Cautious | 72% | 73% |
| Flint | `capable` | 50% | Cautious | 61% | 62% |
| Ruby | `skilled` | 70% | Aggressive | 53% | 55% |
| Sapphire | `expert` | 85% | Balanced | 50% | 52% |
| The Dragon | `master` | always | none | 47% | 50% |

(Taking turns to start, a tie counting half; 2,500 games each, January 1, 2027.)

**Flint, Ruby and Sapphire were made harder** that day, from 25, 50 and 75% (Patrick: "I've been breezing through them. I breezed through the first 4. … since games are so fast, and you definitely can get lucky … I think it's okay to have some challenge before the final level. So review it and possibly bump the difficulty levels of 2, 3, and or 4"). A good player, who plays three turns in four right, beat the five 69, 64, 54, 50 and 46 times in 100 before, and 69, 57, 51, 49 and 46 now. With 39 gems and the 1-gem start (January 2, 2027; 2,500 games each): 70, 56, 50, 48 and 47, so nothing moved; Sapphire beats Ruby 53 times in 100 (7,500 games). So a lucky run through the first four still comes about 1 time in 10. Luck is most of this game: a rival that plays perfectly loses nearly half its games, so better play alone cannot make one much harder than The Dragon; that would take a rule, such as gems saved from the start.

- **Styles** (Patrick, January 1, 2027, his yes to three): `styles` in `data.js` says how many of a computer's wrong turns are bold: Cautious 20%, Balanced 50%, Aggressive 80%. In a custom game you choose one, "but it defaults to random style", drawn once for each game. The style hardly changes how hard a level is, except that the first two levels are harder when Aggressive (as measured before they were made harder).
- **Level and style are said** on each rival of the campaign and under the computer's score ("when picking a campaign level, as well as inside a campaign or custom level, it should say the opponent's difficulty level and play style"). The best level never goes wrong, so it has no style.
- **You see who you are playing**: the rival's picture stands across from their pile, where a touch banks nothing, and opens the card about them; on an iPhone it is small, in the corner. In a custom game the computer has the rival's name too, so a game against another rival is a game against somebody new (see Who goes first).
- **Rivals with a voice and a face** (Patrick, January 1, 2027: "build all of it"): each one speaks when it banks or loses three gems or more (`talk` in `data.js`), when you bank three, and at the end; its face is happy, smug or worried by the gems saved; the card has the bars Judgment (turns played right) and Nerve (whether its other turns are too careful or too bold) and your record. The lines (`says`) and faces are Claude's drafts. All of it goes by what is on the table: the mood of a turn stays hidden. `spec/rivals.md` says how to take any of it away.
- **All five are one player** who knows the exact chance of winning from every position in the race for two (`chances` in `bots.js`, worked out once, in about a tenth of a second). It banks at 6 on a new pile, and far behind it risks 10 or more.
- **The mood is given at the start of a turn and kept all turn.** Careful banks after a gem or two. Bold digs past the best moment to stop, with a chance to bank after every gem: 5% for each gem at risk (`push` in `data.js`), so 30% at 6 and 50% at 10. Any of them banks when that wins the game.
- **Why that chance** (Patrick, January 2, 2027, when Pebble drew 17 gems and had not banked): "They should push more than usual, but they should still have like a % chance to bank every time, and that the chance of them banking should increase the more they stand to lose." Before, a bold turn dug on until about 30 gems, so into a BOOM. Now about 1 turn in 100 or fewer reaches 12 gems. The size is ours; at 5% the steps of the campaign stay even enough.
- **They dig like a person** (Patrick, January 2, 2027: "if it's like a no-brainer for them to flip it, it should go pretty quickly. If the chances of them banking are starting to go up, then they can slow down … pause, and then like one more"): `botNear` in `data.js`, `toGo` in `game.js`. With 4 gems or more at risk the rival says so before its last card (`says.think`, the engine's `botSays`): a gem, and it banks; a BOOM, and it is all gone. So that pause does tell you they are about to stop, as it would at a table.
- The mood comes from the game's seed and the turn's number (`luck` in `game.js`), so Undo, a reload and a save opened later give the same one. It is not shown, and only the seat whose turn it is finds it in its view.
- **With three or more players** (not on the Custom game page) the exact chance cannot be worked out, so right means the odds, played boldly, as Hard did; the moods are the same. That is Claude's reading: Patrick asked only about one on one.
- **On the Custom game page Play the AI holds the styles, Random lit, and the five rivals, each of which starts the game.** So a game still starts with one tap. Upright they stand three and two, sideways in one row. - **Before this there were Easy, Medium and Hard** (December 31, 2026), and for a morning the levels went by the rivals' names. Hard is The Dragon, move for move. A game saved on Easy or Medium plays on at Ruby's or Sapphire's level, the ones about as strong, in that rival's style; a campaign game keeps its rival (`oldLevels` in `data.js`).
- **Gem people** (Patrick, January 2, 2027: "I'm down for them to be like gem people or something, but not just a regular gem with a smiley face"): `people.js` draws the five as people cut from stone, each with four faces. Who they are is Claude's: Pebble with a hat, scarf and lantern, Flint with a miner's helmet and a beard, Ruby with goggles and a pickaxe, Sapphire with a crown, The Dragon with its hoard.
- **No line about them** (Patrick, the same day: "I don't think the different characters in one more need a sentence fragment to explain their personality. It already says if they're cautious or aggressive"): no `what` in `campaign`. They still speak in bubbles.
- **Current streak and Best streak** against each of the five (Patrick, January 2, 2027: "each difficulty level should now also track your current win streak, which may be 0, as well as your best streak"): on every rival of the Campaign page, on the Custom game page for the one picked, and on the card about them. The engine's (`spec/rivals.md`). Campaign and custom games count together.
- **Best win** (Patrick, January 1, 2027: "the actual high score is how few points the opponent had when you won the game"): the fewest gems a rival had when you beat them in the race for two, "20 to 3", lower is better. On the Campaign page, at the end of a game and on the card about the rival. `best` in `bots.js`; the record is the engine's, kept as `least`. It took the place of the most gems saved, which came on January 2; what was kept before held only your own gems, so it starts afresh.
- **Best try** (Patrick, January 1, 2027: "I just lost 20 to 18, so it can say the best I've done is me getting 18"): until the first win against a rival, the most gems you had in a loss, "18 of 20", in the same places; the first win takes its place for good (`best.until` in `bots.js`, kept as `most`). The last game finished before this existed counts too, from `last`.
- **The rival's face stands on the end screen**, so their last word comes out of it.
- **Out of the dark** was his to keep as an extra one; since January 1, 2027 it is a win "after being down by 10 or more", at any point of the game.

## Settings (2026-12-25)

Settings is the engine's screen, with the prompts. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Earlier rulings

What was settled before the move to the engine is in `games/one-more/history/DECISIONS.md`. Where this file says something newer, this file wins.

## To consider when revising

From computers playing each other (`node tools/balance.js one-more`), so people may fare differently.

- **Going first helps with more than two as well.** The first of four of the old Medium computers won 31% (even would be 25%). For two, see Who goes first above.

## The campaign (Patrick, December 31, 2026, and January 1, 2027)

"And one more. Use the same size deck for all of it. Just change the difficulty level of the opponent." We read "one more" as this game. The rivals are the five levels above, one on one ("The campaign should be just one on one"); the cards and the race to 20 are the same in all five. `campaign` in `data.js`; a campaign game has `camp` in its state, and its computer plays that rival's `level`. How: `spec/table.md`. The names and lines are Claude's. The page that was New game is Custom game.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: glass in an empty cave, with an echo. Each gem of a run rings higher, and the boom takes the whole cave. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Play online** (Patrick, December 27, 2026) is the Online answer under Custom game: two players, each on their own device.

## Achievements (January 1, 2027)

Gold is the campaign, one for each opponent, as in Torn Treasure (Patrick, December 31, 2026: "it's more fun if you can get multiple achievements along the way"). The last reads like the others, "Beat The Dragon", and comes from the campaign only (Patrick, January 2, 2027: "It should match what the other ones say. Win level 5 of the campaign"; it was Nerves of steel, from a custom game too; its id is still `hard`, so who has it keeps it). He also dropped **I know your type** (three styles beaten). Midnight and the extra one are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

How often in one game, for a good player (three turns in four played right) and for a perfect one:

| | What | How often |
|---|---|---|
| One more… one more… | bank 10 gems in a turn | 1 in 10, 1 in 7 |
| Skipping stones, Flint strikes twice, Red hot, Crown jewels, The hoard is yours | Pebble, Flint, Ruby, Sapphire and The Dragon twice in a row, by the record kept of every rival | of two games: 1 in 2, then 1 in 3, 1 in 4, 1 in 4 and 1 in 5; perfect: 1 in 2, 3, 3, 4 and 4 |
| Out of the dark (extra) | win on Skilled or harder after being down by 10 gems or more | 1 in 50, 1 in 40 |
| Quiet cave (extra) | win on Skilled or harder without ever drawing a bomb ("without ever busting" is the same here: every bomb ends the turn) | 1 in 60, 1 in 60: luck |

**Two in a row on each level** (Patrick, January 2, 2027: "Let's add 4 new platinum achievements. Now you have to get 2 in a row on each of the 5 difficulty levels"). The Dragon's was there. He named no game; that it is this one is Claude's reading, and so is that each level is earned for itself: two in a row against Ruby give nothing for Pebble, unlike his rule that a harder win counts for the easier goal. Campaign and custom games both count, as they always did for The Dragon. The four titles are Claude's.

In `achievements.js` (its `watch` remembers each player's best bank, how far behind they have been, and their bombs); how: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Bank and Play. On a phone held sideways the menu stands beside the name.
