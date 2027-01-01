// The engine's one Settings screen and Reset game data (engine/settings.js, saves.js, shell.js, app.js), for every game:
// the shared settings are kept once, a game's rows come in its own order, every name a game stores belongs to a part of its
// saved data, and a reset deletes exactly what was ticked and nothing else. The parts that open the real pages need jsdom and
// skip themselves without it (TL_NODE_DEPS=<folder with node_modules>).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { ROOT, read } = require('./helpers');

const { GAMES, world, skip, later, page, tap, button } = require('./pages');
const plain = x => JSON.parse(JSON.stringify(x));

test('settings: kept once for every game; until one is changed, what the games kept one by one still counts', () => {
  const { TL, box } = world(null, { 'tl2-one-more-settings': '{"sound":true,"speed":0.5}', 'tl2-stackjack-settings': '{"sound":true,"speed":0.5}', 'tl2-kingslayer-settings': '{"sound":true,"speed":0.01,"text":1.2}',
    'tl2-advanced-counting-look-sound': 'off', 'tl2-thrift-shop-look-settings': '{"bots":3,"sound":"loud","botSpeed":"fast"}' });
  assert.deepEqual(plain(TL.settings.values), { sound: false }, 'a choice made in any game counts; an old animation speed or text size does not');
  assert.equal(box.localStorage.getItem('tl2-settings'), null, 'nothing is written until something is changed');
  const told = []; TL.settings.on(v => told.push(v.sound));
  TL.settings.set('sound', true); TL.settings.set('speed', 7);
  assert.deepEqual(JSON.parse(box.localStorage.getItem('tl2-settings')), { sound: true }); assert.deepEqual(told, [true]);
  const again = world(null, Object.fromEntries(box.localStorage._m));
  assert.equal(again.TL.settings.values.sound, true, 'from then on only the shared ones are read');
});

for (const id of GAMES) test('settings: ' + id + ' lists its rows in its own order, with every shared one, and Reset game data last', () => {
  const w = world(id), rows = w.TL.settings.rows(w.G, w.TL.store(id), { inGame: false }), ids = rows.map(r => r.id || r.heading);
  assert.equal(ids[ids.length - 1], 'reset'); assert.equal(new Set(ids).size, ids.length, 'no row twice: ' + ids);
  for (const k of ['speed', 'text']) assert.ok(!ids.includes(k), k + ': no such row (Patrick)'); assert.ok(!ids.includes('lang'), 'no Language row: games follow the device (Patrick)'); assert.ok(!ids.includes('undo'), 'Undo is always Fair play (Patrick)');
  assert.ok(ids.includes('sound'), 'the sound switch is in every game: every touch is heard');
  for (const r of rows) {
    if (r.heading || r.reset || r.run) continue;
    assert.ok(r.label && typeof r.get === 'function' && typeof r.set === 'function', r.id);
    if (id === 'pokemon-roll' && !r.shared) continue;          // (they read the screen itself: the page test below)
    if (r.choices) assert.ok(r.choices.some(c => JSON.stringify(c[0]) === JSON.stringify(r.get())), r.id + ' shows what is chosen');
    if (r.number) { const v = r.get(); assert.ok(v >= r.number.min && v <= r.number.max); r.set(v + (v < r.number.max ? r.number.step : -r.number.step)); assert.notEqual(r.get(), v, r.id + ' can be changed'); }
  }
});

// every name the game's own code stores, as written in it
function storedNames(id) {
  const out = new Set(), add = (re, pre, src) => { for (const m of src.matchAll(re)) out.add(pre + m[1]); };
  const own = path.join(ROOT, 'games', id, 'table.js');          // a table in the game's own layout: t.keep and t.save (scene.js)
  if (fs.existsSync(own)) add(/\bt\.(?:keep|save)\('([^']+)'/g, 'look-', fs.readFileSync(own, 'utf8'));
  for (const n of ['look-', '']) out.delete(n);
  for (const n of [...out]) if (/^look-look-|^look-tl2-|\+/.test(n)) out.delete(n);
  return [...out];
}
const ENGINE_NAMES = ['game', 'last', 'file:a-1:save', 'file:a-1:name', 'files-from', 'visit', 'slot', 'slot:2', 'stash', 'room', 'joined', 'imported', 'players', 'options', 'split', 'teach', 'tips-seen', 'undo', 'settings', 'variant-x'];

