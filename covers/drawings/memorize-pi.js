const { S, g, at, p, st, cover, glyphs, arch, pinch, rng, rad, r1, INK } = require('./kit.js');
const T = 'Memorize Pi', DIG = '1415926535897932384626433832795028841971693993751058209749445923', RB = ['#e0283c', '#f5821f', '#fcd01f', '#22994a', '#42d8c4', '#2162e6', '#8436c8', '#ff7fbe', '#8a5a2f', '#aab6c4'];
const num = (n, x, y, size, col, f = 'titan-one') => p(glyphs({ t: String(n), f, size, x, y: y + size * .36 }), col);
const PI = 'M-92 -58C-80 -84 -62 -92 -34 -92H94V-62H56V22C56 42 64 48 78 42L82 64C50 82 22 70 22 34V-62H-16C-14 -14 -20 38 -40 74L-74 62C-54 20 -48 -20 -48 -62C-62 -62 -70 -58 -78 -46Z';
// the long road to digit one hundred
const box = cover('piA', T, c => {
  const Y = [380, 344, 314, 289, 268.5, 251.5, 237.5, 226, 216.5, 208.5, 202], VX = 150, VY = 160, X = (u, y) => VX + u * (y - VY) * .62; let road = '', dg = '';
  for (let i = 0; i < 10; i++) { const a = Y[i], b = Y[i + 1], n = 5; road += p(S.poly([[X(-1, a), a], [X(1, a), a], [X(1, b), b], [X(-1, b), b]]), RB[i]) + p(S.poly([[X(.55, a), a], [X(1, a), a], [X(1, b), b], [X(.55, b), b]]), '#0b0b3a', 'opacity=".16"');
    for (let k = 0; k < n; k++) { if (i > 7) break; const u0 = -1 + 2 * k / n + .035, u1 = -1 + 2 * (k + 1) / n - .035, a1 = a - (a - b) * .1, b1 = b + (a - b) * .1; dg += p(S.poly([[X(u0, a1), a1], [X(u1, a1), a1], [X(u1, b1), b1], [X(u0, b1), b1]]), '#fffaf0', `stroke="${INK}" stroke-width="${r1(2.6 - i * .22)}" stroke-linejoin="round"`); const my = (a + b) / 2, mx = X((u0 + u1) / 2, my), sz = (a - b); dg += g(`translate(${r1(mx)} ${r1(my)}) scale(1.35 1)`, num(DIG[i * n + k], 0, 0, sz * .86, INK)); } }
  const face = c.linU([[0, '#ffffff'], [.55, '#e6e9ff'], [1, '#a9b0ea']], -92, 0, 94, 0);
  return c.bg(c.radU([[0, '#7f7bff'], [.35, '#3b3fc0'], [1, '#0e1048']], 150, 190, 250)) + c.rays(150, 196, 24, 330, '#c9d0ff', .12, 2)
    + [[34, 108, 20, 7], [262, 116, 24, 9], [44, 170, 16, 5], [268, 178, 15, 3], [24, 226, 13, 2], [280, 232, 13, 8]].map(q => g('translate(0 0)', num(q[3], q[0], q[1], q[2], '#ffe45a'), ' opacity=".75"')).join('') + c.sparks([[60, 136, 5], [240, 90, 4], [246, 150, 5], [22, 140, 4], [282, 148, 3]], '#fff')
    + c.frame('#ffd93b')
    + p('M-4 214C60 194 110 200 150 200C190 200 240 194 304 214V380H-4Z', '#1d8a55') + p('M-4 236C40 220 80 226 110 230L20 380H-4ZM304 236C260 220 220 226 190 230L280 380H304Z', '#27a868')
    + at(150, 158, 0, p(PI, '#05062a', 'opacity=".0"'))
    + c.glow(150, 196, 80, '#fff6b0', .95)
    + road + dg + st(S.line([[X(-1, 380), 380], [X(-1, 202), 202]]) + S.line([[X(1, 380), 380], [X(1, 202), 202]]), INK, 4)
    + at(152, 142, 0, [6, 4, 2].map(k => `<path d="${PI}" fill="#5a63c9" stroke="${INK}" stroke-width="7" stroke-linejoin="round" transform="translate(${k} ${k})"/>`).join('') + c.ink(PI, face, p('M-34 -92H94V-80H-34C-60 -80 -76 -72 -84 -56L-92 -58C-80 -84 -62 -92 -34 -92Z', '#fff') + p('M44 -62H56V22C56 42 64 48 78 42L82 64C50 72 40 60 42 34ZM-28 -62H-16C-14 -14 -20 38 -40 74L-54 69C-34 30 -28 -16 -28 -62Z', '#8890dc', 'opacity=".7"'), 5), .98)
    // one small walker
    + at(150, 296, 0, p(S.el(0, 21, 14, 4), '#000', 'opacity=".35"') + st('M-4 8L-6 20M4 8L7 19', INK, 7) + st('M-4 8L-6 18M4 8L7 17', '#2b3078', 3) + c.ink('M-10 10C-11 -8 -6 -14 0 -14C6 -14 11 -8 10 10Z', '#ffd93b', '', 3) + c.ink(S.rr(-7, -9, 14, 14, 4), '#e0283c', '', 2.6) + c.ink(S.el(0, -21, 9, 9), '#6b3f22', '', 3))
    + c.title([{ t: 'MEMORIZE PI', f: 'titan-one', w: 250, x: 150, y: 50, fill: c.linU([[0, '#ff5a6a'], [.2, '#ff9a3c'], [.4, '#ffe14a'], [.6, '#5fdc7a'], [.8, '#5cc8ff'], [1, '#c98aff']], 25, 0, 275, 0) }], { ink: '#0b0c3c', ow: 11, dy: 5 });
});
module.exports = box;
