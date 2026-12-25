// The engine's one Settings screen and Reset game data (engine/settings.js, saves.js, shell.js, app.js), for every game:
// the shared settings are kept once, a game's rows come in its own order, every name a game stores belongs to a part of its
// saved data, and a reset deletes exactly what was ticked and nothing else. The parts that open the real pages need jsdom and
// skip themselves without it (TL_NODE_DEPS=<folder with node_modules>).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const { ROOT, read, ENGINE, engineFiles } = require('./helpers');

const GAMES = fs.readdirSync(path.join(ROOT, 'v2/games')).filter(d => fs.existsSync(path.join(ROOT, 'v2/games', d, 'index.html'))).sort();
class Storage {
  constructor(o) { this._m = new Map(Object.entries(o || {})); }
  get length() { return this._m.size; } key(i) { return [...this._m.keys()][i] ?? null; }
  getItem(k) { return this._m.has(String(k)) ? this._m.get(String(k)) : null; } setItem(k, v) { this._m.set(String(k), String(v)); } removeItem(k) { this._m.delete(String(k)); }
}
// a game's scripts, in its page's order, in a world of their own (no page): its definition and the engine that goes with it
function world(id, saved) {
  const S = class extends Storage {}, box = { console, setTimeout, clearTimeout, setInterval, clearInterval, Storage: S, localStorage: new S(saved), Math, Date, JSON };
  box.window = box; const ctx = vm.createContext(box);
  const run = f => vm.runInContext(read(f), ctx, { filename: f });
  for (const f of ENGINE.filter(f => f !== 'testing').concat('sound', 'camera', 'motion', 'say', 'look', 'lang')) { if (f === 'net') { run('v2/engine/saves.js'); run('v2/engine/settings.js'); } run('v2/engine/' + f + '.js'); }
  if (!id) return { TL: box.TL, box };
  const html = read(`v2/games/${id}/index.html`), base = `v2/games/${id}/`;
  for (const m of html.matchAll(/<script type="(?:text\/csv|application\/json)" id="([\w-]+)" src="([^"]+)"/g)) (box.SHEETS = box.SHEETS || {})[m[1]] = read(path.join(base, m[2]));
  box.MutationObserver = class { observe() {} disconnect() {} };
  const nothing = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'dataset' ? {} : k === 'forEach' ? () => {} : nothing()), set: () => true, apply: () => nothing() });
  Object.assign(box, { location: { hash: '', href: '', search: '' }, screen: { width: 1024, height: 768 }, performance, innerWidth: 1024, innerHeight: 768, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame: () => 0, getComputedStyle: () => ({}), navigator: {} });
  box.document = { head: nothing(), querySelectorAll: () => [], body: nothing(), createElement: nothing, getElementById: n => (box.SHEETS && box.SHEETS[n] ? { textContent: box.SHEETS[n] } : null), querySelector: () => null, addEventListener() {}, documentElement: nothing() };
  for (const m of html.matchAll(/<script src="([^"]+\.js)"><\/script>/g)) if (!/engine\/all/.test(m[1]) && !(id === 'dig-dig-boom' && m[1] === 'look-ui.js')) run(path.join(base, m[1]));
  const G = vm.runInContext(/TL\.run\((\w+)/.exec(html)[1], ctx);
  return { TL: box.TL, box, G, html };
}
const plain = x => JSON.parse(JSON.stringify(x));

test('settings: kept once for every game; until one is changed, what the games kept one by one still counts', () => {
  const { TL, box } = world(null, { 'tl2-one-more-settings': '{"sound":true,"speed":0.5,"text":1,"lang":"auto"}', 'tl2-stackjack-settings': '{"sound":true,"speed":0.5}', 'tl2-kingslayer-settings': '{"sound":true,"speed":0.01,"text":1.2}',
    'tl2-advanced-counting-look-sound': 'off', 'tl2-thrift-shop-look-settings': '{"bots":3,"sound":"loud","botSpeed":"fast"}' });
  assert.deepEqual(plain(TL.settings.values), { sound: false, speed: 0.5, text: 1.2, lang: 'auto' }, 'a choice made in any game counts; where two differ, the one more games have');
  assert.equal(box.localStorage.getItem('tl2-settings'), null, 'nothing is written until something is changed');
  const told = []; TL.settings.on(v => told.push(v.sound));
  TL.settings.set('sound', true); TL.settings.set('speed', 7);
  assert.deepEqual(JSON.parse(box.localStorage.getItem('tl2-settings')), { sound: true, speed: 0.5, text: 1.2, lang: 'auto' }); assert.deepEqual(told, [true]);
  const again = world(null, Object.fromEntries(box.localStorage._m));
  assert.equal(again.TL.settings.values.sound, true, 'from then on only the shared ones are read');
});

