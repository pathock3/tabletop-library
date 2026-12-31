const { S, g, at, p, st, cover, arch, pinch, rng, rad, INK } = require('./kit.js');
const T = 'Kingslayer';
const gold = c => c.linU([[0, '#fff0a8'], [.4, '#f5c040'], [1, '#a8661a']], -60, 0, 60, 0);
const crown = c => c.ink('M-60 -8L-70 -62 -34 -36 0 -84 34 -36 70 -62 60 -8Z', gold(c), p('M0 -84L34 -36 70 -62 60 -8H22Z', '#8a4a12', 'opacity=".35"') + p('M-60 -8L-70 -62 -52 -49 -48 -8Z', '#fff', 'opacity=".5"'), 4.5) + c.ink(S.rr(-64, -14, 128, 24, 6), gold(c), p('M-64 2H64V12H-64Z', '#8a4a12', 'opacity=".4"'), 4.5)
  + [[0, -86, '#e0313d'], [-71, -65, '#3b7be8'], [71, -65, '#35a85a']].map(q => c.ink(S.el(q[0], q[1], 9), q[2], p(S.el(q[0] - 3, q[1] - 3, 3), '#fff', 'opacity=".8"'), 4)).join('') + [-40, 0, 40].map((x, i) => c.ink(i === 1 ? 'M0 -10L10 -2 0 6 -10 -2Z' : S.el(x, -2, 6), i === 1 ? '#e0313d' : '#fff8e8', '', 3)).join('');
// everybody wants it
const box = cover('ksA', T, c => {
  // an arm coming in along -y: hand open at the top, sleeve below
  const arm = (x, y, rot, skin, sh, sl, sld, trim, kind, k = 1) => at(x, y, rot, (kind === 'dagger' ? c.ink('M-6 -40L0 -112 6 -40Z', '#eef3ff', p('M0 -112L6 -40H0Z', '#9aa6c8'), 3.500) + c.ink(S.rr(-19, -44, 38, 8, 4), '#f5c040', '', 3.500) + c.ink(S.rr(-5, -38, 10, 36, 4), '#5a2f1c', '', 3.500) : '')
    + c.merge(kind === 'dagger' ? [{ d: 'M-12 6V40', w: 24, f: skin }, { d: 'M12 6V40', w: 24, f: skin }, { d: 'M-13 -24H11', w: 12, f: skin }, { d: 'M-15 -13H13', w: 12, f: skin }, { d: 'M-14 -2H13', w: 12, f: skin }, { d: 'M-12 9H11', w: 12, f: skin }] : [{ d: S.sm([[-18, 4], [-16, -14], [0, -18], [17, -14], [18, 6], [12, 44], [-12, 44]]), f: skin }, { d: 'M-13 -10L-20 -42', w: 11, f: skin }, { d: 'M-4 -13L-7 -52', w: 11.500, f: skin }, { d: 'M6 -13L8 -51', w: 11.500, f: skin }, { d: 'M14 -9L22 -40', w: 10.500, f: skin }, { d: 'M-15 8L-35 -10', w: 12, f: skin }], 4)
    + (kind === 'dagger' ? st('M-12 -18H10M-13 -7H12M-12 4H11', sh, 2.5) : st('M-6 6C0 12 8 12 13 6', sh, 3))
    + c.ink('M-27 34H27L40 260H-40Z', sl, p('M8 34H27L40 260H14Z', sld) + st('M-14 60L-18 250', sld, 3, 'opacity=".6"'), 4.500) + c.ink(S.rr(-31, 26, 62, 17, 7), trim, '', 4.500), k);
  return c.bg(c.radU([[0, '#b8324a'], [.45, '#6b1230'], [1, '#22060f']], 150, 176, 235)) + c.rays(150, 178, 22, 330, '#ff9a8a', .13) + c.glow(150, 176, 120, '#ffd766', .75)
    + c.frame('#f5c040')
    + arm(42, 118, 128, '#e9b184', '#a8663c', '#2f6bd0', '#1a3f8c', '#e8edff', 'open', .8) + arm(264, 124, -126, '#8c5534', '#54301a', '#e0a02a', '#9b6412', '#3a2410', 'open', .8)
    + arm(36, 262, 52, '#c98a5a', '#7d4c2a', '#3f8f55', '#1f5a33', '#f5e0a0', 'open', .9) + arm(266, 262, -52, '#f2c39a', '#b0734a', '#7a3fb0', '#4a1f78', '#ffd766', 'open', .9)
    + at(150, 206, -7, p(S.el(0, 14, 62, 12), '#000', 'opacity=".0"') + crown(c), 1.04)
    + arm(150, 326, 4, '#5e3823', '#2f1a10', '#2b2434', '#14101c', '#c22b3c', 'dagger', .9)
    + c.sparks([[96, 96, 7], [212, 100, 9], [222, 208, 5], [74, 196, 5], [150, 92, 0.1]], '#fff3c0')
    + c.title([{ t: 'KINGSLAYER', f: 'cinzel', w: 256, x: 150, y: 62, fill: c.lin([[0, '#fffbe8'], [.5, '#ffd766'], [1, '#d98a26']]), warp: pinch(.35, 62) }], { ink: '#2a0610', ow: 10, dy: 5 });
});
module.exports = box;
