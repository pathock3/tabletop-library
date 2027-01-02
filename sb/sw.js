/* =====================================================================
   TL OFFLINE: the service worker that keeps a copy of the games on the device, so they open with no internet
   (airplane mode), from the Home Screen or from Safari.

   tools/build.js publishes this file as /sw.js with its lists filled in: VERSION (a fingerprint of everything in them),
   FILES (each saved file's own fingerprint, keyed by its address under the site, '' for the library), GAMES (the games,
   each with the files it needs) and SHARED (the size of what they share, the engine).
   Every built page carries a few lines (offline/register.js) that register it.

   - One switch for all the games, never a choice per game (Patrick, 2026-12-25), in the library's menu
     (offline/menu.js): on (the start) saves every game, off removes them. The library,
     /offline/ (which sends old links on), the icons and the manifest are always saved. The switch is kept in its own cache. Saves and progress
     are not in here (they are localStorage), so nothing here can touch them.
   - A published page is a few lines that name two files: the engine, shared by every game, and the game's own
     (files/, SPEC 3.3). A file's name changes whenever what it holds does. THE RULE HERE: a page is only ever saved
     after the files it names are saved, and only when they are this version's files, so a saved page can always run.
   - One version is one set: a new version saves everything into its own cache first, then takes over. A file
     whose fingerprint has not changed is taken from the copy already on the device, so an update downloads only what
     changed. If any file fails, or the site moves on to a newer version halfway, the install fails and the copy
     already saved stays in charge (it tries again next time, and keeps what it had already downloaded).
   - Pages come from the internet first, so online you always get the newest version. A page that names files this device
     does not have yet waits for them too; with no internet, or when all of that has not arrived within PAGE_WAIT, the
     saved copy opens instead. Pages opened this way are not saved one by one: the new version saves them all.
   - The library, on the way back from a game, opens from the saved copy at once.
   - Everything else that is saved (the engine, a game's file, icons, the manifest) comes from the saved copy first.
   - A page that is already open is never replaced, and it has already loaded every file it needs.
   - Other sites (analytics, online play's connection helpers, Google Sheets) are never touched: they simply fail
     offline, and the pages handle that.
   ===================================================================== */
