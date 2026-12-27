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
