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

// Patrick's halved strengths (Dec 24) change every number by the same half, so every battle comes out as before: the game is
// the old one move for move, once its strength changes (battle.mod) are doubled back and the battle notes' wording set aside
const norm = (g, k) => JSON.parse(JSON.stringify(g, (key, v) => (key === 'mod' && v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, b * k])) : key === 'notes' && Array.isArray(v) ? v.map(x => x.n) : v)));
test('the same game: whole games (the old computer on both sides, every board) come out move for move as in the old version, with every strength halved', () => {
  const facs = OE.offered.map(f => f.id);
  for (let seed = 1; seed <= 9; seed++) {
    const opts = { mode: seed % 3 ? 'ai' : 'pass', factions: [facs[seed % facs.length], facs[(seed * 3 + 1) % facs.length]], map: ['small', 'large', 'classic'][seed % 3] };
    const o = OE.createGame({ first: opts.mode === 'ai' ? 1 : 0, factions: opts.factions, map: opts.map, seed });
    let s = TL.newGame(G, { seed, options: opts });
    assert.deepEqual(norm(s.g, 2), norm(o, 1), 'seed ' + seed + ' setup');
    const r1 = rng(seed * 7 + 1);
    let k = 0;
    for (; k < 6000 && o.step !== 'over'; k++) {
      OE.use(o); const p = OE.actor(o); if (p == null) break;
      const a = plain(OB.nextAction(OE.viewFor(o, p), r1));
      const ro = OE.apply(o, plain(a)), r = TL.apply(G, s, 0, { move: 'act', args: { a } });
      assert.equal(r.ok, ro.ok, 'seed ' + seed + ' step ' + k + ' ' + JSON.stringify(a) + ' ' + (r.error || ro.error));
      if (r.ok) s = r.state;
      assert.deepEqual(norm(s.g, 2), norm(o, 1), 'seed ' + seed + ' step ' + k);
      if (!ro.ok) break;
    }
    assert.equal(o.step, 'over', 'seed ' + seed + ' finished after ' + k);
  }
});

test('the strengths are halved (Patrick, Dec 24): 1 to 7, the factions\' changes by a half, the dragons and every bonus', () => {
  const E = vm.runInThisContext('Engine'), pw = id => E.CT[id].power;
  assert.deepEqual(['assassin', 'spy', 'sorcerer', 'ranger', 'warrior', 'general', 'leader'].map(pw), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(['drogon', 'rhaegal', 'viserion'].map(pw), [6, 5.5, 5.5]);
  for (const f of Object.values(E.FAC)) for (const v of Object.values(f.power || {})) assert.ok(Math.abs(v) === 0.5, 'a faction changes a strength by a half');
  assert.equal(E.FAC.fellowship.flip.sorcerer.power, 3);
  const txt = JSON.stringify(GAME_DATA.abilities) + JSON.stringify(GAME_DATA.factions || {});
  for (const old of ['+6', '+8', '-4', '12 P', '11 P', 'for +4 P. The next', '+4 P for the next round', 'Ranger, +2 P', 'Warrior, +3 P', '+4 for one round']) assert.ok(!txt.includes(old), 'no card text still says ' + old);
});

test('pass and play is two seats: online, each side plays only for itself from its own device', () => {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots');
  const players = [{ kind: 'human', name: 'Red' }, { kind: 'human', name: 'Blue' }];
  let s = TL.newGame(G, { seed: 11, players, options: { mode: 'pass', factions: ['basic', 'basic'], map: 'small' } });
  let moved = 0;
  for (let k = 0; k < 400 && s.g.step !== 'over'; k++) {
    E.use(s.g); const p = E.actor(s.g); if (p == null) break;
    assert.deepEqual(TL.active(G, s), [p]);
    const a = plain(B.nextAction(E.viewFor(s.g, p), rng(k + 1)));
    if (a.by == null) assert.equal(TL.apply(G, s, 1 - p, { move: 'act', args: { a } }).ok, false, 'the other side cannot act for ' + p);
    const r = TL.apply(G, s, a.by != null ? a.by : p, { move: 'act', args: { a } }); assert.ok(r.ok, r.error); s = r.state; moved++;
  }
  assert.ok(moved > 50);
});
