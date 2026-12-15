/* =====================================================================
   Torn Treasure: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8).
   Made from the game's own data, so the pieces always match the rules. Nothing here changes play.
   The box holds enough map tiles for every level: for each number (and each gem map) as many as the level that uses
   the most of them. Each level (and Pass & Play) sets out only its own tiles: setupFor(level) says which.
   pieces.csv is the same list as a sheet (id, deck, count, name, back + value, gem, tier); a test fails if they ever differ.
   ===================================================================== */
const FossilFrenzyPieces = (() => {
  const D = GAME_DATA, C = TL.components;
  const LEVELS = D.campaign.levels;
  const kindId = t => (t.gem ? 'gem-map-' : 'map-') + t.value;
  const tierOf = t => (t.gem ? 'gem' : D.theme.tiers.find(x => t.value <= x.upTo).id);

  // every kind of tile any level uses, with the most copies any one level needs
  const most = new Map();
  for (const list of LEVELS.map(l => l.tokens).concat([D.tokens])) for (const t of list) {
    const k = kindId(t), had = most.get(k);
    if (!had || had.count < t.count) most.set(k, { value: t.value, gem: !!t.gem, count: t.count });
  }
  const kinds = [...most.entries()].sort((a, b) => (a[1].gem - b[1].gem) || (a[1].value - b[1].value));

  // ---- the sheet (CSV, the required columns first) ----
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'value', 'gem', 'tier']]
    .concat(kinds.map(([id, t]) => [id, 'maps', t.count, (t.gem ? 'Gem map ' : 'Map ') + t.value, 'sand', t.value, t.gem ? 'yes' : 'no', tierOf(t)])));
  // A map tile is a hexagon, point up, 40 mm from point to point (34.6 mm across the flats).
  const R = 20, W = 34.6, SIZE = [W, 2 * R];
  const components = C.fromRows(TL.csv.components(csv, { name: 'fossil-frenzy/pieces.csv', columns: { value: 'int', gem: 'yesno', tier: 'text' } }), {
    kind: 'tile', size: SIZE, face: 'map',
    extra: r => ({ shape: 'hex', value: r.value, gem: r.gem, tier: r.tier }),
  }).concat([{ id: 'die', kind: 'die', sides: D.die.sides, count: 1, name: 'Die (who goes first)' }]);

  // ---- the drawings (the screen's own colours: sand face down, a treasure map face up, coloured by tier) ----
  const hex = (r = R) => Array.from({ length: 6 }, (_, k) => { const a = (60 * k - 30) * Math.PI / 180; return (r * Math.cos(a)).toFixed(2) + ',' + (r * Math.sin(a)).toFixed(2); }).join(' ');
  const TIER = {
    plain: { from: '#e9d7a8', to: '#cdb27a', edge: '#a58a58', ink: '#3b2410', det: '#5a3d1c' },
    aged: { from: '#f1dfb0', to: '#d5ba80', edge: '#a8895a', ink: '#12306b', det: '#1d3f86' },
    gold: { from: '#fae9b0', to: '#e3be64', edge: '#c8962a', ink: '#a3151b', det: '#8a1a14' },
    gem: { from: '#55435f', to: '#271f31', edge: '#8e7bb0', ink: '#f6e7b8', det: '#b9a4d8' },
  };
  const box = (c, inner) => C.svg(c, inner, `${-W / 2} ${-R} ${W} ${2 * R}`);
  const font = 'font-family="Arial, Helvetica, sans-serif" font-weight="900" text-anchor="middle"';
  const faces = {
    map: c => {
      const t = TIER[c.tier];
      let g = `<defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.from}"/><stop offset="1" stop-color="${t.to}"/></linearGradient></defs>` +
        `<polygon points="${hex(R - .6)}" fill="url(#p)" stroke="${t.edge}" stroke-width="1.2" stroke-linejoin="round"/>` +
        `<g opacity="${c.gem ? .8 : .42}" fill="none" stroke="${t.det}" stroke-linecap="round"><path stroke-width=".9" d="M-12,6 Q-6,1.5 0,5.5 T12,3"/><path stroke-width="1.2" stroke-dasharray=".1 2.2" d="M-11.5,-8 Q-2,-4 6.5,-8.8"/><path stroke="#b3261e" stroke-width="1.5" d="M5.5,9.5 L9.5,13.5 M9.5,9.5 L7,12"/></g>`;
      if (c.tier === 'gold') g += `<polygon points="${hex(R * .84)}" fill="none" stroke="#c8962a" stroke-width=".7"/><polygon points="${hex(R * .74)}" fill="none" stroke="#c8962a" stroke-width=".7" opacity=".5"/>`;
      if (c.gem) g += `<polygon points="-7,-5.5 -4.2,-10 4.2,-10 7,-5.5 0,5" fill="#4fd3cf" stroke="#e9fffb" stroke-width=".7" stroke-linejoin="round"/>` +
        `<text x="0" y="14" ${font} font-size="7" fill="${t.ink}">${c.value}</text>`;
      else g += `<text x="0" y="5" ${font} font-size="14" fill="${t.ink}" stroke="#f3e6c0" stroke-opacity=".75" stroke-width="1.2" paint-order="stroke">${c.value}</text>`;
      return box(c, g);
    },
    sand: c => box(c, `<defs><radialGradient id="s" cx="40%" cy="35%" r="80%"><stop offset="0" stop-color="#c49d64"/><stop offset="1" stop-color="#8a6738"/></radialGradient></defs>` +
      `<polygon points="${hex(R - .6)}" fill="url(#s)" stroke="#5e4527" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<g fill="none" stroke="#ffebb4" stroke-opacity=".3" stroke-width=".9" stroke-linecap="round"><path d="M-8,3.5 q3.2,-2.2 6.4,0 t6.4,0"/><path d="M-4,-7.5 q2.9,-1.9 5.8,0 t5.8,0"/></g>` +
      `<ellipse cx="7" cy="10.5" rx="1.8" ry="1.2" fill="#3a240e" fill-opacity=".55"/><circle cx="-9" cy="-2" r=".5" fill="#3a240e" fill-opacity=".5"/><circle cx="3" cy="-13" r=".6" fill="#3a240e" fill-opacity=".45"/>`),
  };

  // ---- the table ----
  // The dig site is the hex board itself: the tiles are laid face down in the level's shape, one on every space.
  const GAP = 1.5, STEP = R + GAP / Math.sqrt(3);
  const placeOf = cell => [Math.round(STEP * Math.sqrt(3) * (cell.q + cell.r / 2) * 10) / 10, Math.round(STEP * 1.5 * cell.r * 10) / 10];
  const setupFor = tokens => tokens.map(t => ({ component: kindId(t), zone: 'dig-site', count: t.count, faceDown: true })).concat([{ component: 'die', zone: 'die' }]);
  const layout = {
    table: [800, 600],
    zones: {
      'dig-site': { kind: 'grid', at: [0, 0], grid: { type: 'hex', cell: STEP } },   // every space of the level's board (placeOf a cell)
      die: { kind: 'area', at: [260, 0] },
      maps: { kind: 'area', owner: 'seat', at: [0, 70] },                            // the sets a player has matched and not yet dug up
      dug: { kind: 'pile', owner: 'seat', at: [110, 70] },                           // the sets a player has dug up (scored)
    },
    setup: setupFor(D.tokens),                                                       // Pass & Play's own fossils (the Challenging level's)
  };
  const setupFor_ = level => setupFor(level === undefined ? D.tokens : LEVELS[level].tokens);

  // Which physical tile a fossil in the game's state is: its kind, and its place among the fossils of that kind.
  function uidOf(s, tid) {
    const t = s.tokens[tid], k = kindId(t);
    return C.uid(k, s.tokens.filter(x => kindId(x) === k && x.id <= tid).length);
  }
  return { csv, components, faces, layout, placeOf, setupFor: setupFor_, uidOf };
})();
