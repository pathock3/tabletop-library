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

test('the campaigns: one gold for each opponent, in order, under the names the game has for them; the top level beaten in a custom game counts for all', () => {
  for (const id of ['one-more', 'blockzilla', 'flip-wizard', 'gladiators', 'treasures-of-time', 'zombie-force-2', 'mountaineering', 'fossil-frenzy', 'mini-roll-writes']) {
    const W = world(id), A = W.TL.achievements, L = plain(W.G.campaign.levels), gold = plain(A.list(id)).filter(g => g.tier === 'gold'), last = gold[gold.length - 1].id === 'hard'; assert.equal(gold.length, L.length, id);
    gold.forEach((g, i) => { if (i === L.length - 1 && last) return assert.match(g.text, new RegExp(`${L[i].name}|${W.TL.rivals.name('master')}`)); assert.equal(g.id, 'beat-' + L[i].id); assert.equal(g.title.toLowerCase(), 'beat ' + L[i].name.toLowerCase(), id); });
    W.TL.store(id).setJSON('campaign', { beaten: L.slice(0, 2).map(l => l.id) }); assert.deepEqual(plain(A.before(id).map(r => r.goal.id)), gold.slice(0, 2).map(g => g.id), id);
    const s = new Proxy({}, { get: () => undefined }); if (last) { const V = world(id), all = got(V, s, { players: [ME, bot('master')] }); for (const g of gold) assert.ok(all.includes(g.id), id + ' ' + g.id); assert.equal(V.TL.achievements.tier(id), 'gold'); }
  }
});

test('Flip Wizard: 18 of 25 in a round, and a win with the arrows', () => {
  const id = 'flip-wizard', at = (up, N = 25, cfg = {}, more) => got(world(id), { cfg, grid: [Array(N), Array(N)], up: [Object.fromEntries(Array.from({ length: up }, (_, i) => [i, true])), {}] }, more), mid = { over: false, winners: [] };
  assert.deepEqual(at(18, 25, {}, mid), ['photographic']); assert.deepEqual(at(17, 25, {}, mid), []); assert.deepEqual(at(18, 36, {}, mid), []);
  assert.deepEqual(at(3, 25, { arrows: true }), ['arrows']); assert.deepEqual([at(3, 25, { arrows: false }), at(3, 25, { arrows: true }, { winners: [1] }), at(3, 25, { arrows: true }, { players: [ME, CASUAL] }), at(3, 25, { arrows: true }, mid)], [[], [], [], []]);
});

test('GLADIATORS: a 1 that beats the highest, and double power in each element, fought for real', () => {
  const id = 'gladiators', W = world(id), { TL, box } = W, R = box.ArenaRules || require('vm').runInContext('ArenaRules', box), N = 2, top = R.deck(N).map(c => R.power(c)).reduce((a, b) => Math.max(a, b)), els = plain(R.ELS), beats = e => els.find(o => R.strong(e + '-2', o + '-2'));
  // seat `who` sends `card` in against what lies there: what both are remembered by
  const fight = (lies, card, V = W, memo = {}) => { const s = { seats: 2, phase: 'battle', hand: [[card, els[0] + '-5'], [els[1] + '-5']], front: [[], []], gone: [], outs: [], battles: 1, ring: { order: [1, 0], i: 1, top: { seat: 1, card: lies }, plays: [{ seat: 1, card: lies, beat: true }] } }, was = plain(s); assert.equal(R.play(s, 0, card), undefined); V.TL.achievements.watch(id, memo, s, was, { move: 'play', args: { card }, seat: 0 }); return [memo, got(V, s, { over: false, winners: [], memo }), s]; };
  assert.deepEqual(fight(els[0] + '-' + top, els[0] + '-1')[1], ['giant']); assert.deepEqual(plain(fight(els[0] + '-1', els[0] + '-' + top)[0]), { 1: { giant: true } }, 'the 1 that lies there wins too'); assert.deepEqual(plain(fight(els[0] + '-' + (top - 1), els[0] + '-1')[0]).giant, undefined);
  const V = world(id); els.forEach((e, i) => { const [, g] = fight(beats(e) + '-3', e + '-2', V); assert.deepEqual(g, i === 3 ? ['elements'] : [], e); }); assert.equal(got(world(id), {}, { over: false, memo: { 0: { giant: true, double: els } }, players: [ME, ME] }).length, 0, 'two people can arrange it');
  assert.deepEqual(plain(fight(beats(els[0]) + '-5', els[0] + '-2')[0]), {}, 'double power that loses');
});

