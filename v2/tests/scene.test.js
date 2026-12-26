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
    const dir = path.join(ROOT, 'v2/games', id), src = fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'theme.js').map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[^]*?\*\/|(^|\s)\/\/.*$/gm, '')]);
    for (const [f, text] of src) {
      const bad = /<\/?(?:div|span|button|section|p|b|small|ul|li|table|input|h[1-6]|img|a)\b|\binnerHTML\b|\bdocument\.|\baddEventListener\b|\bquerySelector|\bclassList\b|\blocalStorage\b/.exec(text);
      assert.ok(!bad, `${id}/${f}: "${bad && text.slice(Math.max(0, bad.index - 40), bad.index + 60)}" belongs in the engine (v2/spec/table-layouts.md)`);
    }
    assert.ok(!src.some(([f]) => /^look/.test(f)), id + ' has no screen code of its own left');
  }
});
test('table layouts: a page of text, and what a game writes is never taken for HTML', () => {
  const { TL } = world(null), S = TL.scene;
  assert.equal(S.page('# How\nOne **two**\n- a\n- b\n\nEnd'), '<h3>How</h3><p>One <b>two</b></p><ul><li>a</li><li>b</li></ul><p>End</p>');
  assert.equal(S.rich('<img> & "x"\n**y**'), '&lt;img&gt; &amp; &quot;x&quot;<br><b>y</b>'); assert.equal(S.rich('one *other* house, 2 * 3 * 4'), 'one <i>other</i> house, 2 * 3 * 4');
  for (const n of ['row', 'col', 'grid', 'panel', 'text', 'title', 'page', 'button', 'choice', 'score', 'meter', 'seat', 'table', 'rank', 'card', 'die', 'token', 'zone', 'art', 'stepper', 'field', 'gauge']) assert.ok(S.parts().includes(n), n);
});
test('table layouts: picking, a second tap, a pop-up and the menu, on a real page (OMG Babies!)', { skip }, async () => {
  const p = await page('omg-babies', {}); const has = re => !!button(p, re);
  try {
    tap(p, button(p, /Start the day/)); await later(60); assert.ok(p.d.querySelector('.is-table .t-zone[data-zone=home] .t-card'));
    const bar = p.d.querySelector('.is-table .t-bar');
    tap(p, button(p, /Daycare/)); const go = () => button(p, /^Do it/); assert.ok(go().disabled, 'nothing picked yet');
    tap(p, p.d.querySelector('.t-zone[data-zone=home] .t-card')); assert.ok(p.d.querySelector('.t-card.picked')); assert.ok(!go().disabled);
    tap(p, button(p, /^Cancel/)); tap(p, button(p, /Daycare/)); assert.ok(go().disabled, 'cancelled: nothing is picked');
    tap(p, p.d.querySelector('.t-zone[data-zone=home] .t-card')); tap(p, go()); assert.ok(p.d.querySelector('.t-card.down'), 'the baby is at daycare');
    assert.equal(p.d.querySelector('.is-table .t-bar'), bar, 'what stays on the screen keeps its element');
    tap(p, p.d.querySelector('[aria-label=Menu]')); tap(p, button(p, /^New game/)); assert.ok(has(/^Tap again to abandon/)); tap(p, button(p, /^Back to/)); assert.ok(!p.d.querySelector('.t-shade'));
    tap(p, p.d.querySelector('[aria-label=Menu]')); assert.ok(has(/^New game/), 'the first tap is forgotten'); assert.ok(has(/^Game log/), 'the engine\'s rows are in the one menu');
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
  try { tap(p, button(p, /Wizard Darts/)); await later(5); assert.ok(button(p, /^‹ Games/), 'the first button says Games now'); } finally { p.close(); }
});
test('table layouts: dice tumble before what they bring is told, and the computer moves by itself after it (Mini Roll & Writes)', { skip }, async () => {
  const p = await page('mini-roll-writes', {}), g = () => JSON.parse(p.w.localStorage.getItem('tl2-mini-roll-writes-game')).state.g, told = () => p.d.querySelector('.result');
  try {
    tap(p, button(p, /Target Practice/)); tap(p, button(p, /^Play!/)); await later(60); tap(p, button(p, /^OK$/));
    for (let k = 0; k < 40 && !(g().turn === 0 && g().phase === 'roll' && !told()); k++) { if (told()) tap(p, told()); await later(200); }          // (the computer may have begun)
    tap(p, p.d.querySelector('.t-die[data-n]')); assert.equal(p.d.querySelectorAll('.t-die.tumble').length, 2); assert.ok(!button(p, /^End turn/), 'nothing to touch while they tumble');
    await later(900); assert.ok(!p.d.querySelector('.t-die.tumble')); const end = button(p, /^End turn/);
    if (end) tap(p, end); else tap(p, p.d.querySelector('.t-card.glow')); assert.ok(told()); assert.equal(g().turn, 1);
    await later(800); assert.equal(g().phase, 'roll', 'the computer waits for the tap'); tap(p, told()); await later(800); assert.notEqual(g().phase, 'roll');
    assert.deepEqual(p.errors, []);
  } finally { p.close(); }
});
