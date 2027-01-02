// Save syncing (engine/sync/): the Cloudflare side (worker.js) on a stand-in for D1 (Node's own SQLite), and the
// device side (client.js, as the build pastes it into a page) on stand-in devices, each with its own saves.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./helpers');

const { skip, ORIGIN, d1, loadWorker, server, device } = require('./devices');          // the server's database, and devices with their own saves, as stand-ins

test('sync server: answers "not set up" without its database, and leaves every other address to the published files', { skip }, async () => {
  const w = await loadWorker();
  const none = await server(w, { ASSETS: { fetch: () => new Response('the page') } })('/api/sync', { method: 'POST', headers: { 'X-TL-Sync': 'a'.repeat(22) }, body: '{}' });
  assert.equal(none.status, 503); assert.equal((await none.json()).setup, true);
  const page = await server(w, { ASSETS: { fetch: () => new Response('the page') } })('/games/x/');
  assert.equal(await page.text(), 'the page');
  // a file that is not there: "not found" is never kept, whatever the published cache rule for that folder says
  const gone = await server(w, { ASSETS: { fetch: () => new Response('no', { status: 404, headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } }) } })('/files/engine-0123456789abcdef.js');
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
  assert.match(ipad.S.status().link, /^https:\/\/[^/]+\/#sync=/);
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
  const inGame = device(net, { apply: false, storage: phoneLib.storage, running: 'one-more' });
  await inGame.S.sync();
  assert.equal(inGame.ls.getItem('tl2-one-more-save'), 'v1');
  assert.equal(inGame.shown.length, 1, 'the bar is shown');
  // not reloaded: the next page that may change saves still gets it
  const lib = device(net, { storage: inGame.storage });
  await lib.S.sync();
  assert.equal(lib.ls.getItem('tl2-one-more-save'), 'v2');
  // reloaded from the bar: the new save is put in and the closing game cannot write over it
  ipad.ls.setItem('tl2-one-more-save', 'v3'); await ipad.S.sync();
  const g2 = device(net, { apply: false, storage: lib.storage, running: 'one-more' });
  await g2.S.sync();
  g2.shown[0].reload();
  assert.equal(g2.win.reloaded, true);
  g2.ls.setItem('tl2-one-more-save', 'old game state, written as the page closes');
  assert.equal(g2.ls.getItem('tl2-one-more-save'), 'v3');
});

