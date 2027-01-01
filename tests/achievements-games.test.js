// What the games' achievements ask for beyond beating the game (games/<id>/achievements.js): each on a moment made for it, and how far off it must not come.
// How the engine keeps and shows them: achievements.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { world } = require('./pages');

const plain = x => JSON.parse(JSON.stringify(x));
const bot = (level, name) => ({ kind: 'bot', level, name }), ME = { kind: 'human', name: 'You' }, SKILLED = bot('skilled'), CASUAL = bot('casual');
// what seat 0 reaches on this state: a fresh profile each time, or the one of W
const got = (W, s, more) => plain(W.TL.achievements.check(W.G.id, s, Object.assign({ seats: [0], over: true, winners: [0], players: [ME, SKILLED], options: {}, progress: null, memo: {} }, more)).map(r => r.goal.id));
const has = (id, goal, s, more) => got(world(id), s, more).includes(goal);
// a whole game by computers, as the page plays it, with its notes: { s, memo, was: every state }
function played(W, { seed = 1, levels = ['skilled', 'skilled'], options = {}, level, until = () => false } = {}) {
  const { TL, G } = W, random = TL.random({ rng: TL.seedFrom(seed) }), players = levels.map((l, i) => (i ? bot(l) : ME)), memo = {}; let s = TL.newGame(G, Object.assign({ seats: levels.length, seed, players, options }, level ? { level } : {}));
  for (let n = 0; n < 5000 && !G.isOver(s) && !until(s, memo); n++) { const seat = TL.active(G, s)[0], mv = TL.bots.choose(G, s, seat, levels[seat], random), r = TL.apply(G, s, seat, mv); assert.ok(r.ok, r.error); const was = s; s = r.state; if (TL.achievements.watching(G.id)) TL.achievements.watch(G.id, memo, s, was, { move: mv.move, args: mv.args || {}, seat, players, options, level }); }
  return { s, memo: plain(memo), players };
}

test('One More…: what a turn and a game are remembered by', () => {
  const id = 'one-more', s = { style: 'cautious' }, win = (me, more) => got(world(id), s, Object.assign({ memo: { 0: me, 1: {} } }, more));
  assert.ok(win({ bank: 10 }, { over: false, winners: [] }).includes('bank-10')); assert.ok(!win({ bank: 9 }).includes('bank-10'));
  assert.ok(win({ behind: 5, boom: 2 }).includes('comeback')); for (const no of [win({ behind: 4 }), win({ behind: 9 }, { winners: [1] }), win({ behind: 9 }, { players: [ME, CASUAL] }), win({ behind: 9 }, { winners: [0, 1] })]) assert.ok(!no.includes('comeback'));
  assert.ok(win({ behind: 0 }).includes('no-boom')); assert.ok(!win({ boom: 1 }).includes('no-boom')); assert.ok(!has(id, 'no-boom', s, { memo: { late: true, 0: {} } }), 'a game begun before there were notes');
  const W = world(id), beat = (style, level = 'skilled', winners = [0]) => got(W, { style }, { players: [ME, bot(level)], winners }).filter(g => g === 'styles'); beat('cautious'); beat('cautious'); beat('balanced', 'capable'); beat('balanced', 'expert', [1]); beat('balanced', 'master'); assert.equal(W.TL.achievements.list(id).find(g => g.id === 'styles').has, 1);
  beat('balanced', 'expert'); assert.deepEqual(beat('aggressive'), ['styles']);
  // the notes themselves, over whole games
  let booms = 0, banks = 0; for (let seed = 1; seed <= 12; seed++) {
    const V = world(id), R = V.box.OneMoreRules, sum = [{}, {}]; const g = played(V, { seed, until: (q, m) => { const sc = R.scores(q); [0, 1].forEach(i => { sum[i].behind = Math.max(sum[i].behind || 0, sc[1 - i] - sc[i]); }); return false; } });
    const end = R.scores(g.s); [0, 1].forEach(i => { assert.ok(g.memo[i].behind >= Math.max(0, end[1 - i] - end[i]) && g.memo[i].behind >= sum[i].behind); assert.ok((g.memo[i].bank || 0) <= end[i]); banks = Math.max(banks, g.memo[i].bank || 0); booms += g.memo[i].boom || 0; });
  }
  assert.ok(banks >= 4 && booms > 5, banks + ' ' + booms);
});

test('One More…: The Dragon twice in a row, by the record kept of every rival, and a loss in between starts again', () => {
  const W = world('one-more'), R = W.G.rivals, store = W.TL.store('one-more'), names = ['You', 'The Dragon'], end = (n, winners) => { const s = played(W, { seed: n, level: 'dragon', levels: ['master', 'master'] }).s; R.keep(store, s, { game: 'g' + n, seat: 0, bots: { 1: 'master' }, names, winners, view: W.TL.view(W.G, s, 0) }); return got(W, s, { winners, players: [ME, bot('master')] }).includes('dragon-twice'); };
  assert.deepEqual([end(1, [0]), end(2, [1]), end(3, [0]), end(3, [0]), end(4, [0])], [false, false, false, false, true], 'the same game told twice is one win');
});

