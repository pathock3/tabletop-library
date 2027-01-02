# ☰ and the menu in a game (SPEC 3.5h)

Read this before you touch a game's ☰ or what its menu holds. Code: `t.menuButton`, `t.menu` (`engine/scene.js`), `menuItems` (`engine/app.js`), `menu` (`engine/shell.js`), the Play with others panel (`engine/table.js`).

## The button

Patrick, January 1, 2027: it was "pretty tiny for an iPad … especially because it's just a circle. It's not like it says the word menu." And: "it's not the same everywhere … Is it a word, a symbol, both? What is best practice for user interface design? … And then update all the menu buttons to be consistent."

**One button, in every game and in the library** (`engine/menubutton.js`): three bars with the word **Menu** under them, on a filled square with round corners, at the **top left**. 56 on a phone, 72 on an iPad (`--menu`), and a finger may land 8 beside it. VoiceOver says "Menu, button". In the library it opens the library's own menu (achievements, rivals, offline, sync), in a game the game's: the same promise, so the same look.

Why (read on January 1, 2027):

| | Source |
|---|---|
| Symbol and word together: an icon needs a word beside it that is always visible, and even this one is not understood by everybody | Nielsen Norman Group, "Icon Usability" and "The Hamburger-Menu Icon Today" (June 2025) |
| The word does the work: the word Menu got 20% more taps than the three bars, among 240,000 visitors | "Hamburger vs Menu: The Final AB Test", dba.squarespace.com |
| Three plain bars, top left, strong contrast, growing with the screen | Nielsen Norman Group, the same article |
| At least 44 by 44, a shape filled in a contrasting colour | Apple, Human Interface Guidelines, "Buttons" |

- **A game gives it three colours** on `.t-root`: `--menu-fill`, `--menu-ink`, `--menu-line`, as solid colours, the ink at 7 to 1 or more on the fill. Never a size, shape, font or sign. `t.menuButton()` takes no look.
- **It is the first thing in its bar.** What balances it at the other end is `var(--menu)` wide.
- **Another place or size only where play needs the room**, with the reason in a comment that names ☰. Today: Pokémon Roll!'s battles (in the side bar beside Leave, as big as the bar allows: 68 on an iPad, 60 sideways, 44 to 48 on a phone); Torn Treasure (bottom left, beside Tiles: the players' maps fill the top from side to side); Zombie Force 2 on a phone on its side (top left of the column beside the board); two people facing each other in Dig Dig BOOM! (between them).
- A table drawn at one size and scaled to the screen (`stage`; Thrift Shop) gives a fixed size, and a seat drawn smaller (Dig Dig BOOM!) divides by its scale.
- **Another button with only a sign on it in that corner** gets the look `t-corner`, which is the same size.
- Memorize Pi has none: its grid is its main menu, one button away. A main menu has none either, but ‹ Library in that corner.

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
- **In One More… it is a loss**, as is every other way out of an unfinished game against a rival (Patrick, January 2, 2027: "Any way to bypass finishing and potentially losing a game counts, and should give the player a warning that it will count"): `forfeit: true` in `TL.rivals.make`, for any game that wants it. Restart, a new game, Play online, the rival's seat given to a friend and a reset of the game in progress alone each ask "Are you sure? This will end your streak." (or "This will count as a loss."), and count once the player says yes (`leaving` and `leave` in `app.js`). Leaving for the main menu keeps the game. One person against the computer only.
- **Where a player has many saved games** (Pokémon Roll!) Restart makes a new one and the old one stays.
- Online, the host's Restart deals everybody in again; a guest has no Restart.
