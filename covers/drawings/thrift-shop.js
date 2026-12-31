const { S, g, at, p, st, cover, glyphs, arch, pinch, swell, slope, rng, rad, r1, INK } = require('./kit.js');
const T = 'Thrift Shop';
const awning = (c, y, h) => { let s = ''; for (let i = 0; i < 9; i++) s += p(`M${-10 + i * 36} 0H${26 + i * 36}V${y}A18 ${h} 0 0 1 ${-10 + i * 36} ${y}Z`, i % 2 ? '#fff3d6' : '#e2574c', `stroke="${INK}" stroke-width="3.500"`); return s + p(`M-10 0H310V8H-10Z`, '#000', 'opacity=".2"'); };
const tee = (c, col, d, more = '') => c.ink('M-14 -30C-6 -22 6 -22 14 -30L34 -20L28 0L18 -4V32H-18V-4L-28 0L-34 -20Z', col, p('M8 -30H36V34H8C14 16 14 -10 8 -30Z', d, 'opacity=".55"') + more, 3.500);
const sock = (c, col, st1, k = 1) => c.ink('M-9 -30H9V6C9 14 26 14 28 22C28 30 8 32 -2 28C-8 24 -9 18 -9 8Z', col, p('M-12 -22H12V-15H-12ZM-12 -8H12V-1H-12Z', st1), 3.5);
const tag = (c, x, y, rot, t = '$2') => at(x, y, rot, c.ink('M-14 -9H10L18 0L10 9H-14Z', '#fff3d6', '', 3) + p(S.el(11, 0, 2.5), INK) + p(glyphs({ t, f: 'lilita-one', size: 14, x: -3, y: 5 }), '#d6394a'));
// found something
const box = cover('tsA', T, c => {
  const pile = [[24, 352, -14, '#ffbf2e', '#c97a12'], [276, 352, 12, '#f27ab5', '#b03a78'], [66, 338, 22, '#6b8cf0', '#33479f'], [236, 336, -20, '#8fd45a', '#4a8a28'], [104, 322, -8, '#f0604a', '#a3281e'], [196, 322, 14, '#b07af0', '#6638a8'], [150, 330, 4, '#ffd8a0', '#c9975a'], [40, 316, 30, '#f7f0e0', '#c9b98f'], [262, 312, -30, '#4fc7c0', '#1f7f7a'], [120, 356, 12, '#4fc7c0', '#1f7f7a'], [186, 358, -10, '#ff9a4a', '#b85a14']];
  const R = rng(8), pat = i => i % 4 === 1 ? p([...Array(9)].map((_, k) => S.el(-22 + (k % 3) * 20, -14 + Math.floor(k / 3) * 17, 4)).join(''), '#fff', 'opacity=".85"') : i % 4 === 2 ? p('M-40 -12H40V-5H-40ZM-40 4H40V11H-40ZM-40 20H40V27H-40Z', '#fff', 'opacity=".8"') : i % 4 === 3 ? p(S.star(0, 6, 12), '#fff', 'opacity=".9"') : '';
  return c.bg(c.radU([[0, '#8ff0e0'], [.4, '#2fa89c'], [1, '#0d4a4c']], 150, 230, 240)) + c.rays(150, 268, 22, 340, '#eafff4', .17, 4)
    + c.frame('#ffe9b0')
    // legs in the air
    + p(S.el(150, 330, 160, 60), '#0a3336', 'opacity=".5"')
    + c.merge([{ d: 'M122 330C118 290 106 262 92 232', w: 34, f: '#6a4ab8' }, { d: 'M172 330C176 294 196 276 206 246', w: 34, f: '#6a4ab8' }], 5) + st('M112 322C108 288 96 260 84 236M184 324C190 296 206 278 216 252', '#a98af0', 5)
    + c.merge([{ d: 'M92 232L78 198', w: 25, f: '#ffbf2e' }], 5) + st('M80 224L98 217M75 209L92 202', '#e2574c', 7) + c.merge([{ d: 'M206 246L222 210', w: 25, f: '#f27ab5' }], 5) + p(S.el(210, 236, 3.500) + S.el(221, 226, 3.500) + S.el(217, 214, 3.500) + S.el(206, 226, 0.1), '#fff')
    // one boot, one high heel
    + at(74, 188, -26, c.ink('M-15 14V-4C-15 -12 -20 -18 -28 -22C-42 -28 -44 -42 -30 -44C-16 -46 8 -42 14 -34C18 -28 16 0 15 14Z', '#8a4a22', p('M4 -44H18V16H6C10 -4 12 -26 4 -44Z', '#4a2410', 'opacity=".6"') + p('M-46 -48L16 -46V-38L-44 -40Z', '#2b1a12') + st('M-8 -6H8M-9 2H8', '#ffd98a', 3), 5))
    + g('translate(226 200) rotate(26) scale(-1 1)', c.ink('M-15 14V-4C-15 -12 -20 -18 -28 -22C-42 -28 -44 -42 -30 -44C-16 -46 8 -42 14 -34C18 -28 16 0 15 14Z', '#e2304a', p('M4 -44H18V16H6C10 -4 12 -26 4 -44Z', '#8f1428', 'opacity=".6"') + p('M-46 -48L16 -46V-36L-44 -38Z', '#fff') + st('M-22 -30L-14 -24M-12 -34L-4 -28', '#fff', 3.5) + p(S.star(3, -12, 8), '#ffd45e'), 5))
    // the pile
    + pile.map((q, i) => at(q[0], q[1], q[2], tee(c, q[3], q[4], pat(i)), 1.15)).join('')
    // things that are leaving the pile
    + at(150, 160, -16, sock(c, '#8fd45a', '#fff')) + at(258, 160, 20, c.ink('M-24 6C-24 -22 24 -22 24 6Z', '#6b8cf0', p('M6 -16C20 -12 24 -4 24 6H10Z', '#33479f'), 3.5) + c.ink('M-24 6H40C40 14 20 14 -24 13Z', '#33479f', '', 3.500) + c.ink(S.el(0, -16, 4), '#ffd23c', '', 3))
    + at(150, 226, 10, tee(c, '#ff9a4a', '#b85a14', p(S.star(0, 6, 12), '#fff3d6')), .8) + at(146, 278, -12, '') + at(30, 246, 14, c.merge([{ d: S.el(-12, 0, 11, 9), f: '#ff7fb2' }, { d: S.el(12, 0, 11, 9), f: '#ff7fb2' }], 4) + p(S.el(-12, 0, 6.500, 5) + S.el(12, 0, 6.500, 5), '#3a1530') + st('M-22 -3L-30 -8M22 -3L30 -8', INK, 4)) + tag(c, 272, 230, -18, '$3') + tag(c, 60, 286, 16, '$1')
    + c.sparks([[112, 184, 6], [190, 178, 6], [36, 214, 5], [272, 264, 5]], '#fff')
    + awning(c, 24, 14)
    + c.title([{ t: 'Thrift', f: 'pacifico', size: 49, x: 88, y: 90, fill: c.lin('#fffbe8', '#ffd45e') }, { t: 'Shop', f: 'pacifico', size: 49, x: 217, y: 100, fill: c.lin('#fffbe8', '#ffd45e') }], { ink: '#0b2f33', ow: 11, dy: 5 });
});
module.exports = box;
