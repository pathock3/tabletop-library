# Dig Dig BOOM! in v2

Rebuilt on the full engine (December 2026). The rules, the cards and the computer opponents started as the old game's scripts
(`data.js`, `cards.js` = the old script "engine", `dig.js`, `board.js`, `run.js`, `ai.js`), apart from the one fix below. They started as version 1's scripts. Since December 25, 2026 they are version 2's own files: change them directly (every difference from version 1 up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
`game.js` is the old screen's taps as engine moves (each does what the old tap did, in the same order); `pieces.js` is the box and the table.

## The same as the old version

- You against the three computer opponents (Easy, Medium and Hard) at once, four rounds, one Leaderboard, one Booster Deck. They dig on
  their own clocks at a person's pace (the old `DDB.ai.pace`, with Hard quickest), whether or not you tap; once your Dig is over, Fast
  forward makes them quick, and it stops with a note if one of them takes the lead from you in the final round.
- The final round waits until you have read its note (the opponents too). Careful! comes up once a Dig when the next card could put you out.
  What a card lets you look at (Scan, Old Map and the rest) comes up as a pop-up of those cards.
- Undo is the game's own: one step of your Dig (Fair play), or step after step through the Dig (Playtest), and the opponents keep going.
  The die is put back as it was, so a roll comes out the same.
- The two-player game (Duel): two people, each digging their own Mine at the same time; a round begins when both are ready and ends
  when both go on.
- A game the earlier v2 page saved (`tl2-dig-dig-boom-solo.save.v1`) comes over the first time the new page opens, and its opponents dig on.

## Changed from the old version

- **Fix (Patrick said yes, Dec 12):** in the last round nobody can bank, so a Mine that only goes round in a loop could never reach a
  Monster, and the round never ended. After 40 cards in a row with no Monster in the last round, the Dig now ends and keeps its number,
  as a bank would. It applies to you and the computer opponents alike (tests: seeds 16 and 66, and a lone Boomerang built on purpose).

## Its own screens: the v1 screens (December 21, 2026)

Patrick asked for the v1 interface back (the few hours it spent on the engine's own table are in `docs/archive/first-v2-screens-2026-12.md`). The screens on /v2/ are v1's own (`look.js`, engine/look.js): `look.css.js` is its stylesheet
and `look-ui.js` its icon drawings, card drawings, cards page and every screen: v1's own with small changes that connect them to
the engine, and version 2's own files now.

- As in v1: the main menu with the drill digging under the title, New game (the computer opponents or two players), Teach me how to
  play, How to play, More (the cards page, your best game, Playtest), the tally after a bank (Treasure, Monsters, the Escape Bonus die, the
  thermometer), the pack torn open, the cards to keep and the Starter Kit (tap or drag onto a place), the table, the little Leaderboard at
  the top and the big one, the Leaderboard played back after each round, the final round's note, the end with a tab for each round, v1's
  tips and notes, and the two-player game (one seat on each side of the iPad, the Leaderboard and Pause in the middle, one Escape Bonus die).
- Every step is an engine move (the moves above, plus `gset`, v1's Grit button that goes back to none after the most, and `movekit` /
  `movekeep`, a card dragged onto a place). The screen reads the game back from the engine after each change (`viewFor`'s `old`).
- The computer opponents run on the engine's clocks; the clocks stand still while the screen does (Pause, How to play, a tip, a note), as v1's
  did (`look.paused`).
- Undo (in Pause, one step of your Dig) is the engine's. Pause also has the engine's rows (Play with others, a replay, Report a problem). The engine's corner
  buttons are off for this game (`dock: false`), as v1 had none.
- Two players: each digs once they have read the final round's note (v1).
- Playtest stays on the front screen, played there as in v1: it is not a game the engine keeps.
- Kept on this device under v2's own keys (`tl2-dig-dig-boom-look-…`): your best game, your Playtest bests, the two players' names, the
  tips you have seen and Teach me how to play. The first time, v1's are copied over (v1's keys are only read).

### Different from v1

- The Escape Bonus is rolled by the engine as the round ends; the tally still shows it when its die lands.
- A game is saved by the engine (one game, solo or two players); Continue is on the front screen. After a reload the screen picks up at the
  step your game is at (the Prep screen, your Dig, the end), not a Leaderboard playback that was showing.

## December 22: the table camera, Playtest kept, two players on a sideways iPad

- One table: your Mine is the middle; the Booster Deck (the tally, the pack, the cards to keep, the Starter Kit) is just to the right of it;
  the Leaderboard is above it (the little one at the top of your Dig is its edge), and the end is the camera pulled back from it. So
  starting a Dig pans left from the Booster Deck to the Mine, To the Leaderboard pans up, Booster Pack pans down and to the right. On
  the front screen, New game is to the right of the main menu, More to the left, Playtest beyond it. Starting or continuing a game moves
  down from the front screen to the table, and Main menu moves back up (SPEC 3.5). In the two-player game each seat has its own camera.
- A Playtest Dig is kept through a reload, as in v1: a reload puts you straight back in it, a fresh visit shows Continue. Starting a
  Playtest replaces a game in progress, as its button says, and a new game replaces a Playtest you left.
- Two players on a sideways iPad: the seats sit side by side, each turned to face its own short end, with the Leaderboard and Pause in a
  strip between them (v1 asked you to turn the iPad upright). Upright it is v1's layout.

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

## Bugs found in the old version

- **The last round can freeze (fixed in v2, still in the old version).** See the fix above; also in `games/dig-dig-boom/QUESTIONS.md`.

## Settings (2026-12-25)

Settings (under More) is the engine's screen; Reset game data covers the game in progress, your best game, tips and player names. The rows and the parts of Reset game data are in `look.js` (`settings`, `resets`).

## Decisions from version 1 that still hold

- **A card's text is its rules**: what a card does comes from its words through the phrase book in `data.js`, never from a table for each card.
- The cards are v2.7.1, imported once from Patrick's sheet; the game never reads the sheet.
- The layout was designed for a sideways iPad and scales down on shorter screens (`DDB.screen.designHeight`). Inside it use `VW()`, `VH()` and `rr(el)`, not `innerWidth`, `innerHeight` or `getBoundingClientRect`.
- Open rules questions: `games/dig-dig-boom/QUESTIONS.md`. How the opponents think and the balance studies: `AI.md`, `BALANCE.md` and `GRIT-EXPERIMENT.md` beside it.

## To consider when revising

Noted at Patrick's word on December 25, 2026: "We won't touch them now." Bring them up when he next revises this game, and change nothing before that. From computers playing each other (`node v2/tools/balance.js dig-dig-boom`), so people may fare differently.

- **Not settled in the rules (found December 25, 2026 by the fairness tool):** if two players in the final round both have Mines that can no longer be beaten, neither Dig ever ends. 1 game in 368 between computers (seed 368, all Medium).
