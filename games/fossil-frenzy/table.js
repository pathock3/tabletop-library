/* =====================================================================
   Torn Treasure: its table, laid out from the engine's parts (engine/scene.js): the scoreboard along the top with the big scores and each
   player's found maps under them (tap one to dig it), the line that says what happened, the board of sand tiles (scene-map.js) with their torn
   map faces, the dashed ring of a peek, End turn, the card that says whose turn it is, the two films (scene-film.js: a map flying together, a
   chest dug up), the rules reminders, the main menu with the Campaign and Pass & Play beside it, How to play, Tiles, and the results.
   A computer's turn is played one move at a time and then stays on the table until a tap. Sizes and colours: theme.js.
   ===================================================================== */
const TornTreasureTable = (() => {
  const D = GAME_DATA, LV = D.campaign.levels, CH = TornTreasureCharacters, COLORS = ['#4f8cff', '#ff5a5f', '#3ecf8e', '#f5a524'], TIERS = D.theme.tiers, U = 34, R = U * .8;          // (U: a space of the board in its drawings; R: a tile on it)
  const levelAt = id => LV.findIndex(l => l.id === id), charOf = i => CH[(LV[i] || {}).id] || null, lvName = i => (charOf(i) || {}).name || '', Cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s), tilesIn = l => l.tokens.reduce((n, x) => n + x.count, 0);
  const tierOf = x => (x.gem ? 'gem' : TIERS.find(q => x.value <= q.upTo).id), campaign = v => v.campaign !== null && v.campaign !== undefined, f1 = n => n.toFixed(1), rad = d => d * Math.PI / 180;

  // ---------------- drawings (everything on the board is drawn around the middle of its space) ----------------
  const hexPts = (x, y, r) => Array.from({ length: 6 }, (_, i) => f1(x + r * Math.cos(rad(60 * i - 30))) + ',' + f1(y + r * Math.sin(rad(60 * i - 30)))).join(' ');
  const dashes = r => { const p = r / 3, d = p * .6, gap = p - d; return `stroke-dasharray:${d.toFixed(2)} ${gap.toFixed(2)};stroke-dashoffset:${(d + gap / 2).toFixed(2)}`; };
  const TEAR = [[1, -.8, .9, -1], [-1, .9, -.7, 1], [.8, -1, .8, -.9]];
  // the paper: a hexagon with one side torn, so that it fits the other half
  function torn(r, side, sign, seed) {
    const v = Array.from({ length: 6 }, (_, k) => [r * Math.cos(rad(60 * k - 30)), r * Math.sin(rad(60 * k - 30))]); let d = `M${f1(v[0][0])},${f1(v[0][1])}`;
    for (let k = 0; k < 6; k++) {
      const a = v[k], b = v[(k + 1) % 6], T = sign < 0 ? TEAR[seed % 3].slice().reverse() : TEAR[seed % 3];
      if (k === side) for (let m = 1; m <= 4; m++) { const u = m / 5, o = sign * r * .09 * T[m - 1]; d += ` L${f1(a[0] + (b[0] - a[0]) * u + o * Math.cos(rad(60 * k)))},${f1(a[1] + (b[1] - a[1]) * u + o * Math.sin(rad(60 * k)))}`; }
      d += ` L${f1(b[0])},${f1(b[1])}`;
    }
    return d + 'Z';
  }
  const jewel = (y, u) => { const P = pts => pts.map(([a, b]) => `${f1(a * u)},${f1(y + b * u)}`).join(' ');
    return `<polygon points="${P([[-.5, -.18], [-.3, -.5], [.3, -.5], [.5, -.18], [0, .55]])}" fill="url(#gJewel)" stroke="#e9fffb" stroke-width="1.6" stroke-linejoin="round"/><path d="M${P([[-.5, -.18]])} L${P([[.5, -.18]])} M${P([[-.3, -.5]])} L${P([[-.14, -.18]])} L${P([[0, .55]])} M${P([[.3, -.5]])} L${P([[.14, -.18]])} L${P([[0, .55]])}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.1"/>`; };
  // (x, y: where the tile lies, so that its specks run on over the board)
  const sand = (tid, x = 0, y = 0) => { const r = R, w = (tid % 3) * .06;
    return `<polygon class="sand" points="${hexPts(0, 0, r)}"/><polygon class="speck" transform="translate(${f1(-x)} ${f1(-y)})" points="${hexPts(x, y, r)}"/><path class="ripple" d="M${f1(-r * (.5 - w))},${f1(r * .18)} q${f1(r * .2)},${f1(-r * .14)} ${f1(r * .4)},0 t${f1(r * .4)},0"/><path class="ripple" d="M${f1(-r * .2)},${f1(-r * .38)} q${f1(r * .18)},${f1(-r * .12)} ${f1(r * .36)},0 t${f1(r * .36)},0"/><ellipse cx="${f1(r * (.4 - w))}" cy="${f1(r * .52)}" rx="${f1(r * .09)}" ry="${f1(r * .06)}" fill="rgba(58,36,14,.55)"/>`; };
  // half a treasure map: x { value, gem, piece }, tear { side, sign, seed }
  function mapFace(x, tid, tear) {
    const r = R, tier = tierOf(x), o = tear || {}, piece = x.gem ? (x.piece === undefined ? tid % 3 : x.piece) : 0, X = (a, b) => `${f1(r * a)},${f1(r * b)}`;
    let g = `<path class="parch ${tier}" d="${torn(r, o.side === undefined ? -1 : o.side, o.sign || 1, o.seed === undefined ? tid : o.seed)}"/><g transform="rotate(${x.gem ? piece * 40 : (tid * 47) % 360} 0 0)" opacity="${x.gem ? .8 : .42}"><path class="det ${tier}" stroke-width="2" d="M${X(-.62, .34)} Q${X(-.3, .08)} ${X(0, .3)} T${X(.62, .16)}"/><path class="det dot ${tier}" d="M${X(-.6, -.42)} Q${X(-.1, -.2)} ${X(.34, -.46)}"/><path class="det xmark" d="M${X(.28, .5)} L${X(.5, .72)} M${X(.5, .5)} L${X(.36, .64)}"/></g>`;
    if (tier === 'aged') g += `<g class="det aged" opacity=".8" transform="translate(${f1(-r * .55)} ${f1(-r * .5)})"><path d="M0,${f1(-r * .2)} L${f1(r * .05)},${f1(-r * .05)} L${f1(r * .2)},0 L${f1(r * .05)},${f1(r * .05)} L0,${f1(r * .2)} L${f1(-r * .05)},${f1(r * .05)} L${f1(-r * .2)},0 L${f1(-r * .05)},${f1(-r * .05)}Z" stroke-width="1.6" fill="rgba(29,63,134,.25)"/></g>`;
    if (tier === 'gold') g += `<polygon class="det border" points="${hexPts(0, 0, r * .84)}" stroke-dasharray="none"/><polygon class="det border" points="${hexPts(0, 0, r * .74)}" opacity=".5"/>`;
    return g + (x.gem ? `${jewel(-r * .12, r * .78)}<text class="num gem" x="0" y="${f1(r * .66)}">${x.value}</text>` : `<text class="num ${tier}" x="0" y="1">${x.value}</text>`);
  }
  const rim = d => `<rect x="${d}" y="${d}" width="${60 - 2 * d}" height="${60 - 2 * d}" rx="${d > 8 ? 3 : 4}" class="det border" fill="none"${d > 8 ? ' opacity=".5"' : ''}/>`;
  const squareIn = tier => `<rect x="2" y="2" width="56" height="56" rx="7" class="parch ${tier}" stroke-width="3"/>${tier === 'gold' || tier === 'gem' ? rim(6.5) : ''}${tier === 'gem' ? rim(10) : ''}<path class="det dot ${tier}" opacity=".6" d="M9,50 Q20,36 30,42 T49,14" stroke-width="2.6"/><path class="det xmark" opacity=".95" d="M38,38 L52,52 M52,38 L38,52" stroke-width="5"/>`;
  // a board as a picture (the main menu's, and each opponent's small one)
  function picture(cells, S, pad, draw, look) {
    const W = Math.sqrt(3) * S, at = cells.map(c => [W * (c.q + c.r / 2), 1.5 * S * c.r]), xs = at.map(p => p[0]), ys = at.map(p => p[1]), x0 = Math.min(...xs) - W / 2, y0 = Math.min(...ys) - S;
    return `<svg class="${look}" viewBox="${f1(x0 - pad)} ${f1(y0 - pad)} ${f1(Math.max(...xs) + W / 2 - x0 + 2 * pad)} ${f1(Math.max(...ys) + S - y0 + 2 * pad)}" aria-hidden="true">${at.map((p, k) => draw(p[0], p[1], k)).join('')}</svg>`;
  }
  const FLIPS = { 3: 0, 8: 3, 12: 5, 15: 1, 19: 6, 23: 2, 27: 4 }; let heroTiles = null;          // (which tiles of the main menu's board turn over, and when)
  function hero() {
    if (!heroTiles) { heroTiles = D.tokens.flatMap(x => Array.from({ length: x.count }, () => ({ value: x.value, gem: !!x.gem }))); for (let i = heroTiles.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [heroTiles[i], heroTiles[j]] = [heroTiles[j], heroTiles[i]]; } }
    return picture(TornTreasure.buildBoard(D.board.shape), U, 6, (x, y, k) => { const d = FLIPS[k], at = `<g transform="translate(${f1(x)} ${f1(y)})">`;
      return `<g class="h-cell" style="--i:${k}"><polygon class="bg" points="${hexPts(x, y, U)}"/><g class="h-back${d === undefined ? '' : ' h-flipper'}"${d === undefined ? '' : ` style="--d:-${d}s"`}>${at}${sand(k, x, y)}</g></g>${d === undefined ? '' : `<g class="h-front tile" style="--d:-${d}s">${at}${mapFace(Object.assign({ piece: k % 3 }, heroTiles[k]), k)}<polygon class="ring" style="stroke:#f5a524" points="${hexPts(0, 0, U * .9)}"/></g></g>`}</g>`; }, 'hero-board');
  }
  // How to play
  const howTile = (x, { text = '', ring = '', dash, back, top } = {}) => { const y = 48, r = 24, pts = q => hexPts(x, y, q);
    return `<polygon points="${pts(r)}" fill="#2a1d14" stroke="#3d2b1d" stroke-width="2"/>` + (back ? `<polygon points="${pts(r * .8)}" fill="url(#gSand)" stroke="#5e4527" stroke-width="2.5"/><polygon points="${pts(r * .8)}" fill="url(#pSpeck)"/>` : `<polygon points="${pts(r * .8)}" fill="url(#gPlain)" stroke="#a58a58" stroke-width="2.5"/><text x="${x}" y="${y + 1}" text-anchor="middle" dominant-baseline="central" font-size="22" font-weight="900" fill="#3b2410">${text}</text>`)
      + (ring ? `<polygon points="${pts(r * .92)}" fill="none" stroke="${ring}" stroke-width="4"${dash ? ` style="${dashes(r * .92)}"` : ''}/>` : '') + (top ? `<text x="${x}" y="${y - 30}" text-anchor="middle" font-size="20">${top}</text>` : ''); };
  const ARROW = '<path d="M88 40 H108 M101 32 L109 40 L101 48" fill="none" stroke="#a8957a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>', B = COLORS[0], mid = (x, y, size, colour, s) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="${size > 38 ? 900 : 800}" fill="${colour}">${s}</text>`;
  const HOW = [() => howTile(52, { back: true, ring: B, dash: true, top: '👆' }) + ARROW + howTile(148, { text: '7', ring: B, dash: true, top: '👁' }), () => howTile(52, { text: '7', ring: B, dash: true }) + howTile(148, { text: '5', ring: B }), () => howTile(52, { text: '7', ring: B }) + mid(100, 49, 34, '#3ecf8e', '=') + howTile(148, { text: '7', ring: B }),
    () => '<rect x="14" y="16" width="52" height="52" rx="8" fill="url(#gAged)" stroke="#3ecf8e" stroke-width="4"/><path d="M46,46 L58,58 M58,46 L46,58" stroke="#b3261e" stroke-width="4.5" stroke-linecap="round" opacity=".85"/><text x="35" y="38" text-anchor="middle" dominant-baseline="central" font-size="28" font-weight="900" fill="#12306b">7</text>' + ARROW + mid(152, 46, 40, '#f5a524', '+7')];
  const stops = a => a.map((c, i) => `<stop offset="${i}" stop-color="${c}"/>`).join(''), lin = (id, ...c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${stops(c)}</linearGradient>`;
  // the colours and patterns the tiles are filled with: once on the page, for the main menu and the board alike (scene.js: defs)
  const DEFS = `<svg width="0" height="0" aria-hidden="true" focusable="false"><defs><radialGradient id="gSand" cx="40%" cy="35%" r="80%">${stops(['#c49d64', '#8a6738'])}</radialGradient><pattern id="pSpeck" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1" fill="rgba(58,36,14,.5)"/><circle cx="10.5" cy="9" r="1.2" fill="rgba(58,36,14,.42)"/><circle cx="6" cy="13" r=".8" fill="rgba(58,36,14,.5)"/><circle cx="12" cy="2" r=".8" fill="rgba(255,232,176,.4)"/><circle cx="1.5" cy="10" r=".7" fill="rgba(255,232,176,.35)"/></pattern>`
      + lin('gPlain', '#e9d7a8', '#cdb27a') + lin('gAged', '#f1dfb0', '#d5ba80') + lin('gGold', '#fae9b0', '#e3be64') + lin('gGem', '#55435f', '#271f31') + '<radialGradient id="gGlow"><stop offset="0" stop-color="#fff2b0" stop-opacity=".95"/><stop offset=".55" stop-color="#ffc83a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc83a" stop-opacity="0"/></radialGradient>' + lin('gJewel', '#8ff5e6', '#1b9fb5') + '</defs></svg>';
  const art = {
    sand, map: mapFace, eye: () => `<text class="eye" x="0" y="${-U * .95}">👁</text>`,
    ring: (colour, dash) => `<polygon class="ring" style="stroke:${colour}${dash ? ';' + dashes(U * .9) : ''}" points="${hexPts(0, 0, U * .9)}"/>`, gone: colour => `<polygon class="gone" style="stroke:${colour}" points="${hexPts(0, 0, U * .8)}"/>`,
    square: tier => `<svg viewBox="0 0 60 60" aria-hidden="true">${squareIn(tier)}</svg>`,
    half: (x, tid, tear) => `<svg viewBox="${-U} ${-U} ${2 * U} ${2 * U}" width="100%" height="100%"><g class="tile">${mapFace(x, tid, tear)}</g></svg>`,
    chest: () => `<svg viewBox="0 0 100 100" width="100%" height="100%"><ellipse class="glow" cx="50" cy="46" rx="48" ry="36" fill="url(#gGlow)"/><g class="coins"><ellipse cx="50" cy="52" rx="30" ry="10" fill="#f5c542" stroke="#a67513" stroke-width="2"/><circle cx="38" cy="47" r="6" fill="#ffd966" stroke="#a67513" stroke-width="1.6"/><circle cx="52" cy="44" r="6.5" fill="#ffe27a" stroke="#a67513" stroke-width="1.6"/><circle cx="63" cy="48" r="5.5" fill="#ffd966" stroke="#a67513" stroke-width="1.6"/></g>`
      + '<rect x="16" y="52" width="68" height="34" rx="5" fill="#8a5a2b" stroke="#47290f" stroke-width="3"/><rect x="16" y="62" width="68" height="6" fill="#d9a33a"/><rect x="45" y="58" width="10" height="14" rx="2" fill="#f2c14e" stroke="#47290f" stroke-width="2"/><g class="lid"><path d="M16,52 L16,40 Q16,26 50,26 Q84,26 84,40 L84,52Z" fill="#9c6633" stroke="#47290f" stroke-width="3"/><rect x="16" y="42" width="68" height="6" fill="#d9a33a"/></g></svg>',
    gems(value) {
      const tile = (x, n, cap) => `<g class="tile" transform="translate(${x} 50)">${mapFace({ gem: true, value, piece: n }, n)}</g><text x="${x}" y="108" text-anchor="middle" class="cap">${cap}</text>`, sym = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" class="sym">${s}</text>`;
      return `<svg class="gempic" viewBox="0 0 360 120" role="img" aria-label="Peek a gem, flip a gem, tap a third: three gems make a gem map worth ${value}">${tile(44, 0, 'Peek')}${tile(124, 1, 'Flip')}${tile(204, 2, 'Tap a third')}${sym(84, 56, '+')}${sym(164, 56, '+')}${sym(245, 58, '=')}<svg x="268" y="14" width="76" height="76" viewBox="0 0 60 60">${squareIn('gem')}</svg><text x="306" y="64" text-anchor="middle" class="val">${value}</text><text x="306" y="108" text-anchor="middle" class="cap">Gem map</text></svg>`;
    },
    hero, mini: i => picture(TornTreasure.buildBoard(LV[i].shape), 9, 2, (x, y) => `<polygon points="${hexPts(x, y, 9 * .9)}"/>`, 'mini-board'), how: i => `<svg viewBox="0 0 200 84" aria-hidden="true">${HOW[i]()}</svg>`,
    trail: () => '<svg class="trail" viewBox="0 0 330 26" aria-hidden="true"><path d="M4 18 Q40 2 78 14 T150 12 T222 14 T286 12" fill="none" stroke="#e6c677" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9" opacity=".8"/><path d="M296 4 l20 20 m0 -20 l-20 20" stroke="#d4402f" stroke-width="5" stroke-linecap="round"/></svg>',
  };

  // ---------------- the game as the table shows it: a tile's number is known only when this seat may see it ----------------
  function read(v) {
    const o = v.old, known = new Map(o.revealed.map(r => [r.tid, r])); if (o.peeked) known.set(o.peeked.tid, o.peeked);
    const tiles = o.tokens.map(x => { const k = known.get(x.id); return { id: x.id, cell: x.cell, matched: x.matched, value: k ? k.value : null, gem: !!k && k.gem, piece: (v.gemPiece || {})[x.id] }; }), on = o.cells.map(() => -1); for (const x of tiles) if (!x.matched) on[x.cell] = x.id;
    return { v, cur: v.turn, phase: v.phase, over: !!v.over, no: v.turnCount | 0, cells: o.cells, tiles, on, T: v.t.T, F: v.t.F, F2: v.t.F2, up: v.t.revealed, peek: v.peekAt === undefined ? null : v.peekAt, matched: v.t.matched || null, banked: !!v.t.banked, found: v.matchedCount, players: v.players, slips: v.slips || [] };
  }
  const keyOf = g => [g.no, g.phase, g.up.join('.'), g.found, g.over].join('|');
  const isBot = (t, i) => !!t.bots && t.bots[i] !== undefined, name = (t, i) => (t.names || [])[i] || 'Player ' + (i + 1);
  const playing = (t, g) => !g.over && isBot(t, g.cur) && !t.v.waiting && !carded(t);          // a computer's turn being played, one move at a time
  const carded = t => !!(t.v.card || t.covering);
  const mine = (t, g) => !g.over && !isBot(t, g.cur) && t.viewer === g.cur && !t.v.waiting;          // the turn of the person at this screen
  const others = g => g.tiles.filter(x => !x.matched && !g.up.includes(x.id) && x.id !== g.T);
  const mayDig = g => g.phase === 'action' && g.players[g.cur].sets.length > 0, mayEnd = g => !g.over && ['flipped', 'gemThird', 'resolved'].includes(g.phase);
  // Pass & Play: a peeked tile hides again once the second tile is no match (two gems: it stays, for the third tile)
  const hides = g => !campaign(g.v) && g.phase === 'flipped' && g.peek !== null && g.F !== null && !(g.tiles[g.peek].gem && g.tiles[g.F].gem);
  const seenOnly = g => g.peek !== null && !g.up.includes(g.peek) && !hides(g) && !g.banked;          // is there still something on the screen for this player's eyes only?
  const setKey = (p, x) => `set-${p}-${x.ids ? x.ids[0] : x.value}`;
  const gemValue = v => (v && v.old ? (LV[v.level].tokens.find(x => x.gem) || {}).value : (D.tokens.find(x => x.gem) || {}).value);

  // Pass & Play's choices, kept on this device; the flips each player has not seen yet (kept with their numbers, through a reload)
  function pass(t) {
    if (t.v.pass) return t.v.pass;
    const p = { n: D.players.min, size: null, reminders: true, names: Array.from({ length: D.players.max }, (_, i) => 'Player ' + (i + 1)) }, s = t.keep('passplay') || {};
    if (s.reminders === false) p.reminders = false; if (D.passBoards.some(b => b.id === s.size)) p.size = s.size;
    if (s.n >= D.players.min && s.n <= D.players.max) { p.n = s.n; (s.names || []).forEach((x, i) => { if (i < D.players.max && x) p.names[i] = String(x).slice(0, 14); }); }
    return (t.v.pass = p);
  }
  const recalled = (t, g, p) => new Map(t.v.recall.filter(e => e.to.includes(p) && !g.tiles[e.tid].matched).map(e => [e.tid, e]));
  const gameKey = (t, v) => [v.level, v.campaign, v.players.length, v.old.cells.length, v.players.map(p => p.roll).join('.'), (t.names || []).join('.')].join('|');
  function noteFlips(t, g) {
    const p = g.cur; t.v.recall = t.v.recall.map(e => Object.assign({}, e, { to: e.to.filter(x => x !== p) })).filter(e => e.to.length);
    for (const tid of g.up) { const x = g.tiles[tid]; if (!x.matched && x.value !== null) t.v.recall.push({ tid, by: p, value: x.value, gem: x.gem, piece: x.piece, to: g.players.map((_, i) => i).filter(i => i !== p) }); }
    t.save('recall', { key: gameKey(t, t.view), turn: t.view.turnCount | 0, recall: t.v.recall });
  }

  // ---------------- rules reminders: once on a device in the Campaign (on the levels they name), once a game in Pass & Play ----------------
  function wanted(t, id) {
    const c = D.coach[id], v = t.view; if (!c) return false;
    if (!campaign(v)) { if (!pass(t).reminders || t.v.told.includes(id)) return false; t.v.told.push(id); return true; }
    const seen = t.keep('tips') || []; if ((c.levels && !c.levels.includes(LV[v.campaign].id)) || seen.includes(id)) return false;
    t.save('tips', seen.concat(id)); return true;
  }
  const hold = t => t.hold(!!(t.v.waiting || t.v.tip || (t.v.card && isBot(t, t.view.turn))));
  function remind(t, arg) { t.v.tip = true; hold(t); t.open('tip', arg); }
  const reminder = (t, id, ends) => !t.v.tip && wanted(t, id) && (remind(t, { id, ends }), true);
  const askGem = (t, tid) => { if (t.v.what === null && !t.v.tip && wanted(t, 'gem')) t.v.what = tid; };

  // ---------------- touches ----------------
  function endTurn(t) { const g = read(t.view); if (!campaign(t.view)) t.v.skip = seenOnly(g) ? null : g.no; t.play({ move: 'endTurn' }); }
  const endIf = (t, key) => { const g = read(t.view); if (keyOf(g) === key && mine(t, g)) endTurn(t); };          // (after a film: only if the game is still where it started)
  function release(t) { if (!t.v.waiting) return; t.v.waiting = false; hold(t); }          // the computer's End turn is made now
  const results = t => { if (t.ending && !t.v.seen) { t.v.seen = true; return true; } return false; };
  // before a touch on the table counts: does it only make a computer's turn go faster, or show the results? A finished turn of a computer's ends with it
  function ready(t) {
    if (results(t)) return null; let g = read(t.view);
    if (playing(t, g)) return null;          // (it goes faster, and nothing it turned over is left out: you are to remember it. scene.js, rush)
    if (g.over || carded(t)) return null; release(t); g = read(t.view); return mine(t, g) ? g : null;
  }
  function touchCell(t, id) {
    const g = ready(t); if (!g) return; const tid = g.on[id], other = tid >= 0 && tid !== g.T && tid !== g.F; t.v.note = '';
    if (g.phase === 'peeked' && tid === g.T) return;
    if (g.phase === 'action') { if (tid >= 0) t.play({ move: 'peek', args: { tid } }); } else if (g.phase === 'peeked') { if (tid >= 0) t.play({ move: 'flip', args: { tid } }); }
    else if (g.phase === 'flipped' && other && g.tiles[g.T].gem && g.tiles[g.F].gem) t.play({ move: 'third', args: { tid } });          // two gems: tapping a third is the consent to turn my own over
    else if (g.phase === 'gemThird' && other) t.play({ move: 'flipSecond', args: { tid } });
    else if (mayEnd(g)) endTurn(t);          // once a tile is flipped, a tap anywhere ends the turn
  }
  const touchSet = (t, i) => { const g = ready(t); if (g && mayDig(g)) t.play({ move: 'bank', args: { set: i } }); };
  const nothing = t => { if (t.front || results(t)) return; const g = read(t.view); if (!playing(t, g) && !carded(t) && mine(t, g) && mayEnd(g)) endTurn(t); };

  // ---------------- what just happened: films, reminders, the opponent's word ----------------
  function begin(t) {
    const v = t.view, g = read(v), fresh = g.no === 0 && g.phase === 'action', kept = t.keep('recall'); t.v.slips = g.slips.slice();
    if (fresh) { t.v.card = true; hold(t); } else if (kept && kept.key === gameKey(t, v) && kept.turn <= g.no) t.v.recall = kept.recall.filter(e => g.tiles[e.tid] && !g.tiles[e.tid].matched);
  }
  function told(t, before) {
    if (!before || !before.old) { begin(t); return; }
    const a = read(before), b = read(t.view), who = b.cur, human = !isBot(t, who), key = keyOf(b);
    if (t.v.waiting && key !== t.v.waitKey) release(t);
    if (b.no !== a.no) { if (!campaign(t.view) && !a.over) noteFlips(t, a); t.v.what = null; t.v.say = ''; t.v.slips = b.slips.slice(); return; }
    if (!human && b.phase === 'peeked' && a.phase !== 'peeked') t.mark(['tile-' + b.peek, 'ring-' + b.peek], 'lift', 620);
    if (b.banked && !a.banked) {
      const now = b.players[who].sets, x = a.players[who].sets.find((s, i) => !now[i] || now[i].value !== s.value || now[i].gem !== s.gem) || {}, n = b.players[who].points - a.players[who].points, on = human && !b.over ? () => endIf(t, key) : null;
      if (human) t.v.note = `${name(t, who)} dug up treasure: +${t.view.lastBank ? t.view.lastBank.base : ''}`;
      if (!(x.value && !b.over && digFilm(t, who, n, on)) && on) on(); return;
    }
    if (b.found > a.found && b.matched) { const on = human && !b.over ? () => { if (!reminder(t, 'match', true)) endIf(t, key); } : null; if (!matchFilm(t, b, on)) { t.mark(setKey(who, b.players[who].sets[b.players[who].sets.length - 1]), 'pop', 400); if (on) reminder(t, 'match'); } return; }
    const was = a.up.concat(t.viewer === a.cur && a.T !== null ? [a.T] : []), gem = b.up.concat(t.viewer === who && b.T !== null ? [b.T] : []).find(x => !was.includes(x) && b.tiles[x].gem); if (gem !== undefined) askGem(t, gem);
  }
  // a finished turn of a computer's stays on the table until a tap; a mutter when it slipped
  function pauseBefore(mv, seat, t) {
    if (!mv || mv.move !== 'endTurn' || !t.view || t.view.over || !isBot(t, seat)) return false; const g = read(t.view), S = D.ai.slipSays;
    t.v.waiting = true; t.v.waitKey = keyOf(g); t.v.say = g.slips[seat] > (t.v.slips[seat] | 0) ? S[g.no % S.length] : ''; if (t.v.say) t.sound('slip', { after: 150 }); return true;
  }

  // ---------------- the two films ----------------
  const label = x => (x.gem ? [`💎`, { is: 'text', text: String(x.value), look: 'gw' }] : String(x.value)), k = (transform, o) => Object.assign({ transform }, o);
  // a map: both halves fly together, become the whole map, and it flies up to its player's maps
  function matchFilm(t, g, then) {
    const A = D.anim.match, meet = A.hold + A.lift + A.slide, fly = meet + A.morph + A.pause, tids = g.matched.slice(), who = g.cur, sets = g.players[who].sets, home = setKey(who, sets[sets.length - 1]), up = 'translateY(-8px) scale(1.12)'; t.v.filmed = g.no;
    return t.film('match', { value: { who, home }, ms: fly + A.fly, settle: A.settle, landed: t => t.mark(home, 'pop', 400), then, make(at) {
      const P = tids.map(i => at('cell-' + g.tiles[i].cell)), T = at(home); if (P.some(p => !p) || !T) return null;
      const n = tids.length, gem = n > 2, H = P[0].h, W = Math.sqrt(3) * .8 * (H / 2), M = { x: P.reduce((s, p) => s + p.x, 0) / n, y: P.reduce((s, p) => s + p.y, 0) / n }, order = P.map((_, i) => i).sort((a, b) => P[a].x - P[b].x), x = g.tiles[tids[0]], size = Math.max(W * (gem ? 1.7 : 1.4), 60), dx = T.x - M.x, dy = T.y - M.y, sc = T.w / size;
      const halves = tids.map((tid, i) => {
        const p = P[i], left = order.indexOf(i) === 0; let side = left ? 0 : 3, sign = left ? 1 : -1, to = { x: M.x + (left ? -1 : 1) * W * 1.12 / 2, y: M.y };
        if (gem) { const d = Math.hypot(M.x - p.x, M.y - p.y) || 1; side = ((Math.round(Math.atan2(M.y - p.y, M.x - p.x) * 180 / Math.PI / 60) % 6) + 6) % 6; sign = 1; to = { x: M.x + (p.x - M.x) / d * W * .5, y: M.y + (p.y - M.y) / d * W * .5 }; }
        return { look: 'flyer', x: p.x, y: p.y, w: H, style: { opacity: 1 }, kids: [t.art('half', [g.tiles[tid], tid], 'whole'), t.art('half', [g.tiles[tid], tid, { side, sign, seed: tids[0] }], 'torn')], moves: [
          { of: '.whole', keys: [{ opacity: 1 }, { opacity: 0 }], delay: A.hold, ms: A.lift }, { of: '.torn', keys: [{ opacity: 0 }, { opacity: 1 }], delay: A.hold, ms: A.lift }, { keys: [k('none'), k(up)], delay: A.hold, ms: A.lift, ease: 'out' },
          { keys: [k(up), k(`translate(${to.x - p.x}px,${to.y - p.y - 8}px) scale(1.12)`)], delay: A.hold + A.lift, ms: A.slide, ease: 'in' }, { keys: [{ opacity: 1 }, { opacity: 0 }], delay: meet + 40, ms: A.morph * .5 }] };
      });
      return halves.concat({ look: 'setbtn flysq ' + tierOf(x), x: M.x, y: M.y, w: size, style: { '--set': size + 'px' }, kids: [t.art('square', tierOf(x)), t.box(label(x), 'v')], moves: [
        { keys: [k('scale(.5)', { opacity: 0 }), k('scale(1.2)', { opacity: 1, offset: .6 }), k('scale(1)', { opacity: 1 })], delay: meet, ms: A.morph, ease: 'out' },
        { keys: [k('translate(0,0) scale(1) rotate(0deg)'), k(`translate(${dx * .5}px,${dy * .5 - 60}px) scale(${(1 + sc) / 2 * 1.1}) rotate(-8deg)`, { offset: .5 }), k(`translate(${dx}px,${dy}px) scale(${sc}) rotate(0deg)`)], delay: fly, ms: A.fly, ease: 'inout' }] },
      { look: 'shock', x: M.x, y: M.y, w: W * 1.3, style: { borderColor: COLORS[who] }, moves: [{ keys: [k('scale(.4)', { opacity: 0 }), k('scale(.9)', { opacity: .9, offset: .25 }), k('scale(2.1)', { opacity: 0 })], delay: meet, ms: 420, ease: 'out' }] },
      { on: 'board', moves: [{ keys: [k('none'), k('translateY(4px)'), k('none')], delay: meet, ms: 150, back: true }] });
    } });
  }
  // a map dug up: a chest opens, coins fly, and the points fly up to the score
  const DIG = (A => { const rain = A.open + A.hold, count = rain + A.rain * .5; return { rain, count, ms: Math.max(count + A.count, rain + A.rain + A.end) }; })(D.anim.dig);
  function digFilm(t, who, n, then) {
    const A = D.anim.dig;
    return t.film('dig', { value: { who }, ms: DIG.ms, then, make(at) {
      const S = at('pts-' + who), M = at('board'); if (!S || !M) return null; const K = Math.max(140, Math.min(260, .4 * Math.min(M.w, M.h))), y = M.y - K * .1, dx = S.x - M.x, dy = S.y - y;
      return [{ look: 'chest', x: M.x, y: M.y, w: K, style: { opacity: 0 }, kids: t.art('chest'), moves: [{ keys: [k('scale(.4)', { opacity: 0 }), k('scale(1.12)', { opacity: 1, offset: .6 }), k('scale(1)', { opacity: 1 })], ms: A.open, ease: 'pop' }, { of: '.lid', keys: [k('none'), k('translate(8px,-14px) rotate(-52deg)')], delay: 30, ms: A.open * .9, ease: 'pop' },
        { of: '.glow', keys: [{ opacity: 0 }, { opacity: 1 }], delay: 40, ms: A.open * .8 }, { of: '.coins', keys: [k('translateY(10px)'), k('none')], delay: 30, ms: A.open, ease: 'pop' }, { keys: [{ opacity: 1 }, { opacity: 0 }], delay: DIG.rain, ms: A.end }] }]
        .concat(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2 + .3, r = K * (.5 + (i % 3) * .14), X = Math.cos(a) * r, Y = Math.sin(a) * r; return { look: 'coin', x: M.x, y: M.y - K * .05, w: 16, moves: [{ keys: [k('translate(0,0) scale(.5)', { opacity: 0 }), k(`translate(${X * .6}px,${Y * .6 - 20}px) scale(1)`, { opacity: 1, offset: .4 }), k(`translate(${X}px,${Y + 14}px) scale(.6)`, { opacity: 0 })], delay: 40 + (i % 3) * 25, ms: 480, ease: 'out' }] }; }))
        .concat({ look: 'plus', x: M.x, y, w: 120, h: 64, kids: '+' + n, moves: [{ keys: [k('translate(0,10px) scale(.6)', { opacity: 0 }), k('translate(0,-8px) scale(1.2)', { opacity: 1, offset: .25 }), k(`translate(${dx * .6}px,${dy * .6}px) scale(1)`, { opacity: 1, offset: .75 }), k(`translate(${dx}px,${dy}px) scale(.7)`, { opacity: 0 })], delay: 60, ms: A.open + A.hold + A.rain - 60, ease: 'inout' }] });
    } });
  }

  // ---------------- the table ----------------
  function board(t, g) {
    const v = g.v, colour = COLORS[g.cur], human = !isBot(t, g.cur) && !t.v.waiting, own = g.peek !== null && human && t.viewer === g.cur && g.tiles[g.peek].value !== null && !hides(g);          // (my own peeked number stays until my turn ends)
    const seen = !campaign(v) && human && !carded(t) && !g.over ? recalled(t, g, g.cur) : new Map(), found = g.matched || [], stay = !t.filming && !(t.sheet && t.sheet.arg && t.sheet.arg.ends) && t.v.filmed !== g.no, at = i => TL.scene.hexAt([g.cells[g.tiles[i].cell].q, g.cells[g.tiles[i].cell].r]);
    // which side of a found tile is torn: the one towards its other half
    const tear = tid => { if (!found.includes(tid)) return null; const me = at(tid), rest = found.filter(i => i !== tid).map(at), x = rest.reduce((s, p) => s + p[0], 0) / rest.length - me[0], y = rest.reduce((s, p) => s + p[1], 0) / rest.length - me[1]; return { side: ((Math.round(Math.atan2(y, x) * 180 / Math.PI / 60) % 6) + 6) % 6, sign: found.length === 2 && tid === Math.max(...found) ? -1 : 1, seed: found[0] }; };
    return t.map(g.cells.map((c, id) => {
      const lost = found.find(i => g.tiles[i].cell === id); let tid = g.on[id]; if (tid < 0 && stay && lost !== undefined) tid = lost;
      const kids = tid < 0 && lost !== undefined ? [t.art('gone', colour)] : [];
      if (tid >= 0) {
        const s = seen.get(tid), up = g.up.includes(tid) && g.tiles[tid].value !== null, x = s && !up ? s : g.tiles[tid], peeking = own && tid === g.peek, shown = up || peeking || !!s, lifts = !!t.marked('tile-' + tid) && !shown;
        kids.push(t.sides(shown ? t.art('map', [x, tid, tear(tid)]) : null, t.art('sand', [tid, ...TL.scene.hexAt([c.q, c.r]).map(n => n * U)]), { key: 'tile-' + tid, up: shown, look: ['tile', up || s ? 'up' : '', s ? 'seen' : '', peeking ? 'peek' : ''].filter(Boolean).join(' ') }));
        if (up || s) kids.push(t.art('ring', up ? colour : COLORS[s.by])); else if (tid === g.peek) kids.push(t.art('ring', [colour, true], { key: 'ring-' + tid }), lifts ? t.art('eye') : null);
      }
      return t.space([c.q, c.r], { size: 1, key: 'cell-' + id, look: 'cell', kids, run: t => touchCell(t, id) });
    }), { hex: 'pointy', unit: U, pad: [Math.sqrt(3) / 2 + 4 / U, 1 + 4 / U], look: 'board' });
  }
  const order = (t, g) => { const all = g.players.map((_, i) => i), h = campaign(g.v) ? all.find(i => !isBot(t, i)) : undefined; return h === undefined ? all : [h, ...all.filter(i => i !== h)]; };
  function chips(t, g) {
    const who = t.v.waiting ? (g.cur + 1) % g.players.length : g.cur, act = !t.filming && !t.v.tip && !playing(t, g) && !carded(t) && !g.over && !isBot(t, who) && (t.v.waiting || mayDig(g)) && (t.v.waiting || t.viewer === who), f = t.filming, lit = t.sheet && t.sheet.arg && t.sheet.arg.id === 'match';
    return order(t, g).map(i => {
      const p = g.players[i], cur = i === g.cur, last = p.sets.length - 1, sets = p.sets.map((x, n) => ({ x, n })).sort((a, b) => b.x.value - a.x.value || a.n - b.n);
      return t.col([t.row([t.box(null, 'dot'), name(t, i) + (isBot(t, i) ? ' 🤖' : '')], 'nm'), t.v.say && cur && t.v.waiting ? t.text(t.v.say, 'say') : null, t.count(p.points, { key: 'pts-' + i, look: 'pts', over: f && f.name === 'dig' ? D.anim.dig.count : 1, delay: f && f.name === 'dig' ? DIG.count : 0, label: p.points + ' points' }),
        t.row(sets.length ? sets.map(({ x, n }) => { const key = setKey(i, x), o = { key, look: ['setbtn', tierOf(x), act && i === who ? 'act' : '', f && f.name === 'match' && !f.settling && f.value.home === key ? 'landing' : '', lit && cur && n === last ? 'spot' : ''].filter(Boolean).join(' '), kids: [t.art('square', tierOf(x)), t.box(label(x), 'v')] };
          return act && i === who ? t.button('', Object.assign(o, { label: `Dig this map (${x.gem ? 'gem map, ' : ''}${x.value})`, run: t => touchSet(t, n) })) : t.box(o.kids, o); }) : t.box(null, 'slot'), { look: 'sets', style: { '--n': Math.max(p.sets.length, 1) } }), act && i === who && sets.length ? t.text('Tap to dig', 'bankcap') : null, t.face(i, 'pic')],
      { look: cur ? 'chip cur' : 'chip', key: 'chip-' + i, style: { '--c': COLORS[i] } });
    });
  }
  function hint(t, g) {
    const n = name(t, g.cur), f = t.filming, worth = g.matched && g.tiles[g.matched[0]].value ? ` (${g.tiles[g.matched[0]].value})` : ''; if (g.over || (t.sheet && t.sheet.arg && t.sheet.arg.ends) || (f && f.name === 'dig')) return '';
    if (f) return isBot(t, g.cur) || t.viewer !== g.cur ? `${n} found a map${worth}!` : 'A match! The map goes up to your maps.';
    if (playing(t, g)) return { peeked: `${n} peeks at a tile (the number stays hidden).`, flipped: `${n} flips another tile.`, gemThird: `${n} flips the tile it peeked at.`, resolved: g.banked ? `${n} digs a map.` : `${n} flips ${g.F2 !== null && g.F2 !== undefined ? 'a third tile' : 'the tile it peeked at'}.` }[g.phase] || '';
    if (t.v.waiting) return (g.matched ? `${n} found a map${worth}. ` : g.banked || g.peek === null ? '' : g.up.includes(g.peek) ? `${n} tried for a gem map and missed. ` : `${n} peeked at the dashed ring and flipped the other. `) + 'Tap a tile to start your turn.';
    if (carded(t) || !mine(t, g)) return '';
    const last = g.tiles.length - g.found <= D.matching.gemSetSize;          // (one map left to find: a pair, or the three gems)
    if (g.phase === 'action') return (mayDig(g) ? last ? 'The next match ends the game, and maps you haven\'t dug score nothing. Tap a map to dig it, or a tile to peek.' : 'Tap a tile to peek — or tap one of your maps to dig it (that ends your turn).' : 'Tap a tile to peek.') + (!(last && mayDig(g)) && !campaign(g.v) && recalled(t, g, g.cur).size ? ' Ringed tiles: flipped since your last turn.' : '');
    if (g.phase === 'flipped') return g.tiles[g.F].gem && !(campaign(g.v) && !g.tiles[g.T].gem) ? campaign(g.v) ? 'Two gem pieces! Tap a third tile to go for the gem map — or End turn to leave them.' : 'A gem piece! If yours is one too, tap a third tile to go for the gem map — or tap anywhere else to end your turn.' : campaign(g.v) ? 'No match — tap anywhere to end your turn.' : 'No match — your tile is hidden again. Tap anywhere to end your turn, then show the screen to the next player.';
    return { peeked: 'Tap another tile to flip it.', gemThird: 'Flip a third tile.', resolved: g.matched ? 'Match! Your map is at the top. Tap anywhere to end your turn.' : 'Tap anywhere to end your turn.' }[g.phase] || '';
  }
  // what was just dug: the computer's own, once its turn is played, before anything of yours
  const event = (t, g) => { const b = g.v.lastBank; return t.v.waiting ? (g.banked && b ? `${name(t, b.player)} dug up treasure: +${b.base}` : '') : t.v.note; };
  function turnCard(t, g) {
    const i = g.cur, n = name(t, i), you = n === 'You';
    return t.button('', { look: 'turncard', key: 'card', style: { '--c': COLORS[i] }, do: 'ready', kids: [t.text(g.no === 0 ? `${n} ${you ? 'go' : 'goes'} first` : you ? 'Your turn' : `${n}'s turn`, 'tc-who'), t.v.note ? t.text(t.v.note, 'tc-last') : null, t.text(isBot(t, i) ? 'Tap to watch' : 'Tap to start your turn', 'tc-tap t-btn t-main')],
      also(t) { t.v.card = false; t.v.note = ''; if (!campaign(g.v)) for (const [tid, e] of recalled(t, g, g.cur)) if (e.gem) { askGem(t, tid); break; } hold(t); } });          // (someone showed a gem: offer to say how gems work)
  }
  function screen(t) {
    const g = read(t.view), n = g.players.length, dug = event(t, g), done = g.over && !!t.ending, W = t.v.what, cell = W !== null && t.at('cell-' + g.tiles[W].cell), main = cell && t.at('main');
    return t.screen([
      t.box([
        t.row(t.row(chips(t, g), 'chips n' + n), 'bar'),
        t.row([dug && !carded(t) && !t.filming ? t.text(dug, 'event') : null, t.text(t.hints() ? hint(t, g) : '', 'hint')], 'legend'),
        t.box([t.row(board(t, g), { look: 'boardwrap', key: 'board' }),
          mayEnd(g) && mine(t, g) && !carded(t) && !t.filming && !t.v.tip ? t.button('End turn', { look: g.phase === 'gemThird' ? 'end' : 'end go', run: endTurn }) : null,
          W !== null && !t.v.tip && !g.over ? t.button(D.coach.gem.ask, { look: main && cell.y > main.y + main.h * .05 ? 'whatbtn top' : 'whatbtn', run: t => { t.v.what = null; remind(t, { id: 'gem', picture: true }); } }) : null,          // (it never lies over the tile it is about)
          carded(t) && !g.over ? turnCard(t, g) : null,
          g.over ? null : [t.menuButton(), t.button('Tiles', { look: 'tiles-btn', label: 'Every tile in this game', open: 'tiles' })]], { look: 'main', key: 'main' }),
      ], 'game'),
      done && !t.filming && !t.v.seen ? t.button('See the results', { look: 'resultsbtn', run: results }) : null, done && t.v.seen ? over(t, g) : null,
    ]);
  }

  // ---------------- the end ----------------
  function outcome(t, g) {
    const e = t.ending, i = g.v.campaign; if (!campaign(g.v)) return null; const w = e.result.winners, won = w.length === 1 && w[0] === 0, news = e.news || [], all = e.campaign && e.camp ? e.campaign.status(e.camp) : [], top = news.find(x => /^Your (best yet|top three)/.test(x));
    return { won, before: !won && (all[i] || {}).state === 'beaten', opened: (news.map(x => (/^Now open: (.*)$/.exec(x) || [])[1]).find(Boolean)) || null, completed: won && all.length > 0 && all.every(x => x.state === 'beaten') && news.some(x => / beaten$/.test(x)), top: top ? top.replace(/ on .*$/, '').replace('Your best yet', won ? 'Your best yet' : 'Your closest game yet') + ' against ' + lvName(i) + '.' : null };
  }
  const small = (t, x, lost) => t.box(label(x), lost ? 'mini lost' : 'mini'), CONFETTI = ['#f5a524', '#3ecf8e', '#4f8cff', '#ff5a5f', '#f6e7b8'];
  function over(t, g) {
    const r = t.ending.result || g.v.result, o = outcome(t, g), i = g.v.campaign, W = r.winners, tie = g.v.rules.tiebreaks.find(q => r.ranking[1] && r.ranking[0][q] !== r.ranking[1][q]), next = !!o && o.won && i + 1 < LV.length;
    const why = W.length > 1 ? (W.length === g.players.length ? 'Dead heat.' : 'Shared win — every tie-break is level.') : tie && tie !== 'score' ? `Tied on score — won on ${{ sets: 'most maps found', finalPair: 'found the final map' }[tie]}.` : '';
    const title = o ? (o.won ? (o.completed ? 'Campaign complete!' : `You beat ${lvName(i)}!`) : W.length > 1 ? 'A draw — not a win.' : `${Cap(lvName(i))} wins`) : W.length > 1 ? 'Shared win!' : (/^you$/i.test(name(t, W[0])) ? 'You win!' : name(t, W[0]) + ' wins!'), sub = [why, o && !o.won && !o.before ? (i + 1 < LV.length ? 'Win outright to unlock the next level.' : 'Win outright to beat the campaign.') : ''].filter(Boolean).join(' '), none = t.text('none', 'dim');
    return t.box(t.box([t.text(title, 'h1'), sub ? t.text(sub, 'sub') : null,
      o && (o.completed || o.opened) ? [t.text(o.completed ? '🏆 Every opponent beaten' : `🔓 ${Cap(o.opened)} unlocked`, 'unlock'), t.box(Array.from({ length: 36 }, (_, n) => t.box(null, { look: 'bit', style: { left: (n * 37) % 100 + '%', background: CONFETTI[n % 5], animationDelay: ((n * 53) % 90) / 100 + 's', animationDuration: 2.2 + (n % 5) * .35 + 's', '--dx': ((n * 29) % 80) - 40 + 'px' } })), 'confetti')] : null,
      o && o.top ? t.text(o.top, 'sub top3') : null,
      t.grid(order(t, g).map(n => r.ranking.find(x => x.idx === n)).filter(Boolean).map(x => { const p = g.players[x.idx], win = W.includes(x.idx);
        return t.col([t.row([t.box(null, 'dot'), (win ? '🏆 ' : '') + name(t, x.idx)], 'pn'), t.text(String(x.score), 'total'), t.text('Dug', 'rowlab'), t.row(p.banked.length ? p.banked.map(b => small(t, b)) : none, 'tiles'), t.text('Found, not dug', 'rowlab'), t.row(p.sets.length ? p.sets.slice().sort((a, b) => b.value - a.value).map(s => small(t, s, true)) : none, 'tiles')], { look: win ? 'place win' : 'place', style: { '--c': COLORS[x.idx] } }); }), 'results'),
      t.col([next ? t.button('Next: ' + Cap(lvName(i + 1)), { look: 'big', size: 'main', go: { players: against(i + 1), level: LV[i + 1].id } }) : null, t.button(o ? `Play ${lvName(i)} again` : 'Play again', { look: next ? 'big alt' : 'big', size: next ? 'std' : 'main', do: 'again' }), t.button('Main menu', { look: 'big alt', do: 'home' })], 'over-buttons'),
    ], 'sheet over-sheet'), { look: 'page over', key: 'over' });
  }

  // ---------------- pop-ups: the menu, a reminder, Tiles, How to play ----------------
  const menu = t => ({ shade: 'backdrop', look: 'menu', kids: t.menu([t.button('Settings', { do: 'settings', shut: true }), 'engine', t.button('Main menu', { do: 'home' })]) });
  function tip(t, q) {
    const c = D.coach[q.id], fill = s => s.replace(/\{value\}/g, gemValue(t.view)), g = read(t.view), sets = g.players[g.cur].sets.map((x, n) => ({ x, n })).sort((a, b) => b.x.value - a.x.value || a.n - b.n);
    return { shade: 'tipback', look: 'tip', stay: true, by: q.id === 'match' && sets.length ? setKey(g.cur, sets[0].x) : undefined, kids: [t.text(c.title, 'h2'), q.picture ? t.art('gems', gemValue(t.view)) : null, t.text(fill(q.picture ? c.short : c.body), 'para'),
      t.button('Got it', { look: 'big', run(t) { const key = keyOf(read(t.view)); t.v.tip = false; t.close(); hold(t); if (q.ends) endIf(t, key); } })] };
  }
  const whole = (look, kids) => ({ shade: 'whole', look: 'page ' + look, stay: true, kids: { is: 'box', look: 'sheet', kids } });
  const tokensOf = v => (v && v.old ? LV[v.level].tokens : D.tokens);
  function tiles(t, from) {
    const list = tokensOf(t.view).slice().sort((a, b) => (a.gem ? 1 : 0) - (b.gem ? 1 : 0) || a.value - b.value);
    return whole('help fossils', [t.text('Tiles in this game', 'h1'), 
      list.map(x => t.row([t.text(x.gem ? '💎' : String(x.value), 'mini'), t.text('× ' + x.count, 'n')], 'frow')), t.text(`${list.reduce((n, x) => n + x.count, 0)} tiles in all`, 'total'),
      t.button('Close', from ? { look: 'big shutter', mid: true, open: from } : { look: 'big shutter', mid: true, close: true })]);
  }
  function print(t) {
    const list = tokensOf(t.view), gem = gemValue(t.view);
    return [`The board has ${list.reduce((n, x) => n + x.count, 0)} spaces, one tile on each. There are no pieces and no movement: you can peek at any tile.`,
      'Your first tap is a private peek (the board shows you the number — hold the device toward yourself); your second tap is a public flip. Tiles that do not match flip back at the end of your turn.',
      'After a peek you must flip another tile: you cannot dig a map once you have peeked.',
      `Matches are pairs${gem ? ' (a gem map is torn in three pieces, so it takes three)' : ''}. Only the tile you peeked can be matched, against the one you flipped. A match puts a map back together: it flies to your maps by itself and your turn ends.`,
      `A map is worth nothing until it is dug. Digging takes one map of your choice, worth the number on it${gem ? ` (a gem map is ${gem})` : ''}. Maps you never dig are worth nothing.`,
      'Digging is your whole turn, so it ends the moment the points are counted — there is no End turn tap afterwards.',
      'Who goes first is decided at random, without a screen for it; a card names them. In Pass & Play the card comes again only when a peeked tile is still showing at the end of a turn.',
      gem ? 'After you peek a gem piece and flip a gem piece, tapping a third tile is your consent to reveal your peeked piece too.' : null,
      'An opponent\'s turn is shown one move at a time: a peek (the tile lifts, the number stays hidden), then the flip, right away. Its turn stays on the board until you tap a tile — that tap starts your turn, so there is no Continue. When it finds or digs a map, the line above the board says so.',
      'Your found maps live in the scoreboard at the top, under your score — that is also where you tap one to dig it.',
      'Pass & Play: when it is your turn, the tiles the other players flipped publicly since your last turn show face up with a ring in their colour (never the tile they only peeked at).',
      'Rules reminders: the first time a match or a gem comes up, a short note says how it works. In Pass & Play they come once per game and can be switched off on the setup screen; in the Campaign each shows once on a device.',
      'Leaving a game keeps it: Continue on the Main menu (or on the Campaign / Pass & Play screen) picks it up. Starting a new game replaces it.', 'Ties go to the most maps found, then whoever found the final map.',
      'Campaign: you beat a level by winning outright (a shared win does not count). Opponents differ in how well they remember tiles (their memory fades as turns pass, and now and then they tap the wrong spot), and in how well they judge the game: which maps are worth digging, how close the end is, whether they are winning.'].filter(Boolean).map(x => '- ' + x).join('\n');
  }
  const help = t => { const gem = gemValue(t.view), card = (i, h, l) => t.col([t.art('how', i), t.text(h, 'n'), t.text(l, 'line')], 'hcard');
    return whole('help', [t.text('How to play', 'h1'),
      t.grid([card(0, '1 · Peek', 'Tap a tile. Only you see it.'), card(1, '2 · Flip', 'Tap another. Everyone sees it.'), card(2, '3 · Match', 'Same number? The two halves make a map. If not, they flip back — remember them!'), card(3, 'Or dig', 'A map scores nothing until it is dug. Instead of peeking, tap one of your maps to score its number.')], 'how'),
      gem ? t.text(`**💎 Gem maps** are torn in three pieces: match all three. Worth ${gem}.`, 'hline') : null, t.text('**🏆 Most points wins** once every tile is matched. Maps you never dig score nothing.', 'hline'),
      t.front ? null : t.button('How many tiles of each number?', { look: 'ghost', mid: true, open: 'tiles', arg: 'help' }), t.fold('The fine print', t.page(print(t)), { look: 'fine' }), t.button('Close', { look: 'big', mid: true, close: true })]); };

  // ---------------- the main menu, with the Campaign to its right, Pass & Play to its left and "a game in progress" below ----------------
  const against = i => [{ kind: 'human', name: 'You' }, { kind: 'bot', level: LV[i].level, name: Cap(lvName(i)) }];
  // an opponent's picture, at the table and on the card about them
  const portrait = (t, who) => { const ch = charOf(who.index); return ch && t.box(ch.face, { look: 'face', style: { '--c': ch.colour } }); };
  const levels = t => (t.front.campaign && t.front.camp ? t.front.campaign.status(t.front.camp) : LV.map((l, i) => ({ id: l.id, state: i ? 'locked' : 'open' })));
  const back = t => t.button('‹ Torn Treasure', { look: 'back', set: { page: 'home' } }), signed = n => (n > 0 ? '+' + n : n < 0 ? '−' + -n : '0');
  // Pass & Play as it is set up: the names, how many, the board
  const boardOf = p => D.passBoards.find(b => b.id === (p.size || D.passBoardByPlayers[p.n])) || D.passBoards[0];
  const dealt = t => { const p = pass(t); return { players: p.names.slice(0, p.n).map(name => ({ kind: 'human', name })), options: { board: levelAt(boardOf(p).level) } }; };
  function front(t) {
    const L = levels(t), beaten = L.filter(l => l.state === 'beaten').length, kept = t.saved && t.savedGame(), at = page => ({ set: { mode: page, page: kept ? 'resume' : page } });
    const home = () => t.box([t.library('libback'), t.grid([t.box(t.art('hero'), 'hero-art'), t.col([t.text('Torn\nTreasure', 'logo'), t.text('Peek. Flip. Match. Dig.', 'sub'), t.art('trail'),
      t.stack([t.button('**Campaign**', Object.assign({ look: 'mode primary t-camp', kids: t.row(L.map(l => t.box(null, l.state === 'beaten' ? 'pip on' : 'pip')), { look: 'pips', label: `${beaten} of ${LV.length} opponents beaten` }) }, at('campaign'))), t.button('**Pass & Play**', Object.assign({ look: 'mode' }, at('pass'))),
        [t.button('How to play', { look: 'ghost', open: 'help' }), t.button('Settings', { look: 'ghost', do: 'settings' })], t.achievements('ghost')])], 'hero-menu')], 'sheet hero'), t.credits()], 'page home');
    const resume = () => { const s = kept.state, camp = campaign(s), other = camp !== (t.v.mode === 'campaign') ? (camp ? 'Campaign ' : 'Pass & Play ') : '', names = kept.players.map((p, i) => p.name || 'Player ' + (i + 1));
      return [back(t), t.text(t.v.mode === 'campaign' ? 'Campaign' : 'Pass & Play', 'h1'), t.text(`You have a ${other}game in progress.`, 'sub'), t.stack([t.button('Continue this game', { note: camp ? `${Cap(lvName(s.campaign))} · you ${s.players[0].points}, ${lvName(s.campaign)} ${s.players[1].points}` : `${s.players.map((p, i) => `${names[i]} ${p.points}`).join(' · ')} · ${s.cells.length} tiles`, look: 'mode resume', do: 'continue' }),
        t.button('Start a new game', { note: 'It replaces the game in progress.', look: 'mode', set: { page: t.v.mode } })])]; };
    const opponents = () => { const next = L.findIndex(l => l.state === 'open'); return [back(t), t.row(t.text('Campaign', 'h1'), 'camp-head'), t.col(LV.map((l, i) => { const s = L[i].state, open = s !== 'locked', ch = charOf(i), tops = t.front.campaign ? t.front.campaign.tops('level:' + l.id) : [];
      return t.button('', { look: ['lvl', open ? '' : 'locked', s === 'beaten' ? 'done' : '', i === next ? 'next' : ''].filter(Boolean).join(' '), key: 'level-' + i, go: open ? { players: against(i), level: l.id } : undefined, kids: [t.art('mini', i), t.col([t.text(Cap(lvName(i)), 'lv-name'), t.text(TL.rivals.name(l.level) + (ch ? ' · ' + ch.what : ''), 'lv-rank'), tops.length ? t.row(tops.map((x, n) => t.text(`**${n + 1}.** ${signed(x.diff)} *(${x.me}–${x.them})*`, 'lv-top')), 'lv-tops') : null], 'lv-text'), t.box(s === 'beaten' ? t.text('✓ Beaten', 'pill ok') : open ? null : t.text('🔒', { look: 'lockmsg', label: 'Locked' }), 'state')] }); }), 'levels')]; };
    const passing = () => { const p = pass(t), kept = t => t.save('passplay', p), to = (name, v) => ({ run: t => { p[name] = v; kept(t); } }), size = boardOf(p), big = LV[levelAt(size.level)];
      return [back(t), t.text('Pass & Play', 'h1'), t.setUp({
        who: { note: { here: 'Pass the device around the table.' } },
        asks: [
          { ask: 'Who plays?', kids: [t.pick(p.n, Array.from({ length: D.players.max - D.players.min + 1 }, (_, n) => [n + D.players.min, n + D.players.min + ' players']), n => to('n', n), { name: 'n' }),
            Array.from({ length: p.n }, (_, i) => t.row([t.box(null, { look: 'dot', style: { background: COLORS[i] } }), t.field(p.names[i], (t, x) => { p.names[i] = x.slice(0, 14); kept(t); }, { max: 14, label: 'Name of player ' + (i + 1), key: 'name-' + i })], 'seatrow'))] },
          { ask: 'Board size', kids: t.pick(size.id, D.passBoards.map(b => [b.id, b.name, { note: tilesIn(LV[levelAt(b.level)]) + ' tiles' }]), id => to('size', id), { name: 'size' }),
            note: `${p.size ? 'The size you chose.' : `Picked for ${p.n} players.`} Bigger boards have more tiles to remember${big.tokens.some(x => x.gem) ? ', and gem maps' : ' (and no gem maps)'}.` },
        ],
        more: { now: ['Rules reminders ' + (p.reminders ? 'on' : 'off')], asks: [{ ask: 'Rules reminders', kids: t.pick(p.reminders, [[true, 'On'], [false, 'Off']], on => to('reminders', on), { small: true, name: 'reminders' }), note: 'A short note the first time a match or a gem comes up. Turn it off once everyone knows the rules.' }] },
        play: dealt, word: 'Deal the tiles', look: 'big',
      })]; };
    const P = { campaign: opponents, pass: passing, resume }[t.v.page];
    return t.screen([t.box(P ? t.box(t.box(P(), 'sheet wide'), { look: 'page', key: 'page-' + t.v.page }) : home(), { look: 'view', key: 'view' })]);
  }

  return {
    who: { here: true, online: true },
    versus: { now: true, start: dealt },          // (Play online: a friend takes a seat, in the game as it is set up)
    buttons: { main: ['primary', 'resume', 'end', 'resultsbtn'], pieces: { turncard: 'whose turn it is, over the whole board', setbtn: 'a map on the table', lvl: 'a level of the Campaign, with its board and its best games', 'tiles-btn': 'beside the menu button, and exactly as it' } },
    css: TornTreasureTheme, defs: DEFS, art, screen, front, sheets: { menu, tip, tiles, help }, rivals: { art: portrait, clear: ['chip', 'legend', 'q', 'end'], look: 'who', shade: 'backdrop' }, tips: false, autoMoves: false, hints: 'look-',
    line: t => { const g = read(t.view); return [event(t, g), hint(t, g)]; },          // (the words above the board, for the tests)
    back: '#9a5f18',
    won: t => { if (!t.ending || !t.v.seen) return null; const g = read(t.view), o = outcome(t, g), W = (t.ending.result || g.v.result).winners; return { key: 'end', lost: !!o && !o.won, words: o ? (o.completed ? 'Campaign complete!' : 'You win!') : W.length > 1 ? 'A shared win!' : (/^you$/i.test(name(t, W[0])) ? 'You win!' : name(t, W[0]) + ' wins!'), note: o && o.opened ? `${Cap(o.opened)} unlocked` : undefined }; },
    vars: () => ({ page: 'home', mode: 'campaign', card: false, waiting: false, waitKey: '', note: '', say: '', slips: [], what: null, tip: false, told: [], recall: [], filmed: -1, seen: false }),
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, pass: { x: -1, y: 0 }, resume: { x: 0, y: 1 } }, at: t => (t.front ? t.v.page : null) },
    after: (t, m, before) => told(t, before), fresh: told, nothing, pauseBefore,
    // Pass & Play: when nothing private is left on the screen, the next player simply taps; the card comes for who goes first, and whenever a peeked tile could still be seen
    cover: t => { const g = read(t.view), s = t.v.skip; return !(!campaign(t.view) && s !== null && s !== undefined && (g.no === s + 1 || g.no === s)); },
    settings: ['sound', { use: 'hints', key: 'look-hints', note: 'Auto shows them until you have finished one game.' }, { use: 'again', run: () => TL.store('fossil-frenzy').del('look-tips') }],
    resets: [{ id: 'campaign', note: 'The opponents you beat, and your top three against each' }, { id: 'game', keys: ['look-recall'] }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'Prompts, and the names and board of Pass & Play', keys: ['look-hints', 'look-games-finished', 'look-passplay'] }],
  };
})();
