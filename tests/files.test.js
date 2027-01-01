// Saved games as files (engine/files.js, pack.js, the app's side in app.js; SPEC 3.5b): as many as you like in a game with saves:
// 'many', each continued, named and deleted by itself, on one device and on synced ones; the five slots Pokémon Roll! had, carried
// over with nothing lost wherever it is cut short; and Continue in every game. All of it on stand-ins (devices.js, pages.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { ROOT, read, engineFiles } = require('./helpers');
const { skip: noDb, d1, loadWorker, server, device } = require('./devices');
const { GAMES, skip, later, page, tap, button } = require('./pages');

const plain = x => JSON.parse(JSON.stringify(x));
const off = async () => { throw new Error('offline'); };
const all = d => Object.fromEntries(d.ls._m);
// a small game with the shape of Pokémon Roll!'s saves, and a save of it: n moves in
const TOY = { id: 'poke', saves: 'many', slotsWere: { n: 5, at: k => 'look-at:' + k }, decode: x => x, isOver: s => !!s.over };
const saveOf = (seed, n, more) => JSON.stringify(Object.assign({ app: 1, version: 1, game: 'poke-' + (1e9 + seed).toString(36) + '-' + seed.toString(36), players: [{ kind: 'human' }], state: { n }, steps: Array.from({ length: n }, (_, i) => ({ seat: 0, move: { move: 'm', args: { i } } })), log: Array.from({ length: n }, (_, i) => 'move ' + i) }, more));
const filesOn = d => d.win.TL.files(TOY, d.win.TL.store('poke'));
const put = (d, text) => { const F = filesOn(d), id = F.idOf(JSON.parse(text)); d.win.TL.store('poke').set(F.key(id), text); return id; };
const again = (d, o) => { const x = device(d.net || off, Object.assign({ storage: d.storage }, o)); x.net = d.net; return x; };
const seen = d => plain(filesOn(d).list().map(f => [f.id, f.state && f.state.n]));

test('a stopwatch: counts only while the game can be seen, for each game apart, and a game already under way has no time', () => {
  const { TL } = device(off).win, s = TL.store('poke'); let at = 1000; const o = { now: () => at, keep: 2 }, w = TL.stopwatch(s, 'clock', o); assert.equal(w.ms(), null);
  w.run('a', true); at += 4000; assert.equal(w.ms(), 4000); w.hold(true); at += 99000; w.hold(true); assert.equal(w.ms(), 4000, 'out of sight'); w.hold(false); at += 1000; w.run('a'); assert.equal(w.ms(), 5000);
  w.run('old', false); at += 5000; assert.equal(w.ms(), null, 'no time for a game it did not see begin'); w.run('b', true); at += 2000; w.run('a', true); assert.equal(w.ms(), 5000, 'carried on, not begun again');
  at += 6000; w.run('a'); const x = TL.stopwatch(s, 'clock', o); x.run('a'); assert.equal(x.ms(), 11000, 'kept while it runs, should the page close without a word'); x.run('b'); assert.equal(x.ms(), 2000);
  // another device went on with the same game while it stood open here: its longer time is kept, and counted on from
  s.setJSON('clock', [['b', 50000]]); at += 6000; x.run('b'); assert.equal(x.ms(), 50000); at += 1000; assert.equal(x.ms(), 51000); x.hold(true); assert.equal(s.json('clock')[0][1], 51000); x.hold(false);
  x.run('c', true); x.run('d', true); assert.equal(s.json('clock').length, 2, 'the oldest go'); assert.equal(TL.clockText(545900) + ' ' + TL.clockText(4360000) + ' ' + TL.clockText(0), '9:05 1:12:40 0:00');
});

