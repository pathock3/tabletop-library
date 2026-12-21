// One More… rebuilt on the engine: the same game as the old version, move for move, plus the engine's own checks.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, scriptsOf, loadToolkit, piecesProblems } = require('../../../tests/helpers');

const TL = loadToolkit();
for (const f of ['data', 'pieces', 'look.css', 'look', 'game']) vm.runInThisContext(read(`v2/games/one-more/${f}.js`), { filename: `v2/games/one-more/${f}.js` });
const { GAME_DATA, OneMoreGame: G, OneMorePieces: P, OneMoreRules: Rules } = vm.runInThisContext('({ GAME_DATA, OneMoreGame, OneMorePieces, OneMoreRules })');

// the old game's own rules and computer players, in a sandbox of their own
const OLD = scriptsOf(read('games/one-more/index.html'));
const box = vm.createContext({ console });
for (const id of ['data', 'engine', 'bots']) vm.runInContext(OLD[id], box, { filename: 'games/one-more#' + id });
const { Engine, Bots } = vm.runInContext('({ Engine, Bots })', box);

const uids = list => Array.from(list, n => P.uidOf(n));          // (Array.from: the old game's arrays belong to its sandbox)
function same(old, s, label) {
  const Z = TL.zones, ord = s.order;
  assert.deepEqual(Z.items(s, 'draw'), uids(old.draw), label + ': the draw pile');
  assert.deepEqual(Z.items(s, 'boom-pile'), uids(old.boomPile), label + ': the boom pile');
  assert.deepEqual(Z.items(s, 'dug'), uids(old.table), label + ': this turn\'s gems');
  assert.deepEqual(Z.items(s, 'out'), uids(old.gone), label + ': booms out of the game');
  for (let k = 0; k < old.n; k++) assert.deepEqual(Z.items(s, 'saved@' + ord[k]), uids(old.safe[k]), label + ': player ' + k + '\'s saved gems');
  assert.equal(s.over, old.over, label + ': over');
  if (!old.over) { assert.equal(s.turn, ord[old.current], label + ': whose turn'); assert.equal(s.phase, old.phase, label + ': phase'); }
  else { assert.equal(s.result.reason, old.result.reason); assert.deepEqual(Array.from(old.result.scores), ord.map(seat => s.result.scores[seat])); }
}
// play the same random choices on both, comparing everything after every move (and the computer players' choices too)
function sideBySide(seed, old, s, steps = 4000) {
  const pick = TL.random({ rng: TL.seedFrom('choices' + seed) });
  for (let i = 0; i < steps && !old.over; i++) {
    let a, b;
    if (old.phase === 'boomed') { a = () => Engine.endTurn(old); b = 'next'; }
    else {
      const style = GAME_DATA.styles[i % 3].id, level = { careful: 'easy', steady: 'medium', daring: 'hard' }[style];
      const want = Bots.decide(Engine.publicView(old, old.current), style) === 'draw' ? 'dig' : 'bank';
      assert.equal(Rules.decide(G.viewFor(s, s.turn), style), want, 'the computer players decide the same');
      assert.equal(TL.bots.choose(G, s, s.turn, level, pick).move, want);
      const bank = old.table.length && pick.next() < 0.3;
      a = bank ? () => Engine.save(old) : () => Engine.draw(old); b = bank ? 'bank' : 'dig';
    }
    a();
    const r = TL.apply(G, s, s.turn, { move: b });
    assert.ok(r.ok, r.error); s = r.state;
    same(old, s, 'seed ' + seed + ' move ' + i);
  }
  return s;
}

test('data.js is the old game\'s data block, byte for byte, so every number is the same', () => {
  assert.equal(read('v2/games/one-more/data.js').replace(/^\/\*[^\n]*\*\//, ''), OLD.data);
});

test('the same game: 300 games of 2 to 6 players dealt, dug, banked, boomed and refreshed exactly as the old version', () => {
  let refreshes = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const seats = 2 + (seed % 5);
    const old = Engine.createGame({ players: seats, seed }), s = TL.newGame(G, { seats, seed });
    same(old, s, 'seed ' + seed + ' setup');
    const end = sideBySide(seed, old, s);
    assert.ok(old.over && end.over, 'seed ' + seed + ' finished');
    refreshes += end.refreshes;
  }
  assert.ok(refreshes > 100, 'refreshes were played: ' + refreshes);
});

test('engine fuzz: random moves, undos and out-of-turn taps, every card always in exactly one place', () => {
  const r = TL.fuzz(G, { seeds: 30, seats: [2, 3, 4, 5, 6] });
  assert.equal(r.games, 150);
});

test('a game kept by the earlier v2 page carries over and plays on exactly as it would have', () => {
  let n = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const seats = 2 + (seed % 3), old = Engine.createGame({ players: seats, seed });
    for (let i = 0; i < 10 + seed; i++) { if (old.over) break; if (old.phase === 'boomed') Engine.endTurn(old); else if (old.table.length > 2) Engine.save(old); else Engine.draw(old); }
    if (old.over) continue;
    const sv = { v2: 1, gid: 'x', seats: [{ kind: 'human', name: 'You' }].concat([...Array(seats - 1)].map((_, k) => ({ kind: 'computer', name: 'C' + k, style: 'daring' }))), game: Engine.serialize(old) };
    const { players, state } = G.importSave.convert(JSON.stringify(sv));
    assert.deepEqual(players.map(p => p.kind), ['human'].concat(Array(seats - 1).fill('bot')));
    assert.equal(players[1].level, 'hard');
    same(old, state, 'carried over');
    sideBySide(seed, old, state); n++;
  }
  assert.ok(n > 20);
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

test('its own screen is the v1 table: the v1 stylesheet byte for byte, and the computer at the v1 pace', () => {
  const html = read('games/one-more/index.html'), css = (html.match(/<style[^>]*>([\s\S]*?)<\/style>/g) || []).map(x => x.replace(/^<style[^>]*>|<\/style>$/g, '')).join('\n');
  const L = vm.runInThisContext('OneMoreLookCSS');
  assert.equal(L, css);
  assert.ok(G.look && G.look.mount && G.look.render && G.look.start && G.look.end, 'a look with its front screen and end screen');
  let s = TL.newGame(G, { seed: 5, seats: 2 });
  assert.equal(G.botWait(s, s.turn, 'medium'), GAME_DATA.pace.botStart, 'a beat before its first card');
  s = TL.apply(G, s, s.turn, { move: 'dig' }).state;
  const w = G.botWait(s, s.turn, 'medium');
  assert.ok(s.phase === 'boomed' ? w === GAME_DATA.pace.boomAutoMs : w >= GAME_DATA.pace.botSave, 'then its draws and its bank, at the v1 pace');
});
