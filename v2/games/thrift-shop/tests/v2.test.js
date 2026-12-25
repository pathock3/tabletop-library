// Thrift Shop on the engine: whole recorded games, and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'sheet', 'rules', 'bots', 'art', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/thrift-shop/${f}.js`), { filename: `v2/games/thrift-shop/${f}.js` });
const { ThriftShopGame: G, ThriftShopPieces: P } = vm.runInThisContext('({ ThriftShopGame, ThriftShopPieces })');

test('the pieces: every card and counter drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('thrift-shop', G, P), []);
});

golden('thrift-shop', G, { 'random taps': { seeds: 6, play(seed, note) {
  const settings = { bots: 1 + (seed % 5), rounds: 2 + (seed % 2), typeBacks: seed % 2 === 0 }, pick = TL.random({ rng: TL.seedFrom('ts' + seed) });
  let s = TL.newGame(G, { seed, options: { settings } }), k = 0;
  note(s);
  for (; k < 6000 && s.g.phase !== 'over'; k++) {
    const ms = G.candidates(s); assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ' (' + s.g.phase + ')');
    // the thrift mostly grabs and lets the bots act, and ends after a while; the rest of the round goes straight on
    let mv = ms[pick.int(0, ms.length - 1)];
    if (mv.move === 'endThrift' && pick.next() < 0.9) continue;
    if (s.g.phase === 'build' && pick.next() < 0.3) mv = ms.find(m => m.move === 'done');
    const r = TL.apply(G, s, 0, mv); if (r.ok) s = r.state;
    note(s, [r.ok, s.g]);
  }
  assert.equal(s.g.phase, 'over', 'seed ' + seed + ' finished after ' + k);
} } });