for (const id of GAMES) test('settings: ' + id + ' lists its rows in its own order, with every shared one, and Reset game data last', () => {
  const w = world(id), rows = w.TL.settings.rows(w.G, w.TL.store(id), { inGame: false }), ids = rows.map(r => r.id || r.heading);
  assert.equal(ids[ids.length - 1], 'reset'); assert.equal(new Set(ids).size, ids.length, 'no row twice: ' + ids);
  for (const k of ['speed', 'text', 'lang']) assert.ok(ids.includes(k), k);
  assert.equal(ids.includes('sound'), !(w.G.look && w.G.look.sounds === false && !w.G.look.sound), 'the sound switch shows where there are sounds');
  for (const r of rows) {
    if (r.heading || r.reset || r.run) continue;
    assert.ok(r.label && typeof r.get === 'function' && typeof r.set === 'function', r.id);
    if (id === 'pokemon-roll' && !r.shared) continue;          // (they read the screen itself: the page test below)
    if (r.choices) assert.ok(r.choices.some(c => JSON.stringify(c[0]) === JSON.stringify(r.get())), r.id + ' shows what is chosen');
    if (r.number) { const v = r.get(); assert.ok(v >= r.number.min && v <= r.number.max); r.set(v + (v < r.number.max ? r.number.step : -r.number.step)); assert.notEqual(r.get(), v, r.id + ' can be changed'); }
  }
  // the game's own screens have no settings panel, sound switch or reset of their own left
  const src = ['look.js', 'look-ui.js'].filter(f => fs.existsSync(path.join(ROOT, 'v2/games', id, f))).map(f => read(`v2/games/${id}/${f}`)).join('\n');
  assert.ok(!/settingsHTML|settingsSheet|data-act="sound"|data-act="reset(ask|go|tips|settings)"|reset-(ask|yes)/.test(src), id + ' has a settings panel of its own left');
  assert.ok(/TL\.settings\.open/.test(src), id + ' opens the engine\'s');
});

// every name the game's own code stores, as written in it
function storedNames(id) {
  const out = new Set(), add = (re, pre, src) => { for (const m of src.matchAll(re)) out.add(pre + m[1]); };
  for (const f of ['look.js', 'look-ui.js']) {
    const p = path.join(ROOT, 'v2/games', id, f); if (!fs.existsSync(p)) continue;
    const src = fs.readFileSync(p, 'utf8'), ns = /NS = (?:TL\.store\('[\w-]+'\)\.prefix(?: \+ '(look-)')?|STORE \+ '(look-)')/.exec(read(`v2/games/${id}/look.js`)), pre = ns && (ns[1] || ns[2]) || '';
    add(/\b(?:NS|HOST\.ns) \+ '([^']+)'/g, pre, src); add(/\bDDBLookKey\('([^']+)'\)/g, 'look-', src); add(new RegExp("'tl2-" + id + "-([^']+)'", 'g'), '', src);
    if (f === 'look-ui.js') add(/\b(?:store\.(?:get|set|del)|lsGet|lsSet)\('([^']+)'/g, 'look-', src);          // (their little store writes under the look's names)
  }
  for (const n of ['look-', '']) out.delete(n);
  for (const n of [...out]) if (/^look-look-|^look-tl2-|\+/.test(n)) out.delete(n);
  return [...out];
}
const ENGINE_NAMES = ['game', 'slot', 'slot:2', 'stash', 'room', 'joined', 'imported', 'players', 'options', 'split', 'teach', 'tips-seen', 'undo', 'settings'];

