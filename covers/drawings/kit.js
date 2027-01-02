// The kit the box covers are drawn with (docs/box-art.md): shapes, inked and shaded forms, cards, dice, gems, the border and the
// lettering that every cover drawn with it shares. A drawing beside this file returns cover(<prefix>, <title>, c => svg); tools/covers.js
// turns it into covers/<id>.js, which is what the shelf shows. Lettering becomes shapes here, so it looks the same on every device.
// Only drawing needs opentype.js (in TL_NODE_DEPS, spec/testing.md); the site never loads this file or the fonts (all under the Open Font License).
const fs = require('fs'), path = require('path');
const ot = require(path.join(process.env.TL_NODE_DEPS || '/tmp/deps', 'node_modules', 'opentype.js'));
const FONTS = path.join(__dirname, 'fonts'), cache = {};
const font = n => cache[n] || (cache[n] = (b => ot.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)))(fs.readFileSync(path.join(FONTS, n + '.ttf'))));
const r1 = v => Math.round(v * 10) / 10 + 0;
const INK = '#170f1d';
const rad = a => a * Math.PI / 180;
// ---- shapes as path data
const S = {
  rr: (x, y, w, h, r = 6) => (r = r1(r), `M${r1(x + r)} ${r1(y)}h${r1(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${r1(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${r1(-(w - 2 * r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${r1(-(h - 2 * r))}a${r} ${r} 0 0 1 ${r} ${-r}Z`),
  el: (x, y, a, b = a) => `M${r1(x - a)} ${r1(y)}a${r1(a)} ${r1(b)} 0 1 0 ${r1(2 * a)} 0a${r1(a)} ${r1(b)} 0 1 0 ${r1(-2 * a)} 0Z`,
  poly: p => 'M' + p.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L') + 'Z',
  line: p => 'M' + p.map(q => r1(q[0]) + ' ' + r1(q[1])).join('L'),
  hex: (x, y, r, off = 0, sy = 1) => S.poly([...Array(6)].map((_, i) => [x + r * Math.cos(rad(60 * i + off)), y + sy * r * Math.sin(rad(60 * i + off))])),
  star: (x, y, r, q = .45, n = 5, a = -90) => S.poly([...Array(2 * n)].map((_, i) => { const R = i % 2 ? r * q : r, t = rad(a + 180 / n * i); return [x + R * Math.cos(t), y + R * Math.sin(t)]; })),
  spark: (x, y, r) => `M${r1(x)} ${r1(y - r)}Q${r1(x + r * .12)} ${r1(y - r * .12)} ${r1(x + r)} ${r1(y)}Q${r1(x + r * .12)} ${r1(y + r * .12)} ${r1(x)} ${r1(y + r)}Q${r1(x - r * .12)} ${r1(y + r * .12)} ${r1(x - r)} ${r1(y)}Q${r1(x - r * .12)} ${r1(y - r * .12)} ${r1(x)} ${r1(y - r)}Z`,
  // a smooth line through points
  sm: (p, closed = true, k = 1) => {
    const n = p.length, g = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), q = k / 6; d += `C${r1(b[0] + (c[0] - a[0]) * q)} ${r1(b[1] + (c[1] - a[1]) * q)} ${r1(c[0] - (e[0] - b[0]) * q)} ${r1(c[1] - (e[1] - b[1]) * q)} ${r1(c[0])} ${r1(c[1])}`; }
    return d + (closed ? 'Z' : '');
  },
};
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const g = (tr, s, more = '') => `<g transform="${tr}"${more}>${s}</g>`;
const at = (x, y, rot, s, k = 1, ky = k) => g(`translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ''}${k !== 1 || ky !== 1 ? ` scale(${k}${ky !== k ? ' ' + ky : ''})` : ''}`, s);
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more ? ' ' + more : ''}/>`;
const st = (d, stroke, w, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"${/stroke-linecap/.test(more) ? '' : ' stroke-linecap="round"'}${/stroke-linejoin/.test(more) ? '' : ' stroke-linejoin="round"'}${more ? ' ' + more : ''}/>`;

