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

## Its own screens: the v1 screens (December 21, 2026)

Patrick's direction: the rebuild on the engine's own table was a big step back from his v1 interface, so the v1 screens run on the engine as they were.
- `look-ui.js` is v1's ui script itself, made by `look-ui.build.js` with the changes in `look-ui.patches.json` (33 small ones, each with its reason). A test checks that the file is exactly the v1 script with those changes, and `look.css.js` is the v1 stylesheet byte for byte.
- `look.js` connects it: every action is an engine move (the old game's own actions, run by the old rules in `game.js`), the other side puts its cards down one at a time as engine moves at the v1 pace, and Undo, saving and online play are the engine's.
- Back from v1: the main menu with the map dealt out under the title, Professor Oak and the starters (with the boy or girl trainer and the other trainers' level), the five saved games (the engine's five save slots, with their starter, badges, dice and cards), the map's scenes, the battle table with the trainers sliding in, the drag and drop of cards and dice, the round played back card by card, the Crystal animations, the Poké Ball catch, the results, the Champion screen with Keep playing, the Pokédex, the Hall of Fame and the records, How to Play, Settings and the deck info sheets.
- The Pokédex, Hall of Fame, records and settings already made on the earlier /v2/ page (else in the old game) are copied over once.
- Menu → "Undo, online play and more" opens the engine's menu; its Undo buttons sit at the top right, beside the menu button.

What differs from v1:
- Engine game changes, none of them rules: the other trainers' level from Settings, a note on the map read, and Keep playing are engine moves; the last opponent's result is read before the game counts as over; the starter can be chosen before the game starts (the v1 menu's way).
- v1's "Reset everything" is the engine's Reset game data (Saved games, Pokédex, Hall of Fame, tips, settings; never the old game's saves).
- No sounds, as in v1 (the engine's move sounds are off for this game).

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (whole fights won and lost, catches, a gym leader, a level-up, the saved games and the main menu).

## December 22: the table camera and Watch it again

- The map is the table, and each battle is a place inside it, at the spot on the map it was played from. Going into a battle, the map is
  wiped away and the battle thumps down (Patrick's own example); the results are the battle's place seen again (a fade); afterwards the
  camera comes back out of the battle to the same spot on the map. The Champion screen thumps down beside the map. The main menu's own
  film into the map is v1's and is left as it was. Starting or continuing a game moves the camera down from the front screen; Main menu moves it up.
- The Champion screen has Watch it again: the engine plays the whole game back on the table, and Back to the end returns to it.

## Bugs found in the old version

None so far.
