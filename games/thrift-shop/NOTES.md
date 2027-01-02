# Thrift Shop

Moved onto the engine on December 23, 2026 (roadmap step 3), and onto the engine's own table on December 26, 2026, in the layout Patrick made for the original.

## How it is built

- `data.js`, `sheet.js`, `rules.js`, `bots.js` and `art.js`: the original game's data, card sheet (generated from the Google Sheet by `tools/sync-sheet.js`, with the invites' scoring in `tools/scoring.json`), rules (its `Engine` script), bots (its `Bots` script) and code-drawn card art (its `Art` script).  Since December 25, 2026 they are this game's own files: change them directly (every difference from the original up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `table.js` lays the screens out from the engine's parts (`engine/scene.js`) on a fixed 1180 × 820 stage, and `theme.js` holds their sizes and colours: nothing in this game draws a page of its own. The thrift runs by the table's `tick`: its sand timer (a `t.live` part) and the computer shoppers, whose grabs and put-backs are moves, each after its own wait (online, only on the host's screen). A garment fills its card because the engine crops the drawing to it (`crop`); it was measured by the original page in the same way.
- Undo is in the ☰ menu. A note ("Hand full") goes with the screen it was said on.
- `game.js`: the original rules wrapped in `TL.defineGame`. The steps where the original let the bots act at once are one move each: Start thrifting (they choose the invite they aim for), the end of the thrift (they build), Done (they swap).
- `pieces.js`: the 120 clothing and accessory cards, the 37 invites, a figure board for each player and the Likes counters, for Tabletop Simulator.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu, Settings (bots, rounds, the thrift's seconds, hand limit, the bots' level, coloured backs, and Everything face up, which was called Debug until January 2, 2027 and is still `debug` in the settings), the invites, the thrift through the face-down mess with the sand timer, grabbing, multi-select Put back, dragging and reordering the hand, building the figure (with the bonus slots and trait picks), the Changing Room Key, the reveal, the final standings, the round log, the art gallery and the invite rules, all on the fixed sideways stage with its "turn your iPad" strip. Your settings come along once.

## What differs from the original

- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move.
- What Undo may not take back in Fair play (`undoStops` in `game.js`, December 26, 2026): nothing at the shelves (a card you take is seen), nor the looks shown after you are done; cards you place may be.
- The menu also has the engine's rows: Play with others, Report a problem.
- With the Changing Room Key, the card you tap in your hand lights up and so does the space it fits (the original screen kept both to itself), and cards you are wearing can't be picked.
- After a reload in the middle of a thrift the computer shoppers go on (they stood still until the next round), and Back from the invite rules returns to the table, not to the main menu.
- Several fingers can grab cards at the same moment.
- A card's edge and type have the colour of its back (Head blue, Top red, Bottom green, Accessory gold). Before December 31, 2026 (Claude's overnight review) a Head was blue from behind and purple in front, and blue in front was a Bottom.
- The reveal's reasons are written larger where there is room, and an Invite that pits you against a neighbor says who that is, on the Invite and at the reveal (December 31, 2026, Claude's overnight review).
- The clock waits behind the engine's own screens too (Play with others, Settings).

## Known limits

- Look and feel on a real iPad are unchecked: the page was compared with the old one, picture by picture, in a simulated browser (iPad both ways up, and a phone): 116 moments of whole games, taps, drags and pop-ups.
- After a reload in the middle of a thrift the clock goes on from the last computer shopper's move (`at` in the state); with nobody but people playing it starts that thrift's seconds again.

## Bugs found in the original game

None so far.

## Settings (2026-12-25)

Settings is the engine's screen, with the numbers for the next game in it; the device keeps only those that differ from the usual ones. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Decisions from the original game that still hold