test('Blockzilla: the boards, one block, twice as big, three at once, the next block decides', () => {
  const id = 'blockzilla', end = (sizes, size = 'basic', board = 'square') => ({ cfg: { size, board }, places: sizes.map((z, seat) => ({ seat, sizes: z })) }), at = (s, more) => got(world(id), s, more);
  assert.deepEqual(at(end([[18], [9, 5, 4]])), ['one-block', 'twice']); assert.deepEqual(at(end([[18], [10, 8]])), ['one-block']); assert.deepEqual(at(end([[12, 6], [6, 6, 6]])), ['twice']); assert.deepEqual(at(end([[18], [9, 9]], 'mini')), [], 'not on the small boards'); assert.deepEqual(at(end([[18], [9, 9]]), { players: [ME, bot('capable')] }), []);
  assert.deepEqual(at(end([[9, 6, 3], [9, 5, 4]])), ['photo-finish']); assert.deepEqual(at(end([[9, 6, 3], [9, 6, 3]]), { winners: [0, 1] }), []); assert.deepEqual(at(end([[9, 6, 3], [9, 5, 4]]), { players: [ME, CASUAL] }), ['photo-finish']);
  const four = end([[9, 1], [8], [7], [8]], 'mini'); assert.deepEqual(at(four, { players: [ME, SKILLED, bot('expert'), SKILLED] }), ['crowd']); assert.deepEqual(at(four, { players: [ME, SKILLED, CASUAL, SKILLED] }), []); assert.deepEqual(at(four, { players: [ME, SKILLED, { kind: 'human' }, SKILLED] }), []);
  const W = world(id), s = (size, board) => end([[9, 1], [8]], size, board); W.TL.store(id).setJSON('campaign', { beaten: ['mini-square', 'basic-square', 'basic-hex'] }); const n = () => W.TL.achievements.list(id).find(g => g.id === 'boards').has;
  assert.equal(n(), 1, 'Stompy beaten before; Chomper is Capable'); got(W, s('mini', 'hex')); got(W, s('basic', 'hex')); assert.equal(n(), 1); got(W, s('basic', 'square')); got(W, s('advanced', 'hex')); assert.equal(n(), 3); assert.deepEqual(got(W, s('advanced', 'square')), ['boards']);
});

test('Torn Treasure: how a win came about, gem maps on every board, a find on three turns in a row', () => {
  const id = 'fossil-frenzy', end = (me, them, more) => Object.assign({ level: 2, players: [Object.assign({ points: 30, sets: [], banked: [{ value: 6 }] }, me), Object.assign({ points: 12, sets: [], banked: [] }, them)] }, more), at = (s, memo = { 0: { held: 2 } }, more) => got(world(id), s, Object.assign({ memo }, more));
  assert.deepEqual(at(end()), ['all-dug']); assert.deepEqual(at(end({ sets: [{}] })), []); assert.deepEqual(at(end({ sets: [{}] }, { points: 10 })), ['landslide']); assert.deepEqual(at(end({ sets: [{}] }), { 0: { held: 3 } }), ['one-basket']); assert.deepEqual(at(end({}, { points: 1 }), { 0: { held: 3 } }, { players: [ME, bot('capable')] }), []); assert.deepEqual(at(end({}, { points: 1 }), { 0: { held: 3 } }, { winners: [1] }), []);
  assert.deepEqual(at(end({ sets: [{}] }), { 0: { trail: 3 } }, { over: false, winners: [] }), ['hot-trail']);
  const W = world(id), gem = level => got(W, end({ banked: [{ value: 12, gem: true }] }, {}, { level }), { over: false, winners: [], players: [ME, CASUAL] }); gem(1); gem(1); gem(2); got(W, end({ banked: [{ value: 12, gem: true }] }, {}, { level: 3 }), { over: false, winners: [], players: [ME, ME] }); assert.deepEqual(gem(3), []); assert.deepEqual(gem(4), ['crown-jewels']);
  // the notes over whole games, against a count of our own
  let found = 0; for (let seed = 1; seed <= 4; seed++) {
    const V = world(id), run = [0, 0], best = [0, 0], held = [0, 0]; let hit = false, before = null;
    const g = played(V, { seed, level: 'novice', levels: ['expert', 'expert'], until: (s, m) => { if (before) { const i = before.turn; held[i] = Math.max(held[i], s.players[i].sets.length); if (s.players[i].poppedSets > before.players[i].poppedSets) { hit = true; found++; run[i]++; best[i] = Math.max(best[i], run[i]); } assert.equal(m[i].trail || 0, s.turnCount !== before.turnCount && !hit ? 0 : run[i]); if (s.turnCount !== before.turnCount) { if (!hit) run[i] = 0; hit = false; } } before = s; return false; } });
    assert.deepEqual([g.memo[0].held, g.memo[1].held], held);
  }
  assert.ok(found > 10);
});

