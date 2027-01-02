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

test('reached once and kept: the box turns gold with every gold one, platinum with both; a goal added later takes its colour back until that is reached too (Patrick)', () => {
  const { TL, box } = world(), A = TL.achievements;
  const set = [goal('a', 'gold', s => s.n > 0), goal('b', 'gold', (s, q) => q.won), goal('p', 'platinum', s => s.n > 5)];
  A.define(G, set);
  assert.deepEqual(plain(A.check(G, { n: 1 }, x([0]))), [{ goal: { id: 'a', tier: 'gold', title: 'a', text: 'Do a' }, tier: '' }]); assert.deepEqual(plain(A.check(G, { n: 1 }, x([0]))), [], 'once');
  assert.equal(plain(A.check(G, { n: 9 }, x([0])))[0].tier, '', 'platinum without gold: the box waits'); assert.equal(A.tier(G), '');
  assert.equal(plain(A.check(G, { n: 1 }, x([0], { over: true, winners: [0] })))[0].tier, 'platinum'); assert.equal(A.tier(G), 'platinum');
  const more = (...g) => A.define(G, set.concat(g)), all = () => A.list(G).filter(g => g.got).length;
  more(goal('c', 'gold', s => s.c)); assert.equal(A.tier(G), '', 'a new gold one: no colour at all, platinum needs gold'); assert.deepEqual(plain(A.count(G, 'gold')), { got: 2, all: 3 }); assert.equal(all(), 3, 'what was reached stays');
  assert.deepEqual(plain(A.check(G, { n: 1, c: 1 }, x([0])).map(r => [r.goal.id, r.tier])), [['c', 'platinum']], 'only the new one is needed, and the moment comes again');
  more(goal('c', 'gold', s => s.c), goal('d', 'platinum', s => s.d)); assert.equal(A.tier(G), 'gold', 'a new platinum one: gold again'); more(goal('d', 'platinum', s => s.d)); assert.equal(A.tier(G), 'gold');
  assert.equal(plain(A.check(G, { d: 1 }, x([0])))[0].tier, 'platinum');
  more(goal('e', 'gold', () => false)); assert.equal(A.tier(G), ''); more(); assert.equal(A.tier(G), 'platinum', 'a goal that is dropped again holds nothing up');
  // another device, or an older version, sends the colour it had: nothing reads it
  more(goal('e', 'gold', () => false)); for (const t of ['gold', 'platinum']) box.localStorage.setItem('tl2-one-more-medals:' + t, '1'); assert.equal(A.tier(G), ''); assert.equal([...Array(box.localStorage.length).keys()].map(i => box.localStorage.key(i)).filter(k => /medals:(gold|platinum)$/.test(k)).length, 2, 'and none is written');
  assert.equal(box.localStorage.getItem('tl2-one-more-medal:a') > 0, true, 'an entry for each, so syncing two devices loses none');
});

test('new content that takes a box\'s colour is told once: what was lost and what is left; never for a dropped goal, a reset or a save that is missing (Patrick)', () => {
  const W = world(), { TL, box } = W, A = TL.achievements, yes = () => true, a = goal('a', 'gold', yes), p = goal('p', 'platinum', yes), more = (...g) => A.define(G, [a, p].concat(g)), g = id => goal(id, 'gold', yes), q = id => goal(id, 'platinum', yes);
  const now = () => { const l = A.lost(G); return l && [l.was, l.now, l.left.map(x => x.id).join()].join('|'); }, tell = () => { const l = A.lost(G), r = now(); if (l) assert.equal(A.told(l), true); return r; };
  more(); assert.equal(now(), null, 'nothing yet'); more(g('b')); assert.equal(now(), null, 'it was never gold'); more();
  box.localStorage.setItem('tl2-one-more-medal:a', '5'); assert.equal(now(), null, 'gold from before this, and still all of it'); A.earn(G, 'p'); assert.equal(now(), null);
  more(q('q')); assert.equal(now(), 'platinum|gold|q'); assert.equal(now(), 'platinum|gold|q', 'until it is shown'); assert.equal(tell(), 'platinum|gold|q'); assert.equal(now(), null, 'once');
  more(q('q'), q('r')); assert.equal(now(), null, 'no platinum to lose any more'); more(q('q'), q('r'), g('b')); assert.equal(tell(), 'gold||b', 'now the gold'); assert.equal(now(), null);
  more(q('q'), q('r'), g('b'), g('c')); assert.equal(now(), null, 'no colour to lose'); A.earn(G, 'b'); assert.equal(now(), null, 'c was there already'); A.earn(G, 'c'); assert.equal(now(), null); assert.equal(A.tier(G), 'gold');
  more(q('q'), q('r'), g('b'), g('c'), g('d')); assert.equal(now(), 'gold||d', 'had again, lost again'); more(q('q'), q('r'), g('b')); assert.equal(now(), null, 'dropped goals'); more(q('q'), q('r'), g('b'), g('c'), g('d'));
  // another device: it has heard, or it has only part of the saves; then no room
  const dump = () => Object.fromEntries([...Array(box.localStorage.length).keys()].map(i => box.localStorage.key(i)).map(k => [k, box.localStorage.getItem(k)])), at = (saved, f) => { const w = world(null, saved); w.TL.achievements.define(G, [a, p, q('q'), q('r'), g('b'), g('c'), g('d')]); return f(w.TL.achievements, w); };
  const part = dump(); delete part['tl2-one-more-medal:b']; assert.equal(at(part, B => B.lost(G)), null, 'the rest is still to come'); assert.equal(at(dump(), B => B.lost(G).was), 'gold');
  at(dump(), (B, w) => { w.box.localStorage.setItem = () => { throw new Error('full'); }; assert.equal(B.told(B.lost(G)), false, 'not kept, so it is not shown over and over'); });
  assert.equal(tell(), 'gold||d'); assert.equal(at(dump(), B => B.lost(G)), null, 'a synced device is not told again');
  const emily = TL.profiles.add('Emily').id; TL.profiles.use(emily); assert.equal(now(), null); TL.profiles.use('main');
  A.earn(G, 'd'); TL.saves.reset({ id: G, title: 'One More…' }, ['achievements']); more(g('z')); assert.equal(at(dump(), B => B.lost(G)), null, 'a reset is no new content'); assert.equal([...Array(box.localStorage.length).keys()].some(i => /medals?:/.test(box.localStorage.key(i)) && !/reset/.test(box.localStorage.key(i))), false);
});

