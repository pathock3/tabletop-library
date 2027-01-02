# Box art

How the boxes on the shelf are drawn. Read it before drawing or changing one.

## What Patrick wants from a box

His words, December 31, 2026:

> "I wanted to feel like the actual game in a way that we can kind of feel like when we open the box, we're like diving into the art on the front of the box. And … I wanted to be an accurate representation of the game. I want it to be really exciting. I want you to feel like, wow, I can't wait to open this and play with this. So maybe a toyetic property where it feels like a toy. So you want to reach out and just start manipulating the things. While also conveying the theme of the game and what's fun about it. And again, the actual pieces of the game. These are all part of it."

And about the shelf: "somewhat more consistency across all the games, but also we do want unique personalities."

So, before a cover is done, look at the game's main menu and table beside it:

1. **It feels like the game.** Same place, colours, light and mood, so that opening the box is diving into its picture.
2. **It is true.** What is on it is in the game and looks as it does there. Look at the game as it is today, not at an older box.
3. **The game's own pieces are the picture**: its cards, tiles, dice, monsters, board. Nothing it doesn't have.
4. **It is a toy.** Big, solid, a bit shiny, near enough to grab: you want to reach in and start moving the things.
5. **It says what the game is about and what is fun in it**, at a glance, at the width of a phone.
6. **It is exciting.** One big moment, not a list of things.

An idea that is only clever (a mascot, a joke, a scene beside the game) is not enough: it has to pass 1 to 3 too.

His notes on the first round (December 31, 2026) say what that comes to:

- **What he liked:** "it has both theme and actual components from the game. Feels fun" (Flip Wizard); "it feels like the game. It feels toyetic" (This Means WAR!); the old Advanced Counting, because it "actually looks like the game when you play it"; several people at it for different reasons (Kingslayer); one strong idea, "the stressed out dad … trying to juggle everything" (OMG Babies!).
- **What he didn't:** a picture that leaves him asking "why?" (gems in a loose heap, when the game has cards); art that "doesn't evoke" the game's own world; a made-up outfit where "an actual mismatched outfit would be better": when the game has the real thing, draw the real thing.
- **Details have to be right.** He saw that the digits of pi ran the wrong way round, and dice and cards that were an old model. Compare every number, card and die with the game's screen.
- **A name stays together:** the two halves of a title are read as one.

## What he picked

He was shown two new ideas beside the old box for every game, and picks for himself; nothing goes on the shelf before he has.

- **New, from the first round:** Blockzilla, Dig Dig BOOM! (the drill), Flip Wizard, GLADIATORS, Kingslayer, Memorize Pi, OMG Babies!, One More…, This Means WAR!, Thrift Shop, Treasures of Time, Zombie Force 2.
- **New, from the second round** (December 31, 2026): Advanced Counting, Mini Roll & Writes, Mountaineering, Pokémon Roll!, Stackjack, Torn Treasure.
- **The old box stays:** Shadow Academy, Triathlon. Their art is his choice: don't redraw it or put the shared border on it unasked.
- **Box colours**, January 2, 2027, after a look at all 20 in every state: "Pokemon Roll to have that royal blue box, and Mini Roll and Writes to have that pink box, and Memorize Pi to have that lighter, brighter blue box." Memorize Pi's navy was too close to Midnight. The other colours and every cover stayed.
- For Advanced Counting he asked that the cards that are up lie at random, "and the ones that have been flipped should be sequential. So if there are 7 face up, it should be numbers 1 to 7."

## The look the new boxes share

For the shelf to read as one set. The six points above come first; where one of these gets in their way, it gives.

- **300 × 380**, the picture up to every edge.
- **One thin line just inside the edge** (`c.frame`), in a colour of the game. The big things stand in front of it, so they come out of the box.
- **Lettering** (`c.title`): a typeface of the game's own, ink all round, a hard edge below, light along the top. In the upper part, or where the picture leaves room; readable at the width of a phone, spelled as the shelf spells it.
- **One dark outline** round every form, about 4 thick and thinner inside; light from the top left; shading as flat shapes kept inside the form (`c.ink`).
- **Three depths**: a quiet ground, a middle, and one big thing in front.
- **No filters or blurs**: twenty boxes are on one page of an iPad.
- Everything is drawn here. Never a published game's art, a known character or a real logo drawn anew (Pokémon Roll! and the themed armies of This Means WAR! included), and no names or taglines but the title.

## The box around it

The engine draws the box (`engine/box.js`, December 31, 2026): every one at the same angle and depth, a border in the game's `accent` round the picture, and its name on the spine. So a picture has no box, edge or shadow of its own. Pick an `accent` that goes with the picture, isn't a twin of a neighbour's, and doesn't look gold or black: boxes turn gold, then Midnight, which is black with gold (`spec/achievements.md`).

## Making one

1. `covers/drawings/<id>.js` draws it with the kit (`covers/drawings/kit.js`); the shortest to copy from is `covers/drawings/treasures-of-time.js`. A typeface goes in `covers/drawings/fonts/`, under the Open Font License.
2. `TL_NODE_DEPS=/tmp/deps node tools/covers.js <id>` writes `covers/<id>.js`, and refuses one a browser would not show. It needs opentype.js there, as `spec/testing.md` says.
3. In `index.html`, a line `<script src="covers/<id>.js"></script>` with the others. A game without one has its picture in `BOX_ART` there, under the name in its `art`.
4. Look at it in a real browser, on the shelf at the width of an iPhone and an iPad, among its neighbours.
5. Show Patrick two ideas that really differ, side by side with the old box, before anything changes on the shelf. One commit for each box, so any can be put back.

## Card backs

A back that fills the card is drawn with the same kit, 250 × 350, in `covers/backs/<id>.js`; `TL_NODE_DEPS=/tmp/deps node tools/covers.js --backs <id>` writes `games/<id>/back.js`, which the game's page loads before its pieces. Table, How to play and physical pieces all show that one picture (`spec/table-layouts.md`, The theme). Show Patrick several ideas on the real table first. One More… has one: he picked "Dot, dot, boom" from six on January 1, 2027.

`tests/covers.test.js` checks that every game has a box, that a browser can show it, and that the pictures match their drawings.
