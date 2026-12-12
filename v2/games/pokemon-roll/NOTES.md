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

## Known limits

- A watcher's own Pokédex may gain entries from watching.
- The random-game tests choose cards the way the computer player does.

## Bugs found in the old version

None so far.
