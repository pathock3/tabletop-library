> **History, not instructions.** How to start a v2 game, until December 25, 2026. Kept word for word. What holds now is in `CLAUDE.md`, `v2/CLAUDE.md`, `v2/SPEC.md` and `docs/`.

# Starting a game on the v2 engine

The engine (`v2/engine/`) draws the table, the pieces and the hands, handles every tap and drag, runs computer players, saves after every move, and gives Undo, online play and watching. A game is its pieces, its setup, its moves and its few rules of its own. The plan is in `SPEC.md` (Part 3); the rules for coding sessions are in `CLAUDE.md`.

## Copy the template

1. Copy `v2/tests/samples/crazy-eights/` to `v2/games/<id>/` (the id is lowercase letters, digits and dashes).
2. In `game.js`, change the id, title, pieces, layout, setup and moves. Keep the game's numbers in one place at the top (the template's `RULES`).
3. The page (`index.html`) loads the engine (`engine/all.js`), then `game.js`, then calls `TL.run(Game)`. When it is published, the build joins the engine into one file every game shares and the game's scripts into another. Keep the build meta tag; change the title and icons.
4. Add tests in `tests/` (see `v2/tests/tabletop.test.js` for the sample game's): one per rule, `TL.fuzz(Game)` for whole random games, and `TL.components.checkFaces(Game)` for the pieces.
5. Run `npm run test:v2`.

## What a game gives

```js
const Game = TL.defineGame({
  id, title, version, seats: { min, max },
  components, faces, layout,        // the pieces (SPEC 3.8, 3.9: TL.parts, TL.deck52) and the zones they sit in
  setup(o) { … TL.zones.setup(s, Game, o.seats, TL.random(s)); TL.turns.start(s, o.seats); return s },
  moves: { play(s, args, ctx) { … } },          // short, because they call the rules modules (TL.cards, TL.dice, …)
  legalMoves(s, seat) { return [{ move: 'play', args, ui: { drag: card, to: 'discard' } }, …] },
  help, tips, banner, resultText, score,        // for the screen and the computer players
});
```

The `ui` hint on each legal move is how a move is made on the table:

| Hint | What the player does |
|---|---|
| `{ tap: 'draw' }` | taps the draw pile (a zone, a piece, `cell:<zone>:<x,y>`, `space:<zone>:<n>` or `token:<seat>:<type>`) |
| `{ drag: card, to: 'discard' }` | drags the card there, or taps it and then taps the pile (`cell` for a board) |
| `{ button: 'Pass', zone: 'tray' }` | presses a big button (inside that zone when one is named) |
| `label: 'Hearts'` | when several moves share one gesture, a numbered pop-up asks which |
| `confirm: true` | a risky move needs a second tap |
| `prompt: { kind: 'text' }, arg: 'answer'` | the player types an answer first |

## The rules modules

Every module is plain functions over the game's plain state (no DOM), so moves save, undo and go online for free. Refusals throw `TL.illegal`, which refuses the whole move.

`zones` (where every piece is, who sees it) · `turns` (order, rounds, windows, elimination, endings) · `cards` · `deck52` (the standard deck) · `melds` · `decks` (personal decks) · `market` · `draft` · `tricks` · `dice` · `tokens` · `grid` (square and hex) · `track` · `places` · `auction` · `secret` · `effects` (phrase book, triggers, statuses) · `scoring` · `campaign` · `memory` · `tiles` · `roles` · `match`

Each file explains itself at the top; `v2/tests/modules.test.js` shows each one in use.

## Two games to look at

Both are in `v2/tests/samples/`, used by the engine's tests and not published:

- `crazy-eights/`: a small complete game built only from the engine (computer players, pass-and-play, online play).
- `workbench/`: one table with a deck, a hand, a market, dice, coins, a bag, a hex board and a track.
