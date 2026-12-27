// The page as tall as the screen when iOS lays it out short (engine/full.js)
const test = require('node:test'), assert = require('node:assert'); require('../engine/full.js');
test('full: short by a status bar, both ways up; a window, a tab and a right page are left alone', () => {
  const h = globalThis.TL.full.height, pad = { sw: 820, sh: 1180, top: 24 };
  assert.equal(h({ w: 820, h: 1156, ...pad }), 1180); assert.equal(h({ w: 1180, h: 796, ...pad }), 820);
  assert.equal(h({ w: 1180, h: 820, ...pad }), 0); assert.equal(h({ w: 590, h: 796, ...pad }), 0); assert.equal(h({ w: 1180, h: 600, ...pad }), 0); assert.equal(h({ w: 1180, h: 796, sw: 820, sh: 1180, top: 0 }), 0);
});
