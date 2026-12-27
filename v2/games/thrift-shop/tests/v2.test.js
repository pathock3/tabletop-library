// Thrift Shop on the engine: whole recorded games, and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'sheet', 'rules', 'bots', 'art', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`v2/games/thrift-shop/${f}.js`), { filename: `v2/games/thrift-shop/${f}.js` });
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

// Patrick, December 27, 2026: "I want them to support online play with humans."
test('online: friends take computer shoppers\' places; the thrift waits until all are ready, the looks until all are done', () => {
  const go = (seat, move, args) => { const r = TL.apply(G, s, seat, { move, args: args || {} }); if (r.ok) s = r.state; return r; }, hand = i => s.g.players[i].hand;
  let s = TL.newGame(G, { seed: 9, options: { settings: { bots: 3, rounds: 2 } } }); assert.ok(go(1, '_seat', { seat: 1, person: true, name: 'Emily', by: 'Pat' }).ok); assert.deepEqual(s.g.players.map(p => p.human), [true, true, false, false]); assert.equal(s.g.players[0].name, 'Pat');
  for (let round = 1; round <= 2; round++) {
    assert.equal(go(0, 'begin').out.waits, null); assert.equal(s.g.phase, 'invite'); assert.deepEqual(TL.active(G, s), [1]); assert.equal(go(1, 'begin').out.waits.length, 4); assert.equal(s.g.phase, 'thrift');
    assert.equal(go(0, 'bot', { i: 1 }).ok, false, 'a person is nobody\'s bot');
    const free = s.g.cells.findIndex(c => c), n = hand(1).length; if (n < 7) { assert.ok(go(1, 'act', { a: { type: 'take', cell: free, seat: 0 } }).ok); assert.equal(hand(1).length, n + 1, 'a move is the seat\'s that makes it, whatever it says'); assert.equal(go(0, 'act', { a: { type: 'take', cell: free } }).ok, false, 'somebody was first'); }
    go(0, 'bot', { i: 2, at: 12.5 }); assert.equal(TL.view(G, s, 1).at, 12.5); go(0, 'endThrift'); assert.equal(s.at, undefined); assert.equal(s.g.phase, 'build'); assert.deepEqual(TL.active(G, s), [0, 1]);
    assert.ok(go(1, 'done').ok); assert.equal(s.g.phase, 'build'); assert.equal(go(1, 'done').ok, false);
    // the friend leaves in the second round: the computer goes on for them
    if (round === 2) { assert.ok(go(1, '_seat', { seat: 1, person: false }).ok); assert.equal(s.g.players[1].human, false); }
    assert.ok(go(0, 'done').ok); assert.equal(s.g.phase, 'reveal'); assert.equal(s.g.results.players.length, 4); go(0, 'act', { a: { type: 'next' } });
  }
  assert.equal(s.g.phase, 'over');
  // left while the others wait for them: at the invites the thrift begins, over the outfits the computer builds one
  for (const at of ['invite', 'build']) {
    s = TL.newGame(G, { seed: 5, options: { settings: { bots: 2 } } }); go(1, '_seat', { seat: 1, person: true, name: 'Emily' }); go(0, 'begin'); if (at === 'build') { go(1, 'begin'); for (let k = 0; k < 6; k++) go(1, 'act', { a: { type: 'take', cell: s.g.cells.findIndex(c => c) } }); go(0, 'endThrift'); go(0, 'done'); }
    assert.equal(s.g.phase, at); go(1, '_seat', { seat: 1, person: false }); assert.notEqual(s.g.phase, at, at);
  }
});
