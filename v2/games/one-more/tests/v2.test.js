// One More… rebuilt on the engine: whole recorded games, the engine's own checks, and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'pieces', 'theme', 'table', 'bots', 'game']) vm.runInThisContext(read(`v2/games/one-more/${f}.js`), { filename: `v2/games/one-more/${f}.js` });
const { GAME_DATA, OneMoreGame: G, OneMorePieces: P, OneMoreRules: Rules, OneMoreBots: Bots } = vm.runInThisContext('({ GAME_DATA, OneMoreGame, OneMorePieces, OneMoreRules, OneMoreBots })');

// the computer players' choice is recorded; then a random move is made
function playOn(s, seed, note, max = 4000) {
  const pick = TL.random({ rng: TL.seedFrom('choices' + seed) });
  for (let i = 0; i < max && !s.over; i++) {
    let move = 'next';
    if (s.phase !== 'boomed') {
      const level = GAME_DATA.levels[i % 3].id, want = Rules.decide(G.viewFor(s, s.turn), level);
      assert.equal(TL.bots.choose(G, s, s.turn, level, pick).move, want);
      note(s, want);
      move = TL.zones.items(s, 'dug').length && pick.next() < 0.3 ? 'bank' : 'dig';
    }
    const r = TL.apply(G, s, s.turn, { move }); assert.ok(r.ok, r.error); s = r.state; note(s);
  }
  assert.ok(s.over, 'seed ' + seed + ' finished');
  return s;
}
golden('one-more', G, {
  '2 to 6 players': { seeds: 40, play(seed, note) { const s = TL.newGame(G, { seats: 2 + (seed % 5), seed }); note(s); playOn(s, seed, note); } },
  'games kept by the earlier v2 page, carried over': { seeds: 4, play(seed, note) {
    const sv = JSON.parse(read('v2/games/one-more/tests/earlier-saves.json'))[seed - 1], { players, state } = G.importSave.convert(JSON.stringify(sv));
    assert.deepEqual(players.map(p => p.kind), sv.seats.map(x => (x.kind === 'human' ? 'human' : 'bot')));
    assert.equal(players[1].level, 'hard');
    note(state); playOn(state, seed, note);
  } },
});

test('engine fuzz: random moves, undos and out-of-turn taps, every card always in exactly one place', () => {
  const r = TL.fuzz(G, { seeds: 5, seats: [2, 3, 4, 5, 6] });
  assert.equal(r.games, 25);
});

test('a rematch seats the loser first (after a tie, whoever went second); a finished game saves and loads', () => {
  assert.deepEqual(Rules.rematchOrder({ scores: [20, 12], order: [0, 1] }), [1, 0]);
  assert.deepEqual(Rules.rematchOrder({ scores: [19, 19], order: [1, 0] }), [0, 1]);
  assert.deepEqual(Rules.rematchOrder({ scores: [9, 4, 9, 7], order: [2, 0, 3, 1] }), [1, 3, 2, 0]);
  const r = TL.playRandom(G, { seed: 9, seats: 2 });
  const next = TL.newGame(G, { seats: 2, seed: 3, previous: r.state.result });
  assert.deepEqual(next.order, Rules.rematchOrder(r.state.result));
  assert.equal(JSON.stringify(G.decode(JSON.parse(JSON.stringify(G.encode(r.state))))), JSON.stringify(r.state));
});

