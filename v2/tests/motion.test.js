// TL.motion: pieces that moved glide, new ones fly in from where they came from (in a simulated browser).
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
let JSDOM; try { ({ JSDOM } = require(path.join(process.env.TL_NODE_DEPS || '/nonexistent', 'node_modules/jsdom'))); } catch (e) { JSDOM = null; }
test('motion: a new piece flies in from its source and is marked; a piece that stayed put is left alone', { skip: !JSDOM && 'jsdom is not available' }, async () => {
  const dom = new JSDOM('<div id="r"><div data-key="a"></div><div id="deck"></div></div>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window; w.eval(fs.readFileSync(path.join(__dirname, '../engine/motion.js'), 'utf8'));
  const R = w.document.getElementById('r'), seen = [];
  w.HTMLElement.prototype.animate = function (frames, o) { seen.push({ key: this.dataset.key, frames, o }); return { finished: Promise.resolve() }; };
  let pos = { a: [0, 0], deck: [100, 50], b: [10, 0] };
  w.HTMLElement.prototype.getBoundingClientRect = function () { const k = this.dataset.key || this.id, p = pos[k] || [0, 0]; return { left: p[0], top: p[1], width: 20, height: 30 }; };
  const before = w.TL.motion.snap(R);
  R.innerHTML = '<div data-key="a"></div><div data-key="b"></div><div id="deck"></div>';
  const moved = await w.TL.motion.play(R, before, { from: el => (el.dataset.key === 'b' ? R.querySelector('#deck') : null) });
  assert.deepEqual(moved.map(e => e.dataset.key), ['b']);
  assert.equal(seen.length, 1); assert.match(seen[0].frames[0].transform, /translate\(90px, 50px\)/);
  assert.ok(R.querySelector('[data-key=b]').classList.contains('tl-moved'));
  w.close();
});

test('say: a reaction pops up, takes no taps, is replaced by a newer one and fades away by itself', { skip: !JSDOM && 'jsdom is not available' }, async () => {
  const dom = new JSDOM('<div id="r"></div>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window; w.eval(fs.readFileSync(path.join(__dirname, '../engine/say.js'), 'utf8'));
  const R = w.document.getElementById('r');
  w.TL.say(R, 'Har! Mine, all mine!', { who: 'Captain Barnaby Gull', face: '🐦', ms: 30 });
  w.TL.say(R, 'Lucky dig, matey.', { who: 'Captain Barnaby Gull', ms: 30 });
  assert.equal(R.querySelectorAll('.tl-say').length, 1); assert.match(R.textContent, /Lucky dig/);
  assert.match(w.document.getElementById('tl-say-css').textContent, /pointer-events:none/);
  await new Promise(r => setTimeout(r, 600));
  assert.equal(R.querySelectorAll('.tl-say').length, 0, 'gone without a tap');
  w.close();
});
