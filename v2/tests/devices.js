// Stand-ins for the sync tests: D1 (Node's own SQLite) under the site's Worker, and devices, each with its own saves and the
// scripts a page has (engine/profiles.js, saves.js, settings.js, and sync/client.js as the build pastes it).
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
  // (worker.js brings in room.js, playing online: put in its place here, since this copy is not a file)
  const room = fs.readFileSync(path.join(ROOT, 'v2/engine/sync/room.js'), 'utf8').replace(/\bCODE\b/g, 'ROOM_CODE');
  const src = fs.readFileSync(path.join(ROOT, 'v2/engine/sync/worker.js'), 'utf8').replace(/^import .*$/m, '').replace(/^export \{ Room \};$/m, () => room);
  return (await import('data:text/javascript,' + encodeURIComponent(src))).default;
}
function server(worker, env) {
  return (url, init) => worker.fetch(new Request(new URL(url, ORIGIN).href, init), env);
}

// one device: its own localStorage (a Storage class of its own, since the client watches Storage.prototype), and a page
// (room: how many characters fit, for a browser that is full)
function device(net, { apply = true, storage, online = true, running, room = Infinity } = {}) {
  class Storage {
    constructor() { this._m = new Map(storage ? storage._m : []); }
    get length() { return this._m.size; }
    key(i) { return [...this._m.keys()][i] ?? null; }
    getItem(k) { return this._m.has(String(k)) ? this._m.get(String(k)) : null; }
    setItem(k, v) { k = String(k); v = String(v); let n = k.length + v.length; for (const [a, b] of this._m) if (a !== k) n += a.length + b.length; if (n > ls.room) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; } this._m.set(k, v); }
    removeItem(k) { this._m.delete(String(k)); }
    clear() { this._m.clear(); }
  }
  const ls = new Storage(), shown = [], ev = {}; ls.room = room;
  const doc = { visibilityState: 'visible', body: { appendChild: el => shown.push(el) }, addEventListener: (t, f) => { ev[t] = f; },
    createElement: () => { const el = { style: {}, setAttribute() {}, addEventListener() {}, remove() { el.gone = true; }, querySelectorAll: () => [{ addEventListener: (t, f) => { el.reload = f; } }, { addEventListener() {} }], querySelector: () => ({ addEventListener() {} }) }; return el; } };
  const win = { localStorage: ls, navigator: { onLine: online }, document: doc, location: { href: ORIGIN + '/games/x/index.html', reload() { win.reloaded = true; } },
    fetch: (...a) => net(...a), setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, addEventListener() {}, crypto: globalThis.crypto, btoa, URL, JSON, Math, Date, Object, Array, String, Uint8Array, Error, Promise };
  win.window = win;
  const ctx = vm.createContext(win);
  for (const f of ['profiles', 'store', 'achievements', 'saves', 'pack', 'files', 'settings']) vm.runInContext(fs.readFileSync(path.join(ROOT, `v2/engine/${f}.js`), 'utf8'), ctx, { filename: f + '.js' });
  win.TL.running = running;
  const src = fs.readFileSync(path.join(ROOT, 'v2/engine/sync/client.js'), 'utf8').replace("'__ROOT__'", '"../../"').replace('apply = __APPLY__', 'apply = ' + apply);
  vm.runInContext(src, ctx, { filename: 'client.js' });
  return { ls, S: win.TLSync, P: win.TL.profiles, win, shown, storage: ls };
}

module.exports = { skip, ORIGIN, d1, loadWorker, server, device };
