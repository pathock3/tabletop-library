const { S, g, at, p, st, cover, arch, pinch, rng, INK } = require('./kit.js');
const T = 'Blockzilla';
const C = { green: ['#9cf09a', '#4fc26b', '#1f7a43'], blue: ['#9ecbff', '#4a93f5', '#1f55b8'], orange: ['#ffc48a', '#f5822f', '#b04d10'], pink: ['#ffb8dd', '#f562ad', '#ad2873'] };
// one block monster: s wide, standing on y = 0
const mon = (c, k, s, eyes, o = {}) => {
  const [l, m, d] = C[k], h = s / 2, u = s / 100, tops = { spikes: [[-26, 26], [0, 38], [26, 26]], ears: [[-34, 24], [34, 24]], horns: [[-32, 26], [-6, 22], [22, 30]], nubs: null }[o.top];
  const eye = (x, y, r, look = [0, 1]) => c.ink(S.el(x * u, y * u, r * u), '#fff', '', 3.6 * Math.min(1, u + .3)) + p(S.el((x + look[0] * r * .28) * u, (y + look[1] * r * .22) * u, r * .5 * u), INK) + p(S.el((x + look[0] * r * .28 - r * .16) * u, (y + look[1] * r * .22 - r * .2) * u, r * .17 * u), '#fff');
  const top = tops ? tops.map(([x, t]) => c.ink(S.poly([[(x - 13) * u, -93 * u], [x * u, (-100 - t) * u], [(x + 13) * u, -93 * u]]), d, p(S.poly([[(x - 13) * u, -93 * u], [x * u, (-100 - t) * u], [(x - 3) * u, -93 * u]]), m), 4)).join('') : [-28, 28].map(x => c.ink(S.el(x * u, -104 * u, 11 * u, 13 * u), m, p(S.el((x - 3) * u, -108 * u, 4 * u), l), 4)).join('');
  const look = o.look || [0, 1], E = { 1: [[0, -58, 23]], 2: [[-20, -60, 18], [20, -60, 18]], 3: [[-27, -56, 14], [0, -70, 16], [27, -56, 14]], 4: [[-15, -76, 11], [15, -76, 11], [-22, -50, 12], [22, -50, 12]] }[eyes];
  const w = o.mouth || 33, teeth = o.open
    ? c.ink(`M${-w * u} ${-32 * u}H${w * u}C${w * u} ${-2 * u} ${-w * u} ${-2 * u} ${-w * u} ${-32 * u}Z`, '#5a1030', p(S.el(0, -7 * u, 16 * u, 8 * u), '#ff6f8e') + p([...Array(5)].map((_, i) => S.poly([[(-w + i * w * .4) * u, -33 * u], [(-w + (i + .5) * w * .4) * u, -20 * u], [(-w + (i + 1) * w * .4) * u, -33 * u]])).join(''), '#fff'), 3.6)
    : c.ink(S.poly([[-w, -26], ...[...Array(5)].flatMap((_, i) => [[-w + (i + .5) * w * .4, -12], [-w + (i + 1) * w * .4, -26]])].map(q => [q[0] * u, q[1] * u])), '#fff', '', s < 60 ? 1.8 : 3.4);
  return (o.arms || '') + top + c.ink(S.rr(-h, -s, s, s, s * .15), m, p(`M${-h} ${-s}H${h}V${-.84 * s}C${.2 * s} ${-.9 * s} ${-.36 * s} ${-.92 * s} ${-.38 * s} ${-.3 * s}V0H${-h}Z`, l, 'opacity=".75"') + p(`M${h} ${-.8 * s}V0H${-h}V${-.09 * s}H${.2 * s}C${.4 * s} ${-.09 * s} ${.38 * s} ${-.5 * s} ${.38 * s} ${-.8 * s}Z`, d, 'opacity=".75"') + (o.spots ? p(S.el(-.36 * s, -.18 * s, .05 * s) + S.el(-.27 * s, -.1 * s, .035 * s) + S.el(.34 * s, -.84 * s, .05 * s), d, 'opacity=".6"') : ''), 4.5) + E.map(e => eye(...e, look)).join('') + teeth;
};
const tower = (c, x, y, w, h, col, lit, seed, sh = '#0b0826') => { const R = rng(seed); let win = ''; for (let a = x + 6; a < x + w - 8; a += 11) for (let b = y + 9; b < y + h - 6; b += 14) if (R() > .42) win += `M${a} ${b}h6v8h-6Z`; return p(`M${x} ${y}h${w}v${h}h${-w}Z`, col) + p(`M${x + w * .72} ${y}h${w * .28}v${h}h${-w * .28}Z`, sh, 'opacity=".35"') + p(win, lit); };
// the city as a board, and the biggest block in town
const box = cover('bzB', T, c => {
  const W = 37, H = 18.5, N = 4, ox = 150, oy = 214, P = (i, j) => [ox + (i - j) * W, oy + (i + j) * H];          // P: the back corner of a cell
  const box = (i, j, n, h, cols, inside = '', m = .1) => { const a = P(i + m, j + m), b = P(i + n - m, j + m), d = P(i + n - m, j + n - m), e = P(i + m, j + n - m), up = q => [q[0], q[1] - h];
    return c.ink(S.poly([up(a), up(b), b, d, e, up(e)]), cols[1], p(S.poly([up(a), up(b), up(d), up(e)]), cols[0]) + p(S.poly([up(b), b, d, up(d)]), cols[2]) + inside + st(S.line([up(e), up(d), up(b)]) + S.line([up(d), d]), INK, 2.5) + st(S.line([[up(e)[0], up(e)[1] + 3], [up(d)[0], up(d)[1] + 3]]), '#fff', 2, 'opacity=".35"'), 4); };
  const side = (i, j, n, h, right, s, m = .1) => { const q = right ? P(i + n - m, j + n - m) : P(i + m, j + n - m), w = (n - 2 * m), M = right ? [W * w / 100, -H * w / 100, 0, w * 37 / 100, q[0], q[1] - h] : [W * w / 100, H * w / 100, 0, w * 37 / 100, q[0], q[1] - h]; return `<g transform="matrix(${M.map(v => Math.round(v * 1000) / 1000).join(' ')})">${s}</g>`; };
  const face = (n, k = 1, look = [0, 0]) => { const e = { 1: [[50, 40, 27]], 2: [[28, 38, 20], [72, 38, 20]], 3: [[22, 44, 16], [50, 25, 17], [78, 44, 16]], 4: [[30, 24, 14], [70, 24, 14], [28, 54, 14], [72, 54, 14]] }[n], y = n === 4 ? 76 : 74;
    return e.map(q => `<path d="${S.el(...q)}" fill="#fff" stroke="${INK}" stroke-width="${6 * k}"/>` + p(S.el(q[0] + look[0] * q[2], q[1] + look[1] * q[2], q[2] * .54), INK) + p(S.el(q[0] + look[0] * q[2] - q[2] * .2, q[1] + look[1] * q[2] - q[2] * .22, q[2] * .18), '#fff')).join('') + `<path d="M16 ${y}L27 ${y + 16} 38 ${y} 50 ${y + 16} 62 ${y} 73 ${y + 16} 84 ${y}Z" fill="#fff" stroke="${INK}" stroke-width="${6 * k}" stroke-linejoin="round"/>`; };
  const col = { G: ['#b4f7ae', '#55cc72', '#23854a'], B: ['#b7dbff', '#4a93f5', '#1f55b8'], O: ['#ffd3a5', '#f5822f', '#b04d10'], P: ['#ffcbe6', '#f562ad', '#a92a70'], b: ['#b3a3f5', '#6a50c8', '#3c2a8c'] }, eyes = { G: 1, B: 3, O: 2, P: 4 };
  const cone = (x, y, w, h, m, d) => c.ink(S.poly([[x - w, y], [x, y - h], [x + w, y]]), m, p(S.poly([[x, y - h], [x + w, y], [x + w * .1, y]]), d), 3.500);
  const mon = (i, j, k, h, look) => { const [x, y] = P(i + .5, j + .5), tops = k === 'O' ? cone(x - 17, y - h + 2, 7, 15, col.O[1], col.O[2]) + cone(x + 17, y - h + 2, 7, 15, col.O[1], col.O[2]) : k === 'P' ? c.ink(S.el(x - 16, y - h - 3, 6, 7), col.P[1], '', 3) + c.ink(S.el(x + 16, y - h - 3, 6, 7), col.P[1], '', 3) : k === 'B' ? cone(x - 14, y - h + 1, 6, 13, col.B[1], col.B[2]) + cone(x + 1, y - h + 1, 6, 17, col.B[1], col.B[2]) + cone(x + 16, y - h + 1, 6, 13, col.B[1], col.B[2]) : ''; return box(i, j, 1, h, col[k]) + tops + side(i, j, 1, h, false, face(eyes[k], 1.4, look)) + side(i, j, 1, h, true, face(eyes[k], 1.4, look)); };
  const win = (n, rows) => { let d = ''; for (let a = 0; a < rows; a++) for (let b = 0; b < n; b++) d += `M${14 + b * 28} ${14 + a * 28}h16v15h-16Z`; return p(d, '#ffe58a'); };
  const house = (i, j, h, rows) => box(i, j, 1, h, col.b, side(i, j, 1, h, false, win(3, rows)) + side(i, j, 1, h, true, win(3, rows)), .14);
  const tree = (i, j) => { const [x, y] = P(i + .5, j + .5); return st(`M${x} ${y + 2}v-10`, INK, 5) + c.ink(S.el(x, y - 17, 12, 13), '#2f9a5c', p(S.el(x - 4, y - 22, 5), '#8be69a'), 3.5); };
  const [bx, by] = P(1, 1), hk = 104;
  const king = [[-42, -5, 26], [0, -28, 24], [42, -5, 26]].map(q => cone(bx + q[0], by - hk + q[1] + 4, 13, q[2] + 6, '#2fa35c', '#187040')).join('');
  const base = [P(-.12, -.12), P(N + .12, -.12), P(N + .12, N + .12), P(-.12, N + .12)], dn = (q, k) => [q[0], q[1] + k];
  return c.bg(c.radU([[0, '#8a6bff'], [.5, '#43299f'], [1, '#180e50']], 150, 210, 230)) + c.rays(150, 210, 22, 330, '#d6c9ff', .12)
    + c.frame('#ffe58a')
    + p(S.poly(base.map(q => dn(q, 26))), '#0a0528', 'opacity=".5"')
    + c.ink(S.poly([base[0], base[1], dn(base[1], 13), dn(base[2], 13), dn(base[3], 13), base[3]]), '#2a1a75', '', 4) + c.ink(S.poly(base), '#7f6ade', st([1, 2, 3].map(i => S.line([P(i, 0), P(i, N)]) + S.line([P(0, i), P(N, i)])).join(''), '#a99bf0', 3), 3)
    + box(0, 0, 2, hk, col.G, '', .05) + king + side(0, 0, 2, hk, false, face(1, .8, [.16, .1]), .05) + side(0, 0, 2, hk, true, face(1, .8, [-.16, .1]), .05)
    + house(0, 2, 50, 2) + house(2, 0, 44, 2) + mon(0, 3, 'B', 34, [.1, -.1]) + mon(3, 0, 'O', 34, [-.1, -.1]) + mon(1, 2, 'G', 30, [0, 0]) + mon(2, 1, 'G', 30, [0, 0]) + tree(2, 2)
    + mon(1, 3, 'B', 34, [.2, -.15]) + house(3, 1, 40, 2) + tree(2, 3) + mon(3, 2, 'P', 34, [-.2, -.15]) + mon(3, 3, 'P', 34, [0, -.2])
    + c.title([{ t: T, f: 'bungee', w: 268, x: 150, y: 60, fill: c.linU([[0, '#fff'], [.5, '#fff3c0'], [.5, '#ffd45e'], [1, '#ff9d2e']], 18, 0, 282, 0), warp: pinch(.45, 60) }], { ink: '#120a3a', ow: 11, dy: 6 });
});
module.exports = box;
