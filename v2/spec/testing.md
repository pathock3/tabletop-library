# Tests, recorded games, balance (SPEC 3.10)

Checks are quick and automatic (Patrick). Match the test to the change, run it once, and don't run it again "to be sure".

## What to run

| Command | What | Time |
|---|---|---|
| `node --test v2/games/<id>/tests/v2.test.js` | one game | seconds |
| `npm run test:v2` | the engine and every v2 game | under a minute |
| `npm test` | everything, version 1 too; Cloudflare and GitHub run it on every push | minutes |
| `npm run test:quick` | version 1 and the library, without the slow browser files | seconds |

One test by name: `node --test --test-name-pattern="settings: stackjack" v2/tests/settings.test.js`.

**Page tests need jsdom** and skip themselves without it. In your own workspace, outside the repository:

```sh
mkdir -p /tmp/deps && cd /tmp/deps && npm init -y && npm install jsdom
TL_NODE_DEPS=/tmp/deps npm run test:v2      # from the repository
```

`npm test` also runs version 1's browser tests. They skip themselves without Playwright, but fail by the hundred with "Executable doesn't exist" when Playwright is there without its browser: that says nothing about your change.

No test here sees layout: jsdom has none. If your workspace has no real browser, check sizes against `docs/OWNER-PREFERENCES.md` by reading, and tell Patrick you haven't seen it drawn. After each push GitHub opens every game in Safari's engine (`browser.yml`); its `look:` lines name text that is cut off or under Undo.

## The engine's tests

| File in `v2/tests/` | Checks |
|---|---|
| `core.test.js` | moves, randomness, Undo |
| `modules.test.js` | every rules module, each shown in use |
| `tabletop.test.js` | the engine's table and touch, on the two sample games |
| `components.test.js` | pieces, layouts, sheets, the Tabletop Simulator export |
| `parts.test.js` | every kind of piece in every look |
| `motion.test.js` | gliding pieces |
| `settings.test.js` | every game's Settings rows, and that everything stored can be reset |
| `profiles.test.js` | each person's saves apart, on synced devices too |
| `files.test.js` | many saved games, and Continue in every game |
| `trouble.test.js` | the "something broke" card, and saves a rule change broke |
| `sync.test.js` | save syncing, both sides |
| `offline.test.js` | the offline copy, with the network on, slow and off |
| `menu.test.js` | the shelves' menu |
| `together.test.js` | online play between pages, through the real room |
| `old-pages.test.js` | version 1's pages are unchanged |
| `guides.test.js` | the guides match the code |

Helpers: `helpers.js` (load the engine or a game in Node, `piecesProblems`), `pages.js` (open a real page), `golden.js`, `devices.js` and `room-net.js` (stand-ins for devices and Cloudflare).

## A game's tests

- **One test for each rule**, on a state made for it.
- **`TL.fuzz(Game, { seeds, seats })`**: whole random games with Undo, out-of-turn taps and time. It fails on an error, a refused legal move, a lost piece, a view that shows something hidden, or a game that never ends.
- **`piecesProblems(id, Game, Pieces)`**: every piece draws, and `pieces.csv` matches.
- **`golden(id, Game, { 'random games': { seeds, play } })`**: recorded games.

## Recorded games

`tests/golden.json` in a game's folder holds the fingerprints of whole games played by a fixed recipe, and one save from the middle of a game. A test fails when a game plays differently than it did, or when that save no longer opens. After a rule change Patrick asked for, `node v2/tools/golden.js <id>` records again; the change-game-rules skill has the whole procedure. Never record again to silence a failure you can't explain.

## Is it fair?

`TL.balance(Game, { games, seats, levels })` in `engine/testing.js` plays computer against computer and reports wins by seat and by level, game length, ties, and which pieces the winner held. `TL.balanceSweep` compares the values of a setup choice.

`node v2/tools/balance.js crazy-eights --seats 3` prints it for a game made of only `pieces.js` and `game.js`. **It can't load a game with other scripts (`data.js`, `rules.js`), so today it fails for every game on the shelf.** For those, load the game the way its own test does, in a script outside the repository, and call `TL.balance` there.
