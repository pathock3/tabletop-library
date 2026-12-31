/* =====================================================================
   TL PIXELS: a picture made of small square pixels, painted in code: a map, a scene, an old-school background. No image files: the same calls paint
   the same picture everywhere. (Pokémon Roll!'s map of Kanto.)

     const p = TL.pixels(1024, 400)          so many pixels wide and high, all see-through. Colours: '#rrggbb'; null rubs out
       p.dot(x, y, c) · p.at(x, y)           one pixel, and what it is (null: see-through)
       p.rect(x, y, w, h, c)                 a filled block
       p.box(x, y, w, h, c, edge)            a block with an outline one pixel wide
       p.disc(cx, cy, rx, ry, c)             a filled ellipse
       p.fade(x, y, w, h, [c, c, …])         from the first colour at the top to the last at the bottom, mixed in dots: a sky
       p.fill(shape, c)                      every pixel of a shape (below); c may be a function (x, y, depth) => colour (undefined: leave it)
       p.stamp(rows, colours, x, y, flip)    a small drawing: rows of letters, colours: { letter: colour } (a letter without one is see-through)
       p.recolour(f)                         every colour through f(colour) once: a picture made calmer, darker, all in one tint
       p.url()                               the picture as an address for an <image> or a background ('' where there is no page to paint on)

     Shapes: which pixels, and how deep inside they are (a coast, a beach, a wall can be drawn from that).
       p.shape(points, { rough, size, seed })     a closed outline [[x, y], …]; rough: how far its edge wanders, size: how wide the waves of that are
       p.path(points, width)                      a line of that width through the points
       p.join(a, b, …)                            all of them together
       shape.has(x, y) · shape.depth(x, y)        inside: 1 at the edge, 2 …; outside: 0 or less, further away the lower (up to 60)

     TL.pixels.can()               is there a page to paint on? (Ask before a big painting.)
     p.chance(x, y, salt)          0 to 1, always the same for the same place: for scattering things
     p.cloud(x, y, size, salt)     0 to 1, changing softly over about `size` pixels: for patches

   Show it with `image-rendering: pixelated` so that it stays sharp at any size.
   ===================================================================== */
