# Triathlon

Emily and Patrick's deck-building race (rules: the "Triathlon rules" doc on Patrick's Drive, May 2018, with its September and playtest notes). Built new for this library, so there are no original screens to match.

## Waiting for the cards

**Patrick is reading the cards out** (from January 1, 2027: "we just sat down one day with some friends and we made a bunch of cards"). About 70% are in `cards.js` (72 so far): 24 of level 0 (his "level" is the rules' tier), 18 of level 1, 11 of level 2, 5 of level 3, 5 of level 4, and 9 "starter" cards. He read each physical card once, so `count` is how many he read. Cards without a name have one of Claude's, marked `mine` ("if they don't have names, just give it one"). Until the rest are in, no game can start and tapping the box on the shelf only says "Coming soon!" (Patrick, December 29, 2026: no word about what is missing).

**To ask him when he has read them all** (he said he would answer questions then):

- **Are the "starter" cards the speed cards?** They are kept apart in `starter`, in no deck. They look like it: Speed Boost is three times a level 0 card, Greed is about speed tokens, and he read level 0 cards separately. An S on the card could stand for either.
- **Drink Lake Water**: is it 3.5 / 1 / 1, and which level? (He could hardly read it. It is in as level 1.) **Adrenaline**: which level? (In as level 2.)
- **"If you've played 3+ cards this leg, finish the leg"** (and 2+): does the card itself count? (Built: no, 3 before it.)
- **Feeling Good**: on the swim 1 **and** 3 speed, on the bike and run distance **or** speed. Is the swim an "or" too?
- The speed cards, circuit cards, random race cards and the longer races' distances, if they aren't among the cards.

To switch the game on:

1. Fill in `cards.js` (its top comment gives the format): the deck cards with their tier, count, swim/bike/run numbers and words; the speed cards; the two circuit cards; the nine random race cards; the Olympic, Half Ironman and Ironman distances (the rules give only the Sprint's, 10/30/20).
2. Take `waiting` off Triathlon in `index.html`.
3. `node tools/pieces-csv.js triathlon`, `node tools/golden.js triathlon`, then this game's tests.

`standins.js` holds made-up cards, every one marked STAND-IN, used by the tests and by the page opened with `?standins` (to see the whole game now). They are not the game's cards. The tests of each rule use them: move those to real cards before deleting the file.

## How it is built

`data.js` rule numbers · `cards.js` the cards · `rules.js` the rules (`Engine`; what cards do is the `FX` list) · `bots.js` computer players, choosing from `Engine.viewFor` only · `table.js` the screens (which of the engine's parts stand where), `theme.js` their sizes and colours · `game.js` the engine definition · `pieces.js` Tabletop Simulator pieces (the cards join when `cards.js` is filled in).

## Calls where the rules are silent (Patrick may change any of them)

- **His cards, read in the smallest way**: "play one more card for free" is one of the cards still in your hand, in the same turn, and you may end your turn instead. "Give any player 1 fatigue" is any other racer who hasn't finished, on any leg. "Half of the remaining leg" rounds up. "Doubles all bike cards" lasts for the rest of the race, from the next card on. "Over halfway" is past the middle, not on it. "Played 3+ cards this leg" counts the cards before this one, speed cards too. "Discard the other 2 cards you drew, then draw 2" draws 2 whatever your fatigue. You steal speed only from someone who has some. An "and" at the end of a card counts for all three legs (his rule). False Start doubles on your own first turn of each race. A "fatigue" or "speed" read out with one number counts on that leg only.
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
