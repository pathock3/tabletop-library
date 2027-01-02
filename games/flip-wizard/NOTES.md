# Flip Wizard

A real-time memory duel for two by Robert Warmka and Patrick. Built December 27, 2026 from the "Flip Wizard Rulebook" (Google Drive, last updated December 2022).

## How it is built

- `data.js` every number: the cards, the health, the time, what is left over does, how much each wizard of the campaign remembers. `rules.js` the rules; `bots.js` the computer wizards. No card that lies face down is in what a seat may see (`viewFor`).
- Both wizards act at once (`atOnce`), so there is no Undo. Two people at one iPad each have half of it, face to face: the engine's split screen draws `table.js` twice.
- The minute runs on the screen (`tick`), on every device; the one that drives the game ends it with the move `time`.
- `pieces.js` holds the drawings of the four symbols, for the screen and for the cards.

## What the rulebook decides

- 25 of your cards face up in a 5 by 5 grid; 60 seconds, "you may adjust this timer" (30, 60 or 90 in a custom game).
- Four symbols, each with an arrow; one row or column after the other, never back (a variant now, below); a wrong card ends that symbol for you (the variant Arrows now; how it goes without it is below).
- Swords against shields, fireballs against force fields. Left over: swords, fireballs and shields 1 damage each, force fields 2 health each. Then shuffle everything and go again.
- No health left: you lose. Both: both lose, and whoever is most below nothing lost most.
- Handicap: 1 less health after a win, 2 after two in a row, back to 0 after a loss.

## The arrows are a variant (Patrick, December 31, 2026)

"Flip Wizard is overly complicated. Don't do the thing where you have to do them in a certain order. … It's just tap as many as you can remember. … It's already enough work to ask people to memorize a bunch of stuff. But that is what I came up with last time. That's the best variant that I could design. So it may have been there for good reason. So let's leave it in as a variant. So it's really easy to toggle it on and off in future playtests."

- Off at first; Settings, Variants, Arrows switches them on (`game.variants`, `cfg.arrows`), for campaign games too, from the next game on. A game begun before goes on with them.
- With the variant on, a round is the rulebook's: the four symbols in a set order, each with its arrow.

## Flipping: you choose the order (Patrick, the same evening)

"You flip a card, whatever type it is, that's the type now that you have to match. And you keep going until you don't match it. And then maybe you just continue with that one. You get that one, and then get as many as you can of that one until you mess up. So it doesn't tell you what sequence you have to do the card types in."

- The first card says what to match. A card with another symbol counts and is the one to match from then on (`match` in `rules.js`). Each wizard flips at their own pace; the battle comes when both are done.
- **Our reading, where his words are silent:** the symbol you left is over for this round, and a card of one that is over ends your round and does not count. Without an end you could turn up all 25. You may stop sooner with I am done.
- What follows from it: changing on purpose is free, so you finish what you know of one symbol and then flip one you know of the next. A mistake costs you the rest of the symbol you were on.
- The computers go for the symbol they know most of, then the next; they never guess.

## The campaign (Patrick, December 31, 2026)

He said yes to: "3×3 cards, then 4×4, then 5×5. After that the size stays put and the wizard's memory gets better." `campaign` in `data.js`; a campaign game has `camp` in its state, and its computers play by the level's `ai`. How: `spec/table.md`. The names and lines are Claude's. The time and the health of each level are ours: less health on a small grid, and 25 for the Archmage, so that it is over in three or four rounds. No handicap.

## The five levels (Patrick, January 1, 2027; `spec/rivals.md`)

