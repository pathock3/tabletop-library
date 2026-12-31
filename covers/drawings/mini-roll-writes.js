const { S, g, at, p, st, cover, glyphs, arch, pinch, rng, rad, r1, INK } = require('./kit.js');
const T = 'Mini Roll & Writes';
const target = (r, a = '#e8414c', b = '#fff') => p(S.el(0, 0, r), a) + p(S.el(0, 0, r * .74), b) + p(S.el(0, 0, r * .48), a) + p(S.el(0, 0, r * .2), b);
// everything out of the hat
const box = cover('mrA', T, c => {
  const vio = c.lin('#8a63ff', '#3f22b0');
  const sq = (x, y, s, rot, col, icon) => at(x, y, rot, p(S.rr(-s / 2 + 4, -s / 2 + 6, s, s, s * .2), '#000', 'opacity=".25"') + c.ink(S.rr(-s / 2, -s / 2, s, s, r1(s * .2)), c.lin(col[0], col[1]), p(`M${s / 2} ${-s * .3}V${s / 2}H${-s * .3}C${s * .2} ${s * .42} ${s * .4} ${s * .2} ${s / 2} ${-s * .3}Z`, col[2], 'opacity=".55"') + p(S.rr(-s * .4, -s * .4, s * .34, s * .1, 2), '#fff', 'opacity=".7"'), 4) + icon);
  const d20 = (x, y, r, rot) => { const o = [...Array(6)].map((_, i) => [r * Math.cos(rad(60 * i - 90)), r * Math.sin(rad(60 * i - 90))]), t = [...Array(3)].map((_, i) => [r * .58 * Math.cos(rad(120 * i - 90)), r * .58 * Math.sin(rad(120 * i - 90))]); return at(x, y, rot, c.ink(S.poly(o), '#2fb5a8', p(S.poly([o[0], o[1], t[1], t[0]]), '#1f8f8a') + p(S.poly([o[1], o[2], t[1]]), '#14716f') + p(S.poly([o[2], o[3], t[2], t[1]]), '#0e5a5c') + p(S.poly([o[0], o[5], t[2], t[0]]), '#6fe6d4') + p(S.poly([o[5], o[4], t[2]]), '#48cdbd') + p(S.poly(t), '#a5fbee') + st([t[0], t[1], t[2]].map((q, i) => [0, 1, 2].map(k => { const e = o[(2 * i + k + 5) % 6]; return S.line([q, e]); }).join('')).join('') + S.poly(t), INK, 2.5), 4.5) + p(glyphs({ t: '20', f: 'lilita-one', size: r * .52, x: 0, y: r * .14 }), INK)); };
  const flame = 'M1-17C5-10 12-6 11 4C10 12 5 16 0 16C-7 16-11 11-10 3C-9-3-6-4-5-9C-2-8-1-6-1-4C2-8 2-12 1-17Z';
  return c.bg(c.radU([[0, '#7a55f5'], [.5, '#3c22a5'], [1, '#150b45']], 150, 240, 250)) + c.rays(150, 292, 20, 400, '#c9b4ff', .16, 0) + c.frame('#ffd45e')
    + c.glow(150, 268, 130, '#ffe27a', .95, .8)
    + c.sparks([[34, 134, 7], [268, 130, 8], [150, 130, 5], [40, 236, 6], [262, 244, 6], [96, 262, 5], [214, 268, 6], [22, 184, 4], [280, 190, 4]])
    + st('M100 300C90 260 84 230 78 206M200 300C212 262 218 240 224 214M150 296V230M120 298C116 270 110 250 112 240M180 298C186 270 188 250 188 240', '#fff3b0', 4, 'opacity=".55" stroke-dasharray="2 11"')
    + d20(150, 176, 40, 8)
    + sq(66, 172, 56, -16, ['#ffffff', '#e6e0f5', '#a99fd0'], target(17) + st('M3 -3L20 -20', INK, 4) + c.ink('M18 -26L26 -18 20 -14 14 -20Z', '#ffd45e', '', 2.4))
    + sq(234, 176, 56, 14, ['#ff9ad0', '#e2488f', '#8f1d5a'], c.ink(S.el(0, -4, 15), '#c9f2ff', p(S.el(5, 1, 14), '#58b8f0', 'opacity=".7"') + p(S.el(-6, -10, 4), '#fff'), 3) + c.ink('M-13 10H13L16 19H-16Z', '#ffd45e', '', 3))
    + sq(98, 240, 50, 13, ['#ffe08a', '#f7a52c', '#a85c0c'], c.ink(S.el(-3, 0, 14), '#fff3d6', '', 3) + p(S.el(-8, -4, 2) + S.el(1, -4, 2), INK) + c.ink('M-2 0L24 3 -1 7Z', '#ffc49a', '', 2.6) + st('M-9 9Q-3 12 2 9', INK, 2.6))
    + sq(204, 246, 50, -12, ['#7a6cff', '#4530c8', '#1d0f78'], c.ink(flame, '#ff6a2c', p('M1 3C5 6 6 10 4 14C2 17 -3 17 -5 13C-6 9 -1 7 1 3Z', '#ffd45e'), 3))
    // the hat, brim up
    + c.ink('M44 304C70 330 78 348 96 366C112 386 178 386 200 362C220 340 232 326 256 304Z', vio, p('M256 304C232 326 220 340 200 362C178 386 140 386 120 378C170 372 192 340 204 304Z', '#210f70', 'opacity=".6"') + p('M52 312C96 334 204 334 248 312L240 330C200 348 98 348 62 330Z', '#ffd45e') + p(S.star(150, 358, 9) + S.star(104, 350, 0.1), '#ffe9a0'), 5)
    + c.ink(S.el(150, 302, 124, 24), vio, '', 5) + c.ink(S.el(150, 299, 86, 13), '#1a0b52', p(S.el(150, 306, 66, 10), '#ffe27a', 'opacity=".9"'), 4)
    + c.title([{ t: 'MINI ROLL', f: 'lilita-one', w: 214, x: 150, y: 58, fill: c.lin('#fffbe8', '#ffcf52'), warp: arch(6) }, { t: '& WRITES', f: 'lilita-one', w: 196, x: 150, y: 106, fill: c.lin('#fff', '#c9b4ff'), warp: arch(6) }], { ink: '#170a4a', ow: 11, dy: 5 });
});
module.exports = box;
