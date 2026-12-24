/* =====================================================================
   TL OFFLINE: the service worker that keeps a copy of the whole library on the device, so every game opens
   with no internet (airplane mode), from the Home Screen or from Safari.

   tools/build.js publishes this file as /sw.js with the two lists filled in: VERSION (a fingerprint of every
   published file) and FILES (each file's own fingerprint, keyed by its address under the site, '' for the library).
   Every built page carries a few lines (offline/register.js) that register it.

   - Which games are saved is the player's choice, made on the Play offline page (offline/page.html, published as
     /offline/): every game (the start), or only the ones picked. GAMES lists the games that can be picked; everything
     else (the two libraries, this page, icons, manifests) is always saved. The choice is kept in its own cache.
   - Installing a new version saves every chosen file first, then takes over. A file whose fingerprint has not changed is
     taken from the copy already on the device, so an update only downloads what changed. If any file fails,
     the install fails and the copy already saved stays in charge (it tries again next time).
   - Pages (the library and each game) come from the internet first, so online you always get the newest version;
     the fresh copy is saved as it arrives. With no internet, or no answer within PAGE_WAIT, the saved copy opens.
   - Everything else that is saved (icons, the manifest) comes from the saved copy first.
   - A page that is already open is never replaced: every page is one file that holds its whole game, and nothing
     here reloads it. A new version is used the next time a page is opened.
   - Other sites (analytics, online play's connection helpers, Google Sheets) are never touched: they simply fail
     offline, and the pages handle that.
   ===================================================================== */
'use strict';
const VERSION = __VERSION__;
const FILES = __FILES__;
const GAMES = __GAMES__;           // [{ key, title, shelf, bytes }] the pages the player can choose to save or not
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

// a plain copy of a response (no redirect history, so Safari will open it for a page), labelled with its fingerprint
async function plain(res, hash) {
  const headers = new Headers();
  headers.set('Content-Type', res.headers.get('Content-Type') || 'application/octet-stream');
  headers.set('X-TL-Hash', hash || '');
  return new Response(await res.blob(), { status: 200, statusText: 'OK', headers });
}
const fromAnyCache = k => caches.match(keyReq(k)).then(r => r || null);

// the player's choice: { all: true } (the start) or { all: false, keys: [...] }
const CHOICE = 'tl-offline-choice', CHOICE_KEY = () => new Request(new URL('__offline-choice', scope).href);
const optional = new Set(GAMES.map(g => g.key));
async function readChoice() {
  try { const r = await (await caches.open(CHOICE)).match(CHOICE_KEY()); const c = r ? await r.json() : null; if (c && (c.all || Array.isArray(c.keys))) return c; } catch (e) { /* the start */ }
  return { all: true };
}
async function writeChoice(c) { await (await caches.open(CHOICE)).put(CHOICE_KEY(), new Response(JSON.stringify(c), { headers: { 'Content-Type': 'application/json' } })); }
const wanted = (k, c) => !optional.has(k) || c.all || c.keys.includes(k);

// make `cache` hold exactly the chosen files at their published fingerprints; tell `progress` how far it has got.
// strict: any file that fails stops it (an install); otherwise the others still get saved (a change of choice).
let running = Promise.resolve();
function sync(cache, { strict, progress } = {}) {
  const job = running.then(async () => {
    const choice = await readChoice();
    const olds = [];
    for (const n of await caches.keys()) if (n.startsWith(PREFIX) && n !== cache.name) olds.push(await caches.open(n));
    const keys = Object.keys(FILES).filter(k => wanted(k, choice)), todo = keys.slice(), failed = [];
    let done = 0;
    const tell = () => { if (progress) progress({ done, total: keys.length, failed: failed.slice() }); };
    async function save(k) {
      const want = FILES[k];
      const have = await cache.match(keyReq(k));
      if (have && have.headers.get('X-TL-Hash') === want) return;
      for (const c of olds) {
        const r = await c.match(keyReq(k));
        if (r && r.headers.get('X-TL-Hash') === want) return cache.put(keyReq(k), r);
      }
      const res = await fetch(addr(k), { cache: 'no-cache', credentials: 'same-origin' });
      if (!res.ok) throw new Error(k + ': ' + res.status);
      await cache.put(keyReq(k), await plain(res, want));
    }
    tell();
    await Promise.all(Array.from({ length: AT_ONCE }, async () => {
      while (todo.length) {
        const k = todo.shift();
        try { await save(k); } catch (e) { if (strict) throw e; failed.push(k); }
        done++; tell();
      }
    }));
    // drop what is no longer published, or no longer chosen
    for (const r of await cache.keys()) { const k = keyOf(r.url); if (k === null || !(k in FILES) || !wanted(k, choice)) await cache.delete(r); }
    return { failed };
  });
  running = job.catch(() => {});
  return job;
}

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE); cache.name = CACHE; await sync(cache, { strict: true });
  await self.skipWaiting();
})()));

