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
    tapped([...p.d.querySelectorAll('.is-front .t-button')].find(b => b.textContent === 'Achievements')); assert.match(p.d.querySelector('.sh-card').textContent, /Achievements.*Gold.*Beat the game.*Coming later.*Platinum.*Extras/s); tapped(p.d.querySelector('.sh-card [data-a=ok]'));
    A.define('blockzilla', [goal('a', 'gold', () => true), goal('p', 'platinum', () => false)]);
    p.w.APP.newGame([{ kind: 'human', name: 'You' }, { kind: 'human', name: 'Two' }], {}); await later(300);          // (two people at one screen: it counts for this profile)
    for (let i = 0; i < 60 && !p.d.querySelector('.tl-note'); i++) { const s = p.w.APP.state, a = p.w.TL.active(p.w.GAME, s)[0]; p.w.APP.table.t.play(p.w.TL.legalMoves(p.w.GAME, s, a)[0], a); await later(100); }
    assert.match(p.d.querySelector('.tl-note').textContent, /Gold achievement\s*a/); assert.equal(p.d.querySelector('.tl-boxed'), null, 'the box waits for the end of the game'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
