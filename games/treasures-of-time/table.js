/* =====================================================================
   Treasures of Time: its table, laid out from the engine's parts (engine/scene.js). The auction itself is the engine's screen (engine/scene-house.js);
   here is how a treasure and a collection look, the main menu, the break between the rounds and the end. Sizes and colours: theme.js.
   ===================================================================== */
const TreasuresTable = (() => {
  const D = GAME_DATA, E = TreasureRules, H = E.H, house = typeof TL !== 'undefined' && TL.scene ? TL.scene.house : null, { Rivals } = TreasureBots;
  const says = (n, you, they) => (n === 'You' ? 'You ' + you : n + ' ' + they);

  // ---------------- a treasure ----------------
  function treasure(t, id, look) {
    if (id === 'wild') return t.card({ num: '★', pic: '🌈', name: 'Wild', note: look === 'big' ? `Any era, worth ${E.top(t.view)}` : null }, { look: look + ' wild', key: 'lot-wild-' + look, label: 'The wild card' });
    const [e, n] = id.split('-'), era = D.eras[e]; return t.card({ num: n, sign: t.art('sign', [e]), pic: era.pictures[n - 1], name: era.name }, { look, key: `lot-${id}-${look}`, style: { '--e': era.colour, '--d': era.dark }, label: `${era.name} ${n}` });
  }
  // what somebody has: an era each, with the treasures that count in front
  function collection(t, i, look) {
    const v = t.view, S = E.score(v, i), wild = v.wild && v.wild.seat === i ? v.wild.era : null;
    return t.row(E.ERAS.map(e => { const x = S.eras[e]; return t.row([t.art('sign', [e], 'sg'), t.text(x.cards.length ? x.cards.slice(0, D.best).map((n, k) => (wild === e && k === 0 ? '★' : '') + n).join(look === 'full' ? ' + ' : '+') : '–', 'vals'), look === 'full' && x.cards.length > D.best ? t.text(x.cards.slice(D.best).join(' '), 'spare') : null], { look: 'era' + (x.cards.length ? '' : ' none') + (x.dropped && x.score ? ' dropped' : ''), key: `era-${i}-${e}`, style: { '--e': D.eras[e].colour }, label: D.eras[e].name }); }).concat(t.text(String(S.total), 'total')), 'eras' + (look ? ' ' + look : ''));
  }

  // ---------------- the screens ----------------
  function bar(t) { const v = t.view, n = v.house.lots.length + v.house.queue.length; return t.bar([t.menuButton(), t.title(D.rounds[v.seats] > 1 ? `Round ${v.round} of ${D.rounds[v.seats]}` : 'The auction', { look: 'say', note: v.phase === 'sale' ? (n === 1 ? 'the last treasure' : `${n} treasures left`) : undefined }), t.box(null, 'gap')]); }
  const sale = (t, seat) => (t.view.wild && t.view.wild.seat === seat && !t.view.wild.era ? t.col([t.text('Which era does your wild card join?', 'hs-say'), t.row(E.ERAS.map(e => t.button(D.eras[e].name, { icon: t.art('sign', [e], 'sg'), note: `your score: ${E.score(t.view, seat, { era: e, value: E.top(t.view) }).total}`, look: 'pickera', tap: 'era-' + e, style: { '--e': D.eras[e].colour } })), 'hs-acts eras4')], 'hs-do') : null);
  // the same total, one place higher or lower: why
  function tied(t, x, L) {
    const v = t.view, T = i => E.score(v, i).total, y = v.phase === 'over' && L.find(o => o.place === x.place + 1 && T(o.who) === T(x.who)); if (!y) return null;
    const n = (i, k) => v.won[i].filter(c => E.valueOf(v, c) === k).length; let k = E.top(v); while (k > 1 && n(x.who, k) === n(y.who, k)) k--; return t.text(`tied: more ${k}s than ${t.names[y.who] === 'You' ? 'you' : t.names[y.who]}`, 'tied');
  }
  function standings(t) {
    const v = t.view, L = E.places(v);
    return t.col(L.map(x => t.col([t.row([t.text(String(x.place), 'place'), t.text(`**${t.names[x.who]}**`, 'hs-name'), tied(t, x, L)], 'hs-line'), collection(t, x.who, 'full')], { look: 'rankrow' + (x.place === 1 ? ' first' : ''), key: 'rank-' + x.who })), 'ranks');
  }
  function screen(t) {
    const v = t.view;
    if (v.phase === 'sale') return house(t, { H, bar: bar(t), lot: treasure, back: t => t.box(t.text('Treasures of Time'), 'lotbk'), seat: (t, i) => (i === t.me ? collection(t, i, 'full') : collection(t, i)), sale });
    const over = v.phase === 'over', W = over ? E.places(v).filter(x => x.place === 1) : [], on = over && D.campaign[v.camp] && t.onward(D.campaign, v.camp, { won: W.length === 1 && W[0].who === 0, go: against });
    return t.screen([bar(t), t.title(!over ? 'Half of the treasures are sold' : on && on.title ? on.title : W.length > 1 ? W.map(x => t.names[x.who]).join(' and ') + ' share the win' : says(t.names[W[0].who], 'win!', 'wins!'), 'big'),
      t.text((D.drop[v.seats] ? 'Your two best of each era count. The lowest era is dropped.' : 'Your two best of each era count.') + (over ? '' : ' Everybody starts the second round with all ten bid cards.'), 'hs-say'), standings(t),
      over ? t.row(on ? on.buttons : [t.button('Play again', { look: 'go', go: start(t) }), t.button('Main menu', { do: 'home' })], 'ends') : t.button(v.ready[t.me] ? 'Waiting for the others…' : 'Round two', { look: 'go big', tap: 'ready', off: v.ready[t.me] })], { look: 'between', whole: .5, grow: 1.35 });
  }

  // ---------------- the main menu ----------------
  function choices(t) { const k = t.keep('choices', {}) || {}, n = k.n >= 2 && k.n <= 6 ? k.n | 0 : 4; return { n, people: t.who === 'here' ? Math.max(2, Math.min(4, n, k.people | 0)) : 1, level: Rivals.level(k.level) }; }
  const seats = c => Array.from({ length: c.n }, (_, i) => (i < c.people ? { kind: 'human', name: c.people === 1 ? 'You' : 'Player ' + (i + 1) } : { kind: 'bot', level: c.level, name: Rivals.names(c.level, c.n)[i - c.people] }));
  const custom = t => { const c = choices(t); return { players: seats(c), split: c.people > 1 }; }, against = L => TL.campaign.start(L);
  const start = t => (t.view && D.campaign[t.view.camp] ? against(D.campaign[t.view.camp]) : custom(t));          // (the same game again: these rivals, or the custom game)
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ start: l => against(D.campaign[l.index]),
      art: l => t.text(D.campaign[l.index].icon, 'face'), note: l => { const n = D.campaign[l.index].who.length; return `${n} rival${n > 1 ? 's' : ''} · ${E.deck(n + 1).length} treasures · ${D.rounds[n + 1] > 1 ? 'two rounds' : 'one round'}`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    return t.screen([
      t.library('back'), t.box([t.art('cover', [], 'cover'), t.title('Treasures **of Time**', 'logo')], 'scene'), t.text('Outbid your rivals for the treasures of four eras.', 'tagline'),
      t.stack(t.openers({ note: '2 to 6 players, any level, online' }).concat([[t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' })]], t.achievements())),
      t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  function setUp(t) {
    const c = choices(t), set = x => ({ run: () => t.save('choices', Object.assign({}, t.keep('choices', {}), { n: c.n, level: c.level }, x)) }), up = n => Array.from({ length: n }, (_, i) => i + 1);
    const bots = c.n - c.people;
    return t.paged([t.head('Custom game'), t.setUp({
      who: { note: { online: 'Each on your own device. You send a link, and friends take the computer’s places.' } },
      asks: [
        { ask: 'How many players?', kids: [
          t.pick(c.n, up(D.players[1]).slice(1).map(n => [n, String(n)]), n => set({ n }), { name: 'n' }),
          t.who === 'here' && c.n > 2 ? t.part2('How many of them are people?', t.pick(c.people, up(Math.min(4, c.n)).slice(1).map(n => [n, String(n)]), people => set({ people }), { name: 'people' })) : null,
        ] },
        bots && !(t.who === 'online' && c.n === 2) ? { ask: bots === 1 ? 'The computer player' : `The ${bots} computer players`, kids: t.levelPick(c.level, level => set({ level })) } : null,
      ],
      play: custom(t),
    })], 'custom');
  }

  // ---------------- the pop-ups ----------------
  function how(t, n) {
    const x = (era, p, o) => t.chit(p, Object.assign({ c: D.eras[era].colour, ink: '#fff', kids: t.text(D.eras[era].pictures[p - 1], 'how-pic') }, o)), coin = (v, o) => t.chit(v, Object.assign({ c: '#f6e3b4' }, o));
    return t.howTo({ goal: 'Buy the most valuable collection.', steps: [
      { pic: [x('egypt', 9), t.bunch([t.chit('5', { shape: 'pill' }), t.chit('8', { shape: 'pill' }), t.chit('9!', { shape: 'pill', ring: true })], 'anyone, any time')], title: 'Bid for a treasure', text: 'The highest bid wins it, once everybody else has passed.' },
      { pic: [coin(6), '+', coin(3), '→', x('egypt', 9)], title: 'Pay with bid cards', text: 'One or two of them. You get no change.' },
      { pic: [t.chit('12!', { shape: 'pill', ring: true }), '→', t.bunch([coin(8, { off: true })], 'gone')], title: 'Or only pretend', text: 'Bid more than you have, to drive up the price. If nobody tops it, you lose your highest card.' },
      { pic: [x('greece', 12), x('greece', 7), x('greece', 3, { off: true })], title: 'Two of each era count', text: 'Your best two. Any others of that era are worth nothing.' },
      n === 2 ? { pic: Object.keys(D.eras).map(e => x(e, 8)), title: 'Every era counts', text: 'With two players: one round, and all four eras.' }
        : { pic: Object.keys(D.eras).map((e, i) => x(e, [9, 8, 11, 2][i], { off: i === 3 })), title: 'Drop your lowest era', text: 'Three eras score, after two rounds of auctions. The highest total wins.' },
      { pic: [t.chit('★', { c: '#ffd45e', note: 'Wild' }), '=', x('viking', n ? D.highest[n] : 12)], title: 'The wild card', text: 'Worth as much as the highest treasure. Its buyer chooses the era.' },
    ], more: `- **The auction**: the big treasure is up, the small one comes next. Anyone can bid at any time, higher than the last bid, up to ${D.max}. When everybody else has passed, it is yours. Whoever passed may still bid until then.
- **Pay** with one or two of your bid cards. You get no change.
- **Cannot pay, or do not want to?** You may bid more than you have, to drive up the price. If nobody bids more, you lose your highest bid card, and the treasure is auctioned again.
- **Between auctions** everybody draws a bid card. You may keep ${D.limit}. Cards you spent come back when your deck runs out.
- **The wild card** is worth as much as the highest treasure in the game${n ? ` (${D.highest[n]})` : ''}. Whoever buys it chooses its era.
- **Two rounds**: each sells half of the treasures. You start each round with all your bid cards again, so spend them.
- **Score**: your two best treasures of each era count. Your lowest era is dropped.
- **A tie** goes to whoever has more of the highest treasures.
- **Two players**: one round, and all four eras count.` });
  }
  const sheets = { how: t => ({ kids: [how(t, t.view && t.view.seats), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the auction', { look: 'go', close: true })]);
  function cover() {
    const card = (x, y, r, e, n) => { const E0 = D.eras[e]; return `<g transform="translate(${x} ${y}) rotate(${r}) scale(.72)"><rect x="-52" y="-72" width="104" height="144" rx="12" fill="${E0.colour}" stroke="#2a1608" stroke-width="5"/><rect x="-42" y="-34" width="84" height="74" rx="8" fill="#fff3d6"/><text y="24" font-size="56" text-anchor="middle">${E0.pictures[n - 1]}</text><text x="-32" y="-44" font-size="26" font-weight="900" fill="#fff" text-anchor="middle">${n}</text><g transform="translate(16 -68) scale(.28)">${TreasuresPieces.sign(e).replace(/<\/?svg[^>]*>/g, '')}</g></g>`; };
    return `<svg viewBox="0 0 640 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 252H640V330H0Z" fill="#4a2a12"/><path d="M0 252H640V262H0Z" fill="#7a4a20"/>${card(162, 172, -11, 'egypt', 12)}${card(267, 160, -4, 'greece', 12)}${card(373, 160, 4, 'viking', 12)}${card(478, 172, 11, 'modern', 12)}</svg>`;
  }

  return {
    versus: { now: true, start: t => { const c = choices(t); return { players: seats(Object.assign({}, c, { people: 1 })) }; } }, who: { bot: true, here: true, online: true, was: t => ((t.keep('choices', {}) || {}).people > 1 ? 'here' : 'bot') },          // (Play online: friends take the computer's places)
    buttons: { main: ['go'], cards: { pickera: 'an era to drop, with its sign and what it would score' } },
    css: (house ? house.css : '') + (typeof TreasuresTheme === 'string' ? TreasuresTheme : ''), art: { sign: TreasuresPieces.sign, cover }, screen, front, sheets, menu, cover: () => false,
    rivals: { art: (t, who) => t.box((D.people[who.name] || D.campaign[who.index]).icon, 'icon'), look: 'about' },          // (a rival's picture, beside their name and on the card about them)
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    vars: Object.assign({ page: 'home' }, house ? house.vars : {}), after: (t, m, before) => house.fx(t, before), fresh: (t, before) => house.fx(t, before),
    errors: text => text[0].toUpperCase() + text.slice(1) + '.',
    won(t) { const v = t.view; if (v.phase !== 'over') return null; const W = E.places(v).filter(x => x.place === 1).map(x => x.who); return { key: 'over', lost: !W.some(i => t.mine.includes(i)), words: D.campaign[v.camp] && W.length === 1 && W[0] === 0 ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : W.length > 1 ? 'A shared win!' : says(t.names[W[0]], 'win!', 'wins!'), note: 'The finest collection of all time' }; },
    settings: ['sound'],
    resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'choices', note: 'The players and the level of a custom game', keys: ['look-choices'] }],
  };
})();
