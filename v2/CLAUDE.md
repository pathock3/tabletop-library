# v2: rules for coding sessions

This folder is the new section of the site (`/v2/`). It is built on a shared toolkit, so every game gets Undo, online play, watching and play-by-link without writing them. The full plan is in `SPEC.md`.

## The rules that never bend

1. **The old site stays untouched.** Nothing outside `v2/` changes, except `tools/build.js`, `tests/build.test.js`, `package.json`, the short v2 section in the root `CLAUDE.md`, and the one link on the old homepage ("Try the new engine (beta)"). `v2/tests/old-pages.test.js` proves that every old page comes out of the build byte for byte as before.
2. **A migrated game lives on in v2.** Once a game is in `v2/games/<id>/`, new work on it goes there. The old copy in `games/<id>/` stays frozen as it is.
3. **Bugs found in an old game are not fixed in the old game.** Write them in the v2 game's `NOTES.md`, and fix them in v2 only once Patrick says so.
4. **Patrick designs the games.** Don't add or change rules; ask him, with questions batched into one message.
5. **Nothing that costs money.** No accounts, paid services or hosting changes without asking him.
6. **Run `npm run test:v2` after any toolkit change.** Every game's tests must still pass.

## How it fits together

- `engine/core.js`: the global `TL`. `TL.defineGame` (one shape for every game: seats, setup, moves, who may act, legal moves, the end), seeded randomness whose position is a number in the state, `TL.apply` (a move is all-or-nothing), `TL.History` (the snapshots behind Undo, with the fair-play rule and Playtest mode), and `TL.playRandom` (the random-legal-move bot the tests use).
- `engine/csv.js`: CSV sheets, typed by column, with errors that name the row and column. Sheets of pieces (`TL.csv.components`) must have the columns id, deck, count, name and back.
- `engine/components.js`: a game's pieces (`components`), their face drawings (`faces`) and its table layout (`layout`), checked by `TL.defineGame`. These keep every game ready for Tabletop Simulator (SPEC.md 3.8): ids never change, every face is a self-contained SVG at its real size in millimetres, seats use TTS colour names (`TL.SEAT_COLOURS`, up to 16). A new game or module that has physical pieces declares them here, and its tests run `TL.components.checkFaces`. `TL.components.manifest(Game)` lists every physical copy in TTS terms (object type, memo `id#copy`, tags, one image name per face); the export target is TTS's classic save format with one PNG per face (SPEC 3.8).
- `engine/parts.js` (SPEC.md 3.9): the kinds of piece every game shares (tokens, counters, track boards, plain cards, card backs), each with several looks. Patrick's rule: a new kind of component a game needs is built here, never inside the game, with at least two looks and a test in `tests/parts.test.js`; the game only picks the kind, look, colours and count.
- Each game's `pieces.js` declares its pieces from the game's own data (loaded by the page and the tests before `game.js`, which hands them to `defineGame`). `pieces.csv` is the same list as a sheet: after a change to a game's cards or tiles run `node v2/tools/pieces-csv.js <id>`; the game's tests fail until the sheet matches (`piecesProblems` in `tests/helpers.js`).
- `engine/store.js`: local saves (`TL.watchStorage` follows a game's own saves).
- `engine/net.js`: online play and watching, browser to browser (WebRTC): the host and each guest swap two links, and no server holds the game. A free public STUN server only tells each browser its own address. The host's device is in charge: up to 9 guests, each switched by the host between watching, playing together (the host's own seats) and playing a seat of their own (`table.js`); a game with real-time computer players gives the `relay` hook, so a guest's taps are done on the host's game as it stands (Dig Dig BOOM!).
- `engine/table.js`: what every game gets on screen: the Undo button, the ⋯ menu (undo rule, Play together online, Play online one seat each, Let someone watch, Send this game as a link, and for the host the list of everyone connected) and the watcher's view. Its test `tests/together.test.js` runs real WebRTC between jsdom pages and skips itself without jsdom and node-datachannel (`TL_NODE_DEPS=<folder>`). A game connects with `TL.attach(hooks)`; the hooks are documented at the top of the file.
- **The whole tabletop is engine code (Patrick, 2026-12-21; SPEC.md 3.5 and 3.6).** `engine/modules/*.js` are the rules modules (zones, turns, cards, deck52, melds, decks, market, draft, tricks, dice, tokens, grid, track, places, auction, secret, effects, scoring, campaign, memory, tiles, roles, match): plain functions over plain state, no DOM, refusals throw `TL.illegal`. `modules/zones.js` is the floor: every piece is in one zone, and the default `viewFor` hides face-down cards and other seats' hands. `engine/tabletop.js` draws the table from the zones and turns each legal move's `ui` hint into a tap, a drag (always with a tap alternative) or a button; `engine/shell.js` is the new-game screen, the one menu, tips, the pass-the-iPad screen, prompts and the end screen; `engine/bots.js` the computer players; `engine/sound.js` the sounds; `engine/app.js` is `TL.run(Game)`, which puts it all together and connects Undo and online play through `TL.attach`. `engine/testing.js` is `TL.fuzz`. A game built on the engine never draws its own screen or writes its own drag and drop; when it needs something the engine lacks, the engine gains it first (with tests), then the game uses it.
- **A page loads the whole engine with one tag**, `<script src="../../engine/all.js"></script>`, then its own scripts. `engine/all.js` lists every engine file in load order and the build swaps the tag for them, so a new engine file must be added to that list (a test checks it) and then reaches every game.
- `demo/` (the engine workbench) and `template/` (Crazy Eights, a sample built only from the engine) are published pages; `README.md` says how to start a game from the template. Their tests are in `tests/tabletop.test.js`, the modules' in `tests/modules.test.js`.
- **Roadmap (Patrick, 2026-12-21):** finish the engine, then rebuild the four v2 games on it, then add games to /v2/ one at a time, and only when all of /v2/ feels good replace the v1 games. Until then the old games and their addresses stay exactly as they are.
- `tools/migrate.js`: makes the v2 copy of an old game once (`node v2/tools/migrate.js <id>`). The game's rule scripts are copied byte for byte; the few edits it needs are listed in that game's `migrate.json`, and each must match exactly the number of times it says.
- `tools/build.js` (at the repo root) pastes the engine into each published v2 page, so every v2 game is still one file that works offline.
- `engine/offline/` (not in all.js: it is for the whole site): `sw.js` is the offline copy, published as `/sw.js` with the list of every published file and its fingerprint filled in by `tools/build.js`; `register.js` is pasted by the build into every published page, old and new, to register it (on the two library pages it also adds the Play offline line and, offline, greys out games that are not saved). `page.html` is the Play offline page, published at `/offline/`: the player picks which games are saved (or every game); the choice lives in its own cache, `GAMES` in sw.js lists the choosable pages (everything but the libraries, this page and the connection check), and the page talks to sw.js with the messages `tl-offline-status` and `tl-offline-choose`. Menu items that need the internet are greyed out offline (`off` on a shell menu item; the online buttons in table.js). Pages come from the internet first (saved as they arrive) and from the saved copy offline or after 4 s; other files from the saved copy; an update downloads only changed files and takes over once all are saved, and an open page is never reloaded. Anything that needs the internet (online play, reloading Google Sheets) checks `navigator.onLine` and says so instead. Tests: `tests/offline.test.js` (the built worker run against a stand-in host with the network on, slow and off).
- `engine/sync/` (also for the whole site): save syncing between devices. `client.js` is pasted by the build into every published page (before the offline copy's lines): once the player has a sync code (made or linked on the Play offline page, `#sync=<code>` links), it watches the page's localStorage and sends changed saves to `/api/sync`, and takes what other devices changed (straight away on the libraries and Play offline; inside a game only after the player taps Reload, and the closing game cannot write over them). `worker.js` is the site's only server code (wrangler.jsonc `main`; `run_worker_first` sends only `/api/*` to it): D1 bound as `DB`, newest save wins, the replaced one kept as `prev` for Restore, 900 KB per save, 8 MB per code, 10 new codes per connection per day, only a SHA-256 of each code stored. Without the `DB` binding it answers 503 and nothing syncs. Tests: `tests/sync.test.js` (the worker on Node's SQLite as a stand-in for D1, devices as stand-ins).
- `check/index.html`: a page that checks whether two devices can connect for online play.

## A v2 game's folder

```
v2/games/<id>/
  index.html     the game (generated by migrate.js for a migrated game; don't hand-edit, change migrate.json and re-run)
  migrate.json   the small edits to the old page
  hooks.js       how the toolkit reads, puts back and follows this game's save (TL.attach)
  game.js        the game's rules wrapped in TL.defineGame, for the tests (and later for the toolkit itself)
  NOTES.md       what changed from the old version, known limits, bugs found in the old version
  tests/         byte-for-byte checks of the rule scripts, a save round trip, and whole random games over many seeds
```

## Adding to the toolkit

Something goes into `engine/` only when it serves more than one game, or is a standard board-game idea that SPEC.md lists. A game never edits the engine just for itself: it does the unusual thing in its own folder, or the engine gains an option that is documented at the top of its file and covered by a test.

## Tests

- `npm run test:v2`: the toolkit's tests plus every v2 game's tests. This is the one command.
- `npm test`: everything, old and new (the deploy gate).
- `tests/library-ui.test.js` needs Playwright's browser and skips itself without it.
