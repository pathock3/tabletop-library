/* =====================================================================
   Blockzilla: its table, laid out from the engine's parts (engine/scene.js), the board with engine/scene-map.js. What stands where at the table, on the
   main menu and in the pop-ups. The sizes and colours are in theme.js, the monsters are drawn in pieces.js.
   ===================================================================== */
const BlockzillaTable = (() => {
  const D = GAME_DATA, E = BlockRules, LEVELS = [['person', 'Person'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']];
  const colour = (cfg, seat) => D.colours[cfg.colours[seat]][1], xy = c => c.split(',').map(Number);
  const mon = (t, cfg, seat, look) => t.art('monster', [cfg.faces ? cfg.faces[seat] : seat, colour(cfg, seat)], look);
  const says = (name, you, they) => (name === 'You' ? 'You ' + you : name + ' ' + they), plain = n => (n === 1 ? '1 piece' : n + ' pieces');

  // ---------------- the board ----------------
  function board(t) {
    const v = t.view, C = v.cfg, G = E.gridOf(v), lit = new Set(), late = new Set(), big = new Set();
    // while playing: each monster's biggest area stands out, and what the others placed last. At the end: the area that won, which after a tie is a smaller one
    if (v.phase === 'play') for (let i = 0; i < v.seats; i++) { if (i !== v.turn) for (const c of v.last[i] || []) late.add(c); const L = E.areas(v, i); for (const a of L) if (a.length > 1 && a.length === L[0].length) for (const c of a) big.add(c); }
    else for (const x of v.places) if (x.place === 1) for (const c of E.areas(v, x.seat)[E.decided(v.places)] || []) lit.add(c);
    const spaces = G.cells().map(c => {
      const who = v.on[c], target = 'at-' + c, armed = t.armed('tap:' + target);
      return t.space(xy(c), { tap: who === undefined && v.phase === 'play' ? target : undefined, fill: who === undefined ? '#3d3870' : colour(C, who), shine: who === undefined, label: 'space ' + c, look: [who === undefined ? 'free' : 'full', late.has(c) ? 'late' : '', big.has(c) ? 'big' : '', lit.has(c) ? 'lit' : lit.size ? 'dim' : ''].filter(Boolean).join(' '), kids: who !== undefined ? mon(t, C, who) : armed ? mon(t, C, v.turn, 'ghost') : null });
    });
    return t.map([C.board === 'hex' ? t.space([0, 0], { fill: '#141129', look: 'middle' }) : null, spaces], { hex: C.board === 'hex' ? 'pointy' : 'square', unit: 34, rim: '#0b0919', look: 'board' });
  }

  // ---------------- the table ----------------
  function seat(t, i) {
    const v = t.view, won = v.cfg.wins > 1 && v.won[i] ? ' ' + '★'.repeat(v.won[i]) : '', S = E.sizes(v, i), rest = S.slice(1, 3);
    return t.row([mon(t, v.cfg, i, 'face'), t.col([t.text(`**${t.names[i]}**${won}`, 'name'), t.text(v.phase === 'play' ? v.left[i] + ' left' : rest.length ? 'then ' + rest.join(', ') + (S.length > 3 ? '…' : '') : 'all in one', 'left')]), t.score(S[0] || 0, 'biggest')], { look: 'seat' + (v.phase === 'play' && v.turn === i ? ' turn' : ''), key: 'seat-' + i, style: { '--c': colour(v.cfg, i) } });
  }
  const custom = t => { const c = choices(t); return { players: seats(c), options: options(c) }; };
  const against = (t, L) => ({ players: [{ kind: 'human', name: 'You' }, { kind: 'bot', level: L.level, name: L.name }], options: { colours: choices(t).colours }, level: L.id });
  const start = t => { const k = t.view && t.view.camp; return D.campaign[k] ? against(t, D.campaign[k]) : custom(t); };          // (the same game again: this opponent, or the custom game)
  function ending(t) {
    const v = t.view, best = v.places.filter(x => x.place === 1), over = v.phase === 'over', A = best[0].sizes, B = v.places.find(x => x.place > 1), k = E.decided(v.places);
    const L = D.campaign[v.camp], won = !!L && best.length === 1 && best[0].seat === 0, then = won && D.campaign[v.camp + 1];
    const title = L && best.length > 1 ? 'A tie. So close!' : won ? then ? `You beat ${L.name}!` : 'You beat the whole campaign!' : best.length > 1 ? 'A tie, all the way down' : over && v.cfg.wins > 1 ? says(t.names[best[0].seat], 'win the match!', 'wins the match!') : says(t.names[best[0].seat], 'win!', 'wins!');
    return t.col([t.title(title, 'won'), t.text(k > 0 && best.length === 1 ? `${k > 1 ? `The first ${k} areas are tied` : `Tied at ${A[0]}`}. The next one decides: ${A[k]} against ${B.sizes[k] || 0}.` : `The biggest area: ${A[0]}.`, 'say'),
      over ? t.row([then ? t.button(`Next: ${then.name}`, { look: 'go', go: against(t, then) }) : null, t.button(L && !won ? 'Try again' : 'Play again', { look: then ? '' : 'go', go: start(t) }), t.button(L ? 'Campaign' : 'Main menu', L ? { do: 'home', at: { page: 'campaign' } } : { do: 'home' })], 'ends') : t.button('Next game', { look: 'go', tap: 'next' })], 'ending');
  }
  function screen(t) {
    const v = t.view, mine = t.mine.includes(v.turn), games = v.cfg.wins > 1 ? `Game ${v.game} · first to ${v.cfg.wins}` : undefined;
    return t.screen([
      t.bar([t.menuButton('menu'), t.title(v.phase !== 'play' ? 'Game over' : mine ? (t.names[v.turn] === 'You' || t.own >= 0 ? '' : t.names[v.turn] + ': ') + `Place ${v.more}` : `${t.names[v.turn]} is thinking…`, { look: 'say', note: games }), t.box(null, 'gap')]),
      t.grid([...Array(v.seats).keys()].map(i => seat(t, i)), 'seats n' + v.seats),
      board(t),
      v.phase === 'play' ? null : ending(t),
    ], { look: 'play' });
  }

  // ---------------- the main menu ----------------
  function choices(t) {
    const k = t.keep('choices', {}) || {}, n = [2, 3, 4].includes(k.n) ? k.n : 2, was = Array.isArray(k.seats) ? k.seats : [];
    return Object.assign(E.clean(k), { n, seats: Array.from({ length: D.players[1] }, (_, i) => { const x = was[i] || {}; return { name: String(x.name || '').slice(0, 12), kind: !i ? 'person' : LEVELS.some(([id]) => id === x.kind) ? x.kind : 'medium' }; }) });
  }
  const options = c => ({ board: c.board, size: c.size, wins: c.wins, colours: c.colours });
  const nameOf = (c, i) => c.seats[i].name || (!i ? 'You' : c.seats[i].kind === 'person' ? 'Player ' + (i + 1) : D.names[i - 1]);
  const seats = c => c.seats.slice(0, c.n).map((x, i) => (x.kind === 'person' ? { kind: 'human', name: nameOf(c, i) } : { kind: 'bot', level: x.kind, name: nameOf(c, i) }));
  const left = t => { const k = t.savedGame(); return k && !k.over ? k : null; }, AGAIN = 'Tap again for a new game';
  // the main menu (Patrick, December 31, 2026: opening the game was "a very complicated screen"): the campaign first, everything there is to set behind Custom game
  function front(t) {
    if (t.v.page === 'campaign') return ladder(t); if (t.v.page === 'custom') return setUp(t);
    const c = choices(t), kept = left(t), L = kept && D.campaign[kept.state.camp];
    return t.screen([
      t.library('back'), t.box([t.art('city', [c.colours.map(k => D.colours[k][1])], 'city'), t.title('BLOCK**ZILLA**', 'logo')], 'scene'),
      t.text('Claim the biggest block in town.', 'tagline'),
      t.col([
        kept ? t.button('Continue', { look: 'go big', do: 'continue', note: L ? `Against ${L.name}` : 'Your custom game' }) : null,
        t.button('', { look: 'big camp' + (kept ? '' : ' go'), set: { page: 'campaign' }, label: 'Campaign', kids: [t.text('Campaign'), t.pips()] }),
        t.button('Custom game', { look: 'big', set: { page: 'custom' }, note: '2 to 4 players, any board, online' }),
        t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two'),
      ], 'stack'),
      t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  const heading = title => t => t.row([t.button('‹ Back', { look: 'chip', set: { page: 'home' } }), t.title(title, 'where'), t.box(null, 'gap')], 'head');
  // the campaign: the five monsters, each with its board
  function ladder(t) {
    const mine = choices(t).colours, done = t.levels().every(l => l.state === 'beaten');
    return t.screen([heading('Campaign')(t), t.text(done ? 'You have beaten every monster in town.' : 'Beat a monster to meet the next one.', 'tagline'), t.col(t.ladder({
      start: l => against(t, D.campaign[l.index]), confirm: left(t) ? AGAIN : undefined,
      art: l => { const L = D.campaign[l.index]; return t.art('monster', [L.face, D.colours[E.against(L, { colours: mine })[1]][1]], 'face'); },
      note: l => { const L = D.campaign[l.index], side = D.boards[L.board].side[2][L.size]; return `${L.board === 'hex' ? 'Hex board' : `${side}×${side} squares`} · ${plain(E.pieces(L, 2))} each`; },
    }), 'stack')], { look: 'front page', key: 'campaign', whole: true, grow: 1.4 });
  }
  // a game set up piece by piece: who plays, the board, how many games
  function setUp(t) {
    const c = choices(t), again = left(t) ? AGAIN : undefined, put = x => t.save('choices', Object.assign({}, c, x)), set = x => ({ run: () => put(x) });
    const seatSet = (i, x) => put({ seats: c.seats.map((s, k) => (k === i ? Object.assign({}, s, x) : s)) });
    // a tap on a monster gives it the next colour that nobody in the game has
    const recolour = i => { const L = c.colours.slice(), taken = L.slice(0, c.n); let x = L[i]; do { x = (x + 1) % D.colours.length; } while (taken.includes(x)); const other = L.indexOf(x); if (other >= 0) L[other] = L[i]; L[i] = x; put({ colours: L }); };
    const cells = E.pieces(c, c.n);
    return t.screen([
      heading('Custom game')(t),
      t.col([
        t.row([t.choice(c.n, [2, 3, 4].map(n => [n, n + ' players']), n => set({ n }))], 'line'),
        t.row([t.choice(c.board, Object.entries(D.boards).map(([id, b]) => [id, b.name]), board => set({ board })), t.choice(c.size, D.sizes, size => set({ size }))], 'line'),
        t.row([t.choice(c.wins, D.wins.map(w => [w, w === 1 ? 'One game' : c.n === 2 ? `Best of ${2 * w - 1}` : `First to ${w}`]), wins => set({ wins }))], 'line'),
        t.text(`${plain(cells)} each${c.size === 'mini' ? ' · good practice' : c.size === 'basic' ? ' · the recommended size' : ' · once Basic gets stale'}`, 'small'),
        t.col(c.seats.slice(0, c.n).map((s, i) => t.row([
          t.button('', { look: 'colour', run: () => recolour(i), label: 'Another colour', kids: mon(t, c, i), key: 'colour-' + i }),
          t.field(s.name, (_, x) => seatSet(i, { name: x.slice(0, 12) }), { max: 12, plain: true, hint: nameOf(Object.assign({}, c, { seats: c.seats.map(z => Object.assign({}, z, { name: '' })) }), i), label: 'Name of player ' + (i + 1), key: 'name-' + i }),
          i ? t.choice(s.kind, LEVELS, kind => ({ run: () => seatSet(i, { kind }) }), 'kinds') : null,
        ], { look: 'who', key: 'who-' + i })), 'people'),
        t.button('Play', { look: 'big go', go: custom(t), confirm: again }),
        t.button('Play online', { look: 'big', do: 'versus', confirm: again }),
      ], 'stack'),
    ], { look: 'front page', whole: true, grow: 1.4 });
  }

  // ---------------- the pop-ups ----------------
  const how = v => {
    const n = v ? v.seats : 2, B = D.boards[v ? v.cfg.board : 'square'];
    return `# How to play Blockzilla
Have the biggest connected area when every piece is on the board.
- **Your turn**: place your pieces on any empty spaces. They need not touch each other.
- **How many**: ${B.turn[n]} on each turn. In the first round, fewer for whoever starts: ${B.opening[n].join(', then ')}.
- **Connected** means side by side. Corners do not count.
- **The end**: once all pieces are placed, the largest area wins. If it is a tie, compare the second largest, and so on. ${v && v.cfg.wins > 1 ? 'Tied all the way down: nobody gets that game.' : 'Tied all the way down: you share the win.'}
- **Not enough left?** Place as many as you have.
- **Hex boards**: nobody can use the middle.
- **More than one game**: whoever goes first changes every game.`;
  };
  const sheets = { how: t => ({ kids: [t.page(how(t.view && t.view.cfg ? t.view : null)), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu([t.button('How to play', { open: 'how' }), t.button('New game', { go: start(t), confirm: 'Tap again to leave this game' }), 'settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the game', { look: 'go', close: true })]);

  // a city at night, with the four monsters in it
  function city(colours) {
    const M = BlockzillaPieces.monster, sky = [[0, 150, 60], [58, 110, 50], [104, 170, 66], [166, 90, 58], [220, 140, 70], [286, 70, 56], [338, 160, 64], [398, 105, 60], [454, 150, 62], [512, 85, 52], [560, 140, 60]];
    const block = ([x, y, w], k) => `<rect x="${x}" y="${y}" width="${w}" height="300" fill="${k % 2 ? '#231d4e' : '#2d2662'}"/>` + Array.from({ length: 24 }, (_, i) => ((i * 7 + k * 5) % 3 ? `<rect x="${x + 9 + (i % 3) * (w - 24) / 2}" y="${y + 14 + Math.floor(i / 3) * 24}" width="7" height="11" fill="#ffd76a" opacity="${(i + k) % 4 ? .75 : .25}"/>` : '')).join('');
    return `<svg viewBox="0 0 620 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="500" cy="60" r="34" fill="#fff3c4"/>${sky.map(block).join('')}<rect y="296" width="620" height="60" fill="#0f0c24"/><g class="crowd">${[[142, 236, 1.95], [262, 250, 1.5], [378, 231, 2.1], [488, 250, 1.5]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})">${M(i, colours[i])}</g>`).join('')}</g></svg>`;
  }

  return {
    versus: { now: true, start: custom },
    vars: () => ({ page: 'home' }), camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },          // (Play online: a friend takes one of the other places)
    css: typeof BlockzillaTheme === 'string' ? BlockzillaTheme : '', art: { monster: (seat, c) => `<svg viewBox="-38 -38 76 76" x="-25" y="-25" width="50" height="50" aria-hidden="true">${BlockzillaPieces.monster(seat, c)}</svg>`, city }, screen, front, sheets, menu,
    ui: (m, t) => (m.move === 'place' ? { tap: 'at-' + m.args.cell, confirm: t.keep('confirm', true) !== false } : null),
    cover: () => false,          // (nothing here is secret: people pass the screen as they like)
    won(t) { const v = t.view, W = v.phase === 'over' ? E.winners(v) : []; return !W.length ? null : { key: 'over', lost: !W.some(i => t.mine.includes(i)) || (!!D.campaign[v.camp] && W.length > 1), words: W.length > 1 ? D.campaign[v.camp] ? 'A tie. So close!' : 'A tie!' : D.campaign[v.camp] && W[0] === 0 ? `You beat ${D.campaign[v.camp].name}!` : says(t.names[W[0]], 'win!', 'wins!'), note: 'The biggest block in town' }; },
    settings: ['sound', { id: 'confirm', label: 'Tap twice to place', note: 'The first tap shows the piece, the second one places it.', toggle: true, key: 'look-confirm', default: true }],
    resets: [{ id: 'campaign', note: 'The monsters you beat' }, { id: 'game' }, { id: 'choices', note: 'The players, colours and board of a custom game, and Tap twice', keys: ['look-choices', 'look-confirm'] }],
  };
})();
