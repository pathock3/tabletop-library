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

Won by the Easy, Medium and Hard computer in your seat (40 to 60 games): Pixel 95, 98, 100%; Homer and Freya 35, 62, 78; the full house (three rivals) 28, 52, 83; Cleo and Ramses 17, 48, 48; the Curator 23, 33, 53.

## Achievements (Patrick, December 31, 2026)

One gold, **The finest collection**: win a game against the computer on Hard. His words: "just beating the computer on hard difficulty one time". A win shared with a Hard computer does not count. The title is Claude's. Platinum waits for him. In `achievements.js`; how: `spec/achievements.md`.
