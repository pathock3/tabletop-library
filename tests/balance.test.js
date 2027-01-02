// The fairness tool (tools/balance.js, fair.js) can play every game on the shelf that has computer players, a few quick games each;
// a new game is found by itself, and one that needs a tests/balance.js of its own fails here until it has it.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { execFileSync } = require('child_process');
const { ROOT } = require('./helpers');
const { plan, GAMES } = require('./fair');

for (const id of [...GAMES, 'crazy-eights']) test('fairness tool: ' + id + ' plays whole games between computers, or says why it can\u2019t', () => {
  const p = plan(id);
  assert.ok(!p.missing, id + ' can\u2019t be tested: ' + p.cannot);
  if (p.cannot) return assert.equal(p.G.seats.max, 1, id + ' says it can\u2019t be tested, but seats two or more');
  for (const variant of p.variants ? Object.keys(p.variants) : [undefined]) {
    const games = id === 'dig-dig-boom' ? 2 : 4, go = o => p.run(Object.assign({ games, variant }, o)), r = go({ levels: p.levels, seats: p.seats.usual });
    assert.equal(r.finished, games, r.text);
    assert.equal(Math.round(r.bySeat.reduce((a, b) => a + b, 0) + (100 * r.draws) / games), 100, 'every game\u2019s win is counted once');
    if (id !== 'dig-dig-boom') assert.equal(go({ levels: p.levels, seats: p.seats.usual }).text, r.text, 'the same games every time');
    if (p.seats.min < p.seats.usual) assert.equal(p.run({ games: 1, variant, seats: p.seats.min }).finished, 1, 'with the fewest players');
  }
  assert.throws(() => p.run({ seats: p.seats.max + 1 }), /is for/); assert.throws(() => p.run({ levels: ['nobody'] }), /no level/);
});

test('fairness tool: the command says who can\u2019t be tested, and refuses a name it does not know', () => {
  const run = (...a) => execFileSync('node', [path.join(ROOT, 'tools/balance.js'), ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  assert.match(run('memorize-pi'), /can't be tested: it is a game for one player/);
  const out = run('one-more', '--games', '4'); assert.match(out, /Wins by turn order/); assert.match(out, new RegExp(Object.values(plan('one-more').names).map(n => n + ' \\d').join('.*')), 'the levels by their names');
  assert.throws(() => run('no-such-game'), /games: /);
});

test('fairness tool: for a game with a score it counts how often whoever was ahead early went on to win', () => {
  const r = plan('shadow-academy').run({ games: 24, levels: ['easy', 'medium'] }); assert.ok([r.early.quarter, r.early.half].every(x => x >= 0 && x <= 100)); assert.match(r.text, /ahead a quarter of the way in won [\d.]+% of the time, and half way [\d.]+%/);
});

test('the ladder: every level against the one below it, and a level that is out of order is found', () => {
  const p = plan('flip-wizard'), D = p.get('GAME_DATA'), r = p.ladder({ games: 400 }); assert.ok(r.ok, r.text); assert.deepEqual(r.rows.map(x => x.is), Array(4).fill('better')); assert.match(r.text, /Skilled beats Capable/);
  D.dials.capable.knows = .5; const bad = p.ladder({ games: 400, levels: ['capable', 'skilled'] }); assert.ok(!bad.ok); assert.match(bad.text, /Skilled LOSES TO Capable/);
});
