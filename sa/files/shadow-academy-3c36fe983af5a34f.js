/* ==== games/shadow-academy/data.js ==== */
/* =====================================================================
   Shadow Academy: every number and card of the rules, except the creatures themselves, which are the sheet creatures.csv (one row each:
   cost, health, its two moves, how many copies lie in its wild; 0 copies: it is that wild's cheap creature).
   PLACEHOLDER marks what Patrick has not decided yet (NOTES.md lists all of it, with what he did decide).
   ===================================================================== */
const GAME_DATA = (() => {
  const T = TL.csv, NUM = 'int';
  const creatures = T.table(T.sheet('creatures', 'games/shadow-academy/creatures.csv'), { name: 'creatures.csv', unique: 'id', required: ['id', 'name', 'move', 'big'],
    columns: { level: NUM, element: ['heat', 'water', 'gaia', 'ground'], wild: ['beach', 'rainforest', 'caves', 'volcano'], copies: NUM, cost: NUM, health: NUM, damage: NUM, bigdamage: NUM, bigcost: NUM } })
    .map(r => ({ id: r.id, kind: 'creature', name: r.name, level: r.level, element: r.element, wild: r.wild, copies: r.copies, cost: r.cost, health: r.health, move: r.move, damage: r.damage, big: r.big, bigDamage: r.bigdamage, bigCost: r.bigcost, icon: r.icon }));
  return {
    title: 'Shadow Academy',
    rules: {
      hand: 5,                 // cards drawn each turn (2022 rules)
      startMagic: 10,          // 1 Magic cards in a starting deck (2022 rules)
      belt: 5,                 // cards of your wild on show (2022 rules: five pool cards)
      shields: 5,              // five, chosen by their owner before the game (his journal, December 3, 2023)
      shieldOffer: 8,          // with the choice "eight cards": how many you choose them from (otherwise the whole wild, as in his journal)
      bench: 3,                // PLACEHOLDER: creatures waiting behind the one that fights
      weakTimes: 2,            // a creature takes double damage from the element it is weak to (2022 rules, October 31)
      cheapPile: 5,            // PLACEHOLDER: cheap creatures each player can buy in a game
      firstWaits: true,        // the player who starts cannot attack on their first turn (his 2022 note)
      stamina: { most: 10, back: 3, perMagic: 2 },          // the other way to pay for big moves (January 2024 note: 10 stamina, 3 back a turn); a big move costs its magic price times perMagic
      maxRounds: 40,           // PLACEHOLDER: then the most shields left wins (it should never come to that)
    },
    // what you recruit with (the counts are from his sheet of 2022; the prices are Dominion's copper, silver and gold)
    magic: [{ id: 'magic-1', name: '1 Magic', value: 1, cost: 0, count: 20 }, { id: 'magic-2', name: '2 Magic', value: 2, cost: 3, count: 15 }, { id: 'magic-3', name: '3 Magic', value: 3, cost: 6, count: 15 }],
    // the colours are his of 2022. PLACEHOLDER: who is weak to whom
    elements: { heat: { name: 'Heat', icon: '🔥', colour: '#e2502f', weak: 'water' }, water: { name: 'Water', icon: '💧', colour: '#2f86e0', weak: 'ground' }, gaia: { name: 'Gaia', icon: '🌿', colour: '#3fa04c', weak: 'heat' }, ground: { name: 'Ground', icon: '⛰️', colour: '#a87542', weak: 'gaia' } },
    // four ready-made wilds, his four locations. PLACEHOLDER: later each player builds their own
    wilds: { beach: { name: 'Beach', icon: '🌊', colour: '#2f86e0' }, rainforest: { name: 'Rainforest', icon: '🌴', colour: '#3fa04c' }, caves: { name: 'Caves', icon: '🦇', colour: '#a87542' }, volcano: { name: 'Volcano', icon: '🌋', colour: '#e2502f' } },
    creatures,
    // both effects are ideas of his (October 31); the names, prices and counts are PLACEHOLDERS. copies: in each wild
    spells: [
      { id: 'scatter', kind: 'spell', name: 'Scatter', cost: 3, copies: 3, icon: '💨', text: 'Remove all magic from one card in your rival\u2019s wild.' },
      { id: 'lure', kind: 'spell', name: 'Lure', cost: 2, copies: 3, icon: '🎣', text: 'Move a card in your wild back to the front, even the one that has just left it. Its magic stays on it.' },
    ],
    // choices on the new-game screen: open questions of his, to compare in play. The first of each is what he gets without choosing
    choices: {
      breaks: { name: 'Shields break', list: [['defeat', 'On any defeat'], ['empty', 'With nobody on guard']] },
      stock: { name: 'Always for sale', list: [['pile', 'One weak creature'], ['reserve', 'A reserve of six']] },
      hide: { name: 'Choose shields from', list: [['all', 'Your whole wild'], ['some', 'Eight cards']] },
      trim: { name: 'Remove cards', list: [['no', 'Never'], ['yes', 'One a turn']] },
      pay: { name: 'Strong attacks cost', list: [['magic', 'Magic'], ['stamina', 'Stamina']] },
    },
  };
})();

;
/* ==== games/shadow-academy/rules.js ==== */
/* =====================================================================
   Shadow Academy: the rules, over the engine's modules: each player's deck (TL.decks), their wild as a conveyor belt (TL.market), one fighter
   and a bench with shields behind them (TL.duel), and magic, damage and stamina lying on cards (TL.marks). Numbers: data.js, creatures.csv.
   A turn: your magic cards count themselves. In any order: put magic on cards in your wild, buy from the piles, play the cards in your hand
   (free), switch once, attack once. Then a new card comes into your wild, and the one at the far end leaves it (one more turn to pay for it).
   ===================================================================== */
