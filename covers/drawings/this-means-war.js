const { S, g, at, p, st, cover, glyphs, arch, pinch, swell, slope, rng, rad, r1, INK } = require('./kit.js');
const T = 'This Means WAR!';
// somewhere on this board is a flag
const box = cover('twB', T, c => {
  const R = 31, sy = .62, dx = R * 1.5, dy = R * Math.sqrt(3) * sy, X = q => 150 + q * dx, Y = (q, r) => 254 + (r + (q & 1 ? .5 : 0)) * dy, H = 15;
  const tile = (q, r, top, side, z = 0) => { const x = X(q), y = Y(q, r) - z, a = [...Array(6)].map((_, i) => [x + R * .97 * Math.cos(rad(60 * i)), y + sy * R * .97 * Math.sin(rad(60 * i))]); return c.ink(S.poly([a[3], [a[3][0], a[3][1] + H], [a[2][0], a[2][1] + H], [a[1][0], a[1][1] + H], [a[0][0], a[0][1] + H], a[0], a[5], a[4]]), side, p(S.poly([a[1], a[0], [a[0][0], a[0][1] + H], [a[1][0], a[1][1] + H]]), '#000', 'opacity=".3"') + p(S.poly(a), top) + st(S.line([a[3], a[2], a[1], a[0]]), '#fff', 2.5, 'opacity=".35"'), 3.5); };
  const castle = (x, y, k, col, d, o = {}) => at(x, y, 0, p(S.el(3, 3, 24, 9), '#000', 'opacity=".3"')
    + c.ink('M-21 2V-34H-13V-28H-8V-34H-3V-28H3V-34H8V-28H13V-34H21V2C10 8 -10 8 -21 2Z', col, p('M10 -40H24V8H12Z', d) + p('M-18 -24h4v20h-4Z', '#fff', 'opacity=".35"'), 3.5)
    + (o.open ? c.glow(0, -8, 26, '#fff3b0', 1) + c.ink('M-9 5V-10C-9 -20 9 -20 9 -10V5Z', '#ffe58a', st('M-3 5V-13', INK, 2.500) + p('M-3 -13L8 -9L-3 -4Z', '#f0394a'), 3) : c.ink('M-7 5V-8C-7 -17 7 -17 7 -8V5Z', '#2a1a14', '', 3)), k);
  const man = (x, y, col, d, flip) => at(x, y, 0, p(S.el(1, 1, 8, 3), '#000', 'opacity=".35"') + st(`M${flip ? -8 : 8} -2V-28`, INK, 4) + c.ink(`M${flip ? -8 : 8} -34l3.500 8h-7Z`, '#e8eefc', '', 2) + c.ink('M-7 1C-8 -11 -4 -14 0 -14C4 -14 8 -11 7 1Z', col, p('M2 -14H8V2H4Z', d), 2.8) + c.ink(S.el(0, -18, 6), '#cfd6ea', p('M-5 -19H5V-16H-5Z', INK), 2.8));
  const red = ['#e8504a', '#9b1d2a'], blu = ['#4a93f5', '#1a489f'], gry = ['#c9c0ae', '#8a806c'];
  const things = { '-2,-2': () => castle(X(-2), Y(-2, -2), .95, ...red), '0,-3': () => castle(X(0), Y(0, -3), .95, ...red), '2,-2': () => castle(X(2), Y(2, -2), .95, ...red), '-1,-1': () => castle(X(-1), Y(-1, -1), .82, ...gry), '1,0': () => castle(X(1), Y(1, 0), .82, ...gry), '-2,2': () => castle(X(-2), Y(-2, 2), .95, ...blu), '0,2': () => castle(X(0), Y(0, 2), 1.25, ...blu, { open: 1 }), '2,2': () => castle(X(2), Y(2, 2), .95, ...blu),
    '-1,-2': () => man(X(-1) - 7, Y(-1, -2) + 2, ...red) + man(X(-1) + 9, Y(-1, -2) + 6, ...red), '1,-2': () => man(X(1), Y(1, -2) + 4, ...red), '0,-1': () => man(X(0) - 9, Y(0, -1) + 2, ...red) + man(X(0) + 9, Y(0, -1) + 5, ...red), '-1,0': () => '', '0,0': () => man(X(0), Y(0, 0) + 4, ...blu, 1), '-1,1': () => man(X(-1) - 8, Y(-1, 1) + 2, ...blu, 1) + man(X(-1) + 8, Y(-1, 1) + 6, ...blu, 1), '1,1': () => man(X(1), Y(1, 1) + 4, ...blu, 1), '2,0': () => man(X(2), Y(2, 0) + 4, ...red), '-2,0': () => man(X(-2), Y(-2, 0) + 4, ...blu, 1) };
  const cells = []; for (let q = -2; q <= 2; q++) for (let r = -3; r <= 2; r++) { if (q & 1 && r > 1) continue; if (Math.abs(q) === 2 && r < -2) continue; cells.push([q, r]); } cells.sort((a, b) => Y(...a) - Y(...b));
  const sword = m => at(150, 152, 42 * m, c.ink('M-9 60V-72L0 -92L9 -72V60Z', '#eef3ff', p('M0 -92L9 -72V60H0Z', '#93a0c8') + st('M0 -70V60', '#cfd8f0', 2), 4.5));
  return c.bg('#1a1030') + p('M0 0H300V190L0 230Z', c.radU([[0, '#ff8a4a'], [.5, '#b8262e'], [1, '#470b1c']], 150, 150, 220)) + p('M300 380H0V230L300 190Z', c.radU([[0, '#5ab4ff'], [.6, '#1f50b4'], [1, '#0a1c58']], 150, 260, 220)) + c.rays(150, 210, 26, 340, '#fff0c0', .13)
    + c.frame('#ffd766')
    + p('M30 252L150 378L270 252V282L150 400L30 282Z', '#000', 'opacity=".0"') + p(S.el(150, 350, 124, 30), '#050a24', 'opacity=".5"')
    + cells.map(([q, r]) => tile(q, r, r < -1 || (r === -1 && !(q & 1)) ? '#c9dc7a' : (q + r) & 1 ? '#8fcf6a' : '#a9dd7c', r < -1 ? '#8a5a34' : '#7a4a2a') + (things[q + ',' + r] ? things[q + ',' + r]() : '')).join('')
    + c.title([{ t: 'THIS MEANS', f: 'black-ops-one', w: 164, x: 150, y: 42, fill: c.lin('#fffbe8', '#ffd766') }, { t: 'WAR!', f: 'black-ops-one', w: 190, x: 150, y: 95, fill: c.lin([[0, '#fffbe8'], [.55, '#ffd766'], [1, '#f08a1f']]) }], { ink: '#1a0a1e', ow: 11, dy: 6 });
});
module.exports = box;
