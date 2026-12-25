# Version 1: frozen

Nothing in this folder changes, and neither does the root `index.html`. Work on a game happens in `v2/games/<id>/`. `v2/tests/old-pages.test.js` fails if a published v1 page differs by one byte.

- **A bug found here** is written in the v2 game's `NOTES.md` and fixed in v2 only, once Patrick says so.
- **Useful to read:** each game's `DECISIONS.md` (rulings Patrick or an earlier session made) and `rulebook.md` (his original rules). They still explain why a v2 game's rules are as they are, unless its `NOTES.md` says something newer.
- **How v1 is built**, if you must know: every game is one self-contained `index.html` with named script blocks. The old guide is `docs/archive/root-guide-2026-12-25.md`.
- **Before this folder is ever removed** (only when Patrick says), move each `DECISIONS.md` and `rulebook.md` into the matching v2 game's folder. Nothing else in `v2/` reads from here.
