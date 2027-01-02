/* =====================================================================
   One More…: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8).
   Made from the game's own data (GAME_DATA.deck), so the pieces always match the rules. Nothing here changes play:
   the rules still count cards as numbers 0 .. 43; uidOf() says which physical card each number is.
   pieces.csv is the same list as a sheet (id, deck, count, name, back + colour); a test fails if they ever differ.
   ===================================================================== */
const OneMorePieces = (() => {
  const D = GAME_DATA.deck, C = TL.components;
  // The four gem colours, in the order the game draws them (a gem's colour is its number mod 4). Same tones as the screen.
  const COLOURS = [
    { id: 'teal', name: 'Teal gem', tones: ['#c9fff6', '#3df2d0', '#12b39c', '#08766f'] },
    { id: 'pink', name: 'Pink gem', tones: ['#ffd1f0', '#ff5cc4', '#c8179a', '#800a62'] },
    { id: 'gold', name: 'Gold gem', tones: ['#fff0bd', '#ffc24a', '#e08a0f', '#94520a'] },
    { id: 'blue', name: 'Blue gem', tones: ['#d3e8ff', '#5eaaff', '#2b6fe0', '#173f9c'] },
  ];
  if (D.colours > COLOURS.length) throw new Error('one-more: pieces.js draws ' + COLOURS.length + ' gem colours, the data asks for ' + D.colours);
  const gemsOf = k => Math.floor((D.gems - 1 - k) / D.colours) + 1;          // how many of the numbers 0 .. gems-1 have colour k

  // ---- the sheet (CSV, the required columns first) ----
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'colour']]
    .concat(COLOURS.slice(0, D.colours).map((c, k) => ['gem-' + c.id, 'mine', gemsOf(k), c.name, 'back', c.id]))
    .concat([['boom', 'mine', D.booms, 'Bomb', 'back', '']]));
  const components = C.fromRows(TL.csv.components(csv, { name: 'one-more/pieces.csv', columns: { colour: 'text' } }), {
    kind: 'card', size: 'poker',
    extra: r => ({ face: r.colour ? 'gem' : 'boom', colour: r.colour || undefined }),
  });

  // ---- the drawings (63 x 88 mm, drawn on the screen's own 100-unit gem and bomb shapes) ----
  const frame = (fill, edge, inner) => `<rect x="1" y="1" width="61" height="86" rx="5" fill="${fill}" stroke="${edge}" stroke-width="2"/>${inner}`;
  const gemArt = ([a, b, d, e]) =>
    `<polygon points="25,20 75,20 62,42 38,42" fill="${a}"/><polygon points="25,20 38,42 5,42" fill="${b}"/><polygon points="75,20 95,42 62,42" fill="${d}"/>` +
    `<polygon points="5,42 38,42 50,92" fill="${d}"/><polygon points="38,42 62,42 50,92" fill="${b}"/><polygon points="62,42 95,42 50,92" fill="${e}"/>` +
    `<path d="M50 20 L38 42 M50 20 L62 42 M50 42 L50 92" stroke="#ffffff" stroke-opacity=".4" stroke-width="1.2" fill="none"/>` +
    `<polygon points="25,20 75,20 95,42 50,92 5,42" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<polygon points="30,24 40,24 34,36" fill="#ffffff" fill-opacity=".7"/>`;
  const bombArt = `<circle cx="46" cy="60" r="31" fill="#171029"/><circle cx="41" cy="55" r="23" fill="#261a45"/><ellipse cx="35" cy="47" rx="9" ry="6" fill="#ffffff" fill-opacity=".35" transform="rotate(-30 35 47)"/>` +
    `<rect x="55" y="22" width="16" height="13" rx="3" fill="#4a3a63" transform="rotate(35 63 28)"/><path d="M68 24 Q80 20 79 10" stroke="#e8c27a" stroke-width="3.5" fill="none" stroke-linecap="round"/>` +
    `<circle cx="79" cy="10" r="8" fill="#ffb347" opacity=".55"/><polygon points="79,1 82,8 90,10 82,12 79,19 76,12 68,10 76,8" fill="#fff6c8"/>`;
  const inBox = (x, y, w, art) => `<g transform="translate(${x} ${y}) scale(${w / 100})">${art}</g>`;
  const faces = {
    gem: c => {
      const t = COLOURS.find(x => x.id === c.colour).tones;
      return C.svg(c, `<defs><radialGradient id="g" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="${t[1]}" stop-opacity=".45"/><stop offset="1" stop-color="#0e0a2d" stop-opacity="0"/></radialGradient></defs>` +
        frame('#1b1446', t[1], `<rect x="2" y="2" width="59" height="84" rx="4.5" fill="url(#g)"/>${inBox(7.5, 17, 48, gemArt(t))}`));
    },
    boom: c => C.svg(c, `<defs><radialGradient id="b" cx="50%" cy="46%" r="62%"><stop offset="0" stop-color="#ffd37a"/><stop offset=".34" stop-color="#ff7a1c"/><stop offset=".74" stop-color="#8f2200"/><stop offset="1" stop-color="#2b0700"/></radialGradient></defs>` +
      frame('url(#b)', '#ffcf8a', `${inBox(5, 10, 53, bombArt)}<text x="31.5" y="80" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="9" letter-spacing="1" fill="#3a0d00">BOMB</text>`)),
    back: c => C.svg(c, `<defs><linearGradient id="k" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#30237c"/><stop offset=".75" stop-color="#130e3c"/></linearGradient></defs>` +
      frame('url(#k)', '#4a3a9e', `<rect x="5.5" y="5.5" width="52" height="77" rx="3.5" fill="none" stroke="#a58bff" stroke-opacity=".5" stroke-width=".6"/>` +
        inBox(14, 26, 35, `<polygon points="25,28 75,28 92,48 50,92 8,48" fill="none" stroke="#a58bff" stroke-width="3.5" stroke-linejoin="round"/><path d="M8 48 H92 M25 28 L38 48 L50 92 L62 48 L75 28" fill="none" stroke="#a58bff" stroke-width="2" opacity=".6"/>`))),
  };

  // ---- the table (millimetres from the centre; seats face in) ----
  // (label, face, region, hidden and empty are for the screen: engine/tabletop.js draws the zones from them)
  const layout = {
    table: [700, 500],
    zones: {
      draw: { kind: 'pile', at: [-45, 0], label: 'Dig' },                                   // the shuffled deck, face down
      dug: { kind: 'row', at: [0, 80], label: 'This turn', empty: 'Tap the pile to dig' }, // what the player whose turn it is has dug this turn, face up
      'boom-pile': { kind: 'pile', at: [45, 0], face: 'up', label: 'Discard pile', count: true }, // booms drawn and the gems lost with them, face up
      out: { kind: 'area', at: [200, 0], hidden: true },                                   // booms taken out of the game at a refresh
      saved: { kind: 'pile', owner: 'seat', at: [0, 60], face: 'up', label: 'Saved', count: true },   // each player's saved gems, face up
    },
    setup: [{ deck: 'mine', zone: 'draw', faceDown: true }],
  };

  // Which physical card a number in the game's state is: gems by colour, then their order; booms after them.
  const uidOf = n => (n < D.gems ? C.uid('gem-' + COLOURS[n % D.colours].id, Math.floor(n / D.colours) + 1) : C.uid('boom', n - D.gems + 1));
  return { csv, components, faces, layout, uidOf };
})();
