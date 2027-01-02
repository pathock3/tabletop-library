# Buttons

SPEC 3.5j. The code is `engine/button.js` (the sizes and the shape), with the table's own rules for them in `TOUCH` in `engine/scene.js`. `tests/buttons.test.js` finds a game that sizes a button itself.

**The rule (Patrick, January 2, 2027):** "button sizes on my iPad are random sizes. I feel like the engine should have a default button size for iPhone 14 and for the base iPad. … This goes across everything in every game. And I guess I would say every single button in the game should be part of the engine. But then you also have to double check when you adjust that button size. Does it now clash with anything else?" The numbers and the shape are Claude's choice, told him.

## The sizes

| | iPad | iPhone | For |
|---|---|---|---|
| **main** | 72 | 56 | the one step that carries the game on: Play, Roll, Bid, End turn, Next, Play again. As tall as the menu button |
| **standard** | 60 | 48 | every other button, and every answer in a row of answers |
| **small** | 50 | 44 | only where the standard one has no room, each with its written reason. 44 is the least Apple allows |
| **card** | at least 90 | at least 72 | a choice with a picture or a line of its own on it |

- **One shape:** a rectangle with the menu button's corners (.26 of its height). As wide as its words need, at least twice as wide as it is tall, the main one three times. Never a bar across the screen: at most 400 on an iPad, 320 on a phone. A button with only a sign on it (+, −, ✕) is a square.
- **The writing belongs to the size** (about a third of the height). The sizes follow the shorter side of the screen, so they are the same upright and sideways.
- They are real sizes on the glass: in a menu that is drawn bigger to fill the screen (`grow`), or a table a game scales itself (`--in`), the button undoes that. Only `t.stage`, a whole table drawn at one size (Thrift Shop), scales its buttons with it, as it does the menu button.
- **One look** (Patrick, January 2, 2027: "Size, shape, formatting, font, coloring, all these things"): the system's font at weight 800, no capitals or spaced letters, a border of 2, flat like the menu button. A soft glow is fine, a raised edge (`0 5px 0`) is not.
- **Colours by what it does.** The main button has the game's own bright colour. On a main menu and its pages every other button has the menu button's three colours (`--menu-fill`, `--menu-ink`, `--menu-line`), which the engine gives it. In a game its colours are the theme's.
- **A theme gives a button colours only.** Never a height, a width, padding, corners, a font or an edge: the engine's are `!important` and the test fails.

## The corner: Menu, Library, Back

"Library is an icon in a word, but that button looks very different from our menu button, which is also an icon in a word" (Patrick, January 2, 2027). All three are one button now (`engine/menubutton.js`): a square with a sign and one short word under it, in the same place at the top left. Any button whose words begin with `‹ ` becomes it by itself, so a game writes `t.button('‹ Back', …)` and no more. A word longer than seven letters (`‹ Main menu`) shows as Back; a screen reader says all of it. In a pop-up it stands where it is put. A title on that screen begins under it or beside it: `var(--menu)` is its size.

**Tabs are not buttons**: what switches the page is a tab with a line under the open one (`spec/setup-page.md`).

## Which button is which

`buttons` in the game's table, by the looks it already has:

```js
buttons: {
  main: ['go'],                                                            // looks that are the main button
  small: { tool: 'in the rows between the map and your hand, …' },         // why there is no room for the standard one
  cards: { modebtn: 'a way to play, with a line that explains it' },       // what is chosen
  pieces: { tile: 'a tile on the table' }                                  // drawn with t.button, but a piece, not a button
}
```

Everything else is standard. What closes a pop-up (`close: true`) is never main by its look. The cards, tiles, dice and piles of a game are not buttons: their sizes are the game's.

On one button: `size: 'main' | 'std'` (never `'small'`: that needs a reason), `mid: true` (alone on its line, in the middle), `fill: true` (in a column narrower than a button, as wide as the column), `opt: true` (one of a row of answers that share the width), `sign: true` (a square). `t.stack([a, b, [c, d]])` stands the buttons of a menu one under another, all as wide as each other; a list in it shares a line.

On a page of the engine or the library: `TL.button.css(selector, 'main' | 'std' | 'small', { wide, sign, opt })` in its style, and the variables `--btn-main`, `--btn`, `--btn-small`, `--btn-wide`, `--btn-gap`.

## Where the standard one has no room

| Game | What | Why |
|---|---|---|
| This Means WAR! | the rows between the map and your hand; Cards in the Campaign | a taller row makes the map smaller; it stands beside the faction's name |
| Dig Dig BOOM! | what two players at one screen press between fights | half the screen each, with the title beside them |
| Pokémon Roll! | under a legendary, where to look for it | three cards side by side, as wide as the card |
| Thrift Shop | the traits on a card | all four stand side by side on the card |

Not buttons though they look like them: Shadow Academy's attacks (printed under the creature), Pokémon Roll!'s signs on the side bar (as big as the menu button beside them), Torn Treasure's Tiles (the same, `t-corner`).

## After a change

A button that changes its size stays in its place, and nothing else moves more than it must. Look at every screen with a button on an iPad and an iPhone 14, upright and sideways, in its busiest moment: does it cover a card, a die or words, does its own text still fit, is it still on the screen? The clashes found on January 2, 2027 were all of that kind: a row of ten answers that ran off a phone, buttons over a title, a tip pressed flat.
