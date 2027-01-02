# Tests, recorded games, balance (SPEC 3.10)

Patrick, December 31, 2026: "if you're implementing a new feature, I really do appreciate when you thoroughly test that new feature and find ways that the implementation is not working as intended and get it right. But when it's like running 500 tests on the whole web app to make sure that you didn't break anything, I would say only run those as necessary and then make them part of the weekly task." And: "I'm trying to push you to complete your tweaks faster."

So run everything only when the change makes that necessary, such as a change to the engine. Match the test to the change, run it once, and don't run it again "to be sure".

## What to run

| Command | What | Time |
|---|---|---|
| `node --test games/<id>/tests/game.test.js` | one game | seconds |
| `npm test` | everything: the engine, every game, the built site, the guides; Cloudflare and GitHub run it on every push | about a minute |

One test by name: `node --test --test-name-pattern="settings: stackjack" tests/settings.test.js`.

**Page tests need jsdom** and skip themselves without it. In your own workspace, outside the repository:

```sh
mkdir -p /tmp/deps && cd /tmp/deps && npm init -y && npm install jsdom opentype.js      # (opentype.js: only for box covers)
TL_NODE_DEPS=/tmp/deps npm test      # from the repository
```

No test here sees layout: jsdom has none. Its animations are stand-ins (`pages.js`) that show nothing on the way but take their real time and leave their last look (`fill`), so the camera's copies, films and cards that come in are on the page as in a browser; without them a crash while something moved went unseen. If your workspace has no real browser, check sizes against `docs/OWNER-PREFERENCES.md` by reading, and tell Patrick you haven't seen it drawn. After each push GitHub opens every game in Safari's engine (`browser.yml`); its `look:` lines name text that is cut off or under Undo.

## The engine's tests

| File in `tests/` | Checks |
|---|---|
| `build.test.js` | the built site: every page, what is published, old addresses |
| `covers.test.js` | the boxes on the shelf: every game has one, a browser can show it, and it is what its drawing gives; the card backs too |
| `shelves.test.js` | the library's headings, tags and orders: every game has its place, and what a tap on the page shows |
| `naming.test.js` | the library's name, everywhere it stands |
| `core.test.js` | moves, randomness, Undo |
| `full-screens.test.js` | no game lays a see-through screen of its own over the table |
| `buttons.test.js` | every button has the engine's size and shape: no theme gives it one, a small one says why |
| `names.test.js` | every name a game or the engine uses is made somewhere (an end screen once called a helper that was gone) |
| `player-words.test.js` | nothing a player reads talks to the designer: no calls of ours, no "the rulebook says", no playtest remarks |
| `undo.test.js` | what each game says Undo may not take back (`undoStops`) |
| `modules.test.js` | every rules module, each shown in use |
| `tabletop.test.js` | the engine's table and touch, on the two sample games |
| `camera.test.js` | the camera coming closer to a thing two screens share: it is in one spot on both, all the way |
| `mat.test.js` | the mat that rolls out: the picture stands still, the roll stays at its edge |
| `pixels.test.js` | the pixel painter: blocks, fades, shapes and their depth, small drawings, the same picture every time |
| `sound.test.js` | the sounds: loudness and length, every name a game uses is there, every sound of its own is heard, Safari's interruptions, a tap for every touch |
| `scene.test.js` | a table in a game's own layout: its parts and touches, and that no game on one draws a screen itself |
| `touches.test.js` | quick touches all over every game while the camera moves and films run (`TOUCHES=<number>` for other touches) |
| `components.test.js` | pieces, layouts, sheets, the Tabletop Simulator export |
| `parts.test.js` | every kind of piece in every look |
| `motion.test.js` | gliding pieces |
| `settings.test.js` | every game's Settings rows, and that everything stored can be reset |
| `profiles.test.js` | each person's saves apart, on synced devices too |
| `files.test.js` | many saved games, and Continue in every game |
| `trouble.test.js` | the "something broke" card, and saves a rule change broke |
| `sync.test.js` | save syncing, both sides |
| `offline.test.js` | the offline copy, with the network on, slow and off |
| `achievements.test.js` | achievements, the box on the shelf |
| `achievements-games.test.js` | what each game's achievements beyond beating it ask for |
| `menu-in-game.test.js` | what ☰ holds in every game, and Restart |
| `menu.test.js` | the library's menu and profiles |
| `full.test.js` | The page as tall as the screen when iOS lays it out short. |
| `together.test.js` | online play between pages, through the real room |
| `rivals.test.js` | the five levels: dials, styles, old saves, the opponent card, and that no game on them writes a level's name itself |
| `setup-page.test.js` | the page a game is set up on: few boxes, the computer in one, one Play |
| `how-to-play.test.js` | How to play in pictures, in every game |
| `balance.test.js` | the fairness tool can play every game that has computer players |
| `guides.test.js` | the guides match the code |

