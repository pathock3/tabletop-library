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
for (const f of ['tools', 'assets', 'covers', 'engine', 'games', 'index.html']) fs.cpSync(path.join(ROOT, f), path.join(copy, f), { recursive: true, filter: s => !/[\\/](tests|docs)$/.test(s) });
for (const f of ['helpers.js', 'pages.js']) fs.cpSync(path.join(ROOT, 'tests', f), path.join(copy, 'tests', f));          // (tools/rivals.js opens the games with them)
function deploy(changes) {
  const kept = {};
  for (const [f, change] of Object.entries(changes)) { const p = path.join(copy, f); kept[f] = fs.readFileSync(p, 'utf8'); fs.writeFileSync(p, change(kept[f])); }
  try { return buildSite(copy); } finally { for (const f in kept) fs.writeFileSync(path.join(copy, f), kept[f]); }
}
const NEW_ENGINE = deploy({ 'engine/say.js': t => t + '\n// a newer engine\n' });
const NEW_GAME = deploy({ 'games/kingslayer/data.js': t => t + '\n// a newer game\n' });
const OLD_PATH = /^\/(v2|games\/loaded-blackjack)\//;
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
const isOld = f => f.startsWith('v2/') || f.startsWith('games/loaded-blackjack/');          // the pages that send old addresses on (tools/build.js, MOVED)
const GAME_PAGES = published.filter(f => /^games\/[^/]+\/index\.html$/.test(f) && !isOld(f)).map(f => '/' + f.replace(/index\.html$/, ''));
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

test('offline copy: every published page registers /sw.js from the top of the site, and /sw.js lists every file but the pages that send old addresses on', () => {
  const keys = published.filter(f => !['_headers', '_redirects', 'sw.js'].includes(f) && !isOld(f)).map(f => f.replace(/(^|\/)index\.html$/, '$1'));
  assert.deepEqual(Object.keys(listOf(SITE, 'FILES')).sort(), keys.sort());
  for (const f of published.filter(f => f.endsWith('index.html') && !isOld(f))) {
    const html = fs.readFileSync(path.join(SITE, f), 'utf8');
    const m = /<script data-from="engine\/offline\/register\.js">[\s\S]*?var nav = navigator, root = "([^"]*)"/.exec(html);
    assert.ok(m, f + ' registers the offline copy');
    assert.equal(new URL(m[1] + 'sw.js', ORIGIN + '/' + f).href, ORIGIN + '/sw.js', f);
  }
  assert.match(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), /<link rel="manifest" href="manifest\.webmanifest">\n<\/head>/);
  const m = JSON.parse(fs.readFileSync(path.join(SITE, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.display, 'standalone');
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(SITE, i.src)), i.src);
  for (const k of ['scope', 'start_url']) assert.equal(new URL(m[k], ORIGIN + '/manifest.webmanifest').href, ORIGIN + '/', k + ': the whole site is one app, which opens the library');
  assert.match(fs.readFileSync(path.join(SITE, '_headers'), 'utf8'), /\/\*\s+Cache-Control: no-cache/, '/sw.js is always checked for a new version');
});

