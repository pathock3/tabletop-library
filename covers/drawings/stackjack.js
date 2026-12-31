const { S, g, at, p, st, cover, glyphs, r1, INK } = require('./kit.js');
const T = 'Stackjack', F = 'archivo-black';
const num = (n, x, y, size, col = '#1c1a22', f = F) => p(glyphs({ t: String(n), f, size, x, y: y + size * .36 }), col);
// a number card as in the game: cream, its number big, and small in two corners
const card = (c, n, x, y, w, rot, k = 1) => { const h = w * 1.42; return at(x, y, rot, p(S.rr(-w / 2 + 4, -h / 2 + 7, w, h, w * .1), '#02150c', 'opacity=".4"') + c.ink(S.rr(-w / 2, -h / 2, w, h, r1(w * .1)), c.lin('#fffdf6', '#efe6cf'), p(`M${-w / 2} ${-h / 2}H${w * .1}L${-w / 2} ${h * .3}Z`, '#fff', 'opacity=".7"') + num(n, 0, 0, w * .82) + num(n, -w * .35, -h * .39, w * .2) + g('rotate(180)', num(n, -w * .35, -h * .39, w * .2)), 4), k); };
const chip = (c, x, y, r, col, sy = .42, n = 1, th = 9) => { let s = ''; for (let i = n - 1; i >= 0; i--) { const yy = y - (n - 1 - i) * th; s += c.ink(`M${x - r} ${yy}v${th}a${r} ${r1(r * sy)} 0 0 0 ${2 * r} 0v${-th}Z`, col[1], p([-.72, -.28, .18, .62].map(k => `M${x + r * k} ${yy - 4}h${r * .2}v${th + r}h${-r * .2}Z`).join(''), '#fff'), 2.6) + c.ink(S.el(x, yy, r, r * sy), col[0], (i === 0 || true) ? st(S.el(x, yy, r * .86, r * sy * .86), '#fff', r1(r * .2), `stroke-dasharray="${r1(r * .42)} ${r1(r * .48)}" stroke-linecap="butt"`) + p(S.el(x, yy, r * .6, r * sy * .6), col[2]) : '', 2.6); } return s; };
const RED = ['#e0402c', '#9c2216', '#f36a4e'], BLUE = ['#2f7fd0', '#1b4f8c', '#5ca4ea'], GOLD = ['#f2b632', '#b57710', '#ffd873'], BLACK = ['#2c2f38', '#15171d', '#4a4f5e'];
// twenty-one, exactly
const box = cover('sjC', T, c => {
  const wood = c.lin('#8a4f26', '#4a2610'), cells = [17, 18, 19, 20, 21, 'BUST'], X0 = 8, W = [40, 40, 40, 40, 58, 66]; let x = X0, tr = '';
  cells.forEach((n, i) => { const w = W[i], hot = n === 21; tr += p(S.rr(x + 2, hot ? 126 : 132, w - 4, hot ? 58 : 46, 5), hot ? c.lin('#ffe58a', '#f0a51f') : i === 5 ? '#a8261a' : '#2c1608', hot ? `stroke="${INK}" stroke-width="3"` : '') + num(n, x + w / 2, hot ? 155 : 155, hot ? 34 : i === 5 ? 18 : 20, hot ? '#3a1c04' : i === 5 ? '#ffe3cf' : '#f3dcae'); x += w; });
  return c.bg(c.radU([[0, '#37b877'], [.55, '#13693f'], [1, '#062a19']], 150, 250, 240)) + c.rays(221, 156, 26, 380, '#eaffb0', .17, 4) + c.frame('#f0cf7a')
    + p(S.rr(-10, 126, 320, 64, 4), '#02150c', 'opacity=".4"') + c.ink(S.rr(-10, 120, 320, 68, 4), wood, p('M-10 120H310V126H-10Z', '#c98a4e', 'opacity=".7"') + p('M-10 182H310V188H-10Z', '#2a1206', 'opacity=".6"'), 4) + c.glow(221, 156, 74, '#fff3a0', .95) + tr
    // three cards that add up to it
    + card(c, 6, 62, 288, 112, -13) + card(c, 8, 238, 288, 112, 12) + card(c, 7, 150, 292, 124, -1.5)
    // the chip lands on it
    + st('M150 226C166 196 184 178 204 166', '#fff3b0', 5, 'opacity=".0"') + at(224, 196, -14, chip(c, 0, 0, 31, GOLD, .62, 1, 10) + p(S.star(0, 0, 12, .45), '#fff6d0', `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" transform="scale(1 .72)"`))
    + c.sparks([[186, 128, 9], [266, 120, 8], [258, 200, 7], [182, 194, 5], [28, 212, 5], [120, 206, 4]], '#fffbe0')
    + c.title([{ t: 'STACKJACK', f: 'racing-sans-one', w: 262, x: 148, y: 88, fill: c.lin([[0, '#fff6c8'], [.5, '#ffcb3c'], [1, '#e8901f']]), warp: (x, y) => [x + (88 - y) * .06, y - (x - 150) * .05] }], { ink: '#04190f', ow: 12, dy: 6 });
});
module.exports = box;