test('Mini Roll & Writes: no lie, only high darts, few radar rolls, eleven flames', () => {
  const id = 'mini-roll-writes', at = (g, memo = {}) => got(world(id), { g: Object.assign({ vs: 'cpu', level: 'skilled', phase: 'gameover', winner: 0 }, g) }, { over: false, winners: [], memo, players: [ME] });
  const lie = (mine, more) => at(Object.assign({ kind: 'lie', level: 'master', hist: [{ by: 1, lied: mine }, { by: 0, lied: true }, { by: 1, lied: false }] }, more));
  assert.deepEqual(lie(false), ['hard-lie', 'truth']); assert.deepEqual(lie(true), ['hard-lie']); assert.deepEqual(lie(false, { level: 'expert' }), []); assert.deepEqual(lie(false, { winner: 1 }), []);
  const pings = n => at({ kind: 'ship', log: Array.from({ length: n }, () => ({ k: 'radar', seat: 0 })).concat([{ k: 'radar', seat: 1 }, { k: 'attack', seat: 0 }]) }); assert.deepEqual(pings(3), ['quiet-radar']); assert.deepEqual(pings(4), []);
  const fire = (flames, more, out = false) => at(Object.assign({ kind: 'survivor', turn: 1, phase: 'roll', players: [{ flames, out }, { flames: 4, out: false }, { flames: 4, out: false }] }, more)); assert.deepEqual(fire(11), ['eleven-flames']); assert.deepEqual([fire(10), fire(11, {}, true), fire(12, { turn: 0 }), fire(11, { vs: 'pass' })], [[], [], [], []]);
  // darts, thrown for real: every number aimed at is remembered, a new game of the match starts again, and a match begun before there were notes counts from its next game on
  const W = world(id), { TL, G } = W, throws = (seed, aim, memo, games) => {
    let s = TL.newGame(G, { seats: 1, seed, players: [ME], options: { kind: 'darts', o: { vs: 'cpu', level: 'skilled', match: 3 } } }); const won = [];
    for (let n = 0; n < 300 && s.g.gameNo <= games && s.g.phase !== 'matchover'; n++) {
      const a = s.g.phase === 'gameover' ? { t: 'nextgame' } : s.g.phase === 'throw' ? { t: 'throw' } : { t: 'declare', n: s.g.turn ? 1 : aim(s.g) }, r = TL.apply(G, s, 0, { move: 'act', args: { a } }); assert.ok(r.ok, r.error); const was = s; s = r.state;
      TL.achievements.watch(id, memo, s, was, { move: 'act', args: { a }, seat: 0 }); if (/over/.test(s.g.phase)) won.push([s.g.winner, got(world(id), s, { over: false, winners: [], memo, players: [ME] }).includes('high-darts')]);
    } return won;
  };
  let yes = 0, second = 0; for (let seed = 1; seed < 30; seed++) {
    for (const [w, h] of throws(seed, () => 9, {}, 3)) { assert.equal(h, w === 0); yes += h; } for (const [, h] of throws(seed, g => (g.round === 2 ? 8 : 10), {}, 3)) assert.equal(h, false);
    const late = throws(seed, () => 9, { late: true }, 3); assert.equal(late[0][1], false); if (late[1]) { assert.equal(late[1][1], late[1][0] === 0); second += late[1][1]; }
  } assert.ok(yes > 5 && second > 2, yes + ' ' + second);
});

test('Advanced Counting: 7×7, and a big level with no mistake, also from the records', () => {
  const id = 'advanced-counting', at = (level, more) => got(world(id), { r: Object.assign({ phase: 'done', practice: false, mistakes: 2, levelIndex: 'ABCDEFGHIJK'.indexOf(level) }, more) }, { over: false }).filter(g => /level-k|no-slip/.test(g));
  assert.deepEqual(at('K'), ['level-k']); assert.deepEqual(at('J'), []); assert.deepEqual(at('G', { mistakes: 0 }), ['no-slip']); assert.deepEqual(at('F', { mistakes: 0 }), []); assert.deepEqual(at('K', { mistakes: 0, practice: true }), []); assert.deepEqual(at('K', { mistakes: 0, phase: 'count' }), []);
  const from = q => { const w = world(id); w.TL.store(id).setJSON('look-records', q); return plain(w.TL.achievements.before(id).map(r => r.goal.id)).filter(g => /level-k|no-slip/.test(g)); };
  assert.deepEqual(from({ highest: 'K', levels: { K: { mistakes: 1, timeMs: 5 } } }), ['level-k']); assert.deepEqual(from({ levels: { H: { mistakes: 0, timeMs: 5 }, F: { mistakes: 0, timeMs: 5 } } }), ['no-slip']); assert.deepEqual(from({ levels: { F: { mistakes: 0, timeMs: 5 } } }), []); assert.deepEqual(from(null), []);
});