test('offline copy: every game lists the files its page names, and the sizes count the engine once', () => {
  const games = listOf(SITE, 'GAMES'), files = listOf(SITE, 'FILES');
  assert.deepEqual(games.map(g => '/' + g.key).sort(), GAME_PAGES.slice().sort(), 'every game');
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

test('offline copy: saved once online, the library and every game open in airplane mode (by any address), with their files', async () => {
  const d = await device(SITE); d.offline();
  for (const f of published.filter(f => f.endsWith('.html') && !isOld(f))) {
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
  assert.equal((await d.w.get('/games/one-more/?x=1#tl-room=abc')).status, 200, 'a link to a game with something after the address still opens');
  const missing = await d.w.get('/games/not-a-game/');
  assert.equal(missing.status, 503); assert.match(await missing.text(), /isn\u2019t saved on this device/);
});

test('offline copy: old addresses are not saved, and offline or on a slow connection they still lead to the library and the games', async () => {
  const d = await device(SITE);
  for (const c of d.b.stores.values()) for (const r of await c.keys()) assert.doesNotMatch(new URL(r.url).pathname, OLD_PATH);
  const all = [['/v2/', '/'], ['/v2/index.html', '/'], ['/v2/games/kingslayer/', '/games/kingslayer/'], ['/v2/games/kingslayer/index.html?from=library', '/games/kingslayer/?from=library'], ['/games/loaded-blackjack/', '/games/stackjack/'], ['/v2/games/loaded-blackjack/', '/games/stackjack/']];
  const led = async (w, why) => { for (const [from, to] of all) { const r = await w.get(from); assert.equal(r.status, 302, why + from); assert.equal(r.headers.get('Location'), ORIGIN + to, why); } };
  assert.match(await (await d.w.get('/v2/')).text(), /location\.replace/, 'online, the page there goes on by itself');
  d.offline(); await led(d.w, 'offline: ');
  const slow = await device(SITE, 30); slow.net.fetch = () => new Promise(() => {}); await led(slow.w, 'the internet does not answer: ');
});

test('offline copy: a device from before, when games were picked one by one: some picked becomes on, all removed stays off, and the copies saved under old addresses go', async () => {
  for (const [keys, on] of [[['games/kingslayer/', 'v2/games/one-more/'], true], [['games/loaded-blackjack/'], true], [[], false]]) {
    const net = { fetch: host(siteFiles(SITE)) }, b = browser(net);
    const old = await b.caches.open('tl-offline-old'), choice = await b.caches.open('tl-offline-choice');
    for (const k of ['', 'v2/', 'games/kingslayer/', 'games/one-more/', 'games/loaded-blackjack/', 'v2/games/kingslayer/', 'v2/files/engine-0123456789abcdef.js']) await old.put(new Request(ORIGIN + '/' + k), new Response('an old page', { headers: { 'X-TL-Hash': '' } }));
    await choice.put(new Request(ORIGIN + '/__offline-choice'), new Response(JSON.stringify({ all: false, keys })));
    const w = b.worker(swSource(SITE)); await w.install(); await w.activate();
    const [st] = await w.send({ t: 'tl-offline-status' });
    assert.equal(st.on, on, keys.join());
    assert.ok(st.coreSaved && st.games.every(g => g.saved === on), keys.join());
    assert.equal([...b.stores.keys()].filter(n => n !== 'tl-offline-choice').length, 1, 'the old copies are gone');
    for (const c of b.stores.values()) for (const r of await c.keys()) assert.doesNotMatch(new URL(r.url).pathname, OLD_PATH);
    assert.match(await (await w.get('/')).text(), /class="shelf|LIBRARY/, 'the library, not the page that led to /v2/');
    net.fetch = offline;
    if (on) await opens(w, '/games/kingslayer/', SITE); else assert.equal((await w.get('/games/kingslayer/')).status, 503);
  }
});

test('offline copy: online, a page comes fresh from the internet with its files; a slow answer opens the saved copy', async () => {
  const d = await device(SITE, 60);
  d.online(NEW_ENGINE);
  await opens(d.w, '/games/one-more/', NEW_ENGINE);
  const redirect = await d.w.get('/games/stackjack/index.html');
  assert.equal(redirect.type, 'opaqueredirect', 'online, the host\u2019s own redirect is passed on');
  const real = host(siteFiles(NEW_ENGINE));
  d.net.fetch = (...a) => new Promise(ok => setTimeout(() => ok(real(...a)), 400));
  const t0 = Date.now(), slow = await d.w.get('/games/stackjack/');
  assert.ok(slow.answeredAt - t0 < 400, 'did not wait for the slow internet');
  assert.match(await slow.text(), new RegExp(listOf(SITE, 'GAMES')[0].needs[0].split('/').pop()), 'the saved page, which names the saved engine');
});

test('offline copy: a deploy just went live and the connection goes before the update is in: every game still opens, page and engine matching', async () => {
  const d = await device(SITE);
  d.online(NEW_ENGINE);
  for (const p of ['/', '/games/one-more/', '/games/pokemon-roll/']) await opens(d.w, p, NEW_ENGINE);          // opened online, so the newest
  d.offline();
  for (const p of GAME_PAGES) await opens(d.w, p, SITE);
});

test('offline copy: the new page arrives but its engine does not (connection lost, too slow, or a place the deploy has not reached): the saved game opens', async () => {
  for (const engine of ['lost', 'slow', 'missing']) {
    const d = await device(SITE, 60), real = host(siteFiles(NEW_ENGINE));
    d.net.fetch = async (input, init) => {
      if (!new URL(input.url || input).pathname.startsWith('/files/engine-')) return real(input, init);
      if (engine === 'lost') throw new TypeError('Failed to fetch');
      if (engine === 'missing') return new Response('not found', { status: 404 });
      return new Promise(ok => setTimeout(() => ok(real(input, init)), 300));
    };
    const page = d.w.get('/games/one-more/'), html = await (await page).text();
    assert.equal(html, fs.readFileSync(path.join(SITE, 'games/one-more/index.html'), 'utf8'), engine + ': the saved page');
    d.offline(); await opens(d.w, '/games/one-more/', SITE);
  }
});

test('offline copy: an update downloads only what changed: a new engine is one file and the small pages, a changed game is its page and file', async () => {
  const big = l => l.filter(p => p.startsWith('/files/'));
  let d = await device(SITE); d.online(NEW_ENGINE);
  let w = d.b.worker(swSource(NEW_ENGINE)); await w.install(); await w.activate();
  const eng = listOf(NEW_ENGINE, 'GAMES')[0].needs[0];
  assert.deepEqual(big(d.log), ['/' + eng], 'no game file is downloaded again');
  assert.deepEqual(d.log.filter(p => !p.startsWith('/files/')).sort(), GAME_PAGES.slice().sort());
  assert.equal([...d.b.stores.keys()].filter(n => n !== 'tl-offline-choice').length, 1, 'the old copy is removed once the new one is in charge');
  d.offline(); for (const p of GAME_PAGES) await opens(w, p, NEW_ENGINE);
  assert.equal((await w.get('/' + listOf(SITE, 'GAMES')[0].needs[0], { navigate: false }).catch(() => ({ status: 0 }))).status, 0, 'the engine from before is not kept');

  d = await device(SITE); d.online(NEW_GAME);
  w = d.b.worker(swSource(NEW_GAME)); await w.install(); await w.activate();
  const k = listOf(NEW_GAME, 'GAMES').find(g => g.key === 'games/kingslayer/');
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

test('offline copy: one switch for every game: off removes them all and keeps the libraries, on brings them all back, and an update keeps it as it was', async () => {
  const d = await device(SITE), { w } = d;
  const games = listOf(SITE, 'GAMES');
  const savedFiles = async () => { const out = []; for (const [n, c] of d.b.stores) if (n !== 'tl-offline-choice') for (const r of await c.keys()) { const p = new URL(r.url).pathname; if (p.startsWith('/files/') && !p.startsWith('/files/shelf-')) out.push(p.slice(1)); } return out.sort(); };          // (the shelf's covers are always kept)
  const all = [...new Set(games.flatMap(g => g.needs))].sort();
  assert.ok(games.length >= 11 && games.every(g => g.title && g.bytes > 0), 'every game has a name and a size');
  let [st] = await w.send({ t: 'tl-offline-status' });
  assert.equal(st.on, true, 'on at the start');
  assert.ok(st.shared > 0 && st.coreSaved && st.games.every(g => g.saved));
  assert.deepEqual(await savedFiles(), all);
  // off: no game, not even the engine
  st = (await w.send({ t: 'tl-offline-choose', choice: { all: false } })).pop();
  assert.equal(st.on, false); assert.ok(st.coreSaved && st.games.every(g => !g.saved));
  assert.deepEqual(await savedFiles(), []);
  // online, opening a game does not save it
  assert.equal((await w.get('/games/kingslayer/')).status, 200);
  [st] = await w.send({ t: 'tl-offline-status' });
  assert.ok(st.games.every(g => !g.saved));
  d.offline();
  assert.equal((await w.get('/games/kingslayer/')).status, 503);
  for (const u of ['/', '/offline/']) assert.equal((await w.get(u)).status, 200, u + ' is always kept');
  assert.equal((await w.get('/' + /files\/shelf-[\w-]+\.js/.exec(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'))[0])).status, 200, 'and so are the covers on the shelf');
  // an update keeps it off, and downloads no game
  d.online(NEW_ENGINE);
  const w2 = d.b.worker(swSource(NEW_ENGINE)); await w2.install(); await w2.activate();
  assert.deepEqual(d.log, []);
  [st] = await w2.send({ t: 'tl-offline-status' });
  assert.equal(st.on, false);
  // on again, but the engine cannot be downloaded: no game counts as saved, and it says so; asked again later, it is put right
  const real = d.net.fetch; d.net.fetch = async (i, o) => { if (String(i.url || i).includes('/engine-')) throw new TypeError('Failed to fetch'); return real(i, o); };
  const got = await w2.send({ t: 'tl-offline-choose', choice: { all: true } }), bad = got[got.length - 1];
  assert.ok(got.some(m => m.t === 'tl-offline-progress'), 'progress is reported');
  assert.ok(bad.on && bad.failed.includes('games/one-more/') && bad.games.every(g => !g.saved));
  d.net.fetch = real;
  const fixed = (await w2.send({ t: 'tl-offline-choose', choice: { all: true } })).pop();
  assert.equal(fixed.failed.length, 0);
  assert.ok(fixed.on && fixed.games.every(g => g.saved));
  d.offline(); for (const p of GAME_PAGES) await opens(w2, p, NEW_ENGINE);
});

let JSDOM = null;
for (const p of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { JSDOM = require(p).JSDOM; break; } catch (e) { /* next */ } }
test('Offline mode in the menu: one switch, which does what it says, leaves the saves alone, and waits for the internet', { skip: !JSDOM && 'needs jsdom' }, async () => {
  const d = await device(SITE), until = async (f, what) => { for (let i = 0; i < 200; i++) { if (f()) return; await new Promise(ok => setTimeout(ok, 20)); } assert.fail(what); };
  // the page and the worker talk through a message channel; this one hands each message over as the browser would
  class MessageChannel { constructor() { const a = this.port1 = { onmessage: null }; this.port2 = { postMessage: data => { if (a.onmessage) a.onmessage({ data }); } }; } }
  const active = { postMessage: (m, [port]) => { d.w.send(m).then(got => got.forEach(x => port.postMessage(x))); } };
  const dom = new JSDOM(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'), { url: ORIGIN + '/#menu', runScripts: 'dangerously', beforeParse(w) {
    w.MessageChannel = MessageChannel; w.matchMedia = () => ({ matches: false, addEventListener() {} }); w.fetch = async () => { throw new w.TypeError('x'); }; w.__online = true;
    w.navigator.serviceWorker = { ready: Promise.resolve({ active }), register: async () => ({ update: async () => {} }), addEventListener() {} };
    Object.defineProperty(w.navigator, 'onLine', { get: () => w.__online });
    w.localStorage.setItem('tl2-stackjack-game', 'a game being played');
  } });
  await until(() => dom.window.document.querySelector('#offline input'), 'the menu opens');
  const w = dom.window, box = w.document.querySelector('#offline input'), text = () => w.document.querySelector('#offline').textContent.replace('Offline modePlay without the internet.', '');
  try {
    assert.equal(w.document.querySelectorAll('.tlm-menu input[type=checkbox]').length, 1, 'no choice per game');
    await until(() => /^On \u00b7 [\d.]+ MB/.test(text()), 'says it is on'); assert.ok(box.checked && !box.disabled);
    box.click(); assert.ok(box.disabled, 'busy');
    await until(() => /^Off/.test(text()) && !box.disabled, 'says it is off'); assert.equal(box.checked, false);
    assert.equal(w.localStorage.getItem('tl2-stackjack-game'), 'a game being played');
    w.__online = false; w.dispatchEvent(new w.Event('offline')); assert.ok(box.disabled, 'stays as it is without the internet'); assert.match(text(), /You\u2019re offline/);
    w.__online = true; w.dispatchEvent(new w.Event('online')); assert.equal(box.disabled, false);
    box.click(); await until(() => /^On \u00b7 [\d.]+ MB/.test(text()) && !box.disabled, 'on again'); assert.ok(box.checked);
  } finally { w.close(); }
  d.offline(); await opens(d.w, '/games/stackjack/', SITE);
});
