// The engine's pixel painter (engine/pixels.js): the same picture every time, shapes with a depth, small drawings.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit } = require('./helpers');
const TL = loadToolkit(); vm.runInThisContext(read('v2/engine/pixels.js'), { filename: 'v2/engine/pixels.js' });

test('blocks, dots and discs; null rubs out; nothing falls off the edge', () => {
  const p = TL.pixels(20, 10); p.rect(-5, 2, 10, 3, '#ff0000'); assert.equal(p.at(0, 2), '#ff0000'); assert.equal(p.at(4, 4), '#ff0000'); assert.equal(p.at(5, 4), null); assert.equal(p.at(0, 1), null);
  p.dot(4, 4, null); assert.equal(p.at(4, 4), null); p.dot(99, 99, '#000000'); assert.equal(p.at(99, 99), null); p.dot(9, 9, '#000000'); assert.equal(p.at(9, 9), '#000000');
  p.disc(12, 5, 3, 2, '#00ff00'); assert.equal(p.at(12, 5), '#00ff00'); assert.equal(p.at(15, 5), '#00ff00'); assert.equal(p.at(15, 7), null);
});
test('a box has an edge; a fade goes from one colour to the next in dots', () => {
  const p = TL.pixels(12, 30); p.box(2, 2, 5, 4, '#ff0000', '#000000'); assert.equal(p.at(2, 2), '#000000'); assert.equal(p.at(6, 5), '#000000'); assert.equal(p.at(3, 3), '#ff0000'); assert.equal(p.at(7, 3), null);
  p.fade(0, 0, 12, 30, ['#111111', '#222222']); const row = y => Array.from({ length: 12 }, (_, x) => p.at(x, y)); assert.ok(row(0).every(c => c === '#111111')); assert.ok(new Set(row(15)).size === 2); assert.ok(row(29).filter(c => c === '#222222').length > 6);
});
test('a shape knows what is inside and how deep; a path has a width; join puts them together', () => {
  const p = TL.pixels(60, 40), s = p.shape([[10, 10], [40, 10], [40, 30], [10, 30]]); assert.ok(s.has(20, 20)); assert.ok(!s.has(5, 20)); assert.ok(!s.has(-1, 0)); assert.equal(s.depth(10, 20), 1); assert.ok(s.depth(25, 20) > 8); assert.ok(s.depth(9, 20) <= 0); assert.ok(s.depth(0, 20) < s.depth(8, 20));
  const l = p.path([[0, 5], [59, 5]], 4); assert.ok(l.has(30, 5) && l.has(30, 7)); assert.ok(!l.has(30, 9)); const j = p.join(s, l); assert.ok(j.has(30, 5) && j.has(20, 20) && !j.has(50, 20));
  p.fill(j, (x, y, d) => (x === 20 ? undefined : d === 1 ? '#111111' : '#222222')); assert.equal(p.at(25, 20), '#222222'); assert.equal(p.at(10, 20), '#111111'); assert.equal(p.at(20, 20), null); p.fill(s, '#333333'); assert.equal(p.at(20, 20), '#333333');
});
test('a rough edge wanders, but always the same way', () => {
  const of = seed => { const p = TL.pixels(80, 60), s = p.shape([[15, 15], [65, 15], [65, 45], [15, 45]], { rough: 6, size: 12, seed }); return s.on.join(''); };
  assert.equal(of(1), of(1)); assert.notEqual(of(1), of(2)); const p = TL.pixels(4, 4); assert.equal(p.chance(3, 4, 5), p.chance(3, 4, 5)); for (let i = 0; i < 200; i++) { const c = p.chance(i, 7), q = p.cloud(i, 9, 13); assert.ok(c >= 0 && c < 1 && q >= 0 && q <= 1); }
});
test('a small drawing in letters, also the other way round; without a page there is no address', () => {
  const p = TL.pixels(10, 4), rows = ['ab.', '..a'], c = { a: '#010101', b: '#020202' }; p.stamp(rows, c, 1, 1); assert.equal(p.at(1, 1), '#010101'); assert.equal(p.at(2, 1), '#020202'); assert.equal(p.at(3, 1), null); assert.equal(p.at(3, 2), '#010101');
  p.stamp(rows, c, 5, 1, true); assert.equal(p.at(7, 1), '#010101'); assert.equal(p.at(5, 2), '#010101'); p.recolour(c => (c === '#010101' ? '#0a0a0a' : c)); assert.equal(p.at(1, 1), '#0a0a0a'); assert.equal(p.at(2, 1), '#020202'); assert.equal(p.at(0, 0), null); assert.equal(p.url(), ''); assert.equal(TL.pixels.can(), false);
});
