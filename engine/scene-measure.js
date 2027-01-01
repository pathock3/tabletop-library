/* =====================================================================
   TL SCENE, MEASURED (SPEC 3.5; how to: spec/table-layouts.md): sizes that follow from the page itself, for a layout that works out its own.

     t.measure(key, inside)      where the part with that key stands inside another (inside: that one's key; without it, on the whole table): { x, y, w, h }, its middle and its size,
                                 or null while it is not there. In that part's own measure: a seat that is turned round or drawn smaller counts as it was laid out, and what is moving
                                 as where it belongs. Asked while the table is drawn (in screen, say), the answer is the one of this very drawing: the table is drawn again at once when it changed.
     t.ruler(look)               a strip nobody sees, with that look, to try writing on: { height(kids, width, size), width(kids, size) } in px at a font size, and
                                 largest(kids, { w, h, from, to, step }), the biggest font size at which it fits a box of w by h
     flick: { times, every, args: k => […] }      on a drawing (t.art): when it comes, it flicks past other faces first (the drawing with those args, k from 0), `every` ms each,
                                 then it is itself. Once for each key; t.flicked(key): it has settled
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene;
  // R: the table; find(key): its element; draw(parts): what they look like
  function create(R, { find, draw }) {
    const known = new Map(); let asked = null, strip = null;
    function place(key, inside) {
      const e = find(key), o = inside === undefined ? R : find(inside); if (!e || !o || !e.offsetWidth) return null;
      let x = e.offsetWidth / 2, y = e.offsetHeight / 2, n = e;
      while (n && n !== o) { x += n.offsetLeft; y += n.offsetTop; const p = n.offsetParent; for (let q = n.parentElement; q && q !== p && q !== o; q = q.parentElement) { x -= q.scrollLeft; y -= q.scrollTop; } if (p) { x -= p.scrollLeft; y -= p.scrollTop; if (p !== o) { x += p.clientLeft; y += p.clientTop; } } n = p; }
      const css = root.getComputedStyle(e), exact = (v, n) => { const q = parseFloat(v); return css.boxSizing === 'border-box' && Math.abs(q - n) < 1 ? q : n; };          // (to the fraction of a pixel, where the page says)
      return { x, y, w: exact(css.width, e.offsetWidth), h: exact(css.height, e.offsetHeight) };
    }
    const measure = (key, inside) => { const q = place(key, inside); if (asked) asked.set(key + '\n' + (inside === undefined ? '' : inside), [key, inside, JSON.stringify(q)]); return q; };
    // a drawing in which something was measured: again, as long as an answer is not what it was
    function settled(paint) { for (let n = 0; n < 4; n++) { asked = new Map(); let list; try { paint(); list = [...asked.values()]; } finally { asked = null; } if (!list.some(([k, i, was]) => JSON.stringify(place(k, i)) !== was)) return; } }          // (what goes wrong in paint is told, never swallowed)
    function ruler(look) {
      const on = () => { if (!strip || !strip.isConnected) { strip = R.ownerDocument.createElement('div'); strip.dataset.fx = '1'; strip.setAttribute('aria-hidden', 'true'); R.appendChild(strip); } strip.className = 't-ruler ' + (look || ''); return strip; };
      const once = (k, f) => { if (known.has(k)) return known.get(k); const v = f(); if (known.size > 20000) known.clear(); known.set(k, v); return v; };
      const set = (kids, w, size) => { const e = on(); e.style.cssText = `width:${w};font-size:${size}px;${w === 'auto' ? 'white-space:nowrap' : ''}`; const h = draw(kids); if (e._shows !== h) { e.innerHTML = h; e._shows = h; } return e; };
      const id = kids => (typeof kids === 'string' ? kids : JSON.stringify(kids));
      const height = (kids, w, size) => once(['h', look, id(kids), w, size].join('\n'), () => set(kids, w + 'px', size).scrollHeight);
      const width = (kids, size) => once(['w', look, id(kids), size].join('\n'), () => set(kids, 'auto', size).scrollWidth);
      const largest = (kids, { w, h, from = 10, to = 44, step = .25 }) => once(['l', look, id(kids), w, h, from, to, step].join('\n'), () => {
        let a = Math.round(from / step), b = Math.round(to / step); const ok = n => height(kids, w, n * step) <= h + .5; if (!ok(a)) return a * step;
        while (a < b) { const m = Math.ceil((a + b) / 2); if (ok(m)) a = m; else b = m - 1; } return a * step;
      });
      return { height, width, largest };
    }
    return { measure, settled, ruler };
  }
  // faces that fly past. M: what the table remembers of them; show(part, args): draws it on its element
  function flick(M, n, { still, show, over }) {
    const f = n.flick, now = Date.now(); let q = M.get(n.key);
    if (!q) { q = { from: now, done: !!still }; M.set(n.key, q); if (!still) { const run = () => { const k = Math.floor((Date.now() - q.from) / f.every); if (k >= f.times) { clearInterval(q.timer); q.done = true; over(); } else show(n, f.args(k)); }; q.timer = setInterval(run, f.every); } }
    return q.done ? n.args : [].concat(f.args(Math.floor((now - q.from) / f.every)));
  }
  S.measured = { create, flick, css: '.t-ruler { position: absolute; left: -9999px; top: 0; visibility: hidden; pointer-events: none; }\n' };
})(typeof window !== 'undefined' ? window : globalThis);
