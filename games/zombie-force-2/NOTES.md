# Zombie Force 2: The Invasion

Patrick's bridge-building card game with a standard deck, from his rulebook (a four-page PDF he sent on December 29, 2026: "Here's Zombie Force 2. Make this one as well."). Built new for this library, so there are no original screens to match.

## How it is built

`data.js` the numbers · `rules.js` the rules, on `TL.zones` · `bots.js` computer players · `pieces.js` the deck in its two halves (`TL.deck52`) · `table.js` and `theme.js` the screens · `game.js` the engine definition. A Worksite is known by the base it leads into (`red@2`), so a bridge, its Leader and who builds there all follow from that.

**The arrangement of the cards is part of the game** (Patrick, December 29, 2026: "the way that they're arranged is really important to the game"). Everybody's base is a corner of the table, you at the bottom, with two tracks side by side between neighbours: mine to you and yours to me. All bridges together form a triangle with three players and a square with four. The engine lays it out (`TL.scene.ring`, `t.spread`, `t.playing`: `engine/scene-cards.js`). A finished bridge spreads its straight from base to base.

**A Worksite shows only the cards that were played** (Patrick, December 31, 2026; on December 29 he had asked for a place for every number, which this replaces), in order, the lowest beside the player whose it is, all upright: neighbours touch, one missing number leaves a gap of one card, and anything farther apart a gap of two, however many are missing (`steps`, `TL.scene.gaps`). They lie in the middle of the track and move over when one comes in; a track too full for them makes its own cards smaller. With five places to a track instead of nine the cards are up to twice as large. A card may be tapped and then built, or dragged onto its track, anywhere on it.

**Both decks lie in the middle**, between everybody, and a tap on one draws from it (Patrick, December 31, 2026: "the idea of like putting the deck of cards into the center of the table sounds great. So then if you're going to draw from one, you would tap the deck"). The decks you may draw from have a gold edge, and the line above your hand says to tap one. The ring keeps that room free (`middle`). The room beside your hand went to bigger cards and a bigger table.

**A phone on its side** has the table on the left, as high as the screen, and the rest in a column beside it; before December 31, 2026 the cards were far too big for the tracks there and the main menu ran off the screen.

He remembers that you cannot build on the bridge of the player across from you: "they're like parallel tracks". That is how the rulebook has it too: theirs is the other colour. What the rulebook does let you do is cross your own bridge and go on building beyond it, on the next track of the same colour, together with the player who starts there.

## Calls where the rules are silent (Patrick may change any of them)

- **A Jack clears the whole Worksite**, not one card ("They work by removing Resources from an enemy Worksite").
- **A Jack never works on your own first Worksite**, also when an enemy has come to build there too. Beyond your base it clears whatever Worksite is on the other side of the bridge, even one you share.
- **Defending with a Resource** works only on the two Worksites that lead into your own base.
- **A number that is in your Worksite already** cannot be put there a second time (you may exchange or discard it).
- **You cannot go all the way round** to your own Leader: when every enemy Leader of a colour is gone you have no Worksite of it.
- **A straight that came out longer** keeps its lowest cards by itself, also when an Ace fits more than one. Patrick, December 29, 2026: "I don't care which 4 cards stay, when the straight is too long. Automate it."
- **The next match** starts with somebody chosen at random again.
- **An empty draw pile** is refilled at the end of the turn, or at once if somebody draws from it. If a colour has no cards at all, you draw the other one.
- **Backs**: the red and the black deck have a back each, so everybody can see which colour was drawn.
- **Looking through the discards** is possible at any time, not only on your turn.

## Computer players

**The levels are the library's five** (January 1, 2027, `spec/rivals.md`), with the names the engine gives them. All are one player, the best there is: `slip` in `data.js` is how often in a turn it builds with whatever fits, without thinking. Where these notes say Easy, Medium and Hard, they mean casual, skilled and master; saves, kept choices and the gold carry over, and skilled is a gentler step than Medium was. Measured at three players with a simulated newcomer (`beginner` in `data.js`): it won 70, 11 and 7% against Easy, Medium and Hard, and 59, 28 and 8% against the same three now.

## The campaign (Patrick, January 1, 2027)

