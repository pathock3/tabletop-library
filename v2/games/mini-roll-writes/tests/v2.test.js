// Mini Roll & Writes on the engine: whole recorded games of all four, their pieces, and Pass & Play as two seats.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'sound', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/mini-roll-writes/${f}.js`), { filename: `v2/games/mini-roll-writes/${f}.js` });
const { MiniRollWritesGame: G, MiniRollWritesPieces: P } = vm.runInThisContext('({ MiniRollWritesGame, MiniRollWritesPieces })');

const plain = x => JSON.parse(JSON.stringify(x));

test('the pieces: every sheet and die, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('mini-roll-writes', G, P), []);
});

const KINDS = ['darts', 'ship', 'lie', 'tp'];
golden('mini-roll-writes', G, {
  'all four, against the computer and pass and play': { seeds: 12, play(seed, note) {
    const B = vm.runInThisContext('Bots'), kind = KINDS[seed % 4], o = { vs: seed % 3 ? 'cpu' : 'pass', level: ['easy', 'normal', 'hard'][seed % 3], rounds: 3, goal: kind === 'lie' ? 30 : 0, match: seed % 2 ? 3 : 1 };
    let s = TL.newGame(G, { seed, options: { kind, o } }), k = 0;
    note(s);
    for (; k < 3000 && s.g.phase !== 'matchover'; k++) {
      // the computer plays both sides; after a game, Next game, or the end
      if (s.g.phase === 'gameover' && (!s.g.opts.match || s.g.opts.match === 1 || kind === 'lie' || kind === 'tp')) break;
      const a = s.g.phase === 'gameover' ? { t: 'nextgame' } : s.g.phase === 'result' ? { t: 'continue' } : B.step(plain(s.g), null, true);
      assert.ok(a, 'seed ' + seed + ' step ' + k + ': the computer has a move (' + s.g.phase + ')');
      const r = TL.apply(G, s, 0, { move: 'act', args: { a } }); assert.ok(r.ok, r.error); s = r.state;
      note(s, s.g);
    }
    assert.ok(['gameover', 'matchover'].includes(s.g.phase), 'seed ' + seed + ' ' + kind + ' finished (' + s.g.phase + ' after ' + k + ')');
  } },
  'random taps on every button': { seeds: 8, play(seed, note) {
    const pick = TL.random({ rng: TL.seedFrom('mr' + seed) });
    let s = TL.newGame(G, { seed, options: { kind: KINDS[seed % 4], o: { vs: 'pass', level: 'normal', rounds: 3, goal: 30, match: 3 } } });
    for (let k = 0; k < 400 && s.g.phase !== 'matchover'; k++) {
      const ms = G.candidates(s); if (!ms.length) break;
      const r = TL.apply(G, s, 0, ms[pick.int(0, ms.length - 1)]); if (r.ok) s = r.state;
      note(s, [r.ok, s.g]);
    }
  } },
});

test('Pass & Play is two seats: online, each wizard acts only on their own turn and sees only what is theirs', () => {
  const players = [{ kind: 'human', name: 'Player 1' }, { kind: 'human', name: 'Player 2' }];
  let s = TL.newGame(G, { seed: 9, players, options: { kind: 'lie', o: { vs: 'pass', rounds: 3 } } });
  assert.ok(s.two);
  const E = vm.runInThisContext('Engine'), p0 = E.pending(s.g).seat;
  assert.deepEqual(TL.active(G, s), [p0]);
  assert.equal(TL.apply(G, s, 1 - p0, { move: 'act', args: { a: { t: 'roll' } } }).ok, false, 'not your turn');
  let r = TL.apply(G, s, p0, { move: 'act', args: { a: { t: 'roll' } } }); assert.ok(r.ok, r.error); s = r.state;
  assert.notEqual(G.viewFor(s, p0).g.secret, null, 'the roller sees their die');
  assert.equal(G.viewFor(s, 1 - p0).g.secret, null, 'the other wizard does not');
  let b = TL.newGame(G, { seed: 9, players, options: { kind: 'ship', o: { vs: 'pass' } } });
  const q = E.pending(b.g).seat; r = TL.apply(G, b, q, { move: 'act', args: { a: { t: 'setup', seat: q, nums: [1, 2] } } }); assert.ok(r.ok, r.error); b = r.state;
  assert.deepEqual(G.viewFor(b, q).g.targets[q], [1, 2]); assert.equal(G.viewFor(b, 1 - q).g.targets[q], null, 'hidden numbers stay hidden');
});
