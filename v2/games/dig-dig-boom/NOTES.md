# Dig Dig BOOM! in v2

Moved over from `games/dig-dig-boom/` in the pilot (December 2026). The rule scripts (data, engine, dig, board, run, ai, ui) are byte for byte the old ones, apart from the one fix below; a test checks it.

## What changed from the old version

- Its saves use their own keys (`tl2-dig-dig-boom-…`), so the old version's saves are never touched.
- The game keeps its own Undo, which takes back one step in a Dig. In Playtest mode it keeps a list of those steps, so you can go further back within the same Dig.
- On a watcher's screen the computer players don't move: the player's device moves them.
- `window.V2Game` gives `hooks.js` what it needs to read and put back a game.
- The toolkit's buttons sit at the bottom right during a Dig and at the top left on the other screens, so they don't cover the Mine deck.

- **Fix (Patrick said yes, Dec 12):** in the last round nobody can bank, so a Mine that only goes round in a loop could never reach a Monster, and the round never ended. After 40 cards in a row with no Monster in the last round, the Dig now ends and keeps its number, as a bank would. This is in the `dig` script (`migrate.json`). It applies to you and the computer players alike.

## What the toolkit adds

- Watching and sending the game as a link. Duels (two people on one device) are not online yet.

## Known limits

- The computer players keep digging while the toolkit's ⋯ menu is open.
- A watcher sees the result of a computer player's turn, not its animation.

## Bugs found in the old version

- **The last round can freeze (fixed in v2, still in the old version).** Nobody can bank in the last round, so a Mine that only goes round in a loop never reaches a Monster: a lone Boomerang slides back into the "middle" of an empty Mine (the top), Boomerang with one other card does the same, and Echo with Rewind Tape copy each other (already in `games/dig-dig-boom/QUESTIONS.md`). The player in the loop digs for ever, the leader waits for them, and "To Prep" fails with "the AI could not finish its Dig". Random games hit it in about 2 games in 100 (seeds 16 and 66 in the test). A human player in the same loop would be stuck too.
