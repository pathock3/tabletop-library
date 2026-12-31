/* =====================================================================
   Pokémon Roll!: the map everything on the map screen stands on: a version of Kanto that goes from left to right in the order you play (Patrick,
   December 31, 2026: "I want it to progress left to right … even though that's not the literal shape of Kanto"), from Viridian Forest to the
   top of Mt. Silver, where the last opponent stands. SPOT says where each place, trainer and visitor stands, in the map's own units (W x H);
   PokemonRollKanto.picture() paints the land under them with the engine's pixels (engine/pixels.js), one pixel being PX units: the roads, the
   towns round their gyms and what belongs to each wild place (STANDS: a kind of MARKS, where, and its colour), in quieter colours (calm), so that what you
   can touch stands out. Move a place: change its SPOT, and the land, the road and what stands there below.
   ===================================================================== */
const PokemonRollKanto = (() => {
  'use strict';
  const W = 4720, H = 1060, PX = 2.5, BW = 156, BH = 220, DW = 190, DH = 266;          // (a trainer's building; a deck: the bigger one, because you come back to it)
  // the middle of each: the wild places and the trainers by their node's id, who comes to visit
  const SPOT = {
    L1: [230, 190], L2: [230, 830], B1: [570, 480], V_bill: [570, 870], V_dojo: [570, 870], B2: [960, 190], L3: [1130, 525], B3: [960, 865], L4: [1530, 250], B4: [1790, 250], L5: [1530, 810], B6: [1790, 810],
    L6: [2240, 250], B5: [2500, 250], L7: [2240, 810], B7: [2500, 810], L8: [2910, 185], B8: [3010, 530], L9: [2910, 875], E: [3420, 530], E4: [3780, 530], F: [4330, 235],
  };
  const at = n => SPOT[n.final ? 'F' : n.elite ? 'E' : n.id], size = id => (/^L/.test(id) ? [DW, DH] : [BW, BH]);
  // the rings: what opens together when a trainer is beaten
  const RINGS = { B1: ['B2', 'L3', 'B3'], B2: ['L4', 'B4'], B3: ['B6', 'L5'], B4: ['L6', 'B5'], B6: ['B7', 'L7'] }, PAD = 30, SIDE = 46;
  const ring = id => { const l = RINGS[id].map(q => [SPOT[q], size(q)]), to = (k, s) => l.map(([c, z]) => c[k] + s * z[k] / 2), x = Math.min(...to(0, -1)) - SIDE, y = Math.min(...to(1, -1)) - PAD; return { x, y, w: Math.max(...to(0, 1)) + SIDE - x, h: Math.max(...to(1, 1)) + PAD - y }; };
  // the roads on the land; the last one climbs Mt. Silver
  const ROADS = [
    [[230, 330], [300, 420], [430, 480], [570, 540]], [[230, 690], [300, 600], [430, 500]], [[570, 600], [560, 740]], [[570, 500], [740, 510], [900, 520], [1130, 540]], [[900, 520], [960, 320]], [[900, 520], [960, 740]],
    [[960, 250], [1130, 235], [1300, 260], [1530, 270], [1790, 290]], [[960, 900], [1150, 860], [1330, 830], [1530, 840], [1790, 850]], [[1790, 280], [1990, 300], [2240, 290], [2500, 290]], [[1790, 850], [1990, 830], [2240, 850], [2500, 850]], [[1960, 300], [1985, 560], [1960, 830]],
    [[2500, 290], [2690, 270], [2910, 230]], [[2690, 270], [2740, 480], [3010, 560]], [[2500, 850], [2700, 780], [2740, 480]], [[2700, 780], [2910, 900]], [[3010, 570], [3200, 590], [3420, 580], [3600, 585], [3780, 580]],
    [[3780, 580], [3930, 640], [3985, 830], [4110, 955], [4530, 905], [4190, 775], [4460, 665], [4255, 555], [4390, 455], [4330, 345]],
  ];
  const px = l => l.map(([x, y]) => [x / PX, y / PX]);

  // ---------------- small drawings ----------------
  const TREE = ['...oooooo...', '..ollllggo..', '.ollgllgggo.', 'ollggggggddo', 'olggglggggdo', 'ogggggggdgdo', 'ogdgggdggddo', '.oddggdgddo.', '..ooddddoo..', '....obbo....', '....obbo....'];
  const HOUSE = ['....oooooooooo....', '..oorrrrrrrrrroo..', '.orrhhhhhhhhhrrro.', 'orrhhhhhhhhhhhrrro', 'orrrrrrrrrrrrrrrro', 'oddddddddddddddddo', '.owwwwwwwwwwwwwwo.', '.owkkkwwwwwwkkkwo.', '.owkckwwbbwwkckwo.', '.owkkkwwbbwwkkkwo.', '.owwwwwwbbwwwwwwo.', '.ooooooooooooooo' + 'o.'];
  const roofs = c => ({ o: '#3a3340', r: c, h: mix(c, '#ffffff', .35), d: mix(c, '#000000', .28), w: '#fbf3df', k: '#4a5570', c: '#bfe6ff', b: '#8a5a36' });
  const BOAT = ['.....w......', '....ow......', '...oww.r....', '..owww.rr...', '.owwww.rrr..', '.......o....', 'oooooooooooo', '.obbbbbbbbo.', '..obbbbbbo..'];
  const TREES = [{ o: '#1c4a30', l: '#7cc46a', g: '#4aa054', d: '#2f7a45', b: '#7a5232' }, { o: '#173f2c', l: '#5fae5c', g: '#38884a', d: '#25683c', b: '#6b472c' }, { o: '#4a4a1c', l: '#d9cf6a', g: '#a9b04a', d: '#7f8a38', b: '#7a5232' }];
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const calm = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), y = Math.round(r * .3 + g * .59 + b * .11).toString(16).padStart(2, '0'); return mix(mix(c, '#' + y + y + y, .22), '#c9d0bd', .28); };          // the whole land in quieter colours, closer together
  const ROCK = { line: '#7d5b48', lit: '#c9a27e', mid: '#a57d60', dark: '#8a6650', snow: '#fbfbff' }, STONE = { line: '#666f96', lit: '#aeb6d2', mid: '#8a93b6', dark: '#737ca2', snow: '#ffffff' }, LAVA = { line: '#612e24', lit: '#b46a52', mid: '#94503d', dark: '#743a2c', snow: '#ffb52e' }, ICE = { line: '#86b4d8', lit: '#ffffff', mid: '#d5efff', dark: '#a5d3f0', snow: '#ffffff' }, SILVER = { line: '#5d6b94', lit: '#dfe6f5', mid: '#a9b5d4', dark: '#7683ab', snow: '#ffffff' };
  // a mountain w pixels wide and h high, its foot at (cx, y): lit from the left, with a cap; flat: half of how wide its top is
  function peak(p, cx, y, w, h, c, cap = .3, flat = 0) {
    for (let j = 0; j <= h; j++) {
      const q = j / h, a = Math.round(cx - flat - (w / 2 - flat) * q - (p.chance(cx, j >> 1, 3) - .5) * 2), b = Math.round(cx + flat + (w / 2 - flat) * q + (p.chance(cx, j >> 1, 4) - .5) * 2), big = h > 150, ridge = cx + Math.round((p.chance(cx, j >> 2, 5) - .4) * 4 + q * 2 + (big ? Math.sin(j / 23) * 9 + (p.chance(cx, j >> 4, 8) - .5) * 14 + q * 24 : 0)), jag = big ? (x => (p.cloud(x, 7, 13, 6) - .5) * .3 + (p.chance(x >> 1, cx, 6) - .5) * .02) : x => (p.chance(x, cx, 6) - .5) * .14;
      for (let x = a; x <= b; x++) p.dot(x, y - h + j, x === a || x === b || !j ? c.line : q < cap + jag(x) ? (x < ridge + 2 ? c.snow : mix(c.snow, c.dark, .35)) : x < ridge ? ((x + j) % 7 === 0 && p.chance(x, j, 7) < .5 ? c.mid : c.lit) : (x - ridge < 3 ? c.mid : c.dark));
    }
  }

  // what tells one town from another, X, Y: its foot in the middle, in pixels
  const MARKS = {
    house: (p, X, Y, c, flip) => p.stamp(HOUSE, roofs(c), X - 9, Y - 11, flip),
    // a big building: w wide, so many floors, a flat roof in its colour
    tower: (p, X, Y, c, w, floors) => { const h = floors * 6 + 7, x = X - (w >> 1); p.box(x, Y - h, w, h, '#f0ead8', '#3a3340'); p.box(x - 1, Y - h - 4, w + 2, 6, c, '#3a3340'); p.rect(x, Y - h - 3, w, 1, mix(c, '#ffffff', .4)); for (let j = 0; j < floors; j++) for (let i = 3; i < w - 4; i += 5) p.rect(x + i, Y - h + 4 + j * 6, 3, 3, '#8fc4e8'); p.rect(X - 2, Y - 5, 5, 4, '#8a5a36'); },
    grave: (p, X, Y) => { p.rect(X - 3, Y - 7, 7, 7, '#5b4f78'); p.rect(X - 2, Y - 8, 5, 1, '#5b4f78'); p.rect(X - 2, Y - 7, 4, 6, '#ddd6ea'); p.rect(X - 1, Y - 5, 2, 1, '#5b4f78'); },
    pylon: (p, X, Y) => { for (let i = 0; i < 26; i++) { const r = 1 + i * 5 / 26; p.dot(X - r, Y - 26 + i, '#4a5366'); p.dot(X + r, Y - 26 + i, '#4a5366'); if (i % 5 === 0) p.rect(X - r, Y - 26 + i, 2 * r + 1, 1, '#7f8aa3'); } p.rect(X - 8, Y - 24, 17, 2, '#4a5366'); p.dot(X - 8, Y - 22, '#ffd23f'); p.dot(X + 8, Y - 22, '#ffd23f'); },
    // a transformer behind a yellow and black edge
    coil: (p, X, Y) => { p.box(X - 8, Y - 10, 17, 10, '#a9b2c0', '#3a4152'); for (const q of [-5, 0, 5]) { p.rect(X + q, Y - 15, 1, 5, '#3a4152'); p.disc(X + q, Y - 15, 1, 1, '#ffd23f'); } for (let i = 0; i < 15; i++) p.rect(X - 7 + i, Y - 3, 1, 2, (i >> 1) % 2 ? '#ffd23f' : '#3a4152'); },
    fence: (p, X, Y, n) => { for (let i = 0; i < n; i++) { p.rect(X + i * 8, Y - 7, 2, 8, '#7a5232'); if (i < n - 1) { p.rect(X + i * 8 + 2, Y - 6, 6, 1, '#b98450'); p.rect(X + i * 8 + 2, Y - 3, 6, 1, '#b98450'); } } },
    cave: (p, X, Y) => { peak(p, X, Y, 44, 26, ROCK, .1, 9); p.disc(X, Y - 7, 7, 7, '#2a1d1c'); p.rect(X - 7, Y - 7, 15, 7, '#2a1d1c'); },
    pier: (p, X, Y, n) => { p.rect(X - 4, Y - n, 9, n, '#6b4426'); for (let i = 1; i < n; i += 3) p.rect(X - 3, Y - n + i, 7, 2, '#c08d58'); },
    boat: (p, X, Y, c) => p.stamp(BOAT, { o: '#4a3a34', w: '#ffffff', r: c, b: '#b9794a' }, X - 6, Y - 9),
    rock: (p, X, Y, c = '#8a93a8') => { p.disc(X, Y, 8, 3, '#dff1fb'); p.disc(X, Y - 2, 5, 4, mix(c, '#000000', .3)); p.disc(X - 1, Y - 3, 3, 2, mix(c, '#ffffff', .45)); },
    flowers: (p, X, Y, n) => { p.box(X, Y - 8, n * 5 + 2, 9, '#8a5a36', '#5c3a24'); for (let i = 0; i < n; i++) for (const j of [0, 4]) { const c = ['#ff86ae', '#ffd23f', '#ffffff'][(i + j) % 3]; p.rect(X + 2 + i * 5, Y - 6 + j, 3, 1, c); p.rect(X + 3 + i * 5, Y - 7 + j, 1, 3, c); } },
    fountain: (p, X, Y) => { p.disc(X, Y, 11, 5, '#6f7c92'); p.disc(X, Y - 1, 9, 3, '#7cc4f2'); p.rect(X - 1, Y - 9, 3, 8, '#c9d2e0'); for (const q of [-4, -3, 3, 4]) p.rect(X + q, Y - 9 + Math.abs(q), 1, 4, '#e2f4ff'); },
    // a column with a ball of gold on it, along the road to the Elite Four
    column: (p, X, Y) => { p.box(X - 3, Y - 18, 7, 18, '#e8ecf6', '#59617e'); p.rect(X + 1, Y - 17, 2, 16, '#b8c0d6'); p.box(X - 5, Y - 3, 11, 4, '#cdd4e6', '#59617e'); p.disc(X, Y - 21, 3, 3, '#59617e'); p.disc(X, Y - 21, 2, 2, '#ffd23f'); },
    // the great hall of the Indigo Plateau
    hall: (p, X, Y) => { p.box(X - 38, Y - 30, 77, 30, '#dfe4f2', '#4a5278'); for (let i = 0; i < 11; i++) p.rect(X - 42 + i * 3, Y - 31 - i, 85 - i * 6, 1, i > 9 ? '#4a5278' : i % 3 ? '#6a78c4' : '#8593da'); p.rect(X - 42, Y - 31, 85, 2, '#4a5278'); for (const q of [-33, -23, -13, 11, 21, 31]) { p.rect(X + q, Y - 28, 4, 27, '#ffffff'); p.rect(X + q + 3, Y - 28, 1, 27, '#a6afcc'); } p.disc(X, Y - 12, 7, 7, '#4a5278'); p.rect(X - 7, Y - 12, 15, 12, '#4a5278'); p.disc(X, Y - 36, 4, 4, '#ffffff'); p.rect(X - 4, Y - 39, 9, 3, '#e53935'); },
  };
  // what stands where, in the map's units: the towns of Kanto around their gyms, and what belongs to a wild place
  const PEWTER = '#9aa1ad', CERULEAN = '#4b98e0', VERMILION = '#ee8a45', CELADON = '#6fbf5a', SAFFRON = '#e8b52e', LAVENDER = '#a77fd6', FUCHSIA = '#e86a9c', CINNABAR = '#d64a3a', VIRIDIAN = '#3fa45b';
  const STANDS = [
    ['house', 425, 400, PEWTER], ['house', 700, 400, PEWTER, 1], ['tower', 690, 625, PEWTER, 30, 1], ['house', 420, 585, PEWTER], ['house', 760, 455, PEWTER], ['rock', 505, 655, '#a08470'], ['rock', 650, 330, '#a08470'],
    ['house', 1090, 130, CERULEAN], ['house', 1150, 185, CERULEAN, 1], ['house', 1190, 110, CERULEAN], ['house', 1100, 320, CERULEAN, 1], ['fountain', 1200, 330], ['boat', 760, 165, '#4b98e0'],
    ['pylon', 1270, 470], ['pylon', 1010, 470], ['pylon', 1290, 690], ['pylon', 1000, 690], ['coil', 1130, 375], ['coil', 1070, 725], ['coil', 1190, 725],
    ['house', 1090, 830, VERMILION], ['house', 1160, 800, VERMILION, 1], ['house', 785, 850, VERMILION], ['house', 770, 920, VERMILION, 1], ['tower', 1130, 945, VERMILION, 26, 1], ['pier', 1240, 1010, 34], ['boat', 1300, 1010, '#e5383b'], ['boat', 1180, 1035, '#ffd23f'],
    ['boat', 1370, 130, '#e5383b'], ['boat', 1410, 420, '#ffd23f'], ['rock', 1660, 60], ['pier', 1665, 280, 24],
    ['tower', 1980, 200, CELADON, 32, 4], ['house', 2050, 170, CELADON], ['house', 2050, 235, CELADON, 1], ['house', 1740, 440, CELADON], ['house', 1810, 455, CELADON, 1], ['flowers', 1870, 430, 6], ['flowers', 1660, 450, 5], ['fountain', 1920, 385], ['flowers', 2010, 380, 5],
    ['grave', 1410, 590], ['grave', 1450, 600], ['grave', 1490, 585], ['grave', 1530, 600], ['grave', 1570, 588], ['grave', 1610, 602], ['grave', 1390, 900], ['grave', 1385, 960], ['grave', 1430, 1010], ['grave', 1480, 1025], ['grave', 1530, 1012], ['grave', 1580, 1028], ['house', 1668, 715, LAVENDER], ['house', 1668, 780, LAVENDER, 1], ['house', 1668, 920, LAVENDER],
    ['tower', 1770, 640, SAFFRON, 22, 5], ['tower', 1845, 640, SAFFRON, 28, 7], ['tower', 1920, 650, SAFFRON, 22, 4], ['tower', 2035, 690, SAFFRON, 24, 5], ['house', 1920, 740, SAFFRON], ['house', 1915, 930, SAFFRON, 1], ['house', 2030, 930, SAFFRON], ['tower', 1700, 1030, SAFFRON, 24, 2], ['house', 1790, 1010, SAFFRON],
    ['fence', 2095, 425, 16], ['fence', 2095, 60, 16], ['house', 2390, 445, '#c98f4a'], ['house', 2620, 160, FUCHSIA], ['house', 2640, 220, FUCHSIA, 1], ['house', 2620, 370, FUCHSIA], ['house', 2540, 430, FUCHSIA, 1], ['tower', 2460, 455, FUCHSIA, 28, 1], ['flowers', 2410, 90, 4],
    ['tower', 2590, 700, CINNABAR, 26, 2], ['house', 2370, 975, CINNABAR], ['house', 2440, 990, CINNABAR, 1], ['house', 2590, 940, CINNABAR], ['rock', 2085, 1010], ['rock', 2670, 960], ['rock', 2060, 720],
    ['rock', 2770, 90, '#a9d4ec'], ['rock', 3080, 130, '#a9d4ec'], ['rock', 3060, 260, '#a9d4ec'], ['rock', 2760, 330, '#a9d4ec'], ['boat', 3125, 60, '#4b98e0'],
    ['house', 2850, 470, VIRIDIAN], ['house', 2870, 640, VIRIDIAN, 1], ['tower', 3140, 470, VIRIDIAN, 28, 1], ['house', 3145, 540, VIRIDIAN], ['house', 3130, 680, VIRIDIAN, 1], ['house', 2920, 450, VIRIDIAN, 1], ['fountain', 3190, 660],
    ['cave', 2740, 960], ['cave', 3085, 930], ['cave', 3060, 1050],
    ['hall', 3600, 420], ['column', 3290, 560], ['column', 3290, 650], ['column', 3540, 555], ['column', 3540, 650], ['column', 3600, 555], ['column', 3600, 650], ['column', 3660, 555], ['column', 3660, 650], ['column', 3890, 560], ['column', 3860, 690],
  ];
  const WIRES = [[[1010, 470], [1270, 470]], [[1000, 690], [1290, 690]], [[1270, 470], [1290, 690]]];

  // ---------------- the land ----------------
  let made = null;
  function paint() {
    const p = TL.pixels(W / PX, H / PX), w = p.w, h = p.h, R = (l, rough = 9, size = 30, seed = 1) => p.shape(px(l), { rough, size, seed }), all = p.shape([[-9, -9], [w + 9, -9], [w + 9, h + 9], [-9, h + 9]]);
    // water: Cerulean's lake, the river past the Power Plant, the bay of the S.S. Anne, Vermilion's harbour, the sea round Cinnabar, the cold one round Seafoam
    const islands = p.join(R([[2130, 650], [2370, 610], [2610, 650], [2645, 860], [2600, 1010], [2220, 1020], [2110, 890]], 6, 20, 4), R([[2790, 40], [2910, 10], [3030, 50], [3045, 280], [2930, 345], [2785, 310]], 4, 18, 6));
    const sea = p.join(R([[690, 60], [830, 40], [860, 150], [820, 270], [700, 260]], 6, 20, 25), p.path(px([[800, -20], [780, 80]]), 13), p.path(px([[1330, 380], [1370, 560], [1340, 700], [1290, 860], [1270, 980]]), 12), R([[1270, -80], [1690, -80], [1680, 180], [1670, 400], [1560, 430], [1380, 430], [1290, 300]], 8, 26, 21),
      R([[740, 1015], [900, 1000], [1070, 985], [1190, 930], [1330, 950], [1370, 1040], [1360, 1240], [720, 1240]], 6, 26, 23), R([[2060, 590], [2360, 560], [2650, 580], [2690, 760], [2690, 1240], [2030, 1240], [2045, 800]], 7, 26, 24), R([[2715, -80], [3200, -80], [3170, 200], [3080, 350], [2820, 385], [2730, 300]], 8, 26, 22));
    const land = p.join({ on: all.on.map((v, i) => (v && (!sea.on[i] || islands.on[i]) ? 1 : 0)) }), wet = (x, y) => !land.has(x, y), ways = ROADS.map(r => p.path(px(r), 8)), road = p.join(...ways), climb = ways[ways.length - 1];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = -land.depth(x, y); if (d < 0) continue; const wave = (x + (y >> 2) * 7) % 22; p.dot(x, y, d < 1 ? '#e2f4ff' : (y & 3) === 1 && wave < 4 && p.chance((x + (y >> 2) * 7) / 22, y >> 2, 4) < .2 ? '#8fc6f0' : d < 5 + p.cloud(x, y, 9, 3) * 4 ? '#86c4f0' : '#6caee8'); }
    // what each part is made of: [shape, light, dark]
    const Z = {
      moon: [R([[-60, 620], [380, 640], [450, 800], [420, 1240], [-60, 1240]], 9, 24, 31), '#c4a57f', '#b99871'], plant: [R([[1000, 380], [1300, 370], [1310, 700], [1010, 740], [980, 560]], 8, 24, 32), '#d9d08c', '#cfc57e'], tomb: [R([[1310, 560], [1660, 560], [1690, 800], [1680, 1240], [1340, 1240]], 8, 24, 33), '#b9a6cf', '#ad99c6'],
      safari: [R([[2070, -60], [2390, -60], [2390, 440], [2090, 450]], 8, 24, 34), '#dcc774', '#d0b963'], fire: [R([[2060, 590], [2680, 590], [2680, 1240], [2040, 1240]], 1, 24, 35), '#cf9a7a', '#c58c6b'], ice: [R([[2740, -60], [3100, -60], [3080, 370], [2760, 370]], 2, 24, 36), '#f2f8ff', '#e2effb'],
      victory: [R([[2720, 700], [2900, 690], [3190, 720], [3230, 1240], [2710, 1240]], 9, 26, 37), '#c4a57f', '#b99871'], indigo: [R([[3250, -60], [3960, -60], [3930, 400], [3950, 800], [3900, 1240], [3220, 1240], [3270, 700]], 12, 34, 38), '#c3c6d4', '#b7bacb'], silver: [R([[3930, -60], [4900, -60], [4900, 1240], [3880, 1240], [3930, 800], [3900, 400]], 12, 34, 39), '#f6f9ff', '#e6edf8'],
      city: [R([[1720, 500], [2080, 520], [2090, 1000], [1700, 1240]], 6, 26, 40), '#ddd5bd', '#d3cab0'],
    }, zones = Object.values(Z), of = (x, y) => zones.find(q => q[0].has(x, y));
    p.fill(land, (x, y, d) => { const near = d < 6 && (sea.depth(x, y) > -7 || islands.has(x, y)); if (near && d < 4) return '#efdfae'; const z = of(x, y), patch = p.cloud(x, y, 30, 13) > .55; if (z) return patch ? z[1] : z[2]; return p.chance(x >> 1, y, 12) < .012 ? '#76bb63' : p.chance(x, y, 14) < .0016 ? '#fff3b0' : patch ? '#9ad47a' : '#90cc70'; });
    const pave = (shape, snow) => p.fill(shape, (x, y, d) => (wet(x, y) ? (d < 2 ? '#7d5638' : (x + y) % 5 === 0 ? '#a37348' : '#c79762') : d < 2 ? (snow ? '#8794b8' : '#b99a62') : snow ? (y % 3 ? '#fdfaf0' : '#d9deeb') : '#f3e2b0')); pave(road);
    // what stands on it, from the back to the front: nothing wild where a tile or a house will stand, or on a road
    const things = [], put = (y, draw) => things.push([y, draw]), under = (x, y, m) => Object.entries(SPOT).some(([id, [a, b]]) => { const [tw, th] = size(id), X = x * PX, Y = y * PX; return Math.abs(X - a) < tw / 2 + m && Y > b - th / 2 + 10 && Y < b + th / 2 + m; }), built = (x, y) => STANDS.some(([k, a, b]) => Math.abs(a / PX - x) < (k === 'hall' ? 52 : k === 'fence' ? 0 : 19) && y - b / PX < 15 && b / PX - y < (k === 'tower' || k === 'hall' ? 44 : 24));
    const free = (x, y, r, m) => road.depth(x, y) < -r && land.depth(x, y) > 6 && !under(x, y, m) && !built(x, y);
    const range = (zone, c, step, size, cap, many = 1) => { for (let y = 10; y < h + 20; y += step * .6) for (let x = (Math.round(y / (step * .6)) % 2) * step / 2 - 4; x < w; x += step) { const X = Math.round(x + (p.chance(x, y, 31) - .5) * 10), Y = Math.round(y + (p.chance(x, y, 32) - .5) * 6), s = size * (.7 + p.chance(x, y, 33) * .6); if (p.chance(x, y, 34) < many && zone.has(X, Y - 3) && free(X, Y, 8, -20) && road.depth(X, Y - size * .7) < -6) put(Y, () => peak(p, X, Y, Math.round(s * 1.35), Math.round(s), c, cap)); } };
    range(Z.moon[0], ROCK, 42, 32, .22); range(Z.ice[0], ICE, 30, 20, .4); range(Z.victory[0], ROCK, 42, 34, .2); range(Z.indigo[0], STONE, 62, 40, .3, .7); range(Z.silver[0], SILVER, 74, 40, .5, .5);
    put(715 / PX, () => { peak(p, 2370 / PX, 715 / PX, 92, 58, LAVA, .2, 6); for (const [x, y, r] of [[2368, 556, 7], [2386, 540, 9], [2412, 528, 7]]) p.disc(x / PX, y / PX, r, r * .6, '#c4c8d0'); for (const [x, n] of [[-3, 16], [2, 24], [6, 12]]) for (let j = 0; j < n; j++) p.dot(2370 / PX + x + Math.sin(j / 3) * 2, 715 / PX - 50 + j, '#ff8a3a'); });
    // Mt. Silver: the last opponent stands on its top, and the road climbs it
    const cx = 4330 / PX, top = 1015 / PX - 272; put(1000 / PX, () => { peak(p, 4060 / PX, 700 / PX, 130, 120, SILVER, .42); peak(p, 4610 / PX, 760 / PX, 170, 170, SILVER, .42); peak(p, 4330 / PX, 1015 / PX, 380, 272, SILVER, .5, 38); pave({ on: climb.on.map((v, i) => (v && i % w > cx - 38 - (190 - 38) * ((i / w | 0) - top) / 272 ? 1 : 0)), depth: climb.depth }, true); });
    for (const [k, x, y, ...o] of STANDS) put(y / PX, () => MARKS[k](p, Math.round(x / PX), Math.round(y / PX), ...o));
    put(692 / PX, () => WIRES.forEach(([[a, b], [c, d]]) => [-8, 8].forEach(s => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)) / PX; for (let i = 0; i <= n; i++) p.dot((a + (c - a) * i / n) / PX + s, (b + (d - b) * i / n) / PX - 22 + Math.sin(i / n * Math.PI) * 7, '#4a5366'); })));
    const woods = [R([[-60, -60], [420, -60], [430, 250], [360, 420], [-60, 440]], 8, 26, 41), R([[2400, -60], [2700, -60], [2690, 130], [2410, 130]], 8, 26, 42), R([[2740, 400], [3240, 390], [3250, 690], [2760, 690]], 8, 26, 43)];
    for (let y = 6; y < h + 8; y += 8) for (let x = (y % 2) * 6; x < w; x += 11) {
      const X = Math.round(x + (p.chance(x, y, 42) - .5) * 5), Y = Math.round(y + (p.chance(x, y, 43) - .5) * 4), thick = woods.some(q => q.has(X, Y)), z = of(X, Y), dry = z === Z.safari; if (Y > h - 3 || !free(X, Y, thick ? 6 : 9, -12)) continue;
      if (p.chance(x, y, 45) < (thick ? .9 : dry ? .2 : z ? 0 : p.cloud(X, Y, 40, 44) > .66 ? .6 : .03)) { const c = TREES[dry ? 2 : thick ? 1 : 0]; put(Y, () => p.stamp(TREE, c, X - 6, Y - 10)); }
    }
    things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); p.recolour(calm);
    return p.url();
  }
  const picture = () => (made === null ? (made = TL.pixels.can() ? paint() : '') : made);
  // the mat: its edge, the land on it, and at both ends the last of the roll
  const svg = () => { const end = x => `<rect x="${x}" y="2" width="34" height="${H - 4}" rx="10" fill="url(#matend)" stroke="#6b4a24" stroke-width="3"/>`;
    return `<svg class="mapsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="matend"><stop offset="0" stop-color="#b89a63"/><stop offset=".4" stop-color="#fbf0cf"/><stop offset="1" stop-color="#a5854e"/></linearGradient></defs><rect x="20" y="6" width="${W - 40}" height="${H - 12}" fill="#f3e6c3" stroke="#6b4a24" stroke-width="3"/><svg x="32" y="16" width="${W - 64}" height="${H - 32}" viewBox="32 16 ${W - 64} ${H - 32}"><image href="${picture()}" width="${W}" height="${H}" preserveAspectRatio="none" style="image-rendering:pixelated"/></svg>${end(6)}${end(W - 40)}</svg>`; };
  return { W, H, BW, BH, DW, DH, SPOT, RINGS, ROADS, STANDS, MARKS, ring, size, at, picture, svg };
})();
