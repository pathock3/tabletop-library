# Stackjack

Moved onto the engine on December 23, 2026 (roadmap step 3); its table is the engine's own since December 26, 2026, in the same layout.

## How it is built

- `data.js`, `rules.js` and `ai.js`: the original game's data, rules (its `Engine` script) and computer players (its `AI` script). `data.js` and `rules.js` carry Patrick's playtest changes (below). Since December 25, 2026 they are this game's own files: change them directly (every difference from the original up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `table.js` lays the screens out from the engine's parts (`engine/scene.js`) and `theme.js` holds their sizes and colours: nothing in this game draws a page of its own. The computer players' next move is the table's `cue` (online, only the host's screen plays them). A card drawn flies in from its deck, and a chip slides to its new space (`motion`). The Undo buttons sit at the top right, left of ☰ Menu.
- `game.js`: the original rules wrapped in `TL.defineGame`. The state is the original game's own state. The original rules keep one object per card and share it between the card list, the decks and the lines; every copy through JSON (each move, each save) splits them, so `decode` joins them up again.
- `pieces.js`: each player's nine number cards, the wild cards (two of each), score chips and the score track, for Tabletop Simulator.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu with its fan of cards and chips, the table with your line and the other players', the cards and decks to look at, the leaderboard chips that slide, the round results, the draft, the end with each round's points, How to Play, the tips, the log and Settings. The tips you have seen come along once.

## What differs from the original

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move (Continue).
- What Undo may not take back in Fair play (`undoStops` in `game.js`, December 26, 2026): no computer player's move, card drawn, look into a deck or end of a round.
- A game in progress saved by the original page is not carried over (it would start fresh here).

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (a whole game against the three computer players, and random taps).

## Bugs found in the original game

- The original page saves a game as JSON and loads it back as it is (Continue). That splits each card's shared object in two, so after a Continue a card's change (who holds it) may not show everywhere it should. This game joins them up again on every load.

## Patrick's playtest changes (Dec 24)

His notes: the computers played far too fast and always held the tiebreaker; fewer points each round; a smaller starting deck; you can't go over 21 points; turn-based play around the circle; and a draft of one row per pick.

- **Turns go around the table.** On your turn you hit or pass (or Double Down); a card's once-per-round ability doesn't end your turn. The round's first player starts. Only the player whose turn it is can act; their panel is lit in their own colour and the line under the table says whose turn it is.
- **Points:** 4/3/2/1 for four players (the game always seats four), and a bust scores 0 (Side Bet still adds 1 when another player busted too). Other counts the same way: first scores as many points as there are players, down to 1 for last (2 players 2/1, 3 players 3/2/1, 5 players 5/4/3/2/1, 6 players 6/5/4/3/2/1). Patrick first asked for 3/2/1/0, then changed it to this the same morning.
- **Three cards to start (Patrick, Dec 25):** each round everyone starts with three cards face up in their line (the original: two). Settled here: as with the original's two, only the last card dealt counts as drawn, so its "when drawn" ability runs and the first two are simply dealt; a deck shorter than three deals what it has. A deal that busts gets the usual bust check (a trick to save it, if you have one): in simulated games about 1 deal in 1,000.
- **Starting deck:** one each of 1 to 8 (8 cards; Patrick, Dec 25). It was two each of 1 to 5 on Dec 24, and 1 to 9 in v1.
- **Land on exactly 21** (13 in a quick game): points that would take you past it aren't scored, and the round results say so ("+3 would pass 21").
- **The draft:** a row of one wildcard per player; everyone takes one, fewest points first; then a fresh row, and everyone takes another.
- **Computer players** decide at once on their turn; the move before it stays in view for 0.9 seconds (data `aiTurnMs`), and a drawn card flies in from its deck (the engine's new `TL.motion`). The per-level speeds idea was dropped by Patrick once play became turn-based.
- With one each of 1 to 8 (Dec 25), 60 games of four computers: about 9 rounds a game (7 to 12 in most; 13 at most), a bust in 13% of lines, about 5 cards in a line. With the Dec 24 deck (two each of 1 to 5): 9.3 rounds (6 to 13; 20 at most), 13% busts, 6.5 cards. A quick game (13 points): 5.6 rounds either way. With three cards to start (Dec 25): 8.8 rounds (6 to 11 in most; 16 at most), 13% busts, 5.1 cards in a line, 2.1 hits a round per player (3.1 with two cards).

## Claude's overnight review (December 31, 2026)

Patrick asked for every game to be reviewed and improved overnight; what follows was settled by Claude, not by him.

- **Last Call** works only from its owner's line: if its player busted, or gave the card up after an earlier Last Call (Holdout, Stacker), it does nothing. The round used to stop with an error there. Two Last Calls in one line now give 1 Load each (only the first did).
- **An ability under way is finished** even if its card leaves the line meanwhile: Double Down's second hit still comes when Double Down itself was given up after the first.
- **The levels are the library's three** (January 1, 2027, `spec/rivals.md`): casual, skilled and master, with the names the engine gives them. Where these notes say Easy, Medium and Hard, they mean those, in that order; saves, kept choices and the gold carry over. They still sit at one table, each called by its level, and play as they did.

- **One player who makes mistakes** (Patrick, January 2, 2027, for every game; `ai.dials` in `data.js`). Until then each level had a way of thinking of its own, told below; now all three are the one called Hard there. Two dials make it worse. `hasty` is how often it decides in a hurry: it hits on 14 or less without counting what its deck still holds, aims at whoever leads, and forgets half the time that a card of its own could do something. `doubt` is how far off its idea of a wildcard's worth may be in the draft. Casual is in a hurry half the time and drafts anything, Skilled 15% of the time, Master never.
  At the table of a new game (one of each and a person) a good player wins 27 games in 100, Casual 5, Skilled 24 and Master 43; a beginner wins 7. So Master needs no mistakes: luck leaves everybody a chance. Between them they stand as before (8, 24 and 43%; `node tools/balance.js stackjack --ladder`). With two players only, which the game never offers, the old Skilled beat the old Master.
- **The computer players** (`ai.js`; their numbers in `data.js`, `ai`). Hard was no better than Medium (25% and 29% of games per seat at a table of Easy, Medium, Hard, Medium; Easy 16%). None of them knew that a game is won on exactly 21, so they sailed past it.
  - **Hard** imagines how the round may end for the others, gives each total it could stop on a worth (the points of that place, and how good that many points are on the way to exactly 21: 17 and 18 are better than 20), and counts through its own deck for what a hit is worth. It gives Load where it helps itself, and uses a trick or an ability only when it gains.
  - **Medium** weighs hit or pass the same way, but every point is worth the same to it, and it uses its cards by simple rules.
  - **Easy** still hits up to 14, and only thinks when this round could win it the game.
  - Hard and Medium draft by what each wildcard was measured to add (`draftWorth`), a little unsure of themselves (`draftDoubt`), so they don't always take the same card. Easy picks anything.
  - Now, at the same table: Hard 44%, Medium 24%, Easy 8%. They still use only what their seat may see (a test shuffles the hidden cards and expects the same answer). A decision takes a few thousandths of a second.
- **Squeeze (4+ cards) and Hot Streak (5+) stay as they are.** Raising them to 5+ and 6+ was suggested to Patrick on December 24. Measured: Squeeze finds a target 66% of the time it is drawn (36% at 5+), Hot Streak pays 51% (24% at 6+); owning either adds slightly less to a round than the average wildcard (-0.04 and -0.02 points), so neither is too strong.
- **How long a game lasts:** about 9 rounds, 12 or fewer in 95 of 100 games, 25 at most in thousands: landing on exactly 21 never went on for ever.
- **Screens:** with an iPad on its side the round results stand two and two (Continue was below the edge of the screen); on a phone the end's table of rounds fits 14 rounds (8 were already too wide), and the smallest words have a smallest size. On an iPad held upright nothing changed size.
- **Side Bet's words** said that you rank above other players who busted; what it does is score 1 point when another player busted too, so it says that. What it does is unchanged. The round results name it, and say who picks first in the draft (Run, Sandbag).
- **The line at the top** says "2nd place wins you the game" once a place in this round would land you on exactly 21 points, instead of "Land on 21 points".
- **The line under the table** tells all that came of the last move ("Hard draws Shill. You take 1 Load from Hard."), not only its last part, and says "You draw 8" where it said "You draws 8" (`toYou` in `rules.js`, `lately` in `table.js`). A card with nobody to target is named.
- **How to play's picture** of the points showed three players (3, 2, 1); the game seats four, so it shows 4, 3, 2, 1 as its words do.

## Settings (2026-12-25)

Settings is the engine's screen, with Show every tip again. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Earlier rulings

What was settled before the move to the engine is in `games/stackjack/history/DECISIONS.md`. Where this file says something newer, this file wins.

## Several people at one iPad (December 31, 2026)

Patrick's rule of December 27, 2026 (every game with room for somebody else can be played against the computer, on one iPad and online); how it works here was settled by Claude overnight, not by him.

- **Pass & Play** on the main menu stands beside Play online, in that button's old row, so nothing else moved and a game against the computers is still one tap. It asks for 2, 3 or 4 people and their names (kept on the device; left empty they are Player 1, Player 2, …). The table still seats four: Easy and Hard join two people, Medium joins three.
- **One seat at a time** (`seat` in `table.js`): the big line at the bottom is that of whoever's turn it is, the others above it in turn order. The move just made stays in view for 0.9 seconds (`aiTurnMs`; 0.4 after a pick in the draft, `nextPickMs`), then the table turns by itself. Until it has, there is no button to touch, so a second tap on Hit never plays for the next person. While the computers play it stays with the last person.
- **What is private** is only a look into a deck: Marked Card, Cold Deck, Card Counter, Crimp, Nerve, Shiner and Bottom Deal. The hand-over ("Only Sam looks") comes just before that, every time, and after a reload in the middle of it; after the answer nothing private is left on the screen, so there is none. It is worked out from the state (a question that shows a card still in its player's deck: `secret`), so a new card of this kind is covered without more code. Everything else is public: lines, totals, tricks, what each deck is made of, the card Second Deal shows (it is discarded or played face up).
- **Everybody is called by name** wherever one player reads "you". Chips show as many letters as tell the players apart (Em, Ea; P1, P2).
- The state and the rules are the same; old saves are not touched.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: clay chips. A bust is the stack going over, and points come as chips. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Play online** (Patrick, December 27, 2026) is under New game: a friend takes the place of Easy, Medium or Hard, up to three friends, and the computer plays the rest. It takes the seat back when someone leaves (`handOver` in `game.js`), so the table still seats four.

## Achievements (January 1, 2027)

One gold, **Beat the table**: win a game with the top level at the table. Patrick, December 31, 2026: "just beating the computer on hard difficulty one time". It always sits at the table of a new game; in Pass & Play it does with two people, not with three or four. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| Smooth getaway | use Getaway Car, Holdout or Fall Guy when you would bust, and still come first in that round | 1 in 14 games |
| Blackjack | win the game with a line of exactly 21 in the last round | 1 in 9 games |

Both need a computer at the table. `watch` remembers the round in which you last escaped. In `achievements.js`; how: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Hit, Pass and the gold one.