test('extra ones: no box and no goal of the library asks for them, so a game can get more of them at any time and no colour goes (Patrick, January 1, 2027)', () => {
  const { TL } = world(), A = TL.achievements, yes = () => true, set = [goal('a', 'gold', yes), goal('p', 'platinum', yes)], of = (s, seats = [0]) => plain(A.check(G, s, x(seats)).map(r => [r.goal.id, r.goal.tier, r.tier]));
  A.define(G, set); A.earn(G, 'a'); assert.equal(A.tier(G), 'gold'); A.earn(G, 'p'); assert.equal(A.tier(G), 'platinum');
  const more = set.concat(goal('e', 'extra', s => s.n > 0), goal('k', 'extra', undefined, { before: store => store.json('look-n') > 4 })); A.define(G, more);
  assert.equal(A.tier(G), 'platinum', 'a new extra one takes nothing'); assert.equal(A.lost(G), null, 'and there is nothing to tell'); assert.equal(A.library([G]).every(q => q.done), true);
  assert.deepEqual(of({ n: 1 }), [['e', 'extra', '']]); TL.store(G).setJSON('look-n', 5); assert.deepEqual(of({ n: 1 }, []), [], 'not for somebody who watches'); assert.deepEqual(of({ n: 1 }), [['k', 'extra', '']], 'only `before`: asked after every move too'); assert.deepEqual(of({ n: 1 }), []);
  assert.deepEqual(plain(A.count(G, 'extra')), { got: 2, all: 2 }); assert.equal(TL.store(G).json('medals:had-platinum').join(), 'a,p', 'not among what a colour was for'); assert.match(A.cards(A.list(G)), /Gold<small>Reward: gold game box<.*Midnight<small>Reward: Midnight game box<.*Extra<small>No reward<\/small><\/div><span>2 \/ 2/s);
  A.define(G, more.concat(goal('q', 'platinum', yes))); assert.deepEqual(plain(A.lost(G).left.map(g => g.id)), ['q']);
  // only extra ones: no box from them
  const B = world().TL.achievements; B.define(G, more); B.earn(G, 'e'); B.earn(G, 'k'); assert.equal(B.tier(G), ''); assert.throws(() => B.define('x', [goal('e', 'extra', yes)]), /no gold/);
});

test('the words of that note: one game, several, many', () => {
  const A = world().TL.achievements, l = (game, was, now, ...left) => ({ game, was, now, left: left.map(title => ({ title })) }), say = (...ls) => { const w = A.lostWords(ls, id => id); return w.title + ' / ' + w.text; };
  assert.equal(say(l('Boom!', 'gold', '', 'Best dressed')), 'New content in Boom! / You no longer have gold. Still to earn: Best dressed.'); assert.equal(say(l('A', 'platinum', 'gold', 'X', 'Y!')), 'New content in A / You no longer have Midnight, so the box is gold again. Still to earn: X and Y!'); assert.equal(say(l('A', 'platinum', '', 'X', 'Y', 'Z', 'W')), 'New content in A / You no longer have Midnight or gold. 4 new achievements to earn.');
  assert.equal(say(l('A', 'gold', '', 'X'), l('B', 'gold', '', 'X'), l('C', 'platinum', 'gold', 'X')), 'New content in 3 games / You no longer have gold in A and B, or Midnight in C. 3 new achievements to earn.');
  assert.match(say(...'ABCDEF'.split('').map(x => l(x, 'gold', '', 'X'))), /gold in A, B, C, D, E and F\. 6 new/, 'every box is named');
});

test('who gets it: the profile playing, whoever at this screen reaches it; nobody who only watches; a goal that breaks stops nothing', () => {
  const { TL } = world(), A = TL.achievements; const was = console.error; console.error = () => {};
  try {
    A.define(G, [goal('a', 'gold', () => true), goal('w', 'gold', (s, q) => q.won), goal('bad', 'platinum', () => { throw new Error('oops'); }), goal('q', 'platinum', (s, q) => q.seat === 1)]);
    assert.deepEqual(plain(A.check(G, {}, x([]))), [], 'somebody who watches gets none'); assert.deepEqual(plain(A.check(G, {}, x([0, 2], { over: true, winners: [1] })).map(r => r.goal.id)), ['a'], 'the computer won'); assert.deepEqual(plain(A.check(G, {}, x([0, 1], { over: true, winners: [1] })).map(r => r.goal.id)), ['w', 'q'], 'the second person did it');
  } finally { console.error = was; }
  for (const [bad, why] of [[[goal('a', 'silver', () => true)], /gold or platinum/], [[goal('a', 'gold')], /when, or soon/], [[goal('a', 'gold', () => 1)], /no platinum/], [[goal('A b', 'gold', () => 1)], /achievement id/]]) assert.throws(() => A.define('x', bad), why);
});