for (const id of GAMES) test('reset: every name ' + id + ' stores belongs to a part, said in plain words', () => {
  const { TL, G } = world(id), parts = TL.saves.parts(G), names = storedNames(id).concat(ENGINE_NAMES, G.campaign ? ['campaign'] : [], G.rivals ? ['rival:x'] : []);
  const lost = names.filter(n => !TL.saves.FLAGS.includes(n) && !parts.some(p => p.keys.some(k => TL.saves.hit(k, n))));
  assert.deepEqual(lost, [], 'stored, but in no part of the game\'s resets');
  assert.ok(parts[0] && new Set(parts.map(p => p.id)).size === parts.length);
  for (const p of parts) { assert.ok(p.label, p.id); for (const w of p.with) assert.ok(parts.some(x => x.id === w), p.id + ' goes with ' + w); }
});
test('reset: no game\'s names can be mistaken for another\'s, or for what every game shares', () => {
  for (const a of GAMES.concat('settings', 'name', 'net-reply')) for (const b of GAMES) assert.ok(a === b || !(a + '-').startsWith(b + '-'), a + ' / ' + b);
});

test('reset: the whole game goes, nothing else does, and the original games\' saves do not fill it up again', () => {
  const others = { 'tl2-settings': '{"sound":false,"speed":1,"text":1,"lang":"auto"}', 'tl2-stackjack-game': 'theirs', 'pokemon-roll-dex': '{"1":1}', 'pokemon-roll-save': 'the original game', 'tl-sync': '{"x":1}', 'tl2-name': 'Pat' };
  const { TL, box, G } = world('pokemon-roll', Object.assign({ 'tl2-pokemon-roll-game': 'g', 'tl2-pokemon-roll-slot:3': 's', 'tl2-pokemon-roll-look-dex': '{}', 'tl2-pokemon-roll-look-carried': '1', 'tl2-pokemon-roll-something-new': 'x' }, others)), ls = box.localStorage;
  TL.saves.reset(G, TL.saves.parts(G).map(p => p.id), 1000);
  assert.deepEqual([...ls._m.keys()].filter(k => k.startsWith('tl2-pokemon-roll-')), []);
  for (const k of Object.keys(others)) assert.equal(ls.getItem(k), others[k], k);
  assert.equal(ls.getItem('tl2-reset:pokemon-roll'), '{"*":1000}');
  // the page still open has the old game in memory: nothing it writes is kept
  ls.setItem('tl2-pokemon-roll-game', 'the old one'); assert.equal(ls.getItem('tl2-pokemon-roll-game'), null);
  ls.setItem('tl2-stackjack-game', 'on'); assert.equal(ls.getItem('tl2-stackjack-game'), 'on');
  // the next visit: the original's Pokédex stays where it is
  const next = world('pokemon-roll', Object.fromEntries(ls._m)), l2 = next.box.localStorage;
  next.TL.saves.carry('pokemon-roll', 'look-carried', [['look-dex', 'dex', 'pokemon-roll-dex']]);
  assert.equal(l2.getItem('tl2-pokemon-roll-look-dex'), null); assert.equal(l2.getItem('tl2-pokemon-roll-look-carried'), '1');
  l2.setItem('tl2-pokemon-roll-game', 'a new one'); assert.equal(l2.getItem('tl2-pokemon-roll-game'), 'a new one');
  // and a device that was never reset still gets it, once
  const fresh = world('pokemon-roll', { 'pokemon-roll-dex': '{"1":1}' });
  fresh.TL.saves.carry('pokemon-roll', 'look-carried', [['look-dex', 'tl2-pokemon-roll-dex', 'pokemon-roll-dex']]); assert.equal(fresh.box.localStorage.getItem('tl2-pokemon-roll-look-dex'), '{"1":1}');
});
test('reset: only what is ticked goes, with what cannot stay without it; settings still read from the old names are kept first', () => {
  const { TL, box, G } = world('advanced-counting', { 'tl2-advanced-counting-look-records': '{}', 'tl2-advanced-counting-game': 'g', 'tl2-advanced-counting-settings': '{"sound":false}' }), ls = box.localStorage;
  TL.saves.reset(G, ['scores'], 5);
  assert.equal(ls.getItem('tl2-advanced-counting-look-records'), null); assert.equal(ls.getItem('tl2-advanced-counting-game'), 'g');
  assert.equal(JSON.parse(ls.getItem('tl2-settings')).sound, false);
  const ff = world('fossil-frenzy'); assert.deepEqual(plain(ff.TL.saves.closure(ff.TL.saves.parts(ff.G), ['campaign'])).sort(), ['campaign', 'game'], 'a campaign game left on the table would unlock levels in the new campaign');
});

// ---------------- the real pages ----------------

