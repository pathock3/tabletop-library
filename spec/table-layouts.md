# A table in the game's own layout (SPEC 3.5)

`game.table` says which of the engine's parts stand where; `engine/scene.js` draws them, makes the legal moves touchable and moves the pieces. Its top lists all a layout may hold and a part may do. Examples: `games/omg-babies/` (a dice board) and `games/memorize-pi/` (cards that turn over): `table.js` (what stands where) and `theme.js` (sizes and colours).

Contents: the split · writing one · pieces and touches · the theme · matching an original screen · when the engine lacks something.

## The split

| In the game | In the engine |
|---|---|
| Which parts, in which order, with which words | How a part is built, drawn and kept up to date |
| Drawings (`art`, SVG) and how each piece looks (`pieces`) | Touch, drag, picking, second taps, what is off and why |
| Sizes, colours, fonts and small films (`theme.js`) | Pop-ups, the one menu, notes, the main menu's Continue and Start |
| What a legal move is touched by (`ui`) | Which moves are legal now, and making them |

A game never writes HTML, reads the page or listens for a touch: `tests/scene.test.js` refuses it.

## Writing one

- `screen(t)`, `front(t)` and each of `sheets` return parts: `t.screen([t.bar([...]), t.zone('hand'), t.button('Roll', { tap: 'roll' })])`. The last argument of a part is a look (`'go'`) or options (`{ look: 'go', tap: 'roll' }`).
- They are called again after every touch and move, so they only read: `t.view` (the game as this seat sees it), `t.v` (the screen's own values, changed with `set`), `t.picks(id)`, `t.keep(name)`.
- Give a part a `key` when its place in the list can change: it keeps its element, its scroll and its film. Pieces in a zone have one already.
- Text is plain: `**bold**`, a line break, and for `t.page` also `# heading`, `- list` and `1. list`; `t.fold` keeps small print under a line that opens.

## Pieces and touches

- **Zones**: the engine's own (`view.zones`), or, for a game whose rules keep their pieces another way, `zones(view, t)` that lists them. A piece is named as in `pieces.js` (`goal-4#1`), so screen, saves and Tabletop Simulator mean the same thing.
- **Moves**: every legal move needs a hint, from the rules (`ui`) or from `table.ui(move, t)`. What has no legal move is off by itself; `why` says in words why not.
- **A move that takes several pieces** is one move with `ui: { id, select, values, arg }` from `table.moves(t)`: tapping the pieces picks them, and a part with `commit: id` makes it.
- **First-time tips**: `tip(t)` lists what could be told now; the engine shows each once (`tipKey`), and `'tips', 'again'` in `settings` are its rows. **Things to set**: `t.choice`, `t.stepper`, `t.field` (`plain` for a name no keyboard corrects, `digits` for a number). (Kingslayer's Rules Lab.)
- **More than one screen on the main menu**: keep which in `t.v` (`set: { screen: 'lab' }`); from the table, `do: 'home', at: { screen: 'lab' }`.
- **Things that happen by themselves**: `cue(t)` returns `{ key, fx, ms, … }`, once for each `key`. The computer's next move can be one, when the screen plays it at its own pace (Mini Roll & Writes). **`motion`** makes pieces glide when they change place, from the main menu to the table too, and new ones fly in from their deck (`from`). `sizes(t)` gives the theme numbers worked out from the screen (`--u`). A pop-up holds up what happens by itself, unless it is `live` (Stackjack). **`fit`** on a part gives its pieces the biggest size that fits (`--w`, `--g`; and `--h`, between two shapes).
- **A board of hex or square spaces** (`hex: 'square'`; Blockzilla has both): `t.map`, `t.space`, `t.way`, `t.counter`, `t.spot` (`engine/scene-map.js`, with their list at its top; `unit` for drawings with sizes of their own). (This Means WAR!) Effects asked for in `after` start once the move is drawn: `fly`, `light`, `hop`.
- **A touch never waits** (`rush`; Patrick, January 1, 2027, of Pokémon Roll!: "tapping should skip an animation, so the player can keep playing faster"): whatever still moves is there at once, and the touch still does what it was on. On a cue, `waits: true` is something to be read, which no touch skips; `keeps` names the marks that stay. `t.rushed`: this touch skipped something.
- **An auction** (lots, bids, paying with cards): `TL.scene.house` draws the whole screen (`engine/scene-house.js`); the game says how a lot looks and what a player has bought (Treasures of Time, GLADIATORS).
- **Cards that fly between places** (a stack, a row in the middle, a heap in front of a player): `t.loose` (`engine/scene-loose.js`, with its list at its top) lays every card above the table and moves it when its place changes; the game says how they lie (`lay`) and at what pace they go (`pace`). `flash` and `burst` are light and sparks out of a card. **A number that counts up**: `t.count`. **Screens side by side**: `camera` (One More… has all four). `t.hold(true)` makes the next computer player wait for a tap, `t.hurry()` plays its turn out.
- **Cards out of a pile**: `t.fromPile`, a sheet; `t.lent`, the pile (`engine/scene-pile.js`).
- **A short film** (two halves that fly together, a chest that opens): `t.film` (`engine/scene-film.js`, with its list at its top) puts actors where the table's parts stand and moves them; `t.filming` says one is playing, so the table leaves out what it shows; a touch takes it to its end. `high: true` puts it above a pop-up, and `t.into(small, big)` goes into a little screen until what is on it is the pop-up itself (Pokémon Roll!'s Pokédex). **A story in steps**, each a film, a touch between them: `t.steps` (a round of Pokémon Roll!). **A look when something changes** (a tile that turns over): `change: [value, look, ms]` on the part. **A pop-up about one part**: `by: key` in what a sheet returns.
- **Through a double door into a room**, and back out: `t.film('hall', t.doors({ on, look, kids }))`, `out: true` (Pokémon Roll!'s Hall of Fame). **One of several texts in a place as tall as the tallest**, so nothing moves when another choice is tapped: `t.oneof([…], which)` (Settings' `noteOf` too).
- **Anything that turns over** has two sides: `t.card(null, { front, back, up })`, `t.sides(front, back, { up, key, turns })` for any part, also in a `t.map` (`engine/scene-sides.js`), `enter.back` (its other side) for one on its way in.
- **Playing cards** of the standard deck: `t.playing('hearts-7#1', { face: 'classic' | 'big', back, down })` (`engine/scene-cards.js`), as wide as `--card`. **Cards in any arrangement**: `t.spread` (row, fan, line, own places; `steps` and `TL.scene.gaps`: small gaps for missing numbers). **Players at the corners, tracks between, room in the middle**: `TL.scene.ring`.
- **A part that comes in**: `enter` on the part, with `at(key)` for where another part stands. **Small writing that must fit**: `shrink`. **A row that slides sideways**: `side`. **A picture that moves like an old video game's**: `t.sprite` (all in `engine/scene-drawn.js`, with their list at its top). **A film in steps**: `t.film` with `moments`, `then` and `told` (Pokémon Roll!).
- **A pop-up over a pop-up**: `over: true` where it is opened; closing it shows the one under it. `swipe(t, by)` on a sheet turns to the next, `hold` on a part is a long press. **Many saved games** on the main menu: `t.front.files` (`list`, `rename`, `remove`), `do: 'continue', file`. **First-time tips in the game's own look**: `tipNote` (while one is open, a touch on nothing does nothing; `t.tip` is its key).
- **Sizes for a finger (Patrick, December 27, 2026)**: nothing to tap is smaller than about 50 by 50, nor a thin bar across the screen (about 7 times as long as it is tall is too much: two side by side, or 360 to 400 wide). `t.menu` stands its rows two by two and the engine sizes Close (`TOUCH` in `scene.js`, after every theme); `whole: true, grow: 1.4` on a `t.screen` draws it bigger until it fills the iPad. No shadow on the words of a button.
- **The same buttons everywhere**: `t.menuButton(look, { … })` is ☰, the way into a game's one menu; `t.library(look)` is ‹ Library, on the main menu only (only when opened from the shelf). `t.achievements(look)` follows How to play and Settings there. `t.credits(note)` is the last line: `credits` from `game.js` ("A game by …") and the version. Put them straight in the screen.
- **A campaign**: `t.ladder` (`spec/table.md`).
- **Undo** is the first of the rows that `'engine'` puts in `t.menu`, and never a button on the table (Patrick, December 27, 2026). `undoRow: false` in `TL.defineGame`: no such row, for a game that has none or has its own in its menu.
- **A screen that is on show whole**: `whole: true` on `t.screen` draws everything a little smaller when it would not fit, by as much as it takes, and scrolls when that is not enough. A main menu is taller once **Continue** is on it: look at it with a saved game, on a sideways iPad.
- **A note goes with its screen**: `place(t)` names the screen the table shows (the thrift, the reveal), and a note said on one does not lie over the next.
- **Sizes the layout works out itself**: `t.measure(key, inside)` says how big a part is and where it stands inside another (a turned or smaller seat counts as it was laid out), `t.ruler(look)` tries writing on a strip nobody sees and finds the biggest size that fits (`engine/scene-measure.js`, with their list at its top). **A die that flicks past other faces** before it settles: `flick` on a drawing.
- **Two people at one screen, each with a seat** (Dig Dig BOOM!): draw the seat twice, with the seat in every key; `cue(t)` may return a list, each with its own key and time, and `camera.at(t)` an object of views, each with its own camera. `frontCue(t)` is a cue on the main menu.
- **People taking turns at one screen**: `cover(t, seat)` has the table itself say whose turn it is (`t.covering`, `do: 'ready'`), or `false` when nothing private is on it. **A computer's finished turn that stays until a tap**: `pauseBefore`, then `t.hold(false)` (Torn Treasure has all of these).
- **A game with a clock**: `stamp(move, t)` adds the time of the touch to every move (`{ now: t.clock() }`), and `pause(t, on)` is told when the table goes out of sight and comes back; a sheet with `stops: true` counts as out of sight (Advanced Counting). **Cards that are dealt** turn up one after another (`deals: ms`), and `t.fx` has them `hop` or shake their head (`no`).
- **A game that runs by the clock**: `tick: { every, run(t, secs) }` is called while the table is on show with nothing over it, and `t.live(t => part)` is drawn again at every tick without the rest (Thrift Shop's sand timer). What a player has picked or is dragging stays as it is while others move. `quick: 'lift'` on what is grabbed in a hurry: several fingers at once.
- **A table of one size**, scaled to fit any screen: `stage: { w, h }` and `t.stage(kids)`.
- **A hand put in order by hand**: `order: (from, to) => move` on its zone. **A look for a while**: `t.mark(keys, look, ms, value)`. **A drawing cut to what matters**: `t.art(name, args, { crop: '.garment' })`.
- **A win (every game, Patrick, December 27, 2026)**: `won(t)` returns `{ key, words: 'You win!', note }` when the game is won: the engine holds the party over the game's own end screen. `lost: true`: the computer won (no party); `small: true`: a level on the way (confetti). **`t.podium(rows)`** shows what everybody has at the end, piece by piece. `engine/scene-win.js`; `tests/golden.js` checks it.
- **Dragging**: `moves(t)` gives the moves a drag makes (`ui: { drag: piece, to: target }`; a `t.space` of a hex board takes a `target` too), `drag: { ghost, lift, drop, glide }` what is under the finger, what lights up, when to ask first. A hand to put in order: `order: (from, to) => …` on its row, kept in `t.v`. (This Means WAR!.) A tap does the same.
- **Dice** are real pieces (`engine/scene-dice.js`, its list at its top): `t.die({ solid: true, sides: 6 | 10 | 20, value, key })`, with `fling` a finger flings them, and a tap too. They bounce and stop on the number the rules rolled: with `throws` in `roll`, or `rolls: { id }` on the die; `quick: true` there turns them where they lie, for a game that rolls all the time (Pokémon Roll!). Until they lie still tell nothing (`t.before`, `t.rolling`, `t.rolled(id)`). **Somebody won**: `fx` with `confetti` and `fireworks`, `high: true` over everything, from a `cue` with a `sound` (Mini Roll & Writes).
- **After a move** made at this screen, `after(t, move, before)` may open a pop-up or say something. **`t.just`** is that move, for the one drawing that follows it (a die that tumbles). **`fresh(t)`** runs when the game changed from elsewhere.

## The theme

- One stylesheet, for the engine's parts only (the engine holds it inside the table, so a look may have any name): `.t-<part>`, plus the look (`.t-button.go`) and the states the engine sets: `on`, `off`, `can` (may be touched), `picked`, `armed` (waits for the second tap), `down`, `new`, `flips` and `up` (a card with a front and a back).
- The slots of a card are `.s-<slot>`. A zone can be named: `.t-zone[data-zone=dice]`.
- Set the background, the fonts and the colours on `.t-root`.

## Matching an original screen

A game that had screens before the engine keeps Patrick's layout to the pixel. All of them have moved; the original pages are in git (`git show 221f543:games/kingslayer/index.html`), if one has to be looked at again. Open the original page and the new one with the same clock and chance, make the same taps on both, and compare the pictures after each (and, where things move, during: hold every animation and step it by hand), at 820 × 1180, 1180 × 820 and 402 × 874, through whole games. Replace the original screen only when they are the same, and write what differs in the game's `NOTES.md`.

## When the engine lacks something

Add it to `engine/scene.js` as a part (`TL.scene.part`), a look or a touch that any game can use, with a line in the comment at its top and a test. Never work around it in one game.

**Pictures above the table** (a film's actor, the camera's copy of the screen it leaves, a dragged piece, a lit part) carry `data-fx`, and their numbers (`data-drawn`, `data-count`, …) are those of an earlier drawing. Engine code that looks parts up by such a number uses `own(what)` in `scene.js`, which leaves the pictures out.
