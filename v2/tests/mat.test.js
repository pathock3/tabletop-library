// The mat that rolls out over the table (engine/mat.js): the picture stands still while more of it shows, and the roll stays at its edge.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('vm');
const { read, loadToolkit } = require('./helpers');
const TL = loadToolkit(); vm.runInThisContext(read('v2/engine/mat.js'), { filename: 'v2/engine/mat.js' });
const X = k => +/translateX\((-?\d+)px\)/.exec(k.transform)[1];

test('rolls out from what is on screen: the window and the picture move against each other, the roll with the edge', () => {
  const m = TL.mat({ w: 1000, h: 300, key: 'm', from: 200, to: 700, roll: 100 }), [sheet, roll] = m.parts(['land'], { ms: 900, delay: 100 }), pic = sheet.kids[0];
  assert.deepEqual([sheet.key, pic.key, roll.key], ['m', 'm-in', 'm-roll']); assert.deepEqual(pic.kids, ['land']);
  for (const i of [0, 1]) { const edge = [200, 700][i]; assert.equal(X(sheet.enter.keys[i]) + X(pic.enter.keys[i]), 0, 'the picture stands still'); assert.equal(1000 + X(sheet.enter.keys[i]), edge); assert.equal(X(roll.enter.keys[i]) + 50, edge); }
  assert.ok([sheet, pic, roll].every(p => p.enter.ms === 900 && p.enter.delay === 100 && p.enter.ease === sheet.enter.ease)); assert.equal(m.parts([])[0].enter, undefined, 'or it just lies there');
});
test('rolls up again until even the roll is off the screen, and says when a place is free to be used', () => {
  const m = TL.mat({ w: 1000, h: 300, key: 'm', from: 200, to: 5000, roll: 100 }), up = m.up(600, 50); assert.deepEqual(up.map(a => a.on), ['m', 'm-in', 'm-roll']);
  const [s, p, r] = up.map(a => a.moves[0].keys); assert.equal(X(s[0]), 0, 'never past its end'); assert.equal(X(s[1]) + X(p[1]), 0); assert.equal(1000 + X(s[1]), 100); assert.equal(X(r[2]) + 50, 100);
  assert.ok(m.at(200, 900, 100) < m.at(600, 900, 100) && m.at(600, 900, 100) < m.at(1000, 900, 100) && m.at(1000, 900, 100) <= 1000);
});
