# Tabletop Library

Patrick Blim-Hockberger's tabletop game designs as browser games, made for an iPad in Safari. The front page is a shelf of game boxes; tap one to play.

- **The library**: https://tabletop-library.patrick-blim-hockberger.workers.dev/

On an iPad, Safari → Share → *Add to Home Screen* on the library page gives a full-screen app. The games also play with no internet.

Games for more than one can be played against the computer, together on one iPad, or online, each on their own device (New game or Custom game → People → Online).

## Levels and rivals

Every game that can have them has five computer opponents to beat, each one opening the next: Casual, Capable, Skilled, Expert and Master. A game Patrick is still unsure of has three: Casual, Skilled and Master.

- **The top level is the best player we can build**, or a little less where hardly anybody would ever beat it. The others are that same player making human mistakes that fit the game, and none of them passes up an obvious win.
- **A level can change the game too**: a bigger map, another board, other rules.
- **Opponents are characters**, with a name, a face and a line about them. You see who you are playing, and a tap tells you more.
- **Custom games** offer the same opponents, all open. Where a game has play styles, the style starts on Random.
- **The names never sting to lose to**, and they are written in one place, so changing one changes it everywhere.

Games are moving to this one at a time. The rules in full: `docs/OWNER-PREFERENCES.md`; how it works: `spec/rivals.md`.

## Achievements

A game can have quite a few, of different kinds: steps of its campaign, ways of playing, collections, records. They come in three colours, and a game's box on the shelf takes the colour of what you have.

| | What it is for |
|---|---|
| **Gold** | Beating the game, in whatever sense fits that game, and seeing most of what it has to offer. With every gold one, the box turns gold. |
| **Midnight** | Collecting pretty much all of them. With every gold and every Midnight one, the box turns Midnight. |
| **Extra** | Something rare or lucky, like the shinies in Pokémon Roll!. Fun to have, and no box asks for it. |

- **A win on a harder level counts for the easier ones too**, and the words say so: "on Skilled or harder".
- **What you reached stays yours.** The colour goes by the game as it is now, so a game that gets new gold or Midnight ones takes it back until you have those too. Extra ones never do.
- **Patrick decides them.** Most of Midnight is a first set that Claude proposed and Patrick had built (January 1, 2027), to be refined as he playtests each game.

The rules in full: `docs/OWNER-PREFERENCES.md`; how it works, and which game has what: `spec/achievements.md`.

## The menu button

Every game and the library have the same one: three bars with the word **Menu** under them, in the top left corner, 72 wide on an iPad and 56 on a phone. A game gives it its colours and nothing else. It is part of the engine, so a new game has it by itself. Why it looks like this, the sources, and the few games where it sits somewhere else: `spec/menu.md`.

## In this repository

| Folder | What |
|---|---|
| `engine/` | the shared engine: table, cards, dice, Undo, saving, online play |
| `games/` | the games, one folder each |
| `index.html` | the library's page |
| `docs/` | how Patrick likes games to work, how the site is published, ideas, the archive |
| `CLAUDE.md` | where a coding session starts |
| `CHANGELOG.md` | what changed |

Plain JavaScript with no packages. Test a new feature well, and the whole library only when a change makes that necessary, such as one to the engine (`CLAUDE.md`, Commands); `npm test` runs everything (Node 22), as every publish and the Saturday checkup do. `node tools/build.js _site` builds the site. Pushing to `main` publishes it (`docs/site.md`).