test('pack: what goes in comes out, and a long game keeps every move while it shrinks', () => {
  const TL = device(off).win.TL; let r = 7; const rnd = n => (r = (Math.imul(r, 1103515245) + 12345) >>> 0) % n;
  for (const s of ['', 'a', 'aaaaaaaaaaaa', 'Pok\u00e9mon \ud83c\udfc5 \u2728', JSON.stringify({ a: [1, 2, { b: 'x'.repeat(5000) }] }), Array.from({ length: 60000 }, () => String.fromCharCode(32 + rnd(90))).join('')]) { const p = TL.pack(s); assert.equal(TL.unpack(p), s); assert.match(p, /^\d+\.[\w-]*$/); }
  const full = JSON.parse(saveOf(1, 2500)), x = JSON.parse(saveOf(1, 0));
  for (let i = 0; i < 2500; i++) { x.steps.push(full.steps[i]); x.log.push(full.log[i]); if (i % 7 === 0) TL.pack.steps(x); }          // (packed as it is played, and read back in between)
  const y = JSON.parse(JSON.stringify(TL.pack.steps(x))), w = TL.pack.whole(y); assert.deepEqual(plain(w.steps), full.steps); assert.deepEqual(plain(w.log), full.log);
  assert.ok(JSON.stringify(y).length < JSON.stringify(full).length / 3, JSON.stringify(y).length + ''); assert.ok(y.steps.length < 700);
});

test('files: newest first, each named, continued and deleted by itself', () => {
  const d = device(off), ids = []; for (let i = 1; i <= 40; i++) ids.push(put(d, saveOf(i, i, { at: i * 1000 })));
  let F = filesOn(d); assert.equal(F.list().length, 40, 'as many as you like'); assert.equal(F.latest().id, ids[39]);
  put(d, saveOf(3, 4, { at: 9e6 })); assert.equal(F.latest().id, ids[2], 'the one played last'); assert.equal(F.list().length, 40, 'the same game is the same file');
  F.rename(ids[4], '  The   good one '); assert.equal(filesOn(again(d)).item(ids[4]).name, 'The good one'); F.rename(ids[4], ''); assert.equal(F.item(ids[4]).name, '');
  F.rename(ids[4], 'Mine'); F.remove(ids[4]); assert.equal(F.list().length, 39); assert.ok(!Object.keys(all(d)).some(k => k.includes(ids[4]) && !k.startsWith('tl2-reset')));
  put(d, saveOf(60, 1, { state: { over: true, n: 1 }, at: 9e7 })); assert.equal(F.latest().id, ids[2], 'Continue is for a game that is not over');
  d.win.TL.store('poke').set('file:x-1:save', '{"cut'); assert.equal(F.item('x-1').broken, 'damaged'); F.remove('x-1'); assert.equal(F.text('x-1'), null);
});

test('files: each profile has their own, and a reset of saved games takes them all and nothing else', () => {
  const d = device(off), e = d.P.add('Emily'), a = put(d, saveOf(1, 1)); d.ls.setItem('tl2-poke-look-dex', '{}');
  d.P.use(e.id); const h = again(d, { running: '@' + e.id + '-poke' }); assert.deepEqual(seen(h), []); put(h, saveOf(2, 2)); put(h, saveOf(3, 3));
  h.win.TL.saves.reset(TOY, ['game']); assert.deepEqual(seen(h), []); h.P.use('main'); const m = again(h); assert.deepEqual(seen(m), [[a, 1]]);
  m.win.TL.saves.reset(TOY, ['game']); assert.deepEqual(seen(m), []); assert.equal(m.ls.getItem('tl2-poke-look-dex'), '{}');
});

// the five slots: the open one was 'game' (its number in 'slot'), the others 'slot:<n>'
const SLOTS = { 'tl2-poke-game': saveOf(3, 900), 'tl2-poke-slot': '3', 'tl2-poke-slot:1': saveOf(1, 10), 'tl2-poke-slot:2': saveOf(2, 20, { steps: undefined, log: undefined }), 'tl2-poke-slot:5': saveOf(5, 50), 'tl2-poke-look-at:2': '1700000000000', 'tl2-poke-look-at:3': '1800000000000' };
const slotted = o => { const d = device(off, o); for (const k in SLOTS) d.ls.setItem(k, SLOTS[k]); return d; };
const WANT = [[3, 900], [1, 10], [2, 20], [5, 50]];
const check = (d, why, want = WANT) => { const l = filesOn(d).list(); assert.deepEqual(plain(l.map(f => [parseInt(f.id.split('-')[1], 36), f.state.n])).sort((a, b) => a[1] - b[1]), want.slice().sort((a, b) => a[1] - b[1]), why); for (const f of l) if (f.save.steps) assert.equal(d.win.TL.pack.whole(f.save).steps.length, f.state.n, why + ': every move'); };

