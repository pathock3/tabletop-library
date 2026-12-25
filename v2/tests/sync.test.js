// Save syncing (engine/sync/): the Cloudflare side (worker.js) on a stand-in for D1 (Node's own SQLite), and the
// device side (client.js, as the build pastes it into a page) on stand-in devices, each with its own saves.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { ROOT } = require('./helpers');

let sqlite = null;
try { process.removeAllListeners('warning'); sqlite = require('node:sqlite'); } catch (e) { /* older Node: skipped */ }
const skip = !sqlite && 'needs node:sqlite (Node 22.5 or newer)';
const ORIGIN = 'https://library.test';

// D1's shape over SQLite: prepare().bind().first() / all() / run(), and batch() as one transaction
function d1() {
  const db = new sqlite.DatabaseSync(':memory:');
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) || null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => { db.prepare(sql).run(...args); return { success: true }; },
    _run: () => db.prepare(sql).run(...args),
  });
  return { raw: db, prepare: sql => stmt(sql), batch: async list => { db.exec('BEGIN'); try { for (const s of list) s._run(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } return []; } };
}
async function loadWorker() {
  const src = fs.readFileSync(path.join(ROOT, 'v2/engine/sync/worker.js'), 'utf8');
  return (await import('data:text/javascript,' + encodeURIComponent(src))).default;
}
function server(worker, env) {
  return (url, init) => worker.fetch(new Request(new URL(url, ORIGIN).href, init), env);
}

// one device: its own localStorage (a Storage class of its own, since the client watches Storage.prototype), and a page
function device(net, { apply = true, storage, online = true, running } = {}) {
  class Storage {
    constructor() { this._m = new Map(storage ? storage._m : []); }
    get length() { return this._m.size; }
    key(i) { return [...this._m.keys()][i] ?? null; }
    getItem(k) { return this._m.has(String(k)) ? this._m.get(String(k)) : null; }
    setItem(k, v) { this._m.set(String(k), String(v)); }
    removeItem(k) { this._m.delete(String(k)); }
    clear() { this._m.clear(); }
  }
  const ls = new Storage(), shown = [], ev = {};
  const doc = { visibilityState: 'visible', body: { appendChild: el => shown.push(el) }, addEventListener: (t, f) => { ev[t] = f; },
    createElement: () => { const el = { style: {}, setAttribute() {}, addEventListener() {}, remove() { el.gone = true; }, querySelectorAll: () => [{ addEventListener: (t, f) => { el.reload = f; } }, { addEventListener() {} }], querySelector: () => ({ addEventListener() {} }) }; return el; } };
  const win = { localStorage: ls, navigator: { onLine: online }, document: doc, location: { href: ORIGIN + '/games/x/index.html', reload() { win.reloaded = true; } },
    fetch: (...a) => net(...a), setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, addEventListener() {}, crypto: globalThis.crypto, btoa, URL, JSON, Math, Date, Object, Array, String, Uint8Array, Error, Promise };
  win.window = win;
  const ctx = vm.createContext(win);
  for (const f of ['saves', 'settings']) vm.runInContext(fs.readFileSync(path.join(ROOT, `v2/engine/${f}.js`), 'utf8'), ctx, { filename: f + '.js' });
  win.TL.running = running;
  const src = fs.readFileSync(path.join(ROOT, 'v2/engine/sync/client.js'), 'utf8').replace("'__ROOT__'", '"../../"').replace('apply = __APPLY__', 'apply = ' + apply);
  vm.runInContext(src, ctx, { filename: 'client.js' });
  return { ls, S: win.TLSync, win, shown, storage: ls };
}

test('sync server: answers "not set up" without its database, and leaves every other address to the published files', { skip }, async () => {
  const w = await loadWorker();
  const none = await server(w, { ASSETS: { fetch: () => new Response('the page') } })('/api/sync', { method: 'POST', headers: { 'X-TL-Sync': 'a'.repeat(22) }, body: '{}' });
  assert.equal(none.status, 503); assert.equal((await none.json()).setup, true);
  const page = await server(w, { ASSETS: { fetch: () => new Response('the page') } })('/games/x/');
  assert.equal(await page.text(), 'the page');
  // a file that is not there: "not found" is never kept, whatever the published cache rule for that folder says
  const gone = await server(w, { ASSETS: { fetch: () => new Response('no', { status: 404, headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } }) } })('/v2/files/engine-0123456789abcdef.js');
  assert.equal(gone.status, 404); assert.equal(gone.headers.get('Cache-Control'), 'no-store');
});

