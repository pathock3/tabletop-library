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

test('say: it comes out of the face on the table, without a second face or a name; without one, the small picture; under a pop-up, nothing', { skip: !JSDOM && 'jsdom is not available' }, async () => {
  const dom = new JSDOM('<div id="r"><button class="t-button bank">Bank</button><button class="t-who"><span class="t-portrait">F</span></button></div>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window, d = w.document, R = d.getElementById('r'), face = d.querySelector('.t-portrait'); w.eval(fs.readFileSync(path.join(__dirname, '../engine/say.js'), 'utf8'));
  const box = (e, l, t, wd, h) => { e.getBoundingClientRect = () => ({ left: l, top: t, width: wd, height: h, right: l + wd, bottom: t + h }); };
  box(R, 0, 0, 800, 600); box(face, 300, 200, 50, 50); box(d.querySelector('.bank'), 360, 150, 400, 150); face.closest('.t-who').getBoundingClientRect = face.getBoundingClientRect;
  Object.defineProperty(w.HTMLElement.prototype, 'offsetWidth', { get() { return Math.min(260, parseFloat(this.style.maxWidth) || 260); } }); Object.defineProperty(w.HTMLElement.prototype, 'offsetHeight', { get() { return 50; } });
  const o = { who: 'Ruby', from: () => d.querySelector('.t-portrait'), pic: () => face, must: false, ms: 60 }, e = w.TL.say(R, 'One more\u2026', o);
  assert.ok(e.classList.contains('from')); assert.equal(e.querySelector('.f'), null, 'no second face'); assert.ok(e.querySelector('.v').textContent.includes('Ruby'), 'the name only for screen readers');
  assert.notEqual(e.dataset.side, 'right', 'the button is there'); const x = parseFloat(e.style.left), y = parseFloat(e.style.top), side = e.dataset.side;
  assert.ok(side === 'left' ? Math.abs(x + 260 - 289) < 1 : side === 'below' ? y === 261 : y === 139, 'right beside the face: ' + side);
  await new Promise(r => setTimeout(r, 500)); assert.equal(R.querySelector('.tl-say'), null, 'gone by itself');
  face.remove(); assert.ok(w.TL.say(R, 'Well played.', Object.assign({}, o, { must: true })).querySelector('.f'), 'no face on the screen: the small picture');
  const shade = d.createElement('div'); shade.className = 't-shade'; R.append(face, shade); d.elementFromPoint = () => shade; assert.equal(w.TL.say(R, 'Psst', o), null); w.close();
});
