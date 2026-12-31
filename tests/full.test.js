// The page as tall as the screen when iOS lays it out short (engine/full.js)
const test = require('node:test'), assert = require('node:assert'); require('../engine/full.js');
test('full: short by a status bar, both ways up; a window, a tab and a right page are left alone', () => {
  const h = globalThis.TL.full.height, pad = { sw: 820, sh: 1180, top: 24 };
  assert.equal(h({ w: 820, h: 1156, ...pad }), 1180); assert.equal(h({ w: 1180, h: 796, ...pad }), 820);
  assert.equal(h({ w: 1180, h: 820, ...pad }), 0); assert.equal(h({ w: 590, h: 796, ...pad }), 0); assert.equal(h({ w: 1180, h: 600, ...pad }), 0); assert.equal(h({ w: 1180, h: 796, sw: 820, sh: 1180, top: 0 }), 0);
});
// Patrick, December 27, 2026: "It's shifting between drawing to the bottom of the screen and like a cm above it"
test('full: a page made taller stays so, though iOS then says it is as tall as the screen, and says it short again', () => {
  const on = new Map(), root = globalThis, was = { navigator: Object.getOwnPropertyDescriptor(root, 'navigator') }, style = () => ({}), el = { style: style() }, html = { style: style() };
  const set = (k, v) => { if (!(k in was)) was[k] = Object.getOwnPropertyDescriptor(root, k); Object.defineProperty(root, k, { value: v, configurable: true, writable: true }); };
  set('navigator', { standalone: true }); set('screen', { width: 820, height: 1180 }); set('innerWidth', 820); set('innerHeight', 1156); let top = 24; set('getComputedStyle', () => ({ paddingTop: top + 'px' }));
  set('document', { documentElement: html, body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) }); set('addEventListener', (k, f) => on.set(k, f)); set('setTimeout', () => 0); set('dispatchEvent', () => {});
  try {
    const says = (w, h, t) => { root.innerWidth = w; root.innerHeight = h; top = t; on.get('resize')(); return [html.style.height, el.style.height]; }, tall = ['1180px', '1180px'];
    root.TL.full.watch(el); assert.equal(html.style.height, '1180px');
    for (let i = 0; i < 3; i++) { assert.deepEqual(says(820, 1180, 24), tall); assert.deepEqual(says(820, 1156, 0), tall); }
    assert.deepEqual(says(1180, 796, 24), ['820px', '820px'], 'turned'); assert.deepEqual(says(590, 796, 24), ['', ''], 'beside another app');
  } finally { for (const k in was) { if (was[k]) Object.defineProperty(root, k, was[k]); else delete root[k]; } }
});
