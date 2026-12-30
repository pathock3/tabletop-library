/* =====================================================================
   Pokémon Roll!: the map of Kanto that everything on the map screen stands on (Patrick, December 30, 2026: "if it felt more like a map with
   different locations, like drawing from classic maps of Kanto"). SPOT says where each place, trainer and visitor stands, in the map's own
   units (W x H); PokemonRollKanto.picture() paints the land under them with the engine's pixels (engine/pixels.js), one pixel being PX units.
   Move a place: change its SPOT, and its town, road and houses below.
   ===================================================================== */
const PokemonRollKanto = (() => {
  'use strict';
  const W = 2560, H = 1000, PX = 2.5;
  // the middle of each: the wild places by their node's id, the trainers, who comes to visit, and where a hiding legendary is announced
  const SPOT = {
    F: [270, 165], E4: [420, 440], E: [150, 500], L9: [165, 815], B1: [690, 175], L1: [690, 475], B8: [690, 800], L2: [935, 185], B2: [1200, 175], V_bill: [1500, 170], L3: [2080, 190],
    B4: [1130, 480], B6: [1430, 480], V_dojo: [1690, 480], L5: [1960, 480], B3: [1455, 815], L4: [1690, 820], B7: [920, 835], L7: [1180, 850], L8: [1900, 850], B5: [2165, 790], L6: [2410, 660], legend: [2410, 270],
  };
  const at = n => SPOT[n.final ? 'F' : n.elite ? 'E' : n.id];
  // the towns: their name, where it is written, the colour of their roofs (each town has its own), their houses
  const TOWNS = [
    ['Indigo Plateau', 235, 326, '#6a6fc4', []], ['Pewter City', 655, 336, '#8f959e', [[545, 120], [545, 215], [830, 95], [560, 290]]], ['Viridian City', 690, 648, '#3fa45b', [[480, 790], [535, 860], [555, 700], [440, 850]]],
    ['Pallet Town', 560, 975, '#f0f0ea', [[640, 965], [730, 960]]], ['Cerulean City', 1165, 336, '#3f8fdc', [[1060, 90], [1065, 290], [1335, 100], [1080, 200]]], ['Celadon City', 1095, 641, '#7cc05a', [[985, 420], [985, 520], [1000, 610]]],
    ['Saffron City', 1395, 641, '#e8b52e', [[1282, 400], [1282, 480], [1282, 570], [1575, 410], [1560, 610], [1820, 420]]], ['Lavender Town', 1925, 618, '#a77fd6', [[1850, 540], [2085, 430], [2085, 530]]],
    ['Vermilion City', 1420, 976, '#ee8a45', [[1322, 740], [1322, 830], [1325, 920]]], ['Fuchsia City', 2130, 951, '#e86a9c', [[2300, 830], [2310, 910], [2050, 910]]], ['Cinnabar Island', 1135, 990, '#d64a3a', []],
  ];
  const ROADS = [
    [[690, 960], [690, 700], [690, 300], [690, 280]], [[690, 850], [420, 905], [165, 905], [165, 700], [165, 620]], [[165, 610], [290, 600], [420, 575], [420, 330], [270, 300]], [[690, 290], [935, 300], [1200, 295]], [[1200, 295], [1290, 300], [1500, 300]],
    [[1290, 300], [1282, 620], [1130, 620]], [[1130, 610], [1430, 615], [1700, 612], [1960, 605]], [[1500, 300], [1800, 310], [2080, 305]], [[2080, 300], [2100, 610], [1960, 605]], [[1440, 610], [1455, 700], [1455, 940]], [[1455, 885], [1610, 885]],
    [[2100, 610], [2165, 680], [2165, 915]], [[2165, 915], [2350, 790], [2410, 780]],
  ];
  const SEA = [[[735, 950], [860, 950]], [[1230, 945], [1560, 975], [1890, 965], [2070, 930]]];          // the ways over the water
  const px = l => l.map(([x, y]) => [x / PX, y / PX]);

  // ---------------- small drawings ----------------
  const TREE = ['...oooooo...', '..ollllggo..', '.ollgllgggo.', 'ollggggggddo', 'olggglggggdo', 'ogggggggdgdo', 'ogdgggdggddo', '.oddggdgddo.', '..ooddddoo..', '....obbo....', '....obbo....'];
  const TREES = [{ o: '#1c4a30', l: '#7cc46a', g: '#4aa054', d: '#2f7a45', b: '#7a5232' }, { o: '#173f2c', l: '#5fae5c', g: '#38884a', d: '#25683c', b: '#6b472c' }, { o: '#4a4a1c', l: '#d9cf6a', g: '#a9b04a', d: '#7f8a38', b: '#7a5232' }];
  const HOUSE = ['....oooooooooo....', '..oorrrrrrrrrroo..', '.orrhhhhhhhhhrrro.', 'orrhhhhhhhhhhhrrro', 'orrrrrrrrrrrrrrrro', 'odddddddddddddddd' + 'o', '.owwwwwwwwwwwwwwo.', '.owkkkwwwwwwkkkwo.', '.owkckwwbbwwkckwo.', '.owkkkwwbbwwkkkwo.', '.owwwwwwbbwwwwwwo.', '.ooooooooooooooo' + 'o.'];
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const roofs = c => ({ o: '#2b2430', r: c, h: mix(c, '#ffffff', .35), d: mix(c, '#000000', .3), w: '#fbf3df', k: '#3d4a66', c: '#bfe6ff', b: '#8a5a36' });
  const ROCK = { line: '#43342f', lit: '#c9a27e', mid: '#a57d60', dark: '#7d5b48', snow: '#fbfbff' }, STONE = { line: '#38405c', lit: '#aeb6d2', mid: '#8a93b6', dark: '#666f96', snow: '#ffffff' }, LAVA = { line: '#3a201c', lit: '#a8614a', mid: '#874634', dark: '#612e24', snow: '#ffb52e' }, ICE = { line: '#4b7fae', lit: '#ffffff', mid: '#d5efff', dark: '#a5d3f0', snow: '#ffffff' };
  // a mountain w pixels wide and h high, its foot at (cx, y): lit from the left, with a cap
  function peak(p, cx, y, w, h, c, cap = .3) {
    for (let j = 0; j <= h; j++) {
      const q = j / h, a = Math.round(cx - w / 2 * q - (p.chance(cx, j >> 1, 3) - .5) * 2), b = Math.round(cx + w / 2 * q + (p.chance(cx, j >> 1, 4) - .5) * 2), ridge = cx + Math.round((p.chance(cx, j >> 2, 5) - .4) * 4 + q * 2);
      for (let x = a; x <= b; x++) p.dot(x, y - h + j, x === a || x === b || !j ? c.line : q < cap + (p.chance(x, cx, 6) - .5) * .14 ? (x < ridge + 2 ? c.snow : mix(c.snow, c.dark, .35)) : x < ridge ? ((x + j) % 7 === 0 && p.chance(x, j, 7) < .5 ? c.mid : c.lit) : (x - ridge < 3 ? c.mid : c.dark));
    }
  }

  // ---------------- the land ----------------
  let made = null;
  function paint() {
    const p = TL.pixels(W / PX, H / PX), w = p.w, h = p.h, R = (l, rough = 7, size = 26, seed = 1) => p.shape(px(l), { rough, size, seed });
    const land = p.join(
      R([[-60, -60], [2270, -60], [2250, 100], [2235, 250], [2210, 420], [2270, 520], [2620, 500], [2620, 830], [2420, 930], [2070, 985], [2010, 890], [2040, 740], [1960, 690], [1800, 685], [1570, 700], [1580, 940], [1530, 1010], [1330, 1000], [1295, 890], [1295, 690], [1000, 655], [800, 650], [790, 860], [770, 1060], [-60, 1060]]),
      R([[822, 800], [850, 728], [1060, 712], [1215, 735], [1262, 850], [1215, 945], [1010, 958], [850, 940]], 4, 18, 4), R([[1780, 860], [1830, 765], [1940, 755], [1995, 850], [1950, 945], [1840, 955]], 5, 16, 6), R([[2310, 260], [2370, 180], [2460, 185], [2520, 270], [2480, 370], [2370, 380]], 5, 16, 8));
    const pond = p.join(R([[1325, 200], [1385, 190], [1395, 330], [1375, 390], [1320, 380]], 4, 14, 9), p.path(px([[1370, -20], [1350, 90], [1355, 250]]), 11), R([[850, 560], [930, 545], [960, 590], [900, 630], [840, 610]], 4, 14, 12));
    const dry = { on: land.on.map((v, i) => (v && !pond.on[i] ? 1 : 0)) }, isle = p.join(dry), wet = (x, y) => !isle.has(x, y);
    const roads = ROADS.map(l => p.path(px(l), 9)), road = p.join(...roads);
    // the sea: lighter at the coast, foam along it, small waves
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const d = -isle.depth(x, y); if (d < 0) continue; const far = d > 26 + p.cloud(x, y, 20, 2) * 18, near = d < 5 + p.cloud(x, y, 9, 3) * 4, wave = (x + (y >> 2) * 7) % 16;
      p.dot(x, y, d < 1 ? '#eafaff' : d === 2 && p.chance(x >> 2, y >> 1, 9) < .55 ? '#cdeeff' : (y & 3) === 1 && wave < 4 && p.chance((x + (y >> 2) * 7) >> 4, y >> 2, 4) < .3 ? (near ? '#a6dcfa' : '#6db3f2') : near ? '#74bff5' : far ? '#3a7fd6' : '#4f97e6');
    }
    // the land: a beach, then grass in two greens, and what each part of Kanto is made of
    const zones = [
      [R([[-60, -60], [520, -60], [560, 260], [520, 620], [360, 700], [330, 1060], [-60, 1060]], 9, 30, 21), ['#b3a68e', '#a99b83', '#8f826c']], [R([[790, -60], [1060, -60], [1050, 150], [1070, 330], [1000, 390], [820, 370], [780, 200]], 8, 22, 22), ['#c4a57f', '#b99871', '#9b7c5a']],
      [R([[1680, -60], [1960, -60], [1940, 200], [1920, 400], [1760, 420], [1680, 300]], 8, 22, 23), ['#c4a57f', '#b99871', '#9b7c5a']], [R([[1820, 370], [2120, 370], [2150, 640], [1980, 690], [1810, 640]], 8, 24, 24), ['#b9a6cf', '#ad99c6', '#917cb0']],
      [R([[2260, 510], [2620, 480], [2620, 860], [2390, 850], [2270, 720]], 8, 24, 25), ['#dcc774', '#d0b963', '#b39a48']], [R([[812, 700], [1275, 700], [1275, 970], [812, 970]], 1, 20, 26), ['#c98f6e', '#bb7f60', '#96604a']], [R([[1770, 740], [2010, 740], [2010, 970], [1770, 970]], 2, 20, 27), ['#eaf6ff', '#dcefff', '#b9d9f0']],
      [R([[1950, -60], [2260, -60], [2250, 300], [1960, 330]], 7, 22, 28), ['#cfc98a', '#c3bc7b', '#a59d5e']],
    ];
    p.fill(isle, (x, y, d) => {
      if (d < 4 + p.cloud(x, y, 10, 5) * 3) return p.chance(x, y, 11) < .06 ? '#d8bd83' : d < 2 ? '#d9bf86' : '#f1dfa8';
      const z = zones.find(q => q[0].has(x, y)), tuft = p.chance(x >> 1, y, 12) < .035, patch = p.cloud(x, y, 22, 13) > .55; if (z) return tuft ? z[1][2] : patch ? z[1][0] : z[1][1];
      return tuft ? '#5fae55' : p.chance(x, y, 14) < .0022 ? '#fff3b0' : p.chance(x, y, 15) < .0016 ? '#ff9db5' : patch ? '#93d36f' : '#86c964';
    });
    // the towns' squares, the roads, a bridge wherever a road meets water
    for (const [name, , , , houses] of TOWNS) for (const [x, y] of houses) p.disc(x / PX, y / PX + 4, 15, 9, '#e6d3a1');
    p.fill(road, (x, y, d) => (wet(x, y) ? (d < 2 ? '#6b4426' : (x + y) % 5 === 0 ? '#8a5a33' : '#b98450') : d < 2 ? '#c2a267' : p.chance(x, y, 16) < .05 ? '#dcc48b' : '#f0dda6'));
    for (const l of SEA) { const s = p.path(px(l), 2.4); p.fill(s, (x, y) => (wet(x, y) && (x >> 2) % 3 ? '#e9f8ff' : undefined)); }
    p.rect(1575 / PX, 868 / PX, 26, 13, '#6b4426'); for (let i = 0; i < 24; i += 3) p.rect(1577 / PX + i, 870 / PX, 2, 11, '#b98450');          // the harbour's pier
    // what stands on it, from the back to the front
    const things = [], put = (y, draw) => things.push([y, draw]), far = (x, y, r) => road.depth(x, y) < -r && isle.depth(x, y) > 7, town = (x, y) => TOWNS.some(t => t[4].some(([a, b]) => Math.abs(a / PX - x) < 17 && Math.abs(b / PX - y) < 15));
    const range = (zone, c, step, size, cap) => { for (let y = 14; y < h + 20; y += step * .55) for (let x = (Math.round(y / (step * .55)) % 2) * step / 2 - 4; x < w; x += step) { const X = Math.round(x + (p.chance(x, y, 31) - .5) * 9), Y = Math.round(y + (p.chance(x, y, 32) - .5) * 6), s = size * (.7 + p.chance(x, y, 33) * .6); if (zone.has(X, Y - 3) && far(X, Y, 7) && far(X, Y - 6, 4) && !town(X, Y)) put(Y, () => peak(p, X, Y, Math.round(s * 1.25), Math.round(s), c, cap)); } };
    range(zones[0][0], STONE, 46, 34, .3); range(zones[1][0], ROCK, 36, 30, .24); range(zones[2][0], ROCK, 36, 32, .18); range(zones[6][0], ICE, 24, 20, .4);
    put(1000, () => { }); put(745 / PX, () => { peak(p, 1057 / PX, 790 / PX, 66, 44, LAVA, .2); p.disc(1057 / PX, 677 / PX, 6, 4, '#8b8f98'); p.disc(1068 / PX, 664 / PX, 8, 5, '#a9adb6'); p.disc(1085 / PX, 650 / PX, 6, 4, '#c4c8d0'); });
    const wood = R([[560, 350], [840, 340], [860, 500], [830, 640], [560, 640], [540, 480]], 8, 24, 41);
    for (let y = 6; y < h + 8; y += 7) for (let x = (y % 2) * 5; x < w; x += 10) {
      const X = Math.round(x + (p.chance(x, y, 42) - .5) * 5), Y = Math.round(y + (p.chance(x, y, 43) - .5) * 4), thick = wood.has(X, Y), z = zones.findIndex(q => q[0].has(X, Y)); if (!far(X, Y, thick ? 5 : 8) || town(X, Y)) continue;
      const many = thick ? .95 : z === 4 ? .1 : z >= 0 ? (z === 3 ? .06 : 0) : p.cloud(X, Y, 34, 44) > .6 ? .62 : .05; if (p.chance(x, y, 45) < many) { const c = TREES[z === 4 ? 2 : thick ? 1 : p.chance(x, y, 46) < .5 ? 0 : 1]; put(Y, () => { p.disc(X, Y, 6, 2, thick ? '#2c6b3d' : z === 4 ? '#b39a48' : '#5fae55'); p.stamp(TREE, c, X - 6, Y - 10); }); }
    }
    for (const [name, , , roof, houses] of TOWNS) houses.forEach(([x, y], i) => put(y / PX + 6, () => p.stamp(HOUSE, roofs(roof), x / PX - 9, y / PX - 6, i % 2)));
    // Lavender's graves, the Power Plant's pylons, the Safari Zone's fence, rocks in the sea
    for (const [x, y] of [[1840, 440], [1860, 470], [1835, 480], [2095, 480], [2060, 385], [1880, 400]]) put(y / PX, () => { p.rect(x / PX, y / PX - 6, 5, 6, '#6d6488'); p.rect(x / PX + 1, y / PX - 7, 3, 6, '#dcd6ea'); });
    for (const [x, y] of [[1985, 120], [1985, 250], [2175, 90], [2178, 250]]) put(y / PX, () => { const X = x / PX, Y = y / PX; p.rect(X, Y - 22, 1, 22, '#4a5366'); p.rect(X + 5, Y - 22, 1, 22, '#4a5366'); for (let i = 0; i < 22; i++) p.dot(X + (i % 10 < 5 ? i % 5 : 5 - i % 5), Y - i, '#7f8aa3'); p.rect(X - 4, Y - 20, 14, 2, '#4a5366'); p.dot(X - 4, Y - 22, '#ffd23f'); p.dot(X + 9, Y - 22, '#ffd23f'); });
    for (let x = 2275; x < 2550; x += 22) put(545 / PX, () => { p.rect(x / PX, 545 / PX - 7, 2, 8, '#7a5232'); p.rect(x / PX, 545 / PX - 5, 9, 1, '#a9794c'); p.rect(x / PX, 545 / PX - 2, 9, 1, '#a9794c'); });
    for (const [x, y] of [[1290, 1000], [1620, 725], [1790, 730], [2030, 960], [2330, 90], [2340, 450], [2520, 120], [1745, 980]]) put(y / PX, () => { if (!wet(x / PX | 0, y / PX | 0)) return; p.disc(x / PX, y / PX, 7, 3, '#cdeeff'); p.disc(x / PX, y / PX - 2, 5, 4, '#5d5560'); p.disc(x / PX - 1, y / PX - 3, 3, 2, '#9a909c'); });
    things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    return p.url();
  }
  const picture = () => (made === null ? (made = TL.pixels.can() ? paint() : '') : made);
  // the land and the names of its towns, as one drawing
  const svg = () => `<svg class="mapsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#86c964"/><image href="${picture()}" width="${W}" height="${H}" preserveAspectRatio="none" style="image-rendering:pixelated"/><g class="towns">${TOWNS.map(([n, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle">${n}</text>`).join('')}</g></svg>`;
  return { W, H, SPOT, TOWNS, at, picture, svg };
})();
