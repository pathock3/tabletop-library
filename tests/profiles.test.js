// Profiles (engine/profiles.js, offline/profiles-shelf.js; SPEC 3.5b): each person's saves apart in every game, on one device and on synced
// ones. The devices, the server and their saves are stand-ins (devices.js); nothing here touches real saves.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { ROOT, read } = require('./helpers');
const { skip, d1, loadWorker, server, device } = require('./devices');

const GAMES = fs.readdirSync(path.join(ROOT, 'games')).filter(d => fs.existsSync(path.join(ROOT, 'games', d, 'index.html'))).sort();
const off = async () => { throw new Error('offline'); };
const all = d => Object.fromEntries(d.ls._m);
const again = (d, o) => device(d.net || off, Object.assign({ storage: d.storage }, o));          // the page opened again (or another one) on the same device
const later = ms => new Promise(r => setTimeout(r, ms));
const plain = x => JSON.parse(JSON.stringify(x));

test('profiles: the first one is there without being made, keeps every save where it always was, and writes nothing by itself', () => {
  const d = device(off); assert.deepEqual(plain(d.P.list()), [{ id: 'main', name: 'Player 1' }]); assert.equal(d.P.now(), 'main');
  assert.equal(d.P.space('stackjack'), 'stackjack'); assert.deepEqual(all(d), {});
  assert.ok(d.P.rename('main', '  Patrick  ').ok); assert.equal(again(d).P.name(), 'Patrick');
});

test('profiles: adding, naming and picking one', () => {
  const d = device(off); assert.equal(d.P.add('   ').why, 'blank'); assert.equal(d.P.add('player 1').why, 'taken');
  const e = d.P.add('Emily with a very long name indeed'); assert.ok(e.ok); assert.equal(d.P.name(e.id).length, 20); assert.match(e.id, /^[a-z0-9]+$/);
  assert.equal(d.P.now(), 'main', 'adding does not switch by itself'); assert.ok(d.P.use(e.id)); assert.equal(d.P.space('one-more'), '@' + e.id + '-one-more');
  assert.equal(again(d).P.now(), e.id, 'the next page belongs to them'); assert.equal(d.P.rename(e.id, 'PLAYER 1').why, 'taken'); assert.ok(d.P.rename(e.id, 'Emily').ok);
  assert.equal(d.P.use('nobody'), false);
});

test('profiles: a page keeps the profile it was opened with when another tab switches', () => {
  const d = device(off), e = d.P.add('Emily'), tab = again(d, { running: 'one-more' });
  tab.ls._m = d.ls._m; d.P.use(e.id);          // (one storage, two tabs)
  assert.equal(tab.P.now(), 'main'); assert.equal(tab.P.space('one-more'), 'one-more'); assert.equal(again(d).P.now(), e.id);
});

test('profiles: deleting one takes everything of theirs and nothing else; the last cannot go; closed in the middle, it finishes next time', () => {
  const d = device(off), e = d.P.add('Emily'), P = 'tl2-@' + e.id + '-';
  for (const k of ['one-more-game', 'pokemon-roll-look-dex']) { d.ls.setItem(P + k, 'hers'); d.ls.setItem('tl2-' + k, 'mine'); }
  d.ls.setItem('tl2-settings', '{}'); d.ls.setItem('one-more-save', 'the original'); d.P.use(e.id);
  assert.deepEqual(plain(d.P.played(e.id, GAMES)), ['one-more', 'pokemon-roll']); assert.deepEqual(plain(d.P.played('main', GAMES)), ['one-more', 'pokemon-roll']);
  const cut = again(d);
  assert.ok(d.P.remove(e.id, GAMES)); assert.equal(d.P.now(), 'main'); assert.deepEqual(d.P.list().length, 1);
  assert.ok(!Object.keys(all(d)).some(k => k.startsWith(P))); assert.equal(d.ls.getItem('tl2-one-more-game'), 'mine'); assert.equal(d.ls.getItem('one-more-save'), 'the original'); assert.equal(d.P.remove('main', GAMES), false);
  // the same, stopped after every step it can be stopped at
  for (let stop = 1; stop < 9; stop++) {
    const t = again(cut), S = Object.getPrototypeOf(t.ls), set0 = S.setItem, del0 = S.removeItem; let n = 0;
    const step = f => function (...a) { if (++n > stop) throw new Error('closed'); return f.apply(this, a); };
    S.setItem = step(set0); S.removeItem = step(del0); try { t.P.remove(e.id, GAMES); } catch (x) { /* closed here */ } S.setItem = set0; S.removeItem = del0;
    const next = again(t); assert.deepEqual(plain(next.P.list()), [{ id: 'main', name: 'Player 1' }], 'stopped at ' + stop); assert.ok(!Object.keys(all(next)).some(k => k.startsWith(P)), 'stopped at ' + stop); assert.equal(next.ls.getItem('tl2-one-more-game'), 'mine');
  }
});

