// The engine's table in a game's own layout (engine/scene.js): every part draws, a touch does what the part says, picking and
// second taps work, the page is changed only where it must be, and no game on it draws a screen of its own.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { ROOT } = require('./helpers');
const { GAMES, world, page, skip, later, tap, button } = require('./pages');

test('table layouts: a game on one says what stands where, and never draws: no HTML, no page, no listeners', () => {
  for (const id of GAMES) {
    const G = world(id).G; if (!G.table) continue;
    const dir = path.join(ROOT, 'games', id), src = fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'theme.js').map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[^]*?\*\/|(^|\s)\/\/.*$/gm, '')]);
    for (const [f, text] of src) {
      const bad = /<\/?(?:div|span|button|section|p|b|small|ul|li|table|input|h[1-6]|img|a)\b|\binnerHTML\b|\bdocument\.|\baddEventListener\b|\bquerySelector|\bclassList\b|\blocalStorage\b/.exec(text);
      assert.ok(!bad, `${id}/${f}: "${bad && text.slice(Math.max(0, bad.index - 40), bad.index + 60)}" belongs in the engine (spec/table-layouts.md)`);
    }
    assert.ok(!src.some(([f]) => /^look/.test(f)), id + ' has no screen code of its own left');
  }
});
test('main menus: every game ends on the same line, who made it and the version (t.credits), and it says so nowhere else', { skip }, async () => {
  for (const id of GAMES) {
    assert.match(world(id).G.credits, /^A game by [A-Z]/, id); assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'games', id, 'table.js'), 'utf8'), /Blim-Hockberger/, id);
    const p = await page(id, {});
    try { const l = p.d.querySelectorAll('.is-front .t-credits'); assert.equal(l.length, 1, id);
      assert.deepEqual([...l[0].querySelectorAll('.t-made')].map(e => e.textContent), [world(id).G.credits, 'local file'], id); assert.ok(l[0].firstElementChild.matches('.t-made'), id + ': who made it comes first'); assert.deepEqual(p.errors, [], id); } finally { p.close(); }
  }
});
test('main menus: How to play, Settings and then Achievements are buttons, once each and without a ☰, and ‹ Library stands in the engine’s place on every one', { skip }, async () => {
  for (const id of GAMES) {
    const p = await page(id, {});
    try { const F = p.d.querySelector('.is-front'), words = [...F.querySelectorAll('.t-button')].map(e => e.textContent.replace(/^\W+/, '').trim()).filter(x => /^(How to play|Settings|Achievements|Menu)$/.test(x) || x === ''), asks = words.filter(Boolean);
      assert.deepEqual(asks, ['How to play', 'Settings'].concat(p.w.TL.achievements.none(id) || p.w.GAME.table.goalsIn ? [] : 'Achievements'), id); assert.ok(!/[☰⚙]/.test(F.textContent) && !F.querySelector('.t-menu-btn'), id + ': no ☰ on a main menu'); } finally { p.close(); }
    const css = fs.readFileSync(path.join(ROOT, 'games', id, 'theme.js'), 'utf8'), own = [...css.matchAll(/(?:^|[}\s])(\.libback|\.lib|\.t-link\.back)\s*\{([^}]*)\}/g)].map(m => m[2]).join(';');
    assert.ok(!/(^|[;\s])(position|top|left|padding|font|font-size|font-weight|height|min-height|border-radius)\s*:/.test(own), id + ': its shape and place are the engine’s (.t-lib in scene.js); a game gives its colours');
  }
});
test('table layouts: a playing card: its face, its back when it is hidden, and both when it can turn over (t.playing)', () => {
  const { TL } = world(null), S = TL.scene, draw = (card, o) => S.drawPart('playing', Object.assign({ card }, o), { draw: () => '' }); assert.ok(S.parts().includes('playing'));
  assert.equal(draw('hearts-7#1').cls, 'red'); assert.match(draw('hearts-7#1').inner, />7</); assert.equal(draw('?1').cls, 'back'); assert.doesNotMatch(draw('?1').inner, /<text/); assert.notEqual(draw('spades-q#1', { face: 'big' }).inner, draw('spades-q#1').inner);
  const d = draw('spades-2#1', { down: true, back: 'red' }); assert.equal(d.cls, 'black down'); assert.match(d.inner, /t-pcside other/); assert.match(d.inner, /#a3172f/); assert.match(S.cards.css, /prefers-reduced-motion/);
});
test('table layouts: cards arranged in any way: a row that fits, a fan, a line, places of your own (t.spread), and players around the table with lanes between them (TL.scene.ring)', () => {
  const { TL } = world(null), S = TL.scene, P = (n, o) => S.cards.places(n, Object.assign({ card: 63 }, o)); assert.ok(S.parts().includes('spread'));
  assert.equal(P(3, { row: { gap: 7 } }).W, 203); assert.equal(P(5, { row: { w: 200 } }).W, 200); const F = P(3, { fan: { w: 200, turn: 10 } }).at; assert.equal(F.map(x => x[2]).join(), '-10,0,10'); assert.ok(F[0][1] > F[1][1]);
  assert.equal(JSON.stringify(P(2, { line: { from: [0, 0], to: [100, 40] } }).at), '[[25,10,0],[75,30,0]]');
  // in order with small gaps (Zombie Force 2's Worksites): neighbours touch, one missing number is a gap of one card, more of them always a gap of two
  assert.equal(JSON.stringify(S.gaps([4, 5, 7, 8, 10])), '[0,1,3,4,6]'); assert.equal(JSON.stringify(S.gaps([2, 5, 10])), '[0,3,6]'); assert.equal(JSON.stringify(S.gaps([2, 10], 1)), '[0,2]'); assert.equal(JSON.stringify(S.gaps([])), '[]');
  for (const [to, along] of [[[400, 0], 63], [[0, 600], 88], [[300, 500], 0]]) {
    const Q = P(3, { line: { from: [0, 0], to }, steps: S.gaps([4, 5, 9]) }), d = (i, j) => Math.hypot(Q.at[i][0] - Q.at[j][0], Q.at[i][1] - Q.at[j][1]), far = Math.hypot(...to), w = Q.card; if (along) assert.ok(d(0, 1) >= along * w / 63 && d(0, 1) < along * w / 63 * 1.06, 'neighbours touch'); assert.ok(Math.abs(d(1, 2) / d(0, 1) - 3) < .01, 'two cards would fit between 5 and 9');
    assert.ok(Math.abs(Q.at[0][0] - Q.at[1][0]) >= w - .01 || Math.abs(Q.at[0][1] - Q.at[1][1]) >= w * 88 / 63 - .01, 'and never lie over each other'); assert.ok(Math.abs((Q.at[0][0] + Q.at[2][0]) / 2 - to[0] / 2) < .01 && d(0, 2) <= far, 'in the middle of the line');
  }
  assert.equal(P(2, { line: { from: [0, 0], to: [400, 0] }, steps: [0, 1] }).card, 63); assert.ok(P(5, { line: { from: [0, 0], to: [200, 0] }, steps: S.gaps([2, 3, 4, 6, 9]) }).card < 25, 'smaller when they would not fit');
  const html = S.drawPart('spread', { kids: [{ is: 'x' }, null, { is: 'y' }], card: 63, at: [[50, 60, 0], [1, 1], [90, 60, 5]] }, { draw: k => `<${k.is} ${JSON.stringify(k.style)}>` }); assert.equal(html.cls, 'over'); assert.match(html.inner, /<x .*"left":"18.5px","top":"16px".*<y .*"rotate":"5deg"/);
  // nothing lies over anything else: every base and every lane, turned as it is, on every size of screen
  const quad = ([x, y], w, h, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * w / 2 * c - j * h / 2 * s, y + i * w / 2 * s + j * h / 2 * c]); };
  const apart = (p, q) => [p, q].some(k => k.some((a, i) => { const b = k[(i + 1) % 4], m = [b[1] - a[1], a[0] - b[0]], on = r => r.map(z => z[0] * m[0] + z[1] * m[1]), x = on(p), y = on(q); return Math.max(...x) <= Math.min(...y) + .01 || Math.max(...y) <= Math.min(...x) + .01; }));
  for (const [W, H, base] of [[796, 808, [176, 134]], [788, 734, [176, 134]], [378, 574, [96, 96]], [1000, 640, [176, 134]], [1500, 800, [176, 134]], [1048, 814, [176, 134]]]) for (const n of [2, 3, 4]) {
    const R = S.ring({ W, H, seats: n, base: n === 2 ? [Math.min(W, 330), base[1]] : base, lanes: { red: -1, black: 1 }, slots: 9, max: 62, end: 11 }), ids = [...Array(n).keys()], lie = ids.map(i => ['base ' + i, quad(R.at(i), ...R.base, 0)]).concat(ids.flatMap(i => ['red', 'black'].map(c => { const k = R.lane(c, i); assert.ok(k.card > 15, `cards of ${k.card}`); assert.ok(Math.hypot(k.spot(0)[0] - R.at(k.from)[0], k.spot(0)[1] - R.at(k.from)[1]) < Math.hypot(k.spot(1)[0] - R.at(k.from)[0], k.spot(1)[1] - R.at(k.from)[1]), 'it starts at whose lane it is'); return [c + ' ' + i, quad(k.mid, k.length, k.thick, k.turn)]; })));
    lie.forEach(([a, p], i) => lie.slice(i + 1).forEach(([b, q]) => assert.ok(apart(p, q), `${W}x${H}, ${n} players: ${a} and ${b}`)));
  }
  for (const n of [2, 3, 4, 6]) {
    const R = S.ring({ W: 800, H: 800, seats: n, me: 1, base: [120, 100], lanes: { red: -1, black: 1 }, slots: 5 }); assert.ok(R.at(1)[1] > 700, 'you at the bottom'); if (n > 2) assert.ok(R.at(2)[0] < R.at(1 + n - 1)[0], 'the next one clockwise on your left');
    const L = [...Array(n).keys()].flatMap(i => [R.lane('red', i), R.lane('black', i)]); for (const a of L) { assert.ok(a.card > 20 && a.length > 100); assert.ok(L.every(b => a === b || Math.hypot(a.mid[0] - b.mid[0], a.mid[1] - b.mid[1]) >= Math.min(a.thick, b.thick)), 'no two lanes lie over each other'); }
    assert.deepEqual([R.lane('red', 0).from, R.lane('black', 0).from], [1, n - 1]);
    // room kept free in the middle: nothing lies in it, and the cards only get smaller when they must
    if (n < 6) for (const [W, H, base, mid] of [[800, 800, [120, 100], [190, 150]], [378, 590, [96, 96], [116, 105]], [548, 384, [96, 78], [116, 105]]]) {
      const M = S.ring({ W, H, seats: n, base: n === 2 ? [330, base[1]] : base, lanes: { red: -1, black: 1 }, slots: 5, max: 60, end: 11, middle: mid }), free = quad(M.middle, ...mid, 0); assert.ok(M.middle[2] >= mid[0], `${W}x${H}, ${n} players: ${M.middle[2]} wide`);
      for (const i of Array(n).keys()) { assert.ok(apart(free, quad(M.at(i), ...M.base, 0)), 'no base in the middle'); for (const c of ['red', 'black']) { const k = M.lane(c, i); assert.ok(k.card > 12 && apart(free, quad(k.mid, k.length, k.thick, k.turn)), `${W}x${H}, ${n} players: ${c} ${i} is clear of the middle`); } }
    }
  }
});
test('table layouts: what everybody has at the end (t.podium): the last row first, the winner at the end, its pieces one after another', () => {
  const { TL } = world(null), S = TL.scene, html = S.drawPart('podium', { wait: 1000, rows: [{ name: 'Ana', value: 2, win: true, colour: '#abc', kids: [{ is: 'k' }, null, { is: 'q' }] }, { name: 'Ben <x>', value: 0, none: 'Nobody' }] }, { draw: k => `<${k.is}>` }).inner;
  assert.match(html, /^<div class="win" style="--t:2050ms;--c:#abc">.*Ana.*<em>2<.*--j:0"><k>.*--j:1"><q>.*<div class="" style="--t:1000ms">.*&lt;x&gt;.*Nobody/); assert.match(S.win.css, /prefers-reduced-motion/); assert.ok(TL.sound.has('fanfare'));
});
test('table layouts: a token of the game\'s own is the piece as it is made (t.token of), and a card can be turned by hand (t.sides spin)', () => {
  const { TL } = world(null), S = TL.scene, made = TL.parts.make('token', { id: 'stun', name: 'Stun', icon: 'bolt', fill: '#fb0' }), t = { game: { id: 'x', components: made.components, faces: made.faces } };
  const r = S.drawPart('token', { of: 'stun', text: '×2' }, { t, draw: String }); assert.match(r.inner, /^<svg.*<\/svg><b>×2<\/b>$/s); assert.match(r.cls, /t-made-of t-round/); assert.match(r.attr, /aria-label="Stun"/); assert.equal(r.style['--edge'], '#fb0'); assert.throws(() => S.drawPart('token', { of: 'nope' }, { t, draw: String }), /no piece "nope"/);
  assert.equal(S.drawPart('token', { icon: '★', text: 'Gold' }, { t, draw: String }).inner, '<i>★</i>Gold'); for (const i of ['sleep', 'wind']) assert.ok(TL.parts.icons().includes(i));
  const c = { map: null, draw: n => (n ? String(n) : '') }, s = S.drawPart('sides', { key: 'a', up: true, spin: true, front: 'F', back: 'B' }, c); assert.match(s.attr, /data-spin/); assert.equal(s.inner.match(/t-slab/g).length, 4);
  const on = {}, L = { style: { setProperty() {} } }, e = { firstElementChild: L, offsetWidth: 180, addEventListener: (k, f) => { on[k] = f; }, contains: () => true, setPointerCapture() {} }, at = (x, ts, y = 0) => ({ pointerId: 1, clientX: x, clientY: y, timeStamp: ts, target: { closest: () => null }, type: '' }), y = () => +/rotateY\((-?[\d.]+)/.exec(L.style.transform)[1];
  S.sides.spin(e, false); on.pointerdown(at(0, 0)); on.pointermove(at(60, 50)); assert.equal(y(), 60, 'it follows the finger'); S.sides.spin(e, false); assert.equal(y(), 60, 'and stays so when the screen is drawn again'); on.pointermove(at(110, 100)); on.pointerup(Object.assign(at(110, 900), { type: 'pointerup' })); assert.equal(y(), 180, 'to the nearer side');
  on.pointerdown(at(0, 1000)); on.pointerup(Object.assign(at(1, 1050), { type: 'pointerup' })); assert.equal(y(), 360, 'a touch turns it over'); on.pointerdown(at(0, 2000)); on.pointermove(at(40, 2050)); on.pointercancel(Object.assign(at(40, 2060), { type: 'pointercancel' })); assert.equal(y(), 360, 'let go early: back again');
});
test('table layouts: a thing with two sides turns over when `up` changes, and a front the screen no longer knows stays on it only while it turns away (t.sides)', () => {
  const { TL } = world(null), S = TL.scene, part = S.parts; assert.ok(part().includes('sides')); assert.match(S.sides.css, /backface-visibility: hidden/); assert.match(S.sides.css, /prefers-reduced-motion/);
  const c = { map: null, draw: n => (n ? String(n) : '') }, draw = p => S.drawPart('sides', p, c), seen = draw({ key: 'a', up: true, front: '<b data-n="4" data-key="x">7</b>', back: 'BACK' });
  assert.match(seen.cls, /t-up/); assert.ok(!/t-turns/.test(seen.cls)); assert.match(seen.inner, /side front"><b data-n="4" data-key="x">7<\/b>/); assert.match(seen.inner, /side back">BACK/);
  const away = draw({ key: 'a', up: false, front: null, back: 'BACK', ms: 300 }); assert.ok(!/t-up/.test(away.cls)); assert.match(away.inner, /side front"><b data-key="x">7<\/b>/, 'it is seen to turn away, and cannot be touched any more');
  const now = Date.now; try { Date.now = () => now() + 1000; assert.match(draw({ key: 'a', up: false, front: null, back: 'BACK' }).inner, /side front"><\/div>/, 'then it is gone'); } finally { Date.now = now; }
  assert.match(draw({ key: 'b', up: true, front: 'F', back: 'B', turns: { delay: 200, ms: 500, from: ['-90px', '0px'] } }).inner, /--turn:500ms;--after:200ms;--from:-90px,0px/); assert.equal(draw({ key: 'c', front: null, back: 'B' }).inner.includes('front"></div>'), true, 'a secret is never on the page');
  c.map = {}; assert.equal(draw({ key: 'd', up: true, front: 'F', back: 'B' }).tag, 'g');
});
// ☰ was "pretty tiny for an iPad" (Patrick, January 1, 2027): the engine gives its size, and a game that holds it smaller says why beside it
// Patrick, January 1, 2027: "it's not the same everywhere … update all the menu buttons to be consistent" (spec/menu.md)
test('the menu button is the engine\'s in every game and the library: its look, size and place, or a reason; a theme gives it three colours that read well', () => {
  const { GAMES } = require('./pages'), fs = require('node:fs'), path = require('node:path'), file = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.match(file('engine/menubutton.js'), /--menu: clamp\(56px, 8\.8vmin, 76px\)/); for (const f of ['engine/scene.js', 'engine/shell.js', 'engine/offline/menu.js']) assert.match(file(f), /TL\.menuButton\.css\(/, f);
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
  for (const id of GAMES) { const f = `games/${id}/theme.js`, t = `games/${id}/table.js`; if (id === 'memorize-pi' || !fs.existsSync(path.join(__dirname, '..', f))) continue; const css = file(f);          // (Memorize Pi: its grid is the main menu, one button away)
    const m = /--menu-fill: (#[0-9a-f]{6}); --menu-ink: (#[0-9a-f]{6}); --menu-line: #[0-9a-f]{6};/.exec(css); assert.ok(m, id + ': --menu-fill, --menu-ink, --menu-line on .t-root'); assert.ok(contrast(m[1], m[2]) >= 7, `${id}: ${m[1]} under ${m[2]}`);
    for (const [, sel, body] of css.replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]*\.t-menu-btn[^{}]*)\{([^}]*)\}/g)) assert.doesNotMatch(body, /(^|[;\s])(width|height|min-height|border(-radius)?|background|color|font(-size)?|padding|opacity|box-shadow):/, `${id}: ${sel.trim()} changes the look of the menu button`);
    if (/--menu: ?(\d|min|clamp|var)/.test(css)) assert.match(css, /\/\*[^*]*☰[^*]*\*\//, `${id}: why is its ☰ another size?`);
    assert.doesNotMatch(file(t), /menuButton\('/, id + ': no look of its own'); if (!['fossil-frenzy', 'pokemon-roll', 'dig-dig-boom', 'thrift-shop'].includes(id)) for (const [q] of file(t).matchAll(/t\.(bar|row|col)\(\[[^[\]]*?t\.menuButton/g)) assert.match(q, /\(\[t\.menuButton$/, id + ': the first in its bar, at the left'); }
});

test('a way back is the menu button with an arrow: ‹ Library, ‹ Back and every other button that begins with ‹, with one short word and all of it for a screen reader (Patrick, January 2, 2027)', { skip }, async () => {
  const p = await page('one-more', { 'tl2-one-more-look-tips': '{"second":true}' }); try { tap(p, button(p, /^Campaign/)); await later(30); const b = p.d.querySelector('.is-front .t-back'); assert.ok(b.classList.contains('t-corner') && !b.classList.contains('t-btn') && b.querySelector('.tl-back-sign')); assert.equal(b.textContent, 'Back'); assert.equal(b.getAttribute('aria-label'), 'Back'); tap(p, b); await later(30); assert.ok(button(p, /^Campaign/), 'it goes back'); } finally { p.close(); }
  const M = world(null).TL.menuButton; assert.deepEqual(['‹ Library', '‹ All', '‹ Main menu', '‹ Torn Treasure'].map(M.short), ['Library', 'All', 'Back', 'Back']);
});
test('table layouts: every game has the same ☰ for its menu, the same ‹ Library on its main menu only, and Settings in words', () => {
  for (const id of GAMES) { const f = path.join(ROOT, 'games', id, 'table.js'); if (!fs.existsSync(f)) continue; const text = fs.readFileSync(f, 'utf8').replace(/tabletop-library-/g, '');
    assert.ok(!/[☰⚙]|'Pause'|'More'|Tabletop Library|‹ Library|'library'/.test(text), id + ': t.menuButton, t.library'); assert.match(text, /How to play|howToPlay/, id); if (id !== 'memorize-pi') assert.match(text, /t\.menuButton\(/, id); assert.equal((text.match(/t\.library\(/g) || []).length > 0, true, id); }
});
test('table layouts: a page of text, and what a game writes is never taken for HTML', () => {
  const { TL } = world(null), S = TL.scene;
  assert.equal(S.page('# How\nOne **two**\n- a\n- b\n\nEnd'), '<h3>How</h3><p>One <b>two</b></p><ul><li>a</li><li>b</li></ul><p>End</p>'); assert.equal(S.page('1. a\n2. b\n- c'), '<ol><li>a</li><li>b</li></ol><ul><li>c</li></ul>');
  assert.equal(S.rich('<img> & "x"\n**y**'), '&lt;img&gt; &amp; &quot;x&quot;<br><b>y</b>'); assert.equal(S.rich('one *other* house, 2 * 3 * 4'), 'one <i>other</i> house, 2 * 3 * 4');
  for (const n of ['row', 'col', 'grid', 'panel', 'text', 'title', 'page', 'button', 'choice', 'score', 'meter', 'seat', 'table', 'rank', 'card', 'die', 'token', 'zone', 'art', 'stepper', 'field', 'gauge', 'fold', 'stage', 'live', 'loose', 'count', 'map', 'space', 'way', 'counter', 'spot', 'label', 'sides']) assert.ok(S.parts().includes(n), n);
});
test('a page of text in a pop-up lies on a sheet of the engine\'s where the theme says nothing of .t-sheet (Blockzilla), and not where it does (Stackjack)', { skip }, async () => {
  for (const [id, ours] of [['blockzilla', true], ['stackjack', false]]) { const p = await page(id); try { assert.equal(p.d.getElementById('t-theme').textContent.includes('.t-sheet:has(> :is(.t-page, .t-menu))'), ours, id); } finally { p.close(); } }
});
test('table layouts: picking, a second tap, a pop-up and the menu, on a real page (OMG Babies!)', { skip }, async () => {
  const p = await page('omg-babies', {}); const has = re => !!button(p, re);
  try {
    tap(p, button(p, /^New game/)); tap(p, button(p, /Start the day/)); await later(60); assert.ok(p.d.querySelector('.is-table .t-zone[data-zone=home] .t-card'));
    const bar = p.d.querySelector('.is-table .t-bar');
    tap(p, button(p, /Daycare/)); const go = () => button(p, /^Do it/); assert.ok(go().disabled, 'nothing picked yet');
    tap(p, p.d.querySelector('.t-zone[data-zone=home] .t-card')); assert.ok(p.d.querySelector('.babe.picked')); assert.ok(!go().disabled);
    tap(p, button(p, /^Cancel/)); tap(p, button(p, /Daycare/)); assert.ok(go().disabled, 'cancelled: nothing is picked');
    tap(p, p.d.querySelector('.t-zone[data-zone=home] .t-card')); tap(p, go()); assert.ok(p.d.querySelector('.babe:not(.t-up)'), 'the baby is at daycare');
    assert.equal(p.d.querySelector('.is-table .t-bar'), bar, 'what stays on the screen keeps its element');
    tap(p, p.d.querySelector('[aria-label=Menu]')); tap(p, button(p, /^Restart/)); assert.ok(has(/^Tap again to start over/)); tap(p, button(p, /^Back to/)); assert.ok(!p.d.querySelector('.t-shade'));
    tap(p, p.d.querySelector('[aria-label=Menu]')); assert.ok(has(/^Restart/), 'the first tap is forgotten'); assert.ok(has(/^Play with others/) && !has(/^Game log/), 'the engine\'s rows are in the one menu');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a stepper, a place to type, first-time tips, and a main menu that opens on another screen (Kingslayer)', { skip }, async () => {
  const p = await page('kingslayer', {}), kept = k => JSON.parse(p.w.localStorage.getItem('tl2-kingslayer-look-' + k)), title = () => (p.d.querySelector('.t-sheet .t-title') || {}).textContent;
  try {
    tap(p, button(p, /Rules Lab/)); tap(p, button(p, /^\+$/)); assert.deepEqual(kept('rules'), { winCoins: 11 });
    const note = p.d.querySelector('textarea'); note.value = 'more coins'; note.dispatchEvent(new p.w.Event('input', { bubbles: true })); assert.equal(kept('note'), 'more coins');
    tap(p, button(p, /^4 houses/)); assert.equal(p.d.querySelector('textarea').value, 'more coins', 'what was typed stays');
    tap(p, button(p, /^Play with these/)); tap(p, button(p, /^Begin/)); await later(60);
    assert.equal(title(), 'Your first round'); tap(p, button(p, /^Got it/)); assert.notEqual(title(), 'Your first round', 'a tip shows once'); assert.equal(kept('tip-first'), true);
    p.w.TL.scene.tips(p.w.GAME).set(true); assert.equal(p.w.TL.scene.tips(p.w.GAME).seen('first'), false, 'every tip again');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a theme reaches the table only, and words that change on a button with a label are translated anew', { skip }, async () => {
  const { TL } = world(null), f = TL.scene.scoped;
  assert.equal(f('/* a */ .x, .y:is(.a, .b) > i { top: 0; } @media (max-width: 9px) { .z { left: 0; } }').replace(/\s+/g, ' ').trim(), ':where(.t-root) .x, :where(.t-root) .y:is(.a, .b) > i { top: 0; } @media (max-width: 9px) { :where(.t-root) .z { left: 0; } }');
  for (const q of [':root { --a: 1; }', '.t-root { color: red; }', 'h2 { top: 0; }', '@keyframes k { from { top: 0; } }']) assert.equal(f(q).trim(), q);
  const p = await page('mini-roll-writes', {});
  try { tap(p, button(p, /Wizard Darts/)); await later(5); assert.ok(button(p, /^Games/), 'the first button says Games now'); } finally { p.close(); }
});
test('table layouts: the solid dice: every side once, opposite sides add up, and a die at rest shows its number to the front', () => {
  const { TL } = world(null), D = TL.scene.dice, dot = (a, b) => a.reduce((x, y, i) => x + y * b[i], 0);
  for (const n of D.SIDES) {
    const F = D.solid(n).faces; assert.deepEqual([...F].map(f => f.value).sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i + 1));
    for (const f of F) { assert.equal(F.find(q => dot(q.n, f.n) < -.99).value, n + 1 - f.value); for (const p of f.at) assert.ok(Math.abs(dot(p, f.n) - dot(f.at[0], f.n)) < 1e-6, 'flat'); const M = D.rest(n, f.value), front = q => dot(M[2], q.n); assert.equal(F.slice().sort((a, b) => front(b) - front(a))[0].value, f.value); }
  }
});
test('table layouts: a throw: the dice stay on the table, come to rest flat on a side, and show the number that was rolled without being turned over', () => {
  const { TL } = world(null), D = TL.scene.dice, I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], up = (M, n) => M[2].reduce((x, y, i) => x + y * n[i], 0), times = (A, B) => A.map(r => [0, 1, 2].map(j => r.reduce((x, y, i) => x + y * B[i][j], 0)));
  for (const sides of D.SIDES) for (let k = 0; k < 24; k++) {
    const S = D.simulate([0, 1, 2].map(i => ({ sides, k: 1, p: [6 + 2 * i, 2, 2], v: [15 * Math.sin(k * 7 + i), 14 + 5 * (k % 6), 0], w: [9 - 4 * (k % 6), 5 * i, k % 6], M: I })), { x0: 0, x1: 20, y0: 0, y1: 28 }), F = D.solid(sides).faces;
    assert.ok(S.secs <= 2.4 && S.knocks.length); for (const f of S.frames) for (const q of f) assert.ok(q.p[0] > 0 && q.p[0] < 20 && q.p[1] > -.5 && q.p[1] < 28 && q.p[2] > 0, 'on the table');
    for (const q of S.frames[S.frames.length - 1]) { assert.ok(Math.max(...F.map(f => up(q.M, f.n))) > .995, 'flat'); for (const v of [1, sides]) { const M = times(q.M, D.takenSo(sides, q.M, v)); assert.equal(F.slice().sort((a, b) => up(M, b.n) - up(M, a.n))[0].value, v); } }
  }
});
test('table layouts: a quick roll turns the dice where they lie, in half a second (Pok\u00e9mon Roll!)', { skip }, async () => {
  const p = await page('pokemon-roll', {}), D = p.w.TL.scene.dice, R = p.d.createElement('div'); p.d.body.appendChild(R);
  try {
    const dice = [4, 1, 6].map((v, i) => { const e = R.appendChild(p.d.createElement('div')); e.className = 't-die solid'; return { e, key: 'd' + i, sides: 6, value: v, look: D.looks({ sides: 6 }) }; }), heard = [];
    for (const [speed, most] of [[1, 600], [.5, 300]]) { const go = D.spin(R, dice, { speed, sound: x => heard.push(x) }); assert.ok(go.ms > 100 && go.ms <= most, 'it takes ' + go.ms); assert.equal(R.querySelectorAll('.t-toss > *').length, 3); await later(go.ms + 60); go.back(); assert.equal(R.querySelectorAll('.t-toss').length, 0); }
    assert.equal(heard.length, 2, 'one clack for all of them'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a finger takes the dice up and flings them; a tap rolls them too, and a tap on nothing ends the roll (Mini Roll & Writes)', { skip }, async () => {
  const p = await page('mini-roll-writes', {}), g = () => JSON.parse(p.w.localStorage.getItem('tl2-mini-roll-writes-game')).state.g, die = () => p.d.querySelector('.t-die[data-fling]'), at = (e, type, x, y) => { const q = new p.w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }); Object.defineProperty(q, 'pointerId', { value: 7 }); e.dispatchEvent(q); };
  try {
    tap(p, button(p, /Wizard Darts/)); tap(p, button(p, /^Play!/)); await later(60); tap(p, button(p, /^OK$/));
    for (let k = 0; k < 60 && !die(); k++) { const q = p.d.querySelector('.result') || p.d.querySelector('.wallb[data-n]'); if (q) tap(p, q); await later(150); }
    const e = die(), hands = () => p.d.querySelectorAll('.t-toss > *').length; assert.ok(e); at(e, 'pointerdown', 50, 50); at(e, 'pointermove', 52, 52); assert.equal(hands(), 0, 'a touch is not a throw'); at(p.d.querySelector('.t-root'), 'pointermove', 90, 90); assert.equal(hands(), 1, 'in the hand'); assert.equal(g().phase, 'throw', 'nothing is rolled yet');
    at(p.d.querySelector('.t-root'), 'pointercancel', 90, 90); assert.equal(hands(), 0); assert.equal(g().phase, 'throw', 'laid down again');
    at(die(), 'pointerdown', 50, 50); at(p.d.querySelector('.t-root'), 'pointermove', 90, 90); await later(30); at(p.d.querySelector('.t-root'), 'pointermove', 160, 40); at(p.d.querySelector('.t-root'), 'pointerup', 170, 30); assert.notEqual(g().phase, 'throw', 'flung: it is rolled'); assert.equal(hands(), 1, 'one die in the air');
    await later(330); at(p.d.querySelector('.t-root'), 'pointerdown', 5, 5); assert.equal(hands(), 0, 'a tap on nothing: it lies there'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: dice are thrown before what they bring is told, and the computer moves by itself after it (Mini Roll & Writes)', { skip }, async () => {
  const p = await page('mini-roll-writes', {}), g = () => JSON.parse(p.w.localStorage.getItem('tl2-mini-roll-writes-game')).state.g, told = () => p.d.querySelector('.result');
  try {
    tap(p, button(p, /Target Practice/)); tap(p, button(p, /^Play!/)); await later(60); tap(p, button(p, /^OK$/));
    for (let k = 0; k < 40 && !(g().turn === 0 && g().phase === 'roll' && !told()); k++) { if (told()) tap(p, told()); await later(200); }          // (the computer may have begun)
    const again = () => button(p, /Roll both again|roll the other/), thrown = () => p.d.querySelectorAll('.t-die.thrown').length, lie = async () => { for (let k = 0; k < 120 && thrown(); k++) await later(25); }, shown = () => [...p.d.querySelectorAll('.board .t-die')].map(e => +e.dataset.value);
    tap(p, p.d.querySelector('.t-die[data-n]')); assert.equal(thrown(), 2); assert.equal(p.d.querySelectorAll('.t-toss > *').length, 2, 'two dice in the air'); assert.ok(!again(), 'nothing to touch while they roll');
    await lie(); assert.ok(!thrown() && !p.d.querySelector('.t-toss')); assert.ok(!button(p, /End turn/), 'a turn is never given up while it can still hit');
    // keep one die: only the other is thrown; what they show is told before it is scored, and stays until the tap
    const kept = g().dice[0], left = () => p.d.querySelectorAll('.target:not(.t-up)').length, was = left(); tap(p, p.d.querySelector('.t-die[data-n]')); tap(p, again()); assert.equal(thrown(), 1); assert.equal(shown()[0], kept); assert.equal(left(), was, 'the roll keeps its secret');
    await lie(); const l = g().last; assert.deepEqual(shown(), l.dice); assert.equal(l.dice[0], kept); assert.match(p.d.querySelector('.board').textContent, new RegExp('rolled ' + l.sum)); assert.equal(left(), was); assert.ok(!told());
    await later(1200); assert.ok(told()); assert.deepEqual(shown(), l.dice); assert.equal(left(), was + (l.hit >= 0 ? 1 : 0)); assert.equal(g().turn, 1);
    await later(800); assert.equal(g().phase, 'roll', 'the computer waits for the tap'); tap(p, told()); await later(800); assert.notEqual(g().phase, 'roll');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: the time of the touch goes with a move, and a clock stops while the table is out of sight (Advanced Counting)', { skip }, async () => {
  const p = await page('advanced-counting', {}), r = () => JSON.parse(p.w.localStorage.getItem('tl2-advanced-counting-game')).state.r, card = n => p.d.querySelector(`[data-piece="card-${n}#1"]`);
  const down = (q, e) => { for (const k of ['pointerdown', 'click']) e.dispatchEvent(new q.w.Event(k, { bubbles: true, cancelable: true })); };
  try {
    tap(p, button(p, /^How to play/)); const fold = p.d.querySelector('details'); fold.open = true; tap(p, button(p, /^Done/)); tap(p, button(p, /^Play$/)); await later(60);          // (nothing unlocked yet: straight to level A)
    assert.equal(r().paused, false); tap(p, p.d.querySelector('[aria-label=Menu]')); tap(p, button(p, /^Settings/)); await later(20); assert.equal(r().paused, true, 'Settings stops the clock');
    const acc = r().acc; await later(120); tap(p, button(p, /^Done/)); assert.equal(r().paused, false); assert.equal(r().acc, acc);
    tap(p, button(p, /^Flip/)); assert.ok(!p.d.querySelector('.is-table .t-card.up')); for (const n of [1, 2, 3, 4]) down(p, card(n));
    assert.equal(r().phase, 'done'); assert.ok(r().timeMs > 0 && r().timeMs < 60000, 'the time of the touches, not of the rules'); assert.ok(/NEW RECORD/.test(p.d.querySelector('.results').textContent));
    // Again: the same level, dealt afresh, and it counts for the records
    const rec = () => JSON.parse(Object.values(Object.assign({}, p.w.localStorage)).find(x => /"highest"/.test(x))).levels.A, first = rec(), seed = r().seed; tap(p, button(p, /^Again$/)); assert.equal(r().levelIndex, 0); assert.equal(r().phase, 'study'); assert.notEqual(r().seed, seed); assert.equal(r().practice, false); assert.ok(!p.d.querySelector('.results'));
    tap(p, button(p, /^Flip/)); down(p, card(4)); tap(p, button(p, /^Flip/)); for (const n of [1, 2, 3, 4]) down(p, card(n)); assert.equal(r().mistakes, 1); assert.deepEqual(rec(), { mistakes: 0, timeMs: Math.min(first.timeMs, r().timeMs) }, 'each record keeps its best'); assert.match(p.d.querySelector('.results').textContent, /Best 0/);
    tap(p, button(p, /^Next level/)); assert.equal(r().levelIndex, 1); assert.equal(p.d.querySelectorAll('.is-table .t-card.up').length, 6);
    tap(p, p.d.querySelector('[aria-label=Menu]')); tap(p, button(p, /^Main menu/)); assert.equal(r().paused, true, 'so does the main menu'); 
    tap(p, button(p, /^Play$/)); const lv = [...p.d.querySelectorAll('.lv')]; assert.equal(lv.length, 11); assert.deepEqual(lv.filter(b => !b.disabled).map(b => b.textContent), ['2×2', '2×3In progress'], 'the levels unlocked, by their grids');
    tap(p, lv[1]); await later(60); assert.equal(r().levelIndex, 1); assert.equal(r().paused, false, 'the round left goes on');
    tap(p, p.d.querySelector('[aria-label=Menu]')); tap(p, button(p, /^Main menu/)); tap(p, button(p, /^Play$/)); tap(p, p.d.querySelector('.lv')); await later(60); assert.equal(r().levelIndex, 0); assert.equal(r().practice, false);
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: the computers go on behind a card you look at, wait behind the menu, and the menu has its own log (Stackjack)', { skip }, async () => {
  const p = await page('stackjack', {}), g = () => JSON.parse(p.w.localStorage.getItem('tl2-stackjack-game')).state.g, title = () => (p.d.querySelector('.t-sheet .t-title') || {}).textContent;
  try {
    tap(p, button(p, /^New game/)); await later(60); assert.equal(title(), 'Welcome'); tap(p, button(p, /^Got it/)); if (title()) tap(p, button(p, /^Got it/));
    assert.ok(p.d.querySelector('.t-root').style.getPropertyValue('--u') > 0, 'sizes');
    for (let k = 0; k < 30 && !button(p, /^Pass/); k++) { if (title()) tap(p, button(p, /^Got it/)); await later(200); }
    if (!g().pending) tap(p, button(p, /^Pass/)); if (title()) tap(p, button(p, /^Got it/));
    tap(p, p.d.querySelector('[aria-label=Menu]')); assert.ok(button(p, /^Play with others/) && !button(p, /^(Log$|Game log|Watch a replay)/)); const n = g().log.length; await later(1100); assert.equal(g().log.length, n, 'they wait'); tap(p, button(p, /^Back to/));
    if (g().phase === 'play' && !g().pending) { tap(p, p.d.querySelector('.line .t-card')); assert.ok(button(p, /^Close/)); await later(1100); assert.ok(g().log.length > n, 'they go on'); }
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a hex board that can be tapped, turned so you sit at the bottom, with units that answer (This Means WAR!)', { skip }, async () => {
  const p = await page('this-means-war', {}), g = () => JSON.parse(p.w.localStorage.getItem('tl2-this-means-war-game')).state.g, status = () => p.d.querySelector('.status').textContent;
  try {
    tap(p, button(p, /^Custom game/)); await later(60); tap(p, button(p, /^Basic/)); await later(60); tap(p, button(p, /^Basic/)); await later(60);
    const space = k => p.d.querySelector(`svg.board [data-key="${k}"]`), y = k => +space(k).querySelector('polygon').getAttribute('points').split(' ')[0].split(',')[1];
    assert.match(status(), /Hide your flag/); assert.ok(y('0,-2') > y('0,3'), 'your castles are at the bottom'); assert.equal(p.d.querySelectorAll('svg.board .dep').length, 3, 'your castles glow');
    tap(p, space('0,0')); assert.match(status(), /Hide your flag/, 'not yours'); tap(p, space('0,-2')); assert.ok(!/Hide your flag/.test(status()));
    for (let k = 0; k < 20 && !button(p, /^All cards|^Resolve/); k++) await later(300);
    tap(p, p.d.querySelector('.hand .t-card')); assert.match(status(), /Tap a castle/); tap(p, space('0,-2')); const u = g().units.find(u => u.owner === 1); assert.equal(u.at, '0,-2'); const c = p.d.querySelector(`[data-piece="unit-blue#${u.id}"]`); assert.equal(c.querySelector('.num').textContent, '1');
    tap(p, c); assert.ok(p.d.querySelectorAll('svg.board .reach').length > 0, 'where it can go'); tap(p, p.d.querySelector('svg.board .reach')); assert.notEqual(g().units.find(x => x.id === u.id).at, '0,-2');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a board of squares, and of hexes: a tap shows the piece, a second one places it, and Settings can turn that off (Blockzilla)', { skip }, async () => {
  const p = await page('blockzilla', { 'tl2-blockzilla-look-choices': JSON.stringify({ n: 2, seats: [{}, { kind: 'person' }] }) }), g = () => JSON.parse(p.w.localStorage.getItem('tl2-blockzilla-game')).state, put = k => p.d.querySelector(`.t-space[aria-label="space ${k}"]`);
  try {
    tap(p, button(p, /^Custom game/)); tap(p, button(p, /^Play$/)); await later(60); assert.equal(p.d.querySelectorAll('svg.board .t-space').length, 36);
    const corner = (k, i) => put(k).querySelector('polygon').getAttribute('points').split(' ')[i].split(',').map(Number); assert.equal(corner('0,0', 0)[1], corner('0,0', 1)[1], 'square'); assert.ok(corner('1,0', 0)[0] > corner('0,0', 1)[0] && corner('0,1', 0)[1] > corner('0,0', 2)[1], 'side by side, never over each other');
    tap(p, put('2,3')); assert.equal(Object.keys(g().on).length, 0); assert.ok(put('2,3').querySelector('.ghost')); tap(p, put('2,3')); assert.equal(Object.keys(g().on).length, 1);
    p.w.localStorage.setItem('tl2-blockzilla-look-confirm', 'false'); await later(500); tap(p, put('2,4')); if (Object.keys(g().on).length === 1) tap(p, put('3,4')); assert.ok(Object.keys(g().on).length >= 2, 'one tap');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a campaign as a ladder: what is beaten, the next one, a locked one that cannot be started, and its opponent at the table (Blockzilla)', { skip }, async () => {
  const p = await page('blockzilla', { 'tl2-blockzilla-campaign': JSON.stringify({ beaten: ['mini-square'] }) }), L = () => [...p.d.querySelectorAll('.t-level')];
  try {
    assert.equal(p.d.querySelectorAll('.t-pip.on').length, 1); assert.equal(p.d.querySelectorAll('.t-pip').length, 5); tap(p, p.d.querySelector('.t-camp')); await later(60);
    assert.deepEqual(L().map(b => ['done', 'next', 'locked'].filter(c => b.classList.contains(c)).join()), ['done', 'next', 'locked', 'locked', 'locked']);
    tap(p, L()[2]); await later(60); assert.equal(p.w.localStorage.getItem('tl2-blockzilla-game'), null, 'locked');
    tap(p, L()[1]); await later(60); const s = JSON.parse(p.w.localStorage.getItem('tl2-blockzilla-game')).state; assert.equal(s.camp, 1); assert.equal(s.cfg.board + s.cfg.size, 'squarebasic'); assert.match(p.d.querySelector('.seats').textContent, /Chomper/); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
// computer players that wait for what you have to look at (waits), and an opponent that is no character but the side it plays (as)
test('table layouts: the computer waits while the table says so or a pop-up is open; a campaign of steps in any order, against a faction (This Means WAR!)', { skip }, async () => {
  const p = await page('this-means-war', { 'tl2-this-means-war-campaign': JSON.stringify({ beaten: ['basics', 'mordor-capable'] }) }), $ = q => p.d.querySelector(q), saved = () => { const x = p.w.localStorage.getItem('tl2-this-means-war-game'); return x && JSON.parse(x).state; }, T = p.w.eval('ThisMeansWarTable'), real = T.waits, L = id => $(`[data-key="level-${id}"]`);
  try {
    tap(p, button(p, /^Campaign/)); await later(60); assert.ok(L('mordor-capable').classList.contains('done')); assert.ok(L('mordor-skilled').classList.contains('next')); assert.ok(L('got-skilled').classList.contains('locked')); tap(p, L('finale')); tap(p, L('got-skilled')); await later(60); assert.equal(saved(), null, 'locked');
    tap(p, L('mordor-skilled')); await later(120); assert.equal(saved().camp, 'mordor-skilled'); assert.deepEqual(saved().g.fac, ['fellowship', 'mordor']); assert.match($('.foebox').textContent, /The Fellowship.*Skilled/);
    let hold = true; T.waits = () => hold; tap(p, $('.dep')); await later(2600); assert.equal(saved().g.step, 'flag', 'the computer waits');
    hold = false; tap(p, $('[data-key="face-1"]')); await later(60); assert.match($('.t-rival').textContent, /The Fellowship.*Lord of the Rings.*Skilled/, 'the card is open'); await later(2200); assert.equal(saved().g.step, 'flag', 'and behind a pop-up'); tap(p, $('.t-rival').closest('.t-shade')); await later(2600); assert.notEqual(saved().g.step, 'flag', 'then it goes on'); assert.deepEqual(p.errors, []);
  } finally { T.waits = real; p.close(); }
});
test('table layouts: a game by the clock: it waits behind the menu, what is picked stays picked, a look for a while (Thrift Shop)', { skip }, async () => {
  const p = await page('thrift-shop', { 'tl2-thrift-shop-look-settings': JSON.stringify({ bots: 7, startHand: 5, botSpeed: 'fast' }) }), g = () => JSON.parse(p.w.localStorage.getItem('tl2-thrift-shop-game')).state.g, $ = q => p.d.querySelector(q), left = () => p.d.querySelectorAll('.tile.down').length;
  const touch = (e, ids) => { for (const k of ['pointerdown', 'pointerup']) for (const id of ids) { const ev = new p.w.Event(k, { bubbles: true, cancelable: true }); Object.assign(ev, { pointerId: id, clientX: 5, clientY: 5 }); e[id - 1].dispatchEvent(ev); } };
  try {
    tap(p, button(p, /^Go thrifting/)); await later(60); assert.ok($('.is-table').style.getPropertyValue('--s') > 0, 'the stage is scaled'); tap(p, button(p, /^Start$/)); assert.equal(g().phase, 'thrift');
    tap(p, $('.handrow .hc')); assert.ok($('.hc.picked')); const n0 = left(); await later(2300); assert.ok(left() < n0, 'the others dig'); assert.ok($('.hc.picked'), 'what I picked stays picked'); assert.ok(+$('.secs').textContent < 90, 'the timer runs');
    touch([...p.d.querySelectorAll('.tile.down[data-n]')], [1, 2]); assert.equal(g().players[0].hand.length, 7, 'two fingers, two cards'); assert.ok($('.tile.gone'), 'they go up in smoke');
    $('.t-menu-btn').dispatchEvent(new p.w.Event('pointerdown', { bubbles: true })); tap(p, $('.t-menu-btn')); await later(900); const n1 = left(), s1 = $('.secs').textContent; assert.ok(!$('.tile.gone')); await later(1300); assert.equal(left(), n1, 'nobody digs behind the menu'); assert.equal($('.secs').textContent, s1);
    tap(p, button(p, /^Back to the table/)); for (let k = 0; k < 30 && !(+$('.secs').textContent < +s1); k++) await later(200); assert.ok(+$('.secs').textContent < +s1, 'the timer runs on');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: loose cards know their place, a score counts up, and after a computer\u2019s turn one tap on the pile digs (One More…)', { skip }, async () => {
  const p = await page('one-more', { 'tl2-one-more-look-tips': '{"second":true}' }), g = () => JSON.parse(p.w.localStorage.getItem('tl2-one-more-game')).state, $ = q => p.d.querySelector(q), narr = () => $('.narr').textContent;
  try {
    tap(p, button(p, /^Custom game/)); tap(p, p.d.querySelectorAll('.t-levels > button')[3]); tap(p, button(p, /^Play$/)); await later(60); assert.equal(p.d.querySelectorAll('.t-loose .t-card').length, 44, 'every card is on the page');
    const card = $('.t-loose .t-card'); for (let k = 0; k < 400 && !/Sapphire banked \d+\..*Your turn!/.test(narr()); k++) { if (g().over) return; if (!g().turn) { const mine = button(p, /^Bank/); tap(p, mine && !mine.disabled ? mine : $('[data-key=draw]')); } await later(60); }
    assert.match(narr(), /Sapphire banked \d+\..*Your turn!/); const turn = g().turnCount; assert.equal(g().turn, 0); assert.ok($('.zdraw.first'), 'the pile lights up');
    tap(p, $('[data-key=draw]')); assert.ok(!g().zones.dug.items.length && g().phase === 'turn', 'a tap that was still meant for the computer does not dig'); await later(400); assert.equal(g().turnCount, turn);
    tap(p, $('[data-key=draw]')); assert.ok(g().zones.dug.items.length || g().phase === 'boomed', 'one tap, one card'); await later(900); const at = g().zones['saved@1'].items.length; assert.equal(parseInt($('[data-key=score-1]').textContent, 10), at, 'the score has counted up');
    assert.ok(card.isConnected && /translate/.test(card.getAttribute('style')), 'a card keeps its element and its place');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a film above the table, a pop-up that points at a part, a turn that waits for a tap, the table says whose turn it is (Torn Treasure)', { skip }, async () => {
  const p = await page('fossil-frenzy', {}), g = () => JSON.parse(p.w.localStorage.getItem('tl2-fossil-frenzy-game')).state, $ = q => p.d.querySelector(q), cell = i => $(`[data-key=cell-${i}]`);
  try {
    tap(p, button(p, /^Pass & Play/)); await later(700); const f = $('.seatrow input'); f.value = 'Ann'; f.dispatchEvent(new p.w.Event('input', { bubbles: true })); tap(p, button(p, /^Deal the tiles/)); await later(60);
    assert.match($('.turncard').textContent, /goes first/); tap(p, $('.turncard')); await later(30); assert.ok(!$('.turncard'));
    const s = g(), a = s.tiles.findIndex(x => !x.gem), b = s.tiles.findIndex((x, i) => i > a && x.value === s.tiles[a].value && !x.gem), who = s.turn; assert.ok(b > a);
    tap(p, cell(a)); assert.ok(cell(a).querySelector('.t-sides.peek.t-up'), 'it turns over'); tap(p, cell(b)); assert.ok($('.t-film .flyer'), 'the halves fly'); assert.ok($('.landing'), 'its place waits'); assert.equal(g().turn, who);
    tap(p, cell(b)); assert.ok($('.t-film'), 'a touch makes it go faster'); tap(p, cell(b)); assert.ok(!$('.t-film'), 'another one takes it to its end'); assert.ok($('.t-shade.tipback > .t-lit.setbtn') && $('.t-arrow'), 'the reminder points at the map');
    tap(p, button(p, /^Got it/)); await later(60); assert.notEqual(g().turn, who, 'the turn ends by itself'); assert.ok(!$('.turncard'), 'nothing private is left, so no card'); assert.ok(!$('.landing'));
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
  const q = await page('fossil-frenzy', {}), g2 = () => JSON.parse(q.w.localStorage.getItem('tl2-fossil-frenzy-game')).state, hint = () => q.d.querySelector('.hint').textContent;
  try {
    tap(q, button(q, /^Campaign/)); await later(700); tap(q, button(q, /^Pip/)); await later(60); tap(q, q.d.querySelector('.turncard'));
    for (let k = 0; k < 40 && !/start your turn/.test(hint()); k++) { await later(150); const s = g2(); if (s.turn === 0 && !q.d.querySelector('.t-film')) { const got = button(q, /^Got it/); tap(q, got || q.d.querySelector(`[data-key=cell-${s.phase === 'action' ? 3 : 7}]`)); } }
    assert.match(hint(), /start your turn/); const n = g2().turnCount; await later(500); assert.equal(g2().turnCount, n, 'its turn stays on the table'); tap(q, q.d.querySelector('[data-key=cell-0]')); await later(30); assert.equal(g2().turn, 0);
    assert.deepEqual(q.errors, []);
  } finally { q.close(); }
});
test('table layouts: a button waiting for its second tap goes on waiting while a picture plays beside it (Dig Dig BOOM!\u2019s New game)', { skip }, async () => {
  const p = await page('dig-dig-boom', {}), hero = () => p.d.querySelector('.hcnt').textContent;
  try {
    tap(p, button(p, /^Play/)); tap(p, button(p, /Play the AI/)); await later(60); p.w.APP.toStart(); await later(60);
    tap(p, button(p, /^New game/)); assert.ok(button(p, /^Tap again to replace/)); const was = hero(); await later(2300); assert.notEqual(hero(), was, 'the picture went on');
    tap(p, button(p, /^Tap again to replace/)); await later(20); assert.ok(button(p, /Two players/), 'and the second tap counts'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: two seats at one screen, each with its own cues and camera, and a die that flicks past other faces (Dig Dig BOOM!)', { skip }, async () => {
  const p = await page('dig-dig-boom', {}), $$ = q => [...p.d.querySelectorAll(q)].filter(e => !e.closest('.tl-cam-copy')), $ = q => p.d.querySelector(q), m = () => JSON.parse(p.w.localStorage.getItem('tl2-dig-dig-boom-game')).state.m, seat = k => $$('.seatbox')[k], b = (k, re) => [...seat(k).querySelectorAll('button')].find(x => re.test(x.textContent) && !x.disabled);
  try {
    tap(p, button(p, /^Play/)); tap(p, button(p, /Two players/)); const name = $('input'); assert.equal(name.getAttribute('autocorrect'), 'off', 'a name: plain'); tap(p, button(p, /Start game/)); await later(80); assert.equal($$('.seatbox').length, 2); assert.equal($$('[data-key^="view:"]').length, 2, 'a camera for each');
    for (const k of [0, 1]) { tap(p, seat(k).querySelector('[aria-label^="Open the"]')); await later(40); tap(p, seat(k).querySelector('.pcard.topick')); await later(20); tap(p, b(k, /^Keep/)); await later(40); }
    for (const k of [0, 1]) { for (let n = 0; n < 50 && !b(k, /^Ready/); n++) await later(40); tap(p, b(k, /^Ready/)); await later(40); } assert.equal(m().stage, 'dig', 'both are ready: the Dig begins');
    for (const k of [0, 1]) { tap(p, b(k, /^Bank/)); await later(40); } for (const k of [0, 1]) { tap(p, b(k, /^Continue/)); await later(40); }
    assert.match($('.duelroll').textContent, /Escape Bonus/, 'one die in the middle'); for (let k = 0; k < 30 && $('.duelroll'); k++) await later(200);
    assert.ok(!$('.duelroll') && $$('.playback').length === 2, 'then each their own Leaderboard');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: writing tried out in a strip nobody sees, and where a part stands inside another (scene-measure.js)', { skip }, async () => {
  const p = await page('dig-dig-boom', {}), { w, d } = p;
  try {
    const R = d.createElement('div'); d.body.appendChild(R); R.innerHTML = '<div data-key="a"><div data-key="b"></div></div>'; const at = (k, o) => { const e = R.querySelector(`[data-key=${k}]`); for (const n in o) Object.defineProperty(e, n, { configurable: true, value: o[n] }); return e; };
    const A = at('a', { offsetWidth: 100, offsetHeight: 50, offsetLeft: 10, offsetTop: 20, offsetParent: R }); at('b', { offsetWidth: 20, offsetHeight: 10, offsetLeft: 5, offsetTop: 5, offsetParent: A });
    const M = w.TL.scene.measured.create(R, { find: k => R.querySelector(`[data-key=${k}]`), draw: k => k }); assert.deepEqual({ ...M.measure('b', 'a') }, { x: 15, y: 10, w: 20, h: 10 }); assert.deepEqual({ ...M.measure('b') }, { x: 25, y: 30, w: 20, h: 10 }); assert.equal(M.measure('c'), null);
    let n = 0; M.settled(() => { n++; M.measure('b'); if (n === 1) at('b', { offsetWidth: 30 }); }); assert.equal(n, 2, 'drawn again once, because what was measured changed');
    const T = M.ruler('x'); Object.defineProperty(w.HTMLElement.prototype, 'scrollHeight', { configurable: true, get() { return parseFloat(this.style.fontSize) * 2; } }); assert.equal(T.largest('words', { w: 50, h: 50, from: 10, to: 40, step: 1 }), 25);
  } finally { p.close(); }
});
test('table layouts: many saved games on the main menu, a tip, a round played back as films, a pop-up over a pop-up (Pokémon Roll!)', { skip }, async () => {
  const p = await page('pokemon-roll', {}), $ = q => p.d.querySelector(q), files = () => Object.keys(p.w.localStorage).filter(k => /^tl2-pokemon-roll-file:.*:save$/.test(k)), g = () => JSON.parse(p.w.localStorage.getItem(files()[0])).state.g, words = () => ($('.status') || {}).textContent || '';
  try {
    p.w.eval("GAME_DATA.rules.starts = 'them'");          // (it is luck who puts down the first card: here they do, so that there is a tip about it)
    tap(p, button(p, /^New game/)); await later(60); assert.match($('.bubble').textContent, /Professor Oak/); tap(p, $('.oakcards .card, .card')); tap(p, button(p, /^Start/)); for (let k = 0; k < 30 && !$(".maptop"); k++) await later(100);          // (the camera comes closer to the map first)
    tap(p, $('[aria-label^="Viridian Forest"]')); await later(1500); assert.equal(files().length, 1, 'a game is a file of its own'); for (let k = 0; k < 30 && !(g().battle && g().battle.cols.length); k++) await later(200); assert.equal(g().phase, 'battle');
    for (let k = 0; k < 40 && !$('.tipoak'); k++) await later(200); assert.match($('.tipoak').textContent, /They put a card down|A shiny/); const before = g().battle.stage; tap(p, button(p, /^OK/)); assert.ok(!$('.tipoak'), 'told once'); assert.equal(g().battle.stage, before, 'OK is only OK');
    tap(p, $('[aria-label=Menu]')); tap(p, button(p, /^Pokédex/)); assert.ok($('.dxgrid')); tap(p, p.d.querySelector('.dexbox')); /* its film is over */ tap(p, $('.dxc.got')); assert.equal(p.d.querySelectorAll('.t-shade').length, 2, 'the card lies over the list'); tap(p, p.d.querySelectorAll('.t-shade')[1].querySelector('.sheet')); assert.equal(p.d.querySelectorAll('.t-shade').length, 1, 'and closes back to it');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: cards fly out of a pile, lie side by side, and fly back into it, also when they are touched on the way (t.fromPile, Pokémon Roll!)', { skip }, async () => {
  const p = await page('pokemon-roll', {}), $ = q => p.d.querySelector(q), { room } = p.w.TL.scene.pile;
  try {
    assert.deepEqual({ ...room(7, 796, 1060) }, { cols: 3, w: 246, all: true }); assert.deepEqual({ ...room(20, 796, 1060) }, { cols: 3, w: 257, all: false }, 'too many: they scroll'); assert.equal(room(1, 796, 1060).w, 420);
    tap(p, button(p, /^New game/)); await later(60); tap(p, $('.oakcards .card, .card')); tap(p, button(p, /^Start/)); for (let k = 0; k < 30 && !$('.maptop'); k++) await later(100);
    const shut = async () => { for (let k = 0; k < 30 && $('.t-lentcards'); k++) await later(50); await later(40); assert.ok(!$('.t-lentcards'), 'they are back'); assert.ok(!$('.t-lent'), 'the pile is whole'); };
    tap(p, $('.mypile')); assert.ok($('.t-lentcard .card')); assert.ok($('.mypile.t-lent'), 'its top card has left'); tap(p, $('.t-lentcard .card')); assert.ok($('.t-homing'), 'touched on its way out, it turns round'); await shut();
    tap(p, $('.mypile')); await later(800); tap(p, $('.t-lentcard .card')); assert.equal(p.d.querySelectorAll('.t-shade').length, 2, 'once it lies there, a touch shows it big'); tap(p, button(p, /^Close/)); tap(p, $('.t-lentcards')); assert.ok($('.t-homing')); await shut();
    tap(p, $('.mypile')); await later(800); tap(p, $('.t-lentcards')); tap(p, $('.t-lentcards')); assert.ok(!$('.t-lentcards'), 'a second touch: back at once'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a touch never waits (rush): what goes on by itself is there at once, but not what is to be read nor a mark that is kept, and a touch on nothing does only that', { skip }, async () => {
  const p = await page('pokemon-roll', {}), $ = q => p.d.querySelector(q), down = el => el.dispatchEvent(new p.w.MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
  try {
    tap(p, button(p, /^New game/)); await later(60); tap(p, $('.oakcards .card, .card')); tap(p, button(p, /^Start/)); for (let k = 0; k < 30 && !$('.maptop'); k++) await later(100); await later(1200);
    const S = p.w.GAME.table, L = S.layout || S, root = $('.maptop').closest('.screen') || $('.maptop').parentElement; let T = null, step = 0, read = 0, nothing = 0;
    L.nothing = () => { nothing++; };
    L.cue = t => { T = t; return step < 3 ? { key: 'go' + step, ms: 60000, run: () => { step++; } } : read ? null : { key: 'read', ms: 60000, waits: true, run: () => { read++; } }; };
    tap(p, $('.t-menu-btn')); await later(60); tap(p, button(p, /Back to|Close|Resume/)); await later(60); assert.ok(T, 'the table asks what goes on');
    T.mark('x', 'glow', 60000); T.mark('did-x', 'glow', 60000); assert.equal(step, 0);
    down(root); tap(p, root); assert.equal(nothing, 0, 'the touch only skipped'); assert.equal(T.rushed, true); await later(120);
    assert.equal(step, 3, 'one after another, all at once'); assert.equal(read, 0, 'what is to be read stays'); assert.equal(T.marked('x'), null); assert.ok(T.marked('did-x'), 'this one is kept');
    down(root); tap(p, root); assert.equal(T.rushed, false); assert.equal(nothing, 1, 'nothing to skip: a touch on nothing as always'); await later(60); assert.equal(read, 0);
    step = 1; T.redraw(); const menu = $('.t-menu-btn'); down(menu); tap(p, menu); assert.ok($('.t-shade'), 'the touch still does what it was on'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a touch may make another player\u2019s turn go faster instead (rush: theirs), for all of it or thing by thing, and never shorter than what has to be seen', { skip }, async () => {
  const p = await page('one-more', { 'tl2-one-more-look-tips': '{"second":true}' }), g = () => JSON.parse(p.w.localStorage.getItem('tl2-one-more-game')).state, down = el => el.dispatchEvent(new p.w.MouseEvent('pointerdown', { bubbles: true, cancelable: true })), $ = q => p.d.querySelector(q);
  try {
    const S = p.w.GAME.table, was = S.screen, asked = new Set(); let T = null; S.screen = t => { T = t; return was(t); };
    tap(p, button(p, /^Custom game/)); tap(p, button(p, /^Play$/)); await later(60); const root = $('.is-table'), until = async f => { for (let k = 0; k < 400 && !f(); k++) await later(20); assert.ok(f()); };
    const mine = async () => { await until(() => g().turn === 0 || g().over); while (g().turn === 0 && g().phase === 'turn') { if (g().zones.dug.items.length) T.play({ move: 'bank' }); else T.play({ move: 'dig' }); } };
    await mine(); await until(() => g().turn === 1 && g().phase === 'turn'); assert.equal(T.fast, false); let ran = 0; T.mark('x', 'glow', 400); const t0 = Date.now(), n = g().zones.draw.items.length;
    down(root); tap(p, root); assert.equal(T.fast, true); assert.equal(T.rushed, true); assert.ok(T.marked('x'), 'still there'); assert.equal(g().zones.draw.items.length, n, 'nothing is left out'); await until(() => !T.marked('x')); assert.ok(Date.now() - t0 < 360, 'and sooner gone');
    await until(() => g().turn === 0); assert.equal(T.fast, false, 'the next turn goes at its own pace again');
  } finally { p.close(); }
  // thing by thing, and in one's own turn: until all lies still
  const q = await page('blockzilla', {});
  try {
    const S = q.w.GAME.table, was = S.screen, kinds = new Set(); let T = null, went = 0; S.screen = t => { T = t; return was(t); };
    tap(q, button(q, /^Campaign/)); await later(60); tap(q, button(q, /Nibbles/)); await later(900); for (let k = 0; k < 40 && !T.frame.moves.length; k++) await later(100);
    const root = q.d.querySelector('.is-table'); let on = true; q.w.TL.scene; S.cue = () => (on ? [{ key: 'a', ms: 500, run: () => { went++; } }, { key: 'b', ms: 400, least: 300, run: () => { went += 10; } }, { key: 'read', ms: 800, waits: true, run: () => { went += 100; } }] : null);
    assert.equal(S.rush, undefined); const down = el => el.dispatchEvent(new q.w.MouseEvent('pointerdown', { bubbles: true, cancelable: true })), at = async (t0, ms) => { while (Date.now() - t0 < ms) await later(5); };
    // in one's own turn, as the engine has it: on nothing it goes faster, on something that acts it is there at once
    T.redraw(); let t0 = Date.now(); down(root); await at(t0, 60); assert.equal(went, 0, 'nothing is left out'); await at(t0, 290); assert.equal(went, 1, 'twice as fast, but not what must last a moment'); await at(t0, 370); assert.equal(went, 11);
    went = 0; on = false; T.redraw(); await later(30); on = true; T.redraw(); t0 = Date.now(); down(q.d.querySelector('.t-menu-btn')); await at(t0, 50); assert.equal(went, 1, 'skipped, but not what must last a moment nor what is to be read'); await at(t0, 370); assert.equal(went, 11); assert.deepEqual(q.errors, []);
  } finally { q.close(); }
  // the computer player's own clock
  const D = require('../engine/bots.js').Driver, run = async (ms, least, fast, touch) => { const d = new D(), t0 = Date.now(); let at = 0; d.schedule(() => { at = Date.now() - t0; }, 'easy', ms, least, fast); if (touch) { await later(40); touch(d); } while (!at) await later(5); return at; }, near = (x, y) => assert.ok(x >= y - 6 && x < y + 45, x + ' for ' + y);
  near(await run(200, 0, 1), 200); near(await run(200, 0, 2), 100); near(await run(200, 150, 2), 150); near(await run(240, 0, 1, d => d.faster(2)), 140); near(await run(240, 200, 1, d => d.faster(2)), 200); near(await run(240, 0, 1, d => d.now()), 41); near(await run(240, 120, 1, d => d.now()), 120); near(await run(100, 300, 1, d => d.faster(2)), 100);
});
test('table layouts: a touch makes a rival\u2019s turn go faster in every game and leaves nothing out of it, and one still meant for the rival is no move of yours', { skip }, async () => {
  for (const id of GAMES) {
    const r = (world(id).G.table || {}).rush; assert.notEqual(r, false, id); if (r && r.when) assert.ok(['dig-dig-boom', 'thrift-shop'].includes(id), id + ': say in the guide why a touch waits there');
    const th = r && r.theirs; assert.ok(!th || th === 'faster', id + ': a rival\u2019s turn is never skipped (spec/taps.md)');
  }
  const p = await page('blockzilla', {}), down = el => el.dispatchEvent(new p.w.MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
  try {
    const S = p.w.GAME.table, was = S.screen; let T = null; S.screen = t => { T = t; return was(t); };
    tap(p, button(p, /^Campaign/)); await later(60); tap(p, button(p, /Nibbles/)); await later(900); assert.ok(T && T.view, 'a game is on');
    const turn = () => T.frame.moves.length > 0, root = p.d.querySelector('.is-table'), pieces = () => Object.keys(T.view.on || {}).length; for (let k = 0; k < 40 && !turn(); k++) await later(100); assert.ok(turn(), 'yours');
    while (turn()) T.play(T.frame.moves[0]); const had = pieces(), t0 = Date.now(); down(root); tap(p, root); assert.equal(pieces(), had, 'the rival does not jump to its end'); assert.equal(T.fast, true);
    while (!turn() && !T.ending && Date.now() - t0 < 4000) await later(4); assert.ok(pieces() > had); assert.equal(T.fast, false);
    // (the turn has just come over: a touch on a place is still the one that hurried the rival)
    const cell = p.d.querySelector('.is-table [data-n][data-key^="c"], .is-table [data-target], .is-table [data-n].cell') || [...p.d.querySelectorAll('.is-table [data-n]')].find(e => !e.matches('.t-menu-btn')), n = pieces(); down(cell); tap(p, cell); assert.equal(pieces(), n, 'no move'); assert.ok(Date.now() - t0 < 1200);
    await later(330); down(cell); tap(p, cell); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a card that turns over on its way in (enter.back) has two sides of the same size, half a turn apart, and neither shows through', { skip }, async () => {
  const p = await page('pokemon-roll', {});
  try {
    const R = p.d.createElement('div'), e = p.d.createElement('div'), runs = [], keys = [{ transform: 'rotateY(180deg)' }, { transform: 'none' }], draw = p.w.TL.scene.drawn; R.appendChild(e); p.d.body.appendChild(R); e.dataset.drawn = '0';
    p.w.Element.prototype.animate = function (k, o) { const a = { e: this, k, o }; runs.push(a); return a; }; const go = (parts, was) => draw.run(R, parts, [{ n: { enter: { keys, ms: 900, back: 'the back' } } }], new Set(was), new Map(), { at: () => null, still: false, speed: 1, draw: x => x });
    go([e], []); const back = R.querySelector('.t-otherside'); assert.equal(back.textContent, 'the back'); assert.equal(back.previousSibling, e, 'beside the card, not inside it'); assert.equal(back.dataset.fx, '1', 'a drawing in between leaves it');
    assert.deepEqual(runs[1].k.map(k => k.transform), ['rotateY(180deg) rotateY(180deg)', 'rotateY(180deg)']); assert.equal(runs[0].o.duration, runs[1].o.duration); for (const x of [e, back]) assert.equal(x.style.backfaceVisibility, 'hidden');
    go([e], [e]); assert.equal(R.querySelectorAll('.t-otherside').length, 1); runs[1].onfinish(); assert.ok(!R.querySelector('.t-otherside'), 'gone when it lies face up');
  } finally { p.close(); }
});
test('table layouts: a picture that moves (t.sprite) runs on in other colours when only its strip changes, and starts over when `start` does', { skip }, async () => {
  const p = await page('pokemon-roll', {});
  try {
    const R = p.d.createElement('div'), e = p.d.createElement('span'), img = p.d.createElement('img'), runs = [], M = new Map(), loads = []; R.appendChild(e); e.appendChild(img); p.d.body.appendChild(R); e.dataset.drawn = '0';
    for (const k of ['offsetWidth', 'offsetHeight']) Object.defineProperty(img, k, { value: 80 });
    p.w.Element.prototype.animate = function (k, o) { const a = { e: this, k, o }; runs.push(a); return a; }; p.w.HTMLImageElement.prototype.decode = () => new Promise(r => loads.push(r));
    const go = o => p.w.TL.scene.drawn.run(R, [e], [{ n: Object.assign({ is: 'sprite', strip: 'a.png', size: 40, frames: 3, box: [0, 0, 40, 40], play: [[0, 100], [1, 100], [2, 100]], start: 'x' }, o) }], new Set([e]), M, { at: () => null, still: false, speed: 1, draw: x => x }), i = () => e.querySelector('i'), shows = () => i().style.backgroundImage.match(/[a-z]\.png/g).join();
    go(); const film = i(); assert.equal(shows(), 'a.png'); go(); assert.equal(runs.length, 1, 'drawn again: nothing happens');
    go({ strip: 'b.png' }); assert.equal(i(), film); assert.equal(runs.length, 1, 'the same film runs on'); assert.equal(shows(), 'b.png,a.png', 'the old picture stays behind the new one until that is there'); assert.equal(img.style.visibility, 'hidden');
    go({ strip: 'a.png' }); loads[0](); await later(5); assert.equal(shows(), 'a.png,b.png', 'switched back before it was there: the late one changes nothing'); loads[1](); await later(5); assert.equal(shows(), 'a.png');
    go({ strip: 'b.png', start: 'y' }); assert.notEqual(i(), film); assert.equal(runs.length, 2, 'another start: from the beginning');
  } finally { p.close(); }
});
test('table layouts: a picture above the table (the camera\'s copy, a film\'s actor, a dragged piece) is never taken for a part of the table', { skip }, async () => {
  const p = await page('pokemon-roll', {}), $ = q => p.d.querySelector(q);
  try {
    // numbers from an earlier, longer drawing, on every kind of picture there is above a table
    const old = p.d.createElement('div'); old.dataset.fx = '1'; old.innerHTML = ['drawn', 'count', 'live', 'loose', 'field'].map(k => `<div data-${k}="99999"></div>`).join(''); $('.is-front').appendChild(old);
    tap(p, button(p, /^New game/)); await later(60); assert.ok(old.isConnected, 'it is there until it goes by itself'); assert.match($('.bubble').textContent, /Professor Oak/, 'and the table is drawn under it');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('table layouts: a menu that would not fit is drawn smaller, just enough, and scrolls when that is not enough (whole)', { skip }, async () => {
  const p = await page('kingslayer', {}), P = p.w.Element.prototype, tall = { menu: 700 }, E = () => p.d.querySelector('.is-front [data-whole]');
  // (no layout in a test page: its height is made up here)
  const fake = (name, f) => Object.defineProperty(P, name, { configurable: true, get() { return f(this); } });
  fake('clientWidth', () => 1180); fake('clientHeight', e => (e === E() && e.style.height ? parseFloat(e.style.height) : 788)); fake('scrollHeight', e => (e === E() ? tall.menu : 0));
  const again = () => p.w.dispatchEvent(new p.w.Event('resize')), k = () => +(/scale\((.*)\)/.exec(E().style.transform) || [0, 1])[1];
  try {
    tap(p, button(p, /^Take the throne/)); tap(p, button(p, /^Begin/)); await later(60); p.w.APP.toStart(); await later(60); assert.ok(button(p, /^Continue/));
    again(); assert.equal(k(), 1, 'it fits'); assert.equal(E().style.width, '');
    tall.menu = 876; again(); assert.ok(k() > .88 && k() <= 788 / 875, 'as big as it goes: ' + k()); assert.ok(Math.abs(parseFloat(E().style.height) * k() - 788) < 1, 'and it still fills the screen');
    tall.menu = 5000; again(); assert.equal(k(), 1); assert.equal(E().style.overflowY, 'auto', 'far too long: it scrolls'); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a note goes with the screen it was said on (Thrift Shop)', { skip }, async () => {
  const p = await page('thrift-shop', {}), $ = q => p.d.querySelector(q), t = () => p.w.APP.table.t;
  try {
    tap(p, button(p, /^Go thrifting/)); await later(60); t().toast('Hand full', 60000); tap(p, button(p, /^Start$/)); assert.equal($('.t-toast').textContent, 'Hand full', 'still the thrift');
    t().play({ move: 'endThrift' }); assert.equal(t().view.g.phase, 'build'); assert.ok(!$('.t-toast'), 'the thrift is over, and so is its note');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('table layouts: a page loaded again goes back to its table where the game asks for it; a fresh one shows the main menu (reload)', { skip }, async () => {
  const p = await page('one-more', { 'tl2-one-more-look-tips': '{"second":true}' }); let kept, tab; const at = () => p.w.sessionStorage.getItem('tl2-at-table');
  try { tap(p, button(p, /^Custom game/)); tap(p, button(p, /^(People|A person)$/)); tap(p, button(p, /^Pass and Play/)); tap(p, button(p, /^Play$/)); await later(60); tap(p, p.d.querySelector('[data-key=draw]')); kept = p.all(); tab = at(); assert.ok(tab); p.w.APP.toStart(); assert.equal(at(), null, 'left for the main menu'); } finally { p.close(); }
  for (const [session, table] of [[{ 'tl2-at-table': tab }, true], [{}, false], [{ 'tl2-at-table': 'another' }, false]]) {
    const q = await page('one-more', kept, session); try { assert.equal(!q.d.querySelector('.tl-front'), table); assert.equal(!!button(q, /^Continue/), !table); assert.deepEqual(q.errors, []); } finally { q.close(); }
  }
  const s = await page('stackjack', {}); try { tap(s, button(s, /^New game/)); await later(60); assert.equal(s.w.sessionStorage.getItem('tl2-at-table'), null, 'only where it is asked for'); } finally { s.close(); }
});
test('table layouts: a card tapped once shows what it can do and tapped again does it; a number that rises out of a piece (Shadow Academy)', { skip }, async () => {
  const p = await page('shadow-academy', {}), $ = q => p.d.querySelector(q), all = q => [...p.d.querySelectorAll(q)], st = () => p.w.APP.table.t.view, tips = () => { while ($('.t-tip')) tap(p, $('.t-tip')); };
  try {
    tap(p, button(p, /^New duel/)); tap(p, button(p, /^(People|A person)$/)); tap(p, button(p, /^Pass and Play/)); tap(p, button(p, /^Start the duel/)); await later(60); const show = () => { const b = button(p, /show me/); if (b) tap(p, b); };
    for (let k = 0; k < 40 && st().phase === 'shields'; k++) { show(); await later(20); tips(); const c = $('.hiding .t-card.can'); if (c) tap(p, c); await later(20); } show(); await later(40); tips();
    assert.equal(st().phase, 'turn'); assert.equal(all('.wildbox.mine .t-card.belt:not(.down)').length, 6, 'five in the wild and the last chance'); assert.equal(st().magic, 5);
    const card = () => $('.wildbox.mine .t-card.can'), t = p.w.APP.table.t; let shown = null; p.w.Element.prototype.animate = function () { if (/t-rise/.test(this.className)) shown = this.textContent; return { finished: Promise.resolve(), cancel() {}, pause() {} }; };
    tap(p, card()); assert.ok($('.t-card.sel')); assert.ok(button(p, /^Put \d/), 'what it can do is beside it'); assert.equal(st().magic, 5, 'one tap only shows it'); tap(p, $('.wildbox.mine .t-card.sel')); assert.ok(st().magic < 5); tips();
    t.fx([{ kind: 'rise', of: $('.fighter').closest('[data-key]').dataset.key, text: '−30' }]); assert.equal(shown, '−30'); assert.ok($('.t-rise'));
    t.fx([{ kind: 'confetti', n: 5, ms: 100, high: true, colours: ['#f00'] }]); assert.equal(p.d.querySelectorAll('.t-bits i').length, 5); await new Promise(r => setTimeout(r, 400)); assert.ok(!$('.t-bits'), 'gone once it has fallen: turning the device would show it again');
    tap(p, button(p, /^End turn/)); if ($('.t-button.end.armed')) tap(p, $('.t-button.end')); assert.notEqual(st().turn, undefined); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
test('say: a reaction that is to cover nothing goes to the highest free place, narrower if that helps', () => {
  const { TL, box } = world(null), rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
  const at = busy => {
    const el = { style: { maxWidth: '520px', setProperty() {} }, offsetTop: 10, offsetHeight: 50, classList: { add() {} }, setAttribute() {}, remove() {}, get offsetWidth() { return Math.min(300, parseInt((/(\d+)px/.exec(el.style.maxWidth) || [0, 520])[1], 10)); } };
    const doc = { getElementById: () => ({}), createElement: () => el, defaultView: { setTimeout() {}, getComputedStyle: () => ({ position: 'absolute' }) } };
    TL.say({ ownerDocument: doc, querySelectorAll: q => (/tl-say/.test(q) ? [] : busy.map(r => ({ contains: () => false, closest: () => null, getBoundingClientRect: () => r }))), appendChild() {}, style: {}, getBoundingClientRect: () => rect(0, 0, 400, 800) }, 'Mine!', { clear: ['bar'] });
    const x = parseFloat(el.style.left), y = parseFloat(el.style.top), w = el.offsetWidth; for (const r of busy) assert.ok(x + w / 2 <= r.left || x - w / 2 >= r.right || y + 50 <= r.top || y >= r.bottom || Number.isNaN(x), 'it lies on nothing'); return [x, y, w];
  };
  assert.deepEqual(at([]), [200, 10, 300]); assert.ok(at([rect(0, 0, 390, 120)])[1] >= 120, 'below what is at the top');
  const [x, y, w] = at([rect(0, 0, 150, 800), rect(150, 300, 250, 500)]); assert.ok(w < 300 && x > 200 && y < 300, 'narrower, beside it'); assert.ok(Number.isNaN(at([rect(0, 0, 390, 800)])[0]), 'no free place: the top, as ever'); assert.ok(box);
});
test('a row of the menu that is off (Undo with nothing to take back) looks it, in every game', () => { assert.match(fs.readFileSync(path.join(ROOT, 'engine/scene.js'), 'utf8'), /\.t-menu > \.t-button\.off \{ opacity: \.\d+; \}/); });
test('two people at one iPad: Restart in either half deals the same game again, with the options it was made with (Flip Wizard)', { skip }, async () => {
  const K = 'tl2-flip-wizard-look-choices', p = await page('flip-wizard', { [K]: JSON.stringify({ who: 'two', secs: 60 }) }), g = () => JSON.parse(p.w.localStorage.getItem('tl2-flip-wizard-game')).state, half = re => [...p.d.querySelectorAll('.tl-pane:last-child button')].find(b => re.test(b.textContent));
  try {
    tap(p, button(p, /^Custom game/)); tap(p, button(p, /^Play$/)); await later(60); assert.equal(g().cfg.secs, 60); assert.equal(p.d.querySelectorAll('.tl-pane').length, 2);
    const was = p.w.APP.save.game; p.w.localStorage.setItem(K, JSON.stringify({ who: 'two', secs: 90 })); tap(p, half(/^Menu/)); await later(30); tap(p, half(/^Restart$/)); tap(p, half(/^Tap again/)); await later(60);
    assert.equal(g().cfg.secs, 60); assert.notEqual(p.w.APP.save.game, was); assert.equal(p.d.querySelectorAll('.tl-pane').length, 2); assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});

test('table layouts: a room that fills the screen: its size in its own pixels, things where it says, a plate and a touch (t.room)', () => {
  const { TL } = world(), R = TL.scene.room, u = R.size(820, 1180); assert.equal(u.unit, 6); assert.equal(u.w, 137); assert.equal(u.h, 197); assert.ok(u.w * u.unit >= 820 && u.h * u.unit >= 1180, 'nothing of the screen is left over'); assert.equal(R.size(820, 1180, 400).unit, 2); assert.equal(R.size(50, 50).unit, 1);
  const go = () => {}, r = R.draw({ W: 820, H: 1180, game: { id: 'x' } }, { name: 'a', key: 'k', paint() {}, things: q => [{ at: [10, 20, 30, 5], look: 'vase', plate: 'A vase', run: go }, null, { at: [q.w - 1, 0, 1, 1], is: 'button', text: 'Out' }], kids: ['sign'] });
  const [vase, out] = r.kids.filter(k => k && k.style && /t-thing/.test(k.look)); assert.equal(vase.look, 't-thing vase'); assert.equal(vase.style.left + vase.style.top + vase.style.width + vase.style.height, '60px120px180px30px'); assert.equal(vase.run, go); assert.equal(vase.kids[0].kids, 'A vase'); assert.equal(vase.at, undefined); assert.equal(out.is, 'button'); assert.equal(out.kids.length, 0); assert.equal(r.kids.at(-1), 'sign');
});

test('what goes wrong while a screen is drawn is told, not swallowed', () => {
  const M = world().TL.scene.measured.create({}, { find: () => null, draw: () => '' }); let n = 0; M.settled(() => { n++; M.measure('a'); }); assert.equal(n, 1, 'nothing changed: once');
  assert.throws(() => M.settled(() => { M.measure('a'); throw new Error('the real one'); }), /the real one/);
});