for (const id of GAMES) test('reset: every name ' + id + ' stores belongs to a part, said in plain words', () => {
  const { TL, G } = world(id), parts = TL.saves.parts(G), names = storedNames(id).concat(ENGINE_NAMES, G.campaign ? ['campaign', 'campaign:Ana', 'profiles', 'profile'] : []);
  const lost = names.filter(n => !TL.saves.FLAGS.includes(n) && !parts.some(p => p.keys.some(k => TL.saves.hit(k, n))));
  assert.deepEqual(lost, [], 'stored, but in no part of look.resets');
  assert.ok(parts[0] && new Set(parts.map(p => p.id)).size === parts.length);
  for (const p of parts) { assert.ok(p.label, p.id); for (const w of p.with) assert.ok(parts.some(x => x.id === w), p.id + ' goes with ' + w); }
});
test('reset: no game\'s names can be mistaken for another\'s, or for what every game shares', () => {
  for (const a of GAMES.concat('settings', 'name', 'net-reply')) for (const b of GAMES) assert.ok(a === b || !(a + '-').startsWith(b + '-'), a + ' / ' + b);
});

test('reset: the whole game goes, nothing else does, and version 1\'s saves do not fill it up again', () => {
  const others = { 'tl2-settings': '{"sound":false,"speed":1,"text":1,"lang":"auto"}', 'tl2-stackjack-game': 'theirs', 'pokemon-roll-dex': '{"1":1}', 'pokemon-roll-save': 'v1 game', 'tl-sync': '{"x":1}', 'tl2-name': 'Pat' };
  const { TL, box, G } = world('pokemon-roll', Object.assign({ 'tl2-pokemon-roll-game': 'g', 'tl2-pokemon-roll-slot:3': 's', 'tl2-pokemon-roll-look-dex': '{}', 'tl2-pokemon-roll-look-carried': '1', 'tl2-pokemon-roll-something-new': 'x' }, others)), ls = box.localStorage;
  TL.saves.reset(G, TL.saves.parts(G).map(p => p.id), 1000);
  assert.deepEqual([...ls._m.keys()].filter(k => k.startsWith('tl2-pokemon-roll-')), []);
  for (const k of Object.keys(others)) assert.equal(ls.getItem(k), others[k], k);
  assert.equal(ls.getItem('tl2-reset:pokemon-roll'), '{"*":1000}');
  // the page still open has the old game in memory: nothing it writes is kept
  ls.setItem('tl2-pokemon-roll-game', 'the old one'); assert.equal(ls.getItem('tl2-pokemon-roll-game'), null);
  ls.setItem('tl2-stackjack-game', 'on'); assert.equal(ls.getItem('tl2-stackjack-game'), 'on');
  // the next visit: version 1's Pokédex stays where it is
  const next = world('pokemon-roll', Object.fromEntries(ls._m)), l2 = next.box.localStorage;
  next.TL.saves.carry('pokemon-roll', 'look-carried', [['look-dex', 'dex', 'pokemon-roll-dex']]);
  assert.equal(l2.getItem('tl2-pokemon-roll-look-dex'), null); assert.equal(l2.getItem('tl2-pokemon-roll-look-carried'), '1');
  l2.setItem('tl2-pokemon-roll-game', 'a new one'); assert.equal(l2.getItem('tl2-pokemon-roll-game'), 'a new one');
  // and a device that was never reset still gets it, once
  const fresh = world('pokemon-roll', { 'pokemon-roll-dex': '{"1":1}' });
  fresh.TL.saves.carry('pokemon-roll', 'look-carried', [['look-dex', 'tl2-pokemon-roll-dex', 'pokemon-roll-dex']]); assert.equal(fresh.box.localStorage.getItem('tl2-pokemon-roll-look-dex'), '{"1":1}');
});
test('reset: only what is ticked goes, with what cannot stay without it; settings still read from the old names are kept first', () => {
  const { TL, box, G } = world('advanced-counting', { 'tl2-advanced-counting-look-records': '{}', 'tl2-advanced-counting-game': 'g', 'tl2-advanced-counting-settings': '{"text":1.4}' }), ls = box.localStorage;
  TL.saves.reset(G, ['scores'], 5);
  assert.equal(ls.getItem('tl2-advanced-counting-look-records'), null); assert.equal(ls.getItem('tl2-advanced-counting-game'), 'g');
  assert.equal(JSON.parse(ls.getItem('tl2-settings')).text, 1.4);
  const ff = world('fossil-frenzy'); assert.deepEqual(plain(ff.TL.saves.closure(ff.TL.saves.parts(ff.G), ['campaign'])).sort(), ['campaign', 'game'], 'a campaign game left on the table would unlock levels in the new campaign');
});

