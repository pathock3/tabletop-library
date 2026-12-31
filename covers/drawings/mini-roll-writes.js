const { S, g, at, p, st, cover, glyphs, arch, INK } = require('./kit.js');
const T = 'Mini Roll & Writes';
const pen = (d, col = '#3b3560', w = 3.2) => st(d, col, w);
const FL = 'M1-24C8-14 18-8 16 8C15 18 7 24 0 24C-10 24-17 16-15 4C-13-4-9-6-7-13C-3-11-1-8-1-6C3-11 3-17 1-24Z';
const red = '#e0394a', blue = '#2f5fd0', gr = '#2a9d5c', or = '#f08a1f', pu = '#7a3fd0';
// a ten-sided die, as Wizard Darts throws it: a kite in front, two at its sides
const d10 = (c, x, y, r, rot, n, col = ['#a88bff', '#7a55ee', '#4a2bb8', '#35208c']) => at(x, y, rot, p(S.el(4, r * .95, r * .8, r * .2), '#0a0530', 'opacity=".4"') + c.ink(S.poly([[0, -r], [r * .95, -r * .22], [r * .95, r * .24], [0, r], [-r * .95, r * .24], [-r * .95, -r * .22]]), col[1], p(S.poly([[0, -r], [r * .95, -r * .22], [r * .95, r * .24], [r * .56, r * .16]]), col[2]) + p(S.poly([[0, -r], [-r * .95, -r * .22], [-r * .95, r * .24], [-r * .56, r * .16]]), col[0]) + p(S.poly([[0, r], [r * .95, r * .24], [r * .56, r * .16], [0, r * .46]]), col[3]) + p(S.poly([[0, r], [-r * .95, r * .24], [-r * .56, r * .16], [0, r * .46]]), col[2]) + st(S.poly([[0, -r], [r * .56, r * .16], [0, r * .46], [-r * .56, r * .16]]) + S.line([[r * .56, r * .16], [r * .95, r * .24]]) + S.line([[-r * .56, r * .16], [-r * .95, r * .24]]) + S.line([[0, r * .46], [0, r]]), INK, 2.4) + p(glyphs({ t: String(n), f: 'lilita-one', size: r * .66, x: 0, y: r * .16 }), '#fff'), 4));
const pencil = (c, x, y, rot, k = 1) => at(x, y, rot, p(S.rr(-62, -4, 150, 22, 5), '#0a0530', 'opacity=".35"') + c.ink('M-60 0L-34 -12V12Z', '#ffdcae', p('M-60 0L-50 -4.500V4.500Z', INK) + p('M-60 0L-34 12V4Z', '#d9a066'), 4) + c.ink('M-34 -12H70V12H-34Z', '#ffc93c', p('M-34 -12H70V-5H-34Z', '#ffe89a') + p('M-34 5H70V12H-34Z', '#d9901c'), 4) + c.ink('M70 -12H84V12H70Z', '#c8d0e0', st('M75 -12V12M80 -12V12', '#7d88a8', 2), 4) + c.ink('M84 -12H94A7 7 0 0 1 100 -5V5A7 7 0 0 1 94 12H84Z', '#f27a9a', '', 4), k);
// the sheet comes to life when the dice land on it
const box = cover('mrC', T, c => {
  const legs = (d, col) => pen(d, col, 3.6), eyes = (x, y, k = 1, col = INK) => p(S.el(x - 7 * k, y, 5 * k, 6 * k) + S.el(x + 7 * k, y, 5 * k, 6 * k), '#fff') + pen(S.el(x - 7 * k, y, 5 * k, 6 * k) + S.el(x + 7 * k, y, 5 * k, 6 * k), col, 2.4) + p(S.el(x - 6 * k, y + 1.5, 2.4 * k) + S.el(x + 8 * k, y + 1.5, 2.4 * k), INK);
  return c.bg(c.radU([[0, '#6a48e0'], [.6, '#38209a'], [1, '#160c48']], 150, 200, 250)) + c.sparks([[20, 28, 6], [282, 44, 5], [16, 300, 6], [286, 210, 6]]) + c.frame('#ffd45e')
    + g('rotate(-5 150 190)', p(S.rr(27, 22, 252, 352, 6), '#0a0530', 'opacity=".5"') + c.ink(S.rr(20, 16, 254, 350, 6), '#e6dcc4', '', 4) + c.ink(S.rr(20, 11, 254, 350, 6), '#fffaf0', p([...Array(17)].map((_, i) => `M20 ${46 + i * 19}h254v1.500h-254Z`).join(''), '#a9c4f0') + p('M52 11h2v350h-2Z', '#f29aa5') + p([...Array(12)].map((_, i) => S.el(34, 34 + i * 28, 5)).join(''), '#c9b99a'), 4)
      // a target that got hit
      + at(104, 178, -6, legs('M-14 32L-20 48M14 32L18 48M-32 4L-46 -8M32 4L44 14', red) + p(S.el(0, 0, 34), '#ffd3d3') + pen(S.el(0, 0, 34), red, 4.5) + pen(S.el(0, 0, 23), red, 4) + eyes(0, -8, 1.1, red) + pen('M-10 9Q0 18 10 9', red, 3.6) + pen('M14 -22L44 -54M44 -54L55 -55M44 -54L45 -65', '#3b3560', 4))
      // a crystal ball that sees something
      + at(212, 176, 5, p(S.el(0, -4, 33), '#cfe2ff') + pen(S.el(0, -4, 33), blue, 4.5) + pen('M-22 22L-29 38H29L22 22', blue, 4.5) + pen('M-20 -14A20 20 0 0 1 -4 -27', blue, 3.6) + eyes(0, -6, 1.15, blue) + pen(S.el(0, 12, 4, 5), blue, 3.4) + pen(S.spark(38, -34, 9), blue, 2.6))
      // somebody is lying
      + at(98, 268, 4, p(S.el(0, 0, 29), '#ffe6bd') + pen(S.el(0, 0, 29), or, 4.5) + p(S.el(-9, -8, 3.4) + S.el(9, -8, 3.4), or) + pen('M4 0L58 5L4 11', or, 4) + pen('M-14 15Q-2 22 9 17', or, 4) + pen('M-17 -17L-5 -15M4 -14L16 -18', or, 3.4))
      + at(120, 330, -4, p(FL, '#ffd98a') + pen(FL, pu, 4) + eyes(0, 4, .72, pu) + pen('M-5 14Q0 18 5 14', pu, 3), 1.15)
      // knocked out, one by one
      + at(222, 262, 3, [...Array(6)].map((_, i) => pen(S.rr(-42 + (i % 3) * 29, -26 + (i > 2 ? 29 : 0), 25, 25, 4), gr, 3.4) + p(glyphs({ t: String(i + 1), f: 'caveat-brush', size: 23, x: -29.500 + (i % 3) * 29, y: -6 + (i > 2 ? 29 : 0) }), gr) + ([1, 3, 5].includes(i) ? pen(`M${-40 + (i % 3) * 29} ${-24 + (i > 2 ? 29 : 0)}l21 21m0 -21l-21 21`, red, 4) : '')).join(''))
      + c.title([{ t: 'Mini Roll', f: 'lilita-one', w: 206, x: 156, y: 72, fill: c.lin('#ffe27a', '#ff9d2e'), warp: arch(5) }, { t: '& Writes', f: 'lilita-one', w: 180, x: 164, y: 121, fill: c.lin('#c9a8ff', '#7a4bf0'), warp: arch(5) }], { ink: '#1f1158', ow: 10, dy: 5 }))
    + pen('M176 352C190 336 196 356 206 340C214 330 220 344 226 334', pu, 3.6) + pencil(c, 268, 300, -50, .96)
    + d10(c, 42, 316, 34, -14, 7) + c.die(190, 330, 23, 12, ['#ffffff', '#dfe3f7', '#b3b9de'], [5, 3, 1]) + pen('M80 300L92 296M78 318L90 320M64 284L70 274', '#fff', 3.4) + pen('M80 300L92 296M78 318L90 320M64 284L70 274', pu, 2.6);
});
module.exports = box;
