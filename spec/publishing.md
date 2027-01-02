# Publishing: the build, offline play, the shelf (SPEC 3.3)

`tools/build.js` makes the site. Hosting, addresses and checking that a push is live are in `docs/site.md`.

Contents: one engine file · offline play · the shelf · the library's menu · one game as one file.

## One engine file, shared by every page

The library is one app that holds every game, so the engine is **published once**. In the repo a page still points at the engine and at its own scripts one by one. Published:

| File | What it holds | How a browser keeps it |
|---|---|---|
| `index.html`, `games/<id>/index.html` | the page's own few lines, its icons, its sheets, and the save-sync and offline scripts | asks every time whether it has changed (`no-cache`) |
| `files/engine-<fingerprint>.js` | the whole engine, in `all.js`'s order | for good (`immutable`, one year) |
| `files/<id>-<fingerprint>.js` | that game's own scripts, in the page's order | for good |
| `files/shelf-<fingerprint>.js` | the box covers that are files of their own (`covers/<id>.js`, `docs/box-art.md`) | for good |

Why this way:

1. **The name is a fingerprint of the contents.** A file never changes under its name, so it can be kept for good, and a page always gets exactly the engine it was built with. There is no "latest engine" address that a page and its engine could disagree about.
2. **One engine file**, not forty small ones and not a trimmed engine for each game: every game reuses the same download, and opening a second game downloads no engine at all.
3. **A file for each game too.** The page has to name the engine, so an engine change changes every page. With the game's own scripts (up to 1.6 MB) in a file of their own, an engine change costs a device one engine and some small pages, not every game again; and a game change costs that game only.
4. **Plain script tags, in order**, as in the source page: each script still finds the ones before it. (A joined file is one script, so none of its parts may start with a file-wide `'use strict'`; the build refuses it.)
5. **Old files are not kept on the site.** A page that is open has loaded everything it needs; a saved page has its files saved with it (below); and a page that asks for a file in the seconds of a deploy when the two do not match opens itself again (`engine/offline/retry.js`), after which it says so with a button. The Worker answers a missing file with `no-store`, because the cache rule for `files/` would otherwise have a browser remember "not found" for a year.

## Offline play

`engine/offline/sw.js` is published as `/sw.js` with the list of files it saves. Old addresses (`v2/…`) are not saved; offline, or when the internet does not answer, it sends them on itself.

- **A page is saved only after the files it names**, and only when they are that version's files, so a saved game can always run. A version is saved whole before it takes over, so an update cut short leaves the last complete copy in charge.
- Coming back from a game, the library opens from the saved copy at once. Otherwise, online, a page comes from the internet with its files; the saved copy opens when that takes over 4 seconds. An open page is never reloaded.
- **One switch for all the games, never a choice per game** (Patrick, December 25, 2026: they take up so little space). It is in the library's menu and starts on; it says On with the space it takes, or Off. Off removes the games' files and the engine, never a save; the library stays. It can't be switched without the internet, so a slip on a flight can't lose the games.
- A new game is saved by itself: the build lists every folder in `games/`.
- Anything that needs the internet checks `navigator.onLine` and says so, or is greyed out.
- Tests: `tests/offline.test.js` runs the built worker with the network on, slow and off.

## The shelf

`index.html`: the catalogue (`LIBRARY`), the box art (`covers/<id>.js`, or `BOX_ART` in a block of its own; a game reads its own box from there) and the shelves. The boxes are the engine's (`engine/box.js`); that file, `offline/shelves.js`, `profiles.js`, `store.js` and `achievements.js` are pasted into the page by the build. A box is faded until this profile has played the game, then in the game's own colour, gold or Midnight (`spec/achievements.md`); no game's `accent` looks gold or silver. Four boxes on a shelf on an iPad on its side, three upright, two on a phone. A tap turns the box to face you as you fly into its art.

**Kinds, tags and orders** (`engine/offline/shelves.js`). Two groups, as Patrick settled it on December 31, 2026, after trying Picks, More Games and Mini Games: the eight games he shows first, with **no heading**, and under a bold **Works in Progress** the rest. Each runs over as many wooden shelves as its games fill, and shows only when it has some.

