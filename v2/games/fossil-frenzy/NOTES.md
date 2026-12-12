# Torn Treasure in v2

Moved over from `games/fossil-frenzy/` (the folder keeps its old name) in the pilot (December 2026). The rule scripts are byte for byte the old ones; a test checks it.

## What changed from the old version

- Its saves use their own keys (`tl2-fossil-frenzy-…`), so the old version's saves are never touched.
- The old version clears the keys of the app's earlier name. The v2 copy leaves that to the old version.
- In online play, a peeked number shows only on the device of the player who peeked.
- `window.V2Game` gives `hooks.js` what it needs to read and put back a game.

## What the toolkit adds

- Undo (Fair play and Playtest), online play, watching (with a curtain while someone else takes a private turn, unless the player chooses to share their view), and sending the game as a link.

## Known limits

- The peeked number is part of the saved game, so in online play it travels in the save between devices. Neither screen shows it to the wrong player, but it is not secret from someone reading the data.
- A watcher sees the result of a computer player's turn, not its animation.

## Bugs found in the old version

None so far.
