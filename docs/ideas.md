# Ideas not built

Nothing here is a plan. Patrick decides what gets built. It is here so that a session asked to build one starts from what is known.

## Patrick's unbuilt designs, and what each needs

Read from his Google Drive (Games, Designs) in December 2026. His own document is the source: read it afresh before building. The engine has a module for nearly everything in the right-hand column (`v2/spec/rules-modules.md`).

| Design | What it is | What it needs |
|---|---|---|
| **Rummy Remix** | contract rummy, 6 hands | standard 52-card decks with jokers (1–3 decks by player count), sets and runs checker, multi-hand match with running score, "Bang!" out-of-turn claim of a discard |
| **PIVOT** | open-contract rummy | same sets/runs checker, contracts table, once-per-game wild token, "everyone gets one more turn" ending |
| **Treasures of Time** | auction + set collection | **live open auction** (anyone bids any time), two-card auction queue, personal bid decks, hand limit, set scoring (best two per era, drop lowest era), wild assigned to a set |
| **GLADIATORS (but monsters)** | auction, then battle | the same live auction, trick-taking-style battle with an element cycle, player elimination |
| **Definitive Ranking** | party ranking game | **typed text answers**, veto chains open to every player with rising costs, pooled coins, 2–10 players, no winner |
| **Blockzilla** | abstract placement | **square and hex boards** (6×6 to 10×10), largest connected area, tiebreak by next area, best-of series, tap-to-confirm placement |
| **Mountaineering** | push-your-luck climb | path/track board, drawing a die blind from a bag, dice with their own result tables, checkpoints, solo play |
| **Space Jam ("Dice Jam")** | 2-player dice basketball | tiered decks, ladder of 5 levels, players swap roles, **simultaneous hidden dice**, **24-second shot clock** with a timeout rule, halftime |
| **Dice Heroes** | 3-on-3 dice battler | custom-face dice per hero, one shared reroll, small grid with rows and columns, damage types, block/heal/buffs, floors and bosses, loot "draw 2 keep 1" |
| **Ultimate Wizard Duel** | dice + deckbuilder duel | Yahtzee-style keep and reroll, six energy types with conversion, market of 7–10 cards, 5×5 board with floor that breaks, **hidden position** (decoys, reveal when casting), 2–6 players |
| **Egyptian Dice / Pharaoh** | dice-card engine | each die is a card mapping faces to effects, assign dice to slots one at a time, devotion currency, market tiers, trash and upgrade, swapping during the other player's turn, acts with carry-over |
| **Capital** | engine builder race to 100 | market of 15 refilled at once, tableau by colour with limits, triggers by turn step, discount bin, turn order by wealth, "finish the round" ending |
| **Deck Quest** | co-op campaign deckbuilder | **co-op against the game**, one player can run two heroes, darkness meter adding monsters each turn, shop market, unspent points lost, story cards, **save between acts** |
| **Shadow Academy** | deckbuilder duel / 2v2 | draw/discard/trash piles, supply piles plus a **private pool market** per player, typed energy with conversion, creatures on the field, **counters during the other player's turn**, gear on creatures, **teams (2v2)**, building your own pool deck before play. A first playable version is in v2 (December 27, 2026, `v2/games/shadow-academy/`); counters, gear, building your own wild and 2v2 are not in it yet |
| **Dino Snacks** | memory + movement | square grid movement and pushing, **private peeks**, memory matching, carrying capacity, asymmetric dinos, power-ups |
| **Monster Hunting Competition** | memory matching | face-down token grid, matches of 2–3 |
| **Flip Wizard** | real-time memory duel | **60-second memorise timer**, both players flipping at the same time, row/column rules, health, handicap across games |
| **Survivor dice game** | push your luck | custom dice that lock (skulls), stop any time, reward table |

## Set aside for the engine and the site

| Idea | Why it isn't built |
|---|---|
| Hidden cards kept off a guest's device when playing online | Every game's screen would have to draw from its player's own view. Not needed for family games. |
| "Your turn" notifications | Needs more server work. |
| Playing with strangers, accounts, rankings | Cost, and someone to moderate. |
| App Store and Google Play apps | Yearly fees. |
| Reading cards live from Google Sheets | Needs the sheet public or a key; `v2/tools/sheet-pull.js` covers it. |
| One reset for every game at once | Nobody has asked. |
| Squeezing the engine's file smaller | Needs a package, and the host already compresses it to about 165 KB. |

A game's own ideas for later are in its `NOTES.md`.
