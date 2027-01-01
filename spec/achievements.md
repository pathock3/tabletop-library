# Achievements and the boxes (SPEC 3.5c)

Files: `engine/achievements.js` (which, and who has them), `engine/medals.js` (how a game shows one), `engine/box.js` (the box), `engine/offline/achievements-shelf.js` (the library's panel). Each explains its calls at the top. What Patrick wants of them: "Achievements" in `docs/OWNER-PREFERENCES.md`.

## Which tier

| | What belongs there |
|---|---|
| `gold` | Beating the game, in whatever sense fits that game, and seeing most of what it has to offer. |
| `platinum` | Everything else worth doing: platinum is pretty much collecting all of a game's achievements. |
| `extra` | What is rare or mostly luck, like a shiny. No box asks for it. |

A game can have quite a few, of different kinds: campaign steps, ways of playing, collections, records. Ask of every gold: does it beat the game, and has the player then seen most of it? A small step that beating the game doesn't need is platinum.

Patrick, January 1, 2027: "They can be, playing through the campaign, they can be whatever. Gold means beating the game. Whatever makes sense to be beating the game for that game. Seeing most of what the game has to offer. But Platinum is pretty much collecting all achievements, although there are some additional achievements that, may recognize something that's like rare without it being a requirement for platinuming the game. So that's like shinies." The short version is in `README.md`.

## Giving a game its own

1. Write `achievements.js` in the game's folder: `TL.achievements.define('<id>', [ … ])`, each `{ id, tier, title, text, when }`. The game needs at least one gold and one platinum; its `tier` is `gold`, `platinum` or `extra` (below); one that can't be reached yet has `soon: true` instead of `when` (`TL.achievements.LATER` is that platinum one, until Patrick designs the game's own).
2. Load it in the game's `index.html` before `game.js`, and in `index.html` after `engine/achievements.js`. The library runs it without the rest of the game, so only a `when` may use the game's other files; a `before` may not (a test asks them all).
3. `when(state, x)` is asked after every move, on the whole state. **What a goal needs to know of the game so far** (never went BOOM, was five behind, banked ten) and the state doesn't say is not added to the state, which is the rules' own: the game's list takes notes with `watch`, and the goals read them as `x.memo`. They are in the save, so Undo, Continue and online play have them, and no recorded game changes. A goal with "never" in it also asks `!x.memo.late` (a game begun before there were notes). The comment at the top of `engine/achievements.js` says how; One More… is the example.
4. **A win against Hard** is `TL.achievements.beatHard(x)`: you won, a Hard computer played, and none shares the win. A game that ends in its own rules (`isOver: () => false`) or keeps its computers there says who won and who is Hard: `beatHard(x, { winners, hard })`.
   **For a lower level** it is `TL.achievements.beat('skilled', x)`: a win on that level or any harder one. **A harder win always counts for the easier achievement, in every game**, and the words say so (Patrick, January 1, 2027: "this should generally be consistent across all games, if you beat the game on hard, that also unlocks the achievement for beating the game on an easier difficulty level. So the normal one should say you get it for beating the game on normal or harder"): write the level with `TL.rivals.orHarder('skilled')`, 'Skilled or harder'. The same for steps of a game's own: a bigger grid, a later opponent. A test reads every game's words.
   A game whose level can change halfway keeps the lowest it has been on, and its level setting has `ask: value => TL.achievements.giveUp(id, tiers, to, from)`: the question before a level that ends the chance at something. Where only some of a tier are lost, give their ids instead of the tier (Pokémon Roll!).
5. **`end: true`** for what comes with the end of the game: its note then waits until the table says who won.
6. **`before(store)`** when the device already keeps something that shows it was reached before the goal existed (a level beaten, a record): it is given as soon as the library opens, or on the game's main menu, and nobody does again what they have done. It reads only `store`.
   **A goal that counts over all games** (so many Pokémon caught, a best time) has only a `before` and no `when`: it is then asked after every move and whenever the game writes something down, so one line finds the old and the new.
   **A collection over all games** (a win on every board, twenty different cards) has `of` and `each`: `each` answers with the keys of what was done just now, the list says "3 of 7", and two devices add up (Blockzilla's boards).
   **A campaign of opponents** is one line: `TL.achievements.ladder(levels, { last })`, a gold for each.
7. Say in the game's `NOTES.md` what Patrick decided, and test each `when` (`tests/achievements.test.js`; what goes beyond beating the game: `tests/achievements-games.test.js`).

An `id` never changes. A goal that is dropped leaves its entry behind and holds nothing up. A goal that is added takes the box's colour from everyone who had it, until they reach that one too: add them together rather than one by one. An extra one takes nothing from anybody.

**Extra** (Patrick, January 1, 2027, of Pokémon Roll!: "additional achievements … that are not required for Gold or Platinum"): `tier: 'extra'`, in green, for what is fun to go after and is neither beating the game nor its full challenge. No box, neither goal of the library and no "new content" note looks at them, so a game gets more of them at any time. They are listed under Platinum with their own count, and a game without any shows nothing of them. They are the place for what is rare or pure luck.

## Which games have their own (January 1, 2027)

| Gold | Games |
|---|---|
| The campaign, one for each opponent | Torn Treasure, One More…, Blockzilla, Flip Wizard, GLADIATORS, Treasures of Time, Zombie Force 2, Mountaineering, Mini Roll & Writes (each wizard for itself) |
| One win on Skilled or harder; on Master it is platinum | OMG Babies!, Thrift Shop |
| One win against Master | Dig Dig BOOM! (its three opponents at once), Kingslayer (without Rules Lab changes), Stackjack |
| Steps of the game's own | Advanced Counting (7, 2×2 to 5×5; 5×6 and 6×6 are platinum), This Means WAR! (8: a win as each of the six factions, one on Master, the whole campaign) |
| One | Memorize Pi (all ten rows), Pokémon Roll! (beat the game on the middle level or harder; everything but the shinies is platinum) |
| None yet, and no button for them | Shadow Academy, Triathlon (`define('<id>', [])`) |

**Platinum and extra ones of their own**: every game but Dig Dig BOOM! and This Means WAR!, where platinum is still a placeholder (Pokémon Roll! has 44 and the 8 shinies). All but Pokémon Roll!'s are ideas of Claude's that Patrick had built on January 1, 2027 ("just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there"): change them when he says so, and never a rule of a game for one. Each game's `NOTES.md` says how often a good player reaches them.

The shelf a game stands on changes nothing here: a work in progress with achievements has its button, its notes and its gold box like any other (Patrick, December 31, 2026). Only the library's two goals leave it out.

## What the engine does by itself

- **The page**: a game's achievements fill the whole screen, in as many columns as fit, and it is the same page everywhere: from the library's list, from a note, from inside the game (`TL.achievements.page`, and `mark` to go to some of them; Patrick, January 1, 2027). In the library the list of games is nearly as big as the screen; a tap on a game opens its page over it, and "All games" goes back to the list where it was.
- **A tap on a note** opens that page at that achievement, marked (Patrick, January 1, 2027: "if you tap on it, it should open up achievements right to that achievement in that game. Not just the achievements page generally"): the note in a game, one in the strip at its end, and the library's own (the first of its games, with all of them marked there, and the other games marked in the list). The game waits under it and goes on where it was.
- **The lists**: Achievements is one of the engine's rows in every game's menu, and `t.achievements(look)` puts it on the main menu. A game that keeps them inside one of its own screens says where with `goalsIn` in its table: then both are gone, and a part there opens the same list with `do: 'menu:achievements', over: true` (Pokémon Roll!'s Hall of Fame).
- **Who gets it**: the profile playing. With several people at one screen, any of them who reaches it gets it for that profile (Patrick, December 31, 2026); a computer player never does. A goal that must not be this easy to arrange (you play both sides) looks at `x.players`. Online, each device its own person; somebody who watches gets none.
- **When it is shown**: in the middle of a game a note at the top, once dice and films are done. At the end the party first, then the end screen, then the achievements one by one in a strip under it; the end screen gives up that much room, so nothing is covered. The game says it is over with `won(t)`: while that is null (a last recap before the winner) they wait.
- **The box**: with every gold achievement it turns gold, then platinum once both tiers are complete. The moment comes at the end of a game or on the main menu, never in the middle. The colour is worked out from the goals as they stand now and never kept (Patrick, December 31, 2026: "if more content is added …, and therefore the requirements for getting the gold box go up, then you lose the gold box until you re-earn it. Obviously, same for platinum"). What was reached stays reached, so only the new ones are left to do, and then the moment comes again. A new gold one takes a platinum box back to no colour, a new platinum one takes it back to gold. Two devices only ever share what was reached, so neither can bring an old colour back.
- **Told when new content takes a colour** (Patrick, December 31, 2026: "you should be notified that new content has been added to the game and that you no longer have gold or whatever"): "One notification that informs you of all boxes that reduced their status": the library shows it when it opens, once for each profile. It names every game that got new content, says what each box lost and what is left to earn. A game never says it, also when it is opened first. `lost(id)` finds it: `medals:had-<tier>` keeps the goals the box had that colour for, `medals:new:<goal>` that somebody heard of this new one. It says nothing for a goal that was dropped, after a reset, when one the box had is missing (saves still on their way), or for a box that had already lost that colour. With Sync saves on the library waits for the first answer (8 seconds at most), so a second device doesn't say it again.
- **What was already done** (Patrick, December 31, 2026: "So I don't have to open up every game to see which achievements I have"): the library asks every game's `before` for the profile playing (`catchUp`) when it opens, is come back to, changes profile or gets saves from another device. It only reads what is on the device, so it works offline, and a new game or a new `before` is asked by itself. The boxes are gold at once, and one note at the bottom says how many there are and in which games, however many it found. A write from another tab does not start it: the game open there tells its own.
- **The library's two goals**: every finished game that is open counts, so no work in progress (`counted` in `index.html`); the panel lists those under a heading of their own. A game that gets finished counts from then on. Gold everywhere lays gold into the shelves, platinum everywhere turns the room into a night sky. Both ask for every box as it is now, so they go when a game is added, is finished or gets another achievement, until that is earned too.
