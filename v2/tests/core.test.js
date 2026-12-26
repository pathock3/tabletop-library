// The toolkit's core: randomness, one-shape games, all-or-nothing moves, the random-move bot, and the Undo rules.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadToolkit } = require('./helpers');
const TL = loadToolkit();

test('random: the same numbers as the mulberry32 every game already uses, with its position kept in the state', () => {
  function old(a) { return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  for (const seed of [0, 1, 42, 2147483646, 123456789]) {
    const a = old(seed), b = TL.mulberry32(seed), h = { rng: seed }, c = TL.random(h);
    for (let i = 0; i < 50; i++) { const x = a(); assert.equal(b(), x); assert.equal(c.next(), x); }
  }
  const s = { rng: 7 }, r = TL.random(s); r.next(); r.next();
  const copy = JSON.parse(JSON.stringify(s));
  assert.equal(TL.random(copy).next(), r.next(), 'a copied state goes on with the same numbers (so undo and online play cannot change luck)');
  const d = TL.random({ rng: 3 }); for (let i = 0; i < 200; i++) { const v = d.die(6); assert.ok(v >= 1 && v <= 6); }
});

// a tiny game for the tests: take 1 or 2 from a pile; whoever takes the last wins
const Nim = TL.defineGame({
  id: 'nim', seats: { min: 2, max: 2 },
  setup: o => ({ pile: 7 + (o.seed % 5), turn: 0, rng: o.seed, over: false, winner: -1, log: [] }),
  moves: {
    take(s, { n }, ctx) { if (n !== 1 && n !== 2) return 'take 1 or 2'; if (n > s.pile) return 'not that many left'; s.pile -= n; s.log.push(ctx.seat); if (!s.pile) { s.over = true; s.winner = ctx.seat; } else s.turn = 1 - s.turn; },
    broken(s) { s.pile = -99; throw TL.illegal('refused halfway'); },
    shout: { run(s) { s.log.push('shout'); }, anytime: true },
  },
  result: s => ({ winner: s.winner }),
  candidates: s => [1, 2].map(n => ({ move: 'take', args: { n } })),
});

test('apply: a move works on a copy and is all-or-nothing; turns are enforced; anytime moves are not', () => {
  const s = TL.newGame(Nim, { seed: 3 });
  assert.equal(TL.apply(Nim, s, 1, { move: 'take', args: { n: 1 } }).error, 'not your turn');
  const r = TL.apply(Nim, s, 0, { move: 'take', args: { n: 2 } });
  assert.ok(r.ok); assert.equal(r.state.pile, s.pile - 2); assert.notEqual(r.state, s, 'the old state is left alone');
  const bad = TL.apply(Nim, r.state, 1, { move: 'broken' });
  assert.equal(bad.ok, false); assert.equal(bad.state.pile, r.state.pile, 'a move refused halfway changes nothing');
  assert.equal(TL.apply(Nim, r.state, 1, { move: 'take', args: { n: 3 } }).error, 'take 1 or 2');
  assert.ok(TL.apply(Nim, r.state, 0, { move: 'shout' }).ok, 'an anytime move may be made out of turn');
  assert.equal(TL.apply(Nim, r.state, 0, { move: 'nope' }).ok, false);
});

test('playRandom: plays whole games with random legal moves, the same game from the same seed', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const a = TL.playRandom(Nim, { seed }), b = TL.playRandom(Nim, { seed });
    assert.ok(a.over); assert.deepEqual(a.log, b.log);
    assert.equal(a.result.winner, a.log[a.log.length - 1].seat, 'whoever took the last one won');
  }
  const Stuck = TL.defineGame({ id: 'stuck', setup: () => ({ turn: 0 }), moves: { wait() {} }, legalMoves: () => [{ move: 'wait' }] });
  assert.throws(() => TL.playRandom(Stuck, { seed: 1, maxSteps: 50 }), /did not end/);
  const Dead = TL.defineGame({ id: 'dead', setup: () => ({ turn: 0 }), moves: { wait() {} }, legalMoves: () => [] });
  assert.throws(() => TL.playRandom(Dead, { seed: 1 }), /no legal move/);
});

