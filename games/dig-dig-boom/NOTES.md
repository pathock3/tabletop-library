# Dig Dig BOOM!

Rebuilt on the full engine (December 2026). The rules, the cards and the computer opponents started as the original game's scripts
(`data.js`, `cards.js` = the original script "engine", `dig.js`, `board.js`, `run.js`, `ai.js`), apart from the one fix below. Since December 25, 2026 they are this game's own files: change them directly (every difference from the original up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
`game.js` is the original screen's taps as engine moves (each does what the original tap did, in the same order); `pieces.js` is the box and the table.

## The same as the original

- You against the three computer opponents (Easy, Medium and Hard) at once, four rounds, one Leaderboard, one Booster Deck. They dig on
  their own clocks at a person's pace (the old `DDB.ai.pace`, with Hard quickest), whether or not you tap; once your Dig is over, Fast
  forward makes them quick, and it stops with a note if one of them takes the lead from you in the final round.
- The final round waits until you have read its note (the opponents too). Careful! comes up once a Dig when the next card could put you out.
  What a card lets you look at (Scan, Old Map and the rest) comes up as a pop-up of those cards.
- Undo is the game's own: one step of your Dig, and the opponents keep going.
  The die is put back as it was, so a roll comes out the same.
- The two-player game (Duel): two people, each digging their own Mine at the same time; a round begins when both are ready and ends
  when both go on.
- A game saved by the page this game had earlier in December 2026 (`tl2-dig-dig-boom-solo.save.v1`) comes over the first time the new page opens, and its opponents dig on.

## Changed from the original

- **Fix (Patrick said yes, Dec 12):** in the last round nobody can bank, so a Mine that only goes round in a loop could never reach a
  Monster, and the round never ended. After 40 cards in a row with no Monster in the last round, the Dig now ends and keeps its number,
  as a bank would. It applies to you and the computer opponents alike (tests: seeds 16 and 66, and a lone Boomerang built on purpose).

