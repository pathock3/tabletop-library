/* =====================================================================
   Dig Dig BOOM!: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8).
   Made from the game's own card list (DDB.cards), so the pieces always match the rules. Nothing here changes play.
   Each player digs their own Mine, built from their own Starting deck, so the box holds one Starting deck for every seat
   the app plays (you and the computer opponents); the Booster Deck is shared. Copy numbers: seat k's Starting cards of a
   kind are copies k*n+1 .. (k+1)*n (n = that card's count in DDB.cards); startingCopies(id, seat) lists them.
   The Gauntlet Monsters (the Monsters beyond the Mine, damage 8 and up) are the four the Cards page shows.
   pieces.csv is the same list as a sheet (id, deck, count, name, back + type, number, text); a test fails if they ever differ.
   ===================================================================== */
const DigDigBoomPieces = (() => {
  const D = DDB, C = TL.components, R = D.rules;
  const SEATS = 1 + D.ai.opponents.length;
  const lower = id => String(id).toLowerCase();
  const deckId = c => lower(c.deck);
  // a card is drawn at its trimmed size: 2.5 x 3.5 inches (DDB.card counts in hundredths of an inch)
  const SIZE = [D.card.trimW, D.card.trimH].map(v => Math.round(v / 100 * 25.4 * 10) / 10);
  const gauntlet = Array.from({ length: 4 }, (_, i) => R.beyond.firstDamage + i);

  // ---- the sheet (CSV, the required columns first) ----
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'type', 'number', 'text']]
    .concat(D.cards.map(c => [lower(c.id), deckId(c), c.deck === R.startingDeck ? c.count * SEATS : c.count, c.name, 'card-back', c.type, c.number === null ? '' : c.number, c.text]))
    .concat(gauntlet.map(n => ['gauntlet-' + n, 'gauntlet', 1, 'Gauntlet Monster', 'card-back', 'Monster', '', '{damage} ' + n])));
  const components = C.fromRows(TL.csv.components(csv, { name: 'dig-dig-boom/pieces.csv', columns: { number: 'text', type: Object.keys(D.types) } }), {
    kind: 'card', size: SIZE, face: 'card',
    extra: r => ({ type: r.type, number: r.number === '' ? null : Number(r.number), text: r.text, perSeat: r.deck === lower(R.startingDeck) ? r.count / SEATS : undefined }),
  }).concat([{ id: 'die', kind: 'die', sides: R.die, count: 1, name: 'Die' }]);

  // ---- the drawings: the Top Tab design's colours and layout, with plain text (the screen fits its text in the browser) ----
  const x = C.xml, [W, H] = SIZE;
  const font = 'font-family="Arial, Helvetica, sans-serif"';
  const words = t => String(t).replace(/\{(\w+)\}/g, (m, k) => { const g = D.glossary.find(e => e.key === k); return g ? g.name : k; });
  function wrap(t, n) {
    const out = []; let line = '';
    for (const w of String(t).split(/\s+/).filter(Boolean)) { if (line && (line + ' ' + w).length > n) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; }
    return line ? out.concat(line) : out;
  }
  const tile = (X, Y, w, h, fill, text, size, ink = '#ffffff') => `<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="#1d1712" stroke-width=".7"/>` +
    `<text x="${X + w / 2}" y="${Y + h / 2 + size * .36}" ${font} font-weight="900" font-size="${size}" text-anchor="middle" fill="${ink}">${x(text)}</text>`;
  const r1 = v => Math.round(v * 10) / 10;
  const faces = {
    card: (c, copy) => {
      const t = D.types[c.type], gem = c.type === 'Treasure' ? D.gems[(copy - 1) % D.gems.length] : null, colour = gem ? gem.color : t.color, on = gem ? gem.on : t.on;
      let g = `<rect width="${W}" height="${H}" rx="3.2" fill="#14110e"/><rect x="2.5" y="2.5" width="${r1(W - 5)}" height="${r1(H - 5)}" rx="2.5" fill="${colour}"/>` +
        `<rect x="4" y="4" width="${r1(W - 8)}" height="14" rx="1.6" fill="${colour}" stroke="#14110e" stroke-opacity=".7" stroke-width=".6"/>` +
        `<text x="6" y="11" ${font} font-weight="800" font-size="${c.name.length > 16 ? 4 : 5}" fill="${on}">${x(c.name)}</text>` +
        `<text x="6" y="15.6" ${font} font-weight="700" font-size="2.6" letter-spacing=".3" fill="${on}">${x(((t.label || c.type) + '').toUpperCase())}</text>`;
      if (c.number !== null) g += `<circle cx="${r1(W - 10.5)}" cy="11" r="5.2" fill="#fffaf0" stroke="#1d1712" stroke-width=".7"/><text x="${r1(W - 10.5)}" y="13.4" ${font} font-weight="900" font-size="6.5" text-anchor="middle" fill="#1d1712">${c.number}</text>`;
      const body = [4, 20, r1(W - 8), r1(H - 24)];
      if (c.type === 'Treasure') {
        const worth = (/(\d+)\s*\{gem\}/.exec(c.text) || [])[1] || '';
        g += `<rect x="${body[0]}" y="${body[1]}" width="${body[2]}" height="${body[3]}" rx="2.5" fill="${gem.light}" stroke="${gem.dark}" stroke-width=".8"/>` +
          `<text x="${r1(W / 2 - 9)}" y="${r1(H / 2 + 12)}" ${font} font-weight="900" font-size="32" text-anchor="middle" fill="#1d1712">${worth}</text>` +
          `<polygon points="${r1(W / 2 + 4)},${r1(H / 2 - 2)} ${r1(W / 2 + 9)},${r1(H / 2 - 8)} ${r1(W / 2 + 19)},${r1(H / 2 - 8)} ${r1(W / 2 + 24)},${r1(H / 2 - 2)} ${r1(W / 2 + 14)},${r1(H / 2 + 12)}" fill="${gem.color}" stroke="${gem.dark}" stroke-width="1" stroke-linejoin="round"/>` +
          `<text x="${r1(W / 2)}" y="${r1(H - 8)}" ${font} font-weight="800" font-size="3.4" text-anchor="middle" fill="#1d1712">${x(gem.name)}</text>`;
      } else if (c.type === 'Monster') {
        const steps = (/\{damage\}\s*([\d →]+)/.exec(c.text) || [])[1], list = steps ? steps.split('→').map(s => s.trim()).filter(Boolean) : [];
        const loot = (/Loot:\s*(\d+)/.exec(c.text) || [])[1];
        g += `<rect x="${body[0]}" y="${body[1]}" width="${body[2]}" height="30" rx="2" fill="#cf2f2f" fill-opacity=".35" stroke="#7a1d1d" stroke-width=".6"/>` +
          `<text x="${r1(W / 2)}" y="${body[1] + 18}" ${font} font-weight="900" font-size="7" text-anchor="middle" fill="#7a1d1d">MONSTER</text>` +
          `<text x="6" y="56" ${font} font-weight="800" font-size="3" fill="#ffffff">DAMAGE, IN ORDER</text>`;
        const n = Math.max(list.length, 1), tw = (W - 8 - 2 * (n - 1)) / n;
        list.forEach((v, i) => { g += tile(r1(4 + i * (tw + 2)), 59, r1(tw), 16, '#cf2f2f', v, list.length > 3 ? 9 : 11); });
        if (loot) g += `<text x="${r1(W / 2)}" y="${r1(H - 6)}" ${font} font-weight="800" font-size="3.6" text-anchor="middle" fill="#ffffff">Loot: ${loot} Gem</text>`;
      } else {
        g += `<rect x="${body[0]}" y="${body[1]}" width="${body[2]}" height="${body[3]}" rx="2" fill="#fffaf0" stroke="#14110e" stroke-opacity=".55" stroke-width=".5"/>`;
        const lines = wrap(words(c.text), 24), size = lines.length > 8 ? 3.2 : 4, top = body[1] + body[3] / 2 - (lines.length * size * 1.2) / 2 + size;
        lines.forEach((l, i) => { g += `<text x="${r1(W / 2)}" y="${r1(top + i * size * 1.2)}" ${font} font-weight="600" font-size="${size}" text-anchor="middle" fill="#1d1712">${x(l)}</text>`; });
      }
      return C.svg(c, g);
    },
    'card-back': c => C.svg(c, `<rect width="${W}" height="${H}" rx="3.2" fill="#14110e"/><rect x="2.5" y="2.5" width="${r1(W - 5)}" height="${r1(H - 5)}" rx="2.5" fill="#46301f"/>` +
      `<circle cx="${r1(W / 2)}" cy="${r1(H / 2 - 4)}" r="15" fill="#171029" stroke="#e8c27a" stroke-width="1.2"/><path d="M${r1(W / 2 + 9)},${r1(H / 2 - 16)} q6,-4 5,-10" stroke="#e8c27a" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<text x="${r1(W / 2)}" y="${r1(H - 14)}" ${font} font-weight="900" font-size="6.5" text-anchor="middle" fill="#ffd84a" stroke="#14110e" stroke-width=".6" paint-order="stroke">${x(D.title)}</text>`),
  };

  // ---- the table: everyone digs their own Mine at once ----
  const layout = {
    table: [900, 700],
    zones: {
      booster: { kind: 'pile', at: [-60, 0] },                         // the Booster Deck, face down
      gauntlet: { kind: 'pile', at: [60, 0] },                         // the Monsters beyond the Mine
      die: { kind: 'area', at: [0, 60] },
      mine: { kind: 'pile', owner: 'seat', at: [-80, 70] },            // each player's Mine, face down
      play: { kind: 'row', owner: 'seat', at: [40, 70] },              // what a player has dug and kept in play
      discard: { kind: 'pile', owner: 'seat', at: [160, 70] },
    },
    setup: [
      { deck: lower(R.startingDeck), zone: 'mine', faceDown: true, perSeat: true },
      { deck: lower(D.run.boosterDeck), zone: 'booster', faceDown: true },
      { deck: 'gauntlet', zone: 'gauntlet', faceDown: true },
      { component: 'die', zone: 'die' },
    ],
  };

  // The copies of one Starting card that make up seat k's Mine.
  function startingCopies(cardId, seat) {
    const c = components.find(x => x.id === lower(cardId));
    if (!c || !c.perSeat || seat < 0 || seat >= SEATS) return [];
    return Array.from({ length: c.perSeat }, (_, i) => C.uid(c.id, seat * c.perSeat + i + 1));
  }
  return { csv, components, faces, layout, seats: SEATS, startingCopies };
})();