// History works on saved text; here a save is "game:turn:counter:hidden" and info reads it back.
const save = (game, turn, n, hidden = 0, over = false) => JSON.stringify({ game, turn, n, hidden, over });
const H = () => new TL.History({
  info: t => { const x = JSON.parse(t); return { game: x.game, turn: x.turn, humans: [0], over: x.over }; },
  same: (a, b) => JSON.parse(a).n === JSON.parse(b).n && JSON.parse(a).game === JSON.parse(b).game,
  stops: (a, b) => JSON.parse(b).hidden > JSON.parse(a).hidden,
});
const me = seat => seat === 0;

test('undo, fair play: your own last steps in your own turn; not past a computer move or something revealed', () => {
  const h = H();
  assert.equal(h.observe(save('g1', 0, 0)), 'reset');
  assert.equal(h.undoTarget('fair', me), -1, 'nothing to undo yet');
  h.observe(save('g1', 0, 1));                          // I moved a piece: still my turn
  assert.equal(h.observe(JSON.stringify(Object.assign(JSON.parse(save('g1', 0, 1)), { screen: 'zoomed' }))), 'same', 'screen details are not a step');
  h.observe(save('g1', 0, 2));                          // another step of mine
  assert.equal(JSON.parse(h.undo('fair', me)).n, 1);
  assert.equal(JSON.parse(h.undo('fair', me)).n, 0, 'back to the start of my turn');
  assert.equal(h.undo('fair', me), null);
  assert.ok(h.canRedo());
  h.observe(save('g1', 0, 5));                          // a new step after undoing: redo is gone
  assert.equal(h.canRedo(), false);
  h.observe(save('g1', 1, 6));                          // my move ended my turn: the computer (seat 1) is to play
  assert.equal(JSON.parse(h.undo('fair', me)).n, 5, 'taking back the move that ended my turn, before anyone else acted');
  h.observe(save('g1', 1, 6)); h.observe(save('g1', 0, 7));          // the computer played
  assert.equal(h.undoTarget('fair', me), -1, 'someone else has played since');
  assert.match(h.why('fair', me), /someone else/i);
  h.observe(save('g1', 0, 8, 1));                       // I drew a card: something hidden was shown
  assert.equal(h.undoTarget('fair', me), -1); assert.match(h.why('fair', me), /showed something new/);
});

test('undo, playtest: back through everything (skipping computer moves), and redo forward again', () => {
  const h = H();
  h.observe(save('g1', 0, 0)); h.observe(save('g1', 0, 1, 1)); h.observe(save('g1', 1, 2, 1)); h.observe(save('g1', 1, 3, 2)); h.observe(save('g1', 0, 4, 2));
  assert.equal(JSON.parse(h.undo('playtest', me)).n, 1, 'past the computer\'s two steps to my last decision');
  assert.equal(JSON.parse(h.undo('playtest', me)).n, 0, 'and past the card I drew');
  assert.equal(h.undo('playtest', me), null);
  assert.equal(JSON.parse(h.redoTo(me)).n, 1);
  assert.equal(JSON.parse(h.redoTo(me)).n, 4, 'redo skips the computer steps too');
  h.observe(save('g2', 0, 0));
  assert.equal(h.items.length, 1, 'a new game starts a new history');
});

