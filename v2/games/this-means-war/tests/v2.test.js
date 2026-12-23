// This Means WAR! on the engine: the same game as the old version, move for move, with its v1 screens.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const v1look = require('../../../tools/v1look');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/this-means-war/${f}.js`), { filename: `v2/games/this-means-war/${f}.js` });
const { ThisMeansWarGame: G, ThisMeansWarPieces: P } = vm.runInThisContext('({ ThisMeansWarGame, ThisMeansWarPieces })');

const OLD = scriptsOf(read('games/this-means-war/index.html'));
const box = vm.createContext({ console });
for (const id of ['data', 'engine', 'bots']) vm.runInContext(OLD[id], box, { filename: 'games/this-means-war#' + id });
const { Engine: OE, Bots: OB } = vm.runInContext('({ Engine, Bots })', box);
const plain = x => JSON.parse(JSON.stringify(x));
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

test('the rules, data, computer, stylesheet and screens are the v1 page\'s, with only the listed patches', () => {
  assert.deepEqual(v1look.problems('this-means-war'), []);
});

test('the pieces: every card and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('this-means-war', G, P), []);
});

test('the same game: whole games (the old computer on both sides, every board) come out move for move as in the old version', () => {
  const facs = OE.offered.map(f => f.id);
  for (let seed = 1; seed <= 9; seed++) {
    const opts = { mode: seed % 3 ? 'ai' : 'pass', factions: [facs[seed % facs.length], facs[(seed * 3 + 1) % facs.length]], map: ['small', 'large', 'classic'][seed % 3] };
    const o = OE.createGame({ first: opts.mode === 'ai' ? 1 : 0, factions: opts.factions, map: opts.map, seed });
    let s = TL.newGame(G, { seed, options: opts });
    assert.deepEqual(plain(s.g), plain(o), 'seed ' + seed + ' setup');
    const r1 = rng(seed * 7 + 1);
    let k = 0;
    for (; k < 6000 && o.step !== 'over'; k++) {
      OE.use(o); const p = OE.actor(o); if (p == null) break;
      const a = plain(OB.nextAction(OE.viewFor(o, p), r1));
      const ro = OE.apply(o, plain(a)), r = TL.apply(G, s, 0, { move: 'act', args: { a } });
      assert.equal(r.ok, ro.ok, 'seed ' + seed + ' step ' + k + ' ' + JSON.stringify(a) + ' ' + (r.error || ro.error));
      if (r.ok) s = r.state;
      assert.deepEqual(plain(s.g), plain(o), 'seed ' + seed + ' step ' + k);
      if (!ro.ok) break;
    }
    assert.equal(o.step, 'over', 'seed ' + seed + ' finished after ' + k);
  }
});
