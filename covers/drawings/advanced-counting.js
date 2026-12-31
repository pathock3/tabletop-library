const { S, p, st, cover, glyphs, rng, rad, r1, table, lying, wrote } = require('./kit.js');
const T = 'Advanced Counting', NUM = '#1d1a14', F = 'abril-fatface';
const cream = c => c.lin('#fffcf0', '#ecdcb0'), indigo = c => c.radU([[0, '#5563d8'], [.7, '#2a3596'], [1, '#1b2368']], -20, -30, 90);
const title = (c, o = {}) => c.title([{ t: 'ADVANCED', f: F, w: 216, x: 150, y: 52, fill: c.lin('#fff6c8', '#eab13c') }, { t: 'COUNTING', f: F, w: 216, x: 150, y: 95, fill: c.lin('#ffe9a0', '#d9962a') }], { ink: '#04190f', ow: 10, dy: 5, ...o });
const felt = c => c.bg(c.radU([[0, '#2f9d68'], [.55, '#14663f'], [1, '#052a18']], 150, 210, 240));
// a game under way: 1 to 7 are up, wherever they happened to lie, and the 7 is just coming over
const box = cover('acC', T, c => {
  const P = table({ f: 69, yh: -96, H: 422, k: .155 }), cr = cream(c), bl = c.lin('#5a68e0', '#28338f'), R = rng(5); let s = '';
  const N = [[0, 5, 0, 4], [1, 0, 0, 6], [0, 2, 7, 0], [3, 0, 0, 0]];          // rows, the farthest first; 0 is still face down
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const n = N[r][k], u = (k - 1.5) * 1.1, v = (3 - r) * 1.47, rot = (R() - .5) * 5, z = P.z(v), sh = p(lying((a, b) => { const q = P(a, b); return [q[0] + 3, q[1] + 5]; }, u, v, 1, 1.32, .1, rot).d, '#02150c', 'opacity=".35"'), q = lying(P, u, v, 1, 1.32, .1, rot);
    if (n === 7) {              // turning over: one long edge up, the number already showing
      const A = rad(38), U = (e, w) => { const [x, y] = P(u + e * Math.cos(A) * .5, v + w * .66); return [x, y - Math.sin(A) * (1 + e) * .5 * 40 / P.z(v + w * .66) - 4]; }, box = (a, b) => S.poly([U(-a, -b), U(a, -b), U(a, b), U(-a, b)]);
      s += p(lying(P, u + .1, v, .95, 1.32, .15, 0).d, '#02150c', 'opacity=".5"') + c.glow(...P(u, v), 62, '#fff0a0', .9) + c.ink(box(1, 1), cr, st(box(.84, .87), '#c9a55a', 1.6), 4) + p(glyphs({ t: '7', f: F, size: 100, x: 0, y: 35, warp: (x, y) => U(x / 100 * 1.7, -y / 100 * 1.3) }), NUM); }
    else if (n) s += sh + c.ink(q.d, cr, st(lying(P, u, v, .86, 1.16, .07, rot).d, '#c9a55a', 1.6), r1(4.4 / z)) + wrote(P, n, u, v, .86, NUM, F, '', rot);
    else s += sh + c.ink(q.d, bl, st(lying(P, u, v, .84, 1.14, .07, rot).d, '#c9b98a', 1.6) + p(S.poly([[0, .27], [.2, 0], [0, -.27], [-.2, 0]].map(a => q.q(a[0], a[1]))), 'none', `stroke="#c9b98a" stroke-width="${r1(2.6 / z)}" stroke-linejoin="round"`), r1(4.4 / z)); }
  return felt(c) + c.rays(150, 170, 22, 360, '#d9ffc0', .09, 3) + c.frame('#f0cf7a') + s + c.sparks([[22, 132, 6], [280, 126, 7], [150, 118, 4], [286, 232, 5], [16, 246, 5]], '#fffbe0') + title(c);
});
module.exports = box;