const ShadowRules = (() => {
  const D = GAME_DATA, R = D.rules, Z = TL.zones, M = TL.marks, U = TL.duel, at = Z.at;
  const CARD = Object.fromEntries([].concat(D.magic.map(m => Object.assign({ kind: 'magic' }, m)), D.creatures, D.spells).map(c => [c.id, c]));
  const card = piece => CARD[String(piece).split('#')[0]] || null;
  const no = msg => { throw TL.illegal(msg); };
  const other = seat => 1 - seat;
  const cheapOf = wild => D.creatures.find(c => c.wild === wild && !c.copies);
  const reserveOf = wild => { const w = D.creatures.filter(c => c.wild === wild), of = (l, n) => w.filter(c => c.level === l).slice(0, n); return [].concat(of(1, 1), of(2, 2), of(3, 1), of(4, 1), of(5, 1)); };
  const inWild = wild => D.creatures.filter(c => c.wild === wild && c.copies).concat(D.spells);
  const kinds = list => { const seen = {}; return list.filter(p => { const id = String(p).split('#')[0]; if (seen[id]) return false; return (seen[id] = true); }); };
  const clean = o => { const out = {}; for (const [k, c] of Object.entries(D.choices)) out[k] = c.list.some(x => x[0] === (o || {})[k]) ? o[k] : c.list[0][0]; return out; };

  // what happened, for the line under the table and the log: the last turn and this one
  function tell(s, what, more) { s.told.push(Object.assign({ n: ++s.tells, seat: s.turn, round: s.round, what }, more)); if (s.told.length > 24) s.told.shift(); }

  // ---------------- setting up ----------------
  const wildOf = (o, seat, random) => { const all = Object.keys(D.wilds), w = (o.wilds || [])[seat]; return all.includes(w) ? w : random.pick(all.filter(x => !(o.wilds || []).includes(x))); };
  function setup(s, G, o) {
    const random = TL.random(s), opt = o.options || {};
    Z.setup(s, G, o.seats, null);
    s.set = clean(opt); s.magic = 0; s.told = []; s.tells = 0; s.winner = -1; s.over = false;
    TL.decks.create(s, o.seats, { names: { trash: 'lost' } }); U.create(s, o.seats, { bench: R.bench });
    s.wilds = []; for (let i = 0; i < o.seats; i++) s.wilds.push(wildOf(Object.assign({}, opt, { wilds: s.wilds.concat((opt.wilds || []).slice(i)) }), i, random));
    const take = (id, n, to) => { const got = Z.items(s, 'box').filter(p => p.split('#')[0] === id).slice(0, n); for (const p of got) Z.move(s, p, to); return got; };
    for (let i = 0; i < o.seats; i++) {
      take('magic-1', R.startMagic, at('deck', i)); Z.shuffle(s, at('deck', i), random);
      for (const c of inWild(s.wilds[i])) take(c.id, c.copies, at('wild', i)); Z.shuffle(s, at('wild', i), random);
      // always for sale: a pile of the weakest one, or the reserve, one of each of six at a range of prices. The weakest starts on the table
      if (s.set.stock === 'pile') take(cheapOf(s.wilds[i]).id, R.cheapPile + 1, at('cheap', i)); else { s.reserve = s.reserve || []; for (const c of reserveOf(s.wilds[i])) s.reserve.push(...take(c.id, 1, at('cheap', i))); }
      came(s, i, Z.items(s, at('cheap', i)).find(p => card(p).level === 1));
      if (s.set.hide === 'all') Z.moveAll(s, at('wild', i), at('offer', i)); else TL.cards.draw(s, at('wild', i), at('offer', i), R.shieldOffer);
    }
    for (const m of D.magic.slice(1)) take(m.id, m.count, m.id);
    TL.turns.start(s, o.seats, { first: random.int(0, o.seats - 1), phase: 'shields' }); s.first = s.turn; s.gone = Array(o.seats).fill(0);
    return s;
  }
  // both have hidden their shields: the wilds open, everybody draws, and the first turn starts
  function begin(s, random) {
    for (const i of s.order) { TL.market.create(s, at('belt', i), { deck: at('wild', i), discard: at('passed', i), size: R.belt, owner: i }); TL.decks.drawUpTo(s, i, R.hand, random); }
    startTurn(s);
  }
  function startTurn(s) {
    const me = s.turn; U.turn(s, me); s.gone[me]++;
    if (s.set.pay === 'stamina') for (const p of [U.active(s, me)].concat(U.bench(s, me)).filter(Boolean)) M.put(s, p, 'stamina', R.stamina.back, { max: R.stamina.most });
    s.trimmed = false; s.magic = 0; for (const p of Z.items(s, at('hand', me)).slice()) if (card(p).kind === 'magic') { s.magic += card(p).value; TL.decks.play(s, me, p); }
    s.phase = 'turn'; step(s);
  }
  // nobody is fighting and somebody waits on the bench: one of them steps up (the only one by itself)
  function step(s) {
    const me = s.turn, b = U.bench(s, me); s.phase = 'turn'; if (U.active(s, me) || !b.length) return;
    if (b.length === 1) { U.send(s, me, b[0]); tell(s, 'send', { card: b[0] }); } else s.phase = 'send';
  }

  // ---------------- what may be done ----------------
  const price = piece => card(piece).cost, on = (s, piece) => M.count(s, piece, 'magic'), needs = (s, piece) => price(piece) - on(s, piece);
  // the card that has just left your wild is still yours to pay for, with the magic on it, until the next one covers it (his journal, October 30, 2026)
  const last = (s, seat) => Z.top(s, at('passed', seat)) || null;
  const forSale = (s, seat) => Z.items(s, at('belt', seat)).concat(last(s, seat) || []), belongs = (s, seat, piece) => forSale(s, seat).includes(piece);
  const roomFor = (s, seat, piece) => card(piece).kind !== 'creature' || U.room(s, seat) > 0;
  // the most magic you may put on it now: all it needs, one less while there is no room for it
  const most = (s, seat, piece) => Math.max(0, Math.min(s.magic, needs(s, piece) - (roomFor(s, seat, piece) ? 0 : 1)));
  const mayAttack = (s, seat) => !(R.firstWaits && seat === s.first && s.gone[seat] === 1);
  const bigCost = (s, c) => (s.set.pay === 'stamina' ? c.bigCost * R.stamina.perMagic : c.bigCost);
  const canPay = (s, seat, piece) => (s.set.pay === 'stamina' ? M.count(s, piece, 'stamina') : s.magic) >= bigCost(s, card(piece));
  const canFight = (s, seat, big) => mayAttack(s, seat) && U.ready(s, seat) && (!big || canPay(s, seat, U.active(s, seat)));
  const times = (from, to) => (D.elements[card(to).element].weak === card(from).element ? R.weakTimes : 1);

  // ---------------- the moves ----------------
  function came(s, seat, piece) {          // a creature comes to your side: to the bench, or straight to the fight when nobody is there (then it may attack at once)
    if (s.set.pay === 'stamina') M.set(s, piece, 'stamina', R.stamina.most);
    return U.join(s, seat, piece, { ready: true });
  }
  // an attack that gets through: a shield breaks, and its card goes to its owner's hand; with none left, it wins
  function through(s, me, a, move) {
    const foe = other(me);
    if (Z.count(s, at('shields', foe))) { U.crack(s, foe, at('hand', foe)); tell(s, 'crack', { card: a, move, foe }); return; }
    s.over = true; s.winner = me; s.why = 'direct'; tell(s, 'win', { card: a, move });
  }
  const moves = {
    shield(s, { card: p }, ctx) {
      if (!Z.items(s, at('offer', ctx.seat)).includes(p)) return 'choose one of the cards shown';
      U.shield(s, ctx.seat, p);
      if (Z.count(s, at('shields', ctx.seat)) < R.shields) return;
      Z.moveAll(s, at('offer', ctx.seat), at('wild', ctx.seat)); Z.shuffle(s, at('wild', ctx.seat), ctx.random);
      TL.turns.next(s); s.round = 1; if (s.turn === s.first) begin(s, ctx.random);
    },
    send(s, { card: p }, ctx) { U.send(s, ctx.seat, p); s.phase = 'turn'; tell(s, 'send', { card: p }); },
    put(s, { card: p, n }, ctx) {
      if (!belongs(s, ctx.seat, p)) return 'that card is not in your wild';
      if (!(Number.isInteger(n) && n > 0)) return 'put some magic on it';
      if (n > s.magic) return 'you do not have that much magic';
      if (n > most(s, ctx.seat, p)) return roomFor(s, ctx.seat, p) ? 'it does not need that much' : 'your bench is full';
      M.put(s, p, 'magic', n); s.magic -= n;
      if (needs(s, p) > 0) { tell(s, 'put', { card: p, k: n }); return; }
      M.clear(s, p);
      if (card(p).kind === 'creature') { came(s, ctx.seat, p); tell(s, 'recruit', { card: p }); } else { TL.decks.gain(s, ctx.seat, p); tell(s, 'gain', { card: p }); }
    },
    buy(s, { pile, card: want }, ctx) {          // pile: a magic pile, or 'cheap' (what is always for sale; card: which one of the reserve)
      const zone = pile === 'cheap' ? at('cheap', ctx.seat) : pile; if (!['magic-2', 'magic-3', 'cheap'].includes(pile)) return 'there is no such pile';
      const p = want === undefined ? Z.top(s, zone) : Z.items(s, zone).find(x => x === want); if (!p) return want === undefined ? 'that pile is empty' : 'it is not in your reserve';
      if (price(p) > s.magic) return 'you do not have that much magic';
      if (!roomFor(s, ctx.seat, p)) return 'your bench is full';
      s.magic -= price(p);
      if (pile === 'cheap') { came(s, ctx.seat, p); tell(s, 'recruit', { card: p }); } else { TL.decks.gain(s, ctx.seat, p); tell(s, 'gain', { card: p }); }
    },
    trim(s, { card: p }, ctx) {
      if (s.set.trim !== 'yes' || s.trimmed) return 'you can remove one card a turn'; if (!Z.items(s, at('play', ctx.seat)).includes(p)) return 'choose a card you played this turn';
      Z.move(s, p, 'lost', { face: 'up' }); s.trimmed = true; tell(s, 'trim', { card: p });
    },
    play(s, { card: p, target }, ctx) {
      TL.cards.mustHold(s, at('hand', ctx.seat), p); const c = card(p);
      if (c.kind === 'creature') { if (!U.room(s, ctx.seat)) return 'your bench is full'; came(s, ctx.seat, p); tell(s, 'enter', { card: p }); return; }
      if (c.id === 'scatter') { if (!belongs(s, other(ctx.seat), target) || !on(s, target)) return 'choose a card with magic on it in your rival\u2019s wild'; const k = M.clear(s, target, 'magic'); tell(s, 'scatter', { card: target, k }); }
      else if (c.id === 'lure') { if (!belongs(s, ctx.seat, target)) return 'choose a card in your wild'; const was = last(s, ctx.seat), out = TL.market.toFront(s, target, at('belt', ctx.seat)); if (out && was !== target) M.clear(s, was); tell(s, 'lure', { card: target }); }
      else return 'that card cannot be played';
      TL.decks.play(s, ctx.seat, p);
    },
    swap(s, { card: p }, ctx) { U.swap(s, ctx.seat, p); tell(s, 'swap', { card: p }); },
    fight(s, { big }, ctx) {
      const me = ctx.seat, foe = other(me), a = U.active(s, me); if (!mayAttack(s, me)) return 'the first player cannot attack on their first turn';
      if (!U.ready(s, me)) return 'it cannot attack now'; const c = card(a);
      if (big) { if (!canPay(s, me, a)) return 'not enough ' + s.set.pay; if (s.set.pay === 'stamina') M.take(s, a, 'stamina', bigCost(s, c)); else s.magic -= c.bigCost; }
      U.act(s, me); const to = U.active(s, foe), move = big ? c.big : c.move;
      if (to) {
        const x = times(a, to), r = U.hit(s, ctx.game, to, big ? c.bigDamage : c.damage, { times: x, to: s.reserve && s.reserve.includes(to) ? at('cheap', foe) : undefined });
        tell(s, 'hit', { card: a, move, big: !!big, target: to, k: r.dealt, weak: x > 1, out: r.out });
        if (r.out && s.set.breaks === 'defeat') through(s, me, a, move); return;
      }
      through(s, me, a, move);
    },
    end(s, a, ctx) {
      const me = ctx.seat, was = last(s, me), r = TL.market.slide(s, at('belt', me), { random: ctx.random });
      if (r.out) { const k = was ? M.clear(s, was).magic || 0 : 0; tell(s, 'left', { card: r.out, was: k ? was : undefined, k }); for (const p of Z.items(s, at('wild', me))) M.clear(s, p); }
      s.magic = 0; TL.decks.cleanup(s, me); TL.decks.drawUpTo(s, me, R.hand, ctx.random);
      const next = TL.turns.next(s);
      if (next.newRound && s.round > R.maxRounds) {
        const n = i => Z.count(s, at('shields', i)); s.over = true; s.why = 'rounds'; s.winner = n(0) === n(1) ? -1 : n(0) > n(1) ? 0 : 1; return;
      }
      startTurn(s);
    },
  };
  function legalMoves(s, seat) {
    if (s.over || seat !== s.turn) return [];
    if (s.phase === 'shields') return kinds(Z.items(s, at('offer', seat))).map(p => ({ move: 'shield', args: { card: p }, ui: { tap: p } }));
    if (s.phase === 'send') return U.bench(s, seat).map(p => ({ move: 'send', args: { card: p }, ui: { tap: p } }));
    const out = [], me = seat, foe = other(me), belt = forSale(s, me);
    for (const big of [false, true]) if (canFight(s, me, big)) out.push({ move: 'fight', args: { big }, ui: { tap: big ? 'big' : 'move' } });
    for (const p of belt) { const n = most(s, me, p); if (n > 0) out.push({ move: 'put', args: { card: p, n }, ui: { tap: p } }); if (n > 1) out.push({ move: 'put', args: { card: p, n: 1 }, ui: { tap: 'one:' + p } }); }
    for (const pile of ['magic-2', 'magic-3']) { const p = Z.top(s, pile); if (p && price(p) <= s.magic) out.push({ move: 'buy', args: { pile }, ui: { tap: 'pile:' + pile } }); }
    if (U.room(s, me)) { if (s.set.stock === 'pile') { const p = Z.top(s, at('cheap', me)); if (p && price(p) <= s.magic) out.push({ move: 'buy', args: { pile: 'cheap' }, ui: { tap: 'pile:cheap' } }); } else for (const p of Z.items(s, at('cheap', me))) if (price(p) <= s.magic) out.push({ move: 'buy', args: { pile: 'cheap', card: p }, ui: { tap: p } }); }
    if (s.set.trim === 'yes' && !s.trimmed) for (const p of Z.items(s, at('play', me))) out.push({ move: 'trim', args: { card: p }, ui: { tap: p } });
    for (const p of Z.items(s, at('hand', me))) {
      const c = card(p); if (c.kind === 'creature') { if (U.room(s, me)) out.push({ move: 'play', args: { card: p }, ui: { drag: p, to: 'side' } }); }
      else if (c.id === 'scatter') { for (const q of Z.items(s, at('belt', foe))) if (on(s, q)) out.push({ move: 'play', args: { card: p, target: q }, ui: { drag: p, to: q } }); }
      else if (c.id === 'lure') for (const q of belt.slice(1)) out.push({ move: 'play', args: { card: p, target: q }, ui: { drag: p, to: q } });
    }
    if (U.active(s, me) && !s.duel.sides[me].swapped) for (const p of U.bench(s, me)) out.push({ move: 'swap', args: { card: p }, ui: { drag: p, to: 'fighter' } });
    out.push({ move: 'end', args: {}, ui: { button: 'End turn', last: true } });
    return out;
  }
  // how strong a side stands: its shields, its creatures (by price and health left), and the magic its deck gives in a hand
  function strength(s, seat) {
    const G = { components: ShadowAcademyPieces.components }, all = TL.decks.owned(s, seat), side = [U.active(s, seat)].concat(U.bench(s, seat)).filter(Boolean);
    return 4 * Z.count(s, at('shields', seat)) + side.reduce((a, p) => { const h = U.health(s, G, p); return a + card(p).cost * (.4 + .6 * h.left / h.of); }, 0) + 2 * R.hand * all.reduce((a, p) => a + (card(p).value || 0), 0) / Math.max(1, all.length);
  }
  return { CARD, card, kinds, last, forSale, reserveOf, strength, setup, moves, legalMoves, clean, cheapOf, inWild, needs, on, most, times, canFight, mayAttack, bigCost, other, price };
})();

