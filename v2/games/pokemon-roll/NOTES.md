# Pokémon Roll in v2

Moved over from `games/pokemon-roll/` in the pilot (December 2026). The rule scripts are byte for byte the old ones; a test checks it.

## What changed from the old version

- Its saves use their own keys (`tl2-pokemon-roll…`), so the old version's saves and Pokédex are never touched.
- On a watcher's screen, taps don't act and the computer's cards are moved by the player's device.
- After Undo, a die taken back stays in your hand instead of being placed again automatically.
- A computer turn that was waiting when Undo put another game on the table is dropped.
- `window.V2Game` gives `hooks.js` what it needs to put back a game.

## What the toolkit adds

- Undo: Fair play takes back your own moves in your turn. It stops at Fight!, because the dice are rolled then. Playtest mode goes back through the whole game, and the dice come out the same again.
- Watching, and sending the game as a link. It is a game against the computer, so there is no two-person online play.

## Pieces for Tabletop Simulator (SPEC 3.8)

- `pieces.js`: one poker-size card for every line of the card sheet (176), each in its location's deck (starters in their own), drawn with the game's own sprite, health, level, type, weakness, the six moves (Roll of 6 first) and the ability. Each deck has its own back (the deck's name and colours; the screen's scene art is in the screen's script, so the backs don't copy it).
- A map board (A3, 420 × 297 mm) drawn from `GAME_DATA.nodes`, and 10 standard d6 (five a side at most).
- Table: the map, a pile for each location deck, a discard area, the opponent's row, your team's row, your collection and the dice.
- `uidOf(cardId)` says which physical card a sheet id ("1.1") is.
- Engine parts (SPEC 3.9), counts from `GAME_DATA.rules`: 20 shiny stars (+1 health, laid on a card; the odds make about 18 of 176 shiny, rounded up to ten), 10 health dials 0 to 11 (one per card in a 5-on-5 fight; 11 is a shiny Snorlax), 10 each of poison, stun, freeze and charge, 8 badges in the gym leaders' colours, 15 trainer cards with the game's trainer art (the gym leaders, the Elite Four, Blue, Red, Professor Oak) in their own deck.
- No coloured dice: no gym leader has a die colour in the data (DECISIONS: coloured dice removed), though `rules.colorBonus` is still there.

## Known limits

- A watcher's own Pokédex may gain entries from watching.
- The random-game tests choose cards the way the computer player does.

## Bugs found in the old version

None so far.
