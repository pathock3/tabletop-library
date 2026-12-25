// One More… rebuilt on the engine: whole recorded games, the engine's own checks, and its pieces.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'pieces', 'look.css', 'look', 'game']) vm.runInThisContext(read(`v2/games/one-more/${f}.js`), { filename: `v2/games/one-more/${f}.js` });
const { GAME_DATA, OneMoreGame: G, OneMorePieces: P, OneMoreRules: Rules } = vm.runInThisContext('({ GAME_DATA, OneMoreGame, OneMorePieces, OneMoreRules })');

// the computer players' choice is checked against the one their style describes; then a random move is made
function playOn(s, seed, note, max = 4000) {
  const pick = TL.random({ rng: TL.seedFrom('choices' + seed) });
  for (let i = 0; i < max && !s.over; i++) {
    let move = 'next';
    if (s.phase !== 'boomed') {
      const style = GAME_DATA.styles[i % 3].id, want = Rules.decide(G.viewFor(s, s.turn), style);
      assert.equal(TL.bots.choose(G, s, s.turn, { careful: 'easy', steady: 'medium', daring: 'hard' }[style], pick).move, want);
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

test('its own screen: a front screen and an end screen, and the computer at its own pace', () => {
  assert.ok(G.look && G.look.mount && G.look.render && G.look.start && G.look.end, 'a look with its front screen and end screen');
  let s = TL.newGame(G, { seed: 5, seats: 2 });
  assert.equal(G.botWait(s, s.turn, 'medium'), GAME_DATA.pace.botStart, 'a beat before its first card');
  s = TL.apply(G, s, s.turn, { move: 'dig' }).state;
  const w = G.botWait(s, s.turn, 'medium');
  assert.ok(s.phase === 'boomed' ? w === GAME_DATA.pace.boomAutoMs : w >= GAME_DATA.pace.botSave, 'then its draws and its bank, at its own pace');
});
