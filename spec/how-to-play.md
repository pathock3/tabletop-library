# How to play, in pictures (SPEC 3.5f)

Read this before you write or change a game's How to play. Code: `engine/scene-how.js`, whose top comment lists every call.

Patrick, January 1, 2027: "Look at how to play on every game. We want it to be more visual, not a giant block of text. … We want to have different graphics."

## The rules

1. **Pictures first.** One line says what you are trying to do. Under it are 3 to 6 numbered cards, each with a picture, a title of a few words and one or two short sentences. Somebody who only looks at the pictures and titles gets the idea.
2. **A picture shows something happen**, left to right: a card, an arrow, what comes of it. Not decoration.
3. **The game's own pieces and colours**, so that people know them when they meet them on the table: `t.art`, the monsters, the symbols, the faces of the dice. Where a real card would be too small to read, `t.chit` draws a simple one in its colour.
4. **The order is the order of play**: what you do first, what comes of it, how it ends. What only comes up now and then is not a card.
5. **Every rule is still there**, in words, under **All the rules**, folded. Nothing was lost when the pictures came. Numbers come from the data in both places. Where Patrick's rules are silent, the reading the game uses stands there as a plain rule, without saying that it was ours (`docs/OWNER-PREFERENCES.md`, Teaching).
6. **It says what is true of this game**: with two players, with this rule switched on. Flip Wizard shows other cards when it is played with arrows.
7. **It fits one screen** on an iPad, and nearly or wholly on an iPhone held upright, with Got it always in reach. On an iPhone held sideways it slides.

## Writing one

```js
function how(t) {
  const c = (n, o) => t.chit(n, Object.assign({ c: '#f6e3b4' }, o));
  return t.howTo({ goal: 'Buy the most valuable collection.', steps: [
    { pic: [c(6), '+', c(3), '→', treasure(9)], title: 'Pay with bid cards', text: 'One or two of them. You get no change.' },
    …
  ], more: `- **Bids**: …every rule in words…` });
}
const sheets = { how: t => ({ kids: [how(t), t.button('Got it', { look: 'go', close: true })] }) };
```

- `t.chit(words, { c, ink, shape, note, off, ring })`: a card, tile, round token, die or pill. `ring` is what the picture is about; `off` is out or not chosen. `t.cells(rows, key)`: a small board. `t.bunch(list, note)`: several things with a word under them.
- Signs (→ + = > ✓ ✕ or) are drawn as signs; any other writing is big, so an emoji is a picture.
- A picture that is too wide is drawn smaller. Five or six things are about the most that stay readable on a phone: look at it there.
- The page takes the colours of the game's own pop-ups (`.t-sheet`).

## Who has what

All on `t.howTo`, except these, which had pictures of their own already and keep them: Advanced Counting, Dig Dig BOOM!, One More… and Torn Treasure. A new game uses `t.howTo`.
