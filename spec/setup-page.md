# The page a game is set up on (SPEC 3.5e)

Read this before you build or change a Custom game page, a New game page or a Pass & Play page. Code: `engine/scene-setup.js`, whose top comment lists every call.

Patrick, January 1, 2027: these pages were "kind of overwhelming with the options and the organization of things". "I see 4 difficulty levels in one row and then a fifth in a second row. AI should be all grouped together, for example." Before that, of a main menu with everything on it: "a very complicated screen". Later that day: "it should first ask, the most important question is, do you want to play the computer or play against a human? If you're playing a human, then you have to decide, is it pass and play? Are you playing online? And then there are additional questions and settings after that."

## The rules

1. **One question, one box**, with a heading in plain words: Who do you play? How many races? Which board?
2. **Everything about the computer players is in one box**: that you play them, how many, who or which level, how they play. It is gone when nobody plays against the computer.
3. **The computer or people? comes first, always**, and the engine asks it (`who`). With people, the same box goes on to Pass and Play or Online. What fits the answer follows: levels only where computers play, how many of the players are people only at one screen. Then what kind of game it is, then the rest. A game that has only one of the answers doesn't ask. Sides and factions come after this page.
4. **The five levels stand in one line, always**, on a phone too. Answers in a row are equally wide, and none is left over on a line of its own: 4 and 1 is wrong, 3 and 3 is right.
5. **At most three boxes are open.** What hardly anybody changes (a timer, a handicap, the length of a match, reminders, rules to try) is under **More options**, folded, and its button says how things stand: "60 seconds · Handicap on". **Never for one thing alone** (Patrick, January 2, 2027: "it doesn't make any sense to have that toggle when there's only one option in it"): that is a fourth box, open, and the engine sees to it.
6. **Nothing that does not apply is shown**, not even greyed out.
7. **Everything starts on a good answer**, so that Play works at once, and the last choice is kept.
8. **One big Play, at the bottom.** With Online answered it says Play online, and makes the link. Choosing never starts a game; Play does.
9. **Few words.** A line under an answer only where it tells something the answer does not ("18 pieces each").
10. **The same words everywhere:** The computer, People (A person, where only two can play), Pass and Play, Online, Just you, More options.
11. **Nothing jumps** (Patrick, January 2, 2027: "when you tap the computer or tap a person, it can cause the rest of the interface to jump around"). The title and the first question keep their place at the top and Play keeps its place at the bottom, whatever is answered; only what lies between them changes. The engine does it, as long as the longest answer fits: a page too long is drawn smaller, and that is a jump too.
12. **Tabs look like tabs, answers like buttons** (the same day, of The computer and A person: "like a tab or something, and the other one is a button option within that header"). What switches everything below it is a line of tabs with a bar under the open one (`t.tabs`; the engine draws the first question so). What is chosen inside it is a row of buttons (`t.pick`), with a small label of its own: Where do you play?
13. **A main menu holds no options.** It has New game or Custom game, and that opens this page.

Where the rules come from: [Apple on segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) (equal widths; choices that belong together in one control), [Microsoft's Fluent](https://fluent2.microsoft.design/components/ios/segmentedcontrol/usage) (at most five on a phone, seven on an iPad), and [Nielsen Norman Group on progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) (the few important options first, the rest one tap away, in one place).

## Building one

```js
return t.paged([t.head('Custom game'), t.setUp({
  who: { kids: { bot: t.levelPick(c.level, level => set({ level }), { names: id => Rivals.names(id, 1)[0] }) } },
  asks: [
    { ask: 'How many players?', kids: t.pick(c.n, [2, 3, 4].map(n => [n, String(n)]), n => set({ n })) },
  ],
  more: { now: [c.secs + ' seconds'], asks: [{ ask: 'Time', kids: t.pick(…) }] },
  play: custom(t),
})], 'custom');
```

- **`who`**: the game's table says which answers it has, `who: { bot: true, here: 'Face to face', online: true }` (`solo` too; `was(t)` gives the choice of an older save). `t.who` is the answer, `'bot' | 'here' | 'online' | 'solo'`, for the page and for what it starts. In `t.setUp`, `who` holds what else belongs to an answer: `kids`, `note`, and `ask` for other words.
- **People and computers at one table** (GLADIATORS, Treasures of Time, OMG Babies!, Blockzilla): with Pass and Play the page also asks how many of the players are people, and computers take the other places. Online, friends take the computers' places.
- `t.tabs(value, [[value, label], …], v => …)`: tabs, for an answer that changes what the rest of the page asks.
- `t.pick`: a row of equal answers; `of: 3` for so many in a line, `small: true` for On and Off. `t.levelPick`: the levels, with the rivals' names and pictures where the game has them. `t.part2`: a small label, where one box has two rows.
- Its looks come from the game's own `chip`; a game without one gives `.t-pick > .t-button` and `.on` a look in its `theme.js`. The boxes take the colour of the writing around them, so they fit a light game and a dark one.
- A game's own theme decides how Play looks: `look: 'big go'`.
- The engine's own New game screen (`engine/shell.js`), for a game without a layout, asks in the same order.

## Who has what

| Game | Boxes | Under More options |
|---|---|---|
| Blockzilla | who, how many (each opponent's level opens on a touch), the board, how many games | |
| Flip Wizard | who you play | time, handicap |
| GLADIATORS, Treasures of Time | who, how many, the computer players | |
| Mountaineering, Zombie Force 2 | who with, how many | |
| One More… | who you play: rival and style | |
| Mini Roll & Writes | who you play, how long (Wizard Darts), Teach me where it is alone | match, Teach me |
| Triathlon (the computer or online) | who, rivals, races | circuit, decks, Teach me |
| OMG Babies! | who, how many, the computer parents, rounds | |
| Shadow Academy | who you duel, the wilds | |
| Kingslayer (the computer or online) | who, houses, the computer houses | rules, Teach me |
| Torn Treasure's Pass & Play (people only) | where, who plays, the board, reminders | |

Dig Dig BOOM!, Stackjack, Pokémon Roll! and Thrift Shop have nothing to group: they ask one thing, or nothing. This Means War! chooses factions, in a layout of its own, with its levels in one line.
