/* Thrift Shop: the drawings on the cards. It started as the original game's script and is this game's own file now, so change it here. */
// Original card art, drawn in code: one flat cartoon style on one shared figure, so a card's picture is the garment as worn.
// Every card is a small entry (silhouette + colours). There are no prints: a card's picture is just its garment or held item.
const Art = (() => {
  const SH = SHEET, CARDS = SH.cards;
  const INK = '#2b2036', SKIN = '#f3c9a1', SW = 3, W = 240, H = 340;     // the figure's viewBox is 240 x 340
  let uidN = 0; const uid = p => p + (++uidN);
  // The dark outline every shape gets, less whatever the caller's own attributes (o) set: of an attribute written twice, a browser keeps the first.
  const PEN = { 'stroke': INK, 'stroke-width': SW }, JOIN = { ...PEN, 'stroke-linejoin': 'round' }, ROUND = { ...JOIN, 'stroke-linecap': 'round' };
  const pen = (usual, o) => Object.keys(usual).filter(k => !` ${o}`.includes(` ${k}="`)).map(k => `${k}="${usual[k]}" `).join('') + o;
  const path = (d, fill, o = '') => `<path d="${d}" fill="${fill}" ${pen(ROUND, o)}/>`;
  const rect = (x, y, w, h, fill, r = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${pen(JOIN, o)}/>`;
  const circ = (cx, cy, r, fill, o = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${pen(PEN, o)}/>`;
  const ell = (cx, cy, rx, ry, fill, o = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${pen(PEN, o)}/>`;
  const line = (x1, y1, x2, y2, stroke = INK, w = 2.5) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const at = (inner, x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;

  // A garment is its body (fabric + details) plus anything that sits on top ("over"). There are no prints any more.
  function dress(card, g) { return g.body + (g.over || ''); }
  const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 5L-5 0Q-7 -4 -3 -5Q0 -5 0 -2Q0 -5 3 -5Q7 -4 5 0Z" fill="${c}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`;

  // ---------------- the figure ----------------
  // head centre (100,52); torso y 96-212; legs to y 318; feet bare. Everything is drawn in this one coordinate system.
  const HEADY = 52;
  const figureBase = `${path('M70 100Q100 92 130 100L134 214L66 214Z', SKIN)}${path('M44 112Q40 150 46 198L60 198Q58 150 64 108Z', SKIN)}${path('M156 112Q160 150 154 198L140 198Q142 150 136 108Z', SKIN)}${circ(50, 202, 8, SKIN)}${circ(150, 202, 8, SKIN)}
    ${path('M68 214L96 214L94 318L74 318Z', SKIN)}${path('M104 214L132 214L126 318L106 318Z', SKIN)}${ell(82, 326, 16, 8, SKIN)}${ell(118, 326, 16, 8, SKIN)}${path('M90 86L110 86L110 100L90 100Z', SKIN)}
    ${circ(100, HEADY, 34, SKIN)}${circ(88, 50, 3.2, INK, 'stroke="none"')}${circ(112, 50, 3.2, INK, 'stroke="none"')}<path d="M90 66Q100 74 110 66" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><circle cx="82" cy="60" r="4" fill="#f7a8a0" opacity=".7"/><circle cx="118" cy="60" r="4" fill="#f7a8a0" opacity=".7"/>`;
  const bareTop = `${path('M70 104L130 104L128 200L72 200Z', '#fff')}${line(84, 112, 84, 196, '#d7d7e0', 2)}${line(116, 112, 116, 196, '#d7d7e0', 2)}`;   // plain undershirt
  const bareBottom = `${path('M66 200L134 200L132 238L106 238L100 226L94 238L68 238Z', '#fff')}${heart(84, 214, 1.5, '#ee4a6a')}${heart(100, 222, 1.5, '#ee4a6a')}${heart(116, 214, 1.5, '#ee4a6a')}${heart(92, 230, 1.2, '#ee4a6a')}${heart(110, 230, 1.2, '#ee4a6a')}`;                              // heart boxers

  // ---------------- HEAD silhouettes ----------------
  const HEADS = {
    crown: c => ({ body: path('M62 34L68 8L84 24L100 4L116 24L132 8L138 34Z', c[0]) + circ(68, 8, 3.2, c[1]) + circ(100, 4, 3.6, c[1]) + circ(132, 8, 3.2, c[1]), clip: 'M62 34L68 8L84 24L100 4L116 24L132 8L138 34Z', box: [64, 8, 72, 26], base: c[0] }),
    bowSmall: c => ({ body: path('M126 30L106 16Q100 30 106 44ZM126 30L146 16Q152 30 146 44Z', c[0]) + circ(126, 30, 5, c[1]), clip: 'M126 30L106 16Q100 30 106 44ZM126 30L146 16Q152 30 146 44Z', box: [104, 14, 44, 32], base: c[0] }),
    veil: c => ({ body: path('M62 34Q60 8 100 6Q140 8 138 34L150 100L128 88L128 40Q100 22 72 40L72 88L50 100Z', c[0]), clip: 'M62 34Q60 8 100 6Q140 8 138 34L150 100L128 88L128 40Q100 22 72 40L72 88L50 100Z', box: [52, 8, 96, 90], sbox: [62, 8, 76, 24], base: c[0] }),
    tophat: c => ({ body: ell(100, 26, 44, 9, c[0]) + rect(74, 0, 52, 26, c[0], 3) + rect(74, 16, 52, 9, c[1]), clip: 'M74 0H126V26H74Z', box: [74, 0, 52, 26], base: c[0], over: '' }),
    bowler: c => ({ body: ell(100, 28, 42, 8, c[0]) + path('M70 28Q70 2 100 2Q130 2 130 28Z', c[0]) + rect(70, 20, 60, 7, c[1], 2), clip: 'M70 28Q70 2 100 2Q130 2 130 28Z', box: [70, 2, 60, 26], base: c[0] }),
    captain: c => ({ body: path('M66 32Q70 6 100 6Q130 6 134 32Z', c[0]) + ell(100, 32, 38, 7, c[1]) + circ(100, 18, 5, '#f5c542'), clip: 'M66 32Q70 6 100 6Q130 6 134 32Z', box: [66, 6, 68, 26], base: c[0] }),
    beanie: c => ({ body: path('M64 36Q64 6 100 6Q136 6 136 36Z', c[0]) + rect(62, 30, 76, 9, c[1], 3), clip: 'M64 36Q64 6 100 6Q136 6 136 36Z', box: [64, 6, 72, 30], base: c[0] }),
    propeller: c => ({ body: path('M64 36Q64 8 100 8Q136 8 136 36Z', c[0]) + rect(62, 30, 76, 9, c[1], 3) + line(100, 8, 100, 0, INK, 3) + ell(84, 0, 18, 4, '#ee4a6a') + ell(116, 0, 18, 4, '#3f7fd0'), clip: 'M64 36Q64 8 100 8Q136 8 136 36Z', box: [64, 8, 72, 28], base: c[0] }),
    beret: c => ({ body: path('M60 34Q58 10 100 10Q148 8 142 34Q100 24 60 34Z', c[0]) + line(100, 10, 102, 2, INK, 3), clip: 'M60 34Q58 10 100 10Q148 8 142 34Q100 24 60 34Z', box: [60, 10, 84, 24], base: c[0] }),
    bonnet: c => ({ body: path('M58 74Q54 12 100 10Q146 12 142 74Q134 42 100 40Q66 42 58 74Z', c[0]) + path('M92 84L100 92L108 84L100 80Z', c[1]), clip: 'M58 74Q54 12 100 10Q146 12 142 74Q134 42 100 40Q66 42 58 74Z', box: [58, 10, 84, 60], sbox: [62, 12, 76, 24], base: c[0] }),
    shower: c => ({ body: path('M58 36Q62 4 100 4Q138 4 142 36Q130 44 120 38Q110 46 100 38Q90 46 80 38Q70 44 58 36Z', c[0]), clip: 'M58 36Q62 4 100 4Q138 4 142 36Q130 44 120 38Q110 46 100 38Q90 46 80 38Q70 44 58 36Z', box: [58, 4, 84, 36], base: c[0] }),
    witch: c => ({ body: ell(100, 30, 48, 9, c[0]) + path('M96 0Q94 14 72 30L128 30Q106 14 104 0Z', c[0]) + rect(72, 22, 56, 8, c[1], 1), clip: 'M96 0Q94 14 72 30L128 30Q106 14 104 0Z', box: [72, 2, 56, 28], base: c[0] }),
    cone: c => ({ body: path('M100 0L128 34L72 34Z', c[0]) + rect(62, 32, 76, 8, c[0], 2) + path('M92 12L108 12L112 20L88 20ZM84 26L116 26L120 32L80 32Z', '#fff'), clip: 'M100 0L128 34L72 34Z', box: [74, 4, 52, 30], base: c[0] }),
    shade: c => ({ body: path('M72 4L128 4L144 42L56 42Z', c[0]) + rect(70, 0, 60, 6, c[1], 2), clip: 'M72 4L128 4L144 42L56 42Z', box: [58, 4, 84, 38], base: c[0] }),
    ball: c => ({ body: circ(100, 18, 28, '#fff') + `<path d="M100 -10Q86 18 100 46M100 -10Q114 18 100 46M72 18H128" stroke="${INK}" stroke-width="2.5" fill="none"/><path d="M100 -10Q86 18 100 46Q80 40 76 18Q80 0 100 -10Z" fill="${c[0]}" opacity=".9"/><path d="M100 -10Q114 18 100 46Q120 40 124 18Q120 0 100 -10Z" fill="${c[1]}" opacity=".9"/>`, clip: 'M72 -10H128V46H72Z', box: [72, -6, 56, 48], base: '#fff' }),
    basket: c => ({ body: path('M62 38Q100 62 138 38L132 24L68 24Z', c[0]) + circ(80, 18, 9, '#e0484f') + circ(100, 14, 9, '#ffae3b') + circ(120, 18, 9, '#8ac34a') + line(66, 28, 134, 28, '#6a4a2a', 2), clip: 'M62 38Q100 62 138 38L132 24L68 24Z', box: [64, 22, 72, 30], base: c[0] }),
    fascinator: c => ({ body: ell(124, 20, 28, 9, c[0], 'transform="rotate(-14 124 20)"') + path('M110 14Q116 0 126 8Q140 2 142 14Q132 14 126 20Z', '#4ea3e0') + circ(134, 8, 2, INK, 'stroke="none"'), clip: 'M96 20Q124 4 152 20Q124 34 96 20Z', box: [98, 8, 54, 22], base: c[0] }),
    wigJudge: c => ({ body: path('M60 54Q54 8 100 6Q146 8 140 54L142 84Q128 66 124 42Q100 24 76 42Q72 66 58 84Z', c[0]) + circ(52, 84, 10, c[0]) + circ(148, 84, 10, c[0]) + circ(48, 64, 9, c[0]) + circ(152, 64, 9, c[0]), clip: 'M60 54Q54 8 100 6Q146 8 140 54L142 84Q128 66 124 42Q100 24 76 42Q72 66 58 84Z', box: [58, 8, 84, 76], sbox: [62, 8, 76, 24], base: c[0] }),
    wigClown: c => { const cols = [c[0], c[1], c[2] || c[0], c[1], c[0], c[2] || c[1], c[0]]; const pts = [[52, 54], [58, 30], [76, 12], [100, 6], [124, 12], [142, 30], [148, 54]]; return { body: pts.map((p, i) => circ(p[0], p[1], 15, cols[i])).join(''), clip: 'M50 70L46 30L100 0L154 30L150 70L100 24Z', box: [46, 6, 108, 56], sbox: [56, 8, 88, 22], base: c[0] }; },
    pigtails: c => ({ body: path('M62 48Q58 10 100 8Q142 10 138 48Q126 30 100 30Q74 30 62 48Z', c[0]) + path('M58 44L36 70L44 96L62 70Z', c[0]) + path('M142 44L164 70L156 96L138 70Z', c[0]), clip: 'M58 44L36 70L44 96L62 70ZM142 44L164 70L156 96L138 70Z', box: [36, 44, 128, 52], base: c[0] }),
    mohawk: c => ({ body: path('M80 22L88 -4L96 18L100 -8L106 18L114 -2L120 22Z', c[0]), clip: 'M80 22L88 -4L96 18L100 -8L106 18L114 -2L120 22Z', box: [80, -6, 40, 28], base: c[0] }),
    halo: c => ({ body: ell(100, 12, 28, 8, 'none', `stroke="#f5c542" stroke-width="6"`) + ell(100, 12, 28, 8, 'none', 'stroke-width="1.5" stroke="#ffe9a8"'), clip: 'M72 4H128V20H72Z', box: [72, 4, 56, 16], base: '#f5c542' }),
    flowerCrown: c => ({ body: `<path d="M60 40Q100 -2 140 40" fill="none" stroke="#4ea34a" stroke-width="6" stroke-linecap="round"/>` + [[66, 32], [80, 16], [100, 10], [120, 16], [134, 32]].map((p, i) => circ(p[0], p[1], 8, i % 2 ? c[0] : c[1])).join(''), clip: 'M60 40Q100 -2 140 40L140 46Q100 8 60 46Z', box: [60, 6, 80, 36], base: c[0] }),
    earsBunny: c => ({ body: `<path d="M64 36Q100 14 136 36" fill="none" stroke="${c[1]}" stroke-width="6" stroke-linecap="round"/>` + ell(80, 0, 9, 24, c[0]) + ell(120, 0, 9, 24, c[0]) + ell(80, 2, 4, 16, '#ffb3c8', 'stroke="none"') + ell(120, 2, 4, 16, '#ffb3c8', 'stroke="none"'), clip: 'M71 -24H89V24H71ZM111 -24H129V24H111Z', box: [71, -10, 58, 30], base: c[0] }),
    earsKitty: c => ({ body: path('M62 38Q62 8 100 8Q138 8 138 38Z', c[0]) + path('M66 22L64 0L84 12Z', c[0]) + path('M134 22L136 0L116 12Z', c[0]) + rect(62, 32, 76, 8, c[1], 3), clip: 'M62 38Q62 8 100 8Q138 8 138 38Z', box: [64, 8, 72, 30], base: c[0] }),
    batWings: c => ({ body: `<path d="M64 38Q100 14 136 38" fill="none" stroke="${c[1]}" stroke-width="6" stroke-linecap="round"/>` + path('M70 28L40 6Q38 20 48 24Q42 30 54 36Q60 30 66 34Z', c[0]) + path('M130 28L160 6Q162 20 152 24Q158 30 146 36Q140 30 134 34Z', c[0]), clip: 'M70 28L40 6Q38 20 48 24Q42 30 54 36Q60 30 66 34ZM130 28L160 6Q162 20 152 24Q158 30 146 36Q140 30 134 34Z', box: [40, 6, 120, 30], base: c[0] }),
    hood: c => ({ body: `<path d="M50 104Q44 6 100 4Q156 6 150 104Q100 76 50 104ZM76 38Q76 26 100 26Q124 26 124 38L124 70Q100 90 76 70Z" fill="${c[0]}" fill-rule="evenodd" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`, clip: 'M50 104Q44 6 100 4Q156 6 150 104Q100 76 50 104Z', box: [48, 6, 104, 90], sbox: [58, 8, 84, 22], base: c[0] }),
    maskMonster: c => ({ body: circ(100, HEADY, 36, c[0]) + path('M72 44L90 52L72 56Z', '#fff') + path('M128 44L110 52L128 56Z', '#fff') + circ(86, 46, 7, '#fff') + circ(114, 46, 7, '#fff') + circ(86, 46, 3, INK, 'stroke="none"') + circ(114, 46, 3, INK, 'stroke="none"') + path('M74 68Q100 86 126 68Q100 74 74 68Z', '#fff'), clip: 'M64 20H136V88H64Z', box: [64, 18, 72, 40], base: c[0] }),
    paintSkull: c => ({ body: circ(100, HEADY, 35, '#f4f1e6') + ell(86, 48, 8, 10, INK) + ell(114, 48, 8, 10, INK) + path('M96 62L100 56L104 62Z', INK) + `<path d="M82 74H118M88 70V80M96 70V80M104 70V80M112 70V80" stroke="${INK}" stroke-width="2.5" fill="none"/>`, clip: 'M68 22H132V84H68Z', box: [68, 20, 64, 20], base: '#f4f1e6' }),
    monocle: c => ({ body: circ(112, 50, 12, 'rgba(180,220,255,.35)', `stroke="${c[1]}"`) + `<path d="M124 56Q150 70 144 110" fill="none" stroke="${c[0]}" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 5"/>` + circ(144, 112, 4, c[0]), clip: 'M120 56Q150 70 144 110L148 112Q154 70 126 54Z', box: [124, 56, 26, 56], base: c[0] }),
  };
  // sheet row -> [silhouette, colours]
  const HEAD_SPEC = {
    'Tiara': ['crown', ['#f5c542', '#7ad7ff']], 'Pearl Hair Bow': ['bowSmall', ['#f7d6e6', '#ffffff']], 'Black Lace Veil': ['veil', ['#3b2f55']], 'Top Hat with a Pet Raven': ['tophat', ['#3a3a4a', '#8a8aa0']],
    'Propeller Beanie': ['propeller', ['#ffe14d', '#3f7fd0']], 'Bunny Ear Headband': ['earsBunny', ['#fff', '#ff8fb8']], 'Rubber Monster Mask': ['maskMonster', ['#8ac34a']], 'Zombie Clown Wig': ['wigClown', ['#8ac34a', '#e0484f', '#ffe14d']],
    "Powdered Judge's Wig": ['wigJudge', ['#f4f1e6']], 'Monocle on a Pearl Chain': ['monocle', ['#f5c542', '#d9a21b']], 'Rainbow Clown Wig': ['wigClown', ['#e0484f', '#f5c542', '#3f7fd0']], 'Fruit Basket Hat': ['basket', ['#b9854a']],
    'Baby Bonnet': ['bonnet', ['#ffd1e6', '#ff8fb8']], 'Flower Crown': ['flowerCrown', ['#ff8fb8', '#ffd23f']], 'Skull Face Paint': ['paintSkull', ['#f4f1e6']], 'Witch Hat': ['witch', ['#3b2f55', '#8a55d0']],
    'Bowler Hat': ['bowler', ['#3a3a4a', '#d9a21b']], 'Hooded Cloak Hood': ['hood', ['#4a3a6a']], "Yacht Captain's Hat": ['captain', ['#fff', '#2b3f7a']], 'Black Beret': ['beret', ['#2b2036']],
    'Traffic Cone Hat': ['cone', ['#ff8a2a']], 'Lampshade': ['shade', ['#f3e3b0', '#d9b36a']], 'Beach Ball Hat': ['ball', ['#e0484f', '#3f7fd0']], 'Fascinator with a Whole Bird on It': ['fascinator', ['#7a3a8a']],
    'Messy Pigtails': ['pigtails', ['#c0702e']], 'Kitty Ear Beanie': ['earsKitty', ['#b0b0c0', '#ff8fb8']], 'Halo': ['halo', ['#f5c542']], 'Shower Cap': ['shower', ['#bfe3f5']],
    'Spiked Mohawk': ['mohawk', ['#7a2fd0']], 'Bat-Wing Headband': ['batWings', ['#3b2f55', '#8a55d0']],
  };

  // ---------------- assembling ----------------
  const REGION = { Head: [22, -30, 156, 128], Top: [6, 62, 188, 176], Bottom: [6, 196, 188, 150], Accessory: [0, 0, 100, 100] };   // a card shows only its garment, cropped to this box
  const KINDS = { Head: HEADS, Top: {}, Bottom: {}, Accessory: {} }, SPECS = { Head: HEAD_SPEC, Top: {}, Bottom: {}, Accessory: {} };
  function extend(type, kinds, specs) { Object.assign(KINDS[type], kinds); Object.assign(SPECS[type], specs); }
  const indexOf = name => CARDS.findIndex(c => c.name === name);
  const has = idx => { const c = CARDS[idx]; return !!(c && SPECS[c.type][c.name]); };
  // the garment of a card, in figure coordinates (accessories are drawn in a 100 x 100 box)
  function layer(idx) {
    const c = CARDS[idx], sp = SPECS[c.type][c.name]; if (!sp) return `<text x="100" y="60" text-anchor="middle" font-size="12" fill="#c0262d">no art</text>`;
    return dress(c, KINDS[c.type][sp[0]](sp[1], sp[2]));
  }
  const heldAt = idx => at(layer(idx), 140, 150, 0.95);        // an accessory is held in the figure's right hand
  // A card's picture: the garment worn on the figure, cropped to its slot.
  function card(idx) {
    const c = CARDS[idx];
    if (c.type === 'Accessory') return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="art" role="img" aria-label="${c.name}"><g class="garment">${layer(idx)}</g></svg>`;
    const [x, y, w, h] = REGION[c.type];
    return `<svg viewBox="${x} ${y} ${w} ${h}" xmlns="http://www.w3.org/2000/svg" class="art" role="img" aria-label="${c.name}"><g class="garment">${layer(idx)}</g></svg>`;
  }
  // The whole outfit on the figure: bald, undershirt, heart boxers and an empty hand unless a card is played there.
  const heldLeft = idx => at(layer(idx), 100, 150, 0.95).replace('translate(100 150)', 'translate(-12 150)');   // a second accessory (Second Handbag) in the other hand
  function figure(board, opts = {}) {
    const g = board || {}, has4 = k => g[k] != null;
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="figure-svg" role="img" aria-label="Outfit">${figureBase}${has4('Bottom') ? layer(g.Bottom) : bareBottom}${has4('Top') ? layer(g.Top) : bareTop}${has4('Head') ? layer(g.Head) : ''}${has4('Head2') ? at(layer(g.Head2), 100, 0, 1, 0).replace('translate(100 0)', 'translate(0 -30)') : ''}${has4('Accessory') ? heldAt(g.Accessory) : ''}${has4('Accessory2') ? heldLeft(g.Accessory2) : ''}</svg>`;
  }
  return { card, figure, layer, heldAt, has, extend, helpers: { path, rect, circ, ell, line, at, INK, SKIN, SW, HEADY }, REGION };
})();

// ---------------- TOPS: worn on the torso (y 96-214), arms and sleeves included ----------------
Art.extend('Top', (() => {
  const { path, rect, circ, ell, line } = Art.helpers;
  const TEE = 'M70 100Q100 94 130 100L158 124L144 144L134 134L134 214L66 214L66 134L56 144L42 124Z';
  const LONG = 'M70 100Q100 94 130 100L160 128L156 198L138 198L134 140L134 214L66 214L66 140L62 198L44 198L40 128Z';
  const GOWN = 'M72 100Q100 94 128 100L152 112Q166 132 150 142L136 128L142 222Q100 236 58 222L64 128L50 142Q34 132 48 112Z';
  const CAPE = 'M64 98Q100 90 136 98L164 150L174 232Q100 250 26 232L36 150Z';
  const NECK = (c) => path('M86 98Q100 112 114 98Z', c);
  const lapels = (c) => path('M100 108L84 100L72 150L100 214ZM100 108L116 100L128 150L100 214Z', c);
  const buttons = (n, c = '#f5c542') => Array.from({ length: n }, (_, i) => circ(100, 130 + i * 20, 3.2, c)).join('');
  const cuffs = c => rect(44, 190, 17, 9, c, 2) + rect(139, 190, 17, 9, c, 2);
  const tee = c => ({ body: path(TEE, c[0]) + NECK(c[1] || '#e8c9a8'), clip: TEE, box: [68, 110, 64, 96], base: c[0] });
  const long = c => ({ body: path(LONG, c[0]) + NECK(c[1] || '#e8c9a8') + cuffs(c[1] || c[0]), clip: LONG, box: [68, 112, 64, 92], base: c[0] });
  const sweater = c => ({ body: path(LONG, c[0]) + rect(66, 206, 68, 9, c[1] || c[0], 3) + cuffs(c[1] || c[0]) + path('M84 98Q100 116 116 98Q100 102 84 98Z', c[1] || c[0]), clip: LONG, box: [68, 112, 64, 92], base: c[0] });
  const turtle = c => ({ body: path(LONG, c[0]) + rect(86, 90, 28, 16, c[0], 5) + cuffs(c[0]), clip: LONG, box: [68, 112, 64, 92], base: c[0] });
  const jacket = c => ({ body: path(LONG, c[0]) + lapels(c[1] || c[0]) + buttons(3, c[2] || '#f5c542') + cuffs(c[1] || c[0]), clip: LONG, box: [46, 112, 108, 84], base: c[0] });
  const cardigan = c => ({ body: path(LONG, c[0]) + path('M100 108L90 214L110 214Z', c[1] || '#f4f1e6') + buttons(3, c[2] || '#f5c542') + cuffs(c[0]), clip: LONG, box: [46, 112, 108, 84], base: c[0] });
  const coat = c => ({ body: path(LONG, c[0]) + path('M70 100L84 94L100 112L116 94L130 100L124 120L100 126L76 120Z', c[1] || c[0]) + buttons(3, c[2] || '#2b2036'), clip: LONG, box: [46, 112, 108, 90], base: c[0] });
  const mourning = c => ({ body: path(LONG, c[0]) + rect(84, 90, 32, 16, c[0], 4) + line(100, 106, 100, 212, '#fff3', 2) + buttons(4, c[1] || '#d9d9e6') + cuffs(c[0]), clip: LONG, box: [46, 112, 108, 90], base: c[0] });
  const hoodie = c => ({ body: path('M62 96Q100 76 138 96Q130 112 100 110Q70 112 62 96Z', c[0]) + path(LONG, c[0]) + path('M84 114L84 140M116 114L116 140', c[1] || '#fff', '') + rect(78, 176, 44, 24, c[0], 6), clip: LONG, box: [46, 112, 108, 80], base: c[0] });
  const gown = c => ({ body: path(GOWN, c[0]) + path('M86 100Q100 118 114 100Z', c[1] || '#fff') + path('M64 220Q82 230 100 220Q118 230 136 220', 'none'), clip: GOWN, box: [56, 112, 88, 100], base: c[0] });
  const cape = c => ({ body: path(CAPE, c[0]) + path('M76 96L100 124L124 96L132 100L100 150L68 100Z', c[1] || '#a3151d') + circ(100, 128, 5, '#f5c542') + path('M64 98L52 80L76 96ZM136 98L148 80L124 96Z', c[0]), clip: CAPE, box: [30, 150, 140, 80], base: c[0] });
  const wings = c => ({ body: path('M66 140Q20 138 14 98Q54 100 72 116Z', c[0]) + path('M134 140Q180 138 186 98Q146 100 128 116Z', c[0]) + path('M70 100L130 100L128 204L72 204Z', '#fff'), clip: 'M66 140Q20 138 14 98Q54 100 72 116ZM134 140Q180 138 186 98Q146 100 128 116Z', box: [14, 100, 172, 36], base: c[0] });
  const onesie = c => ({ body: path('M70 100Q100 94 130 100L160 128L156 198L138 198L134 140L136 226L66 226L66 140L62 198L44 198L40 128Z', c[0]) + (c[2] ? path('M62 86Q62 66 76 66L84 86Z', c[0]) + path('M138 86Q138 66 124 66L116 86Z', c[0]) : ''), clip: 'M70 100Q100 94 130 100L160 128L156 198L138 198L134 140L136 226L66 226L66 140L62 198L44 198L40 128Z', box: [68, 112, 64, 100], base: c[0] });
  const barrel = c => ({ body: path('M62 102Q46 160 62 214L138 214Q154 160 138 102Z', c[0]) + `<path d="M54 128Q100 138 146 128M50 160Q100 170 150 160M54 192Q100 202 146 192" fill="none" stroke="#4a3118" stroke-width="5"/>` + line(80, 102, 76, 214, '#7a5428', 3) + line(120, 102, 124, 214, '#7a5428', 3), clip: 'M62 102Q46 160 62 214L138 214Q154 160 138 102Z', box: [60, 104, 80, 100], base: c[0] });
  const hotdog = c => ({ body: rect(52, 98, 96, 118, c[0], 30) + rect(66, 104, 68, 106, c[1], 24) + `<path d="M74 120L90 132L74 144L90 156L74 168L90 180L74 192" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linejoin="round"/>`, clip: 'M52 98H148V216H52Z', box: [60, 106, 80, 100], base: c[0] });
  const bananaCostume = c => ({ body: path('M72 98Q58 156 74 216L126 216Q142 156 128 98Q100 108 72 98Z', c[0]) + path('M72 98Q60 76 76 70L86 96ZM128 98Q140 76 124 70L114 96Z', c[1]) + line(86, 118, 82, 206, '#d9b21f', 2.5) + line(114, 118, 118, 206, '#d9b21f', 2.5), clip: 'M72 98Q58 156 74 216L126 216Q142 156 128 98Q100 108 72 98Z', box: [70, 112, 60, 94], base: c[0] });
  const bandage = c => ({ body: path(TEE, c[0]) + NECK('#e8c9a8'), clip: TEE, box: [68, 110, 64, 96], base: c[0], over: [118, 140, 162, 184].map((y, i) => line(i % 2 ? 66 : 70, y, i % 2 ? 128 : 134, y + 8, '#cfc7b3', 3)).join('') });
  const ringmaster = c => ({ body: path(LONG, c[0]) + lapels('#f5c542') + buttons(3, '#f5c542') + circ(46, 124, 6, '#f5c542') + circ(154, 124, 6, '#f5c542') + cuffs('#f5c542'), clip: LONG, box: [46, 112, 108, 84], base: c[0] });
  const ripped = c => ({ body: path(LONG, c[0]) + lapels('#4a4a5a') + buttons(2, '#c0c0d0') + cuffs(c[0]), clip: LONG, box: [46, 112, 108, 84], base: c[0], over: `<path d="M74 160L84 166L78 176M122 140L132 148M54 160L60 170" stroke="${Art.helpers.INK}" stroke-width="2.4" fill="none"/>` });
  const furCoat = c => ({ body: path(LONG, c[0]) + path('M66 98Q100 82 134 98Q130 120 100 124Q70 120 66 98Z', c[1] || '#e6b055') + buttons(3, '#2b2036') + cuffs(c[1] || c[0]), clip: LONG, box: [46, 126, 108, 76], base: c[0] });
  return { tee, long, sweater, turtle, jacket, cardigan, coat, mourning, hoodie, gown, cape, wings, onesie, barrel, hotdog, bananaCostume, bandage, ringmaster, ripped, furCoat };
})(), {
  'Puffy Princess Gown': ['gown', ['#ffc2dd', '#fff']], 'Pearl Cardigan': ['cardigan', ['#f4f1e6', '#e8d9c0', '#8a8a9a']], 'Vampire Cape': ['cape', ['#2b2036', '#a3151d']], 'Black Velvet Blazer': ['jacket', ['#2b2036', '#4a3a6a', '#d9d9e6']],
  'Teddy Bear Onesie': ['onesie', ['#c98a52', '#fff', true]], 'Rainbow Unicorn Sweater': ['sweater', ['#f4f1e6', '#ffb3c8']], 'Skeleton Onesie': ['onesie', ['#2b2036', '#fff']], 'Mummy Wrap Top': ['bandage', ['#f4f1e6']],
  'Pinstripe Blazer': ['jacket', ['#3a3a5a', '#2b2036', '#d9a21b']], 'Ringmaster Jacket': ['ringmaster', ['#d0302f']], 'Barrel': ['barrel', ['#b9854a']], 'Hawaiian Shirt': ['tee', ['#3fb0b0', '#e8c9a8']],
  'Heart Sweater': ['sweater', ['#ffc2dd', '#ff8fb8']], "Grandma's Kitten Cardigan": ['cardigan', ['#cdb4e6', '#f4f1e6', '#f5c542']], 'Spiderweb Sweater': ['sweater', ['#3b2f55', '#2b2036']], 'Band Tee': ['tee', ['#2b2036', '#4a4a5a']],
  'Leopard Fur Coat': ['furCoat', ['#e6b055', '#c98a52']], 'Mourning Coat': ['mourning', ['#2b2036', '#d9d9e6']], 'Sequin Gown': ['gown', ['#7a3fd0', '#f5c542']], 'Black Turtleneck': ['turtle', ['#2b2036']],
  'Hot Dog Costume': ['hotdog', ['#e6b055', '#e0484f']], 'Stinky Gym Shirt': ['tee', ['#bdbdc9', '#e8c9a8']], 'Tie-Dye Tee': ['tee', ['#a875e0', '#e8c9a8']], 'Banana Costume': ['bananaCostume', ['#ffe14d', '#e6c52a']],
  'Puppy Pajama Top': ['long', ['#aee0ff', '#fff']], 'Fuzzy Heart Sweatshirt': ['sweater', ['#ff9ec0', '#ffc2dd']], 'Angel Wings': ['wings', ['#f4f1e6']], 'Itchy Reindeer Sweater': ['sweater', ['#a3402f', '#6a2a20']],
  'Ripped Leather Jacket': ['ripped', ['#2b2036']], 'Black Hoodie': ['hoodie', ['#2b2036', '#d9d9e6']],
});

// ---------------- BOTTOMS: worn from the hips (y 200) down to the ankles (y 318); the figure is always barefoot ----------------
Art.extend('Bottom', (() => {
  const { path, rect, circ, ell, line, INK } = Art.helpers;
  const WAIST = c => rect(64, 198, 72, 10, c, 3);
  const TROUS = 'M66 204L134 204L130 316L104 316L100 238L96 316L70 316Z';
  const BELL = 'M66 204L134 204L140 318L104 318L100 240L96 318L60 318Z';
  const SHORTS = 'M66 204L134 204L138 264L104 264L100 240L96 264L62 264Z';
  const trousers = c => ({ body: path(TROUS, c[0]) + WAIST(c[1] || c[0]), clip: TROUS, box: [66, 210, 68, 100], base: c[0] });
  const bell = c => ({ body: path(BELL, c[0]) + WAIST(c[1] || c[0]), clip: BELL, box: [62, 210, 76, 106], base: c[0] });
  const shorts = c => ({ body: path(SHORTS, c[0]) + WAIST(c[1] || c[0]), clip: SHORTS, box: [64, 210, 72, 52], base: c[0] });
  const skirt = (c, len = 266) => { const d = `M68 204L132 204L150 ${len}Q100 ${len + 10} 50 ${len}Z`; return { body: path(d, c[0]) + WAIST(c[1] || c[0]), clip: d, box: [56, 212, 88, len - 214], base: c[0] }; };
  const pencil = c => { const d = 'M70 204L130 204L126 270L74 270Z'; return { body: path(d, c[0]) + WAIST(c[1] || c[0]), clip: d, box: [72, 210, 56, 56], base: c[0] }; };
  const longskirt = c => { const d = 'M68 204L132 204L156 296L140 288L126 300L112 288L100 302L88 288L74 300L60 288L44 296Z'; return { body: path(d, c[0]) + WAIST(c[1] || c[0]), clip: d, box: [50, 214, 100, 76], base: c[0] }; };
  const ball = c => { const d = 'M66 204L134 204L188 312Q100 336 12 312Z'; return { body: path(d, c[0]) + WAIST(c[1] || c[0]), clip: d, box: [30, 224, 140, 80], base: c[0] }; };
  const tutu = c => ({ body: ell(100, 250, 70, 24, c[0]) + ell(100, 238, 62, 20, c[1] || c[0]) + ell(100, 224, 52, 16, c[0]) + WAIST(c[1] || c[0]), clip: 'M30 250A70 24 0 1 0 170 250A70 24 0 1 0 30 250Z', box: [34, 226, 132, 44], base: c[0] });
  const petticoat = c => { const d = 'M68 204L132 204L148 262Q140 274 130 264Q120 276 110 266Q100 278 90 266Q80 276 70 264Q60 274 52 262Z'; return { body: path(d, c[0]) + WAIST(c[1] || c[0]), clip: d, box: [54, 214, 92, 48], base: c[0] }; };
  const bloomers = c => { const d = 'M62 204L138 204Q160 232 142 256L104 246L100 238L96 246L58 256Q40 232 62 204Z'; return { body: path(d, c[0]) + WAIST(c[1] || c[0]), clip: d, box: [50, 210, 100, 42], base: c[0] }; };
  const overalls = c => ({ body: path(TROUS, c[0]) + path('M76 204L76 168L124 168L124 204Z', c[0]) + rect(70, 198, 60, 8, c[1] || c[0], 2) + circ(80, 176, 3.4, '#f5c542') + circ(120, 176, 3.4, '#f5c542'), clip: TROUS, box: [66, 210, 68, 100], base: c[0] });
  const cargo = c => ({ body: path(TROUS, c[0]) + WAIST(c[1] || c[0]) + rect(70, 244, 22, 20, c[1] || c[0], 2) + rect(108, 244, 22, 20, c[1] || c[0], 2), clip: TROUS, box: [66, 210, 68, 100], base: c[0] });
  const ripped = c => ({ body: path(TROUS, c[0]) + WAIST(c[1] || c[0]), clip: TROUS, box: [66, 210, 68, 100], base: c[0], over: `<path d="M76 250L88 254L80 262M114 270L126 274L118 282M78 286L88 290" stroke="${INK}" stroke-width="2.4" fill="none"/><rect x="76" y="258" width="10" height="3" fill="#fff" opacity=".7"/>` });
  const waders = c => ({ body: path(TROUS, c[0]) + path('M72 204L72 150L82 150L84 204ZM128 204L128 150L118 150L116 204Z', c[1] || c[0]) + rect(70, 200, 60, 8, c[1] || c[0], 2), clip: TROUS, box: [66, 210, 68, 100], base: c[0] });
  const cuffed = c => ({ body: path(TROUS, c[0]) + WAIST(c[1] || c[0]) + rect(70, 304, 26, 9, c[1] || c[0], 2) + rect(104, 304, 26, 9, c[1] || c[0], 2), clip: TROUS, box: [66, 210, 68, 92], base: c[0] });
  const baggy = c => { const d = 'M64 204L136 204L146 274L106 274L100 242L94 274L54 274Z'; return { body: path(d, c[0]) + WAIST(c[1] || c[0]), clip: d, box: [58, 210, 84, 60], base: c[0] }; };
  return { trousers, bell, shorts, skirt, pencil, longskirt, ball, tutu, petticoat, bloomers, overalls, cargo, ripped, waders, cuffed, baggy };
})(), {
  'Ball Gown Skirt': ['ball', ['#e8b6ff', '#c98ad8']], 'Pleated Pastel Skirt': ['skirt', ['#ffd3e8', '#ffb3d0'], 270], 'Cobweb Ball Skirt': ['ball', ['#3b2f55', '#2b2036']], 'Black Velvet Trousers': ['trousers', ['#2b2036', '#3b2f55']],
  'Tutu': ['tutu', ['#ffb3d9', '#ff8fc4']], 'Patched Overalls': ['overalls', ['#4a7ac0', '#2f5aa0']], 'Skeleton Leggings': ['trousers', ['#2b2036']], "Witch's Tights": ['trousers', ['#5b3f9a', '#3b2f55']],
  'Pinstripe Trousers': ['trousers', ['#3a3a5a', '#2b2036']], 'Sequined Bell-Bottoms': ['bell', ['#7a3fd0', '#f5c542']], 'Clown Pants': ['baggy', ['#ff8a2a', '#e0484f']], 'Banana Print Shorts': ['shorts', ['#fff2a8', '#f5c542']],
  'Bunny Pajama Pants': ['cuffed', ['#ffc2dd', '#fff']], 'Flower Print Skirt': ['skirt', ['#c8f0b0', '#8ac34a'], 262], 'Graveyard Skirt': ['longskirt', ['#2b2036', '#3b2f55']], 'Black Cargo Pants': ['cargo', ['#2b2a3a', '#3b3a4a']],
  'Leopard Pencil Skirt': ['pencil', ['#e6b055', '#c98a52']], 'Corduroy Pants': ['trousers', ['#b9854a', '#a07038']], 'White Linen Trousers': ['trousers', ['#f4f1e6', '#e8e0c8']], 'Black Velvet Skirt': ['skirt', ['#2b2036', '#3b2f55'], 258],
  'Rubber Fishing Waders': ['waders', ['#6a8a3a', '#4a6a2a']], 'Soggy Swim Trunks': ['shorts', ['#7ec8e0', '#4ea3c0']], 'Rainbow Leggings': ['trousers', ['#ffd23f', '#f5a623']], 'Checkered Skate Shorts': ['baggy', ['#6a7a8a', '#4a5a6a']],
  'Footie Pajama Bottoms': ['cuffed', ['#c8e0ff', '#a0c0f0']], 'Heart Sweatpants': ['cuffed', ['#ffb3c8', '#ff8fb8']], 'Lace Petticoat': ['petticoat', ['#fff', '#f4f1e6']], 'Ripped Black Jeans': ['ripped', ['#2b2a3a', '#3b3a4a']],
  'Victorian Mourning Skirt': ['longskirt', ['#2b2036', '#4a3a6a']], 'Pumpkin Bloomers': ['bloomers', ['#ff8a2a', '#e0701a']],
});

// ---------------- ACCESSORIES: 30 held items drawn in a 100 x 100 box (flat cartoon, no prints) ----------------
Art.extend('Accessory', (() => {
  const { path, rect, circ, ell, line, INK } = Art.helpers;
  const NONE = { clip: 'M0 0H1V1Z', box: [0, 0, 1, 1] };
  const k = body => Object.assign({ body: `<g transform="translate(7 7) scale(.86)">${body}</g>` }, NONE);
  const nofill = 'stroke-width="5"';
  const streak = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;          // a line in a colour of its own
  const ring = (c, w, more = '') => `<ellipse cx="50" cy="44" rx="40" ry="30" fill="none" stroke="${c}" stroke-width="${w}" ${more}/>`, dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const star = (x, y, s, c = '#ffe14d') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10L3 -3L10 -3L4.5 2L6.5 10L0 5.5L-6.5 10L-4.5 2L-10 -3L-3 -3Z" fill="${c}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const gem = (x, y, r, c) => path(`M${x - r} ${y}L${x - r / 2} ${y - r}L${x + r / 2} ${y - r}L${x + r} ${y}L${x} ${y + r * 1.2}Z`, c, 'stroke-width="2.2"') + `<path d="M${x - r / 2} ${y - r}L${x} ${y}L${x + r / 2} ${y - r}M${x - r} ${y}L${x + r} ${y}" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/>`;
  const bag = (c, trim) => path('M18 40L82 40L88 92L12 92Z', c) + path('M34 40Q34 14 50 14Q66 14 66 40', 'none', nofill) + rect(18, 40, 64, 8, trim, 2);
  return {
    moodRing: () => k(ell(50, 68, 28, 24, 'none', 'stroke="#f5c542" stroke-width="12"') + ell(50, 68, 28, 24, 'none', 'stroke-width="2" stroke="#fff3b0"') + rect(38, 40, 24, 10, '#f5c542', 3) + gem(50, 30, 20, '#e0589f') + star(80, 16, 1.3, '#fff3b0') + star(20, 26, 1, '#7ad7ff')),
    pinwheel: () => k(rect(47, 44, 6, 52, '#8a5a2e', 2) + path('M50 44L50 8Q80 10 76 38Z', '#e0484f') + path('M50 44L90 44Q92 74 62 70Z', '#f5c542') + path('M50 44L50 82Q20 80 24 52Z', '#3f7fd0') + path('M50 44L10 44Q8 14 38 18Z', '#8ac34a') + circ(50, 44, 7, '#fff')),
    // one star lens, one heart lens: nobody else has these
    uniqueGlasses: () => k(path('M27 26L34 41L50 43L38 54L41 70L27 62L13 70L16 54L4 43L20 41Z', '#ffe14d') + path('M73 70L52 50Q46 36 58 33Q68 31 73 42Q78 31 88 33Q100 36 94 50Z', '#ff8fb8') + streak('M46 46Q50 41 55 45', INK, 4) + streak('M20 49L27 42M66 45L72 50', '#fff', 4) + dot(27, 53, 4, INK) + dot(73, 51, 4, INK) + star(50, 12, 1) + star(82, 88, .9) + star(16, 90, .7)),
    // big round glasses, eyes darting to the side, and a drop of sweat
    insecureGlasses: () => k(circ(27, 52, 22, '#7ad7ff') + circ(27, 52, 18, '#eaf6ff') + circ(73, 52, 22, '#7ad7ff') + circ(73, 52, 18, '#eaf6ff') + streak('M46 46Q50 41 54 46', INK, 5) + ell(27, 54, 13, 11, '#fff') + ell(73, 54, 13, 11, '#fff') + dot(35, 54, 6, INK) + dot(81, 54, 6, INK) + streak('M14 24L36 18M86 24L64 18', INK, 5) + path('M94 8Q102 20 94 24Q86 20 94 8Z', '#7ad7ff') + streak('M38 88Q44 82 50 88Q56 94 62 88', INK, 4)),
    // a woven band with a heart, and loose ends to tie
    friendshipBracelet: () => k(ring('#2b2036', 17) + ring('#ff8fb8', 12) + ring('#7ad7ff', 12, 'stroke-dasharray="9 18"') + ring('#ffe14d', 12, 'stroke-dasharray="9 18" stroke-dashoffset="9"') + streak('M42 82L34 98M50 84L50 99M58 82L66 98', '#e0589f', 4) + path('M50 92L33 76Q26 62 39 59Q47 58 50 67Q53 58 61 59Q74 62 67 76Z', '#ee4a6a') + streak('M38 68Q39 64 43 65', '#fff', 3)),
    rollerSkates: () => k(path('M26 8L58 8L58 42Q82 44 88 58L88 70L22 70Z', '#ff8fb8') + path('M26 8L58 8L58 18L26 18Z', '#fff') + path('M58 42Q82 44 88 58L88 62L64 62Q58 54 58 42Z', '#ffd1e6') + streak('M44 28L58 26M44 36L58 35M46 44L60 45', '#fff', 3.5) + rect(18, 68, 74, 8, '#7ad7ff', 3) + circ(32, 86, 10, '#ffe14d') + circ(76, 86, 10, '#ffe14d') + circ(32, 86, 3.5, '#fff') + circ(76, 86, 3.5, '#fff') + star(38, 54, .9)),
    instantCamera: () => k(rect(26, 62, 48, 34, '#fff', 3) + rect(31, 66, 38, 22, '#bfe8ff', 2) + path('M44 88L44 80Q50 72 56 80L56 88Z', '#ee4a6a') + circ(50, 74, 5, '#ffd9b0') + path('M12 22Q12 12 22 12L78 12Q88 12 88 22L92 62L8 62Z', '#fff7e0') + path('M9 50L91 50L92 62L8 62Z', '#5b4a78') + circ(50, 34, 17, '#5b4a78') + circ(50, 34, 10, '#7ad7ff') + dot(46, 30, 3.5, '#fff') + rect(70, 18, 13, 10, '#ffe14d', 2) + circ(22, 24, 5, '#ee4a6a') + streak('M14 56L86 56', '#ff8a2a', 3)),
    wokeMug: () => k(streak('M72 42Q96 40 94 58Q92 76 70 74', INK, 13) + streak('M72 42Q96 40 94 58Q92 76 70 74', '#fff7e0', 7) + path('M14 32L76 32L73 88Q72 95 64 95L26 95Q18 95 17 88Z', '#fff7e0') + ell(45, 32, 31, 7, '#7a4a2a') + streak('M32 20Q26 14 32 6M46 20Q40 13 46 4M60 20Q54 14 60 6', '#b9b0cc', 4) + streak('M27 56Q32 61 37 56M53 56Q58 61 63 56', INK, 3.5) + streak('M39 72Q45 78 51 72', INK, 3.5) + dot(26, 68, 4, '#ffb3cf') + dot(64, 68, 4, '#ffb3cf')),
    copycatMirror: () => k(path('M30 36L24 8L44 22ZM70 36L76 8L56 22Z', '#c98a52') + circ(50, 46, 30, '#f5c542') + circ(50, 46, 22, '#bfe8ff') + path('M36 36Q42 28 52 28', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"') + rect(44, 74, 12, 24, '#c98a52', 4) + circ(42, 46, 3, INK, 'stroke="none"') + circ(58, 46, 3, INK, 'stroke="none"') + path('M46 54Q50 58 54 54', 'none', 'stroke-width="2.5"')),
    pocketSquare: () => k(path('M14 30L86 30L86 92L14 92Z', '#2b2f4a') + path('M14 30L40 30L50 44L26 44Z', '#3b4060') + path('M30 34L36 8L50 22L62 6L70 34Z', '#ff8fb8') + path('M32 34L50 22L68 34', 'none', 'stroke="#fff" stroke-width="2.5"') + rect(14, 28, 72, 6, '#1b1f34', 1)),
    coordinatedScarf: () => k(path('M20 20Q50 4 80 20L84 40Q50 24 16 40Z', '#e0484f') + path('M60 34L84 40L92 94L68 90Z', '#e0484f') + path('M64.5 52.5L84 56.5', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="butt"') + [74, 80, 86].map(x => line(x, 92, x - 1, 100, '#e0484f', 3)).join('') + path('M24 25Q50 11 77 25', 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="4 6"')),
    statementNecklace: () => k(`<path d="M12 8Q14 74 50 76Q86 74 88 8" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M12 8Q14 74 50 76Q86 74 88 8" fill="none" stroke="#f5c542" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 7"/>` + gem(50, 78, 12, '#e0484f') + gem(28, 66, 6, '#7ad7ff') + gem(72, 66, 6, '#7ad7ff')),
    lintRoller: () => k(rect(12, 12, 66, 30, '#f4f1e6', 8) + [20, 32, 44, 56, 68].map(x => line(x, 14, x, 40, '#d0d0e0', 3)).join('') + path('M78 28L90 28Q94 28 94 36L94 74', 'none') + rect(86, 72, 16, 24, '#ff7eb6', 5)),
    minimalistTote: () => k(bag('#f4f1e6', '#e8e0c8')),
    rhinestoneBrooch: () => k(circ(50, 50, 38, '#c9c9d9') + circ(50, 50, 30, '#8a8aa0') + gem(50, 46, 15, '#f4f1e6') + [[22, 50], [78, 50], [50, 20], [50, 80], [30, 28], [70, 28]].map(p => circ(p[0], p[1], 4, '#fff', 'stroke-width="1.5"')).join('') + `<path d="M34 34L40 28M66 34L60 28" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`),
    mismatchedSocks: () => k(path('M14 6L38 6L38 52L52 72Q56 94 30 94L10 94Q2 90 8 78L14 56Z', '#ff7eb6') + rect(14, 6, 24, 10, '#fff', 2) + path('M58 6L82 6L82 50L94 68Q96 92 72 94L54 94Q46 88 52 76L58 54Z', '#4a9ae0') + rect(58, 6, 24, 10, '#f5c542', 2) + [26, 36].map(y => line(60, y + 12, 80, y + 12, '#fff', 3)).join('')),
    ductTape: () => k(ell(50, 50, 40, 40, '#9a9aa8') + ell(50, 50, 18, 18, '#f4f1e6') + ell(50, 50, 18, 18, 'none', 'stroke-width="2.5"') + path('M82 78Q96 84 92 96L66 94', '#b8b8c6') + `<path d="M22 32Q50 14 78 32" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/>`),
    reversibleTote: () => k(bag('#4a9ae0', '#ffe14d') + path('M50 40L88 92L12 92Z', '#e0484f', 'stroke="none"') + path('M18 40L82 40L88 92L12 92Z', 'none') + path('M34 66Q50 54 66 66', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"') + path('M66 66L60 60M66 66L58 70', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"') + path('M34 78Q50 90 66 78', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"') + path('M34 78L40 84M34 78L42 74', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"')),
    mixtape: () => k(rect(6, 22, 88, 56, '#f4f1e6', 8) + rect(14, 30, 72, 24, '#ffb3d0', 4) + circ(32, 42, 9, '#2b2036') + circ(68, 42, 9, '#2b2036') + circ(32, 42, 3, '#fff', 'stroke-width="1"') + circ(68, 42, 3, '#fff', 'stroke-width="1"') + path('M30 78L36 62L64 62L70 78Z', '#d0d0e0') + [42, 50, 58].map(x => circ(x, 70, 2, INK, 'stroke="none"')).join('') + `<text x="50" y="52" text-anchor="middle" font-size="9" font-weight="900" fill="${INK}" font-family="Arial,sans-serif">MIX</text>` + star(80, 16, 1.4, '#7ad7ff')),
    invisibleDogLeash: () => k(`<path d="M20 20Q20 0 40 8Q54 14 60 36Q66 58 80 70" fill="none" stroke="${INK}" stroke-width="3.5" stroke-dasharray="3 6" stroke-linecap="round"/>` + path('M10 26Q10 46 30 46Q50 46 50 30', 'none', 'stroke="#e0484f" stroke-width="7"') + path('M10 26Q10 46 30 46Q50 46 50 30', 'none', 'stroke="#fff" stroke-width="2" stroke-dasharray="2 6"') + `<path d="M72 74Q64 90 80 96Q96 90 88 74Q80 66 72 74Z" fill="none" stroke="#9a9ab0" stroke-width="3" stroke-dasharray="4 5"/>` + `<text x="80" y="88" text-anchor="middle" font-size="14" font-weight="900" fill="#9a9ab0" font-family="Georgia,serif">?</text>`),
    lostAndFoundBox: () => k(path('M10 42L90 42L84 94L16 94Z', '#d9a35a') + path('M10 42L24 30L76 30L90 42Z', '#e8b873') + rect(32, 54, 36, 14, '#f4f1e6', 3) + `<text x="50" y="65" text-anchor="middle" font-size="11" font-weight="900" fill="${INK}" font-family="Arial,sans-serif">LOST</text>` + path('M30 32Q26 8 40 6Q50 6 46 30Z', '#e0484f') + path('M60 32Q58 10 70 12Q80 16 70 34Z', '#4a9ae0') + circ(44, 10, 4, '#fff')),
    hatbox: () => k(ell(50, 78, 38, 14, '#ff8fb8') + rect(12, 40, 76, 38, '#ff8fb8', 3) + ell(50, 40, 40, 14, '#ffc2dd') + ell(50, 36, 34, 11, '#ff8fb8') + path('M13.5 56L86.5 56', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="butt"') + path('M44 24L50 36L56 24Q50 14 44 24Z', '#f5c542') + path('M50 36L36 30Q32 42 46 40ZM50 36L64 30Q68 42 54 40Z', '#f5c542')),
    safetyPins: () => k([[0, 0, '#c9c9d9'], [0, 30, '#f5c542']].map(([dx, dy, c]) => `<g transform="translate(${dx} ${dy})"><path d="M12 22L88 22" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M12 22L88 22" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M12 22Q-4 22 -2 34Q0 44 14 40L86 36" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M12 22Q-4 22 -2 34Q0 44 14 40L86 36" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>${circ(88, 28, 9, c, 'stroke-width="3"')}</g>`).join('') + circ(24, 12, 5, '#e0484f') + circ(60, 82, 5, '#3f7fd0')),
    sparePantsBackpack: () => k(path('M22 18Q50 4 78 18L84 78L16 78Z', '#4a9ae0') + rect(32, 30, 36, 26, '#3a8ad0', 5) + path('M18 40Q4 46 8 70M82 40Q96 46 92 70', 'none', 'stroke="#2b2036" stroke-width="6" stroke-linecap="round"') + path('M30 78L40 78L38 98L26 98ZM60 78L70 78L74 98L62 98Z', '#3f5fa0') + rect(26, 94, 14, 5, '#2b3f7a', 2) + rect(60, 94, 14, 5, '#2b3f7a', 2) + circ(50, 44, 4, '#f5c542')),
    secondHandbag: () => k(path('M30 40Q30 8 50 8Q70 8 70 40', 'none', nofill) + path('M10 40L90 40L82 92L18 92Z', '#a875e0') + rect(10, 40, 80, 12, '#8a55d0', 3) + circ(50, 62, 7, '#f5c542') + path('M44 70L56 70', 'none', 'stroke-width="2.5"') + star(26, 74, 1.1, '#fff')),
    changingRoomKey: () => k(circ(30, 36, 22, '#f5c542') + circ(30, 36, 10, '#0f2a2b') + rect(46, 31, 48, 12, '#f5c542', 3) + rect(76, 42, 8, 14, '#f5c542', 2) + rect(88, 42, 8, 10, '#f5c542', 2) + path('M20 62L48 62L44 94L16 94Z', '#fff') + `<text x="32" y="84" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}" font-family="Georgia,serif">7</text>`),
    luckyPenny: () => k(circ(50, 50, 40, '#c97a42') + circ(50, 50, 32, 'none', 'stroke="#e8a56a" stroke-width="3"') + [[50, 30], [34, 46], [66, 46], [50, 62]].map(p => circ(p[0], p[1], 11, '#4aa56a', 'stroke-width="2.4"')).join('') + path('M50 62L52 80', 'none', 'stroke-width="3.5" stroke-linecap="round"') + `<path d="M26 28Q34 16 46 12" fill="none" stroke="#fff" stroke-width="3.5" opacity=".6" stroke-linecap="round"/>` + star(80, 22, 1.2)),
    mysteryGrabBag: () => k(path('M32 30Q14 40 12 70Q12 94 50 94Q88 94 88 70Q86 40 68 30Z', '#7a9a4a') + path('M32 30L68 30L64 20Q50 28 36 20Z', '#a0c070') + path('M36 28Q50 38 64 28', 'none', 'stroke="#d9a35a" stroke-width="5"') + path('M44 18L36 6M56 18L64 6', 'none', 'stroke="#d9a35a" stroke-width="5" stroke-linecap="round"') + `<text x="50" y="78" text-anchor="middle" font-size="40" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="2" font-family="Georgia,serif">?</text>`),
    scratchOffTicket: () => k(rect(12, 10, 76, 82, '#ffe14d', 6) + rect(20, 18, 60, 14, '#e0484f', 3) + `<text x="50" y="29" text-anchor="middle" font-size="10" font-weight="900" fill="#fff" font-family="Arial,sans-serif">LUCKY $</text>` + rect(20, 40, 60, 40, '#b8b8c6', 4) + [[34, 56], [50, 62], [66, 56]].map(p => circ(p[0], p[1], 8, '#ffe14d', 'stroke-width="2"')).join('') + [[30, 52], [42, 66], [60, 50]].map(p => path(`M${p[0]} ${p[1]}l12 6`, 'none', 'stroke="#d9d9e6" stroke-width="3" stroke-linecap="round"')).join('') + star(50, 62, 1.2, '#fff')),
    goldenTrophy: () => k(path('M28 12L72 12L68 46Q62 62 50 62Q38 62 32 46Z', '#f5c542') + path('M28 18Q8 18 12 36Q16 48 34 46', 'none') + path('M72 18Q92 18 88 36Q84 48 66 46', 'none') + rect(46, 62, 8, 14, '#f5c542', 2) + rect(30, 76, 40, 8, '#f5c542', 3) + rect(24, 84, 52, 10, '#8a5a2e', 3) + star(50, 34, 1.5, '#fff3b0') + `<path d="M36 18Q34 34 40 46" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`),
  };
})(), {
  'Mood Ring': ['moodRing', []], 'Unique Glasses': ['uniqueGlasses', []], 'Insecure Glasses': ['insecureGlasses', []], 'Pinwheel': ['pinwheel', []], 'Copycat Mirror': ['copycatMirror', []], 'Friendship Bracelet': ['friendshipBracelet', []],
  'Pocket Square': ['pocketSquare', []], 'Roller Skates': ['rollerSkates', []], 'Coordinated Scarf': ['coordinatedScarf', []], 'Instant Camera': ['instantCamera', []], 'Statement Necklace': ['statementNecklace', []], 'Woke Up Like This Mug': ['wokeMug', []],
  'Lint Roller': ['lintRoller', []], 'Minimalist Tote': ['minimalistTote', []], 'Rhinestone Brooch': ['rhinestoneBrooch', []], 'Mismatched Socks': ['mismatchedSocks', []], 'Duct Tape': ['ductTape', []], 'Reversible Tote': ['reversibleTote', []],
  'Mixtape': ['mixtape', []], 'Invisible Dog Leash': ['invisibleDogLeash', []], 'Lost and Found Box': ['lostAndFoundBox', []], 'Hatbox': ['hatbox', []], 'Safety Pins': ['safetyPins', []], 'Spare Pants Backpack': ['sparePantsBackpack', []],
  'Second Handbag': ['secondHandbag', []], 'Changing Room Key': ['changingRoomKey', []], 'Lucky Penny': ['luckyPenny', []], 'Mystery Grab Bag': ['mysteryGrabBag', []], 'Scratch-Off Ticket': ['scratchOffTicket', []], 'Golden Trophy': ['goldenTrophy', []],
});

