# Engine map (SPEC 3.2)

Every file in the engine, what it is for, and where to find more. The comment at the top of each file is its manual. `tests/guides.test.js` fails when a file is missing here or a row names one that is gone.

## The core

| File | What it does |
|---|---|
| `engine/all.js` | The one tag a page loads. Holds the list of engine files in load order; the build reads it. |
| `engine/core.js` | `TL.defineGame`, moves, randomness, time, views, Undo's snapshots, replays. No page needed. |
| `engine/app.js` | `TL.run(Game)`: puts everything together for one game's page. Its top comment lists everything a game may add for the screen. |
| `engine/components.js` | A game's physical pieces, face drawings and table layout, checked against the rules in 3.8. |
| `engine/parts.js` | `TL.parts`: ready-made tokens, counters, tracks, cards and card backs, each in several looks. |
| `engine/csv.js` | `TL.csv`: card data from a spreadsheet, typed, with errors that name the row and column. |
| `engine/bots.js` | `TL.bots`: computer players, and the pace they play at. |
| `engine/testing.js` | `TL.fuzz` and `TL.balance`, for tests and tools. Not loaded by pages. |

## The screen

| File | What it does |
|---|---|
| `engine/tabletop.js` | The engine's own table: draws the zones and pieces, turns each legal move's `ui` hint into touch. |
| `engine/scene.js` | The same table in a game's own layout (`game.table`): the parts it draws, what they do when touched, the main menu and pop-ups. |
| `engine/scene-sides.js` | A thing with two sides that really turns over, a card or a tile, on the table or on a map: `t.sides`. |
| `engine/scene-cards.js` | Playing cards of the standard deck (`t.playing`), cards arranged in a row, a fan, a line or anywhere (`t.spread`), in order with small gaps where numbers are missing (`TL.scene.gaps`), and players around the table with lanes between them and room kept free in the middle (`TL.scene.ring`). |
| `engine/scene-house.js` | The screen of an auction house: `TL.scene.house`. |
| `engine/pixels.js` | A picture painted in code out of small square pixels, a map or a scene: `TL.pixels` (Pokémon Roll!'s Kanto). |
| `engine/mat.js` | A map or a playmat that rolls out over the table and rolls up again: `TL.mat` (Pokémon Roll!'s map). |
| `engine/scene-map.js` | Its board of hex or square spaces: `t.map`, `t.space`, `t.way`, `t.counter`, `t.spot`. |
| `engine/scene-loose.js` | Its pieces that lie above the table and fly from place to place: `t.loose`, with light and sparks (`flash`, `burst`). |
| `engine/scene-film.js` | Its short films above the table: `t.film`, `t.filming` (Torn Treasure's two halves that fly together, its chest), and a story in steps with a touch between them, `t.steps` (a round of Pokémon Roll!). |
| `engine/scene-pile.js` | A small pile whose cards fly out, lie side by side and big, and fly back into it: `t.fromPile`, `t.lent` (Pokémon Roll!'s caught cards). |
| `engine/scene-rivals.js` | Who you are playing: a rival's picture at the table, the card about them with its bars and your record, what they say and how they look: `t.face`, `t.about`, `t.rivalPick`. |
| `engine/scene-how.js` | How to play in pictures, the same in every game: `t.howTo`, `t.chit`, `t.cells` (`spec/how-to-play.md`). |
| `engine/scene-setup.js` | The page a game is set up on, the same in every game: `t.setUp`, `t.pick`, `t.levelPick` (`spec/setup-page.md`). |
| `engine/scene-room.js` | A room painted in pixels that fills a screen of any shape, with things in it to touch: `t.room` (Pokémon Roll!'s Hall of Fame). |
| `engine/full.js` | The page as tall as the screen when iOS, from the Home Screen, lays it out short by the status bar. |
| `engine/scene-win.js` | The party when somebody wins, in every game: `won(t)` in its table; every other moment that fills the screen: `t.full` (`spec/full-screens.md`); what everybody has at the end, row by row: `t.podium`. |
| `engine/scene-dice.js` | Its solid dice with 6, 10 or 20 sides: taken up, flung, rolling and bouncing: or, `quick`, turning where they lie: `t.die` with `solid`, `fling`, `rolls`; `roll.throws` (every game with dice). |
| `engine/scene-drawn.js` | What it does to parts once they lie on the page: `enter`, `grows`, `shrink`, `side`, and pictures that move, `t.sprite` (Pokémon Roll!). |
| `engine/scene-measure.js` | Sizes a layout works out from the page itself: `t.measure` (where a part stands inside another), `t.ruler` (writing that must fit), and drawings that `flick` past other faces (Dig Dig BOOM!). |
| `engine/menubutton.js` | The one menu button, the same in every game and the library: the bars and the word Menu, its size, and the three colours a theme gives it. |
| `engine/button.js` | Every other button: one set of sizes and one shape for every game, the menus and the library, and which button is the main one (`spec/buttons.md`). |
| `engine/medals.js` | An achievement reached in a game, shown: the alert at the top that goes away by itself (a tap opens the page at that one), the box that turns to gold. |
| `engine/box.js` | A game's box in 3D: on the library's shelf, and when it turns to gold or Midnight. |
| `engine/shell.js` | The page around the table: new-game screen, menu, Settings screen, tips, pass-the-iPad screen, prompts, end screen. |
| `engine/table.js` | Undo, the online panel, who is connected, a guest's and a watcher's view. |
| `engine/camera.js` | `TL.camera`: moves between a game's screens as places on one table (`spec/camera.md`). |
| `engine/motion.js` | `TL.motion`: glides pieces on a screen that redraws itself. |
| `engine/say.js` | `TL.say`: a character's short speech bubble. |
| `engine/sound.js` | `TL.sound`: sounds made in code, the shared set and the materials for a game's own. How to: `spec/sound.md`. |
| `engine/lang.js` | `TL.lang`: the engine's words in Spanish, French and German, and a game's own translations. |
| `engine/trouble.js` | `TL.trouble`: the card that says something broke, with a report to copy. |
| `engine/leave.js` | The way back to the library: straight there, and says it is opening. |

## Saves, settings, playing with others

| File | What it does |
|---|---|
| `engine/store.js` | `TL.store(id)`: saving on the device under the right name. |
| `engine/achievements.js` | `TL.achievements`: each game's gold, Midnight and extra achievements, who has them, and the full-screen page that lists them. |
| `engine/profiles.js` | `TL.profiles`: who is playing; each person's saves apart. |
| `engine/files.js` | `TL.files`: many saved games in one game. |
| `engine/pack.js` | `TL.pack`: packs a long save's oldest moves small. |
| `engine/saves.js` | `TL.saves`: what a game keeps, by parts, and resetting it. |
| `engine/settings.js` | `TL.settings`: the rows of the one Settings screen, and the shared settings. |
| `engine/net.js` | `TL.net`: the connection to an online room. |

## Rules modules (`spec/rules-modules.md`)

| File | What it does |
|---|---|
| `engine/modules/zones.js` | Where every piece is and who may see it. Every other module stands on it. |
| `engine/modules/turns.js` | Turn order, rounds, phases, answer windows, elimination, teams, endings. |
| `engine/modules/cards.js` | Draw, deal, discard, reshuffle, flip, peek, search, show. |
| `engine/modules/deck52.js` | The standard deck of 52 cards, whole, in part or split into red and black, with drawings of faces and backs. |
| `engine/modules/melds.js` | Sets and runs. |
| `engine/modules/decks.js` | Each player's own deck (deckbuilders). |
| `engine/modules/market.js` | Face-up rows to buy from, refilled, or moving like a conveyor belt. |
| `engine/modules/draft.js` | Draw some and keep one; pick and pass. |
| `engine/modules/tricks.js` | Trick-taking. |
| `engine/modules/dice.js` | Rolling, keeping, locking, patterns. |
| `engine/modules/tokens.js` | Counted things a player has: coins, energy. |
| `engine/modules/marks.js` | Counted things lying on a piece: damage, charges, coins put towards it. |
| `engine/modules/duel.js` | Creature duels: a fighter, a bench, shields. |
| `engine/modules/grid.js` | Square and hex boards: distance, paths, areas. |
| `engine/modules/track.js` | Score tracks and race courses. |
| `engine/modules/places.js` | Named spaces for workers; majorities. |
| `engine/modules/auction.js` | Live, once-around and sealed bidding. |
| `engine/modules/secret.js` | Secret choices revealed together; votes. |
| `engine/modules/effects.js` | Card text that does things; triggers; statuses. |
| `engine/modules/scoring.js` | Sets, majorities, ranking, the scoreboard. |
| `engine/modules/campaign.js` | Levels, unlocks and records kept between games. |
| `engine/modules/rivals.js` | The five levels and their names, one best player made weaker by dials, rivals and styles; what they react to, their mood, your record against each. |
| `engine/modules/sheet.js` | Roll-and-write score sheets. |
| `engine/modules/trade.js` | Offers between players. |
| `engine/modules/memory.js` | Face-down grids: peek, flip, match. |
| `engine/modules/tiles.js` | Tiles whose edges must match. |
| `engine/modules/roles.js` | Roles and hidden roles. |
| `engine/modules/house.js` | An auction house: lots one after another, bid decks, paying with cards. |
| `engine/modules/match.js` | Several games in a row: best of, circuits. |

## The site around the games (`spec/publishing.md`, `spec/online.md`)

Not in `all.js`: the build puts these into the published pages, or Cloudflare runs them.

| File | What it does |
|---|---|
| `engine/offline/sw.js` | The offline copy, published as `/sw.js`. |
| `engine/offline/register.js` | Registers it; greys out what can't be played offline on the shelves. |
| `engine/offline/retry.js` | Opens a page again when its engine or game file did not arrive. |
| `engine/offline/menu.js` | The library's one menu, with Offline mode. |
| `engine/offline/sync-panel.js` | Sync saves in that menu. |
| `engine/offline/rivals-shelf.js` | Rivals in the library's menu: everybody there is to play against, with your record; who is locked is a dark shape. `tools/rivals.js` asks every game for them as the library is built. |
| `engine/offline/achievements-shelf.js` | Achievements in the library's menu: the two goals over every game, then each game's. And the notes when the library opens: what was already done, and one that names every box new content took the gold or Midnight of. |
| `engine/offline/bookcase.js` | The wood of the library's bookcase, its top with the name on it and its headings. Written by `tools/bookcase.js`. |
| `engine/offline/shelves.js` | `TL.shelves`: which games stand on which shelf of the library, and in what order. |
| `engine/offline/sort-shelf.js` | The button Sort & filter on the shelf, and its panel. |
| `engine/offline/profiles-shelf.js` | The profile button and list on the shelf. |
| `engine/offline/page.html` | The old `/offline/` address: sends its links on to the menu. |
| `engine/sync/client.js` | Save syncing on the device. |
| `engine/sync/worker.js` | The site's server code: save syncing. |
| `engine/sync/room.js` | The site's server code: one online game's room. |

## Tools

| Tool | What it does |
|---|---|
| `tools/build.js` | `node tools/build.js _site`: makes the site. See `spec/publishing.md`. |
| `tools/make-icons.js` | `node tools/make-icons.js`: redraws the Home Screen icons. |
| `tools/covers.js` | `node tools/covers.js <id>`: makes a box's picture from its drawing. See `docs/box-art.md`. |
| `tools/bookcase.js` | Draws the bookcase's grain, its arched top and its headings into `engine/offline/bookcase.js`. |
| `tools/pieces-csv.js` | `node tools/pieces-csv.js <id>`: writes a game's `pieces.csv` from its `pieces.js`. |
| `tools/golden.js` | `node tools/golden.js <id>`: records a game's test games again after a rule change. |
| `tools/sounds.js` | `node tools/sounds.js <game id>` (or nothing: the shared set; `--all`): what the sounds measure, and `--wav <folder>` writes them as files. See `spec/sound.md`. |
| `tools/rivals.js` | Who there is to play against in every game, for the library's Rivals page; `tools/build.js` asks it. See `spec/rivals.md`. |
| `tools/balance.js` | `node tools/balance.js <game id>` (or `--all`): computer against computer, is it fair? See `spec/testing.md`. |
| `tools/sheet-pull.js` | `node tools/sheet-pull.js <id>`: brings a game's sheets in from Google Sheets. |
| `tools/tts.js` | `node tools/tts.js <id>`: the Tabletop Simulator export. |
| `tools/browser-check.js` | Opens every game in Safari's engine. GitHub runs it. |
| `tools/online-check.js` | Two browsers play one game online. GitHub runs it. |
