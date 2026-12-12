# Tabletop Library v2: audit and toolkit spec

Status: **draft for Patrick's approval (Phase 1).** Nothing is built yet. Written 2026-12-12 on branch `claude/v2-toolkit`.

The goal: games share code so a prototype is fast to build and change. The old games stay exactly as they are; v2 is a new section of the same site (`/v2/`) built on a shared toolkit extracted from the existing games.

---

## Part 1: Audit

### 1.1 How the site is built and deployed

- **Stack:** plain HTML, CSS and JavaScript. No framework, no npm dependencies, no bundler. Each game is one self-contained `games/<id>/index.html` with named script blocks (`data`, `engine`, `bots`, `ui`, …). Art is code-drawn SVG or base64 inside the file. Sound, where there is any, is generated with WebAudio.
- **Build:** `npm run build` = `npm test`, then `tools/build.js`, which copies `index.html` and every `games/*/index.html` into `_site/` and stamps commit · date · branch into each page. It publishes nothing else (a test checks the exact file list).
- **Hosting:** Cloudflare Workers Builds (static assets, `wrangler.jsonc`). `main` is the live site: `https://tabletop-library.patrick-blim-hockberger.workers.dev/`. **Every other branch gets its own preview address automatically**, with `/` in the branch name turned into `-`. So this work, on branch `claude/v2-toolkit`, will be at `https://claude-v2-toolkit-tabletop-library.patrick-blim-hockberger.workers.dev/v2/` once the build publishes `/v2`. A failing test fails the build and the previous version stays up.
- **Tests:** Node's built-in test runner (Node 22). Each game's `tests/load.js` pulls the script blocks out of its `index.html` and runs them in Node. Browser tests use Playwright and skip themselves when it is missing (as on Cloudflare and in GitHub CI).
- **Baseline today:** `npm run test:quick` passes 712 of 721. The 9 failures are Dig Dig BOOM!'s two-player browser tests (`duel-ui.test.js`), which need a Chromium this container doesn't have. That is the environment, not a bug in the game. (The quick runner includes that file because its name doesn't match the "skip browser files" pattern.)

### 1.2 The games

| Game | Size | Kind | Who plays | Engine style | Save / resume | Hidden info | Data | Fit for the toolkit |
|---|---|---|---|---|---|---|---|---|
| Mini Roll & Writes | 74 KB | 4 small dice games | vs computer or Pass & Play | A | no | yes (Battleship targets, Lie die), hand-off screen | in code | **Excellent** |
| OMG Babies! | 47 KB | dice + goal cards | 1 human + 1–7 bots | A | no | no | 30 goals, 40 names in code | **Excellent** |
| Kingslayer | 91 KB | negotiation, cards | 1 human + 3–9 bots | A | no | yes (`viewFor`) | 17 cards, ravens in code | **Excellent** |
| One More… | 107 KB | push-your-luck deck | Pass & Play 2–6, bots | B | yes | no | counts in code | **Good** |
| Stackjack | 136 KB | card game, drafts, market | humans and bots, hand-off | A | yes | yes, hand-off screen | wild cards in code | **Good** |
| This Means WAR! | 172 KB | hex-board war game | vs computer or Pass & Play | A | yes | yes, cover screen | cards, factions in code (from a sheet) | **Good** (keeps its hex board and its own undo) |
| Torn Treasure (Fossil Frenzy) | 196 KB | memory, hex layout | Pass & Play 2–4, campaign vs bots | B | yes | peeks are private | in code | **Good** |
| Advanced Counting | 76 KB | solo timed memory climb | 1 player | B | profiles and records | no | levels in code | **Light** (uses only the page shell, storage and randomness) |
| Pokémon Roll! | 1.56 MB (1 MB is sprites) | dice + cards campaign | 1 player vs computer | A | save slots | no | cards from a sheet tab, embedded | **Fits, but heavy** and still changing (V6 cards, Nov 22) |
| Thrift Shop | 185 KB | **real-time** 90-second scramble | 1 human + 1–7 bots | A | no | yes | CSV from the sheet, synced by a script | **Poor**: real time |
| Dig Dig BOOM! | 558 KB | deckbuilder, campaign, duel | 1–2 players | own | yes | — | cards from the sheet, embedded | **Poor**: its own architecture |

**Engine style A** (seven games): the whole game state is one plain object; randomness lives inside it as a number (`s.rng`), so the state can be copied, saved and replayed; `newGame(opts)`, `apply(s, action)` returning `{ ok }` or an error, `pending(s)` (whose move it is), `viewFor(s, seat)` (what one player may see). This is already very close to boardgame.io's model.

**Engine style B** (three games, the oldest): randomness is a closure outside the state, the game is driven by named methods (`peek`, `draw`, `save`, `endTurn`), and saving needs a separate `serialize`/`restore`. One More was built by copying Fossil Frenzy's structure.

### 1.3 Which games are most alike

1. **Mini Roll & Writes, OMG Babies! and Kingslayer** are nearly the same skeleton: the same random-number line, the same `clone`, `apply` with a `switch` on the action type, `pending`, `viewFor`, the same storage helper with a per-game prefix, the same `act()` → `render()` → `drive()` loop in the UI (`drive` schedules the computer's next move after a delay).
2. **Stackjack and This Means WAR!** are the same style, larger, with hand-off screens.
3. **Fossil Frenzy and One More** are each other's twins in the older style (One More was cloned from it).
4. Pokémon Roll! is style A at a much larger scale.

### 1.4 Code that is repeated

| Repeated piece | Where | Notes |
|---|---|---|
| Seeded random numbers (mulberry32) | **all 11** | Identical formula everywhere; two styles (inside the state vs a closure). |
| Shuffle | 8 | Same Fisher–Yates loop. |
| `esc()` for HTML text | all 11 | |
| Storage wrapper with a key prefix | all 11 | Each prefix chosen by hand (`kingslayer-`, `omgbabies-`, `thriftshop26-`, …). |
| Build stamp in the page and in How to play | all 11 | |
| Link back to the library (`?from=library`) | all 11 | |
| `data-act` tap handling (one listener, a table of actions) | all 11 | |
| `apply` / `pending` / `viewFor` engine shape | 7 | Each re-checks the phase in every case (`if (s.phase !== 'x') return err('phase')`). |
| Computer turn driver (a timer that plays the computer's next move after a short pause) | every game with computer players | Written separately each time (`drive()` in Mini R&W, Kingslayer, One More, Stackjack, Pokémon). |
| Menu sheet, How to play with judgment calls, first-time tips, "Teach me how to play" | most games | OWNER-PREFERENCES.md asks for the same menu every time. |
| Pass-the-iPad cover screen | 5 (Fossil, Mini R&W, Stackjack, War, DDB) | Written separately each time. |
| Save / resume with a version check | 6 | Fossil, One More, Stackjack, War, Pokémon, DDB. |
| WebAudio blips | 4 | Advanced Counting, Fossil, One More, Mini R&W. |
| Card data from a sheet | 3+ | Thrift Shop (CSV + validating importer), Pokémon Roll, DDB (embedded). |
| `tests/load.js` | all 11 | Near-identical copies. |
| Bot-vs-bot simulation tools | 5 | Fossil, One More, Stackjack, Kingslayer, DDB. |

In short: **the rules code is different in every game, but the scaffolding around it (randomness, state handling, saving, the page shell, menus, hand-offs, bot pacing, tests) is the same code written eleven times.** That scaffolding is the toolkit.

### 1.5 Games that don't fit well

- **Thrift Shop**: the heart of the game is a 90-second real-time race against bots on timers. The toolkit is built around one move at a time. Leave unmigrated (your brief says the same). Its sheet importer is the model for the toolkit's CSV piece.
- **Dig Dig BOOM!**: 558 KB with its own design (a phrase book that turns card text into effects, runs, duels, landscape scaling), 11 test files including a 150 KB browser test, and an active branch of its own (`claude/ddb-v2-7-1`). Migrating it would be a rewrite of the flagship for little gain. Leave unmigrated.
- **Pokémon Roll!**: fits in principle, but it is large and still changing every few weeks. I suggest migrating it last, and only if you still want to then.
- **Advanced Counting**: a solo puzzle with a clock and no opponents. It would use only the shell, storage and randomness. Cheap to migrate, small benefit.

### 1.6 Notes versus code

I read the Drive rulebooks for One More…, Mini Roll & Writes and OMG Babies!, and checked the Games folder for every game's notes (rulebooks, design docs and card sheets exist for all of them except Stackjack, whose source doc the repo names but I couldn't find by title). Every judgment call already made is logged in each game's `DECISIONS.md` (from 20 lines for Mini R&W to 190 for Pokémon Roll!). Differences I noticed so far are deliberate and logged, for example: OMG Babies! is 2–8 players in the rulebook but 1 human against computer parents in the app; Mini R&W's 3+ player variants aren't built. I'll check each game's rulebook line by line when I migrate it, and batch any contradictions into one message as you asked.

---

## Part 2: Ideas from boardgame.io

boardgame.io describes a game as plain data plus functions. Worth borrowing:

- **Moves are small named functions that change the state.** `moves: { roll(s, args, ctx) { … } }` instead of one long `switch`. A move returns nothing when it worked, or a reason when it's not allowed.
- **Moves are all-or-nothing.** If a move is refused halfway through, the state is put back as it was. (Some games do this by hand for one move today, e.g. Thrift Shop's `place`.)
- **Phases list which moves are allowed.** `phases: { morning: { moves: ['newBaby', 'daycare', 'deepClean', 'toAfternoon'] } }` removes the repeated "wrong phase" checks, and the toolkit can tell the UI which moves are possible right now.
- **`playerView`** = our existing `viewFor`: each seat sees a filtered copy. Bots and hand-off screens use it.
- **Randomness inside the state** (our style A already does this): the same seed and the same moves always give the same game. That makes saving, replays and bug reports ("seed 1234, these 17 moves") trivial.
- **Auto-generated bots from a list of legal moves.** boardgame.io asks each game to list its possible moves and then plays randomly (or searches). We'll do the random part: it powers the automated tests and later the balance reports.
- **A log of moves.** Kept with the save, it gives replays and lets undo be added later without changing games.

Not borrowed: its online multiplayer server and lobby, React bindings, plugin system, Immer, and "stages" (more machinery than these games use).

---

## Part 3: The toolkit spec

### 3.1 Principles

1. **Extracted, not invented.** Every piece starts as code copied out of your games and generalised just enough to serve two of them.
2. **A piece goes in only when a second game needs it**, and it is added when that second game is migrated, not in advance.
3. **A toolkit, not an engine.** Each piece is optional. A game loads only what it uses and keeps its rules, bots, art and screens in its own folder.
4. **A game never changes the toolkit just for itself.** If a game needs something different, it does it in its own folder.
5. **Same simplicity as today**: plain JavaScript, no framework, no npm packages, every published game still one file that works offline.

### 3.2 Where things live

```
v2/
  index.html              the v2 homepage: a tile for each migrated game
  CLAUDE.md               rules for future coding sessions (the root CLAUDE.md points here)
  README.md               how to start a new game from the template
  SPEC.md                 this document
  kit/                    the toolkit: plain .js files, one global namespace (Kit.rng, Kit.cards, …)
    core.js  cards.js  dice.js  csv.js  store.js  bots.js  shell.js  shell.css  sound.js
  games/<id>/
    index.html            the game: its own data, rules, bots and screens, plus <script src="../../kit/….js">
    data/*.csv            numbers and cards you can edit in a spreadsheet (where the game has tables)
    NOTES.md              rulings, differences from the old version, bugs found in the old version
    tests/                parity tests, the random-bot test, game-specific tests
  template/               a starter game that already runs (see README)
  tests/                  toolkit tests, the build test for v2, the "every v2 game" runner
```

The old `games/` folder, its tests and the old homepage stay as they are (apart from the one link).

### 3.3 The build: one small addition, not a new build step

Today the build copies and stamps pages. v2 needs it to do one more thing: **when it copies a v2 page, paste the toolkit files and the game's CSV files into it**, so every published v2 game is still a single offline file, exactly like the old games.

- In the repo, a v2 game points to the shared files (`<script src="../../kit/core.js">`, CSV next to it). That keeps one copy of the toolkit, and future sessions edit one place.
- When published, each page is self-contained. Nothing is fetched at run time.
- No bundler, no npm packages, no transpiling: about 40 lines added to `tools/build.js`.
- A new test proves that **every old page comes out of the build byte-for-byte as before**, except the homepage with its one link.

Without this, `/v2` wouldn't be published at all (the build only copies `index.html` and `games/*/index.html`).

### 3.4 The pieces

Each line says which existing games the piece is taken from. All are small; most are under 150 lines.

**`core.js`: the game definition** (from the style-A engines; required by every v2 game)
```js
const Game = Kit.defineGame({
  id: 'omg-babies', version: 1,
  setup(opts, rng) { return { …initial state… } },          // rng is seeded; its position is stored in the state
  moves: { roll(s, args, ctx) { … }, buy(s, { slot }, ctx) { … return 'cost' /* refused */ } },
  phases: { morning: { moves: ['newBaby', 'daycare', 'deepClean', 'toAfternoon'] }, afternoon: { … } },  // optional
  pending(s) { return { seat: s.turn } },                   // whose move it is
  viewFor(s, seat) { … },                                    // optional: what one seat may see
  legalMoves(s, seat) { … },                                 // list of possible moves, used by the random bot and the tests
  isOver(s) { … }, result(s) { … },
});
// Game.newGame(opts) · Game.apply(s, move) → { ok } or { ok:false, error } · Game.pending · Game.viewFor · Game.legal(s)
```
- `apply` is all-or-nothing, checks the phase, appends to the move log, and keeps the random-number position in the state.
- The engine API keeps the names your games already use (`newGame`, `apply`, `pending`, `viewFor`), so the **old version's engine tests can run unchanged against the v2 version**. That's the proof that a migrated game plays by the same rules.
- Also: `Kit.rng` (the mulberry32 every game already uses: `next`, `int`, `pick`, `shuffle`, `chance`), `Kit.clone`, turn-order helpers (next seat, order by score) where two games share them.

**`cards.js`: piles, decks, hands, discard** (from One More, Kingslayer, Stackjack, OMG Babies)
Piles are plain arrays of card ids in the state (so they save and copy for free): `draw(s, pile, n)`, `shuffleInto`, `reshuffle(discard → deck)`, `deal`, `refill(row, deck)`, `move(card, from, to)`, face-up/face-down flags where a game needs them.

**`dice.js`** (from Mini R&W, OMG Babies, Pokémon Roll, Fossil)
`roll(s, sides)`, `rollMany`, keep-some-and-reroll, counting sets ("3 of a kind"), dice with custom faces (OMG Babies' Learn/Move/Social/Diaper/Rest/Play).

**`csv.js`: data you edit in a spreadsheet** (generalised from Thrift Shop's `sheet-lib.js`)
- One CSV per table in `games/<id>/data/`. Columns are found **by header name**, so you can reorder or add columns.
- Each game declares its columns and types once (`number`, `text`, `list`, `yes/no`, `one of …`). Errors are loud and name the row and column ("cards.csv row 14, Joy: 'x' is not a number"), in the tests and on screen.
- In the repo, Node tests read the CSV straight from disk. The build pastes it into the page.
- Thrift Shop's existing Google Sheets sync script already turns sheet tabs into CSV files, so importing from Google Sheets later is that script, generalised. Nothing in v2 needs to change for it.

**`store.js`: saving** (from Fossil, One More, Stackjack, War, Pokémon)
- Storage keys are prefixed `tl2-<game id>-` automatically, so **v2 can never touch an old game's saves or settings** (they share one browser storage on the same site).
- **Auto-save after every move**, resume on load (survives Safari closing or reloading the tab). A save from a different game version is set aside with a quiet note rather than crashing.
- Settings, first-time-tips-seen, records.

**`bots.js`: computer players** (from the `drive()` loops)
- Runs the computer's move at a human pace, pauses while a menu or hand-off is open.
- `Kit.bots.random`: picks a random legal move. Each game's own smart bots stay in its folder and plug into the same driver.

**`shell.js` + `shell.css`: the iPad page** (from every game's UI, following OWNER-PREFERENCES.md)
- Locked page (no scrolling or rubber-banding), safe area under the status bar, 44 pt minimum buttons, portrait 820 × 1180 first.
- `data-act` tap handling, `render()` on change, toast messages.
- **One in-game menu**: How to play (with the judgment calls), settings, sound, new game, back to the library; the build stamp.
- **First-time tips** and "Teach me how to play".
- **Pass-the-iPad screen**: when the next seat to act differs from the one who last saw the screen and the game has hidden information, the shell covers the table ("Pass to Emily · Tap when ready") before showing that seat's view.
- The game supplies its own screens and art; the shell only frames them.

**`sound.js`** (from four games): the small WebAudio blips, with the sound on/off setting.

**Test harness** (from the eleven `load.js` copies, plus the existing simulation tools)
- Loads the toolkit and a game's scripts into Node.
- `fuzz(Game, { seeds: 200, players: [2, 3, 4] })`: bots play complete games choosing random legal moves; the test fails on any error, any illegal state the game declares (`check(s)`), or a game that never ends. It returns winners and game lengths, which is all the later balance reports need.

**Not in the toolkit (yet):**
- **Undo**: today only This Means WAR! has it (plus DDB, which isn't migrating), so by your two-games rule it stays in War's folder. The move log makes it easy to add later.
- **Drag-and-drop**: only Thrift Shop, Pokémon Roll! and DDB use dragging; none of them is early in the plan.
- **Hex boards**: Fossil and War both use hexes. If the shared part is real when the second of them is migrated, hex math moves into the kit then.
- **Landscape fixed-stage scaling** (Thrift Shop, DDB): not migrating.

### 3.5 Libraries

**None.** The random generator is already your own code in all eleven games, and nothing on the migration path needs drag-and-drop. If that changes I'll ask first.

### 3.6 Migrating a game

1. Copy the game to `v2/games/<id>/`, then replace its scaffolding with toolkit pieces. Rules, bots, art and screens stay its own.
2. Move its tables (cards, goals, levels) into CSV where that helps you edit numbers.
3. **Parity:** run the old version's engine tests against the v2 version. Where a test needs adjusting (for example, a different function name), the change is listed in the game's `NOTES.md`.
4. Add the random-bot test.
5. Bugs found in the old version are written in `NOTES.md`, not fixed in the old file.
6. Add its tile to the v2 homepage, then send you the link.

### 3.7 Tests and commands

- `npm run test:v2`: the toolkit tests plus every v2 game's tests (parity + random bots). This is the "one command". It takes seconds, not minutes, so it can run after every toolkit change without burning your credits.
- `npm test` (the deploy gate) also runs the v2 tests, so a broken v2 can't be published.
- Browser checks (the game loads at iPad size without errors) use Playwright the same way the old games do, and skip themselves where it's missing.

### 3.8 Documents for future sessions

- **`v2/CLAUDE.md`**: the architecture; what belongs in the kit versus a game's folder; how a game customises the kit (options and hooks, never edits); a game never changes the kit just for itself; any kit change must keep every game's tests passing (`npm run test:v2`).
- **Root `CLAUDE.md`**: a short v2 section pointing to `v2/CLAUDE.md`. (The root file already exists, so I'd add to it rather than replace it.)
- **`v2/template/` + `v2/README.md`**: copy the template folder, rename it, edit its CSV and its moves; the README walks through it in a few steps.

### 3.9 Branch, preview and merging

- All work is on `claude/v2-toolkit`. Its preview is `https://claude-v2-toolkit-tabletop-library.patrick-blim-hockberger.workers.dev/v2/`.
- **Before every merge** I check: the build output of every old page is byte-for-byte unchanged (except the homepage link); every old game loads in a headless browser at iPad size with no errors; `npm test` passes.
- I merge to `main` only after you approve.

### 3.10 Later ideas that shape the design now

- **Bot-vs-bot balance reports** (win rates, game length): the random-bot runner already plays whole games from seeds and returns the results; a report is a small tool on top. Games with smart bots plug those in instead of the random one.
- **Importing card data from Google Sheets**: everything reads CSV, and the Thrift Shop sync script already turns a sheet into CSV.

---

## Part 4: Plan

**Phase 2, pilot:** Mini Roll & Writes, OMG Babies! and One More…
- Mini R&W and OMG Babies! are the two closest skeletons; One More… is the older style, so the pilot proves the kit isn't shaped around one style.
- Between them they need every core piece: dice (with custom faces), a deck with draw, discard and reshuffle, turns and phases, computer players, hidden information with a pass-the-iPad screen, Pass & Play, auto-save, sound, and CSV (OMG Babies!' 30 goal cards).
- Alternative: Kingslayer instead of One More…, if you'd rather pilot on the three most alike games.

**Phase 3, one at a time:** Kingslayer → Stackjack → This Means WAR! → Torn Treasure (Fossil Frenzy) → Advanced Counting → Pokémon Roll! (go/no-go then).
**Left unmigrated:** Thrift Shop (real-time) and Dig Dig BOOM! (own architecture).

---

## Part 5: Decisions I need from you

1. **Files outside `/v2` that must change.** Besides the homepage link, publishing `/v2` needs: `tools/build.js` (also build `/v2`), `tests/build.test.js` (it lists exactly which files are published), `package.json` (add `test:v2`, include v2 in `npm test`) and a short section in the root `CLAUDE.md`. Old pages stay byte-for-byte the same, and a test proves it. OK to treat these as part of the allowed changes?
2. **The build addition** in 3.3 (paste the toolkit and CSV into each published v2 page so each game stays one offline file). OK?
3. **Pilot:** Mini Roll & Writes, OMG Babies! and One More…, or swap One More… for Kingslayer?
4. **Leave Thrift Shop and Dig Dig BOOM! unmigrated**, and decide on Pokémon Roll! at the end?
5. **After a game is migrated, where do new changes go?** Today other sessions keep changing the old games on `main` (Thrift Shop v4 on Nov 26, Pokémon V6 cards). If both versions keep changing, they drift apart. I suggest: once you're happy with a migrated game, new work goes to the v2 version and the old one stays frozen as the reference.
6. **Undo** stays out of the kit for now (only War uses it). Say if you want it in anyway.