test('sync: two devices share their saves, newer wins, and the save it replaced can be restored', { skip }, async () => {
  const w = await loadWorker(), env = { DB: d1() }, net = server(w, env);
  // the iPad has played; it starts syncing
  const ipad = device(net);
  ipad.ls.setItem('tl2-one-more-save', 'ipad round 5'); ipad.ls.setItem('omgbabies-save', 'ipad babies');
  await ipad.S.start();
  assert.equal(ipad.S.status().at > 0, true, 'synced');
  assert.equal(ipad.S.status().waiting, 0);
  const code = ipad.S.status().code;
  assert.match(code, /^[A-Za-z0-9_-]{22}$/);
  assert.match(ipad.S.status().link, /\/offline\/index\.html#sync=/);
  assert.ok(!JSON.stringify(env.DB.raw.prepare('SELECT * FROM sync_codes').all()).includes(code), 'only a fingerprint of the code is stored');
  // the iPhone has an older game of its own and links up: the synced saves win, its own new ones go up
  const phone = device(net);
  phone.ls.setItem('tl2-one-more-save', 'phone round 1'); phone.ls.setItem('kingslayer-rules', 'phone rules');
  await phone.S.link(code);
  assert.equal(phone.ls.getItem('tl2-one-more-save'), 'ipad round 5');
  assert.equal(phone.ls.getItem('omgbabies-save'), 'ipad babies');
  await ipad.S.sync();
  assert.equal(ipad.ls.getItem('kingslayer-rules'), 'phone rules');
  const h = await phone.S.history();
  assert.equal(h.saves.find(s => s.k === 'tl2-one-more-save').prev_t, 1, 'the iPhone\u2019s own game is kept as the earlier save');
  // restoring swaps them, on every device
  await phone.S.restore('tl2-one-more-save');
  assert.equal(phone.ls.getItem('tl2-one-more-save'), 'phone round 1');
  await ipad.S.sync();
  assert.equal(ipad.ls.getItem('tl2-one-more-save'), 'phone round 1');
  // both play offline; the later save wins when they come back
  ipad.win.navigator.onLine = false; phone.win.navigator.onLine = false;
  ipad.ls.setItem('omgbabies-save', 'ipad offline');
  await new Promise(r => setTimeout(r, 5));
  phone.ls.setItem('omgbabies-save', 'phone offline, later');
  assert.equal((await ipad.S.sync()).err, 'offline'); assert.equal(ipad.S.status().waiting, 1);
  ipad.win.navigator.onLine = true; phone.win.navigator.onLine = true;
  await ipad.S.sync(); await phone.S.sync(); await ipad.S.sync();
  assert.equal(ipad.ls.getItem('omgbabies-save'), 'phone offline, later');
  assert.equal(phone.ls.getItem('omgbabies-save'), 'phone offline, later');
  // a removed save is removed everywhere
  phone.ls.removeItem('kingslayer-rules'); await phone.S.sync(); await ipad.S.sync();
  assert.equal(ipad.ls.getItem('kingslayer-rules'), null);
});

test('sync: inside a game, saves from another device wait for a reload instead of changing under the game', { skip }, async () => {
  const w = await loadWorker(), env = { DB: d1() }, net = server(w, env);
  const ipad = device(net); ipad.ls.setItem('tl2-one-more-save', 'v1'); await ipad.S.start();
  const code = ipad.S.status().code;
  const phoneLib = device(net); await phoneLib.S.link(code);
  ipad.ls.setItem('tl2-one-more-save', 'v2'); await ipad.S.sync();
  // the iPhone is in a game: nothing changes, a bar offers the reload
  const inGame = device(net, { apply: false, storage: phoneLib.storage });
  await inGame.S.sync();
  assert.equal(inGame.ls.getItem('tl2-one-more-save'), 'v1');
  assert.equal(inGame.shown.length, 1, 'the bar is shown');
  // not reloaded: the next page that may change saves still gets it
  const lib = device(net, { storage: inGame.storage });
  await lib.S.sync();
  assert.equal(lib.ls.getItem('tl2-one-more-save'), 'v2');
  // reloaded from the bar: the new save is put in and the closing game cannot write over it
  ipad.ls.setItem('tl2-one-more-save', 'v3'); await ipad.S.sync();
  const g2 = device(net, { apply: false, storage: lib.storage });
  await g2.S.sync();
  g2.shown[0].reload();
  assert.equal(g2.win.reloaded, true);
  g2.ls.setItem('tl2-one-more-save', 'old game state, written as the page closes');
  assert.equal(g2.ls.getItem('tl2-one-more-save'), 'v3');
});

// ---- Reset game data (engine/saves.js) on synced devices ----
const POKE = { id: 'poke', look: { resets: [{ id: 'dex', label: 'Pokédex', keys: ['look-dex'] }] } };          // a game with two parts: the game and the Pokédex
const pokeAll = { 'tl2-poke-game': 'battle', 'tl2-poke-look-dex': '25 caught', 'tl2-other-game': 'other', 'poke-save': 'version 1' };
async function pair() {
  const w = await loadWorker(), env = { DB: d1() }, net = server(w, env), a = device(net);
  for (const [k, v] of Object.entries(pokeAll)) a.ls.setItem(k, v);
  await a.S.start(); const b = device(net); await b.S.link(a.S.status().code);
  assert.equal(b.ls.getItem('tl2-poke-look-dex'), '25 caught');
  return { env, net, a, b, code: a.S.status().code, again: d => device(net, { storage: d.storage }) };          // (again: the page opened again on the same device)
}
const has = d => Object.keys(pokeAll).map(k => d.ls.getItem(k));
const row = (env, k) => env.DB.raw.prepare('SELECT v, prev FROM sync_saves WHERE k = ?').get(k);

test('sync: a reset game is deleted on the other devices too, and nothing else is', { skip }, async () => {
  const p = await pair();
  p.a.win.TL.saves.reset(POKE); await p.a.S.sync(); await p.b.S.sync();
  assert.deepEqual(has(p.b), [null, null, 'other', 'version 1']); assert.deepEqual(has(p.a), [null, null, 'other', 'version 1']);
  // the last copy from before the reset can be brought back, until something new is saved over it
  const h = (await p.b.S.history()).saves; assert.ok(!h.some(s => s.k.startsWith('tl2-reset:')), 'the marks are not offered as saves');
  await p.b.S.restore('tl2-poke-game'); const a1 = p.again(p.a); await a1.S.sync(); assert.equal(p.b.ls.getItem('tl2-poke-game'), 'battle'); assert.equal(a1.ls.getItem('tl2-poke-game'), 'battle');
  // a new game afterwards is an ordinary save again, from either device
  const a2 = p.again(p.a); a2.ls.setItem('tl2-poke-game', 'new'); await a2.S.sync(); await p.b.S.sync(); assert.equal(p.b.ls.getItem('tl2-poke-game'), 'new');
  p.b.ls.setItem('tl2-poke-look-dex', '1 caught'); await p.b.S.sync(); await a2.S.sync(); assert.equal(a2.ls.getItem('tl2-poke-look-dex'), '1 caught');
});
test('sync: a device that was offline, or whose clock is ahead, cannot bring a reset game back', { skip }, async () => {
  const p = await pair();
  p.b.win.navigator.onLine = false; p.b.ls.setItem('tl2-poke-look-dex', '26 caught'); p.b.ls.setItem('tl2-poke-game', 'battle, later'); p.b.ls.setItem('tl2-poke-slot', 'a save the server never saw');
  p.a.win.TL.saves.reset(POKE); await p.a.S.sync();
  p.b.ls.setItem('tl2-poke-game', 'battle, after the reset');
  const st = JSON.parse(p.b.ls.getItem('tl-sync')); for (const k of Object.keys(st.dirty)) st.dirty[k] += 1e9;
  p.b.ls._m.set('tl-sync', JSON.stringify(st)); const b2 = p.again(p.b);          // (its clock runs far ahead)
  await b2.S.sync(); await p.a.S.sync();
  assert.deepEqual(has(b2), [null, null, 'other', 'version 1']); assert.equal(b2.ls.getItem('tl2-poke-slot'), null);
  assert.deepEqual(has(p.a), [null, null, 'other', 'version 1']); assert.equal(p.a.ls.getItem('tl2-poke-slot'), null);
  assert.equal(row(p.env, 'tl2-poke-game').v, null); assert.equal(row(p.env, 'tl2-poke-slot').prev, 'a save the server never saw', 'kept as the earlier save');
  // from here on it plays on normally, though the reset came from a clock that is behind
  b2.ls.setItem('tl2-poke-game', 'fresh'); await b2.S.sync(); const a2 = p.again(p.a); await a2.S.sync(); assert.equal(a2.ls.getItem('tl2-poke-game'), 'fresh');
});
test('sync: a reset made offline goes up later and still wins; a page from before resets existed cannot undo it', { skip }, async () => {
  const p = await pair();
  p.a.win.navigator.onLine = false; p.a.win.TL.saves.reset(POKE); await p.a.S.sync();
  await new Promise(r => setTimeout(r, 5)); p.b.ls.setItem('tl2-poke-look-dex', '30 caught'); await p.b.S.sync();
  p.a.win.navigator.onLine = true; await p.a.S.sync(); await p.b.S.sync();
  assert.deepEqual(has(p.a), [null, null, 'other', 'version 1']); assert.deepEqual(has(p.b), [null, null, 'other', 'version 1']);
  const r = await (await p.net('/api/sync', { method: 'POST', headers: { 'X-TL-Sync': p.code }, body: JSON.stringify({ since: 0, changes: [{ k: 'tl2-poke-game', v: 'old page', t: Date.now() + 5e8 }] }) })).json();
  assert.equal(r.changes.find(c => c.k === 'tl2-poke-game').v, null); assert.equal(row(p.env, 'tl2-poke-game').v, null);
});
test('sync: resetting one part leaves the rest, and two devices\u2019 resets add up', { skip }, async () => {
  const p = await pair();
  p.a.win.TL.saves.reset(POKE, ['dex']); p.b.win.TL.saves.reset(POKE, ['game']);
  await p.a.S.sync(); await p.b.S.sync(); await p.a.S.sync();
  for (const d of [p.a, p.b]) { assert.deepEqual(has(d), [null, null, 'other', 'version 1']); assert.ok(d.win.TL.saves.marks('poke')['look-dex'] && d.win.TL.saves.marks('poke').game); }
  const q = await pair(); q.a.win.TL.saves.reset(POKE, ['dex']); await q.a.S.sync(); await q.b.S.sync();
  assert.deepEqual(has(q.b), ['battle', null, 'other', 'version 1']);
});
test('sync: a game open on another device stops when it is reset, and what it still writes is not kept', { skip }, async () => {
  const p = await pair(), open = device(p.net, { apply: false, storage: p.b.storage, running: 'poke' });
  p.a.win.TL.saves.reset(POKE); await p.a.S.sync(); await open.S.sync();
  assert.equal(open.shown.length, 1); assert.match(open.shown[0].innerHTML, /This game was reset/);
  open.ls.setItem('tl2-poke-game', 'the old game, saved again'); assert.equal(open.ls.getItem('tl2-poke-game'), null);
  await open.S.sync(); await p.a.S.sync(); assert.deepEqual(has(p.a), [null, null, 'other', 'version 1']);
  // another game open there is left alone
  const q = await pair(), other = device(q.net, { apply: false, storage: q.b.storage, running: 'other' });
  q.a.win.TL.saves.reset(POKE); await q.a.S.sync(); await other.S.sync(); assert.equal(other.shown.length, 0); assert.equal(other.ls.getItem('tl2-poke-game'), null);
});
test('sync: linking a device up does not reset the others with a reset it made by itself; the shared settings change at once', { skip }, async () => {
  const p = await pair(), c = device(p.net);
  c.ls.setItem('tl2-poke-game', 'c'); c.win.TL.saves.reset(POKE); const c2 = p.again(c); await c2.S.link(p.code); await p.a.S.sync();
  assert.equal(p.a.ls.getItem('tl2-poke-look-dex'), '25 caught'); assert.equal(c2.ls.getItem('tl2-poke-look-dex'), '25 caught');
  const open = device(p.net, { apply: false, storage: p.b.storage, running: 'poke' });
  p.a.win.TL.settings.set('sound', false); await p.a.S.sync(); await open.S.sync();
  assert.equal(open.win.TL.settings.values.sound, false); assert.equal(open.shown.length, 0, 'no bar asks for a reload');
});

test('sync server: limits (one save too big is skipped, a full code, too many new codes) and forgetting a code', { skip }, async () => {
  const w = await loadWorker(), env = { DB: d1() }, net = server(w, env);
  const a = device(net);
  a.ls.setItem('pokemon-big', 'x'.repeat(950 * 1024)); a.ls.setItem('small', 'ok');
  await a.S.start();
  assert.deepEqual([...a.S.status().tooBig], ['pokemon-big']);
  assert.equal(a.S.status().err, '');
  const b = device(net); await b.S.link(a.S.status().code);
  assert.equal(b.ls.getItem('small'), 'ok');
  // new codes from one connection are limited
  const post = code => net('/api/sync', { method: 'POST', headers: { 'X-TL-Sync': code, 'CF-Connecting-IP': '1.2.3.4' }, body: JSON.stringify({ since: 0, changes: [{ k: 'a', v: 'b', t: 1 }] }) });
  const codes = Array.from({ length: 11 }, (_, i) => ('code' + i).padEnd(22, 'x'));
  for (const c of codes.slice(0, 10)) assert.equal((await post(c)).status, 200);
  assert.equal((await post(codes[10])).status, 429);
  // forgetting deletes everything under the code
  await a.S.forget();
  assert.equal(a.S.status().linked, false);
  assert.equal(env.DB.raw.prepare('SELECT COUNT(*) AS n FROM sync_saves WHERE k = ?').get('small').n, 0);
  assert.equal((await net('/api/sync', { method: 'POST', headers: { 'X-TL-Sync': 'bad code' }, body: '{}' })).status, 400);
});

test('sync: every published page carries the device side, before the offline copy, and only the libraries and Play offline put saves in straight away', { skip }, () => {
  const os = require('os'), { execFileSync } = require('child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-sync-'));
  execFileSync('node', [path.join(ROOT, 'tools', 'build.js'), dir], { stdio: 'ignore' });
  for (const [rel, applies] of [['index.html', true], ['v2/index.html', true], ['offline/index.html', true], ['v2/games/one-more/index.html', false], ['v2/games/pokemon-roll/index.html', false]]) {
    const html = fs.readFileSync(path.join(dir, rel), 'utf8');
    const i = html.indexOf('<script data-from="engine/sync/client.js">'), j = html.indexOf('<script data-from="engine/offline/register.js">');
    assert.ok(i > 0 && j > i, rel);
    assert.match(html, new RegExp('apply = ' + applies), rel);
  }
  const wr = fs.readFileSync(path.join(ROOT, 'wrangler.jsonc'), 'utf8');
  assert.match(wr, /"main": "v2\/engine\/sync\/worker\.js"/);
  assert.match(wr, /"run_worker_first": \["\/api\/\*"\]/, 'only /api/ reaches the worker; every page is served as before');
});