test('slots become files: every one, with its moves and when it was played, and the slots stay as the way back', () => {
  const d = slotted(); filesOn(d).adopt(); check(d, 'all four'); for (const k in SLOTS) assert.equal(d.ls.getItem(k), SLOTS[k], k + ' is untouched');
  assert.equal(filesOn(d).list()[0].at, 1800000000000); assert.equal(filesOn(d).latest().state.n, 900, 'Continue picks up the one that was open');
  const before = plain(all(d)); filesOn(again(d)).adopt(); assert.deepEqual(plain(all(again(d))), before, 'once');
});
test('slots become files: cut short at any step, or with no room, nothing is lost and it finishes the next time', () => {
  for (let stop = 0; stop < 14; stop++) {
    const d = slotted(), S = Object.getPrototypeOf(d.ls), set0 = S.setItem, del0 = S.removeItem; let n = 0; const step = f => function (...a) { if (++n > stop) throw new Error('closed'); return f.apply(this, a); };
    S.setItem = step(set0); S.removeItem = step(del0); try { filesOn(d).adopt(); } catch (e) { /* closed here */ } S.setItem = set0; S.removeItem = del0;
    for (const k in SLOTS) assert.equal(d.ls.getItem(k), SLOTS[k]); const e = again(d); filesOn(e).adopt(); check(e, 'stopped at ' + stop);
  }
  const d = slotted(); d.ls.room = Object.entries(SLOTS).reduce((n, [k, v]) => n + k.length + v.length, 0) + 800; filesOn(d).adopt(); for (const k in SLOTS) assert.equal(d.ls.getItem(k), SLOTS[k]); d.ls.room = Infinity; filesOn(d).adopt(); check(d, 'once there is room');
});
test('slots become files: an older page still open plays one on, and the file follows; a file played on is never put back; a deleted one stays deleted', () => {
  const d = slotted(), F = filesOn(d); F.adopt(); d.ls.setItem('tl2-poke-game', saveOf(3, 905)); d.ls.setItem('tl2-poke-slot:2', saveOf(2, 21, { steps: undefined, log: undefined, at: 1.9e12 })); filesOn(d).adopt();
  check(d, 'followed', [[3, 905], [1, 10], [2, 21], [5, 50]]);
  put(d, saveOf(1, 30)); d.ls.setItem('tl2-poke-slot:1', saveOf(1, 12)); filesOn(d).adopt(); check(d, 'the file is further on', [[3, 905], [1, 30], [2, 21], [5, 50]]);
  F.remove(F.idOf(JSON.parse(saveOf(5, 1)))); d.ls.setItem('tl2-poke-slot:5', saveOf(5, 55)); filesOn(again(d)).adopt(); check(d, 'deleted', [[3, 905], [1, 30], [2, 21]]);
  // the older page changes slots: what was open moves to its number
  d.ls.setItem('tl2-poke-slot:3', d.ls.getItem('tl2-poke-game')); d.ls.setItem('tl2-poke-game', d.ls.getItem('tl2-poke-slot:1')); d.ls.setItem('tl2-poke-slot', '1'); filesOn(again(d)).adopt(); check(d, 'the same games', [[3, 905], [1, 30], [2, 21]]);
});
test('slots become files: the slots go after sixty days, and the files stay', () => {
  const d = slotted(), t = Date.now(); filesOn(d).adopt(t); filesOn(d).adopt(t + 59 * 864e5); assert.ok(d.ls.getItem('tl2-poke-slot:1')); filesOn(d).adopt(t + 61 * 864e5);
  for (const k in SLOTS) assert.equal(d.ls.getItem(k), null, k); check(again(d), 'still all four'); filesOn(d).adopt(t + 62 * 864e5); check(d, 'and after');
});