;
/* ==== games/shadow-academy/bots.js ==== */
/* =====================================================================
   Shadow Academy: the computer players. They see only their own view (the rival's hand, shields and decks are hidden from them).
     easy     attacks when it thinks of it, and spends its magic on something at random
     medium   goes by rules of thumb: the attack that defeats or hurts most, then what is worth recruiting this turn
     hard     tries every move it has on the table as it sees it, and looks at how that leaves both sides: what the rival's fighter
              could do to it next, and what its own could do after that. So it switches for the right element and saves for a big creature
   ===================================================================== */
const ShadowBots = (() => {
  const E = ShadowRules, D = GAME_DATA, R = D.rules, at = (z, i) => z + '@' + i, C = E.card;
  const zone = (v, n, i) => (v.zones[at(n, i)] || { items: [] }).items, marks = (v, p, k) => ((v.marks || {})[p] || {})[k] || 0, health = (v, p) => C(p).health - marks(v, p, 'damage');
  const best = (list, f) => list.reduce((b, x) => { const q = f(x); return !b || q > b.q ? { x, q } : b; }, null);
  const income = v => 5 + Math.min(5, v.round * .4);          // (about what a hand gives by now)

  // how many more turns of ours a card in our wild can still be paid for (the one that has just left it: this turn only)
  const turnsLeft = (v, seat, p) => { const i = zone(v, 'belt', seat).indexOf(p); return i < 0 ? 0 : R.belt - i; };
  // removing a card a turn: the plainest magic, as long as the deck stays bigger than a hand
  function trimming(v, seat, moves) { const L = moves.filter(m => m.move === 'trim' && C(m.args.card).value === 1), n = ['deck', 'hand', 'play', 'discard'].reduce((a, z) => a + zone(v, z, seat).length, 0); return n > R.hand + 1 ? L[0] : null; }

  // ---------------- medium: rules of thumb ----------------
  function thumb(v, seat, moves, random) {
    const foe = 1 - seat, of = (m, f) => moves.filter(x => x.move === m && (!f || f(x.args)));
    const mine = zone(v, 'active', seat)[0], theirs = zone(v, 'active', foe)[0], side = zone(v, 'bench', seat).length + (mine ? 1 : 0), belt = zone(v, 'belt', seat);
    const cut = trimming(v, seat, moves); if (cut) return cut;
    const enter = of('play', a => a.target === undefined); if (enter.length) return best(enter, m => C(m.args.card).cost).x;
    const free = of('fight', a => !a.big)[0], big = of('fight', a => a.big)[0];
    if (free || big) {
      if (!theirs) return free || big;
      const x = E.times(mine, theirs), h = health(v, theirs), f = C(mine).damage * x, b = C(mine).bigDamage * x; if (f >= h) return free;
      const cost = v.set.pay === 'stamina' ? 0 : C(mine).bigCost, worth = b >= h ? 6 + C(theirs).cost : (b - f) / 12;
      return big && (cost === 0 || worth > cost * (v.round < 5 ? 2.4 : 1.6)) ? big : free;
    }
    const sc = best(of('play', a => /^scatter/.test(a.card)), m => marks(v, m.args.target, 'magic')); if (sc && sc.q >= 3) return sc.x;
    const lu = best(of('play', a => /^lure/.test(a.card)), m => { const p = m.args.target, i = belt.indexOf(p) < 0 ? R.belt : belt.indexOf(p); return marks(v, p, 'magic') * 3 + (i >= belt.length - 2 ? C(p).cost : 0); }); if (lu && lu.q >= 8 && v.magic < E.price(lu.x.args.target) - marks(v, lu.x.args.target, 'magic')) return lu.x;
    const value = p => { const c = C(p); return c.kind === 'spell' ? (c.id === 'scatter' ? 2.5 : 1.2) : c.health / 22 + c.damage / 9 + c.bigDamage / 40 + (theirs ? E.times(p, theirs) - 1 : 0) + (side === 0 ? 5 : side === 1 ? 2 : 0); };
    const spend = [];
    for (const m of of('buy')) {
      if (m.args.pile === 'cheap') { const c = m.args.card ? C(m.args.card) : null; spend.push({ m, q: c && c.level > 1 ? value(m.args.card) : side === 0 ? 14 : side === 1 && theirs ? 3.2 : .6 }); }
      else { const three = m.args.pile === 'magic-3'; spend.push({ m, q: (three ? 1.45 : .78) * Math.max(0, 7 - v.round) + (three ? .4 : 0) - (side === 0 ? 6 : 0) }); }
    }
    for (const m of of('put')) {
      const p = m.args.card, had = marks(v, p, 'magic'), need = E.price(p) - had, n = m.args.n, t = turnsLeft(v, seat, p); if (n === 1 && need > 1 && v.magic > 1) continue;
      spend.push({ m, q: n >= need ? value(p) + had * .4 : t > 0 && need - n <= income(v) * t ? (value(p) * n / E.price(p) + had * .5) * .8 : -1 });
    }
    const s = best(spend, x => x.q + random.next() * 1.2);
    return s && s.q > .5 ? s.x.m : of('end')[0];
  }

  // ---------------- hard: how good does the table look for me when I leave it like this? ----------------
  function look(v, seat) {
    const foe = 1 - seat; let q = 0;
    const worth = p => C(p).cost * (.35 + .65 * health(v, p) / C(p).health), side = i => zone(v, 'active', i).concat(zone(v, 'bench', i));
    q += 7 * (zone(v, 'shields', seat).length - zone(v, 'shields', foe).length);
    for (const p of side(seat)) q += worth(p); for (const p of side(foe)) q -= worth(p);
    const A = zone(v, 'active', seat)[0], B = zone(v, 'active', foe)[0];
    // what a fighter could do on its side's next turn: the share of a defeat (and with it a shield) it brings
    const threat = (x, i, y) => { if (!x) return 0; const c = C(x), stam = v.set.pay === 'stamina', can = stam ? marks(v, x, 'stamina') + R.stamina.back >= E.bigCost(v, c) : true, t = y ? E.times(x, y) : 1; if (!y) return 1;
      const h = health(v, y); return c.damage * t >= h ? 1 : can && c.bigDamage * t >= h ? (stam ? .95 : .85) : Math.min(.6, .5 * c.damage * t / h + (can ? .3 * c.bigDamage * t / h : 0)); };
    const lose = A ? C(A).cost * .6 + 7 : 7, gain = B ? C(B).cost * .6 + 7 : 7;
    const th = threat(B || zone(v, 'bench', foe)[0], foe, A), me = threat(A || zone(v, 'bench', seat)[0], seat, B);
    q -= th * lose * .8; q += me * gain * (A && th >= .85 ? .25 : .6) * .8;
    if (!A && !zone(v, 'bench', seat).length) q -= 8;
    // a switch in case the fighter falls: somebody healthy on the bench
    if (zone(v, 'bench', seat).length) q += 2;
    // magic on the way to a card, if it is likely to get there
    E.forSale(v, seat).forEach(p => { const m = marks(v, p, 'magic'); if (!m) return; const t = turnsLeft(v, seat, p), ok = E.price(p) - m <= income(v) * t; q += ok ? m * .75 + (C(p).kind === 'creature' ? C(p).level * .15 : 0) : 0; });
    E.forSale(v, foe).forEach(p => { q -= marks(v, p, 'magic') * .6; });
    // the magic cards bought: worth a card's gain over a plain one, for as many turns as are left
    const own = ['play', 'discard'].flatMap(z => zone(v, z, seat)), left = Math.max(0, 8 - v.round);
    for (const p of own) if (C(p) && C(p).value > 1) q += (C(p).value - 1) * left * .42; else if (C(p) && C(p).kind === 'spell') q += .8; else if (C(p) && C(p).kind === 'creature') q += C(p).cost * .6;
    return q;
  }
  function think(v, seat, moves, random, G) {
    const cut = trimming(v, seat, moves); if (cut) return cut;
    const end = moves.find(m => m.move === 'end'), foe = 1 - seat; let now = look(v, seat), pick = null;
    for (const m of moves) {
      if (m === end || m.move === 'trim') continue; let q;
      if (m.move === 'fight' && !zone(v, 'active', foe).length) q = now + 20 - (m.args.big ? 5 : 0);
      else {
        // (the rival's shields and hand are blanks to us: a defeat that breaks one is counted, not played out)
        const t = JSON.parse(JSON.stringify(v)), hidden = t.zones[at('shields', foe)].items.length; t.zones[at('shields', foe)].items = []; t.zones[at('hand', foe)].items = []; t.over = false;
        const r = TL.apply(G, t, seat, m); if (!r.ok) continue; const s = r.state, fell = m.move === 'fight' && !zone(s, 'active', foe).length;
        s.zones[at('shields', foe)].items = Array(fell && v.set.breaks === 'defeat' ? Math.max(0, hidden - 1) : hidden).fill('?');
        q = look(s, seat) + (fell && v.set.breaks === 'defeat' && !hidden ? 1e3 : 0);
        if (m.move === 'fight' && m.args.big && v.set.pay === 'magic') q -= C(zone(v, 'active', seat)[0]).bigCost * .75;          // (that magic could have gone elsewhere)
        if (m.move === 'put' && m.args.n === 1 && v.magic > 1) q -= .05;
      }
      q += random.next() * .05; if (!pick || q > pick.q) pick = { m, q };
    }
    return pick && pick.q > now + .1 ? pick.m : end;
  }

  function decide(v, seat, moves, random, level, G) {
    if (v.phase === 'shields') return best(moves, m => C(m.args.card).cost + random.next() * (level === 'hard' ? 1.5 : 4)).x;
    if (v.phase === 'send') {
      if (level === 'easy') return random.pick(moves); const theirs = zone(v, 'active', 1 - seat)[0];
      return best(moves, m => { const p = m.args.card, c = C(p); let q = health(v, p) / 10 + c.damage / 4 + c.bigDamage / 12; if (theirs) q += (E.times(p, theirs) - 1) * (c.damage / 3 + 4) - (E.times(theirs, p) - 1) * 6 - (health(v, p) <= C(theirs).damage * E.times(theirs, p) ? 5 : 0); return q; }).x;
    }
    if (level === 'easy') {
      const enter = moves.filter(m => m.move === 'play' && m.args.target === undefined), f = moves.filter(m => m.move === 'fight'), rest = moves.filter(m => !['end', 'swap', 'fight', 'trim'].includes(m.move));
      return enter[0] || (rest.length && random.next() < .8 ? random.pick(rest) : f.length ? random.pick(f) : rest.length ? random.pick(rest) : moves.find(m => m.move === 'end'));
    }
    return level === 'hard' ? think(v, seat, moves, random, G) : thumb(v, seat, moves, random);
  }
  const bot = level => (v, seat, moves, random, x) => decide(v, seat, moves, random, level, x && x.game);
  return { easy: bot('easy'), medium: bot('medium'), hard: bot('hard') };
})();

