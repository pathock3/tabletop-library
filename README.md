# Tabletop Library

Patrick Blim-Hockberger's tabletop game designs as browser games, made for an iPad in Safari. The front page is a shelf of game boxes; tap one to play.

- **The library**: https://tabletop-library.patrick-blim-hockberger.workers.dev/

On an iPad, Safari → Share → *Add to Home Screen* on the library page gives a full-screen app. The games also play with no internet.

Games for more than one can be played against the computer, together on one iPad, or online, each on their own device (New game → Play online).

## Levels and rivals

Every game that can have them has five computer opponents to beat, each one opening the next: Casual, Capable, Skilled, Expert and Master. A game Patrick is still unsure of has three: Casual, Skilled and Master.

- **The top level is the best player we can build.** The others are that same player making human mistakes that fit the game, and none of them passes up an obvious win.
- **A level can change the game too**: a bigger map, another board, other rules.
- **Opponents are characters**, with a name, a face and a line about them. You see who you are playing, and a tap tells you more.
- **Custom games** offer the same opponents, all open. Where a game has play styles, the style starts on Random.
- **The names never sting to lose to**, and they are written in one place, so changing one changes it everywhere.

Games are moving to this one at a time. The rules in full: `docs/OWNER-PREFERENCES.md`; how it works: `spec/rivals.md`.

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
