# One table, a camera; showing what happened (SPEC 3.5)

A layout of a game's own (`spec/table-layouts.md`) gets all of this from the engine by asking: `camera: { places, at(t) }` and `motion` in its `table.js`. This page is what stands behind it, in `engine/camera.js`, `engine/motion.js` and `engine/say.js`.

## The camera

A game with several screens is one table, and moving between them is the camera moving, never a hard cut (Patrick: "it can be panning across a table. But you can also have a hierarchy. A map, dive into it, come back out of it.").

- `const cam = t.camera(view, { places: { dig: { x: 0, y: 0 }, prep: { x: 1, y: 0 }, battle: { in: 'map' } }, moves, surface })`. Places are in screens; `in` puts one inside another.
- The engine calls `cam.before(place, { at, left })` (left: how a film that just ended left the parts it moved, for the copy) just before the screen draws and `cam.after(place)` just after. `cam.memo(place, value)` keeps a note, such as a scroll position.
- Places side by side pan; a place inside another is dived into and comes back to the same spot; `moves` names the move for a pair (`wipe-thump` for Pokémon Roll!'s battles). As a function it is also handed the table, `(from, to, t)`: a film that has already cleared the old place away asks for `cut`, or the place comes back for a moment.
- **A row seen from above** (Dig Dig BOOM!): places with a `name` lie side by side on the table (`x`: 0, 1, 2 …). To one further off than the next the camera sweeps past what lies between; `rise` and `land` (named in `moves`) go up until the whole row is in view, and down again. `above: true` makes the main menu that view from above. What isn't in view is shown as it was last seen, or by its name.
- **Closer to one thing** (Pokémon Roll!'s map): `frontMove: { on: 'its key' }` in a layout, for a part that the main menu and the table both show. Opening a game, new or saved, is the camera coming closer to it, and the way back to the menu draws back from it; the part stays one thing in one spot all the way and what stands round it goes or comes (`near`, 1.4 seconds). While it is on its way `t.comes` is true: draw the part as the other screen has it, and let what is new come afterwards. A game that opens where the part isn't, such as in a fight, pans as before; with reduced motion it fades.
- Only the place in view is drawn, at its own size. The one it leaves is a frozen copy for half a second, moved with transforms only. That keeps the original layouts exact and iPad Safari's memory low, and it is why screens are not all drawn at once.

## Showing what happened

- **`TL.motion`**: `snap(root)` before the screen redraws and `play(root, before, { from })` after. Pieces with a `data-key` glide to their new place, and new ones fly in from where they came from. Computers may decide at once, but the player must see what they did (Patrick).
- **`TL.say(root, text, { who, face })`**: a short bubble that fades by itself and never takes a tap.
