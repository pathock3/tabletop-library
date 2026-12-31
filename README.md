# Tabletop Library

Patrick Blim-Hockberger's tabletop game designs as browser games, made for an iPad in Safari. The front page is a shelf of game boxes; tap one to play.

- **The library**: https://tabletop-library.patrick-blim-hockberger.workers.dev/

On an iPad, Safari → Share → *Add to Home Screen* on the library page gives a full-screen app. The games also play with no internet.

Games for more than one can be played against the computer, together on one iPad, or online, each on their own device (New game → Play online).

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
