# Sound

How the games sound, and how to give one its sounds. The engine makes every sound in code (`engine/sound.js`, its API at its top); no file, no package.

Contents: what Patrick decided · who makes what sound · a game's own sounds · the materials · how loud · hearing and measuring.

## What Patrick decided (December 31, 2026)

- **No music.** "I might make my own music for these." No tunes, jingles or lines of notes, in any game. `TL.sound.music()` is an empty way out that waits for his; `TL.sound.key(f)` tunes the engine's few notes to it.
- **One set for every game** where the same thing happens: a card, a die, a coin, a refusal, a win. **A game's own** where it has a world of its own.

## Who makes what sound

- **A move**: `soundFor(before, after, mv, seat)` in the game, else the move's `ui.sound`, else `sounds: { move: 'draw' }`, else `place`. It returns a name, `{ name, rate, after, far }`, a list of them, or null. Let it look at what the move did, so the computer's moves and a friend's online are heard too.
- **Somebody else's move** comes from across the table by itself: `far`, softer and duller. Where the computer plays inside your seat's move, or through your screen, the game says `far: true`.
- **Your turn** after somebody else's move: `turn`, by the engine, when several people or computers take turns.
- **Every other touch** gives a `tap`, by the engine: a button that opens something, a card you pick. A touch that made a sound of its own gets no tap. What can't be done gives `error` with its words.
- **A die** is heard by itself, knock by knock (`clack`). A roll needs no sound.
- **The end** is heard with the party (`won`: `fanfare`, `win` when `small`, `lose` when `lost`). A winning move needs no win of its own.
- **What the screen plays by itself** (a round shown beat by beat, a clock): `t.sound(name, { after, rate, far })`, or `sound` in a `cue`.
- `sounds: false` in a table: it makes the sounds of all its moves itself. `endSounds: false`: the engine's own end screen stays quiet. `turnSound: false`: no `turn`.

| shared | when |
|---|---|
| `tap` `tick` | a touch; the last seconds of a clock |
| `draw` `flip` `place` `shuffle` | a card taken, turned over, laid down; the deck |
| `piece` `coin` `clack` `roll` | a wooden piece, money, a die, a handful of dice |
| `bid` `gavel` | an auction: the paddle, and sold (`H.sounds` of `modules/house.js`) |
| `turn` `good` `miss` `error` | your turn; something went well; a mistake or a loss on the way; can't be done |
| `win` `fanfare` `lose` | the end |

Use the shared one when the thing itself is the same. Never replace it in one game: a flip is the same flip everywhere.

## A game's own sounds

`soundBook: m => ({ name: { level, v, cents, db, room } })` in `game.js`, one line each, with the game's world in the comment above it. Three to seven sounds are enough.

- Say the world in three words first (glass in an empty cave; steel, wax and parchment; boots, drums and canvas) and make everything of it.
- **Hands** (`room: 'hand'`, the usual) are noise and wood, have no note, and are short. **Cues** (`'cue'`) tell something. **Moments** (`'moment'`) are rare; everything else goes down under them.
- Vary what is heard often: `cents: 100` to `200`, `db: 1.5`. A tuned sound gets no `cents`.
- Notes only from `pluck` or `glass`, and only the key, its fifth, fourth and second: no thirds, so nothing sounds glad or sad by itself, and nothing fights his music.
- Steps that follow each other climb with `rate`; bigger and heavier things go lower.
- Nothing borrowed from a real game, film or brand, unless Patrick asks for that very sound (Pokémon Roll!'s catch, January 1, 2027, the one tune there is). A voice's `duty` makes an old console's pulse wave, `fall` its even fade.

## The materials

`noise(d, g, more)` cloth, paper, air, dirt (`bp` where it lies, a glide `[from, to]` for a movement) · `wood(f, d, g)` · `stone` · `metal` · `glass` · `pluck(n, d, g, at)` the one tuned voice · `at(s, voices)` later · `echo(voices, [[s, loudness, lp]])`. A thud is a sine that falls (`f: [160, 60]`); give it a little noise around 1000 Hz too, or a phone plays nothing at all.

## How loud

`level` sets it, once, by measuring. The loudest 400 ms, midway between a full speaker and a phone (LUFS):

| | |
|---|---|
| `tap` `tick` | −42 |
| hands | −33 to −37 |
| cues | −28 to −33 |
| `lose`, moments | −27 to −21 |

Often means soft. `tests/sound.test.js` holds every sound to its range and length, and fails when a name isn't there or a sound of a game's own is never heard.

## Hearing and measuring

```
node tools/sounds.js                          # the shared set, measured
node tools/sounds.js kingslayer               # a game's own (--all: every game's)
node tools/sounds.js kingslayer --wav /tmp/k  # and as files, three playings of each
```

They come from a small WebAudio in Node (`tests/audio.js`), close to Safari's and not the same. What it can't tell: how it sounds in a room, on a real iPad.
