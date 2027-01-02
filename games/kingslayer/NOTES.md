# Kingslayer

Moved onto the engine on December 23, 2026 (roadmap step 3); its screens are drawn by the engine's table since December 26, 2026.

## How it is built

- `data.js`, `rules.js` and `bots.js`: the original game's data, rules (its `Engine` script) and computer houses with the Rules Lab's simulator (its `Bots` script, with `Sim`). Since December 25, 2026 they are this game's own files: change them directly (every difference from the original up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `table.js`: the screens, laid out from the engine's parts (`engine/scene.js`, since December 26, 2026): the main menu, the new-game screen, the table of houses, the round summaries, the Rules Lab and Simulate, in the original layout. `theme.js` has their sizes and colours. The Undo buttons sit at the top left, beside the ☰ button. With a saved game, or on a low screen, the main menu is drawn just small enough to fit (`whole`).
- `game.js`: the original rules wrapped in `TL.defineGame`. The state is the original game's own state plus the last summary read. The computer houses play inside each of your moves, exactly as far as the original screen let them.
- `pieces.js`: the council and duration cards, a vault and a banner for each house, coins, the crown and the Royal Treasury track, for Tabletop Simulator.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu, the new-game screen (houses, level, Teach me), the table of houses, the ravens with bribes, the banners (tap twice), the council cards and their modes, the round summaries, How to play, the tips, the Rules Lab with its presets and notes, and Simulate. Your settings, rule changes, presets, notes and the tips you have seen come along once.

## What differs from the original

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move.
- What Undo may not take back in Fair play (`undoStops` in `game.js`, December 26, 2026): nothing the other houses answered or voted, nor cards that came to you.
- Rules in this game, a row of its own in the menu, says what was changed and which council cards are in it. The Rules Lab opened from the end of a game is on the front screen.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (whole games, Play again, the Rules Lab and Simulate).

## Bugs found in the original game

- A council card played for the round (Opportunist, Propaganda, Psychopath, Royal Spy, the Prince) went to the discard pile twice, so the deck filled up with copies of these five. Fixed December 31, 2026 (Claude's overnight review); a game saved before keeps the copies it has.

## Friends in computer houses (Dec 24)
- Patrick asked for friends online to take the computer seats. Every house is now an engine seat: you, then a computer player for each other house, named after its house once the game is dealt (the engine's new `seatNames`). Online, the host can hand a computer house to a friend ("Play Tyrell") and take it back; the friend plays it from their own screen, with its coins and cards, and the computer carries on from where they left off when it gets the house back.
- Each person reads their own round summary; the computer houses wait until everyone has read it. The negotiation and the vote wait for every person, as they wait for you on your own.
- The screen's house is the screen's seat (the original's fixed ME follows it); every move is made by its own seat, so a house can't act for another.

## Settings (2026-12-25)

Settings is new here (the original had none): beside How to play on the main menu, and in the menu. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Decisions from the original game that still hold

- It is a **playtest table**: one person against computer houses, to try rule ideas without gathering people. Talking is replaced by ravens (preset messages, with coins as a bribe); there is no timer.
- **The Rules Lab** keeps changes as differences from the rules in `data.js`. A new rule needs its number in the data, its effect in `rules.js`, a control in the lab, and a line in the rules text.
- Gaps in the 2022 rulebook were filled by Claude, not Patrick; they are in `games/kingslayer/history/DECISIONS.md`. **Still ours, he has not confirmed them:** the payout tracker's numbers, 2 starting coins, the lengths on the duration cards, the sovereign's own vote counting like anyone's, and no fee for voting late (nobody can be late here). How to play named them as "my guesses" until January 2, 2027; now it gives the rules only, and the 2022 rules are "the usual rules" there and in the Rules Lab (Patrick: nothing "designer facing in the app"). Not built: Winter is Coming, objectives, 7 Kingdoms, the sovereign deck, pass and play.

## Computer houses (December 31, 2026, Claude's overnight review)

- **The levels are the library's three** (January 1, 2027, `spec/rivals.md`): casual, skilled and master, with the names the engine gives them. Where these notes say Easy, Normal and Hard, they mean those, in that order; saves, kept choices and the gold carry over. Only the names changed. A simulated newcomer wins 15, 6 and 1% at a table of six, where an even share is 17% (`--climb`).

- **Hard is the strongest level now** (it was the weakest: noted December 25, 2026). It paid a bribe in half of its ravens and gave away more than the crown brought in. A level now bribes only when the crown is worth it (`bribeFor` in `data.js`: the treasury, or the sovereign's next payout), and Hard writes to every house once before it writes to one again (`spread`). Four houses, two of each: Easy 18%, Hard 32% a house (was 36 and 14); Normal 22%, Hard 28%. Six, all three levels: Easy 5%, Normal 11%, Hard 34% (was 17, 18, 15).
- **What the houses do with a raven, at every level**: asking for a vote, or kind words in an Assassins round, count once a round from each house (five "Vote for me" to everybody won a scripted person nine games in ten); a raven or bribe in the last beat is heard (it was ignored); coins from the sitting sovereign count (they were thrown away); the house that votes last with the Grand Maester looks at the banners it saw.
- A scripted person who writes to every house once a round, never bribes, and votes with last round's votes in mind wins about 78% against five Easy houses, 75% against Normal and 50% against Hard.

## The round summary (December 31, 2026, Claude's overnight review)

- It names who backed a new sovereign, says when a tie kept the old one, and lists the council cards used in the open (`told` in the state: a theft, an accusation, the Lord Commander's change were never shown before). Beside a house that promised you its support: whether it kept its word (not when the Lord Commander changed its banner).
- At the end every vault is opened. How to play says they are secret until then.
- During the argument a short note says what another house just did, and who was named to the council; a card you played for this round stays in sight. The Lord Commander sees the count of votes. The button to go on stays in reach on a long summary.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: steel, wax and parchment. Ravens, banners set down one after another, the seal of the council, a blade only when somebody is in danger, and the crown when it changes heads. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Play online** (Patrick, December 27, 2026) is the People answer on the New game page: a friend takes one of the computer houses.

## Achievements (January 1, 2027)

One gold, **The crown is yours**: win a game against the computer on the top level. Patrick, December 31, 2026: "just beating the computer on hard difficulty one time". A game with rules changed in the Rules Lab counts for none of them (Claude's call: with 4 coins to win anybody could). A win shared with a computer on that level does not count. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| The Kingslayer | hold the Kingslayer card while the sovereign votes for you, and take the crown | 1 in 12 games with five houses |
| Power behind the throne (extra) | win on Skilled or harder without ever having been sovereign, also not at the start | 1 in 100 or fewer between computers, who do not try for it: that is why it is extra |

`watch` remembers who has worn the crown, and the card, which is gone by the time the votes are counted. In `achievements.js`; how: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: the gold one. The houses are pieces. At the end of a round on a phone the button stays at the bottom over a list that scrolls.