// ---- Reset game data (engine/saves.js) on synced devices ----
const POKE = { id: 'poke', table: { resets: [{ id: 'dex', label: 'Pokédex', keys: ['look-dex'] }] } };          // a game with two parts: the game and the Pokédex
const pokeAll = { 'tl2-poke-game': 'battle', 'tl2-poke-look-dex': '25 caught', 'tl2-other-game': 'other', 'poke-save': 'the original' };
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
  assert.deepEqual(has(p.b), [null, null, 'other', 'the original']); assert.deepEqual(has(p.a), [null, null, 'other', 'the original']);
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
  assert.deepEqual(has(b2), [null, null, 'other', 'the original']); assert.equal(b2.ls.getItem('tl2-poke-slot'), null);
  assert.deepEqual(has(p.a), [null, null, 'other', 'the original']); assert.equal(p.a.ls.getItem('tl2-poke-slot'), null);
  assert.equal(row(p.env, 'tl2-poke-game').v, null); assert.equal(row(p.env, 'tl2-poke-slot').prev, 'a save the server never saw', 'kept as the earlier save');
  // from here on it plays on normally, though the reset came from a clock that is behind
  b2.ls.setItem('tl2-poke-game', 'fresh'); await b2.S.sync(); const a2 = p.again(p.a); await a2.S.sync(); assert.equal(a2.ls.getItem('tl2-poke-game'), 'fresh');
});
test('sync: a reset made offline goes up later and still wins; a page from before resets existed cannot undo it', { skip }, async () => {
  const p = await pair();
  p.a.win.navigator.onLine = false; p.a.win.TL.saves.reset(POKE); await p.a.S.sync();
  await new Promise(r => setTimeout(r, 5)); p.b.ls.setItem('tl2-poke-look-dex', '30 caught'); await p.b.S.sync();
  p.a.win.navigator.onLine = true; await p.a.S.sync(); await p.b.S.sync();
  assert.deepEqual(has(p.a), [null, null, 'other', 'the original']); assert.deepEqual(has(p.b), [null, null, 'other', 'the original']);
  const r = await (await p.net('/api/sync', { method: 'POST', headers: { 'X-TL-Sync': p.code }, body: JSON.stringify({ since: 0, changes: [{ k: 'tl2-poke-game', v: 'old page', t: Date.now() + 5e8 }] }) })).json();
  assert.equal(r.changes.find(c => c.k === 'tl2-poke-game').v, null); assert.equal(row(p.env, 'tl2-poke-game').v, null);
});
test('sync: resetting one part leaves the rest, and two devices\u2019 resets add up', { skip }, async () => {
  const p = await pair();
  p.a.win.TL.saves.reset(POKE, ['dex']); p.b.win.TL.saves.reset(POKE, ['game']);
  await p.a.S.sync(); await p.b.S.sync(); await p.a.S.sync();
  for (const d of [p.a, p.b]) { assert.deepEqual(has(d), [null, null, 'other', 'the original']); assert.ok(d.win.TL.saves.marks('poke')['look-dex'] && d.win.TL.saves.marks('poke').game); }
  const q = await pair(); q.a.win.TL.saves.reset(POKE, ['dex']); await q.a.S.sync(); await q.b.S.sync();
  assert.deepEqual(has(q.b), ['battle', null, 'other', 'the original']);
});
test('sync: a game open on another device stops when it is reset, and what it still writes is not kept', { skip }, async () => {
  const p = await pair(), open = device(p.net, { apply: false, storage: p.b.storage, running: 'poke' });
  p.a.win.TL.saves.reset(POKE); await p.a.S.sync(); await open.S.sync();
  assert.equal(open.shown.length, 1); assert.match(open.shown[0].innerHTML, /This game was reset/);
  open.ls.setItem('tl2-poke-game', 'the old game, saved again'); assert.equal(open.ls.getItem('tl2-poke-game'), null);
  await open.S.sync(); await p.a.S.sync(); assert.deepEqual(has(p.a), [null, null, 'other', 'the original']);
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

// ---- what one device was told of is not told again on another (Patrick, January 1, 2027: "it shouldn't alert me to all the achievements I earned on the other one") ----
const GOALS = more => [{ id: 'win', tier: 'gold', title: 'Win', text: 'Win.', when: () => false, before: s => +s.get('wins') > 0 }, { id: 'ten', tier: 'platinum', title: 'Ten', text: 'Win ten.', when: () => false, before: s => +s.get('wins') > 9 }].concat(more || []);
const NEW = { id: 'five', tier: 'gold', title: 'Five', text: 'Win five.', when: () => false, before: s => +s.get('wins') > 4 };
const reached = (d, more) => { d.win.TL.achievements.define('poke', GOALS(more)); return () => d.win.TL.achievements.catchUp(['poke']).map(r => r.goal.id).join(); };
const opened = (net, d, more, o) => { const n = device(net, Object.assign({ storage: d.ls }, o)); return [n, reached(n, more)]; };          // (the same device, its page opened anew)
const medal = (d, id, at = 'poke') => +d.ls.getItem(`tl2-${at}-medal:${id}`) > 0;

test('sync: an achievement is told on one device only, whichever was there first', { skip }, async () => {
  const net = server(await loadWorker(), { DB: d1() }); let a = device(net), tellA = reached(a);
  a.ls.setItem('tl2-poke-wins', '4'); assert.equal(tellA(), 'win', 'no sync yet: told at once'); await a.S.start(); const code = a.S.status().code;
  // a new device that gets all of it: nothing is told, all of it counts
  let b = device(net), tellB = reached(b); await b.S.link(code); assert.equal(tellB(), ''); assert.ok(medal(b, 'win'));
  // reached on A, and B opened afterwards: nothing before the server has answered, and nothing after it
  a.ls.setItem('tl2-poke-wins', '10'); assert.equal(tellA(), 'ten'); await a.S.sync(); [b, tellB] = opened(net, b); assert.equal(tellB(), ''); await b.S.sync(); assert.equal(tellB(), ''); assert.ok(medal(b, 'ten'));
  // a goal added later that both devices' old records reach: the first one opened says it, the other never does
  [a, tellA] = opened(net, a, [NEW]); [b, tellB] = opened(net, b, [NEW]); assert.equal(tellB(), '', 'B waits for the server, though it has the record'); await a.S.sync(); assert.equal(tellA(), 'five'); await a.S.sync(); await b.S.sync(); assert.equal(tellB(), ''); assert.ok(medal(b, 'five'));
  // the other way round, and with an older version on the first device: whoever has the goal first says it, once
  const c = device(net), tellC = reached(c); await c.S.link(code); c.ls.setItem('tl2-poke-wins', '12'); await c.S.sync(); assert.equal(tellC(), '');
});

test('sync: offline nothing old is told until the devices have met; a game that is open gets the other device\u2019s achievements silently; each profile its own', { skip }, async () => {
  const net = server(await loadWorker(), { DB: d1() }); let a = device(net), tellA = reached(a); a.ls.setItem('tl2-poke-wins', '4'); tellA(); await a.S.start(); const code = a.S.status().code; let b = device(net), tellB = reached(b); await b.S.link(code);
  // both offline with a goal that is new to both: neither says it until it is online again, and then only one does
  [a, tellA] = opened(net, a, [NEW], { online: false }); [b, tellB] = opened(net, b, [NEW], { online: false }); a.ls.setItem('tl2-poke-wins', '6'); b.ls.setItem('tl2-poke-wins', '7'); await a.S.sync(); await b.S.sync(); assert.equal(tellA() + tellB(), '');
  a.win.navigator.onLine = b.win.navigator.onLine = true; await b.S.sync(); assert.equal(tellB(), 'five'); await b.S.sync(); await a.S.sync(); assert.equal(tellA(), ''); assert.ok(medal(a, 'five'));
  // reached on A while B has the game open: B's game keeps its own saves until it is opened again, but knows the achievement already, so playing on doesn't tell it again
  const g = device(net, { storage: b.ls, apply: false, running: 'poke' }); reached(g, [NEW]); a.ls.setItem('tl2-poke-wins', '11'); assert.equal(tellA(), 'ten'); await a.S.sync(); await g.S.sync();
  assert.equal(g.ls.getItem('tl2-poke-wins'), '7'); assert.ok(medal(g, 'ten')); assert.equal(g.win.TL.achievements.earn('poke', 'ten'), null);
  // two profiles: what Emily reached on A is Emily's on B, told to nobody there
  const id = a.P.add('Emily').id; a.P.use(id); a.ls.setItem(`tl2-@${id}-poke-wins`, '5'); assert.equal(tellA(), 'win,five'); await a.S.sync(); [b, tellB] = opened(net, b, [NEW]); await b.S.sync(); assert.equal(tellB(), ''); b.P.use(id); assert.equal(tellB(), ''); assert.ok(medal(b, 'win', `@${id}-poke`));
  // a colour that new content took: heard on A, not said again on B
  const L = { id: 'later', tier: 'gold', title: 'Later', text: 'x', when: () => false }; a.P.use('main'); b.P.use('main'); [a] = opened(net, a, [NEW, L]); reached(a, [NEW, L]); await a.S.sync(); const l = a.win.TL.achievements.lost('poke'); assert.ok(l); a.win.TL.achievements.told(l); await a.S.sync(); [b] = opened(net, b, [NEW, L]); reached(b, [NEW, L]); assert.equal(b.win.TL.achievements.settled(), false, 'B asks first'); await b.S.sync(); assert.ok(b.win.TL.achievements.settled()); assert.equal(b.win.TL.achievements.lost('poke'), null);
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

test('sync: every published page carries the device side, before the offline copy, and only the library puts saves in straight away', { skip }, () => {
  const os = require('os'), { execFileSync } = require('child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-sync-'));
  execFileSync('node', [path.join(ROOT, 'tools', 'build.js'), dir], { stdio: 'ignore' });
  for (const [rel, applies] of [['index.html', true], ['offline/index.html', false], ['games/one-more/index.html', false], ['games/pokemon-roll/index.html', false]]) {
    const html = fs.readFileSync(path.join(dir, rel), 'utf8');
    const i = html.indexOf('<script data-from="engine/sync/client.js">'), j = html.indexOf('<script data-from="engine/offline/register.js">');
    assert.ok(i > 0 && j > i, rel);
    assert.match(html, new RegExp('apply = ' + applies), rel);
  }
  const wr = fs.readFileSync(path.join(ROOT, 'wrangler.jsonc'), 'utf8');
  assert.match(wr, /"main": "engine\/sync\/worker\.js"/);
  assert.match(wr, /"run_worker_first": \["\/api\/\*"\]/, 'only /api/ reaches the worker; every page is served as before');
});

// ---- the menu's sync panel (offline/sync-panel.js): a sync link that is opened always says what happened ----
let JSDOM = null;
for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { JSDOM = require(d).JSDOM; break; } catch (e) { /* next */ } }
test('sync panel: opening a sync link asks, then confirms what came over; a link already used, cut short or pasted says so too', { skip: skip || (!JSDOM && 'needs jsdom') }, async () => {
  const w = await loadWorker(), net = server(w, { DB: d1() });
  const ipad = device(net); ipad.ls.setItem('tl2-one-more-game', 'round 5'); ipad.ls.setItem('tl2-stackjack-game', 'x'); await ipad.S.start();
  const link = ipad.S.status().link, code = ipad.S.status().code;
  const src = f => '<script>' + fs.readFileSync(path.join(ROOT, 'engine', f), 'utf8').replace("'__ROOT__'", '"./"').replace('apply = __APPLY__', 'apply = true').replace('first = __FIRST__', 'first = false') + '</script>';
  const html = '<!doctype html><body><script>const LIBRARY = { games: [{ id: "one-more", title: "One More…" }, { id: "stackjack", title: "Stackjack" }] };</script>' + ['profiles.js', 'sync/client.js', 'menubutton.js', 'button.js', 'offline/menu.js', 'offline/sync-panel.js'].map(src).join('') + '</body>';
  const open = async (hash, saves) => {
    const dom = new JSDOM(html, { url: ORIGIN + '/' + (hash || '#menu'), runScripts: 'dangerously', beforeParse(win) { win.fetch = (u, i) => net(u, i); win.Element.prototype.scrollIntoView = () => {}; for (const [k, v] of Object.entries(saves || {})) win.localStorage.setItem(k, v); } });
    const d = dom.window.document, tick = () => new Promise(r => setTimeout(r, 30));
    await tick();
    return { dom, d, tick, box: () => d.getElementById('sync'), text: () => d.getElementById('sync').textContent, tap: async a => { d.querySelector('#sync [data-a=' + a + ']').click(); await tick(); await tick(); } };
  };
  let p = await open('#sync=' + code);
  assert.match(p.text(), /Link this device\?/); assert.ok(p.box().classList.contains('first'), 'marked, and first on a phone');
  assert.equal(p.dom.window.location.hash, '', 'the code does not stay in the address');
  await p.tap('link');
  assert.match(p.text(), /This device is linked/); assert.match(p.text(), /Brought over: .*One More…/);
  assert.equal(p.dom.window.localStorage.getItem('tl2-one-more-game'), 'round 5');
  // the same link again, put in the address bar while the page is open
  p.dom.window.location.hash = '#sync=' + code; await p.tick(); await p.tick();
  assert.match(p.text(), /already linked/); p.dom.window.close();
// a device that has saves of its own is asked whose they are; someone else's become a profile first
  p = await open('#sync=' + code, { 'tl2-one-more-game': 'hers', 'tl2-stackjack-look-tips': '{}' }); assert.match(p.text(), /the same person/);
  await p.tap('apart'); await p.tap('linkapart'); assert.match(p.text(), /Type a name first/); p.d.getElementById('apart').value = 'Emily'; await p.tap('linkapart'); assert.match(p.text(), /This device is linked/);
  { const P = p.dom.window.TL.profiles, ls = p.dom.window.localStorage; assert.equal(P.name(), 'Emily'); assert.equal(ls.getItem('tl2-one-more-game'), 'round 5'); assert.equal(ls.getItem('tl2-' + P.space('one-more') + '-game'), 'hers');
    await ipad.S.sync(); assert.equal(ipad.ls.getItem('tl2-' + P.space('one-more') + '-game'), 'hers');
    // deleted on the iPad, she can be brought back whole from the list of earlier saves
    const id = P.now(); assert.ok(ipad.P.remove(id, ['one-more', 'stackjack'])); await ipad.S.sync(); await p.dom.window.TLSync.sync(); assert.equal(P.there(id), false);
    p.dom.window.TLShelfMenu.close(); p.dom.window.TLShelfMenu.open(); assert.equal(p.box().querySelectorAll('button').length, 3, 'three buttons, no more'); await p.tap('history'); assert.match(p.text(), /A deleted profile/); assert.equal((p.text().match(/deleted profile/gi) || []).length, 1, 'one line for all of it');
    [...p.d.querySelectorAll('#sync li')].find(li => /deleted profile/i.test(li.textContent)).querySelector('button').click(); for (let i = 0; i < 6; i++) await p.tick();
    assert.equal(P.name(id), 'Emily'); assert.equal(ls.getItem('tl2-@' + id + '-one-more-game'), 'hers'); }
  p.dom.window.close();
  p = await open('#sync=' + code.slice(0, 9)); assert.match(p.text(), /That sync link is incomplete/); p.dom.window.close();
  p = await open(''); await p.tap('paste');
  p.d.getElementById('pasted').value = 'hello'; await p.tap('pasted'); assert.match(p.text(), /not a sync link/);
  p.d.getElementById('pasted').value = ' ' + link + ' '; await p.tap('pasted'); assert.match(p.text(), /Link this device\?/);
  await p.tap('nolink'); assert.match(p.text(), /Nothing on this device changed/); assert.equal(p.dom.window.TLSync.status().linked, false); p.dom.window.close();
});
