# Parts: kinds of piece every game shares (SPEC 3.9)

**Patrick's rule:** a new kind of component a game needs is built here, not in the game, because a later game may use it. Each kind has several looks, so damage tokens can look one way in one game and another way in the next.

Built in `engine/parts.js` (`TL.parts`) and checked by `tests/parts.test.js`. `TL.parts.make(kind, options)` returns `{ components, faces }` that follow 3.8, ready to add to a game's own lists (`TL.parts.combine` puts several together and refuses two drawings with one name). The game chooses the look, colours, icon, label, size and count; it never draws these pieces itself.

| Kind | What it is | Looks |
|---|---|---|
| `token` | a flat piece with an icon and/or a label: markers, status tokens, coins, badges | disc, chip, cube, badge, tag |
| `counter` | a token that holds a number from min to max (TTS's Counter); `counter: { min, max, start }` | dial, plate |
| `track` | a board of numbered spaces in one or more tracks (Health 0–10, rounds 1–4), the start starred; `TL.parts.spaceAt` says where a value's space is | strip, ladder |
| `card` | a card with a title, an optional picture (a data: image) and lines of text: trainer cards, reference cards; `moves`: a card whose die roll picks one of six moves (a strip of tags, health and level, a sprite, the ability, six move cells) | portrait, plain, rules, moves |
| `TL.parts.back(name, …)` | a card back for a deck | framed, striped, picture (a drawing that fills the card; the table shows the same one, `pictures` in `table-layouts.md`) |

Options every kind takes: `look` (a name, `{ name, ...style }` to restyle it, or a drawing function for a look of the game's own), `fill`, `ink`, `edge`, `font`, `icon` (`TL.parts.icons()`), `label`, `byCopy` (copy *k* looks different, such as each player's colour) and `variants` (several pieces of one kind and look, each its own component: four status tokens, eight badges). `TL.parts.addLook(kind, name, draw)` adds a look that every game can then pick. A new kind goes in `parts.js` with at least two looks and a test. `TL.parts.draw(kind, look, component, copy, style)` draws any look for a game's own component (Pokémon Roll! draws its whole card sheet with the moves look).

**On the screen**: `t.token(text, { of: 'stun' })` shows that piece of the game's own as it is made, with its thickness, as wide as `--token` (a CSS length); text: how many, in its corner. So the screen and the box show one and the same piece.

The counts and track lengths a game asks for come from its own rules (its data), so the pieces change when the rules do.
