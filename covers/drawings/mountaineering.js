const { S, g, at, p, st, cover, glyphs, arch, pinch, rng, rad, r1, INK } = require('./kit.js');
const T = 'Mountaineering';
// a travel poster for all seven
const box = cover('moB', T, c => {
  const flag = (x, y, col) => st(`M${x} ${y + 3}V${y - 17}`, INK, 3.500) + c.ink(`M${x} ${y - 17}L${x + 15} ${y - 12}L${x} ${y - 7}Z`, col, '', 2.600);
  const m = (x, y, w, h, col, sh, k, fl) => { const b = y + h, sn = [[x, y], [x + w * k * .5, y + h * k], [x + w * k * .24, y + h * k * .8], [x + w * k * .06, y + h * k * 1.12], [x - w * k * .16, y + h * k * .82], [x - w * k * .34, y + h * k * 1.05], [x - w * k * .5, y + h * k]]; return c.ink(S.poly([[x, y], [x + w / 2, b], [x - w / 2, b]]), col, p(S.poly([[x, y], [x + w / 2, b], [x + w * .08, b], [x + w * .05, y + h * .4]]), sh) + p(S.poly(sn), '#fffaf0') + p(S.poly([sn[0], sn[1], sn[2], sn[3], [x + w * .02, y + h * k * .5]]), '#f7c9b0', 'opacity=".9"'), 4) + flag(x, y, fl); };
  const fc = ['#f0394a', '#ffd45e', '#35c2a8', '#5cc8ff', '#c98aff', '#ff8f3c', '#ffffff'];
  return c.bg('#f7a35c') + p('M0 0H300V380H0Z', c.lin([[0, '#f0563c'], [.5, '#ff9a4a'], [1, '#ffd98a']])) + p([0, 1, 2].map(i => S.el(150, 196, 128 - i * 26)).slice(0, 1).join(''), '#ffb86a') + p(S.el(150, 196, 104), '#ffd48a') + p(S.el(150, 196, 80), '#fff0b8')
    + c.frame('#fff3d6')
    + m(150, 142, 210, 250, '#c25a7a', '#8f3a63', .3, fc[0]) + m(62, 182, 150, 210, '#a84a78', '#77305f', .26, fc[1]) + m(242, 176, 160, 214, '#a84a78', '#77305f', .27, fc[2])
    + m(108, 224, 150, 170, '#74407f', '#4e2a64', .26, fc[3]) + m(202, 230, 150, 160, '#74407f', '#4e2a64', .26, fc[4]) + m(34, 270, 130, 130, '#4a3480', '#301f5e', .27, fc[5]) + m(270, 274, 130, 126, '#4a3480', '#301f5e', .27, fc[6])
    + p('M-10 330C40 312 90 322 130 318C190 312 250 326 310 316V390H-10Z', '#241a56') + p([...Array(26)].map((_, i) => { const x = -4 + i * 12.200, h = 16 + (i * 7 % 5) * 4, y = 336 - (i * 5 % 4) * 2; return `M${x} ${y - h}L${x + 9} ${y + 12}H${x - 9}Z`; }).join(''), '#241a56')
    // the route
    + st('M176 338C190 322 128 292 150 270C170 250 140 226 150 196', '#fff3d6', 3.500, 'stroke-dasharray="1 9"')
    + st('M92 362C104 372 118 366 126 350M146 348C158 358 170 350 178 334', '#fff', 2.500)
    + [[82, 362, '#f0394a'], [134, 348, '#ffd45e'], [186, 334, '#5cc8ff']].map(q => at(q[0], q[1], 0, st('M12 -8L20 22', INK, 7) + st('M12 -8L20 22', '#d9a066', 2.500) + c.ink('M4 -10C10 -14 18 -13 23 -7C16 -9 10 -8 6 -5Z', '#dfe6f5', '', 2.500) + c.merge([{ d: 'M-4 12L-6 24', w: 7, f: '#33267a' }, { d: 'M5 12L8 23', w: 7, f: '#33267a' }, { d: 'M-10 14C-11 -4 -7 -12 0 -12C7 -12 11 -4 10 14Z', f: q[2] }, { d: 'M6 -4L13 2', w: 7, f: q[2] }], 3) + c.ink(S.rr(-10, -8, 12, 17, 4), '#fff3d6', '', 2.600) + c.ink(S.el(1, -20, 9), '#f2c39a', '', 3) + c.ink('M-8 -20C-9 -34 11 -34 10 -20Z', q[2], '', 3))).join('')
    + c.title([{ t: 'MOUNTAINEERING', f: 'anton', w: 252, x: 150, y: 70, fill: c.lin('#fffdf2', '#ffe3a8') }, { t: 'The Seven Summits', f: 'lobster', size: 25, x: 150, y: 100, fill: c.lin('#fff3b0', '#ffd45e') }], { ink: '#3a1740', ow: 9, dy: 4 });
});
module.exports = box;
