/* =====================================================================
   Dig Dig BOOM!: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8).
   Made from the game's own card list (DDB.cards), so the pieces always match the rules. Nothing here changes play.
   Each player digs their own Mine, built from their own Starting deck, so the box holds one Starting deck for every seat
   the app plays (you and the computer opponents); the Booster Deck is shared. Copy numbers: seat k's Starting cards of a
   kind are copies k*n+1 .. (k+1)*n (n = that card's count in DDB.cards); startingCopies(id, seat) lists them.
   The Gauntlet Monsters (the Monsters beyond the Mine, damage 8 and up) are the four the Cards page shows.
   pieces.csv is the same list as a sheet (id, deck, count, name, back + type, number, text); a test fails if they ever differ.
   The other pieces (each player's Drill with its markers, damage markers, the Leaderboard and its markers, the Crown and
   its tracker, the Round tracker, gems) are the engine's parts (TL.parts, SPEC 3.9) in this game's colours, with counts
   and track lengths taken from the rules (DDB.rules, DDB.run).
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

  // ---- the other pieces, made by the engine's parts (SPEC 3.9) in this game's colours; counts follow the rules ----
  const P = TL.parts, RN = D.run;
  const seatColour = k => (k === 0 ? D.table.playerColors[0] : (D.ai.opponents[k - 1] || {}).color || D.table.playerColors[k]);   // the colours the app gives you and each opponent
  const bySeat = per => copy => ({ fill: seatColour(Math.floor((copy - 1) / per)) });                                              // copies per seat, seat by seat
  const damages = D.cards.filter(c => c.type === 'Monster').flatMap(c => ((/\{damage\}\s*([\d →]+)/.exec(c.text) || [])[1] || '').split('→').map(Number).filter(Boolean)).concat(gauntlet);
  const TRACKS = [
    { id: 'heart', name: 'Health', icon: 'heart' }, { id: 'reroll', name: 'Extra Rolls', icon: 'plus' }, { id: 'grit', name: 'Grit', icon: 'flame' },
  ].map(t => Object.assign(t, { from: 0, to: R.caps[t.id], start: R.start[t.id] }));
  const kits = R.kitSizes;                                         // the Round tracker's Starter Kit size for each round
  const parts = P.combine(
    // each player's Drill: Health, Extra Rolls and Grit, from 0 to their caps, the starred space where each Dig starts
    P.make('track', { id: 'drill', name: 'Drill', count: SEATS, look: 'strip', tracks: TRACKS, fill: '#e8d9b8', byCopy: k => ({ edge: seatColour(k - 1) }) }),
    P.make('token', { id: 'track-marker', name: 'Track marker', count: TRACKS.length * SEATS, look: 'cube', size: [10, 10], byCopy: bySeat(TRACKS.length) }),
    // damage markers lie on a Monster: never more useful than the biggest damage a Monster deals (the gauntlet's last), for each player at once
    P.make('token', { id: 'damage', name: 'Damage marker', count: Math.max(...damages) * SEATS, look: 'chip', icon: 'burst', fill: '#cf2f2f', size: [14, 14] }),
    // the Leaderboard: 0 to boardNumbers, plus the one place it grows beyond whoever is furthest
    P.make('track', { id: 'leaderboard', name: 'Leaderboard', look: 'ladder', space: 14, tracks: [{ id: 'monsters', name: 'Monsters', from: 0, to: RN.boardNumbers + 1, start: RN.crownStart }], fill: '#f0d68e' }),
    P.make('token', { id: 'best-marker', name: 'Best dig chip', count: SEATS, look: 'chip', size: [12, 12], byCopy: bySeat(1) }),   // each player's best dig, in their colour
    P.make('token', { id: 'live-marker', name: 'Live marker', count: SEATS, look: 'disc', size: [12, 12], byCopy: bySeat(1) }),     // where they are in this Dig
    P.make('token', { id: 'crown', name: 'Crown', look: 'disc', icon: 'crown', fill: '#ffd45e', size: [20, 20] }),
    P.make('token', { id: 'crown-tracker', name: 'Crown tracker', look: 'cube', icon: 'crown', fill: '#c9a227', size: [12, 12] }),
    // the Round tracker: rounds 1 to the last, each with its Starter Kit size
    P.make('track', { id: 'rounds', name: 'Round tracker', look: 'strip', tracks: [{ id: 'round', name: 'Round', from: 1, to: RN.rounds, start: 1, labels: Array.from({ length: RN.rounds }, (_, i) => 'Kit ' + kits[i]) }], fill: '#e8d9b8' }),
    P.make('token', { id: 'round-marker', name: 'Round marker', look: 'cube', fill: '#1d1712', size: [10, 10] }),
    // gems fill the Starter Kit places a player leaves empty (startGems each): enough for every place of the biggest Kit, for each player
    P.make('token', { id: 'gem', name: 'Gem', count: Math.max(...kits.slice(0, RN.rounds)) * RN.startGems * SEATS, look: 'tag', icon: 'gem', fill: D.gems[0].color, size: [12, 12] }),
  );
  components.push(...parts.components);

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
        const text = /^gauntlet-/.test(c.id) && copy > 11 ? '{damage} ' + copy : c.text;          // (a Gauntlet Monster past 11 is the last one, its damage as the copy)
        const steps = (/\{damage\}\s*([\d →]+)/.exec(text) || [])[1], list = steps ? steps.split('→').map(s => s.trim()).filter(Boolean) : [];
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

  Object.assign(faces, parts.faces);

  // ---- the table: everyone digs their own Mine at once ----
  const layout = {
    table: [900, 700],
    zones: {
      booster: { kind: 'pile', at: [-60, 0], label: 'Booster Deck', order: 3 },                         // the Booster Deck, face down
      gauntlet: { kind: 'pile', at: [60, 0] },                         // the Monsters beyond the Mine
      die: { kind: 'area', at: [0, 60] },
      mine: { kind: 'pile', owner: 'seat', at: [-80, 70], label: 'Mine', order: 5 },            // each player's Mine, face down
      play: { kind: 'row', owner: 'seat', at: [40, 70] },              // what a player has dug and kept in play
      discard: { kind: 'pile', owner: 'seat', at: [160, 70], label: 'Discard', order: 6 },
      drill: { kind: 'area', owner: 'seat', at: [40, 150] },          // the player's Drill, its markers on the starred spaces
      leaderboard: { kind: 'area', at: [-300, 0] },                   // the Leaderboard, the Crown tracker on its starred space
      rounds: { kind: 'area', at: [250, -40] },                       // the Round tracker, its marker on round 1
      supply: { kind: 'area', at: [250, 40] },                        // damage markers, gems and the Crown
      board: { kind: 'track', track: 'board', at: [-300, -120], label: 'Leaderboard', order: 0 },
      round: { kind: 'track', track: 'round', at: [250, -100], label: 'Round', order: 1 },
      fight: { kind: 'area', at: [40, 10], label: 'Monster', order: 2 },
      roll: { kind: 'tray', at: [120, 10], label: 'Die', order: 3 },
      offer: { kind: 'row', owner: 'seat', at: [40, -40], label: 'Booster Pack', order: 4 },
      keep: { kind: 'row', owner: 'seat', at: [40, 40], label: 'Keep', order: 5 },
      line: { kind: 'row', owner: 'seat', at: [40, 110], label: 'Numbered cards in play', region: 'me', order: 10 },
      gear: { kind: 'row', owner: 'seat', at: [40, 190], label: 'Ongoing cards', region: 'me', order: 11 },
      cons: { kind: 'row', owner: 'seat', at: [160, 190], label: 'Single-Use cards', region: 'me', order: 12 },
      kit: { kind: 'row', owner: 'seat', at: [40, 230], label: 'Starter Kit', region: 'me', order: 13 },
      heart: { kind: 'track', track: 'heart', owner: 'seat', at: [-100, 150], label: 'Health', region: 'me', order: 14 },
      reroll: { kind: 'track', track: 'reroll', owner: 'seat', at: [-100, 170], label: 'Extra Rolls', region: 'me', order: 15 },
      grit: { kind: 'track', track: 'grit', owner: 'seat', at: [-100, 190], label: 'Grit', region: 'me', order: 16 },
      owned: { kind: 'hand', owner: 'seat', at: [40, 260], label: 'Your cards' },
      survived: { kind: 'pile', owner: 'seat', at: [240, 70], label: 'Survived', order: 7 },
    },
    // the screen's zones (the engine's table draws these; in Tabletop Simulator they are more snap areas): the Leaderboard and the
    // Round tracker; the Monster you face, your die, your Mine, discard pile and the Monsters you survived; your cards in play
    // (numbered, the rest, Single-Use) and your Drill's three tracks; in Prep the Booster Pack, the cards you keep, your Starter Kit
    // and the cards you own
    // (order: where each sits on the screen, top to bottom)
    setup: [
      { deck: lower(R.startingDeck), zone: 'mine', faceDown: true, perSeat: true },
      { deck: lower(D.run.boosterDeck), zone: 'booster', faceDown: true },
      { deck: 'gauntlet', zone: 'gauntlet', faceDown: true },
      { component: 'die', zone: 'die' },
      { component: 'drill', zone: 'drill', perSeat: true },
      { component: 'track-marker', zone: 'drill', perSeat: true, onStart: 'drill' },          // on the starred space of each track
      { component: 'leaderboard', zone: 'leaderboard' }, { component: 'crown-tracker', zone: 'leaderboard', onStart: 'leaderboard' },
      { component: 'best-marker', zone: 'leaderboard' }, { component: 'live-marker', zone: 'leaderboard' },
      { component: 'rounds', zone: 'rounds' }, { component: 'round-marker', zone: 'rounds', onStart: 'rounds' },
      { component: 'damage', zone: 'supply' }, { component: 'gem', zone: 'supply' }, { component: 'crown', zone: 'supply' },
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