'use strict';
const VERSION = "9846415a7de83949";
const FILES = {
 "assets/apple-touch-icon.png": "14153aaa6d154b99",
 "assets/favicon.png": "af8f42ab7ae88a67",
 "assets/icon-512.png": "a6ec6c721903b1e8",
 "files/advanced-counting-d40257688bd8d2c3.js": "d40257688bd8d2c3",
 "files/blockzilla-4e697b93e664d3ba.js": "4e697b93e664d3ba",
 "files/dig-dig-boom-e09f181c172b8412.js": "e09f181c172b8412",
 "files/engine-a6b0b545cd7914b9.js": "a6b0b545cd7914b9",
 "files/flip-wizard-7530714c1db8df81.js": "7530714c1db8df81",
 "files/fossil-frenzy-f9e4fef2ac409d79.js": "f9e4fef2ac409d79",
 "files/gladiators-8cfc3bfec35820f9.js": "8cfc3bfec35820f9",
 "files/kingslayer-0ce8e0e3f9675538.js": "0ce8e0e3f9675538",
 "files/memorize-pi-2fb5c95834bc1518.js": "2fb5c95834bc1518",
 "files/mini-roll-writes-d40f935fc96c7904.js": "d40f935fc96c7904",
 "files/mountaineering-c5778b3390054374.js": "c5778b3390054374",
 "files/omg-babies-9da1a25f2b2f8063.js": "9da1a25f2b2f8063",
 "files/one-more-8203508b4c10449c.js": "8203508b4c10449c",
 "files/pokemon-roll-ea9381f399dea09a.js": "ea9381f399dea09a",
 "files/shadow-academy-3c36fe983af5a34f.js": "3c36fe983af5a34f",
 "files/shelf-a4c284e714c04ef2.js": "a4c284e714c04ef2",
 "files/stackjack-bd73d83461c69a30.js": "bd73d83461c69a30",
 "files/this-means-war-878482a50cbd16f0.js": "878482a50cbd16f0",
 "files/thrift-shop-b2a2d1c2df0e9b61.js": "b2a2d1c2df0e9b61",
 "files/treasures-of-time-456b956318a19d6b.js": "456b956318a19d6b",
 "files/triathlon-1ffa16b7fe3ebec1.js": "1ffa16b7fe3ebec1",
 "files/zombie-force-2-5eeeb77697fe3b62.js": "5eeeb77697fe3b62",
 "games/advanced-counting/": "d775467a639cf9b0",
 "games/blockzilla/": "4ca81446bb951b63",
 "games/dig-dig-boom/": "44804c345d073f12",
 "games/flip-wizard/": "dcac6ee1f6b57949",
 "games/fossil-frenzy/": "03d05cc3228a4767",
 "games/gladiators/": "4f9be450ed5ebdfa",
 "games/kingslayer/": "c0d8bf56a080b580",
 "games/memorize-pi/": "0ffc524cb9174746",
 "games/mini-roll-writes/": "8bf9b8c4ee6e5eb7",
 "games/mountaineering/": "5da93b46e0165239",
 "games/omg-babies/": "110cc9320b14601f",
 "games/one-more/": "cd76f1a55b684138",
 "games/pokemon-roll/": "21348244f0f651c1",
 "games/shadow-academy/": "9c8e6fe40e21e1d4",
 "games/stackjack/": "eec82930e691f616",
 "games/this-means-war/": "fce3909e0cc10819",
 "games/thrift-shop/": "62e777d6e2e23b42",
 "games/treasures-of-time/": "6fb5943c8a632bea",
 "games/triathlon/": "5d8c9d4f5ac2a36f",
 "games/zombie-force-2/": "34229522b8ee49c1",
 "": "e9747736675a7755",
 "manifest.webmanifest": "9fc7e873ad4f0d5c",
 "offline/": "1696192d8aa37af2"
};
const GAMES = [
 {
  "key": "games/advanced-counting/",
  "title": "Advanced Counting",
  "bytes": 82787,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/advanced-counting-d40257688bd8d2c3.js"
  ]
 },
 {
  "key": "games/blockzilla/",
  "title": "Blockzilla",
  "bytes": 75240,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/blockzilla-4e697b93e664d3ba.js"
  ]
 },
 {
  "key": "games/dig-dig-boom/",
  "title": "Dig Dig BOOM!",
  "bytes": 582799,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/dig-dig-boom-e09f181c172b8412.js"
  ]
 },
 {
  "key": "games/flip-wizard/",
  "title": "Flip Wizard",
  "bytes": 83072,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/flip-wizard-7530714c1db8df81.js"
  ]
 },
 {
  "key": "games/gladiators/",
  "title": "GLADIATORS",
  "bytes": 84611,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/gladiators-8cfc3bfec35820f9.js"
  ]
 },
 {
  "key": "games/kingslayer/",
  "title": "Kingslayer",
  "bytes": 131269,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/kingslayer-0ce8e0e3f9675538.js"
  ]
 },
 {
  "key": "games/memorize-pi/",
  "title": "Memorize Pi",
  "bytes": 54515,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/memorize-pi-2fb5c95834bc1518.js"
  ]
 },
 {
  "key": "games/mini-roll-writes/",
  "title": "Mini Roll & Writes",
  "bytes": 147365,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/mini-roll-writes-d40f935fc96c7904.js"
  ]
 },
 {
  "key": "games/mountaineering/",
  "title": "Mountaineering",
  "bytes": 78267,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/mountaineering-c5778b3390054374.js"
  ]
 },
 {
  "key": "games/omg-babies/",
  "title": "OMG Babies!",
  "bytes": 99824,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/omg-babies-9da1a25f2b2f8063.js"
  ]
 },
 {
  "key": "games/one-more/",
  "title": "One More…",
  "bytes": 158745,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/one-more-8203508b4c10449c.js"
  ]
 },
 {
  "key": "games/pokemon-roll/",
  "title": "Pokémon Roll!",
  "bytes": 1775332,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/pokemon-roll-ea9381f399dea09a.js"
  ]
 },
 {
  "key": "games/shadow-academy/",
  "title": "Shadow Academy",
  "bytes": 116402,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/shadow-academy-3c36fe983af5a34f.js"
  ]
 },
 {
  "key": "games/stackjack/",
  "title": "Stackjack",
  "bytes": 187624,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/stackjack-bd73d83461c69a30.js"
  ]
 },
 {
  "key": "games/this-means-war/",
  "title": "This Means WAR!",
  "bytes": 257545,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/this-means-war-878482a50cbd16f0.js"
  ]
 },
 {
  "key": "games/thrift-shop/",
  "title": "Thrift Shop",
  "bytes": 226175,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/thrift-shop-b2a2d1c2df0e9b61.js"
  ]
 },
 {
  "key": "games/fossil-frenzy/",
  "title": "Torn Treasure",
  "bytes": 207152,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/fossil-frenzy-f9e4fef2ac409d79.js"
  ]
 },
 {
  "key": "games/treasures-of-time/",
  "title": "Treasures of Time",
  "bytes": 67960,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/treasures-of-time-456b956318a19d6b.js"
  ]
 },
 {
  "key": "games/triathlon/",
  "title": "Triathlon",
  "bytes": 129652,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/triathlon-1ffa16b7fe3ebec1.js"
  ]
 },
 {
  "key": "games/zombie-force-2/",
  "title": "Zombie Force 2",
  "bytes": 96527,
  "needs": [
   "files/engine-a6b0b545cd7914b9.js",
   "files/zombie-force-2-5eeeb77697fe3b62.js"
  ]
 }
];           // [{ key, title, bytes, needs: [file keys] }] what the switch saves or removes
const SHARED = 1042851;         // the size of the engine, which every saved game uses
const PREFIX = 'tl-offline-';
const CACHE = PREFIX + VERSION;
const PAGE_WAIT = 4000;            // ms to wait for the internet before opening the saved copy of a page
const AT_ONCE = 4;                 // files downloaded side by side while installing
const scope = new URL(self.registration ? self.registration.scope : self.location.href.replace(/[^/]*$/, ''));

