/* =====================================================================
   Shadow Academy: its table, laid out from the engine's parts (engine/scene.js). What stands where on the table, in the main menu and in
   the pop-ups; how a card looks; and what a touch on each does. The sizes and colours are in theme.js.
   A tap on a card shows it large with what you can do with it now; a second tap on the same card does the first of these. Everything a
   card can do by a tap it also does by dragging it there.
   ===================================================================== */
const ShadowAcademyTable = (() => {
  const D = GAME_DATA, R = D.rules, E = ShadowRules, at = TL.zones.at, EL = D.elements;
  const LEVELS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['friend', 'A friend']];
  const items = (v, zone) => (v.zones[zone] || { items: [] }).items, marks = (v, p, k) => ((v.marks || {})[p] || {})[k] || 0;
  const name = p => E.card(p).name, big = c => c.kind === 'creature', stamina = v => v.set.pay === 'stamina';
  const who = (t, seat) => (seat === t.me ? 'You' : t.names[seat] || 'Rival'), does = (t, seat, you, they) => who(t, seat) + ' ' + (seat === t.me ? you : they), whose = (t, seat) => (seat === t.me ? 'your' : (t.names[seat] || 'your rival') + '\u2019s');

  // ---------------- the drawing on the main menu: a school at night, and what waits in its shadow ----------------
  const cover = () => `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sa-sky" x2="0" y2="1"><stop offset="0" stop-color="#1b1036"/><stop offset=".6" stop-color="#5a2a86"/><stop offset="1" stop-color="#e0793f"/></linearGradient><radialGradient id="sa-moon"><stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#f1c65a"/></radialGradient></defs>
<rect width="600" height="300" fill="url(#sa-sky)"/>${[[60, 40], [130, 90], [210, 30], [470, 34], [540, 96], [566, 30], [96, 140], [505, 150], [250, 74]].map(([x, y]) => `<path d="M${x} ${y - 6}l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#fff" opacity=".8"/>`).join('')}
<circle cx="380" cy="92" r="58" fill="url(#sa-moon)"/><path d="M0 240L70 190 130 226 200 176 280 232 380 190 470 236 540 196 600 230V300H0Z" fill="#2a1450"/>
<path d="M210 262V170l14-26 14 26v-34l20-44 20 44v18h36v-18l20-44 20 44v34l14-26 14 26v92Z" fill="#140a28"/>${[[224, 186], [258, 150], [334, 150], [368, 186], [284, 196], [308, 196]].map(([x, y]) => `<path d="M${x - 5} ${y + 16}v-12a5 6 0 0 1 10 0v12z" fill="#ffcf5c"/>`).join('')}
<path d="M0 300V268Q60 236 96 262Q104 214 128 236L138 212L152 238Q184 238 190 268Q250 256 300 276Q360 256 418 268Q420 226 452 224L460 200L476 222L494 204L500 230Q530 240 532 266Q572 252 600 270V300Z" fill="#090412"/>
<g fill="#7fe8ff"><path d="M128 250l12 4-12 5z"/><path d="M160 250l-12 4 12 5z"/></g><g fill="#ff6a5c"><path d="M460 238l12 4-12 5z"/><path d="M492 238l-12 4 12 5z"/></g></svg>`;

  // ---------------- how a card looks ----------------
  const tint = c => (big(c) ? EL[c.element].colour : c.kind === 'spell' ? '#7a52d8' : '#c9962c');
  const legal = (t, test) => (t.frame && t.view.turn === t.me ? t.frame.moves || [] : []).filter(test);
  // what can be done with a card now, the likeliest first: { text, move }, or { text, aim } for a spell that needs a card to work on
  function deeds(t, p) {
    const v = t.view, c = E.card(p), L = legal(t, m => m.args && (m.args.card === p || (p.startsWith('pile:') && m.args.pile === p.slice(5))));
    if (!L.length) return [];
    const puts = L.filter(m => m.move === 'put').sort((a, b) => b.args.n - a.args.n), out = puts.map(m => ({ text: `Put ${m.args.n} ✨`, note: m.args.n >= E.needs(v, p) ? (big(c) ? 'It joins your side' : 'It goes to your deck') : `${E.needs(v, p) - m.args.n} more to go`, move: m }));
    for (const m of L) if (m.move === 'swap') out.push({ text: 'Switch in', note: 'It attacks next turn', move: m }); else if (m.move === 'send') out.push({ text: 'Send out', note: 'It can attack now', move: m }); else if (m.move === 'shield') out.push({ text: 'Hide it', note: 'As a shield', move: m });
      else if (m.move === 'play' && !m.args.target) out.push({ text: 'Play it', note: 'Free, to your side', move: m });
    for (const m of L) if (m.move === 'buy') out.push({ text: `Recruit for ${c.cost} ✨`, note: 'It joins your side', move: m }); else if (m.move === 'trim') out.push({ text: 'Remove it', note: 'From your deck, for good', move: m });
    if (L.some(m => m.move === 'play' && m.args.target)) out.push({ text: 'Use it', note: 'Then tap a card', aim: p });
    return out;
  }
  const aims = t => (t.v.aim ? legal(t, m => m.move === 'play' && m.args.card === t.v.aim && m.args.target) : []);
  // a tap on a card: choose it; on the chosen one, do the first thing it can do
  function touch(t, p) {
    const hit = aims(t).find(m => m.args.target === p); if (hit) { t.v.aim = t.v.sel = null; t.play(hit); return; }
    const L = deeds(t, p); t.v.aim = null;
    if (L[0] && L[0].move && (t.v.sel === p || t.view.phase !== 'turn')) { t.v.sel = null; t.play(L[0].move); return; }
    if (L[0] && L[0].aim && t.v.sel === p) { t.v.aim = p; return; }
    t.v.sel = t.v.sel === p ? null : p;
  }
  // a card on the table: o.price: what has been put on it, of what it costs; o.seat: whose it is
  function face(t, p, look, o = {}) {
    const v = t.view, c = E.card(p), hp = big(c) ? c.health - marks(v, p, 'damage') : 0, free = deeds(t, p).length > 0, aim = aims(t).some(m => m.args.target === p), on = marks(v, p, 'magic');
    return t.card({
      price: o.price ? t.token(on ? `${on}/${c.cost}` : c.cost, { icon: '✨', look: on ? 'some' : '' }) : null,
      pic: big(c) || c.kind === 'spell' ? c.icon : '✨'.repeat(c.value),
      name: c.name, hp: big(c) ? t.row([t.text(EL[c.element].icon, 'el'), t.text(`♥ ${hp}`, 'heart')]) : c.kind === 'spell' ? 'Spell' : null,
      bar: o.bar && big(c) ? t.gauge(hp / c.health, { colour: hp / c.health > .5 ? '#58d27a' : hp / c.health > .25 ? '#f2b63c' : '#ef5a4a' }) : null,
      fill: o.price && on ? t.gauge(on / c.cost, 'pour') : null,
      many: o.many ? `×${o.many}` : null,
      dmg: o.dmg && big(c) ? `⚔ ${c.damage} / ${c.bigDamage}` : null,
      stamina: o.bar && stamina(v) && big(c) ? `⚡ ${marks(v, p, 'stamina')}` : null,
    }, { look: [look, c.kind, free ? 'can' : '', t.v.sel === p ? 'sel' : '', aim ? 'aim' : '', t.v.aim && !aim ? 'dim' : ''].filter(Boolean).join(' '), style: { '--e': tint(c) }, target: p, run: () => touch(t, p), label: c.name });
  }
  const back = (t, look) => t.card({ pic: '🌙' }, { look: look + ' down' });
  // a card that was face down a moment ago (on top of the deck, in the rival's hand) turns over as it comes in
  const turning = (part, t, look, yes) => (yes ? Object.assign(part, { enter: { ms: 460, keys: [{ transform: 'perspective(700px) rotateY(180deg)' }, { transform: 'perspective(700px) rotateY(0deg)' }], back: back(t, look) } }) : part), entered = (t, p) => !!t.v.came && t.v.came.includes(p);
  const small = (p, t) => (p.hidden ? back(t, 'mini') : turning(face(t, p.id, 'mini', { bar: true }), t, 'mini', entered(t, p.id)));
  const inWild = mine => (p, t) => (p.hidden ? back(t, 'belt') : turning(face(t, p.id, 'belt' + (mine ? '' : ' far') + (p.index === R.belt - 1 ? ' last' : ''), { price: true, dmg: mine }), t, 'belt' + (mine ? '' : ' far'), p.index === 0));
  // the one that has just left the wild: still for sale until the next one covers it
  const gone = (t, seat, p) => (p ? Object.assign(face(t, p, 'belt gone' + (seat === t.me ? '' : ' far'), { price: true, dmg: seat === t.me }), { key: p, piece: p }) : t.card({ name: 'Last chance' }, { look: 'belt gone none' + (seat === t.me ? '' : ' far'), empty: true }));
  const inHand = (p, t) => (p.hidden ? back(t, 'held') : face(t, p.id, 'held'));

  // ---------------- one side of the duel ----------------
  function moveButton(t, seat, a, isBig) {
    const v = t.view, c = E.card(a), foe = items(v, at('active', E.other(seat)))[0], x = foe ? E.times(a, foe) : 1, cost = E.bigCost(v, c), dmg = (isBig ? c.bigDamage : c.damage) * x, mine = seat === t.me;
    const words = isBig ? `${c.big} **${dmg}**` : `${c.move} **${dmg}**`, note = (isBig ? `${cost} ${stamina(v) ? '⚡' : '✨'}` : 'free') + (x > 1 ? ' · **×2**' : '');
    if (!mine) return t.text(`${words}\n${note}`, 'their');
    return t.button(words, { note, look: 'attack' + (isBig ? ' strong' : ''), tap: isBig ? 'big' : 'move', why: whyNot(t, isBig), key: 'attack-' + (isBig ? 'big' : 'move') });
  }
  function whyNot(t, isBig) {
    const v = t.view, me = t.me, S = v.duel.sides[me], a = items(v, at('active', me))[0];
    if (v.turn !== me) return 'Wait for your turn'; if (v.phase !== 'turn') return 'Choose who fights first';
    if (!E.mayAttack(v, me)) return 'Whoever starts cannot attack on their first turn';
    if (S.acted) return 'You have attacked this turn'; if (S.rests.includes(a)) return 'It has just stepped in, and can attack next turn';
    return isBig ? `It takes ${E.bigCost(v, E.card(a))} ${stamina(v) ? 'stamina' : 'magic'}` : 'Not now';
  }
  function side(t, seat) {
    const v = t.view, mine = seat === t.me, a = items(v, at('active', seat))[0], n = items(v, at('shields', seat)).length, cards = items(v, at('hand', seat)).length;
    return t.col([
      t.row([t.text(who(t, seat) + (mine ? '' : ` ✋${cards}`), 'who'), t.meter({ icon: '🛡️', n, of: n, none: 'No shields!' })], { look: 'plate' + (v.turn === seat ? ' turn' : ''), key: 'shields-' + seat, open: mine ? 'shields' : undefined }),
      t.row([
        t.zone(at('bench', seat), { look: 'bench', piece: small, empty: t.text('Bench', 'none') }),
        t.box(a ? face(t, a, 'fighter', { bar: true }) : t.card({ name: items(v, at('bench', seat)).length ? 'The next one steps up' : 'Nobody on guard' }, { look: 'fighter', empty: true }), { look: 'post', key: 'post-' + seat, target: mine ? 'fighter' : undefined }),
      ], 'ranks'),
      t.row(a ? [moveButton(t, seat, a, false), moveButton(t, seat, a, true)] : [], 'attacks'),
    ], { look: 'side' + (mine ? ' mine' : ' theirs'), target: mine ? 'side' : undefined });
  }

  // ---------------- what happened, in words ----------------
  function words(t, e) {
    const n = e.card && name(e.card), S = (you, they) => does(t, e.seat, you, they);
    switch (e.what) {
      case 'put': return S('put', 'puts') + ` ${e.k} ✨ on ${n}.`;
      case 'recruit': return S('recruit', 'recruits') + ` ${n}!`;
      case 'gain': return S('add', 'adds') + ` ${n} to ${e.seat === t.me ? 'your' : 'their'} deck.`;
      case 'enter': return S('play', 'plays') + ` ${n} from hand.`;
      case 'send': return S('send', 'sends') + ` out ${n}.`;
      case 'swap': return S('switch', 'switches') + ` to ${n}.`;
      case 'scatter': return S('scatter', 'scatters') + ` ${e.k} ✨ off ${n}.`;
      case 'lure': return S('lure', 'lures') + ` ${n} back to the front.`;
      case 'left': return `${n} leaves ${whose(t, e.seat)} wild${e.k ? `, and ${name(e.was)} is lost with ${e.k} ✨ on it` : ''}.`;
      case 'trim': return S('remove', 'removes') + ` ${n} from ${e.seat === t.me ? 'your' : 'their'} deck.`;
      case 'hit': return `${n} uses ${e.move}: ${e.k} damage${e.weak ? ' (double!)' : ''} to ${name(e.target)}${e.out ? ', and defeats it!' : '.'}`;
      case 'crack': return `${n} breaks ${whose(t, e.foe)} shield!`;
      case 'win': return `${n} strikes with ${e.move}, and nothing is left to stop it!`;
      default: return '';
    }
  }
  function news(t) {
    const v = t.view, last = v.told[v.told.length - 1]; if (!last) return t.button('The duel begins.', { look: 'news', open: 'story' });
    const list = v.told.filter(e => e.what !== 'left' || e.k).slice(t.W < 600 ? -2 : -3);
    return t.button(list.map(e => words(t, e)).join(' '), { look: 'news' + (last.seat === t.me ? '' : ' foe'), open: 'story', label: 'What happened so far' });
  }

  // ---------------- the card you chose, with what you can do with it ----------------
  function about(c) {
    if (c.kind === 'spell') return `${c.text}`;
    if (c.kind === 'magic') return `Gives ${c.value} ✨ every time you draw it.`;
    const e = EL[c.element]; return `Level ${c.level} ${e.icon} ${e.name}, weak to ${EL[e.weak].icon} ${EL[e.weak].name}. ♥ ${c.health}\n**${c.move}** ${c.damage}, free · **${c.big}** ${c.bigDamage} for ${c.bigCost} ✨`;
  }
  const chosen = p => (p.startsWith('pile:') ? p.slice(5) : p);
  function panel(t) {
    const v = t.view, p = t.v.sel, mine = v.turn === t.me;
    if (t.v.aim) return t.row([t.text(`**${name(t.v.aim)}**\nTap ${E.card(t.v.aim).id === 'scatter' ? 'a card with ✨ on it in your rival\u2019s wild' : 'the card in your wild to bring back'}.`, 'about'), t.button('Not now', { set: { aim: null, sel: null } })], 'panel');
    if (p) {
      const id = chosen(p), c = id === 'cheap' ? E.cheapOf(v.wilds[t.me]) : E.card(id), L = p.startsWith('pile:') ? legal(t, m => m.move === 'buy' && m.args.pile === id).map(m => ({ text: `Buy for ${c.cost} ✨`, note: big(c) ? 'It joins your side' : 'It goes to your deck', move: m })) : deeds(t, p);
      return t.row([t.text(`**${c.name}**\n${about(c)}`, 'about'), t.col(L.map((d, i) => t.button(d.text, { note: d.note, look: i ? 'less' : 'go', run: () => { t.v.sel = null; if (d.aim) t.v.aim = d.aim; else t.play(d.move); } })), 'deeds')], 'panel');
    }
    return t.row([t.text(!mine ? `**${who(t, v.turn)}** ${v.turn === t.me ? 'are' : 'is'} playing.` : v.phase === 'send' ? '**Your fighter is gone.** Tap a creature on your bench to send it out.' : v.magic ? `**You have ${v.magic} ✨.** Put it on cards in your wild, buy magic, or save it for a strong attack.` : '**No magic left.** Attack, or end your turn.', 'about')], 'panel');
  }
  function endButton(t) {
    const L = legal(t, m => m.move === 'end'), v = t.view, left = legal(t, m => m.move === 'fight').length ? 'attack' : legal(t, m => m.move === 'put' || m.move === 'buy').length ? 'use magic' : null;
    return t.button('End turn', { look: 'go end' + (L.length && !left ? ' now' : ''), key: 'end', tap: 'End turn', off: !L.length, confirm: left ? `Tap again: you can still ${left}` : undefined, note: v.turn === t.me ? undefined : 'Not your turn' });
  }
  function pile(t, id) {
    const v = t.view, c = id === 'cheap' ? E.cheapOf(v.wilds[t.me]) : E.card(id), n = items(v, id === 'cheap' ? at('cheap', t.me) : id).length, p = 'pile:' + id, can = legal(t, m => m.move === 'buy' && m.args.pile === id)[0];
    return t.card({ price: t.token(c.cost, { icon: '✨' }), pic: big(c) ? c.icon : '✨'.repeat(c.value), name: c.name, hp: `${n} left` }, { look: ['held shop', c.kind, can ? 'can' : '', t.v.sel === p ? 'sel' : ''].filter(Boolean).join(' '), key: p, style: { '--e': tint(c) }, label: 'Buy ' + c.name, run: () => { t.v.aim = null; if (t.v.sel === p && can) { t.v.sel = null; t.play(can); } else t.v.sel = t.v.sel === p ? null : p; } });
  }

  const reserve = t => t.card({ pic: '🏕️', name: 'Reserve', hp: `${items(t.view, at('cheap', t.me)).length} here` }, { look: 'held shop camp' + (legal(t, m => m.move === 'buy' && m.args.pile === 'cheap').length ? ' can' : ''), key: 'pile:cheap', open: 'reserve', label: 'Your reserve' });

  // ---------------- the table ----------------
  const wildName = (t, seat) => { const w = D.wilds[t.view.wilds[seat]]; return `${w.icon} ${seat === t.me ? 'Your' : who(t, seat) + '\u2019s'} wild: ${w.name}`; };
  const wild = (t, seat) => t.col([t.row([t.text(wildName(t, seat), 'label'), t.text('last chance', 'label end')], 'labels'), t.row([t.zone(at('belt', seat), { look: 'wild', piece: inWild(seat === t.me) }), gone(t, seat, E.last(t.view, seat))], 'river')], { look: 'wildbox' + (seat === t.me ? ' mine' : ' theirs') });
  function ended(t) {
    const v = t.view, me = v.winner === t.me, W = v.winner;
    return t.row([t.text(`**${W < 0 ? 'A draw!' : does(t, W, 'win', 'wins') + '!'}**\n${v.why === 'rounds' ? `${R.maxRounds} rounds are over, and the most shields left wins.` : me ? 'Your last strike went straight through.' : 'The last strike went straight through.'}`, 'about'), t.col([t.button('Play again', { look: 'go', do: 'again' }), t.button('Main menu', { do: 'home' })], 'deeds')], 'panel over');
  }
  function hide(t) {
    const v = t.view, me = t.me, k = items(v, at('shields', me)).length, mine = v.turn === me, offer = items(v, at('offer', me)).filter(p => p[0] !== '?');          // (while the screen is passed on nobody is looking yet, and the cards are hidden)
    return t.screen([
      t.bar([t.menuButton('menu'), t.title(wildName(t, me), 'here')]),
      t.title(mine ? `Choose ${R.shields} shields` : `${who(t, v.turn)} is choosing shields`, 'ask'),
      t.text(mine ? `They lie face down behind your creatures. When one breaks, its card comes to your hand and you may play it for free. **${k} of ${R.shields}** hidden.` : 'One moment.', 'say'),
      t.row(E.kinds(offer).sort((a, b) => E.card(a).cost - E.card(b).cost || (name(a) < name(b) ? -1 : 1)).map(p => Object.assign(face(t, p, 'pickme', { price: true, dmg: true, many: offer.filter(q => E.card(q) === E.card(p)).length }), { key: 'kind-' + E.card(p).id, tap: mine ? p : undefined, run: undefined })), 'offer'),
    ], { look: 'table hiding' });
  }
  function screen(t) {
    const v = t.view, me = t.me, foe = E.other(me); if (v.phase === 'shields') return hide(t);
    const magic = t.row([t.token(String(v.turn === me ? v.magic : 0), { icon: '✨', look: 'orb', key: 'orb' }), t.over ? null : endButton(t)], 'purse');
    const hand = t.row([t.zone(at('hand', me), { look: 'hand', piece: inHand }), t.zone(at('play', me), { look: 'hand played' + (v.set.trim === 'yes' ? ' trims' : ''), piece: (p, u) => (p.hidden ? null : face(u, p.id, 'held spent')) })], { look: 'cardsrow', key: 'cards' });
    const piles = t.over ? null : t.row([pile(t, 'magic-2'), pile(t, 'magic-3'), v.set.stock === 'pile' ? pile(t, 'cheap') : reserve(t)], 'shops');
    return t.screen([
      t.col([t.bar([t.menuButton('menu'), t.title(`Round ${v.round}`, 'here'), t.text(`Deck ${items(v, at('deck', me)).length} · Discard ${items(v, at('discard', me)).length}`, 'counts')]), wild(t, foe), t.row([side(t, me), t.text('VS', 'vs'), side(t, foe)], 'arena'), news(t)], 'upper'),
      t.col([wild(t, me), t.over ? ended(t) : panel(t), t.row([hand, piles], 'cardline'), magic], 'lower'),
    ], { look: 'table' + (t.W > t.H ? ' wide' : t.W < 600 ? ' phone' : '') });
  }
  // the sizes of the cards, from the screen: --b my wild, --r my rival's, --f who fights, --m the bench, --h the hand
  function sizes(t) {
    const W = t.W, H = t.H - t.safe.top - t.safe.bottom, wide = W > H, phone = W < 600, px = n => Math.floor(n) + 'px';
    const col = wide ? (W - 28) / 2 : Math.min(W - (phone ? 12 : 20), 1000), gap = phone ? 5 : 8, b = (col - 5 * gap) / 6, h = phone ? 56 : wide ? 80 : 86;
    const r = Math.min(b, wide ? H * .13 : phone ? H * .08 : H * .1), m = phone ? 54 : wide ? 84 : 100, f = (col - 2 * m - (phone ? 34 : 60)) / 2;
    // what is left for who fights, under each other: the bar, the rival's wild, names, attacks, news (and, on an upright screen, all that is yours)
    const top = 60 + r * 1.05 + 24 + 50 + (phone ? 64 : 72) + 60 + (phone ? 18 : 78), mine = wide ? 0 : b * (phone ? 1.75 : 1.55) + 24 + (phone ? 110 : 126) + h * 1.32 + (phone ? 62 : 68) + 20, left = H - top - mine;
    const fh = Math.max(f * .9, Math.min(f * 1.6, left)); return { '--b': px(b), '--bh': px(wide ? Math.min(b * 1.8, H - 420) : b * (phone ? 1.75 : 1.55)), '--r': px(r), '--f': px(f), '--fh': px(fh), '--m': px(m), '--mh': px(Math.min(m * 1.2, (fh - 10) / 3)), '--h': px(h), '--gap': gap + 'px' };
  }

  // ---------------- the main menu ----------------
  const choices = t => { const c = Object.assign({ level: 'medium', mine: 'any', rival: 'any' }, t.keep('choices', {})); return Object.assign(c, { rules: E.clean(c.rules) }); };
  function start(c) {
    const friend = c.level === 'friend';
    return { players: friend ? [{ kind: 'human', name: 'Player 1' }, { kind: 'human', name: 'Player 2' }] : [{ kind: 'human', name: 'You' }, { kind: 'bot', level: c.level, name: 'Rival' }], options: Object.assign({ wilds: [c.mine, c.rival] }, c.rules) };
  }
  const change = (t, x) => ({ run: () => t.save('choices', Object.assign(choices(t), x)) });
  const wilds = [['any', '🎲', { note: 'Any' }]].concat(Object.entries(D.wilds).map(([k, w]) => [k, w.icon, { note: w.name }]));
  // a new duel, one question after the other (Patrick, January 1, 2027; until then all of it stood on the main menu)
  function setUp(t) {
    const c = choices(t), friend = c.level === 'friend', levels = LEVELS.filter(l => l[0] !== 'friend');
    return t.paged([t.head('New duel'), t.setUp({
      asks: [
        { ask: 'Who do you duel?', kids: [t.pick(friend ? 'friend' : 'bot', [['bot', 'The computer'], ['friend', 'Pass and Play']], who => change(t, who === 'friend' ? { level: 'friend', was: friend ? c.was : c.level } : { level: friend ? c.was || 'medium' : c.level })),
          friend ? null : t.pick(c.level, levels, level => change(t, { level }), { name: 'level' })] },
        { ask: 'Which wilds?', kids: [t.part2('Yours', t.pick(c.mine, wilds, mine => change(t, { mine }), { name: 'mine' })), t.part2('Your rival’s', t.pick(c.rival, wilds, rival => change(t, { rival }), { name: 'rival' }))] },
      ],
      play: start(c), word: 'Start the duel', online: true, look: ['go', ''],
    })], 'custom');
  }
  function front(t) {
    if (t.v.page === 'custom') return setUp(t);
    const kept = t.savedGame(), going = !!kept && !kept.over;
    return t.screen([
      t.library('back'), t.box([t.art('cover', [], 'cover'), t.title('Shadow **Academy**', 'logo')], 'scene'),
      t.text('Build the wild. Recruit your creatures. Win the duel.', 'tagline'),
      t.col([
        going ? t.button('Continue', { look: 'go', do: 'continue' }) : null,
        t.button('New duel', { look: going ? '' : 'go', set: { page: 'custom' } }),
        t.row([t.button('How to play', { open: 'how' }), t.button('Rules to try', { open: 'rules' }), t.button('Settings', { do: 'settings' }), t.achievements('', { inline: true })], 'three'),
      ], 'stack'),
      t.credits(),
    ], { look: 'menu', whole: true, grow: 1.4 });
  }

  // ---------------- the pop-ups ----------------
  const NOTES = {
    breaks: { defeat: 'Defeat a creature and a shield breaks too. About nine rounds each.', empty: 'A shield breaks only when nobody stands in front of it. A long duel.' },
    stock: { pile: `${R.cheapPile} of your weakest creature, for ${E.cheapOf('beach').cost} ✨ each.`, reserve: 'Six creatures, weak to mighty, always there. A defeated one comes back to it.' },
    hide: { all: 'Hide any five. They come back to you free, so hide what you want to see.', some: 'Hide five of the eight you are shown.' },
    trim: { no: 'Your deck only grows.', yes: 'Once a turn, take a card you played out of your deck for good.' },
    pay: { magic: 'Strong attacks spend the magic you recruit with.', stamina: `Each creature has ${R.stamina.most} stamina and gets ${R.stamina.back} back a turn.` },
  };
  const how = (t, v) => {
    const S = v || E.clean({}), st = S.pay === 'stamina';
    const k = (i, e, o) => t.chit(i, Object.assign({ c: EL[e].colour }, o)), magic = (n, o) => t.chit('✨', Object.assign({ shape: 'round', c: '#ffe193' }, o)), E0 = Object.keys(EL), hit = E0.map(e => [EL[EL[e].weak].icon, EL[e].icon]);
    return t.howTo({ goal: 'Recruit creatures from your wild, and break through your rival\u2019s shields.', steps: [
      { pic: [magic(), magic(), magic(), '→', k('🐢', 'water', { ring: true })], title: 'Pay with magic', text: 'Put magic on a card in your wild, a little at a time or all at once. Paid in full, it is yours.' },
      { pic: ['→', k('🦊', 'heat'), k('🐢', 'water'), k('🐍', 'gaia', { ring: true }), '→', '🌑'], title: 'The wild moves on', text: 'After your turn a new card comes in and the last one leaves. You have one more turn to pay for it.' },
      { pic: [k('🦊', 'heat'), '→', k('🐍', 'gaia'), t.bunch(['💥'], 'damage stays')], title: 'Fight', text: `Once a turn: the free attack, or the strong one for ${st ? 'stamina' : 'magic'}.` },
      { pic: hit.slice(0, 3).map(([a, b]) => t.chit(a + '›' + b, { shape: 'pill', c: '#fff' })), title: 'Weakness', text: `Use the right element and you do ${R.weakTimes} times the damage.` },
      { pic: [t.bunch([k('🦊', 'heat')], 'fights'), '←', '→', t.bunch([k('🐢', 'water', { shape: 'tile' }), k('🐍', 'gaia', { shape: 'tile' })], 'bench')], title: 'Switch', text: 'Once a turn, change places with one on the bench. It can attack next turn.' },
      { pic: ['🛡️', '🛡️', '🛡️', '→', '💥', '→', '🏆'], title: `Break ${R.shields} shields`, text: 'Then strike once more, and you win.' },
    ], more: `- **Win**: break all ${R.shields} shields, then strike once more.
- **Magic**: you draw ${R.hand} cards a turn. The magic among them is yours to spend this turn, and is lost when the turn ends.
- **Your wild**: put magic on its cards, a little at a time or all at once. Paid in full, a creature joins your side, and a spell joins your deck.
- **It moves**: when your turn ends a new card comes in on the left and the one on the right leaves. You have one more turn to pay for that one. Then it is covered, and the magic on it is lost.
- **Fight**: once a turn, your fighter uses its free attack, or its strong one for ${st ? 'stamina' : 'magic'}. Damage stays.
- **Weakness**: ${Object.values(EL).map(e => `${EL[e.weak].icon} beats ${e.icon}`).join(', ')}. That does ${R.weakTimes} times the damage.
- **Switch**: once a turn, change places with one on the bench (${R.bench} fit). The one you switch in attacks from your next turn; one that steps into an empty place can attack at once.
- **Shields**: ${S.breaks === 'defeat' ? 'defeating a creature breaks one, and so does attacking when nobody is on guard' : 'an attack when nobody is on guard breaks one'}. Its card goes to its owner\u2019s hand, to play for free.
- **More magic**: buy 2 Magic for ${D.magic[1].cost} and 3 Magic for ${D.magic[2].cost}. They go to your deck.${S.stock === 'pile' ? ' Your weakest creature is always for sale too.' : ' The creatures in your reserve are always for sale too, and come back to it when they are defeated.'}${S.trim === 'yes' ? '\n- **A lean deck**: once a turn, remove a card you played from your deck.' : ''}
- **First turn**: whoever starts cannot attack yet.` });
  };
  const sheets = {
    how: t => ({ kids: [how(t, t.view && t.view.set || choices(t).rules), t.button('Got it', { look: 'go', close: true })] }),
    rules: t => { const c = choices(t); return { title: 'Rules to try', kids: [t.text('Rules with more than one good answer. Try each way and see which plays best.', 'say'), Object.entries(D.choices).map(([k, q]) => t.col([t.text(q.name, 'label'), t.choice(c.rules[k], q.list, v => change(t, { rules: Object.assign({}, c.rules, { [k]: v }) })), t.text(NOTES[k][c.rules[k]], 'why')], 'rule')), t.button('Done', { look: 'go', close: true })] }; },
    story: t => ({ title: 'What happened', kids: [t.scroll(t.view.told.slice().reverse().map(e => t.text(`**Round ${e.round}** ${words(t, e)}`, 'line' + (e.seat === t.me ? '' : ' foe'))), 'story'), t.button('Close', { close: true })] }),
    reserve: t => ({ title: 'Your reserve', kids: [t.text('Always for sale. A creature from here comes back when it is defeated.', 'say'), t.row(items(t.view, at('cheap', t.me)).slice().sort((a, b) => E.card(a).cost - E.card(b).cost).map(p => Object.assign(face(t, p, 'pickme', { price: true, dmg: true }), { key: 'reserve-' + p, target: undefined, run: u => { u.v.sel = null; const m = legal(u, x => x.move === 'buy' && x.args.card === p)[0]; if (m) { u.close(); u.play(m); } else u.toast(u.view.turn !== u.me ? 'Wait for your turn' : u.view.magic < E.card(p).cost ? `It takes ${E.card(p).cost} ✨` : 'Your bench is full'); } })), 'offer'), t.button('Close', { close: true })] }),
    shields: t => ({ title: 'Your shields', kids: [t.text('Only you can see these. The first to break is on the left.', 'say'), t.row(items(t.view, at('shields', t.me)).slice().reverse().map(p => { const c = E.card(p); return t.card({ pic: c.icon, name: c.name, hp: big(c) ? `${EL[c.element].icon} ♥ ${c.health}` : 'Spell' }, { look: 'held ' + c.kind, style: { '--e': tint(c) } }); }), 'offer'), t.button('Close', { close: true })] }),
  };
  const menu = t => t.menu([t.button('How to play', { open: 'how' }), t.button('What happened', { open: 'story' }), 'settings', 'engine', t.button('New duel', { go: () => start(choices(t)), confirm: 'Tap again to leave this duel' }), t.button('Main menu', { do: 'home' }), t.button('Back to the duel', { look: 'go', close: true })]);

  // ---------------- first-time tips ----------------
  function tip(t) {
    const v = t.view, me = t.me; if (t.over || v.turn !== me) return [];
    if (v.phase === 'shields') return [{ key: 'shields', title: 'Your shields', text: `Tap ${R.shields} cards to hide. You get each one back, free to play, when it breaks. Tap the same card again to hide another copy.` }];
    const a = items(v, at('active', me))[0], foe = items(v, at('active', E.other(me)))[0], n = v.gone[me];
    return [
      v.phase === 'send' && { key: 'send', title: 'Who fights next?', text: 'Your fighter was defeated. Tap one on your bench to send it out.' },
      n === 1 && v.magic > 0 && { key: 'magic', title: 'Your wild', text: `You have ${v.magic} ✨. Tap a card in your wild to see it, then put magic on it. You can finish paying on a later turn.` },
      n > 1 && { key: 'belt', title: 'The wild moves', text: 'Each turn a new card comes in on the left, and one leaves on the right. That one has a last chance: pay for it now, or the magic on it is lost.' },
      a && legal(t, m => m.move === 'fight').length && { key: 'fight', title: 'Attack!', text: 'Tap one of the two attacks under your fighter. You attack once a turn.' },
      a && foe && E.times(a, foe) > 1 && { key: 'weak', title: 'Double damage', text: `${name(foe)} is weak to ${EL[E.card(a).element].name}, so ${name(a)} hits twice as hard.` },
      items(v, at('bench', me)).length && n > 2 && { key: 'swap', title: 'Switching', text: 'Once a turn you can switch your fighter with one on the bench. The new one attacks from next turn.' },
    ].filter(Boolean);
  }

  // ---------------- what the eye sees when something happens ----------------
  function fx(list, t) {
    const out = [];
    for (const e of [].concat(list || [])) {
      if (!e || !e.what) { if (e) out.push(e); continue; }
      const from = 'post-' + e.seat, to = 'post-' + (1 - e.seat);
      if (e.what === 'hit' || e.what === 'crack' || e.what === 'win') out.push({ kind: 'keys', of: from, ms: 520, ease: 'cubic-bezier(.3,0,.3,1)', keys: (where, me) => { const q = where(to); return q && me ? [{ transform: 'none' }, { transform: `translate(${(me.x - q.x) * .08}px,0) scale(.96)`, offset: .25 }, { transform: `translate(${(q.x - me.x) * .55}px,${(q.y - me.y) * .55}px) scale(1.08)`, offset: .55 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'none' }]; } });
      if (e.what === 'hit') out.push({ kind: 'rise', of: to, text: '−' + e.k, look: e.big ? 'harm huge' : 'harm', ms: 1300, delay: 260 }, { kind: 'keys', of: to, ms: 420, delay: 270, keys: [0, -10, 10, -7, 5, 0].map(x => ({ transform: `translateX(${x}px)`, filter: x ? 'brightness(1.8)' : 'none' })) });
      if (e.what === 'hit' && e.weak) out.push({ kind: 'rise', of: to, text: 'Double!', look: 'word', ms: 1500, delay: 620 });
      if (e.what === 'hit' && e.big) out.push({ kind: 'shake', delay: 280 });
      if (e.what === 'crack') out.push({ kind: 'rise', of: to, text: 'Shield broken!', look: 'word gold', ms: 1900, delay: 700 }, { kind: 'shake', delay: 700 }, { kind: 'light', of: 'shields-' + (1 - e.seat), ms: 1200 });
      if (e.what === 'win') out.push({ kind: 'shake', delay: 280 });
      if (e.what === 'recruit' || e.what === 'enter' || e.what === 'send') out.push({ kind: 'hop', of: e.card, size: 1.25, ms: 520 }, { kind: 'light', of: e.card });
      if (e.what === 'put') out.push({ kind: 'rise', of: e.card, text: `+${e.k} ✨`, look: 'gold', ms: 1000 }, { kind: 'light', of: e.card, ms: 600 });
      if (e.what === 'scatter') out.push({ kind: 'rise', of: e.card, text: `−${e.k} ✨`, look: 'harm', ms: 1300 }, { kind: 'no', of: e.card });
      if (e.what === 'lure') out.push({ kind: 'light', of: e.card, ms: 900 });
    }
    t.fx(out);
  }

  return {
    versus: { now: true, start: t => start(choices(t)) },          // (Play online: a friend takes the rival's place)
    css: typeof ShadowAcademyTheme === 'string' ? ShadowAcademyTheme : '', art: { cover }, pieces: { '*': small }, screen, front, sheets, menu, sizes, tip, tipNote: 'Tap to close', fx,
    vars: { sel: null, aim: null, came: null, page: 'home' }, camera: { places: { home: { x: 0, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page || 'home' : null) },
    after(t, m, before) { t.v.sel = t.v.aim = null; const n = ((before && before.told) || []).reduce((k, e) => Math.max(k, e.n), 0); t.v.came = (t.view.told || []).filter(e => e.n > n && e.what === 'enter' && e.seat !== t.me).map(e => e.card); },
    fresh(t) { t.v.sel = t.v.aim = null; },
    errors: (text) => text[0].toUpperCase() + text.slice(1) + '.',
    motion: { ms: 420, enter: 'fade' },
    won(t) { const v = t.view; return !v.over ? null : { key: 'over', lost: v.winner < 0 || (t.own >= 0 && v.winner !== t.own) || (t.own < 0 && t.names[v.winner] === 'Rival'), words: v.winner === t.me ? 'You win!' : who(t, Math.max(0, v.winner)) + ' wins!', note: 'The strongest of the academy' }; },
    settings: ['sound', 'tips', 'again'],
    resets: [{ id: 'game' }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'The wilds, the opponent and the rules on the main menu', keys: ['look-choices', 'look-teach'] }],
  };
})();
