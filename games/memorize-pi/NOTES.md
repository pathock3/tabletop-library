# Memorize Pi

Patrick's memory app for the first 100 decimal places of pi, and the prototype of a printed deck of 101 cards. Built on the engine from Patrick's spec (December 2026). It never checks an answer: the player says when they made a mistake.

- `data.js` digits (copied from the spec, never calculated), row colours, how long the celebrations last · `rules.js` the rules (`Engine`) · `table.js` the screens (which of the engine's parts stand where), `theme.js` their sizes and colours · `game.js` the engine definition · `pieces.js` the 101 printed cards (`pieces.csv`).
- Everything on the screen is drawn by the engine's table (`engine/scene.js`): the cards turn over, glide and find their size there, and so do the celebrations (`cue`). The grid is the engine's front screen; a row or a Gauntlet run is a game on its table. What is kept for good (rows cleared, best run) is `look-progress`, for each profile.
- Nothing on a card changes but which side is up. Outlines and movement are around the cards.

## Calls the spec does not cover

- **An upright iPad shows an open row as two lines of five**, like a phone. In one line the cards would be no bigger than on the grid. Sideways it is one line of ten. (`sizes()` in `table.js`: `lines`.)
- **Turning a card back down during an attempt is fine**: the row clears when all ten are up.
- **During a celebration the cards, Flip all up and Flip all down wait**; I messed up and Back to grid work. The row counts as cleared from the tenth flip, so closing the app then keeps it.
- **Stop before the first flip** goes back to the grid and records nothing. I messed up needs a flipped card.
- **A Gauntlet closed in the middle is not kept.** Its result counts from I messed up, Stop or card 100. A page the iPad loads again by itself goes on where it was (`reload: 'table'`; December 31, 2026).
- **Practice row 3**, beside Try again when a Gauntlet ended with a miss (Claude's overnight review, December 31, 2026): straight to the row of the missed digit, as if it was opened from the grid. After Stop or all 100 there is no such button. (`practice` in `rules.js`: a move, since a game can't start another from its table.)
- **What is celebrated** (Claude's overnight review, December 31, 2026): a row; the tenth row to be cleared, whichever it is, as big as all 100 digits; a new best in the Gauntlet, with confetti. During a run the count shows the best to beat.
- **How to learn a row** is the first thing in How to play: Flip all up, study, Flip all down.
- **The bright button in a row says what comes next** (Claude's overnight review, December 31, 2026; `nextStep` in `rules.js`): Flip all up in a row never cleared, until a card has been up, so a beginner studies first; Flip all down after studying or a miss. During a try neither is bright, since Flip all down would throw the try away.
- **The missed card gets a white and red frame**, and words say it (“Digit 23 is 4.”): when a Gauntlet ends, and in a row after I messed up (the card flipped last), until Flip all down. White too, so that it shows on the red row and without telling colours apart (Claude's overnight review, December 31, 2026).
- **No Undo button and no online rows** (the spec leaves out anything online; a flip is taken back by flipping again), so the menu does not have the engine's rows, and Settings leaves out the Undo rule.
- **Sounds**: cards turning, a cleared row, a new best, all from the engine's shared set (Patrick, December 31, 2026).
- **No ☰ on the grid** (Patrick, December 28, 2026: main menus are alike): How to play and Settings are buttons under Checkpoints and Gauntlet, and Reset progress is in Settings, under Reset game data. That asks one question (Claude's overnight review, December 31, 2026): it had two boxes to tick, one of them for “the row or run on the table”, which nobody can go back to anyway. Sideways the buttons are on the left, under ‹ Library, and the cards on the right.
- **A tap brings the next row at once** (Patrick, January 1, 2027, of every game: a tap skips or speeds up an animation; `spec/taps.md`). Settled by me: the big parties, for all ten rows and for all 100 digits, are left whole.

Checked in a simulated browser only, not on a real iPad.

## Achievements (January 1, 2027)

One gold, **All 100 digits**: clear all ten rows, which the game already celebrates as its biggest moment (Claude's reading of "completing the campaign"). Rows cleared before count. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| Halfway round | 50 digits right in one Gauntlet run | for who knows half of it by heart |
| Full circle | all 100 in one Gauntlet run | for who knows it all: the game's whole point |

A best run from before counts. In `achievements.js`; how: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Checkpoints, Gauntlet, Flip all down and I messed up (the two a player presses at every digit).