// one address per file: games/x/index.html, games/x/ and games/x all mean games/x/
function keyOf(url) {
  let u; try { u = new URL(url, scope); } catch (e) { return null; }
  if (u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return null;
  let p = u.pathname.slice(scope.pathname.length);
  try { p = decodeURI(p); } catch (e) { /* keep it as it is */ }
  if (p === 'index.html' || p.endsWith('/index.html')) p = p.slice(0, -'index.html'.length);
  else if (p && !p.endsWith('/') && !/\.[a-z0-9]+$/i.test(p.split('/').pop())) p += '/';
  return p;
}
const isPage = k => k === '' || k.endsWith('/');
const addr = k => new URL(k.split('/').map(encodeURIComponent).join('/'), scope).href;
const keyReq = k => new Request(addr(k));

const NAMED = 'files/';         // the files pages name; each one's address changes with what it holds
const isNamed = k => k.startsWith(NAMED);
const namesIn = html => [...html.matchAll(/<script src="(?:\.\.\/)*files\/([\w-]+\.js)"/g)].map(m => NAMED + m[1]);

// a file from the internet, as a plain copy (no redirect history, so Safari will open it for a page) labelled with the
// fingerprint of what it really holds, worked out the way the build does (a page's build stamp left out)
async function download(k) {
  // a named file never changes, so the copy the browser itself just loaded will do; anything else is checked with the server
  const res = await fetch(addr(k), { cache: isNamed(k) ? 'default' : 'no-cache', credentials: 'same-origin' });
  if (!res.ok) throw new Error(k + ': ' + res.status);
  const type = res.headers.get('Content-Type') || 'application/octet-stream', body = await res.arrayBuffer();
  const html = isPage(k) ? new TextDecoder().decode(body) : null;
  const sum = await crypto.subtle.digest('SHA-256', html === null ? body : new TextEncoder().encode(html.replace(/<meta name="build" content="[^"]*">/, '')));
  const hash = [...new Uint8Array(sum)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  return { html, res: new Response(body, { status: 200, statusText: 'OK', headers: { 'Content-Type': type, 'X-TL-Hash': hash } }) };
}
// this version's copy, or (a version that is still arriving, or on its way out) any other
const fromAnyCache = async k => (await (await caches.open(CACHE)).match(keyReq(k))) || (await caches.match(keyReq(k))) || null;

// the switch, on or off. Kept as { all: true } or { all: false, keys: [] }, the way a choice per game was kept before, so
// that an older copy of this script reads it right too
const CHOICE = 'tl-offline-choice', CHOICE_KEY = () => new Request(new URL('__offline-choice', scope).href);
const isCopy = n => n.startsWith(PREFIX) && n !== CHOICE;          // (the choice is not a copy of the site: an update keeps it)
const isOn = c => !c || !!c.all || (Array.isArray(c.keys) ? c.keys.length > 0 : c.all === undefined);          // a device that had picked some games is on; one that had removed them all stays off
async function readOn() {
  try {
    const r = await (await caches.open(CHOICE)).match(CHOICE_KEY());
    return isOn(r ? await r.json() : null);
  } catch (e) { return true; }
}
async function writeOn(on) { await (await caches.open(CHOICE)).put(CHOICE_KEY(), new Response(JSON.stringify(on ? { all: true } : { all: false, keys: [] }), { headers: { 'Content-Type': 'application/json' } })); }
const ofGames = new Set(GAMES.flatMap(g => [g.key, ...g.needs]));          // the games' pages, and the files those name
const wanted = (k, on) => on || !ofGames.has(k);

// make `cache` hold exactly the wanted files at their published fingerprints; tell `progress` how far it has got.
// strict: any file that fails stops it (an install); otherwise the others still get saved (the switch).
let running = Promise.resolve();
function sync(cache, { strict, progress } = {}) {
  const job = running.then(async () => {
    const on = await readOn();
    const olds = [];
    for (const n of await caches.keys()) if (isCopy(n) && n !== cache.name) olds.push(await caches.open(n));
    const keys = Object.keys(FILES).filter(k => wanted(k, on)), failed = [];
    const todo = [...keys.filter(isNamed), ...keys.filter(k => !isNamed(k))];          // the files pages need first: if the connection goes, those are the ones worth having
    let done = 0, broke = null;
    const tell = () => { if (progress) progress({ done, total: keys.length, failed: failed.slice() }); };
    const started = new Map();
    const save = k => { if (!started.has(k)) started.set(k, saveNow(k)); return started.get(k); };
    // the files a page names go first; one that is not in this version's list means the site has moved on to a newer one
    const filesOf = async (k, html) => { for (const f of namesIn(html)) { if (!(f in FILES)) throw new Error(k + ' names ' + f + ', which is not in this version'); await save(f); } };
    async function saveNow(k) {
      const want = FILES[k], usable = async r => { if (!r || r.headers.get('X-TL-Hash') !== want) return false; if (isPage(k)) await filesOf(k, await r.clone().text()); return true; };
      if (await usable(await cache.match(keyReq(k)))) return;
      for (const c of olds) { const r = await c.match(keyReq(k)); if (await usable(r)) return cache.put(keyReq(k), r); }
      const got = await download(k);
      if (got.html !== null) await filesOf(k, got.html);
      await cache.put(keyReq(k), got.res);
    }
    tell();
    await Promise.all(Array.from({ length: AT_ONCE }, async () => {
      while (todo.length && !broke) {
        const k = todo.shift();
        try { await save(k); } catch (e) { if (strict) broke = broke || e; failed.push(k); }
        done++; tell();
      }
    }));
    if (broke) throw broke;          // (after what was on its way has arrived, so it is there for the next try)
    // drop what is no longer published, or switched off
    for (const r of await cache.keys()) { const k = keyOf(r.url); if (k === null || !(k in FILES) || !wanted(k, on)) await cache.delete(r); }
    return { failed };
  });
  running = job.catch(() => {});
  return job;
}

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE); cache.name = CACHE; await sync(cache, { strict: true });
  await self.skipWaiting();
})()));