async function pair(setup) {
  const w = await loadWorker(), env = { DB: d1() }, net = server(w, env), a = device(net); a.net = net; setup(a); await a.S.start(); const b = device(net); b.net = net; await b.S.link(a.S.status().code); return { env, a, b };
}
const line = async (p, on) => { p.a.win.navigator.onLine = p.b.win.navigator.onLine = on; if (on) { await p.a.S.sync(); await p.b.S.sync(); await p.a.S.sync(); } };
test('files, synced: two devices each play their own game offline, and both are kept; a new one on each; a name and a move of the other stay', { skip: noDb }, async () => {
  let one, two; const p = await pair(a => { one = put(a, saveOf(1, 10)); two = put(a, saveOf(2, 20)); }); assert.deepEqual(seen(p.b).sort(), [[one, 10], [two, 20]].sort());
  await line(p, false); put(p.a, saveOf(1, 11)); put(p.b, saveOf(2, 22)); filesOn(p.b).rename(one, 'Fire team'); const three = put(p.a, saveOf(3, 1)), four = put(p.b, saveOf(4, 1)); await line(p, true);
  for (const d of [p.a, p.b]) { assert.deepEqual(seen(d).sort(), [[one, 11], [two, 22], [three, 1], [four, 1]].sort()); assert.equal(filesOn(d).item(one).name, 'Fire team'); }
});
test('files, synced: a deleted one goes everywhere, also from a device that was offline and played it; another game open there goes on', { skip: noDb }, async () => {
  let one, two; const p = await pair(a => { one = put(a, saveOf(1, 10)); two = put(a, saveOf(2, 20)); });
  const open = again(p.b, { apply: false, running: 'poke' }), page = id => { open.win.TL.openFile = id; open.win.TL.elsewhere = n => { const m = /^file:([^:]+):/.exec(n); return !!m && m[1] !== id; }; };
  page(two); open.win.navigator.onLine = false; put(open, saveOf(1, 12)); filesOn(p.a).remove(one); await p.a.S.sync(); await later(3); open.win.navigator.onLine = true; await open.S.sync(); await p.a.S.sync();
  assert.equal(open.shown.length, 0, 'the game open there is another one'); put(open, saveOf(2, 21)); await open.S.sync(); await p.a.S.sync(); for (const d of [open, p.a]) assert.deepEqual(seen(d), [[two, 21]]);
  // the other device's play of a file that is not open comes in quietly; of the open one, it asks for a reload; deleted, it stops
  const three = put(p.a, saveOf(3, 5)); await p.a.S.sync(); await open.S.sync(); assert.equal(open.shown.length, 0); assert.equal(filesOn(open).item(three).state.n, 5);
  filesOn(p.a).remove(two); await p.a.S.sync(); await open.S.sync(); assert.equal(open.shown.length, 1); put(open, saveOf(2, 99)); await open.S.sync(); await p.a.S.sync(); for (const d of [open, p.a]) assert.deepEqual(seen(d), [[three, 5]]);
});
test('slots become files, synced: both devices carry them over, one of them later and after more play: one file each, the furthest on', { skip: noDb }, async () => {
  const p = await pair(a => { for (const k in SLOTS) a.ls.setItem(k, SLOTS[k]); }); await line(p, false);
  filesOn(p.a).adopt(); put(p.a, saveOf(1, 15)); await later(3); p.b.ls.setItem('tl2-poke-game', saveOf(3, 910)); await line(p, true);          // (b still runs the older page)
  filesOn(p.b).adopt(); filesOn(p.a).adopt(); await line(p, true); for (const d of [p.a, p.b]) check(d, 'both', [[3, 910], [1, 15], [2, 20], [5, 50]]);
  await line(p, false); filesOn(p.a).remove(filesOn(p.a).list().find(f => f.state.n === 50).id); filesOn(p.b).adopt(); await line(p, true); filesOn(p.b).adopt(); await line(p, true); for (const d of [p.a, p.b]) check(d, 'deleted on one', [[3, 910], [1, 15], [2, 20]]);
});

