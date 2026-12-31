/* =====================================================================
   Memorize Pi: the physical deck, 101 two-sided cards (SPEC 3.8). The "3." card is the same on both sides; each digit card has its
   position in the corner of both sides, and its digit on the front only. The screen's cards show exactly this, and nothing else.
   ===================================================================== */
const MemorizePiPieces = (() => {
  const D = GAME_DATA, C = TL.components, colour = n => D.rows[Math.floor((n - 1) / D.perRow)], FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'position', 'digit'], ['three', 'pi', 1, '3.', 'three', 0, '3.']]
    .concat([...D.digits].map((d, i) => ['card-' + (i + 1), 'pi', 1, 'Position ' + (i + 1), 'down', i + 1, d])));
  const components = C.fromRows(TL.csv.components(csv, { name: 'memorize-pi/pieces.csv', columns: { position: 'int' } }), { kind: 'card', size: 'poker', face: 'up', extra: r => ({ position: r.position, digit: r.digit }) });
  const text = (x, y, size, fill, t, more = '') => `<text x="${x}" y="${y}" ${FONT} font-size="${size}" fill="${fill}" ${more}>${t}</text>`, mid = 'text-anchor="middle" dominant-baseline="central"';
  function three(c) { const [W, H] = C.sizeOf(c); return C.svg(c, `<rect width="${W}" height="${H}" rx="4" fill="${D.ink}"/><rect x="2.5" y="2.5" width="${W - 5}" height="${H - 5}" rx="3" fill="#fff"/>` + text(W / 2, H / 2, W * .72, D.ink, '3.', mid)); }
  const faces = {
    three,
    up: c => { if (!c.position) return three(c); const [W, H] = C.sizeOf(c), k = colour(c.position);
      return C.svg(c, `<rect width="${W}" height="${H}" rx="4" fill="${k.c}"/><rect x="2.5" y="2.5" width="${W - 5}" height="${H - 5}" rx="3" fill="${k.t}"/>` + text(5.5, 15, 11, D.ink, c.position) + text(W / 2, H / 2 + 4, W * .86, D.ink, c.digit, mid)); },
    down: c => { const [W, H] = C.sizeOf(c), k = colour(c.position);
      return C.svg(c, `<rect width="${W}" height="${H}" rx="4" fill="${k.c}"/>` + text(5.5, 15, 11, k.k, c.position)); },
  };
  const layout = { table: [900, 900], zones: { deck: { kind: 'pile', at: [-380, 0], label: 'Cards' }, board: { kind: 'grid', at: [40, 0], label: 'The table', face: 'up' } }, setup: [{ deck: 'pi', zone: 'deck', faceDown: true }] };
  return { csv, components, faces, layout };
})();
