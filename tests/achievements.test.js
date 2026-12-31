// Achievements (engine/achievements.js, medals.js), the box (box.js) and what the library shows of them.
// The pages run in jsdom, and are skipped without it (TL_NODE_DEPS=<folder with node_modules>).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const { ROOT, read } = require('./helpers');
const { GAMES, world, page, skip, later } = require('./pages');

const plain = x => JSON.parse(JSON.stringify(x)), G = 'one-more';
const goal = (id, tier, when, more) => Object.assign({ id, tier, title: id, text: 'Do ' + id, when }, more);
const x = (seats, more) => Object.assign({ seats, over: false, winners: [] }, more);

test('until a game has its own, it has one gold and one platinum, and nobody can reach them', () => {
  const { TL } = world(), A = TL.achievements;
  for (const id of GAMES) if (!fs.existsSync(path.join(ROOT, 'games', id, 'achievements.js'))) assert.deepEqual(plain(A.list(id).map(g => [g.tier, g.title, g.soon, g.got])), [['gold', 'Beat the game', true, 0], ['platinum', 'Extras', true, 0]], id);
  assert.deepEqual(plain(A.check(G, {}, x([0], { over: true, winners: [0] }))), []); assert.equal(A.earn(G, 'soon-gold'), null); assert.equal(A.tier(G), ''); assert.equal(A.any(G), false);
});

test('reached once and kept: the box turns gold with every gold one, platinum with both; a goal added later takes nothing back', () => {
  const { TL, box } = world(), A = TL.achievements;
  const set = [goal('a', 'gold', s => s.n > 0), goal('b', 'gold', (s, q) => q.won), goal('p', 'platinum', s => s.n > 5)];
  A.define(G, set);
  assert.deepEqual(plain(A.check(G, { n: 1 }, x([0]))), [{ goal: { id: 'a', tier: 'gold', title: 'a', text: 'Do a' }, tier: '' }]); assert.deepEqual(plain(A.check(G, { n: 1 }, x([0]))), [], 'once');
  assert.equal(plain(A.check(G, { n: 9 }, x([0])))[0].tier, '', 'platinum without gold: the box waits'); assert.equal(A.tier(G), '');
  assert.equal(plain(A.check(G, { n: 1 }, x([0], { over: true, winners: [0] })))[0].tier, 'platinum'); assert.equal(A.tier(G), 'platinum');
  A.define(G, set.concat(goal('c', 'gold', () => false))); assert.equal(A.tier(G), 'platinum'); assert.deepEqual(plain(A.count(G, 'gold')), { got: 2, all: 3 });
  assert.equal(box.localStorage.getItem('tl2-one-more-medal:a') > 0, true, 'an entry for each, so syncing two devices loses none');
});

test('who gets it: the profile playing, whoever at this screen reaches it; nobody who only watches; a goal that breaks stops nothing', () => {
  const { TL } = world(), A = TL.achievements; const was = console.error; console.error = () => {};
  try {
    A.define(G, [goal('a', 'gold', () => true), goal('w', 'gold', (s, q) => q.won), goal('bad', 'platinum', () => { throw new Error('oops'); }), goal('q', 'platinum', (s, q) => q.seat === 1)]);
    assert.deepEqual(plain(A.check(G, {}, x([]))), [], 'somebody who watches gets none'); assert.deepEqual(plain(A.check(G, {}, x([0, 2], { over: true, winners: [1] })).map(r => r.goal.id)), ['a'], 'the computer won'); assert.deepEqual(plain(A.check(G, {}, x([0, 1], { over: true, winners: [1] })).map(r => r.goal.id)), ['w', 'q'], 'the second person did it');
  } finally { console.error = was; }
  for (const [bad, why] of [[[goal('a', 'silver', () => true)], /gold or platinum/], [[goal('a', 'gold')], /when, or soon/], [[goal('a', 'gold', () => 1)], /no platinum/], [[goal('A b', 'gold', () => 1)], /achievement id/]]) assert.throws(() => A.define('x', bad), why);
});