// ---------------- the real pages ----------------
const options = { 'pokemon-roll': { ai: 'easy', starter: 'charmander' }, kingslayer: { houses: 4, level: 'normal' }, stackjack: { seats: ['human', 'medium'] } };
async function started(p, id, seed) {
  const G = p.w.GAME, n = id === 'kingslayer' ? 4 : Math.max(G.seats.min, 1);
  p.w.APP.newGame(p.w.eval(`Array.from({ length: ${n} }, (_, i) => ({ kind: i ? 'bot' : 'human', level: 'easy', name: 'P' + i }))`), p.w.eval('(' + JSON.stringify({ seed, options: options[id] }) + ')')); await later(80);
}
const findContinue = async p => {
  const at = () => [...p.d.querySelectorAll('button')].find(b => /^\s*(Continue|Resume)|In progress$/.test(b.textContent)); if (at()) return at();
  for (const b of [...p.d.querySelectorAll('button')].filter(b => /Pass|Play/.test(b.textContent)).slice(0, 3)) { tap(p, b); await later(20); if (at()) return at(); }          // (Fossil Frenzy asks which kind of game first)
};
// (Memorize Pi keeps its progress, not a game: a row is a minute long and starts from the grid)
for (const id of GAMES.filter(g => g !== 'memorize-pi')) test('the page: ' + id + ' offers Continue on its own menu, and picks the game up where it was left', { skip }, async () => {
  const p = await page(id, {}); let kept, was;
  try { await started(p, id, 7); assert.deepEqual(p.errors, []); p.w.APP.render(); kept = p.all(); was = plain(p.w.APP.save); } finally { p.close(); }
  const q = await page(id, kept); if (/Coming soon!/.test(q.d.body.textContent)) return q.close();          // (a game that can't be played yet)
  try {
    const b = await findContinue(q); assert.ok(b, 'Continue is there'); tap(q, b); for (let i = 0; i < 40 && !q.w.APP.state; i++) await later(5);
    assert.ok(q.w.APP.state, 'on the table'); assert.equal(q.w.APP.save.game, was.game); await later(80); assert.deepEqual(q.errors, []);
  } finally { q.close(); }
});