// ---- the Play offline page's sync panel: a sync link that is opened always says what happened ----
let JSDOM = null;
for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { JSDOM = require(d).JSDOM; break; } catch (e) { /* next */ } }
test('sync panel: opening a sync link asks, then confirms what came over; a link already used, cut short or pasted says so too', { skip: skip || (!JSDOM && 'needs jsdom') }, async () => {
  const w = await loadWorker(), net = server(w, { DB: d1() });
  const ipad = device(net); ipad.ls.setItem('tl2-one-more-game', 'round 5'); ipad.ls.setItem('tl2-stackjack-game', 'x'); await ipad.S.start();
  const link = ipad.S.status().link, code = ipad.S.status().code;
  const html = fs.readFileSync(path.join(ROOT, 'v2/engine/offline/page.html'), 'utf8').replace('</body>', () => '<script>' + fs.readFileSync(path.join(ROOT, 'v2/engine/sync/client.js'), 'utf8').replace("'__ROOT__'", '"../"').replace('apply = __APPLY__', 'apply = true') + '</script></body>');
  const open = async hash => {
    const dom = new JSDOM(html, { url: ORIGIN + '/offline/' + hash, runScripts: 'dangerously', beforeParse(win) { win.fetch = (u, i) => net(u, i); win.Element.prototype.scrollIntoView = () => {}; } });
    const d = dom.window.document, tick = () => new Promise(r => setTimeout(r, 30));
    await tick();
    return { dom, d, tick, box: () => d.getElementById('sync'), text: () => d.getElementById('sync').textContent, tap: async a => { d.querySelector('#sync [data-a=' + a + ']').click(); await tick(); await tick(); } };
  };
  let p = await open('#sync=' + code);
  assert.match(p.text(), /Link this device\?/); assert.ok(p.box().compareDocumentPosition(p.d.getElementById('status')) & 4, 'at the top of the page');
  assert.equal(p.dom.window.location.hash, '', 'the code does not stay in the address');
  await p.tap('link');
  assert.match(p.text(), /This device is linked/); assert.match(p.text(), /From now on your saves stay the same/);
  assert.equal(p.dom.window.localStorage.getItem('tl2-one-more-game'), 'round 5');
  // the same link again, put in the address bar while the page is open
  p.dom.window.location.hash = '#sync=' + code; await p.tick(); await p.tick();
  assert.match(p.text(), /already linked/); p.dom.window.close();
  p = await open('#sync=' + code.slice(0, 9)); assert.match(p.text(), /That sync link is incomplete/); p.dom.window.close();
  p = await open(''); await p.tap('paste');
  p.d.getElementById('pasted').value = 'hello'; await p.tap('pasted'); assert.match(p.text(), /not a sync link/);
  p.d.getElementById('pasted').value = ' ' + link + ' '; await p.tap('pasted'); assert.match(p.text(), /Link this device\?/);
  await p.tap('nolink'); assert.match(p.text(), /Nothing on this device changed/); assert.equal(p.dom.window.TLSync.status().linked, false); p.dom.window.close();
});
