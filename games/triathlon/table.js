/* =====================================================================
   Triathlon: its table, laid out from the engine's parts (engine/scene.js): the main menu, laying out a randomized race, training,
   the race, the results and the end. The sizes and colours are in theme.js.
   ===================================================================== */
const TriathlonTable = (() => {
  const D = GAME_DATA, R = D.rules, E = Engine, L = D.legs;
  const act = a => ({ move: { move: 'act', args: { a } } }), medal = n => ['🥇', '🥈', '🥉'][n - 1] || n + 'th', cls = (...a) => a.filter(Boolean).join(' ');

  // ---------------- drawings: a racer in each leg, in their own colour, facing right; and the poster of the main menu ----------------
  const SKIN = ['#f2c19a', '#8a5a3c', '#fbe0c8', '#b97f5a'];
  function racer(leg, i, cap) {
    const c = D.colors[i], s = SKIN[i], st = `stroke="#06263c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"`, limb = (d, col, w) => `<path d="${d}" fill="none" stroke="#06263c" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const head = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${s}" ${st}/><path d="M${x - 9} ${y - 1}a9 9 0 0 1 18 0Z" fill="${cap ? '#dfff00' : c}" ${st}/>${cap ? `<path d="M${x + 7} ${y - 1}h8" ${st} stroke="#dfff00"/>` : ''}`;
    const body = [
      limb('M14 44L38 42', c, 9) + limb('M38 42Q46 16 62 30', s, 5) + head(54, 40) + `<path d="M2 50q8 -7 16 0t16 0t16 0t16 0t12 0v14H2Z" fill="#5cc4f0" stroke="#fff" stroke-width="2.5"/>`,
      `<circle cx="18" cy="50" r="12" fill="none" ${st} stroke-width="4"/><circle cx="60" cy="50" r="12" fill="none" ${st} stroke-width="4"/><path d="M18 50L32 34H54L38 50ZM54 34L60 50M54 34L52 27h7" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>` + limb('M30 30L42 38L38 50', s, 5) + limb('M30 28L46 18', c, 9) + limb('M46 19L56 28', s, 4.5) + head(53, 11),
      limb('M36 38L26 48L14 46', s, 5.5) + limb('M36 38L48 46L44 59', s, 5.5) + limb('M40 22L28 30L22 22', s, 4.5) + limb('M36 37L42 21', c, 10) + limb('M43 23L52 31L60 24', s, 4.5) + head(47, 10),
    ][leg];
    return `<svg viewBox="0 0 80 66" aria-hidden="true">${body}</svg>`;
  }
  const sunset = () => `<svg viewBox="0 0 800 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      <linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#123f7a"/><stop offset=".45" stop-color="#f0566a"/><stop offset=".75" stop-color="#ffb347"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>
      <linearGradient id="tsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36b4e8"/><stop offset="1" stop-color="#0b5f96"/></linearGradient></defs>
      <rect width="800" height="620" fill="url(#tsky)"/><g transform="translate(400 262)"><g fill="#fff3b0" opacity=".22">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-26 -420L26 -420Z" transform="rotate(${i * 30 - 165})"/>`).join('')}</g><circle r="84" fill="#fff3b0"/></g>
      <path d="M0 262L120 170L210 240L330 140L450 250L560 180L680 250L800 190V330H0Z" fill="#5a2f6e"/><path d="M0 290L160 226L300 282L470 220L640 284L800 236V340H0Z" fill="#3d2456"/>
      <path d="M0 300H800V420H0Z" fill="url(#tsea)"/><g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"><path d="M20 330q14 -9 28 0t28 0t28 0M300 322q14 -9 28 0t28 0M560 336q14 -9 28 0t28 0t28 0M120 396q14 -9 28 0t28 0M640 392q14 -9 28 0t28 0"/></g>
      <path d="M0 410Q400 384 800 410V520H0Z" fill="#3b4350"/><path d="M0 462Q400 436 800 462" fill="none" stroke="#ffe600" stroke-width="6" stroke-dasharray="44 30"/>
      <path d="M0 512Q400 488 800 512V620H0Z" fill="#d8374a"/><g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4"><path d="M0 548Q400 524 800 548M0 590Q400 566 800 590"/></g></svg>`;

  // ---------------- a card: its name and tier, how far it goes on each leg, what it does ----------------
  function card(t, uid, o = {}) {
    const c = E.card(uid), leg = o.leg, words = c.dist.every(d => !d);          // (a card that is 0 for everything doesn't print the zeros: Patrick, January 1, 2027)
    return t.card({
      band: [t.token(`**${c.name}**`), t.token(c.speed ? 'Speed' : 'Tier ' + c.tier, 'small')],
      big: leg === undefined || words && !o.worth ? null : [t.token(String(o.worth), 'n'), t.token(L[leg].name, 'small')],
      legs: words ? null : L.map((l, i) => t.box([t.text(l.name, 'small'), t.token(String(c.dist[i]), 'n')], { look: i === leg ? 'on' : '', style: { '--c': l.color } })),
      txt: c.text || '',
    }, Object.assign({ key: 'card-' + uid, label: c.name }, o.act, { look: cls('t' + (c.speed ? 's' : c.tier), leg === undefined ? 'plain' : 'worth', words ? 'words' : '', o.look), style: leg === undefined ? {} : { '--leg': L[leg].color } }));
  }

  // ---------------- the main menu ----------------
  const settings = t => E.cleanSettings(t.keep('settings', {})), btn = (t, text, o, look) => t.button(text, Object.assign({ look: cls('btn', look) }, o));
  const options = t => ({ settings: settings(t) });
  function playersFor(c) {
    return [{ kind: 'human', name: 'You' }].concat(Array.from({ length: c.bots }, (_, k) => ({ kind: 'bot', level: c.level, name: D.names[k] })));
  }
  const start = t => ({ players: playersFor(settings(t)), options: options(t) });
  // a new game, one question after the other (Patrick, January 1, 2027; until then all of it stood on the main menu)
  function setUp(t, S, change) {
    const pick = (key, list, o) => t.pick(S[key], list, v => ({ run: () => change({ [key]: v }) }), Object.assign({ name: key }, o)), decks = Object.keys(D.starts).map(k => [k, D.starts[k].name]), circuit = [['set', 'Set races'], ['random', 'Randomized']];
    return t.paged([t.head('New game'), t.setUp({
      who: { ask: 'Who do you race?', note: { online: 'Each on your own device. You send a link, and friends take the computer’s places.' } },
      asks: [
        { ask: 'How many rivals?', kids: [pick('bots', [[1, '1'], [2, '2'], [3, '3']]), t.who === 'online' && S.bots === 1 ? null : t.levelPick(S.level, level => ({ run: () => change({ level }) }))] },
        { ask: 'How many races?', kids: pick('races', [1, 2, 3, 4, 5, 6, 7].map(n => [n, String(n)])) },
      ],
      more: { now: [circuit.find(c => c[0] === S.circuit)[1], D.starts[S.start].name, S.teach ? 'Teach me' : ''].filter(Boolean), asks: [
        { ask: 'Circuit', kids: pick('circuit', circuit) },
        { ask: 'Decks', kids: pick('start', decks), note: D.starts[S.start].note + '.' },
        { ask: 'Teach me how to play', kids: t.pick(S.teach, [[true, 'On'], [false, 'Off']], teach => ({ run: () => { change({ teach }); if (teach && !S.teach) t.tips.again(); } }), { small: true }) },
      ] },
      play: start(t), word: 'Start racing', look: 'btn go',
    })], 'custom');
  }
  function front(t) {
    const S = settings(t), kept = t.savedGame(), going = !!kept && !kept.over, change = x => t.save('settings', E.cleanSettings(Object.assign({}, S, x)));
    if (t.v.page === 'custom') return setUp(t, S, change);
    return t.screen([
      t.library('libback'),
      t.box([t.art('sunset', [], 'scene'), [[0, 2], [1, 0], [2, 1]].map(([leg, i], k) => t.art('racer', [leg, i], 'hero h' + k)), t.title('TRIATHLON', 'logo'), t.text('Train, Race, Score!', 'tagline')], 'poster'),
      t.box(t.stack([
        going ? btn(t, 'Continue', { do: 'continue' }, 'go') : null, btn(t, 'New game', { set: { page: 'custom' } }, going ? '' : 'go'),
        [btn(t, 'How to play', { open: 'how' }), btn(t, 'Settings', { do: 'settings' })], t.achievements('btn'),
      ]), 'options'), t.credits(),
    ], 'menu');
  }

  // ---------------- the race ----------------
  const bar = (t, title, sub) => t.bar([t.menuButton(), t.box([t.box(title, 'name'), t.token(sub, 'small')], 'where')]);
  const raceNo = g => `Race ${g.race + 1} of ${g.cfg.races}`, distances = c => c.dist.map((d, i) => L[i].icon + ' ' + d).join('  ');
  const legName = (t, k) => t.token(L[k].name, { look: 'leg-name', style: { color: L[k].color } });
  // playing a card: some make you choose a rival to change places with
  function playing(t, g, p, uid) {
    if (!E.usable(g, p, uid)) return { off: true };
    if (p.held.includes(uid) && (E.card(uid).fx || []).some(f => f.do === 'rob')) return { set: { rob: t.v.rob === uid ? null : uid } };          // which of the leader's cards: shown in place of your hand
    if (E.instead(g, p, uid)) return { set: { or: t.v.or === uid ? null : uid } };          // distance or speed tokens: asked below the cards
    const a = { type: p.held.includes(uid) ? 'speed' : 'play', card: uid }, to = E.needsTarget(g, p, uid) ? E.targets(g, p, uid) : [];
    return to.length > 1 ? { set: { aim: t.v.aim === uid ? null : uid } } : act(to.length ? Object.assign(a, { target: to[0] }) : a);
  }
  function course(t, g) {
    const c = E.course(g), cap = E.cap(g), me = g.players[t.me], aim = t.v.aim, targets = aim ? E.targets(g, me, aim) : [], does = aim ? (E.card(aim).fx || []).map(f => f.do) : [], kind = does.includes('steal') ? 'speed' : does.includes('tire') || does.includes('pass') ? 'fatigue' : null;          // (while you choose a racer: how many of those tokens each has)
    const lane = (p, i) => {
      const l = p.last, at = p.done ? 1 : (p.leg + p.dist / c.dist[p.leg]) / L.length, note = p.done ? medal(p.done) + ' Finished' : l && !l.rest ? `${l.cards.map(x => E.card(x).name).join(', ')} +${l.moved}` : l ? 'Rested' : '';
      const more = l && !p.done ? l.notes.filter(n => !n.startsWith('rested')).join(' · ') : '', to = targets.includes(i);
      return t.box([
        t.box([t.token('', { look: 'dot', style: { background: D.colors[i] } }), p.name + (p.slow ? ' · half speed' : '') + (p.out ? ' · out of cards' : '') + (to && kind ? ` · ${p[kind]} ${kind}` : '')], Object.assign({ look: 'who' }, !to && t.opponent(i) ? { open: 'rival', arg: i } : {})),
        t.art('racer', [Math.min(p.leg, 2), i, cap === i], { look: 'racer', style: { '--at': at } }), note ? t.box([t.token(note, 'played'), more], 'did') : null,
      ], Object.assign({ look: cls('lane', i === t.me ? 'me' : '', to ? 'aim' : '', g.turn === i && g.phase === 'race' ? 'turn' : ''), key: 'lane-' + i }, to ? act({ type: me.held.includes(aim) ? 'speed' : 'play', card: aim, target: i }) : {}));
    };
    return t.box([t.grid(L.map((l, i) => t.row([t.token(l.name), t.token(String(c.dist[i]))], 'leg g' + i)), 'ground'), t.col(g.players.map(lane), 'lanes')], 'course');
  }
  function race(t, g) {
    const p = g.players[t.me], c = E.course(g), mine = g.turn === t.me && g.phase === 'race', free = mine && !p.choice, left = p.done ? 0 : c.dist[p.leg] - p.dist, buy = free && E.canBuy(g, p), aim = t.v.aim, or = free && p.hand.concat(p.held).includes(t.v.or) ? t.v.or : null, rob = free && p.held.includes(t.v.rob) && E.usable(g, p, t.v.rob) ? t.v.rob : null, speeds = free && !p.more && p.held.length > 0 && !!t.v.speeds;
    const hand = list => t.grid(list, { look: 'hand', style: { '--n': Math.max(3, (p.choice || p.hand).length) } }), worth = (u, a, look) => card(t, u, { act: a, look, leg: p.leg, worth: E.worth(g, p, u) });
    const pips = (n, of, kind) => t.meter({ icon: '', n, of: Math.max(n, of), look: kind });
    const tray = t.row([
      t.button(null, Object.assign({ look: cls('tok sp', buy ? 'hot' : ''), off: !buy, kids: [t.text(`Speed ${p.speed}`, 'n'), pips(Math.min(p.speed, 6), R.speedCost, 'y'), t.text(buy ? 'Tap for a speed card' : R.speedCost + ' for a speed card', 'small')] }, act({ type: 'buy' }))),
      t.button(null, Object.assign({ look: cls('tok ft', p.fatigue >= R.fatiguePer ? 'warn' : ''), off: !free || !!p.more, kids: [t.text(`Fatigue ${p.fatigue}`, 'n'), pips(Math.min(p.fatigue, 9), R.fatiguePer, 'k'), t.text(`Tap to rest: −${R.restRemoves}`, 'small')] }, act({ type: 'rest' }))),
      p.held.length ? t.button(null, { look: cls('held', speeds ? 'hot' : ''), key: 'held', off: !free || !!p.more, set: { speeds: !speeds, aim: null, or: null, rob: null }, kids: [t.text(p.held.length === 1 ? E.card(p.held[0]).name : p.held.length + ' speed cards', 'n'), t.text(speeds ? 'Tap for your hand' : p.held.length === 1 ? 'Your speed card' : 'Tap to see them', 'small')] }) : null,
      t.box([t.text(String(p.left), 'n'), t.text('cards left', 'small')], 'tok dk'),
    ], 'tray');
    const say = p.choice ? 'Keep one speed card' : p.done ? `You finished ${medal(p.done)}` : aim ? 'Tap the racer to ' + ({ tire: 'tire out', pass: 'give your fatigue to', steal: 'steal speed from' }[((E.card(aim).fx || []).find(f => ['tire', 'pass', 'steal'].includes(f.do)) || {}).do] || 'switch places with') : or ? `${E.card(or).name}: which one?` : rob ? `Steal which of ${E.leader(g).name}’s cards?` : speeds ? 'Play a speed card' : p.more && mine ? (p.nextDouble ? 'Play a card for double distance' : p.triple ? 'Play a card. Its speed is tripled' : 'Play one more card for free') : mine ? [legName(t, p.leg), ` ${left} to go`] : `${g.players[g.turn].name} is racing`;
    const cards = rob ? E.loot(g, p).map(u => card(t, u, { act: act({ type: 'speed', card: rob, loot: u }), leg: p.leg, worth: E.card(u).dist[p.leg] * (p.nextDouble ? 2 : 1) })) : speeds ? p.held.map(u => worth(u, playing(t, g, p, u), aim === u || or === u ? 'aimed' : !E.usable(g, p, u) ? 'no' : '')) : p.choice ? p.choice.map((u, i) => worth(u, act({ type: 'keepSpeed', i }))) : p.done ? null
      : p.hand.length ? p.hand.map(u => worth(u, mine ? playing(t, g, p, u) : null, aim === u || or === u ? 'aimed' : mine && !E.usable(g, p, u) ? 'no' : '')) : mine ? t.text('No cards to draw.' + (p.left ? ' Rest to shake off fatigue.' : ''), 'none') : null;
    const take = x => act(Object.assign({ type: p.held.includes(or) ? 'speed' : 'play', card: or }, x));
    const ask = or ? t.grid([btn(t, `${E.worth(g, p, or)} ${L[p.leg].name.toLowerCase()}`, take({}), 'go'), btn(t, `${E.instead(g, p, or)} speed tokens`, take({ take: 'speed' }), 'go')], 'two ask') : free && p.more ? btn(t, 'End turn', Object.assign({ mid: true }, act({ type: 'endTurn' })), 'ask') : null;
    return t.screen([bar(t, [t.token(c.name + ' '), t.token('×' + c.mult, 'times')], raceNo(g)), course(t, g), tray, t.box(say, 'say'), (rob || speeds) && cards.length > 3 ? t.scroll(cards, 'deck loot') : hand(cards), ask], 'race');
  }

  // ---------------- before a race: laying it out (a randomized circuit), and training ----------------
  function layOut(t, g) {
    const o = g.offer, my = g.turn === t.me, order = t.v.order, swapping = t.v.swapping, mult = k => E.raceCard(g, o.cards[k]).mult, called = k => D.races[D.randomLegs[E.raceCard(g, o.cards[k]).kind]].name, rest = k => [0, 1, 2].find(x => x !== order[0] && x !== k);
    const pick = k => (swapping ? act({ type: 'swapCourse', i: k }) : order.length ? act({ type: 'course', order: [order[0], k, rest(k)] }) : { set: { order: [k] } });
    return t.screen([bar(t, 'Lay out the race', raceNo(g)),
      t.box(!my ? g.players[g.turn].name + ' is laying out the race' : swapping ? 'Tap the card to replace' : ['Tap a card for the ', legName(t, order.length)], 'say'),
      t.grid(L.map((l, k) => t.box([t.token(l.name, 'n'), t.token(order[k] === undefined ? '?' : String(mult(order[k]) * R.base[k]), 'big'), t.token(order[k] === undefined ? '' : called(order[k]), 'small')], 'slot g' + k)), 'slots'),
      t.grid(o.cards.map((_, k) => t.card({ band: [t.token(`**${called(k)}**`)], legs: L.map((l, i) => t.box([t.text(l.name, 'small'), t.token(String(mult(k) * R.base[i]), 'n')], { style: { '--c': l.color } })) }, Object.assign({ look: 'mult plain t' + mult(k), key: 'mult-' + k, off: !(my && (swapping || !order.includes(k))) }, pick(k)))), { look: 'hand', style: { '--n': 3 } }),
      my && E.canSwap(g) && !order.length ? btn(t, swapping ? 'Keep all three' : 'All alike: replace one', { mid: true, set: { swapping: !swapping } }) : null]);
  }
  function train(t, g) {
    const p = g.players[t.me], next = E.course(g), sub = `${next.key === 'random' ? 'Next race' : next.name}  ${distances(next)}`;
    if (p.ready) return t.screen([bar(t, 'Ready!', sub), t.box('Waiting for the others to finish training', 'say')]);
    if (p.offer) return t.screen([bar(t, 'Training', sub), t.grid(R.trainTiers.map((n, k) => t.token('Tier ' + n, cls('t' + n, k === p.tier ? 'now' : k < p.tier ? 'did' : ''))), 'steps'), t.box('Keep one', 'say'), t.grid(p.offer.map((u, i) => card(t, u, { act: act({ type: 'keep', i }) })), { look: 'hand', style: { '--n': 3 } })]);
    return t.screen([bar(t, 'Your race deck', sub), t.box(`${p.size} cards in the deck. Tap a card to stash it or bring it back.`, 'say'),
      t.scroll(p.pool.map(u => card(t, u, { act: act({ type: 'stash', card: u }), look: p.stash.includes(u) ? 'stashed' : '' })), 'deck'), btn(t, 'To the start line!', Object.assign({ mid: true }, act({ type: 'ready' })), 'go')]);
  }

  // ---------------- after it: the results, and the end of the circuit ----------------
  const board = (t, g, order, final) => t.col(order.map((i, k) => { const p = g.players[i]; return t.row([t.token(medal(final ? k + 1 : p.place), 'place'), t.art('racer', [2, i, E.cap(g) === i], 'pic'), t.token(p.name, 'name'), final ? null : t.token('+' + p.won, 'won'), t.token(String(p.points), 'points')], 'r' + (i === t.me ? ' me' : '')); }), 'board');
  function results(t, g) {
    const by = g.players.map((_, i) => i).sort((a, b) => g.players[a].place - g.players[b].place), p = g.players[t.me], c = E.course(g), cap = E.cap(g), last = E.isLast(g);
    return t.screen([bar(t, `${c.name} results`, `${raceNo(g)} · points ×${c.mult}`), board(t, g, by), last ? null : t.box(`${g.players[cap].name} ${cap === t.me && p.name === 'You' ? 'wear' : 'wears'} the Leader's Cap in the next race.`, 'say'),
      btn(t, p.ready ? 'Waiting for the others' : last ? 'Final standings' : 'Next race', Object.assign({ off: !!p.ready, mid: true }, act({ type: 'next' })), 'go')]);
  }
  function over(t, g) {
    const o = E.standings(g), w = g.winners[0];
    return t.screen([bar(t, 'Final standings', `${g.cfg.races} ${g.cfg.races === 1 ? 'race' : 'races'}`),
      t.grid([1, 0, 2].filter(k => o[k] !== undefined).map(k => t.box([t.art('racer', [2, o[k], k === 0], 'pic'), t.box([t.text(String(k + 1), 'n'), g.players[o[k]].name], 'block')], 'p' + k)), 'podium'),
      t.title(w === t.me ? 'You win the circuit!' : g.players[w].name + ' wins the circuit', 'winner'), board(t, g, o, true), t.grid([btn(t, 'Play again', { go: { options: options(t) } }, 'go'), btn(t, 'Menu', { do: 'home' })], 'two')]);
  }

  // ---------------- the pop-ups, and the first-time tips ----------------
  const how = t => {
    const c = (n, leg, o) => t.chit(n, Object.assign({ c: L[leg].color, ink: '#fff', note: L[leg].name }, o)), speed = o => t.chit('⚡', Object.assign({ shape: 'round', c: '#ffe600' }, o)), tired = () => t.chit('😓', { shape: 'round', c: '#dfe7ee' }), plain = o => t.chit('', Object.assign({ c: '#fff' }, o));
    return t.howTo({ goal: 'Swim, then bike, then run. The most points after every race wins.', steps: [
      { pic: [t.bunch([c(2, 0, { off: true }), c(5, 0, { ring: true }), c(3, 0, { off: true })], `draw ${R.draw}, play 1`), '→', '🏊'], title: 'Play one card', text: 'Its number is how far you go. The other cards come back later in the race.' },
      { pic: [L[0].icon, '→', L[1].icon, '→', L[2].icon, '→', '🏁'], title: 'One leg at a time', text: 'Finish one before you start the next. Distance left over is lost.' },
      { pic: [Array.from({ length: R.speedCost }, () => speed()), '→', t.chit('⚡', { c: '#ffe600', note: 'Speed' })].flat(), title: 'Speed', text: `Trade ${R.speedCost} tokens for a speed card: look at ${R.speedOffer}, keep one.` },
      { pic: [Array.from({ length: R.fatiguePer }, tired), '→', t.bunch([plain(), '✕'])].flat(), title: 'Fatigue', text: `Every ${R.fatiguePer} tokens, you draw one card fewer. Tap them to rest and lose ${R.restRemoves}.` },
      { pic: ['🥇', '🥈', '🥉', t.chit('× ' + D.races.olympic.mult, { shape: 'pill', c: '#ffe600' })], title: 'Points for your place', text: 'Times the race’s number: longer races are worth more.' },
      { pic: [1, 2, 3, 4].filter(k => R.trainTiers.includes(k)).map(k => t.chit(k, { c: '#dff1fb', note: 'Tier' })), title: 'Train between races', text: 'Keep one new card of each tier. Stash what you don’t want in your deck.' },
    ], more: `- **Your turn:** you draw ${R.draw} cards. Tap one to play it. It moves you by its number for the leg you are on. The other cards are discarded and shuffled back in when your deck runs out. Played cards are gone for the race.
- **Legs:** finish one before you start the next. Distance left over is lost.
- **Speed:** tap ${R.speedCost} speed tokens to draw ${R.speedOffer} speed cards and keep one. Play it on any turn instead of a deck card.
- **Fatigue:** every ${R.fatiguePer} tokens, you draw one card fewer. Tap your fatigue to rest: lose ${R.restRemoves} instead of playing a card.
- **End of a race:** when all but one have finished, or nobody has a card left to play. Then whoever got furthest places higher.
- **Points:** last place gets ${R.lastPlacePoints}, second to last 2, and so on, times the race's number (${Object.entries(D.races).filter(([k, r]) => r.dist || TRIATHLON_CARDS.distances[k]).map(([, r]) => r.name + ' ×' + r.mult).join(', ')}). The points leader wears the neon Leader's Cap.
- **Training:** keep one of ${R.trainOffer} cards from each of tiers ${R.trainTiers[0]} to ${R.trainTiers[R.trainTiers.length - 1]}, then stash any cards you don't want in your race deck.
- **Turn order:** random in the first race; after that, last in the standings goes first.
- **Randomized circuits:** a Sprint first. Then, before each training, whoever came last draws three race cards, each a Sprint, an Olympic or an Ironman, and picks a leg for each: a short swim and a long bike, say. All three Sprints or all three Ironmans: they may replace one. The race's number is the average of its three legs.
- **Between races** speed, fatigue and speed cards are cleared.` });
  };
  const sheets = { how: t => ({ kids: [how(t), btn(t, 'Got it', { close: true }, 'go')] }) };
  const menu = t => t.menu(['settings', 'engine', btn(t, 'Main menu', { do: 'home' }), btn(t, 'Back to the race', { close: true }, 'go')], 'btn');
  function tip(t) {
    const g = t.view.g, p = g.players[t.me], racing = g.phase === 'race', training = g.phase === 'train', q = (key, now, title, text) => (now ? { key, title, text } : null);
    return !settings(t).teach ? null : [
      q('first', racing && p.hand.length > 0, 'Your turn', 'Tap a card to play it. The big number is how far it takes you on this leg.'),
      q('speed', racing && E.canBuy(g, p), 'Speed', `You have ${R.speedCost} speed tokens. Tap them to draw ${R.speedOffer} speed cards and keep one.`),
      q('fatigue', racing && p.fatigue >= R.fatiguePer, 'Fatigue', `With ${R.fatiguePer} fatigue you draw one card fewer. Tap your fatigue to rest instead of playing.`),
      q('train', training && !!p.offer, 'Training', 'Keep one card of each tier. They stay in your deck for the whole circuit.'),
      q('deck', training && !p.offer && !p.ready, 'Your race deck', 'A small deck brings your best cards back sooner, but you need enough cards to finish.')];
  }

  const START = { aim: null, or: null, rob: null, speeds: false, order: [], swapping: false };          // what the screen is in the middle of
  return {
    who: { bot: true, online: true },
    versus: { now: true, start },          // (Play online: a friend takes a seat, in the game as it is set up)
    buttons: { main: ['go'], pieces: { tok: 'the tokens on a player’s board', held: 'the speed cards a player holds' } },
    css: typeof TriathlonTheme === 'string' ? TriathlonTheme : '', art: { racer, sunset }, front, sheets, menu, tip, tipNote: 'Tap to close',
    screen: t => ({ course: layOut, train, race, results, over })[t.view.g.phase](t, t.view.g),
    vars: () => Object.assign({ page: 'home' }, START), camera: { places: { home: { x: 0, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page || 'home' : null) }, fresh: t => Object.assign(t.v, START), after: t => Object.assign(t.v, START), errors: () => '',
    won: t => { const g = t.view.g; return g.phase !== 'over' ? null : { key: 'over', lost: !g.winners.includes(t.me), words: 'You win!', note: 'Champion of the circuit' }; },
    tips: false, settings: [],
    resets: [{ id: 'game' }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'The rivals, level and circuit on the main menu', keys: ['look-settings'] }],
  };
})();
