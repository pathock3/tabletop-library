// Advanced Counting on the engine: the same rounds as the old version, tap for tap, with its v1 screens.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const v1look = require('../../../tools/v1look');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'sound', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/advanced-counting/${f}.js`), { filename: `v2/games/advanced-counting/${f}.js` });
const { AdvancedCountingGame: G, AdvancedCountingPieces: P } = vm.runInThisContext('({ AdvancedCountingGame, AdvancedCountingPieces })');

// the old game's rules and in a sandbox of their own
const OLD = scriptsOf(read('games/advanced-counting/index.html'));
const box = vm.createContext({ console });
for (const id of ['data', 'engine']) vm.runInContext(OLD[id], box, { filename: 'games/advanced-counting#' + id });
const OE = vm.runInContext('Engine', box);
const plain = x => JSON.parse(JSON.stringify(x));

test('the rules, data, stylesheet and screens are the v1 page\'s, with only the listed patches', () => {
  assert.deepEqual(v1look.problems('advanced-counting'), []);
});

test('the pieces: every card, die and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('advanced-counting', G, P), []);
});

// the old screen's Next: your turn ends, the computer parents play theirs at once
test('the same rounds: random taps (and turning them down) come out as in the old version, through every level of a climb', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const pick = TL.random({ rng: TL.seedFrom('ac' + seed) }), practice = seed % 3 === 0, levelIndex = practice ? seed % 5 : 0;
    let s = TL.newGame(G, { seed, options: { levelIndex, practice, now: 100 } }), o = OE.newRound({ levelIndex, practice, seed, now: 100 }), now = 100;
    assert.deepEqual(plain(s.r), plain(o), 'seed ' + seed + ' deal');
    for (let k = 0; k < 6000; k++) {
      now += pick.int(50, 900);
      if (o.phase === 'done') {
        if (practice || o.levelIndex + 1 >= OE.levelCount()) break;
        const args = { levelIndex: o.levelIndex + 1, practice: false, seed: o.seed + 7, now };
        o = OE.newRound(Object.assign({}, args)); const r = TL.apply(G, s, 0, { move: 'deal', args }); assert.ok(r.ok, r.error); s = r.state;
        assert.deepEqual(plain(s.r), plain(o)); continue;
      }
      let mv;
      if (o.phase === 'study' && OE.primaryLabel(o) && pick.next() < 0.3) mv = { move: 'flip', args: { now } };
      else {
        // mostly the right card (so climbs finish), sometimes any card
        const right = o.phase === 'recall' || o.faceUp.every(f => !f) ? o.layout.indexOf(o.next) : -1;
        const pos = right >= 0 && pick.next() < 0.93 ? right : pick.int(0, o.layout.length - 1);
        mv = { move: 'tap', args: { pos, now } };
      }
      const oldRes = mv.move === 'tap' ? OE.tapCard(o, mv.args.pos, now) : { type: OE.flip(o, now) ? 'flip' : 'ignored' };
      const r = TL.apply(G, s, 0, mv);
      assert.equal(r.ok, oldRes.type !== 'ignored', 'seed ' + seed + ' step ' + k);
      if (r.ok) { s = r.state; if (mv.move === 'tap') assert.deepEqual(plain(r.out), plain(oldRes)); }
      assert.deepEqual(plain(s.r), plain(o), 'seed ' + seed + ' step ' + k + ' ' + JSON.stringify(mv));
    }
    assert.equal(s.r.phase, 'done', 'seed ' + seed + ' finished');
    if (!practice) assert.equal(s.r.levelIndex, OE.levelCount() - 1, 'the whole climb');
  }
});

test('the clock stops while paused, as before', () => {
  let s = TL.newGame(G, { seed: 9, options: { levelIndex: 0, now: 0 } });
  s = TL.apply(G, s, 0, { move: 'pause', args: { now: 1000 } }).state;
  s = TL.apply(G, s, 0, { move: 'resume', args: { now: 5000 } }).state;
  assert.equal(s.r.acc, 1000); assert.equal(s.r.since, 5000);
  assert.equal(TL.apply(G, s, 0, { move: 'resume', args: { now: 6000 } }).ok, false);
});
