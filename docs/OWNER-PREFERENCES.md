# How Patrick wants games to look, feel and teach

Read this before changing anything a player sees. It comes from feedback he has repeated across many games, so building to it saves him asking twice. For a game that has the layout he made for it, that layout already does most of it: keep it.

## Asked for again and again

- **Cards use the whole screen.** Battle cards and hand cards are as big as the screen allows and the same size as each other, battle cards reaching the top edge, the hand running off the bottom edge. Fill every gap before adding anything else.
- **Never lose what already works.** Before changing a screen, list what it shows (icons, counts, rails, decks) and keep all of it. If he says "we already did this", find it in git history and restore it.
- **Few settings, few words.** One good default for most players beats a setting; no sentence that explains what a button or a screen already shows (December 27, 2026).
- **How the pieces lie on the table is part of a game's design** (December 29, 2026). Before building a screen, work out from the rules what the real table looks like (who sits where, what runs between them, what shape it makes) and show that, never a list or panels of the same facts. If the rules leave it open, ask.
- **Quick notes are short and sit on the right**, never a long sentence on the board.
- **Draw piles are card-sized and animate**: a card flies out face down, then flips.

## Screens

| Device | Size | |
|---|---|---|
| iPad upright, opened from the Home Screen | 820 × 1180 | the main one; he plays almost only here |
| iPhone 17 upright | 402 × 874 | second |
| iPad sideways | 1180 × 820 | must work; Thrift Shop is built for it |

