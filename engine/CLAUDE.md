# Working on the engine and the games

The rules in the root `CLAUDE.md` come first. This file is how the code fits together and what trips people up.

## How it fits together

- A game is a definition, `TL.defineGame({ … })`, in its `game.js`: pieces, table layout, setup, moves, who may act, legal moves, the end. Its page loads the engine with one tag (`engine/all.js`), then its own scripts, then calls `TL.run(Game)`.
- **The engine does the rest:** the new-game screen, the table, computer players, Undo, saving after every move, Continue, online play and watching, the menu, Settings, tips, sounds. A game never writes any of these itself.
- **The state is plain JSON.** Moves change it by calling the rules modules (`TL.zones`, `TL.turns`, `TL.cards`, …), and that is why saving, Undo, replays and online play work with no code in the game.
- `spec/engine-map.md` lists every engine file in one line each. The comment at the top of a file is its manual; the files in `engine/modules/` are short enough to read whole.

## Every game's screen is the engine's table

Patrick, December 25, 2026: "We want to use the engine. That's why we made it!" **No game draws its own screen.**

- **With no layout** the engine places everything itself (`engine/tabletop.js`; `spec/table.md`). A new game starts here; the example is `tests/samples/crazy-eights/`.
- **With a layout of its own** (`game.table`, `engine/scene.js`; `spec/table-layouts.md`): `table.js` says which of the engine's parts stand where, on the table, in the main menu and in the pop-ups, and `theme.js` gives their sizes and colours. That is how a game keeps Patrick's hand-made original layout. The example is `omg-babies`.
- **A game writes no HTML, listens to no touch and keeps no screen code.** `tests/scene.test.js` refuses it. When the engine lacks a part or a behaviour, add it to the engine, with looks other games can use.

## A game's folder

```
index.html              the page: the engine tag, the game's own scripts in order, TL.run
data.js                 every number, card and text of the rules. pieces.js loads before game.js, so any number both need goes here
rules.js, bots.js       the rules and computer players, when game.js would be too long without them
pieces.js, pieces.csv   the physical pieces, and the same list as a sheet (made by tools/pieces-csv.js)
game.js                 TL.defineGame
table.js, theme.js      a table in the game's own layout, and its sizes and colours
NOTES.md                how it is built, Patrick's decisions, calls where the rules are silent, known limits
tests/game.test.js      its tests;  tests/golden.json: whole recorded games and a kept save
```

`id` is the folder name: lowercase letters, digits and dashes. It is in every save's name, so it never changes, even when the game's title does (Torn Treasure is `fossil-frenzy`).

## What trips people up

- **Randomness** comes from `ctx.random` or `TL.random(s)`, never `Math.random`. **Time** comes from `ctx.now` and `TL.setTimer`, never the clock.
- **A move refuses** by returning a string (or a module throws `TL.illegal`). The state goes back as it was, so a move may refuse halfway.
- **Nobody is "player 0".** Every player is an engine seat: a move acts for `ctx.seat`, a screen draws `t.me`. Then the computer, one iPad and online all work (`spec/online.md`).
- **Computer players see only their own view** (`viewFor`). Never hand them the state.
- **Computer players never hold back to cover for a rule** (Patrick, December 31, 2026: "I need to use this app to playtest the game. So if it's not fun for it to be possible for you to lose on turn 2 or whatever, that needs to come up in the playtesting"). A level may play worse, never kinder: no truce, no mercy, no move left out because it isn't fun. When their play shows a problem in the rules, tell him, with numbers.
- **Numbers live in the data**, never in the logic, and every text that states one changes with it. Texts speak to a player, never to the designer (`tests/player-words.test.js`).
- **Storage names are never written by hand.** Use `TL.store(id)` or its `prefix`; a test refuses `tl2-` in a game's code. Every name a game stores belongs to a part in its `resets`, or `tests/settings.test.js` fails.
- **One menu in each game**, all of it the engine's (`menuSheet` in `scene.js`, `menuItems` in `app.js`; `spec/menu.md`). Never a second menu, or a button that only opens one.
- **Every button has the engine's size and shape** (`engine/button.js`, `spec/buttons.md`). A game's table says which looks are main, which are small and why; its theme gives colours and a font.
- **A setting is an engine setting** unless it is truly about one game (`engine/settings.js`). No game draws a Settings screen.
- **Piece ids never change** and are never reused (`spec/tabletop-simulator.md`).
- **Saves outlive changes.** After a rule change follow `.claude/skills/change-game-rules/SKILL.md` (from the repository's root): recorded games, the kept save, and when to raise `version`.
- **Load order:** a new engine file goes in the list in `engine/all.js`. No script starts with a file-wide `'use strict'`; put it inside the function.
- An edit to a shared engine file reaches every game: run `npm test`.
