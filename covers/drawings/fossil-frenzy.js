const { S, g, at, p, st, cover, glyphs, rng, r1, INK } = require('./kit.js');
const T = 'Torn Treasure';
const num = (n, x, y, size, col, ow = 5) => { const d = glyphs({ t: String(n), f: 'alfa-slab-one', size, x, y: y + size * .36 }); return p(d, '#fff3d0', `stroke="#fff3d0" stroke-width="${ow}" stroke-linejoin="round"`) + p(d, col); };
const RED = '#a3151d', BLUE = '#17366f', BROWN = '#33200c';
const title = (c, y = 58) => c.title([{ t: 'TORN', f: 'rye', w: 128, x: 150, y, fill: c.lin('#fff0b8', '#f2a52c') }, { t: 'TREASURE', f: 'rye', w: 232, x: 150, y: y + 48, fill: c.lin('#ffd873', '#e07a1a') }], { ink: '#1c0f06', ow: 10, dy: 5 });
// a thick wooden-and-sand tile: pointy top, seen a little from the front. up: the map side
const hexd = (r, sy) => S.hex(0, 0, r, 30, sy);
const slab = (c, x, y, r, sy, th, top, side, inside, w = 3.5) => at(x, y, 0, c.ink(`M${r1(-r * .866)} ${r1(-r * .5 * sy)}V${r1(r * .5 * sy + th)}L0 ${r1(r * sy + th)}L${r1(r * .866)} ${r1(r * .5 * sy + th)}V${r1(-r * .5 * sy)}Z`, side, p(`M0 0V400H${r}V0Z`, '#1c0f06', 'opacity=".35"'), w) + c.ink(hexd(r, sy), top, inside, w));
const sand = (c, r, sy, R) => { let s = ''; for (let i = 0; i < 7; i++) s += S.el((R() - .5) * r * 1.4, (R() - .5) * r * 1.3 * sy, .8 + R() * 1.1); return p(s, '#6b4520', 'opacity=".55"') + st(`M${-r * .4} ${-r * .22 * sy}q${r * .2} ${-r * .14} ${r * .4} 0t${r * .4} 0M${-r * .1} ${r * .36 * sy}q${r * .15} ${-r * .12} ${r * .3} 0t${r * .3} 0`, '#e8c791', r1(r * .05), 'opacity=".8"') + st(hexd(r * .9, sy), '#8a5a2c', 1.6, 'opacity=".7"'); };
const map = (c, r, sy, n, col, half) => st(hexd(r * .88, sy), col === RED ? '#d9a02c' : '#b98f4c', r1(r * .05)) + st(`M${-r * .5} ${-r * .34 * sy}q${r * .5} ${r * .22} ${r * 1} 0`, col, r1(r * .055), `stroke-dasharray=".1 ${r1(r * .13)}" opacity=".7"`) + st(`M${-r * .5} ${r * .42 * sy}q${r * .25} ${-r * .24} ${r * .5} 0t${r * .3} 0`, col, r1(r * .05), 'opacity=".55"') + st(`M${r * .36} ${r * .4 * sy}l${r * .2} ${r * .2 * sy}m0 ${-r * .2 * sy}l${-r * .2} ${r * .2 * sy}`, '#d8303a', r1(r * .09)) + g(`scale(1 ${sy})`, num(n, 0, 0, r * (n > 9 ? .86 : 1), col, r1(r * .12)));
const paper = c => c.lin('#f7e6b6', '#dcb877');
const chest = (c, x, y, k) => at(x, y, 0, c.ink('M-34 -8C-34 -34 -20 -42 0 -42S34 -34 34 -8Z', c.lin('#a8602a', '#6b3312'), p('M-22 -44H-12V-6H-22ZM12 -44H22V-6H12Z', '#ffc83c'), 4) + p('M-30 -10H30V2H-30Z', '#2a1206') + [[-20, -8, 9], [-6, -12, 10], [9, -10, 10], [22, -8, 8]].map(q => c.ink(S.el(q[0], q[1], q[2]), '#ffd23c', p(S.el(q[0] - 2, q[1] - 3, q[2] * .4), '#fff6c0'), 2.6)).join('') + c.gem(-13, -18, 17, -14, ['#a5dcff', '#2f8df0', '#164fae'], 2.4) + c.gem(15, -20, 16, 14, ['#ffb0c0', '#e8304a', '#8c1024'], 2.4) + c.ink('M-36 -4H36L32 28H-32Z', c.lin('#b56a30', '#74380f'), p('M-23 -4H-13V28H-23ZM13 -4H23V28H13Z', '#ffc83c'), 4) + c.ink(S.rr(-8, -8, 16, 18, 4), '#ffe07a', p(S.el(0, -1, 3) + 'M-1.500 0H1.500V6H-1.500Z', INK), 3), k);
// the whole island is made of tiles
const box = cover('ttD', T, c => {
  const R = rng(21), r = 32, sy = .62, dx = r * 1.732, dy = r * 1.5 * sy, x0 = 150, y0 = 262; let s = '';
  const H = { '-2,1': 20, '-2,0': 6, '-1,1': 26, '-1,2': 12, '0,2': 0, '0,1': 8, '1,1': 0, '-2,2': 8 };
  const palm = (x, y, k, f = 1) => at(x, y, 0, g(`scale(${f} 1)`, c.merge([{ d: 'M0 0C4 -20 2 -36 10 -54', w: 7, f: '#9b6430' }], 3.5) + c.ink('M10 -54C-6 -72 -26 -68 -32 -52C-20 -60 -8 -58 10 -54C-2 -52 -18 -44 -18 -30C-8 -40 0 -48 10 -54C16 -44 22 -34 20 -22C30 -32 26 -46 10 -54C24 -54 36 -48 40 -36C46 -52 30 -64 10 -54C18 -68 30 -72 40 -68C32 -82 14 -76 10 -54Z', '#35a85a', p('M10 -54C24 -54 36 -48 40 -36C46 -52 30 -64 10 -54Z', '#1c7a3c'), 3.5)), k);
  const rows = [[-2, 3], [-1, 4], [0, 5], [1, 4], [2, 3]];
  for (const [ry, n] of rows) for (let i = 0; i < n; i++) { const x = x0 + (i - (n - 1) / 2) * dx, h = H[ry + ',' + i] || 0, y = y0 + ry * dy - h, hole = ry === 1 && i === 2, m = ry === 1 && i === 0 ? [7, BLUE] : ry === 0 && i === 4 ? [7, BLUE] : ry === 2 && i === 2 ? [3, BROWN] : ry === -1 && i === 0 ? [10, RED] : null;
    if (hole) { s += at(x, y, 0, c.ink(hexd(r, sy), '#1a0d05', p(S.poly([[-r, -r], [r, -r], [r * .87, -2], [0, r * .24], [-r * .87, -2]]), '#7a4f22'), 3.5)) + c.glow(x, y - 8, 46, '#ffe07a', 1) + chest(c, x, y - 6, .62); continue; }
    s += slab(c, x, y, r, sy, 13 + h, m ? paper(c) : c.lin('#ecc887', '#c4934f'), m ? '#a67a3c' : '#8a5a2a', m ? map(c, r, sy, m[0], m[1]) : sand(c, r, sy, R), 3.2);
    if (ry === -2 && i === 0) s += palm(x, y, .95, -1); if (ry === -1 && i === 3) s += palm(x, y, .85); if (ry === -2 && i === 1) s += at(x, y, 0, st('M0 0V-34', INK, 7) + st('M0 0V-34', '#b9793c', 3) + c.ink('M0 -36H30L23 -27L30 -17H0Z', '#1d1a20', p('M10 -31L20 -22M20 -31L10 -22', 'none') + st('M10 -31L19 -22M19 -31L10 -22', '#fff', 3), 3.5)); }
  return c.bg(c.lin([[0, '#1a5a7a'], [.32, '#4fb4b8'], [.5, '#ffe3a0'], [.505, '#1f8fb0'], [1, '#0c3f66']])) + c.rays(150, 190, 22, 330, '#fff3c0', .22, 2) + p('M0 178C40 170 60 178 84 172C70 160 40 158 30 168C16 160 4 166 0 170ZM300 158C270 150 250 156 226 152C240 140 262 140 272 148C284 142 296 146 300 150Z', '#fff', 'opacity=".55"') + c.frame('#ffe3a0')
    + p(S.el(150, 296, 178, 86), '#5fd8d8', 'opacity=".55"') + p(S.el(150, 296, 162, 76), '#a5f0e4', 'opacity=".6"') + s
    + st('M12 356q10 -8 20 0t20 0M250 360q10 -8 20 0t20 0M8 226q8 -6 16 0t16 0M262 222q8 -6 16 0t16 0', '#fff', 3, 'opacity=".7"')
    // a shovel, stuck in
    + at(262, 300, 24, c.merge([{ d: 'M0 -70V0', w: 7, f: '#b9793c' }], 3.5) + c.ink('M-13 -74H13V-66H-13Z', '#7a4a22', '', 3.5) + c.ink('M-15 0H15V20C15 34 0 42 0 42S-15 34 -15 20Z', c.linU([[0, '#eef3fb'], [1, '#8a97b4']], -15, 0, 15, 0), '', 4), .9)
    + c.sparks([[186, 238, 7], [214, 214, 5], [150, 172, 5]], '#fffbe0') + title(c);
});
module.exports = box;
