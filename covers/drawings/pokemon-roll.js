const { S, at, p, st, cover, glyphs, rng } = require('./kit.js');
const T = 'Pokémon Roll!', F = 'archivo-black';
// the game's dice since December: white, with numbers instead of pips
const digit = (n, s) => p(glyphs({ t: String(n), f: F, size: s * .72, x: 0, y: s * .26 }), '#1b1b2b');
const die = (c, x, y, s, rot, f) => p(S.el(x + 3, y + s * .98, s * .85, s * .2), '#04102e', 'opacity=".4"') + c.die(x, y, s, rot, ['#ffffff', '#e4e8f4', '#b9c1d8'], f.map(n => digit(n, s)), { w: 7 });
const title = (c, y = 54) => c.title([{ t: 'Pokémon', f: 'carter-one', w: 176, x: 150, y, fill: c.lin('#ffffff', '#cfe0ff') }, { t: 'Roll!', f: 'carter-one', size: 66, x: 150, y: y + 54, fill: c.lin([[0, '#fff7b8'], [1, '#ffb703']]), rot: i => [-4, 0, 2, 3, 6][i] }], { ink: '#0b1738', ow: 10, dy: 5 });
// the dice come rolling over the map, from place to place
const box = cover('prD', T, c => {
  const R = rng(14), tree = (x, y, k = 1) => at(x, y, 0, p(S.el(2, 7, 9, 4), '#2c5a30', 'opacity=".5"') + c.ink(S.sm([[0, -11], [8, -6], [10, 2], [4, 8], [-4, 8], [-10, 2], [-8, -6]]), '#3f9a4c', p(S.el(-3, -4, 3.5, 2.6), '#8ed67c'), 2.4), k);
  const peak = (x, y, k) => at(x, y, 0, c.ink('M-20 14L-4 -16L4 -8L10 -14L24 14Z', '#b9854f', p('M-4 -16L4 -8L10 -14L24 14H6Z', '#7d532c', 'opacity=".6"') + p('M-4 -16L-10 -4L-3 -7L2 -3L4 -8Z', '#fff'), 2.8), k);
  const house = (x, y, k, roof = '#d8443a') => at(x, y, 0, c.ink('M-9 -2H9V10H-9Z', '#fff6e0', p('M-2 3H3V10H-2Z', '#8a5230'), 2.4) + c.ink('M-12 -1L-7 -10H7L12 -1Z', roof, '', 2.4), k);
  // a place on the map is a framed card with its own picture
  const place = (x, y, w, rot, name, fr, pic) => { const h = w * 1.34; return at(x, y, rot, p(S.rr(-w / 2 + 4, -h / 2 + 7, w, h, 7), '#1d3a22', 'opacity=".5"') + c.ink(S.rr(-w / 2, -h / 2, w, h, 7), c.lin(fr[0], fr[1]), p(S.rr(-w * .42, -h * .43, w * .84, h * .64, 4), fr[2]) + c.clip(S.rr(-w * .4, -h * .415, w * .8, h * .61, 3), pic) + st(S.rr(-w * .45, -h * .46, w * .9, h * .92, 5), '#e8c96a', 2) + p(glyphs({ t: name[0], f: 'marcellus-sc', w: Math.min(w * .74, name[0].length * w * .092), x: 0, y: h * .31 }) + glyphs({ t: name[1], f: 'marcellus-sc', w: Math.min(w * .74, name[1].length * w * .092), x: 0, y: h * .41 }), '#fff3c8'), 4)); };
  const forest = p('M-60 -60H60V60H-60Z', '#1f6a3a') + p('M-60 -60H60V-10H-60Z', '#a9e08a') + p('M-10 40L-3 -14H5L16 40Z', '#e8d59a') + [[-24, -18, 1.3], [-14, -24, 1], [22, -20, 1.3], [12, -26, .9], [-28, 2, 1.7], [27, 0, 1.7]].map(q => p(S.el(q[0], q[1], 10 * q[2], 13 * q[2]), '#2f8f48') + p(S.el(q[0] - 3, q[1] - 5, 4 * q[2]), '#5cc46a')).join('');
  const cave = p('M-60 -60H60V60H-60Z', '#2a1a4e') + p(S.el(4, -18, 13), '#fff2b8') + p('M-60 60V-2L-34 -26L-22 -6L-14 -14L-4 8L10 6L18 -12L28 -2L36 -24L60 4V60Z', '#5b3f8e') + p('M-12 60V22C-12 10 14 10 14 22V60Z', '#140a2c') + p(S.spark(-24, -34, 4) + S.spark(24, -36, 3), '#fff');
  const sea = p('M-60 -60H60V60H-60Z', '#8fd8ff') + p('M-60 -8H60V60H-60Z', '#2f86d8') + p('M-26 -4C-22 -26 -4 -30 2 -6ZM6 -4C10 -20 24 -20 28 -4Z', '#f4fbff') + st('M-40 6q8 -6 16 0t16 0t16 0t16 0M-34 18q8 -6 16 0t16 0t16 0', '#bfe8ff', 2.6);
  return c.bg('#6b4020') + p([...Array(7)].map((_, i) => `M0 ${i * 56 + 20}C90 ${i * 56 + 12} 200 ${i * 56 + 32} 300 ${i * 56 + 18}v3C200 ${i * 56 + 35} 90 ${i * 56 + 15} 0 ${i * 56 + 23}Z`).join(''), '#4a2a12', 'opacity=".7"')
    + p(S.rr(8, 122, 292, 266, 16), '#1c0f06', 'opacity=".5"')
    + c.ink(S.rr(2, 114, 296, 290, 16), '#f3e3b8', c.clip(S.rr(10, 122, 280, 274, 11), p('M0 110H300V400H0Z', '#a9d98a') + p('M170 110C176 150 210 160 236 176C262 190 280 214 310 216V110ZM-10 330C30 318 60 336 74 360C84 378 80 392 78 400H-10Z', '#5cb8ee') + st('M170 110C176 150 210 160 236 176C262 190 280 214 310 216M-10 330C30 318 60 336 74 360C84 378 80 392 78 400', '#d9f3ff', 5)
      + st('M60 210C100 240 118 262 150 268C190 276 214 262 238 276M150 268C146 300 150 330 160 356', '#e9d49c', 15) + st('M60 210C100 240 118 262 150 268C190 276 214 262 238 276M150 268C146 300 150 330 160 356', '#c9ae6c', 2, 'stroke-dasharray="1 7"')), 4.5)
    + [[26, 146, 1], [44, 138, 1], [132, 146, 1], [148, 160, 1], [22, 290, 1], [38, 302, 1], [112, 352, 1], [96, 340, 1], [274, 356, 1.1], [258, 366, 1], [284, 338, 1], [180, 226, .9], [194, 234, .9]].map(q => tree(...q)).join('') + peak(272, 242, 1) + peak(248, 232, .8) + house(118, 224, 1) + house(134, 232, 1, '#4f7fe0') + house(206, 300, 1, '#4f7fe0')
    + place(66, 204, 74, -8, ['Viridian', 'Forest'], ['#2f9d55', '#0c4a26', '#0c4a26'], forest) + place(226, 190, 66, 9, ['Seafoam', 'Islands'], ['#2d7de0', '#0a2c66', '#0a2c66'], sea) + place(228, 318, 72, 7, ['Mt.', 'Moon'], ['#8a4fd0', '#38106b', '#38106b'], cave)
    // the roll
    + die(c, 160, 262, 43, 14, [6, 2, 4]) + die(c, 82, 316, 37, -16, [5, 3, 1])
    + p(S.star(164, 210, 0.1), '#fff') + c.sparks([[120, 268, 7], [206, 246, 7], [40, 262, 6], [130, 312, 5]], '#fff6a8')
    + c.frame('#ffd84a', 0) + title(c);
});
module.exports = box;
