# One More… in v2

Moved over from `games/one-more/` in the pilot (December 2026). The rule scripts are byte for byte the old ones; a test checks it.

## What changed from the old version

- Its saves use their own keys (`tl2-one-more-…`), so the old version's saves are never touched.
- On a screen that only follows the game (a watcher, or the guest in online play), the computer players don't move: the host's device moves them.
- `window.V2Game` gives `hooks.js` what it needs to read and put back a game.

## What the toolkit adds

- Undo: Fair play takes back your own moves in your turn, as long as nothing hidden was shown and nobody has played since. Playtest mode undoes and redoes anything, and anything random comes out the same again.
- Online play with another person on another device, watching, and sending the game as a link.

## Known limits

- A watcher sees the result of a computer player's turn, not its animation.

## Bugs found in the old version

None so far.
