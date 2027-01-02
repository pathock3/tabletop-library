# GLADIATORS (but monsters)

An auction and then a battle, for 2 to 6, by Patrick (July 2023; playtester Emily Blim). Built December 27, 2026 from the rulebook "GLADIATORS (but monsters)" (Google Drive).

## How it is built

- The auctions are the engine's, the same as in Treasures of Time: `TL.house` (`engine/modules/house.js`) and `TL.scene.house` (`engine/scene-house.js`).
- `data.js` every number; `rules.js` the elements, the order of play and the battles; `bots.js` the computer players; `pieces.js` draws the 40 monsters: a body for each element, and what they wear by their number; `table.js` and `theme.js` the arena.
- Everybody bids at once (`atOnce`), so there is no Undo. People at one iPad (up to four) each have a part of it, with their bid cards face down until they tap Look.

## What the rulebook decides

- Monsters of power 1 to 6 with two players, up to 7, 8, 9 and 10 with three, four, five and six; 6, 7, 8, 9 or 10 of them taken out, face up (the button Taken out shows them).
- Bids from 1 to 19, at most two bid cards to pay, the highest one lost if you do not pay, hand limit 5.
- Most monsters goes first; a tie is fought out with hidden monsters, which go back, and the winner chooses who goes first.
- A battle: everybody plays one; a stronger one replaces the one on top; the loser is out of the game; the last one on top lies in front of its owner, who goes first next. Pick those up when your hand is empty. The last player with monsters wins.
- Water beats Magma, Magma beats Gears, Gears beats Electricity, Electricity beats Water: double power. A 1 defeats the highest.

## Readings of ours, until Patrick says otherwise

**Confirmed by Patrick, December 27, 2026 ("Keep them all"):** a 1 beats the highest number of that game, and survives it when it is on top; everybody's monsters stay in sight in the arena; a sixth set of bid cards; the next auction starts at once, with no Ready. The rest of this list is still ours.

- **"The highest-power monsters in the game"** are the highest number at this table (the 6s with two players, the 10s with six), of every element, even if they were all taken out. It works both ways: a 1 on top also stays when the highest is played on it.
- **Everybody's monsters stay in sight** in the arena, since they were bought in the open.
- **Six players** need a sixth set of bid cards: the rulebook lists 50 cards, five sets.
- **40 monsters**, 10 of each element (another line says 12).
- **A tie in the arena**: the one on top stays ("higher than").
  The line about such a tie shows the sums when an element doubled one of them (Gears 3 v Electricity 6: 6 (double) v 6; December 31, 2026, Claude's overnight review).
- **The tie for the first turn**: whoever's monster beats all the others wins. After three ties lots are drawn.
- Whoever bought no monster is out before the battles; if nobody bought one, nobody wins.
- Bid cards in between, no Ready, the first tap counting for the same bid, a pass that stands until you bid again, and the second tap for a bid above your cards: as in Treasures of Time.

## What the computers say (December 27, 2026)

The seat does not matter. The middle price is 10 with two players and 16 with six; there are 8 to 16 battles. Hard thinks every battle through to the end.

**The levels of then, evened out December 31, 2026 (Claude's overnight review):** the step from Medium to Hard was a cliff, so Medium now looks ahead too (a little), and Easy blunders less. Hard against three Mediums wins 49 games in 100 (it was 91; 25 is an even share), Hard against one Medium 64 (91), Medium against three Easy ones 89 (73).

## The campaign (Patrick, December 31, 2026)

He said yes to: "one weak rival, then two, then a crowd. The finale is a duel with one great rival." `campaign` in `data.js`; a campaign game has `camp` in its state, and its computers play by the level's `ai`. How: `spec/table.md`. The names and lines are Claude's. Players, people at the iPad, the level and Play online are behind Custom game.

## The five levels (Patrick, January 1, 2027; `spec/rivals.md`)

- One player for all five; what makes it weaker stands in `data.js`, each dial explained there. A custom game goes by `dials`; the rivals of the campaign have an `ai` of their own on top, since four weak ones are as hard to beat as one good one.
- **The steps are even now.** A simulated newcomer (`beginner`: the old Easy computer) won 84, 31, 24, 12 and 4% before and wins 84, 61, 39, 21 and 5% now (300 games each, `node tools/balance.js gladiators --climb`). Only the three shows in the middle are easier; Spike and the Emperor are as they were.
- **A custom game has the five levels** for its computers, in place of Easy, Medium and Hard, which were Capable, Expert and Master under other names (`oldLevels`); Casual plays like Spike, and Skilled is new, between the old Easy and Medium. Who sits there goes with the level (`Rivals.names`): the Emperor at the head of a Master table.
- **You see who you are playing**: a monster beside each name, at the auction and in the arena, and a touch opens the card about them. The lines of Flamma, Maximus, Xena and Titus are Claude's drafts (`people` in `data.js`).

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: sand and iron. A gate goes up for every battle; a stronger monster lands lower. The auction is the engine's: paddle, gavel, coins. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Achievements (January 1, 2027)

Gold is the campaign, one for each opponent, as in Torn Treasure. The last, **Last one standing**, also comes from a win on the top level in a custom game, and then counts for them all; a shared win does not count. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| David and Goliath | a 1 beats the highest monster in a battle, sent in or already lying there; the fight over who goes first does not count | 1 in 4 games |
| Elementary | win a fight with double power in each of the four elements, over all games | about half the games for each element |

Both need a computer at the table. `watch` remembers them. In `achievements.js`; how: `spec/achievements.md`.

## Rivals with a voice and a face (Patrick, January 1, 2027: "build all of it")

Since then each rival says something after a battle it won, sometimes when you win one, and at the end. Their mood goes by how many monsters are left; the bars are Bidding, Nerve (how freely it spends) and Fighting. They have their own lines (`people` in `data.js`). Your record against each is on their card. The lines are Claude's drafts. Any of it can go again ("if I don't like it, I'll just ask you to remove it from specific games"): `spec/rivals.md` says how.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Bid, Play. − and + are squares of the standard size.
