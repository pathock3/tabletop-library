# No longer used: a game's own look

Every game has been on the engine's table since December 26, 2026 (`spec/table-layouts.md`), and nothing loads `engine/look.js` any more. The camera part lives on in `spec/camera.md`. Both files go when Patrick says so. What follows is how it was.

`game.look` draws the table, front screen and end screen; the engine runs the rules, computer players, Undo, saving, online play, sounds and Settings. `v2/CLAUDE.md` says which games have one. Files: `engine/look.js`, `engine/camera.js`, `engine/motion.js`, `engine/say.js`, each with its full manual at the top.

## Rules for a look

- **A moved game's look is Patrick's v1 screen.** Keep its sizes, places, drawings and films. Changing the layout is his call.
- Anything a look needs that the engine lacks is added to `engine/look.js` as an option, never worked around inside one game.
- Every action is an engine move: `api.move(mv)`, `api.tap(target)` or `api.play(mv, seat)`. The screen is redrawn from `frame.view` and keeps no game state of its own.
- It draws one menu and adds the engine's rows to it: `menu.html(cls, o)` gives the buttons (Play with others, Game log and replay, Report a problem), and its handler closes the menu and calls `api.menu(item)`.
- Its Settings button calls `TL.settings.open()`. Its rows are in `look.settings`, its saved parts in `look.resets` (`spec/saves-and-settings.md`).
- Its front screen offers Continue (`ctx.savedGame()`).
- Online, `frame.own` is the one seat this device is for: drop the pass-the-iPad covers and draw as that seat.
- Names it stores start with `TL.store(id).prefix`.
- The Undo button must not cover anything: `dock` moves it, or `dock: false` when the look has Undo in its own menu.

## The files

`look.js` connects (mount, render, start, end, settings, resets), `look-ui.js` holds the screens, `look.css.js` the stylesheet.

## One table, a camera

A game with several screens is one table, and moving between them is the camera moving, never a hard cut (Patrick: "it can be panning across a table. But you can also have a hierarchy. A map, dive into it, come back out of it.").

- `const cam = api.camera(view, { places: { dig: { x: 0, y: 0 }, prep: { x: 1, y: 0 }, battle: { in: 'map' } }, moves, surface })`. Places are in screens; `in` puts one inside another.
- Call `cam.before(place, { at })` just before the screen draws and `cam.after(place)` just after. `cam.memo(place, value)` keeps a note, such as a scroll position.
- Places side by side pan; a place inside another is dived into and comes back to the same spot; `moves` names the move for a pair (`wipe-thump` for Pokémon Roll!'s battles).
- Only the place in view is drawn, at its own size. The one it leaves is a frozen copy for half a second, moved with transforms only. That keeps the v1 layouts exact and iPad Safari's memory low, and it is why screens are not all drawn at once.

## Showing what happened

- **`TL.motion`**: `snap(root)` before the screen redraws and `play(root, before, { from })` after. Pieces with a `data-key` glide to their new place, and new ones fly in from where they came from. Computers may decide at once, but the player must see what they did (Patrick).
- **`TL.say(root, text, { who, face })`**: a short bubble that fades by itself and never takes a tap.
- `api.replay(done)`: the whole game again from its end screen.
