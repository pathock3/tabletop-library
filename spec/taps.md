# What a tap does to what moves (SPEC 3.5g)

Read this before you decide what a tap does while cards fly, dice roll or another player plays. Code: `rush` in `engine/scene.js`, whose top comment lists every call.

Patrick, January 1, 2027: "tapping should skip an animation, so the player can keep playing faster". Later that day, of One More…: "tapping could speed up the animation for the other player's turn, but it doesn't skip it. And the engine should support both. Tap to skip and tap to speed up the animation." And of every game: "speed up is generally better because it creates more continuity in the game, less likely to create a problem where the player's confused about what's happening because things are being skipped. But it's totally fine to skip it sometimes."

## The rule, in every game

Speed it up when a player could miss what happened; skip it when they are going on themselves, or when there is nothing to miss.

| What moves | A tap |
|---|---|
| **A rival's turn**, one rival after another | goes twice as fast until it is your turn. Nothing of it is left out. |
| **Your own turn**, a tap on nothing | twice as fast, until all lies still |
| **Your own turn**, a tap on something that acts | there at once, and the tap does what it is on |
| **A film** (a match, a round of blows) | faster; a second tap goes on |
| **Dice** | lie there at once: what they show is seen |
| **The screen moving to another place, a pile's cards flying back** | there at once: nothing happens in it |

A tap in the first 0.3 seconds of your turn that only went on hurrying the rival is no move of yours. The menu button always answers.

Skips of their own, and why: Pokémon Roll! (cards dealt and placed before a battle, the map, doors, the Pokédex: his words, "like when cards are being drawn when setting up a battle"; the blows of a round, a catch and the sweep go faster first), One More… in your own turn (a tap there digs or banks), Memorize Pi (a cleared row has nothing more to show). Not at all: Thrift Shop's scramble, and two at one iPad in Dig Dig BOOM!.

## The setting

A game says nothing unless it has a reason to differ.

```js
rush: { mine: 'skip' }                                                    // in one's own turn always at once
rush: { mine: x => (x.kind === 'film' ? 'faster' : 'skip') }              // thing by thing; '' leaves it to the rule
```

- **`mine`**: while somebody at this screen has something to do. **`theirs`**: during another player's turn, a computer's or one online; never `'skip'` (a test).
- **`'skip'`**: it is there at once. **`'faster'`**: it goes twice as fast (`speed: 3`: three times), and the computer thinks as much quicker.
- **A function** gets `{ kind, key }` and answers for that one thing. `fly`: a part or piece on its way (key: the piece, or the part's key). `mark`, `count`, `cue`, `film`: by their key or name. `move`: what the computer does next. `camera` and `dice`: one that is on its way keeps its pace, the next one is faster.

## What no tap makes shorter

- A cue with `waits: true`: it is to be read.
- `least: 500` on a cue: it may be hurried, but never to less than that.
- `botLeast(state, seat, level, fast)` in `defineGame`: the same for a computer's next move (0.3 seconds when left out). `fast` is 1, or how many times as fast its turn goes already, so that a card's flight can be taken off: in One More… `430 / fast + 520`, so a card always lies there for half a second. "It needs to hit the table and pause for, at least half a second so I can tell it's my turn."
- `keeps(key)`: marks that stay. `when(t)`: not now at all. `rush: false`: never.

## The start of your turn

One tap does what it is on: no tap that only clears a message first. But a tap that was still meant for the other player must not act for you: see the rule above. One More… has a longer guard of its own (`early` in its `table.js`).

`t.fast` is true while it goes faster; `t.rushed`: this touch skipped something or sped it up.
