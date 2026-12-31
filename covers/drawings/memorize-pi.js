const { S, g, at, p, st, cover, glyphs, arch, pinch, rng, rad, r1, INK } = require('./kit.js');
const T = 'Memorize Pi', DIG = '1415926535897932384626433832795028841971693993751058209749445923', RB = ['#e0283c', '#f5821f', '#fcd01f', '#22994a', '#42d8c4', '#2162e6', '#8436c8', '#ff7fbe', '#8a5a2f', '#aab6c4'];
const num = (n, x, y, size, col, f = 'titan-one') => p(glyphs({ t: String(n), f, size, x, y: y + size * .36 }), col);
const PI = 'M-92 -58C-80 -84 -62 -92 -34 -92H94V-62H56V22C56 42 64 48 78 42L82 64C50 82 22 70 22 34V-62H-16C-14 -14 -20 38 -40 74L-74 62C-54 20 -48 -20 -48 -62C-62 -62 -70 -58 -78 -46Z';
// the long road to digit one hundred
const box = cover('piA', T, c => {
  // as in the game: the first digits are the top row, and the rows come down towards you
  const N = 8, H = [14, 15, 17, 19, 22, 24, 27, 30], Y = H.reduce((y, h) => y.concat(y[y.length - 1] + h), [212]), VX = 150, X = (u, y) => VX + u * (y - 128) * .535; let road = '', dg = '';
  for (let i = 0; i < N; i++) { const b = Y[i], a = Y[i + 1], n = 5; road += p(S.poly([[X(-1, a), a], [X(1, a), a], [X(1, b), b], [X(-1, b), b]]), RB[i]) + p(S.poly([[X(.55, a), a], [X(1, a), a], [X(1, b), b], [X(.55, b), b]]), '#0b0b3a', 'opacity=".16"');
    for (let k = 0; k < n; k++) { const u0 = -1 + 2 * k / n + .035, u1 = -1 + 2 * (k + 1) / n - .035, a1 = a - (a - b) * .1, b1 = b + (a - b) * .1; dg += p(S.poly([[X(u0, a1), a1], [X(u1, a1), a1], [X(u1, b1), b1], [X(u0, b1), b1]]), '#fffaf0', `stroke="${INK}" stroke-width="${r1(1.2 + i * .2)}" stroke-linejoin="round"`); const my = (a + b) / 2, mx = X((u0 + u1) / 2, my), sz = (a - b); dg += g(`translate(${r1(mx)} ${r1(my)}) scale(1.35 1)`, num(DIG[i * n + k], 0, 0, sz * .86, INK)); } }
  const face = c.linU([[0, '#ffffff'], [.55, '#e6e9ff'], [1, '#a9b0ea']], -92, 0, 94, 0);
  return c.bg(c.radU([[0, '#7f7bff'], [.35, '#3b3fc0'], [1, '#0e1048']], 150, 190, 250)) + c.rays(150, 196, 24, 330, '#c9d0ff', .12, 2)
    + [[34, 108, 20, 7], [262, 116, 24, 9], [44, 170, 16, 5], [268, 178, 15, 3], [24, 226, 13, 2], [280, 232, 13, 8]].map(q => g('translate(0 0)', num(q[3], q[0], q[1], q[2], '#ffe45a'), ' opacity=".75"')).join('') + c.sparks([[60, 136, 5], [240, 90, 4], [246, 150, 5], [22, 140, 4], [282, 148, 3]], '#fff')
    + c.frame('#ffd93b')
    + p('M-4 222C60 202 110 206 150 206C190 206 240 202 304 222V380H-4Z', '#1d8a55') + p('M-4 246C40 232 80 236 104 240L20 380H-4ZM304 246C260 232 220 236 196 240L280 380H304Z', '#27a868')
    + at(150, 158, 0, p(PI, '#05062a', 'opacity=".0"'))
    + c.glow(150, 196, 80, '#fff6b0', .95)
    + road + dg + st(S.line([[X(-1, 380), 380], [X(-1, 212), 212], [X(1, 212), 212], [X(1, 380), 380]]), INK, 4)
    + at(152, 140, 0, [6, 4, 2].map(k => `<path d="${PI}" fill="#5a63c9" stroke="${INK}" stroke-width="7" stroke-linejoin="round" transform="translate(${k} ${k})"/>`).join('') + c.ink(PI, face, p('M-34 -92H94V-80H-34C-60 -80 -76 -72 -84 -56L-92 -58C-80 -84 -62 -92 -34 -92Z', '#fff') + p('M44 -62H56V22C56 42 64 48 78 42L82 64C50 72 40 60 42 34ZM-28 -62H-16C-14 -14 -20 38 -40 74L-54 69C-34 30 -28 -16 -28 -62Z', '#8890dc', 'opacity=".7"'), 5), .87)
    // somebody comes down it, a digit at a time
    + at(150, 300, 0, p(S.el(0, 21, 14, 4), '#000', 'opacity=".35"') + st('M-4 8L-6 20M4 8L7 19', INK, 7) + st('M-4 8L-6 18M4 8L7 17', '#2b3078', 3) + c.ink('M-10 10C-11 -8 -6 -14 0 -14C6 -14 11 -8 10 10Z', '#ffd93b', '', 3) + st('M-5 -12V-1M5 -12V-1', '#e0283c', 2.6) + c.ink(S.el(0, -21, 9.5, 9.5), '#c98a5c', p('M-12 -22C-9 -28 8 -28 12 -21V-34H-12Z', '#4a2a17') + p(S.el(-3.4, -20, 1.3, 1.8) + S.el(3.4, -20, 1.3, 1.8), INK) + st('M-3 -16Q0 -13.5 3 -16', INK, 1.5), 3), .86)
    + c.title([{ t: 'MEMORIZE PI', f: 'titan-one', w: 250, x: 150, y: 50, fill: c.linU([[0, '#ff5a6a'], [.2, '#ff9a3c'], [.4, '#ffe14a'], [.6, '#5fdc7a'], [.8, '#5cc8ff'], [1, '#c98aff']], 25, 0, 275, 0) }], { ink: '#0b0c3c', ow: 11, dy: 5 });
});
module.exports = box;