test('profiles: the first one can go too; saves an older page still makes in it bring it back with only those', () => {
  const d = device(off), e = d.P.add('Emily'); for (const g of GAMES) d.ls.setItem('tl2-' + g + '-game', 'mine');
  assert.ok(d.P.remove('main', GAMES)); assert.deepEqual(plain(d.P.list()).map(p => p.name), ['Emily']); assert.equal(again(d).P.now(), e.id);
  assert.ok(!Object.keys(all(d)).some(k => /^tl2-[^@].*-game$/.test(k))); assert.ok(d.win.TL.saves.MARK && d.ls.getItem('tl2-reset:one-more'));
  d.ls.setItem('tl2-one-more-look-carried', '1'); assert.equal(again(d).P.list().length, 1, 'only opened: nothing to show');
  d.ls.setItem('tl2-one-more-game', 'played on'); assert.deepEqual(plain(again(d).P.list()).map(p => p.id), ['main', e.id]);
});

test('profiles: a full device can still delete one', () => {
  const d = device(off), e = d.P.add('Emily'); d.ls.setItem('tl2-@' + e.id + '-one-more-game', 'x'.repeat(500)); d.ls.setItem('tl2-one-more-game', 'mine');
  d.ls.room = Object.entries(all(d)).reduce((n, [k, v]) => n + k.length + v.length, 0);
  assert.equal(d.P.add('Sam').why, 'full'); assert.ok(d.P.remove(e.id, GAMES)); assert.equal(again(d).P.list().length, 1); assert.equal(d.ls.getItem('tl2-one-more-game'), 'mine');
});

test('profiles: each has their own reset, and the original games\u2019 progress comes along to the first only', () => {
  const d = device(off, {}), e = d.P.add('Emily'), G = { id: 'poke' }; d.ls.setItem('poke-dex', 'the original');
  d.ls.setItem('tl2-poke-game', 'mine'); d.ls.setItem('tl2-@' + e.id + '-poke-game', 'hers'); d.P.use(e.id);
  const h = again(d, { running: '@' + e.id + '-poke' });
  h.win.TL.saves.carry('poke', 'look-carried', [['look-dex', 'poke-dex']]); assert.ok(!Object.keys(all(h)).some(k => k.endsWith('look-dex')));
  h.win.TL.saves.reset(G); assert.equal(h.ls.getItem('tl2-poke-game'), 'mine'); assert.equal(h.ls.getItem('tl2-@' + e.id + '-poke-game'), null);
  h.ls.setItem('tl2-@' + e.id + '-poke-game', 'the page still open'); assert.equal(h.ls.getItem('tl2-@' + e.id + '-poke-game'), null);
  assert.equal(h.ls.getItem('tl2-reset:poke'), null); assert.ok(h.ls.getItem('tl2-reset:@' + e.id + '-poke'));
  h.P.use('main'); const m = again(h); m.win.TL.saves.carry('poke', 'look-carried', [['look-dex', 'poke-dex']]); assert.equal(m.ls.getItem('tl2-poke-look-dex'), 'the original');
});

