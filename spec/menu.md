# ☰ and the menu in a game (SPEC 3.5h)

Read this before you touch a game's ☰ or what its menu holds. Code: `t.menuButton`, `t.menu` (`engine/scene.js`), `menuItems` (`engine/app.js`), `menu` (`engine/shell.js`), the Play with others panel (`engine/table.js`).

## The button

Patrick, January 1, 2027: it was "pretty tiny for an iPad. There's plenty of room to make it a little bigger and easier to tap, especially because it's just a circle. It's not like it says the word menu. That makes it even smaller." And: "our default size should be larger."

- **Its size is the engine's**: `--menu`, set in `engine/shell.js`. 56 on a phone, 72 on an iPad, never over 76. The sign grows with it, and a finger may land 8 beside it.
- **A theme gives it colours and corners, never a size.**
- **Smaller only where play needs the room**, such as three buttons beside each other in Pokémon Roll!'s battles: set `--menu` on the part that holds them, with the reason in a comment that names ☰.
- **Other buttons in that corner with only a sign on them** get the look `t-corner`, which is the same size. What balances ☰ at the other end of a bar is `var(--menu)` wide.
- A table drawn at one size and scaled to the screen (`stage`; Thrift Shop) gives a fixed size, and a seat drawn smaller (Dig Dig BOOM!) divides by its scale.

## What the menu holds

Patrick, January 1, 2027: "it's got a ton of options that we don't need to see." So it is short, and the engine decides it for every game.

| In the menu | Why |
|---|---|
| **Undo** | first, where the game has it |
| **Restart** | "basically quickly restart the game. So if it's not going well, you can just start over, try again" |
| **Play with others** | Play together and Let someone watch: "that's how you would trigger adding them to a game that you've already started" |
| Settings, Achievements, Report a problem, Main menu | |
| what belongs to this game only | the Pokédex, a Round log |

**Not in the menu**, only on the main menu: How to play; the version and its date (`t.credits`); New game; Play against each other, which "would be for making a whole new game" (it is Play online, where a new game is set up: `spec/setup-page.md`). `tests/menu-in-game.test.js` holds every game to this.

A game lists `'settings'`, `'engine'` and its own rows in `t.menu`; the engine puts its rows in, Undo and Restart at the top. Never write a New game, Retry or How to play row.

## Restart

- **The same game from its beginning, freshly dealt**: the same players, level, campaign opponent and choices. The second tap of the same button does it.
- **What the game drew by lot for its setup** can stay too: `sameAgain: (state, options) => ({ … })` in `defineGame` gives the options that say so (This Means WAR!'s random faction).
- **A game left by Restart counts nowhere** (Claude's reading of the rules for a game left any other way): no loss, no win, no record, no broken row of wins. What was already reached in it stays.
- **Where a player has many saved games** (Pokémon Roll!) Restart makes a new one and the old one stays.
- Online, the host's Restart deals everybody in again; a guest has no Restart.