test('the goals over every game: kept when a game is added; a profile has its own, and deleting it takes them', () => {
  const { TL, box } = world(), A = TL.achievements;
  for (const id of ['g1', 'g2', 'g3']) { A.define(id, [goal('a', 'gold', () => true), goal('p', 'platinum', () => false)]); if (id !== 'g3') A.earn(id, 'a'); }
  assert.deepEqual(plain(A.library(['g1', 'g3']).map(q => [q.tier, q.got, q.all, !!q.done])), [['gold', 1, 2, false], ['platinum', 0, 2, false]]);
  assert.equal(A.library(['g1', 'g2'])[0].fresh, true); const more = A.library(['g1', 'g2', 'g3'])[0]; assert.ok(more.done && !more.fresh && more.got === 2);
  const id = TL.profiles.add('Emily').id; TL.profiles.use(id); assert.equal(A.library(['g1', 'g2'])[0].done, 0);
  TL.profiles.use('main'); assert.ok(TL.profiles.remove('main', ['g1', 'g2'])); assert.equal(box.localStorage.getItem('tl2-library-medals:gold'), null);
});

test('Reset game data has them as a part of their own, once there are any', () => {
  const { TL, G: game } = world('blockzilla'), ids = () => plain(TL.saves.parts(game).map(p => p.id));
  assert.ok(!ids().includes('achievements')); TL.achievements.define(game.id, [goal('a', 'gold', () => true), goal('p', 'platinum', () => false)]); TL.achievements.earn(game.id, 'a'); assert.ok(ids().includes('achievements'));
});

test('the games write nothing of it themselves, and the library loads what a game lists', () => {
  const shelf = read('index.html');
  for (const id of GAMES) { const f = `games/${id}/achievements.js`; if (fs.existsSync(path.join(ROOT, f))) { assert.ok(shelf.includes(`<script src="${f}"></script>`), f + ' in index.html'); assert.match(read(`games/${id}/index.html`), /src="achievements\.js"[^]*src="game\.js"/, id); } }
  const x = vm.runInNewContext('const COVERS = {};' + /<script id="data">([^]*?)<\/script>/.exec(shelf)[1] + /<script id="box-art">([^]*?)<\/script>/.exec(shelf)[1] + ';({ LIBRARY, BOX_ART })'), drawn = g => (g.art ? x.BOX_ART[g.art]() : require('../tools/covers.js').svgOf(g.id));
  for (const g of x.LIBRARY.games) {
    assert.match(drawn(g), /^\s*<svg /, g.id);
    const [r, gr, b] = [1, 3, 5].map(i => parseInt(g.accent.slice(i, i + 2), 16)), max = Math.max(r, gr, b), min = Math.min(r, gr, b), hue = max === min ? 0 : max === r ? 60 * ((gr - b) / (max - min)) : max === gr ? 60 * (2 + (b - r) / (max - min)) : 60 * (4 + (r - gr) / (max - min));
    assert.ok(max - min > 60 && !(hue > 38 && hue < 56), g.id + ': no box starts out looking gold or silver (' + g.accent + ')');
  }
});

