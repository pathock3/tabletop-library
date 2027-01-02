# The page a game is set up on (SPEC 3.5e)

Read this before you build or change a Custom game page, a New game page or a Pass & Play page. Code: `engine/scene-setup.js`, whose top comment lists every call.

Patrick, January 1, 2027: these pages were "kind of overwhelming with the options and the organization of things". "I see 4 difficulty levels in one row and then a fifth in a second row. AI should be all grouped together, for example." Before that, of a main menu with everything on it: "a very complicated screen".

## The rules

1. **One question, one box**, with a heading in plain words: Who do you play? How many races? Which board?
2. **Everything about the computer players is in one box**: that you play them, how many, who or which level, how they play. It is gone when nobody plays against the computer.
3. **Who plays comes first**, then what kind of game it is, then the rest. Sides and factions come after this page.
4. **The five levels stand in one line, always**, on a phone too. Answers in a row are equally wide, and none is left over on a line of its own: 4 and 1 is wrong, 3 and 3 is right.
5. **At most three boxes are open.** What hardly anybody changes (a timer, a handicap, the length of a match, reminders, rules to try) is under **More options**, folded, and its button says how things stand: "60 seconds · Handicap on".
6. **Nothing that does not apply is shown**, not even greyed out.
7. **Everything starts on a good answer**, so that Play works at once, and the last choice is kept.
8. **One big Play, at the bottom.** Play online is smaller, beside it. Choosing never starts a game; Play does.
9. **Few words.** A line under an answer only where it tells something the answer does not ("18 pieces each").
10. **The same words everywhere:** The computer, Pass and Play, Play online, Just you, More options.
11. **A main menu holds no options.** It has New game or Custom game, and that opens this page.

Where the rules come from: [Apple on segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) (equal widths; choices that belong together in one control), [Microsoft's Fluent](https://fluent2.microsoft.design/components/ios/segmentedcontrol/usage) (at most five on a phone, seven on an iPad), and [Nielsen Norman Group on progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) (the few important options first, the rest one tap away, in one place).

## Building one

```js
return t.paged([t.head('Custom game'), t.setUp({
  asks: [
    { ask: 'Who do you play?', kids: [
      t.pick(c.who, [['bot', 'The computer'], ['here', 'Pass and Play']], who => set({ who })),
      c.who === 'bot' ? t.levelPick(c.level, level => set({ level }), { names: id => Rivals.names(id, 1)[0] }) : null ] },
    { ask: 'How many players?', kids: t.pick(c.n, [2, 3, 4].map(n => [n, String(n)]), n => set({ n })) },
  ],
  more: { now: [c.secs + ' seconds'], asks: [{ ask: 'Time', kids: t.pick(…) }] },
  play: custom(t), online: true,
})], 'custom');
```

- `t.pick`: a row of equal answers; `of: 3` for so many in a line, `small: true` for On and Off. `t.levelPick`: the levels, with the rivals' names and pictures where the game has them. `t.part2`: a small label, where one box has two rows.
- Its looks come from the game's own `chip`; a game without one gives `.t-pick > .t-button` and `.on` a look in its `theme.js`. The boxes take the colour of the writing around them, so they fit a light game and a dark one.
- A game's own theme decides how Play looks: `look: ['big go', 'big']`.

## Who has what

| Game | Boxes | Under More options |
|---|---|---|
| Blockzilla | who plays (each opponent's level opens on a touch), the board | how many games |
| Flip Wizard | who you play | time, handicap |
| GLADIATORS, Treasures of Time | who plays, the computer players | |
| Mountaineering, Zombie Force 2 | who with, how many | |
| One More… | who you play: rival and style | |
| Mini Roll & Writes | who you play, how long (Wizard Darts) | match, Teach me |
| Triathlon | rivals, races | circuit, decks, Teach me |
| OMG Babies! | who plays, the computer parents | rounds |
| Shadow Academy | who you duel, the wilds | |
| Kingslayer | houses, the computer houses | rules, Teach me |
| Torn Treasure (Pass & Play) | who plays, the board | reminders |

Dig Dig BOOM!, Stackjack, Pokémon Roll! and Thrift Shop have nothing to group: they ask one thing, or nothing. This Means War! chooses factions, in a layout of its own, with its levels in one line.