// ---- lettering
const glyphs = (o) => {               // {t, f, size | w, x, y, track, anchor, warp}
  const F = font(o.f), track = o.track || 0;
  const measure = size => { let x = 0; const cs = F.stringToGlyphs(o.t); cs.forEach((c, i) => { x += c.advanceWidth * size / F.unitsPerEm + (i < cs.length - 1 ? track * size / 100 + F.getKerningValue(c, cs[i + 1]) * size / F.unitsPerEm : 0); }); return x; };
  const size = o.size || o.w / measure(1), W = measure(size), x0 = o.anchor === 'start' ? o.x : o.anchor === 'end' ? o.x - W : o.x - W / 2;
  const cmds = []; let x = x0; const cs = F.stringToGlyphs(o.t);
  cs.forEach((c, i) => { const y = o.y + (o.dy ? o.dy(i, cs.length) : 0), k = o.scale ? o.scale(i, cs.length) : 1, rot = o.rot ? o.rot(i, cs.length) : 0, adv = c.advanceWidth * size / F.unitsPerEm; const mid = x + adv / 2, midY = y - size * .35;
    for (const q of c.getPath(x, y, size).commands) { const m = {type: q.type}; for (const s of ['', '1', '2']) if ('x' + s in q) { let a = (q['x' + s] - mid) * k, b = (q['y' + s] - midY) * k; const cr = Math.cos(rad(rot)), sr = Math.sin(rad(rot)); m['x' + s] = mid + a * cr - b * sr; m['y' + s] = midY + a * sr + b * cr; } cmds.push(m); }
    x += adv + track * size / 100 + (i < cs.length - 1 ? F.getKerningValue(c, cs[i + 1]) * size / F.unitsPerEm : 0); });
  let out = cmds;
  if (o.warp) {                        // straight lines are cut in pieces first, so they can bend
    out = []; let cx = 0, cy = 0;
    for (const c of cmds) { if (c.type === 'L' && Math.hypot(c.x - cx, c.y - cy) > 6) { const n = 5; for (let i = 1; i <= n; i++) out.push({ type: 'L', x: cx + (c.x - cx) * i / n, y: cy + (c.y - cy) * i / n }); } else out.push({ ...c }); if ('x' in c) { cx = c.x; cy = c.y; } }
    const u = q => (q - x0) / W;
    for (const c of out) for (const s of ['', '1', '2']) if ('x' + s in c) { const [a, b] = o.warp(c['x' + s], c['y' + s], u(c['x' + s]), (c['y' + s] - o.y) / size); c['x' + s] = a; c['y' + s] = b; }
  }
  return out.map(c => c.type + (c.type === 'Z' ? '' : c.type === 'C' ? [c.x1, c.y1, c.x2, c.y2, c.x, c.y].map(r1).join(' ') : c.type === 'Q' ? [c.x1, c.y1, c.x, c.y].map(r1).join(' ') : r1(c.x) + ' ' + r1(c.y))).join('');
};
const arch = (h, y0) => (x, y, u) => [x, y - h * (1 - (2 * u - 1) ** 2)];          // rises in the middle by h
const swell = (k, yb) => (x, y, u) => [x, yb + (y - yb) * (1 + k * (1 - (2 * u - 1) ** 2))];   // taller in the middle
const pinch = (k, yb) => (x, y, u) => [x, yb + (y - yb) * (1 + k * (2 * u - 1) ** 2)];         // taller at the ends
const slope = k => (x, y, u) => [x, y - k * (u - .5)];

// ---- a table seen from above and in front, and what lies on it
// a table seen from above and in front: (u, v) on the table -> a place in the picture; v goes away from you
const table = ({ x = 150, f = 66, yh = -84, H = 414, k = .176 }) => { const P = (u, v) => { const z = 1 + v * k; return [x + u * f / z, yh + H / z]; }; P.z = v => 1 + v * k; return P; };
// a rounded card lying on it: corners (u0,v0)-(u1,v1), v0 nearest
const lying = (P, u, v, w, h, r = .1, rot = 0) => { const c = Math.cos(rad(rot)), s = Math.sin(rad(rot)), q = (a, b) => { const X = a * c - b * s, Y = a * s + b * c; return P(u + X, v + Y); }, W = w / 2, Hh = h / 2, pts = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= 3; i++) { const a = rad(a0 + i * 30); pts.push(q(sx * (W - r) + r * Math.cos(a), sy * (Hh - r) + r * Math.sin(a))); } return { d: S.poly(pts), q }; };
// lettering lying on the table, its middle at (u, v), as high as h
const wrote = (P, t, u, v, h, col, f, more = '', rot = 0) => { const c = Math.cos(rad(rot)), s = Math.sin(rad(rot)); return p(glyphs({ t: String(t), f, size: 100, x: 0, y: 35, warp: (x, y) => { const a = x / 100 * h, b = -y / 100 * h; return P(u + a * c - b * s, v + a * s + b * c); } }), col, more); };

