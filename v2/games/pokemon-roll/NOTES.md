# Pokémon Roll! in v2

Rebuilt on the engine (December 21, 2026, roadmap step 2).

## How it is built

- `data.js`, `rules.js` and `bots.js`: the old game's data, rules (its `Engine` script) and computer player (its `Bots` script), byte for byte (a test checks all three). Every fight is worked out by the old rules, so the game is exactly the same.
- `pieces.js`: one card for every line of the card sheet, drawn with the engine's new **moves** card look (type and weakness across the top, name, health and level, the sprite, the ability, and the six moves in a 2 × 3 grid, 6-5-4 down the left and 3-2-1 down the right, in their element's colours). A shiny card is the same card with its shiny sprite and one more heart. Also the map board, ten dice, and the engine parts (shiny stars, health dials, status tokens, badges, trainer cards, a back per deck). The layout says where each zone sits on screen and in Tabletop Simulator.
- `game.js`: the engine's table on top of the old rules. The state is the old game's own state plus how far the round on show has got. Each legal move (a tap, a drag or a button) is one of the old game's actions, offered only when the old rules take it.
- `tests/v2.test.js`: four whole campaigns played by the computer in your seat, side by side with the old game and compared after every step; random taps, drags and buttons over six games (every one taken, every target on the table); the round play-back; the other side placing one card at a time; earlier v2 saves.

## What is the same

- The rules, the map, the decks, the gym leaders and their teams, the shiny odds, the dice, the abilities, Ditto, the Elite Four and the secret last opponent: all the old game's own code.
- The other side plays exactly as before (Easy, Normal or Master, chosen on the new-game screen as "The other trainers").
- The old screen's helpers: a lone card with one place to go goes down by itself (not after you took it back); Auto-assign when every die shows the same number; Fight! hands out the dice when there is nothing to decide; catching a card goes straight back to the map; the next round starts by itself after a moment.
- A gym leader's signature Pokémon comes out with its line.
- Games saved on the earlier /v2/ page (up to five) come over into the engine's five save slots.

## What changed (the engine's look and feel, for Patrick to tune)

- The fight is the engine's new **duel board**: a column for each pair of cards, theirs across from yours. Drag a card from your hand into a column (or into a gap for a new column); drag a placed card back to your hand or to another spot.
- Your dice sit in your tray; drag a die onto a card and it sits on the card (drag it back to take it off). Their dice appear on their cards when the round is shown.
- Health, poison, stun, freeze, charge and shields are badges on the cards. A round is played back one step at a time (heals, attacks, blocks, damage) with a line saying who did what, the change on each card, and a shake when a card is knocked out; Skip jumps to the end.
- The map is the engine's places: each place says how many cards are left and their levels, or what a gym leader needs, with locks, stars for the beaten, and the gym leaders' colours.
- Abilities you use (Kadabra and the like): tap the card. Swaps and moves: drag the card. Returning a Pokémon before the roll: tap it.

## Not carried over yet

- The Pokédex, the records (best turns per gym leader), the Hall of Fame and "Keep playing" after becoming Champion (the engine's end screen shows the turns).
- The Crystal animations, the trainers sliding in, the map's scenes and arrows, the Poké Ball catch, the attack arrows and projectiles, the boy or girl trainer.
- The deck info sheets (what is left in a deck) and the mystery tiles' info button; the hiding legendary is a note on its place instead.
- The game sizes: only the normal (short) game; the old screen offered no other either.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only.

## Bugs found in the old version

None so far.
