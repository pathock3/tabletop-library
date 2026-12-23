// Thrift Shop on the engine: the same game as the old version, move for move, with its v1 screens.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const v1look = require('../../../tools/v1look');

const TL = loadToolkit();
for (const f of ['data', 'sheet', 'rules', 'bots', 'art', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/thrift-shop/${f}.js`), { filename: `v2/games/thrift-shop/${f}.js` });
const { ThriftShopGame: G, ThriftShopPieces: P } = vm.runInThisContext('({ ThriftShopGame, ThriftShopPieces })');

const OLD = scriptsOf(read('games/thrift-shop/index.html'));
const box = vm.createContext({ console });
for (const id of ['data', 'sheet', 'engine', 'bots']) vm.runInContext(OLD[id], box, { filename: 'games/thrift-shop#' + id });
const { Engine: OE, Bots: OB } = vm.runInContext('({ Engine, Bots })', box);
const plain = x => JSON.parse(JSON.stringify(x));

test('the rules, data, card sheet, bots, art, stylesheet and screens are the v1 page\'s, with only the listed patches', () => {
  assert.deepEqual(v1look.problems('thrift-shop'), []);
});

test('the pieces: every card and counter drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('thrift-shop', G, P), []);
});

// the old screen's steps, on the old game (each the same as one engine move)
const OLDSTEP = {
  begin: o => { OE.apply(o, { type: 'start', seat: 0 }); for (let i = 1; i < o.n; i++) OB.targetInvite(o, i); return o.players.map((p, i) => (i === 0 ? 0 : OB.delaySecs(o.cfg, OE.rnd(o)))); },
  bot: (o, m) => { const a = OB.decide(o, m.i); if (a) OE.apply(o, a); OB.delaySecs(o.cfg, OE.rnd(o)); },
  endThrift: o => { OE.apply(o, { type: 'endThrift' }); OB.buildAll(o); },
  done: o => { OE.apply(o, { type: 'done', seat: 0 }); if (o.phase === 'swap') OB.swapAll(o); },
  act: (o, m) => OE.apply(o, plain(m.a)),
};

test('the same game: whole games with random taps come out move for move as in the old version', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const settings = { bots: 1 + (seed % 5), rounds: 2 + (seed % 2), typeBacks: seed % 2 === 0 };
    const o = OE.newGame({ seed, settings }), pick = TL.random({ rng: TL.seedFrom('ts' + seed) });
    let s = TL.newGame(G, { seed, options: { settings } });
    assert.deepEqual(plain(s.g), plain(o), 'seed ' + seed + ' setup');
    let k = 0;
    for (; k < 6000 && o.phase !== 'over'; k++) {
      const ms = G.candidates(s); assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ' (' + o.phase + ')');
      // the thrift mostly grabs and lets the bots act, and ends after a while; the rest of the round goes straight on
      let mv = ms[pick.int(0, ms.length - 1)];
      if (mv.move === 'endThrift' && pick.next() < 0.9) continue;
      if (o.phase === 'build' && pick.next() < 0.3) mv = ms.find(m => m.move === 'done');
      OLDSTEP[mv.move](o, mv.args || {});
      const r = TL.apply(G, s, 0, mv); if (r.ok) s = r.state;
      assert.deepEqual(plain(s.g), plain(o), 'seed ' + seed + ' step ' + k + ' ' + JSON.stringify(mv));
    }
    assert.equal(o.phase, 'over', 'seed ' + seed + ' finished after ' + k);
  }
});