test('in a game: Achievements on the main menu, then a note for one reached in the middle of it', { skip }, async () => {
  const p = await page('blockzilla', {});
  try {
    const A = p.w.TL.achievements, tapped = e => e.dispatchEvent(new p.w.MouseEvent('click', { bubbles: true, cancelable: true }));
    tapped([...p.d.querySelectorAll('.is-front .t-button')].find(b => b.textContent === 'Achievements')); assert.match(p.d.querySelector('.sh-card').textContent, /Achievements.*Gold.*Biggest block in town.*Platinum.*Extras.*Coming later/s); tapped(p.d.querySelector('.sh-card [data-a=ok]'));
    A.define('blockzilla', [goal('a', 'gold', () => true), goal('p', 'platinum', () => false)]);
    p.w.APP.newGame([{ kind: 'human', name: 'You' }, { kind: 'human', name: 'Two' }], {}); await later(300);          // (two people at one screen: it counts for this profile)
    for (let i = 0; i < 60 && !p.d.querySelector('.tl-note'); i++) { const s = p.w.APP.state, a = p.w.TL.active(p.w.GAME, s)[0]; p.w.APP.table.t.play(p.w.TL.legalMoves(p.w.GAME, s, a)[0], a); await later(100); }
    assert.match(p.d.querySelector('.tl-note').textContent, /Gold achievement\s*a/); assert.equal(p.d.querySelector('.tl-boxed'), null, 'the box waits for the end of the game'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

// ---- what the games' own ask for (games/<id>/achievements.js): each on a state made for it ----
const HARD = { kind: 'bot', level: 'hard' }, EASY = { kind: 'bot', level: 'easy' }, ME = { kind: 'human' };
// the achievements reached by whoever sits in seat 0 at this end of a game
const reached = (TL, id, state, more) => plain(TL.achievements.check(id, state, x([0], more)).map(r => r.goal.id));

test('beatHard: you won, a Hard computer played, and none of them shares the win', () => {
  const { TL } = world(), b = TL.achievements.beatHard, at = (winners, players, seat = 0) => b({ seat, winners, players });
  assert.equal(at([0], [ME, HARD]), true); assert.equal(at([0], [ME, EASY, HARD]), true); assert.equal(at([1], [ME, ME, HARD], 1), true, 'the second person at this screen');
  assert.equal(at([0], [ME, EASY]), false); assert.equal(at([0], [ME, ME]), false, 'people only'); assert.equal(at([1], [ME, HARD]), false); assert.equal(at([0, 1], [ME, HARD]), false, 'a shared win'); assert.equal(at([0, 1], [ME, ME, HARD]), true, 'shared by two people');
  assert.equal(b({ seat: 0, players: [ME] }, { winners: [0], hard: [2] }), true);
});

test('one win against Hard is gold: the games whose end is the engine\'s', () => {
  for (const id of ['blockzilla', 'flip-wizard', 'gladiators', 'mountaineering', 'omg-babies', 'one-more', 'treasures-of-time', 'zombie-force-2']) {
    const end = (winners, them, over = true) => { const { TL } = world(id); return [reached(TL, id, {}, { over, winners, players: [ME, them] }), TL.achievements.tier(id)]; };
    assert.deepEqual(end([0], HARD), [['hard'], 'gold'], id); for (const no of [end([0], EASY), end([1], HARD), end([], HARD, false)]) assert.deepEqual(no, [[], ''], id);
  }
});

test('one win against Hard is gold: the games that end in their own rules', () => {
  const each = (id, cases) => { for (const [want, state, more] of cases) { const { TL } = world(id); assert.deepEqual(reached(TL, id, state, more), want ? ['hard'] : [], id + ' ' + JSON.stringify(state)); } };
  const table = { players: [ME, EASY, { kind: 'bot', level: 'medium' }, HARD] };
  each('stackjack', [[1, { g: { phase: 'over', winner: 0 } }, table], [0, { g: { phase: 'over', winner: 3 } }, table], [0, { g: { phase: 'results', winner: null } }, table], [0, { g: { phase: 'over', winner: 0 } }, { players: [ME, ME, ME, { kind: 'bot', level: 'medium' }] }]]);
  const houses = { players: [ME, HARD, HARD, HARD] };
  each('kingslayer', [[1, { g: { phase: 'over', winners: [0] } }, houses], [0, { g: { phase: 'over', winners: [0, 2] } }, houses], [0, { g: { phase: 'name', winners: null } }, houses], [0, { g: { phase: 'over', winners: [0] } }, Object.assign({ options: { rules: { winCoins: 4 } } }, houses)], [0, { g: { phase: 'over', winners: [0] } }, { players: [ME, { kind: 'bot', level: 'normal' }] }]]);
  const war = (level, winner, mode = 'ai', step = 'over') => ({ mode, level, human: 1, g: { step, winner } });
  each('this-means-war', [[1, war('hard', 1), { players: [ME] }], [0, war('hard', 0), { players: [ME] }], [0, war('hard', -1), { players: [ME] }], [0, war('medium', 1), { players: [ME] }], [0, war(undefined, 1), { players: [ME] }], [0, war(undefined, 1, 'pass'), { players: [ME, ME] }]]);
  const shop = (botSpeed, likes, phase = 'over') => ({ g: { phase, cfg: { botSpeed }, players: likes.map((n, i) => ({ human: !i, likes: [n] })) } });
  each('thrift-shop', [[1, shop('fast', [9, 5, 7]), {}], [0, shop('fast', [7, 5, 7]), {}], [0, shop('fast', [5, 9, 7]), {}], [0, shop('normal', [9, 5, 7]), {}], [0, shop('fast', [9, 5, 7], 'reveal'), {}]]);
});

test('Dig Dig BOOM!: one game won against the three opponents, not the two-player game', () => {
  const id = 'dig-dig-boom', at = (mode, result) => reached(world(id).TL, id, { mode, m: { result } });
  assert.deepEqual(at('match', { human: true }), ['crown']); assert.deepEqual([at('match', { human: false }), at('match', null), at('duel', { duel: true, winner: 'p1' })], [[], [], []]);
});

test('Mini Roll & Writes: Hard beaten in each of the five games', () => {
  const id = 'mini-roll-writes', { TL, box } = world(id), won = (kind, more) => reached(TL, id, { g: Object.assign({ kind, vs: 'cpu', level: 'hard', phase: 'gameover', winner: 0 }, more) }), three = (...f) => ({ winner: null, players: f.map(n => ({ flames: n, out: n < 0 })) });
  for (const no of [won('darts', { level: 'normal' }), won('darts', { winner: 1 }), won('darts', { vs: 'pass' }), won('darts', { phase: 'play', winner: null }), won('survivor', three(6, 7, -1)), won('survivor', three(6, 6, 4)), won('survivor', three(-1, -1, -1)), won('survivor', Object.assign(three(9, 4, 4), { phase: 'roll' }))]) assert.deepEqual(no, []);
  assert.deepEqual(['darts', 'ship', 'lie', 'tp'].map(k => won(k, k === 'ship' ? { phase: 'matchover' } : {})[0]), ['hard-darts', 'hard-ship', 'hard-lie', 'hard-tp']); assert.equal(TL.achievements.tier(id), '');
  assert.deepEqual(won('survivor', three(6, 4, -1)), ['hard-survivor']); assert.equal(TL.achievements.tier(id), 'gold');
  for (const g of plain(TL.achievements.list(id)).filter(g => !g.soon)) assert.ok(g.text.includes(vm.runInContext('GAME_DATA.games', box)[g.id.slice(5)].title), g.text);
});

test('Torn Treasure: a gold for each opponent of the campaign, and the box turns gold with the fifth', () => {
  const id = 'fossil-frenzy', { TL, box } = world(id), A = TL.achievements, levels = plain(vm.runInContext('GAME_DATA.campaign.levels', box).map(l => l.id)), beaten = [];
  assert.deepEqual(plain(A.list(id).filter(g => g.tier === 'gold').map(g => g.id)), levels.map(l => 'beat-' + l)); assert.deepEqual(reached(TL, id, {}, { over: true, winners: [0], progress: null }), [], 'Pass & Play');
  levels.forEach((l, i) => { beaten.push(l); assert.deepEqual(plain(A.check(id, {}, x([0], { over: true, winners: [0], progress: { beaten } })).map(r => [r.goal.id, r.tier])), [['beat-' + l, i === 4 ? 'gold' : '']]); });
});

test('Pokémon Roll!: the gym leaders, the Elite Four and the last opponent, whoever that is', () => {
  const id = 'pokemon-roll', { TL } = world(id), at = (done, phase = 'result') => reached(TL, id, { g: { phase, done } });
  assert.deepEqual(at({}), []); assert.deepEqual(at({ L1: true, B1: true }), ['beat-b1']); assert.deepEqual(at({ B1: true, B2: true, B3: true, B4: true, B5: true, B6: true, B7: true, B8: true, E2: true }).length, 7);
  assert.equal(TL.achievements.tier(id), ''); assert.deepEqual(at({ E4: true }), ['beat-e4']); assert.deepEqual(at({ E4: true, F3: true }, 'won'), ['champion']); assert.equal(TL.achievements.tier(id), 'gold');
});

test('Advanced Counting: every level has one, gold up to 30 cards, platinum from 36; practice does not count', () => {
  const id = 'advanced-counting', { TL, box } = world(id), A = TL.achievements, E = vm.runInContext('Engine', box), done = (levelIndex, practice = false, phase = 'done') => ({ r: { levelIndex, practice, phase } }), goals = A.list(id);
  assert.deepEqual(goals.map(g => [g.id, g.tier, g.title, g.text].join('|')), E.levels.map(l => [`level-${l.id.toLowerCase()}`, l.count <= 30 ? 'gold' : 'platinum', 'Count to ' + l.count, `Finish level ${l.id}, the ${l.rows}×${l.cols} grid.`].join('|')), 'the words match the levels');
  assert.deepEqual(reached(TL, id, done(0, false, 'recall')), []); assert.deepEqual(reached(TL, id, done(12, true)), []); assert.deepEqual(reached(TL, id, done(0)), ['level-a']); assert.equal(reached(TL, id, done(7)).length, 7); assert.equal(A.tier(id), 'gold');
  assert.equal(reached(TL, id, done(12)).length, 5); assert.equal(A.tier(id), 'platinum');
});

test('Memorize Pi: all ten rows', () => {
  const id = 'memorize-pi', { TL } = world(id), at = (rows, phase) => reached(TL, id, { s: { phase, progress: { rows } } });
  assert.deepEqual(at(Array(10).fill(1).fill(0, 9), 'cleared'), []); assert.deepEqual(at(Array(10).fill(1), 'cleared'), ['all-rows']);
});

test('what was reached before there were achievements counts, once, from what the device kept', () => {
  const kept = { 'fossil-frenzy': ['campaign', { beaten: ['beginner', 'novice'] }, ['beat-beginner', 'beat-novice']], 'pokemon-roll': ['look-scores', { 5: { B1: 3, B2: 9, game: 40, E4: 38, F2: 40 } }, ['beat-b1', 'beat-b2', 'beat-e4', 'champion']],
    'advanced-counting': ['look-records', { highest: 'C', levels: { C: { mistakes: 1, timeMs: 9000 } } }, ['level-a', 'level-b', 'level-c']], 'memorize-pi': ['look-progress', { rows: Array(10).fill(1), best: 12 }, ['all-rows']], 'dig-dig-boom': ['look-ddb.bestgame.v1', { v: 1, score: 9, won: true }, ['crown']] };
  for (const [id, [name, value, want]] of Object.entries(kept)) {
    assert.deepEqual(plain(world(id).TL.achievements.before(id)), [], id + ': a new player'); const { TL } = world(id); TL.store(id).setJSON(name, value);
    assert.deepEqual(plain(TL.achievements.before(id).map(r => r.goal.id)), want, id); assert.deepEqual(plain(TL.achievements.before(id)), [], id);
  }
});

test('on the main menu: what was reached before says so there', { skip }, async () => {
  const p = await page('fossil-frenzy', { 'tl2-fossil-frenzy-campaign': JSON.stringify({ beaten: ['beginner'] }) });
  try { for (let i = 0; i < 40 && !p.d.querySelector('.tl-note'); i++) await later(100); assert.match(p.d.querySelector('.tl-note').textContent, /Gold achievement\s*Beat Pip/); assert.deepEqual(p.errors, []); } finally { p.close(); }
});

test('a win in a game that ends in its own rules: nothing is said before the table has said it', { skip }, async () => {
  const p = await page('this-means-war', {});
  try {
    const A = p.w.TL.achievements, el = p.d.createElement('div'); p.d.body.appendChild(el); let at = 'table'; const M = p.w.TL.medals.create(el, { game: p.w.GAME, where: () => at, busy: () => false, room() {} });
    const got = A.check('this-means-war', { mode: 'ai', level: 'hard', human: 1, g: { step: 'over', winner: 1 } }, { seats: [0], winners: [], players: [{ kind: 'human' }] }); assert.equal(got[0].goal.end, true); assert.equal(got[0].tier, 'gold');
    M.add(got); await later(1500); assert.equal(el.querySelector('.tl-note, .tl-strip, .tl-boxed'), null); at = 'end'; await later(3500); assert.match(el.querySelector('.tl-strip').textContent, /War hero/); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