test('the goals over every game: every game\'s box as it is now; a profile has its own', () => {
  const { TL, box } = world(), A = TL.achievements;
  for (const id of ['g1', 'g2', 'g3']) { A.define(id, [goal('a', 'gold', () => true), goal('p', 'platinum', () => false)]); if (id !== 'g3') A.earn(id, 'a'); }
  const at = ids => plain(A.library(ids).map(q => [q.tier, q.got, q.all, q.done]));
  assert.deepEqual(at(['g1', 'g3']), [['gold', 1, 2, false], ['platinum', 0, 2, false]]); assert.deepEqual(at(['g1', 'g2'])[0], ['gold', 2, 2, true]); assert.deepEqual(at(['g1', 'g2', 'g3'])[0], ['gold', 2, 3, false], 'a game added, or finished'); assert.deepEqual(at([])[0], ['gold', 0, 0, false]);
  A.earn('g1', 'p'); A.earn('g3', 'p'); assert.deepEqual(at(['g1', 'g3'])[1], ['platinum', 1, 2, false], 'platinum without gold is no platinum box');
  A.define('g2', [goal('a', 'gold', () => true), goal('b', 'gold', () => true), goal('p', 'platinum', () => false)]); assert.equal(at(['g1', 'g2'])[0][3], false, 'a game that got another gold one'); A.earn('g2', 'b'); assert.equal(at(['g1', 'g2'])[0][3], true);
  TL.profiles.use(TL.profiles.add('Emily').id); assert.equal(at(['g1', 'g2'])[0][1], 0); assert.equal([...Array(box.localStorage.length).keys()].some(i => /medals:(gold|platinum)$/.test(box.localStorage.key(i))), false, 'no colour is kept');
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
    tapped([...p.d.querySelectorAll('.is-front .t-button')].find(b => b.textContent === 'Achievements')); assert.match(p.d.querySelector('.tla-page').textContent, /Achievements.*Gold.*Biggest block in town.*Midnight.*All over town.*0 of 4.*Extra.*Photo finish/s); assert.equal(p.d.querySelector('.tla-goal.new'), null); tapped(p.d.querySelector('.tla-page [data-a=ok]')); assert.equal(p.d.querySelector('.tla-page'), null);
    A.define('blockzilla', [goal('a', 'gold', () => true), goal('p', 'platinum', () => false)]);
    p.w.APP.newGame([{ kind: 'human', name: 'You' }, { kind: 'human', name: 'Two' }], {}); await later(300);          // (two people at one screen: it counts for this profile)
    for (let i = 0; i < 60 && !p.d.querySelector('.tl-note'); i++) { const s = p.w.APP.state, a = p.w.TL.active(p.w.GAME, s)[0]; p.w.APP.table.t.play(p.w.TL.legalMoves(p.w.GAME, s, a)[0], a); await later(100); }
    assert.match(p.d.querySelector('.tl-note').textContent, /Gold achievement\s*a/); assert.equal(p.d.querySelector('.tl-boxed'), null, 'the box waits for the end of the game');
    // a tap on it: the achievements at that one, the game as it was, and back to it (Patrick, January 1, 2027)
    const was = JSON.stringify(p.w.APP.state); tapped(p.d.querySelector('.tl-note button')); assert.equal(p.d.querySelector('.tl-note'), null); assert.deepEqual([...p.d.querySelectorAll('.tla-page .tla-goal.new')].map(g => g.dataset.goal), ['a']);
    await later(300); tapped(p.d.querySelector('.tla-page [data-a=ok]')); assert.equal(p.d.querySelector('.tla-page'), null); assert.equal(JSON.stringify(p.w.APP.state), was); const s = p.w.APP.state, a = p.w.TL.active(p.w.GAME, s)[0]; p.w.APP.table.t.play(p.w.TL.legalMoves(p.w.GAME, s, a)[0], a); await later(200); assert.notEqual(JSON.stringify(p.w.APP.state), was, 'and it goes on');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

// ---- what the games' own ask for (games/<id>/achievements.js): each on a state made for it ----
const HARD = { kind: 'bot', level: 'hard' }, EASY = { kind: 'bot', level: 'easy' }, ME = { kind: 'human' };
// the achievements reached by whoever sits in seat 0 at this end of a game
const reached = (TL, id, state, more) => plain(TL.achievements.check(id, state, x([0], more)).map(r => r.goal.id));

test('a collection over all games: different keys only, kept one by one so two devices add up, with how far along it is', () => {
  const W = world(), { TL, box } = W, A = TL.achievements, set = [goal('a', 'gold', () => false), { id: 'c', tier: 'platinum', title: 'c', text: 'c', of: 3, each: (s, q) => (q.won ? s.k : null), had: store => store.json('old') || [] }];
  A.define(G, set); const at = (k, winners = [0], seats = [0]) => plain(A.check(G, { k }, x(seats, { winners })).map(r => r.goal.id)), now = () => plain(A.list(G)[1]);
  assert.deepEqual([now().has, now().of], [0, 3]); assert.deepEqual(at('red'), []); assert.deepEqual(at('red'), []); assert.deepEqual(at('blue', [1]), [], 'not his win'); assert.deepEqual(at('blue', [0], []), [], 'somebody who watches'); assert.equal(now().has, 1); assert.match(A.cards(A.list(G)), /1 of 3/); assert.equal(A.counts(G), false);
  const dump = Object.fromEntries([...Array(box.localStorage.length).keys()].map(i => box.localStorage.key(i)).map(k => [k, box.localStorage.getItem(k)]));
  const B = world(null, { 'tl2-one-more-medals:in:c:blue': '5', 'tl2-one-more-medals:in:c:green': '6' }); B.TL.achievements.define(G, set); assert.deepEqual(plain(B.TL.achievements.catchUp([G])), [], 'two of three'); for (const k in dump) B.box.localStorage.setItem(k, dump[k]); assert.deepEqual(plain(B.TL.achievements.catchUp([G]).map(r => r.goal.id)), ['c'], 'the other device had the third');
  TL.store(G).setJSON('old', ['green', 'red']); assert.equal(now().has, 2, 'what was there before, once'); assert.deepEqual(at(['red', 'pink']), ['c'], 'several at once'); assert.doesNotMatch(A.cards(A.list(G)), / of 3/);
  TL.saves.reset({ id: G, title: 'One More…' }, ['achievements']); assert.deepEqual([...TL.store(G).keys('medal')], []); TL.profiles.use(TL.profiles.add('Emily').id); assert.equal(now().has, 0);
  assert.throws(() => A.define('x', [goal('c', 'gold', undefined, { of: 3 })]), /collection/);
});

test('ladder: one for each opponent, a later one counts for the earlier ones, and so does the last one beaten outside the campaign', () => {
  const at = (saved, more) => { const { TL } = world(null, saved), A = TL.achievements; A.define(G, [...A.ladder([['x', 'X'], ['y', 'Y'], ['z', 'Z']], { last: { id: 'hard', title: 'Top', text: 'Beat Z.', when: (s, q) => q.over && A.beatHard(q) } }), goal('p', 'platinum', () => false)]); return more ? reached(TL, G, {}, more) : plain(A.before(G).map(r => r.goal.id)); };
  const end = (beaten, them = EASY) => at({}, { over: true, winners: [0], players: [ME, them], progress: beaten && { beaten } });
  assert.deepEqual(end(['x']), ['beat-x']); assert.deepEqual(end(['y']), ['beat-x', 'beat-y']); assert.deepEqual(end(null), []); assert.deepEqual(end(null, HARD), ['beat-x', 'beat-y', 'hard']); assert.deepEqual(end([], HARD), ['beat-x', 'beat-y', 'hard']);
  assert.deepEqual(at({ 'tl2-one-more-campaign': '{"beaten":["x","y"]}' }), ['beat-x', 'beat-y']); assert.deepEqual(at({ 'tl2-one-more-medal:hard': '7' }), ['beat-x', 'beat-y'], 'who had the gold of before has them all');
});

test('the notes of a game: in its save, so Undo and a reload have them as they were; a game from before there were notes says so', { skip }, async () => {
  const notes = w => w.TL.achievements.define('blockzilla', [goal('a', 'gold', (s, q) => q.memo.n >= 3 && !q.memo.late), goal('p', 'platinum', () => false)], { watch: (m, s, was, q) => { m.n = (m.n || 0) + 1; m.by = (m.by || []).concat(q.seat + q.move + (was.more - s.more === 1)); } });
  const p = await page('blockzilla', {}); let saved;
  try {
    notes(p.w); p.w.APP.newGame([{ kind: 'human', name: 'You' }, { kind: 'human', name: 'Two' }], {}); await later(300);
    const go = async w => { const s = w.APP.state, a = w.TL.active(w.GAME, s)[0]; w.APP.table.t.play(w.TL.legalMoves(w.GAME, s, a)[0], a); await later(60); }, memo = w => plain(w.APP.save.memo);
    await go(p.w); await go(p.w); assert.equal(memo(p.w).n, 2); assert.match(memo(p.w).by[0], /^[01]place/); p.w.TL.table.undo(); await later(60); assert.equal(memo(p.w).n, 1, 'Undo takes its note back'); assert.equal(p.w.TL.achievements.any('blockzilla'), false);
    await go(p.w); await go(p.w); assert.equal(memo(p.w).n, 3); assert.equal(p.w.TL.achievements.any('blockzilla'), true); saved = p.all(); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
  for (const k of Object.keys(saved)) if (/blockzilla-game$/.test(k)) { const o = JSON.parse(saved[k]); assert.equal(o.memo.n, 3); delete o.memo; saved[k] = JSON.stringify(o); } for (const k of Object.keys(saved)) if (/medal/.test(k)) delete saved[k];
  const q = await page('blockzilla', saved);
  try { notes(q.w); const b = [...q.d.querySelectorAll('button, .t-button')].find(e => /Continue/.test(e.textContent)); b.dispatchEvent(new q.w.MouseEvent('click', { bubbles: true, cancelable: true })); await later(400); for (let i = 0; i < 4; i++) { const s = q.w.APP.state, a = q.w.TL.active(q.w.GAME, s)[0]; q.w.APP.table.t.play(q.w.TL.legalMoves(q.w.GAME, s, a)[0], a); await later(60); } assert.equal(q.w.APP.save.memo.late, true); assert.equal(q.w.APP.save.memo.n, 4); assert.equal(q.w.TL.achievements.any('blockzilla'), false); } finally { q.close(); }
});

test('beatHard: you won, a Hard computer played, and none of them shares the win', () => {
  const { TL } = world(), b = TL.achievements.beatHard, at = (winners, players, seat = 0) => b({ seat, winners, players });
  assert.equal(at([0], [ME, HARD]), true); assert.equal(at([0], [ME, EASY, HARD]), true); assert.equal(at([1], [ME, ME, HARD], 1), true, 'the second person at this screen');
  assert.equal(at([0], [ME, EASY]), false); assert.equal(at([0], [ME, ME]), false, 'people only'); assert.equal(at([1], [ME, HARD]), false); assert.equal(at([0, 1], [ME, HARD]), false, 'a shared win'); assert.equal(at([0, 1], [ME, ME, HARD]), true, 'shared by two people');
  assert.equal(b({ seat: 0, players: [ME] }, { winners: [0], hard: [2] }), true);
});

test('a win on a harder level counts for every easier one, and the words say so, in every game (Patrick, January 1, 2027)', () => {
  const { TL } = world(), A = TL.achievements, N = TL.rivals, at = (level, bot, winners = [0]) => A.beat(level, { seat: 0, winners, players: [ME, { kind: 'bot', level: bot }] }), ids = plain(N.LEVELS.map(l => l.id));
  ids.forEach((goal, i) => ids.forEach((bot, k) => assert.equal(at(goal, bot), k >= i, goal + ' beaten on ' + bot))); assert.deepEqual([at('skilled', 'medium'), at('skilled', 'hard'), at('skilled', 'easy'), at('casual', 'hard', [1]), at('casual', 'hard', [0, 1])], [true, true, false, false, false]);
  assert.equal(N.orHarder('casual'), N.name('casual') + ' or harder'); assert.equal(N.orHarder('master'), N.name('master'), 'nothing is harder');
  const easier = ['Easy', 'Normal', 'Medium'].concat(ids.slice(0, -1).map(N.name)); for (const id of GAMES) for (const g of plain(world(id).TL.achievements.list(id))) for (const w of easier) for (const m of g.text.matchAll(new RegExp('\\b' + w + '\\b(.{0,10})', 'g'))) assert.equal(m[1], ' or harder', id + ': ' + g.text);
});

test('one win against Hard is gold: the games that end in their own rules', () => {
  const each = (id, cases) => { for (const [want, state, more] of cases) { const { TL } = world(id); assert.deepEqual(reached(TL, id, state, more).filter(g => g === 'hard'), want ? ['hard'] : [], id + ' ' + JSON.stringify(state)); } };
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

test('Mini Roll & Writes: gold is the campaign\'s five wizards, each for itself; the best player beaten in each of the five games is platinum', () => {
  const id = 'mini-roll-writes', { TL, box } = world(id), won = (kind, more) => reached(TL, id, { g: Object.assign({ kind, vs: 'cpu', level: 'hard', phase: 'gameover', winner: 0 }, more) }), three = (...f) => ({ winner: null, players: f.map(n => ({ flames: n, out: n < 0 })) });
  for (const no of [won('darts', { level: 'normal' }), won('darts', { winner: 1 }), won('darts', { vs: 'pass' }), won('darts', { phase: 'play', winner: null }), won('survivor', three(6, 7, -1)), won('survivor', three(6, 6, 4)), won('survivor', three(-1, -1, -1)), won('survivor', Object.assign(three(9, 4, 4), { phase: 'roll' }))]) assert.deepEqual(no, []);
  assert.deepEqual(['darts', 'ship', 'lie', 'tp'].map(k => won(k, k === 'ship' ? { phase: 'matchover' } : {})[0]), ['hard-darts', 'hard-ship', 'hard-lie', 'hard-tp']); assert.equal(TL.achievements.tier(id), '');
  assert.deepEqual(won('survivor', three(6, 4, -1)), ['hard-survivor']); assert.equal(TL.achievements.tier(id), ''); const five = ['tp', 'darts', 'lie', 'survivor', 'ship']; TL.store(id).setJSON('campaign', { beaten: ['ship'] }); assert.deepEqual(plain(TL.achievements.before(id).map(r => r.goal.id)), ['beat-ship']); TL.store(id).setJSON('campaign', { beaten: five }); assert.deepEqual(plain(TL.achievements.before(id).map(r => r.goal.id)), five.slice(0, 4).map(k => 'beat-' + k)); assert.equal(TL.achievements.tier(id), 'gold');
  for (const g of plain(TL.achievements.list(id)).filter(g => g.id.startsWith('hard-'))) assert.ok(g.text.includes(vm.runInContext('GAME_DATA.games', box)[g.id.slice(5)].title), g.text);
});

test('Torn Treasure: a gold for each opponent of the campaign, and the box turns gold with the fifth', () => {
  const id = 'fossil-frenzy', { TL, box } = world(id), A = TL.achievements, levels = plain(vm.runInContext('GAME_DATA.campaign.levels', box).map(l => l.id)), beaten = [];
  assert.deepEqual(plain(A.list(id).filter(g => g.tier === 'gold').map(g => g.id)), levels.map(l => 'beat-' + l)); assert.deepEqual(reached(TL, id, {}, { over: true, winners: [0], progress: null }), [], 'Pass & Play');
  levels.forEach((l, i) => { beaten.push(l); assert.deepEqual(plain(A.check(id, {}, x([0], { over: true, winners: [0], progress: { beaten } })).map(r => [r.goal.id, r.tier])), [['beat-' + l, i === 4 ? 'gold' : '']]); });
});

test('Pokémon Roll!: the gym leaders, the Elite Four and the last opponent, whoever that is', () => {
  const id = 'pokemon-roll', { TL } = world(id), at = (done, phase = 'result', ai = 'normal', low) => reached(TL, id, { g: { phase, done, ai, low } });
  assert.deepEqual(at({ B1: true }, 'result', 'easy'), []); assert.deepEqual(at({ B1: true }, 'result', 'master', 'easy'), [], 'once on Easy, never again in that game');
  assert.deepEqual(at({}), []); assert.deepEqual(at({ L1: true, B1: true }), ['beat-b1']); assert.deepEqual(at({ B1: true, B2: true, B3: true, B4: true, B5: true, B6: true, B7: true, B8: true, E2: true }).length, 7);
  assert.equal(TL.achievements.tier(id), ''); assert.deepEqual(at({ E4: true }), ['beat-e4']);
  // gold is one thing: the game beaten on Normal or harder, whoever of the gym leaders you beat; on Easy it is not (Patrick, January 1, 2027)
  const first = world(id).TL, win = (T, ai, low) => plain(T.achievements.check(id, { g: { phase: 'won', done: { B1: true, E2: true, E4: true, F3: true }, ai, low } }, x([0]))).map(r => [r.goal.id, r.tier].join('|')); assert.deepEqual(win(first, 'easy'), []); assert.deepEqual(win(first, 'master', 'easy'), []);
  assert.deepEqual(win(first, 'normal'), ['beat-b1|', 'beat-e4|', 'champion|gold'], 'one gym leader of eight'); assert.equal(first.achievements.count(id, 'gold').all, 1); assert.equal(first.achievements.tier(id), 'gold');
  const fresh = world(id).TL; assert.deepEqual(win(fresh, 'master'), ['beat-b1|', 'beat-e4|', 'champion|gold', 'hard-b1|', 'hard-e4|', 'hard-champion|'], 'a win on Hard gives both');
  assert.deepEqual(win(world(id).TL, 'master', 'normal').map(q => q.split('|')[0]), ['beat-b1', 'beat-e4', 'champion'], 'Normal for a while');
  // platinum: each step and the fast wins; the Pokédex, the legendaries and the shinies are extra (Patrick, January 1, 2027)
  const extra = plain(fresh.achievements.list(id)).filter(g => g.tier === 'extra').map(g => g.id); assert.deepEqual(extra.filter(g => !/^(caught|places|shiny)-/.test(g)), ['legends', 'grown', 'dex']); assert.equal(extra.length, 42); assert.equal(fresh.achievements.count(id, 'platinum').all, 27);
  for (const g of plain(fresh.achievements.list(id))) if (!extra.includes(g.id)) { assert.notEqual(fresh.achievements.tier(id), 'platinum'); fresh.achievements.earn(id, g.id); } assert.equal(fresh.achievements.tier(id), 'platinum');
  // a box that was platinum for the twenty of before is gold again, and one note says so; what was reached stays
  const old = world(id), steps = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'e4', 'champion'], had = steps.map(k => (k === 'champion' ? k : 'beat-' + k)), both = had.concat(steps.map(k => 'hard-' + k)), S = old.TL.store(id);
  for (const k of both) S.set('medal:' + k, 5); S.setJSON('medals:had-gold', had); S.setJSON('medals:had-platinum', both); assert.equal(old.TL.achievements.tier(id), 'gold'); const gone = old.TL.achievements.lost(id); assert.deepEqual([gone.was, gone.now, gone.left.length], ['platinum', 'gold', 8]);
  const mid = world(id); for (const k of had) mid.TL.store(id).set('medal:' + k, 5); mid.TL.store(id).setJSON('medals:had-gold', had); assert.equal(mid.TL.achievements.lost(id), null, 'a gold box stays as it is, and nothing is said');
  // what the device keeps: the level of a win once it is kept; before that, gold as always, and platinum only where the Hall of Fame says Hard
  const from = saved => { const A = world(id).TL; for (const k in saved) A.store(id).setJSON(k, saved[k]); return plain(A.achievements.before(id).map(r => r.goal.id)); };
  assert.deepEqual(from({ 'look-scores': { short: { B1: 3, B2: 5, B3: 7 } }, 'look-levels': { B1: 'easy', B2: 'normal', B3: 'master' } }), ['beat-b2', 'beat-b3', 'hard-b3']);
  assert.deepEqual(from({ 'look-hof': [{ ai: 'master', turns: 40 }] }), ['hard-e4', 'hard-champion', 'turns-40']); assert.deepEqual(from({ 'look-hof': [{ ai: 'master', low: 'easy' }, { ai: 'normal' }, null] }), []);
});

test('Pokémon Roll!: the Pokédex, counted as it counts itself: every 10 caught and shinies, every 25 locations, and all of them (Patrick)', () => {
  const id = 'pokemon-roll', W = world(id), cards = plain(Object.values(vm.runInContext('Engine.CARDS', W.box)).map(c => [c.id, c.dex, c.loc])), D = vm.runInContext('GAME_DATA', W.box), goals = plain(W.TL.achievements.list(id)).filter(g => /^(caught|places|shiny|dex)/.test(g.id));
  const nums = [...new Set(cards.map(c => c[1]))].sort((a, b) => a - b), wild = cards.filter(c => c[2]); assert.ok(cards.every(c => parseInt(c[0], 10) === c[1]), 'a card\'s id starts with its number'); assert.equal(new Set(wild.map(c => c[1])).size, wild.length, 'every Pokémon has one place at most');
  const steps = k => goals.filter(g => g.id.startsWith(k + '-')).map(g => g.id.slice(k.length + 1)).join(); for (const k of ['caught', 'shiny']) assert.equal(steps(k), '10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,all'); assert.equal(steps('places'), '25,50,75,100,125,150,all');
  for (const g of plain(W.TL.achievements.list(id)).filter(g => !/^(caught|places|shiny|dex|legends|grown)/.test(g.id))) assert.ok(g.text.endsWith(g.id.startsWith('hard-') ? `staying on ${D.ai.master.label}.` : `staying on ${D.ai.normal.label} or harder.`), g.text);
  const S = (TL, k, v) => TL.store(id).setJSON('look-' + k, v), got = TL => reached(TL, id, { g: { phase: 'map', ai: 'easy', done: {} } }).filter(k => k !== 'legends' && k !== 'grown'), one = n => nums.filter(d => d !== 248).concat(248).slice(0, n).map(d => cards.find(c => c[1] === d)[0]), on = (ids, v = 1) => Object.fromEntries(ids.map(c => [c, v])), rungs = (k, n) => Array.from({ length: 15 }, (_, i) => (i + 1) * (k === 'places' ? 25 : 10)).filter(x => x <= n && x < 157).map(x => k + '-' + x);
  for (const [k, name] of [['caught', 'dexcaught'], ['shiny', 'dexshiny']]) for (const n of [0, 9, 10, 139, 157, 158]) { const { TL } = world(id); S(TL, name, on(one(n))); assert.deepEqual(got(TL), rungs(k, n).concat(n >= (k === 'shiny' ? 158 : 157) ? k + '-all' : []), k + ' ' + n); }
  // all nine legendaries of the wild; Tyranitar, a starter's last form, is not asked for
  const legends = plain(Object.values(vm.runInContext('Engine.CARDS', W.box)).filter(c => c.legend).map(c => c.id)), has = ids => { const { TL } = world(id); S(TL, 'dexcaught', on(ids)); return reached(TL, id, { g: { phase: 'map', ai: 'easy', done: {} } }); }; assert.equal(legends.length, 9); assert.deepEqual([has(legends), has(legends.slice(1).concat('248.6'))], [['legends'], []]); assert.ok(goals.length && plain(W.TL.achievements.list(id)).find(g => g.id === 'legends').text.includes('all 9'));
  const many = world(id).TL; S(many, 'dexcaught', Object.assign(on(one(9)), on(['1.2', '4.2', '7.2', '152', '999', 'x']))); assert.deepEqual(got(many), [], 'a second card of the same Pokémon, or one that is not in the game, is no more');
  for (const n of [24, 25, 156, 157]) { const { TL } = world(id); S(TL, 'dexfound2', Object.assign(on(wild.slice(n).map(c => c[0]), []), on(wild.slice(0, n).map(c => c[0]), [3]))); assert.deepEqual(got(TL), rungs('places', n).concat(n === 157 ? 'places-all' : []), 'places ' + n); }
  // starters: one version of each will do, and no Tyranitar, but for the whole Pokédex; grown to level 50, all six (Patrick)
  const line = plain(D.starters).flatMap(s => s.levels.concat(Object.values(s.evolve || {}))), top = line.filter(c => c.endsWith('.6')), every = cards.map(c => c[0]), tests = ids => { const { TL } = world(id); S(TL, 'dexcaught', on(ids)); S(TL, 'dexfound2', on(wild.map(c => c[0]), [1])); return reached(TL, id, { g: { phase: 'map', ai: 'easy', done: {} } }).filter(k => ['caught-all', 'grown', 'dex'].includes(k)); };
  assert.equal(top.length, 6); assert.deepEqual([tests(every), tests(every.filter(c => !c.startsWith('248.'))), tests(every.filter(c => !c.startsWith('247.'))), tests(top), tests(top.slice(1))], [['caught-all', 'grown', 'dex'], ['caught-all'], ['grown'], ['grown'], []]);
  for (const c of line) assert.ok(!tests(every.filter(x => x !== c)).includes('dex'), c + ' is needed for the whole Pokédex');
  const full = world(id).TL; S(full, 'dexcaught', on(every)); S(full, 'dexfound2', on(wild.slice(1).map(c => c[0]), [1])); assert.ok(!got(full).includes('dex')); S(full, 'dexfound2', on(wild.map(c => c[0]), [1])); assert.deepEqual(got(full), ['places-all', 'dex'], 'without a single shiny'); assert.equal(full.achievements.tier(id), '', 'and no box');
});

test('Pokémon Roll!: fast wins, on Normal or harder, from the records of a whole game', () => {
  const id = 'pokemon-roll', M = 60000, from = saved => { const A = world(id).TL; for (const k in saved) A.store(id).setJSON('look-' + k, saved[k]); return plain(A.achievements.before(id).filter(r => /^(turns|time)-/.test(r.goal.id)).map(r => r.goal.id)); }, at = (level, turns, times) => from({ bests: { short: { [level]: { turns: turns ? { game: turns, B1: 3 } : {}, times: times ? { game: times, B1: 9 } : {} } } } });
  assert.deepEqual([at('normal', 41), at('normal', 40), at('master', 30), at('normal', 20), at('easy', 20), at('normal')], [[], ['turns-40'], ['turns-40', 'turns-30'], ['turns-40', 'turns-30', 'turns-20'], [], []]);
  assert.deepEqual([at('normal', 0, 60 * M), at('normal', 0, 60 * M - 1), at('master', 0, 35 * M), at('easy', 0, 5 * M)], [[], ['time-60'], ['time-60', 'time-45'], []]); assert.equal(at('normal', 0, 19 * M).length, 4); assert.equal(at('normal', 0, 15 * M - 1).length, 5);
  assert.deepEqual(from({ bests: { short: { normal: { turns: { B1: 3 }, times: { B1: 9 } } } } }), [], 'a leader is not the whole game'); assert.deepEqual(from({ bests: { short: { easy: { turns: { game: 20 } }, normal: { turns: { game: 35 } } } } }), ['turns-40']);
  // from before each level had records of its own, and a game from before time was measured
  assert.deepEqual(from({ hof: [{ ai: 'normal', turns: 35 }] }), ['turns-40'], 'no time, so none for time'); assert.deepEqual(from({ hof: [{ ai: 'master', low: 'easy', turns: 25, ms: M }, { ai: 'easy', turns: 25 }], scores: { short: { game: 25 } } }), []); assert.deepEqual(from({ scores: { short: { game: 25 } }, levels: { game: 'easy' } }), []);
  for (const bad of [7, [], 'x', null, { short: 7 }, { short: { normal: 7 } }, { short: { normal: { turns: { game: '3' } } } }, { short: { normal: { turns: { game: 0 } } } }]) assert.deepEqual(from({ bests: bad, hof: bad, dexcaught: bad, dexfound2: bad, dexshiny: bad }), [], JSON.stringify(bad));
});

test('an easier level in the middle of a game: the question names what can still be earned, and nothing else', () => {
  const { TL } = world(), A = TL.achievements; A.define(G, [goal('a', 'gold', () => true), goal('p', 'platinum', () => true), A.LATER]); const q = A.giveUp(G, ['gold', 'platinum'], 'Easy', 'Hard');
  assert.match(q.text, /earn gold or Midnight achievements/); assert.deepEqual([q.title, q.yes, q.no], ['Switch to Easy?', 'Switch to Easy', 'Stay on Hard']); A.earn(G, 'a'); assert.match(A.giveUp(G, ['gold', 'platinum'], 'Easy', 'Hard').text, /earn Midnight achievements/);
  assert.equal(A.giveUp(G, ['gold'], 'Easy', 'Normal'), null, 'nothing to lose'); A.earn(G, 'p'); assert.equal(A.giveUp(G, ['platinum'], 'Normal', 'Hard'), null, 'the one nobody can reach yet is no loss');
  // only some of a tier are lost: their ids
  A.define(G, [goal('a', 'gold', () => true), goal('b', 'gold', () => true), goal('p2', 'platinum', () => true), goal('f', 'extra', () => true), goal('z', 'extra', () => true)]); const some = ['f'], ask = t => (A.giveUp(G, t, 'Easy', 'Normal') || { text: '' }).text;
  assert.match(ask(['gold', ...some]), /earn gold or extra achievements/); assert.match(ask(['b', 'p2', 'f']), /earn gold, Midnight or extra achievements/); A.earn(G, 'b'); assert.match(ask(['gold', ...some]), /earn extra achievements/); A.earn(G, 'f'); assert.equal(ask(['gold', ...some]), '');
});

test('Advanced Counting: every level up to 6×6 has one, gold up to 5×5; practice does not count', () => {
  const id = 'advanced-counting', { TL, box } = world(id), A = TL.achievements, E = vm.runInContext('Engine', box), done = (levelIndex, practice = false, phase = 'done') => ({ r: { levelIndex, practice, phase, mistakes: 1 } }), goals = A.list(id).filter(g => g.tier !== 'extra');
  assert.deepEqual(goals.map(g => [g.id, g.tier, g.title, g.text].join('|')), E.levels.filter(l => l.count <= 36).map(l => [`level-${l.id.toLowerCase()}`, l.count <= 25 ? 'gold' : 'platinum', 'Count to ' + l.count, `Finish the ${E.nameOf(l)} level or a bigger one.`].join('|')), 'the words match the levels');
  assert.deepEqual(reached(TL, id, done(0, false, 'recall')), []); assert.deepEqual(reached(TL, id, done(10, true)), []); assert.deepEqual(reached(TL, id, done(0)), ['level-a']); assert.equal(reached(TL, id, done(6)).length, 6); assert.equal(A.tier(id), 'gold');
  assert.equal(reached(TL, id, done(8)).length, 2); assert.equal(A.tier(id), 'platinum');
});

test('Memorize Pi: all ten rows', () => {
  const id = 'memorize-pi', { TL } = world(id), at = (rows, phase) => reached(TL, id, { s: { phase, progress: { rows } } });
  assert.deepEqual(at(Array(10).fill(1).fill(0, 9), 'cleared'), []); assert.deepEqual(at(Array(10).fill(1), 'cleared'), ['all-rows']);
});

// what a device keeps of games played before there were achievements, and what it shows
const kept = {
  'fossil-frenzy': ['campaign', { beaten: ['beginner', 'novice'] }, ['beat-beginner', 'beat-novice']], 'pokemon-roll': ['look-scores', { 5: { B1: 3, B2: 9, game: 40, E4: 38, F2: 40 } }, ['beat-b1', 'beat-b2', 'beat-e4', 'champion', 'turns-40']],
  'advanced-counting': ['look-records', { highest: 'C', levels: { C: { mistakes: 1, timeMs: 9000 } } }, ['level-a', 'level-b', 'level-c']], 'memorize-pi': ['look-progress', { rows: Array(10).fill(1), best: 12 }, ['all-rows']], 'dig-dig-boom': ['look-ddb.bestgame.v1', { v: 1, score: 9, won: true }, ['crown']] };
// the library: the engine's few files and every game's achievements.js, and nothing else of any game
const shelf = saved => { const box = vm.createContext({ console, localStorage: undefined }); box.window = box; const m = new Map(Object.entries(saved || {})); box.localStorage = { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { if (box.full) throw new Error('full'); m.set(k, String(v)); }, removeItem: k => m.delete(k) };
  for (const f of ['engine/profiles.js', 'engine/store.js', 'engine/modules/rivals.js', 'engine/achievements.js'].concat(GAMES.map(id => `games/${id}/achievements.js`).filter(f => fs.existsSync(path.join(ROOT, f))))) vm.runInContext(read(f), box, { filename: f }); return { TL: box.TL, box, m }; };
const saves = (at = 'tl2-') => Object.fromEntries(Object.entries(kept).map(([id, [name, value]]) => [at + id + '-' + name, JSON.stringify(value)])), all = Object.entries(kept).flatMap(([id, k]) => k[2].map(g => id + ' ' + g)).sort();
const names = list => plain(list.map(r => r.game + ' ' + r.goal.id)).sort();

test('what was reached before there were achievements counts, once, from what the device kept', () => {
  for (const [id, [name, value, want]] of Object.entries(kept)) {
    assert.deepEqual(plain(world(id).TL.achievements.before(id)), [], id + ': a new player'); const { TL } = world(id); TL.store(id).setJSON(name, value);
    assert.deepEqual(plain(TL.achievements.before(id).map(r => r.goal.id)), want, id); assert.deepEqual(plain(TL.achievements.before(id)), [], id);
  }
});

test('the library finds all of it at once, for each profile its own, without any game\'s other files; damaged saves show nothing', () => {
  const was = console.error, said = []; console.error = (...a) => said.push(a.join(' '));
  try {
    const { TL, box } = shelf(saves()), A = TL.achievements, r = A.catchUp(GAMES);
    assert.deepEqual(names(r), all); assert.deepEqual(plain(r.filter(q => q.tier).map(q => [q.game, q.tier])).sort(), [['dig-dig-boom', 'gold'], ['memorize-pi', 'gold'], ['pokemon-roll', 'gold']]); assert.deepEqual(names(A.catchUp(GAMES)), [], 'once');
    const id = TL.profiles.add('Emily').id; TL.profiles.use(id); assert.deepEqual(names(A.catchUp(GAMES)), [], 'somebody else has done nothing yet');
    for (const [k, v] of Object.entries(saves('tl2-@' + id + '-'))) box.localStorage.setItem(k, v); assert.deepEqual(names(A.catchUp(GAMES)), all);
    const later1 = shelf(saves()); later1.box.full = true; assert.deepEqual(names(later1.TL.achievements.catchUp(GAMES)), [], 'no room to keep them: not told over and over'); later1.box.full = false; assert.deepEqual(names(later1.TL.achievements.catchUp(GAMES)), all);
    assert.deepEqual(said, [], 'no `before` needs the game itself');
    for (const bad of ['', 'null', '7', '[]', '"x"', '{', '{"rows":7,"levels":7,"beaten":7,"highest":"Z"}', '{"levels":{"C":{"mistakes":"1"}},"rows":[1,1]}']) assert.deepEqual(names(shelf(Object.fromEntries(Object.keys(saves()).map(k => [k, bad]))).TL.achievements.catchUp(GAMES)), [], bad);
  } finally { console.error = was; }
});

test('the library reads those saves the way their games do', () => {
  const AC = world('advanced-counting'), E = vm.runInContext('Engine', AC.box), PI = vm.runInContext('Engine', world('memorize-pi').box), ok = { mistakes: 0, timeMs: 1 }, reads = (id, v) => shelf({ [`tl2-${id}-${kept[id][0]}`]: JSON.stringify(v) }).TL.achievements.catchUp([id]).filter(r => r.goal.tier !== 'extra').length;
  for (const v of [{ highest: 'B' }, { highest: 'B', levels: { D: ok } }, { levels: { A: ok, M: ok } }, { highest: 'Q', levels: { C: { mistakes: -1, timeMs: 5 } } }, { highest: 'H', levels: { A: ok } }, { highest: 'M' }]) assert.equal(reads('advanced-counting', v), Math.min(9, E.Records.highestIndex(E.Records.restore(JSON.stringify(v))) + 1), JSON.stringify(v));
  for (const rows of [Array(10).fill(true), Array(12).fill(1), Array(9).fill(1), Array(10).fill(1).fill(0, 0, 1), {}]) assert.equal(reads('memorize-pi', { rows }), +(PI.cleared(PI.cleanProgress({ rows })) === PI.ROWS), JSON.stringify(rows));
});

test('on the main menu: what was reached before says so there', { skip }, async () => {
  const p = await page('fossil-frenzy', { 'tl2-fossil-frenzy-campaign': JSON.stringify({ beaten: ['beginner'] }) });
  try { for (let i = 0; i < 40 && !p.d.querySelector('.tl-note'); i++) await later(100); assert.match(p.d.querySelector('.tl-note').textContent, /Gold achievement\s*Beat Pip/); assert.deepEqual(p.errors, []); } finally { p.close(); }
});

test('a win in a game that ends in its own rules: nothing is said before the table has said it', { skip }, async () => {
  const others = world('this-means-war').TL.achievements.list('this-means-war').filter(g => g.tier === 'gold' && g.id !== 'hard'), p = await page('this-means-war', Object.fromEntries(others.map(g => ['tl2-this-means-war-medal:' + g.id, '1'])));
  try {
    const A = p.w.TL.achievements, el = p.d.createElement('div'); p.d.body.appendChild(el); let at = 'table'; const M = p.w.TL.medals.create(el, { game: p.w.GAME, where: () => at, busy: () => false });
    const got = A.check('this-means-war', { mode: 'ai', level: 'hard', human: 1, g: { step: 'over', winner: 1 } }, { seats: [0], winners: [], players: [{ kind: 'human' }] }); assert.equal(got[0].goal.end, true); assert.equal(got[0].tier, 'gold');
    M.add(got); await later(1500); assert.equal(el.querySelector('.tl-note, .tl-boxed'), null); at = 'end'; await later(3000); assert.match(el.querySelector('.tl-note').textContent, /War hero/);
    for (let i = 0; i < 60 && el.querySelector('.tl-note'); i++) await later(100); assert.equal(el.querySelector('.tl-note, .tl-notes'), null, 'it goes away by itself, at the end of a game too'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('several at once: under each other, the rest in one, all gone by themselves; a tap opens them at that one', { skip }, async () => {
  const p = await page('stackjack', {});
  try {
    const el = p.d.createElement('div'); p.d.body.appendChild(el); const asked = []; let shut = null, at = 'table'; const M = p.w.TL.medals.create(el, { game: p.w.GAME, where: () => at, busy: () => false, open: ids => { asked.push(ids); return new Promise(ok => { shut = ok; }); } });
    const goals = (from, n) => Array.from({ length: n }, (_, i) => ({ goal: { id: 'g' + (from + i), tier: 'gold', title: 'Goal ' + (from + i), text: '' }, tier: '' })), up = () => [...el.querySelectorAll('.tl-note:not(.off)')], said = new Set();
    M.add(goals(0, 9)); let most = 0; const t0 = Date.now(); do { await later(60); for (const n of up()) said.add(n.textContent); most = Math.max(most, up().length); } while (Date.now() - t0 < 20000 && (said.size < 2 || el.querySelector('.tl-notes')));
    assert.equal(most, 3); assert.equal(said.size, 5, [...said].join()); assert.match([...said].pop(), /5 more achievements/); assert.ok(Date.now() - t0 < 12000, 'no long queue'); assert.equal(el.querySelector('.tl-notes'), null);
    // a tap: that one first, the others that are up with it, and none of them is left
    M.add(goals(20, 2)); while (up().length < 2) await later(50); const two = up()[1].querySelector('button'); two.click(); two.click(); assert.deepEqual(plain(asked), [['g21', 'g20']], 'once'); assert.equal(el.querySelector('.tl-note'), null); shut();
    // one that comes with the end of the game is not lost when the next game starts at once
    await later(50); at = 'end'; M.add([{ goal: { id: 'e', end: true, tier: 'gold', title: 'At the end', text: '' }, tier: '' }]); await later(250); at = 'table'; await later(1200); assert.match(el.textContent, /At the end/); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('the library\'s page: gold boxes and one note when it opens, for a profile chosen later too, and never twice', { skip }, async () => {
  const os = require('os'), { execFileSync } = require('child_process'), { JSDOM } = require(process.env.TL_NODE_DEPS ? path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom') : 'jsdom');
  const SITE = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-found-')); execFileSync('node', [path.join(ROOT, 'tools', 'build.js'), SITE], { stdio: 'ignore' }); const errors = [], opened = [];
  let online = false; const open = saved => { const w = new JSDOM(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), { url: 'https://library.test/', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(x) {
    x.matchMedia = () => ({ matches: false, addEventListener() {} }); x.fetch = async () => { throw new x.TypeError('offline'); }; Object.defineProperty(x.navigator, 'onLine', { get: () => online }); x.addEventListener('error', e => errors.push(e.message)); for (const [k, v] of Object.entries(saved)) x.localStorage.setItem(k, v); } }).window; opened.push(w); return w; };
  const has = w => Object.fromEntries(Object.keys(w.localStorage).map(k => [k, w.localStorage.getItem(k)])), box = (w, id) => w.document.querySelector(`a.box[data-id="${id}"]`).getAttribute('aria-label');
  try {
    let w = open(saves()), notes = w.document.querySelectorAll('.tlg-new'); assert.equal(notes.length, 1, 'one note for all of them'); assert.match(notes[0].textContent, /12 new achievements.*Torn Treasure, .*and 2 more games\. 3 boxes are gold now\./);
    assert.match(box(w, 'memorize-pi'), /, gold$/); assert.doesNotMatch(box(w, 'fossil-frenzy'), /gold/); notes[0].click(); assert.equal(w.document.querySelector('.tlg-new'), null);
    // the tap: the first of those games over the whole screen, with what was found in it marked; behind it the list, with every one of those games marked. Two ways out: back to the list, where it was, or Done
    const $ = q => w.document.querySelector(q), marked = () => [...w.document.querySelectorAll('.tla-page .new')].map(g => g.dataset.goal), first = $('.tlg-page').dataset.game; assert.deepEqual(marked(), kept[first][2]); assert.equal(w.document.querySelectorAll('.tlg-game.new').length, Object.keys(kept).length);
    const L = $('.tlg'); L.scrollTop = 77; $('.tla-page [data-a=ok]').click(); assert.equal($('.tla-page'), null); assert.equal($('.tlg'), L); assert.equal(L.scrollTop, 77); const pi = $('.tlg-game[data-game=memorize-pi]'); pi.click(); assert.match($('.tla-page').textContent, /Memorize Pi\s*Achievements.*Gold.*1 \/ 1/s); assert.deepEqual(marked(), ['all-rows']);
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' })); assert.equal($('.tla-page'), null); assert.equal(w.document.activeElement, pi); $('.tlg-game[data-game=blockzilla]').click(); assert.deepEqual(marked(), []); $('.tla-page [data-a=done]').click(); assert.equal($('.tla-page'), null); assert.equal($('.tlg'), null);
    w.TLShelfGoals.open(); assert.equal($('.tlg-page'), null, 'from the menu: the list itself'); assert.equal($('.tlg-game.new'), null); w.TLShelfGoals.close();
    const kept1 = has(w); w.close(); w = open(kept1); assert.equal(w.document.querySelector('.tlg-new'), null, 'the next time there is nothing new');
    const P = w.TL.profiles, id = P.add('Emily').id; w.localStorage.setItem(`tl2-@${id}-fossil-frenzy-campaign`, JSON.stringify({ beaten: ['beginner'] })); assert.equal(w.document.querySelector('.tlg-new'), null);
    P.use(id); w.dispatchEvent(new w.Event('tl-profile')); assert.match(w.document.querySelector('.tlg-new').textContent, /Beat Pip\s*You had already earned this in Torn Treasure\.$/); P.use('main'); w.dispatchEvent(new w.Event('tl-profile')); assert.equal(w.document.querySelector('.tlg-new'), null, 'it was hers');
    w.dispatchEvent(new w.Event('storage')); w.localStorage.setItem('tl2-fossil-frenzy-campaign', JSON.stringify({ beaten: ['beginner', 'novice', 'normal'] })); w.dispatchEvent(new w.Event('storage')); assert.equal(w.document.querySelector('.tlg-new'), null, 'a game in another tab tells it itself'); w.TLShelf.again(); assert.match(w.document.querySelector('.tlg-new').textContent, /Beat Rosa/);
    // new content took the gold of two boxes and the platinum of one: one note, beside the other, and once
    const had = { 'tl2-blockzilla-medals:had-gold': '["old"]', 'tl2-stackjack-medals:had-gold': '["old"]', 'tl2-memorize-pi-medals:had-platinum': '["old"]', 'tl2-memorize-pi-medals:had-gold': '["old"]' }, gone = v => [...v.document.querySelectorAll('.tlg-new.gone')].map(n => n.textContent);
    w = open(Object.assign(saves(), had)); assert.equal(w.document.querySelectorAll('.tlg-new').length, 2); assert.equal(gone(w).length, 1); assert.match(gone(w)[0], /New content in 3 games.*no longer have gold in Blockzilla and Stackjack, or Midnight in Memorize Pi\. \d+ new achievements to earn\./); assert.doesNotMatch(box(w, 'blockzilla'), /gold/); w.document.querySelector('.tlg-new.gone').click(); assert.ok(w.document.querySelector('.tla-page .new:not(.on)'), 'at what is left to earn'); assert.equal(w.document.querySelectorAll('.tlg-game.new').length, 3); w.TLShelfGoals.close();
    const heard = has(w); w = open(heard); assert.deepEqual(gone(w), [], 'the next time nothing');
    // with Sync saves on it waits for the first answer, however long that takes: another device may have said it
    online = true; w = open(Object.assign({ 'tl-sync': JSON.stringify({ code: 'x'.repeat(24), seq: 0, h: {}, dirty: {}, skip: [] }) }, had)); assert.deepEqual(gone(w), []); await w.TLSync.sync(); assert.deepEqual(gone(w), [], 'no internet after all'); assert.equal(w.document.querySelector('.tlg-new'), null); w.fetch = async () => ({ ok: true, status: 200, json: async () => ({ seq: 1, changes: [] }) }); await w.TLSync.sync(); assert.equal(gone(w).length, 1); online = false;
    assert.deepEqual(errors, []);
  } finally { for (const w of opened) w.close(); fs.rmSync(SITE, { recursive: true, force: true }); }
});

test('the second tier is Midnight on the screen and platinum only in the code (Patrick, January 2, 2027): its words, and its box, black with a gold line and stars that no other box has', () => {
  const { TL, box } = world(), A = TL.achievements, yes = () => true; A.define(G, [goal('a', 'gold', yes), goal('p', 'platinum', yes)]); A.earn(G, 'a');
  const read = [A.page(G, { title: 'X' }).replace(/<style>[\s\S]*?<\/style>/, '').replace(/<[^>]+>/g, '|'), ...A.library([G]).flatMap(q => [q.title, q.text]), A.giveUp(G, ['platinum'], 'Easy', 'Hard').text, ...Object.values(A.WORDS), ...Object.values(A.NAMES)].join(' ');
  assert.match(read, /Midnight/); assert.doesNotMatch(read, /platinum/i); A.earn(G, 'p'); assert.equal(A.tier(G), 'platinum', 'what is kept has its old name');
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'engine/box.js'), 'utf8'), vm.isContext(box) ? box : vm.createContext(box)); const trim = look => (TL.box.html({ title: 'X', art: '<svg ></svg>', colour: '#123456', look }).match(/class="tlb-m"/g) || []).length;
  assert.deepEqual(['', 'dust', 'gold', 'platinum'].map(trim), [0, 0, 0, 2]);
});
