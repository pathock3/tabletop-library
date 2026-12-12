# Dig Dig BOOM! in v2

Moved over from `games/dig-dig-boom/` in the pilot (December 2026). The rule scripts (data, engine, dig, board, run, ai, ui) are byte for byte the old ones; a test checks it.

## What changed from the old version

- Its saves use their own keys (`tl2-dig-dig-boom-…`), so the old version's saves are never touched.
- The game keeps its own Undo, which takes back one step in a Dig. In Playtest mode it keeps a list of those steps, so you can go further back within the same Dig.
- On a watcher's screen the computer players don't move: the player's device moves them.
- `window.V2Game` gives `hooks.js` what it needs to read and put back a game.
- The toolkit's buttons sit at the bottom right during a Dig and at the top left on the other screens, so they don't cover the Mine deck.

## What the toolkit adds

- Watching and sending the game as a link. Duels (two people on one device) are not online yet.

## Known limits

- The computer players keep digging while the toolkit's ⋯ menu is open.
- A watcher sees the result of a computer player's turn, not its animation.

## Bugs found in the old version

- **The last round can freeze.** In the final round, when one computer player overtakes another that was waiting as the leader, only the one that moved is told the scores changed. The former leader still thinks it leads, so both wait, and "To Prep" fails with "the AI could not finish its Dig". The random-game tests hit it in about 2 games in 100. It is not fixed in the old version or in v2; it waits on Patrick's say-so.