// what is saved on this device, for the library's menu (chosen and choice are for a page still open
// from when there was a choice per game)
async function status() {
  const on = await readOn(), cache = await caches.open(CACHE);
  const saved = k => cache.match(keyReq(k)).then(r => !!r);
  const core = Object.keys(FILES).filter(k => !ofGames.has(k));
  const coreSaved = (await Promise.all(core.map(saved))).every(Boolean);
  const games = await Promise.all(GAMES.map(async g => ({ key: g.key, title: g.title, bytes: g.bytes, chosen: on, saved: (await Promise.all([g.key, ...g.needs].map(saved))).every(Boolean) })));
  if (!coreSaved || games.some(g => g.saved !== on)) mend();
  return { t: 'tl-offline-status', version: VERSION, on, choice: { all: on }, coreSaved, games, shared: SHARED };
}
// what is saved is not what the switch says (a download failed, or it was switched while a new version was arriving):
// put it right in the background, now and then
let mended = 0;
function mend() {
  if (self.navigator && self.navigator.onLine === false || Date.now() - mended < 30000) return Promise.resolve();
  mended = Date.now();
  return caches.open(CACHE).then(cache => { cache.name = CACHE; return sync(cache); }).then(() => {}, () => {});
}
self.addEventListener('message', event => {
  const m = event.data || {}, reply = x => { try { (event.ports && event.ports[0] ? event.ports[0] : event.source).postMessage(x); } catch (e) { /* page gone */ } };
  if (m.t === 'tl-offline-status') return event.waitUntil(status().then(reply));
  if (m.t === 'tl-offline-choose') {          // { choice: { all: true or false } }; a page from before may still send the games it picked
    return event.waitUntil((async () => {
      await writeOn(isOn(m.choice));
      const cache = await caches.open(CACHE); cache.name = CACHE;
      const r = await sync(cache, { progress: p => reply({ t: 'tl-offline-progress', ...p }) });
      reply({ ...(await status()), failed: r.failed });
    })());
  }
});

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const n of await caches.keys()) if (isCopy(n) && n !== CACHE) await caches.delete(n);
  await self.clients.claim();
})()));

