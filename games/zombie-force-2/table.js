/* =====================================================================
   Zombie Force 2: its table, laid out from the engine's parts (engine/scene.js). Sizes and colours: theme.js.
   The table is laid as it is played (Patrick, December 29, 2026: "the way that they're arranged is really important to the game"): everybody's base is a corner, you at the bottom,
   and between two neighbours run two tracks side by side, a red and a black one, each the way for one of them to the other. All the bridges together make a triangle, or a square.
   Tap a card in your hand to choose it: what it can do now stands under the hand, and the track it goes to lights up (a tap there does the same).
   ===================================================================== */
const ZombieTable = (() => {
  const D = GAME_DATA, E = ZombieRules, at = (n, i) => n + '@' + i, SYM = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' }, { Rivals } = ZombieBots;
  const cls = (...a) => a.filter(Boolean).join(' '), items = (v, z) => (v.zones[z] || { items: [] }).items, seen = p => typeof p === 'string' && p[0] !== '?', you = n => n === 'You', whose = n => (you(n) ? 'your' : n + '’s'), big = x => x[0].toUpperCase() + x.slice(1);
  const called = p => ({ 1: 'Ace', 11: 'Jack' }[E.rank(p)] || E.rank(p));
  const chosen = t => { const v = t.view; return v.phase === 'play' && t.v.pick && items(v, at('hand', t.me)).includes(t.v.pick) ? t.v.pick : null; };
  const px = n => Math.round(n * 10) / 10 + 'px', card = (t, p, look, o) => t.playing(p, Object.assign({ face: 'big', look }, o)), back = (t, c, look, o) => t.playing('?', Object.assign({ back: ZombiePieces.BACKS[c], look: cls(c, look) }, o));

  // ---------------- where everything lies (engine/scene-cards.js: TL.scene.ring) ----------------
  function plan(t, seats, me) {
    const low = t.H < 500 && t.W > t.H, wide = !low && t.W > t.H && t.W >= 700, phone = low || t.W < 560, W = low ? t.W - 326 : wide ? t.W - 392 : t.W - 24, H = low ? t.H - 18 : wide ? t.H - 86 : t.H - (phone ? 312 : 336), pile = phone ? 52 : 84;          // (low: a phone on its side, everything but the table in a column beside it)
    const P = TL.scene.ring({ W, H, seats, me, base: [seats === 2 ? Math.min(W, low ? 400 : phone ? 330 : 600) : phone ? 96 : 176, low ? 78 : phone ? 96 : 134], lanes: { red: -1, black: 1 }, slots: 5, max: phone ? 56 : 84, end: phone ? 11 : 20, gap: phone ? 4 : 8, middle: [pile * 2 + (phone ? 12 : 24), pile * 1.4 + (phone ? 32 : 34)] });
    return Object.assign(P, { pile: Math.min(pile, (P.middle[2] - (phone ? 12 : 24)) / 2) });
  }
  // what the others did since your last turn (while somebody else is on turn, what the last one did)
  const news = t => { const v = t.view, d = (v.did || []).filter(x => x.what !== 'exchange'); return t.mine.includes(v.turn) ? d.filter(x => x.seat !== t.me) : d.slice(-1); };
  // ---------------- a base, and the two tracks that lead into it ----------------
  // Nothing on the table says which card finishes a bridge (Patrick, December 31, 2026: "I want the player to have to see that for themselves"): every card is just built, and an Ace may always
  // be tried where it would go; when it doesn't finish anything there, the answer comes after the tap.
  const tries = (t, p) => { const v = t.view; if (!E.isAce(p) || E.site(v, t.me, p)) return null; const c = [E.colour(p), E.other(E.colour(p))].find(c => E.active(v, t.me, c) !== null); return c ? { colour: c, base: E.active(v, t.me, c) } : null; };
  const noBridge = t => t.toast('No bridge there with this Ace');
  // a card may also be dragged onto a track, anywhere on it
  function moves(t) {
    const v = t.view; if (v.phase !== 'play' || !t.mine.includes(v.turn)) return []; const to = (move, card, w) => ({ move, args: { card }, ui: { drag: card, to: `track-${w.colour}-${w.base}` } });
    return items(v, at('hand', t.me)).filter(seen).flatMap(p => { const b = E.site(v, t.me, p) || tries(t, p), j = E.jackHits(v, t.me, p); return [b && to('build', p, b), E.match(v, t.me, p) && to('defend', p, { colour: E.colour(p), base: t.me }), j && to('jack', p, j)].filter(Boolean); });
  }
  const drag = { hold: true, glide: true, lift(t, p) { t.v.pick = p; }, drop(t, p, move) { if (move && move.move === 'build' && !E.site(t.view, t.me, p)) { noBridge(t); return false; } } };
  // where the chosen card would go: { base, colour, tap } (or run: an Ace that doesn't fit)
  function goes(t) {
    const v = t.view, p = chosen(t), c = p && E.colour(p); if (!p) return []; const b = E.site(v, t.me, p), j = E.jackHits(v, t.me, p), a = tries(t, p);
    return [b && { base: b.base, colour: b.colour, tap: 'build-' + p }, a && Object.assign({ run: noBridge }, a), E.match(v, t.me, p) && { base: t.me, colour: c, tap: 'defend-' + p }, j && { base: j.base, colour: j.colour, tap: 'jack-' + p }].filter(Boolean);
  }
  function track(t, P, base, c) {
    const v = t.view, B = v.bridges[c][base], K = P.lane(c, base), here = items(v, at(c, base)), go = goes(t).find(g => g.base === base && g.colour === c), who = B ? [] : E.builders(v, c, base), mine = who.includes(t.me) && !v.out.includes(t.me), did = news(t).filter(d => d.colour === c && d.base === base), num = p => (E.isAce(p) && B ? B.ace : E.rank(p));
    const strip = t.box([t.row(who.map(i => t.token('', { look: 'dot', style: { '--c': D.colours[i][1] } })), 'who'), t.text('›', 'tip')], Object.assign({ look: cls('track', c, B ? 'built' : '', mine ? 'mine' : '', go ? 'go' : '', did.length ? 'just' : ''), key: `track-${c}-${base}`, target: `track-${c}-${base}`,
      label: `The ${c} ${B ? 'bridge' : 'Worksite'} from ${t.names[K.from]} to ${t.names[base]}`, style: { left: px(K.mid[0] - K.length / 2), top: px(K.mid[1] - K.thick / 2), width: px(K.length), height: px(K.thick), transform: `rotate(${Math.round(K.turn * 10) / 10}deg)` } }, go ? (go.run ? { run: go.run } : { tap: go.tap }) : {}));
    // a Worksite shows the cards that were played and nothing else, in order, the lowest beside the player whose it is: neighbours touch, one missing number leaves a gap of one card, more a gap of
    // two (Patrick, December 31, 2026). The cards that came since your last turn have a gold edge. A bridge is its straight, from one base to the other
    const fresh = p => !B && did.some(d => d.card === p), row = here.slice().sort((a, b) => num(a) - num(b));
    return [strip, t.spread(row.map(p => card(t, p, cls('on', fresh(p) ? 'new' : ''))), Object.assign({ line: K.line, card: K.card, key: `cards-${c}-${base}` }, B ? {} : { steps: TL.scene.gaps(row.map(num)) }))];
  }
  function base(t, P, i) {
    const v = t.view, out = v.out.includes(i), n = E.taken(v, i), turn = v.turn === i && ['draw', 'play'].includes(v.phase), [x, y] = P.at(i), own = i === t.me, side = E.COLOURS.slice().sort((a, b) => P.lane(a, i).mid[0] - P.lane(b, i).mid[0]);          // (each Leader on the side its enemy comes from)
    const lead = c => { const p = items(v, at('leaders', i)).find(p => E.colour(p) === c); return p ? card(t, p, 'leader') : t.box(t.text('taken', 'gone'), 'leader empty'); };
    return t.col([t.face(i, 'who-is'), t.text(`**${own && you(t.names[i]) ? 'You' : t.names[i]}**${out ? ' · out' : ''}`, 'name'), t.row([lead(side[0]), t.col([t.text('★'.repeat(v.wins[i]) + '☆'.repeat(Math.max(0, E.need(v) - v.wins[i])), 'stars'), t.text(`**${n}**`, 'got'), t.text('captured', 'cap')], 'mid'), lead(side[1])], 'leaders')],
      Object.assign({ look: cls('base', turn ? 'turn' : '', out ? 'out' : '', own ? 'own' : ''), key: 'base-' + i, style: { '--c': D.colours[i][1], left: px(x - P.base[0] / 2), top: px(y - P.base[1] / 2), width: px(P.base[0]), height: px(P.base[1]) } }, t.opponent(i) ? { open: 'rival', arg: i } : {}));          // (a touch on a computer player's base: the card about them)
  }

  // the two decks lie in the middle, between everybody; tap one to draw from it (Patrick, December 31, 2026). The ones you may draw from now have a gold edge
  function decks(t, P) {
    const v = t.view, deck = c => t.button('', { look: cls('deck', c), tap: 'draw-' + c, label: `Draw a ${c} card`, key: 'deck-' + c, kids: [back(t, c, 'pile', { key: c + '-deck', piece: c + '-deck' }), t.text(String(items(v, c + '-deck').length), 'left')] });
    return t.row([deck('black'), deck('red')], { look: 'decks', key: 'decks', style: { left: px(P.middle[0]), top: px(P.middle[1]), '--card': px(P.pile) } });
  }
  // ---------------- your hand and what the chosen card can do ----------------
  function told(t) {
    const all = t.view.did || [], L = t.view.last && t.view.last.what === 'draw' && all.length ? all[all.length - 1] : t.view.last; if (!L) return ' ';          // (a card drawn is no news while there is something to tell)
     const n = t.names[L.seat], y = you(n), v = (a, b) => `${n} ${y ? a : b}`;
    return { draw: () => v('drew', 'drew') + ` a ${L.colour} card`, build: () => v('added', 'added') + ` a ${L.colour} ${called(L.card)} on the way to ${whose(t.names[L.base])} base`, defend: () => v('used', 'used') + ` a ${L.colour} ${called(L.card)} to knock the same card off the way to ${y ? 'your' : 'their'} base`,
      jack: () => v('cleared', 'cleared') + ` the ${L.colour} Worksite into ${L.base === L.seat && !y ? 'their' : whose(t.names[L.base])} base with a Jack`, exchange: () => v('exchanged', 'exchanged') + ` the ${L.colour && E.colour(L.card)} ${called(L.card)} for a ${L.colour} card`, discard: () => v('discarded', 'discarded') + ` the ${E.colour(L.card)} ${called(L.card)}`,
      bridge: () => v('built', 'built') + ` a bridge and captured ${whose(t.names[L.base])} ${L.colour} leader${L.gone ? `. ${big(t.names[L.base])} ${you(t.names[L.base]) ? 'are' : 'is'} out!` : ''}` }[L.what]();
  }
  function deeds(t) {
    const v = t.view, p = chosen(t); if (!p) return t.row([], 'deeds'); const m = E.match(v, t.me, p), j = E.jackHits(v, t.me, p), why = E.exchangeable(v, t.me, p), b = E.site(v, t.me, p) || tries(t, p);
    return t.row([
      b ? t.button('Build', Object.assign(E.site(v, t.me, p) ? { tap: 'build-' + p } : { run: noBridge }, { look: 'go', note: `to ${whose(t.names[b.base])} base` })) : null,
      m ? t.button('Defend', { look: b ? '' : 'go', tap: 'defend-' + p, note: `remove their ${called(p)}` }) : null,
      j ? t.button('Clear Worksite', { look: 'go', tap: 'jack-' + p, note: `into ${whose(t.names[j.base])} base` }) : null,
      why ? E.COLOURS.map(c => t.button('Exchange', { look: 'x' + c, tap: `exchange-${p}-${c}`, note: `for a ${c} card` })) : null,
      t.button('Discard', { tap: 'discard-' + p, confirm: 'Tap again' }),
    ], 'deeds');
  }
  // where a Jack would work, when there is nothing there
  const idle = (t, p) => { const c = E.colour(p), b = E.jackAt(t.view, t.me, c); return b === null ? 'There is no Worksite left for this Jack.' : `This Jack clears the ${c} Worksite into ${whose(t.names[b])} base, but it is empty.`; };
  function hint(t) {
    const v = t.view, mine = t.mine.includes(v.turn), p = chosen(t); if (!mine) return told(t);
    if (v.phase === 'draw') return (v.last && !t.mine.includes(v.last.seat) ? told(t) + '. ' : '') + 'Tap a deck to draw.';
    if (!p) return 'Tap a card to play it.'; if (E.isAce(p)) return 'An Ace can only finish a bridge.'; if (E.site(v, t.me, p) || E.match(v, t.me, p) || E.jackHits(v, t.me, p)) return ' ';
    return E.isJack(p) ? idle(t, p) : E.active(v, t.me, E.colour(p)) === null ? 'Every enemy leader of this colour is gone.' : 'This number is in your Worksite already.';
  }
  function hand(t) {
    const v = t.view, held = items(v, at('hand', t.me)).filter(seen).slice().sort((a, b) => (E.colour(a) === 'red' ? 1 : 0) - (E.colour(b) === 'red' ? 1 : 0) || E.rank(a) - E.rank(b)), can = v.phase === 'play' && t.mine.includes(v.turn);
    return t.col([t.text(hint(t), 'hint'), t.row(held.map(p => card(t, p, cls('held', can ? 'can' : '', chosen(t) === p ? 'sel' : ''), can ? { run: () => { t.v.pick = t.v.pick === p ? null : p; } } : {})), 'cards'), deeds(t)], 'dock');
  }
  // the end of a match: who captured whom, card by card (Patrick, December 29, 2026)
  function podium(t) {
    const v = t.view, party = v.phase === 'over' && t.mine.includes(v.places[0]), got = i => E.COLOURS.flatMap(c => Object.entries(v.bridges[c]).filter(([, B]) => B.by === i && B.leader).map(([base, B]) => t.col([card(t, B.leader, 'prize', { piece: undefined, key: 'prize-' + B.leader }), t.text(t.names[base], { look: 'whose', style: { '--c': D.colours[base][1] } })], 'prizebox')));
    return t.box([t.podium(v.places.map((i, k) => ({ name: t.names[i], note: `**${'★'.repeat(v.wins[i])}${'☆'.repeat(Math.max(0, E.need(v) - v.wins[i]))}**`, colour: D.colours[i][1], win: !k, kids: got(i), none: 'Captured nobody' })), { wait: party ? 3600 : 1500 })], { look: 'ending', key: 'ending-' + v.match, style: { '--wait': (party ? 3300 : 1200) + 'ms' } });
  }
  function screen(t) {
    const v = t.view, me = t.me < 0 ? 0 : t.me, P = plan(t, v.seats, me), all = [...Array(v.seats).keys()], mine = t.mine.includes(v.turn), done = v.phase === 'scored' || v.phase === 'over', name = t.names[v.turn], first = done && v.places[0];
    const on = v.phase === 'over' && D.campaign[v.camp] && t.onward(D.campaign, v.camp, { won: first === t.me, go: against });
    return t.screen([
      t.bar([t.menuButton('menu'), t.title(done ? 'The match is over' : mine ? (you(name) ? 'Your turn' : name + '’s turn') : name + ' is thinking…', { look: 'say', note: E.need(v) === 1 ? 'One match' : `Match ${v.match} · first to ${E.need(v)}` }), t.button('Discards', { look: 'heap', open: 'heap' })]),
      t.box([all.flatMap(i => E.COLOURS.flatMap(c => track(t, P, i, c))), all.map(i => base(t, P, i)), done ? null : decks(t, P), done ? podium(t) : null], { look: 'field n' + v.seats, style: { width: px(P.W), height: px(P.H) } }),
      done ? t.col([t.title(on && on.title ? on.title : you(t.names[first]) ? (v.phase === 'over' ? 'You win!' : 'You win the match!') : t.names[first] + ' wins the match!', 'won'),
        v.phase === 'over' ? t.row(on ? on.buttons : [t.button('Play again', { look: 'go', go: custom(t) }), t.button('Main menu', { do: 'home' })], 'deeds') : t.row([t.button('Next match', { look: 'go', tap: 'next' })], 'deeds')], 'dock') : hand(t),
    ], { look: 'play' });
  }

  // ---------------- the main menu ----------------
  function choices(t) { const k = t.keep('choices', {}) || {}; return { n: [2, 3, 4].includes(k.n) ? k.n : 3, who: k.who === 'here' ? 'here' : 'bots', level: Rivals.level(k.level) }; }
  function custom(t, online) { const c = choices(t), here = c.who === 'here' && !online, names = Rivals.names(c.level, c.n - 1); return { players: Array.from({ length: c.n }, (_, i) => (here ? { kind: 'human', name: 'Player ' + (i + 1) } : i ? { kind: 'bot', level: c.level, name: names[i - 1] } : { kind: 'human', name: 'You' })) }; }
  const against = L => TL.campaign.start(L);
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ line: 'Beat one to meet the next.', done: 'You have beaten them all. Every base is yours.', start: l => against(D.campaign[l.index]),
      art: l => t.art('ghoul', [D.campaign[l.index].who[0]]), note: l => { const L = D.campaign[l.index], n = L.who.length; return `${n} rival${n > 1 ? 's' : ''} · ${L.wins === 1 ? 'one match' : 'first to ' + L.wins}`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    return t.screen([
      t.library('back'), t.box([t.art('invasion', [], 'invasion'), t.title('ZOMBIE FORCE **2**', { look: 'logo', note: D.subtitle })], 'scene'), t.text(D.tagline, 'tagline'),
      t.col(t.openers({ note: '2 to 4 players, any level, online' }).concat(t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two')), 'stack'), t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  function setUp(t) {
    const c = choices(t), put = x => ({ run: () => t.save('choices', Object.assign({}, c, x)) });
    return t.paged([t.head('Custom game'), t.setUp({
      asks: [
        { ask: 'Who do you play?', kids: [t.pick(c.who, [['bots', 'The computer'], ['here', 'Pass and Play']], who => put({ who })), c.who === 'bots' ? t.levelPick(c.level, level => put({ level })) : null] },
        { ask: 'How many players?', kids: t.pick(c.n, [2, 3, 4].map(n => [n, n === 3 ? '3' : String(n), n === 3 ? { note: 'The best number' } : undefined]), n => put({ n })) },
      ],
      play: custom(t), online: true,
    })], 'custom');
  }

  // ---------------- the pop-ups ----------------
  function how(t, n) {
    const c = (v, suit = '♥', o) => t.chit(v, Object.assign({ note: suit, ink: suit === '♥' || suit === '♦' ? '#c4232f' : '#17141f', c: '#fff8ea' }, o)), deck = (c, o) => t.chit('🧟', Object.assign({ c }, o)), len = D.straight[n], from = [4, 5, 6, 7, 8].slice(0, len), small = { shape: 'tile' };
    return t.howTo({ goal: 'Build bridges into the other bases and capture their leaders before they capture yours.', steps: [
      { pic: [t.bunch([deck('#b3283a'), deck('#2a2e36')], 'draw one'), '→', t.bunch([c(6), c(9, '♠')], 'always two')], title: 'Draw, then play', text: 'Tap the red or the black deck. Then play or discard a card: you end with two.' },
      { pic: [t.bunch([c(7, '♠', small)], '← black'), t.chit('You', { shape: 'round', c: '#8fc46a' }), t.bunch([c(7, '♥', small)], 'red →')], title: 'Build both ways', text: 'Red cards go to the right, black ones to the left.' },
      { pic: from.map((v, i) => c(v, i % 2 ? '♦' : '♥', small)).concat('→', '👑'), title: `A bridge: ${len} in a row`, text: 'It captures the leader of that colour. Then you build on to the next base.' },
      { pic: [c(6, '♠', { off: true }), '→', c(6, '♠'), '✕'], title: 'Defend', text: 'Throw away the same number and colour to knock it out of a bridge into your base.' },
      { pic: [t.bunch([c('A')], 'any number'), t.bunch([c('J', '♣')], 'clears')], title: 'Aces and Jacks', text: 'An Ace completes a bridge. A Jack clears the one into your base.' },
      { pic: ['👑', '👑', '👑', '→', '🏆'], title: 'The most leaders win', text: `A match ends when one player is left. First to win ${D.wins} matches.` },
    ], more: `- **Your turn**: tap the red or the black deck in the middle to draw a card, then play or discard one. You always end with two cards.
- **Build**: put a card (2 to 10) in your Worksite of its colour. Red goes to the right, black to the left.
- **A bridge** is a straight of ${D.straight[n]} cards with ${n} players (${[2, 3, 4].map(k => `${D.straight[k]} with ${k}`).join(', ')}). It captures the leader of that colour, and your Worksite moves on to the next base. The player there builds on it too: whoever finishes it first gets the leader.
- **Defend**: throw a card away to remove the same number and colour from a Worksite into your own base.
- **Ace**: any number, but only to complete a bridge. If you have no Worksite of its colour left, use it on the other one.
- **Jack**: clears the Worksite of its colour into your base. If a bridge stands there already, it clears the one on the other side of it.
- **Exchange**: before you play, you may swap a card for a new one of either colour, as often as you like, if it is an Ace or a Jack, if its number is in your Worksite already, or if every enemy leader of its colour is gone.
- **Out**: whoever has lost both leaders is out. Their bridges stay.
- **The match** ends when one player is left. The most captured leaders win, even if you are out. If it is a tie, whoever survived longest wins.
- **The game**: the first to win ${D.wins} matches. In the campaign some games are shorter.
# Tips
- There are two of each number in each colour. Keep track of them.
- 5 to 7 fit the most straights. 2 and 10 fit only one.
- Two of the same card in your hand? Play one soon, and exchange the other on your next turn.` });
  }
  function heap(t) {
    const v = t.view, of = c => items(v, c + '-discard').slice().sort((a, b) => E.rank(a) - E.rank(b));
    return { kids: [t.title('Discards'), ...E.COLOURS.map(c => t.col([t.text(`**${big(c)}**`), t.row(of(c).length ? of(c).map(p => card(t, p, 'mini', { piece: undefined, key: 'heap-' + p })) : [t.text('None yet')], 'heaprow')], 'heapcol')), t.button('Close', { look: 'go', close: true })] };
  }
  const sheets = { how: t => ({ kids: [how(t, t.view && t.view.seats ? t.view.seats : choices(t).n), t.button('Got it', { look: 'go', close: true })] }), heap };
  const menu = t => t.menu([t.button('How to play', { open: 'how' }), t.button('New game', { do: 'again', confirm: 'Tap again to leave this game' }), 'settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the game', { look: 'go', close: true })]);

  // ---------------- the drawings ----------------
  const zombie = (x, y, s, shirt, skin = '#8fc46a') => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#131a14" stroke-width="2.5" stroke-linejoin="round"><path d="M-15 0L-13 -30H13L15 0Z" fill="#3c4558"/><path d="M-17 -26L-15 -62H15L17 -26L9 -30L3 -24L-5 -30Z" fill="${shirt}"/><path d="M-13 -58L-40 -66L-42 -58L-14 -46ZM13 -58L44 -70L46 -61L15 -46Z" fill="${skin}"/><path d="M-15 -66Q-17 -96 1 -96Q18 -95 15 -66Q0 -58 -15 -66Z" fill="${skin}"/><circle cx="-6" cy="-80" r="5" fill="#fff"/><circle cx="7" cy="-81" r="6.500" fill="#fff"/><circle cx="-5" cy="-79" r="1.500"/><circle cx="8" cy="-80" r="1.800"/><path d="M-7 -69H8M-3 -72V-66M3 -72V-66" fill="none"/></g>`;
  // a rival's head: one drawing, with what they wear (data.js, people); mood: how it goes for them
  function ghoul(name, mood = '') {
    const p = D.people[name] || D.people.Rex, line = 'stroke="#131a14" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
    const wears = { plaster: '<path d="M24 30L42 20L46 27L28 37Z" fill="#f1dcc0"/><path d="M32 24L38 34" fill="none" stroke-width="2.5"/>', hat: '<path d="M14 30Q16 2 50 2Q84 2 86 30Z" fill="#f2c32e"/><path d="M6 30H94V37H6Z" fill="#f2c32e"/>', bolts: '<path d="M2 50H14V62H2ZM86 50H98V62H86Z" fill="#c3cbd6"/><path d="M52 2L42 18H51L46 30L61 13H52Z" fill="#ffd45e"/>',
      bow: '<path d="M50 14L24 2V26ZM50 14L76 2V26Z" fill="#f06aa8"/><circle cx="50" cy="14" r="6" fill="#f06aa8"/>', cap: '<path d="M12 24Q50 -12 88 24L82 34H18Z" fill="#4c5a36"/><path d="M18 34H82Q70 44 50 44T18 34Z" fill="#1d2417"/><path d="M50 10L53 18H61L55 23L57 31L50 26L43 31L45 23L39 18H47Z" fill="#ffd45e" stroke-width="2"/>' }[p.wears];
    const glasses = p.wears === 'glasses' ? '<g fill="none" stroke="#131a14" stroke-width="4"><circle cx="35" cy="48" r="15"/><circle cx="66" cy="48" r="16"/><path d="M4 44L20 46M82 46L96 42M50 47H51"/><path d="M20 28L42 24M58 24L80 28" stroke-width="6"/></g>' : '';
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><g ${line}><path d="M14 100Q16 82 34 80H66Q84 82 86 100Z" fill="${p.shirt}"/><path d="M14 46Q12 14 50 14T86 46Q88 84 50 86T14 46Z" fill="${p.skin}"/><circle cx="35" cy="48" r="12" fill="#fff"/><circle cx="66" cy="47" r="14" fill="#fff"/>${wears || ''}</g>${glasses}
      <g fill="#131a14"><circle cx="${mood === 'smug' ? 38 : 36}" cy="${mood === 'worried' ? 45 : 50}" r="4"/><circle cx="${mood === 'smug' ? 69 : 66}" cy="${mood === 'worried' ? 43 : 49}" r="4.5"/></g>
      <path d="${{ happy: 'M30 66Q50 84 70 66Z', smug: 'M34 72Q56 78 68 64', worried: 'M32 76Q41 66 50 73T68 73' }[mood] || 'M32 71H68M40 66V76M50 66V76M60 66V76'}" fill="${mood === 'happy' ? '#3a1616' : 'none'}" ${line}/></svg>`;
  }
  // zombies come over a bridge towards a base at night
  const invasion = () => `<svg viewBox="0 0 620 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="zfSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12201c"/><stop offset="1" stop-color="#5d8a3a"/></linearGradient></defs><rect width="620" height="330" fill="url(#zfSky)"/><circle cx="500" cy="122" r="44" fill="#e9f5c4"/>
    <path d="M0 330V214L40 196V170H64V196H100V160H128V214L176 236V330ZM620 330V206L584 196V166H556V200H520V176H492V214L446 236V330Z" fill="#0c1512"/><g fill="#ffcf4a"><path d="M44 206h12v14h-12zM108 176h10v14h-10zM562 182h12v14h-12zM500 192h10v14h-10z"/></g>
    <path d="M150 254Q310 214 470 254V276Q310 238 150 276Z" fill="#7a5533" stroke="#131a14" stroke-width="4"/>${Array.from({ length: 13 }, (_, i) => { const x = 164 + i * 24.300, y = 234 + Math.pow((x - 310) / 160, 2) * 20; return `<path d="M${x} ${y}V${y + 22}" stroke="#131a14" stroke-width="3"/>`; }).join('')}
    ${zombie(212, 252, .92, '#b3202f')}${zombie(302, 242, 1.050, '#4f7fb8', '#a3cf74')}${zombie(398, 250, .92, '#c98a2e')}<path d="M0 330V306Q90 292 170 312T360 306T620 300V330Z" fill="#0a100e"/></svg>`;

  return {
    versus: { now: true, start: t => custom(t, true) }, vars: { page: 'home' },
    css: typeof ZombieTheme === 'string' ? ZombieTheme : '', art: { invasion, ghoul }, front, screen, moves, drag, sheets, menu, motion: { ms: 480 },
    rivals: { art: (t, who) => t.art('ghoul', [who.name, who.mood]), moods: true },          // (a zombie's face, which shows how they feel)
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    won(t) { const v = t.view, w = v.places && v.places[0]; if (!v.places) return null; const over = v.phase === 'over', n = t.names[w]; return { key: `won-${v.match}`, lost: !t.mine.includes(w), small: !over, sound: !over && !t.mine.includes(w) ? 'cage' : undefined, words: over && D.campaign[v.camp] && you(n) ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : you(n) ? 'You win!' : n + ' wins!', note: over ? (E.need(v) === 1 ? 'One match, and that was it' : `${E.need(v)} matches won`) : `Match ${v.match}` }; },
    settings: ['sound'], resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'choices', note: 'The players and the level of a custom game', keys: ['look-choices'] }],
  };
})();
