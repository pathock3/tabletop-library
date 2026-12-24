// The offline copy (engine/offline/): the built /sw.js runs here in a stand-in for the browser, against a stand-in
// for the Cloudflare host (which sends games/x/index.html on to games/x/), with the internet on, slow and off.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const { ROOT } = require('./helpers');

const ORIGIN = 'https://library.test';
function buildSite() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-offline-'));
  execFileSync('node', [path.join(ROOT, 'tools', 'build.js'), dir], { stdio: 'ignore' });
  return dir;
}
const SITE = buildSite();
const published = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else published.push(path.relative(SITE, f).split(path.sep).join('/')); } })(SITE);

// the host: serves _site like Cloudflare's assets (index.html is answered with a redirect to the folder)
function host(files, log) {
  return async (input, init) => {
    const req = input instanceof Request ? input : new Request(input, init);
    const u = new URL(req.url); log && log.push(u.pathname);
    if (u.origin !== ORIGIN) throw new TypeError('Failed to fetch');
    let p = decodeURIComponent(u.pathname.slice(1));
    if (p === 'index.html' || p.endsWith('/index.html')) {
      const to = new URL(u.pathname.slice(0, -'index.html'.length), ORIGIN).href;
      if (req.redirect === 'manual') return Object.defineProperties(new Response(null), { type: { value: 'opaqueredirect' }, status: { value: 0 }, ok: { value: false } });
      const r = await host(files, null)(to); return Object.defineProperty(r, 'redirected', { value: true });
    }
    if (p === '' || p.endsWith('/')) p += 'index.html';
    if (!(p in files)) return new Response('not found', { status: 404 });
    const type = p.endsWith('.html') ? 'text/html; charset=utf-8' : p.endsWith('.png') ? 'image/png' : p.endsWith('.js') ? 'text/javascript' : 'application/manifest+json';
    const r = new Response(files[p], { status: 200, headers: { 'Content-Type': type } });
    Object.defineProperty(r, 'type', { value: 'basic' });
    return r;
  };
}
const siteFiles = dir => Object.fromEntries(published.map(f => [f, fs.readFileSync(path.join(dir, f))]));

// the browser: one origin, its Cache Storage and a service worker run from the built /sw.js
function browser(net) {
  const stores = new Map();
  const keyOf = r => (typeof r === 'string' ? r : r.url);
  const makeCache = () => { const m = new Map(); return {
    match: async r => { const v = m.get(keyOf(r)); return v ? v.clone() : undefined; },
    put: async (r, res) => { m.set(keyOf(r), res.clone()); },
    keys: async () => [...m.keys()].map(u => new Request(u)),
    delete: async r => m.delete(keyOf(r)), size: () => m.size } };
  const caches = {
    open: async n => { if (!stores.has(n)) stores.set(n, makeCache()); return stores.get(n); },
    keys: async () => [...stores.keys()],
    delete: async n => stores.delete(n),
    match: async r => { for (const c of stores.values()) { const v = await c.match(r); if (v) return v; } return undefined; },
  };
  function worker(source) {
    const on = {};
    const self = { registration: { scope: ORIGIN + '/' }, location: { href: ORIGIN + '/sw.js' }, addEventListener: (t, f) => { on[t] = f; },
      skipWaiting: async () => {}, clients: { claim: async () => {} } };
    const ctx = vm.createContext({ self, caches, fetch: (...a) => net.fetch(...a), Request, Response, Headers, URL, setTimeout, Promise, encodeURIComponent, decodeURI, Array, Object, Error, JSON });
    vm.runInContext(source, ctx, { filename: 'sw.js' });
    const fire = (type, extra) => { const waits = []; let resp = null; on[type]({ ...extra, waitUntil: p => waits.push(p), respondWith: p => { resp = p; } }); return { resp, waits }; };
    return {
      install: async () => { await Promise.all(fire('install').waits); }, activate: async () => { await Promise.all(fire('activate').waits); },
      async get(url, { navigate = true } = {}) {
        const req = new Request(new URL(url, ORIGIN).href, navigate ? { redirect: 'manual' } : {});
        Object.defineProperty(req, 'mode', { value: navigate ? 'navigate' : 'cors' });
        const f = fire('fetch', { request: req });
        const res = f.resp ? await f.resp : await net.fetch(req);
        Object.defineProperty(res, 'answeredAt', { value: Date.now() });
        await Promise.all(f.waits);
        return res;
      },
      async send(msg) {
        const got = [], f = fire('message', { data: msg, ports: [{ postMessage: x => got.push(x) }] });
        await Promise.all(f.waits); return got;
      },
    };
  }
  return { caches, stores, worker };
}
const swSource = (dir, wait) => fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').replace(/const PAGE_WAIT = \d+;/, 'const PAGE_WAIT = ' + (wait || 4000) + ';');

