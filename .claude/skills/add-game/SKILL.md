---
name: add-game
description: Adds a new game to the Tabletop Library, from Patrick's rules to a tested game on the shelf. Use when asked to build, prototype or add a game, or to turn one of Patrick's designs into a playable one.
---

# Add a game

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

Patrick's document is the source. Where it is silent, follow rule 2 in the root `CLAUDE.md`: settle the small gaps and log them, ask about anything that changes how the game plays, all in one message. Read `docs/OWNER-PREFERENCES.md` and `docs/table-to-screen.md`. If the design is listed in `docs/ideas.md`, its row says what it needs.

## 2. Check the engine first

Go through what the game needs: modules (`spec/rules-modules.md`), pieces (`spec/parts.md`), touch and screen (`spec/table.md`). Whatever is missing and could serve another game is built in the engine now (`.claude/skills/extend-engine/SKILL.md`), before the game's details are settled.

**Who plays:** a game with room for somebody else has all three ways from its first version (Patrick, December 27, 2026): against the computer, several people on one iPad, and online against each other. Leave one out only where his design rules it out, and tell him. So decide now:

- **Each player is an engine seat** (`seats: { min, max }`), and a computer player is the engine's own (`bots`, step 5), never something inside the rules: then a friend can take its seat online with no code in the game.
- **State and view by seat:** nothing says "player 0 is you". A move acts for `ctx.seat`; the screen draws `t.me`.
- **At once or in turns?** `active` returns everybody who may act. Where people act at the same moment, say `atOnce` (`spec/online.md`).

**Screen:** first say what the real table looks like: who sits where, how the cards and boards lie, what shape they make. The screen shows that arrangement. Then use the engine's own table, and a layout of the game's own (`spec/table-layouts.md`) when Patrick gave a design. What the table can't show yet is added to the engine; a game never draws a screen itself. With a layout of its own, its table says who won (`won(t)`), and the engine holds the party; and if it has a main menu of its own, that has the three ways to play, with `versus` for **Play online** (the engine's New game screen has them already). Who plays and what kind of game it is are chosen on the set-up page every game has (`t.setUp`, `spec/setup-page.md`), before sides or factions; online each player chooses their own.

## 3. Copy the template

`<id>` is lowercase letters, digits and dashes, and never changes afterwards.

```sh
cp -r tests/samples/crazy-eights games/<id>
```

Then rename, in the new folder:

- `CrazyEightsPieces` and `CrazyEightsGame` to the game's own names, in `pieces.js`, `game.js`, `index.html` and `tests/game.test.js`. The pieces' name must end in `Pieces` and start its line as `const <Name>Pieces =`.
- `id: 'sample-crazy-eights'` in `game.js` to the folder's name, and the title, tagline and `credits`.
- In `index.html`: `<title>` as `<Title> · Tabletop Library`, and `apple-mobile-web-app-title`. Keep the `__BUILD__` line and the icon links as they are.

## 4. Build the game

- **`pieces.js`**: every piece in the box, the table's zones and what starts where (`spec/tabletop-simulator.md`). Then `node tools/pieces-csv.js <id>` writes `pieces.csv`; run it again whenever the pieces change.
- **`game.js`**: `TL.defineGame` (`spec/core.md`). The numbers of the rules go in a `data.js`, loaded before `pieces.js`, which needs them too (card counts, track lengths). The template has none only because its deck is a standard one. Moves call the rules modules. Every legal move carries a `ui` hint (`spec/table.md`).
- The template is a card game. For a deck of the game's own, tokens or a track, copy from `tests/samples/workbench/` and a shelf game's `pieces.js` (One More… is the shortest).
- A script added to `index.html` goes after the engine tag, in the order it is needed, and in the list of files at the top of `tests/game.test.js` in the same order.

## 5. Computer players, one iPad, online; help and tips

- **One iPad:** what is private is hidden by `viewFor`, and the engine covers the screen between turns. **Online:** each device sees only its own seat; try both sides of anything private or simultaneous.

- Computer players play to win, at every level: a lower one sees less or slips more, but none spares a person a move that shows a problem in the rules (`CLAUDE.md`).
- `undoStops(before, after, usual)` says what Undo may not take back in Fair play (`spec/core.md`). Needed when the game keeps its cards, dice or computer players outside the engine's own modules.
- **Levels and rivals: `spec/rivals.md`.** One best player, five levels (three where Patrick is unsure of the game), a campaign of rivals where it fits. `score(s, seat)` alone gives the engine's own players something to aim for, one move ahead; push-your-luck and other games of odds need a chooser of their own.
- **Check it with `node tools/balance.js <id>`**, and `--climb` for a campaign: each level should beat the one below, in even steps. If one seat wins far more than its share, tell Patrick; don't change his rules to fix it.
- How to play is pictures (`t.howTo`, `spec/how-to-play.md`), with every rule in words under them, and numbers from the data. Your readings too. `tips` for what comes up the first time.
- `banner` says whose turn it is and what they can do. `resultText` says who won and why.

## 6. Tests

Rewrite the rule tests in `tests/game.test.js`: one for each rule, on a state made for it. For a game with several seats, also: nobody can move for another seat, and a view shows nothing of another's secrets. Keep the ones that check the id, the pieces, whole random games and the recorded games.

```sh
node tools/pieces-csv.js <id>
node tools/golden.js <id>
node --test games/<id>/tests/game.test.js
```

`golden.js` records whole games into `tests/golden.json` (`spec/testing.md`). While the game is still being built, just record again after a change.

The shared suites (`tests/`) also find the new game by its folder: Settings, Reset game data, profiles, Continue, the build. If one fails, the game is wrong, not the test, unless the test assumes something only older games have.

## 7. NOTES.md

Fill in the template's headings: how it is built, Patrick's decisions with dates, the calls you made where the rules are silent, open questions, known limits.

## 8. The shelf

In `index.html`, add an entry to `LIBRARY.games` (id, title, `shelf`, `tags` and `added`: `spec/publishing.md`, "Kinds, tags and orders"; tagline, players, icon, accent, path, `listed: true`) without `art`, and its box: read `docs/box-art.md`, which has what Patrick wants from a box in his words (it feels like the game, so opening it is diving into the picture; true to the game; exciting; a toy you want to handle; the theme, the fun and the game's own pieces), the look the boxes share, and how one is made. Never copy a published game's art or a known character.

Until he has picked a box from two ideas, put the better one on the shelf and show him both in your report.

- Achievements: the main menu has `t.achievements(look)` after Settings. Gold is beating the game and seeing most of what it has to offer, Midnight is pretty much collecting all of them, extra is for what is rare or lucky and no box asks for it (`spec/achievements.md`, "Which tier"). Where beating it is obvious (the campaign, a win on the top level) give it that gold, with `TL.achievements.LATER` as its Midnight; pitch him the rest in your report, each with its tier, and build what he picks.
- Playable but far from finished: `shelf: 'progress'` (a new game starts there unless Patrick says otherwise; 'main' is the games shown first). Without an idea yet of what beating it is, no achievements either (`define('<id>', [])`, as in `games/shadow-academy/achievements.js`).
- Not ready to be seen: `listed: false` (open the shelf with `?unlisted`).
- Built but missing something from Patrick: `waiting: 'Coming soon!'` shows the box and says just that, never what is missing (Patrick, December 29, 2026).

Any folder in `games/` is published and saved for offline play, listed or not. A practice game stays out of `main`.

## 9. Finish

`npm test`, with jsdom switched on (`spec/testing.md`). Then the steps under "Finishing a change" in the root `CLAUDE.md`. Tell Patrick what was built, each call you made for him, and anything that needs his answer.
