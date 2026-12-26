# This Means WAR! in v2

Moved onto the engine on December 23, 2026 (roadmap step 3); its table is the engine's own since December 26, 2026, in the same layout.

## How it is built

- `data.js`, `rules.js` and `bots.js`: the old game's data (the factions, the boards, every card), rules (its `Engine` script) and computer (its `Bots` script). They started as version 1's scripts. Since December 25, 2026 they are version 2's own files: change them directly (every difference from version 1 up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `table.js` lays the screens out from the engine's parts (`engine/scene.js`; the hex board from `engine/scene-map.js`) and `theme.js` holds their sizes and colours: nothing in this game draws a page of its own. The computer's next move is the table's `cue`, at version 1's pace (online, only the host's screen plays it). Units slide to where they go, and a card dealt onto the board flies there (`after`). The Undo buttons sit at the bottom left, and at the top left on a screen up to 760 px wide, so the Fallen buttons keep their place in the middle. The old game's own one-step undo while moving is still there.
- `game.js`: the old rules wrapped in `TL.defineGame`. The state is the old game's own state, with what the old page saved beside it (against the computer or pass and play, and your side).
- `pieces.js`: a deck of role cards for each side, the flags, castle markers and unit markers, for Tabletop Simulator.
- `tests/v2.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `v2/tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu with the shields and the sword, choosing a board and a side (with the paired sets), the hex board with castles, units and tunnels that turns so you sit at the bottom, your hand, deploying and moving, the battles with their cards, flags, idols, swaps and guesses, the reveals and outcomes, the pass-the-iPad covers, the faction and unit sheets, the fallen cards, How to Play and the menu.

## What differs from v1

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move (Continue).
- What Undo may not take back in Fair play (`undoStops` in `game.js`, December 26, 2026): no computer's move, card drawn, castle turned over or battle begun (its own Undo in your turn is as it was).
- The menu also has the engine's rows (Play with others, Game log and replay, Report a problem); New Game chooses the sides on the front screen (‹ Back returns to the game).
- A game in progress saved by the old page is not carried over.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (games against the computer to a captured flag, and random taps).

## What changed with the engine's table (December 26, 2026)

- An ability that shows cards to choose from draws each card on its own button (they came apart, with empty buttons between them).

## Bugs found in the old version

None so far.

## Strengths halved (Dec 24)
- Patrick: back to seven classes with strengths 1 to 7 (Assassin 1 … Leader 7), the in-between ones as halves. Everything is halved: the cards, the factions' +1/-1 (now +0.5/-0.5), the dragons (Drogon 6, Rhaegal and Viserion 5.5), Gandalf the White (+3), Last Stand (+2), Hyper Beam (+2, then -2), Mega Evolve (+4), Friendly Competition (+1 and +1.5), and The Power of Friendship's text (+0.5 each; that faction isn't offered yet). v1 is untouched.
- Nothing else needed changing: no rule or computer decision compares a strength with a fixed number, so halving everything keeps every battle's result as it was (checked move for move against version 1 when it was made). The other numbers in the rules are spaces, cards and turns.

## Each side on its own device (Dec 24)
- Pass and play is now two engine seats (Red and Blue), so it can be played online, each side on its own device: each side acts only for itself, sees the board as its own side, and gets no pass-the-device cover (the engine's frame.own). At one shared screen v1's own cover is the hand-over, as before.
- Known limit: each device is sent the whole game and draws only its own side's hand, as v1's screen does; a curious player with the browser's developer tools could read the other hand. Hiding it in the data too would mean changing what v1's screen reads.

## Settings (2026-12-25)

Settings is new here (v1 had none): beside How to Play on the main menu, and in the menu. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Earlier rulings

What was settled in version 1 is in `games/this-means-war/DECISIONS.md`. Where this file says something newer, this file wins.

## To consider when revising

Noted at Patrick's word on December 25, 2026: "We won't touch them now." Bring them up when he next revises this game, and change nothing before that. From computers playing each other (`node v2/tools/balance.js this-means-war`), so people may fare differently.

- **The factions are uneven:** Benders win 70% of their games, Mordor 45%, Fellowship 43%, Survivor 38%, Game of Thrones 36%, Pokémon 26%. Even would be 43%, since 14% end with no winner. The computer plays them simply, and the bug below may be part of it.
- **A bug, not fixed (found December 25, 2026 by the fairness tool):** with the Survivor or Benders factions a card can end up in two places at once, mostly after a retreat or Allegiances. About 1 game in 8 with factions; never with the Basic cards.
- Between two computers, about 1 game in 4 with the Basic cards runs into `maxTurns` and is a draw.
