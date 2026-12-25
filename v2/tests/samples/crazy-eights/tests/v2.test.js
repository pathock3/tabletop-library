// <The game's title>: its rules, whole random and recorded games, and its pieces.
// (The template's test: it runs once the folder is copied to v2/games/<id>/ and golden.json is recorded.)
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const ID = path.basename(path.dirname(__dirname));
const TL = loadToolkit();
for (const f of ['pieces', 'game']) vm.runInThisContext(read(`v2/games/${ID}/${f}.js`), { filename: `v2/games/${ID}/${f}.js` });          // every script the page loads after the engine, in its order
const { G, P } = vm.runInThisContext('({ G: CrazyEightsGame, P: CrazyEightsPieces })');

test('the id is the folder name (every save is kept under it)', () => assert.equal(G.id, ID));
test('the pieces: all drawn, and pieces.csv matches', () => assert.deepEqual(piecesProblems(ID, G, P), []));

test('whole random games at every table size, with Undo and out-of-turn taps; every legal move can be made by touch', () => {
  const seats = Array.from({ length: G.seats.max - G.seats.min + 1 }, (_, i) => G.seats.min + i);
  TL.fuzz(G, { seeds: 10, seats, check: s => {
    for (const seat of TL.active(G, s)) for (const mv of TL.legalMoves(G, s, seat)) if (!mv.ui) return mv.move + ' has no ui hint';
  } });
});

// one test for each rule, on a state made for it
test('rule: the hand size depends on the number of players', () => {
  for (const [seats, n] of [[2, 7], [3, 7], [4, 5], [5, 5]]) assert.equal(TL.zones.count(TL.newGame(G, { seed: 1, seats }), 'hand@0'), n);
});
test('rule: a card must match the suit or the number, or be an 8', () => {
  const s = TL.newGame(G, { seed: 1, seats: 2 }), D = TL.deck52, top = TL.zones.top(s, 'discard');
  const bad = TL.zones.items(s, 'hand@0').find(c => D.rank(c) !== 8 && D.suit(c) !== D.suit(top) && D.rank(c) !== D.rank(top));
  const r = TL.apply(G, s, 0, { move: 'play', args: { card: bad } });
  assert.equal(r.ok, false); assert.match(r.error, /match/); assert.equal(TL.zones.where(r.state, bad), 'hand@0', 'nothing moved');
});

golden(ID, G, { 'random games': { seeds: 6, play(seed, note) {
  TL.playRandom(G, { seed, seats: G.seats.min + seed % (G.seats.max - G.seats.min + 1), check: note });
} } });
