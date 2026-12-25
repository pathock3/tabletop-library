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

// (version 1 may be gone one day: what is about it is only checked while games/ is here)
const ORIGIN = 'https://library.test';
const temp = what => fs.mkdtempSync(path.join(os.tmpdir(), 'tl-offline-' + what + '-'));
function buildSite(from = ROOT) {
  const dir = temp('site');
  execFileSync('node', [path.join(from, 'tools', 'build.js'), dir], { stdio: 'ignore' });
  return dir;
}
const listFiles = dir => { const out = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else out.push(path.relative(dir, f).split(path.sep).join('/')); } })(dir); return out; };
const SITE = buildSite(), published = listFiles(SITE);
// a later deploy: the same site built again after changing some of its sources ({ file: text => new text })
const copy = temp('repo');
for (const f of ['tools', 'assets', 'index.html', 'games', 'v2'].filter(f => fs.existsSync(path.join(ROOT, f)))) fs.cpSync(path.join(ROOT, f), path.join(copy, f), { recursive: true, filter: s => !/[\\/](tests|docs)$/.test(s) });
function deploy(changes) {
  const kept = {};
  for (const [f, change] of Object.entries(changes)) { const p = path.join(copy, f); kept[f] = fs.readFileSync(p, 'utf8'); fs.writeFileSync(p, change(kept[f])); }
  try { return buildSite(copy); } finally { for (const f in kept) fs.writeFileSync(path.join(copy, f), kept[f]); }
}
const NEW_ENGINE = deploy({ 'v2/engine/say.js': t => t + '\n// a newer engine\n' });
const NEW_GAME = deploy({ 'v2/games/kingslayer/data.js': t => t + '\n// a newer game\n' });
const offline = async () => { throw new TypeError('Failed to fetch'); };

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
const siteFiles = dir => Object.fromEntries(listFiles(dir).map(f => [f, fs.readFileSync(path.join(dir, f))]));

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
    const ctx = vm.createContext({ self, caches, fetch: (...a) => net.fetch(...a), Request, Response, Headers, URL, TextEncoder, TextDecoder, crypto: globalThis.crypto, setTimeout, Promise, encodeURIComponent, decodeURI, Array, Object, Error, JSON });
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