- The 2026 version of Patrick, Latrelle and Emily's game: five rounds, two Invites a round that both score, four traits (Fancy, Wacky, Cute, Spooky), a 90-second thrift from one shared face-down mess, hand limit 7, up to four cards on the figure (one for each space, and one more for each space an accessory opens).
- **Made for a sideways iPad**: a fixed 1180 × 820 stage; upright gets a "turn your iPad" strip.
- **Cards come from the sheet tabs "Cards 2026" and "Invites 2026"**: `node games/thrift-shop/tools/sync-sheet.js` refreshes `sheet.js` and stops on a bad row. Prints no longer exist.
- **Card art is drawn in code** in `art.js`. A new or changed card needs its entry there. `path`, `rect`, `circ` and `ell` draw the usual dark outline; a `stroke`, `stroke-width`, `stroke-linejoin` or `stroke-linecap` in their last argument replaces it (until December 31, 2026 it was lost).
- **A new round (Patrick, December 29, 2026, in place of hands that carry over):** the next two invites come out, everybody keeps one card they wore or had in hand (or none), all the others go back into the mess face down at random, and the timer starts at once: there is no Start after round 1. Nobody is shown what a computer shopper keeps.
- **Social accessories (same day):** six cards that depend on the players to your left and right, in place of Charm Bracelet, Tiny Umbrella, Pocket Mirror, Anklet, Matching Belt and Statement Earrings, at their places in the list, so a game in progress still opens. Unique and Insecure Glasses are his; the other four were chosen from his directions. They read printed numbers and empty slots only, after the Changing Room Key's swaps; with a second Top (Safety Pins) either one counts. Results of the measurement are below.
- **Pinwheel is "+1 to all four traits"** (same day).
- **The numbers (Patrick, December 29, 2026, listed as unchanged):** "5 rounds, 90-second timer, two invites per round that both score for everyone, 7-card hand limit, wear up to 4 cards, put-backs go face down, and tied players get the better payout." The other set of numbers that turns up in his older notes (7 rounds, 60 seconds, 6 cards in hand, up to 5 played) is his first version, of November 24, 2026: don't build it. It was live by mistake for a few hours on December 31, 2026; a device that took it over is back at these numbers, because it only keeps what somebody chose (`chosen` in `table.js`).
- **Settled by Patrick, December 31, 2026:** there are four kinds of cards, so "play up to 5" in his notes is left over from an old fifth kind: an outfit is up to 4. Two Invites a round was decided together: where the game and his written notes differ, the game is the newer one. Everybody who ties for second gets the payout for second. Every Invite with a second place pays that way (a test checks each one); only a Lucky Penny breaks a tie, as the card says. Players who tie for the most where second place wins (Wedding, First Date, Field Trip, Mystery Dinner Party) each get 0, as before: not asked about.
- **The Changing Room Key shows every look before the swap** (December 31, 2026, Claude's overnight review): the card says "After everyone reveals", but its owner chose without seeing anybody, so it was the smallest reading that agrees with the card. Medium and Hard shoppers use it the same way. Until then, outfits stay hidden.
- Earlier rulings: `games/thrift-shop/history/DECISIONS.md`.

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

**The levels are the library's three** (January 1, 2027, `spec/rivals.md`): casual, skilled and master, with the names the engine gives them. Where these notes say Easy, Medium and Hard, they mean those, in that order; saves, kept choices and the gold carry over. How they play did not change (`botSpeeds` in `data.js`). A simulated newcomer wins 59, 12 and 1% at a table of four (`--climb`). Touch a shopper beside your look for the card about them.

They used to differ only in speed, and all of them went for the most of their Invite's trait, even at the Wedding or on First Date, where the most earns nothing. Now Settings calls them Easy, Medium and Hard (the old Slow, Normal, Fast; kept choices carry over):

- **Easy** plays as before. **Medium** knows what its Invite pays: it aims for second place where second place wins, for a full 6 where 6 is enough, and gives the other Invite half a thought. **Hard** weighs both Invites the same. They judge by what other shoppers usually come to (`USUAL` in `bots.js`), and never look at anybody.
- Hard grabs every 1.2 to 2.6 seconds (it was 0.8 to 2 while Hard only grabbed faster and did not think better). Looked at again with the 90-second timer: at 0.8 to 2 the stand-in below wins 12 of 100 games, at 1.2 to 2.6 it wins 15.
- Measured with a stand-in for a careful person (Medium's thinking, a grab or put-back every 2.3 seconds) against three computer shoppers, 5 rounds of 90 seconds, 7 cards in hand, where an even share is 25%: it wins 67% against Easy, about 26% against Medium and 15% against Hard.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: cloth and hangers. The others' grabs are heard from across the shop, the last ten seconds tick, the bell ends the thrift, and your Likes pop one by one. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Play online** (Patrick, December 27, 2026) is beside Go thrifting: friends take computer shoppers' places (as many as Settings has), and the computer plays the rest (`handOver` in `game.js`).
- Everybody thrifts and dresses at once (`atOnce`): a grab is done on the host's game, and whoever got there first has the card. The thrift starts when everyone has tapped Start; the looks are shown when everyone is done. The sand timer runs on every device and follows the host's.
- There is no Undo online, since it would take back what the others did: cards on the outfit come off with a tap.

## Achievements (January 1, 2027)

Two about winning, **Looking good** (gold) and **Best dressed** (Midnight, a win on Master, which was the gold one before): the gold one is a win on Skilled or harder since January 1, 2027, so that gold means beating the game and not its best player; whoever had the old one has both. Any number of shoppers and rounds; a shared win does not count. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| Best dressed | win on Master | 1 in 4 against three as good as you |
| Always the bridesmaid | take the top payout of an Invite where second place wins: the Wedding, First Date, Field Trip, Mystery Dinner Party | 1 in 3 games |
| Social butterfly | score on an Invite of all seven kinds, over all games against the computer | School 9 in 10 games, Work 1 in 4, the others between |

In `achievements.js`; how: `spec/achievements.md`.

## A tap skips animations

- **A tap skips what still moves** (Patrick, January 1, 2027, of every game), but not in the scramble, settled by me: nothing in it waits for you, and what the others take and put back is there to be seen.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: the gold one. The price tags keep their colours, not their shape. Small, in `trait`: the four traits on a card stand side by side. The table is one drawing of 1180 by 820 (`t.stage`) and its buttons are 72 and 60 in it: on an iPad held upright all of it is drawn smaller, buttons too (50 and 42), as the strip at the top says.
