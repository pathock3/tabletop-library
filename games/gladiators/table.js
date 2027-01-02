/* =====================================================================
   GLADIATORS (but monsters): its table, laid out from the engine's parts (engine/scene.js). The auction is the engine's screen (engine/scene-house.js);
   here is how a monster looks, the arena, the main menu and the end. Sizes and colours: theme.js.
   ===================================================================== */
const GladiatorsTable = (() => {
  const D = GAME_DATA, E = ArenaRules, H = E.H, house = typeof TL !== 'undefined' && TL.scene ? TL.scene.house : null, { Rivals } = ArenaBots;
  const says = (n, you, they) => (n === 'You' ? 'You ' + you : n + ' ' + they), called = c => `${D.elements[E.el(c)].name} ${E.power(c)}`, style = c => ({ '--e': D.elements[E.el(c)].colour, '--d': D.elements[E.el(c)].dark, '--l': D.elements[E.el(c)].light });

  // ---------------- a monster ----------------
  const monster = (t, c, look, o = {}) => t.card({ num: String(E.power(c)), sign: t.art('sign', [E.el(c)]), pic: look.startsWith('mini') ? null : t.art('monster', [c]), name: look.startsWith('mini') ? null : D.elements[E.el(c)].name, badge: o.badge }, Object.assign({ look: 'mon ' + look, key: `lot-${c}-${look.split(' ')[0]}`, style: style(c), label: called(c) }, o.act));
  const sorted = L => L.slice().sort((a, b) => E.power(b) - E.power(a) || E.ELS.indexOf(E.el(a)) - E.ELS.indexOf(E.el(b)));
  // what somebody has: in the hand, and the ones that won
  function stable(t, i) { const v = t.view, F = v.front[i]; return t.row(sorted(v.hand[i]).map(c => monster(t, c, 'mini')).concat(F.length ? [t.text('won:', 'wonw')] : [], sorted(F).map(c => monster(t, c, 'mini won'))).concat(E.count(v, i) ? [] : t.text(v.phase === 'sale' ? 'no monsters yet' : 'out', 'none')), 'minis'); }
  const cycle = t => t.row(E.ELS.flatMap(e => [t.art('sign', [e], 'sg c-' + e), t.text('›', 'gt')]).concat(t.art('sign', ['water'], 'sg c-water')), { look: 'cycle', label: 'Water beats Magma, Magma beats Gears, Gears beats Electricity, Electricity beats Water' });

  // ---------------- the screens ----------------
  function bar(t) { const v = t.view, n = v.house.lots.length + v.house.queue.length; return t.bar([t.menuButton('menu'), t.title(v.phase === 'sale' ? 'The auction' : v.phase === 'battle' ? `Battle ${v.battles}` : 'The arena', { look: 'say', note: v.phase === 'sale' ? (n === 1 ? 'the last monster' : `${n} monsters left`) : v.phase === 'battle' ? `${E.alive(v).length} players left` : undefined }), v.phase === 'sale' ? t.button('Taken out', { look: 'side', open: 'out' }) : t.box(null, 'gap')]); }
  const fighter = (t, i) => { const v = t.view, r = v.ring, p = r && r.plays.find(x => x.seat === i), up = v.phase === 'battle' && r.order[r.i] === i; return t.col([t.row([t.face(i, 'hs-face'), t.text(`**${t.names[i]}**`, 'hs-name'), t.text(p ? (r.top.seat === i ? 'on top' : 'beaten') : up ? '…' : '', 'hs-now')], 'hs-line'), stable(t, i)], { look: 'hs-seat' + (up ? ' high' : '') + (E.count(v, i) || p ? '' : ' out'), key: 'seat-' + i }); };
  // what a card of yours would do against the one on top
  function forecast(v, c) { const T = v.ring && v.ring.top; if (!T) return null; const a = E.worth(c, T.card), b = E.worth(T.card, c), win = E.beats(c, T.card, E.top(v)); return { win, text: win && a <= b ? 'beats it' : !win && a > b ? 'loses to it' : `${win ? '✓ ' : ''}${a} v ${b}` }; }
  // the last fight of a battle in words: who beat whom, and why
  function fight(v, plays) {
    let top = null, last = null; for (const p of plays) { if (top) last = { a: p, b: top }; if (p.beat) top = p; } if (!last) return '';
    const [x, y] = last.a.beat ? [last.a.card, last.b.card] : [last.b.card, last.a.card], n = E.worth(x, y), m = E.worth(y, x), N = E.top(v), side = (a, b) => E.worth(a, b) + (E.strong(a, b) ? ' (double)' : '');
    if (n === m && !last.a.beat) return `${called(y)} v ${called(x)}: ${E.strong(x, y) || E.strong(y, x) ? `${side(y, x)} v ${side(x, y)}, ` : ''}a tie, so the one on top stays`;
    return `${called(x)} beats ${called(y)}: ` + (E.power(x) === 1 && E.power(y) === N ? `a 1 beats the ${N}s` : `${side(x, y)} v ${side(y, x)}`);
  }
  // the players who lost their last monster in the battle that has just ended
  const fell = (t, plays) => plays.map(p => p.seat).filter(i => !E.count(t.view, i)).map(i => says(t.names[i], 'are out!', 'is out!')).join(' ');
  function middle(t) {
    const v = t.view, r = v.ring, R = v.reveal;
    if (v.phase === 'reveal' || v.phase === 'choose') {
      const L = v.phase === 'choose' ? R.last : null, show = L || R.picks, names = R.who.map(i => t.names[i]);
      return t.col([t.text(v.phase === 'choose' ? (R.lots ? 'Nobody won, so lots were drawn: ' : '') + `**${says(t.names[v.chooser], 'choose', 'chooses')}** who goes first.` : R.tries ? 'Nobody beat all the others. Reveal again!' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} have the most monsters. Each reveals one: the winner chooses who goes first.`, 'talk'),
        t.row(R.who.map(i => t.col([show[i] ? t.sides(show[i] === '?' ? null : monster(t, show[i], 'next'), t.box(t.text('?'), 'hid in'), { key: `shown-${v.battles}-${R.tries || 0}-${i}`, up: show[i] !== '?', turns: true, look: 'shown' }) : t.box(t.text('?'), 'hid'), t.text(t.names[i], 'hs-label')], 'hs-next')), 'reveals'), t.text('The monsters go back to their owners.', 'hs-label')], 'ringside');
    }
    const T = r.top, fresh = !r.plays.length && v.last, plays = fresh ? v.last.plays : r.plays, show = fresh ? { seat: v.last.seat, card: v.last.card } : T;
    return t.col([t.box(show ? monster(t, show.card, 'big' + (fresh ? ' past' : '')) : t.text(says(t.names[r.order[0]], 'go first', 'goes first'), 'talk'), { look: 'hs-lot', key: 'lot' }),
      t.text(!show ? 'The arena is empty' : fresh ? `**${t.names[show.seat]}** won battle ${v.battles - 1}` : `On top: **${t.names[show.seat]}**`, { look: 'hs-high' + (show ? ' on' : ''), key: 'high' }),
      t.text([fight(v, plays), fresh ? fell(t, plays) : ''].filter(Boolean).join('. ') || ' ', 'why'),
      t.row(plays.map(p => t.col([monster(t, p.card, 'mini' + (show && p.card === show.card ? '' : ' dead')), t.text(t.names[p.seat], 'who')], 'play')), 'plays')], 'ringside');
  }
  function hand(t) {
    const v = t.view, me = t.me, H = v.hand[me], up = E.active(v).includes(me), r = v.ring; let say = '';
    if (v.phase === 'battle') say = up ? (r.top ? 'Play a monster.' : 'You go first. Play a monster.') : r.order.includes(me) ? (r.plays.some(p => p.seat === me) ? 'Wait for the others…' : `${t.names[r.order[r.i]]} ${r.i ? 'is choosing' : 'goes first'}…`) : 'You are out of monsters.';
    if (v.phase === 'reveal') say = up ? 'Choose a monster to reveal.' : v.reveal.who.includes(me) ? 'Waiting for the others…' : 'The others reveal a monster…';
    if (v.phase === 'choose') return t.col([t.text(v.chooser === me ? 'Who goes first?' : `Waiting for ${t.names[v.chooser]}…`, 'hs-say'), v.chooser === me ? t.row(E.alive(v).map(i => t.button(i === me ? 'Me' : t.names[i], { tap: 'first-' + i })), 'hs-acts') : null], 'hs-low');
    return t.col([t.text(say + (up ? ' Tap it twice.' : ''), 'hs-say'), t.row(sorted(H).map(c => { const f = up && v.phase === 'battle' ? forecast(v, c) : null; return monster(t, c, 'own' + (f && f.win ? ' wins' : ''), { badge: f ? t.text(f.text, 'badge') : null, act: { key: 'mine-' + c, tap: 'mine-' + c, confirm: true } }); }), { look: 'own' + (H.length > 6 ? ' many' : '') })], 'hs-low');
  }
  function screen(t) {
    const v = t.view;
    if (v.phase === 'sale') return house(t, { H, bar: bar(t), lot: (t, c, look) => monster(t, c, look), back: t => t.box(t.text('GLADI­ATORS'), 'lotbk'), seat: stable, mine: cycle(t) });
    if (v.phase === 'over') {
      const W = E.alive(v), on = D.campaign[v.camp] && t.onward(D.campaign, v.camp, { won: W[0] === 0, go: against }), L = W.concat(v.outs.slice().reverse().filter(i => !W.includes(i)));
      return t.screen([bar(t), t.title(on && on.title ? on.title : W.length ? says(t.names[W[0]], 'win!', 'wins!') : 'Nobody bought a monster', 'big'), W.length ? t.row(sorted(v.hand[W[0]].concat(v.front[W[0]])).slice(0, 4).map(c => monster(t, c, 'next')), 'reveals') : null, t.text(W.length ? `The last one standing, after ${v.battles} battle${v.battles === 1 ? '' : 's'}` : 'No battle, and no winner.', 'hs-say'), v.last ? t.text(`The last battle: ${fight(v, v.last.plays)}.`, 'why') : null,
        t.col(L.map((i, k) => t.row([t.text(String(k + 1), 'place'), t.text(`**${t.names[i]}**`, 'hs-name')], 'rankrow' + (k ? '' : ' first'))), 'ranks'), t.row(on ? on.buttons : [t.button('Play again', { look: 'go', go: start(t) }), t.button('Main menu', { do: 'home' })], 'ends')], { look: 'between', whole: .5, grow: 1.35 });
    }
    const wide = t.W > t.H * 1.15, others = [...Array(v.seats).keys()].filter(i => i !== t.me), lot = Math.round(Math.max(120, wide ? Math.min(t.W * .22, (t.H - 300) * .55) : Math.min(t.W * .4, (t.H - 640) * .5))), seats = t.grid(others.map(i => fighter(t, i)), 'hs-seats n' + others.length);
    const mid = t.box(middle(t), { look: 'sand', key: 'stage', style: { '--lot': lot + 'px', '--next': Math.round(Math.max(84, lot * .6)) + 'px' } });
    return t.screen(wide ? [bar(t), t.row([t.col([mid], 'hs-left'), t.col([seats, t.col([fighter(t, t.me), cycle(t)], 'hs-mine'), hand(t)], 'hs-right')], 'hs-wide')] : [bar(t), seats, mid, t.col([fighter(t, t.me), cycle(t)], 'hs-mine'), hand(t)], { look: 'house arena' + (wide ? ' wide' : ''), whole: .5, grow: 1.35 });
  }

  // ---------------- the main menu ----------------
  function choices(t) { const k = t.keep('choices', {}) || {}, n = k.n >= 2 && k.n <= 6 ? k.n | 0 : 4; return { n, people: t.who === 'here' ? Math.max(2, Math.min(4, n, k.people | 0)) : 1, level: Rivals.level(k.level) }; }
  const seats = c => Array.from({ length: c.n }, (_, i) => (i < c.people ? { kind: 'human', name: c.people === 1 ? 'You' : 'Player ' + (i + 1) } : { kind: 'bot', level: c.level, name: Rivals.names(c.level, c.n)[i - c.people] }));
  const custom = t => { const c = choices(t); return { players: seats(c), split: c.people > 1 }; }, against = L => TL.campaign.start(L);
  const start = t => (t.view && D.campaign[t.view.camp] ? against(D.campaign[t.view.camp]) : custom(t));          // (the same game again: these rivals, or the custom game)
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ line: 'Win a show to open the next one.', done: 'You have won every show. The arena is yours.', start: l => against(D.campaign[l.index]),
      art: l => t.art('monster', [D.campaign[l.index].card]), note: l => { const n = D.campaign[l.index].who.length; return `${n} rival${n > 1 ? 's' : ''} · ${E.deck(n + 1).length - D.removed[n + 1]} monsters`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    return t.screen([
      t.library('back'), t.box([t.art('cover', [], 'cover'), t.title('GLADIATORS', { look: 'logo', note: '(but monsters)' })], 'scene'), t.text('Buy monsters. Send them into the arena. Be the last one standing.', 'tagline'),
      t.col(t.openers({ note: '2 to 6 players, any level, online' }).concat(t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two')), 'stack'),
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
    const m = (el, p, o) => t.chit(p, Object.assign({ c: D.elements[el].colour, ink: '#fff', kids: t.art('monster', [`${el}-${p}`]) }, o)), sign = el => t.chit('', { shape: 'round', c: D.elements[el].dark, kids: t.art('sign', [el]) }), coin = (x, o) => t.chit(x, Object.assign({ c: '#f6e3b4' }, o)), top = n ? D.highest[n] : 9;
    return t.howTo({ goal: 'Buy monsters, then be the last one with any left.', steps: [
      { pic: [m('water', 6), t.bunch([t.chit('3', { shape: 'pill' }), t.chit('5', { shape: 'pill' }), t.chit('7!', { shape: 'pill', ring: true })], 'anyone, any time')], title: 'Bid for a monster', text: 'The highest bid wins it, once everybody else has passed.' },
      { pic: [coin(4), '+', coin(3), '→', m('water', 6)], title: 'Pay with bid cards', text: 'One or two of them. You get no change. Can’t pay? You lose your highest.' },
      { pic: [m('water', 6, { ring: true }), '>', m('water', 4, { off: true })], title: 'Battle', text: 'Everybody plays one monster. The strongest stays on top, the others are out.' },
      { pic: [sign('water'), '>', sign('magma'), '>', sign('gears'), '>', sign('electricity'), '>', sign('water')], title: 'Elements', text: 'Against the element it beats, a monster has twice its power.' },
      { pic: [m('gears', 1, { ring: true }), '>', m('magma', top, { off: true })], title: 'The smallest beats the biggest', text: `A 1 defeats the strongest monsters in the game${n ? `, the ${top}s` : ''}.` },
      { pic: [t.bunch([m('electricity', 5)], 'yours'), '>', t.bunch(['0'], 'everybody else')], title: 'Last one standing', text: 'No monsters left? You are out. The last player with monsters wins.' },
    ], more: `## The auction
- The big monster is up, the small one comes next. Anyone can bid at any time, higher than the last bid, up to ${D.max}. When everybody else has passed, it is yours. Whoever passed may still bid until then.
- **Pay** with one or two of your bid cards. You get no change. You may bid more than you have, but if you cannot or will not pay, you lose your highest bid card, and the monster is auctioned again.
- Between auctions everybody draws a bid card. You may keep ${D.limit}.
## The arena
- Whoever has the most monsters goes first. After that, the winner of each battle does.
- **In each battle** everybody plays one monster, in turn. If it is stronger than the one on top, it takes its place. The weaker one is out of the game. In a tie the one on top stays.
- **The last one on top** survives and lies in front of its owner. When your hand is empty, you pick those up again.
- **Elements**: Water beats Magma, Magma beats Gears, Gears beats Electricity, Electricity beats Water. Against the element it beats, a monster has **twice** its power.
- **A 1** defeats the strongest monsters in the game${n ? `: the ${D.highest[n]}s` : ''}.
- No monsters left? You are out. The last player with monsters wins.` });
  }
  const sheets = {
    how: t => ({ kids: [how(t, t.view && t.view.seats), t.button('Got it', { look: 'go', close: true })] }),
    out: t => ({ kids: [t.page('# Taken out\nThese monsters are not in this game.'), t.row(t.view.removed.map(c => monster(t, c, 'own')), 'own'), t.button('Close', { look: 'go', close: true })] }),
  };
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the game', { look: 'go', close: true })]);
  function cover() {
    const at = (c, x, y, k) => `<svg x="${x - 110 * k}" y="${y - 110 * k}" width="${220 * k}" height="${220 * k}" ${ArenaPieces.monster(c).slice(5)}`;
    return `<svg viewBox="0 0 640 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0H640V120H0Z" fill="#f7a552"/><path d="M0 60Q320 10 640 60V220H0Z" fill="#8e4a2a"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${12 + i * 58} 176V${106 - 14 * Math.sin((i + .5) / 11 * Math.PI)}a18 18 0 0 1 36 0V176Z" fill="#4d1f14"/>`).join('')}<path d="M0 170Q320 130 640 170V330H0Z" fill="#e2b06c"/><path d="M0 176Q320 136 640 176" stroke="#b67c40" stroke-width="8" fill="none"/>${at('gears-8', 200, 128, .8)}${at('electricity-9', 440, 128, .8)}${at('water-9', 320, 120, .95)}${at('magma-1', 236, 214, .55)}${at('water-2', 404, 214, .55)}</svg>`;
  }

  return {
    versus: { now: true, start: t => { const c = choices(t); return { players: seats(Object.assign({}, c, { people: 1 })) }; } }, who: { bot: true, here: true, online: true, was: t => ((t.keep('choices', {}) || {}).people > 1 ? 'here' : 'bot') },          // (Play online: friends take the computer's places)
    css: (house ? house.css : '') + (typeof GladiatorsTheme === 'string' ? GladiatorsTheme : ''), art: { sign: ArenaPieces.sign, monster: ArenaPieces.monster, cover }, screen, front, sheets, menu, cover: () => false,
    rivals: { art: (t, who) => t.art('monster', [(D.people[who.name] || D.campaign[who.index]).card]), look: 'about' },          // (a rival's picture, beside their name and on the card about them)
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    vars: Object.assign({ page: 'home' }, house ? house.vars : {}), fresh: (t, before) => news(t, before), after: (t, m, before) => news(t, before),
    errors: text => text[0].toUpperCase() + text.slice(1) + '.',
    won(t) { const v = t.view; if (v.phase !== 'over') return null; const W = E.alive(v); return W.length ? { key: 'over', lost: !t.mine.includes(W[0]), words: D.campaign[v.camp] && W[0] === 0 ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : says(t.names[W[0]], 'win!', 'wins!'), note: 'The last one standing' } : null; },
    settings: ['sound'],
    resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'choices', note: 'The players and the level of a custom game', keys: ['look-choices'] }],
  };
  function news(t, before) { const v = t.view, n = x => (x && x.ring ? x.battles * 10 + x.ring.plays.length : 0); if (v.phase === 'sale') return house.fx(t, before); if (n(v) !== n(before)) t.fx({ kind: 'hop', of: 'lot', size: 1.12, ms: 300 }); }
})();
