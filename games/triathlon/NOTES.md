# Triathlon

Emily and Patrick's deck-building race (rules: the "Triathlon rules" doc on Patrick's Drive, May 2018, with its September and playtest notes). Built new for this library, so there are no original screens to match.

## The cards

Patrick read all 101 out of the box on January 1, 2027 ("we just sat down one day with some friends and we made a bunch of cards"); they are in `cards.js`: 24 of tier 0, 18 of tier 1, 19 of tier 2, 11 of tier 3, 8 of tier 4 (he says "level"), and 21 marked S. `count` is how many of each he read. A card without a name has one of Claude's, marked `mine` ("if they don't have names, just give it one"). A card that is 0 for everything prints no zeros (his). An "and" at the end of a card counts on all three legs (his).

- **S is Speed.** He remembered it as "starter" and asked for help with the rules. They have "separate decks for speed cards and tiers 0-4" and no starter cards, and his journal says "By default, S cards are played instead of D" (deck cards).
- **More cards than in the box**: 24 zeros are too few for the 10 or 15 each racer starts with (journal: "We need way more 0s"). Patrick, January 1, 2027: "I would probably just double the level 0 cards. Just have 2 copies of each." That is 48, enough for everything but a Classic start with four racers (60), which gets a third set. Any other tier is used in as many whole sets as the circuit needs; the speed deck is one set.
- **From his journal**: the lengths 10/30/20, 15/45/30 and 20/60/40, for Sprint, Olympic and Ironman. "If you've already played 3 or 4 cards this leg": the card itself doesn't count. "Next card you play is double. Clarify that it's next turn." The one race that stands alone is "probably Olympic", and a circuit ends with an Ironman.
- The journal has many ideas for cards and for other forms of the game (a board, drafting, everybody at once, Triathlon Go). None is built: ask him.

**Settled by Patrick, January 1, 2027**, with the cards in hand: Feeling Good is 1 and 3 speed on the swim, 15 or 2 speed, 12 or 3 speed. Adrenaline is tier 2. Drink Lake Water is tier 1, 3 and a speed / 1 / 1 ("I think it's an S, not a 5"). A speed card is played instead of a deck card, not on top of one, as the rules say. Triple Greed also lets you play one more card, or there would be nothing to triple. The names Claude gave (`mine`) are fine. None of this is open any more. Two cards were named Speed Boost; "pick which one of the 2 feels more like Speed Boost and it keeps the name": 6/18/12 kept it, 5/15/10 is Pep Talk.

**Circuits** (Patrick, January 1, 2027): "You add an Olympic, then you add a sprint, then you add an Ironman, and you just repeat that depending on how long it is", run from short to long. Three lengths; the rules also name a Half Ironman (×4), but nothing says how long it is, so it is in no circuit.

**How a card's numbers stand**: as they did at first, under each other while training. On January 1, 2027 they were on one line for a moment, 1/2/3, with the cards to choose from under each other (commit `06702f7`); Patrick: "Actually, revert. I'll try the old format".

**Best guesses, to revisit when Patrick wants to** (January 1, 2027: "make a note of what things we like made our best guesses on, with the option of us revisiting it later. But just make your best guess and move on"). Don't ask him about these unasked:

- **Points for a randomized race**: the average of its three legs' own scores (1, 3, 6), so three alike score like the race they are. His other idea: the three multipliers added up (a Sprint 6, an Olympic 9, 2 + 3 + 4 also 9).
- **Who places the race cards**: whoever came last, on any leg, as the rules say. He first remembered cards made for one leg.
- **The Half Ironman** (×4 in the rules) has no known length, so it is left out.
- **Deck sizes**: two copies of each tier 0 card (his), a third where four racers start with 15; other tiers get more copies when a long circuit would run out.
- The small readings under "Calls where the rules are silent".

## How it is built

