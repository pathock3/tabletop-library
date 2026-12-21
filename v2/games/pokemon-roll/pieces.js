/* =====================================================================
   Pokémon Roll!: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8).
   Made from the game's own data (GAME_DATA.cardsPsv, the card sheet), so the pieces always match the rules.
   Nothing here changes play: the rules still call a card by its sheet id ("1.1"); uidOf() says which physical card that is.
   pieces.csv is the same card list in the required columns (id, deck, count, name, back) plus every column of the sheet;
   a test fails if it ever differs from the game's data.
   The other pieces (shiny stars, health counters, status tokens, badges, trainer cards, a back for each deck) are the
   engine's parts (TL.parts, SPEC 3.9) in this game's colours, with counts taken from the rules (GAME_DATA.rules).
   No coloured dice: no gym leader has a die colour in the data, so the game has none.
   ===================================================================== */
const PokemonRollPieces = (() => {
  const D = GAME_DATA, C = TL.components;
  const slug = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const deckOf = loc => (loc ? slug(D.locations.find(l => l.id === loc).name) : 'starters');
  const pieceId = cardId => 'mon-' + String(cardId).replace(/\./g, '-');
  const ROLLS = ['roll-6', 'roll-5', 'roll-4', 'roll-3', 'roll-2', 'roll-1'];          // the sheet's move columns, "Roll of 6" first (rules.moveOrder 'roll')

  // ---- the sheet (CSV): one row per card, as the card sheet has it ----
  const lines = D.cardsPsv.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'card', 'type', 'weakness', 'level', 'location', 'hp', 'role', 'ability']
    .concat(ROLLS, ['special', 'move-colours', 'tags', 'move-names'])]
    .concat(lines.map(f => [pieceId(f[1]), deckOf(parseInt(f[5], 10) || 0), 1, f[0], 'back-' + deckOf(parseInt(f[5], 10) || 0), f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8]]
      .concat(f.slice(9, 15), [f[15] || '', f[16] || '', f[17] || '', f[18] || '']))));
  const cards = C.fromRows(TL.csv.components(csv, { name: 'pokemon-roll/pieces.csv', columns: { level: 'int', hp: 'int' } }), {
    kind: 'card', size: 'poker', face: 'card',
    extra: r => ({ card: r.card, type: r.type, weakness: r.weakness, level: r.level, hp: r.hp, ability: r.ability, moves: ROLLS.map(k => r[TL.csv.norm(k)] || ''), colours: (r.movecolours || '').split(',').map(x => x.trim()) }),
  });
  const map = { id: 'map', kind: 'board', count: 1, name: 'Map', size: [420, 297], face: 'map' };
  // the dice: five a side at most (rules.maxDice; "never more than five cards a side, and five dice")
  const dice = { id: 'die', kind: 'die', sides: 6, count: 2 * D.rules.maxDice, name: 'Die' };

  // ---- the other pieces, made by the engine's parts (SPEC 3.9) in this game's colours; counts follow the rules ----
  const P = TL.parts, side = D.rules.locationMax;                                    // a fight is at most locationMax cards a side
  const shinyOdds = D.rules.shinyChance, maxHp = Math.max(...cards.map(c => c.hp)) + D.rules.shinyHp;
  const gyms = D.nodes.filter(n => n.gym), bosses = D.nodes.filter(n => n.kind === 'boss');
  const DECK_COLOURS = { green: ['#0c4a26', '#2f9d55'], brown: ['#46291a', '#a9693a'], yellow: ['#6e4f00', '#eeb11a'], blue: ['#0a2c66', '#2d7de0'], purple: ['#38106b', '#8a4fd0'], red: ['#650d0d', '#df452d'] };   // the screen's deck colours (dark, main)
  const art = id => (D.trainerArt[id] ? 'data:image/png;base64,' + D.trainerArt[id] : undefined);
  const parts = P.combine(
    // a shiny card is the same card with one more heart: a star laid on it. Enough for the cards the odds make shiny, to the next ten.
    P.make('token', { id: 'shiny', name: 'Shiny', count: Math.ceil(cards.length * shinyOdds / 10) * 10, look: 'disc', icon: 'star', label: '+' + D.rules.shinyHp, fill: '#ffd23f', size: [16, 16] }),
    // health: one counter for each card in the biggest fight, up to the most health a card can have (a shiny's)
    P.make('counter', { id: 'health', name: 'Health', count: 2 * side, look: 'dial', min: 0, max: maxHp, start: maxHp, icon: 'heart', fill: '#ffffff' }),
    // statuses (V4 keywords): poison, stun, freeze, and charge; one each for every card in the biggest fight
    P.make('token', { id: 'status', name: 'Status', count: 2 * side, look: 'disc', size: [16, 16], variants: [
      { id: 'poison', name: 'Poison', icon: 'drop', fill: '#8e24aa' },
      { id: 'stun', name: 'Stun', icon: 'bolt', fill: D.elements.Electric.color },
      { id: 'freeze', name: 'Freeze', icon: 'snowflake', fill: D.elements.Ice.color },
      { id: 'charge', name: 'Charge', icon: 'plus', fill: D.elements.Fire.color },
    ] }),
    // a badge for each gym leader, in the leader's colour
    P.make('token', { id: 'badge', name: 'Badge', look: 'badge', size: [22, 24], variants: gyms.map(n => ({ id: 'badge-' + slug(n.name), name: n.name + "'s badge", label: n.name, fill: n.color })) }),
    // a card for each trainer you fight, with their art from the game
    P.make('card', { id: 'trainer', name: 'Trainer', deck: 'trainers', back: 'back-trainers', look: 'portrait', variants: bosses.map(n => {
      const t = D.trainers[n.id] || {};
      return { id: 'trainer-' + slug(n.name), name: n.name, subtitle: t.stage || '', image: art(n.art || n.id), fill: n.color, panel: '#ffffff',
        lines: [(t.n || '?') + ' Pokémon' + (t.out ? ', ' + t.out + ' out at once' : '')] };
    }) }),
    // a back for each deck, as the screen gives each place its own
    ...D.locations.map(l => { const [dk, main] = DECK_COLOURS[l.color] || DECK_COLOURS.blue; return P.back('back-' + slug(l.name), { look: 'framed', title: l.name, subtitle: D.title, fill: dk, accent: main, icon: 'star' }); }),
    P.back('back-starters', { look: 'framed', title: 'Starter', subtitle: D.title, fill: DECK_COLOURS.green[0], accent: '#c4f3cf', icon: 'star' }),
    P.back('back-trainers', { look: 'striped', title: 'Trainer', fill: '#d32f2f', accent: '#ffffff', edge: '#14110f' }),
  );
  const components = cards.concat([map, dice], parts.components);

  // ---- the drawings ----
  const font = 'font-family="Arial, Helvetica, sans-serif"';
  const x = C.xml;
  const el = t => D.elements[Object.keys(D.elements).find(k => k.toLowerCase() === String(t || '').toLowerCase())] || D.elements.Normal;
  // a sprite from the game's own art (PNG, kept inside the drawing); a strip of frames shows its first frame
  function sprite(dex, X, Y, S) {
    const a = D.art[dex]; if (!a) return '';
    const head = atob(a.n.slice(0, 44)), num = i => (head.charCodeAt(i) << 24 >>> 0) + (head.charCodeAt(i + 1) << 16) + (head.charCodeAt(i + 2) << 8) + head.charCodeAt(i + 3);
    const w = num(16), h = num(20), fw = w > h * 1.5 ? h : w;
    return `<svg x="${X}" y="${Y}" width="${S}" height="${S}" viewBox="0 0 ${fw} ${h}" preserveAspectRatio="xMidYMid meet"><image width="${w}" height="${h}" image-rendering="pixelated" href="data:image/png;base64,${a.n}"/></svg>`;
  }
  // words onto lines of at most n characters
  function wrap(t, n) {
    const out = []; let line = '';
    for (const w of String(t).split(/\s+/).filter(Boolean)) { if (line && (line + ' ' + w).length > n) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; }
    return line ? out.concat(line) : out;
  }
  const faces = {
    card: c => {
      const e = el(c.type), lvl = D.rules.levelLabels[c.level - 1];
      let g = `<rect x=".75" y=".75" width="61.5" height="86.5" rx="3.5" fill="${e.bg}" stroke="${e.color}" stroke-width="1.5"/>` +
        `<text x="4" y="8.5" ${font} font-weight="900" font-size="5">${x(c.name)}</text>` +
        `<text x="59" y="8.5" ${font} font-weight="900" font-size="4.2" text-anchor="end" fill="#b71c1c">${c.hp} HP</text>` +
        `<text x="4" y="13" ${font} font-size="2.8" fill="#333">Lv ${lvl} · ${x(c.type)} · weak to ${x(c.weakness)}</text>` +
        `<rect x="4" y="15" width="55" height="27" rx="2" fill="#ffffff" fill-opacity=".7"/>` + sprite(String(Math.floor(parseFloat(c.card))), 18.5, 15.5, 26);
      c.moves.forEach((m, i) => {
        const y = Math.round((45 + i * 5.2) * 10) / 10, mc = c.colours[i] ? el(c.colours[i]).color : '#9e9e9e';
        g += `<rect x="4" y="${y}" width="5" height="4.4" rx="1" fill="${mc}"/><text x="6.5" y="${y + 3.3}" ${font} font-weight="900" font-size="3.2" text-anchor="middle" fill="#ffffff">${6 - i}</text>` +
          `<text x="10.5" y="${y + 3.3}" ${font} font-size="3" fill="#1d1712">${x(m || '–')}</text>`;
      });
      wrap(c.ability, 44).slice(0, 4).forEach((l, i) => { g += `<text x="4" y="${78 + i * 3}" ${font} font-size="2.5" font-style="italic" fill="#333">${x(l)}</text>`; });
      return C.svg(c, g);
    },
    map: c => {
      const [W, H] = C.sizeOf(c), stages = Math.max(...D.nodes.map(n => n.stage)) + 1, lanes = Math.max(...D.nodes.map(n => n.lane)) + 1;
      const at = new Map(), pos = n => { const k = n.stage + ',' + n.lane, i = at.get(k) || 0; at.set(k, i + 1); return [20 + (W - 40) * (n.stage + .5) / stages, 30 + (H - 50) * (n.lane + .5) / lanes + i * 22]; };
      const P = new Map(D.nodes.map(n => [n.id, pos(n)]));
      let g = `<rect width="${W}" height="${H}" fill="#cfe8b0"/><text x="${W / 2}" y="18" ${font} font-weight="900" font-size="12" text-anchor="middle">${x(D.title)}</text>`;
      for (const n of D.nodes) for (const need of n.needs || []) if (P.has(need)) { const [a, b] = P.get(need), [cx, cy] = P.get(n.id); g += `<line x1="${a}" y1="${b}" x2="${cx}" y2="${cy}" stroke="#7a5c3a" stroke-width="1.5" stroke-dasharray="4 3"/>`; }
      for (const n of D.nodes) {
        const [cx, cy] = P.get(n.id), fill = n.kind === 'loc' ? '#ffffff' : (n.color || '#ffd23f');
        g += `<circle cx="${cx}" cy="${cy}" r="8" fill="${fill}" stroke="#14110f" stroke-width="1.5"/><text x="${cx}" y="${cy + 14}" ${font} font-weight="700" font-size="5" text-anchor="middle">${x(n.name)}</text>`;
      }
      return C.svg(c, g);
    },
  };

  Object.assign(faces, parts.faces);

  // ---- the table (one player against the game; the opponent's side is the table's) ----
  const decks = [...new Set(cards.map(c => c.deck))];          // the location decks (the trainers' deck has its own pile)
  const layout = {
    table: [900, 700],
    zones: Object.assign({
      map: { kind: 'area', at: [0, -170] },
      discard: { kind: 'area', at: [380, -170] },                  // cards that left a location deck (each goes back to its own deck later)
      opponent: { kind: 'row', at: [0, -20] },                     // the trainer's or wild cards in a fight, one column each
      team: { kind: 'row', owner: 'seat', at: [0, 110] },          // your cards in a fight, opposite them
      collection: { kind: 'area', owner: 'seat', at: [0, 40] },    // every card you own
      dice: { kind: 'area', at: [-380, 40] },
      tokens: { kind: 'area', at: [380, 40] },                     // shiny stars, health counters and status tokens
      badges: { kind: 'row', owner: 'seat', at: [300, 110] },      // the badges you have won
      trainers: { kind: 'pile', at: [380, -60] },                  // the trainer cards, face down until you fight them
    }, Object.fromEntries(decks.map((d, i) => [d, { kind: 'pile', at: [-400 + i * 80, 270] }]))),
    setup: [{ component: 'map', zone: 'map' }, { component: 'die', zone: 'dice' }].concat(decks.map(d => ({ deck: d, zone: d, faceDown: d !== 'starters' })),
      [{ deck: 'trainers', zone: 'trainers', faceDown: true }],
      parts.components.filter(c => c.kind === 'token').map(c => ({ component: c.id, zone: 'tokens' }))),          // badges wait with the tokens until won
  };

  // Which physical card a card id in the game's state is (every card is one of a kind).
  const uidOf = cardId => C.uid(pieceId(cardId), 1);
  return { csv, components, faces, layout, uidOf };
})();
