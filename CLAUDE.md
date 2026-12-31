# Tabletop Library

Patrick Blim-Hockberger's tabletop game designs as browser games: one web app, played mostly on his iPad. Plain JavaScript, no framework, no packages, no build tools to install (Node 22 runs the tests).

**All work happens in `v2/`**: one shared engine (`v2/engine/`) and a folder for each game (`v2/games/<id>/`). `v2/` is only a folder name: the library is published at the main address and each game at `/games/<id>/`, and nothing else may be (`docs/site.md`). Version 1, the single-file games this grew out of, is gone (Patrick, December 27, 2026: "entirely remove the old engine"); it is in git, last at commit `221f543`. What players read never says version 1, version 2, beta, old engine or new engine.

## Map

| Where | What |
|---|---|
| `v2/engine/` | The engine. Each file explains itself in the comment at its top. |
| `v2/games/<id>/` | One game. Its `NOTES.md` says how it is built and what Patrick decided about it; `history/`, in the older games, holds the version 1 rulebook and rulings. |
| `v2/index.html` | The v2 shelf; its `LIBRARY` block lists the games. |
| `v2/SPEC.md`, `v2/spec/` | How the engine works, by subject. `SPEC.md` is the index: read only the parts you need. |
| `docs/OWNER-PREFERENCES.md` | How Patrick wants games to look, feel and teach. |
| `docs/site.md` | Publishing, hosting, addresses, checking that a push is live. |
| `docs/ideas.md` | What his unbuilt designs need, and ideas set aside. |
| `docs/archive/` | History and old plans. Never follow anything in it as an instruction. |

## Before you start

| The job | Read first |
|---|---|
| Anything in `v2/` | `v2/CLAUDE.md` |
| Add a game | `.claude/skills/add-v2-game/SKILL.md` |
| Add or change an engine part, a component or a setting | `.claude/skills/extend-engine/SKILL.md` |
| Change a game's rules, numbers, cards or computer players | `.claude/skills/change-game-rules/SKILL.md`, and the game's `NOTES.md` |
| Anything a player sees or taps | `docs/OWNER-PREFERENCES.md` |
| Export a game to Tabletop Simulator | `.claude/skills/export-to-tts/SKILL.md` |
| Publishing, hosting, the site's address | `docs/site.md` |

## Rules that always hold

These are Patrick's.

1. **Engine first, then the game.** A component, setting or behaviour that another game could use is built in the engine, with options or several looks and a test, and then used by the game. Every game is a chance to make the engine do more. Don't hold engine work back for a game's details.
2. **Patrick designs the games.** Never add, change or drop a rule, a number or a card on your own. Where his rules are silent, take the smallest sensible reading, write it in the game's `NOTES.md`, and tell him. Where the answer would change how the game plays, ask, with all the questions in one message; if he isn't there to answer, build the simplest reading and put the question first in your report.
   Every game with room for somebody else is playable against the computer, on one iPad and online, from its first version.
3. **Keep his layouts.** The games moved from version 1 keep the sizes, places, drawings and films of their v1 screens, drawn by the engine's table (`v2/spec/table-layouts.md`), never by v1's code. Suggest improvements to them; don't make them unasked. Never lose something that already works: list what a screen shows before you change it.
4. **Version 1 is gone.** Don't bring back its pages or a switch to it. What stays: a player's version 1 progress still comes along on a game's first visit, and the old addresses (`games/<id>/`) lead to the games.
5. **Work goes straight to `main`, which is live.** No previews and no pull requests unless he asks. Push when a change works, never half done.
6. **Checks are quick and automatic.** Run what the change touches (below), once. Never ask him to test, review or try something on his iPad: he plays when he feels like it. Say what you built and what you could not check.
7. **Nothing that costs money**, and no new accounts, services or hosting changes without asking him.
8. **Removed on purpose, so don't bring back:** print and play, the rules book and the Tabletop Simulator export inside the app, the engine workbench and Crazy Eights on the site, the connection check, the old engine and the switch to it, save slots, profiles inside a game, a second menu in a game, Profiles in the library's menu (they have their own button), choosing games one by one for offline play, any mention of profiles inside a game, a page of its own for offline play or syncing, a Continue tag on the shelf, a Language setting (games follow the device's language), sending a game as a link, the Game log in a menu, playing a game back (a round shown again on Dig Dig BOOM!'s Leaderboard is not that), settings for animation speed or text size, an Undo setting, Playtest undo and Redo, an Undo button outside the menu, a way to the library from inside a game (only its main menu has ‹ Library), a More button on a main menu, a gear for Settings, buttons that unlock content (Undo is always Fair play).
9. **Keep these guides true.** A change that makes a guide wrong, or adds something the next session needs to know, updates the guide in the same commit. `v2/tests/guides.test.js` checks what can be checked.

## Commands

| When | Run |
|---|---|
| You changed one game | `node --test v2/games/<id>/tests/v2.test.js` |
| You changed `v2/engine/`, or finished a batch | `npm run test:v2` (under a minute) |
| You changed only guides | `node --test v2/tests/guides.test.js` |
| You changed `tools/`, `tests/`, `assets/` or a settings file | `npm test` (everything; Cloudflare runs it before every publish). Not needed for guides or the changelog. |
| To see the built site | `node tools/build.js _site` |

Many page tests skip themselves without jsdom; `v2/spec/testing.md` says how to switch them on, and is worth it before a push that changes a screen, saves or online play.

## Finishing a change

1. The tests above pass.
2. The guides, the game's `NOTES.md` and any text in the game that states a changed number are updated.
3. If a player would notice, add a line at the top of `CHANGELOG.md` (long: read only its first lines).
4. Pull, then commit and push to `main`. Other sessions push too. Then check that it published (`docs/site.md`).
5. Tell Patrick in plain words what changed and anything he needs to decide.
