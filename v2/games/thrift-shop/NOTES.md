# Thrift Shop in v2

Moved onto the engine on December 23, 2026 (roadmap step 3), and onto the engine's own table on December 26, 2026, in the layout Patrick made for version 1.

## How it is built

- `data.js`, `sheet.js`, `rules.js`, `bots.js` and `art.js`: the old game's data, card sheet (generated from the Google Sheet by `tools/sync-sheet.js`, with the invites' scoring in `tools/scoring.json`), rules (its `Engine` script), bots (its `Bots` script) and code-drawn card art (its `Art` script).  They started as version 1's scripts. Since December 25, 2026 they are version 2's own files: change them directly (every difference from version 1 up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `table.js` lays the screens out from the engine's parts (`engine/scene.js`) on a fixed 1180 × 820 stage, and `theme.js` holds their sizes and colours: nothing in this game draws a page of its own. The thrift runs by the table's `tick`: its sand timer (a `t.live` part) and the computer shoppers, whose grabs and put-backs are moves, each after its own wait (online, only on the host's screen). A garment fills its card because the engine crops the drawing to it (`crop`); it was measured by the old page in the same way.
- Undo is in the ☰ menu. A note ("Hand full") goes with the screen it was said on.
- `game.js`: the old rules wrapped in `TL.defineGame`. The steps where v1 let the bots act at once are one move each: Start thrifting (they choose the invite they aim for), the end of the thrift (they build), Done (they swap).
- `pieces.js`: the 120 clothing and accessory cards, the 37 invites, a figure board for each player and the Likes counters, for Tabletop Simulator.
- `tests/v2.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `v2/tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu, Settings (bots, rounds, the thrift's seconds, hand limit, the bots' level, coloured backs, debug), the invites, the thrift through the face-down mess with the sand timer, grabbing, multi-select Put back, dragging and reordering the hand, building the figure (with the bonus slots and trait picks), the Changing Room Key, the reveal, the final standings, the round log, the art gallery and the invite rules, all on the fixed sideways stage with its "turn your iPad" strip. Your settings come along once.

## What differs from v1

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move.
- What Undo may not take back in Fair play (`undoStops` in `game.js`, December 26, 2026): nothing at the shelves (a card you take is seen), nor the looks shown after you are done; cards you place may be.
- The menu also has the engine's rows: Play with others, Report a problem.
- With the Changing Room Key, the card you tap in your hand lights up and so does the space it fits (the old screen kept both to itself), and cards you are wearing can't be picked.
- After a reload in the middle of a thrift the computer shoppers go on (they stood still until the next round), and Back from the invite rules returns to the table, not to the main menu.
- Several fingers can grab cards at the same moment.
- A card's edge and type have the colour of its back (Head blue, Top red, Bottom green, Accessory gold). Before December 31, 2026 (Claude's overnight review) a Head was blue from behind and purple in front, and blue in front was a Bottom.
- The reveal's reasons are written larger where there is room, and an Invite that pits you against a neighbor says who that is, on the Invite and at the reveal (December 31, 2026, Claude's overnight review).
- The clock waits behind the engine's own screens too (Play with others, Settings).

## Known limits

- Look and feel on a real iPad are unchecked: the page was compared with the old one, picture by picture, in a simulated browser (iPad both ways up, and a phone): 116 moments of whole games, taps, drags and pop-ups.
- After a reload in the middle of a thrift the clock goes on from the last computer shopper's move (`at` in the state); with nobody but people playing it starts that thrift's seconds again.

## Bugs found in the old version

None so far.

## Settings (2026-12-25)

Settings is the engine's screen, with the numbers for the next game in it; the device keeps only those that differ from the usual ones. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Decisions from version 1 that still hold