Helpers: `helpers.js` (load the engine or a game in Node, `piecesProblems`), `pages.js` (open a real page), `golden.js`, `fair.js` (computer against computer), `audio.js` (WebAudio without a speaker, and measuring), `devices.js` and `room-net.js` (stand-ins for devices and Cloudflare).

## A game's tests

- **One test for each rule**, on a state made for it.
- **`TL.fuzz(Game, { seeds, seats })`**: whole random games with Undo, out-of-turn taps and time. It fails on an error, a refused legal move, a lost piece, a view that shows something hidden, or a game that never ends.
- **`piecesProblems(id, Game, Pieces)`**: every piece draws, and `pieces.csv` matches.
- **`golden(id, Game, { 'random games': { seeds, play } })`**: recorded games.

## Recorded games

`tests/golden.json` in a game's folder holds the fingerprints of whole games played by a fixed recipe, and one save from the middle of a game. A test fails when a game plays differently than it did, or when that save no longer opens. After a rule change Patrick asked for, `node tools/golden.js <id>` records again; the change-game-rules skill has the whole procedure. Never record again to silence a failure you can't explain.

## Is it fair?

```sh
node tools/balance.js <game id>      # or --all; 400 games a test, a minute each at most
```

**Does every level beat the one below it?** `node tools/balance.js <game id> --ladder`, or `--all --ladder` for every game (several at once; a few minutes). Two levels share the table, a seat further each game, until chance would hardly ever explain the result; "NOT SURELY" means it ran out of games or time (`--games 20000 --seconds 300`), "LOSES TO" that the levels are out of order. It ends with an error for either. **The Saturday checkup runs `--all --ladder`.**

Without `--ladder` it plays the computers against each other, twice: everybody at one level (does turn order matter?), then the levels against each other (does a stronger one win more?). `--seats 3`, `--games 2000`, `--seconds 300`, `--levels hard,easy`, `--variant darts` change that; the top of the tool lists them all. "Player 1" is whoever starts, so it is turn order even when the starter is drawn by lot. For a game with a `score` it also says how often whoever was ahead a quarter of the way in, and half way, went on to win: near an even share, an early lead decides little; near 100%, the game is over long before it ends.

- **Read `Stands out` first.** It names only what chance would almost never explain. "Too few games" means just that: raise `--games` and `--seconds` (Dig Dig BOOM! needs about a second a game).
- **Computer players are not people.** A result says how the game goes in their hands. Give Patrick the numbers as findings; the rules are his to change.
- A game for one player with no computer players can't be tested, and the tool says so.

**A new game needs nothing for this** when its computer players are the engine's (`bots` or `score`). A game that plays computer players inside its own rules says how in its `tests/balance.js`; `tests/fair.js` describes the file and `omg-babies` has the shortest one. `tests/balance.test.js` plays a few games of every game, and fails for one that needs the file and has none.

Underneath is `TL.balance` in `engine/testing.js`. `TL.balanceSweep` (`--option name --values 2,3,5`) compares the values of a setup choice, for games on the engine's own computer players.
