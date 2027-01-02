/* =====================================================================
   One More…: the rivals, five gem people (Patrick, January 2, 2027: "gem people or something, but not just a regular gem with a smiley face").
   Each is cut from a stone of its own, with a head, hair, clothes and something in hand: Pebble (a round little stone, hat, scarf and lantern), Flint (helmet and
   beard), Ruby (wild hair, goggles, pickaxe), Sapphire (tall and calm, a tiara), The Dragon (horns, fangs, its hoard).
   OneMorePeople.draw(id, mood) is the inside of a 100 x 100 SVG. mood: '', 'happy', 'smug', 'worried'. Nothing in it leans on the page, so the library's Rivals page can show it too.
   ===================================================================== */
const OneMorePeople = (() => {
  const INK = '#1a1026', mid = l => l.reduce((a, p) => [a[0] + p[0] / l.length, a[1] + p[1] / l.length], [0, 0]), pts = l => l.map(p => p.map(n => +n.toFixed(1)).join(',')).join(' ');
  const poly = (l, fill, more = '') => `<polygon points="${pts(l)}" fill="${fill}"${more}/>`, path = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
  const line = (d, c = INK, w = 3) => path(d, 'none', ` stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`), dot = (x, y, r, c = INK, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}"/>`;
  const edge = (l, w = 3) => poly(l, INK, ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`), flip = l => l.map(([x, y]) => [100 - x, y]).reverse();
  // a stone with a flat front: its sides are lit from the top left. T: four tones, light to dark
  function cut(out, T, k = .74, front = T[1], dy = 0) {
    const [cx, cy] = mid(out), inn = out.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k + dy]);
    return edge(out) + out.map((p, i) => { const j = (i + 1) % out.length, q = out[j], m = mid([p, q]), a = Math.atan2(m[1] - cy, m[0] - cx), lit = Math.cos(a + 2.2); return poly([p, q, inn[j], inn[i]], lit > .55 ? T[0] : lit > -.1 ? T[1] : lit > -.7 ? T[2] : T[3]); }).join('') + poly(inn, front);
  }
  // a splinter of crystal from a foot (two points) to a tip: one side light, one dark
  const shard = (a, b, tip, T, l = 1, r = 2) => { const m = mid([a, b]); return edge([a, tip, b], 2.5) + poly([a, tip, m], T[l]) + poly([m, tip, b], T[r]); };

  // ---- faces ----
  function eyes(mood, { x = 14, y = 50, r = 7, iris = INK, lash = false, slit = false }) {
    return [-1, 1].map(s => {
      const cx = 50 + s * x, look = mood === 'worried' ? .8 : 1, pr = r * .58 * look;
      if (mood === 'happy') return line(`M${cx - r} ${y + 2} Q${cx} ${y - r * 1.25} ${cx + r} ${y + 2}`, INK, 3.6);
      const ball = dot(cx, y, r, '#fffaf0', r * 1.1) + (slit ? dot(cx, y, pr, iris) + dot(cx, y, pr * .38, INK, r * .95) : dot(cx, y + .6, pr, iris) + dot(cx, y + .6, pr * .6)) + dot(cx - r * .22, y - r * .32, r * .2, '#fff');
      return ball + (lash ? line(`M${cx - s * r} ${y - 3} Q${cx} ${y - r * 1.5} ${cx + s * r} ${y - 2} L${cx + s * (r + 3)} ${y - 5}`, INK, 2.6) : '');
    }).join('');
  }
  // the upper lids of somebody pleased with themselves, in the colour of the skin
  const lids = (mood, { x = 14, y = 50, r = 7 }, skin) => (mood !== 'smug' ? '' : [-1, 1].map(s => path(`M${50 + s * x - r - 1} ${y - r * 1.3} H${50 + s * x + r + 1} V${y - 1} H${50 + s * x - r - 1} Z`, skin) + line(`M${50 + s * x - r} ${y - 1} H${50 + s * x + r}`, INK, 2.6)).join(''));
  const brows = (mood, { x = 14, y = 38, w = 7, c = INK, t = 3.6, mean = 0 }) => { const [inner, outer] = { '': [mean, 0], happy: [-3, -1], smug: [mean + 1, -2], worried: [-5, 3] }[mood] || [0, 0]; return [-1, 1].map(s => line(`M${50 + s * (x - w)} ${y + inner} L${50 + s * (x + w)} ${y + outer - (mood === 'smug' && s > 0 ? 3 : 0)}`, c, t)).join(''); };
  function mouth(mood, { y = 66, w = 9, teeth = false }) {
    if (mood === 'happy') return path(`M${50 - w} ${y - 2} Q50 ${y + w * 1.5} ${50 + w} ${y - 2} Z`, INK) + path(`M${50 - w * .55} ${y + w * .55} Q50 ${y + w * .1} ${50 + w * .55} ${y + w * .55} Q50 ${y + w * .95} ${50 - w * .55} ${y + w * .55} Z`, '#ff8fa3');
    if (mood === 'worried') return line(`M${50 - w * .8} ${y + 3} Q${50 - w * .4} ${y - 2} 50 ${y + 2} T${50 + w * .8} ${y + 1}`);
    if (teeth) return path(`M${50 - w} ${y - 2} Q50 ${y + 2} ${50 + w} ${y - 4} Q${50 + w * .5} ${y + 8} ${50 - w * .3} ${y + 6} Z`, '#fffaf0', ` stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`) + line(`M50 ${y} V${y + 6}`, INK, 1.4);
    return mood === 'smug' ? line(`M${50 - w * .7} ${y + 2} Q${50 + w * .2} ${y + 4} ${50 + w * .9} ${y - 3}`) : line(`M${50 - w * .7} ${y} Q50 ${y + w * .5} ${50 + w * .7} ${y}`);
  }

  // ---- the five ----
  const TEAL = ['#c9fff6', '#5fe6d2', '#1fb5a2', '#0b6f69'], PLUM = ['#c9a7ff', '#8f62e6', '#6339b8', '#3f2085'], AMBER = ['#fff0bd', '#ffc65a', '#e0921c', '#94520a'], RUST = ['#ffb070', '#d8702a', '#a8480f', '#6b2a06'];
  const RED = ['#ffd3da', '#ff6d8c', '#d92a56', '#86092f'], FLAME = ['#ff9db0', '#f0264f', '#b00b35', '#6b0222'], BLUE = ['#dcebff', '#82b8ff', '#3a78e0', '#1b439f'], NAVY = ['#8fb4ff', '#3560d6', '#1d3da6', '#102468'];
  const WYRM = ['#e0ccff', '#9a6bff', '#6433cf', '#331480'], GOLD = ['#fff3c2', '#ffd45e', '#e09a1a', '#8f5a08'], STEEL = ['#f2f0fa', '#bdb6d6', '#857da6', '#4f4870'];
  const gem = (x, y, s, T) => edge([[x - s, y], [x - s * .5, y - s * .7], [x + s * .5, y - s * .7], [x + s, y], [x, y + s]], 2) + poly([[x - s, y], [x - s * .5, y - s * .7], [x + s * .5, y - s * .7], [x + s, y]], T[0]) + poly([[x - s, y], [x, y], [x, y + s]], T[1]) + poly([[x + s, y], [x, y], [x, y + s]], T[2]);
  const people = {
    pebble(m) {
      const e = { x: 12, y: 54, r: 8.5, iris: '#0b6f69' };
      return cut([[24, 100], [28, 84], [40, 79], [60, 79], [72, 84], [76, 100]], TEAL, .8, TEAL[2])
        + cut([[32, 32], [50, 27], [68, 32], [79, 47], [78, 64], [66, 78], [50, 82], [34, 78], [22, 64], [21, 47]], TEAL, .82, '#8ef2e2', 2)
        + dot(31, 66, 4, '#ff9fb0', 2.6) + dot(69, 66, 4, '#ff9fb0', 2.6) + eyes(m, e) + lids(m, e, '#8ef2e2') + brows(m, { x: 12, y: 43, w: 4.5, t: 3, mean: -2 }) + mouth(m, { y: 69, w: 6 })
        + edge([[20, 42], [24, 24], [38, 12], [62, 12], [76, 24], [80, 42]]) + poly([[22, 40], [26, 24], [39, 13], [44, 40]], PLUM[1]) + poly([[39, 13], [61, 13], [57, 40], [44, 40]], PLUM[0]) + poly([[61, 13], [74, 24], [78, 40], [57, 40]], PLUM[2])
        + `<rect x="17" y="36" width="66" height="9" rx="4.5" fill="${PLUM[3]}" stroke="${INK}" stroke-width="2.5"/>` + cut([[50, 1], [57, 5], [57, 12], [50, 16], [43, 12], [43, 5]], AMBER, .5)
        + path('M26 82 Q50 92 74 82 L75 89 Q50 99 25 89 Z', '#ff8a5c', ` stroke="${INK}" stroke-width="2.5"`)
        + `<circle cx="84" cy="82" r="15" fill="#ffd45e" opacity=".35"/>` + line('M77 74 Q84 63 91 74', INK, 2.6) + `<rect x="76" y="74" width="16" height="20" rx="4" fill="#ffe9a0" stroke="${INK}" stroke-width="2.6"/>` + path('M84 79 Q89 86 84 90 Q79 86 84 79 Z', '#ff9a3c');
    },
    flint(m) {
      const e = { x: 13, y: 48, r: 6.5, iris: '#6b2a06' };
      return cut([[8, 100], [14, 82], [32, 74], [68, 74], [86, 82], [92, 100]], STEEL, .8, '#6d6590') + cut([[27, 28], [73, 28], [81, 46], [78, 68], [22, 68], [19, 46]], AMBER, .84, '#ffd98a')
        + edge([[18, 52], [26, 61], [42, 58], [58, 58], [74, 61], [82, 52], [80, 76], [66, 90], [50, 99], [34, 90], [20, 76]]) + poly([[18, 52], [26, 61], [34, 90], [20, 76]], RUST[0]) + poly([[26, 61], [42, 58], [50, 99], [34, 90]], RUST[1]) + poly([[42, 58], [58, 58], [50, 99]], RUST[0]) + poly([[58, 58], [74, 61], [66, 90], [50, 99]], RUST[2]) + poly([[74, 61], [82, 52], [80, 76], [66, 90]], RUST[3])
        + path('M38 68 Q50 62 62 68 Q60 80 50 80 Q40 80 38 68 Z', '#ffd98a', ` stroke="${INK}" stroke-width="2"`) + mouth(m, { y: 71, w: 7 }) + cut([[44, 50], [56, 50], [59, 59], [50, 63], [41, 59]], AMBER, .6, '#ffc65a')
        + eyes(m, e) + lids(m, e, '#ffd98a') + brows(m, { x: 13, y: 39, w: 7, c: RUST[3], t: 5.5 })
        + edge([[16, 34], [20, 17], [36, 6], [64, 6], [80, 17], [84, 34]]) + poly([[18, 33], [22, 18], [37, 7], [42, 33]], '#ffe27a') + poly([[37, 7], [63, 7], [58, 33], [42, 33]], '#f7c12e') + poly([[63, 7], [78, 18], [82, 33], [58, 33]], '#c98c0c') + `<rect x="11" y="30" width="78" height="7" rx="3.5" fill="#c98c0c" stroke="${INK}" stroke-width="2.5"/>`
        + `<circle cx="50" cy="20" r="15" fill="#fff6c8" opacity=".35"/><circle cx="50" cy="20" r="9" fill="${STEEL[2]}" stroke="${INK}" stroke-width="2.5"/><circle cx="50" cy="20" r="5.5" fill="#fffbe0"/>`;
    },
    ruby(m) {
      const e = { x: 13, y: 56, r: 7, iris: '#b00b35' };
      return `<g transform="rotate(28 84 60)"><rect x="81" y="36" width="6" height="66" rx="2" fill="#9a6a3a" stroke="${INK}" stroke-width="2.5"/>${path('M62 40 Q84 24 106 40 L102 44 Q84 34 66 44 Z', STEEL[1], ` stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`)}</g>`
        + [[[16, 62], [26, 42], [2, 40]], [[20, 48], [34, 32], [8, 18]], [[30, 38], [48, 30], [28, 2]], [[72, 34], [84, 50], [93, 24]], [[62, 32], [78, 42], [78, 8]], [[42, 34], [66, 34], [56, 0]]].map(([a, b, t], i) => shard(a, b, t, FLAME, i % 2 ? 0 : 1, 2)).join('')
        + cut([[14, 100], [24, 86], [42, 82], [58, 82], [76, 86], [86, 100]], FLAME, .8, FLAME[2]) + cut([[26, 36], [50, 30], [74, 36], [82, 54], [70, 76], [50, 90], [30, 76], [18, 54]], RED, .82, '#ff9fb0')
        + [[28, 66], [33, 69], [67, 69], [72, 66]].map(([x, y]) => dot(x, y, 1.4, '#b00b35')).join('') + eyes(m, e) + lids(m, e, '#ff9fb0') + brows(m, { x: 13, y: 46, w: 7, c: FLAME[3], t: 4.2, mean: 4 }) + mouth(m, { y: 73, w: 11, teeth: true })
        + line('M19 42 Q50 30 81 42', '#3a2547', 6) + [37, 63].map(x => `<circle cx="${x}" cy="35" r="9.5" fill="${GOLD[2]}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="35" r="6" fill="#7df0ff"/>` + line(`M${x - 3} 36 L${x + 1} 32`, '#fff', 2)).join('');
    },
    sapphire(m) {
      const e = { x: 12, y: 50, r: 6, iris: '#1d3da6', lash: true };
      const hair = [[30, 20], [50, 10], [50, 40], [30, 44], [28, 86], [14, 92], [14, 44]];
      return edge(hair.slice(0, 2).concat([[70, 20], [86, 44], [86, 92], [72, 86], [28, 86], [14, 92], [14, 44]])) + poly([[14, 44], [30, 20], [50, 10], [50, 86], [28, 86], [14, 92]], NAVY[2]) + poly([[50, 10], [70, 20], [86, 44], [86, 92], [72, 86], [50, 86]], NAVY[3])
        + cut([[12, 100], [20, 90], [40, 84], [60, 84], [80, 90], [88, 100]], NAVY, .8, NAVY[1]) + edge([[41, 72], [59, 72], [61, 90], [50, 97], [39, 90]], 2) + poly([[41, 72], [50, 72], [50, 97], [39, 90]], BLUE[2]) + poly([[50, 72], [59, 72], [61, 90], [50, 97]], BLUE[3])
        + cut([[36, 24], [64, 24], [74, 42], [71, 62], [58, 80], [42, 80], [29, 62], [26, 42]], BLUE, .84, '#b5d5ff')
        + eyes(m, e) + lids(m, e, '#b5d5ff') + brows(m, { x: 12, y: 40, w: 6, c: NAVY[3], t: 2.8 }) + line('M50 54 L48 60 L51 61', BLUE[2], 2) + mouth(m, { y: 69, w: 7 })
        + [1, 0].map(k => { const q = [[50, 12], [50, 33], [34, 37], [25, 56], [25, 82], [15, 88], [15, 42], [30, 20]], g = [[50, 12], [50, 33], [36, 36], [30, 20]], f = k ? x => x : flip; return edge(f(q), 2.5) + poly(f(q), NAVY[k ? 1 : 2]) + poly(f(g), k ? NAVY[0] : NAVY[1]); }).join('')
        + edge([[28, 27], [34, 14], [42, 22], [50, 4], [58, 22], [66, 14], [72, 27], [50, 32]], 2.5) + poly([[28, 27], [34, 14], [42, 22], [50, 4], [50, 32]], GOLD[0]) + poly([[72, 27], [66, 14], [58, 22], [50, 4], [50, 32]], GOLD[1]) + gem(50, 22, 5, BLUE)
        + [22, 78].map(x => gem(x, 74, 4.5, GOLD)).join('');
    },
    dragon(m) {
      const e = { x: 18, y: 45, r: 8, iris: '#ffb01f', slit: true }, skin = '#b08aff';
      return shard([22, 36], [38, 20], [8, 1], GOLD, 0, 2) + shard([62, 20], [78, 36], [92, 1], GOLD, 1, 3) + shard([18, 58], [24, 40], [0, 36], WYRM, 1, 2) + shard([76, 40], [82, 58], [100, 36], WYRM, 2, 3)
        + cut([[14, 100], [22, 82], [40, 74], [60, 74], [78, 82], [86, 100]], WYRM, .82, WYRM[3])
        + cut([[36, 18], [50, 12], [64, 18], [80, 34], [80, 54], [68, 66], [32, 66], [20, 54], [20, 34]], WYRM, .84, skin) + shard([43, 30], [57, 30], [50, 4], WYRM, 0, 2)
        + eyes(m, e) + lids(m, e, skin) + brows(m, { x: 18, y: 34, w: 9, c: WYRM[3], t: 5, mean: 5 })
        + cut([[38, 50], [62, 50], [74, 62], [72, 78], [60, 86], [40, 86], [28, 78], [26, 62]], WYRM, .84, '#c9acff') + dot(42, 60, 2.8, INK, 2) + dot(58, 60, 2.8, INK, 2)
        + (m === 'happy' ? path('M34 69 Q50 92 66 69 Z', INK, ` stroke="${INK}" stroke-width="2" stroke-linejoin="round"`) + path('M43 79 Q50 74 57 79 Q50 84 43 79 Z', '#ff9a3c') : m === 'worried' ? line('M35 76 Q41 69 47 74 T59 74 T66 72') : line(m === 'smug' ? 'M34 72 Q52 80 67 67' : 'M33 71 Q50 78 67 71'))
        + poly([[37, 70.5], [43, 72.5], [40, 79]], '#fffaf0', ` stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"`) + poly([[63, 70.5], [57, 72.5], [60, 79]], '#fffaf0', ` stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"`)
        + gem(18, 92, 8, TEAL) + gem(82, 92, 8, RED) + gem(34, 95, 7, AMBER) + gem(66, 95, 7, BLUE) + gem(50, 94, 8, GOLD);
    },
  };
  return { draw: (id, mood) => people[id] ? people[id](mood || '') : '', ids: Object.keys(people) };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = OneMorePeople;
