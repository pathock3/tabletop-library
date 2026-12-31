# Achievements and the boxes (SPEC 3.5c)

Files: `engine/achievements.js` (which, and who has them), `engine/medals.js` (how a game shows one), `engine/box.js` (the box), `engine/offline/achievements-shelf.js` (the library's panel). Each explains its calls at the top. What Patrick wants of them: "Achievements" in `docs/OWNER-PREFERENCES.md`.

## Giving a game its own

1. Write `achievements.js` in the game's folder: `TL.achievements.define('<id>', [ … ])`, each `{ id, tier, title, text, when }`. The game needs at least one gold and one platinum; one that can't be reached yet has `soon: true` instead of `when`.
2. Load it in the game's `index.html` before `game.js`, and in `index.html` after `engine/achievements.js`. The library runs it without the rest of the game, so only a `when` may use the game's other files.
3. `when(state, x)` is asked after every move, on the whole state. What a goal needs to know (never bombed, won in five turns) has to be in the state: add it there, and see `.claude/skills/change-game-rules/SKILL.md` about saves.
4. Say in the game's `NOTES.md` what Patrick decided, and test each `when`.

An `id` never changes. A goal that is dropped leaves its entry behind and does no harm.

## What the engine does by itself

- **The lists**: Achievements is one of the engine's rows in every game's menu, and `t.achievements(look)` puts it on the main menu.
- **Who gets it**: the profile playing. With several people at one screen, any of them who reaches it gets it for that profile (Patrick, December 31, 2026); a computer player never does. A goal that must not be this easy to arrange (you play both sides) looks at `x.players`. Online, each device its own person; somebody who watches gets none.
- **When it is shown**: in the middle of a game a note at the top, once dice and films are done. At the end the party first, then the end screen, then the achievements one by one in a strip under it; the end screen gives up that much room, so nothing is covered. The game says it is over with `won(t)`: while that is null (a last recap before the winner) they wait.
- **The box**: with every gold achievement it turns gold, then platinum once both tiers are complete. The moment comes at the end of a game or on the main menu, never in the middle.
- **The library's two goals**: every game on the shelf that is open counts. Gold everywhere lays gold into the shelves, platinum everywhere turns the room into a night sky. Both stay when a game is added.
