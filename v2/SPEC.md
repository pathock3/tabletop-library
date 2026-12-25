# Tabletop Library v2: audit and engine spec

Status: **building the whole engine (2026-12-21).** The engine was a layer underneath the games (state, Undo, saving, online play, piece lists). Patrick's direction on 2026-12-21: **as much of every game as possible lives in the engine**, not just pieces and drawings. That means the table you play on, the cards on it, hands, dragging cards from your hand to the table, dice that roll, how the table looks and feels, how you touch every piece, and as much of the rules as possible. Part 3 now describes that engine, and all of it gets built, not a subset ("The entire engine. Don't pick and choose.").

## Roadmap (Patrick, 2026-12-21)

1. **Finish the entire engine** (Part 3). The four v2 games and the old games are not touched while this happens.
2. **Then rebuild the four games on /v2/** (One More…, Torn Treasure, Pokémon Roll!, Dig Dig BOOM!) onto the engine, so Patrick can test how they feel and tune the engine from that.
3. **Then add other games to /v2/ one at a time.**
4. **Only once all of /v2/ feels good**, the v2 versions replace the v1 games on the main library page.

Until step 4, the v1 games stay exactly where they are on the original addresses, and v2 stays on its own address, `/v2/`.

## What exists today (read this first)

- **The global is `TL`**, not `Engine`, because several games already have their own `Engine`. So it's `TL.defineGame`, `TL.History`, `TL.attach`, and so on.
- **Built before 2026-12-21:** `engine/core.js`, `store.js`, `net.js`, `table.js`, `csv.js`, `components.js`, `parts.js`, the v2 shelf, and the build step.
- **Built 2026-12-21 (roadmap step 1):** every rules module in 3.6 (`engine/modules/`), phases, timers and default views in the core, the tabletop, the shell, computer players, sound, `TL.run` and `TL.fuzz` (3.5), the template game (Crazy Eights), the engine workbench (both in `v2/tests/samples/`, not published) and `v2/README.md`. Tests: `tests/modules.test.js`, `tests/tabletop.test.js`.
- **All 11 games of version 1 are on the engine** (`v2/games/`), with their v1 screens. Since December 25, 2026 they stand on their own: nothing in `v2/` reads version 1's files, and each game's files are the source.
- **Ready for Tabletop Simulator (3.8)** and **parts (3.9)** are built and used by the four games' piece lists.
- Rules for coding sessions are in `v2/CLAUDE.md`; each game's differences and known limits are in its `NOTES.md`.

---

The plan follows. Part 3 is the current design of the engine.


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

1. **The engine owns the whole tabletop.** The table surface, the zones on it, the cards, dice, tokens and boards, hands, dragging and tapping, animation, sound, the menu, tips, the pass-the-iPad screen, computer players, saving, Undo and online play are all engine code. A game does not draw its own screen or write its own drag and drop.
   **A game's own screen (`game.look`, `engine/look.js`, Patrick, 2026-12-21).** A game whose v1 table was designed by hand (its sizes, places, drawings and films) keeps that design: `game.look` draws the table, its front screen and its end screen, and the engine still runs the rules, computer players (at the game's own pace, `botWait`), Undo, saving, online play, sounds and its menu (reached from the game's ☰). The engine part of a look: `pauseBefore` (a computer's move held until a tap, as when a finished turn stays on the table), `hurry` (a tap finishes a computer's turn), `hold`, `cover` (the game's own hand-over card), `tips: false`, `autoMoves: false`, `endSounds: false`, `again`, `home`, `sound`, the campaign's progress on the front and end screens, an end screen that starts the next level, dock offsets (`dock: { x, y, dx, dy }`), `api.play` (a move made at once, its answer straight back), save slots on a look's front screen, a seed for its new game, moves marked `afterEnd` (Keep playing) and `sounds: false`. Several people at one screen can share one look that draws them all (`split: false`; `frame.mine` lists the seats at the screen and `api.play(mv, seat)` plays for any of them), a look can stop the game's clock while it has the game standing still (`look.paused`: its own menu or a note to read), and a game can turn the corner buttons off (`dock: false`) when its look has Undo and the menu in its own menu. Where a look is v1's own script (Pokémon Roll!, Dig Dig BOOM!), it is built from the v1 page with a listed, tested set of changes. Anything a look needs that the engine lacks is added here, never inside one game.
2. **A game is mostly data.** A game supplies its pieces (3.8, 3.9), its table layout, its setup, its moves and the few rules that are truly its own. Everything a second game could use is engine code, written once (Patrick's rule, 3.9). Every game brought to the engine is a chance to make the engine do more.
3. **Rules are shared too.** Decks, hands, discards, markets, drafting, tricks, dice pools, resources, boards, tracks, auctions, secret choices, effects, scoring, campaigns, turns and rounds are engine modules (3.6). A game's moves are short because they call them.
4. **The table is the UI.** Moves are made by touching pieces on the table: tap a pile to draw, drag a card from your hand onto the table, tap a die to keep it. The engine finds what you may do from the game's legal moves and lights up those pieces. There are no verb buttons for game actions (`docs/OWNER-PREFERENCES.md`), apart from the ones a game asks for (End turn, Roll).
5. **Engine part first, then the game** (Patrick, 2026-12-21). A new kind of piece or rule is built in the engine with several looks or options and its own tests, without waiting on any one game's details. Only then does a game use it, with the amounts its rules give.
6. **iPad in portrait first** (820 × 1180), then iPhone (402 × 874), then landscape. Cards as big as the screen allows. 44 pt buttons. Nothing advances on a timer except short animations.
7. **Ready for Tabletop Simulator** (3.8): the engine keeps its own data in TTS's terms.
8. **Same simplicity as today:** plain JavaScript, no framework, no npm packages, the published engine is one file that every game shares (3.3), and every game works offline. Rules modules have no DOM and run in Node, so the tests play them.

### 3.2 Where things live

```
v2/
  index.html              the v2 shelf: a box for each game on the engine
  CLAUDE.md               rules for coding sessions
  README.md               how to start a new game from the template
  SPEC.md                 this document
  engine/
    core.js               game definition, moves, phases, who may act, time and timers, undo snapshots, random, views
    store.js  net.js  table.js  csv.js  components.js  parts.js      (built before 2026-12-21)
    modules/              the rules modules (3.6): zones, cards, deck52, melds, decks, market, draft, tricks, dice,
                          tokens, grid, track, places, auction, secret, effects, scoring, campaign, memory, tiles, sheet, trade,
                          roles, turns, match.  No DOM: they run in the page and in Node.
    tabletop.js           the table and everything on it: zones, pieces, hands, drag and drop, animation (3.5)
    shell.js              the page around the table: the menu, new-game screen, tips, pass-the-iPad, prompts (3.5)
    bots.js  sound.js     computer players at a human pace; WebAudio sounds
    settings.js  saves.js the one Settings screen's rows and shared settings; what a game keeps, and resetting it (3.5)
    profiles.js           who is playing: each person's saves apart in every game (3.5b)
    app.js                TL.run(Game): puts all of it together for one game
    all.js                the whole engine from one tag: a page loads engine/all.js; the build points it at the one shared file (3.3)
    lang.js               TL.lang: the screen in other languages (3.5)
    testing.js            TL.fuzz: whole random games with undo, out-of-turn moves and time; TL.balance: computer vs computer
  tests/samples/          not published: crazy-eights (a small complete game built only from the engine, the template for a new one) and the workbench
  games/<id>/             one game
  tests/                  engine and module tests, the build test, the "every v2 game" runner
```

### 3.3 The build: one engine file, shared by every page (Patrick, 2026-12-25)

The v2 section is one app that holds every game, so the engine is **published once**. (Until 2026-12-25 the build pasted it into each page: 0.55 MB, eleven times.) In the repo a page still points at the engine and at its own scripts one by one. Published:

| File | What it holds | How a browser keeps it |
|---|---|---|
| `v2/games/<id>/index.html` | the page's own few lines, its icons, its sheets, and the save-sync and offline scripts | asks every time whether it has changed (`no-cache`) |
| `v2/files/engine-<fingerprint>.js` | the whole engine, in `all.js`'s order | for good (`immutable`, one year) |
| `v2/files/<id>-<fingerprint>.js` | that game's own scripts, in the page's order | for good |

Why this way:

1. **The name is a fingerprint of the contents.** A file never changes under its name, so it can be kept for good, and a page always gets exactly the engine it was built with. There is no "latest engine" address that a page and its engine could disagree about.
2. **One engine file**, not forty small ones and not a trimmed engine for each game: every game reuses the same download, and opening a second game downloads no engine at all.
3. **A file for each game too.** The page has to name the engine, so an engine change changes every page. With the game's own scripts (up to 1.6 MB) in a file of their own, an engine change costs a device one engine and some small pages, not every game again; and a game change costs that game only.
4. **Plain script tags, in order**, as in the source page: each script still finds the ones before it. (A joined file is one script, so none of its parts may start with a file-wide `'use strict'`; the build refuses it.)
5. **Old files are not kept on the site.** A page that is open has loaded everything it needs; a saved page has its files saved with it (below); and a page that asks for a file in the seconds of a deploy when the two do not match opens itself again (`engine/offline/retry.js`), after which it says so with a button. The Worker answers a missing file with `no-store`, because the cache rule for `v2/files/` would otherwise have a browser remember "not found" for a year.

**Offline (`engine/offline/sw.js`).** A page is saved only after the files it names, and only if they are that version's files. Each version is saved whole into its own cache before it takes over, so an update that stops halfway, a slow connection or a deploy in the middle of an update leaves the last complete copy in charge. Online, a new page waits for its new files, and the saved copy opens if they do not all arrive within 4 seconds. The engine is saved while any game is. **Only the v2 games are for offline play** (Patrick, 2026-12-25); the original games are never saved.

**A game on its own.** `node tools/build.js --single <id> <file.html>` makes one v2 game as a single file with everything pasted in, for the day a game is split off. It is not published.

A test proves **every old page comes out of the build byte for byte as before**.

Ideas, not done: shrinking the engine (removing comments and spaces) needs a build tool from npm, which this project avoids, and the host already compresses it to about 165 KB; the save-sync and offline scripts (16 KB on each page) could become a shared file too, which would save little.

### 3.4 The core (every game)

```js
const Game = TL.defineGame({
  id: 'sample', title: 'Sample', version: 1,
  seats: { min: 2, max: 4, teams: false },
  components, faces, layout,                              // the pieces and the table (3.8, 3.9)
  setup(opts, ctx) { return { …initial state… } },        // ctx.random is seeded; its position lives in the state
  phases: { draw: { moves: ['draw'] }, play: { moves: ['play', 'pass'] } },
  moves: {
    draw(s, args, ctx) { TL.cards.draw(s, 'draw', 'hand@' + ctx.seat) },   // return nothing if it worked, or a reason if not allowed
    bid: { run(s, { amount }, ctx) { … }, anytime: true },                  // may be made out of turn
  },
  active(s) { return [s.turn] },                          // who may act now: one seat, several, or everyone
  viewFor(s, seat) { … },                                 // what one seat (or a watcher, seat -1) may see
  legalMoves(s, seat) { … },                              // each with a ui hint, so the table knows what to light up (3.5)
  timers: { shotClock: { onExpire(s, ctx) { … } } },      // optional
  bots: { easy, medium, hard },                           // optional: the game's own computer players
  help, tips,                                             // How to play, and first-time tips
  isOver(s) { … }, result(s) { … },
});
```

**Moves.** Small named functions, as in boardgame.io. Each move is all-or-nothing: if it's refused halfway, the state goes back as it was. **Phases** list which moves are allowed (`s.phase`), so games stop repeating "wrong phase" checks. **[G]**

**Who may act.** `active(s)` returns one seat (normal turns), several (simultaneous choices), or everyone (real time). Moves marked `anytime` can be made out of turn: Bang!, vetoes, counters, live bids, swaps. **Response windows** (`TL.turns.openWindow`): after a move, a game can open a window ("anyone may veto"), which closes when everyone has passed or its timer runs out. **[G]** Kingslayer **[D]** Rummy Remix, PIVOT, Definitive Ranking, Shadow Academy, Egyptian Dice.

**Randomness.** Seeded, stored in the state **[G, all 11]**. Same seed and same moves give the same game, so saves, replays, bug reports, undo and online play all fall out of it.

**Time and real time.** **[G]** Thrift Shop, Advanced Counting **[D]** Space Jam, Flip Wizard, Triathlon, Treasures of Time, GLADIATORS
- The engine never reads the clock. The app passes time in (`TL.advance(Game, s, ms)`), and every move sees `ctx.now`.
- Deadlines live in the state (`TL.setTimer(s, name, ms)`). When time passes a deadline, the game's `onExpire` runs as if it were a move.
- Bots in real time get think-times by difficulty, run by the bot driver. Opening the menu pauses the clock in a local game.
- Because time is just another input, the fuzz tests run real-time games at full speed, and a recorded game replays exactly.

**Undo.** **[G]** This Means WAR!, DDB, extended to every game. Snapshots before each move, so games don't write undo code. Undo can't fish for a better roll (the random position is in the snapshot). **Fair play** (default): take back your own actions in your own turn while nobody else has acted and nothing hidden was shown. **Playtest mode**: unlimited undo and redo. Online, the other device follows (`table.js`). A game whose computer players act on their own clocks keeps an Undo of its own (`undo: { move, why, fairText, playtestText }`): the step back is the game's own move, so it takes back one player's step and leaves the computer players' (Dig Dig BOOM!); online, a guest's Undo is done on the host for the guest's seat.

**Views and secrets.** `viewFor(s, seat)` gives each seat only what it may see **[G]**. Seat -1 is a watcher, who sees only public information. Cards in zones that are face down or owned by another seat are hidden by the zones module's `TL.zones.view` by default, so most games need no `viewFor` of their own.

**Move log.** Every move is logged with its seat and time. It drives auto-save, undo, replays, watch links, online play and bug reports ("seed 1234, these 17 moves").

**Seats, teams, co-op, solo.** Seats are humans on this device, humans on other devices, or bots. Teams share a score or health (`seats.teams`) **[D]** Shadow Academy 2v2. Co-op games play against the game itself **[D]** Deck Quest. One person can control two seats. Solo games are one seat. Player elimination (`TL.turns.eliminate`) **[D]** GLADIATORS. **Up to 16 seats**, each named by a Tabletop Simulator player colour (`TL.SEAT_COLOURS`).

**Matches.** Several games or hands with running scores, best-of series, circuits with multipliers, a handicap for the last winner, and turn order set by standings (`TL.match`) **[D]** Rummy Remix, Triathlon, Blockzilla, Flip Wizard, Space Jam, **[G]** One More.

### 3.5 The tabletop: what you see and touch

This is the part Patrick asked for most directly: the table itself, its pieces and how they feel. It is engine code, the same for every game; a game chooses a theme and a layout.

**The table (`tabletop.js`).**
- **A surface** that fills the screen: felt, wood, sand, slate or night (`theme`), or a game's own background. Locked page: no scrolling, no rubber-banding, clear of the status bar.
- **Zones** come from the game's layout (3.8): pile, hand, row, area, grid, track, tray (dice) and bag. Each zone is owned by the table or by a seat. The table places them on screen by **region**: your own zones at the bottom, the other seats' zones across the top, the shared table in the middle, and a side strip for small things. Regions grow to fill the screen with no dead space (OWNER-PREFERENCES), and pieces scale to the space they get.
- **Your hand** runs off the bottom edge in a fan, cards as big as the screen allows, the same size as cards on the table. Many cards overlap more tightly; the one under your finger lifts.
- **Piles** are card-sized, show their count, and look like a stack. Drawing animates: the card flies out face down, then flips.
- **Cards** are drawn from the game's own face drawings (3.8), so the screen and a Tabletop Simulator export show the same art. Face-down cards show their back. Press and hold any card to see it full size.
- **Dice** roll with a tumble and settle on their result. Kept dice move aside; locked dice dim. Custom faces come from the die's drawings.
- **Tokens** stack, with the count on the stack. Counters show their number; track markers sit on their space. A track's markers stand on a space in the order the view lists them (a leaderboard's spots, best first), a marker may have a second look (`'2:ring'`: seat 2's other marker, drawn as a ring), a space may carry a note (♛), and a legend under the track says who each marker is, players who are not seats included (computer opponents inside a game). A scoreboard row (`TL.scoring.summary`) may name such a player too. A zone in the view may give its own label (`Mine · 12`).
- **Boards and grids**: square and hex grids, tracks and named places are drawn from the board's component, with pieces on their cells.
- **Animation with meaning**: every piece that changes zone glides from where it was to where it is now; cards flip; dice tumble; a gain pulses. Short, smooth, and never something the player waits for.
- **Learn by playing** (`game.tutorial = { seed, players, steps: [{ say, move, args }], done }`): the new-game screen offers a guided first game. A coach says one step at a time; a step with a move lets only that move be made and the table pulses what to touch, a step of words waits for Next, the computers play their own turns, and Stop the lesson lets the game go on freely.
- **What a piece can do**: press and hold a piece to see it big with a button for each of its moves (move it to each place it may go, tap it, turn it); with no moves it shows big until you let go.
- **Accessibility**: everything that may be touched is a named button to VoiceOver and to a keyboard (Enter or Space taps it); zones say what they are and how many pieces they hold; the banner is read out when it changes; each seat has a shape as well as a colour (on its dot, its marks and the new-game screen); the menu has Text size (Normal, Large, Largest); motion stays short when the device asks for less.
- **Other languages** (`engine/lang.js`): the engine writes English and `TL.lang` swaps the words on the screen as they appear, so the shell, the table and a game's own words (`game.strings = { es: { … } }`) change together; phrases keep their names ("Turno de Ana"). The engine's own words come in Spanish, French and German; the menu's Language follows the device unless set. Card drawings are pictures: a game's drawings may read `TL.lang.code` to draw their words in the chosen language, and the table redraws them when it changes.
- **Box art** (`TL.parts.boxArt`): a game with no art of its own gets a box made from itself, its title, tagline and player count over a fan of its own cards on its theme's colours, on the new-game screen and as the picture of a Tabletop Simulator save.
- **Fast drawing**: each region of the table is built off-screen and compared with what is showing; an unchanged region is left alone and unchanged pieces keep their elements, so a move redraws only what it touched. Each drawing is made into a short blob address once, so the browser decodes it once and the change check compares short strings, which keeps a zone of a hundred cards quick.
- **Face to face**: when two to four people share one iPad, the new-game screen offers each their own side of the screen (two halves, or four quarters for three or four), the far side turned to face them. Everyone sees their own hand and can act at the same moment, so there are no pass-the-iPad covers; real-time games work this way too. The far side has its own menu button, menus and questions open facing whoever asked, and the end screen shows to both sides. Online, a device's own seats share its screen the same way. `game.faceToFace = false` turns it off; `'always'` makes it the only way for people sharing one iPad (Dig Dig BOOM!'s two-player game).
- **Seats**: each seat's area shows its colour and name, whose turn it is, and its score or resources, without a "You are Blue" label.

**Touching pieces.** The game's legal moves carry a small `ui` hint, and the table turns them into touch:
- `{ tap: pieceOrZone }`: tap it (draw from a pile, keep a die, pick a card in a market).
- `{ drag: piece, to: zone }`: drag it there. **Every drag has a tap alternative**: tap the piece to pick it up, then tap where it goes. The pieces and zones you may use light up; the rest stay calm.
- `{ button: 'End turn' }`: a big button in the area it belongs to, only for the few actions that have no piece (End turn, Roll, Stop).
- `{ choose: [...] }`: pick from a small numbered pop-up (a card's two options), shown on the table, not as a modal for ordinary actions.
- `confirm: true`: risky moves ask for a second tap instead of a dialog.
Taps register instantly. While it's someone else's turn, or a computer is thinking, your touches do nothing and the table says whose turn it is.

**The page around it (`shell.js`).**
- **The new-game screen**: the game's title art, players (people and computers, each computer Easy, Medium or Hard), "Teach me how to play", and Continue when a game is saved.
  A game can add setup choices (`game.options`), and campaign screens from `game.campaign`: the level list or a level map (`map` SVG with each level's spot), locks, stars and best results, and Records. `game.campaignResult(state)` says what a finished game earned; the end screen shows what is new (a level beaten, a record, a level now open) as badges that pop in with a fanfare. A level's `story = { before, after, art }` shows pages of story before it starts and once it is beaten.
- **One in-game menu**: How to play, Settings, new game, online play and watching (from `table.js`), back to the library, the build stamp.
- **First-time tips**: short one-time notes on the right, shown once per device the first time something comes up, and all of them again with "Teach me how to play".
- **Pass-the-iPad screen** when the next person differs from the last one who saw the screen and the game has hidden information. For secret choices on one device, each seat chooses behind its own cover, then everything is revealed.
- **Prompts**: typed answers (Definitive Ranking), numbers, and pick-one lists, for the moves that need them.
- **A timer display** for games with timers. **Landscape stage scaling** for games designed for landscape.
- **Toasts** for short news ("Red draws 2"), and the end screen with the result and Play again.

**One Settings screen (`settings.js`, Patrick, 2026-12-25).** "If we're making a new setting for a game, if it makes sense, make it part of the engine rather than adding settings for each specific game." Every game opens the same screen from its own Settings button. Sound, animation (Normal, Fast, Off), text size and language are kept once for every v2 game, on every synced device; until one is changed, they come from what the games had kept one by one. Prompts, first-time tips and "Show every tip again" are standard rows whose value stays with the game. Each game puts its rows, shared and its own, in the order that suits it. A game with no sounds shows no Sound row.

**Reset game data (`saves.js`, Patrick, 2026-12-25).** The last row of Settings, for the game you are in. Every part of what it keeps is listed in plain words with a checkbox, all ticked, so one tap resets the whole game; unticking keeps a part (a game with one part shows no checkboxes). Parts that make no sense apart go together (Torn Treasure's campaign and its game in progress; Advanced Counting's profiles and their scores). Keep my data is the big button. The page then opens again as new, and the old page cannot write its game back.
- Never touched: other games, the shared settings, the sync code, and the version 1 games' saves. Version 1's progress, copied over once on a first visit, is not copied again after a reset.
- Synced devices: the reset leaves a mark, `tl2-reset:<game>` = { name or name*: when }, merged and never replaced. The other devices delete the same things, and the server refuses a save from a device that had not heard of the reset, whatever its clock says. A game open there stops with a notice. The last synced copy can be restored until something new is saved over it.
- Online with others: a host's reset ends the game for everyone; a guest leaves it first.
- Idea, not done: one reset for every game at once.

**Computer players (`bots.js`).** Play at a human pace in turn-based games, with think-times in real time, and pause while a menu or a cover is open. Easy, Medium and Hard: a game's own bots plug in by difficulty; without them, the engine's bots play (random legal moves for Easy, and for Medium and Hard a one-move look-ahead on the game's `score(s, seat)` when the game gives one).

**Sound (`sound.js`).** WebAudio sounds made in code: tap, draw, flip, shuffle, place, roll, coin, win, lose, error; one setting turns them off.

**Running a game (`app.js`).** `TL.run(Game, { root, theme, title })` is the whole page: the new-game screen, the table, the menu, bots, timers, auto-save after every move (`TL.store`, resumed on load), and Undo, online play and watching through `TL.attach` (`table.js`), so a game built on the engine gets all of them by being defined.

**`store.js`: saving** **[G]** Keys are prefixed `tl2-<game id>-` (each profile's apart, 3.5b), so v2 never touches an old game's saves. A save from a different game version is set aside with a quiet note.

**`csv.js`: data you edit in a spreadsheet** **[G]** One CSV per table, columns found by header name, typed once, with loud errors that name the row and column. Sheets of pieces need id, deck, count, name and back.

**Sheets into the page.** A game's page names each sheet with a `text/csv` script tag (`id="cards" src="cards.csv"`); the build pastes the file in, and `TL.csv.sheet('cards', 'v2/games/<id>/cards.csv')` reads it in the page and in Node alike. `node v2/tools/sheet-pull.js <game id>` brings each tab named in the folder's `sheets.json` in from Google Sheets (a tab published to the web as CSV, so no account or key), reads it first so a broken sheet stops there, and says what changed by id (`TL.csv.diff`). The workbench's market cards come from `v2/tests/samples/workbench/market.csv` this way. To try an edit without a rebuild, a page that also pastes in its `sheets.json` gets **Reload the sheets from Google Sheets** in the menu: each published tab is fetched again and this device uses it until **Use the sheets built into the page**.

**Test harness (`testing.js`).** `TL.fuzz(Game, { seeds: 200, seats: [2, 3, 4] })` plays complete games with random legal moves, random undos, random out-of-turn moves and random time for real-time games. It fails on any error, on a refused legal move, on an illegal state the game declares (`check`), on a view that shows a seat something hidden, or on a game that never ends.

**Balance tester.** `TL.balance(Game, { games, seats, levels: ['hard', 'easy'] })` plays computer against computer (levels shift a seat each game) and reports wins by seat, wins by level, ties, game length and games that never end; `node v2/tools/balance.js <game id | crazy-eights> --seats 3` prints the same report. It answers "does going first win too often?" and "does the Hard computer really play better?" without anyone playing. It also says which kinds of piece the winner held at the end most and least often, and `TL.balanceSweep` (`--option coins --values 2,3,5`) runs it once for each value of a setup choice to compare them.

**One table, a camera (`engine/camera.js`, Patrick, 2026-12-22).** A game with several screens (Dig Dig BOOM!'s Mine, Booster Deck and Leaderboard; Pokémon Roll!'s map and its battles) is one table, and moving between screens is the camera moving over it, never a hard cut. Patrick: "it can be panning across a table. But you can also have a hierarchy. A map, dive into it, come back out of it."

*How it is built, and why (the choice, December 22).* Two ways were weighed.
1. One big world on the page, every screen drawn at once in its place, and the viewport moved over it with one transform (as a canvas engine or Tabletopia's 3D table does). Rejected for these games: the v1 screens are drawn for the screen they are on (their sizes come from the window, and some parts are fixed to it), so drawing them all at once would change Patrick's layouts; every screen would stay drawn and updated all the time; and iPad Safari keeps a compositing layer for each one whether it is in view or not, so a few screen-sized layers at retina size use hundreds of megabytes and can crash the page while they move (WebKit's layer behaviour, documented by web developers who hit it). Input would also have to map every touch through the world's transform.
2. The browser's View Transitions API. Not used as the base: same-document transitions need Safari 18 or later (iPads that cannot update would get cuts), they block taps on the whole page while they play, one runs at a time (two players' seats move on their own), and nested groups are Chrome-only.
Chosen: **places on a table map, one live screen, the camera moving between them.** The table is a map of named places in table units (one unit is one screen), the same idea as the named zones and layout of 3.8, so it stays TTS-friendly data: `{ dig: { x: 0, y: 0 }, prep: { x: 1, y: 0 }, board: { x: 0, y: -1 } }`. Only the place in view is drawn, exactly as its v1 screen draws it, at v1's sizes and positions (a place's view is its v1 screen, untouched). When the place changes, the camera keeps a frozen copy of the screen it leaves (inert, its animations held at their ends, never touched), the live screen draws the new place at once, and the two move together for about half a second with transforms and opacity only (the compositor's work, no layout), over a strip of the table's own surface that moves with them, so it reads as one table. Then the copy is gone and the live screen has no transform left: no layers stay behind, and the screen is exactly v1's again. Taps are never blocked: the live screen takes them while it moves, at their real places (the browser maps touches through the moving transform itself). Two screens on one iPad (two players) each have their own camera.

*Nesting.* A place can sit inside another (`battle: { in: 'map' }`): it is a space of its own, and the camera dives into it, zooming from the spot on the parent where it is (the element that was tapped, or a point the game gives), and comes back out of it by zooming back to the same spot, so you see where you were. The camera remembers that spot for each place it dived into, and a look can keep a note per place (`cam.memo(place, value)`), so coming back finds the parent as it was (its scroll, what was selected). Places that are side by side pan; a place deeper or shallower dives or surfaces; a game can name the move for any pair.

*The moves.* `pan` (by the places' positions on the table, one screen at most even when they are further apart, so the direction tells you where you are), `dive` and `surface` (zoom in and out of a nested place, from and to its spot), `zoom` (out to a wider view and back, at the same level), `wipe` (the old screen swept away), `thump` (the new screen drops onto the table with a small shake), `wipe-thump` (the old swept away, then the new thumps down), `fade` and `cut`. With reduced motion every move is a short fade (the movement carries no information the screen does not already show); the animation speed setting scales them, and speed 0 cuts.

*Also on the table (Patrick's ideas, December 22).* While you play together online a small sign at the top of the table says who is connected and opens the online menu (for every game, the ones with no corner buttons too). A look's end screen can offer the whole game again (`api.replay(done)`: the engine's replay, playing at once, with Back to the end).

*The API.* `const cam = api.camera(viewElement, { places, moves(from, to), surface })` in a look; `cam.before(place, opts)` just before the screen draws (with the place it is about to show; `opts.at` an element or rect it came from), `cam.after(place)` just after; `cam.memo(place, value)`. The front screen and the table are places too: Continue or a new game moves from the front (above the table) down to the table, and Main menu moves back up; a look's front screen can ask for a dive instead (`{ action, camera: { how: 'dive', at: rect } }`).

**Motion on a screen that redraws itself (`engine/motion.js`, Patrick, 2026-12-24).** A look that rebuilds its screen (the v1 screens do, with innerHTML) would show a computer player's card simply appearing. Patrick: computer players "can decide instantly, but then animate it in a way that makes it clear to the player what happened." `TL.motion.snap(root)` notes where every piece with a `data-key` is just before the screen draws; `TL.motion.play(root, before, { from })` just after glides each piece from where it was and flies a new one in from where it came from (`from(el)`: its deck, the market), landing with a short glow (`tl-moved`, or the game's own class). Transforms only; taps go through; reduced motion gives the glow alone. Any game's look can use it.

**A character's reaction (`engine/say.js`, Patrick, 2026-12-24).** "Just an unobtrusive short reaction message that pops up and doesn't even need to be dismissed." `TL.say(root, text, { who, face, colour, at, ms })`: a small speech bubble at the top (or bottom) of the screen that fades away by itself after about 2.6 seconds, never takes a tap, and is replaced by a newer line. Torn Treasure's opponents use it when someone digs a map.

**Online seats, for every game (Patrick, 2026-12-24: "Ensure you are adding this to the engine, not building for each game").** The host can hand any computer player's seat to a friend and take it back (Menu → online play). A game whose computer players are the engine's own needs nothing: the seat just changes hands. A game whose computer players live in its own old rules gives `handOver(s, seat, person)` (the engine's move `_seat`), and can name its seats once dealt (`seatNames(s)`). A look with its own pass-the-iPad covers reads `frame.own`: online, the one seat this device is for; it then sees as that seat and drops its covers.

### 3.5b Profiles and saves (Patrick, 2026-12-25)

"The game should support profiles at the library level. So separate save profiles. You can name them. … Some, like Pokémon Roll, should support probably unlimited save files, continuing, deleting them. Some just support one in progress game. No need for profiles within games."

**What belongs to what.** A *profile* is a person: every game's saves, campaigns, records, Pokédex, tips and choices are kept apart for each. A *save* is one game being played: its state, moves and log. A *device* keeps what is about the device: sound, animation, text size and language (`tl2-settings`), the name given to friends online (`tl2-name`), and which profile is playing now.

**Where a profile's things live.** Every entry is a localStorage entry, as before. The first profile, `main`, keeps the names every save already had, `tl2-<game>-<name>`: nothing is moved, so nothing can be lost, an older page still open goes on working, and going back is only going back to older code. Any other profile's are `tl2-@<profile>-<game>-<name>`. `TL.profiles.space(game)` is the middle part (`stackjack` or `@k3f9x2ab-stackjack`), and everything that touches a game's entries goes through it: `TL.store(game)` (its `prefix`, which a look builds its own names from; a test refuses a name written out in a game's code), `TL.saves` (parts, resets, marks). The version 1 games' entries are in none of these spaces.
- `tl2-@<profile>-profile` = `{ name, made }` is the profile itself: it exists while that entry does. `main` needs none until it is named ("Player 1"), so two devices that never named theirs cannot overwrite a name with a default.
- `tl-sync-who` is the profile playing on this device. (Names starting `tl-sync` are never synced, by any version of the sync script.)
- A page belongs to the profile it was opened with until it closes, whatever another tab switches to; a page brought back by the Back button after a switch opens itself again.
- Version 1's progress comes along once to `main` only. A new profile starts empty.

**The shelf** (`engine/offline/profiles-shelf.js`, pasted into /v2/ by the build). A button by the Menu shows who is playing, and the Menu has the same as a row. It opens the list: tap a name to play as them; rename; delete; add. Nobody is asked who they are when the library opens, so one person alone never taps anything. In a game, Settings says whose saves these are, and a game opened while there are two or more profiles says so for a moment. A name is 1 to 20 letters, and two the same are refused (syncing can still bring two; each says what it has saved, so they can be told apart). Deleting names what goes and asks; the last profile cannot be deleted.

**Deleting a profile, and resets.** Both leave the same kind of mark, `tl2-reset:<space>` = `{ "<name or name*>": when }`; a deleted profile's is `tl2-reset:@<profile>`, which covers everything of it in every game, its own entry too. So the sync rules made for resets do it all: other devices delete the same things, a device that had not heard cannot bring them back, and a game open there stops with a notice. `main` is not one space but one per game, so deleting it marks each game and `@main`. A game that an old page goes on writing into a deleted `main` afterwards brings it back with only that in it, rather than hiding a save. Reset game data is for the profile playing now.

**One game or many** (`game.saves`).
- `'one'` (the default): the game in progress is the entry `game`; a new game replaces it.
- `'many'`: each save is a file of its own, `file:<id>:save`, with the name a person gave it in `file:<id>:name`. The id comes from the game's own (when it was dealt and its seed). There is no limit but the device's space. `engine/files.js` lists, names and deletes them (a deleted file leaves a mark, `file:<id>:*`); `game.saveInfo(state, players)` gives `{ title, note, picture }` for the list the engine draws, and a look can draw its own from `ctx.files`. Two devices playing two files never touch each other's.
- Both: a save carries when it was last played (`at`), and Continue picks up the latest.
- A guest's screen online keeps the host's game under `visit`, never over a save of their own, so closing the page in the middle costs nothing.
- This replaced save slots (`game.slots`) and profiles inside a game (`campaign.profiles`).

**Space.** Safari gives a site about 5 MB. A whole Pokémon Roll! campaign was 230 KB, 220 of them the moves and the log behind Undo, replay and bug reports. `engine/pack.js` packs those as they pile up (`save.past`, a block for every few hundred moves; the newest stay as they are), which brings it to about 50 KB: around a hundred whole campaigns. Saving, syncing and each online message get smaller by the same. So localStorage still fits, and stays: it is written at once, before a page can be closed, and syncing and Undo follow it. IndexedDB holds more but answers later, and Safari clears both together. When a save cannot be written, the game says so in plain words, once per visit, and what was saved before is still there.

**Moving what was there** (runs whenever a page opens; each step can be cut short and done again).
- *Pokémon Roll!'s five slots* become files, on first opening it. The old entries (`game`, `slot`, `slot:n`) stay for 60 days as the way back, and `files-from` notes which text was taken from each. If an older page still open plays on, its entry no longer matches the note and the file is brought up to date (only ever forward: more moves). A file deleted since is not made again.
- *Advanced Counting's own profiles* (`profiles.js`, so the shelf shows them at once): its first is `main`, giving it its name if `main` has none; each other becomes a library profile, or joins one of the same name, with its best results (`look-records`). Empty ones that were never named are left out. The id is made from the old one and the name, so two synced devices make the same profile. The old entry stays, and `look-profiles-from` notes what was taken; more play on an older page is merged in (best results only get better), unless those scores were reset.
- What a move makes is written as *old news* (`tl-sync-old`): syncing sends it with the time 1, so a device that updates later can never put its older copy over what someone has played since.

**Syncing.** One code covers every profile on a device; which one is playing is each device's own. Each profile, file and name is an entry of its own, so the newest wins for each and nothing else is touched.
- Linking a device that has saves asks whether they are the same person's. If they are, it is as before (the synced ones win, this device's are kept as the earlier save). If not, this device's saves become a profile of their own first, so both people keep everything.
- Inside a game only that game's own entries wait for a reload; another person's game, or another game, is put in place at once with no notice.
- The server's limits stand (900 KB a save, 8 MB a code). A code that is full drops the oldest *earlier saves* first instead of refusing everything. Codes and saves made before stay valid; the only change to the rules is that a mark on a whole profile counts beside a game's own.

### 3.6 Rules modules

Each module is plain functions over plain state, so it saves, copies, undoes and goes online for free. They take their pieces from the game's component list (3.8): the state holds copy ids (`mine-dig#2`), never pictures, and piles, hands and markets are the named zones of the game's layout. **The zones module is the shared floor**: every piece in the game is in exactly one zone, and the tabletop draws the zones, so anything a module does shows on the table without the game drawing it.

| Module (`TL.…`) | What it does | Why |
|---|---|---|
| **zones** | every piece's place: zones from the layout, per-seat zones (`hand@2`), move, top, find, face up or down per piece, who may see what (the default `viewFor`) | the floor every other module stands on |
| **turns** | turn order (clockwise, reversed, by standings), rounds, phases and steps, response windows, passing, elimination, teams, "everyone gets one more turn" | [G] all [D] Capital, PIVOT, Triathlon, GLADIATORS |
| **cards** | draw, deal, discard, reshuffle the discard when the deck runs out, trash, move, flip, peek at the top, search, hand limits | [G] One More, Kingslayer, Stackjack, OMG Babies, Pokémon, DDB |
| **deck52** (standard deck) | 52 cards with jokers, several decks shuffled together, suits/colours/ranks, ace high or low, with face drawings | [G] Stackjack [D] Rummy Remix, PIVOT |
| **melds** | sets and runs, same suit or colour, aces high or low, wilds, finding melds in a hand | [D] Rummy Remix, PIVOT [S] rummy family |
| **decks** (personal decks) | each seat's draw, discard and trash; draw up to five; clean up; gain; build a deck before play within limits | [G] DDB [D] Shadow Academy, Deck Quest, Triathlon, GLADIATORS, Treasures of Time, Wizard Duel |
| **market** | face-up rows refilled from decks, tiers, prices, private markets per seat, a discount bin | [G] Stackjack, DDB [D] Capital, Shadow Academy, Deck Quest, Wizard Duel, Egyptian Dice |
| **draft** | draw N keep 1, pick-and-pass | [G] Stackjack [D] Triathlon, Space Jam, Dice Heroes |
| **tricks** | play to a trick, follow suit, trumps, compare, winner leads | [D] GLADIATORS [S] trick-taking |
| **dice** | roll a pool, custom faces, keep and reroll (Yahtzee style), shared rerolls, dice that lock, patterns (n of a kind, straights, sums, counts), dice drawn from a bag, a die as a card that maps faces to effects | [G] Mini R&W, OMG Babies, Pokémon, Fossil, DDB [D] Survivor, Mountaineering, Wizard Duel, Dice Heroes, Egyptian Dice, Space Jam |
| **tokens** | resource pools by seat and type, pay and gain, conversion rates, shared pools, once-per-game tokens, supply limits | [G] Thrift Shop, Pokémon, DDB [D] Shadow Academy, Wizard Duel, Triathlon, Definitive Ranking, PIVOT |
| **grid** | square and hex grids, neighbours, distance, lines, paths, movement range, pushing, blocked or destroyed cells, connected areas and their sizes; fog (`fog: true` on a zone: covered cells hide what stands on them from each seat until `TL.zones.reveal`); big boards (`zoom: true`) sit in a window you pinch to zoom and drag to look around, with + − and Fit | [G] This Means WAR!, Fossil [D] Blockzilla, Dino Snacks, Wizard Duel, Dice Heroes, Flip Wizard |
| **track** | numbered tracks and paths with spaces, checkpoints, laps and legs, score tracks with caps | [G] DDB [D] Mountaineering, Triathlon [S] race games |
| **places** | named spaces that pieces or workers occupy, with limits; majorities for area control | [S] worker placement, area control |
| **auction** | live open bidding, once-around, sealed bids, ties, pay with up to N cards, an auction queue | [D] Treasures of Time, GLADIATORS [S] auctions |
| **secret** | everyone picks in secret, then reveal together; votes and their tally | [G] Mini R&W [D] Space Jam, Dice Heroes [S] voting |
| **effects** | card text to effects through a phrase book; triggers (start of turn, on buy, on reveal, during another player's turn); lasting modifiers and statuses that count down | [G] DDB, Pokémon [D] Shadow Academy, Capital, Deck Quest, Wizard Duel, Dice Heroes |
| **scoring** | sets (best N per set, drop the lowest), majorities, tiebreak chains, ranking, end triggers; `summary` puts a round or final scoreboard on the table (each seat's lines and total, best first, `low` for penalty scores; the end screen shows it too); `record`/`totals` keep a running scoreboard the menu's Scores shows | [G] Stackjack, Thrift Shop, OMG Babies [D] Treasures of Time, PIVOT, Blockzilla, Capital |
| **campaign** | progress kept between sessions: unlocks, levels and ladders, a deck carried from act to act, story cards; levels that open in order or by `needs`, `apply(result)` for what a game earned (beaten, unlocks, records), profiles so each person on a shared iPad keeps their own progress | [G] Fossil, Pokémon, DDB [D] Deck Quest, Dice Heroes, Space Jam, Pharaoh, Triathlon |
| **sheet** | roll-and-write score sheets: each seat's copy of sections of boxes to cross, circle or write a number in; left-to-right and next-box-only rules; closed rows; hidden copies; the table draws a seat's sheet from a zone with `sheet` | [D] roll-and-write designs, Pokémon Roll! score pads |
| **trade** | offers between players: tokens and pieces each way, to one seat or everyone; counter, accept (both sides must still hold what they promised), decline, withdraw; the table shows offers with their buttons, an offer builder (`ui.trade`) and a Counter button that opens it with the terms turned round (`ui.trade.counter`); worth (`game.tradeValue` or `tokenValue`), gain and offer ideas, so computers make offers they gain from and answer by worth; a timed trading window (`TL.trade.window`, timer `trade`) | [D] trading and negotiation designs |
| **memory** | face-down grids, private peeks, flip and match, a memorise phase | [G] Fossil, Advanced Counting [D] Monster Hunting, Dino Snacks, Flip Wizard |
| **tiles** | tiles with edges that must match, rotation, placing on square or hex grids; turning a tile (or any piece, such as a card turned sideways) before it is placed, with a turn button on the piece (`ui.turn`) | [S] tile placement |
| **roles** | asymmetric player powers, hidden roles, reveals | [G] This Means WAR!, Kingslayer [D] Dino Snacks, Egyptian Dice |
| **match** | several games in a row: running scores, best-of, circuits with multipliers, handicaps | [G] One More [D] Rummy Remix, Triathlon, Blockzilla, Flip Wizard |

Not added, as too specific to be standard: polyomino puzzles, rondels, legacy stickers, programming-style movement. Easy to add later when a design needs them, under the engine-first rule.

### 3.7 Libraries

**None.** Everything above, including online play (Part 4), uses only what Safari and Chrome already have built in.

### 3.8 Ready for Tabletop Simulator

Patrick wants the engine as easy as possible to bring into **Tabletop Simulator 2.0**, and on 2026-12-21 left the interoperability choices to me ("as strong as possible, following best practices"). **The engine keeps its own data, in the terms TTS uses, and TTS files are made only at export time.** The research is in the Claude Doc "Engine design for Tabletop Simulator 2.0". Built in `engine/components.js`, `engine/csv.js` and `core.js`, checked by `tests/components.test.js`. The four pilot games declare their pieces in `games/<id>/pieces.js`; `tools/pieces-csv.js <id>` rewrites a game's `pieces.csv` after its cards change.

**Where TTS 2.0 stands (read 2026-12-21):** 2.0 (v20.0) left beta on 2026-12-15; the latest patch is v20.0.7 (2026-12-19), and the old v14.2.2 stays available as a Steam branch. A 2026-12-16 patch added an in-game **Sheet Builder** that combines card images into a sheet, beside the batch import of up to 512 images. Custom tokens take a front and a back image. A community tool found that 2.0 saves can carry a new "LuaProject" block for scripts, and a `tts` command-line tool that reads chat, logs and scripts from a running game; Berserk has documented neither. The official save-format page still describes only the classic format.

**The seven rules:**
1. **Every game lists its physical pieces** (`components` in `defineGame`): each card, die, token, tile, board and piece type, with a fixed id, a count, a real size in millimetres, and its face and back.
2. **Ids never change.** Lowercase letters, digits and dashes, never reused or renumbered. Each copy is `id#copy` (`mine-dig#2`), so a piece in TTS can be traced to the row it came from.
3. **Card and token data live in CSV** with at least id, deck, count, name and back (`TL.csv.components`, then `TL.components.fromRows`). Text stays data.
4. **Every face is drawn by a function that returns a self-contained SVG** sized in millimetres (`width="63mm" height="88mm"` and a viewBox; no page CSS, no outside links). That is what lets an exporter turn any piece into a PNG. The tests draw every face, back and hidden face of every component (`TL.components.checkFaces`).
5. **Dice say what they are:** sides 4, 6, 8, 10, 12 or 20, `labels` when the faces aren't 1 to *n*, and `sideFaces` drawings for custom dice.
6. **Each game has a table layout** (`layout`): the table size, named zones (pile, hand, row, area, bag, grid, tray, track, lanes: a duel board of facing columns), each owned by the table or by every seat, placed in millimetres, and the setup (which deck or component starts in which zone, face up or down). Seats sit evenly round the table unless `layout.seatPlaces` places them.
7. **Seats use TTS colour names**, up to 16 (3.4).

**The export plan (decided 2026-12-21, under Patrick's hand-over):**
- **Save file: the documented classic save format** (the JSON TTS has used for years). It is still the only documented format, and 2.0 loads it. 2.0's own additions (the LuaProject block) are left out until Berserk documents them; nothing the engine exports needs a script. Revisited if Berserk publishes a 2.0 save format.
- **Images: one PNG per face, back and hidden face**, named `<id>-face.png`, `<id>-back.png` (and `<id>-side-<n>.png` for custom dice), drawn from the SVG masters at 300 dpi. That is what 2.0's batch import and Sheet Builder take.
- **Tokens and tiles are two-sided:** a front and a back image each, as 2.0 stores them.
- **Every object is traceable:** its nickname is the piece's name, its memo is `id#copy`, and its tags are the game's id and the deck (or kind).
- **The rules never go to TTS** (below), so no Lua is exported.
- `TL.components.manifest(Game)` already lists every physical copy this way: its TTS object type (Card, Die_6, Custom_Dice, Custom_Token, Counter, Custom_Tile, Custom_Board, Figurine_Custom, PlayerPawn), nickname, memo, tags, size, image names and starting zone. An exporter only turns that list, the drawings and the layout into files.

**How the engine's parts map onto TTS:** a pile is a Deck (or a Bag for a bag zone), a hand zone is a TTS hand zone for that seat's colour, rows, areas and trays are snap points, a grid is a Custom Board with the save's grid set to the board's cell size, a track is a Custom Board with a snap point per space (`TL.parts.spaceAt`), named places are snap points, a counter is a Counter, and the standard deck (`TL.deck52`) exports as custom cards so its look matches the engine's.

**Sizes:** standard card sizes are `poker` 63 × 88 mm, `bridge` 57 × 89, `mini` 44 × 63 and `tarot` 70 × 120, one size per deck. Masters are drawn for 300 dpi (`TL.components.pixels`: a poker card is 744 × 1039 px).

**Engine-only, never exported:** rules, bots, undo, online play, who sees what (`viewFor`), timers, campaigns and the effects phrase book. TTS is a sandbox where players move pieces by hand, so an export carries the pieces and the setup, not the rules.

**The exporter (`v2/tools/tts.js`):** not in the app. Patrick asks a coding session for it (his choice, 2026-12-25), and only Tabletop Simulator 2.0 and later are supported. `node v2/tools/tts.js <game id> --seats 4 --base <where the pictures will be>` turns the manifest, the drawings and the layout into a save (decks face down in their piles, bags with their contents, tokens, tiles, boards, counters, dice, a hand per seat in its TTS colour, snap points for the other zones), draws each picture to a 300 dpi PNG and writes one zip with the save, its picture, the images folder and a READ ME. TTS needs the pictures' full address; its Cloud Manager can move them online later. A deck back many card kinds share is one picture. Six-sided custom dice (drawings or labels) become one 768 px Custom_Dice picture with rest rotations; other custom dice become standard dice with their faces named in the description. TTS doesn't publish the dice picture's layout; it comes from a generator calibrated by rolling in TTS (NommerTay/ozy-dice-roguelike, tools/generate_dice_textures.py), and the rotations match two real saves (SCED's Lola die and Star Wars Legion's D6). `tests/components.test.js` checks it.

**Still unknown, and not blocking:** whether 2.0's own save format changes how decks or two-sided tokens are stored, and whether the `tts` command-line tool can load a save into a running game (that would make a one-tap "send to TTS" possible later).


### 3.9 Parts: kinds of piece every game shares

**Patrick's rule (2026-12-21):** when a game needs a new kind of component, it is built in the engine, not in that game, because a later game may use it too. Every game brought to the engine is a chance to make the engine do more. The engine supports several looks for each kind, so damage tokens can look one way in one game and another way in the next.

Built in `engine/parts.js` (`TL.parts`) and checked by `tests/parts.test.js`. `TL.parts.make(kind, options)` returns `{ components, faces }` that follow 3.8, ready to add to a game's own lists (`TL.parts.combine` puts several together and refuses two drawings with one name). The game chooses the look, colours, icon, label, size and count; it never draws these pieces itself.

| Kind | What it is | Looks |
|---|---|---|
| `token` | a flat piece with an icon and/or a label: markers, status tokens, coins, badges | disc, chip, cube, badge, tag |
| `counter` | a token that holds a number from min to max (TTS's Counter); `counter: { min, max, start }` | dial, plate |
| `track` | a board of numbered spaces in one or more tracks (Health 0–10, rounds 1–4), the start starred; `TL.parts.spaceAt` says where a value's space is | strip, ladder |
| `card` | a card with a title, an optional picture (a data: image) and lines of text: trainer cards, reference cards; `moves`: a card whose die roll picks one of six moves (a strip of tags, health and level, a sprite, the ability, six move cells) | portrait, plain, rules, moves |
| `TL.parts.back(name, …)` | a card back for a deck | framed, striped |

Options every kind takes: `look` (a name, `{ name, ...style }` to restyle it, or a drawing function for a look of the game's own), `fill`, `ink`, `edge`, `font`, `icon` (`TL.parts.icons()`), `label`, `byCopy` (copy *k* looks different, such as each player's colour) and `variants` (several pieces of one kind and look, each its own component: four status tokens, eight badges). `TL.parts.addLook(kind, name, draw)` adds a look that every game can then pick. A new kind goes in `parts.js` with at least two looks and a test. `TL.parts.draw(kind, look, component, copy, style)` draws any look for a game's own component (Pokémon Roll! draws its whole card sheet with the moves look).

The counts and track lengths a game asks for come from its own rules (its data), so the pieces change when the rules do.

### 3.10 What a game is, on the engine

A game folder holds its pieces (`pieces.js`, `pieces.csv`), its `game.js` (setup, moves, legal moves with `ui` hints, its own bots and tips) and a page that loads the engine and calls `TL.run(Game)`. The template (`v2/tests/samples/crazy-eights/`) is a complete small game in about this shape, and `v2/README.md` says how to copy it. When a game needs something the engine lacks, the engine gains it first (3.1, rule 5).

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

**Playing together (built Dec 2026).** The host can also share their own seats: in **Play together online…** a guest plays the same seats as the host, so a game for one (Pokémon Roll!) can be played by two or more people on a phone call, both making moves. The host is in charge: the menu lists everyone connected, and the host switches each person between **Watch**, **Play with me** and (in games for two or more) **Play <a seat>** at any time, or disconnects them. Up to 9 guests (10 people in all): the host's device is the hub and every guest has their own connection to it, so a 10th person is only one more connection and one more copy of each move, nothing new to build. The cost is that each guest needs their own invite link and reply link. Moves still travel as the whole save; each one carries the number of the last move it was made on, and when two people move at the same moment the host keeps the first and puts the other screen back (`v2/tests/together.test.js` connects ten pages over real WebRTC). A game whose computer players move on their own clock (Dig Dig BOOM!) would lose a guest's whole save every time (the table has always moved on by the time it arrives), so such a game gives the hook `relay`: the guest's taps that change the game are sent to the host and done there, on the game as it stands, while the guest's screen does them straight away; the host's game, sent back, has the last word, and taps that only change one screen (zooms, menus, tips) stay on it. Undo in such a game is the game's own, done on the host.

### 4.2 Fallback that always works: play by link

For turn-based games, after your move the game makes a link holding the game so far (the seed and the moves, compressed). You text it; they open it, move, and text one back. It needs no connection at all, so it works on any network and needs no one online at the same time. Hidden information is in the link, so it's on the honour system. The same link works as a **replay link** for watching a game afterwards, with step and play controls.

### 4.3 What changes in the games

Nothing per game. Online play, watching, replays and play-by-link all run on the core's move log and views, so every v2 game gets them. Games with lots of players at once (Definitive Ranking, live auctions) will be best this way.

---

## Part 5: Rebuilding or adding a game on the engine

1. The game's pieces come from its own data (3.8, 3.9); its moves call the rules modules (3.6); its page calls `TL.run`. Rules, numbers and text stay the game's own data.
2. Anything the game needs that the engine lacks is built in the engine first, with several looks or options and tests, then used by the game.
3. **Parity:** the old version's rule tests run against the new version where the rules are the same code; where they are not, the new version gets tests for every rule and `TL.fuzz`.
4. Bugs found in the old version are written in `NOTES.md`, not fixed in the old file.
5. Rules questions are batched into one message to Patrick.
6. One game at a time goes on the /v2/ shelf (roadmap step 3).

---

## Part 6: Tests, documents and publishing

- `npm run test:v2`: engine and module tests plus every v2 game's tests. This is the "one command", and it takes seconds. `npm test` (the deploy gate) runs it too.
- Browser checks use Playwright like the old games, and skip themselves where it's missing.
- **`v2/CLAUDE.md`**: the architecture, what belongs in the engine versus a game's folder, and that any engine change must keep every game's tests passing. **Root `CLAUDE.md`**: a short section pointing to it.
- **`v2/tests/samples/crazy-eights/` + `v2/README.md`**: copy the folder, rename it, edit its pieces and moves.
- `main` is the live site and work goes to `main` when the tests pass (the repository's rule). The v1 library and its games stay unchanged until roadmap step 4; a test proves every old page builds byte for byte as before.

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

The order is Patrick's roadmap at the top of this document. Within step 1, the engine is built in this order, each part with tests, pushed to `main` in working batches:
1. the core additions (phases, timers, views) and the zones and turns modules;
2. every rules module in 3.6;
3. the tabletop, the shell, bots, sound and `TL.run` (3.5);
4. the test harness, the template, and the README.

Earlier phases (the pilot and migrations, December 12 to 21) are done; their notes are in each game's `NOTES.md` and the changelog.

---

## Part 9: Decisions made (December 2026)

Patrick approved all seven in December 2026. Kept as the record:

1. **Files outside `/v2` that must change.** Besides the homepage link, publishing `/v2` needs: `tools/build.js`, `tests/build.test.js`, `package.json` (add `test:v2`, include it in `npm test`) and a short section in the root `CLAUDE.md`. Old pages stay byte-for-byte the same, and a test proves it. OK?
2. **The build addition** (3.3): paste the engine and CSV into each published v2 page so each game stays one offline file. OK? (Changed 2026-12-25: the engine is published once and shared, 3.3.)
3. **Pilot:** Mini Roll & Writes, OMG Babies! and Thrift Shop? (Thrift Shop instead of a third similar game, to prove real time early.)
4. **Online play** as in Part 4.1, with play-by-link as the fallback: no cost, no hosting change, two texts to connect, uses Cloudflare's free public address lookup across the internet, and some networks won't connect. OK?
5. **Undo rules** (3.4): strict by default, unlimited in a Playtest mode setting, and undo can't change dice results. OK?
6. **Watchers** see table-only information by default, and the player can choose to show their own view. OK?
7. **After a game is migrated, where do new changes go?** I suggest that once you're happy with a migrated game, new work goes to the v2 version and the old one stays frozen as the reference.
