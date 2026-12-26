---
name: extend-engine
description: Adds or changes something in the Tabletop Library's shared engine (v2/engine) - a rules module, a kind of piece or a new look for one, a setting, a screen feature. Use when a game needs something the engine lacks, when a setting is asked for, or when a fix belongs in shared code.
---

# Add to the engine, or change it

Paths are from the repository's root. Patrick's rule: build it in the engine first, without waiting for one game's details, then use it in the game.

## Does it belong in the engine?

| What | Where |
|---|---|
| A component (token, marker, board, card style) | Always the engine: `v2/engine/parts.js` |
| A setting | The engine if it could make sense in another game; the game only if it is truly about that game (Thrift Shop's thrifting timer) |
| A rule or mechanism known from other games, or that a second game could use | A module in `v2/engine/modules/`, or an option on one |
| Something about the table, touch, menu, saves, Undo, online play, computer pace | Always the engine |
| A rule that is this game's own idea | The game |
| A table layout needs a part, a look or a touch the engine lacks | A part or an option in `v2/engine/scene.js` (`v2/spec/table-layouts.md`) |

## Steps

1. **Look for it first**: `v2/spec/engine-map.md`, then the comment at the top of the likeliest file. It may exist as an option.
2. **Design it for the next game too**: options with sensible defaults, or at least two looks. An existing game must play and look the same without asking for the new part.
3. **Write it** in the style of its neighbours: plain functions over plain state, no page in a module, refusals through `TL.illegal`, no file-wide `'use strict'`, no storage names written by hand.
4. **Explain it at the top of the file**: what it is for and how to call it. That comment is its manual.
5. **Test it** in `v2/tests/` (the list is in `v2/spec/testing.md`): each option, each refusal.
6. **Update the guides in the same change** (below).
7. **`npm run test:v2`.** Every game's tests must pass. A recorded game that plays differently means the change reached a game it shouldn't have.
8. Then use it in the game, with the amounts its rules give. If they don't say, that is the time to ask Patrick.

## By kind

- **A new engine file**: add it to the list in `v2/engine/all.js`, in load order, and to `v2/spec/engine-map.md`. A rules module also goes in `MODULES` in `v2/tests/helpers.js` and the table in `v2/spec/rules-modules.md`; any other file with no page in it goes in `ENGINE` there if tests or tools need it.
- **A kind of piece**: `v2/engine/parts.js`, at least two looks, a test in `v2/tests/parts.test.js`, a row in `v2/spec/parts.md`. A look alone, in `parts.js`: draw it beside the kind's other looks, add it to that kind's `shapeOf` if it isn't a circle or a card, name it in the comment at the top, and add it to the row in `parts.md`.
- **A setting**: `v2/engine/settings.js`. Shared by every game: kept once, and it reaches every game by itself. The value stays with each game: a row used by name (`{ use: … }`). Then place it in each game's `settings` where it suits that game. `v2/tests/settings.test.js`.
- **A `ui` hint or something new on the table**: `v2/engine/tabletop.js`, with the decision in its pure part so Node can test it, and `v2/spec/table.md`. Every drag also works as taps.
- **Something saved**: a name of its own under `TL.store(id)`, in a part of `TL.saves`, and in `v2/spec/saves-and-settings.md`. Changing the shape of saves people already have: read "When saves change shape" there first.
- **Online play**: `v2/spec/online.md`. Every game gets it, with nothing written per game.
- **The shelf, offline play, syncing, the build**: `v2/spec/publishing.md`, and run `npm test`.

## Which guides to update

The comment at the top of the file, always. `v2/spec/` when what it says has changed. `v2/CLAUDE.md` only for something every session must know. If Patrick gave a rule, add it where that kind of rule lives, in his words. `node --test v2/tests/guides.test.js` catches a missing file, a wrong name or a guide grown too long.
