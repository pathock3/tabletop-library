// Mini Roll & Writes on the engine: the same four games as the old version, move for move, with its v1 screens.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const v1look = require('../../../tools/v1look');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'sound', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/mini-roll-writes/${f}.js`), { filename: `v2/games/mini-roll-writes/${f}.js` });
const { MiniRollWritesGame: G, MiniRollWritesPieces: P } = vm.runInThisContext('({ MiniRollWritesGame, MiniRollWritesPieces })');

const OLD = scriptsOf(read('games/mini-roll-writes/index.html'));
const box = vm.createContext({ console });
for (const id of ['data', 'engine', 'bots']) vm.runInContext(OLD[id], box, { filename: 'games/mini-roll-writes#' + id });
const { Engine: OE, Bots: OB } = vm.runInContext('({ Engine, Bots })', box);
const plain = x => JSON.parse(JSON.stringify(x));

test('the rules, data, computer wizard, sounds, stylesheet and screens are the v1 page\'s, with only the listed patches', () => {
  assert.deepEqual(v1look.problems('mini-roll-writes'), []);
});

test('the pieces: every sheet and die, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('mini-roll-writes', G, P), []);
});

test('the same games: all four, against the computer and pass and play, move for move as in the old version, to the end of the match', () => {
  const kinds = ['darts', 'ship', 'lie', 'tp'];
  for (let seed = 1; seed <= 16; seed++) {
    const kind = kinds[seed % 4], o = { vs: seed % 3 ? 'cpu' : 'pass', level: ['easy', 'normal', 'hard'][seed % 3], rounds: 3, goal: kind === 'lie' ? 30 : 0, match: seed % 2 ? 3 : 1 };
    const old = OE.newGame(kind, Object.assign({}, o, { seed })); delete old.opts.seed;
    let s = TL.newGame(G, { seed, options: { kind, o } });
    assert.deepEqual(plain(s.g), plain(old), 'seed ' + seed + ' setup');
    let k = 0;
    for (; k < 3000 && old.phase !== 'matchover'; k++) {
      // the old game's own computer plays both sides (the move goes to both versions); after a game, Next game, or the end
      if (old.phase === 'gameover') { if (!old.opts.match || old.opts.match === 1 || kind === 'lie' || kind === 'tp') break; }
      const a = old.phase === 'gameover' ? { t: 'nextgame' } : old.phase === 'result' ? { t: 'continue' } : OB.step(old, null, true);
      assert.ok(a, 'seed ' + seed + ' step ' + k + ': the old computer has a move (' + old.phase + ')');
      const ro = OE.apply(old, plain(a)), r = TL.apply(G, s, 0, { move: 'act', args: { a } });
      assert.equal(r.ok, ro.ok, 'seed ' + seed + ' step ' + k + ' ' + JSON.stringify(a) + ' ' + (r.error || ro.error));
      if (r.ok) s = r.state;
      assert.deepEqual(plain(s.g), plain(old), 'seed ' + seed + ' step ' + k);
      if (!ro.ok) break;
    }
    assert.ok(['gameover', 'matchover'].includes(old.phase), 'seed ' + seed + ' ' + kind + ' finished (' + old.phase + ' after ' + k + ')');
  }
});

test('random taps on every button are taken or refused exactly as the old rules take them', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const kind = ['darts', 'ship', 'lie', 'tp'][seed % 4], o = { vs: 'pass', level: 'normal', rounds: 3, goal: 30, match: 3 }, pick = TL.random({ rng: TL.seedFrom('mr' + seed) });
    const old = OE.newGame(kind, Object.assign({}, o, { seed })); delete old.opts.seed;
    let s = TL.newGame(G, { seed, options: { kind, o } });
    for (let k = 0; k < 400 && old.phase !== 'matchover'; k++) {
      const ms = G.candidates(s); if (!ms.length) break;
      const mv = ms[pick.int(0, ms.length - 1)], ro = OE.apply(old, plain(mv.args.a)), r = TL.apply(G, s, 0, mv);
      assert.equal(r.ok, ro.ok, 'seed ' + seed + ' step ' + k);
      if (r.ok) s = r.state;
      assert.deepEqual(plain(s.g), plain(old));
    }
  }
});
