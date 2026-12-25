# Tabletop Library

Patrick Blim-Hockberger's tabletop game designs as browser games, made for an iPad in Safari. The front page is a shelf of game boxes; tap one to play.

- **Version 2** (new engine, where all work happens): https://tabletop-library.patrick-blim-hockberger.workers.dev/v2/
- **Version 1** (kept as it was): https://tabletop-library.patrick-blim-hockberger.workers.dev/

On an iPad, Safari → Share → *Add to Home Screen* on the library page gives a full-screen app. Version 2 games also play with no internet.

## In this repository

| Folder | What |
|---|---|
| `v2/engine/` | the shared engine: table, cards, dice, Undo, saving, online play |
| `v2/games/` | the games, one folder each |
| `games/`, `index.html` | version 1, frozen |
| `docs/` | how Patrick likes games to work, how the site is published, ideas, the archive |
| `CLAUDE.md` | where a coding session starts |
| `CHANGELOG.md` | what changed |

Plain JavaScript with no packages. `npm run test:v2` runs version 2's tests (Node 22); `node tools/build.js _site` builds the site. Pushing to `main` publishes it (`docs/site.md`).
