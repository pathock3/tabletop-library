# Torn Treasure in v2

Moved over from `games/fossil-frenzy/` (the folder keeps its old name) in the pilot (December 2026). The rule scripts are byte for byte the old ones; a test checks it.

## What changed from the old version

- Its saves use their own keys (`tl2-fossil-frenzy-…`), so the old version's saves are never touched.
- The old version clears the keys of the app's earlier name. The v2 copy leaves that to the old version.
- In online play, a peeked number shows only on the device of the player who peeked.
- `window.V2Game` gives `hooks.js` what it needs to read and put back a game.

## What the toolkit adds

- Undo (Fair play and Playtest), online play, watching (with a curtain while someone else takes a private turn, unless the player chooses to share their view), and sending the game as a link.

## Pieces for Tabletop Simulator (SPEC 3.8)

- `pieces.js`: hexagonal map tiles, 40 mm point to point, sand on the back. The box holds enough for every level: for each number and each gem map, as many as the level that needs the most (46 tiles: 8 each of 2 and 3; 4 each of 5, 6 and 7; 2 each of 9, 10 and 11; 3 each of gem maps 10, 11, 12 and 15). Plus the d6 that decides who goes first.
- Table: the dig site (a hex grid; `placeOf(cell)` gives each space's place), and each player's matched maps and dug maps. `layout.setup` is Pass & Play's tiles; `setupFor(level)` gives a campaign level's.
- `uidOf(state, tid)` says which physical tile a fossil in play is.

## Known limits

- The peeked number is part of the saved game, so in online play it travels in the save between devices. Neither screen shows it to the wrong player, but it is not secret from someone reading the data.
- A watcher sees the result of a computer player's turn, not its animation.

## Bugs found in the old version

None so far.