// what is saved on this device, for the Play offline page and the libraries
async function status() {
  const choice = await readChoice(), cache = await caches.open(CACHE);
  const saved = k => cache.match(keyReq(k)).then(r => !!r);
  const core = Object.keys(FILES).filter(k => !optional.has(k));
  const coreSaved = (await Promise.all(core.map(saved))).every(Boolean);
  const games = await Promise.all(GAMES.map(async g => ({ ...g, chosen: wanted(g.key, choice), saved: await saved(g.key) })));
  return { t: 'tl-offline-status', version: VERSION, choice, coreSaved, games };
}
self.addEventListener('message', event => {
  const m = event.data || {}, reply = x => { try { (event.ports && event.ports[0] ? event.ports[0] : event.source).postMessage(x); } catch (e) { /* page gone */ } };
  if (m.t === 'tl-offline-status') return event.waitUntil(status().then(reply));
  if (m.t === 'tl-offline-choose') {
    const c = m.choice && m.choice.all ? { all: true } : { all: false, keys: ((m.choice && m.choice.keys) || []).filter(k => optional.has(k)) };
    return event.waitUntil((async () => {
      await writeChoice(c);
      const cache = await caches.open(CACHE); cache.name = CACHE;
      const r = await sync(cache, { progress: p => reply({ t: 'tl-offline-progress', ...p }) });
      reply({ ...(await status()), failed: r.failed });
    })());
  }
});

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith(PREFIX) && n !== CACHE) await caches.delete(n);
  await self.clients.claim();
})()));

const NOT_SAVED = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Not saved yet</title>'
  + '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#1b130e;color:#f4ecd6;font:20px/1.45 system-ui,-apple-system,sans-serif;text-align:center}main{max-width:30em;padding:24px}a{display:inline-block;margin-top:16px;padding:14px 22px;border-radius:12px;background:#e0772a;color:#1b130e;font-weight:700;text-decoration:none}</style></head>'
  + '<body><main><h1>You\u2019re offline</h1><p>This page isn\u2019t saved on this device yet. Open the library once while you\u2019re online, and every game will open without the internet after that.</p><a href="' + scope.pathname + '">Back to the library</a></main></body></html>';
const notSaved = () => new Response(NOT_SAVED, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

async function page(event, k) {
  const fresh = fetch(event.request).then(async res => {
    if (res.ok && res.type === 'basic' && !res.redirected && k in FILES && wanted(k, await readChoice())) {
      const copy = await plain(res.clone(), '');
      await (await caches.open(CACHE)).put(keyReq(k), copy);
    }
    return res;
  });
  event.waitUntil(fresh.then(() => {}, () => {}));
  const saved = await fromAnyCache(k);
  const timeout = new Promise(ok => setTimeout(() => ok('slow'), PAGE_WAIT));
  let res;
  try { res = await (saved ? Promise.race([fresh, timeout]) : fresh); } catch (e) { return saved || notSaved(); }
  if (res === 'slow') return saved;
  if (res.status >= 500 && saved) return saved;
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
  if (isPage(k) || r.mode === 'navigate') return event.respondWith(page(event, k));
  if (k in FILES) return event.respondWith(file(event, k));
  event.respondWith(fetch(r).catch(() => fromAnyCache(k).then(s => s || Response.error())));
});