- The 2026 version of Patrick, Latrelle and Emily's game: two Invites a round that both score, four traits (Fancy, Wacky, Cute, Spooky), one shared face-down mess, up to four cards on the figure (one for each space, and one more for each space an accessory opens).
- **Made for a sideways iPad**: a fixed 1180 × 820 stage; upright gets a "turn your iPad" strip.
- **Cards come from the sheet tabs "Cards 2026" and "Invites 2026"**: `node v2/games/thrift-shop/tools/sync-sheet.js` refreshes `sheet.js` and stops on a bad row. Prints no longer exist.
- **Card art is drawn in code** in `art.js`. A new or changed card needs its entry there.
- **A new round (Patrick, December 29, 2026, in place of hands that carry over):** the next two invites come out, everybody keeps one card they wore or had in hand (or none), all the others go back into the mess face down at random, and the timer starts at once: there is no Start after round 1. Nobody is shown what a computer shopper keeps.
- **Social accessories (same day):** six cards that depend on the players to your left and right, in place of Charm Bracelet, Tiny Umbrella, Pocket Mirror, Anklet, Matching Belt and Statement Earrings, at their places in the list, so a game in progress still opens. Unique and Insecure Glasses are his; the other four were chosen from his directions. They read printed numbers and empty slots only, after the Changing Room Key's swaps; with a second Top (Safety Pins) either one counts. Results of the measurement are below.
- **Pinwheel is "+1 to all four traits"** (same day).
- **Seven rounds, a 60-second thrift, a hand of 6** (Patrick's written rules, December 2026; built December 31, 2026 in Claude's overnight review, in place of 5, 90 and 7, all three in `data.js`). A device where somebody chose other numbers keeps those; `usualWas` in `data.js` tells an old usual number from a choice. Fourteen of the 37 invites come out in a game, and 8 players hold 48 of the 120 cards, so nothing runs out, at the limits of Settings either.
- His rules also say "play up to 5 cards". His cards have four types, so an outfit is 4 cards, 5 with an accessory that opens a second space, 6 with Second Handbag and one of the other three. `maxPlayed` stays at 4: a higher one would change nothing. The five fits his November 2026 idea of a shoes space, which no card has yet. Asked December 31, 2026.
- **The Changing Room Key shows every look before the swap** (December 31, 2026, Claude's overnight review): the card says "After everyone reveals", but its owner chose without seeing anybody, so it was the smallest reading that agrees with the card. Medium and Hard shoppers use it the same way. Until then, outfits stay hidden.
- Earlier rulings: `v2/games/thrift-shop/history/DECISIONS.md`.

## How often the Social accessories pay off

Measured in 1,052 games of four computer shoppers, on everybody's own clothing, with a trait their invite asks for and chosen without seeing anybody (December 29, 2026). Points are what the card adds to that trait on average. For comparison: Rhinestone Brooch 4.0, Statement Necklace 3.3, Pocket Square 2.9, Mood Ring 2.0.

| Card | Pays off | Adds |
|---|---|---|
| Insecure Glasses | 85% | 3.1 |
| Instant Camera | 86% | 3.0 |
| Friendship Bracelet | 86% | 2.6 |
| Roller Skates | 44% | 1.8 |
| Woke Up Like This Mug | 85% | 1.7, after what the empty slot costs |
| Unique Glasses | 17% | 0.7 |

With two players: Mug 88%, Insecure Glasses 66%, Friendship Bracelet and Instant Camera 65%, Roller Skates 61%, Unique Glasses 38%. With eight, about as with four.

Clothing was not changed. The computer shoppers estimate their neighbors with a table of what is usually worn (`WORN` in `bots.js`), from the same games; they never look. When neither invite suits a hand better they now choose at random: they all went for Invite A, which made everybody's outfit easy to guess.

## The computer shoppers' levels (December 31, 2026, Claude's overnight review)

They used to differ only in speed, and all of them went for the most of their Invite's trait, even at the Wedding or on First Date, where the most earns nothing. Now Settings calls them Easy, Medium and Hard (the old Slow, Normal, Fast; kept choices carry over):

- **Easy** plays as before. **Medium** knows what its Invite pays: it aims for second place where second place wins, for a full 6 where 6 is enough, and gives the other Invite half a thought. **Hard** weighs both Invites the same. They judge by what other shoppers usually come to (`USUAL` in `bots.js`), and never look at anybody.
- Hard grabs every 1.2 to 2.6 seconds (was 0.8 to 2), or nobody could keep up with it in 60 seconds.
- Measured with a stand-in for a careful person (Medium's thinking, a grab or put-back every 2.3 seconds) against three computer shoppers, where an even share is 25%: it wins 69% against Easy, 32% against Medium and 13% against Hard. One of each: Easy 5%, Medium 28%, Hard 67%.

## Play online

- **Play online** (Patrick, December 27, 2026) is beside Go thrifting: friends take computer shoppers' places (as many as Settings has), and the computer plays the rest (`handOver` in `game.js`).
- Everybody thrifts and dresses at once (`atOnce`): a grab is done on the host's game, and whoever got there first has the card. The thrift starts when everyone has tapped Start; the looks are shown when everyone is done. The sand timer runs on every device and follows the host's.
- There is no Undo online, since it would take back what the others did: cards on the outfit come off with a tap.
