# Shadow Academy

Patrick's deckbuilder duel: a first bare version, built December 27, 2026 ("Start building a prototype for the shadow academy card game. It's incomplete, so gather questions."). It exists to find out what plays well. Everything marked PLACEHOLDER here and in `data.js` waits for him.

Sources, newest first; where they differ, the newer one counts: his chat of October 31, 2026; his design journal (2019 to October 30, 2026); his design doc and rules of 2022, with the card sheet and the creature list (Google Drive, folder "Shadow Academy"). The parts of the design doc written by a chatbot are not his decisions, and none of their cards are used.

## How it is built

- `creatures.csv` one row for each creature: cost, health, its two attacks, how many copies lie in its wild (0: the wild's weakest creature, always for sale). Change a number there and nothing else.
- `data.js` every other number, the spells, the elements, the wilds, and `choices`, his open questions, offered as Ways to play on the main menu (the first of each is what a player gets).
- `rules.js` the rules, over the engine's modules `TL.decks`, `TL.market` (the wild as a conveyor belt), `TL.duel` (fighter, bench, shields) and `TL.marks` (magic, damage and stamina on cards). `TL.duel`, `TL.marks` and the belt were built for this game.
- `bots.js` the computer players; they see only their own view. `pieces.js` the physical cards and the table for Tabletop Simulator.
- `table.js` the screens, from the engine's parts; `theme.js` sizes and colours. A tap on a card shows it with what it can do now; a second tap does it; dragging works too.
- Changed a card or a rule: `node tools/pieces-csv.js shadow-academy`, `node tools/golden.js shadow-academy`, then this game's tests.

## What Patrick decided

- Each player has a wild of their own that they shop from, face up. It is a conveyor belt: each turn ends with a new card at the front, and the one at the end falls off. The top of that pile can still be paid for, with the magic on it, until the next card covers it (journal, October 30, 2026).
- Magic works like Dominion's copper, silver and gold, at 0, 3 and 6. It is put on a card over several turns, and the rival can remove it (October 30, 2026; prices August 13, 2022).
- Health, one weakness for double damage, a free attack and a stronger one that costs, one fighter and a bench, one switch a turn after which the new one waits, damage that stays, chosen shields and then one direct hit to win (all agreed October 31, 2026).
- Creatures join your side at once and never go into your deck; spells do (rules of 2022; journal, October 12, 2025). One that steps into an empty place may attack at once (journal, November 5, 2022).
- Five shields, chosen by their owner before the game from their own deck; a broken one's card goes to its owner's hand (journal, December 3, 2023).
- Strong attacks are paid with the magic you recruit with (design doc: free, with an enhancement that costs).
- Gaia is weak to heat, heat to water, water to ground, ground to gaia (journal, July 28, 2022, "definitely could try these").
- Hand of 5, ten 1 Magic to start, five cards on show, whoever starts cannot attack (rules of 2022). A wild of 30 to 50 cards with at most 3 of a card (design doc): here 30, three of each.
- Quick, easy to learn, exciting to watch; the simplest version first (journal, June 8, 2023; October 31, 2026).

## Where this version departs from what he agreed

**A shield breaks on any defeat.** On October 31 he agreed that a shield breaks only when nobody is on guard. The computers (Hard on both sides) cannot finish that game: 37 of 37 were still going after 40 rounds each, with no shield broken, because whoever loses a fighter sends in the next one before the other side attacks again. When a defeat breaks a shield too, a game takes about 9 rounds. His own notes had the idea: "lose one when a creature is defeated or they attack directly" (August 5, 2022). His version is one tap away: Ways to play, Shields break.

## What the computers say (December 27, 2026)

Hard against Hard, 520 games with the rules as they start:

- Median length 9 rounds each; most games 8 to 14. 5 of 520 reached the 40-round limit.
- Whoever starts wins 53%.
- An early lead decides little: whoever is ahead a quarter of the way in wins 51%, half way 56%. A broken shield gives its owner a free creature, which is what brings them back.
- Free choice of shields has one best answer for the computers: always hide the strongest five.
- Mostly level 3 creatures are recruited (about 4 a game, both players together); a level 4 every second game, a level 5 never, since those lie under the shields.
- With a reserve of six: 9 rounds, 48% for whoever starts (130 games). With one card removed a turn: 9 rounds (130 games).
- Hard beats Medium 103 to 27.

## PLACEHOLDERS and open questions

1. When does a shield break? (above)
2. Shields: free choice, or something that makes the choice harder: eight cards shown (a choice now), the 1-2-3 stack of his journal (December 3, 2023), one copy of each, or paying to play the card.
3. What is always for sale: five of one weak creature (now), or his reserve of six at a range of costs, to which defeated creatures return (journal, October 12, 2025; a choice now)? He wrote it before the conveyor belt; do both belong in one game?
4. Removing cards from your deck: never (now), one a turn (journal, May 30, 2026; a choice now), or 5 magic for one?
5. How the rival removes magic: the spell Scatter (now), or an attack, or both?
6. Strong attacks cost magic (now) or stamina (his January 2024 note; a choice now)?
7. Replacing cards of your first wild once before the game (journal, November 30, 2023): not built.
8. Every cost, health, damage and copy count, and all the names of the attacks and the two spells. Health follows his sheet where it had one. Level 4 and 5 were made cheaper (7 and 9) because nobody ever recruited them.
9. Building your own wild. Now there are four ready-made ones, his four locations.
10. Other kinds of cards in his notes, none built: quests, equipment and other items, traps and counters, spells that must be prepared, creatures used once for less, evolutions, creature groups, abilities that are always on.
11. The bench holds 3; what is bought leaves a gap that closes, with one new card a turn; after 40 rounds the most shields left wins.
12. The tug of war with barricades (2022) is set aside: his journal doubts its length (December 3, 2023) and calls it something for later (December 15, 2024).
13. 2 against 2, playing together against the game, and real art. The pictures are emoji for now.

## Known limits

- Undo in Fair play stops at a new turn and at a broken shield (`undoStops` in `game.js`).
- Playing online, a guest's device receives the whole game, as in every game here.

## Play online

- **Play online** (Patrick, December 27, 2026) is the Online answer on the New duel page: a friend takes the rival's place.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: End turn. The two attacks are printed under the creature and keep their size: pieces, not buttons.
