const { S, g, at, p, st, cover, glyphs, arch, pinch, swell, slope, rng, rad, r1, INK } = require('./kit.js');
const T = 'Zombie Force 2', SK = '#8fcf6a', SD = '#4f8f3f';
const title = (c, y) => c.title([{ t: 'ZOMBIE', f: 'creepster', w: 176, x: 150, y, fill: c.lin([[0, '#f2ffb0'], [.5, '#a9e85a'], [1, '#4fa83a']]) }, { t: 'FORCE', f: 'creepster', w: 122, x: 128, y: y + 43, fill: c.lin([[0, '#f2ffb0'], [.5, '#a9e85a'], [1, '#4fa83a']]) }, { t: '2', f: 'creepster', size: 66, x: 220, y: y + 46, fill: c.lin('#ff9a7a', '#d6202e') }], { ink: '#0c1a10', ow: 10, dy: 5 });
// the crew is on the night shift
const box = cover('zfA', T, c => {
  const zom = (x, y, rot, shirt, sd, o = {}) => at(x, y, rot, c.merge([{ d: 'M-7 26L-9 50', w: 14, f: '#3b4470' }, { d: 'M8 26L11 50', w: 14, f: '#3b4470' }], 4) + c.merge([{ d: 'M-14 53H-4', w: 9, f: '#5a3a22' }, { d: 'M8 53H18', w: 9, f: '#5a3a22' }], 4)
    + (o.back || '') + c.ink('M-19 -6C-20 -14 20 -14 19 -6L18 24L10 32L4 25L-3 33L-10 25L-18 30Z', shirt, p('M8 -14H22V34H10Z', sd, 'opacity=".7"') + p('M-19 4H19V10H-19Z', '#ffe45a'), 4)
    + c.ink('M-20 -44C-20 -56 20 -56 20 -44V-20C20 -8 -20 -8 -20 -20Z', SK, p('M10 -56H22V-6H8C16 -20 16 -40 10 -56Z', SD, 'opacity=".6"'), 4) + c.merge([{ d: S.el(-8, -34, 8), f: '#fff' }, { d: S.el(9, -33, 6.500), f: '#fff' }], 3) + p(S.el(-6, -33, 3) + S.el(8, -32, 2.500), INK) + st('M-10 -19H11M-6 -22V-16M0 -22V-16M6 -22V-16', INK, 2.600)
    + c.ink('M-24 -46C-24 -72 24 -72 24 -46Z', '#ffd23c', p('M8 -68C20 -64 24 -56 24 -46H12Z', '#c98a12', 'opacity=".8"') + p('M-6 -68H6V-46H-6Z', '#ffe98a'), 4) + c.ink(S.rr(-29, -50, 58, 9, 4), '#ffd23c', '', 4) + (o.front || ''));
  const plank = (x, y, rot, w = 46) => at(x, y, rot, c.ink(S.rr(-w / 2, -5, w, 10, 2), '#b9793c', st(`M${-w / 2 + 5} -1H${w / 2 - 12}M${-w / 2 + 12} 2H${w / 2 - 5}`, '#7a4a22', 1.500), 3.5));
  const base = (m, col, fl) => c.ink('M-20 392V268L-8 250H62L74 262L68 300L78 340L70 392Z', c.linU([[0, '#5a6a58'], [1, '#2a382e']], -20, 0, 78, 0), p('M-20 268L-8 250H62L74 262C50 270 10 262 -20 276Z', '#8fae7a') + st('M10 290L22 310L14 334M50 292L42 320L56 350', '#1a261e', 3.5), 4.5) + c.ink('M-10 252V178H0V188H8V178H18V188H26V178H36V252Z', '#3a4a5c', p('M22 178H36V252H24Z', '#1d2834') + p('M6 204h10v16H6Z', '#ffe45a'), 4) + st('M13 178V140', INK, 5) + c.ink('M13 140L42 149L13 160Z', fl, '', 3.500);
  return c.bg(c.radU([[0, '#eaffb8'], [.28, '#8fcf6a'], [.6, '#2f6a44'], [1, '#0a1f1a']], 158, 178, 250)) + p(S.el(158, 178, 62), '#f6ffd0') + p(S.el(136, 160, 10) + S.el(184, 190, 13) + S.el(170, 150, 6), '#d9ec9a')
    + p('M-10 300L40 236L84 276L120 246L170 290L220 240L260 272L310 230V390H-10Z', '#1f4a38') + p('M-10 340C60 320 110 336 150 330C200 322 250 340 310 328V390H-10Z', '#c9ffb0', 'opacity=".25"') + p('M-10 360C40 344 100 362 150 352C200 342 260 360 310 350V390H-10Z', '#c9ffb0', 'opacity=".35"')
    + [[60, 150], [244, 158], [84, 128]].map(([x, y]) => p(`M${x} ${y}q-7-8-13-2q3-1 4 3q4-1 5 2q1 3 4 3q3 0 4-3q1-3 5-2q1-4 4-3q-6-6-13 2Z`, '#12261c')).join('')
    + c.frame('#d9f59a')
    + base(1, '', '#e2404a') + g('translate(300 0) scale(-1 1)', base(1, '', '#3f7be8'))
    // rope bridge, not finished yet
    + st('M70 214C110 236 142 240 168 236M230 214C224 222 214 228 204 230', INK, 6) + st('M70 214C110 236 142 240 168 236M230 214C224 222 214 228 204 230', '#c9a060', 2.500) + st('M92 226V276M124 236V288M156 238V290M210 230V270', INK, 5) + [plank(78, 272, 14, 40), plank(106, 282, 16, 40), plank(134, 290, 10, 40), plank(162, 295, 4, 40), plank(222, 270, -14, 40)].join('')
    + zom(100, 222, 2, '#e2404a', '#8f1a28', { back: c.merge([{ d: 'M-14 -2C-28 0 -32 -14 -28 -24', w: 11, f: SK }], 4), front: c.merge([{ d: 'M15 0C26 2 34 -6 36 -16', w: 11, f: SK }], 4) })
    + at(100, 194, 4, '') + g('translate(0 0)', plank(104, 190, -8, 0.1).slice(0, 0))
    + zom(156, 238, 14, '#f08a1f', '#a8500d', { front: c.merge([{ d: 'M14 0C28 0 38 4 48 10', w: 11, f: SK }, { d: 'M10 8C22 12 34 16 44 20', w: 11, f: SK }], 4) + plank(66, 14, 6, 50) })
    // one who missed a step
    + at(196, 324, 150, c.merge([{ d: 'M-7 26L-20 44', w: 13, f: '#3b4470' }, { d: 'M8 26L20 46', w: 13, f: '#3b4470' }, { d: 'M-15 -2L-36 8', w: 11, f: SK }, { d: 'M15 -2L36 10', w: 11, f: SK }], 4) + c.ink('M-19 -6C-20 -14 20 -14 19 -6L18 28H-18Z', '#3f7be8', '', 4) + c.ink('M-20 -44C-20 -56 20 -56 20 -44V-20C20 -8 -20 -8 -20 -20Z', SK, '', 4) + c.merge([{ d: S.el(-8, -34, 8), f: '#fff' }, { d: S.el(9, -33, 8), f: '#fff' }], 3) + p(S.el(-8, -34, 3) + S.el(9, -33, 3), INK) + c.ink(S.el(0, -18, 5, 5), '#3a0f1c', '', 2.500), .74) + at(244, 344, 40, c.ink('M-24 0C-24 -26 24 -26 24 0Z', '#ffd23c', '', 4) + c.ink(S.rr(-29, -4, 58, 9, 4), '#ffd23c', '', 4), .62) + plank(150, 352, 38, 38)
    + title(c, 66);
});
module.exports = box;