test('offline copy: every published page registers /sw.js from the top of the site, and /sw.js lists every file', () => {
  const sw = fs.readFileSync(path.join(SITE, 'sw.js'), 'utf8');
  const files = JSON.parse(/const FILES = (\{[\s\S]*?\});/.exec(sw)[1]);
  const keys = published.filter(f => !['_headers', '_redirects', 'sw.js'].includes(f)).map(f => f.replace(/(^|\/)index\.html$/, '$1'));
  assert.deepEqual(Object.keys(files).sort(), keys.sort());
  for (const f of published.filter(f => f.endsWith('index.html') && f !== 'games/loaded-blackjack/index.html')) {
    const html = fs.readFileSync(path.join(SITE, f), 'utf8');
    const m = /<script data-from="engine\/offline\/register\.js">[\s\S]*?var nav = navigator, root = "([^"]*)"/.exec(html);
    assert.ok(m, f + ' registers the offline copy');
    assert.equal(new URL(m[1] + 'sw.js', ORIGIN + '/' + f).href, ORIGIN + '/sw.js', f);
  }
  for (const [page, man] of [['index.html', 'manifest.webmanifest'], ['v2/index.html', 'v2/manifest.webmanifest']]) {
    assert.match(fs.readFileSync(path.join(SITE, page), 'utf8'), /<link rel="manifest" href="manifest\.webmanifest">\n<\/head>/, page);
    const m = JSON.parse(fs.readFileSync(path.join(SITE, man), 'utf8'));
    assert.equal(m.display, 'standalone');
    for (const i of m.icons) assert.ok(fs.existsSync(path.join(SITE, path.dirname(man), i.src)), man + ': ' + i.src);
    assert.equal(new URL(m.scope, ORIGIN + '/' + man).href, ORIGIN + '/', man + ': the whole site is one app');
  }
  assert.match(fs.readFileSync(path.join(SITE, '_headers'), 'utf8'), /\/\*\s+Cache-Control: no-cache/, '/sw.js is always checked for a new version');
});

test('offline copy: saved once online, every page opens in airplane mode (by any of its addresses)', async () => {
  const files = siteFiles(SITE), net = { fetch: host(files) };
  const b = browser(net), w = b.worker(swSource(SITE));
  await w.install(); await w.activate();
  net.fetch = async () => { throw new TypeError('Failed to fetch'); };          // airplane mode
  for (const f of published.filter(f => f.endsWith('.html'))) {
    const dirUrl = '/' + f.replace(/index\.html$/, '');
    for (const u of [dirUrl, '/' + f, dirUrl.replace(/\/$/, '') || '/']) {
      const res = await w.get(u);
      assert.equal(res.status, 200, u);
      assert.equal(res.redirected, false, u + ': no redirect (Safari refuses one for a page)');
      assert.equal(Buffer.compare(Buffer.from(await res.arrayBuffer()), files[f]), 0, u + ': the saved page is the published one');
    }
  }
  const icon = await w.get('/assets/apple-touch-icon.png', { navigate: false });
  assert.equal(icon.status, 200);
  const q = await w.get('/v2/games/one-more/?x=1#tl-game=abc');
  assert.equal(q.status, 200, 'a game link with something after the address still opens');
  const missing = await w.get('/games/not-a-game/');
  assert.equal(missing.status, 503); assert.match(await missing.text(), /isn\u2019t saved on this device yet/);
});

test('offline copy: online, a page comes fresh from the internet and replaces the saved copy; a slow answer opens the saved copy', async () => {
  const files = siteFiles(SITE), net = { fetch: host(files) };
  const b = browser(net), w = b.worker(swSource(SITE, 50));
  await w.install(); await w.activate();
  files['games/one-more/index.html'] = Buffer.from('<!doctype html><title>One More, newer</title>');
  assert.match(await (await w.get('/games/one-more/')).text(), /newer/, 'online: the newest version');
  net.fetch = async () => { throw new TypeError('Failed to fetch'); };
  assert.match(await (await w.get('/games/one-more/')).text(), /newer/, 'offline: the copy saved last time');
  const real = host(files); net.fetch = (...a) => new Promise(ok => setTimeout(() => ok(real(...a)), 300));
  const t0 = Date.now(); const slow = await w.get('/games/stackjack/');
  assert.equal(slow.status, 200); assert.ok(slow.answeredAt - t0 < 300, 'did not wait for the slow internet');
  net.fetch = real;
  const redirect = await w.get('/games/stackjack/index.html');
  assert.equal(redirect.type, 'opaqueredirect', 'online, the host\u2019s own redirect is passed on');
});