test('the page: Pok\u00e9mon Roll!\u2019s five slots all show; continue, name, delete (asked twice) and a sixth game', { skip }, async () => {
  const mk = await page('pokemon-roll', {}); const texts = [];
  try { for (let k = 1; k <= 5; k++) { await started(mk, 'pokemon-roll', 10 + k); const s = plain(mk.w.APP.save); delete s.at; s.state = plain(mk.w.GAME.encode(mk.w.APP.state)); texts.push(JSON.stringify(s)); mk.w.APP.toStart(); await later(10); } } finally { mk.close(); }
  const K = 'tl2-pokemon-roll-', broken = JSON.parse(texts[4]); broken.version = 1;
  const p = await page('pokemon-roll', { [K + 'game']: texts[1], [K + 'slot']: '2', [K + 'slot:1']: texts[0], [K + 'slot:3']: texts[2], [K + 'slot:4']: texts[3], [K + 'slot:5']: JSON.stringify(broken), ...Object.fromEntries([9, 8, 2, 7, 6].map((h, i) => [K + 'look-at:' + (i + 1), String(Date.now() - h * 3600000)])), [K + 'imported']: '1' });
  const rows = () => [...p.d.querySelectorAll('.slotb')];
  try {
    tap(p, button(p, /^Continue/)); await later(20); assert.equal(rows().length, 5); assert.equal(rows().filter(r => r.disabled).length, 1); assert.match(p.d.body.textContent, /From before the rules changed/); assert.match(rows()[0].textContent, /2 h ago/);
    const at = (what, r) => r.parentNode.querySelector(`[data-key^="${what}"]`), last = () => [...p.d.querySelectorAll('.t-shade')].pop();
    tap(p, at('see', rows()[0])); await later(10); tap(p, button(p, /Name this saved game/)); await later(10);
    const box = p.d.querySelector('.sh-card input'); assert.ok(box); box.value = 'Gym run'; tap(p, button(p, /Save the name/)); await later(20); assert.match(last().textContent, /Gym run/); tap(p, [...last().querySelectorAll('button')].find(b => /^Close/.test(b.textContent))); await later(10); assert.match(rows()[0].textContent, /Gym run/);
    const gone = rows().find(r => r.disabled).dataset.key, del = () => at('del', rows().find(r => r.dataset.key === gone)); tap(p, del()); await later(10); assert.equal(rows().length, 5, 'it asks first'); assert.match(del().textContent, /Delete\?/); tap(p, del()); await later(10); assert.equal(rows().length, 4);
    tap(p, rows()[0]); await later(80); assert.equal(p.w.APP.save.game, JSON.parse(texts[2]).game); p.w.APP.toStart(); await later(20);
    await started(p, 'pokemon-roll', 99); p.w.APP.toStart(); await later(20); tap(p, button(p, /^Continue/)); await later(20); assert.equal(rows().length, 5); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

// the engine's own start screen (a game with no menu of its own): Continue, and the list
test('the engine\u2019s start screen: Saved games lists them; rename, delete with a question, and going on with an older one', { skip }, async () => {
  let JSDOM = null; for (const d of [process.env.TL_NODE_DEPS && path.join(process.env.TL_NODE_DEPS, 'node_modules', 'jsdom'), 'jsdom'].filter(Boolean)) { try { JSDOM = require(d); break; } catch (e) { /* next */ } }
  const TINY = "window.APP = TL.run(TL.defineGame({ id: 'tiny', title: 'Tiny', saves: 'many', saveInfo: s => ({ title: 'Count ' + s.n, note: 'so far' }), seats: { min: 1, max: 1 }, setup: () => ({ n: 0 }), moves: { add(s) { s.n++; } }, legalMoves: s => (s.n < 9 ? [{ move: 'add', ui: { button: 'Add one' } }] : []), viewFor: s => ({ zones: {}, n: s.n }), banner: v => 'Count ' + v.n, isOver: s => s.n >= 9, result: () => ({ winners: [0] }) }));";
  const dom = new JSDOM.JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://library.test/games/tiny/index.html', runScripts: 'outside-only', pretendToBeVisual: true }), w = dom.window, p = { w, d: w.document };
  w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {} }); w.HTMLElement.prototype.animate = () => ({ cancel() {}, finished: Promise.resolve() });
  try {
    for (const f of engineFiles()) w.eval(read(`engine/${f}.js`)); w.eval(TINY); await later(20);
    const count = () => +(/Count (\d+)/.exec(p.d.querySelector('.tt-banner').textContent) || [])[1], add = () => tap(p, p.d.querySelector('[data-button^="Add one"]'));
    assert.ok(!button(p, /Saved games/)); for (const n of [3, 1]) { tap(p, p.d.querySelector('[data-a=new]')); await later(30); for (let i = 0; i < n; i++) { add(); await later(5); } assert.equal(count(), n); w.APP.toStart(); await later(20); }
    assert.ok(button(p, /^Continue the game/)); tap(p, button(p, /Saved games \(2\)/)); const list = () => [...p.d.querySelectorAll('[data-open]')].map(b => b.textContent); assert.deepEqual(list().map(t => t.slice(0, 7)), ['Count 1', 'Count 3']);
    tap(p, p.d.querySelector('[data-name="1"]')); await later(5); p.d.querySelector('.sh-card input').value = 'Long one'; tap(p, button(p, /Save the name/)); await later(10); assert.match(list()[1], /Long one.*Count 3/);
    tap(p, p.d.querySelector('[data-del="0"]')); await later(5); assert.equal(list().length, 2); assert.match(p.d.body.textContent, /This saved game is deleted/); tap(p, button(p, /Delete it/)); await later(10); assert.equal(list().length, 1);
    tap(p, p.d.querySelector('[data-open="0"]')); await later(30); assert.equal(count(), 3); add(); await later(10); assert.equal(count(), 4); assert.equal(Object.keys(w.localStorage).filter(k => /^tl2-tiny-file:.*:save$/.test(k)).length, 1);
  } finally { w.close(); }
});