He said yes to five levels here: "more rivals and longer matches". Who they are, their faces and what they say are Claude's; so are the steps. How often that newcomer wins (`node tools/balance.js zombie-force-2 --climb`):

| | Rivals | Matches to win | A newcomer wins |
|---|---|---|---|
| Rex | 1 | 1 | 85% |
| Vera | 1 | 2 | 63% |
| Bolt and Mags | 2 | 2 | 39% |
| The night shift | 3: Vera, Bolt, Mags | 2 | 17% |
| The high command | 2: Grave, Mold | 3 | 8% |

- **Matches to win**: `wins` in the campaign, `need` in the state; 3 in every other game, as in the rulebook.
- **Rex overlooks most bridges he could finish** (`misses`). Nobody else ever does, and he throws nothing away that can do something either.
- **On the screen**: the main menu has Campaign and Custom game, as the library's other campaigns do; what stood on it before is on the Custom game page. Each rival's face is on the corner of their base, and a touch on the base opens the card about them. They react to a Leader captured or lost (`moment`), and their mood goes by matches and Leaders (`standing`), which everybody sees.
- **The gold** is as it was: a win against the top level, and The high command is that.

Nobody throws away a card that can build, defend or clear something (Patrick, December 29, 2026: they seemed to discard instead of building; Easy did so on two turns in five, Hard when a bridge would have helped the next player). A card with no use is exchanged when the rules allow it, else discarded: 0 to 3 turns in a hundred. After four exchanges in one turn they play on with what they have: until December 31, 2026 (Claude's overnight review) a few matches in a thousand stopped for good, because every card that was left of a colour was useless and a computer player went on exchanging. (That limit is theirs, not a rule: a person may go on exchanging for ever. A limit in the rules would be Patrick's call.) (What follows is from before the levels became one player.) All three finish a bridge whenever they can. Easy otherwise builds with whatever fits. Medium builds towards the nearest straight and defends. Hard also counts cards that are gone, likes a Worksite that several numbers would finish, plans with the cards in its hand, builds less where somebody else builds too, and guards its last Leader (stronger since December 31, 2026, Claude's overnight review: out of every hundred matches against as many Medium players it wins 57 to 59; before, 50 to 55). With four at the table who goes first makes no difference. A match lasts about 13 to 20 turns each.

## What the table tells (December 31, 2026, Claude's overnight review)

- **What the others did since your last turn**: the cards that came have a gold edge, and so has every track that changed; it stays until your turn is over. The line under the table keeps saying what was played while the next one draws.
- **Nothing says which card finishes a bridge** (Patrick, the same day: "I want the player to have to see that for themselves. Otherwise, it's just less engaging"). The review had made that number stand out; it is gone, and the button says Build whether or not the card finishes one. An Ace may always be tried on the track it would go to, and only the tap says whether it fits.
- **A Jack that can do nothing now** says where it would work.
- **When nobody at the table is still in the match**, the computers play about twice as fast.
- On an iPhone the name on the main menu stands under ‹ Library, clear of it.

## The end of a match

The last bridge stands for a moment, then everybody's captured leaders drop in, card by card, with whose they were; the winner's row comes last, with a sound whoever won (Patrick, December 29, 2026: "I want to see a display of which cards each player captured, and a sound effect for the winner"). It is the engine's `t.podium`; the sound is a win for you, the cage shutting for somebody else, and the shared loss at the very end.

## Known limits

Not seen on a real iPad.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: planks and iron. A bridge is nailed, locks into place, and the cage shuts on the Leader. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Achievements (January 1, 2027)

Gold is the campaign, one for each opponent, as in Torn Treasure. The last, **Leader of the invasion**, also comes from a win on the top level in a custom game, and then counts for them all; a shared win does not count. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| Nobody gets in | win a match (not the whole game) on Skilled or harder without losing a Leader | 4 in 10 games with two opponents, 1 in 11 with three |
| A bridge too far | in one match, cross your own red bridge and your own black one and capture a Leader from the base beyond each | 1 in 20 games with two opponents, where it takes every Leader there is; 1 in 6 with three. One colour alone happens in 9 games of 10, so it asks for both |
| Dishonorable discharge (extra) | beat the high command in the campaign 3 to 0 | 1 in 10 |

In `achievements.js`; how: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. No main button in the game itself: one plays by touching the decks and the cards.