// a position for the computer players: a mine and b theirs saved, d at risk, T booms in the game, o of them drawn, G gems in the pile
const place = (a, b, d, T, o, G) => ({ me: 0, scores: [a, b], race: true, target: 20, counts: { atRisk: d, gemsInDraw: G, boomsInDraw: T - o, drawCount: G + T - o, boomsOut: o, boomTotal: T, saved: a + b } });
test('computer players: Hard plays the best there is in the race for two, and the levels really differ', () => {
  // by hand: 18 each, one at risk, one gem and one boom in the pile. Saving makes it 19 to 18, and x = 1/2 · 1/2 (they find the gem: a tie) + 1/2 · (1/2 + 1/2 · x), so x = 2/3
  assert.ok(Math.abs(Bots.chances(place(18, 18, 1, 1, 0, 1)).bank - 2 / 3) < 1e-6);
  assert.equal(Bots.chances(place(19, 18, 1, 1, 0, 0)).bank, 1); assert.equal(Bots.chances(place(17, 19, 2, 1, 0, 0)).bank, .5, '19 each, every gem saved: a tie');
  const stop = (L, b, T, o, G) => { let d = 1; while (Bots.decide(place(0, b, d, T, o, G - d), L) === 'dig') d++; return d; };
  assert.deepEqual(['easy', 'medium', 'hard'].map(L => stop(L, 0, 6, 0, 38)), [3, 4, 6]);
  assert.ok(stop('hard', 16, 3, 0, 22) > 10, 'far behind, Hard risks everything'); assert.equal(stop('easy', 16, 6, 0, 22), stop('easy', 1, 6, 0, 22), 'Easy does not look at the score');
  const wins = (hi, lo) => { let w = 0, l = 0; for (let seed = 1; seed <= 300; seed++) { let s = TL.newGame(G, { seats: 2, seed }); const L = seed % 2 ? [hi, lo] : [lo, hi]; while (!s.over) s = TL.apply(G, s, s.turn, TL.bots.choose(G, s, s.turn, L[s.turn])).state; const x = s.result.winner; if (x !== undefined) L[x] === hi ? w++ : l++; } return w / (w + l); };
  assert.ok(wins('hard', 'easy') > .58); assert.ok(wins('medium', 'easy') > .56);
});

test('a boom passes by itself after a moment, and a tap in the first moments after it is ignored', () => {
  let s = TL.newGame(G, { seats: 2, seed: 2 });
  while (s.phase !== 'boomed') s = TL.apply(G, s, s.turn, { move: 'dig' }).state;
  const mv = TL.legalMoves(G, s, s.turn);
  assert.equal(mv.length, 1); assert.equal(mv[0].ui.auto, GAME_DATA.pace.boomAutoMs); assert.equal(mv[0].ui.guard, GAME_DATA.pace.boomGuardMs);
});

test('pieces (SPEC 3.8): a 44-card deck in four gem colours and booms, drawn at 63 x 88 mm', () => {
  assert.deepEqual(piecesProblems('one-more', G, P), []);
  assert.equal(TL.components.copies(G.components).length, GAME_DATA.deck.gems + GAME_DATA.deck.booms);
});

test('a main menu of its own, and the computer at its own pace', () => {
  assert.ok(G.table && G.table.front && G.table.screen && !G.look, 'laid out on the engine\'s table');
  let s = TL.newGame(G, { seed: 5, seats: 2 });
  assert.equal(G.botWait(s, s.turn, 'medium'), GAME_DATA.pace.botStart, 'a beat before its first card');
  s = TL.apply(G, s, s.turn, { move: 'dig' }).state;
  const w = G.botWait(s, s.turn, 'medium');
  assert.ok(s.phase === 'boomed' ? w === GAME_DATA.pace.boomAutoMs : w >= GAME_DATA.pace.botSave, 'then its draws and its bank, at its own pace');
});

test('the 1-gem start: only the second of two, only when the setting is on; it makes the race nearly even', () => {
  for (let seed = 1; seed <= 20; seed++) for (const seats of [2, 3]) {
    const off = TL.newGame(G, { seats, seed }), on = TL.newGame(G, { seats, seed, options: { headStart: true } }), n = s => s.order.map(x => TL.zones.items(s, 'saved@' + x).length);
    assert.deepEqual(n(off), Array(seats).fill(0)); assert.deepEqual(n(on), seats === 2 ? [0, 1] : [0, 0, 0]); assert.deepEqual(on.order, off.order); assert.equal(G.check(on), null);
  }
  const first = options => { const s = TL.newGame(G, { seats: 2, seed: 1, options }); return Math.round(100 * Bots.chances(G.viewFor(s, s.turn)).dig); };
  assert.equal(first({}), 54, 'with the best play on both sides'); assert.equal(first({ headStart: true }), 51);
});
