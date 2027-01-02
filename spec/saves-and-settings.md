# Saves, settings and profiles (SPEC 3.5b)

Files: `engine/store.js`, `engine/profiles.js`, `engine/files.js`, `engine/pack.js`, `engine/saves.js`, `engine/settings.js`, `engine/sync/`. Each explains its calls at the top.

Contents: settings · reset game data · what belongs to what · where things live · the shelf · deleting and resets · one game or many · space · when saves change shape · syncing · a save that no longer opens.

## Settings

Patrick: "default to if we're making a new setting for a game. If it makes sense, make it part of the engine rather than adding settings for each specific game."

- One Settings screen serves every game: `TL.settings.open()`. No game draws its own.
- Sound is kept once for every game (`tl2-settings`). There is no Animation speed and no Text size setting (Patrick, December 26, 2026): one good pace and size; the device's Reduce Motion still counts. Prompts, tips and "Show every tip again" are the engine's rows too, but their value stays with the game.
- A game lists its rows in `table.settings` or `game.settings`, shared and its own mixed, **in whatever order suits that game**. A shared row it leaves out is added at the end, so a new one reaches every game. Reset game data always comes last.
- Every game shows the Sound row: every touch is heard (`spec/sound.md`).
- A setting that is a rule of the next game is a row with `option: 'name'`: `setup` gets it as `o.options.name`, read afresh for every new game. (One More…'s 1-gem start was one until January 2, 2027, when it became a rule.)
- **Variants** are other ways to play that Patrick wants to switch on and off in playtests (December 31, 2026): `variants: [{ id, label, note }]` in the game. The engine lists them under **Variants** in Settings, off at first; `setup` gets `o.options[id]`, a screen asks `t.variant(id)`. They count from the next game on, campaign games too. A rule he takes out but may want back becomes one (Flip Wizard's arrows).

## Reset game data

The last row in Settings, for the game you are in and the profile playing.

- It lists what the game keeps, in plain words with checkboxes, all ticked: one tap resets the whole game, and unticking keeps a part. **Keep my data** is the big button.
- A game names its parts in `table.resets` or `game.resets`. **Every name a game stores belongs to a part**; `tests/settings.test.js` fails otherwise.
- Never touched: other games, the shared settings, the sync code, the original games' saves.
- Online, a host's reset ends the game for everyone; a guest leaves it first.
- Best times: `TL.stopwatch` and `TL.clockText` (`engine/store.js`); the table's `pause` stops it while nobody can see the game. When another device played on with the same game, the longer time holds.

## What belongs to what

A *profile* is a person: every game's saves, campaigns, records, Pokédex, tips and choices are kept apart for each. A *save* is one game being played: its state, moves and log. A *device* keeps what is about the device: sound (`tl2-settings`), the name given to friends online (`tl2-name`), and which profile is playing now.

## Where a profile's things live

Every entry is a localStorage entry. The first profile, `main`, keeps the names every save already had, `tl2-<game>-<name>`: nothing is moved, so nothing can be lost, an older page still open goes on working, and going back is only going back to older code. Any other profile's are `tl2-@<profile>-<game>-<name>`. `TL.profiles.space(game)` is the middle part (`stackjack` or `@k3f9x2ab-stackjack`), and everything that touches a game's entries goes through it: `TL.store(game)` (its `prefix`, which a look builds its own names from; a test refuses a name written out in a game's code), `TL.saves` (parts, resets, marks). The original games' entries are in none of these spaces.
- `tl2-@<profile>-profile` = `{ name, made }` is the profile itself: it exists while that entry does. `main` needs none until it is named ("Player 1"), so two devices that never named theirs cannot overwrite a name with a default.
- Achievements are one entry each, `medal:<id>` (`spec/achievements.md`). A box's colour and the library's two goals are worked out from them and never kept; `medals:gold` and `medals:platinum` are from an earlier version, and nothing reads them. `medals:had-<tier>` and `medals:new:<goal>` only say what was told when new content took a colour.
- `tl-sync-who` is the profile playing on this device. (Names starting `tl-sync` are never synced, by any version of the sync script.)
- A page belongs to the profile it was opened with until it closes, whatever another tab switches to; a page brought back by the Back button after a switch opens itself again.
- The original games' progress comes along once to `main` only. A new profile starts empty.

## The shelf

(`engine/offline/profiles-shelf.js`, pasted into the library's page by the build). Only the library names a profile: no game shows or mentions one (Patrick, December 26, 2026). There, a button by the Menu shows who is playing (the Menu has no row for it: Patrick, December 27, 2026). It opens the list: tap a name to play as them; rename; delete; add. It says only who is playing now, not what anyone has played or what a profile holds (Patrick, December 27, 2026). Nobody is asked who they are when the library opens, so one person alone never taps anything. In a game, Settings says whose saves these are, and a game opened while there are two or more profiles says so for a moment. A name is 1 to 20 letters, and two the same are refused (syncing can still bring two; each says what it has saved, so they can be told apart). Deleting names what goes and asks; the last profile cannot be deleted.

## Deleting a profile, and resets

Both leave the same kind of mark, `tl2-reset:<space>` = `{ "<name or name*>": when }`; a deleted profile's is `tl2-reset:@<profile>`, which covers everything of it in every game, its own entry too. So the sync rules made for resets do it all: other devices delete the same things, a device that had not heard cannot bring them back, and a game open there stops with a notice. `main` is not one space but one per game, so deleting it marks each game and `@main`. A game that an old page goes on writing into a deleted `main` afterwards brings it back with only that in it, rather than hiding a save. Reset game data is for the profile playing now.

## One game in progress, or many (`game.saves`)

- `'one'` (the default): the game in progress is the entry `game`; a new game replaces it.
- `'many'`: each save is a file of its own, `file:<id>:save`, with the name a person gave it in `file:<id>:name`. The id comes from the game's own (when it was dealt and its seed). There is no limit but the device's space. `engine/files.js` lists, names and deletes them (a deleted file leaves a mark, `file:<id>:*`); `game.saveInfo(state, players)` gives `{ title, note, picture }` for the list the engine draws, and a look can draw its own from `ctx.files`. Two devices playing two files never touch each other's.
- Both: a save carries when it was last played (`at`), and Continue picks up the latest.
- A page that is loaded again (iPad Safari does that by itself to one left in the background) shows the main menu with Continue. `reload: 'table'` in `TL.defineGame` has it go straight back to the table instead; a fresh visit still opens on the main menu (One More…, Dig Dig BOOM!, as in the original).
- A guest's screen online keeps the host's game under `visit` (never synced), never over a save of their own, so closing the page in the middle costs nothing. Leaving puts back the game of theirs that was on the table, or their start screen.
- There are no save slots, and no profiles inside a game.
- Read a save's moves with `TL.pack.whole(save)`, never `save.steps` alone: the oldest are packed.

## Space

Safari gives a site about 5 MB. A whole Pokémon Roll! campaign was 230 KB, 220 of them the moves and the log behind Undo, replay and bug reports. `engine/pack.js` packs those as they pile up (`save.past`, a block for every few hundred moves; the newest stay as they are), which brings it to about 80 KB, so the space holds around sixty whole campaigns. Saving, syncing and each online message get smaller by the same. So localStorage still fits, and stays: it is written at once, before a page can be closed, and syncing and Undo follow it. IndexedDB holds more but answers later, and Safari clears both together. When a save cannot be written, the game says so in plain words, once per visit, and what was saved before is still there.

## When saves change shape

A change to how saves are kept moves the old ones the way these two moves do: the old entry stays, each step can be cut short and done again, and what a move writes goes through `TL.oldNews`, so syncing never lets it win over newer play. `tests/profiles.test.js` and `tests/files.test.js` stop the moves halfway; add to them whenever saves move.

The moves there are now (each runs whenever a page opens; each step can be cut short and done again).
- *Pokémon Roll!'s five slots* become files, on first opening it. The old entries (`game`, `slot`, `slot:n`) stay for 60 days as the way back, and `files-from` notes which text was taken from each. If an older page still open plays on, its entry no longer matches the note and the file is brought up to date (only ever forward: more moves). A file deleted since is not made again.
- *Advanced Counting's own profiles* (`profiles.js`, so the shelf shows them at once): its first is `main`, giving it its name if `main` has none; each other becomes a library profile, or joins one of the same name, with its best results (`look-records`). Empty ones that were never named are left out. The id is made from the old one and the name, so two synced devices make the same profile. The old entry stays, and `look-profiles-from` notes what was taken; more play on an older page is merged in (best results only get better), unless those scores were reset.
- What a move makes is written as *old news* (`tl-sync-old`): syncing sends it with the time 1, so a device that updates later can never put its older copy over what someone has played since.

## Syncing

One code covers every profile on a device; which one is playing is each device's own. Each profile, file and name is an entry of its own, so the newest wins for each and nothing else is touched.
- Linking a device that has saves asks whether they are the same person's. If they are, the synced ones win and this device's are gone, and it says so before it links. If not, this device's saves become a profile of their own first, so both people keep everything.
- Inside a game only that game's own entries wait for a reload; another person's game, or another game, is put in place at once with no notice.
- The server's limits: 900 KB a save, 8 MB a code. A code that is full drops the oldest *replaced saves* first instead of refusing everything.
- **No way back to an earlier save** (Patrick, January 2, 2027: "I think we can remove restoring an earlier save"). So deleting a profile, resetting a game and linking a device each say that it can't be undone.

## A save that no longer opens

`readSave` in `engine/app.js` decides whether a saved game can go on: it must open, show its view and list its moves. When it can, nothing is said, whatever changed. When it can't, the player is told the rules changed and asked to start a new game (Patrick: "only say the rules changed if it broke the save"). `.claude/skills/change-game-rules/SKILL.md` says what to do about it.