- **Buttons are shaped for a finger on an iPad:** big, never long and thin, no shadow behind their words; where there is room, screens and buttons grow into it (December 27, 2026).
- **Every game with room for somebody else can be played against the computer, on one iPad and online**, from its first version (December 27, 2026).
- **What kind of game comes first** (who plays, the board, the length), then sides or factions; online each player chooses their own (December 27, 2026).
- **Who plays is chosen at New game** (the computer, one iPad, **Play online**); what can join a game that is going, like somebody watching, is in its menu (December 27, 2026).
- **Every win is celebrated**, big (the engine's party); a loss to the computer stays calm (December 27, 2026).
- **While one finger holds a card or die, a second one slides the table** (December 29, 2026; the engine does it).
- **Nothing on the screen gives away what an animation is about to show** (a ball crossed out before its Pokémon falls; December 29, 2026).
- **Cards can be dragged** where they can be tapped, and never lie see-through over other cards (December 27, 2026).
- **Use the whole screen.** No dead space, no big empty margins. If there is a gap, grow the content into it.
- Don't shrink things to make room for a button. Put the button inside the row or area it belongs to.
- Matching things match in size (draw and discard pile; a card in a row and the same card elsewhere).
- Keep clear of the status bar, which overlaps the top edge. The page is locked: no scrolling or rubber-banding. Help scrolls inside its panel, and the shelf may scroll.
- **Cards with text are big**: name, rules and numbers readable at arm's length. Important numbers big and central, small labels in the corners.
- Cards say what they do in words. No obscure symbols, no flags or icons that raise questions.
- Buttons are at least 44 points; ones used all the time (menu, End turn, Roll) are bigger. The main action sits next to what it acts on, such as right above the die.

## The table is the UI

- Tap or drag the cards, tiles, dice and piles themselves. No verb buttons ("Deliver"), dropdowns or modal dialogs for game actions.
- The fewest taps possible. If a tap isn't a real decision, remove it.
- The player sets the pace: nothing moves on by a timer, except short animations, a result that clears itself when there is nothing to decide (One More…'s boom), and games that are about time.
- Taps register at once. No checkmarks on tapped cards.
- **Everything a decision needs is on one screen**, without scrolling: a battle, a draft (December 27, 2026). A card's ability is offered at the moment it can be used, and never missed.
- State is shown in place, on the board. No tables of numbers, no narration of instructions.
- A pop-up that shows cards numbers them and says the result plainly ("+4 hearts").
- A risky tap asks for a second tap, not a dialog.
- What is hidden stays hidden: computers see only what a player in their seat would, and a shared device gets a hand-off screen.
- Undo is always there, in the menu (its first row), never a button on the table (December 27, 2026).

## Menus

- **One way to start.** Never Start, Resume and Continue side by side: one or two buttons, and a list of levels where there are levels. The buttons of a menu match: same font, colour and shape (December 27, 2026).
- **One menu in each game** holds everything: how to play, settings, new game, playing with others, the game's main menu; never the library, which is left from the main menu. Its button is ☰ alone, in every game (`t.menuButton`). Settings is one screen inside it, and on the main menu: the word, no gear. The rest of the table is about the game.
- **The library and each game's main menu are very attractive**: art, a clear title, the game's theme, big friendly buttons. Never a plain list.
- Every game's main menu has a small, quiet way back to the library, always **‹ Library** (`t.library`), then How to play, Settings and Achievements as buttons of their own, in that order (in Pokémon Roll! Achievements is inside the Hall of Fame; never behind a ☰, no More), and the same last line at the bottom in every game (`t.credits()`: "A game by … · version"; Patrick, December 28, 2026: "The games should have consistent footers"). ‹ Library has one shape and one place, the engine's; a game only gives its colours. The rows are written How to play, New game, Main menu. It shows only when the player came from the shelf.
- **What has its own button on the table is not in the menu too** (Torn Treasure's Tiles). Nothing that starts a new game stands among the ways to join this one. A panel closes with a tap beside it, without an X (December 27, 2026).
- Don't label the player with their own name or colour ("You are Blue"). Use colour and position. A colour always comes with a shape or number too, for people who don't see colour well.
- The shelf shows games as proper boxes on wooden shelves. A box feels like the game itself, true to it, exciting, and like a toy you want to pick up (`docs/box-art.md`).
- The bookcase is all wood, a dark walnut, against a deep red wall, with the library's name on its arched top (picked from ten pictures, December 31, 2026). He didn't want a gold sign, pieces standing on top, or a line up there saying who designed the games: About, at the bottom, and every game say it.
- The library shows the games he wants played first, with no heading, and the others under a big **Works in Progress**. He says which game goes where. One heading is enough. Sort and filter are "in there in one place", behind one button (December 31, 2026). How it works: `spec/publishing.md`.
- The boxes nearly fill the width there is, on every screen. On a phone the bookcase reaches both edges, so the red wall shows above and below it but not beside it (December 31, 2026).
- Every box stands at the same angle and depth, its name on the spine, a border in its own colour (December 31, 2026). None starts out gold or silver.

## Opening a game (December 31, 2026)

- **A campaign first, what there is to set behind it.** An on-ramp and a checklist ("you're not done with this"): level 1 is small and quick.
- **The first opponent is beaten in a first game or two**; what was Easy comes second. Replaying "easy" 3 times "can make you feel dumb".
- **The last levels are harder, not much longer**: it frustrates "to play a really long match and lose 5 times in a row".
- He decides the levels; suggest them.

## Achievements

How it is built, and his words on what belongs in which tier: `spec/achievements.md`.

- **A game can have quite a few**, of different kinds: steps of a campaign, ways of playing, collections, records. No bronze or silver, and no set number.
- **Gold: beating the game**, whatever that is in this game, and "seeing most of what the game has to offer". One win against the top level is enough only where it shows most of the game. Gold need not ask for everything.
- **Platinum: "pretty much collecting all achievements"**, for "people who want to keep playing beyond beating the main game".
- **Extra: what is rare or lucky**, like shinies. No box asks for it.
- **A win on a harder level gives the easier level's achievement too**, and the words say so: "on Skilled or harder".
- **Patrick designs them.** Until he has, platinum says it is still to come. Suggest, don't add. For gold he said yes to what is obvious, like completing the campaign.
- **Several golds along the way are more fun** where a game has steps of its own: "have an achievement for each level of Torn Treasure that you beat".
- When several people play on one device and any of them reaches one, the account gets it.
- Each can be reached alone. Gold and platinum ones are never grinding or pure luck. One that was reached is never taken away. Works in progress keep theirs.
- What somebody had already done counts as soon as the library opens.
- They add to the victory screen and never cover what matters on it: the win first, then the results, then the achievements.
- Each game's are a full-screen page; a tap on an alert opens it at that one.
- **A box's colour is for the game as it is now**: "if more content is added …, then you lose the gold box until you re-earn it", platinum too. The player hears of it in "one notification that informs you of all boxes that reduced their status".
- The box itself turns gold or platinum. Either in every game is a goal too, shown from the start.
- One badge for all, in gold, platinum or green for extra ones (Claude's choice). The app calls them achievements, never medals.

## Teaching

- **First-time tips**: short, one at a time, once per device when something comes up, never before the game starts. "Teach me how to play" on the new-game screen turns them on. The wording stays the same every time.
- A rules reminder comes the first time a rule matters. No tip for what the player can see.
- Every judgment call about the rules is in the game's How to play, and in its `NOTES.md`.
- **Rules text matches the data exactly.** When a number changes, so does every help page, tip, caption and card that states it.

## Feel

- **Things are physical objects, with the traits of the real thing** (December 28, 2026). A card has two sides: turned, it shows its back up to the edge and its front after it; nothing of the hidden side peeks out, nothing appears on it after it has landed, and cards laid out together are there together. In the engine: `t.card` with `front` and `back`, `t.sides` for any other part, and `enter.back` for a part that turns over on its way in (`spec/table-layouts.md`).
- **Screens have a place.** The steps of a game lie side by side on one table and the view slides between them, always the same way; no hard cuts, no random directions (Dig Dig BOOM!, December 26 and 27, 2026).
- **A button answers at once.** What takes a moment to load shows that it is loading. A question waits until it is answered: it never goes away by itself (December 26 and 27, 2026).
- **What a character says must be true in the game** (Brock's "not many trainers get to see this one", which everyone saw).
- Animation with meaning: open the box, flip the card, tear the pack, replay the round. Smooth on an iPad, never a wait for nothing.
- A visual theme for each game (Torn Treasure's map and sand, Stackjack's casino felt). Dark, rich, high contrast; concealed things deep and dark, public things bright.
- Computer players may decide at once, but the player must be able to see what each one did.
- A character's reaction is "just an unobtrusive short reaction message that pops up and doesn't even need to be dismissed".

## Levels and rivals

Patrick, January 1, 2027. How it is built: `spec/rivals.md`.

- **Five levels to beat, each opening the next, is the default** where it fits; three (1, 3 and 5) where he is less sure of the game.
- **"What dictates the difficulty levels is more the shape of the game"**: a level may change the map, its size or the rules, not only the rival.
- **One best player in each game, weakened by dials.** The others make mistakes that look human and fit the game (a memory game forgets), never random ones. Any rival takes an obvious win.
- **The top level does not have to be perfect play** where hardly anybody would ever beat it. "Blockzilla's master difficulty level is too hard. It's, you know, most players I feel like will never beat it. So … for that game, I think the master difficulty level should still be worse than perfect" (January 1, 2027). The measure: a good player wins about one game in four against it, as against the last opponent of Torn Treasure.
- **Names never sting to lose to**: "It feels bad... to have a level called easy and to lose several times". They are written once: "if we change the name of a difficulty level, it gets updated everywhere".
- **Rivals are characters**: "You should be able to see who your opponent is, and either it displays info about them, or you can tap on them to see the info", choosing a level and at the table.
- **A custom game offers the same rivals**, all open. Style is there only where it can be felt, and starts on Random.
- **Test each step with a simulated beginner.**

## Before calling a game finished

1. Fills the screen at both upright sizes and works sideways, nothing cut off, text big enough to read.
2. One menu, an attractive main menu, ‹ Library on the main menu only.
3. Every action is a touch on the table, and the player sets the pace.
4. Tips and "Teach me how to play"; the help matches the data.
5. If it has opponents: computer players on the five levels (or three), several people on one iPad, and Play online.
6. Every rule has a test.