test('Treasures of Time: the highest of three eras, and a win with the wild one', () => {
  const id = 'treasures-of-time', E = require('vm').runInContext('TreasureRules', world(id).box), top = plain(E.ERAS).map(e => e + '-' + E.top({ seats: 2 })), at = (mine, more) => got(world(id), { seats: 2, wild: null, won: [mine, []] }, more), mid = { over: false, winners: [] };
  assert.deepEqual(at(top.slice(0, 3), mid), ['crowns']); assert.deepEqual(at(top.slice(1, 3).concat('wild'), mid), []); assert.deepEqual(at(top, { over: false, winners: [], players: [ME, ME] }), []); assert.deepEqual(at(['wild']), ['wild']); assert.deepEqual([at(['wild'], { winners: [1] }), at(['wild'], { winners: [0, 1] }), at(['wild'], { players: [ME, CASUAL] }), at([])], [[], [], [], []]);
});

test('Zombie Force 2: no Leader lost in a match, a bridge beyond a bridge both ways, the high command 3 to 0', () => {
  const id = 'zombie-force-2', at = (more, x = { over: false, winners: [], players: [ME, SKILLED, SKILLED] }) => got(world(id), Object.assign({ seats: 3, phase: 'scored', places: [0, 1, 2], wins: [1, 0, 0], bridges: { red: {}, black: {} } }, more), x), by = { by: 0 };
  assert.deepEqual(at({}), ['no-leader-lost']); assert.deepEqual([at({ bridges: { red: { 0: { by: 1 } }, black: {} } }), at({ places: [1, 0, 2] }), at({ phase: 'play' }), at({}, { over: false, winners: [], players: [ME, CASUAL, CASUAL] })], [[], [], [], []]);
  const over = (red, black) => at({ phase: 'play', bridges: { red, black } }); assert.deepEqual(over({ 2: by, 1: by }, { 1: by, 2: by }), ['too-far']); assert.deepEqual([over({ 2: by, 1: by }, { 1: by }), over({ 2: { by: 1 }, 1: by }, { 1: by, 2: by }), over({ 1: by }, { 2: by })], [[], [], []]); assert.deepEqual(at({ seats: 2, phase: 'play', bridges: { red: { 1: by }, black: { 1: by } } }), [], 'two players: there is no base beyond');
  const end = (wins, level) => at({ phase: 'over', wins, bridges: { red: { 0: { by: 1 } }, black: {} } }, { over: true, winners: [0], level, players: [ME, SKILLED, SKILLED] }); assert.deepEqual(end([3, 0, 0], 'command'), ['whitewash']); assert.deepEqual([end([3, 1, 0], 'command'), end([3, 0, 0], 'twins'), end([3, 0, 0])], [[], [], []]);
});

test('Mountaineering: fast, in one breath and sure-footed, over whole climbs', () => {
  const id = 'mountaineering', E = require('vm').runInContext('Climb', world(id).box), map = E.map({ mountain: 'kilimanjaro' }), camp = n => map.findIndex(p => p.camp === n), at = (turns, mine, more, s = {}) => got(world(id), Object.assign({ mountain: 'kilimanjaro', turns: [turns, 9] }, s), Object.assign({ memo: { 0: mine } }, more)), fell = { fell: true };
  assert.deepEqual(at(8, fell), ['speed']); assert.deepEqual(at(9, {}), ['sure-footed']); assert.deepEqual(at(9, { breath: true }, { over: false, winners: [] }), ['one-breath']); assert.deepEqual([at(9, fell), at(5, {}, { winners: [1] }), at(5, {}, { players: [ME, CASUAL] }), at(5, {}, {}, { goal: camp('Shira Camp') }), at(9, {}, { memo: { late: true } })], [[], [], [], [], []]);
  let breaths = 0, falls = 0; assert.ok(camp('Shira Camp') > 0 && camp('Barafu Camp') > camp('Shira Camp'));
  for (let seed = 1; seed <= 60; seed++) {          // (always on, never back to camp)
    const { TL, G } = world(id), memo = {}; let s = TL.newGame(G, { seats: 2, seed, players: [ME, SKILLED] }), from = 0, mine = [false, false], fallen = [false, false];
    for (let n = 0; n < 400 && s.winner === null; n++) { const seat = s.turn; if (!s.steps) from = E.at(s, seat); const r = TL.apply(G, s, seat, { move: 'climb' }); assert.ok(r.ok, r.error); const was = s; s = r.state; TL.achievements.watch(id, memo, s, was, { move: 'climb', seat }); if (from <= camp('Shira Camp') && s.last.to >= camp('Barafu Camp')) mine[seat] = true; if (s.last.fell !== undefined) fallen[seat] = true; }
    [0, 1].forEach(i => { assert.equal(!!memo[i].breath, mine[i]); assert.equal(!!memo[i].fell, fallen[i]); breaths += mine[i]; falls += fallen[i]; });
  }
  assert.ok(breaths > 3 && falls > 3, breaths + ' ' + falls);
});

