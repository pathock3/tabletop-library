# What a tap does to what moves (SPEC 3.5g)

Read this before you decide what a tap does while cards fly, dice roll or another player plays. Code: `rush` in `engine/scene.js`, whose top comment lists every call.

Patrick, January 1, 2027: "tapping should skip an animation, so the player can keep playing faster". Later that day, of One More…: "tapping could speed up the animation for the other player's turn, but it doesn't skip it. And the engine should support both. Tap to skip and tap to speed up the animation." And of every game: "speed up is generally better because it creates more continuity in the game, less likely to create a problem where the player's confused about what's happening because things are being skipped. But it's totally fine to skip it sometimes."

## The setting

```js
rush: { mine: 'skip', theirs: 'faster' }                                  // for the whole game
rush: { theirs: x => (x.kind === 'fly' ? 'faster' : 'skip') }             // thing by thing
```

- **`mine`**: while somebody at this screen has something to do. **`theirs`**: during another player's turn, a computer's or one online.
- **`'skip'`** (when left out): it is there at once, the touch still does what it was on, and one on nothing brings the computer's next move.
- **`'faster'`**: nothing is left out. What moves, and what comes next, goes twice as fast (`speed: 3`: three times), and the computer thinks as much quicker, until that turn is over. In one's own turn: until all lies still.
- **A function** gets `{ kind, key }` and answers for that one thing. `fly`: a part or piece on its way (key: the piece, or the part's key). `mark`, `count`, `cue`, `film`: by their key or name. `move`: what the computer does next. `camera` and `dice`: one that is on its way keeps its pace, the next one is faster.

## What no tap makes shorter

- A cue with `waits: true`: it is to be read.
- `least: 500` on a cue: it may be hurried, but never to less than that.
- `botLeast(state, seat, level, fast)` in `defineGame`: the same for a computer's next move. `fast` is 1, or how many times as fast its turn goes already, so that a card's flight can be taken off: in One More… `430 / fast + 520`, so a card always lies there for half a second. "It needs to hit the table and pause for, at least half a second so I can tell it's my turn."
- `keeps(key)`: marks that stay. `when(t)`: not now at all. `rush: false`: never.

## The start of your turn

One tap does what it is on: no tap that only clears a message first. But a tap that was still meant for the other player must not act for you when that costs something: One More… ignores one in the first 0.3 seconds (`early` in its `table.js`).

`t.fast` is true while it goes faster; `t.rushed`: this touch skipped something or sped it up.