One button at the top left opens the order and the filters together (`engine/offline/sort-shelf.js`; "I like the idea of having sort and filter in there in one place"): A to Z, Newest first or Not played first, the kinds of games (Dice, Cards, Bluffing, Memory, Push your luck, Campaign) and the box (Regular, Gold, Midnight). The shelves follow at once, and the last button says how many games are on them. An order goes for each group by itself, so works in progress stay last. The order is kept for each profile (`tl2-library-sort`), the filters until the app is closed.

**Several filters at once** (Patrick, January 1, 2027: "So you can see which games are dice and a campaign, or you can see which games are gold and have cards"):

- A game has to match every kind that is on. It has only one box, so with two boxes on it may have either. Regular is neither gold nor Midnight yet, played or not.
- The box is the one the profile in use has now, so a game comes and goes as its box is earned or lost.
- A filter that would leave no game is pale in the panel, and can still be tapped. Clear filters is beside the last button while any is on.
- While any is on, a board under the bookcase's top names each; a tap takes that one off, and with two or more there is Clear all.
- When no game is left, one empty shelf says so, with Show every game. A heading shows only over games.

In `LIBRARY`:

- Each game has `shelf` ('main' or 'progress': **Patrick says which**), `tags` (three at most, or none; a tag is for three games or more, and Cards is for games that are about the cards) and `added`.
- `shelves` is the groups, each with its heading ('' for none). `order` is for Patrick's own order: a list of game ids, still empty; once it is filled in, it is there to choose and is what everybody starts with.
- Not to bring back: a row of tags on the page, a tag Quick, headings over the finished games. Set aside until he asks: a public tier list ("D" tells people not to bother), solo, co-op and online as tags (nearly every game has them), Mini Roll & Writes as five boxes.
- The headings are drawn as shapes, like the name on the top: after changing one, `node tools/bookcase.js --words`.

The bookcase is dark walnut against a deep red wall, with the library's name on its arched top. The page's own CSS builds it; the grain, the top and the headings are drawn beforehand by `tools/bookcase.js` into `engine/offline/bookcase.js`, so nothing is worked out while the shelf scrolls and no typeface is loaded. Change them in the tool and run it again. The two rewards change it: `.inlay` is the gold line in each shelf, `body.night` the night sky behind the walnut.

## The library's one menu

`engine/offline/menu.js`: a panel over the shelf, in one column, that holds its settings itself (Patrick, December 27, 2026: clearer, and "over the tabletop library, not a separate screen"): Achievements (`engine/offline/achievements-shelf.js`, which opens a panel of its own), Offline mode and Sync saves (`engine/offline/sync-panel.js`). Profiles are not in it: they have a button of their own beside it (`engine/offline/profiles-shelf.js`). A tap on the shelf closes either panel; neither has an X (December 27, 2026). A new option gets a section of its own there, never a link on the page.

- Sync saves is Turn on or I have a sync link; once on, Add a device and Turn off. It syncs by itself and when the menu opens, so there is no Sync now, and no new code to make: Turn off everywhere ends the old link.
- `/offline/` was the page for both. It sends old links on to the menu, a sync link with its code.

## Addresses

The library's page is published at the main address and each game's at `games/<id>/`; the address is the path in this repository. What was once at another address is sent on (`MOVED` there): the page asks for the new address afresh, in case the browser kept an old redirect, and goes there with whatever came after the address, such as an online game's code. `docs/site.md` lists the addresses.

## Save syncing's server

`engine/sync/worker.js` is the site's only server code, with `engine/sync/room.js` for online games. `wrangler.jsonc` sends only `/api/*` to it. It keeps saves in a free Cloudflare database (binding `DB`), under a hash of the player's sync code; the newest save wins. The one it replaces stays in its row (`prev`), and nothing on the site reads it: restoring an earlier save went from the menu (Patrick, January 2, 2027), and what was kept is left alone. Without `DB` it answers 503 and nothing syncs. How saves behave is in `spec/saves-and-settings.md`.

## One game as one file

`node tools/build.js --single <id> <file.html>` makes one game that needs nothing else. It is not published.
