# Pokémon Roll! in v2

Rebuilt on the engine (December 21, 2026, roadmap step 2).

## How it is built

- `data.js`, `rules.js` and `bots.js`: the old game's data, rules (its `Engine` script) and computer player (its `Bots` script). They started as version 1's scripts. Since December 25, 2026 they are version 2's own files: change them directly (every difference from version 1 up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `pieces.js`: one card for every line of the card sheet, drawn with the engine's new **moves** card look (type and weakness across the top, name, health and level, the sprite, the ability, and the six moves in a 2 × 3 grid, 6-5-4 down the left and 3-2-1 down the right, in their element's colours). A shiny card is the same card with its shiny sprite and one more heart. Also the map board, ten dice, and the engine parts (shiny stars, health dials, status tokens, badges, trainer cards, a back per deck). The layout says where each zone sits on screen and in Tabletop Simulator.
- `game.js`: the moves, on top of the old rules. The state is the old game's own state plus how far the round on show has got. Each legal move (a tap, a drag or a button) is one of the old game's actions, offered only when the old rules take it.
- `tests/v2.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `v2/tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

- The rules, the map, the decks, the gym leaders and their teams, the shiny odds, the dice, the abilities, Ditto, the Elite Four and the secret last opponent: all the old game's own code.
- The other side plays as before (since December 29, 2026 it also uses every ability of its cards; Easy, Normal or Master, chosen on the new-game screen as "The other trainers").
- The old screen's helpers: a lone card with one place to go goes down by itself (not after you took it back); Auto-assign when every die shows the same number; Fight! hands out the dice when there is nothing to decide; catching a card goes straight back to the map; the next round starts by itself after a moment.
- A gym leader's signature Pokémon comes out with its line. Where the whole team is out from the start (Brock; or you own few Pokémon), the line says it is their signature Pokémon instead (`sigFirst`, Patrick, December 27, 2026).
- The Pokédex button plays a film (`openDex` in `table.js`): a Pokédex comes up, opens, and you go into its screen, which is the Pokédex itself (Patrick, December 27, 2026). A touch skips it. A touch beside it, or Done, goes back out of the screen; the lid shuts and it is put away, in about half a second (`shutDex`; December 28, 2026).
- **The Hall of Fame is a place** (Patrick, December 28, 2026: "a physical place you enter and displays high scores"): double doors swing open and you walk in (`openHall`, the engine's `t.doors`). Your three best runs (fewest turns) stand on the podium with their teams, the other runs hang below them on brass plates, best first, and the leaders' portraits carry your fewest turns. Done, or a touch on the hall, walks out.
- What a computer level means (new game, Settings) keeps the space of the longest text, so nothing jumps when you tap another.
- In a fight the buttons at the top right stand in one line, the menu in the corner; on a phone the other two are under it (Patrick, December 27, 2026).
- Once the other side puts a Pokémon down, yours are locked in: "the matchups are locked in once Brock reveals his second" (Patrick, December 27, 2026). You can only move, swap or take back what you sent out since then (`fresh`). At a place, a card may still move while someone has no opponent across from it (`movable` in `rules.js`), or the fight could not start. v1 left them loose until Fight!.
- Misty and Lt. Surge have three Pokémon, two out at a time (Patrick, December 27, 2026; Surge had four). Surge's level points went from 10-12 to 9-11, what they were when he had three before.
- Games saved on the earlier /v2/ page (up to five) come over as saved games.

## Its table

`table.js` lays Patrick's v1 screens out from the engine's parts (`engine/scene.js`), since December 26, 2026; `theme.js` holds their sizes and colours and `art.js` the drawings (deck backs, the trainers' and places' scenes, the roads on the map). Nothing in this game draws a page of its own.
- The main menu with the map dealt out under the title; Professor Oak and the starters (boy or girl trainer, the other trainers' level); the saved games (as many as you like since December 25, 2026; each with its starter, badges, dice and cards, or the name you gave it).
- The map; a fight with the trainers sliding in, cards and dice that are dragged or tapped into place, the deck a card is drawn from; the results, the Poké Ball catch, the Champion screen with Keep playing.
- A round is played back card by card as films (`t.film`, `engine/scene-film.js`): `next`, `strikes` and `hitNow` in `table.js` go through what the rules worked out (`beatsOf` in `game.js`), all heals first, then attacks, blocks and damage. A tap takes it to the end.
- The pictures that move (`t.sprite`), cards that come out of the deck (`enter`), small writing that shrinks until it fits (`shrink`) and the rows that slide sideways (`side`) are `engine/scene-drawn.js`.
- The Pokédex, Hall of Fame, records, How to Play, the deck and team sheets, one card big: pop-ups, one over another (`over`). A long press shows a card big (`hold`).
- Professor Oak's tips are the engine's first-time tips in this game's look (`tipNote`).
- Every action is an engine move (the rules' own actions, `game.js`); the other side puts its cards down one at a time (`cue`). The other trainers' level from Settings, a note on the map read, and Keep playing are engine moves too.
- The Pokédex, Hall of Fame, records and settings already made on the earlier /v2/ page (else in the old game) are copied over once (`carry`).
- The map is the table, and each battle is a place inside it (`camera`): the map is wiped away and the battle thumps down (Patrick's own example), the results fade in over it, and afterwards the camera is back on the map.

What differs from the screen before it (December 21 to 26):
- After a reload in the middle of a round the dice lie as they fell; they had to be rolled again. The next round also comes by itself after the menu was open or the page was loaded again, and the wild side goes on choosing where to slide.
- A card you put down can be tapped or dragged onto an empty spot, as the text there says.
- The small card on top of your pile shows its moves; they were dark bars.
- A tap beside an open pop-up only closes it; on the table underneath it could roll the dice.

What differs from v1:
- The last opponent's result is read before the game counts as over; the starter can be chosen before the game starts.
- v1's "Reset everything" is the engine's Reset game data (Saved games, Pokédex, Hall of Fame, tips, settings; never the old game's saves).
- No sounds, as in v1 (the engine's move sounds are off for this game).

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (whole fights won and lost, catches, a gym leader, a level-up, the saved games and the main menu).

## Undo

Undo is the first row of the ☰ menu, never a button on the table (Patrick, December 27, 2026).

In Fair play it may not take back what you have seen (`undoStops` in `game.js`): your dice once you rolled, a round once it is played, a wild card on the table, a prize, a card shown with its leader's line. Fight! may be taken back until you roll, and a leader's other cards with your own choice before them.

## Fixed since

- December 29, 2026 (Patrick):
  - The main menu's credit, chosen by Patrick: "Unofficial fan game. Pokémon © Nintendo / Creatures / GAME FREAK", under "A game by …".
  - **Turn order.** "They go first, then you do two in a row, then they do two in a row, and so on, until the player voluntarily stops before filling the field (only an option against wild Pokemon), or the field is full, and the other player responds with one final Pokemon". The state between two of your cards let you both draw and place, so you could put down three in a row or draw out of turn. Now only one of the two is ever possible (`afterPlace`, `canDraw`): Fight! when both sides are equal, the deck when they go next. Replacements for fallen Pokémon follow the same order. `tests/abilities.test.js` checks it card by card in random battles of every kind.
  - **Weakest first:** trainers and the Fighting Dojo come out by level, then shiny after not shiny (`byStrength`); a leader's signature Pokémon is still the last. Our reading: wild Pokémon from a place still come off the top of its shuffled deck, because each is drawn only when it is needed.
  - **Every ability was checked**, one test for each. These did not do what the card says: an extra reroll (Electrode and the like: the first reroll locked all dice, so there was nothing left to throw); a free reroll of a 1 or 2 (once a die; now each time it comes up, as the card says); Ditto copying an extra reroll (from the next round only); Tangela (also stopped your own side); Dratini (its own attacks and heals spread too); Mewtwo (its psychic attacks could not choose any enemy when the move said where to hit); Tyranitar (also raised blocks); Psyduck (statuses from strong attackers were lost); Drowzee and Hypno (stunned without damaging, or a card not opposite); Tauros (stunned when its attack was dodged); Zapdos (hit a card twice; its status did not spread); Rapidash (the card it knocked out could still act); Oddish, Gloom and Magmar (water and fire attacks hurt them after all); Alakazam (sent the attack where it did the least harm).
  - **The computer uses its cards' abilities** ("Computer opponents should use the abilities of their cards, while continuing to follow how the rest of their difficulty level works"), wild Pokémon and trainers alike (`powers` in `bots.js`). Normal and Hard: each change of a die, each swap and each reroll where it makes their dice worth the most; one that has to rest, or works once a battle, is kept when it would bring next to nothing. Easy (`whim`): each about every other round, on anything it may be used on, also an extra reroll a card gives it (it used to ignore those) and changing columns. No level got a new reroll of its own. Patrick, the same day: "No need to measure impact. I've already playtested it".
  - **On a phone held upright** the side bar is a strip above and one below the cards (`S.strips`). Up to three pairs fit; with more they are 140 wide and the table slides. The Fighting Dojo and Bill have an "i". Balls are crossed as the card falls (`balls`). A card waits half a second face down and turns over in a third (`fighter`).
- December 28, 2026 (Patrick): **you may use as many Pokémon as the trainer has.** When only they sent in a new one, `beginFight` threw your bench away, so the rest of your Pokémon could not come out (and your row of balls was short). **Putting Pokémon down fills the screen like the fight**: beside the side bar the cards have the fight's size (`scene`), the deck stands in the side bar, and a hand there is no room for is held past the edge of the screen (`S.low`); the picked card comes up. **The trainer's line** about their best Pokémon comes as its card shows its face, before Professor Oak's tip.
- December 27, 2026 (Patrick): a card out of a deck has two real sides (`enter.back`, `engine/scene-drawn.js`); the back was a picture laid over the front, so the front's edge peeked out and the back stayed on after the flip. The cards to catch, and the two ways to evolve, come 180 ms apart (`gap` in `comes`); each waited for the last one's film (the champions still do: that is a parade). Gotcha! stands right under the ball. The cards on the catch and evolution screens have the size `fit` gives them (a row squeezed them): two rows where that makes them bigger.
- December 26, 2026 (Patrick: "both"): Undo right after a gym leader puts a card down takes back your own last choice and their answer with it; it took back only their card, which went straight down again (`back` in `engine/core.js`). A card shown with the leader's line still stops it, in Fair play. The Champion screen's three buttons fit on a phone.
- December 26, 2026 (Patrick: "Fix all nine", the differences from version 1 found by playing both side by side): an attack flies as the attacker's element; your dice wait for your tap in every round, not only the first (`toRoll` in the state; a Pokémon can still be returned before the first roll only, as the rules say); the map no longer flashes back as a battle starts; a caught card stays gone after "Gotcha!"; the deck flies off after Fight!; a tap beside Professor Oak's tip rolls nothing, and a card opened big lies over the tip; Undo's place (above); every row of the menu fits on a sideways iPad and phone; the Hall of Fame's pictures fill their tiles on a phone. `tests/v2.test.js` holds most of them on the real page.
- December 28, 2026: the dice are the engine's solid dice, with numbers. Before a round's roll they lie there with a ?, and a tap anywhere rolls them: quickly, where they lie, since December 29. After it, dragging a die gives it to a card, as before, so Reroll stays a button.

- December 26, 2026 (Patrick's game log): going from the map into a battle could stop the game with an error, from the second place you visited on. The engine took the camera's copy of the map for the map itself (`own` in `engine/scene.js`). `tests/v2.test.js` plays his game to that point on the real page.

## Bugs found in the old version

None so far.

## Decisions from version 1 that still hold

- **The rules:** each round, a die for every card in play, rolled together. You give out the dice you like, throw the rest again once (after your last reroll they are locked in), and give those out; the number picks the move. A round settles all at once: heals, attacks declared, blocks, damage. A card at 0 still moves and falls at the end of the round. No coloured dice, no multi-dice specials, no rival.
- **Only you reroll.** The computer gets no base rerolls: Easy hands its dice out, and uses its cards' abilities, at random, Normal plays as well as it can, Hard is Normal with one reroll at the start of every round.
- **The cards come from the V6 tab** of Patrick's sheet; the old rule tests used the V4 moves. Shiny: 10% for each card, rolled once a game, one more health.
- **Putting Pokémon down (Patrick, December 30, 2026: "one card comes out, and then I have the option to put a card directly across from it, or to the left or the right of it, and thereby create a new column"):** the table starts empty, not as a grid. A card goes across from another or starts a new column at either end, never between two, up to the most Pokémon the fight can have (`grow` in `rules.js`). Before, the computer always took the top left spot. Our reading: it holds for both sides, against trainers and in the wild; a wild Pokémon still answers the card of yours that has nobody across from it; a card of yours that is not locked in yet can also move to a new column; once the fight starts the columns stay, and a replacement goes into an empty spot. Of two spots worth the same, the computer takes one or the other by chance. Measured over whole games, it is as hard as before.
- **Statuses are tokens (Patrick, December 30, 2026: "turn it into a token, using the engine … we want this game to feel like a physical tabletop game, and be adaptable to one"):** the same six pieces as in the box (`status` in `pieces.js`: poison, stun, sleep, dodge, freeze, charge), drawn by the engine (`t.token({ of })`), lying on the card's picture. Each shows once and lands with the hit that brings it. A card that loses this round is grey all over but for its tokens, and a touch anywhere on it says why; on other cards a touch on the token does. **One size on every card**, big enough not to miss and small enough to leave most of the art in sight; only where a card carries two or more do they shrink to fit (Patrick, the same day).
- **The Pokédex (Patrick, December 30, 2026):** it opens in 1.4 seconds, one thing after another: it comes up, its lid opens, its screen lights, you go in (1.85 was a wait, 1 was a blur; a touch skips it). Each version is one card you turn round with your finger (`t.sides` with `spin`), with its deck on its back; its place stands under it in words. The back and the words are the place the card has in the game now, wherever an older game met it; until it has been met in the wild once, the place is unknown. On a phone held upright, a Pokémon with two cards has the words left of each card, so the cards are bigger. One Pokémon is a page of the same Pokédex, exactly as big as the list: ‹ All goes back to the list, and a tap beside it leaves the Pokédex from either. Caught is plain words, Shiny a switch, and nothing moves when you flip it. Shinies have no yellow border anywhere: the star, the glint and the sparkles say it.
- **Choosing a target (Patrick, December 30, 2026):** the cards you may tap glow and the rest are greyed, but never the card whose move it is: it keeps its colours, its move's rectangle is lit and its other moves fade (`asker` in `table.js`). The words name the Pokémon and show the move.
- **Card design (Patrick approved):** the 2 × 3 move grid on trading-card proportions. Type and weakness across the top; one flat element colour behind the top half; the art a square flush under the strip; name, health and level flush left; the ability box right on the moves; the moves edge to edge, 6-5-4 down the left and 3-2-1 down the right, each with a white number box. Symbols only for attack, heal, block, counter and pierce; everything else is words; empty cells are one pale grey.
- Earlier rulings, and the sheet's abilities that are not in: `v2/games/pokemon-roll/history/DECISIONS.md`.
