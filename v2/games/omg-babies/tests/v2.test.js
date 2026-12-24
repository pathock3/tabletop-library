// OMG Babies! on the engine: the same game as the old version, move for move, with its v1 screens.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const v1look = require('../../../tools/v1look');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'bots', 'pieces', 'look.css', 'look-ui', 'look', 'game']) vm.runInThisContext(read(`v2/games/omg-babies/${f}.js`), { filename: `v2/games/omg-babies/${f}.js` });
const { OmgBabiesGame: G, OmgBabiesPieces: P } = vm.runInThisContext('({ OmgBabiesGame, OmgBabiesPieces })');

// the old game's rules and computer parents, in a sandbox of their own
const OLD = scriptsOf(read('games/omg-babies/index.html'));
const box = vm.createContext({ console });
for (const id of ['data', 'engine', 'bots']) vm.runInContext(OLD[id], box, { filename: 'games/omg-babies#' + id });
const { Engine: OE, Bots: OB } = vm.runInContext('({ Engine, Bots })', box);
const plain = x => JSON.parse(JSON.stringify(x));

test('the rules, data, computer parents, stylesheet and screens are the v1 page\'s, with only the listed patches', () => {
  assert.deepEqual(v1look.problems('omg-babies'), []);
});

test('the pieces: every card, die and token drawn, and pieces.csv matches', () => {
  assert.deepEqual(piecesProblems('omg-babies', G, P), []);
});

// the old screen's Next: your turn ends, the computer parents play theirs at once
function oldNext(o) { OE.apply(o, { type: 'next', seat: 0 }); while (o.phase !== 'over' && o.turn !== 0) { OB.turn(o, o.turn); OE.apply(o, { type: 'next', seat: o.turn }); } }

test('the same game: random taps come out move for move as in the old version, to the end', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const settings = { bots: 1 + (seed % 7), rounds: 3 + (seed % 4), level: ['easy', 'normal', 'hard'][seed % 3] };
    const o = OE.newGame({ seed, settings }), pick = TL.random({ rng: TL.seedFrom('ob' + seed) });
    let s = TL.newGame(G, { seed, options: { settings } }), k = 0;
    assert.deepEqual(plain(s.g), plain(o), 'seed ' + seed + ' setup');
    for (; k < 4000 && !G.isOver(s); k++) {
      const ms = TL.legalMoves(G, s, 0); assert.ok(ms.length, 'seed ' + seed + ' step ' + k + ': something to do');
      // mostly onward, so games finish; now and then anything a person could tap
      const on = ms.filter(m => ['toAfternoon', 'finish', 'next', 'buy'].includes(m.args.a.type));
      const mv = on.length && pick.next() < 0.55 ? on[pick.int(0, on.length - 1)] : ms[pick.int(0, ms.length - 1)];
      const a = mv.args.a;
      if (a.type === 'next') oldNext(o); else assert.ok(OE.apply(o, Object.assign({ seat: 0 }, a)).ok);
      const r = TL.apply(G, s, 0, mv); assert.ok(r.ok, r.error); s = r.state;
      assert.deepEqual(plain(s.g), plain(o), 'seed ' + seed + ' step ' + k + ' ' + JSON.stringify(a));
    }
    assert.ok(G.isOver(s) && o.phase === 'over', 'seed ' + seed + ' finished');
    assert.deepEqual(G.result(s).winners, plain(o.winners));
  }
});

test('refused actions are refused as before, and the recap lists each computer parent', () => {
  let s = TL.newGame(G, { seed: 3, options: { settings: { bots: 3 } } });
  assert.equal(TL.apply(G, s, 0, { move: 'act', args: { a: { type: 'finish' } } }).error, 'phase');
  for (const t of ['toAfternoon', 'finish', 'next']) s = TL.apply(G, s, 0, { move: 'act', args: { a: { type: t } } }).state;
  assert.equal(s.recaps[0].length, 3);
  assert.ok(s.recaps[0].every(r => typeof r.name === 'string' && typeof r.notes === 'string'));
});

const plays = (s, seat, t) => { const r = TL.apply(G, s, seat, { move: 'act', args: { a: { type: t } } }); assert.ok(r.ok, t + ': ' + r.error); return r.state; };
test('online: a friend takes a computer parent\'s seat (and its babies), plays their own turns, and gives it back to the computer', () => {
  const players = [{ kind: 'human', name: 'You' }, { kind: 'bot', name: 'Maya' }, { kind: 'bot', name: 'Theo' }];
  let s = TL.newGame(G, { seed: 4, players, options: { settings: { bots: 2, rounds: 3 } } });
  const babies = plain(s.g.players[1].babies);
  let r = TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person: true, name: 'Ana' } }); assert.ok(r.ok, r.error); s = r.state;
  assert.equal(s.g.players[1].name, 'Ana'); assert.ok(s.g.players[1].human); assert.deepEqual(plain(s.g.players[1].babies), babies);
  assert.deepEqual(G.active(s), [0]);
  for (const t of ['toAfternoon', 'finish', 'next']) s = plays(s, 0, t);
  assert.deepEqual(G.active(s), [1], 'my Next stops at Ana\'s turn');
  assert.equal(TL.apply(G, s, 0, { move: 'act', args: { a: { type: 'toAfternoon' } } }).ok, false, 'not my turn now');
  for (const t of ['toAfternoon', 'finish', 'next']) s = plays(s, 1, t);
  assert.deepEqual(G.active(s), [0], 'Ana\'s Next lets Theo play, then it is mine');
  assert.deepEqual(G.viewFor(s, 0).recap.map(x => x.name), ['Ana', 'Theo'], 'my recap: everyone since my last turn');
  assert.deepEqual(G.viewFor(s, 1).recap.map(x => x.name), ['Theo']);
  for (const t of ['toAfternoon', 'finish', 'next']) s = plays(s, 0, t);
  r = TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person: false } }); assert.ok(r.ok, r.error); s = r.state;
  assert.equal(s.g.players[1].name, 'Maya'); assert.deepEqual(G.active(s), [0], 'Maya played her turn at once, then Theo');
  assert.equal(TL.apply(G, s, 2, { move: '_seat', args: { seat: 0, person: true, name: 'X' } }).ok, false, 'a person\'s seat cannot be taken');
});