test('undo goes back past what the table did by itself, to where you chose (there it would only go on again)', () => {
  const I = () => new TL.History({ info: t => { const x = JSON.parse(t); return { game: 'g', turn: x.turn, humans: [0], over: false, itself: !!x.itself }; }, stops: (a, b) => JSON.parse(b).hidden > JSON.parse(a).hidden }), at = (n, o) => JSON.stringify(Object.assign({ n, turn: 0, hidden: 0 }, o)), n = x => x && JSON.parse(x).n;
  let h = I(); h.observe(at(0)); h.observe(at(1)); h.observe(at(2, { itself: true })); h.observe(at(3, { itself: true })); h.observe(at(4));
  assert.equal(n(h.undo('fair', me)), 1, 'your last choice'); assert.equal(n(h.redoTo(me)), 4, 'and forward again past them'); assert.equal(n(h.undo('playtest', me)), 1); assert.equal(n(h.undo('fair', me)), 0);
  // what was shown on the way stands, wherever on the way it was
  h = I(); h.observe(at(0)); h.observe(at(1, { itself: true, hidden: 1 })); h.observe(at(2, { hidden: 1 })); assert.equal(h.undoTarget('fair', me), -1); assert.match(h.why('fair', me), /showed something new/); assert.equal(h.undoTarget('playtest', me), 0);
  // and someone else's move, too
  h = I(); h.observe(at(0, { turn: 1 })); h.observe(at(1, { itself: true })); h.observe(at(2)); assert.equal(h.undoTarget('fair', me), -1); assert.match(h.why('fair', me), /someone else/i);
  // the words a game has of its own, and a computer player's choice made at this seat: Playtest goes past it, for it would only be made again
  const W = w => new TL.History({ info: t => ({ game: 'g', turn: 0, humans: [0], over: false }), stops: (a, b) => w(JSON.parse(b).n) });
  h = W(k => k === 1 && 'The fight has begun.'); h.observe(at(0)); h.observe(at(1)); assert.equal(h.why('fair', me), 'The fight has begun.'); assert.equal(h.undoTarget('playtest', me), 0);
  h = W(k => k === 2 && 'played'); h.observe(at(0)); h.observe(at(1)); h.observe(at(2)); assert.match(h.why('fair', me), /someone else/i); assert.equal(n(h.undo('playtest', me)), 0);
  // nothing before it but the table's own doing
  h = I(); h.observe(at(0, { itself: true })); h.observe(at(1)); assert.equal(h.undoTarget('fair', me), -1); assert.match(h.why('fair', me), /Nothing to undo/);
});

test('undoStops: each game says what Undo may not take back; one that says nothing has the engine\'s own answer', () => {
  const base = { setup: () => ({ n: 0, seen: 0 }), moves: { step() {} } }, plain = TL.defineGame(Object.assign({ id: 'u1' }, base)), own = TL.defineGame(Object.assign({ id: 'u2', undoStops: TL.changed(s => s.seen) }, base)), both = TL.defineGame(Object.assign({ id: 'u3', undoStops: (a, b, usual) => (b.n > 3 ? 'Too late.' : usual()) }, base));
  assert.equal(plain.undoStops({}, {}, () => 'usual'), 'usual');
  assert.equal(own.undoStops({ n: 0, seen: 1 }, { n: 5, seen: 1 }, () => true), false, 'the game has the last word'); assert.equal(own.undoStops({ seen: 1 }, { seen: 2 }, () => false), true);
  assert.equal(both.undoStops({ n: 3 }, { n: 4 }, () => false), 'Too late.'); assert.equal(both.undoStops({ n: 1 }, { n: 2 }, () => true), true);
});

test('handOver: a computer player\'s seat goes to a person and back as the move _seat, all-or-nothing, at any time', () => {
  const G = TL.defineGame({
    id: 'hand-over', seats: { min: 2, max: 2 },
    setup: () => ({ turn: 0, people: [0], names: ['You', 'Robot'] }),
    moves: { pass: s => { s.turn = 1 - s.turn; } },
    active: s => [s.turn],
    handOver: (s, seat, person, name) => {
      if (seat < 0 || seat > 1) return 'no such seat';
      if (person) { if (s.people.includes(seat)) return 'already a person'; s.people.push(seat); s.names[seat] = name; }
      else { if (!s.people.includes(seat)) return 'already the computer'; s.people = s.people.filter(i => i !== seat); s.names[seat] = 'Robot'; }
    },
  });
  let s = TL.newGame(G, { seed: 1 });
  const r = TL.apply(G, s, 1, { move: '_seat', args: { seat: 1, person: true, name: 'Ana' } });
  assert.ok(r.ok, r.error); assert.deepEqual(r.state.people, [0, 1]); assert.equal(r.state.names[1], 'Ana');
  assert.deepEqual(s.people, [0], 'the old state is untouched');
  const again = TL.apply(G, r.state, 1, { move: '_seat', args: { seat: 1, person: true, name: 'Ana' } });
  assert.equal(again.ok, false); assert.equal(again.error, 'already a person');
  const back = TL.apply(G, r.state, 0, { move: '_seat', args: { seat: 1, person: false } });
  assert.ok(back.ok); assert.deepEqual(back.state.people, [0]);
  assert.throws(() => TL.defineGame({ id: 'x', setup: () => ({}), moves: { _seat: () => {} }, handOver: () => {} }), /_seat/);
});