// ---------------- the real pages ----------------
let JSDOM = null;
for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { JSDOM = require(d); break; } catch (e) { /* next */ } }
const skip = !JSDOM && 'needs jsdom';
const later = ms => new Promise(r => setTimeout(r, ms));
async function page(id, saved) {
  const errors = [], vc = new JSDOM.VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented|parse CSS/.test(e.message)) errors.push(e.message + ' ' + (e.detail && e.detail.stack || '')); }); vc.on('error', (...a) => errors.push(a.join(' ')));
  let html = read(`v2/games/${id}/index.html`).replace(/TL\.run\((\w+)(?:, \{)?/, (t, g) => `window.APP = TL.run(window.GAME = ${g}, { reload: () => { window.RELOADED = true; }${/\{$/.test(t) ? ',' : ' }'}`).replace(/<script type="(text\/csv|application\/json)" id="([\w-]+)" src="([^"]+)"><\/script>/g, (t, type, n, src) => `<script type="${type}" id="${n}">${read(path.join('v2/games', id, src))}</script>`);
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (t, src) => (/all\.js$/.test(src) ? engineFiles().map(f => 'v2/engine/' + f + '.js') : ['v2/games/' + id + '/' + src]).map(f => `<script>${read(f).replace(/<\/script/gi, '<\\/script')}</script>`).join('\n'));
  const dom = new JSDOM.JSDOM(html, { url: 'https://library.test/v2/games/' + id + '/index.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {};
    w.HTMLCanvasElement.prototype.getContext = () => null;
    for (const [k, v] of Object.entries(saved || {})) w.localStorage.setItem(k, v);
  } });
  await later(60);
  return { w: dom.window, d: dom.window.document, errors, close: () => dom.window.close(), all: () => Object.fromEntries(Object.keys(dom.window.localStorage).map(k => [k, dom.window.localStorage.getItem(k)])) };
}
const tap = (p, el) => { assert.ok(el, 'the button is there'); el.dispatchEvent(new p.w.MouseEvent('click', { bubbles: true, cancelable: true })); };
const button = (p, re, sel = 'button') => [...p.d.querySelectorAll(sel)].find(b => re.test(b.textContent));

