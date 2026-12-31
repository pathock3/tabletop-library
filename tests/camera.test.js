// The camera coming closer to a thing two screens share (camera.js, near), on a page: jsdom lays nothing out, so where things are is written down here.
const test = require('node:test');
const assert = require('node:assert/strict');
const { page, skip, later } = require('./pages');

test('near: both screens go along with the thing they share, so it is in one spot, at one size, on the two of them all the way', { skip }, async () => {
  const p = await page('pokemon-roll'), { d, w } = p, host = d.createElement('div'); d.body.appendChild(host);
  try {
    const part = (screen, on, r) => { const e = d.createElement('div'); e.className = screen; e.innerHTML = `<p class="beside">Words</p><div class="frame"><div data-key="${on}" class="map"></div></div>`; host.appendChild(e); Object.defineProperty(e, 'offsetWidth', { value: 400 }); Object.defineProperty(e, 'offsetHeight', { value: 800 }); return e; };
    const places = { menu: { left: -90, top: 420, width: 900, height: 360 }, table: { left: -700, top: 0, width: 2000, height: 800 } };
    w.Element.prototype.getBoundingClientRect = function () { const s = this.closest('.menu, .table'), r = s && this.classList.contains('map') ? places[s.classList.contains('menu') ? 'menu' : 'table'] : { left: 0, top: 0, width: 400, height: 800 }; return Object.assign({ right: r.left + r.width, bottom: r.top + r.height }, r); };
    const calls = []; w.Element.prototype.animate = function (keys, o) { calls.push({ e: this, keys, o }); return { cancel() {}, finish() {} }; };
    const shift = k => /translate\((-?[\d.e-]+)px, (-?[\d.e-]+)px\) scale\(([\d.e-]+)\)/.exec(k.transform).slice(1).map(Number), at = (r, [x, y, s]) => [r.left * s + x, r.top * s + y, r.width * s], mix = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q);
    for (const [from, to] of [['menu', 'table'], ['table', 'menu']]) {
      host.innerHTML = ''; calls.length = 0; const old = part(from, 'map'), now = part(to, 'map'); w.TL.camera.move(old, now, { how: 'near', on: 'map' }); old.remove(); await later(60);
      const moves = calls.filter(c => c.keys[0].transform), live = moves.find(c => c.e === now), copy = moves.find(c => c.e.classList.contains('tl-cam-copy')); assert.ok(live && copy); assert.equal(live.o.duration, copy.o.duration); assert.equal(live.o.easing, copy.o.easing);
      for (const q of [0, .3, .7, 1]) { const a = at(places[to], mix(...live.keys.map(shift), q)), b = at(places[from], mix(...copy.keys.map(shift), q)); a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < .01, `${from} to ${to}, ${q}: ${a} is ${b}`)); }
      assert.deepEqual(at(places[to], shift(live.keys[0])).map(Math.round), [places[from].left, places[from].top, places[from].width]); assert.deepEqual(shift(live.keys[1]), [0, 0, 1], 'and the new screen ends where it belongs');
      assert.ok(calls.some(c => c.e.closest('.tl-cam-copy') && c.e.classList.contains('beside') && c.keys[1].opacity === 0), 'what stands round it goes'); assert.ok(!old.querySelector('[data-cam-on]'));
    }
    host.innerHTML = ''; calls.length = 0; let lost = 0; const old = part('menu', 'map'), now = part('table', 'other'); w.TL.camera.move(old, now, { how: 'near', on: 'map', dx: 0, dy: 1 }, { lost: () => lost++ }); await later(60);
    assert.equal(lost, 1); assert.match(calls.find(c => c.e === now).keys[0].transform, /translate\(0px, 800px\)/, 'nothing to share: a pan');
  } finally { p.close(); }
});
