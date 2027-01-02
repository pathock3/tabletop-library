# This Means WAR!

Moved onto the engine on December 23, 2026 (roadmap step 3); its table is the engine's own since December 26, 2026, in the same layout.

## How it is built

- `data.js`, `rules.js` and `bots.js`: the original game's data (the factions, the board, every card), rules (its `Engine` script) and computer (its `Bots` script). Since December 25, 2026 they are this game's own files: change them directly (every difference from the original up to then, with its reason, is in git's history: `*.patches.json` at 36d9714).
- `table.js` lays the screens out from the engine's parts (`engine/scene.js`; the hex board from `engine/scene-map.js`) and `theme.js` holds their sizes and colours: nothing in this game draws a page of its own. The other side is one of the engine's computer players, at the pace in `data.js` (`bot`, `botWait` in `game.js`), and waits while there is something to look at first (`waits`); in a war from before January 1, 2027 the computer's next move is still the table's `cue`. Units slide to where they go, and a card dealt onto the board flies there (`after`).
- `game.js`: the original rules wrapped in `TL.defineGame`. The state is the original game's own state, with what the original page saved beside it (against the computer or pass and play, and your side). Against the computer there are two seats: seat 0 is you (side 1, Blue, who starts), seat 1 the computer (side 0, Red); `Bots.sideOf` says which side a seat plays.
- `pieces.js`: a deck of role cards for each side, the flags, castle markers and unit markers, for Tabletop Simulator.
- `tests/game.test.js`: whole games that must play out exactly as recorded (`tests/golden.json`; `tests/golden.js` says how they work and how to record again after a rule change), a game in progress from before that must still open, the pieces, and this game's own checks.

## What is the same

Everything you see and tap: the main menu with the shields and the sword, choosing a side (with the paired sets), the hex board with castles, units and tunnels that turns so you sit at the bottom, your hand, deploying and moving, the battles with their cards, flags, idols, swaps and guesses, the reveals and outcomes, the pass-the-iPad covers, the faction and unit sheets, the fallen cards, How to Play and the menu.

## What differs from the original

- **Every war is on the Large board** (Patrick, December 31, 2026: "I think we just remove the small board. We only play on the big board"), but for the basics of the campaign (see The campaign), so there is no board to choose, and Play online goes straight to the link.
- The engine keeps the game: Undo, online play (play together, or let someone watch) and the game saved after every move (Continue).
- Undo is in the menu only; the table's own Undo button is gone (Patrick, December 27, 2026).
- What Undo may not take back in Fair play (`undoStops` in `game.js`, December 26, 2026): no computer's move, card drawn, castle turned over or battle begun.
- The menu also has the engine's rows (Restart, Play with others, Report a problem). Restart is the same war again, a faction drawn by lot included (`sameAgain`); choosing other sides is on the main menu.
- A game in progress saved by the original page is not carried over.

## The campaign: win as every faction (Patrick, January 1, 2027)

His words, in order: "the first level should use that small map that we used to use before. They just had 7 total castles"; "we want to change the campaign to guide you through playing as and against every faction"; "one onboarding level, where maybe you don't even play with the special abilities"; "you have to win as the Fellowship to unlock the harder one"; of the factions without a partner, "you play as Pokemon on an easier difficulty level, and then you get a random opponent. And if you win that, then you can do it on a higher difficulty level"; "you have to win as everybody, but you don't necessarily have to beat everybody"; "I don't think this has characters that you're playing against, because the factions are the characters"; and "the finale should open up once you win on skilled with any faction".

| Step | Level | Opens | Against | A practiced player wins | A newcomer wins |
|---|---|---|---|---|---|
| The basics | Casual | at once | Basic, which has no abilities, on the small map; you play Basic too | 91% | 64% |
| Each faction, easier | Capable | after the basics | the other one of its pair, else one at random | 84% (78 to 89) | 47% |
| Each faction, harder | Skilled | after its easier step | the same | 64% (55 to 70) | 25% |
| The last battle | Master | after one Skilled win, with any faction | one at random; you pick | 28% | about 0 |

- **By faction**, a practiced player on Capable and on Skilled: the Fellowship 88, 70; the Benders 89, 70; Pokémon 83, 66; Game of Thrones 83, 63; Mordor 81, 62; Survivor 78, 55. 350 to 600 wars each. The practiced player is the best computer that never thinks ahead; the newcomer often does the first thing that comes to mind (`beginner` in `data.js`).
- **The levels are ours to choose** (he asked): Capable and Skilled for the two steps, Master for the last battle. Master thinks ahead at about a third of its bigger moves; at all of them a practiced player won 1 in 7 or fewer (the 28% is 131 wars). Expert is for custom games only, a step under Master (a practiced player wins 42%).
- **It is made from the data.** `campaign` in `data.js` says the levels and the map; `Bots.campaign` makes the steps from the factions that are offered. So a faction that gets its seventh ability joins by itself, and two of one set (`sets`) always meet each other. It also needs a line in `achievements.js` (a test says so): then whoever had the gold box needs that faction too, his rule for a raised gold.
- **The small map's rule** (his yes): a starting castle cannot be taken until both sides have had a turn, on that map only (`safeTurns`, `safe` in `rules.js`). Without it a newcomer could win or lose on the very first turn. Those castles say "safe" until then. In the wars measured with the rule none ended that early.
- **Claude's readings:** a faction drawn at random is never yours and never Basic, which has no abilities; you may play the last battle as Basic. In a custom game you choose both, or Surprise me, on the large map at every level; custom wins do not count for the campaign, but do for the achievements.
- **No characters.** The other side is its faction: its shield (the first letter, in its colour) and its level are in the corner, and a touch on it shows how that level plays and your record against that level. For a few hours that day there were five commanders with faces and lines; he chose the factions instead, and nobody ever saw them.

## Battles, abilities and dragging (Patrick, December 27, 2026)

- **A battle is on one screen**, never scrolled: the two cards and what is asked, the cards out of it for now ("Waiting"), and the hand as big as it fits (`fit`, with `whole` for small screens). No card is see-through.
- **Every ability at its proper time.** Checked for all six factions. Fixed: Mewtwo's Psychic could never be used (its button was only drawn on your own turn): now the side that has it is asked just before the other side leads. The Witch-king's All-Seeing Eye, "when deployed", works on the turn he is placed (it worked every turn). Hyper Beam and Mega Evolve said +4 and +8 on their buttons; they are +2 and +4. A stunned card cannot be picked while another can be played. Ditto shows the ability it copied. A card with an ability you can use has a gold ring, and picking it shows its ✨ button. Every question says which ability asks.
- **A stolen card stays with the side that stole it** (Flip Allegiances, Mind Capture): it used to go back to its owner's survivors, and could be in two places after the battle (1 game in 8).
- **Dragging:** a card, or all the cards you picked, onto a castle; a unit to where it goes; a card into the battle (one that may do more as it is played is chosen first, and asked); your hand into any order (this screen's own). Tapping does all of it too.
- Sabotage, a 2 on Cause Chaos, does nothing: his card says "(?)", the app "(nothing happens)" since January 2, 2027. Still open for him.

## Claude's overnight review (December 31, 2026)

Found and settled by Claude, not by Patrick, unless a line says otherwise.

- **The computer came in Easy, Medium and Hard** until January 1, 2027, when the library's five levels took their place (The campaign, above): Medium was a little better than Skilled, Hard thought ahead more than Master does, and Easy was about Casual. Easy often did the first thing that came to mind; Medium guards its flag, weighs its fights and uses every ability; Hard also plays its likely moves out in its head on games it deals from what it can see (`ponder`; `Engine.think` is a move without the Undo). The numbers below use the old names. On the Large board Medium wins 86% against Easy and Hard about 73% against Medium; the one computer there was before wins about 29% against Medium.
- **No more dithering:** of 19,000 games between computers none was a draw (before: 1 in 6). They are shorter too: about 12 turns in all (it was 21).
- **What the computer leaves alone:** the Spy Shack (it costs its own unit), the All-Seeing Eye and the Spy Network (they only tell what it would not remember), and Mewtwo's Psychic (playing second is worth more).
- **The factions, measured on the Large board after the Benders' change below**, every pair equally often (share of games won, 50 is even; Medium against Medium in 21,000 wars, Easy against Easy in 16,800): Benders 59, 74; Fellowship 54, 46; Game of Thrones 54, 58; Pokémon 53, 44; Mordor 48, 43; Survivor 48, 55; Basic 35, 30. The first player wins 56% (Medium) and 51% (Easy).
- **The computer goes for your starting castles from its first turn** (Patrick, December 31, 2026: "I don't think it's right for the computer to always leave your starting castles alone. I need to use this app to playtest the game"). For a few hours that day it left them alone until each side had had a turn. On the Small board that could end a war on the very first turn, which is why it has a rule of its own now (The campaign). On Large it never happened in 40,000 wars: none was over within three turns.
- **The Benders' two best cards reach adjacent enemy units only** (Patrick, December 31, 2026: "It sounds like we should go for the slight nerf of both of the top two cards for benders"). Tacullu's Counter Summon (a card of that unit falls; it was any enemy unit within 3 spaces) and Sorgwen's Telepathic Command (another card of the unit safely attacks one of theirs; it was within 2 spaces). Counter Summon may still be used every turn. Between Medium computers the Benders won 79% on Large before it and 55% after; the computer now also walks up to an enemy to use them (`strike` in `bots.js`), which makes it 59%. Easy ones do not run from Tacullu, so there the Benders still win 74%. Ditto copies the abilities as they are now.
- **A battle says why.** The result names the stronger card with its sums ("Dragonite (6 + 2 = 8) ▶ Cave Troll (5)") and, under it, the reason: a weakness, equal strength, or the ability that saved the card. It used to say that a card won when it was beaten and survived (the Cave Troll, an Idol, Snorlax at rest). A card with a bonus wears its sum under it from the moment it is played. Before a battle the board says who attacks which castle; after it, who takes or holds it, and then whether the flag was there (that came first, before you knew who had won). The end says how the war was decided and where the winner's own flag was.
- **"Which unit?" is asked on the board** (`askedHere` in `table.js`): the units an ability may be used on glow, and a tap on one chooses it. It was a list ("the field · 2" twice, when two of them stood in the open). Resolve waits until the question is answered.
- **You read what the other side's abilities did** ("✨ Tacullu · Counter Summon: Brienne of Tarth falls"), under the line that says whose turn it is, until your turn is over: `did` in the game's state, written by `told` in `rules.js`, and only what both sides may know. Before, a card of yours was simply gone. Russell's die says what the number brings, also when it brings nothing.
- **Mewtwo's Psychic** asked its question over the board, before "Start battle" and before you had seen your cards; now it waits until the battle is on the screen.
- **Jon Snow's escape** (Guardian of the Wall) stopped the game: the battle lay over the board he should escape on. Any space asked for in a battle now shows the board.
- **An iPhone with many cards had no board**: with seven cards in hand, or a unit of seven picked to move, three rows of cards left the board no height at all, so nothing could be deployed or moved. Now the cards take two rows, the buttons and the decks share lines and the other side's cards stand beside the menu button; on its side, the cards are one row and Resolve! is always on the screen, as is the ▶ after a battle. On an iPad upright nothing moved; on its side a unit of seven takes two rows, for the last button was pushed off.

## Known limits

- Look and feel on a real iPad are unchecked: the page was run in a simulated browser only (games against the computer to a captured flag, and random taps).

## What changed with the engine's table (December 26, 2026)

- An ability that shows cards to choose from draws each card on its own button (they came apart, with empty buttons between them).

## Bugs found in the original game

None so far.

## Strengths halved (Dec 24)
- Patrick: back to seven classes with strengths 1 to 7 (Assassin 1 … Leader 7), the in-between ones as halves. Everything is halved: the cards, the factions' +1/-1 (now +0.5/-0.5), the dragons (Drogon 6, Rhaegal and Viserion 5.5), Gandalf the White (+3), Last Stand (+2), Hyper Beam (+2, then -2), Mega Evolve (+4), Friendly Competition (+1 and +1.5), and The Power of Friendship's text (+0.5 each; that faction isn't offered yet). The original was left as it was.
- Nothing else needed changing: no rule or computer decision compares a strength with a fixed number, so halving everything keeps every battle's result as it was (checked move for move against the original when it was made). The other numbers in the rules are spaces, cards and turns.

## Each side on its own device (Dec 24)
- Pass and play is now two engine seats (Red and Blue), so it can be played online, each side on its own device: each side acts only for itself, sees the board as its own side, and gets no pass-the-device cover (the engine's frame.own). At one shared screen the original's own cover is the hand-over, as before.
- Known limit: each device is sent the whole game and draws only its own side's hand, as the original's screen does; a curious player with the browser's developer tools could read the other hand. Hiding it in the data too would mean changing what the original's screen reads.

## Settings (2026-12-25)

Settings is new here (the original had none): beside How to Play on the main menu, and in the menu. The rows and the parts of Reset game data are in `table.js` (`settings`, `resets`).

## Earlier rulings

What was settled before the move to the engine is in `games/this-means-war/history/DECISIONS.md`. Where this file says something newer, this file wins.

## To consider when revising

Noted at Patrick's word on December 25, 2026: "We won't touch them now." Bring them up when he next revises this game, and change nothing before that. From computers playing each other (`node tools/balance.js this-means-war`), so people may fare differently.

- **The Benders are still the strongest between Easy computers, and Basic the weakest everywhere** (the numbers are under Claude's overnight review). Counter Summon still takes a card every turn, for nothing.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: boots, drums and canvas, in single hits. The computer's moves come from across the table. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Play online

- **Play online** (Patrick, December 27, 2026: "it should let you start an online game, then each player chooses their faction") is on the main menu. The host sends the link; then each player chooses a faction on their own device (`picking` in `game.js`). The host plays Red, who starts, as in Pass and Play.
- Settled here, since he didn't say: neither sees the other's faction until both have chosen, a choice stands, and both may choose the same one (as in Pass and Play).

## Achievements (Patrick, December 31, 2026; Midnight January 1, 2027)

**Gold is the whole campaign** (January 1, 2027): one for winning as each faction on Skilled or harder (a custom game counts too), War hero for a win on Master, and The war is over for every step of the campaign. War hero was the only one before ("just beating the computer on hard difficulty one time"); who had it keeps it, and the gold box waits for the rest, by his rule for a raised gold. A war nobody wins does not count. Midnight is Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often in one war, for a player as good as Skilled (700 wars) |
|---|---|---|
| Old school | win as Basic, without abilities, against a faction on Skilled or harder | 4 in 10 |
| Lightning war | capture the flag by your fourth turn on Skilled or harder (running them out of cards does not count) | 1 in 10; by the fifth, 1 in 4 |
| Not a scratch | win on Skilled or harder with an empty Fallen pile | 1 in 8 |
| The turn of the tide | the Fellowship: win a battle with Gandalf the White still standing | 1 in 6 |
| One Ring to rule them | Mordor: The One Ring defeats a Leader | 1 in 4 |
| Mind over matter | the Benders: a card that Gulldune captured defeats another one | 1 in 26 when nobody tries for it |
| Mother of Dragons | Game of Thrones: draw all three dragons in one war | 6 in 10 |
| Outwit | Survivor: guess the face-down card right with Yul Kwon | 1 in 5 |
| Mega Evolution | Pokémon: Gengar defeats a card after Mega Evolving | 1 in 5 |

The signature moves count against any computer, won or lost; a faction that joins can get one of its own (`move` and `watch` in `achievements.js`). How: `spec/achievements.md`.

## A tap skips animations

- **A tap speeds up your rival's turn** (Patrick, January 1, 2027, of every game: `spec/taps.md`), wherever it is; on a unit of yours it shows that unit as well.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Resolve!, Campaign, Play. Small, in `tool`: the rows between the map and your hand, because a taller row makes the map smaller; in `mini`: Cards, beside a faction's name in the Campaign.