test('OMG Babies! and Thrift Shop: a win on Skilled or harder is gold, on Master platinum too, and the gold of before gives both', () => {
  const baby = (level, peak = 20, n = 3, winners = [0]) => got(world('omg-babies'), { g: { players: [{ peak, babies: Array(n) }, { peak: 9, babies: [] }] } }, { players: [ME, bot(level)], winners });
  assert.deepEqual(baby('skilled'), ['win']); assert.deepEqual(baby('master'), ['win', 'hard']); assert.deepEqual(baby('casual'), []); assert.deepEqual(baby('master', 20, 3, [0, 1]), []); assert.deepEqual(baby('casual', 30), ['joy-30']); assert.deepEqual(baby('casual', 29, 2), []); assert.deepEqual(baby('skilled', 20, 2), ['win', 'two-babies']);
  const shop = (botSpeed, likes, W = world('thrift-shop')) => got(W, { g: { phase: 'over', cfg: { botSpeed }, players: likes.map((n, i) => ({ human: !i, likes: [n] })) } }, { over: false, winners: [] }); assert.deepEqual(shop('skilled', [9, 5, 7]), ['win']); assert.deepEqual(shop('fast', [9, 5, 7]), ['win', 'hard']); assert.deepEqual([shop('casual', [9, 5]), shop('master', [9, 9]), shop('master', [5, 9])], [[], [], []]);
  for (const id of ['omg-babies', 'thrift-shop']) { const W = world(id); W.TL.store(id).set('medal:hard', 5); assert.deepEqual(plain(W.TL.achievements.before(id).map(r => r.goal.id)), ['win']); assert.equal(W.TL.achievements.tier(id), 'gold'); }
});

test('Thrift Shop: second place where second wins, and an Invite of every kind, by the real scoring', () => {
  const id = 'thrift-shop', W = world(id), run = n => require('vm').runInContext(n, W.box), E = run('Engine'), SH = run('SHEET'), all = plain(SH.invites), kinds = new Set(all.map(i => i.category)); assert.equal(kinds.size, 7);
  const text = W.TL.achievements.list(id).find(g => g.id === 'butterfly').text; for (const k of kinds) assert.ok(text.includes(k), k);
  const scored = (V, name, values, people = 1, n = values.length) => { const r = E.scoreInvite(name, values.map(v => Object.fromEntries(plain(E.IMPS).map(k => [k, v])))); return got(V, { g: { n, phase: 'reveal', cfg: { botSpeed: 'casual' }, players: values.map((_, i) => ({ human: i < people, likes: [] })), results: { players: values.map((_, i) => ({ byInvite: [{ name, likes: r.likes[i] }] })) } } }, { over: false, winners: [] }); };
  const second = all.filter(i => i.shape === 'Second place wins').map(i => i.name); assert.equal(second.length, 4); for (const name of second) { assert.ok(scored(world(id), name, [5, 8, 2, 1]).includes('bridesmaid'), name); assert.deepEqual([scored(world(id), name, [8, 5, 2, 1]), scored(world(id), name, [4, 8, 5, 1])], [[], []]); assert.ok(scored(world(id), name, [4, 8]).includes('bridesmaid'), 'two players'); }
  assert.ok(!scored(world(id), 'Prom', [5, 8, 2, 1]).includes('bridesmaid')); assert.deepEqual(scored(world(id), second[0], [5, 8], 2), [], 'people only');
  const V = world(id), best = [...kinds].map(k => all.find(i => i.category === k && !second.includes(i.name) && i.shape !== 'Subtract').name); best.slice(0, 6).forEach(n => assert.deepEqual(scored(V, n, [9, 2, 1]), [], n)); scored(V, best[0], [9, 2, 1]); assert.equal(V.TL.achievements.list(id).find(g => g.id === 'butterfly').has, 6); assert.deepEqual(scored(V, best[6], [9, 2, 1]), ['butterfly']);
});