const sorry = (head, text, href, link) => new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>' + head + '</title>'
  + '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#1b130e;color:#f4ecd6;font:20px/1.45 system-ui,-apple-system,sans-serif;text-align:center}main{max-width:30em;padding:24px}a{display:inline-block;margin-top:16px;padding:14px 22px;border-radius:12px;background:#e0772a;color:#1b130e;font-weight:700;text-decoration:none}</style></head>'
  + '<body><main><h1>You\u2019re offline</h1><p>' + text + '</p><a href="' + scope.pathname + href + '">' + link + '</a></main></body></html>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
// an old address (tools/build.js, MOVED): online the page there goes on by itself, offline this does
const movedTo = k => (/^v2\/|^games\/loaded-blackjack\//.test(k) ? k.replace(/^v2\//, '').replace('games/loaded-blackjack/', 'games/stackjack/') : null);
const notSaved = (k, url) => (movedTo(k) !== null
  ? Response.redirect(addr(movedTo(k)) + new URL(url).search, 302)
  : sorry('Not saved yet', 'This page isn\u2019t saved on this device. Open the library while you\u2019re online, with Offline mode on in its menu, and the games open without the internet after that.', '', 'Back to the library'));

// the files a fresh page names, for a page this device also has saved: anything new is downloaded (once, however many
// pages ask) and kept, so the page and its files arrive together or not at all
const arriving = new Map();
async function haveFile(k) {
  if (await fromAnyCache(k)) return;
  if (!arriving.has(k)) arriving.set(k, download(k).then(async got => { await (await caches.open(CACHE)).put(keyReq(k), got.res); }).finally(() => arriving.delete(k)));
  return arriving.get(k);
}

const fromGame = r => (keyOf(r.referrer || '') || '').startsWith('games/');
async function page(event, k) {
  const url = event.request.url, timeout = () => new Promise(ok => setTimeout(() => ok('slow'), PAGE_WAIT));
  if (!(k in FILES)) {          // an old address, or one that is not a page
    try { const res = await (movedTo(k) !== null ? Promise.race([fetch(event.request), timeout()]) : fetch(event.request)); if (res !== 'slow') return res; } catch (e) { /* offline */ }
    return (await fromAnyCache(k)) || notSaved(k, url);
  }
  const saved = await fromAnyCache(k);
  if (saved && k === '' && fromGame(event.request)) return saved;          // back from a game: at once (it was looked at a moment ago, and a new version puts its own copy here)
  const fresh = fetch(event.request).then(async res => {
    if (saved && res.ok && res.type === 'basic') await Promise.all(namesIn(await res.clone().text()).map(haveFile));
    return res;
  });
  event.waitUntil(fresh.then(() => {}, () => {}));
  let res;
  try { res = await (saved ? Promise.race([fresh, timeout()]) : fresh); } catch (e) { return saved || notSaved(k, url); }
  if (saved && (res === 'slow' || res.status >= 500)) return saved;
  return res;
}

async function file(event, k) {
  const saved = await fromAnyCache(k);
  if (saved) return saved;
  try { return await fetch(event.request); } catch (e) { return Response.error(); }
}

self.addEventListener('fetch', event => {
  const r = event.request;
  if (r.method !== 'GET') return;
  const k = keyOf(r.url);
  if (k === null || k === 'sw.js' || k.startsWith('api/')) return;          // another site, this file itself, or the sync server
  if (isPage(k) || (r.mode === 'navigate' && !isNamed(k))) return event.respondWith(page(event, k));
  if (k in FILES) return event.respondWith(file(event, k));
  event.respondWith(fetch(r).catch(() => fromAnyCache(k).then(s => s || Response.error())));
});

