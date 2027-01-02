# The engine: how it works

The index to the engine's description. It says what is true now, not how it got there (that is in `docs/archive/`). Read the parts your job needs. A comment in the code that says "SPEC 3.8" means the row numbered 3.8.

| No. | Read it when you | File |
|---|---|---|
| 3.2 | look for the file that does something | `spec/engine-map.md` |
| 3.3 | touch the build, offline play, the shelf's menu or the published files | `spec/publishing.md` |
| 3.4 | define a game: moves, turns, time, Undo, what each seat sees | `spec/core.md` |
| 3.5 | put a game on the engine's own table: zones, touch, new-game screen, tips, computer players | `spec/table.md` |
| 3.5 | lay out a game's table, main menu and pop-ups from the engine's parts | `spec/table-layouts.md` |
| 3.5 | say what a move sounds like, or give a game its own sounds | `spec/sound.md` |
| 3.5 | several screens as places on one table (the camera), pieces that glide, bubbles | `spec/camera.md` |
| 3.5b | touch saves, Settings, Reset game data, profiles or syncing | `spec/saves-and-settings.md` |
| 3.5c | give a game achievements, or touch how they or the boxes look | `spec/achievements.md` |
| 3.5d | touch rivals, their card, what they say or a campaign of them | `spec/rivals.md` |
| 3.5d | write computer players, tune their levels, or measure how hard they are | `spec/levels.md` |
| 3.5e | touch a Custom game, New game or Pass & Play page | `spec/setup-page.md` |
| 3.5f | write or change a game's How to play | `spec/how-to-play.md` |
| 3.5g | decide what a tap does to an animation or a rival's turn: skip or speed up | `spec/taps.md` |
| 3.5h | touch a game's ☰, or what its menu holds | `spec/menu.md` |
| 3.5i | show a win, a loss, the end of a round, or anything else that fills the screen | `spec/full-screens.md` |
| 3.5j | add or change a button | `spec/buttons.md` |
| 3.6 | need a rules module (cards, dice, auctions, grids…) | `spec/rules-modules.md` |
| 3.8 | declare a game's physical pieces, or export to Tabletop Simulator | `spec/tabletop-simulator.md` |
| 3.9 | need a token, counter, track, card or card back | `spec/parts.md` |
| 3.10 | write tests, record games, check balance | `spec/testing.md` |
| 4 | touch online play or watching | `spec/online.md` |

## What the engine is for

1. **The engine owns the whole tabletop** (Patrick: "Build the entire engine. Don't pick and choose"): the table, zones, cards, dice, tokens, boards, hands, dragging and tapping, animation, sound, the menu, tips, the pass-the-iPad screen, computer players, saving, Undo and online play.
2. **A game is mostly data**: its pieces, its table layout, its setup, its moves, and the few rules that are truly its own.
3. **Rules are shared too.** Decks, markets, drafting, tricks, dice, boards, tracks, auctions, secret choices, effects, scoring, campaigns, turns and rounds are engine modules, so a game's moves are short.
4. **The table is the UI.** A move is made by touching the pieces. The engine finds what may be done from the game's legal moves and lights it up. The only buttons are for actions with no piece (End turn, Roll).
5. **One app that holds every game.** It is built for how it is used today, not for selling one game separately. `node tools/build.js --single` still makes one game as a single file, for the day that changes.
6. **iPad upright first** (820 × 1180), then iPhone (402 × 874), then sideways.
7. **Plain JavaScript, no packages.** Everything uses what Safari and Chrome have built in. Rules modules never touch the page, so they run in Node and the tests play them.
8. **Ready for Tabletop Simulator**: the engine keeps its own data in that program's terms.
