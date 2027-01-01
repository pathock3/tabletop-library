# Rules modules (SPEC 3.6)

Plain functions over the game's plain state, in `engine/modules/`. They never touch the page, so moves that use them save, undo and go online for free. A refusal throws `TL.illegal`, which refuses the whole move.

- **`zones` is the floor.** Every piece is in exactly one zone, zones come from the game's `layout`, and the table draws them. So whatever a module does shows on screen by itself.
- The state holds pieces by copy id (`gem-teal#3`), never drawings.
- The files are short: before using a module, read the whole file. `tests/modules.test.js` shows each one in use.
- If two games could need a rule that is not here, add a module or an option (`.claude/skills/extend-engine/SKILL.md`).

| Call | What it does | File |
|---|---|---|
| `TL.zones` | every piece's place: zones from the layout, per-seat zones (`hand@2`), move, top, find, face up or down per piece, who may see what (the default `viewFor`) | `engine/modules/zones.js` |
| `TL.turns` | turn order (clockwise, reversed, by standings), rounds, phases and steps, response windows, passing, elimination, teams, "everyone gets one more turn" | `engine/modules/turns.js` |
| `TL.cards` | draw, deal, discard, reshuffle the discard when the deck runs out, trash, move, flip, peek at the top, search, hand limits | `engine/modules/cards.js` |
| `TL.deck52` | 52 cards with jokers, several decks shuffled together, suits/colours/ranks, ace high or low, part of a deck, the red and the black half as two decks, with drawings (on a table: `t.playing`) | `engine/modules/deck52.js` |
| `TL.melds` | sets and runs, same suit or colour, aces high or low, wilds, finding melds in a hand | `engine/modules/melds.js` |
| `TL.decks` | each seat's draw, discard and trash; draw up to five; clean up; gain; build a deck before play within limits | `engine/modules/decks.js` |
| `TL.market` | face-up rows refilled from decks, tiers, prices, private markets per seat, a discount bin; a conveyor belt (`slide`: one in, the rest move along, the last falls off; `toFront`) | `engine/modules/market.js` |
| `TL.draft` | draw N keep 1, pick-and-pass | `engine/modules/draft.js` |
| `TL.tricks` | play to a trick, follow suit, trumps, compare, winner leads | `engine/modules/tricks.js` |
| `TL.dice` | roll a pool, custom faces, keep and reroll (Yahtzee style), shared rerolls, dice that lock, patterns (n of a kind, straights, sums, counts), dice drawn from a bag, a die as a card that maps faces to effects | `engine/modules/dice.js` |
| `TL.tokens` | resource pools by seat and type, pay and gain, conversion rates, shared pools, once-per-game tokens, supply limits | `engine/modules/tokens.js` |
| `TL.marks` | counted things that lie on a piece: damage, coins put towards a card, charges; a seat is not told about marks on a piece it cannot see | `engine/modules/marks.js` |
| `TL.duel` | one fighter a side, a bench behind it and shields behind both: come in, step up, switch once a turn, rest, attack, damage that stays, defeats, shields that break in order | `engine/modules/duel.js` |
| `TL.grid` | square and hex grids, neighbours, distance, lines, paths, movement range, pushing, blocked or destroyed cells, connected areas and their sizes; fog (`fog: true` on a zone: covered cells hide what stands on them from each seat until `TL.zones.reveal`); big boards (`zoom: true`) sit in a window you pinch to zoom and drag to look around, with + − and Fit | `engine/modules/grid.js` |
| `TL.track` | numbered tracks and paths with spaces, checkpoints, laps and legs, score tracks with caps | `engine/modules/track.js` |
| `TL.places` | named spaces that pieces or workers occupy, with limits; majorities for area control | `engine/modules/places.js` |
| `TL.auction` | live open bidding, once-around, sealed bids, ties, pay with up to N cards, an auction queue | `engine/modules/auction.js` |
| `TL.house` | an auction house on top of it: a queue of lots sold live one after another, each seat paying with cards from a bid deck of its own, hand limits, refusing to pay; computer bidders (`think`); its screen is `TL.scene.house` | `engine/modules/house.js` |
| `TL.secret` | everyone picks in secret, then reveal together; votes and their tally | `engine/modules/secret.js` |
| `TL.effects` | card text to effects through a phrase book; triggers (start of turn, on buy, on reveal, during another player's turn); lasting modifiers and statuses that count down | `engine/modules/effects.js` |
| `TL.scoring` | sets (best N per set, drop the lowest), majorities, tiebreak chains, ranking, end triggers; `summary` puts a round or final scoreboard on the table (each seat's lines and total, best first, `low` for penalty scores; the end screen shows it too); `record`/`totals` keep a running scoreboard the menu's Scores shows | `engine/modules/scoring.js` |
| `TL.campaign` | progress kept between sessions: unlocks, levels and ladders, a deck carried from act to act, story cards; levels that open in order or by `needs`, `apply(result)` for what a game earned (beaten, unlocks, records); each profile has its own (3.5b) | `engine/modules/campaign.js` |
| `TL.rivals` | the five levels, named once for every game; one best player weakened by dials, styles, the rivals of a campaign, old levels in saves (`spec/rivals.md`) | `engine/modules/rivals.js` |
| `TL.sheet` | roll-and-write score sheets: each seat's copy of sections of boxes to cross, circle or write a number in; left-to-right and next-box-only rules; closed rows; hidden copies; the table draws a seat's sheet from a zone with `sheet` | `engine/modules/sheet.js` |
| `TL.trade` | offers between players: tokens and pieces each way, to one seat or everyone; counter, accept (both sides must still hold what they promised), decline, withdraw; the table shows offers with their buttons, an offer builder (`ui.trade`) and a Counter button that opens it with the terms turned round (`ui.trade.counter`); worth (`game.tradeValue` or `tokenValue`), gain and offer ideas, so computers make offers they gain from and answer by worth; a timed trading window (`TL.trade.window`, timer `trade`) | `engine/modules/trade.js` |
| `TL.memory` | face-down grids, private peeks, flip and match, a memorise phase | `engine/modules/memory.js` |
| `TL.tiles` | tiles with edges that must match, rotation, placing on square or hex grids; turning a tile (or any piece, such as a card turned sideways) before it is placed, with a turn button on the piece (`ui.turn`) | `engine/modules/tiles.js` |
| `TL.roles` | asymmetric player powers, hidden roles, reveals | `engine/modules/roles.js` |
| `TL.match` | several games in a row: running scores, best-of, circuits with multipliers, handicaps | `engine/modules/match.js` |

Left out as too unusual to be standard, to add when a design needs them: polyomino puzzles, rondels, legacy stickers, programmed movement.
