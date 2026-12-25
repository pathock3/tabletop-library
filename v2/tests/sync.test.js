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
function device(net, { apply = true, storage, online = true } = {}) {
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
    createElement: () => { const el = { style: {}, setAttribute() {}, addEventListener() {}, remove() { el.gone = true; }, querySelectorAll: () => [{ addEventListener: (t, f) => { el.reload = f; } }, { addEventListener() {} }] }; return el; } };
  const win = { localStorage: ls, navigator: { onLine: online }, document: doc, location: { href: ORIGIN + '/games/x/index.html', reload() { win.reloaded = true; } },
    fetch: (...a) => net(...a), setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, addEventListener() {}, crypto: globalThis.crypto, btoa, URL, JSON, Math, Date, Object, Array, String, Uint8Array, Error, Promise };
  win.window = win;
  const src = fs.readFileSync(path.join(ROOT, 'v2/engine/sync/client.js'), 'utf8').replace("'__ROOT__'", '"../../"').replace('apply = __APPLY__', 'apply = ' + apply);
  vm.runInContext(src, vm.createContext(win), { filename: 'client.js' });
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
  for (const [rel, applies] of [['index.html', true], ['v2/index.html', true], ['offline/index.html', true], ['games/one-more/index.html', false], ['v2/games/pokemon-roll/index.html', false]]) {
    const html = fs.readFileSync(path.join(dir, rel), 'utf8');
    const i = html.indexOf('<script data-from="engine/sync/client.js">'), j = html.indexOf('<script data-from="engine/offline/register.js">');
    assert.ok(i > 0 && j > i, rel);
    assert.match(html, new RegExp('apply = ' + applies), rel);
  }
  const wr = fs.readFileSync(path.join(ROOT, 'wrangler.jsonc'), 'utf8');
  assert.match(wr, /"main": "v2\/engine\/sync\/worker\.js"/);
  assert.match(wr, /"run_worker_first": \["\/api\/\*"\]/, 'only /api/ reaches the worker; every page is served as before');
});
