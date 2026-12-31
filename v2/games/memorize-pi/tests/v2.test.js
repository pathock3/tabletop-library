// Memorize Pi: the digits, clearing a row, the Gauntlet's results, what is kept, whole recorded games, and the cards.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit, piecesProblems } = require('../../../tests/helpers');
const { golden } = require('../../../tests/golden');

const TL = loadToolkit();
for (const f of ['data', 'rules', 'pieces', 'theme', 'table', 'game']) vm.runInThisContext(read(`v2/games/memorize-pi/${f}.js`), { filename: `v2/games/memorize-pi/${f}.js` });
const { MemorizePiGame: G, MemorizePiPieces: P, Engine: E, GAME_DATA: D } = vm.runInThisContext('({ MemorizePiGame, MemorizePiPieces, Engine, GAME_DATA })');
const row = (r, progress) => E.newState({ mode: 'row', row: r, progress }), run = best => E.newState({ mode: 'gauntlet', progress: { best } });
const flips = (s, list) => { for (const i of list) assert.equal(E.move(s, 'flip', i), undefined); }, TEN = [7, 0, 9, 3, 1, 8, 2, 6, 5, 4];
const far = (s, n) => { while (s.n < n) assert.equal(E.move(s, 'flip'), undefined); };

test('the digits are the table in the spec, and position 100 is 9', () => {
  const table = ['1415926535', '8979323846', '2643383279', '5028841971', '6939937510', '5820974944', '5923078164', '0628620899', '8628034825', '3421170679'];
  assert.equal(D.digits.length, 100); table.forEach((t, r) => assert.equal(D.digits.slice(r * 10, r * 10 + 10), t)); assert.equal(D.digits[99], '9'); assert.equal(new Set(D.rows.map(r => r.c)).size, 10);
});
test('the cards: 101 with two sides, all drawn, and pieces.csv matches', () => { assert.equal(G.components.length, 101); assert.deepEqual(piecesProblems('memorize-pi', G, P), []); });

