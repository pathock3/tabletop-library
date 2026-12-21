# Tabletop Library v2: audit and engine spec

Status: **Phase 2 pilot built (2026-12-12), waiting for Patrick's feedback.** Branch `claude/v2-toolkit`.

## What the pilot actually built (read this first)

Patrick approved the plan with the seven suggested decisions and chose the pilot games: One More…, Torn Treasure (`fossil-frenzy`), Pokémon Roll! and Dig Dig BOOM!. Where the pilot differs from the plan below, the pilot is right:
- **The global is `TL`**, not `Engine`, because several games already have their own `Engine`. So it's `TL.defineGame`, `TL.History`, `TL.attach`, and so on.
- **Each pilot game is its old page, copied** by `v2/tools/migrate.js`, with its rule scripts byte for byte the same and a few listed edits (`migrate.json`). A small `hooks.js` connects it to the toolkit (`TL.attach`), which gives it Undo, online play, watching and play-by-link from the game's own saves. A `game.js` wraps the rules in `TL.defineGame` so the tests can play whole random games. Rewriting each game's screens onto the core is later work, game by game, only where it helps.
- **Built so far:** `engine/core.js`, `store.js`, `net.js`, `table.js`, `csv.js`, `components.js`, `parts.js`, the v2 shelf, the connection check page, and the build step. The modules in 3.6 and the template folder are not built yet.
- **Ready for Tabletop Simulator (2026-12-15, Patrick's yes):** the seven rules in 3.8 are in the engine: seats up to 16 with TTS colour names (`core.js`), sheets of pieces with the columns id, deck, count, name and back (`csv.js`), and the component list, face drawings and table layout a game declares (`components.js`), all checked when a game is defined. No exporter is built. **The four pilot games declare their pieces too (2026-12-15, Patrick's ask):** each has a `pieces.js` (component list, face drawings, table layout, made from the game's own data so it always matches the rules) and a `pieces.csv` in the required columns, checked by the game's tests. Play never reads them; the screens still draw their own art.
- A game can keep **its own Undo** (Dig Dig BOOM! does) and can move the toolkit's buttons per screen. See the top of `engine/table.js`.
- Rules for coding sessions are in `v2/CLAUDE.md`; each game's differences and known limits are in its `NOTES.md`.

---

The original plan follows.


What changed from the first draft, after Patrick's reply:
- **One engine for everything.** All eleven games are now in scope, including Thrift Shop (real time), Dig Dig BOOM! and Pokémon Roll!.
- **Undo for every game**, built into the core.
- **Real time** is part of the core, not a reason to leave a game out.
- I read **your unbuilt designs** in the Games folder and Shadow Academy, and designed for what they need (Part 2).
- **Standard board game concepts** that aren't in any game yet are added as modules (3.6).
- **Online play and a watch link**, at no cost and with no hosting change (Part 4). Anything that would cost money or add a server is in **Someday** (Part 7).
- The "two games must need it" rule is loosened. Every piece is now tagged with why it's in: **[G]** two or more existing games use it, **[D]** an unbuilt design needs it, **[S]** a standard board game concept.

The goal is unchanged: games share code so a prototype is fast to build and change. The old games stay exactly as they are. v2 is a new section of the same site (`/v2/`).

---

## Part 1: Audit of the existing games

### 1.1 How the site is built and deployed

- **Stack:** plain HTML, CSS and JavaScript. No framework, no npm dependencies, no bundler. Each game is one self-contained `games/<id>/index.html` with named script blocks (`data`, `engine`, `bots`, `ui`, …). Art is code-drawn SVG or base64 inside the file. Sound, where there is any, is generated with WebAudio.
- **Build:** `npm run build` = `npm test`, then `tools/build.js`, which copies `index.html` and every `games/*/index.html` into `_site/` and stamps commit · date · branch into each page. It publishes nothing else (a test checks the exact file list).
- **Hosting:** Cloudflare Workers Builds, static files only (`wrangler.jsonc`). `main` is the live site: `https://tabletop-library.patrick-blim-hockberger.workers.dev/`. **Every other branch gets its own preview address automatically**, with `/` in the branch name turned into `-`. This work, on `claude/v2-toolkit`, will be at `https://claude-v2-toolkit-tabletop-library.patrick-blim-hockberger.workers.dev/v2/` once the build publishes `/v2`. A failing test fails the build and the previous version stays up.
- **Tests:** Node's built-in test runner (Node 22). Each game's `tests/load.js` pulls the script blocks out of its `index.html` and runs them in Node. Browser tests use Playwright and skip themselves when it is missing.
- **Baseline today:** `npm run test:quick` passes 712 of 721. The 9 failures are Dig Dig BOOM!'s two-player browser tests, which need a Chromium this container doesn't have. That is the environment, not a bug in the game.

### 1.2 The games

| Game | Size | Kind | Who plays | Engine style | Save | Hidden info | Undo today |
|---|---|---|---|---|---|---|---|
| Mini Roll & Writes | 74 KB | 4 small dice games | vs computer, Pass & Play | A | no | yes, hand-off screen | no |
| OMG Babies! | 47 KB | dice + goal cards | 1 human + 1–7 bots | A | no | no | no |
| Kingslayer | 91 KB | negotiation, cards | 1 human + 3–9 bots | A | no | yes | no |
| One More… | 107 KB | push-your-luck deck | Pass & Play 2–6, bots | B | yes | no | no |
| Stackjack | 136 KB | cards, drafting, market | humans and bots | A | yes | yes, hand-off screen | no |
| This Means WAR! | 172 KB | hex-board war game | vs computer, Pass & Play | A | yes | yes, cover screen | **yes** |
| Torn Treasure (Fossil Frenzy) | 196 KB | memory on a hex layout, campaign | Pass & Play 2–4, bots | B | yes | private peeks | no |
| Advanced Counting | 76 KB | solo timed memory climb | 1 player | B | profiles | no | no |
| Pokémon Roll! | 1.56 MB (1 MB sprites) | dice + cards campaign | 1 player vs computer | A | save slots | no | no |
| Thrift Shop | 185 KB | **real-time** 90-second scramble, drag and drop | 1 human + 1–7 bots | A | no | yes | partial (put pieces back) |
| Dig Dig BOOM! | 558 KB | deckbuilder, campaign, duel | 1–2 players | own | yes | yes | **yes** |

**Engine style A** (seven games): the whole game state is one plain object, randomness lives inside it as a number (`s.rng`), so the state can be copied, saved and replayed. `newGame(opts)`, `apply(s, action)` returning `{ ok }` or an error, `pending(s)` (whose move it is), `viewFor(s, seat)` (what one player may see).

**Engine style B** (three oldest games): randomness lives outside the state, the game is driven by named methods (`peek`, `draw`, `endTurn`), and saving needs a separate `serialize`/`restore`.

**Thrift Shop's engine already has no clock in it.** The screen runs a 100 ms tick, passes elapsed time in, and schedules bot moves. That's exactly the shape the v2 real-time design uses (3.4), so Thrift Shop moves over without changing how it plays.

**Dig Dig BOOM!** has its own design: a phrase book that turns card text into effects, runs, duels and landscape scaling. In v2 the phrase book becomes the shared **effects** module (3.6) instead of a reason to leave the game out.

### 1.3 Code that is repeated

| Repeated piece | Where |
|---|---|
| Seeded random numbers (mulberry32) and shuffle | all 11 |
| `esc()`, storage wrapper with a key prefix, build stamp, library back link, `data-act` taps | all 11 |
| `apply` / `pending` / `viewFor` engine shape, with a phase check in every case | 7 |
| Computer turn driver (plays the bot's next move after a short pause) | every game with bots |
| Menu sheet, How to play, first-time tips, "Teach me how to play" | most games |
| Pass-the-iPad cover screen | 5 |
| Save / resume with a version check | 6 |
| WebAudio blips | 4 |
| Card data from a sheet | 3 (Thrift Shop, Pokémon Roll!, DDB) |
| `tests/load.js` and bot-vs-bot simulation tools | 11 and 5 |
| Drag and drop | 3 (Thrift Shop, Pokémon Roll!, DDB) |
| Hex grid maths | 2 (This Means WAR!, Fossil Frenzy) |
| Undo | 2 (This Means WAR!, DDB) |
| Landscape fixed-stage scaling | 2 (Thrift Shop, DDB) |
| Campaign / progress between sessions | 3 (Fossil Frenzy, Pokémon Roll!, DDB) |

**The rules are different in every game, but the scaffolding around them is the same code written eleven times.** That scaffolding is the core.

### 1.4 Notes versus code

Every judgment call already made is logged in each game's `DECISIONS.md`. Differences I noticed so far are deliberate and logged (for example, OMG Babies! is 2–8 players in the rulebook but 1 human against computer parents in the app). I'll check each game's rulebook line by line when I migrate it, and batch any contradictions into one message.

---

## Part 2: Your unbuilt designs

I read every design in Games › Designs (On the Shelf, Playable, Incomplete) that has no game on the site yet, plus Shadow Academy's rules. What each one needs from the engine:

| Design | What it is | What it needs |
|---|---|---|
| **Rummy Remix** | contract rummy, 6 hands | standard 52-card decks with jokers (1–3 decks by player count), sets and runs checker, multi-hand match with running score, "Bang!" out-of-turn claim of a discard |
| **PIVOT** | open-contract rummy | same sets/runs checker, contracts table, once-per-game wild token, "everyone gets one more turn" ending |
| **Treasures of Time** | auction + set collection | **live open auction** (anyone bids any time), two-card auction queue, personal bid decks, hand limit, set scoring (best two per era, drop lowest era), wild assigned to a set |
| **GLADIATORS (but monsters)** | auction, then battle | the same live auction, trick-taking-style battle with an element cycle, player elimination |
| **Definitive Ranking** | party ranking game | **typed text answers**, veto chains open to every player with rising costs, pooled coins, 2–10 players, no winner |
| **Blockzilla** | abstract placement | **square and hex boards** (6×6 to 10×10), largest connected area, tiebreak by next area, best-of series, tap-to-confirm placement |
| **Mountaineering** | push-your-luck climb | path/track board, drawing a die blind from a bag, dice with their own result tables, checkpoints, solo play |
| **Triathlon** | race deckbuilder circuit | draw 3 keep 1 drafting by tier, building a race deck with a 60-second limit, draw 3 play 1, three-leg race track, speed/fatigue tokens, multi-race circuit, turn order by reverse standings |
| **Space Jam ("Dice Jam")** | 2-player dice basketball | tiered decks, ladder of 5 levels, players swap roles, **simultaneous hidden dice**, **24-second shot clock** with a timeout rule, halftime |
| **Dice Heroes** | 3-on-3 dice battler | custom-face dice per hero, one shared reroll, small grid with rows and columns, damage types, block/heal/buffs, floors and bosses, loot "draw 2 keep 1" |
| **Ultimate Wizard Duel** | dice + deckbuilder duel | Yahtzee-style keep and reroll, six energy types with conversion, market of 7–10 cards, 5×5 board with floor that breaks, **hidden position** (decoys, reveal when casting), 2–6 players |
| **Egyptian Dice / Pharaoh** | dice-card engine | each die is a card mapping faces to effects, assign dice to slots one at a time, devotion currency, market tiers, trash and upgrade, swapping during the other player's turn, acts with carry-over |
| **Capital** | engine builder race to 100 | market of 15 refilled at once, tableau by colour with limits, triggers by turn step, discount bin, turn order by wealth, "finish the round" ending |
| **Deck Quest** | co-op campaign deckbuilder | **co-op against the game**, one player can run two heroes, darkness meter adding monsters each turn, shop market, unspent points lost, story cards, **save between acts** |
| **Shadow Academy** | deckbuilder duel / 2v2 | draw/discard/trash piles, supply piles plus a **private pool market** per player, typed energy with conversion, creatures on the field, **counters during the other player's turn**, gear on creatures, **teams (2v2)**, building your own pool deck before play |
| **Dino Snacks** | memory + movement | square grid movement and pushing, **private peeks**, memory matching, carrying capacity, asymmetric dinos, power-ups |
| **Monster Hunting Competition** | memory matching | face-down token grid, matches of 2–3 |
| **Flip Wizard** | real-time memory duel | **60-second memorise timer**, both players flipping at the same time, row/column rules, health, handicap across games |
| **Survivor dice game** | push your luck | custom dice that lock (skulls), stop any time, reward table |

What that adds up to, beyond what the existing games already do:
1. **Out-of-turn actions** (Bang!, vetoes, counters, live bids, swaps during another turn) are common in your designs. The core has to allow "who may act now" to be more than one player, and let a move interrupt.
2. **Timers** show up in five designs and two existing games.
3. **Teams and co-op** (Shadow Academy 2v2, Deck Quest).
4. **Personal decks and markets** (deckbuilding) in six designs.
5. **Boards**: square grids in four designs, hexes in Blockzilla and two existing games, a track in two.
6. **Auctions** in three designs.
7. **Campaigns and carry-over** in five designs and three existing games.
8. **Many of these are best with each person on their own device** (Definitive Ranking at 10 players, Flip Wizard and the live auctions with several humans at once). That's a strong reason for the online play in Part 4.

---

## Part 3: The engine

### 3.1 Principles

1. **One core, many modules.** Every v2 game uses the core. Modules are optional, and a game loads only what it uses.
2. **Extracted first.** Pieces start as code copied out of your games and generalised. Where a design or a standard concept needs something no game has yet, it's written fresh, tagged **[D]** or **[S]**, and covered by tests.
3. **A game never edits the engine just for itself.** If a game needs something unusual, it does it in its own folder, or the engine gains an option that's documented and tested.
4. **Same simplicity as today:** plain JavaScript, no framework, no npm packages, every published game still one file that works offline.

### 3.2 Where things live

```
v2/
  index.html              the v2 homepage: a tile for each migrated game
  CLAUDE.md               rules for future coding sessions (the root CLAUDE.md points here)
  README.md               how to start a new game from the template
  SPEC.md                 this document
  engine/
    core.js               game definition, moves, turns, phases, time, undo, log, random, views
    net.js                online play and watch links
    store.js  bots.js  shell.js  shell.css  sound.js  csv.js
    components.js         the game's pieces, their drawings and the table layout (3.8)
    modules/              cards, dice, board, tokens, auction, effects, scoring, campaign, …
  games/<id>/
    index.html            the game: its own data, rules, bots and screens, plus <script src> to the engine
    data/*.csv            numbers and cards you can edit in a spreadsheet
    NOTES.md              rulings, differences from the old version, bugs found in the old version
    tests/
  template/               a starter game that already runs (see README)
  tests/                  engine tests, module tests, the v2 build test, the "every v2 game" runner
```

The old `games/` folder, its tests and the old homepage stay as they are (apart from the one link).

### 3.3 The build: one small addition, not a new build step

When the build copies a v2 page, it **pastes in the engine files and the game's CSV**, so every published v2 game is still one offline file, like the old games. In the repo, a v2 game points to the shared files, so there's one copy of the engine to edit. About 40 lines added to `tools/build.js`. No bundler, no packages. A new test proves **every old page comes out of the build byte-for-byte as before**, except the homepage with its one link.

### 3.4 The core (every game)

```js
const Game = Engine.defineGame({
  id: 'omg-babies', version: 1,
  seats: { min: 2, max: 8, teams: false },
  setup(opts, ctx) { return { …initial state… } },        // ctx.random is seeded; its position lives in the state
  moves: {
    roll(s, args, ctx) { … },                              // return nothing if it worked, or a reason if not allowed
    bid: { run(s, { amount }, ctx) { … }, anytime: true },  // may be made out of turn
  },
  phases: { morning: { moves: ['newBaby', 'daycare', 'toAfternoon'] }, afternoon: { … } },
  active(s) { return [s.turn] },                            // who may act now: one seat, several, or everyone
  viewFor(s, seat) { … },                                   // what one seat (or a watcher) may see
  legalMoves(s, seat) { … },                                // used by the random bot, the tests and the UI
  timers: { shotClock: { onExpire(s, ctx) { … } } },        // optional
  isOver(s) { … }, result(s) { … },
});
```

**Moves.** Small named functions, as in boardgame.io. Each move is all-or-nothing: if it's refused halfway, the state goes back as it was. Phases list which moves are allowed, so games stop repeating "wrong phase" checks. **[G]** The engine keeps the names your style-A games already use (`newGame`, `apply`, `pending`, `viewFor`), so **the old version's engine tests can run unchanged against the v2 version**, which proves a migrated game plays by the same rules.

**Who may act.** `active(s)` returns one seat (normal turns), several (simultaneous choices, everyone building a deck), or everyone (real time). Moves marked `anytime` can be made out of turn: Bang!, vetoes, counters, live bids, swaps. **Response windows**: after a move, a game can open a short window ("anyone may veto"), which closes when everyone has passed or its timer runs out. **[G]** Kingslayer's negotiation, **[D]** Rummy Remix, PIVOT, Definitive Ranking, Shadow Academy, Egyptian Dice.

**Randomness.** Seeded, stored in the state **[G, all 11]**. Same seed and same moves give the same game, so saves, replays, bug reports, undo and online play all fall out of it.

**Time and real time.** **[G]** Thrift Shop, Advanced Counting **[D]** Space Jam, Flip Wizard, Triathlon, Treasures of Time, GLADIATORS
- The engine never reads the clock. The screen stamps each move with the time since the game started, and passes time in as it goes by (Thrift Shop's design today).
- Deadlines live in the state (`s.timers`). When time passes a deadline, the game's `onExpire` runs as if it were a move (the shot clock assigns your unassigned dice; the memorise timer flips the cards).
- Bots in real time get their own think-times by difficulty, run by the bot driver.
- Opening the menu pauses the clock in a local game. Online, pausing pauses for everyone.
- Because time is just another input in the log, the random-bot tests can run real-time games at full speed, and a recorded game replays exactly.
- On one iPad, real-time games with several humans at once need a split layout the game provides, or one device each (Part 4).

**Undo.** **[G]** This Means WAR!, DDB, extended to every game, as you asked.
- Every v2 game gets an **Undo** button and the menu item. It takes back your last action, and any bot moves that followed it.
- Undo works by keeping a snapshot before each move, so games don't write undo code.
- **Undo can't be used to fish for a better roll.** The random generator's position is part of the snapshot, so if you undo a roll and roll again, you get the same result. Undo fixes a mis-tap; it doesn't change luck.
- **Strict (default):** you can undo back to the start of your own turn, as long as nobody else has acted since and the action didn't show anyone else something hidden (a game marks those moves as final, e.g. a peek that the table saw, or a card revealed to an opponent).
- **Playtest mode (a setting):** unlimited undo and redo, in solo and vs-computer games. Handy when you're testing rules.
- **Online:** undoing after the other player has acted asks them first ("Patrick wants to take back his last move").
- **Real time:** you can take back your own last action if the game says it's still possible (putting a piece back in Thrift Shop). The clock keeps running.

**Views and secrets.** `viewFor(s, seat)` gives each seat only what it may see **[G]**. There's also a **watcher** view, which sees only public information, or one player's view when that player chooses (Part 4). Private peeks, hidden positions, hidden markets and screens behind which dice are rolled are all just "what's in that seat's view" **[G]** Fossil, Kingslayer **[D]** Dino Snacks, Wizard Duel, Shadow Academy, Space Jam.

**Move log.** Every move is logged with its seat and time. The log drives auto-save, undo, replays, watch links, online play, bug reports ("seed 1234, these 17 moves") and the later balance reports.

**Seats, teams, co-op, solo.** Seats can be humans on this device, humans on other devices, or bots. Teams share a score or health **[D]** Shadow Academy 2v2. Co-op games play against the game itself, with the game's own automatic turns **[D]** Deck Quest. One person can control two seats **[D]** Deck Quest, Fossil's campaign. Solo games are just one seat **[G]** Advanced Counting, Pokémon Roll!. Player elimination **[D]** GLADIATORS. **Up to 16 seats**, each named by a Tabletop Simulator player colour (`TL.SEAT_COLOURS`: White, Brown, Red, Orange, Yellow, Green, Teal, Blue, Purple, Pink, then TTS 2.0's Navy, Pine, Mint, Tan, Sky, Plum). Seat *i* is colour *i* unless a game lists its own in `seats.colours` **[D]** Definitive Ranking (10 players) **[S]** TTS seats (3.8).

**Matches.** A match can be several games or hands with running scores, best-of series, circuits with multipliers, a handicap for the last winner, and turn order set by standings **[D]** Rummy Remix, Triathlon, Blockzilla, Flip Wizard, Space Jam, **[G]** One More.

### 3.5 Shared pieces around the core

**`store.js`: saving** **[G]** Storage keys are prefixed `tl2-<game id>-`, so v2 can never touch an old game's saves. **Auto-save after every move**, resume on load (survives Safari closing the tab). A save from a different game version is set aside with a quiet note. Settings, tips seen, records, and campaign progress.

**`bots.js`: computer players** **[G]** Runs bots at a human pace in turn-based games and on think-times in real time. Pauses while a menu or hand-off is open. `random` (any legal move) comes with the engine. Each game's own smart bots stay in its folder and plug into the same driver. Easy/Medium/Hard as OWNER-PREFERENCES asks.

**`shell.js` + `shell.css`: the iPad page** **[G]**
- Locked page, safe areas, 44 pt buttons, portrait 820 × 1180 first, and **landscape fixed-stage scaling** for games that want it (Thrift Shop, DDB).
- `data-act` taps, `render()` on change, toasts, **drag and drop** with a tap alternative (Thrift Shop, Pokémon Roll!, DDB, and Blockzilla's tap-to-confirm).
- One in-game menu: How to play, settings, sound, undo, new game, invite/watch (Part 4), back to the library, build stamp.
- First-time tips and "Teach me how to play".
- **Pass-the-iPad screen** when the next seat differs from the one who last saw the screen and the game has hidden information. For simultaneous secret choices on one device, the shell collects each seat's choice behind its own cover, then reveals.
- **Text entry** for games that need typed answers **[D]** Definitive Ranking.
- A timer display that games can place.

**`sound.js`** **[G]** WebAudio blips with the sound setting.

**`csv.js`: data you edit in a spreadsheet** **[G]** generalised from Thrift Shop's `sheet-lib.js`. One CSV per table, columns found by header name, each column typed once (`number`, `text`, `list`, `yes/no`, `one of …`). Loud errors that name the row and column, in the tests and on screen. The build pastes CSV into the page. Thrift Shop's sync script already turns sheet tabs into CSV, so importing from Google Sheets later is that script, generalised. **Sheets of pieces** (cards, tokens, tiles) go through `TL.csv.components`, which requires the columns **id, deck, count, name, back**, and checks that every id is unique and written the stable way (3.8). A game's own columns (text, numbers, art choices) come through beside them: text stays data, never baked into the art.

**Test harness** **[G]** from the eleven `load.js` copies. `fuzz(Game, { seeds: 200, seats: [2, 3, 4] })` plays complete games with random legal moves, at random times for real-time games, with random undos and random out-of-turn moves thrown in. It fails on any error, any illegal state the game declares, or a game that never ends.

### 3.6 Modules

Each module is plain functions over plain state, so it saves, copies, undoes and goes online for free. **cards, dice, tokens, tiles and board take their pieces from the game's component list (3.8)** instead of each inventing its own shape: the state holds copy ids (`mine-dig#2`), never pictures, and piles, hands and markets are the named zones of the game's layout.

| Module | What it does | Why |
|---|---|---|
| **cards** | piles of card ids: draw, deal, discard, reshuffle, trash, move, face up/down, hand limits, peeking at the top | [G] One More, Kingslayer, Stackjack, OMG Babies, Pokémon, DDB |
| **cards: standard deck** | 52 cards with jokers, several decks shuffled together, suits/colours/ranks, ace high or low | [G] Stackjack [D] Rummy Remix, PIVOT |
| **cards: melds** | check sets and runs (same colour, aces high/low, wilds, once-per-game wilds) | [D] Rummy Remix, PIVOT [S] rummy family |
| **cards: personal decks** | each seat's own draw, discard and trash; draw five; clean up; build or edit a deck before play | [G] DDB [D] Shadow Academy, Deck Quest, Triathlon, GLADIATORS, Treasures of Time, Wizard Duel |
| **cards: market** | a face-up row refilled from a deck, tiers, private markets per seat, a discount bin | [G] Stackjack, DDB [D] Capital, Shadow Academy, Deck Quest, Wizard Duel, Egyptian Dice |
| **cards: drafting** | draw N keep 1, plus pick-and-pass | [G] Stackjack [D] Triathlon, Space Jam, Dice Heroes [S] pick-and-pass drafting |
| **cards: tricks** | play to a trick, follow suit, trumps, compare, winner leads | [D] GLADIATORS [S] trick-taking |
| **dice** | roll, custom faces, keep and reroll (Yahtzee style), shared reroll pools, dice that lock, counting patterns, dice drawn from a bag, a die as a card that maps faces to effects | [G] Mini R&W, OMG Babies, Pokémon, Fossil [D] Survivor, Mountaineering, Wizard Duel, Dice Heroes, Egyptian Dice, Space Jam |
| **tokens** | counters and resource pools by type, conversion rates, shared and pooled resources, once-per-game tokens, supply limits | [G] Thrift Shop, Pokémon, DDB [D] Shadow Academy, Wizard Duel, Triathlon, Definitive Ranking, PIVOT |
| **board: grids** | square and hex grids, neighbours, distance, paths, movement, pushing, blocked or destroyed cells, connected areas and their sizes | [G] This Means WAR!, Fossil [D] Blockzilla, Dino Snacks, Wizard Duel, Dice Heroes, Flip Wizard |
| **board: tracks** | a numbered track or path with spaces, checkpoints, laps, legs | [D] Mountaineering, Triathlon [S] score tracks, race games |
| **board: places** | named spaces that pieces or workers occupy, with limits | [S] worker placement, area control |
| **auction** | live open bidding, once-around, sealed bids, ties, pay with up to N cards, an auction queue | [D] Treasures of Time, GLADIATORS [S] auctions |
| **secret choices** | everyone picks in secret, then reveal together; votes | [G] Mini R&W (Lie die) [D] Space Jam, Dice Heroes [S] simultaneous selection, voting |
| **effects** | card text to effects through a phrase book; triggers (start of turn, on buy, on reveal, during another player's turn); lasting modifiers and statuses | [G] DDB's phrase book, Pokémon [D] Shadow Academy, Capital, Deck Quest, Wizard Duel, Dice Heroes |
| **scoring** | sets (best N per set, drop the lowest), majorities, tiebreak chains, connected areas, end triggers ("everyone gets one more turn", "finish the round") | [G] Stackjack, Thrift Shop, OMG Babies [D] Treasures of Time, PIVOT, Blockzilla, Capital |
| **campaign** | progress kept between sessions: unlocks, levels or ladders, a deck you carry from act to act, story cards | [G] Fossil, Pokémon, DDB [D] Deck Quest, Dice Heroes, Space Jam, Pharaoh, Triathlon |
| **memory** | face-down grid, private peeks, flip-and-match, memorise phase | [G] Fossil, Advanced Counting [D] Monster Hunting, Dino Snacks, Flip Wizard |
| **tiles** | placing tiles with edges that must match, rotation | [S] tile placement |
| **roles** | asymmetric player powers and hidden roles | [G] This Means WAR! factions, Kingslayer [D] Dino Snacks, Egyptian Dice [S] variable player powers, hidden roles |

Modules tagged only **[S]** (pick-and-pass, places, tiles, part of roles) have no game using them yet. I'd build them in Phase 4, each with tests and a short guide, and no playable game, since you'll author the games.

Not added, as too specific to be "standard": polyomino puzzles, rondels, legacy stickers, programming-style movement. Easy to add later if a design needs them.

### 3.7 Libraries

**None.** Everything above, including online play (Part 4), uses only what Safari and Chrome already have built in.

### 3.8 Ready for Tabletop Simulator

Patrick wants the engine as easy as possible to bring into **Tabletop Simulator 2.0** later, without building an exporter now and without recreating TTS. The research is in the Claude Doc "Engine design for Tabletop Simulator 2.0" (2026-12-15). In short: 2.0 is a public beta (since 2026-12-02) with no published save format, and Berserk's beta notes warn that 2.0 beta saves may break in later versions. So **the engine keeps its own data, in the same terms TTS uses, and TTS files are made only at export time.** Built in `engine/components.js`, `engine/csv.js` and `core.js`, and checked by `tests/components.test.js`. The four pilot games declare their pieces in `games/<id>/pieces.js` (see each game's NOTES.md); `tools/pieces-csv.js <id>` rewrites a game's `pieces.csv` after its cards change.

**The seven rules:**
1. **Every game lists its physical pieces** (`components` in `defineGame`): each card, die, token, tile, board and piece type, with a fixed id, a count, a real size in millimetres, and its face and back.
2. **Ids never change.** Lowercase letters, digits and dashes, never reused or renumbered. Each copy is `id#copy` (`mine-dig#2`), so a piece in TTS can be traced to the row it came from.
3. **Card and token data live in CSV** with at least id, deck, count, name and back (`TL.csv.components`, then `TL.components.fromRows`). Text stays data.
4. **Every face is drawn by a function that returns a self-contained SVG** sized in millimetres (`width="63mm" height="88mm"` and a viewBox; no page CSS, no outside links). That is what lets an exporter turn any piece into a PNG. The tests draw every face, back and hidden face of every component (`TL.components.checkFaces`).
5. **Dice say what they are:** sides 4, 6, 8, 10, 12 or 20, `labels` when the faces aren't 1 to *n*, and `sideFaces` drawings for custom dice.
6. **Each game has a table layout** (`layout`): the table size, named zones (pile, hand, row, area, bag, grid), each owned by the table or by every seat, placed in millimetres, and the setup (which deck or component starts in which zone, face up or down). Seats sit evenly round the table unless `layout.seatPlaces` places them.
7. **Seats use TTS colour names**, up to 16 (3.4).

**Choices Patrick made (2026-12-15):** the eventual export target is the documented pre-2.0 save format, which 2.0 loads, revisited when 2.0 leaves beta; self-contained SVG faces for every new piece; text as data, so translation stays possible without building it now; up to 16 seats with TTS colour names.

**Sizes:** standard card sizes are `poker` 63 × 88 mm, `bridge` 57 × 89, `mini` 44 × 63 and `tarot` 70 × 120, one size per deck. Masters are drawn for 300 dpi (`TL.components.pixels`: a poker card is 744 × 1039 px); an exporter scales them down to fit TTS's 4096 px sheet guidance.

**Engine-only, never exported:** rules, bots, undo, online play, who sees what (`viewFor`), timers, campaigns and the effects phrase book. TTS is a sandbox where players move pieces by hand, so an export carries the pieces and the setup, not the rules.

**Not built:** any TTS file writer, Lua, image packing or Workshop step. That is the exporter, later.

**Open questions only a 2.0 install can answer** (a small 2.0 save and the README-CLI.md and AGENTS.md files that an unofficial toolkit says ship in the game's folder would settle them): does 2.0 change how a save stores decks, two-sided tokens, seats 11 to 16 or translations? Does batch image import make one deck or loose cards? What do the game's command-line save and image commands do? Can an outside program load a save into a running game?


### 3.9 Parts: kinds of piece every game shares

**Patrick's rule (2026-12-21):** when a game needs a new kind of component, it is built in the engine, not in that game, because a later game may use it too. Every game brought to the engine is a chance to make the engine do more. The engine supports several looks for each kind, so damage tokens can look one way in one game and another way in the next.

Built in `engine/parts.js` (`TL.parts`) and checked by `tests/parts.test.js`. `TL.parts.make(kind, options)` returns `{ components, faces }` that follow 3.8, ready to add to a game's own lists (`TL.parts.combine` puts several together and refuses two drawings with one name). The game chooses the look, colours, icon, label, size and count; it never draws these pieces itself.

| Kind | What it is | Looks |
|---|---|---|
| `token` | a flat piece with an icon and/or a label: markers, status tokens, coins, badges | disc, chip, cube, badge, tag |
| `counter` | a token that holds a number from min to max (TTS's Counter); `counter: { min, max, start }` | dial, plate |
| `track` | a board of numbered spaces in one or more tracks (Health 0–10, rounds 1–4), the start starred; `TL.parts.spaceAt` says where a value's space is | strip, ladder |
| `card` | a card with a title, an optional picture (a data: image) and lines of text: trainer cards, reference cards | portrait, plain |
| `TL.parts.back(name, …)` | a card back for a deck | framed, striped |

Options every kind takes: `look` (a name, `{ name, ...style }` to restyle it, or a drawing function for a look of the game's own), `fill`, `ink`, `edge`, `font`, `icon` (`TL.parts.icons()`), `label`, `byCopy` (copy *k* looks different, such as each player's colour) and `variants` (several pieces of one kind and look, each its own component: four status tokens, eight badges). `TL.parts.addLook(kind, name, draw)` adds a look that every game can then pick. A new kind goes in `parts.js` with at least two looks and a test.

The counts and track lengths a game asks for come from its own rules (its data), so the pieces change when the rules do.

---

## Part 4: Online play and watching, at no cost

### 4.1 Recommended: browser-to-browser play

The two browsers talk directly to each other over WebRTC, which Safari and Chrome have built in. The site stays static files on Cloudflare exactly as now.

**Inviting your brother-in-law:**
1. You tap **Invite** in the game. It makes an invite link, and you text it to him.
2. He opens it. His browser makes a reply link, and he texts it back.
3. You open his reply link, and the game connects. From then on you both just play.

Two texts per session is the price of having no server. It's clunky but it works.

**How it works.** Your device runs the game (it's the "host"). His device sends his moves; yours checks them, applies them, and sends him his own view. The move log keeps both sides in step. If the connection drops (Safari closed, screen locked too long), both sides keep their auto-save, and you reconnect with a new invite.

**Watching a playtest.** The playtester taps **Let someone watch** and chooses what the watcher sees: only what the whole table sees, or exactly what the player sees (their hand too). They text you the link; you text back the reply link; then you see their game live, read-only. You can join partway through: the watcher gets the log so far and catches up.

**Real time online** (Thrift Shop with your brother-in-law, live auctions): moves arrive in a fraction of a second, which is fine for 90-second rounds and bidding.

**What it depends on, plainly:**
- **No cost, no accounts, no hosting change.** Nothing on your Cloudflare account changes.
- **On the same Wi-Fi**, it needs nothing outside the two devices.
- **Across the internet**, each browser asks a public "STUN" server for its own internet address. Cloudflare runs one that its documentation calls free and unlimited (`stun.cloudflare.com`). I'll confirm in the pilot that it needs no sign-up.
- **Some networks block direct connections** (some phone carriers and strict work or school Wi-Fi). On those, the invite won't connect. Fixing that needs a relay server, which is in Someday (Part 7).
- **Hidden information is kept from the guest but not from the host.** The host's device holds the whole game, so someone who knows how could peek. Fine for family games and playtests.
- iPad Safari may drop the connection if the page sits in the background too long while you're texting the reply link. I'll test this in the pilot and make reconnecting quick.

### 4.2 Fallback that always works: play by link

For turn-based games, after your move the game makes a link holding the game so far (the seed and the moves, compressed). You text it; they open it, move, and text one back. It needs no connection at all, so it works on any network and needs no one online at the same time. Hidden information is in the link, so it's on the honour system. The same link works as a **replay link** for watching a game afterwards, with step and play controls.

### 4.3 What changes in the games

Nothing per game. Online play, watching, replays and play-by-link all run on the core's move log and views, so every v2 game gets them. Games with lots of players at once (Definitive Ranking, live auctions) will be best this way.

---

## Part 5: Migrating a game

1. Copy the game to `v2/games/<id>/`, then replace its scaffolding with the engine. Rules, bots, art and screens stay its own.
2. Move its tables (cards, goals, levels) into CSV where that helps you edit numbers.
3. **Parity:** run the old version's engine tests against the v2 version. Any change to a test (for example, a different function name) is listed in the game's `NOTES.md`.
4. Add the random-bot test, with undo and (for real time) random timing.
5. Bugs found in the old version are written in `NOTES.md`, not fixed in the old file.
6. Rules questions are batched into one message.
7. Add its tile to the v2 homepage, then send you the link with a short progress note.

---

## Part 6: Tests, documents, branch and merging

- `npm run test:v2`: engine and module tests plus every v2 game's tests. This is the "one command". It takes seconds, so it runs after every engine change without burning your credits. `npm test` (the deploy gate) runs it too.
- Browser checks (each game loads at iPad size without errors; two pages connect to each other for online play) use Playwright like the old games, and skip themselves where it's missing.
- **`v2/CLAUDE.md`**: the architecture, what belongs in the engine versus a game's folder, the [G]/[D]/[S] rule for adding pieces, and that any engine change must keep every game's tests passing. **Root `CLAUDE.md`**: a short section pointing to it.
- **`v2/template/` + `v2/README.md`**: copy the folder, rename it, edit its CSV and moves.
- All work is on `claude/v2-toolkit`, previewed at `https://claude-v2-toolkit-tabletop-library.patrick-blim-hockberger.workers.dev/v2/`. **Before every merge**: every old page's build output is byte-for-byte unchanged except the homepage link, every old game loads at iPad size with no errors, and `npm test` passes. I merge to `main` only after you approve.

---

## Part 7: Someday (outside this spec)

Only things that would cost money, add a server or other real complexity, or can't be built just by asking.

| Idea | What it would take | Why it's not in now |
|---|---|---|
| **One-link online play** (no reply text), works on every network, hidden information kept from everyone, game lobbies | A small game server on your existing Cloudflare Worker using Durable Objects. Cloudflare's pricing page (read Dec 2026) says the Free plan includes them: 100,000 requests a day, and going over makes requests fail rather than charging you. | Changes your hosting from static files to running code, needs config on your account, and would cost money if the account were ever on a paid plan. |
| **Relay for networks that block direct connections** | Cloudflare's TURN relay: the first 1,000 GB a month free, then $0.05 per GB, with keys set up on your account. | Setup on your account, and a possible cost. |
| **"Your turn" notifications** | A server to send them. | Needs a server. |
| **Playing with strangers, accounts, rankings** | Accounts, a server and moderation. | Cost and complexity. |
| **App Store / Google Play apps** (Blockzilla's app idea) | Developer accounts (Apple's costs a yearly fee) and app builds. | Cost. |
| **Reading cards live from Google Sheets in the page** | Sharing the sheet publicly or a Google API key. | Account setup. The sync-to-CSV script covers it without that. |

---

## Part 8: Plan

**Phase 2, pilot:** Mini Roll & Writes, OMG Babies! and **Thrift Shop**.
- Mini R&W and OMG Babies! are the two most alike games, so they shape the core fairly.
- Thrift Shop proves real time, drag and drop and landscape scaling early, which is where a "one engine" design is most likely to be wrong.
- Undo in all three. Online play and the watch link in Mini R&W (it's two-player) and Thrift Shop (real time), so you can test both with your brother-in-law.
- Then I stop for your feedback on the feel.

**Phase 3, one at a time:** One More… → Kingslayer → Stackjack → Torn Treasure (Fossil Frenzy) → Advanced Counting → This Means WAR! → Pokémon Roll! → Dig Dig BOOM!.
- DDB comes last because it's the biggest and brings the effects phrase book and personal decks into the engine. Its active branch (`claude/ddb-v2-7-1`) will have to settle first.
- Pokémon Roll! is large and still changing. Migrating it near the end means less catching up.

**Phase 4:** the modules no existing game uses yet (auction, melds, tricks, tracks, places, tiles, pick-and-pass, roles), each with tests and a guide; then the template and README.

---

## Part 9: Decisions I need from you

1. **Files outside `/v2` that must change.** Besides the homepage link, publishing `/v2` needs: `tools/build.js`, `tests/build.test.js`, `package.json` (add `test:v2`, include it in `npm test`) and a short section in the root `CLAUDE.md`. Old pages stay byte-for-byte the same, and a test proves it. OK?
2. **The build addition** (3.3): paste the engine and CSV into each published v2 page so each game stays one offline file. OK?
3. **Pilot:** Mini Roll & Writes, OMG Babies! and Thrift Shop? (Thrift Shop instead of a third similar game, to prove real time early.)
4. **Online play** as in Part 4.1, with play-by-link as the fallback: no cost, no hosting change, two texts to connect, uses Cloudflare's free public address lookup across the internet, and some networks won't connect. OK?
5. **Undo rules** (3.4): strict by default, unlimited in a Playtest mode setting, and undo can't change dice results. OK?
6. **Watchers** see table-only information by default, and the player can choose to show their own view. OK?
7. **After a game is migrated, where do new changes go?** I suggest that once you're happy with a migrated game, new work goes to the v2 version and the old one stays frozen as the reference.