- **A Dig ends at 30 Monsters** (`rules.mostMonsters`; Patrick, January 1, 2027: "we can cap monsters at like 30 total monsters, including the ones that were in your deck. Just in case anything potentially is going on infinitely, and then if it ever hits 30,
  that's alerting us. Whoa, there's something busted here that we need to fix."). In any round, it keeps its number, as a bank would. A note then says who got there, with which cards, for you and for the computer players, and asks to tell the designer with Report a problem (`busted` in `table.js`; once the Leaderboard has played its replay).
  It replaces the 40 Gauntlet Monsters of the day before. It is an alarm, not a balance: a build that gets there is to be rebalanced.

## Its table

`table.js` lays Patrick's original screens out from the engine's parts (`engine/scene.js`), since December 26, 2026; `theme.js` holds their sizes and colours, `art.js` the drawings and `show.js` what the Leaderboard has to tell. Nothing in this game draws a page of its own. (The few hours it spent on another layout of the engine's table are in `docs/archive/first-v2-screens-2026-12.md`.)

- As in the original: the main menu with the drill digging under the title, New game (the computer opponents or two players), Teach me how to
  play, How to play, Settings, The cards, Best game (once there is one) and Practice (called Playtest until January 2, 2027, which speaks to the designer and not to a player) as buttons on the main menu, the tally after a bank (Treasure, Monsters, the Escape Bonus die, the
  thermometer), the pack torn open, the cards to keep and the Starter Kit (tap or drag onto a place), the table, the little Leaderboard at
  the top and the big one, the Leaderboard played back after each round, the final round's note, the end with a tab for each round, the original's
  tips and notes, and the two-player game (one seat on each side of the iPad, the Leaderboard and ☰ in the middle, one Escape Bonus die).
- A seat is drawn from its player's run in the engine's game (`viewFor`'s `old`, read back into the rules' own objects) and from its own values
  (`t.v.s[seat]`); two seats are the same screen twice. How big the cards may be follows from the room they really have (`t.measure`), and the
  words on a card from trying them out (`t.ruler`).
- Every step is an engine move (the moves above, plus `gset`, the original's Grit button that goes back to none after the most, and `movekit` /
  `movekeep`, a card dragged onto a place).
- The computer opponents run on the engine's clocks; the clocks stand still while the screen does (the menu, How to play, a tip, a note), as the original's did.
- Undo (in the ☰ menu, one step of your Dig) is the engine's. The menu also has the engine's rows (Play with others, Report a problem). With two players the
  menu has an Undo for each (`undoRow: false`: the engine adds none).
- Two players: each digs once they have read the final round's note (as in the original).
- Practice stays on the front screen, played there as in the original: it is not a game the engine keeps.
- Kept on this device under the game's own keys (`tl2-dig-dig-boom-look-…`): your best game, your practice bests, the two players' names, the
  tips you have seen and Teach me how to play. The first time, the original's are copied over (the original's keys are only read).

What differs from the screen before it (December 21 to 26):
- Two players on a sideways iPad each see their half the right way round and whole; it lay turned the wrong way and was cut off.
- The words on a few cards break elsewhere (Matter Inverter, Workbench, Rage Potion), so none is cut off and the last full stop is there.
- The first tip about packs points at the pack. A card that slides in the seat across the table comes from the right side.
- Online, each player's own device shows one seat with ☰ and the Leaderboard.
- After a note over the Leaderboard's replay is closed, the replay waits its full beat before it goes on.
- A practice Dig you left is still there after a look at New game.
- The cards: the cards fill the width (three across on an upright iPad, two on an iPhone), with no empty strip on the right (Claude's overnight review, December 31, 2026).

**An iPhone held upright** (Claude's overnight review, December 31, 2026): the end of `theme.js` (`max-width: 520px`) lays the Drill's three tracks
over the full width with the Monsters' damage in one row under them (the tracks were squeezed into a few pixels), keeps the Bank on the right,
puts Use all and Take side by side so that nothing grows over the cards, and makes BOOM!, the Leaderboard's buttons and the final round's
rules fit. The iPad's layout is untouched.

On an iPhone the tally after a bank stands the sum on one line over the pack and the ladder; it ran off both sides, and the pack could hardly be tapped.

**Rolling again** (Claude's overnight review, December 31, 2026) is one short line over the Grit; its Extra Roll sign was as big as a card, pushed Tap to roll under the Bank on an iPad and the cards over the Drill on an iPhone.

### Different from the original

- The Escape Bonus is rolled by the engine as the round ends; the tally still shows it when its die lands.
- The die is the engine's solid ten-sided die (Patrick, December 28, 2026): tap Tap to roll, or fling the die on it. The result, the cards it lights up and the damage appear once it lies still (`inAir` in `table.js`); in a two-player game each side's die rolls on its own. The Escape Bonus die is thrown too.
- A game is saved by the engine (one game, solo or two players). A reload goes straight back to the step your game is at (the Prep screen,
  your Dig, the end; `reload: 'table'`), not to a Leaderboard playback that was showing; a fresh visit shows Continue on the front screen.

- Two players: while the Escape Bonus die rolled after round 3, both Digs read "In the lead! Everyone else is out" (the round had already gone up to 4). A Dig's result is now read from that Dig (Claude's overnight review, December 31, 2026).

## December 22: the table camera, Practice kept, two players on a sideways iPad

- One table, each thing always in its own spot (Patrick, December 27, 2026): from left to right the Booster Packs (the tally, the pack, the
  cards to keep), your Starter Kit, your Mine, the Leaderboard. Within a round every step is a slide to the right; the next round is one
  sweep all the way back left, past the Mine and the Starter Kit as you left them. The main menu and the end are the table from above:
  Start and Continue come down to where you are, Main menu and the last Leaderboard go up until all four are in view (a spot you
  haven't been to yet shows its name). On the main menu, New game is to the right, Practice to the left. In the
  two-player game each seat has its own camera, on the same path.
- A practice Dig is kept through a reload, as in the original: a reload puts you straight back in it, a fresh visit shows Continue. Starting a
  practice Dig replaces a game in progress, as its button says, and a new game replaces a practice Dig you left.
- Two players on a sideways iPad: the seats sit side by side, each turned to face its own short end, with the Leaderboard and ☰ in a
  strip between them (the original asked you to turn the iPad upright). Upright it is the original's layout.

## Pieces for Tabletop Simulator (SPEC 3.8)

- `pieces.js`: every card in `DDB.cards` at 2.5 × 3.5 in (63.5 × 88.9 mm). Each player digs their own Mine, so the box holds one Starting
  deck per seat the app plays (4: you and three computer opponents); `startingCopies(id, seat)` lists seat k's copies. The Booster Deck is
  shared. The four Gauntlet Monsters (damage 8 to 11) are their own deck; on the screen a Gauntlet Monster past 11 is the last one with its
  damage as its copy. One d10.
- Faces follow the Top Tab design's colours and layout, with plain text. A Geode's gem comes from its copy number (on the screen a card's
  copy is its own number, so the gems vary).
- Table: the Booster Deck, the Gauntlet pile, the die, each player's Mine, cards in play and discard, and the screen's zones.
- Engine parts (SPEC 3.9), counts and tracks from `DDB.rules` and `DDB.run`: a Drill for each seat (Health 0 to 10, Extra Rolls 0 to 5,
  Grit 0 to 6), 44 damage markers, the Leaderboard 0 to 10 with a best-dig chip and a live marker per player, the Crown and its tracker,
  the Round tracker 1 to 4 with each round's Starter Kit size, 12 gems.
- Questions for Patrick: how many players the box is for (4 now, as the app plays), and the Grit track: `rules.caps` says 6, a comment
  and the README say 3.

## Bugs found in the original game

- **The last round can freeze (fixed).** See the fix above; also in `games/dig-dig-boom/history/QUESTIONS.md`.

## Settings (2026-12-25)

Settings is the engine's screen; Reset game data covers the game in progress, your best game, tips and player names. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Decisions from the original game that still hold

- **A card's text is its rules**: what a card does comes from its words through the phrase book in `data.js`, never from a table for each card.
- The cards are v2.7.1, imported once from Patrick's sheet; the game never reads the sheet.
- The layout was designed for a sideways iPad and scales down on shorter screens (`DDB.screen.designHeight`). Inside it use `VW()`, `VH()` and `rr(el)`, not `innerWidth`, `innerHeight` or `getBoundingClientRect`.
- Open rules questions: `games/dig-dig-boom/history/QUESTIONS.md`. How the opponents think and the balance studies: `history/AI.md`, `history/BALANCE.md` and `history/GRIT-EXPERIMENT.md`.

## Card types: Power is its own type (Patrick, December 31, 2026)

"Cards that require you to roll a certain number should be called power cards and be a different card type than ongoing cards, because it just makes it crystal clear at a glance." The 33 Ongoing cards with a number (the Pet too) are **Power** cards now, green with a fist.

- **One type only:** "no power cards would not count as ongoing cards … every card would be one of a very small number of card types." The four Single-Use cards with a number (Beating Heart, Fletching Tools, Rage Potion, Steroids) stay Single-Use: you discard them. Their number works the same.
- **Power is what you rolled, with every bonus** (the wording was left to Claude). Cards, tips and the screen say "your power" where they said "your result"; the code still says `result`. "Roll" is the die itself: "+1 to your rolls", "When you roll 1-2" and Luck Potion's "If your roll was 5+" look at that.
- **Cards about untapping, tapping and cloning say Power cards:** Encore Parrot, Refresh Elixir, Wake-Up Rooster, Battery Beetle, Cloning Machine. So Encore Parrot and Refresh Elixir no longer wake a used Wake-Up Rooster, which is an Ongoing card.
- **Rebalanced, because far fewer cards are Ongoing now** ("We would rebalance other cards to accommodate that"). In simulated Digs a player had about 2 cards in play that counted, and has about 0.5 now. The new numbers give about the same on average: Tool Shed +1 Grit for each → **+1 Grit, and +2 for each**; Patch-Up +2 Health for each → **+2 Health, and +4 for each**; Crystal Ball looks at **5** cards (3); Scrap Dealer **+3** Grit each (2); Last Stand **+2** Extra Rolls each (1). Salvage Yard and Duct Tape keep their words and find Ongoing cards only. The sheet has not been changed.

## The cards whose roll bonus never ran out (Patrick, January 1, 2027)

He wants every Monster to be beatable with a roll ("It's important that you should be able to roll something that can always defeat a monster", about a 20% chance): a bare 9 or 10 does it through the Pet, and that stays.
So a stack of roll bonuses must not last. His words: "Depth gauge, we will cap at +3. Giant Slayer says that you may use it for +3, but if you do, you have to roll a die. And if it's 5 or lower, then you have to discard Giant Slayer.
Monster Scope, I guess, adds the same condition as Giant Slayer. Flywheel, I guess let's cap it +2."

- **Giant Slayer and Monster Scope** (`risk` in `data.js` and `dig.js`) keep the damage they ask for (6+ and 5+). Claude's reading where he said nothing: you decide **before** the roll, as with Giant Juice; the bonus is for that one roll, so each Extra Roll
  is a new choice and a new risk; the card's own die is thrown at once, so you know whether it stays before you roll. `fight.risk` is that throw, for the table: the card keeps its place until its die lies still.
- **The computer players** use them against a Monster that could put them out or nearly, and not when the roll cannot fail anyway (`autoBattle`); the two that think also try using them and saving them (`RISKS` in `ai.js`).
- **What it did** (simulated Gauntlets with fair dice, a careful player, January 1, 2027): the four cards together last about 10 Gauntlet Monsters (29 at most in 400 tries); with Duct Tape and Generator to fetch Giant Slayer back about 14 (37);
  with Tune-Up and Pet Whistle too about 38 (121). Before, the four never lost. In 214 games between computer players none went on for ever: in half of them the best Dig was 9 Monsters or fewer, and the longest was 34.
- **The Grit cards, rebalanced by Claude at his word** (January 1, 2027). First: "I would rather lower the amount of grit you get and still let you have a max of 6." "The goal is not just to stop endless builds. The goal is to rebalance them."
  Then, on seeing them all: "Some of these get triggered at 1, 2, and 3, so they're almost guaranteed. Those seem overpowered. Or getting +2 on a 4, that's really, really powerful. So these don't even seem to be balanced to each other, let alone balanced to how good grit should be.
  I think you should do some tests and just do your own rebalancing." The numbers are Claude's; he may change any.

  | Card (its number) | Was | Is |
  |---|---|---|
  | Prickly Porcupine (1) | Lose 1 Health, then +2 Grit | +1 Grit. When dug, lose 1 Health, then +2 Grit |
  | Helper Hamster (3) | +1 Grit and +1 Health | +1 Grit. When dug, +2 Health |
  | Grit Gopher (4) | +2 Grit | +1 Grit. When dug, +1 Grit |
  | Snowball Beetle | on a 2 | on a 4, same words |
  | Muscle Mole | (8) +2 Grit. When dug, +1 Grit | (6) +1 Grit. When dug, +2 Grit |
  | Good Boy | on a 5 | on an 8, same words |
  | Energy Bat | on a 7 | on an 8, same words |
  | Conga Crab | (5) +1 Grit for each other card that triggers | (10) +3 for each |
  | Hype Squirrel (10) | +3 Grit | +4 Grit |
  | Trophy Case, Danger Siren | +2 Grit each time | +1 each time. When dug, +2 Grit |
  | Confetti Cannon | +1 Grit per Immediate card | +2 |
  | Workbench | 3 Grit for 1 Extra Roll, or 1 Extra Roll for 3 Grit | 2 Grit for 1, or 1 for 1 Grit |
  | Generator | any Single-Use card | any but Duct Tape (the two fetched each other for ever, and Recycler paid Grit each time) |

  **The measure:** how much more often you survive 4 to 12 Monsters with the card than with a gem in its place. A typical Power card is worth about 11. +1 Grit is worth 12, 11 and 10 on a 1, 2 and 3, so Gritty Gecko (2) is fair and is the yardstick; +2 is worth 20 on a 4 and is fair from about an 8; +1 Grit and +1 Health was 29 on a 3.
  The Grit Power cards went from -7 to 33 apart to about 8 to 12 each (Energy Bat 14). Cards that only pay in the right build (Pep Horn, Recycler, Grit Caddy, Battery Beetle, Workbench) come out near 0 in this measure, which cannot judge them, so they were left alone but for the above.
  **Endless builds:** of all sets of up to 4 of the 62 cards that matter in the Gauntlet, 620 never ended; 10 are left, all Depth Gauge + Flywheel + Redline and one more: +7 to every roll from those three alone, no Grit needed. Chance that a player who knows them all could draft one: from 2 to 7% of games to about 0.2%. The alarm at 30 Monsters catches it.
  204 games between computer players: the best Dig is 8 in the middle game, 29 the longest; none reached 30.
- **All Booster cards, the strong ones brought into range** (Patrick, the same day, 11:45): "a card that is, twice as good as a typical card or better needs to be rebalanced to be closer to like maybe, I don't know, 1 to 2 times as good. Not every card has to be equally good. It's okay if a card is 50% better than another card, but yeah, we got to get it in the right range."
  Measured with a careful simulated player who uses every kind of card, in the Starter Kit and shuffled into the Mine, with 3 and with 8 other Booster cards: how much more often you survive 3 to 12 Monsters than with a gem in the card's place. Typical (the middle of the 125 cards that do something by themselves) is 5.5. The numbers are Claude's:

  | Card | Was | Is | Times a typical card, before and after |
  |---|---|---|---|
  | Snack Raccoon | (3) +3 Health | (9) +4 Health | 4.9, 1.5 |
  | Lucky Cricket: survive a BOOM with 1 Health | on a 5 | on a 6 | 2.4, 1.6 |
  | Dart Frog: 2 damage on the Monster | on a 5 | on a 6 | 2.4, 1.8 |
  | Bumper: 1 damage on a Monster you dig | every Monster | Monsters with 3+ damage | 2.1, about 1.4 |
  | Moss Sloth: +2 Health | on a 7 | on an 8 | 2.1, 1.5 |
  | Nurse Newt: +1 Health | on a 2 | on a 4 | 2.1, 1.8 |
  | Unlucky Duck: +1 Extra Roll if no other card triggers | on a 1 | on a 3 | 2.0, 1.7 |
  | Energy Bat (8): +1 Extra Roll | when dug, +2 Grit | when dug, +1 Grit | 2.0, 1.7 |
  | Venom Spider: half damage | on a 6 | on a 7 | 2.0, 1.4 |

  No card is worth twice a typical one now; the best are Luck Potion and Double-Take Owl, 1.9. Left alone: some 45 cards below half a typical one. Many need the right other cards, or tell you something the simulated player has no use for (Scan, Cave Scout), so the measure is unfair to them.
- **The computer players use all their cards** (Patrick, the same day, 12:17: "Teach them"). Until then all three levels never used 31 of the 36 Single-Use cards, nor Workbench, Battery Beetle, Encore Parrot, Wake-Up Rooster, Scrap Dealer, Last Stand and Trash Compactor: they only healed, at 4 Health or less.
  Now (`useBest` in `dig.js`) they try each card they could use on copies of the Dig, before a roll, after it and between battles, and use the best one when that leaves them better off than keeping it. Skilled and Master look longer (`cardTries`) than Casual, and judge their packs and Starter Kits with the cards used as well.
  They still see only what a player sees. What a Health, a Grit, an Extra Roll or an unused card counts for is `DDB.ai.cards`.
  At one table with the players as they were (101 games, one of each): Master wins 36% against 23% for the old one, Skilled 22% against 18%; Casual 20% against 12% (82 other games). Casual, Skilled and Master at one table still come in that order (20, 29 and 39%).
- The sheet has not been changed.
- **Fixed on the way:** Undo gave back a card used before the roll (Giant Juice, Big Swing) but left its bonus in the roll; Encore Parrot asked you to choose cards to discard instead of untapping your Power cards.

## Cards that now do what they say (Claude's overnight review, December 31, 2026)

Every card's words were read against its code, and the suspicious ones played in a Mine built for them. No card's words or numbers changed; these did something else than they say (tests: "what cards say is what they do"):

- **Magpie doing Sneak Attack** in the middle of a battle stood every used card up again, Magpie too, so one battle could dig and defeat a whole Mine. The battle goes on now, and used cards stay down.
- **Magpie doing Pet Treat** changed the Pet for the battle going on, not "your next Monster". **Magpie doing Wrench Rat**: "+2 to your next roll" missed an Extra Roll in the same battle. **Magpie doing Scrap Heap** counted Magpie as an Immediate card.
- **Sneak Attack** stopped after one card when that was the Cloning Machine: it digs both, then the Machine is placed.
- **Old Map, Stink Bomb, Crystal Ball, Fuzzy Radar**: cards you had already seen on top of your Mine went face down again.
- **Recycler** gives its Grit for a Comeback Kit too (it is discarded, then goes under the Mine).
- **Time Turner** and **Good Fortune** let you choose which Immediate cards come back from your discard pile (they always took the top ones). With no real choice they work at once, as before.
- A Cloning Machine that turns up in the middle of a battle (Magpie doing Crystal Ball, say) asks for its place there and then.

## A card that does nothing says so (Claude's overnight review, December 31, 2026)

- A card that finds nothing to do wears "No effect" above it, and the line beside it gives the reason until the next card: Dynamo dug from the Mine ("It only works from your Starter Kit"), Med Kit at full
  Health, Echo or Rewind Tape with no Immediate card yet, Wrecking Ball after your first Monster, Bounty Poster in the last round. A Power card used for nothing in a battle wears it too. No rule or card text changed.
- One mechanism for every card: `doing` in `dig.js` compares the Dig before and after; whatever finds nothing to do names its reason with `why`. A new card effect that can come to nothing calls `why` too.
  The reasons are kept in `st.idle` until the next card is dug. The recorded games were made again for that note alone: with it switched off they play out exactly as before.

## Teach me how to play: what was missing (Claude's overnight review, December 31, 2026)

Read as somebody who never played: nothing said what the Starter Kit is (the first card you keep is not in it until you tap it), nor that a Monster's damage comes off your Health and 0 is BOOM. There is a tip for the Kit now, the Monster tip says it, and while you are learning the final round's rules (nobody banks) are open at once instead of behind a button.

## To consider when revising

Noted at Patrick's word on December 25, 2026: "We won't touch them now." Bring them up when he next revises this game, and change nothing before that. From computers playing each other (`node tools/balance.js dig-dig-boom`), so people may fare differently.

**The levels are the library's three** (January 1, 2027, `spec/rivals.md`): casual, skilled and master, with the names the engine gives them. Where these notes say Easy, Medium and Hard, they mean those, in that order; saves, kept choices and the gold carry over. They are still all three at one table and play as they did; their ids in a save stay `easy`, `medium` and `hard`.

How strong the opponents are (Claude's overnight review, December 31, 2026; 209 games on their real clocks): Hard won 42%, Medium 29%, Easy 11%, and a simple sensible player (any card, bank when Health is low or just ahead) 17%; an even share is 25%.
After your own Dig the last of them needs about 0 to 13 seconds more in half the rounds and about 35 in one of ten, and To Leaderboard never waits for them. Left as they are.

Nothing is on the list now: the endless final round was settled on January 1, 2027 (see "Changed from the original" and "The cards whose roll bonus never ran out").

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: dirt, rock and tools. A Monster comes up lower the more damage it does, the BOOM! is the heaviest sound in the library, and on the Leaderboard the others' Digs are heard from across the table. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Play online** (Patrick, December 27, 2026) is under New game: the two-player game, each on their own device. There each seat has the whole screen, laid out as against the computer, and no name in the corner.

## Achievements (January 1, 2027)

One gold, **The Crown is yours**: win a game against the AI opponents, of whom one is always on Master. When the best game kept on the device was won, it is given on the main menu. Suggested by Claude; he said "Yes, go ahead and build the rest now." Midnight and the extra one are Claude's ideas too; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there." The two-player game and Practice count for none of them.

| | What | How often in one game, for the computer on Master and on Skilled (104 and 93 games, after the Grit cards were rebalanced on January 1, 2027) |
|---|---|---|
| Off the chart | survive 10 Monsters in one Dig, in any round, also when it ends in a BOOM | 1 in 12, 1 in 33 (135 games with two of each, after the strong Booster cards were weakened the same day, before the computer players learned to use their Single-Use cards). Before that 1 in 10, 1 in 12 (1 in 4 and 1 in 8 before the Grit cards were rebalanced; 9 Monsters would be 1 in 5). Your Mine holds nine, so the tenth comes from the Gauntlet |
| Steady hands | win after banking in rounds 1 to 3 | 1 in 3, 1 in 4 |
| Bare hands | bank 6 Monsters or more with an empty Starter Kit (also in round 1, when you hardly have a card) | 4 in 10 games when you never take a Kit, 1 in 50 otherwise. 5 Monsters, the first idea, came 6 or 7 times in 10 |
| Who's a good boy? | your Pet (it defeats a Monster at 9 or more) defeats 4 Monsters in one Dig | 2 in 5, 1 in 4 |
| Menagerie | use 12 of the 31 animals of the Booster Packs (the Power cards) in battle, over all games | 1 to 2 animals a game, so about ten games. 20, the first idea, would take over twenty |
| Back from the boom (extra) | BOOM in two of the first three rounds, and still win | 1 in 50 |

Which cards were used comes from the Dig's own log (an entry with `card`), so Undo takes them out again. In `achievements.js`; how: `spec/achievements.md`.

## A tap skips animations

- **A tap skips what still moves** (Patrick, January 1, 2027, of every game: "Apply tap to skip to all games, as relevant, smartly"): packs torn open, cards dealt, dice, the sweep between places. Since his later word that day ("speed up is generally better") a tap on nothing makes them go faster instead, and so do the sums after a Dig, which a second tap skips (`spec/taps.md`). Settled by me: not with two at one iPad, where the other one may be watching it; the sums after a Dig and the Leaderboard keep their own ways to skip (a tap, Fast forward).

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: what carries the day on (Start the Dig, Fight, Bank, Ready). The ways to play are cards, with a line that explains each. Small, in `duo`: what two players at one screen press between fights, because half a screen holds the title and two buttons only that way. "Your cards" is not shown with two players; in the title's line there is no room for it.