test('profiles: no game writes a storage name out by hand', () => {
  for (const g of GAMES) for (const f of fs.readdirSync(path.join(ROOT, 'games', g)).filter(f => f.endsWith('.js'))) assert.doesNotMatch(read(`games/${g}/${f}`), /['"`]tl2-/, g + '/' + f + ': build it from TL.store(id).prefix');
});

// ---- synced devices ----
async function pair(setup) {
  const w = await loadWorker(), env = { DB: d1() }, net = server(w, env), a = device(net); a.net = net; setup(a);
  await a.S.start(); const b = device(net); b.net = net; await b.S.link(a.S.status().code);
  const re = (d, o) => { const x = again(d, o); x.net = net; return x; };
  return { env, net, a, b, re, code: a.S.status().code };
}
test('profiles, synced: they come over with their saves, which one is playing does not, and a rename and a move of the other each stay', { skip }, async () => {
  let id; const p = await pair(a => { a.ls.setItem('tl2-one-more-game', 'mine'); id = a.P.add('Emily').id; a.P.use(id); a.ls.setItem(`tl2-@${id}-one-more-game`, 'hers'); });
  assert.deepEqual(plain(p.b.P.list()), [{ id: 'main', name: 'Player 1' }, { id, name: 'Emily' }]); assert.equal(p.b.P.now(), 'main'); assert.equal(p.b.ls.getItem(`tl2-@${id}-one-more-game`), 'hers');
  p.a.win.navigator.onLine = p.b.win.navigator.onLine = false;
  p.a.P.rename(id, 'Em'); p.b.P.rename('main', 'Patrick'); await later(3); p.b.ls.setItem(`tl2-@${id}-one-more-game`, 'played on b'); const c = p.a.P.add('Sam'), c2 = p.b.P.add('Sam');
  p.a.win.navigator.onLine = p.b.win.navigator.onLine = true; await p.a.S.sync(); await p.b.S.sync(); await p.a.S.sync();
  for (const d of [p.a, p.b]) { assert.deepEqual(plain(d.P.list()).map(x => x.name).sort(), ['Em', 'Patrick', 'Sam', 'Sam'], 'the same name twice is two people until someone says otherwise'); assert.equal(d.ls.getItem(`tl2-@${id}-one-more-game`), 'played on b'); }
  assert.notEqual(c.id, c2.id);
});
test('profiles, synced: a deleted one stays deleted, also for a device that was offline and played as them; the game open there stops', { skip }, async () => {
  let id; const p = await pair(a => { id = a.P.add('Emily').id; a.ls.setItem(`tl2-@${id}-one-more-game`, 'hers'); a.ls.setItem('tl2-one-more-game', 'mine'); });
  p.b.win.navigator.onLine = false; p.b.P.use(id); const open = p.re(p.b, { apply: false, running: `@${id}-one-more`, online: false });
  open.ls.setItem(`tl2-@${id}-one-more-game`, 'offline'); open.ls.setItem(`tl2-@${id}-stackjack-game`, 'never seen'); open.P.rename(id, 'Emmy'); await open.S.sync();
  assert.ok(p.a.P.remove(id, GAMES)); await p.a.S.sync(); await later(3); open.ls.setItem(`tl2-@${id}-one-more-game`, 'after');
  open.win.navigator.onLine = true; await open.S.sync(); await p.a.S.sync();
  assert.equal(open.shown.length, 1); assert.match(open.shown[0].innerHTML, /These saves were deleted/); open.ls.setItem(`tl2-@${id}-one-more-game`, 'still open'); await open.S.sync(); await p.a.S.sync();
  const b2 = p.re(open); await b2.S.sync();
  for (const d of [p.a, b2]) { assert.deepEqual(plain(d.P.list()), [{ id: 'main', name: 'Player 1' }]); assert.ok(!Object.keys(all(d)).some(k => k.startsWith(`tl2-@${id}-`))); assert.equal(d.ls.getItem('tl2-one-more-game'), 'mine'); assert.equal(d.P.now(), 'main'); }
  assert.equal(p.env.DB.raw.prepare('SELECT COUNT(*) AS n FROM sync_saves WHERE k LIKE ? AND v IS NOT NULL').get(`tl2-@${id}-%`).n, 0);
});
test('profiles, synced: a game reset for one person, then the person deleted: both marks count, and neither touches the other person', { skip }, async () => {
  let id; const p = await pair(a => { id = a.P.add('Emily').id; a.ls.setItem(`tl2-@${id}-poke-game`, 'hers'); a.ls.setItem('tl2-poke-game', 'mine'); a.P.use(id); });
  const h = p.re(p.a); h.win.TL.saves.reset({ id: 'poke' }); await h.S.sync(); const h2 = p.re(h); h2.ls.setItem(`tl2-@${id}-poke-game`, 'a new one'); await h2.S.sync(); await p.b.S.sync(); assert.equal(p.b.ls.getItem(`tl2-@${id}-poke-game`), 'a new one');
  p.b.P.remove(id, ['poke']); await p.b.S.sync(); await later(3); h2.ls.setItem(`tl2-@${id}-poke-game`, 'late'); await h2.S.sync(); await p.b.S.sync();
  for (const d of [h2, p.b]) { assert.equal(d.ls.getItem(`tl2-@${id}-poke-game`), null); assert.equal(d.ls.getItem('tl2-poke-game'), 'mine'); }
});
test('profiles, synced: both devices delete a different one, so none is left: the first is there again, empty', { skip }, async () => {
  let id; const p = await pair(a => { id = a.P.add('Emily').id; a.ls.setItem('tl2-one-more-game', 'mine'); });
  p.a.P.remove(id, GAMES); p.b.P.remove('main', GAMES); await p.a.S.sync(); await p.b.S.sync(); await p.a.S.sync();
  for (const d of [p.a, p.b]) { assert.deepEqual(plain(p.re(d).P.list()), [{ id: 'main', name: 'Player 1' }]); assert.equal(d.ls.getItem('tl2-one-more-game'), null); }
  const n = p.re(p.a, { running: 'one-more' }); n.ls.setItem('tl2-one-more-game', 'a fresh start'); await n.S.sync(); await p.b.S.sync(); assert.equal(p.b.ls.getItem('tl2-one-more-game'), 'a fresh start');
});
test('profiles, synced: inside a game, another person\u2019s play and other games come in quietly; only this game\u2019s own asks for a reload', { skip }, async () => {
  let id; const p = await pair(a => { id = a.P.add('Emily').id; a.ls.setItem('tl2-one-more-game', '1'); });
  const open = p.re(p.b, { apply: false, running: 'one-more' });
  p.a.ls.setItem(`tl2-@${id}-one-more-game`, 'hers'); p.a.ls.setItem('tl2-stackjack-game', 's'); await p.a.S.sync(); await open.S.sync();
  assert.equal(open.shown.length, 0); assert.equal(open.ls.getItem(`tl2-@${id}-one-more-game`), 'hers'); assert.equal(open.ls.getItem('tl2-stackjack-game'), 's');
  p.a.ls.setItem('tl2-one-more-game', '2'); await p.a.S.sync(); await open.S.sync(); assert.equal(open.shown.length, 1); assert.equal(open.ls.getItem('tl2-one-more-game'), '1');
});
test('profiles, synced: a device with someone else\u2019s saves keeps them as a profile of their own when it links', { skip }, async () => {
  const p = await pair(a => { a.ls.setItem('tl2-one-more-game', 'mine'); a.P.rename('main', 'Patrick'); });
  const c = device(p.net); c.ls.setItem('tl2-one-more-game', 'hers'); c.ls.setItem('tl2-pokemon-roll-look-dex', 'her dex'); c.ls.setItem('tl2-pokemon-roll-look-carried', '1'); c.ls.setItem('one-more-save', 'her original');
  const m = c.P.moveMain('Emily', GAMES); assert.ok(m.ok); assert.equal(c.P.now(), m.id); assert.equal(c.ls.getItem('tl2-one-more-game'), null); await c.S.link(p.code); await p.a.S.sync();
  for (const d of [c, p.a]) { assert.deepEqual(plain(d.P.list()).map(x => x.name), ['Patrick', 'Emily']); assert.equal(d.ls.getItem('tl2-one-more-game'), 'mine'); assert.equal(d.ls.getItem(`tl2-@${m.id}-one-more-game`), 'hers'); assert.equal(d.ls.getItem(`tl2-@${m.id}-pokemon-roll-look-dex`), 'her dex'); }
  // cut short at any step, it finishes the next time, with every save in one place or the other
  for (let stop = 1; stop < 12; stop++) {
    const t = device(off); for (let i = 0; i < 3; i++) t.ls.setItem(`tl2-one-more-x${i}`, 'v' + i);
    const S = Object.getPrototypeOf(t.ls), set0 = S.setItem, del0 = S.removeItem; let n = 0; const step = f => function (...a) { if (++n > stop) throw new Error('closed'); return f.apply(this, a); };
    S.setItem = step(set0); S.removeItem = step(del0); try { t.P.moveMain('Emily', GAMES); } catch (x) { /* closed here */ } S.setItem = set0; S.removeItem = del0;
    const next = again(t), have = Object.keys(all(next)).filter(k => /-one-more-x\d$/.test(k)); assert.deepEqual(have.map(k => k.slice(-2)).sort(), ['x0', 'x1', 'x2'], 'stopped at ' + stop);
    assert.equal(new Set(have.map(k => k.startsWith('tl2-@'))).size, 1, 'all in one place, stopped at ' + stop);
  }
});
test('old news: what a move makes never wins over what was played since', { skip }, async () => {
  const p = await pair(a => a.ls.setItem('tl2-poke-old', '1')); p.a.ls.setItem('tl2-poke-new', 'played on since'); await p.a.S.sync();
  p.b.win.navigator.onLine = false; await later(3); assert.ok(p.b.win.TL.oldNews('tl2-poke-new', 'made from the old one')); p.b.win.TL.oldNews('tl2-poke-other', 'only here');
  const b2 = p.re(p.b); await b2.S.sync(); await p.a.S.sync();
  for (const d of [b2, p.a]) { assert.equal(d.ls.getItem('tl2-poke-new'), 'played on since'); assert.equal(d.ls.getItem('tl2-poke-other'), 'only here'); }
  b2.ls.setItem('tl2-poke-new', 'played on here now'); await b2.S.sync(); await p.a.S.sync(); assert.equal(p.a.ls.getItem('tl2-poke-new'), 'played on here now');
});
test('sync server: a full code drops the oldest replaced saves instead of refusing; codes and saves from before stay valid', { skip }, async () => {
  const w = await loadWorker(), env = { DB: d1() }, a = device(server(w, env)); await a.S.start();
  for (let i = 0; i < 8; i++) { a.ls.setItem('tl2-x-' + i, String(i).repeat(500 * 1024)); await a.S.sync(); await later(2); a.ls.setItem('tl2-x-' + i, String(i + 1).repeat(500 * 1024)); await a.S.sync(); }
  a.ls.setItem('tl2-x-more', 'm'.repeat(800 * 1024)); await a.S.sync(); assert.equal(a.S.status().err, ''); assert.equal(a.S.status().waiting, 0);
  const rows = env.DB.raw.prepare('SELECT k, prev FROM sync_saves ORDER BY k').all(); assert.equal(rows.find(r => r.k === 'tl2-x-0').prev, null); assert.ok(rows.find(r => r.k === 'tl2-x-7').prev, 'the newest is kept');
});
test('sync: a device with no room says so, keeps what it has, and takes the rest once there is room', { skip }, async () => {
  const p = await pair(a => a.ls.setItem('tl2-one-more-game', 'small')); p.b.ls.room = 6000; p.a.ls.setItem('tl2-pokemon-roll-game', 'x'.repeat(9000)); await p.a.S.sync();
  const s = await p.b.S.sync(); assert.match(s.err, /no room left/); assert.equal(p.b.ls.getItem('tl2-one-more-game'), 'small'); p.b.ls.room = Infinity; const t = await p.b.S.sync(); assert.equal(t.err, ''); assert.equal(p.b.ls.getItem('tl2-pokemon-roll-game').length, 9000);
});

// ---- Advanced Counting's own profiles move up to the library ----
const AC = 'tl2-advanced-counting-look-profiles', rec = (m, t) => ({ mistakes: m, timeMs: t });
const acOld = (over = {}) => JSON.stringify(Object.assign({ v: 1, current: 'p1', nextId: 5, profiles: [{ id: 'p1', name: 'Patrick', highest: 'B', levels: { A: rec(0, 900), B: rec(2, 4000) } }, { id: 'p2', name: 'Emily', highest: 'A', levels: { A: rec(1, 800) } }, { id: 'p3', name: 'Player 3', highest: null, levels: {} }, { id: 'p4', name: 'Player 4', highest: 'A', levels: { A: rec(9, 9000) } }] }, over));
const recordsOf = (d, name) => { const p = d.P.list().find(x => x.name === name); return p && JSON.parse(d.ls.getItem('tl2-' + d.P.space('advanced-counting', p.id) + '-look-records')); };
const holding = (o, opt) => { const d = device(off); for (const [k, v] of Object.entries(o)) d.ls.setItem(k, v); return again(d, opt); };
test('moving: Advanced Counting\u2019s profiles become library profiles with their scores; an empty one nobody named does not; the old entry stays', () => {
  const d = holding({ [AC]: acOld() });
  assert.deepEqual(plain(d.P.list()).map(p => p.name), ['Patrick', 'Emily', 'Player 4']); assert.equal(d.P.now(), 'main'); assert.equal(d.ls.getItem(AC), acOld());
  assert.deepEqual(recordsOf(d, 'Patrick'), { v: 1, highest: 'B', levels: { A: rec(0, 900), B: rec(2, 4000) } }); assert.deepEqual(recordsOf(d, 'Emily').levels, { A: rec(1, 800) });
  const before = all(d); assert.deepEqual(all(again(d)), before, 'only once');
  // someone who never named or added any keeps their scores and sees no change
  const one = holding({ [AC]: acOld({ profiles: [{ id: 'p1', name: 'Player 1', highest: 'A', levels: { A: rec(3, 700) } }] }) }); assert.deepEqual(plain(one.P.list()), [{ id: 'main', name: 'Player 1' }]); assert.deepEqual(recordsOf(one, 'Player 1').levels, { A: rec(3, 700) });
  for (const bad of ['', '{', 'null', '{"profiles":[null,3,{}]}']) assert.equal(holding({ [AC]: bad }).P.list().length, 1);
});
test('moving: a round in progress goes to whoever was playing it; an old page still open adds its scores; renamed and deleted people stay so', () => {
  const d = holding({ [AC]: acOld({ current: 'p2' }), 'tl2-advanced-counting-game': 'her round' }), e = d.P.list().find(p => p.name === 'Emily').id;
  assert.equal(d.ls.getItem('tl2-@' + e + '-advanced-counting-game'), 'her round'); assert.equal(d.ls.getItem('tl2-advanced-counting-game'), null);
  d.P.rename(e, 'Em'); const four = d.P.list().find(p => p.name === 'Player 4').id; d.P.remove(four, GAMES);
  const o = JSON.parse(acOld()); o.profiles[1].levels = { A: rec(4, 500), B: rec(0, 3000) }; o.profiles[1].highest = 'B'; o.profiles[3].levels.B = rec(1, 1); d.ls.setItem(AC, JSON.stringify(o));
  const n = again(d); assert.deepEqual(plain(n.P.list()).map(p => p.name), ['Patrick', 'Em']); assert.deepEqual(recordsOf(n, 'Em'), { v: 1, highest: 'B', levels: { A: rec(1, 500), B: rec(0, 3000) } });
  // her scores reset since: more from the original page does not bring them back
  n.P.use(e); const h = again(n, { running: '@' + e + '-advanced-counting' }); h.win.TL.saves.reset({ id: 'advanced-counting' }); o.profiles[1].levels.C = rec(0, 1); h.ls.setItem(AC, JSON.stringify(o)); assert.equal(recordsOf(again(h), 'Em'), null);
});
test('moving: cut short at any step, it finishes the next time with every score', () => {
  const want = holding({ [AC]: acOld({ current: 'p2' }), 'tl2-advanced-counting-game': 'g' });
  for (let stop = 0; stop < 12; stop++) {
    const d = device(off); d.ls.setItem(AC, acOld({ current: 'p2' })); d.ls.setItem('tl2-advanced-counting-game', 'g'); const S = Object.getPrototypeOf(d.ls), set0 = S.setItem; let n = 0;
    S.setItem = function (...a) { if (++n > stop) throw new Error('closed'); return set0.apply(this, a); }; try { d.P.adopt(); } catch (e) { /* closed */ } S.setItem = set0;
    assert.deepEqual(all(again(d)), all(want), 'stopped at ' + stop);
  }
});
test('moving: two synced devices that move on their own end with the same people, once each, and the newer play', { skip }, async () => {
  const p = await pair(a => a.ls._m.set(AC, acOld())); p.b.win.navigator.onLine = false; const b = p.re(p.b, { online: false });          // (a opened the new version first)
  const a = p.re(p.a); await a.S.sync(); const e = a.P.list().find(x => x.name === 'Emily').id; a.P.rename(e, 'Em'); const K = 'tl2-@' + e + '-advanced-counting-look-records'; a.ls.setItem(K, JSON.stringify({ v: 1, highest: 'C', levels: { C: rec(0, 5) } })); await a.S.sync();
  assert.deepEqual(plain(b.P.list()).map(x => x.name), ['Patrick', 'Emily', 'Player 4']); b.win.navigator.onLine = true; await b.S.sync(); await a.S.sync();
  for (const d of [a, b]) { assert.deepEqual(plain(d.P.list()).map(x => x.name), ['Patrick', 'Em', 'Player 4']); assert.equal(JSON.parse(d.ls.getItem(K)).highest, 'C'); }
});
