/* =====================================================================
   Advanced Counting: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data:
   one deck of number cards, 1 up to the biggest level's count (8 × 8 = 64), cream faces with the number in the middle
   and the indigo back of the screen's cards. Nothing here changes play.
   pieces.csv is the same list in the required columns (id, deck, count, name, back) plus the number.
   ===================================================================== */
const AdvancedCountingPieces = (() => {
  const D = GAME_DATA, C = TL.components;
  const MAX = Math.max(...D.levels.map(l => l.rows * l.cols));
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'number']]
    .concat(Array.from({ length: MAX }, (_, i) => ['card-' + (i + 1), 'numbers', 1, String(i + 1), 'back', i + 1])));
  const components = C.fromRows(TL.csv.components(csv, { name: 'advanced-counting/pieces.csv', columns: { number: 'int' } }), {
    kind: 'card', size: 'mini', face: 'number', extra: r => ({ number: r.number }),
  });
  const faces = {
    number: c => { const [W, H] = C.sizeOf(c);
      return C.svg(c, `<defs><linearGradient id="f" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fffbee"/><stop offset=".55" stop-color="#f6edd0"/><stop offset="1" stop-color="#ebdfba"/></linearGradient></defs>` +
        `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="3" fill="url(#f)" stroke="#cfc196" stroke-width="1"/>` +
        `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" dominant-baseline="central" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${c.number > 9 ? W * 0.42 : W * 0.55}" fill="#2a2314">${c.number}</text>`); },
    back: c => { const [W, H] = C.sizeOf(c);
      return C.svg(c, `<defs><radialGradient id="b" cx="30%" cy="20%" r="100%"><stop offset="0" stop-color="#4a50b8"/><stop offset=".45" stop-color="#2b2f86"/><stop offset="1" stop-color="#171a4d"/></radialGradient></defs>` +
        `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="3" fill="url(#b)" stroke="#c9bb90" stroke-width="1"/>` +
        `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="2" fill="none" stroke="#f2d58a" stroke-opacity=".5" stroke-width=".6"/>` +
        `<path d="M${W / 2} ${H / 2 - 6}L${W / 2 + 6} ${H / 2}L${W / 2} ${H / 2 + 6}L${W / 2 - 6} ${H / 2}Z" fill="none" stroke="#f2d58a" stroke-opacity=".7" stroke-width=".8"/>`); },
  };
  const layout = {
    table: [600, 600],
    zones: {
      deck: { kind: 'pile', at: [-220, 0], label: 'Cards' },
      board: { kind: 'grid', at: [40, 0], label: 'The table', face: 'up' },
    },
    setup: [{ deck: 'numbers', zone: 'deck', faceDown: true }],
  };
  return { csv, components, faces, layout };
})();