test('offline copy: an update downloads only what changed, and a failed download keeps the old copy in charge', async () => {
  const files = siteFiles(SITE), log = [], net = { fetch: host(files, log) };
  const b = browser(net);
  let w = b.worker(swSource(SITE)); await w.install(); await w.activate();
  const first = log.length; assert.ok(first >= published.length - 3, 'the first install saves everything');
  // a new deploy: one game changed, every page has a new build stamp
  const dir2 = buildSite();
  const html = fs.readFileSync(path.join(dir2, 'games/kingslayer/index.html'), 'utf8').replace('</body>', '<p>changed</p></body>');
  fs.writeFileSync(path.join(dir2, 'games/kingslayer/index.html'), html);
  execFileSync('node', ['-e', `
    const fs=require('fs'),path=require('path'),crypto=require('crypto');const d=${JSON.stringify(dir2)};
    let s=fs.readFileSync(path.join(d,'sw.js'),'utf8');const files=JSON.parse(/const FILES = (\\{[\\s\\S]*?\\});/.exec(s)[1]);
    files['games/kingslayer/']=crypto.createHash('sha256').update(fs.readFileSync(path.join(d,'games/kingslayer/index.html'),'utf8').replace(/<meta name="build" content="[^"]*">/,'')).digest('hex').slice(0,16);
    s=s.replace(/const FILES = \\{[\\s\\S]*?\\};/,'const FILES = '+JSON.stringify(files)+';').replace(/const VERSION = "[^"]*"/,'const VERSION = "v2test"');fs.writeFileSync(path.join(d,'sw.js'),s);`]);
  Object.assign(files, siteFiles(dir2));
  log.length = 0;
  w = b.worker(swSource(dir2)); await w.install(); await w.activate();
  assert.deepEqual(log, ['/games/kingslayer/'], 'only the changed game is downloaded');
  assert.deepEqual([...b.stores.keys()], ['tl-offline-v2test'], 'the old copy is removed once the new one is in charge');
  net.fetch = async () => { throw new TypeError('Failed to fetch'); };
  assert.match(await (await w.get('/games/kingslayer/')).text(), /<p>changed<\/p>/);
  // a deploy whose files cannot all be fetched: the install fails and nothing is lost
  net.fetch = host({});
  const w3 = b.worker(swSource(dir2).replace('const VERSION = "v2test"', 'const VERSION = "broken"').replace(/("games\/omg-babies\/": ?")/, '$1x'));
  await assert.rejects(w3.install());
  net.fetch = async () => { throw new TypeError('Failed to fetch'); };
  assert.equal((await w.get('/games/omg-babies/')).status, 200, 'the saved copy still opens');
});

test('offline copy: the Play offline page chooses the games kept on the device; the libraries are always kept', async () => {
  const files = siteFiles(SITE), log = [], net = { fetch: host(files, log) };
  const b = browser(net), w = b.worker(swSource(SITE));
  await w.install(); await w.activate();
  const sw = fs.readFileSync(path.join(SITE, 'sw.js'), 'utf8'), games = JSON.parse(/const GAMES = (\[[\s\S]*?\]);/.exec(sw)[1]);
  assert.ok(games.length >= 20 && games.every(g => g.title && g.bytes > 0 && g.shelf), 'every game has a name, a size and a shelf');
  assert.ok(!games.some(g => ['', 'v2/', 'offline/', 'v2/check/', 'games/loaded-blackjack/'].includes(g.key)), 'the libraries and the Play offline page are not a choice');
  let [st] = await w.send({ t: 'tl-offline-status' });
  assert.equal(st.choice.all, true, 'at the start every game is saved');
  assert.ok(st.coreSaved && st.games.every(g => g.chosen && g.saved));
  // keep only One More (new engine)
  const got = await w.send({ t: 'tl-offline-choose', choice: { all: false, keys: ['v2/games/one-more/', 'not-a-game/'] } });
  st = got[got.length - 1];
  assert.ok(got.some(m => m.t === 'tl-offline-progress'), 'progress is reported');
  assert.deepEqual(st.games.filter(g => g.chosen).map(g => g.key), ['v2/games/one-more/']);
  assert.deepEqual(st.games.filter(g => g.saved).map(g => g.key), ['v2/games/one-more/'], 'the rest are removed from the device');
  // online, opening a game that was not chosen does not save it
  assert.equal((await w.get('/games/kingslayer/')).status, 200);
  [st] = await w.send({ t: 'tl-offline-status' });
  assert.equal(st.games.find(g => g.key === 'games/kingslayer/').saved, false);
  net.fetch = async () => { throw new TypeError('Failed to fetch'); };
  assert.equal((await w.get('/v2/games/one-more/')).status, 200);
  assert.equal((await w.get('/games/kingslayer/')).status, 503);
  for (const u of ['/', '/v2/', '/offline/']) assert.equal((await w.get(u)).status, 200, u + ' is always kept');
  // the choice outlives an update: a new version saves only what was chosen
  net.fetch = host(files, log); log.length = 0;
  const w2 = b.worker(swSource(SITE).replace(/const VERSION = "[^"]*"/, 'const VERSION = "next"'));
  await w2.install(); await w2.activate();
  assert.deepEqual(log, [], 'nothing new to download');
  [st] = await w2.send({ t: 'tl-offline-status' });
  assert.deepEqual(st.games.filter(g => g.saved).map(g => g.key), ['v2/games/one-more/']);
  // Save every game: back to all
  log.length = 0;
  const all = await w2.send({ t: 'tl-offline-choose', choice: { all: true } });
  assert.ok(all[all.length - 1].games.every(g => g.chosen && g.saved));
  assert.equal(log.length, games.length - 1, 'downloads the games that were removed');
});
