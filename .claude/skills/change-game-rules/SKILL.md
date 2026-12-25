---
name: change-game-rules
description: Changes the rules, numbers, cards or computer players of a version 2 game in the Tabletop Library, and keeps saves, recorded games, help text and pieces in step. Use when Patrick asks for a rule tweak, a balance change, new or edited cards, or a fix to how a game plays.
---

# Change a game's rules

Paths are from the repository's root. Only version 2 changes: version 1's copy of the game stays as it is.

1. **Read the game's `NOTES.md`** (`v2/games/<id>/NOTES.md`). An earlier decision of Patrick's may bear on this. If it has a "To consider when revising" list, this is the time: tell him what is on it, and take a line off once it is settled. For the original rules see `games/<id>/rulebook.md` and `DECISIONS.md`.
2. **Change the data, not the logic**, when it is a number, a card or a text: `data.js`, or the block at the top of `game.js`. A card list that comes from a sheet is changed in the sheet, then brought in (the game's `NOTES.md` says how).
3. **If the change needs something new** that another game could use, build it in the engine first (`.claude/skills/extend-engine/SKILL.md`).
4. **Follow it everywhere.** Search the game's folder for the old number and the old words: help, tips, captions, card text, how the computers judge, what a "close to winning" check compares with. Change what must follow, and say so.
5. **Tests**: change or add the rule's test, then run `node --test v2/games/<id>/tests/v2.test.js`. The recorded games now fail. That is expected after a rule change, and only then: if you changed no rule, find what you broke.
6. **Pieces changed?** `node v2/tools/pieces-csv.js <id>`.
7. **Record again**: `node v2/tools/golden.js <id>`. It keeps the old save from before the change on purpose.
8. **Does a game in progress survive?** Run the tests again.
   - The kept save opens and plays on: leave `version` alone. Players are told nothing (Patrick: say the rules changed only when it broke the save).
   - It fails: raise `version` in `game.js`, then record again. People with a game in progress are told that the rules changed and asked to start a new one.
9. **Is it still fair?** If the change could shift the balance, run `node v2/tools/balance.js <id>` before and after (`v2/spec/testing.md`) and give Patrick the numbers: length, ties, wins by turn order and by level.
10. **`NOTES.md`**: his change with the date, in his words, and anything you settled. Then "Finishing a change" in the root `CLAUDE.md`.

Suggest a change that follows from his (a card that became too strong, say). Don't make it.
