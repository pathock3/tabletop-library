/* =====================================================================
   Pokémon Roll!: the map everything on the map screen stands on: a version of Kanto that goes from left to right in the order you play (Patrick,
   December 31, 2026: "I want it to progress left to right … even though that's not the literal shape of Kanto"), from Viridian Forest to the
   top of Mt. Silver, where the last opponent stands, with every wild place before the trainers it helps you beat. SPOT says where each place, trainer and visitor stands, in the map's own units (W x H);
   PokemonRollKanto.picture() paints the land under them with the engine's pixels (engine/pixels.js), one pixel being PX units: the roads, the
   towns close round their gyms (town(gym, …): they move along with it) and what belongs to each wild place (STANDS: a kind of MARKS, where, and its colour),
   in quieter colours (calm), so that what you can touch stands out. Nothing may lie over a road (tests/game.test.js looks at every pixel of them).
   Move a place: change its SPOT, and the land, the road and what stands there below.
   ===================================================================== */
const PokemonRollKanto = (() => {
  'use strict';
  const W = 4720, H = 1060, PX = 2.5, BW = 156, BH = 220, DW = 190, DH = 266;          // (a trainer's building; a deck: the bigger one, because you come back to it)
  // the middle of each: the wild places and the trainers by their node's id, who comes to visit
  const SPOT = {
    L1: [230, 190], L2: [230, 830], B1: [570, 480], V_bill: [570, 870], V_dojo: [570, 870], L3: [890, 525], B2: [1150, 190], B3: [1150, 865], L4: [1530, 250], B4: [1790, 250], L5: [1530, 810], B6: [1790, 810],
    L6: [2240, 250], B5: [2500, 250], L7: [2240, 810], B7: [2500, 810], L8: [2910, 185], B8: [3010, 530], L9: [3000, 875], E: [3420, 530], E4: [3780, 530], F: [4330, 235],
  };
  const LOST = [570, 690];          // a legendary in the wild whose place you don't know: above where the visitors stand
  const at = n => SPOT[n.final ? 'F' : n.elite ? 'E' : n.id], size = id => (/^L/.test(id) ? [DW, DH] : [BW, BH]);
  // the rings: what opens together when a trainer is beaten
  const RINGS = { B1: ['B2', 'L3', 'B3'], B2: ['L4', 'B4'], B3: ['B6', 'L5'], B4: ['L6', 'B5'], B6: ['B7', 'L7'], B5: ['L8', 'B8'], B7: ['B8', 'L9'] }, PAD = 30, SIDE = 72, WIDER = { B7: 32 };          // (Koga and Blaine each open Giovanni and one place: two rings that overlap, with him in both; the second reaches a little further, so that their lines never run along each other)
  const ring = id => { const l = RINGS[id].map(q => [SPOT[q], size(q)]), to = (k, s) => l.map(([c, z]) => c[k] + s * z[k] / 2), x = Math.min(...to(0, -1)) - SIDE, y = Math.min(...to(1, -1)) - PAD; return { x, y, w: Math.max(...to(0, 1)) + SIDE + (WIDER[id] || 0) - x, h: Math.max(...to(1, 1)) + PAD - y }; };
  // the roads on the land; the last one climbs Mt. Silver
  const ROADS = [
    [[230, 330], [300, 420], [430, 480], [570, 540]], [[230, 690], [300, 600], [430, 500]], [[570, 600], [560, 740]], [[570, 500], [740, 510], [890, 530], [1090, 530]], [[1090, 530], [1150, 420], [1150, 300]], [[1090, 530], [1150, 640], [1150, 750]],
    [[1150, 250], [1300, 262], [1530, 270], [1790, 290]], [[1150, 905], [1290, 900], [1390, 850], [1530, 840], [1790, 850]], [[1790, 280], [1990, 300], [2240, 290], [2500, 290]], [[1790, 850], [1990, 830], [2240, 850], [2500, 850]], [[1960, 300], [1985, 560], [1960, 830]],
    [[2500, 290], [2690, 270], [2910, 230]], [[2690, 270], [2740, 480], [3010, 560]], [[2500, 850], [2700, 780], [2740, 480]], [[2700, 780], [3000, 900]], [[3010, 570], [3200, 590], [3420, 580], [3600, 585], [3780, 580]],
    [[3780, 580], [3900, 625], [3950, 800], [4080, 965], [4545, 915], [4170, 790], [4505, 690], [4215, 580], [4440, 480], [4330, 345]],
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
  const ROCK = { line: '#7d5b48', lit: '#c9a27e', mid: '#a57d60', dark: '#8a6650', snow: '#fbfbff' }, STONE = { line: '#666f96', lit: '#aeb6d2', mid: '#8a93b6', dark: '#737ca2', snow: '#ffffff' }, LAVA = { line: '#612e24', lit: '#b46a52', mid: '#94503d', dark: '#743a2c', snow: '#ffb52e' }, ICE = { line: '#86b4d8', lit: '#ffffff', mid: '#d5efff', dark: '#a5d3f0', snow: '#ffffff' }, DUSK = { line: '#2b2a63', lit: '#6f6bb5', mid: '#56529c', dark: '#3d3a80', snow: '#c9c4f2' };
  // a mountain w pixels wide and h high, its foot at (cx, y): lit from the left, with a cap; flat: half of how wide its top is
  function peak(p, cx, y, w, h, c, cap = .3, flat = 0) {
    for (let j = 0; j <= h; j++) {
      const q = j / h, a = Math.round(cx - flat - (w / 2 - flat) * q - (p.chance(cx, j >> 1, 3) - .5) * 2), b = Math.round(cx + flat + (w / 2 - flat) * q + (p.chance(cx, j >> 1, 4) - .5) * 2), big = h > 150, ridge = cx + Math.round((p.chance(cx, j >> 2, 5) - .4) * 4 + q * 2 + (big ? Math.sin(j / 23) * 9 + (p.chance(cx, j >> 4, 8) - .5) * 14 + q * 24 : 0)), jag = big ? (x => (p.cloud(x, 7, 13, 6) - .5) * .3 + (p.chance(x >> 1, cx, 6) - .5) * .02) : x => (p.chance(x, cx, 6) - .5) * .14;
      for (let x = a; x <= b; x++) p.dot(x, y - h + j, x === a || x === b || !j ? c.line : q < cap + jag(x) ? (x < ridge + 2 ? c.snow : mix(c.snow, c.dark, .35)) : x < ridge ? ((x + j) % 7 === 0 && p.chance(x, j, 7) < .5 ? c.mid : c.lit) : (x - ridge < 3 ? c.mid : c.dark));
    }
  }

  /* Mt. Silver, the last stop: night has fallen over it. A sky with stars, a moon and northern lights, dark mountains behind, and one huge crag with
     two horns; the last opponent stands between them, and the road (climb) goes up to there in full view, a red flag at every bend. In pixels. */
  const CRAG = [[1552, 424], [1578, 384], [1596, 340], [1612, 300], [1624, 262], [1640, 236], [1646, 200], [1660, 172], [1664, 130], [1674, 100], [1679, 60], [1684, 34], [1690, 62], [1694, 96], [1702, 134], [1762, 134], [1768, 104], [1776, 80], [1782, 40], [1787, 14], [1794, 48], [1799, 92], [1811, 124], [1816, 168], [1832, 204], [1838, 244], [1856, 280], [1866, 322], [1890, 366], [1900, 424]];
  function silver(p, climb, pave) {
    const NIGHT = ['#0d1240', '#1a2060', '#2c2f80', '#4a4199', '#7a58ab', '#b578b4', '#e3a3bd'], sky = p.shape([[1590, -20], [1900, -20], [1900, 330], [1700, 330], [1610, 262], [1600, 150], [1578, 80]], { rough: 15, size: 22, seed: 61 }), nw = p.chance;
    p.fill(sky, (x, y) => { const f = Math.max(0, Math.min(5.99, y / 300 * 6)), k = Math.floor(f), mixed = [[.12, .62], [.87, .37]][y % 2][x % 2] < f - k; return nw(x, y, 71) < .008 && y < 190 ? (nw(x, y, 72) < .4 ? '#ffffff' : '#b9c4ff') : NIGHT[k + (mixed ? 1 : 0)]; });
    // northern lights: two ribbons that hang down, brightest at their upper edge
    for (const [y0, len, c, a, s] of [[34, 62, ['#d6fff0', '#6df2c0', '#37b9a8'], 13, 0], [78, 46, ['#e9d4ff', '#b58cff', '#7a5fd6'], 9, 40]]) for (let x = 1560; x < 1888; x++) { const top = y0 + Math.sin((x + s) / 27) * a + Math.sin((x + s) / 9) * 3, l = len * (.55 + .45 * p.cloud(x, s, 7, 73)); for (let j = 0; j < l; j++) { const q = j / l, y = Math.round(top + j); if (sky.has(x, y) && [[.1, .6], [.85, .35]][y % 2][x % 2] > q * 1.05 - (x % 5 === 0 ? .25 : 0)) p.dot(x, y, c[q < .12 ? 0 : q < .5 ? 1 : 2]); } }
    p.disc(1630, 40, 15, 15, '#8f93d8'); p.disc(1630, 40, 12, 12, '#fff8dc'); for (const [x, y, q] of [[1626, 36, 3], [1635, 43, 2], [1627, 46, 2]]) p.disc(x, y, q, q, '#e6dcb8');
    // the mountains behind it
    for (const [x, y, w, h] of [[1625, 262, 92, 104], [1868, 250, 120, 168], [1838, 292, 90, 92], [1650, 300, 80, 92], [1886, 330, 90, 100]]) peak(p, x, y, w, h, DUSK, .3);
    // the crag: every horn and the wall between them has a side in the light and one in the shade, and the snow lies on both
    const crag = p.shape(CRAG, { rough: 2, size: 7, seed: 62 }), wob = (y, k) => Math.sin(y / 17 + k) * 5 + (p.chance(y >> 2, k, 74) - .5) * 5;
    p.fill(crag, (x, y, d) => {
      const lines = [1684 - (y - 34) * .13 + wob(y, 1), 1702 + (y - 134) * .02 + wob(y, 2), 1737 + (y - 134) * .05 + wob(y, 3), 1763 + (y - 134) * .16 + wob(y, 4), 1787 + (y - 14) * .16 + wob(y, 5)], n = lines.filter(q => x >= q).length, lit = n % 2 === 0, near = Math.min(...lines.map(q => Math.abs(x - q)));
      if (d <= 1) return '#262a5c';
      const line = 236 + (p.cloud(x, 3, 11, 75) - .5) * 90 + (lit ? 16 : -26), snow = y < line || (y < line + 90 && p.cloud(x, y >> 2, 5, 76) > .7), hatch = (x + y) % 7 === 0 && p.chance(x, y, 77) < .6;
      if (snow) return lit ? (near < 3 ? '#ffffff' : hatch ? '#cfe0ff' : '#f4f8ff') : (near < 2 ? '#a9b8ee' : hatch ? '#6f7fc4' : '#8c9bdc');
      return lit ? (hatch ? '#7480c4' : p.cloud(x, y, 9, 78) > .6 ? '#99a4dc' : '#8793d0') : (hatch ? '#333a7a' : p.cloud(x, y, 9, 79) > .6 ? '#4b5398' : '#414989');
    });
    // a river of ice down its middle
    const ice = p.join(p.path([[1721, 140], [1717, 190], [1728, 236]], 6), p.path([[1728, 236], [1718, 286], [1736, 330]], 10), p.path([[1736, 330], [1728, 372], [1742, 424]], 15)); p.fill(ice, (x, y, d) => (crag.has(x, y) ? (d <= 1 ? '#4f9fdc' : (y + (x >> 1)) % 9 === 0 ? '#ffffff' : d < 4 ? '#8fdcff' : '#c4f1ff') : undefined));
    // clouds at the edge of the night and at its sides, never over the road
    const puff = (x, y, k) => { const l = [[0, 0, 11, 9], [-11, 3, 9, 6], [11, 3, 9, 6], [-20, 5, 7, 4], [20, 5, 7, 4], [5, -5, 8, 7]]; for (const [c, dx, dy] of [['#aab2e0', 0, 2], ['#ccd3f2', 0, 1], ['#f4f6ff', -1, -1]]) for (const [a, b, rx, ry] of l) for (let Y = Math.round(y + (b - ry) * k); Y <= y + 6 * k + dy; Y++) for (let X = Math.round(x + (a - rx) * k); X <= x + (a + rx) * k + 1; X++) if (((X - dx - x) / k - a) ** 2 / rx ** 2 + ((Y - dy - y) / k - b) ** 2 / ry ** 2 <= 1 && climb.depth(X, Y) < -2) p.dot(X, Y, c); };
    for (const q of [[1592, 14, 1], [1578, 58, .8], [1590, 104, 1.1], [1584, 150, 1], [1604, 196, 1], [1592, 232, .9], [1622, 256, .8], [1880, 214, .8], [1868, 302, 1], [1576, 418, 1], [1884, 408, 1.1]]) puff(...q);
    pave({ on: climb.on.map((v, i) => (v && (i / p.w < 142 || crag.has(i % p.w, (i / p.w) | 0)) ? 1 : 0)), depth: climb.depth }, true);
    for (const [x, y] of ROADS[ROADS.length - 1].slice(4, -1)) { const X = Math.round(x / PX) + (x > 4330 ? 7 : -8), Y = Math.round(y / PX) + 2; p.rect(X, Y - 13, 1, 13, '#2b1d3a'); for (let i = 0; i < 4; i++) p.rect(X + 1, Y - 13 + i, 8 - Math.abs(i * 2 - 3), 1, '#ff3b45'); }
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
  // a town: what stands close round its gym (dx, dy: from the middle of the building; the foot of each), so that it moves along with it. Left free: the roads, and the i at the lower right corner
  const town = (id, l) => l.map(([k, dx, dy, ...o]) => [k, SPOT[id][0] + dx, SPOT[id][1] + dy, ...o]), TOWNS = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'];
  const STANDS = [
    ...town('B1', [['house', -112, -62, PEWTER], ['house', -112, -14, PEWTER, 1], ['house', -114, 74, PEWTER], ['house', 116, -62, PEWTER, 1], ['house', 116, -14, PEWTER], ['house', 122, 82, PEWTER, 1], ['tower', 84, 156, PEWTER, 30, 1], ['house', -70, 150, PEWTER], ['rock', -112, 128, '#a08470'], ['rock', 40, -122, '#a08470']]),
    ...town('B2', [['house', -112, -56, CERULEAN], ['house', -112, -6, CERULEAN, 1], ['house', -112, 44, CERULEAN], ['house', 118, -56, CERULEAN, 1], ['house', 118, -6, CERULEAN], ['house', 118, 40, CERULEAN, 1], ['fountain', 74, 140], ['house', -70, 148, CERULEAN]]), ['boat', 930, 165, '#4b98e0'],
    ['pylon', 1024, 470], ['pylon', 756, 470], ['pylon', 1030, 690], ['pylon', 760, 690], ['coil', 890, 375], ['coil', 835, 725], ['coil', 950, 725],
    ...town('B3', [['house', -112, -62, VERMILION], ['house', -112, -12, VERMILION, 1], ['house', -112, 38, VERMILION], ['house', 118, -62, VERMILION, 1], ['house', 118, -10, VERMILION], ['tower', -118, 104, VERMILION, 26, 1]]), ['pier', 1190, 1050, 16], ['boat', 1250, 1035, '#e5383b'], ['boat', 1110, 1040, '#ffd23f'],
    ['boat', 1370, 130, '#e5383b'], ['boat', 1410, 420, '#ffd23f'], ['rock', 1590, 60], ['pier', 1646, 258, 22],
    ...town('B4', [['house', -108, -56, CELADON], ['house', -108, -6, CELADON, 1], ['house', -108, 84, CELADON], ['tower', 120, -6, CELADON, 24, 4], ['house', 126, 96, CELADON, 1], ['house', -62, 150, CELADON], ['flowers', -20, 146, 6], ['fountain', 104, 146], ['flowers', -30, -118, 5]]),
    ['grave', 1430, 600], ['grave', 1475, 590], ['grave', 1520, 602], ['grave', 1565, 590], ['grave', 1610, 602], ['grave', 1402, 905], ['grave', 1396, 960], ['grave', 1430, 1010], ['grave', 1480, 1025], ['grave', 1530, 1012], ['grave', 1580, 1028], ['house', 1402, 700, LAVENDER], ['house', 1402, 750, LAVENDER, 1], ['house', 1402, 800, LAVENDER],
    ...town('B6', [['tower', -112, 18, SAFFRON, 22, 5], ['tower', 120, 18, SAFFRON, 24, 7], ['house', -112, 96, SAFFRON], ['house', 126, 104, SAFFRON, 1], ['tower', -20, 160, SAFFRON, 24, 1], ['house', -72, 156, SAFFRON, 1], ['house', 44, 156, SAFFRON]]),
    ['fence', 2095, 425, 16], ['fence', 2095, 60, 16], ['house', 2350, 452, '#c98f4a'],
    ...town('B5', [['house', -108, -56, FUCHSIA], ['house', -108, -6, FUCHSIA, 1], ['house', -108, 84, FUCHSIA], ['house', 118, -56, FUCHSIA, 1], ['house', 118, -6, FUCHSIA], ['house', 130, 92, FUCHSIA, 1], ['tower', -40, 154, FUCHSIA, 28, 1], ['house', 34, 150, FUCHSIA], ['flowers', -24, -118, 4]]),
    ...town('B7', [['house', -108, -56, CINNABAR], ['house', -108, -6, CINNABAR, 1], ['house', -108, 92, CINNABAR], ['tower', 124, -34, CINNABAR, 24, 2], ['house', 128, 66, CINNABAR], ['house', -64, 150, CINNABAR], ['house', -6, 154, CINNABAR, 1]]), ['rock', 2085, 1030], ['rock', 2690, 960], ['rock', 2060, 720],
    ['rock', 2770, 90, '#a9d4ec'], ['rock', 3080, 130, '#a9d4ec'], ['rock', 3060, 260, '#a9d4ec'], ['rock', 2760, 330, '#a9d4ec'], ['boat', 3125, 60, '#4b98e0'],
    ...town('B8', [['house', -112, -76, VIRIDIAN], ['house', -112, -28, VIRIDIAN, 1], ['house', -112, 70, VIRIDIAN], ['tower', 126, -64, VIRIDIAN, 28, 1], ['house', 118, -4, VIRIDIAN], ['house', 122, 112, VIRIDIAN, 1], ['house', -66, 150, VIRIDIAN, 1], ['fountain', 10, 150]]),
    ['cave', 2790, 975], ['cave', 3165, 985],
    ['hall', 3600, 420], ['column', 3290, 560], ['column', 3290, 668], ['column', 3540, 555], ['column', 3540, 668], ['column', 3600, 555], ['column', 3600, 668], ['column', 3660, 555], ['column', 3660, 668],
  ];
  const WIRES = [[[756, 470], [1024, 470]], [[760, 690], [1030, 690]]];

  // ---------------- the land ----------------
  let made = null;
  function paint() {
    const p = TL.pixels(W / PX, H / PX), w = p.w, h = p.h, R = (l, rough = 9, size = 30, seed = 1) => p.shape(px(l), { rough, size, seed }), all = p.shape([[-9, -9], [w + 9, -9], [w + 9, h + 9], [-9, h + 9]]);
    // water: Cerulean's lake, the river past the Power Plant, the bay of the S.S. Anne, Vermilion's harbour, the sea round Cinnabar, the cold one round Seafoam
    const islands = p.join(R([[2130, 650], [2370, 610], [2625, 650], [2668, 860], [2620, 1010], [2220, 1020], [2110, 890]], 6, 20, 4), R([[2790, 40], [2910, 10], [3030, 50], [3045, 280], [2930, 345], [2785, 310]], 4, 18, 6));
    const sea = p.join(R([[850, 60], [985, 40], [1010, 150], [975, 255], [860, 250]], 6, 20, 25), p.path(px([[930, -20], [920, 80]]), 13), p.path(px([[1330, 380], [1370, 560], [1340, 700], [1290, 860], [1270, 980]]), 12), R([[1270, -80], [1660, -80], [1652, 180], [1640, 400], [1560, 430], [1380, 430], [1290, 300]], 8, 26, 21),
      R([[700, 1035], [900, 1020], [1040, 1035], [1180, 1030], [1250, 985], [1330, 970], [1370, 1040], [1360, 1240], [680, 1240]], 6, 26, 23), R([[2060, 590], [2360, 560], [2670, 580], [2712, 760], [2712, 1240], [2030, 1240], [2045, 800]], 7, 26, 24), R([[2715, -80], [3200, -80], [3170, 200], [3080, 350], [2820, 385], [2730, 300]], 8, 26, 22));
    const land = p.join({ on: all.on.map((v, i) => (v && (!sea.on[i] || islands.on[i]) ? 1 : 0)) }), wet = (x, y) => !land.has(x, y), ways = ROADS.map(r => p.path(px(r), 8)), road = p.join(...ways), climb = ways[ways.length - 1];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = -land.depth(x, y); if (d < 0) continue; const wave = (x + (y >> 2) * 7) % 22; p.dot(x, y, d < 1 ? '#e2f4ff' : (y & 3) === 1 && wave < 4 && p.chance((x + (y >> 2) * 7) / 22, y >> 2, 4) < .2 ? '#8fc6f0' : d < 5 + p.cloud(x, y, 9, 3) * 4 ? '#86c4f0' : '#6caee8'); }
    // what each part is made of: [shape, light, dark]
    const Z = {
      towns: [p.join(...TOWNS.map((id, i) => { const [x, y] = SPOT[id]; return R([[x - 150, y - 105], [x - 90, y - 138], [x + 100, y - 138], [x + 158, y - 100], [x + 164, y + 110], [x + 110, y + 166], [x - 100, y + 166], [x - 150, y + 100]], 5, 16, 50 + i); })), '#ddd5b0', '#d5cca4'],
      moon: [R([[-60, 620], [380, 640], [450, 800], [420, 1240], [-60, 1240]], 9, 24, 31), '#c4a57f', '#b99871'], plant: [R([[745, 380], [1035, 370], [1050, 700], [760, 745], [725, 560]], 8, 24, 32), '#d9d08c', '#cfc57e'], tomb: [R([[1310, 560], [1660, 560], [1690, 800], [1680, 1240], [1340, 1240]], 8, 24, 33), '#b9a6cf', '#ad99c6'],
      safari: [R([[2070, -60], [2390, -60], [2390, 440], [2090, 450]], 8, 24, 34), '#dcc774', '#d0b963'], fire: [R([[2060, 590], [2640, 590], [2690, 760], [2690, 1240], [2040, 1240]], 1, 24, 35), '#cf9a7a', '#c58c6b'], ice: [R([[2740, -60], [3100, -60], [3080, 370], [2760, 370]], 2, 24, 36), '#f2f8ff', '#e2effb'],
      victory: [R([[2720, 700], [2900, 690], [3190, 720], [3230, 1240], [2710, 1240]], 9, 26, 37), '#c4a57f', '#b99871'], indigo: [R([[3250, -60], [3960, -60], [3930, 400], [3950, 800], [3900, 1240], [3220, 1240], [3270, 700]], 12, 34, 38), '#c3c6d4', '#b7bacb'], silver: [R([[3930, -60], [4900, -60], [4900, 1240], [3880, 1240], [3930, 800], [3900, 400]], 12, 34, 39), '#e9ecfa', '#dadff3'],
    }, zones = Object.values(Z), of = (x, y) => zones.find(q => q[0].has(x, y));
    p.fill(land, (x, y, d) => { const near = d < 6 && (sea.depth(x, y) > -7 || islands.has(x, y)); if (near && d < 4) return '#efdfae'; const z = of(x, y), patch = p.cloud(x, y, 30, 13) > .55; if (z) return patch ? z[1] : z[2]; return p.chance(x >> 1, y, 12) < .012 ? '#76bb63' : p.chance(x, y, 14) < .0016 ? '#fff3b0' : patch ? '#9ad47a' : '#90cc70'; });
    const pave = (shape, snow) => p.fill(shape, (x, y, d) => (wet(x, y) ? (d < 2 ? '#7d5638' : (x + y) % 5 === 0 ? '#a37348' : '#c79762') : d < 2 ? (snow ? '#8794b8' : '#b99a62') : snow ? (y % 3 ? '#fdfaf0' : '#d9deeb') : '#f3e2b0')); pave(road);
    // what stands on it, from the back to the front: nothing wild where a tile or a house will stand, or on a road
    const things = [], put = (y, draw) => things.push([y, draw]), under = (x, y, m) => Object.entries(SPOT).some(([id, [a, b]]) => { const [tw, th] = size(id), X = x * PX, Y = y * PX; return Math.abs(X - a) < tw / 2 + m && Y > b - th / 2 + 10 && Y < b + th / 2 + m; }), built = (x, y) => STANDS.some(([k, a, b]) => Math.abs(a / PX - x) < (k === 'hall' ? 52 : k === 'fence' ? 0 : 19) && y - b / PX < 15 && b / PX - y < (k === 'tower' || k === 'hall' ? 44 : 24));
    // would a mountain or a tree there hide a piece of road?
    const hides = (x, y, bw, bh) => { for (let j = 0; j <= bh; j++) for (let i = Math.floor(-bw / 2 * j / bh) - 2; i <= bw / 2 * j / bh + 2; i++) if (road.has(x + i, y - bh + j)) return true; return false; };
    const free = (x, y, r, m) => road.depth(x, y) < -r && land.depth(x, y) > 6 && !under(x, y, m) && !built(x, y);
    const range = (zone, c, step, size, cap, many = 1) => { for (let y = 10; y < h + 20; y += step * .6) for (let x = (Math.round(y / (step * .6)) % 2) * step / 2 - 4; x < w; x += step) { const X = Math.round(x + (p.chance(x, y, 31) - .5) * 10), Y = Math.round(y + (p.chance(x, y, 32) - .5) * 6), s = size * (.7 + p.chance(x, y, 33) * .6); if (p.chance(x, y, 34) < many && zone.has(X, Y - 3) && free(X, Y, 8, -20) && !hides(X, Y, s * 1.35, s)) put(Y, () => peak(p, X, Y, Math.round(s * 1.35), Math.round(s), c, cap)); } };
    range(Z.moon[0], ROCK, 42, 32, .22); range(Z.ice[0], ICE, 30, 20, .4); range(Z.victory[0], ROCK, 42, 34, .2); range(Z.indigo[0], STONE, 62, 40, .3, .7);
    put(715 / PX, () => { peak(p, 2370 / PX, 715 / PX, 92, 58, LAVA, .2, 6); for (const [x, y, r] of [[2368, 556, 7], [2386, 540, 9], [2412, 528, 7]]) p.disc(x / PX, y / PX, r, r * .6, '#c4c8d0'); for (const [x, n] of [[-3, 16], [2, 24], [6, 12]]) for (let j = 0; j < n; j++) p.dot(2370 / PX + x + Math.sin(j / 3) * 2, 715 / PX - 50 + j, '#ff8a3a'); });
    put(1040 / PX, () => silver(p, climb, pave));
    for (const [k, x, y, ...o] of STANDS) put(y / PX, () => MARKS[k](p, Math.round(x / PX), Math.round(y / PX), ...o));
    put(692 / PX, () => WIRES.forEach(([[a, b], [c, d]]) => [-8, 8].forEach(s => { const n = Math.max(Math.abs(c - a), Math.abs(d - b)) / PX; for (let i = 0; i <= n; i++) p.dot((a + (c - a) * i / n) / PX + s, (b + (d - b) * i / n) / PX - 22 + Math.sin(i / n * Math.PI) * 7, '#4a5366'); })));
    const woods = [R([[-60, -60], [420, -60], [430, 250], [360, 420], [-60, 440]], 8, 26, 41), R([[2400, -60], [2700, -60], [2690, 130], [2410, 130]], 8, 26, 42), R([[2740, 400], [3240, 390], [3250, 690], [2760, 690]], 8, 26, 43)];
    for (let y = 6; y < h + 8; y += 8) for (let x = (y % 2) * 6; x < w; x += 11) {
      const X = Math.round(x + (p.chance(x, y, 42) - .5) * 5), Y = Math.round(y + (p.chance(x, y, 43) - .5) * 4), thick = woods.some(q => q.has(X, Y)), z = of(X, Y), dry = z === Z.safari; if (Y > h - 3 || !free(X, Y, thick ? 6 : 9, -12) || hides(X, Y, 24, 12)) continue;
      if (p.chance(x, y, 45) < (thick ? .9 : dry ? .2 : z ? 0 : p.cloud(X, Y, 40, 44) > .66 ? .6 : .03)) { const c = TREES[dry ? 2 : thick ? 1 : 0]; put(Y, () => p.stamp(TREE, c, X - 6, Y - 10)); }
    }
    things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); p.recolour(calm);
    return { p, road };
  }
  const picture = () => (made === null ? (made = TL.pixels.can() ? paint().p.url() : '') : made);
  // the mat: its edge, the land on it, and at both ends the last of the roll
  const svg = () => { const end = x => `<rect x="${x}" y="2" width="34" height="${H - 4}" rx="10" fill="url(#matend)" stroke="#6b4a24" stroke-width="3"/>`;
    return `<svg class="mapsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="matend"><stop offset="0" stop-color="#b89a63"/><stop offset=".4" stop-color="#fbf0cf"/><stop offset="1" stop-color="#a5854e"/></linearGradient></defs><rect x="20" y="6" width="${W - 40}" height="${H - 12}" fill="#f3e6c3" stroke="#6b4a24" stroke-width="3"/><svg x="32" y="16" width="${W - 64}" height="${H - 32}" viewBox="32 16 ${W - 64} ${H - 32}"><image href="${picture()}" width="${W}" height="${H}" preserveAspectRatio="none" style="image-rendering:pixelated"/></svg>${end(6)}${end(W - 40)}</svg>`; };
  return { calm, paint, W, H, PX, BW, BH, DW, DH, SPOT, LOST, RINGS, ROADS, STANDS, MARKS, ring, size, at, picture, svg };
})();
