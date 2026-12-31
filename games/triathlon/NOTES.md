# Triathlon

Emily and Patrick's deck-building race (rules: the "Triathlon rules" doc on Patrick's Drive, May 2018, with its September and playtest notes). Built new for this library, so there are no original screens to match.

## Waiting for the cards

The cards themselves are not on Drive, so `cards.js` is empty, no game can start, and tapping the box on the shelf only says "Coming soon!" (Patrick, December 29, 2026: no word about what is missing). To switch the game on:

1. Fill in `cards.js` (its top comment gives the format): the deck cards with their tier, count, swim/bike/run numbers and words; the speed cards; the two circuit cards; the nine random race cards; the Olympic, Half Ironman and Ironman distances (the rules give only the Sprint's, 10/30/20).
2. Take `waiting` off Triathlon in `index.html`.
3. `node tools/pieces-csv.js triathlon`, `node tools/golden.js triathlon`, then this game's tests.

`standins.js` holds made-up cards, every one marked STAND-IN, used by the tests and by the page opened with `?standins` (to see the whole game now). They are not the game's cards. The tests of each rule use them: move those to real cards before deleting the file.

## How it is built

`data.js` rule numbers · `cards.js` the cards · `rules.js` the rules (`Engine`; what cards do is the `FX` list) · `bots.js` computer players, choosing from `Engine.viewFor` only · `table.js` the screens (which of the engine's parts stand where), `theme.js` their sizes and colours · `game.js` the engine definition · `pieces.js` Tabletop Simulator pieces (the cards join when `cards.js` is filled in).

## Calls where the rules are silent (Patrick may change any of them)

- **Starting decks**: Quick start is the playtest note (ten tier 0s, two random cards of each other tier) and goes straight to the first race. Classic start is the rules' fifteen tier 0s with training before every race.
- **Discards** are shuffled back in when the deck runs out. Played cards stay out until the race ends.
- **Distance left over** when a leg is finished is lost.
- **Each race starts clean**: speed tokens, fatigue tokens, speed cards and lasting effects are cleared. All cards you own come back; the stash is remembered but can be changed.
- **Fatigue can bring the draw to nothing**; then you rest or play a speed card.
- **Out of moves**: no cards left anywhere, no speed card, and no three speed tokens. A racer who is out is skipped. The race ends when all but one have finished or everyone left is out.
- **Level in distance**: whoever got there first is ahead (the rules say this for the end of a race; it also decides who the leader is for card effects). "If behind" needs someone strictly further along.
- **Half speed** rounds up. "Lose the top cards of your deck": those cards are out for this race.
- **Leader's Cap**: the highest points; a tie goes to whoever placed better in the latest race.
- **Randomized circuits**: the rules give no score multiplier, so it is the three race cards added up, over 6 (a Sprint is 2 + 2 + 2, so ×1), rounded, at least 1. "The loser" is whoever came last in the race just run.
- **Training is simultaneous**, with no 60 second limit (nothing runs on a timer).
- **Seats**: you and up to three computer players. Five to eight players (a second set of cards) is not built.

## Not built

The September ideas: trophies, upgrades, the championship race, Nerf races.

## Known limits

The computer players' strength and the balance cannot be judged until the real cards are in. Checked in a simulated browser only, not on a real iPad.

## Play online

- **Play online** (Patrick, December 27, 2026) is under Start racing: a friend takes a rival's place.
