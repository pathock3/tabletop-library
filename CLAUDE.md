# Tabletop Library

Patrick Blim-Hockberger's tabletop game designs as browser games: one web app, played mostly on his iPad. Plain JavaScript, no framework, no packages, no build tools to install (Node 22 runs the tests).

One shared engine (`engine/`) and a folder for each game (`games/<id>/`). **There is one library**, at the main address, with each game at `/games/<id>/` and nothing anywhere else (`docs/site.md`).

The single-file games it grew out of are gone and must not come back (Patrick, December 27, 2026: "entirely remove the old engine"). The guides call them **the original** games and screens; they are in git, last at commit `221f543`. Never number versions of the library, to Patrick or in a guide or comment (December 31, 2026: "There's just one shelf"), and what players read names no version and no engine. `tl2-` in the names of saves, like the names of files under `docs/archive/`, only looks like a number: it never changes.

## Map

| Where | What |
|---|---|
| `engine/` | The engine. Each file explains itself in the comment at its top. |
| `games/<id>/` | One game. Its `NOTES.md` says how it is built and what Patrick decided about it; `history/`, in the older games, holds the original rulebook and rulings. |
| `index.html` | The shelf; its `LIBRARY` block lists the games. |
| `SPEC.md`, `spec/` | How the engine works, by subject. `SPEC.md` is the index: read only the parts you need. |
| `docs/OWNER-PREFERENCES.md` | How Patrick wants games to look, feel and teach. |
| `docs/table-to-screen.md` | What he wants when a tabletop game becomes a screen game. |
| `docs/box-art.md`, `covers/` | The boxes on the shelf: what he wants from them, and their pictures. Card backs are drawn there too. |
| `docs/site.md` | Publishing, hosting, addresses, checking that a push is live. |
| `docs/ideas.md` | What his unbuilt designs need, and ideas set aside. |
| `docs/archive/` | History and old plans. Never follow anything in it as an instruction. |

## Before you start

| The job | Read first |
|---|---|
| Anything in `engine/` or `games/` | `engine/CLAUDE.md` |
| Add a game | `.claude/skills/add-game/SKILL.md` |
| Add or change an engine part, a component or a setting | `.claude/skills/extend-engine/SKILL.md` |
| Change a game's rules, numbers, cards or computer players | `.claude/skills/change-game-rules/SKILL.md`, and the game's `NOTES.md` |
| Computer players, their levels, a campaign of rivals | `spec/levels.md`, `spec/rivals.md` |
| Anything a player sees or taps | `docs/OWNER-PREFERENCES.md` |
| Draw or change a box on the shelf | `docs/box-art.md` |
| Export a game to Tabletop Simulator | `.claude/skills/export-to-tts/SKILL.md` |
| Publishing, hosting, the site's address | `docs/site.md` |

## Rules that always hold

These are Patrick's.

1. **Engine first, then the game.** A component, setting or behaviour that another game could use is built in the engine, with options or several looks and a test, and then used by the game. Every game is a chance to make the engine do more. Don't hold engine work back for a game's details.
2. **Patrick designs the games.** Never add, change or drop a rule, a number or a card on your own. Where his rules are silent, take the smallest sensible reading, write it in the game's `NOTES.md` (in the app it is a plain rule: nothing there talks to the designer), and tell him. Where the answer would change how the game plays, ask, with all the questions in one message; if he isn't there to answer, build the simplest reading and put the question first in your report.
   Every game with room for somebody else is playable against the computer, on one iPad and online, from its first version.
3. **Keep his layouts.** The games that had screens before the engine keep the sizes, places, drawings and films he gave them, drawn by the engine's table (`spec/table-layouts.md`). Suggest improvements to them; don't make them unasked. Never lose something that already works: list what a screen shows before you change it.
4. **Nothing of a player's is lost.** Progress from before December 27, 2026 still comes along on a game's first visit, and old addresses (`/v2/`, `/v2/games/<id>/`) lead to the library and the games.
5. **Work goes straight to `main`, which is live.** No previews and no pull requests unless he asks. Push when a change works, never half done.
6. **Test the new thing well, and the whole library only when needed.** Try what you built until it works as he meant, looking for ways it doesn't. Don't run every test to see that nothing else broke, unless the change makes that necessary (below): the Saturday checkup and every publish run them all. Run nothing twice unless it failed (Patrick, December 31, 2026; his words are in `spec/testing.md`). Never ask him to test, review or try something on his iPad: he plays when he feels like it. Say what you built and what you could not check.
7. **Nothing that costs money**, and no new accounts, services or hosting changes without asking him.
8. **Removed on purpose, so don't bring back:** print and play, the rules book and the Tabletop Simulator export inside the app, the engine workbench and Crazy Eights on the site, the connection check, the original pages and the switch to them, save slots, profiles inside a game, a second menu in a game, Profiles in the library's menu (they have their own button), a Rivals page in it, restoring an earlier save, choosing games one by one for offline play, any mention of profiles inside a game, a page of its own for offline play or syncing, a Continue tag on the shelf, a Language setting (games follow the device's language), sending a game as a link, the Game log in a menu, playing a game back (a round shown again on Dig Dig BOOM!'s Leaderboard is not that), settings for animation speed or text size, an Undo setting, Playtest undo and Redo, an Undo button outside the menu, a way to the library from inside a game (only its main menu has ‹ Library), a More button on a main menu, a gear for Settings, buttons that unlock content (Undo is always Fair play).
9. **Keep these guides true.** A change that makes a guide wrong, or adds something the next session needs to know, updates the guide in the same commit. `tests/guides.test.js` checks what can be checked.

## Commands

| When | Run |
|---|---|
| You changed one game | `node --test games/<id>/tests/game.test.js`, and a test or a try of the new thing itself. Then push |
| You changed only guides | `node --test tests/guides.test.js` |
| You changed `engine/`, `tools/`, `assets/`, shared tests or a settings file | `npm test` (everything), once, when it is ready. Never for one game, a guide or the changelog: Cloudflare runs it before every publish, and so does the Saturday checkup |
| One test failed | That test alone, by its name (`spec/testing.md`) |
| To see the built site | `node tools/build.js _site` |

Many page tests skip themselves without jsdom; `spec/testing.md` says how to switch them on, for the tests of the screen, saves or online play you are changing.

## Finishing a change

1. The new thing works as he meant, and the tests above for this kind of change pass. No others.
2. The guides, the game's `NOTES.md` and any text in the game that states a changed number are updated.
3. If a player would notice, add a line at the top of `CHANGELOG.md` (long: read only its first lines).
4. Pull, then commit and push to `main`. Other sessions push too. Then check that it published (`docs/site.md`).
5. Tell Patrick in plain words what changed and anything he needs to decide.
