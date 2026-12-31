// Advanced Counting on the engine: whole recorded climbs, its pieces, and the clock.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`v2/games/advanced-counting/${f}.js`), { filename: `v2/games/advanced-counting/${f}.js` });
const { AdvancedCountingGame: G, AdvancedCountingPieces: P } = vm.runInThisContext('({ AdvancedCountingGame, AdvancedCountingPieces })');


test('the pieces: every card, die and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('advanced-counting', G, P), []);
});

golden('advanced-counting', G, { 'every level of a climb, with wrong taps on the way': { seeds: 6, play(seed, note) {
  const E = vm.runInThisContext('Engine'), pick = TL.random({ rng: TL.seedFrom('ac' + seed) }), practice = seed % 3 === 0;
  let now = 100, s = TL.newGame(G, { seed, options: { levelIndex: practice ? seed % 5 : 0, practice, now } });
  note(s);
  for (let k = 0; k < 6000; k++) {
    now += pick.int(50, 900);
    const o = s.r; let mv;
    if (o.phase === 'done') {
      if (practice || o.levelIndex + 1 >= E.levelCount()) break;
      mv = { move: 'deal', args: { levelIndex: o.levelIndex + 1, practice: false, seed: o.seed + 7, now } };
    } else if (o.phase === 'study' && E.primaryLabel(o) && pick.next() < 0.3) mv = { move: 'flip', args: { now } };
    else {
      // mostly the right card (so climbs finish), sometimes any card
      const right = o.phase === 'recall' || o.faceUp.every(f => !f) ? o.layout.indexOf(o.next) : -1;
      mv = { move: 'tap', args: { pos: right >= 0 && pick.next() < 0.93 ? right : pick.int(0, o.layout.length - 1), now } };
    }
    const r = TL.apply(G, s, 0, mv); if (r.ok) s = r.state;
    note(s, [r.ok, r.out, s.r]);
  }
  assert.equal(s.r.phase, 'done', 'seed ' + seed + ' finished');
  if (!practice) assert.equal(s.r.levelIndex, E.levelCount() - 1, 'the whole climb');
} } });

test('the clock stops while paused, as before', () => {
  let s = TL.newGame(G, { seed: 9, options: { levelIndex: 0, now: 0 } });
  s = TL.apply(G, s, 0, { move: 'pause', args: { now: 1000 } }).state;
  s = TL.apply(G, s, 0, { move: 'resume', args: { now: 5000 } }).state;
  assert.equal(s.r.acc, 1000); assert.equal(s.r.since, 5000);
  assert.equal(TL.apply(G, s, 0, { move: 'resume', args: { now: 6000 } }).ok, false);
});

test('Again deals the level just finished once more, practice as practice', () => {
  for (const practice of [false, true]) {
    let s = TL.newGame(G, { seed: 9, options: { levelIndex: 2, practice, now: 0 } });
    const step = (move, args) => { const r = TL.apply(G, s, 0, { move, args: Object.assign({ now: 1000 }, args) }); assert.ok(r.ok, r.error); s = r.state; }, deals = () => TL.legalMoves(G, s, 0).filter(m => m.move === 'deal').map(m => m.args.levelIndex);
    assert.deepEqual(deals(), []); step('flip'); for (let n = 1; n <= 9; n++) step('tap', { pos: s.r.layout.indexOf(n) });
    assert.deepEqual(deals(), practice ? [2] : [2, 3]); const was = s.r; step('deal', Object.assign(TL.legalMoves(G, s, 0).find(m => m.move === 'deal').args, { now: 5000 }));
    assert.equal(s.r.levelIndex, 2); assert.equal(s.r.practice, practice); assert.equal(s.r.phase, 'study'); assert.equal(s.r.since, practice ? null : 5000); assert.notDeepEqual(s.r.layout, was.layout);
  }
});

test('Undo takes back cards turned while looking, never a Flip, a tap while counting or a mistake', () => {
  let s = TL.newGame(G, { seed: 9, options: { levelIndex: 0, now: 0 } });
  const step = (move, args) => { const was = s, r = TL.apply(G, s, 0, { move, args: Object.assign({ now: 1000 }, args) }); assert.ok(r.ok, r.error); s = r.state; return !!G.undoStops(was, s, () => false); }, at = n => ({ pos: s.r.layout.indexOf(n) });
  assert.equal(step('tap', at(3)), false); assert.equal(step('tap', at(3)), false);
  assert.equal(step('pause'), true); assert.equal(step('resume'), true);
  assert.equal(step('flip'), true); assert.equal(step('tap', at(1)), true); assert.equal(step('tap', at(4)), true); assert.equal(s.r.mistakes, 1);
  for (const n of [1, 2, 3]) step('tap', at(n));
  assert.equal(step('tap', at(4)), true, 'the last card turned down by hand is a Flip');
  for (const n of [1, 2, 3, 4]) assert.equal(step('tap', at(n)), true); assert.equal(s.r.phase, 'done');
  assert.equal(step('deal', { levelIndex: 1, seed: 11 }), true);
});
