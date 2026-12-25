// Kingslayer on the engine: whole recorded games, its pieces, and online seats.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/kingslayer/${f}.js`), { filename: `v2/games/kingslayer/${f}.js` });
const { KingslayerGame: G, KingslayerPieces: P } = vm.runInThisContext('({ KingslayerGame, KingslayerPieces })');



test('the pieces: every card and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('kingslayer', G, P), []);
});

golden('kingslayer', G, { 'random taps': { seeds: 8, play(seed, note) {
  let s = TL.newGame(G, { seed, options: { houses: 4 + (seed % 7), level: ['easy', 'normal', 'hard'][seed % 3], rules: seed % 4 === 0 ? { winCoins: 6 } : {} } }), k = 0;
  const pick = TL.random({ rng: TL.seedFrom('ks' + seed) });
  note(s);
  for (; k < 3000 && s.g.phase !== 'over'; k++) {
    const ms = G.candidates(s); assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ': something to do (' + s.g.phase + ')');
    const r = TL.apply(G, s, 0, ms[pick.int(0, ms.length - 1)]); if (r.ok) s = r.state;
    note(s, [r.ok, s.g, s.ack]);
  }
  assert.equal(s.g.phase, 'over', 'seed ' + seed + ' finished after ' + k + ' steps');
} } });

test('online: a friend takes over a computer house, plays it from their own seat, and gives it back to the computer', () => {
  const players = [{ kind: 'human', name: 'You' }].concat([2, 3, 4, 5].map(k => ({ kind: 'bot', name: 'House ' + k })));
  let s = TL.newGame(G, { seed: 7, players, options: { houses: 5, level: 'normal' } });
  assert.deepEqual(G.seatNames(s), s.g.houses.map(h => h.name));
  assert.equal(s.g.phase, 'negotiate'); assert.deepEqual(TL.active(G, s), [0], 'the computer houses have all said their piece');
  let r = TL.apply(G, s, 2, { move: '_seat', args: { seat: 2, person: true, name: 'Ana' } }); assert.ok(r.ok, r.error); s = r.state;
  assert.ok(s.g.houses[2].human);
  assert.equal(TL.apply(G, s, 2, { move: 'act', args: { a: { type: 'beat', seat: 0 } } }).state.g.done.includes(0), false, 'a move is made by its own seat, whatever it says');
  const to = 0, msg = GAME_DATA.ravens[0].id;
  r = TL.apply(G, s, 2, { move: 'act', args: { a: { type: 'raven', to, msg, coins: 0 } } }); assert.ok(r.ok, r.error); s = r.state;
  assert.ok(s.g.msgs.some(m => m.from === 2 && m.to === 0));
  for (let k = 0; k < 20 && s.g.phase === 'negotiate'; k++) for (const seat of [0, 2]) { const x = TL.apply(G, s, seat, { move: 'act', args: { a: { type: 'early' } } }); if (x.ok) s = x.state; }
  assert.equal(s.g.phase, 'vote', 'the vote waits for both people');
  assert.ok(TL.active(G, s).includes(0) && TL.active(G, s).includes(2));
  r = TL.apply(G, s, 0, { move: 'act', args: { a: { type: 'vote', target: 1 } } }); assert.ok(r.ok, r.error); s = r.state;
  assert.ok(!(2 in s.g.votes), 'the friend has not voted yet');
  r = TL.apply(G, s, 2, { move: '_seat', args: { seat: 2, person: false } }); assert.ok(r.ok, r.error); s = r.state;
  assert.equal(s.g.houses[2].human, false); assert.ok(2 in s.g.votes || s.g.phase !== 'vote', 'the computer house voted at once');
  assert.equal(TL.apply(G, s, 1, { move: '_seat', args: { seat: 0, person: false } }).ok, false, 'your own house is never handed to the computer');
});