(function (root) {
  'use strict';
  const FAR = 60, num = c => (c == null ? 0 : parseInt(c.slice(1), 16) + 1), hex = n => (n ? '#' + (n - 1).toString(16).padStart(6, '0') : null);
  function canvas(w, h) { const doc = root.document, cv = doc && doc.createElement('canvas'); if (!cv) return null; cv.width = w; cv.height = h; let g = null; try { g = cv.getContext('2d'); } catch (e) { /* a page without drawing */ } return g && g.createImageData ? { cv, g } : null; }
  root.TL.pixels = function (w, h) {
    const px = new Int32Array(w * h), inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h, seen = new Map(), code = c => { let n = seen.get(c); if (n === undefined) seen.set(c, n = num(c)); return n; };
    const chance = (x, y, salt = 0) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt + 1, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const cloud = (x, y, size, salt = 0) => { const fx = x / size, fy = y / size, x0 = Math.floor(fx), y0 = Math.floor(fy), s = q => q * q * (3 - 2 * q), a = s(fx - x0), b = s(fy - y0); return (chance(x0, y0, salt) * (1 - a) + chance(x0 + 1, y0, salt) * a) * (1 - b) + (chance(x0, y0 + 1, salt) * (1 - a) + chance(x0 + 1, y0 + 1, salt) * a) * b; };
    const dot = (x, y, c) => { x |= 0; y |= 0; if (inside(x, y)) px[y * w + x] = code(c); };
    const rect = (x, y, rw, rh, c) => { for (let j = Math.max(0, y | 0); j < Math.min(h, (y | 0) + rh); j++) for (let i = Math.max(0, x | 0); i < Math.min(w, (x | 0) + rw); i++) px[j * w + i] = code(c); };
    const box = (x, y, bw, bh, c, edge) => { rect(x, y, bw, bh, edge); rect((x | 0) + 1, (y | 0) + 1, bw - 2, bh - 2, c); };
    const fade = (x, y, fw, fh, cs) => { for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) { const f = j / fh * (cs.length - 1), k = Math.floor(f), d = [[.12, .62], [.87, .37]][j % 2][i % 2]; dot(x + i, y + j, cs[Math.min(cs.length - 1, k + (f - k > d ? 1 : 0))]); } };
    const disc = (cx, cy, rx, ry, c) => { for (let j = Math.ceil(cy - ry); j <= cy + ry; j++) for (let i = Math.ceil(cx - rx); i <= cx + rx; i++) if (((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1) dot(i, j, c); };
    // a shape from its pixels: how far each one is from the edge, found in two sweeps (straight steps count 3, slanting ones 4)
    function made(on) {
      const sweep = want => { const d = new Uint8Array(w * h), top = FAR * 3; for (let i = 0; i < d.length; i++) d[i] = !!on[i] === want ? top : 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!d[i]) continue; let v = d[i]; if (x) v = Math.min(v, d[i - 1] + 3); if (y) { v = Math.min(v, d[i - w] + 3); if (x) v = Math.min(v, d[i - w - 1] + 4); if (x < w - 1) v = Math.min(v, d[i - w + 1] + 4); } d[i] = v; }
        for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!d[i]) continue; let v = d[i]; if (x < w - 1) v = Math.min(v, d[i + 1] + 3); if (y < h - 1) { v = Math.min(v, d[i + w] + 3); if (x < w - 1) v = Math.min(v, d[i + w + 1] + 4); if (x) v = Math.min(v, d[i + w - 1] + 4); } d[i] = v; }
        return d; };
      let ins = null, out = null;
      return { on, has: (x, y) => inside(x | 0, y | 0) && !!on[(y | 0) * w + (x | 0)], depth(x, y) { x = Math.max(0, Math.min(w - 1, x | 0)); y = Math.max(0, Math.min(h - 1, y | 0)); const i = y * w + x; if (on[i]) return Math.ceil((ins = ins || sweep(true))[i] / 3); return 1 - Math.ceil((out = out || sweep(false))[i] / 3); } };
    }
    function shape(points, { rough = 0, size = 24, seed = 0 } = {}) {
      const on = new Uint8Array(w * h), n = points.length, xs = points.map(p => p[0]), ys = points.map(p => p[1]), x0 = Math.max(0, Math.floor(Math.min(...xs) - rough)), x1 = Math.min(w - 1, Math.max(...xs) + rough), y0 = Math.max(0, Math.floor(Math.min(...ys) - rough)), y1 = Math.min(h - 1, Math.max(...ys) + rough);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = rough ? x + (cloud(x, y, size, seed) - .5) * 2 * rough : x, py = rough ? y + (cloud(x, y, size, seed + 7) - .5) * 2 * rough : y; let odd = false;
        for (let i = 0, j = n - 1; i < n; j = i++) { const [ax, ay] = points[i], [bx, by] = points[j]; if ((ay > py) !== (by > py) && px < (bx - ax) * (py - ay) / (by - ay) + ax) odd = !odd; }
        if (odd) on[y * w + x] = 1;
      }
      return made(on);
    }
    function path(points, width) {
      const on = new Uint8Array(w * h), r = width / 2;
      for (let k = 1; k < points.length; k++) {
        const [ax, ay] = points[k - 1], [bx, by] = points[k], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
        for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)); y <= Math.min(h - 1, Math.max(ay, by) + r); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(w - 1, Math.max(ax, bx) + r); x++) { const q = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)); if ((ax + q * dx - x) ** 2 + (ay + q * dy - y) ** 2 <= r * r) on[y * w + x] = 1; }
      }
      return made(on);
    }
    const join = (...l) => { const on = new Uint8Array(w * h); for (const s of l) for (let i = 0; i < on.length; i++) if (s.on[i]) on[i] = 1; return made(on); };
    function fill(s, c) { const f = typeof c === 'function'; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (s.on[i]) { const q = f ? c(x, y, c.length > 2 ? s.depth(x, y) : 0) : c; if (q !== undefined) px[i] = code(q); } }
    const stamp = (rows, colours, x, y, flip) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (colours[ch]) dot(Math.round(x) + (flip ? row.length - 1 - i : i), Math.round(y) + j, colours[ch]); }));
    const recolour = f => { const to = new Map(); for (let i = 0; i < px.length; i++) if (px[i]) { let c = to.get(px[i]); if (c === undefined) to.set(px[i], c = num(f(hex(px[i])))); px[i] = c; } };
    function url() {
      const c = canvas(w, h); if (!c) return ''; const { cv, g } = c, d = g.createImageData(w, h); for (let i = 0; i < px.length; i++) if (px[i]) { const n = px[i] - 1; d.data[i * 4] = n >> 16; d.data[i * 4 + 1] = n >> 8 & 255; d.data[i * 4 + 2] = n & 255; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); return cv.toDataURL('image/png');
    }
    return { w, h, dot, at: (x, y) => (inside(x, y) ? hex(px[y * w + x]) : null), rect, box, disc, fade, shape, path, join, fill, stamp, recolour, chance, cloud, url };
  };
  root.TL.pixels.can = () => !!canvas(1, 1);
})(typeof globalThis !== 'undefined' ? globalThis : this);