- One player for all five, and its dials are each wizard's `ai` in `data.js`: the share of the grid it remembers (`knows`) and how much of it wrongly (`wrong`).
- **The steps are more even.** A simulated newcomer, who keeps ten cards of any grid in their head (`beginner`), won 100, 97, 26, 1 and 0% before and wins 100, 85, 46, 15 and 0% now (400 games each, `node tools/balance.js flip-wizard --climb`). Somebody who keeps 16 of the 25 beats Orla 97 times in 100 (59 before) and the Archmage 16. Wanda remembers a little more than she did (42% of her cards, now 50), Merrick a little less (44, now 42) and Orla a good deal less (62, now 47). Fizzle and the Archmage are as they were.
- **Custom games have numbers of their own** (`dials` in `data.js`; Patrick, January 2, 2027: one player who makes mistakes, in every game). They went by the campaign's, which fit grids of 9, 16 and 25 cards: on the full grid Wanda (half of it) beat Merrick (42%) 83 times in 100. Now each level forgets and mixes up less than the one below: 30, 37, 44, 51 and 55% of the cards, and it wins 90, 85, 92 and 73 games in 100 against it (`--ladder`).
- **The Archmage forgets more** (his answer the same day to whether the top level should be eased): 56% of the cards, where it was 70. Somebody who keeps 13 of the 25 cards beats it 22 times in 100 (1 before), 15 cards about 64, 16 cards 78 (16 before); a newcomer 2. In a custom game it is 55%.
- **A custom game has the same five wizards**, all open, in place of Easy, Medium and Hard (40, 62 and 85% of the cards). Saved choices and games on Easy go on with Merrick, on Medium with Orla, on Hard with the Archmage (`oldLevels`).
- **You see who you are playing**: the wizard stands in their own box at the top, and a touch opens the card about them. The time stands still while it is open.

## Readings of ours, until they say otherwise

**Confirmed by Patrick, December 27, 2026 ("Keep them all"):** 42 cards and 42 health; a wrong card stays in sight until the next flip and then lies face down again; healing can go above the starting health; the handicap is on unless turned off. The rest of this list is still ours.

- **Cards**: the rulebook says "set of 36" but its list adds up to 42 (36 singles and 6 doubles) and says it is "out of date with the printed copy". We use the list: 42 each.
- **Health** is "equal to the number of cards per player": 42.
- A wrong card stays in sight, marked red, until your next flip, then lies face down again. Right cards stay up.
- On a screen the cards turn down by themselves when the time is up, or when both wizards say they are ready; nothing is discarded. You can turn single cards down while you memorise, to test yourself.
- All four pairs are shown at once, when the cards are down. There is no time limit while you flip.
- Damage and healing count at the same moment. Healing can take you above where you started.
- After a game that both lose, the handicap starts again from 0.

## What the computers say (December 27, 2026)

A game lasts about 7 rounds (3 to 14) between equal wizards. Each level beat the one below it every time (60 of 60).

## Claude's overnight review (December 31, 2026)

- In the first 0.6 seconds after the cards turn down, after the next symbol comes up and after the battle appears, a tap does nothing (`early` in `table.js`). Before, a tap to test yourself as the time ran out turned a card for real, and a double tap on Done with these skipped the next symbol too.
- The last five seconds of the minute tick, and the number beats from ten on.
- The computer flips a card every 1.1 seconds, and every 0.45 once you are done with that symbol and only wait.
- When your wrong card brings up the next symbol, the line above the cards says "Wrong card!" first.
- How strong the computers were (the three levels of then), against an imagined person who remembers a share of the 25 cards and 6% of the rest wrongly (200 games each): with 45% you beat Easy 83% of the time; with 60% Medium 29%, with 75% Medium 85%; with 95% Hard 55%. So each level stands about right and none was changed. The longest usual games are weak memories against Easy: 10 to 12 rounds.
- With two people at one iPhone the battle has no room for the cards: there it shows only the four lines (`t.H < 560`). On an iPad the cards stay.
- The handicap goes on with Play again. A game started from Custom game begins without it, in every way to play.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: sparks. A right card crackles, a wrong one fizzles; then steel, fire and force, whichever were in the battle. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Achievements (January 1, 2027)

Gold is the campaign, one for each opponent, as in Torn Treasure. The last, **The better memory**, also comes from a win on the top level in a custom game, and then counts for them all; a shared win does not count. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| Photographic memory | 18 of your 25 cards flipped right in one round (so not on the smaller grids of the campaign) | 1 in 4 games when you remember 13 cards; nearly always with 17 |
| By the book | win on Skilled or harder with the Arrows variant on | most of the time: it is there to have you try the variant |

In `achievements.js`; how: `spec/achievements.md`.

## Rivals with a voice and a face (Patrick, January 1, 2027: "build all of it")

Since then each wizard says something after a battle it won or lost clearly (`talk` in `data.js`) and at the end. Its mood goes by the health everybody sees; the bars are Memory (how much of a full grid it remembers) and Accuracy. Never a card that is face down. Your record against each is on their card. The lines are Claude's drafts. Any of it can go again ("if I don't like it, I'll just ask you to remove it from specific games"): `spec/rivals.md` says how.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: I am ready, I am done, Play.
