# Defining a game (SPEC 3.4)

`TL.defineGame` in `engine/core.js`. Everything here runs with no page, in the tests too.

```js
const Game = TL.defineGame({
  id: 'sample', title: 'Sample', tagline: '…', version: 1,
  seats: { min: 2, max: 4 },
  components, faces, layout,                              // the pieces (3.8, 3.9) and the zones they sit in
  setup(o) {                                              // o: { seats, seed, options, level, previous, progress }
    const s = { rng: o.seed, over: false };               // the random position is a number in the state
    TL.zones.setup(s, Game, o.seats, TL.random(s));
    TL.turns.start(s, o.seats);
    return s;
  },
  moves: {
    draw(s, args, ctx) { TL.cards.draw(s, 'draw', 'hand@' + ctx.seat); },   // return nothing if it worked, or a reason as text
    bid: { run(s, { amount }, ctx) { … }, anytime: true },                  // may be made out of turn
  },
  active: s => [s.turn],                                  // who may act now: one seat, several, or everyone
  legalMoves(s, seat) { return [{ move: 'draw', ui: { tap: 'draw' } }]; },  // each with a ui hint (spec/table.md)
  isOver: s => s.over, result: s => ({ winner: s.winner }),
});
```

What it assumes when you leave something out: `active` is `[s.turn]`, or nobody once `s.over`; `isOver` is `s.over`; `result` is `s.result`; `viewFor` hides face-down pieces and other seats' hands.

`setup`'s `o.options` holds what the game's own screens and its Settings rows marked `option` chose; `o.previous` is the result of the game before (Play again, and with `rematch: true` also New game with the same players: `engine/app.js`).

`ctx` in a move is `{ seat, random, now, game }`. What a game may add for the screen (help, tips, banner, sounds, end text, setup choices, a campaign) is listed at the top of `engine/app.js` and `engine/shell.js`.

## Moves

- Each move is all or nothing. It runs on a copy, and a refusal (a returned string, or `TL.illegal` thrown by a module) leaves the state as it was. Any other error is a bug, and the player sees the "something broke" card.
- **Phases:** `phases: { draw: { moves: ['draw'] }, play: { moves: ['play', 'pass'] } }` with `s.phase` says which moves are allowed when.
- `legalMoves` and the move itself must agree: `TL.fuzz` fails when a listed move is refused.
- A move marked `afterEnd` can be made once the game is over (Keep playing).

## Who may act

`active(s)` gives one seat (ordinary turns), several (everyone choosing at once) or all (real time). `atOnce` says so for online play (`spec/online.md`). A move marked `anytime` can be made out of turn: a claim, a veto, a counter, a live bid. After a move a game can open a window for answers (`TL.turns.openWindow`), which closes when everyone has answered or passed.

## Randomness

Seeded, with its position in the state (`s.rng`). The same seed and the same moves always give the same game. Saves, replays, bug reports, Undo and online play depend on that.

## Time

The engine never reads the clock. The page passes time in (`TL.advance`), and a move sees it as `ctx.now`. Deadlines live in the state: `TL.setTimer(s, 'shot', ms)`, and `timers: { shot: { onExpire(s, ctx) { … } } }` runs as if it were a move. `realtime: true` keeps time running. Opening the menu pauses it on one device.

## Undo

Free for every game, from a snapshot before each move. It can't fish for a better roll, because the random position is in the snapshot. It is always Fair play, with no setting and no Redo (Patrick, December 26, 2026), and lives in the menu: it takes back your own actions in your own turn while nobody else has acted and nothing hidden was shown. Where the table goes on by itself (a legal move with `ui.auto`: a gym leader's card, a lone card that goes down), Undo goes back past it to your last choice, for it would only happen again.

**Each game says what may not be taken back** (Patrick, December 26, 2026): `undoStops(before, after, usual)` in `TL.defineGame`, asked about every step. It answers true (it showed something new), `'played'` (a computer player's move that the game makes itself) or words of its own, which the greyed button then says. `TL.changed(s => [what players see of s])` writes most of them: true when any of it is different. `usual()` is the engine's own answer (a die rolled, a card turned up or drawn), and the one for a game that says nothing. Leave nothing out that a player learns: a card from a deck shuffled earlier moves no random number. `v2/tests/undo.test.js` asks every game.

A game whose computer players act on their own clocks gives an Undo of its own (`undo`, top of `engine/app.js`), as Dig Dig BOOM! does.

## What each seat sees

`viewFor(s, seat)` gives one seat's view; seat -1 is a watcher, who sees only what is public. Most games need none of their own, because `TL.zones.view` hides what lies face down or in another seat's hand. Anything secret that is not in a zone needs hiding in the game's own `viewFor`.

## Seats

People on this device, people on other devices, or computers; up to 16, each with a Tabletop Simulator colour name (`TL.SEAT_COLOURS`). Teams: `seats.teams`. One seat is a solo game. Playing against the game itself, players being knocked out (`TL.turns.eliminate`) and several games in a row (`TL.match`) are all covered.