test('a row clears after ten flips in any order, and turning one back down on the way does not matter', () => {
  const s = row(3); flips(s, TEN.slice(0, 9)); assert.equal(s.phase, 'play'); flips(s, [7, 7]); flips(s, [4]); assert.equal(s.phase, 'cleared'); assert.equal(s.progress.rows[3], 1);
  assert.equal(E.move(s, 'next'), undefined); assert.equal(s.row, 4); assert.ok(s.live && s.up.every(x => !x));
  const last = row(9); flips(last, TEN); assert.equal(E.move(last, 'next'), 'the last row');
});
test('no clear after Flip all up, nor after I messed up and flipping the rest; Flip all down starts again', () => {
  let s = row(0); E.move(s, 'up'); flips(s, [2, 2]); assert.equal(s.phase, 'play'); assert.equal(E.cleared(s.progress), 0);
  s = row(0); flips(s, [0, 1, 2]); const before = s.up.slice(); E.move(s, 'miss'); assert.deepEqual(s.up, before, 'the cards stay as they are'); flips(s, [3, 4, 5, 6, 7, 8, 9]); assert.ok(s.up.every(Boolean)); assert.equal(s.phase, 'play'); assert.equal(E.cleared(s.progress), 0);
  E.move(s, 'down'); flips(s, TEN); assert.equal(s.phase, 'cleared');
});
test('I messed up during the celebration takes the clear back, but never one from before', () => {
  let s = row(2); flips(s, TEN); E.move(s, 'miss'); assert.equal(s.progress.rows[2], 0); assert.equal(s.phase, 'play'); assert.equal(s.row, 2); assert.ok(s.up.every(Boolean)); assert.equal(E.move(s, 'next'), 'not cleared');
  s = row(2, { rows: [0, 0, 1] }); flips(s, [1]); E.move(s, 'miss'); assert.equal(s.progress.rows[2], 1); E.move(s, 'down'); flips(s, TEN); E.move(s, 'miss'); assert.equal(s.progress.rows[2], 1);
});
test('the Gauntlet: missing 64 gives 63, missing 1 gives 0, Stop counts the last card, 100 can still be called a miss', () => {
  let s = run(null); far(s, 64); E.move(s, 'miss'); assert.equal(s.result, 63); assert.equal(s.progress.best, 63); assert.equal(E.move(s, 'flip'), 'over');
  s = run(null); assert.ok(E.move(s, 'miss')); far(s, 1); E.move(s, 'miss'); assert.equal(s.result, 0); assert.equal(s.progress.best, 0);
  s = run(null); far(s, 20); E.move(s, 'stop'); assert.equal(s.result, 20);
  s = run(40); far(s, 100); assert.equal(s.phase, 'party'); assert.equal(s.progress.best, 100); E.move(s, 'miss'); assert.equal(s.result, 99); assert.equal(s.progress.best, 99);
  s = run(40); far(s, 100); E.move(s, 'finish'); assert.equal(s.result, 100); assert.equal(E.cleared(s.progress), 0, 'rows are not cleared here');
});
test('after a miss in the Gauntlet: straight to the row of the missed digit, with what was cleared', () => {
  let s = run(3); far(s, 23); assert.ok(E.move(s, 'practice'), 'not during a run'); E.move(s, 'miss'); assert.equal(E.missedAt(s), 22); assert.equal(E.move(s, 'practice'), undefined);
  assert.deepEqual(s, E.newState({ mode: 'row', row: 2, progress: { best: 22 } }), 'the same as opening it from the grid'); flips(s, TEN); assert.equal(s.progress.rows[2], 1); assert.equal(s.progress.best, 22);
  for (const [n, r] of [[1, 0], [10, 0], [11, 1], [100, 9]]) { s = run(null); far(s, n); E.move(s, 'miss'); E.move(s, 'practice'); assert.equal(s.row, r, 'digit ' + n); }
  s = run(null); far(s, 20); E.move(s, 'stop'); assert.ok(E.move(s, 'practice'), 'Stop misses nothing'); s = run(null); far(s, 100); E.move(s, 'finish'); assert.ok(E.move(s, 'practice'));
});
test('a lower result never replaces a higher best', () => { const s = run(50); far(s, 11); E.move(s, 'miss'); assert.equal(s.result, 10); assert.equal(s.progress.best, 50); E.move(s, 'again'); far(s, 100); E.move(s, 'miss'); assert.equal(s.progress.best, 99); });
test('Checkpoints opens the first row that is not cleared, or row 1 when all are', () => {
  assert.equal(E.newState({ mode: 'row', progress: { rows: [1, 1, 0, 1] } }).row, 2); assert.equal(E.newState({ mode: 'row', progress: { rows: Array(10).fill(1) } }).row, 0); assert.equal(E.cleanProgress('junk').best, null);
});
test('I messed up in a row names the card flipped last, until Flip all down', () => {
  const s = row(1); flips(s, [0, 1, 2]); assert.equal(s.missed, null); E.move(s, 'miss'); assert.equal(s.missed, 2); flips(s, [3, 2]); assert.equal(s.missed, 2, 'practising changes nothing'); E.move(s, 'down'); assert.equal(s.missed, null);
  E.move(s, 'miss'); assert.equal(s.missed, null, 'nothing flipped yet'); E.move(s, 'down'); flips(s, [4, 4]); E.move(s, 'miss'); assert.equal(s.missed, null, 'turned back down');
  const old = row(1); delete old.last; delete old.missed; E.move(old, 'miss'); assert.equal(old.missed, null, 'a row from before this');
});
test('the bright button: study a new row first, then turn the cards down; nothing during a try', () => {
  let s = row(4); assert.equal(E.nextStep(s), 'up'); E.move(s, 'up'); assert.equal(E.nextStep(s), 'down'); E.move(s, 'down'); assert.equal(E.nextStep(s), null, 'looked at: now the try');
  flips(s, [0, 1]); assert.equal(E.nextStep(s), null); E.move(s, 'miss'); assert.equal(E.nextStep(s), 'down'); E.move(s, 'down'); flips(s, TEN); assert.equal(E.nextStep(s), null); E.move(s, 'next'); assert.equal(E.nextStep(s), 'up', 'the next row is new');
  s = row(4); flips(s, [3, 3]); assert.equal(E.nextStep(s), null, 'started without studying'); assert.equal(E.nextStep(row(4, { rows: [0, 0, 0, 0, 1] })), null, 'cleared before');
});
test('the tenth row to be cleared is a celebration of its own, once', () => {
  const nine = { rows: [1, 1, 1, 1, 0, 1, 1, 1, 1, 1] }, s = row(4, nine); assert.equal(E.allCleared(s), false); flips(s, TEN); assert.equal(E.allCleared(s), true);
  const again = row(4, s.progress); flips(again, TEN); assert.equal(E.allCleared(again), false); const first = row(0); flips(first, TEN); assert.equal(E.allCleared(first), false);
});

test('Reset game data is one question: everything the game keeps is one part', () => {
  assert.deepEqual(G.table.resets, [{ id: 'game', label: 'Rows cleared and the best Gauntlet', keys: ['look-progress'] }]);
});

golden('memorize-pi', G, { 'random taps': { seeds: 6, play(seed, note) {
  const pick = TL.random({ rng: TL.seedFrom('pi' + seed) }); let s = TL.newGame(G, { seed, options: seed % 2 ? { mode: 'gauntlet' } : { mode: 'row', row: seed } }); note(s);
  for (let k = 0; k < 150; k++) { const ms = TL.legalMoves(G, s, 0), quiet = ms.filter(m => m.move === 'flip'), m = quiet.length && pick.next() < .97 ? quiet[pick.int(0, quiet.length - 1)] : ms[pick.int(0, ms.length - 1)]; const r = TL.apply(G, s, 0, m); assert.ok(r.ok, r.error); s = r.state; note(s, s.s); }
} } });
