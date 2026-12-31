---
name: add-v2-game
description: Adds a new game to the Tabletop Library's version 2, from Patrick's rules to a tested game on the shelf. Use when asked to build, prototype or add a game, or to turn one of Patrick's designs into a playable one.
---

# Add a game to version 2

Paths are from the repository's root. Work through the steps in order and keep the checklist up to date.

```
- [ ] 1. Rules read, gaps listed
- [ ] 2. Engine checked for what the game needs; missing parts built there first
- [ ] 3. Template copied and renamed
- [ ] 4. Pieces, layout, setup, moves
- [ ] 5. Computer, one iPad and online; help, tips
- [ ] 6. A test for every rule; recorded games
- [ ] 7. NOTES.md
- [ ] 8. On the shelf
- [ ] 9. All checks pass, pushed, live
```

## 1. Read the rules

Patrick's document is the source. Where it is silent, follow rule 2 in the root `CLAUDE.md`: settle the small gaps and log them, ask about anything that changes how the game plays, all in one message. Read `docs/OWNER-PREFERENCES.md`. If the design is listed in `docs/ideas.md`, its row says what it needs.

## 2. Check the engine first

Go through what the game needs: modules (`v2/spec/rules-modules.md`), pieces (`v2/spec/parts.md`), touch and screen (`v2/spec/table.md`). Whatever is missing and could serve another game is built in the engine now (`.claude/skills/extend-engine/SKILL.md`), before the game's details are settled.

**Who plays:** a game with room for somebody else has all three ways from its first version (Patrick, December 27, 2026): against the computer, several people on one iPad, and online against each other. Leave one out only where his design rules it out, and tell him. So decide now:

- **Each player is an engine seat** (`seats: { min, max }`), and a computer player is the engine's own (`bots`, step 5), never something inside the rules: then a friend can take its seat online with no code in the game.
- **State and view by seat:** nothing says "player 0 is you". A move acts for `ctx.seat`; the screen draws `t.me`.
- **At once or in turns?** `active` returns everybody who may act. Where people act at the same moment, say `atOnce` (`v2/spec/online.md`).

**Screen:** first say what the real table looks like: who sits where, how the cards and boards lie, what shape they make. The screen shows that arrangement. Then use the engine's own table, and a layout of the game's own (`v2/spec/table-layouts.md`) when Patrick gave a design. What the table can't show yet is added to the engine; a game never draws a screen itself (`v2/CLAUDE.md`, "Every game's screen is the engine's table"). With a layout of its own, its table says who won (`won(t)`), and the engine holds the party; and if it has a main menu of its own, that has the three ways to play, with `versus` for **Play online** (the engine's New game screen has them already). What kind of game it is (the board, the length) is chosen before sides or factions, and online each player chooses their own.

## 3. Copy the template

`<id>` is lowercase letters, digits and dashes, and never changes afterwards.

```sh
cp -r v2/tests/samples/crazy-eights v2/games/<id>
```

Then rename, in the new folder:

- `CrazyEightsPieces` and `CrazyEightsGame` to the game's own names, in `pieces.js`, `game.js`, `index.html` and `tests/v2.test.js`. The pieces' name must end in `Pieces` and start its line as `const <Name>Pieces =`.
- `id: 'sample-crazy-eights'` in `game.js` to the folder's name, and the title, tagline and `credits`.
- In `index.html`: `<title>` as `<Title> · Tabletop Library`, and `apple-mobile-web-app-title`. Keep the `__BUILD__` line and the icon links as they are.

## 4. Build the game

- **`pieces.js`**: every piece in the box, the table's zones and what starts where (`v2/spec/tabletop-simulator.md`). Then `node v2/tools/pieces-csv.js <id>` writes `pieces.csv`; run it again whenever the pieces change.
- **`game.js`**: `TL.defineGame` (`v2/spec/core.md`). The numbers of the rules go in a `data.js`, loaded before `pieces.js`, which needs them too (card counts, track lengths). The template has none only because its deck is a standard one. Moves call the rules modules. Every legal move carries a `ui` hint (`v2/spec/table.md`).
- The template is a card game. For a deck of the game's own, tokens or a track, copy from `v2/tests/samples/workbench/` and a shelf game's `pieces.js` (One More… is the shortest).
- A script added to `index.html` goes after the engine tag, in the order it is needed, and in the list of files at the top of `tests/v2.test.js` in the same order.

## 5. Computer players, one iPad, online; help and tips

- **One iPad:** what is private is hidden by `viewFor`, and the engine covers the screen between turns. **Online:** each device sees only its own seat; try both sides of anything private or simultaneous.

- Computer players play to win, at every level: Easy sees less or slips more, but none spares a person a move that shows a problem in the rules (`v2/CLAUDE.md`).
- `undoStops(before, after, usual)` says what Undo may not take back in Fair play (`v2/spec/core.md`). Needed when the game keeps its cards, dice or computer players outside the engine's own modules.
- `score(s, seat)` gives the engine's Medium and Hard something to aim for. That looks one move ahead, on a few guesses at what is hidden, so it suits games of choices. Push-your-luck and other games of odds need Medium and Hard of their own (`bots: { medium, hard }`; Easy may stay the engine's).
- **Check it with `node v2/tools/balance.js <id>`** (`v2/spec/testing.md`): Hard should beat Medium, and Medium beat Easy. If one seat wins far more than its share, tell Patrick; don't change his rules to fix it.
- `help` states every rule and every judgment call, with numbers taken from the data. `tips` for what comes up the first time.
- `banner` says whose turn it is and what they can do. `resultText` says who won and why.

## 6. Tests

Rewrite the rule tests in `tests/v2.test.js`: one for each rule, on a state made for it. For a game with several seats, also: nobody can move for another seat, and a view shows nothing of another's secrets. Keep the ones that check the id, the pieces, whole random games and the recorded games.

```sh
node v2/tools/pieces-csv.js <id>
node v2/tools/golden.js <id>
node --test v2/games/<id>/tests/v2.test.js
```

`golden.js` records whole games into `tests/golden.json` (`v2/spec/testing.md`). While the game is still being built, just record again after a change.

The shared suites (`v2/tests/`) also find the new game by its folder: Settings, Reset game data, profiles, Continue, the build. If one fails, the game is wrong, not the test, unless the test assumes something only older games have.

## 7. NOTES.md

Fill in the template's headings: how it is built, Patrick's decisions with dates, the calls you made where the rules are silent, open questions, known limits.

## 8. The shelf

In `v2/index.html`, add an entry to `LIBRARY.games` (id, title, tagline, players, icon, art, accent, path, `listed: true`) and its box art to `ART` under the same name: an SVG scene, 300 × 380, attractive, with the title on it. Never copy a published game's art or a known character.

- Not ready to be seen: `listed: false` (open the shelf with `?unlisted`).
- Built but missing something from Patrick: `waiting: 'Coming soon!'` shows the box and says just that, never what is missing (Patrick, December 29, 2026).

Add the id to `NEWER` in `tests/build.test.js` (games that never had an address before version 2).

Any folder in `v2/games/` is published and saved for offline play, listed or not. A practice game stays out of `main`.

## 9. Finish

`npm run test:v2`, with jsdom switched on (`v2/spec/testing.md`). Then the steps under "Finishing a change" in the root `CLAUDE.md`. Tell Patrick what was built, each call you made for him, and anything that needs his answer.