for (const id of GAMES) test('the page: ' + id + ' played by a second profile keeps everything in their own names, and says who is playing', { skip }, async () => {
  const first = { ['tl2-' + id + '-game']: 'the first person\u2019s' }, p = await page(id, Object.assign({ 'tl2-@emily-profile': '{"name":"Emily","made":1}', 'tl-sync-who': 'emily', [id + '-save']: 'version 1' }, first));
  try {
    assert.match(p.d.body.textContent, /Playing as Emily/); assert.ok(!button(p, /^Continue/), 'the first person\u2019s game is not theirs');
    p.w.TL.settings.open(); await later(10); assert.match(p.d.querySelector('.sh-card[aria-label="Settings"]').textContent, /playing as Emily/); tap(p, p.d.querySelector('.sh-card [data-a=done]'));
    const G = p.w.GAME, n = id === 'kingslayer' ? 4 : Math.max(G.seats.min, 1), options = { kingslayer: { houses: 4, level: 'normal' }, stackjack: { seats: ['human', 'medium'] } }[id]; p.w.APP.newGame(Array.from({ length: n }, (_, i) => ({ kind: i ? 'bot' : 'human', level: 'easy', name: 'P' + i })), { seed: 7, options }); await later(80);
    const all = p.all(); assert.ok(Object.keys(all).some(k => k.startsWith('tl2-@emily-' + id + '-')), 'saved as hers');
    assert.deepEqual(Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith('tl2-' + id))), first);
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
for (const id of GAMES) test('the page: ' + id + ' opens Settings from its own screen, every row works, and a reset leaves a clean start', { skip }, async () => {
  const p = await page(id, { ['tl2-' + id + '-undo']: 'playtest', 'tl2-other-game': 'x' });
  try {
    // its own way in: a Settings button on the front screen, or under More
    let b = button(p, /Settings/) || p.d.querySelector('[aria-label="Settings"]');
    if (!b) { tap(p, button(p, /^\s*(More|⋯|…)/) || p.d.querySelector('[data-act=more],[data-p=more]')); await later(20); b = button(p, /Settings/) || [...p.d.querySelectorAll('.srow')].filter(r => /Settings/.test(r.textContent)).map(r => r.querySelector('button'))[0]; }
    tap(p, b); await later(20);
    const card = () => p.d.querySelector('.sh-card[aria-label="Settings"]');
    assert.ok(card(), 'the engine\'s Settings screen'); assert.equal(p.d.querySelectorAll('.sh-card').length, 1);
    // each choice can be picked, and shows as picked
    const n = card().querySelectorAll('.sh-seg').length; assert.ok(n >= 3);
    for (let i = 0; i < n; i++) { const seg = card().querySelectorAll('.sh-seg')[i], off = [...seg.querySelectorAll('button:not(.on)')]; if (!off.length) continue; const label = seg.getAttribute('aria-label'), pick = label === 'Language' ? off.find(b => /English/.test(b.textContent)) : off[off.length - 1], want = pick.textContent; tap(p, pick); const now = [...card().querySelectorAll('.sh-seg')].find(s => s.getAttribute('aria-label') === label); assert.equal(now.querySelector('.on').textContent, want, label); }
    for (const x of card().querySelectorAll('[data-run]')) if (!/\u2026$|gallery|rules/i.test(x.textContent)) { tap(p, card().querySelector(`[data-run="${x.dataset.run}"]`)); }
    assert.ok(p.all()['tl2-settings'], 'the shared ones are kept in one place'); assert.equal(p.all()['tl2-' + id + '-settings'], undefined);
    // Reset game data: everything ticked; keeping the data is the big button and changes nothing
    tap(p, card().querySelector('[data-a=reset]')); await later(20);
    let ask = p.d.querySelector('.sh-card[aria-label="Reset game data"]'); assert.ok(ask);
    const boxes = [...ask.querySelectorAll('input[type=checkbox]')], parts = p.w.TL.saves.parts(p.w.GAME).length;
    assert.ok(boxes.every(x => x.checked)); assert.equal(boxes.length, parts === 1 ? 0 : parts, 'one part shows no checkbox');
    assert.match(ask.textContent, /version 1/); assert.ok(ask.querySelector('.go').textContent === 'Keep my data');
    const before = p.all(); tap(p, ask.querySelector('[data-a=no]')); await later(20); assert.deepEqual(p.all(), before); assert.ok(card(), 'back in Settings');
    tap(p, card().querySelector('[data-a=reset]')); await later(20);
    ask = p.d.querySelector('.sh-card[aria-label="Reset game data"]'); assert.equal(ask.querySelector('.danger').textContent, 'Reset the whole game'); tap(p, ask.querySelector('.danger')); await later(40);
    assert.ok(p.w.RELOADED, 'the page starts again');
    const after = p.all(); assert.deepEqual(Object.keys(after).filter(k => k.startsWith('tl2-' + id + '-')), []); assert.equal(after['tl2-other-game'], 'x'); assert.equal(after['tl2-settings'], before['tl2-settings']);
    assert.deepEqual(p.errors, []);
    // and opens as new
    const q = await page(id, after); try { assert.ok(q.d.body.textContent.length > 20); assert.ok(!button(q, /^Continue/)); assert.deepEqual(q.errors, []); } finally { q.close(); }
  } finally { p.close(); }
});
test('the page: a reset in the middle of a game, only the part that is ticked; online with others, it leaves them first', { skip }, async () => {
  const p = await page('fossil-frenzy', { 'tl2-fossil-frenzy-campaign': '{"beaten":["novice"]}', 'tl2-fossil-frenzy-look-tips': '["a"]' });
  try {
    let left = 0; const T = p.w.TL.table; T.state = Object.assign(T.state || {}, { session: { role: 'host' } }); T.leave = () => { left++; T.state.session = null; };
    p.w.TL.settings.open(); tap(p, p.d.querySelector('[data-a=reset]')); await later(20);
    const ask = () => p.d.querySelector('.sh-card[aria-label="Reset game data"]'); assert.match(ask().textContent, /ends the game for everyone/);
    for (const id of ['campaign', 'game', 'choices']) { const x = ask().querySelector(`[data-p="${id}"]`); if (!x.checked) continue; x.checked = false; x.dispatchEvent(new p.w.Event('change', { bubbles: true })); }
    assert.equal(ask().querySelector('.danger').textContent, 'Reset what is ticked'); tap(p, ask().querySelector('.danger')); await later(600);
    assert.equal(left, 1); assert.ok(p.w.RELOADED); const all = p.all(); assert.ok(all['tl2-fossil-frenzy-campaign']); assert.equal(all['tl2-fossil-frenzy-look-tips'], undefined); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
