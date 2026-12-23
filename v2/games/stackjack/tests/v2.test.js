// Stackjack on the engine: the same game as the old version, move for move, with its v1 screens.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const v1look = require('../../../tools/v1look');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'ai', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/stackjack/${f}.js`), { filename: `v2/games/stackjack/${f}.js` });
const { StackjackGame: G, StackjackPieces: P } = vm.runInThisContext('({ StackjackGame, StackjackPieces })');

const OLD = scriptsOf(read('games/stackjack/index.html'));
const box = vm.createContext({ console });
for (const id of ['data', 'engine', 'ai']) vm.runInContext(OLD[id], box, { filename: 'games/stackjack#' + id });
const { Engine: OE, AI: OA } = vm.runInContext('({ Engine, AI })', box);
const plain = x => JSON.parse(JSON.stringify(x));
const SEATS = [{ name: 'You', kind: 'human' }, { name: 'Easy', kind: 'ai', level: 'easy' }, { name: 'Medium', kind: 'ai', level: 'medium' }, { name: 'Hard', kind: 'ai', level: 'hard' }];

test('the rules, data, computer players, stylesheet and screens are the v1 page\'s, with only the listed patches', () => {
  assert.deepEqual(v1look.problems('stackjack'), []);
});

test('the pieces: every card and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('stackjack', G, P), []);
});

test('the same game: whole games (the old computer in every seat) come out move for move as in the old version', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const opts = { seats: SEATS, quick: seed % 2 === 0 };
    const o = OE.newGame({ seats: plain(SEATS), seed, quick: opts.quick });
    let s = TL.newGame(G, { seed, options: opts });
    assert.deepEqual(plain(s.g), plain(o), 'seed ' + seed + ' setup');
    let k = 0;
    for (; k < 20000 && o.phase !== 'over'; k++) {
      let mv;
      if (o.pending) mv = { move: 'answer', args: { id: OA.answer(o, o.pending.who != null ? o.pending.who : 0) || o.pending.opts[0].id } };
      else { const p = OE.openPlayers(o)[k % OE.openPlayers(o).length]; mv = { move: 'act', args: { p, id: OA.answer(o, p) } }; }
      const ro = mv.move === 'answer' ? OE.answer(o, mv.args.id) : OE.act(o, mv.args.p, mv.args.id);
      const r = TL.apply(G, s, 0, mv);
      assert.equal(r.ok, ro.ok, 'seed ' + seed + ' step ' + k + ' ' + JSON.stringify(mv) + ' ' + (r.error || ro.error));
      if (r.ok) s = r.state;
      assert.deepEqual(plain(s.g), plain(o), 'seed ' + seed + ' step ' + k);
    }
    assert.equal(o.phase, 'over', 'seed ' + seed + ' finished after ' + k);
  }
});

test('random choices among every option are taken exactly as the old rules take them', () => {
  for (let seed = 1; seed <= 4; seed++) {
    const o = OE.newGame({ seats: plain(SEATS), seed }), pick = TL.random({ rng: TL.seedFrom('sj' + seed) });
    let s = TL.newGame(G, { seed, options: { seats: SEATS } });
    for (let k = 0; k < 600 && o.phase !== 'over'; k++) {
      const ms = G.candidates(s); if (!ms.length) break;
      const mv = ms[pick.int(0, ms.length - 1)], ro = mv.move === 'answer' ? OE.answer(o, mv.args.id) : OE.act(o, mv.args.p, mv.args.id), r = TL.apply(G, s, 0, mv);
      assert.equal(r.ok, ro.ok); if (r.ok) s = r.state;
      assert.deepEqual(plain(s.g), plain(o));
    }
  }
});