const listOf = (dir, name) => JSON.parse(new RegExp('const ' + name + ' = ([\\[{][\\s\\S]*?[\\]}]);\\s').exec(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'))[1]);
const GAME_PAGES = published.filter(f => /^v2\/(games\/[^/]+|demo|template)\/index\.html$/.test(f)).map(f => '/' + f.replace(/index\.html$/, ''));
const scriptsIn = (html, url) => [...html.matchAll(/<script src="([^"]+)"/g)].map(m => new URL(m[1], ORIGIN + url).pathname);
// opening a page the way a browser does: the page, then every file it names, all through the worker. Everything must
// come from one deploy (dir), whole: the page and exactly the files it was built with.
async function opens(w, url, dir) {
  const res = await w.get(url), html = await res.text();
  assert.equal(res.status, 200, url);
  assert.equal(html, fs.readFileSync(path.join(dir, url.slice(1), 'index.html'), 'utf8'), url + ': the page of that deploy');
  for (const f of scriptsIn(html, url)) {
    const r = await w.get(f, { navigate: false });
    assert.equal(r.status, 200, url + ' needs ' + f);
    assert.equal(await r.text(), fs.readFileSync(path.join(dir, f.slice(1)), 'utf8'), f);
  }
  return html;
}
async function device(dir, wait) {
  const files = siteFiles(dir), log = [], net = { fetch: host(files, log) }, b = browser(net), w = b.worker(swSource(dir, wait));
  await w.install(); await w.activate();
  return { files, log, net, b, w, online: d => { net.fetch = host(siteFiles(d), log); log.length = 0; }, offline: () => { net.fetch = offline; } };
}

test('offline copy: every published page registers /sw.js from the top of the site, and /sw.js lists every file but the original games', () => {
  const keys = published.filter(f => !['_headers', '_redirects', 'sw.js'].includes(f) && !f.startsWith('games/')).map(f => f.replace(/(^|\/)index\.html$/, '$1'));
  assert.deepEqual(Object.keys(listOf(SITE, 'FILES')).sort(), keys.sort());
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

test('offline copy: every game that can be picked lists the files its page names, and the sizes count the engine once', () => {
  const games = listOf(SITE, 'GAMES'), files = listOf(SITE, 'FILES');
  assert.deepEqual(games.map(g => '/' + g.key).sort(), GAME_PAGES.slice().sort(), 'the v2 games, the workbench and the sample; no original game');
  const engine = new Set();
  for (const g of games) {
    const html = fs.readFileSync(path.join(SITE, g.key, 'index.html'), 'utf8');
    assert.deepEqual(g.needs, scriptsIn(html, '/' + g.key).map(u => u.slice(1)), g.key);
    assert.equal(g.needs.length, 2, g.key + ': the engine and its own file');
    for (const f of g.needs) assert.ok(files[f] && f.includes(files[f]), f + ' is saved, under the fingerprint of what it holds');
    engine.add(g.needs[0]);
    assert.equal(g.bytes, fs.statSync(path.join(SITE, g.key, 'index.html')).size + fs.statSync(path.join(SITE, g.needs[1])).size, g.key + ': what it adds');
  }
  assert.equal(engine.size, 1, 'one engine for every game');
  assert.equal(+/const SHARED = (\d+);/.exec(fs.readFileSync(path.join(SITE, 'sw.js'), 'utf8'))[1], fs.statSync(path.join(SITE, [...engine][0])).size);
});

test('offline copy: saved once online, both libraries and every v2 game open in airplane mode (by any address), with their files', async () => {
  const d = await device(SITE); d.offline();
  for (const f of published.filter(f => f.endsWith('.html') && !f.startsWith('games/'))) {
    const dirUrl = '/' + f.replace(/index\.html$/, '');
    for (const u of [dirUrl, '/' + f, dirUrl.replace(/\/$/, '') || '/']) {
      const res = await d.w.get(u);
      assert.equal(res.status, 200, u);
      assert.equal(res.redirected, false, u + ': no redirect (Safari refuses one for a page)');
      assert.equal(Buffer.compare(Buffer.from(await res.arrayBuffer()), d.files[f]), 0, u + ': the saved page is the published one');
    }
  }
  for (const p of GAME_PAGES) await opens(d.w, p, SITE);
  assert.equal((await d.w.get('/assets/apple-touch-icon.png', { navigate: false })).status, 200);
  assert.equal((await d.w.get('/v2/games/one-more/?x=1#tl-game=abc')).status, 200, 'a game link with something after the address still opens');
  const missing = await d.w.get('/v2/games/not-a-game/');
  assert.equal(missing.status, 503); assert.match(await missing.text(), /isn\u2019t saved on this device/);
});

test('offline copy: the original games are never saved: online they open as always, offline they say so and point to version 2', async () => {
  const d = await device(SITE);
  if (d.files['games/kingslayer/index.html']) assert.equal(await (await d.w.get('/games/kingslayer/')).text(), d.files['games/kingslayer/index.html'].toString('utf8'));
  for (const c of d.b.stores.values()) for (const r of await c.keys()) assert.doesNotMatch(new URL(r.url).pathname, /^\/games\//);
  d.offline();
  const res = await d.w.get('/games/kingslayer/'), text = await res.text();
  assert.equal(res.status, 503); assert.match(text, /original games need the internet/); assert.match(text, /href="\/v2\/"/);
});

test('offline copy: a device from before (original games saved, and picked) loses only those copies; what it picked becomes the new versions', async () => {
  const net = { fetch: host(siteFiles(SITE)) }, b = browser(net);
  const old = await b.caches.open('tl-offline-old'), choice = await b.caches.open('tl-offline-choice');
  for (const k of ['', 'games/kingslayer/', 'games/one-more/', 'games/loaded-blackjack/', 'v2/games/kingslayer/']) await old.put(new Request(ORIGIN + '/' + k), new Response('an old page', { headers: { 'X-TL-Hash': '' } }));
  await choice.put(new Request(ORIGIN + '/__offline-choice'), new Response(JSON.stringify({ all: false, keys: ['games/kingslayer/', 'games/loaded-blackjack/', 'v2/games/one-more/'] })));
  const w = b.worker(swSource(SITE)); await w.install(); await w.activate();
  const [st] = await w.send({ t: 'tl-offline-status' });
  assert.deepEqual(st.games.filter(g => g.chosen).map(g => g.key).sort(), ['v2/games/kingslayer/', 'v2/games/one-more/']);
  assert.deepEqual(st.games.filter(g => g.saved).map(g => g.key).sort(), ['v2/games/kingslayer/', 'v2/games/one-more/']);
  assert.equal([...b.stores.keys()].filter(n => n !== 'tl-offline-choice').length, 1, 'the old copies are gone');
  for (const c of b.stores.values()) for (const r of await c.keys()) assert.doesNotMatch(new URL(r.url).pathname, /^\/games\//);
  net.fetch = offline;
  await opens(w, '/v2/games/kingslayer/', SITE);
  assert.equal((await w.get('/games/kingslayer/')).status, 503);
});

test('offline copy: online, a page comes fresh from the internet with its files; a slow answer opens the saved copy', async () => {
  const d = await device(SITE, 60);
  d.online(NEW_ENGINE);
  await opens(d.w, '/v2/games/one-more/', NEW_ENGINE);
  const redirect = await d.w.get('/v2/games/stackjack/index.html');
  assert.equal(redirect.type, 'opaqueredirect', 'online, the host\u2019s own redirect is passed on');
  const real = host(siteFiles(NEW_ENGINE));
  d.net.fetch = (...a) => new Promise(ok => setTimeout(() => ok(real(...a)), 400));
  const t0 = Date.now(), slow = await d.w.get('/v2/games/stackjack/');
  assert.ok(slow.answeredAt - t0 < 400, 'did not wait for the slow internet');
  assert.match(await slow.text(), new RegExp(listOf(SITE, 'GAMES')[0].needs[0].split('/').pop()), 'the saved page, which names the saved engine');
});

test('offline copy: a deploy just went live and the connection goes before the update is in: every game still opens, page and engine matching', async () => {
  const d = await device(SITE);
  d.online(NEW_ENGINE);
  for (const p of ['/v2/', '/v2/games/one-more/', '/v2/games/pokemon-roll/']) await opens(d.w, p, NEW_ENGINE);          // opened online, so the newest
  d.offline();
  for (const p of GAME_PAGES) await opens(d.w, p, SITE);
});

test('offline copy: the new page arrives but its engine does not (connection lost, too slow, or a place the deploy has not reached): the saved game opens', async () => {
  for (const engine of ['lost', 'slow', 'missing']) {
    const d = await device(SITE, 60), real = host(siteFiles(NEW_ENGINE));
    d.net.fetch = async (input, init) => {
      if (!new URL(input.url || input).pathname.startsWith('/v2/files/engine-')) return real(input, init);
      if (engine === 'lost') throw new TypeError('Failed to fetch');
      if (engine === 'missing') return new Response('not found', { status: 404 });
      return new Promise(ok => setTimeout(() => ok(real(input, init)), 300));
    };
    const page = d.w.get('/v2/games/one-more/'), html = await (await page).text();
    assert.equal(html, fs.readFileSync(path.join(SITE, 'v2/games/one-more/index.html'), 'utf8'), engine + ': the saved page');
    d.offline(); await opens(d.w, '/v2/games/one-more/', SITE);
  }
});

test('offline copy: an update downloads only what changed: a new engine is one file and the small pages, a changed game is its page and file', async () => {
  const big = l => l.filter(p => p.startsWith('/v2/files/'));
  let d = await device(SITE); d.online(NEW_ENGINE);
  let w = d.b.worker(swSource(NEW_ENGINE)); await w.install(); await w.activate();
  const eng = listOf(NEW_ENGINE, 'GAMES')[0].needs[0];
  assert.deepEqual(big(d.log), ['/' + eng], 'no game file is downloaded again');
  assert.deepEqual(d.log.filter(p => !p.startsWith('/v2/files/')).sort(), GAME_PAGES.slice().sort());
  assert.equal([...d.b.stores.keys()].filter(n => n !== 'tl-offline-choice').length, 1, 'the old copy is removed once the new one is in charge');
  d.offline(); for (const p of GAME_PAGES) await opens(w, p, NEW_ENGINE);
  assert.equal((await w.get('/' + listOf(SITE, 'GAMES')[0].needs[0], { navigate: false }).catch(() => ({ status: 0 }))).status, 0, 'the old engine is not kept');

  d = await device(SITE); d.online(NEW_GAME);
  w = d.b.worker(swSource(NEW_GAME)); await w.install(); await w.activate();
  const k = listOf(NEW_GAME, 'GAMES').find(g => g.key === 'v2/games/kingslayer/');
  assert.deepEqual(d.log.slice().sort(), ['/' + k.key, '/' + k.needs[1]].sort());
});

test('offline copy: an update that stops halfway, wherever it stops, leaves every saved game working, and carries on from there next time', async () => {
  const total = GAME_PAGES.length + 1;
  for (let stop = 0; stop < total; stop += 3) {
    const d = await device(SITE), real = host(siteFiles(NEW_ENGINE)); let n = 0;
    d.net.fetch = async (...a) => { if (n++ >= stop) throw new TypeError('Failed to fetch'); return real(...a); };
    const w2 = d.b.worker(swSource(NEW_ENGINE));
    await assert.rejects(w2.install(), 'stopped after ' + stop);
    d.offline(); for (const p of GAME_PAGES) await opens(d.w, p, SITE);
    d.online(NEW_ENGINE);
    const w3 = d.b.worker(swSource(NEW_ENGINE)); await w3.install(); await w3.activate();
    assert.ok(d.log.length <= total && (stop === 0 || d.log.length < total), 'what had arrived is not downloaded again');
    d.offline(); for (const p of GAME_PAGES) await opens(w3, p, NEW_ENGINE);
  }
});

test('offline copy: the site moves on to a newer version while an update is being saved: the update is not used, never a mixed set', async () => {
  const d = await device(SITE);
  d.online(NEW_ENGINE);                                                              // the files are already the newest ones…
  const between = d.b.worker(swSource(NEW_GAME)); await assert.rejects(between.install(), /not in this version|404/);          // …but this update was listed before them
  d.offline(); for (const p of GAME_PAGES) await opens(d.w, p, SITE);
  // a page that changed without its files changing is taken, but under its own fingerprint, so the next version looks at it again
  const files = siteFiles(SITE), net = { fetch: host({ ...files, 'offline/index.html': Buffer.from('<!doctype html><title>Play offline, newer</title>') }) }, b = browser(net), w = b.worker(swSource(SITE));
  await w.install();
  assert.notEqual((await (await b.caches.open([...b.stores.keys()].find(n => n !== 'tl-offline-choice'))).match(new Request(ORIGIN + '/offline/'))).headers.get('X-TL-Hash'), listOf(SITE, 'FILES')['offline/']);
});

test('offline copy: the Play offline page chooses the games kept on the device; each brings its files, and the libraries are always kept', async () => {
  const d = await device(SITE), { w, log } = d;
  const games = listOf(SITE, 'GAMES'), oneMore = games.find(g => g.key === 'v2/games/one-more/');
  const savedFiles = async () => { const out = []; for (const [n, c] of d.b.stores) if (n !== 'tl-offline-choice') for (const r of await c.keys()) { const p = new URL(r.url).pathname; if (p.startsWith('/v2/files/')) out.push(p.slice(1)); } return out.sort(); };
  const check = listOf(SITE, 'FILES'), checkFile = Object.keys(check).filter(f => f.startsWith('v2/files/check-'));          // (the connection check's own file, kept with it)
  assert.ok(games.length >= 13 && games.every(g => g.title && g.bytes > 0), 'every game has a name and a size');
  let [st] = await w.send({ t: 'tl-offline-status' });
  assert.equal(st.choice.all, true, 'at the start every game is saved');
  assert.ok(st.shared > 0 && st.coreSaved && st.games.every(g => g.chosen && g.saved));
  // keep only One More
  const got = await w.send({ t: 'tl-offline-choose', choice: { all: false, keys: ['v2/games/one-more/', 'games/kingslayer/', 'not-a-game/'] } });
  st = got[got.length - 1];
  assert.ok(got.some(m => m.t === 'tl-offline-progress'), 'progress is reported');
  assert.deepEqual(st.games.filter(g => g.chosen).map(g => g.key), ['v2/games/one-more/']);
  assert.deepEqual(st.games.filter(g => g.saved).map(g => g.key), ['v2/games/one-more/'], 'the rest are removed from the device');
  assert.deepEqual(await savedFiles(), [...oneMore.needs, ...checkFile].sort(), 'with the engine and its own file, and no other game\u2019s');
  // online, opening a game that was not chosen does not save it
  assert.equal((await w.get('/v2/games/kingslayer/')).status, 200);
  [st] = await w.send({ t: 'tl-offline-status' });
  assert.equal(st.games.find(g => g.key === 'v2/games/kingslayer/').saved, false);
  d.offline();
  await opens(w, '/v2/games/one-more/', SITE);
  assert.equal((await w.get('/v2/games/kingslayer/')).status, 503);
  for (const u of ['/', '/v2/', '/offline/']) assert.equal((await w.get(u)).status, 200, u + ' is always kept');
  // the choice outlives an update: a new version saves only what was chosen
  d.online(NEW_ENGINE);
  const w2 = d.b.worker(swSource(NEW_ENGINE)); await w2.install(); await w2.activate();
  assert.deepEqual(log.slice().sort(), ['/' + listOf(NEW_ENGINE, 'GAMES')[0].needs[0], '/v2/games/one-more/'].sort());
  [st] = await w2.send({ t: 'tl-offline-status' });
  assert.deepEqual(st.games.filter(g => g.chosen).map(g => g.key), ['v2/games/one-more/'], 'the choice itself is kept');
  // no games: not even the engine is kept
  await w2.send({ t: 'tl-offline-choose', choice: { all: false, keys: [] } });
  assert.deepEqual(await savedFiles(), checkFile);
  // a pick whose engine cannot be downloaded is not saved at all, and says so; asked again later, it is put right
  const real = d.net.fetch; d.net.fetch = async (i, o) => { if (String(i.url || i).includes('/engine-')) throw new TypeError('Failed to fetch'); return real(i, o); };
  const bad = (await w2.send({ t: 'tl-offline-choose', choice: { all: false, keys: ['v2/games/one-more/'] } })).pop();
  assert.ok(bad.failed.includes('v2/games/one-more/'));
  assert.equal(bad.games.find(g => g.key === 'v2/games/one-more/').saved, false);
  d.net.fetch = real;
  const fixed = (await w2.send({ t: 'tl-offline-choose', choice: { all: true } })).pop();
  assert.equal(fixed.failed.length, 0);
  assert.ok(fixed.games.every(g => g.chosen && g.saved));
  d.offline(); for (const p of GAME_PAGES) await opens(w2, p, NEW_ENGINE);
});
