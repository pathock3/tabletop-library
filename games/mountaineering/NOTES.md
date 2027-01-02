# Mountaineering

Patrick's push-your-luck climb. From his "Mountaineering Rulebook" (January 2019, June 2022) and the "weathers" tab of his "Mountaineering: Kilimanjaro" sheet. Built new for this library, so there are no original screens to match.

## The mountains

- **Kilimanjaro** can be played. Patrick, December 29, 2026: "it's just a linear, it's just a line, I'm pretty sure … So if you can make Kilimanjaro, make it, and then Everest could be a button within the main menu. This is coming soon." His rulebook names the start (Machame Gate) and the peak (Uhuru Peak), says that there are camps, and that a camp with a star is a checkpoint. **It does not say how many spaces there are, which camps, or which have a star.** A first guess, all in `mountains.js`: the five camps of the real Machame Route, five spaces from one to the next (30 in all), stars at Shira and Barafu Camp, Rainforest up to Shira, Alpine Desert up to Barafu, Arctic above. He has to confirm it.
- **Everest** is a button that says Coming soon. It has paths that branch and places that knock you back down (his words), and nothing about it is written in his Drive. It needs from him: its spaces, where the paths split and meet, what knocks you back and how far, and its weather. Its rules go in `rules.js`, its map in `mountains.js` (then take away `soon`).

## How it is built

`data.js` the weather tables and numbers · `mountains.js` the maps · `rules.js` the rules (`TL.turns`, `TL.track`) · `bots.js` computer players · `table.js` and `theme.js` the screens · `game.js` the engine definition · `pieces.js` Tabletop Simulator pieces (a board for each mountain with a map).

## Calls where the rules are silent (Patrick may change any of them)

- **Which die is which weather**: green, yellow, red are the sheet's three columns, best to worst.
- **All three dice go back in the hand** before each pull.
- **The weather is that of the space you stand on** when you roll.
- **You see the pulled die before you choose** to climb on or go back; the first climb of a turn is not a choice.
- **Going back while you stand in a camp** means staying there. The start counts as a checkpoint.
- **A roll that goes past the peak** reaches it.
- **Alone**: the game counts your turns. They stand at the top while you climb, with your best (kept on the device, for each mountain; December 31, 2026, Claude's overnight review), and the end says when it is a new best.
- The sheet's other tab ("weather", one table for the whole mountain) looks like the earlier version and is not used. The 7 Wonders coin of the components is taken as the fatigue marker.

## Computer players

**The levels are the library's five** (January 1, 2027, `spec/rivals.md`), with the names the engine gives them. All are one climber, the best there is: `feel` in `data.js` is how often it goes by feel and doesn't work it out. Where these notes say Easy, Medium and Hard, they mean casual, skilled and master; saves, kept choices and the gold carry over. Measured at three climbers with a simulated newcomer (`beginner` in `data.js`): it won 50, 23 and 14% against Easy, Medium and Hard, and 51, 25 and 14% against the same three now.

## The campaign (Patrick, January 1, 2027)

He said yes to five levels here: a short climb to a camp first, then the whole mountain, then more climbers. Who they are, their faces and what they say are Claude's; so are the steps. How often that newcomer wins (`node tools/balance.js mountaineering --climb`):

| | Rivals | The climb ends at | A newcomer wins |
|---|---|---|---|
| Nap, a marmot | 1 | Shira Camp | 76% |
| Clem, a goat | 1 | Karanga Camp | 63% |
| Yuki, a snow leopard | 1 | the peak | 43% |
| The rope team | 3: Otto, Tilly, Pem | the peak | 25% |
| The Yeti | 3: with Yuki and Clem | the peak | 10% |

- **A climb that ends at a camp**: `to` in the campaign, `goal` in the state (`Climb.top`). The flag stands there and the rest of the mountain is dimmed. Any other game goes to the peak.
- **Nap** stops in camps and turns back more than anybody (`naps`, `shy`).
- **On the screen**: the main menu keeps both mountains (Everest: his "coming soon" button) and has Campaign and Custom game under them; who climbs, how many and the level are on the Custom game page. A rival's face stands beside their name, a touch opens the card about them; on a phone with five climbers or more the faces are left out. They react to a checkpoint and to a fall (`moment`), and their mood goes by how far up they are (`standing`).
- **The gold** is as it was: reach the peak before a climber on the top level, and the Yeti is one.

Before that: Easy is glad to stop in a camp and often climbs on tired; Medium stops when it is tired and the weather is bad, or in a camp when it is tired; Hard works out where each choice leaves it. Two at the table: Medium wins 73 in 100 against Easy (97 before December 31, 2026, when Easy stopped or went on at random; Claude's overnight review), Hard 64 in 100 against Medium. With Medium players the winner needs about 16 turns alone, 10 with three, 9 with four and 7 with eight.

## What the table tells (December 31, 2026, Claude's overnight review)

- **The risk before you choose**: once the climber is tired, a number that makes them fall is a red "fall"; a number that ends at a star just in time shows the star, one that reaches the peak its flag. The line at the top names where a fall ends, Back to camp the camp it goes to.
- **With five climbers or more** the computers roll faster (`crowd` in `data.js`), so your turn comes round in about half the time; on a phone the names stand in rows of four.
- **A climb is heard** once its die lies still: a crunch for every space, the wind when it tires you, the rope when you fall, the zip of a tent at a new checkpoint, the flag at the top. A fall of yours shakes the table too.
- Nothing shows that somebody won before the die lies still.
- On an iPhone the name on the main menu stands under ‹ Library (it lay half behind it) and fits its half of a sideways screen; the line about being tired has a dark edge, for the peak lies behind it.

## Known limits

Not seen on a real iPad.

## Sounds (Patrick, December 31, 2026: "The new sound effects sound great")

Its world: snow, rope and wind. `soundBook` and `soundFor` in `game.js`; how to: `spec/sound.md`. No music.

## Achievements (January 1, 2027)

Gold is the campaign, one for each opponent, as in Torn Treasure. The last, **First to the peak**, also comes from a win on the top level in a custom game, and then counts for them all; a shared win does not count. The rest are Claude's ideas; Patrick: "just implement them. … the next time I get into playtesting one of these games, I'll see what achievements are there, and we'll refine them from there."

| | What | How often, for a good player |
|---|---|---|
| Speed record | the whole mountain in 8 turns or fewer, and win on Skilled or harder | 1 in 6 against one climber, 1 in 9 against three |
| In one breath | from Shira Camp, or below it, to Barafu Camp in one turn; falling right after does not take it back | 1 in 3 games when you go for it, 1 in 25 when you climb carefully |
| Sure-footed (extra) | win the whole mountain on Skilled or harder without falling | 1 in 70: luck |

The first two levels of the campaign end at a camp, so they are not the whole mountain. `watch` remembers where your turn began and whether you fell. In `achievements.js`; how: `spec/achievements.md`.

## Buttons (Patrick, January 2, 2027; `spec/buttons.md`)

The engine's sizes and shape; the game gives the colours and the font. Main: Climb, Play.