for (const id of GAMES) test('the page: ' + id + ' played by a second profile keeps everything in their own names, and never mentions a profile', { skip }, async () => {
  const first = { ['tl2-' + id + '-game']: 'the first person\u2019s' }, p = await page(id, Object.assign({ 'tl2-@emily-profile': '{"name":"Zelda","made":1}', 'tl-sync-who': 'emily', [id + '-save']: 'the original' }, first));
  try {
    { const seen = p.d.body.cloneNode(true); for (const e of seen.querySelectorAll('script, style')) e.remove(); assert.doesNotMatch(seen.textContent, /Zelda|profile|playing as/i); } assert.ok(!button(p, /^Continue/), 'the first person\u2019s game is not theirs');
    p.w.TL.settings.open(); await later(10); assert.doesNotMatch(p.d.querySelector('.sh-card[aria-label="Settings"]').textContent, /Zelda|profile/i); tap(p, p.d.querySelector('.sh-card [data-a=done]'));
    const G = p.w.GAME, n = id === 'kingslayer' ? 4 : Math.max(G.seats.min, 1), options = { kingslayer: { houses: 4, level: 'normal' }, stackjack: { seats: ['human', 'medium'] } }[id]; p.w.APP.newGame(Array.from({ length: n }, (_, i) => ({ kind: i ? 'bot' : 'human', level: 'easy', name: 'P' + i })), { seed: 7, options }); await later(80);
    const all = p.all(); assert.ok(Object.keys(all).some(k => k.startsWith('tl2-@emily-' + id + '-')), 'saved as hers');
    assert.deepEqual(Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith('tl2-' + id))), first);
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
for (const id of GAMES) test('the page: ' + id + ' opens Settings from its own screen, every row works, and a reset leaves a clean start', { skip }, async () => {
  const p = await page(id, { ['tl2-' + id + '-undo']: 'playtest', 'tl2-other-game': 'x' });
  try {
    // its own way in: a Settings button on the front screen, or under More
    let b = button(p, /Settings/) || p.d.querySelector('[aria-label="Settings"]');
    if (!b) { tap(p, button(p, /^\s*(More|⋯|…)/) || p.d.querySelector('[data-act=more],[data-p=more],[aria-label="Menu"]')); await later(20); b = button(p, /Settings/) || [...p.d.querySelectorAll('.srow')].filter(r => /Settings/.test(r.textContent)).map(r => r.querySelector('button'))[0]; }
    tap(p, b); await later(20);
    const card = () => p.d.querySelector('.sh-card[aria-label="Settings"]');
    assert.ok(card(), 'the engine\'s Settings screen'); assert.equal(p.d.querySelectorAll('.sh-card[role=dialog]').length, 1);
    // each choice can be picked, and shows as picked
    const n = card().querySelectorAll('.sh-seg').length; 
    for (let i = 0; i < n; i++) { const seg = card().querySelectorAll('.sh-seg')[i], off = [...seg.querySelectorAll('button:not(.on)')]; if (!off.length) continue; const label = seg.getAttribute('aria-label'), pick = label === 'Language' ? off.find(b => /English/.test(b.textContent)) : off[off.length - 1], want = pick.textContent; tap(p, pick); const now = [...card().querySelectorAll('.sh-seg')].find(s => s.getAttribute('aria-label') === label); assert.equal(now.querySelector('.on').textContent, want, label); }
    for (const x of card().querySelectorAll('[data-run]')) if (!/\u2026$|gallery|rules/i.test(x.textContent)) { tap(p, card().querySelector(`[data-run="${x.dataset.run}"]`)); }
    if (card().querySelector('[aria-label=Sound]')) assert.ok(p.all()['tl2-settings'], 'the shared one is kept in one place'); assert.equal(p.all()['tl2-' + id + '-settings'], undefined);
    // Reset game data: everything ticked; keeping the data is the big button and changes nothing
    tap(p, card().querySelector('[data-a=reset]')); await later(20);
    let ask = p.d.querySelector('.sh-card[aria-label="Reset game data"]'); assert.ok(ask);
    const boxes = [...ask.querySelectorAll('input[type=checkbox]')], parts = p.w.TL.saves.parts(p.w.GAME).length;
    assert.ok(boxes.every(x => x.checked)); assert.equal(boxes.length, parts === 1 ? 0 : parts, 'one part shows no checkbox');
    assert.match(ask.textContent, /Other games/); assert.ok(ask.querySelector('.go').textContent === 'Keep my data');
    const before = p.all(); tap(p, ask.querySelector('[data-a=no]')); await later(20); assert.deepEqual(p.all(), before); assert.ok(card(), 'back in Settings');
    tap(p, card().querySelector('[data-a=reset]')); await later(20);
    ask = p.d.querySelector('.sh-card[aria-label="Reset game data"]'); assert.equal(ask.querySelector('.danger').textContent, 'Reset the whole game'); tap(p, ask.querySelector('.danger')); await later(40);
    assert.ok(p.w.RELOADED, 'the page starts again');
    const after = p.all(); assert.deepEqual(Object.keys(after).filter(k => k.startsWith('tl2-' + id + '-')), []); assert.equal(after['tl2-other-game'], 'x'); assert.equal(after['tl2-settings'], before['tl2-settings'] || '{"sound":true}');
    assert.deepEqual(p.errors, []);
    // and opens as new
    const q = await page(id, after); try { assert.ok(q.d.body.textContent.length > 20); assert.ok(!button(q, /^Continue/)); assert.deepEqual(q.errors, []); } finally { q.close(); }
  } finally { p.close(); }
});
test('the page: a reset in the middle of a game, only the part that is ticked; online with others, it leaves them first', { skip }, async () => {
  const p = await page('fossil-frenzy', { 'tl2-fossil-frenzy-campaign': '{"beaten":["novice"]}', 'tl2-fossil-frenzy-look-tips': '["a"]' });
  try {
    let left = 0; const T = p.w.TL.table; T.state = Object.assign(T.state || {}, { session: { role: 'host' } }); T.leave = () => { left++; T.state.session = null; };
    p.w.TL.settings.open(); tap(p, p.d.querySelector('[data-a=reset]')); await later(20);
    const ask = () => p.d.querySelector('.sh-card[aria-label="Reset game data"]'); assert.match(ask().textContent, /ends the game for everyone/);
    for (const id of ['campaign', 'game', 'choices']) { const x = ask().querySelector(`[data-p="${id}"]`); if (!x.checked) continue; x.checked = false; x.dispatchEvent(new p.w.Event('change', { bubbles: true })); }
    assert.equal(ask().querySelector('.danger').textContent, 'Reset what is ticked'); tap(p, ask().querySelector('.danger')); await later(600);
    assert.equal(left, 1); assert.ok(p.w.RELOADED); const all = p.all(); assert.ok(all['tl2-fossil-frenzy-campaign']); assert.equal(all['tl2-fossil-frenzy-look-tips'], undefined); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

// Patrick, December 31, 2026 (One More…): "I do like the idea that whoever wins goes second in the next game … we could make it a setting. And I guess I would default to maybe you don't get that extra point"
test('the page: a new game from the main menu follows on the last one with the same players (rematch); a setting that is a rule reaches the next game (option)', { skip }, async () => {
  const p = await page('one-more', {}), A = p.w.APP, two = (a, b) => p.w.eval(`[{ kind: 'human', name: '${a}' }, { kind: 'human', name: '${b}' }]`), gem = () => plain(A.state.order).map(s => A.state.zones['saved@' + s].items.length);
  try {
    A.newGame(two('You', 'Emily'), { seed: 4 }); await later(30); assert.deepEqual(gem(), [0, 0], 'off unless switched on');
    for (let k = 0; k < 3000 && !A.state.over; k++) { const n = A.state.zones.dug.items.length; A.table.t.play({ move: A.state.phase === 'boomed' ? 'next' : n > 1 ? 'bank' : 'dig' }); }
    const r = A.state.result; assert.ok(r && r.winners.length === 1); await later(20); const second = 1 - r.winner;
    for (let k = 0; k < 6; k++) { A.newGame(two('You', 'Emily')); assert.deepEqual(plain(A.state.order), [second, r.winner], 'the winner goes second'); }
    const firsts = new Set(); for (let k = 0; k < 40; k++) { A.newGame(two('You', 'Sam')); firsts.add(A.state.order[0]); } assert.equal(firsts.size, 2, 'somebody new: at random');
    p.w.TL.settings.rows(p.w.GAME, p.w.TL.store('one-more'), {}).find(x => x.id === 'headStart').set(true); assert.deepEqual(gem(), [0, 0], 'the game in progress goes on as it was');
    A.newGame(two('You', 'Emily')); assert.deepEqual(gem(), [0, 1]); assert.equal(A.state.order[1], r.winner, 'whoever goes second gets it'); assert.equal(p.w.GAME.check(A.state), null);
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('variants: switched on and off under their own heading, off at first, and setup hears of them (Flip Wizard)', () => {
  const w = world('flip-wizard'), st = w.TL.store('flip-wizard'), rows = () => w.TL.settings.rows(w.G, st, {}), row = () => rows().find(r => r.id === 'variant-arrows');
  assert.ok(rows().findIndex(r => r.heading === 'Variants') === rows().findIndex(r => r.id === 'variant-arrows') - 1); assert.equal(row().get(), false); assert.deepEqual(plain(w.TL.settings.options(w.G, st)), { arrows: false });
  row().set(true); assert.equal(row().get(), true); assert.deepEqual(plain(w.TL.settings.options(w.G, st)), { arrows: true });
});
test('settings.options: every row marked option, by its name; a game with none has none', () => {
  const w = world('one-more', { 'tl2-one-more-head-start': 'true' }); assert.deepEqual(plain(w.TL.settings.options(w.G, w.TL.store('one-more'))), { headStart: true });
  const g = world('gladiators'); assert.equal(g.TL.settings.options(g.G, g.TL.store('gladiators')), null);
});
