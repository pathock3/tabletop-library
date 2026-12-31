/* =====================================================================
   Pokémon Roll!: the map everything on the map screen stands on: a version of Kanto that goes from left to right in the order you play (Patrick,
   December 31, 2026: "I want it to progress left to right … even though that's not the literal shape of Kanto"), from Viridian Forest to a mountain
   like Mt. Silver behind the last opponent. SPOT says where each place, trainer and visitor stands, in the map's own units (W x H);
   PokemonRollKanto.picture() paints the land under them with the engine's pixels (engine/pixels.js), one pixel being PX units: nature and roads only,
   in quiet colours (calm), so that what you can touch stands out. Move a place: change its SPOT, and the land and the road below.
   ===================================================================== */
const PokemonRollKanto = (() => {
  'use strict';
  const W = 2960, H = 1150, PX = 2.5, BW = 190, BH = 268, DW = 150, DH = 210;          // (a trainer's building, a deck)
  // the middle of each: the wild places and the trainers by their node's id, who comes to visit, and where a hiding legendary is announced
  const SPOT = {
    L1: [190, 145], B1: [190, 406], L2: [190, 667], V_bill: [190, 986], V_dojo: [190, 986], B2: [540, 178], L3: [540, 439], B3: [540, 700], legend: [540, 986],
    L4: [900, 147], B4: [900, 408], B6: [900, 742], L5: [900, 1003], L6: [1260, 147], B5: [1260, 408], B7: [1260, 742], L7: [1260, 1003], L8: [1620, 147], B8: [1620, 575], L9: [1620, 1003], E: [1960, 575], E4: [2280, 575], F: [2690, 760],
  };
  const at = n => SPOT[n.final ? 'F' : n.elite ? 'E' : n.id], size = id => (/^L/.test(id) ? [DW, DH] : [BW, BH]);
  // the rings: what opens together when a trainer is beaten; and the roads, from a trainer to what they open (they end at the ring, or at the place)
  const RINGS = { B1: ['B2', 'L3', 'B3'], B2: ['L4', 'B4'], B3: ['B6', 'L5'], B4: ['L6', 'B5'], B6: ['B7', 'L7'] }, PAD = 18, SIDE = 30;
  const ring = id => { const l = RINGS[id].map(q => { const [x, y] = SPOT[q], [, h] = size(q); return [x, y - h / 2, y + h / 2]; }), y = Math.min(...l.map(q => q[1])) - PAD, b = Math.max(...l.map(q => q[2])) + PAD; return { x: l[0][0] - BW / 2 - SIDE, y, w: BW + 2 * SIDE, h: b - y }; };
  const ROADS = [
    { from: 'B1', to: 'B1', way: [[285, 406], [350, 400], [414, 406]] }, { from: 'B2', to: 'B2', way: [[635, 178], [700, 190], [774, 178]] }, { from: 'B3', to: 'B3', way: [[635, 700], [700, 720], [774, 742]] },
    { from: 'B4', to: 'B4', way: [[995, 408], [1065, 398], [1134, 408]] }, { from: 'B6', to: 'B6', way: [[995, 742], [1065, 754], [1134, 742]] }, { from: 'B5', to: 'L8', way: [[1355, 380], [1440, 330], [1470, 190], [1536, 160]] }, { from: 'B5', to: 'B8', way: [[1355, 440], [1440, 470], [1510, 540]] },
    { from: 'B7', to: 'B8', way: [[1355, 710], [1440, 680], [1510, 612]] }, { from: 'B7', to: 'L9', way: [[1355, 770], [1450, 792], [1508, 890], [1536, 990]] }, { from: 'B8', to: 'E', way: [[1715, 575], [1785, 590], [1850, 575]] }, { from: 'E', to: 'E4', way: [[2055, 575], [2115, 562], [2170, 575]] }, { from: 'E4', to: 'F', way: [[2375, 590], [2450, 650], [2500, 740], [2580, 765]] },
  ];
  const px = l => l.map(([x, y]) => [x / PX, y / PX]);

  // ---------------- small drawings ----------------
  const TREE = ['...oooooo...', '..ollllggo..', '.ollgllgggo.', 'ollggggggddo', 'olggglggggdo', 'ogggggggdgdo', 'ogdgggdggddo', '.oddggdgddo.', '..ooddddoo..', '....obbo....', '....obbo....'];
  const TREES = [{ o: '#1c4a30', l: '#7cc46a', g: '#4aa054', d: '#2f7a45', b: '#7a5232' }, { o: '#173f2c', l: '#5fae5c', g: '#38884a', d: '#25683c', b: '#6b472c' }, { o: '#4a4a1c', l: '#d9cf6a', g: '#a9b04a', d: '#7f8a38', b: '#7a5232' }];
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const calm = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), y = Math.round(r * .3 + g * .59 + b * .11).toString(16).padStart(2, '0'); return mix(mix(c, '#' + y + y + y, .38), '#c9d0bd', .42); };          // the whole land in quieter colours, closer together
  const ROCK = { line: '#7d5b48', lit: '#c9a27e', mid: '#a57d60', dark: '#8a6650', snow: '#fbfbff' }, STONE = { line: '#666f96', lit: '#aeb6d2', mid: '#8a93b6', dark: '#737ca2', snow: '#ffffff' }, LAVA = { line: '#612e24', lit: '#b46a52', mid: '#94503d', dark: '#743a2c', snow: '#ffb52e' }, ICE = { line: '#86b4d8', lit: '#ffffff', mid: '#d5efff', dark: '#a5d3f0', snow: '#ffffff' }, SILVER = { line: '#5d6b94', lit: '#dfe6f5', mid: '#a9b5d4', dark: '#7683ab', snow: '#ffffff' };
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
    const p = TL.pixels(W / PX, H / PX), w = p.w, h = p.h, R = (l, rough = 9, size = 30, seed = 1) => p.shape(px(l), { rough, size, seed }), all = p.shape([[-9, -9], [w + 9, -9], [w + 9, h + 9], [-9, h + 9]]);
    // water: the bay of the S.S. Anne, the river past Misty, the cold sea round Seafoam, the sea of Vermilion with an island in it, the one round Cinnabar
    const islands = p.join(R([[440, 960], [520, 870], [630, 880], [680, 1000], [620, 1110], [470, 1110]], 5, 20, 8), R([[1150, 930], [1260, 880], [1370, 930], [1370, 1090], [1260, 1130], [1150, 1090]], 4, 18, 4), R([[1545, 120], [1620, 40], [1700, 110], [1700, 230], [1610, 275], [1540, 220]], 4, 18, 6));
    const sea = p.join(R([[770, -80], [1040, -80], [1025, 120], [1010, 262], [790, 262], [770, 120]], 8, 26, 21), R([[1440, -80], [1840, -80], [1800, 200], [1730, 330], [1560, 350], [1450, 250]], 8, 26, 22), R([[370, 850], [560, 838], [750, 870], [745, 1240], [360, 1240]], 8, 26, 23), R([[1105, 868], [1420, 868], [1430, 1240], [1090, 1240]], 6, 26, 24), p.path(px([[718, -20], [700, 90], [712, 240], [694, 330]]), 13), R([[640, 330], [740, 320], [750, 430], [700, 480], [655, 430]], 5, 18, 25));
    const land = p.join({ on: all.on.map((v, i) => (v && (!sea.on[i] || islands.on[i]) ? 1 : 0)) }), wet = (x, y) => !land.has(x, y), road = p.join(...ROADS.map(r => p.path(px(r.way), 8)));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = -land.depth(x, y); if (d < 0) continue; const wave = (x + (y >> 2) * 7) % 22; p.dot(x, y, d < 1 ? '#e2f4ff' : (y & 3) === 1 && wave < 4 && p.chance((x + (y >> 2) * 7) / 22, y >> 2, 4) < .2 ? '#8fc6f0' : d < 5 + p.cloud(x, y, 9, 3) * 4 ? '#86c4f0' : '#6caee8'); }
    // what each part is made of: [shape, light, dark]
    const zones = [
      [R([[-60, 545], [345, 560], [350, 800], [250, 850], [-60, 830]], 8, 24, 31), '#c4a57f', '#b99871', ROCK], [R([[415, 325], [640, 330], [650, 560], [420, 565]], 8, 24, 32), '#d9d08c', '#cfc57e'], [R([[770, 885], [1040, 880], [1050, 1240], [770, 1240]], 8, 24, 33), '#b9a6cf', '#ad99c6'],
      [R([[1080, -60], [1430, -60], [1420, 262], [1090, 262]], 8, 24, 34), '#dcc774', '#d0b963'], [R([[1080, 590], [1430, 600], [1440, 1240], [1080, 1240]], 8, 24, 35), '#cf9a7a', '#c58c6b', LAVA], [R([[1500, -60], [1740, -60], [1740, 320], [1500, 320]], 2, 24, 36), '#f2f8ff', '#e2effb', ICE],
      [R([[1490, 780], [1760, 740], [1800, 1240], [1450, 1240]], 9, 26, 37), '#c4a57f', '#b99871', ROCK], [R([[1810, -60], [2480, -60], [2440, 400], [2470, 800], [2420, 1240], [1790, 1240], [1840, 700]], 12, 34, 38), '#b9b3ac', '#aea79f', STONE], [R([[2450, -60], [3100, -60], [3100, 1240], [2400, 1240], [2450, 800], [2420, 400]], 12, 34, 39), '#f6f9ff', '#e6edf8', SILVER],
    ], of = (x, y) => zones.find(q => q[0].has(x, y));
    p.fill(land, (x, y, d) => { const near = d < 6 && (sea.depth(x, y) > -7 || islands.has(x, y)); if (near && d < 4) return '#efdfae'; const z = of(x, y), patch = p.cloud(x, y, 30, 13) > .55; if (z) return patch ? z[1] : z[2]; return p.chance(x >> 1, y, 12) < .012 ? '#76bb63' : patch ? '#9ad47a' : '#90cc70'; });
    p.fill(road, (x, y, d) => (wet(x, y) ? (d < 2 ? '#7d5638' : (x + y) % 5 === 0 ? '#a37348' : '#c79762') : d < 2 ? '#b99a62' : '#f3e2b0'));
    // what stands on it, from the back to the front: nothing where a tile will lie, or on a road
    const things = [], put = (y, draw) => things.push([y, draw]), under = (x, y, m) => Object.entries(SPOT).some(([id, [a, b]]) => { const [tw, th] = size(id), X = x * PX, Y = y * PX; return Math.abs(X - a) < tw / 2 + m && Y > b - th / 2 + 10 && Y < b + th / 2 + m; }), free = (x, y, r, m) => road.depth(x, y) < -r && land.depth(x, y) > 6 && !under(x, y, m);
    const silver = zones[8][0], range = (zone, c, step, size, cap, many = 1) => { for (let y = 10; y < h + 20; y += step * .6) for (let x = (Math.round(y / (step * .6)) % 2) * step / 2 - 4; x < w; x += step) { const X = Math.round(x + (p.chance(x, y, 31) - .5) * 10), Y = Math.round(y + (p.chance(x, y, 32) - .5) * 6), s = size * (.7 + p.chance(x, y, 33) * .6); if (p.chance(x, y, 34) < many && zone.has(X, Y - 3) && free(X, Y, 8, -20) && road.depth(X, Y - size * .7) < -6) put(Y, () => peak(p, X, Y, Math.round(s * 1.35), Math.round(s), c, cap)); } };
    range(zones[0][0], ROCK, 42, 32, .22); range(zones[5][0], ICE, 30, 20, .4); range(zones[6][0], ROCK, 42, 34, .2); range(zones[7][0], STONE, 62, 42, .3, .8); range(silver, SILVER, 74, 40, .5, .55);
    put(845 / PX, () => { peak(p, 1428 / PX, 880 / PX, 48, 34, LAVA, .2); p.disc(1429 / PX, 788 / PX, 5, 3, '#b3b6bd'); p.disc(1438 / PX, 776 / PX, 6, 4, '#c4c8d0'); });
    // Mt. Silver, behind the last opponent, with the snow blowing off its top
    put(620 / PX, () => { peak(p, 2560 / PX, 560 / PX, 104, 84, SILVER, .42); peak(p, 2850 / PX, 610 / PX, 130, 104, SILVER, .42); peak(p, 2700 / PX, 620 / PX, 236, 212, SILVER, .46); });
    const woods = [R([[-60, -60], [360, -60], [350, 200], [300, 290], [-60, 280]], 8, 26, 41), R([[1080, 268], [1400, 268], [1410, 565], [1090, 565]], 8, 26, 42), R([[1470, 370], [1770, 380], [1780, 700], [1490, 720]], 8, 26, 43)];
    for (let y = 6; y < h + 8; y += 8) for (let x = (y % 2) * 6; x < w; x += 11) {
      const X = Math.round(x + (p.chance(x, y, 42) - .5) * 5), Y = Math.round(y + (p.chance(x, y, 43) - .5) * 4), thick = woods.some(q => q.has(X, Y)), z = of(X, Y), dry = z === zones[3]; if (Y > h - 3 || !free(X, Y, thick ? 6 : 9, -12)) continue;
      if (p.chance(x, y, 45) < (thick ? .9 : dry ? .09 : z ? 0 : p.cloud(X, Y, 40, 44) > .66 ? .6 : .015)) { const c = TREES[dry ? 2 : thick ? 1 : 0]; put(Y, () => p.stamp(TREE, c, X - 6, Y - 10)); }
    }
    things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); p.recolour(calm);
    return p.url();
  }
  const picture = () => (made === null ? (made = TL.pixels.can() ? paint() : '') : made);
  // the mat: its edge, the land on it, and at both ends the last of the roll
  const svg = () => { const end = x => `<rect x="${x}" y="2" width="34" height="${H - 4}" rx="10" fill="url(#matend)" stroke="#6b4a24" stroke-width="3"/>`;
    return `<svg class="mapsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="matend"><stop offset="0" stop-color="#b89a63"/><stop offset=".4" stop-color="#fbf0cf"/><stop offset="1" stop-color="#a5854e"/></linearGradient></defs><rect x="20" y="6" width="${W - 40}" height="${H - 12}" fill="#f3e6c3" stroke="#6b4a24" stroke-width="3"/><svg x="32" y="16" width="${W - 64}" height="${H - 32}" viewBox="32 16 ${W - 64} ${H - 32}"><image href="${picture()}" width="${W}" height="${H}" preserveAspectRatio="none" style="image-rendering:pixelated"/></svg>${end(6)}${end(W - 40)}</svg>`; };
  return { W, H, BW, BH, DW, DH, SPOT, RINGS, ROADS, ring, size, at, picture, svg };
})();
