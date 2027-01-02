# ☰ and the menu in a game (SPEC 3.5h)

Read this before you touch a game's ☰ or what its menu holds. Code: `t.menuButton`, `menuSheet` (`engine/scene.js`), `menuItems` (`engine/app.js`: the rows, their order and words), `menu` (`engine/shell.js`, for a game without a table of parts), the Play with others panel (`engine/table.js`).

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

## The menu: all of it is the engine's

Patrick, January 1, 2027: "it's got a ton of options that we don't need to see." January 2: "I see one with restart and an emoji, and I think that's different from what I saw in one more. So again, we want that menu to be as consistent as possible between games, which is where the engine comes in." And of a row Other games: "I think it should say main menu, because I think we want that to be consistent across all games."

So the engine draws the whole menu: one panel in the middle of the screen, the word Menu, and these rows, one under another, in this order and these words:

| Row | |
|---|---|
| **Back to the game** | first, in the game's main colour. A tap beside the panel does the same |
| **Undo** | faint when there is nothing to take back; a tap says why. Left out where everybody acts at once, and in One More… |
| **Restart** | "if it's not going well, you can just start over, try again". A second tap does it |
| *the game's own rows* | here and nowhere else |
| **Play with others** | Play together and Let someone watch: "that's how you would trigger adding them to a game that you've already started" |
| **Achievements** | the one row with a picture, the medal: "Some do. The achievements one makes it clear" |
| **Settings** | |
| **Report a problem** | |
| **Main menu** | the game's own main menu, last. In Mini Roll & Writes that is the page with its five games |

- **A row that does not apply is left out**, never greyed (but for Undo). On a phone on its side the rows stand two by two, between Back to the game and Main menu.
- **Words alone.** Gray emoji on every row made nothing clearer, so none has one.
- **A game gives colours and a font**, and nothing else of the look: `.t-sheet`, or `.t-menu-sheet` for this panel alone, in its theme. Places and sizes are in `TOUCH`.
- **The same words where a game ends**: Main menu, never Menu or Other games.

**Not in the menu**, only on the main menu: How to play; the version and its date (`t.credits`); New game; Play against each other, which "would be for making a whole new game" (it is Play online, where a new game is set up: `spec/setup-page.md`).

In the game's table, all of it optional:

```js
menu: {
  look: 'btn', back: 'btn gold',                          // which of the game's looks the rows have, and Back to the game ('go' when left out)
  rows: [{ text: 'Round log', open: 'log' }],             // its own rows, or t => […]: { text, open | run | set }
  undo: t => […], home: t => ({ at, also }),              // its own Undo rows (Dig Dig BOOM!: one for each of two people at one screen); what more goes with Main menu
}
```

| Game | Its own rows |
|---|---|
| Kingslayer | Rules in this game |
| Pokémon Roll! | Pokédex, Hall of Fame (not in a battle). Achievements is in there, so it is no row (Patrick) |
| Shadow Academy | What happened |
| This Means WAR! | Your faction’s cards, Your units |
| Thrift Shop | Round log |

An own row that says what an engine's row says is refused when the menu opens, and `tests/menu-in-game.test.js` opens the menu of every game and compares its rows, words and order with this page: a game that writes a menu itself fails. Memorize Pi has no menu: its grid is its main menu, so its button says Back to grid.

## Restart

- **The same game from its beginning, freshly dealt**: the same players, level, campaign opponent and choices. The second tap of the same button does it.
- **What the game drew by lot for its setup** can stay too: `sameAgain: (state, options) => ({ … })` in `defineGame` gives the options that say so (This Means WAR!'s random faction).
- **A game left by Restart counts nowhere** (Claude's reading of the rules for a game left any other way): no loss, no win, no record, no broken row of wins. What was already reached in it stays.
- **In One More… it is a loss**, as is every other way out of an unfinished game against a rival (Patrick, January 2, 2027: "Any way to bypass finishing and potentially losing a game counts, and should give the player a warning that it will count"): `forfeit: true` in `TL.rivals.make`, for any game that wants it. Restart, a new game, Play online, the rival's seat given to a friend and a reset of the game in progress alone each ask "Are you sure? This will end your streak." (or "This will count as a loss."), and count once the player says yes (`leaving` and `leave` in `app.js`). Leaving for the main menu keeps the game. One person against the computer only.
- **Where a player has many saved games** (Pokémon Roll!) Restart makes a new one and the old one stays.
- Online, the host's Restart deals everybody in again; a guest has no Restart.
