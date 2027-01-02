# Treasures of Time

An auction game for 2 to 6 by Patrick (July 2023; playtester Emily Blim). Built December 27, 2026 from the "Treasures of Time Rulebook" and the "Treasures of Time cards" sheet (Google Drive).

## How it is built

- The auctions are the engine's: `TL.house` (`engine/modules/house.js`, on top of `TL.auction`) for the rules, `TL.scene.house` (`engine/scene-house.js`) for the screen. GLADIATORS uses the same two.
- `data.js` every number; `rules.js` the treasures, the two rounds, the wild card and the score; `bots.js` how the computers value a treasure; `table.js` and `theme.js` how a treasure and a collection look.
- Everybody bids at once (`atOnce`), so there is no Undo. People at one iPad (up to four) each have a part of it, with their bid cards face down until they tap Look.

## What the rulebook decides

- Treasures 1 to 4 of each era with two players, 1 to 6 with three, 8 with four, 10 with five, 12 with six, plus the wild card. Two rounds of half the cards; with two players one round of all.
- Bids from 1 to 19; at most two bid cards to pay; you may bid more than you have. Not paying costs your highest bid card, and the treasure is auctioned again. No bids: it is gone. Hand limit 5.
- Your two best of each era; the lowest era dropped, except with two players; the wild card is worth the highest number in the game, and joins an era when you win it. Ties: most of the highest treasure, then of the next.

## Readings of ours, until Patrick says otherwise

**Confirmed by Patrick, December 27, 2026 ("Keep them all"):** 49 treasures; emoji as pictures for now; the next auction starts at once, with no Ready. The rest of this list is still ours.

- **Number of treasures**: the rulebook says 65, but its list and the card sheet make 49 (four eras of 12, and the wild card).
- **Half**: with an odd number of cards the first round has one more.
- **Bid cards in between**: "each draws a bid card" happens after every lot that is sold or that nobody wants; not when a treasure goes back on auction.
- **No "Ready"** between auctions ("or perhaps right away"): the next one comes up at once. Nothing hurries you: an auction ends only when everybody else has passed. Whoever passed may still bid until then, and does not have to pass again when somebody bids more (Claude's overnight review, December 31, 2026; before, every raise asked everybody again: a player at a table of four passed 45 times a game, now 25; `stands` in `TL.auction`).
- **A bid above your cards** asks for a second tap, and says what it may cost you (the same review).
- **The same bid at the same moment** (rock paper scissors in the rulebook) cannot happen: the first tap counts.
- With no bid cards left you cannot bid.
- The pictures of the treasures are placeholders: the sheet has none yet.

## What the computers say (December 27, 2026)

The seat does not matter. The middle price is about 11. Hard beats one Medium 77 times in 100 with two players; at a table with Mediums it wins about 4 games in 10 with four players, where 2.5 is an even share. What makes the difference: with two players, save your cards; with more, spend them, for new ones come in fast.

## The campaign (Patrick, December 31, 2026)

He said yes to: "the same shape [as GLADIATORS], ending in a two-player duel, which is only one round." `campaign` in `data.js`; a campaign game has `camp` in its state, and its computers play by the level's `ai`. How: `spec/table.md`. The names and lines are Claude's. A shared win does not beat a level. Players, people at the iPad, the level and Play online are behind Custom game.

## The five levels (Patrick, January 1, 2027; `spec/rivals.md`)

- One player for all five, and two dials: how well it judges a treasure (`sharp`) and how freely it spends (`bold`). A custom game goes by `dials` in `data.js`; the rivals of the campaign have an `ai` of their own on top.
- **The steps are even now.** A simulated newcomer (`beginner`: the old Easy computer) won 90, 39, 31, 21 and 24% before and wins 89, 67, 50, 34 and 24% now (400 games each, `node tools/balance.js treasures-of-time --climb`). Only the three sales in the middle are easier; Pixel and the Curator are as they were. Nobody loses every time in this game, not even a newcomer against the Curator: in a duel of 17 treasures the cards decide a good deal.
- **A custom game has the five levels** for its computers, in place of Easy, Medium and Hard, which were Capable, Expert and Master under other names (`oldLevels`). Who sits there goes with the level (`Rivals.names`): the Curator at the head of a Master table.
- **You see who you are playing**: a picture beside each name, and a touch opens the card about them. The lines of Homer, Freya and Ramses are Claude's drafts (`people` in `data.js`).

## Achievements (January 1, 2027)

Gold is the campaign, one for each opponent, as in Torn Treasure. The last, **The finest collection**, also comes from a win on the top level in a custom game, and then counts for them all; a shared win does not count. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| Three crowns | own the highest treasure of three eras, in a game against the computer, won or lost; the wild one is no highest treasure | 1 in 4 with one opponent, 1 in 10 with more |
| Wild at heart | win on Skilled or harder with the wild treasure | 1 in 5, 1 in 9 against The Curator |

In `achievements.js`; how: `spec/achievements.md`.

## Rivals with a voice and a face (Patrick, January 1, 2027: "build all of it")

Since then each rival says something when it buys a treasure that adds a good part of the highest one's worth (`talk` in `data.js`), sometimes when you do, and at the end. Their mood goes by the collections, which lie open; the bars are Expertise and Nerve (how freely it spends). They have their own lines (`people` in `data.js`). Your record against each is on their card. The lines are Claude's drafts. Any of it can go again ("if I don't like it, I'll just ask you to remove it from specific games"): `spec/rivals.md` says how.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Bid, Play. An era to drop is a card, with its sign and what it would score.
