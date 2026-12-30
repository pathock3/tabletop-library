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
    // statuses (V4 keywords): poison, stun, sleep, dodge, freeze and charge; one each for every card in the biggest fight
    P.make('token', { id: 'status', name: 'Status', count: 2 * side, look: 'disc', size: [16, 16], variants: [
      { id: 'poison', name: 'Poison', icon: 'drop', fill: '#8e24aa' },
      { id: 'stun', name: 'Stun', icon: 'bolt', fill: D.elements.Electric.color },
      { id: 'sleep', name: 'Sleep', icon: 'sleep', fill: '#3f51b5' },
      { id: 'dodge', name: 'Dodge', icon: 'wind', fill: '#e3edf2' },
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
  const SHINY = 100000;          // a card on the screen is copy (kind * 100000 + key * 2 + shiny): an odd copy from 100000 up is the shiny one
  const KIND = { unit: 1, hand: 2, coll: 3, pick: 4, starter: 5, evo: 6 };          // a unit in a fight, a card in your hand, one you own, one to pick, a starter
  const cardPiece = (kind, key, id, sh) => pieceId(id) + '#' + (KIND[kind] * SHINY + key * 2 + (sh ? 1 : 0));
  const isShiny = copy => copy >= SHINY && copy % 2 === 1;
  // a sprite from the game's own art (PNG): its picture, and the first frame of a strip of frames
  function spriteOf(dex, shiny) {
    const a = D.art[dex]; if (!a) return null;
    const png = shiny && a.s ? a.s : a.n, head = atob(png.slice(0, 44)), num = i => (head.charCodeAt(i) << 24 >>> 0) + (head.charCodeAt(i + 1) << 16) + (head.charCodeAt(i + 2) << 8) + head.charCodeAt(i + 3);
    const w = num(16), h = num(20), fw = w > h * 1.5 ? h : w;
    return { image: 'data:image/png;base64,' + png, crop: [fw, h, w] };
  }
  // a move in the sheet's shorthand ("3a <^ or >", "1h, poison") in a few symbols: ⚔ attack, ♥ heal, 🛡 block; counter and pierce in words; arrows as ◀ ▲ ▶ ▼
  const ARROW = { '<': '◀', '>': '▶', '^': '▲', v: '▼' }, SYM = { a: '⚔', h: '♥', b: '🛡' }, WORD = { c: ' Counter', p: ' Pierce' };
  const glyphs = sp => sp.trim().replace(/^over\s+/, '÷ ').split(/\s*(?:or|and\/or|and)\s*/).map(g => g.replace(/\s+/g, '').split('').map(ch => ARROW[ch] || ch).join('')).join(' / ');
  const moveText = m => (/^Use the 6 move/i.test(m) ? 'Copies the 6 across' : String(m)
    .replace(/(\+?)(\d+)([abchp])(\s+drain)?(\s+(?:over\s+)?[<>^v][<>^v ]*(?:(?:or|and\/or|and)\s*[<>^v][<>^v ]*)*)?/g, (all, plus, n, k, drain, sp) => `${plus}${n}${SYM[k] || WORD[k]}${drain ? ' drain' : ''}${sp ? ' ' + glyphs(sp) : ''}`)
    .replace(/recoil\s*(\d+)/gi, '$1 Recoil').replace(/\bcharge\b(\s*<>)?/gi, (all, nb) => '⚡ Charge' + (nb ? ' ◀▶' : ''))
    .replace(/\bpoison\b/gi, '☠ Poison').replace(/\bstun\b/gi, '💫 Stun').replace(/\bsleep\b/gi, '💤 Sleep').replace(/\bfreeze\b/gi, '❄ Freeze').replace(/\bdodge\b/gi, '💨 Dodge')
    .replace(/\bpick (\d+)/g, 'any $1').replace(/,\s*/g, ' · '));
  // an ability in plain words, as the screen has always said it
  const abilityText = t => String(t)
    .replace(/^Immune to (.+)$/, (all, y) => 'Takes ' + D.rules.typeShield + ' less damage from ' + y + ' attacks')
    .replace(/When enemies enter this column, (\d+)d/g, 'When enemies enter this column: ▶ them $1 💥')
    .replace(/-(\d+)d from matchup/g, 'takes $1 less damage from the card across').replace(/-(\d+)d\b/g, '$1 counter')
    .replace(/(\d+)c\b/g, '$1 counter').replace(/max h\b/g, 'max health').replace(/\b(at|below) (\d+)h\b/g, '$1 $2 health')
    .replace(/(\d+)a\b/g, '$1 attack').replace(/(\d+)b\b/g, '$1 block').replace(/(\d+)h\b/g, '$1 heal').replace(/(\d+)d\b/g, '$1 💥')
    .replace(/[<>^]+/g, m => m.replace(/</g, '◀').replace(/>/g, '▶').replace(/\^/g, '▲')).replace(/\bv\b/g, '▼');
  // the card as the game has drawn it since V4: type and weakness across the top, name, health and level, the sprite,
  // the ability, and the six moves in a 2 × 3 grid (6-5-4 down the left, 3-2-1 down the right), each in its element's colour.
  // It is the engine's 'moves' card look (TL.parts), so any dice-and-cards game can use the same card.
  function cardFace(c, copy) {
    const e = el(c.type), w = D.elements[c.weakness] ? el(c.weakness) : null, sh = isShiny(copy), sp = spriteOf(String(Math.floor(parseFloat(c.card))), sh);
    const strip = [{ text: `${e.icon} ${c.type}`, fill: e.color }, w ? { text: `weak: ${w.icon} ${c.weakness} ×2`, fill: w.color } : c.weakness === 'Enemy Heals' ? { text: 'weak: enemy heals ×2', fill: '#d81b60' } : { text: '', fill: '#bdbdbd' }];
    const cells = [1, 2, 3, 4, 5, 6].map(f => { const m = c.moves[6 - f], col = c.colours[6 - f]; return m ? { text: moveText(m), fill: col ? el(col).bg : '#ffffff' } : {}; });
    return P.draw('card', 'moves', Object.assign({}, c, { title: c.name + (sh ? ' ✨' : ''), hp: c.hp + (sh ? D.rules.shinyHp : 0), level: D.rules.levelLabels[c.level - 1], image: sp && sp.image, crop: sp && sp.crop, text: c.ability ? abilityText(c.ability) : 'No ability', strip, cells }), copy, { fill: e.bg, band: '#ffffff' });
  }
  const faces = {
    card: cardFace,
    map: c => {
      const [W, H] = C.sizeOf(c), stages = Math.max(...D.nodes.map(n => n.stage)) + 1, lanes = Math.max(...D.nodes.map(n => n.lane)) + 1;
      const at = new Map(), pos = n => { const k = n.stage + ',' + n.lane, i = at.get(k) || 0; at.set(k, i + 1); return [20 + (W - 40) * (n.stage + .5) / stages, 30 + (H - 50) * (n.lane + .5) / lanes + i * 22]; };
      const Pp = new Map(D.nodes.map(n => [n.id, pos(n)]));
      let g = `<rect width="${W}" height="${H}" fill="#cfe8b0"/><text x="${W / 2}" y="18" ${font} font-weight="900" font-size="12" text-anchor="middle">${x(D.title)}</text>`;
      for (const n of D.nodes) for (const need of n.needs || []) if (Pp.has(need)) { const [a, b] = Pp.get(need), [cx, cy] = Pp.get(n.id); g += `<line x1="${a}" y1="${b}" x2="${cx}" y2="${cy}" stroke="#7a5c3a" stroke-width="1.5" stroke-dasharray="4 3"/>`; }
      for (const n of D.nodes) {
        const [cx, cy] = Pp.get(n.id), fill = n.kind === 'loc' ? '#ffffff' : (n.color || '#ffd23f');
        g += `<circle cx="${cx}" cy="${cy}" r="8" fill="${fill}" stroke="#14110f" stroke-width="1.5"/><text x="${cx}" y="${cy + 14}" ${font} font-weight="700" font-size="5" text-anchor="middle">${x(n.name)}</text>`;
      }
      return C.svg(c, g);
    },
  };

  Object.assign(faces, parts.faces);

  // ---- the table: where the pieces sit in Tabletop Simulator (at, in mm) and on the screen (kind, region, label) ----
  // One player against the game: the other side's cards, dice and decks are the table's.
  const decks = [...new Set(cards.map(c => c.deck))];          // the location decks (the trainers' deck has its own pile)
  const layout = {
    table: [900, 700],
    zones: Object.assign({
      partners: { kind: 'row', label: 'Choose your partner', at: [0, 200] },          // the five starters, at the start (the starters' deck is its own pile)
      map: { kind: 'area', places: true, label: 'Map', at: [0, -170] },             // the map board; on screen its places
      trainer: { kind: 'row', region: 'side', label: '', at: [380, -60] },                          // the trainer you are fighting
      wild: { kind: 'pile', region: 'side', label: 'Wild', count: true, at: [-380, -20] },          // the deck the wild cards come from
      'their-hand': { kind: 'row', region: 'side', label: 'Their cards', at: [380, -20] },          // the other side's cards still to come
      field: { kind: 'lanes', label: '', empty: 'Cards go here', at: [0, 40] },     // the fight: a column for each pair of cards
      'their-dice': { kind: 'tray', label: 'Their dice', at: [-380, -100] },
      dice: { kind: 'tray', owner: 'seat', region: 'me', label: 'Your dice', at: [-380, 40] },
      hand: { kind: 'hand', owner: 'seat', label: 'Your hand', at: [0, 200] },                      // the cards you bring to a fight
      collection: { kind: 'hand', owner: 'seat', label: 'Your cards', at: [0, 260] },               // every card you own
      pick: { kind: 'row', label: '', at: [0, 120] },                              // the cards you may catch after a fight
      discard: { kind: 'area', at: [380, -170] },                  // cards that left a location deck (each goes back to its own deck later)
      tokens: { kind: 'area', at: [380, 40] },                     // shiny stars, health counters and status tokens
      badges: { kind: 'row', owner: 'seat', at: [300, 110] },      // the badges you have won
      trainers: { kind: 'pile', at: [380, -260] },                 // the trainer cards, face down until you fight them
    }, Object.fromEntries(decks.map((d, i) => [d, { kind: 'pile', hidden: true, at: [-400 + i * 80, 300] }]))),
    setup: [{ component: 'map', zone: 'map' }, { component: 'die', zone: 'dice' }].concat(decks.map(d => ({ deck: d, zone: d, faceDown: d !== 'starters' })),
      [{ deck: 'trainers', zone: 'trainers', faceDown: true }],
      parts.components.filter(c => c.kind === 'token').map(c => ({ component: c.id, zone: 'tokens' }))),          // badges wait with the tokens until won
  };

  // Which physical card a card id in the game's state is (every card is one of a kind).
  const uidOf = cardId => C.uid(pieceId(cardId), 1);
  return { csv, components, faces, layout, uidOf, pieceId, deckOf, moveText, SHINY, cardPiece };
})();
