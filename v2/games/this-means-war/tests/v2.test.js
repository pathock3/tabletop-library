// This Means WAR! on the engine: whole recorded games, its pieces, the halved strengths, and pass and play as two seats.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/this-means-war/${f}.js`), { filename: `v2/games/this-means-war/${f}.js` });
const { ThisMeansWarGame: G, ThisMeansWarPieces: P } = vm.runInThisContext('({ ThisMeansWarGame, ThisMeansWarPieces })');

const plain = x => JSON.parse(JSON.stringify(x));
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

test('the pieces: every card and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('this-means-war', G, P), []);
});

golden('this-means-war', G, { 'the computer on both sides, every board': { seeds: 6, play(seed, note) {
  const E = vm.runInThisContext('Engine'), B = vm.runInThisContext('Bots'), facs = E.offered.map(f => f.id), r1 = rng(seed * 7 + 1);
  let s = TL.newGame(G, { seed, options: { mode: seed % 3 ? 'ai' : 'pass', factions: [facs[seed % facs.length], facs[(seed * 3 + 1) % facs.length]], map: ['small', 'large', 'classic'][seed % 3] } }), k = 0;
  note(s);
  for (; k < 6000 && s.g.step !== 'over'; k++) {
    E.use(s.g); const p = E.actor(s.g); if (p == null) break;
    const r = TL.apply(G, s, 0, { move: 'act', args: { a: plain(B.nextAction(E.viewFor(s.g, p), r1)) } }); assert.ok(r.ok, r.error); s = r.state;
    note(s, s.g);
  }
  assert.equal(s.g.step, 'over', 'seed ' + seed + ' finished after ' + k);
} } });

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