test('Kingslayer: the crown by the card, and a win without ever wearing it', () => {
  const id = 'kingslayer', W = world(id), E = require('vm').runInContext('Engine', W.box), B = require('vm').runInContext('Bots', W.box), A = W.TL.achievements, five = [ME, SKILLED, SKILLED, SKILLED, SKILLED], end = (memo, more) => got(world(id), { g: { phase: 'over', winners: [0] } }, Object.assign({ over: false, winners: [], players: five, memo }, more));
  assert.deepEqual(end({}), ['no-crown']); assert.deepEqual([end({ 0: { crown: true } }), end({ late: true }), end({}, { players: [ME, CASUAL] }), end({ 0: { slayer: true } }, { options: { rules: { winCoins: 4 } } })], [[], [], [], []]); assert.deepEqual(end({ 0: { crown: true, slayer: true } }), ['kingslayer']);
  // whole games between computers, against what the rules say happened
  let took = 0, rounds = 0; for (let seed = 1; seed <= 25; seed++) {
    const g = E.newGame({ humans: [], houses: 5, level: 'skilled', seed }), memo = {}, crowned = new Set([g.sov]), by = new Set();
    for (let n = 0; n < 20000 && g.phase !== 'over'; n++) { const was = plain({ g: { last: g.last && { round: g.last.round }, sov: g.sov, houses: g.houses.map(h => ({ hand: h.hand })) } }), before = g.last; assert.ok(B.step(g)); A.watch(id, memo, { g }, was, {}); crowned.add(g.sov); if (g.last !== before) { rounds++; if (g.last.events.some(e => e.endsWith('the Kingslayer takes the throne.'))) by.add(g.sov); } }
    for (let i = 0; i < 5; i++) { assert.equal(!!(memo[i] || {}).crown, crowned.has(i)); if (by.has(i)) { took++; assert.ok(memo[i].slayer); } }
  }
  assert.ok(took > 3 && rounds > 100, took + ' ' + rounds);
});

test('Stackjack: out of a bust and first all the same, and the last round on 21', () => {
  const id = 'stackjack', at = (g, memo = {}, players = [ME, SKILLED]) => got(world(id), { g: Object.assign({ round: 4, phase: 'results', winner: null, result: { rows: [{ p: 0, place: 1, total: 21 }, { p: 1, place: 2, total: 19 }] } }, g) }, { over: false, winners: [], memo, players });
  assert.deepEqual(at({}, { 0: { escaped: 4 } }), ['getaway']); assert.deepEqual([at({}), at({}, { 0: { escaped: 3 } }), at({}, { 1: { escaped: 4 } }), at({}, { 0: { escaped: 4 } }, [ME, ME]), at({ result: { rows: [{ p: 0, place: 2, total: 17 }] } }, { 0: { escaped: 4 } })], [[], [], [], [], []]);
  assert.deepEqual(at({ phase: 'over', winner: 0 }), ['blackjack']); assert.deepEqual([at({ phase: 'over', winner: 1 }), at({ phase: 'over', winner: 0, result: { rows: [{ p: 0, place: 1, total: 20 }] } })], [[], []]);
  const { TL } = world(id), note = (k, a, kind = 'window') => plain(TL.achievements.watch(id, {}, {}, { g: { round: 2, pending: { kind, who: 1 } } }, { move: 'answer', args: { id: a } })); for (const a of ['getaway-car', 'holdout', 'fall-guy']) assert.deepEqual(note(1, a), { 1: { escaped: 2 } }); assert.deepEqual([note(1, 'decline'), note(1, 'bribe'), note(1, 'holdout', 'card')], [{}, {}, {}]);
});

test('Memorize Pi: 50 and 100 digits in one Gauntlet, also from before', () => {
  const id = 'memorize-pi', W = world(id), play = (V, n, end) => { let s = V.TL.newGame(V.G, { seats: 1, seed: 1, players: [ME], options: { mode: 'gauntlet' } }); const E = require('vm').runInContext('Engine', V.box), g = s.s; for (let i = 0; i < n; i++) E.move(g, 'flip'); if (end) assert.ok(!E.move(g, end)); return got(V, s, { over: false, winners: [], players: [ME] }); };
  assert.deepEqual(play(world(id), 50, 'stop'), ['run-50']); assert.deepEqual([play(world(id), 50, 'miss'), play(world(id), 60), play(world(id), 49, 'stop')], [[], [], []]); assert.deepEqual(play(world(id), 51, 'miss'), ['run-50']); assert.deepEqual(play(world(id), 100, 'finish'), ['run-50', 'run-100']); assert.deepEqual(play(world(id), 100, 'miss'), ['run-50'], 'the last one was wrong');
  W.TL.store(id).setJSON('look-progress', { rows: [], best: 64 }); assert.deepEqual(plain(W.TL.achievements.before(id).map(r => r.goal.id)), ['run-50']);
});
