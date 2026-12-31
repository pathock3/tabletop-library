// The library's shelves (engine/offline/shelves.js): which games stand under which heading, the tags and the orders, and the page that shows them.
// The clicks run in jsdom, and are skipped without it (TL_NODE_DEPS=<folder with node_modules>).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const { ROOT, read } = require('./helpers');

const LIB = new Function(/<script id="data">([\s\S]*?)<\/script>/.exec(read('index.html'))[1] + '; return LIBRARY;')();
const box = {}; new Function('window', read('engine/offline/shelves.js'))(box); const S = box.TL.shelves;
const game = (id, shelf, tags, added) => ({ id, title: id, shelf, tags, added });
const L = { order: [], shelves: [['main', ''], ['later', 'Later']], tags: [['dice', 'Dice'], ['cards', 'Cards'], ['none', 'Nobody']], sorts: [['order', 'His'], ['az', 'A to Z'], ['newest', 'Newest'], ['fresh', 'Fresh']],
  games: [game('b', 'main', ['dice'], '2026-01-02'), game('a', 'main', ['cards'], '2026-01-01'), game('c', 'later', ['dice', 'cards'], '2026-01-03'), game('d', 'main', [], '2026-01-02')] };
const at = (lib, c) => S.arrange(lib, lib.games, c || {}).map(s => s.id + ': ' + s.games.map(g => g.id).join(' '));

test('every game in the library has a shelf, at most three tags that exist, and the day it came', () => {
  const shelves = LIB.shelves.map(s => s[0]), tags = LIB.tags.map(t => t[0]), ids = LIB.games.map(g => g.id);
  for (const g of LIB.games) { assert.ok(shelves.includes(g.shelf), g.id + ': shelf'); assert.ok(g.tags.length <= 3 && g.tags.every(t => tags.includes(t)), g.id + ': tags'); assert.match(g.added, /^20\d\d-\d\d-\d\d$/, g.id); }
  for (const [t] of LIB.tags) assert.ok(LIB.games.filter(g => g.tags.includes(t)).length >= 3, t + ': a tag is for three games or more');
  assert.ok(LIB.order.every(id => ids.includes(id))); assert.equal(new Set(LIB.order).size, LIB.order.length);
  assert.deepEqual(LIB.shelves.map(s => s[1]), ['', 'Works in Progress'], 'one heading (Patrick, December 31, 2026)');
});

test('shelves: from top to bottom, empty ones left out; a tag; each order within its shelf', () => {
  assert.deepEqual(at(L), ['main: a b d', 'later: c']); assert.deepEqual(at(L, { sort: 'newest' }), ['main: b d a', 'later: c']); assert.deepEqual(at(L, { sort: 'fresh', played: new Set(['a']) }), ['main: b d a', 'later: c']);
  assert.deepEqual(at(L, { tag: 'cards' }), ['main: a', 'later: c']); assert.deepEqual(at(L, { tag: 'none' }), []);
  assert.deepEqual(S.tagsOf(L, L.games).map(t => t[0]), ['dice', 'cards'], 'a tag no game has is not shown'); assert.deepEqual(S.sortsOf(L).map(s => s[0]), ['az', 'newest', 'fresh']);
  const his = Object.assign({}, L, { order: ['d', 'b'] }); assert.deepEqual(at(his, { sort: 'order' }), ['main: d b a', 'later: c']); assert.equal(S.sortsOf(his)[0][0], 'order', 'his own order, once there is one, is what everybody starts with');
});

let JSDOM = null;
for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { JSDOM = require(d).JSDOM; break; } catch (e) { /* next */ } }
test('on the page: one button for the order and the kinds of games; the sort is each profile\'s own; works in progress keep their achievements and stand apart in the list; offline too', { skip: !JSDOM && 'needs jsdom' }, () => {
  const SITE = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-shelves-')); execFileSync('node', [path.join(ROOT, 'tools', 'build.js'), SITE], { stdio: 'ignore' });
  const errors = [], w = new JSDOM(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), { url: 'https://library.test/', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(x) {
    x.matchMedia = () => ({ matches: false, addEventListener() {} }); x.fetch = async () => { throw new x.TypeError('offline'); }; Object.defineProperty(x.navigator, 'onLine', { get: () => false }); x.addEventListener('error', e => errors.push(e.message)); } }).window, d = w.document;
  try {
    const $ = q => d.querySelector(q), heads = () => [...d.querySelectorAll('.shelves')].map(s => [(s.querySelector('.name') || { textContent: '' }).textContent.trim(), s.querySelectorAll('a.box').length]), first = () => $('a.box').dataset.id;
    const pick = q => { if (!$('.tls')) $('.tls-btn').click(); $(`.tls-pick[data-${q}]`).click(); }, n = s => LIB.games.filter(g => g.shelf === s).length;
    const all = heads(); assert.deepEqual(all, [['', n('main')], ['Works in Progress', n('progress')]]); assert.equal($('.tls-off'), null);
    pick('tag="memory"'); const some = LIB.games.filter(g => g.tags.includes('memory')).map(g => g.id).sort(); assert.deepEqual([...d.querySelectorAll('a.box')].map(b => b.dataset.id).sort(), some, 'the shelves follow at once'); assert.equal($('.tls .go').textContent, `Show ${some.length} games`); assert.equal(w.sessionStorage.getItem('tl-shelf-tag'), 'memory');
    $('.tls .go').click(); assert.equal($('.tls'), null); assert.equal(d.activeElement, $('.tls-btn')); assert.match($('.tls-off').textContent, /^Memory/, 'it says which kind is on'); $('.tls-off').click(); assert.deepEqual(heads(), all, 'one tap: every game'); assert.equal($('.tls-off'), null);
    pick('tag="dice"'); pick('tag="dice"'); assert.deepEqual(heads(), all, 'the same kind again: every game');
    pick('sort="az"'); w.localStorage.setItem('tl2-' + first() + '-game', 'x'); const played = first(); pick('sort="fresh"'); assert.notEqual(first(), played); assert.equal(w.localStorage.getItem('tl2-library-sort'), 'fresh'); $('.tlm-back').click(); assert.equal($('.tls'), null, 'a tap beside it closes it');
    const P = w.TL.profiles; P.use(P.add('Emily').id); w.dispatchEvent(new w.Event('tl-profile')); assert.equal(w.TLShelf.find.now().sort, w.TL.shelves.sortsOf(LIB)[0][0], 'somebody else has their own');
    const wip = LIB.games.filter(g => g.shelf === 'progress').map(g => g.id); assert.ok(wip.length); for (const id of wip) assert.ok(!w.TLShelf.counted.includes(id), id + ': the two goals ask for finished games');
    w.TLShelfGoals.open(); const listed = [...d.querySelectorAll('.tlg summary > span:first-child')].map(e => e.textContent), has = LIB.games.filter(g => !g.waiting && !w.TL.achievements.none(g.id)).map(g => g.title); assert.deepEqual(listed.slice().sort(), has.sort(), 'every game that has achievements, once'); assert.match(d.querySelector('.tlg').textContent, /Games.*Works in Progress/s); w.TLShelfGoals.close();
    assert.deepEqual(errors, []);
  } finally { w.close(); fs.rmSync(SITE, { recursive: true, force: true }); }
});
