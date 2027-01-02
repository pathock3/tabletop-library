# Moments that fill the screen

SPEC 3.5i. The code is `engine/scene-win.js`; `tests/full-screens.test.js` finds a game that brings its own.

**The rule (Patrick, January 1, 2027):** "when it has that celebration that says you beat the dragon, you can still see the game behind it, and that makes that screen look worse. So don't make it transparent." And: "Update it in the engine, and ensure any game with a similar screen uses the engine."

## Which moments

A moment that takes the place of the table and tells how something came out: a win, a loss, a draw, the end of a round or a level, a battle's result, a champion, a finale. Nothing of the table shows through it, at its edges, or while it comes and goes.

Not these: **pop-ups**, which lie over a game that goes on behind them (menu, rules, tips, notes, a card looked at closely, a question or a choice). They keep a shade one can see through. And **pages**, which are the table itself at that moment (`t.screen` with the final standings): they have no table behind them.

## How

- **A win** is `won(t)` in the table: `{ key, words: 'You win!', note }` when the game is won. The engine holds the party first and only then shows the end screen (`t.cheered`: the party has said who won). `lost: true`: the computer won, no party. `small: true`: a level on the way, confetti only. Every game has it (Patrick, December 27, 2026); `tests/golden.js` checks it.
- **Everything else** is `t.full(kids, { look, key, … })`: a part that covers the table, with the engine's background. The game's own class (`look`) says where its parts stand, never what is behind them. Its `z-index` goes over everything on the table, a frame around it too, and under the pop-ups. It lies over the whole screen, never inside a part of the table: a part covers only itself, and the bar at the top still shows. One that shakes takes its colour along past its edges (Dig Dig BOOM!'s `.over.boom.fx`).
- **What everybody has at the end**, piece by piece: `t.podium(rows)`.
- **The colour** is found on the table: the strongest one among its backgrounds, made deep enough for light words. `table.back: '#9a5f18'` is another one for the whole game, `back` in `t.full` for one moment (Dig Dig BOOM!'s red one).
- **Coming in:** fade or move what is on the screen, never the screen. One that waits for the last card to turn is hidden until then (Advanced Counting: `visibility`), not half there.
- **Alerts** for an achievement lie above all of these (`spec/achievements.md`).