;
/* ==== games/shadow-academy/pieces.js ==== */
/* =====================================================================
   Shadow Academy: the physical pieces and the table (spec/tabletop-simulator.md): the creature and spell cards, the magic cards, and the
   tokens that lie on cards. Every card is the engine's card look (engine/parts.js) filled from data.js and creatures.csv.
   Enough copies for two players with the same wild.
   ===================================================================== */
const ShadowAcademyPieces = (() => {
  const D = GAME_DATA, P = TL.parts, R = D.rules, BY = Object.fromEntries(D.creatures.map(c => [c.id, c]));
  const HELD = new Set(Object.keys(D.wilds).flatMap(w => ShadowRules.reserveOf(w).map(c => c.id)));          // (one more of each that can lie in a reserve)
  const rules = { look: 'rules', fill: '#f4ecd8', ink: '#241a33', deck: 'cards', back: 'sa-back' };
  const picture = (icon, bg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><rect width="100" height="60" fill="${bg}"/><text x="50" y="45" font-size="40" text-anchor="middle">${icon}</text></svg>`);
  const creature = c => { const e = D.elements[c.element]; return { id: c.id, name: c.name, count: 2 * (c.copies ? c.copies + (HELD.has(c.id) ? 1 : 0) : R.cheapPile + 1), title: c.name, cost: c.cost, image: picture(c.icon, e.colour), subtitle: `Level ${c.level} ${e.name} · weak to ${D.elements[e.weak].name}`, band: e.colour,
    text: `**${c.move}** ${c.damage}\n**${c.big}** ${c.bigDamage}, costs ${c.bigCost}`, stats: { br: String(c.health) } }; };
  const spell = c => ({ id: c.id, name: c.name, count: 2 * c.copies, title: c.name, cost: c.cost, image: picture(c.icon, '#5b3fa8'), subtitle: 'Spell', band: '#5b3fa8', text: c.text });
  const all = P.combine(
    P.make('card', Object.assign({ id: 'creature', name: 'Creature', variants: D.creatures.map(creature) }, rules)),
    P.make('card', Object.assign({ id: 'spell', name: 'Spell', variants: D.spells.map(spell) }, rules)),
    P.make('card', Object.assign({ id: 'magic', name: 'Magic', variants: D.magic.map(m => ({ id: m.id, name: m.name, count: m.count, title: m.name, cost: m.cost, image: picture('✨'.repeat(m.value), '#3a2a6b'), subtitle: 'Magic', band: '#c9962c', text: `Gives ${m.value} magic.` })) }, rules)),
    P.back('sa-back', { look: 'framed', title: 'Shadow Academy', fill: '#241640', accent: '#e8b64a' }),
    P.make('token', { id: 'mark', name: 'Token', look: 'chip', back: undefined, variants: [{ id: 'token-magic', name: 'Magic', count: 40, icon: 'star', fill: '#7b4fd6' }, { id: 'token-damage', name: '10 damage', count: 60, icon: 'burst', label: '10', fill: '#c8372d' }] }),
  );
  for (const c of all.components) if (BY[c.id]) c.health = BY[c.id].health;          // (TL.duel reads it)
  const row = (kind, at, more) => Object.assign({ kind, at }, more), own = (kind, at, more) => row(kind, at, Object.assign({ owner: 'seat' }, more));
  const layout = {
    table: [1100, 1000],
    zones: {
      'magic-2': row('pile', [-35, 0], { face: 'up', label: '2 Magic' }), 'magic-3': row('pile', [35, 0], { face: 'up', label: '3 Magic' }), lost: row('pile', [330, 0], { face: 'up', label: 'Defeated' }), box: row('pile', [450, 0], { label: 'Box', hidden: true }), marks: row('tray', [-330, 0], { label: 'Tokens', hidden: true }),
      active: own('row', [0, -400], { label: 'Fighting' }), bench: own('row', [230, -400], { label: 'Bench' }), shields: own('row', [-230, -400], { face: 'owner', label: 'Shields' }),
      wild: own('pile', [-240, -290], { label: 'Wild' }), belt: own('row', [0, -290], { label: 'Your wild' }), passed: own('pile', [240, -290], { face: 'up', label: 'Left the wild' }), cheap: own('pile', [340, -290], { face: 'up', label: 'Always for sale' }),
      deck: own('pile', [-240, -180], { label: 'Deck' }), play: own('area', [0, -180], { face: 'up', label: 'Played' }), discard: own('pile', [240, -180], { face: 'up', label: 'Discard' }), offer: own('row', [0, -90], { face: 'owner', label: 'Choose shields' }), hand: own('hand', [0, -30]),
    },
    setup: [{ deck: 'cards', zone: 'box', shuffle: false }, { component: 'token-magic', zone: 'marks' }, { component: 'token-damage', zone: 'marks' }],
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(all.components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components: all.components, faces: all.faces, layout };
})();

;
/* ==== games/shadow-academy/theme.js ==== */
/* Shadow Academy: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where, and works out
   --b --r --f --m --h, the widths of the cards, and --bh --fh --mh, three heights). Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const ShadowAcademyTheme = String.raw`
.t-root { --night: #0d0720; --plum: #2a1650; --gold: #ffcf5c; --ink: #1c1030; --text: #f7f0ff; --dim: #c9b8ea; --mine: #7fe8ff; --foe: #ff8f7a;
  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif;
  background: radial-gradient(ellipse 90% 45% at 50% 34%, #5b2c93 0%, #2a1452 48%, #0d0720 100%); }
.t-title, .t-head { font-family: var(--serif); font-weight: 900; }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); }
.t-button { min-height: 54px; padding: 6px 18px; border-radius: 16px; font-size: 19px; font-weight: 800; background: #3b2170; border: 2px solid #8a63d6; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; line-height: 1.15; }
.t-button small { font-size: 14px; font-weight: 700; opacity: .85; } .t-button:active { transform: translateY(2px); }
.t-button.go { background: linear-gradient(#ffe193, #f6b93c); color: var(--ink); border-color: #fff0c0; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; }
.t-button:disabled { opacity: .45; }
.t-button.chip { min-height: 50px; padding: 0 16px; border-radius: 25px; font-size: 17px; } .t-button.chip.on { background: linear-gradient(#ffe193, #f6b93c); color: var(--ink); border-color: #fff0c0; }
.t-choice { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.t-text.label { font-size: 15px; font-weight: 800; color: var(--dim); }
/* the main menu */
.t-screen.menu { gap: 12px; justify-content: flex-start; padding-top: 0; }
.t-link.back { background: #1c1030; border-color: #8a63d6; }
.t-box.scene { position: relative; align-self: stretch; margin: 0 -10px; flex: 1 1 260px; min-height: 190px; overflow: hidden; } .t-art.cover { position: absolute; inset: 0; } .t-art.cover > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; bottom: 10px; text-align: center; font-size: clamp(40px, 9vw, 76px); line-height: .95; color: #fff; -webkit-text-stroke: 8px #140a28; paint-order: stroke fill; } .t-title.logo b { color: var(--gold); }
.t-text.tagline { font-size: 18px; font-weight: 700; text-align: center; padding: 0 12px; } .t-col.stack { width: min(720px, 94vw); gap: 8px; align-items: center; } .t-col.stack > .t-button { width: min(400px, 100%); min-height: 62px; font-size: 22px; margin-top: 4px; }
.t-row.three { gap: 8px; width: min(600px, 100%); justify-content: center; margin-top: 4px; } .t-row.three .t-button { flex: 1; padding: 6px 8px; font-size: 17px; }
/* a card */
.t-card { --cw: var(--h); width: var(--cw); height: calc(var(--cw) * 1.32); border-radius: calc(var(--cw) * .1); border: 2px solid #0006; position: relative; flex: none; overflow: hidden; color: #fff; background: linear-gradient(color-mix(in srgb, var(--e, #5a3a92) 78%, #fff) 0%, var(--e, #5a3a92) 48%, color-mix(in srgb, var(--e, #5a3a92) 45%, #0d0720) 100%); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; text-align: center; cursor: pointer; }
.s-pic { position: absolute; left: 0; right: 0; top: 9%; font-size: calc(var(--cw) * .5); line-height: 1.1; white-space: nowrap; } .t-card.magic .s-pic { font-size: calc(var(--cw) * .27); top: 24%; }
.s-name { font-weight: 800; font-size: max(11px, calc(var(--cw) * .118)); line-height: 1.05; padding: 0 3px; text-wrap: balance; } .s-hp { font-size: max(11px, calc(var(--cw) * .115)); font-weight: 700; padding: 1px 3px 4px; white-space: nowrap; } .s-hp .t-row { gap: 4px; }
.s-price { position: absolute; z-index: 1; top: 3px; left: 3px; } .t-token { display: inline-flex; align-items: center; font-weight: 900; } .s-price .t-token { flex-direction: row-reverse; gap: 1px; background: #1c1030; border-radius: 99px; padding: 1px 6px; font-size: max(12px, calc(var(--cw) * .13)); } .s-price .t-token.some { background: var(--gold); color: var(--ink); }
.t-gauge { height: 8px; border-radius: 4px; background: #0007; overflow: hidden; } .t-gauge i { display: block; height: 100%; transition: width .4s; } .s-bar { width: 88%; padding-bottom: 4px; } .s-fill { position: absolute; left: 0; right: 0; bottom: 0; } .t-gauge.pour { border-radius: 0; height: 6px; } .t-gauge.pour i { background: var(--gold); }
.s-dmg { font-size: max(11px, calc(var(--cw) * .115)); font-weight: 800; padding-bottom: 5px; } .s-dmg:empty { display: none; }
.s-stamina { font-size: 13px; font-weight: 800; padding-bottom: 3px; }
.t-card.can { box-shadow: 0 0 0 3px #fff8, 0 0 14px #ffffff70; } .t-card.sel { outline: 4px solid var(--gold); outline-offset: 1px; z-index: 2; } .t-card.aim { outline: 4px solid var(--mine); outline-offset: 1px; animation: sa-call 1s infinite alternate; } @keyframes sa-call { to { filter: brightness(1.35); } } .t-card.dim { opacity: .5; }
.t-card.down { background: repeating-linear-gradient(45deg, #241447 0 8px, #34205f 8px 16px); border-color: #8a63d6; } .t-card.down .s-pic { top: 26%; font-size: calc(var(--cw) * .4); }
.t-card.empty { background: none; border: 3px dashed #ffffff60; justify-content: center; cursor: default; }
.t-card.mini { --cw: var(--m); height: var(--mh); } .mini .s-pic { font-size: min(calc(var(--cw) * .42), calc(var(--mh) * .4)); top: 3%; } .mini .s-name { font-size: max(10px, calc(var(--cw) * .115)); width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .mini .s-bar { padding-bottom: 5px; } .mini .t-gauge { height: 6px; } .t-card.mini .s-hp { padding: 0 2px 2px; }
.t-card.belt { --cw: var(--b); height: var(--bh); } .t-card.belt.far { --cw: var(--r); height: calc(var(--r) * 1.05); } 
.belt.far .s-pic { font-size: calc(var(--cw) * .42); top: 10%; } .belt.far .s-hp { display: none; } .belt.far .s-name { padding-bottom: 8px; }
.t-card.fighter { --cw: var(--f); height: var(--fh); border-width: 3px; border-color: #fff9; } .fighter .s-name { font-family: var(--serif); font-size: max(13px, calc(var(--cw) * .1)); -webkit-text-stroke: 3px #0009; paint-order: stroke fill; } .fighter .s-hp { font-size: calc(var(--cw) * .095); } .fighter .s-bar { width: 84%; padding-bottom: 9px; } .fighter .t-gauge { height: 12px; border-radius: 6px; } .fighter .s-pic { font-size: min(calc(var(--cw) * .7), calc(var(--fh) * .42)); top: 4%; }
.t-card.pickme { --cw: min(calc((100vw - 80px) / 5), 190px, 25vh); } .s-many { position: absolute; z-index: 1; top: 3px; right: 6px; font-weight: 900; font-size: calc(var(--cw) * .15); } .t-sheet .t-card.pickme { --cw: min(calc((min(94vw, 640px) - 70px) / 3), 170px); } .t-card.magic { color: #fff; }
/* the table */
.t-screen.table { overflow: hidden; } .t-col.upper, .t-col.lower { width: min(100%, 1000px); gap: 8px; align-items: stretch; } .t-col.upper { flex: 1; min-height: 0; } .t-screen.wide { flex-direction: row; } .wide .t-col.upper, .wide .t-col.lower { flex: 1 1 0; min-width: 0; height: 100%; } .wide .t-col.lower { justify-content: space-between; }
.t-bar { display: flex; align-items: center; gap: 12px; flex: none; } .t-title.here { font-size: 22px; flex: 1; } .t-text.counts { font-size: 15px; font-weight: 700; color: var(--dim); }
.t-row.labels { justify-content: space-between; margin-bottom: 3px; } .t-text.end { opacity: .8; } .t-col.wildbox { flex: none; } .t-zone.wild { display: flex; gap: var(--gap); } .t-row.river { gap: var(--gap); } .t-card.belt.gone { margin-left: auto; border: 3px dashed #ffb199; } .t-card.gone.none .s-name { font-size: 13px; color: var(--dim); } .theirs .t-card.belt.gone { margin-left: 0; } .wildbox.theirs .t-row.labels { justify-content: flex-start; gap: 14px; } .wildbox.theirs .t-text.end { display: none; }
.t-row.arena { flex: 1; min-height: 0; align-items: flex-start; justify-content: space-between; } .t-text.vs { font-family: var(--serif); font-weight: 900; font-size: 26px; color: var(--gold); font-style: italic; align-self: center; }
.t-col.side { gap: 6px; position: relative; } .t-row.ranks { gap: 6px; align-items: stretch; } .side.theirs .t-row.ranks { flex-direction: row-reverse; } .t-zone.bench { display: flex; flex-direction: column; gap: 5px; width: var(--m); min-height: calc(var(--m) * 1.1); } .t-text.none, .t-none .t-text { font-size: 13px; font-weight: 700; color: var(--dim); text-align: center; border: 2px dashed #ffffff30; border-radius: 10px; padding: 12px 2px; }
.t-row.plate { justify-content: space-between; align-items: center; gap: 8px; background: #140a2ecc; border: 2px solid #ffffff30; border-radius: 14px; padding: 4px 12px; min-height: 38px; } .t-row.plate.turn { border-color: var(--gold); box-shadow: 0 0 12px #ffcf5c60; } .t-text.who { font-weight: 900; font-size: 18px; } .t-pip { font-size: 18px; } .t-meter .t-none { font-weight: 900; color: #ffb199; }
.t-row.attacks { gap: 6px; min-height: 58px; } .t-row.attacks > * { flex: 1 1 0; min-width: 0; } .t-button.attack { min-height: 58px; padding: 4px 6px; border-radius: 14px; font-size: 17px; background: #24508f; border-color: #7fb4ff; } .t-button.attack.strong { background: #9c2f4f; border-color: #ff9db5; } .t-button.attack.off { opacity: .5; } .t-button.attack.can { box-shadow: 0 0 0 2px #fff, 0 0 16px #ffffff80; } .t-button.attack b b { font-size: 1.2em; }
.t-text.their { font-size: 15px; font-weight: 700; text-align: center; background: #140a2e99; border-radius: 12px; padding: 7px 4px; line-height: 1.25; color: var(--dim); } .t-text.their b { color: #fff; }
.t-button.news { flex: none; min-height: 50px; max-height: 66px; overflow: hidden; font-size: 16px; font-weight: 700; background: #10313fcc; border: 0; border-left: 6px solid var(--mine); border-radius: 12px; align-items: flex-start; text-align: left; } .t-button.news.foe { background: #46182acc; border-left-color: var(--foe); }
.t-row.panel { gap: 10px; min-height: 118px; background: #140a2ee6; border: 2px solid #8a63d6; border-radius: 16px; padding: 8px 10px 8px 14px; align-items: center; } .t-text.about { flex: 1; font-size: 16px; line-height: 1.32; } .t-text.about > b:first-child { font-size: 20px; font-family: var(--serif); } .t-col.deeds { gap: 6px; } .t-col.deeds .t-button { min-width: 176px; min-height: 50px; padding: 4px 14px; }
.t-row.cardline { gap: 10px; justify-content: space-between; align-items: flex-end; min-height: calc(var(--h) * 1.32); } .t-row.cardsrow { gap: 6px; flex: 1; min-width: 0; } .t-zone.hand { display: flex; } .t-zone.hand .t-card + .t-card { margin-left: calc(var(--h) * -.6); } .t-zone.hand:not(.played) .t-card + .t-card { margin-left: 4px; } .t-card.spent { filter: brightness(.8) saturate(.7); } .t-row.shops { gap: 6px; }
.t-row.purse { gap: 12px; align-items: stretch; } .t-token.orb { flex: none; min-width: 130px; justify-content: center; gap: 8px; font-size: 32px; font-family: var(--serif); background: radial-gradient(circle at 40% 30%, #a783ff, #5a2fb8); border: 2px solid #d5c2ff; border-radius: 16px; } .t-token.orb i { font-size: 26px; } .t-button.end { flex: 1; max-width: 400px; margin-left: auto; min-height: 60px; font-size: 22px; } .t-button.end:not(.now):not(.armed) { background: #3b2170; color: #fff; border-color: #8a63d6; }
/* choosing shields */
.t-screen.hiding { justify-content: flex-start; } .hiding .t-bar { align-self: stretch; } .t-title.ask { font-size: clamp(28px, 5vw, 44px); margin-top: auto; } .t-text.say { font-size: 17px; line-height: 1.35; text-align: center; max-width: 640px; } .t-zone.offer, .t-row.offer { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; } .hiding .t-row.offer { margin-bottom: auto; max-width: 1060px; }
/* the phone */
.phone .t-title.here { font-size: 18px; } .phone .t-text.counts { font-size: 13px; } .phone .t-text.label { font-size: 13px; } .phone .t-text.vs { font-size: 18px; } .phone .t-row.plate { padding: 2px 8px; flex-wrap: nowrap; } .phone .t-text.who { font-size: 14px; } .phone .t-pip { font-size: 12px; } .phone .t-meter { white-space: nowrap; }
.phone .t-button.attack, .phone .t-text.their { font-size: 13px; padding: 3px; } .phone .t-button.attack small { font-size: 12px; } .phone .t-button.news { font-size: 13px; padding: 4px 10px; } .phone .t-row.panel { min-height: 104px; padding: 6px 8px; gap: 6px; } .phone .t-text.about { font-size: 13px; } .phone .t-text.about > b:first-child { font-size: 16px; } .phone .t-col.deeds .t-button { min-width: 124px; font-size: 16px; padding: 4px 8px; } .phone .t-button small { font-size: 12px; }
.phone .t-col.upper, .phone .t-col.lower { gap: 5px; } .t-screen.phone { gap: 5px; padding-left: 6px; padding-right: 6px; } .phone .t-zone.played:not(.trims) { display: none; } .phone .belt .s-pic { font-size: calc(var(--cw) * .42); top: 15%; } .phone .belt .s-name { font-size: 10.5px; } .phone .t-card.mini .s-name { display: none; } .phone .t-card.mini .s-pic { font-size: calc(var(--mh) * .46); } .phone .held .s-pic { font-size: calc(var(--cw) * .42); top: 8%; } .phone .held .s-name { font-size: 10px; } .phone .belt.far .s-pic { top: 6%; } 
@media (max-width: 599px) { .t-root .t-card.pickme { --cw: min(calc((100vw - 50px) / 3), 14.5vh); } .t-button.chip { padding: 0 12px; font-size: 15px; } .t-choice { gap: 6px; } }
/* pop-ups and notes */
.t-sheet { width: min(640px, 94vw); background: linear-gradient(#34205f, #1c1036); border: 2px solid #8a63d6; border-radius: 22px; padding: 18px; gap: 12px; } .t-sheet .t-head { font-size: 26px; text-align: center; } .t-page { font-size: 17px; line-height: 1.4; } .t-page h3 { font-family: var(--serif); font-size: 26px; color: var(--gold); } .t-page ul { padding-left: 20px; margin: 8px 0; } .t-page li { margin-bottom: 5px; }
.t-col.rule { gap: 6px; align-items: center; } .t-text.why { font-size: 15px; color: var(--dim); text-align: center; } .t-scroll.story { max-height: 60vh; display: flex; flex-direction: column; gap: 6px; } .t-text.line { font-size: 16px; line-height: 1.3; padding: 6px 10px; border-left: 5px solid var(--mine); background: #ffffff12; border-radius: 8px; } .t-text.line.foe { border-left-color: var(--foe); }
.t-toast { background: #fff4d2; color: var(--ink); font-weight: 800; font-size: 18px; padding: 12px 20px; border-radius: 16px; text-align: center; width: max-content; max-width: 90vw; bottom: 45%; }
.t-tip { width: min(460px, 88vw); background: #fff4d2; color: var(--ink); border: 4px solid var(--gold); border-radius: 18px; padding: 14px 18px; font-size: 18px; line-height: 1.35; box-shadow: 0 14px 40px #000a; }
.t-rise.harm { color: #ffd9d0; -webkit-text-stroke: 6px #7a1020; paint-order: stroke fill; font-size: 60px; text-shadow: none; } .t-rise.huge { font-size: 92px; } .t-rise.gold { color: var(--gold); font-size: 30px; } .t-rise.word { font-family: var(--serif); font-style: italic; font-size: clamp(32px, 6vw, 56px); -webkit-text-stroke: 7px #2a1048; paint-order: stroke fill; text-shadow: none; }
`;

;
/* ==== games/shadow-academy/table.js ==== */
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
  const choices = t => { const c = Object.assign({ level: 'medium', mine: 'any', rival: 'any' }, t.keep('choices', {})); return Object.assign(c, { level: c.level === 'friend' ? c.was || 'medium' : c.level, here: t.who === 'here', rules: E.clean(c.rules) }); };
  function start(c) {
    const friend = c.here;
    return { players: friend ? [{ kind: 'human', name: 'Player 1' }, { kind: 'human', name: 'Player 2' }] : [{ kind: 'human', name: 'You' }, { kind: 'bot', level: c.level, name: 'Rival' }], options: Object.assign({ wilds: [c.mine, c.rival] }, c.rules) };
  }
  const change = (t, x) => ({ run: () => t.save('choices', Object.assign(choices(t), x)) });
  const wilds = [['any', '🎲', { note: 'Any' }]].concat(Object.entries(D.wilds).map(([k, w]) => [k, w.icon, { note: w.name }]));
  // a new duel, one question after the other (Patrick, January 1, 2027; until then all of it stood on the main menu)
  function setUp(t) {
    const c = choices(t), levels = LEVELS.filter(l => l[0] !== 'friend');
    return t.paged([t.head('New duel'), t.setUp({
      who: { ask: 'Who do you duel?', kids: { bot: t.pick(c.level, levels, level => change(t, { level }), { name: 'level' }) } },
      asks: [
        { ask: 'Which wilds?', kids: [t.part2('Yours', t.pick(c.mine, wilds, mine => change(t, { mine }), { name: 'mine' })), t.part2('Your rival’s', t.pick(c.rival, wilds, rival => change(t, { rival }), { name: 'rival' }))] },
      ],
      play: start(c), word: 'Start the duel', look: 'go',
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
  const menu = t => t.menu([t.button('What happened', { open: 'story' }), 'settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the duel', { look: 'go', close: true })]);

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
    who: { bot: true, here: true, online: true, was: t => ((t.keep('choices', {}) || {}).level === 'friend' ? 'here' : 'bot') },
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

;
/* ==== games/shadow-academy/achievements.js ==== */
// No achievements yet, and no button for them: this game is not far enough (spec/achievements.md). Once Patrick has said what beating it is, they go here.
TL.achievements.define('shadow-academy', []);

;
/* ==== games/shadow-academy/game.js ==== */
/* =====================================================================
   Shadow Academy on the engine (TL.defineGame): the rules are rules.js, the computer players bots.js, the table table.js (drawn by the
   engine). A bare prototype of Patrick's deckbuilder duel: NOTES.md says what is his and what is a placeholder until he decides.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL, D = GAME_DATA, E = ShadowRules, P = ShadowAcademyPieces, R = D.rules, Z = TL.zones;

  const Game = TL.defineGame({
    id: 'shadow-academy', version: 1, title: D.title, tagline: 'Build the wild. Recruit your creatures. Win the duel.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 2, max: 2, colours: ['Purple', 'Teal'] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table',
    table: ShadowAcademyTable,          // the table, the main menu and the pop-ups (table.js, theme.js)
    // (the same in short, for the engine's own help page; the table's page, table.js, follows the rules chosen for this duel)
    help: [
      `Recruit creatures from your wild and break through your rival\u2019s ${R.shields} shields. One more strike after the last shield wins.`,
      `Each turn, the magic cards in your hand of ${R.hand} are magic to spend. Put it on cards in your wild, over several turns if you like: paid in full, a creature joins your side and a spell your deck.`,
      'Once a turn your fighter attacks, for free or harder for magic. Damage stays on a creature. An element does double damage to the one that is weak to it. Once a turn you may switch fighters; the one you switch in rests.',
      'When your turn ends a new card comes into your wild, and the oldest leaves it: one more turn to pay for it, then the magic on it is lost.',
    ].join('\n\n'),
    setup: o => E.setup({ rng: o.seed }, Game, o),
    moves: E.moves, legalMoves: E.legalMoves,
    active: s => (s.over ? [] : [s.turn]),
    result: s => (s.over ? (s.winner < 0 ? { winners: [0, 1], reason: s.why } : { winner: s.winner, reason: s.why }) : null),
    bots: ShadowBots,
    banner: v => (v.phase === 'shields' ? 'Choose your shields' : `Round ${v.round}`),
    resultText: (s, names) => ({ title: s.winner < 0 ? 'A draw' : (names[s.winner] === 'You' ? 'You win!' : names[s.winner] + ' wins!'), lines: names.map((n, i) => `${n}: ${Z.count(s, Z.at('shields', i))} shields left`) }),
    // Undo may not take back a card that was turned up, drawn or shuffled, nor a turn that has ended
    undoStops: TL.changed(s => [s.rng, s.turn, s.round, s.order.map(i => [Z.count(s, Z.at('wild', i)), Z.count(s, Z.at('shields', i))])]),
    sounds: { put: 'coin', buy: 'coin', shield: 'place', send: 'place', swap: 'flip', play: 'place', end: 'draw' },
    soundFor: (before, after, mv) => (mv.move !== 'fight' ? undefined : after.told[after.told.length - 1].what === 'crack' ? [{ name: 'roll', rate: .7 }, { name: 'miss', after: 500 }] : { name: 'roll', rate: mv.args.big ? .6 : .9 }),
    fxFor: (before, after) => after.told.filter(e => e.n > before.tells),          // (what happened, in order: table.js says how it looks)
    // the computer takes its time, so that you can see each thing it does; longer after a blow
    botWait: s => { const e = s.told[s.told.length - 1]; if (s.phase === 'shields') return 220; return !e ? 500 : ['hit', 'crack'].includes(e.what) ? 1700 : e.what === 'left' ? 1000 : 900; },
    score: (s, seat) => E.strength(s, seat),          // how strong a seat stands: only for the fairness tool (does whoever is ahead early win?)
    check(s) { const bad = Z.problems(s); if (bad.length) return bad[0]; if (Z.all(s).length !== total) return 'a card is lost'; if (s.magic < 0) return 'magic below nothing'; return null; },
  });
  const total = P.components.reduce((a, c) => a + c.count, 0);
  root.ShadowAcademyGame = Game;
  if (typeof module !== 'undefined' && module.exports) module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);

;