// (size: a picture of another shape, such as a card's back, which also has to stand on its own)
const cover = (id, label, draw, size) => {
  const [W, H] = size || [300, 380];
  let n = 0; const defs = [], uid = () => id + (n++).toString(36);
  const grad = (stops, tag, attrs) => { const i = uid(); defs.push(`<${tag} id="${i}" ${attrs}>${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('')}</${tag}>`); return `url(#${i})`; };
  const c = {
    S, g, at, p, st, uid, defs,
    lin: (a, b, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => grad(Array.isArray(a) ? a : [[0, a], [1, b]], 'linearGradient', `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`),
    linU: (stops, x1, y1, x2, y2) => grad(stops, 'linearGradient', `gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`),
    rad: (stops, cx = .5, cy = .5, r = .5) => grad(stops, 'radialGradient', `cx="${cx}" cy="${cy}" r="${r}"`),
    radU: (stops, cx, cy, r) => grad(stops, 'radialGradient', `gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"`),
    bg: f => `<rect width="${W}" height="${H}" fill="${f}"/>`,
    glow: (x, y, r, col, o = .8, sy = 1) => { const f = grad([[0, col, o], [.45, col, o * .4], [1, col, 0]], 'radialGradient', 'cx=".5" cy=".5" r=".5"'); return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r1(r * sy)}" fill="${f}"/>`; },
    clip: (d, s, more = '') => { const i = uid(); defs.push(`<clipPath id="${i}"><path d="${d}"${more}/></clipPath>`); return `<g clip-path="url(#${i})">${s}</g>`; },
    // an inked shape: flat fill, shading kept inside it, one outline on top
    ink: (d, fill, inside = '', w = 3.5, col = INK) => { if (!inside) return `<path d="${d}" fill="${fill}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; const i = uid(), j = uid(); defs.push(`<path id="${i}" d="${d}"/><clipPath id="${j}"><use href="#${i}"/></clipPath>`); return `<use href="#${i}" fill="${fill}"/><g clip-path="url(#${j})">${inside}</g><use href="#${i}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`; },
    // several parts under one outline: {d, w, f} is a thick line (finger, arm, tentacle), {d, f} a shape
    merge: (parts, w = 3.5, col = INK) => parts.map(q => q.w ? st(q.d, col, r1(q.w + 2 * w)) : p(q.d, col, `stroke="${col}" stroke-width="${2 * w}" stroke-linejoin="round"`)).join('') + parts.map(q => q.w ? st(q.d, q.f, q.w) : p(q.d, q.f)).join(''),
    rays: (x, y, n, r, col, o = .2, a0 = 0, k = .5) => p([...Array(n)].map((_, i) => { const a = rad(a0 + 360 / n * i), b = a + rad(360 / n * k); return `M${x} ${y}L${r1(x + r * Math.cos(a))} ${r1(y + r * Math.sin(a))} ${r1(x + r * Math.cos(b))} ${r1(y + r * Math.sin(b))}Z`; }).join(''), col, `opacity="${o}"`),
    sparks: (list, col = '#fff6c8') => p(list.map(q => S.spark(...q)).join(''), col),
    // the line every box has, just inside its edge; things may stand in front of it
    frame: (col, o = .85) => `<path d="${S.rr(10, 10, 280, 360, 9)}" fill="none" stroke="${col}" stroke-width="2.5" opacity="${o}"/>`,
    // the lettering every box has: ink all round, a hard edge below, light along the top
    title: (lines, o = {}) => {
      const ink = o.ink || INK, ow = o.ow || 9, dy = o.dy == null ? 5 : o.dy, rim = o.rim, ls = lines.map(l => ({ ...l, id: uid(), d: glyphs(l) }));
      ls.forEach(l => defs.push(`<path id="${l.id}" d="${l.d}"/>`));
      const use = (l, a, tr = '') => `<use href="#${l.id}" ${a}${l.tr || tr ? ` transform="${[tr, l.tr].filter(Boolean).join(' ')}"` : ''}/>`;
      const sw = (w, col) => `fill="${col}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"`;
      const all = (a, tr) => ls.map(l => use(l, a, tr)).join('');
      let s = '';
      if (dy) { for (let k = dy; k > 0; k -= 2.5) s += all(sw(ow + (rim ? 5 : 0), o.edge || ink), `translate(0 ${k})`); }
      if (rim) s += all(sw(ow + 5, rim));
      s += all(sw(ow, ink));
      s += ls.map(l => { const i = uid(); defs.push(`<clipPath id="${i}"><use href="#${l.id}"/></clipPath>`); return g(l.tr || 'translate(0)', `<g clip-path="url(#${i})"><use href="#${l.id}" fill="${l.hi || '#fff'}"/><use href="#${l.id}" fill="${l.fill}" stroke="none" transform="translate(${l.hx || .8} ${l.hy || 2.2})"/></g>`); }).join('');
      return s;
    },
    // a card: x, y is its middle; inside is drawn with 0, 0 as its middle
    card: (x, y, w, h, rot, fill, inside = '', o = {}) => at(x, y, rot, (o.sh === 0 ? '' : p(S.rr(-w / 2 + 3, -h / 2 + 5, w, h, o.r || 7), '#000', 'opacity=".28"')) + c.ink(S.rr(-w / 2, -h / 2, w, h, o.r || 7), fill, inside, o.w || 3)),
    // a die seen from above its corner: s is the length of an edge, f = [top, left, right]
    die: (x, y, s, rot, col, f = [5, 3, 1], o = {}) => {
      const [a, b, e] = Array.isArray(col) ? col : [col, col, col], pip = o.pip || INK, cx = .866, cy = .5, face = (m, n, fill) => { const u = .27, pts = { 1: [[0, 0]], 2: [[-u, -u], [u, u]], 3: [[-u, -u], [0, 0], [u, u]], 4: [[-u, -u], [u, -u], [-u, u], [u, u]], 5: [[-u, -u], [u, -u], [0, 0], [-u, u], [u, u]], 6: [[-u, -u], [u, -u], [-u, 0], [u, 0], [-u, u], [u, u]] }[n] || []; return `<g transform="matrix(${m.map(v => Math.round(v * 1000) / 1000).join(' ')})">${`<path d="${S.rr(-.5 * s, -.5 * s, s, s, r1(s * .13))}" fill="${fill}"/>`}${typeof n === 'string' ? n : p(pts.map(q => S.el(q[0] * s, q[1] * s, s * .1)).join(''), pip)}</g>`; };
      const H = s; const hexp = S.poly([[0, -H], [cx * H, -cy * H], [cx * H, cy * H], [0, H], [-cx * H, cy * H], [-cx * H, -cy * H]]);
      return at(x, y, rot, `<path d="${hexp}" fill="${o.seam || b}" stroke="${o.ink || INK}" stroke-width="${o.w || 7}" stroke-linejoin="round"/><path d="${hexp}" fill="${o.seam || b}" stroke="${o.seam || b}" stroke-width="1.5" stroke-linejoin="round"/>` + face([cx, cy, -cx, cy, 0, -H * .5], f[0], a) + face([cx, cy, 0, 1, -cx * H / 2, H * .25], f[1], b) + face([cx, -cy, 0, 1, cx * H / 2, H * .25], f[2], e));
    },
    // a cut gem from the side: w wide
    gem: (x, y, w, rot, col, w2 = 3) => { const [l, m, dk] = col, h = w * .8, t = h * .3; const o = [[-.5 * w, -h / 2 + t], [-.28 * w, -h / 2], [.28 * w, -h / 2], [.5 * w, -h / 2 + t], [0, h / 2]];
      return at(x, y, rot, c.ink(S.poly(o), m, p(S.poly([o[0], o[1], [-.18 * w, o[0][1]]]), l) + p(S.poly([o[1], o[2], [.18 * w, o[0][1]], [-.18 * w, o[0][1]]]), '#fff', 'opacity=".55"') + p(S.poly([o[0], [-.18 * w, o[0][1]], o[4]]), l, 'opacity=".75"') + p(S.poly([[.18 * w, o[0][1]], o[3], o[4]]), dk) + p(S.poly([o[2], o[3], [.18 * w, o[0][1]]]), dk, 'opacity=".5"'), w2)); },
  };
  const body = draw(c);
  return `<svg viewBox="0 0 ${W} ${H}"${size ? ` xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" preserveAspectRatio="none"` : ''} role="img" aria-label="${label.replace(/&/g, '&amp;')}"><defs>${defs.join('')}</defs>${body}</svg>`;
};
module.exports = { S, g, at, p, st, cover, glyphs, arch, swell, pinch, slope, rng, rad, r1, INK, table, lying, wrote };
