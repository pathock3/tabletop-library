# ☰ and the menu in a game (SPEC 3.5h)

Read this before you touch a game's ☰ or what its menu holds. Code: `t.menuButton`, `t.menu` (`engine/scene.js`), `menuItems` (`engine/app.js`), `menu` (`engine/shell.js`), the Play with others panel (`engine/table.js`).

## The button

Patrick, January 1, 2027: it was "pretty tiny for an iPad. There's plenty of room to make it a little bigger and easier to tap, especially because it's just a circle. It's not like it says the word menu. That makes it even smaller." And: "our default size should be larger."

- **Its size is the engine's**: `--menu`, set in `engine/shell.js`. 56 on a phone, 72 on an iPad, never over 76. The sign grows with it, and a finger may land 8 beside it.
- **A theme gives it colours and corners, never a size.**
- **Smaller only where play needs the room**, such as three buttons beside each other in Pokémon Roll!'s battles: set `--menu` on the part that holds them, with the reason in a comment that names ☰.
- **Other buttons in that corner with only a sign on them** get the look `t-corner`, which is the same size. What balances ☰ at the other end of a bar is `var(--menu)` wide.
- A table drawn at one size and scaled to the screen (`stage`; Thrift Shop) gives a fixed size, and a seat drawn smaller (Dig Dig BOOM!) divides by its scale.