`data.js` rule numbers · `cards.js` the cards · `rules.js` the rules (`Engine`; what cards do is the `FX` list) · `bots.js` computer players, choosing from `Engine.viewFor` only · `table.js` the screens (which of the engine's parts stand where), `theme.js` their sizes and colours · `game.js` the engine definition · `pieces.js` Tabletop Simulator pieces · `tests/standins.js` plain made-up cards the tests of the rules play with.

## Calls where the rules are silent (Patrick may change any of them)

- **His cards, read in the smallest way**: "play one more card for free" is one of the cards still in your hand, in the same turn, and you may end your turn instead. "Give any player 1 fatigue" is any other racer who hasn't finished, on any leg. "Half of the remaining leg" rounds up. "Doubles all bike cards" lasts for the rest of the race, from the next card on. "Over halfway" is past the middle, not on it. "Played 3+ cards this leg" counts the cards before this one, speed cards too. "Discard the other 2 cards you drew, then draw 2" draws 2 whatever your fatigue. You steal speed only from someone who has some. False Start doubles on your own first turn of each race. A "fatigue" or "speed" read out with one number counts on that leg only. **Last place**: somebody is ahead and nobody is further back. **Second place**: exactly one racer is ahead. "Half the leg" (One with the Universe) is half of the whole leg, "half of the remaining leg" (Enlightened) of what is left. Triple counts for speed you steal too. Backstab: you choose the card; the leader goes back by what it moved them, and only its distance counts for you. Photo Finish turned up by Mystery Snack while you lead does nothing. Supersize and Triple Greed hold for this turn only.
- **Starting decks**: Quick start is the playtest note (ten tier 0s, two random cards of each other tier) and goes straight to the first race. Classic start is the rules' fifteen tier 0s with training before every race.
- **Discards** are shuffled back in when the deck runs out. Played cards stay out until the race ends.
- **Distance left over** when a leg is finished is lost.
- **Each race starts clean**: speed tokens, fatigue tokens, speed cards and lasting effects are cleared. All cards you own come back; the stash is remembered but can be changed.
- **Fatigue can bring the draw to nothing**; then you rest or play a speed card.
- **Out of moves**: no cards left anywhere, no speed card, and no three speed tokens. A racer who is out is skipped. The race ends when all but one have finished or everyone left is out.
- **Level in distance**: whoever got there first is ahead (the rules say this for the end of a race; it also decides who the leader is for card effects). "If behind" needs someone strictly further along.
- **Half speed** rounds up. "Lose the top cards of your deck": those cards are out for this race.
- **Leader's Cap**: the highest points; a tie goes to whoever placed better in the latest race.
- **Randomized circuits**: nine race cards, three each of a Sprint's, an Olympic's and an Ironman's distance (Patrick, January 1, 2027: "cards with different distances … so you might have a shorter swim and a longer bike. … if you know what the next race is going to be before you train …, you might prioritize cards that help you do better at the cycling portion"). That is the rules' nine cards times 5/15/10: ×2, ×3, ×4. As the rules say, whoever came last draws three and chooses the leg for each, before training. The rules give no score multiplier: it is the average of the three legs' own (1, 3, 6), rounded.
- **Training is simultaneous**, with no 60 second limit (nothing runs on a timer).
- **Levels**: the library's three, Casual, Skilled and Master (`spec/rivals.md`).
- **Seats**: you and up to three computer players. Five to eight players (a second set of cards) is not built.

## Not built

The September ideas: trophies, upgrades, the championship race, Nerf races.

## Known limits

Measured on January 1, 2027, four computer players: turn order looks fair, and a harder level wins more often (Casual 16%, Skilled 26%, Master 34%). A Sprint takes about 10 turns each; in his journal he wanted 6 to 8. Checked in a simulated browser only, not on a real iPad.

## Play online

- **Play online** (Patrick, December 27, 2026) is the People answer on the New game page: a friend takes a rival's place.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: the yellow one. End turn, Next race and To the start line! stand in the middle, no longer across the whole screen.
