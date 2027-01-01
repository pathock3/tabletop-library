/* =====================================================================
   Zombie Force 2: the rules, on the engine's zones (modules/zones.js). Seats sit clockwise: seat + 1 is on your left, seat - 1 on your right.
   Red bridges point counter-clockwise (to the right), black ones clockwise (to the left). Between two neighbours there is one Worksite of each colour, so each is
   known by the base it leads INTO: the zone 'red@2' holds the cards of the red Worksite (or, once built, the bridge) into the base of seat 2, whose red Leader it takes.
   State: { rng, seats, people, need (matches to win, only where it isn't 3), match, wins: [by seat], phase: draw | play | scored | over, turn, first, out: [seats, in the order they went],
     bridges: { red: { <base>: { by, low, ace, leader } }, black }, last: what just happened, did: [what each did in their last turn], places, zones }
   Zones: red-deck, black-deck, red-discard, black-discard, hand@seat, leaders@seat, won@seat (captured, face down), red@seat, black@seat
   ===================================================================== */
const ZombieRules = (() => {
  const TL = globalThis.TL, D = GAME_DATA, Z = TL.zones, at = Z.at, C52 = () => TL.deck52, COLOURS = ['red', 'black'], other = c => (c === 'red' ? 'black' : 'red');
  const colour = p => C52().colour(p), rank = p => C52().rank(p), isAce = p => rank(p) === 1, isJack = p => rank(p) === 11, isResource = p => rank(p) >= D.low && rank(p) <= D.high;
  const items = (s, z) => s.zones[z].items, step = (s, seat, k) => ((seat + k) % s.seats + s.seats) % s.seats, dir = c => (c === 'red' ? -1 : 1);
  const alive = s => [...Array(s.seats).keys()].filter(i => !s.out.includes(i)), built = (s, c, base) => !!s.bridges[c][base], length = s => D.straight[s.seats];
  // your active Worksite of a colour: the first one in its direction that has no bridge yet, said as the base it leads into (null: every enemy Leader of that colour is gone)
  function active(s, seat, c) { for (let k = 1; k < s.seats; k++) { const base = step(s, seat, dir(c) * k); if (!built(s, c, base)) return base; } return null; }
  const builders = (s, c, base) => alive(s).filter(i => active(s, i, c) === base);
  // where your Jack of a colour works: the Worksite into your own base, or, once there is a bridge, the one on the other side of it (never your own first Worksite)
  function jackAt(s, seat, c) { for (let k = 0; k < s.seats - 1; k++) { const base = step(s, seat, -dir(c) * k); if (!built(s, c, base)) return base; } return null; }
  const ranks = (s, c, base) => items(s, at(c, base)).map(rank);
  // the straights a card would complete there: the lowest number of each (an ace stands for the one number that is missing)
  function straights(s, card, c, base) {
    const have = new Set(ranks(s, c, base)), n = length(s), out = [];
    for (let low = D.low; low + n - 1 <= D.high; low++) { const miss = Array.from({ length: n }, (_, i) => low + i).filter(r => !have.has(r)); if (miss.length === 1 && (isAce(card) || miss[0] === rank(card))) out.push(low); }
    return out;
  }
  // where a card may be built: { colour, base }, or null
  function site(s, seat, card) {
    const own = colour(card), c = isAce(card) && active(s, seat, own) === null ? other(own) : own, base = active(s, seat, c); if (base === null || isJack(card)) return null;
    if (isAce(card)) return straights(s, card, c, base).length ? { colour: c, base } : null;
    return ranks(s, c, base).includes(rank(card)) ? null : { colour: c, base };
  }
  // the resource in a Worksite into your own base that this card takes away
  const match = (s, seat, card) => { const c = colour(card); return isResource(card) && !built(s, c, seat) ? items(s, at(c, seat)).find(p => rank(p) === rank(card)) || null : null; };
  const jackHits = (s, seat, card) => { if (!isJack(card)) return null; const c = colour(card), base = jackAt(s, seat, c); return base !== null && items(s, at(c, base)).length ? { colour: c, base } : null; };
  // why a card may be exchanged (null: it may not)
  function exchangeable(s, seat, card) {
    const c = colour(card), base = active(s, seat, c);
    return isAce(card) || isJack(card) ? 'special' : base === null ? 'gone' : ranks(s, c, base).includes(rank(card)) ? 'double' : null;
  }
  const canDraw = (s, c) => items(s, c + '-deck').length + items(s, c + '-discard').length > 0;
  function refill(s, random) { for (const c of COLOURS) if (!items(s, c + '-deck').length && items(s, c + '-discard').length) { Z.moveAll(s, c + '-discard', c + '-deck'); Z.shuffle(s, c + '-deck', random); } }
  const toss = (s, p) => Z.move(s, p, colour(p) + '-discard');
  // what just happened, and (`did`) what everybody did in their last turn, a card drawn aside
  const tell = (s, x) => { s.last = Object.assign({ n: (s.last ? s.last.n : 0) + 1, seat: s.turn }, x); s.did = (s.did || []).filter(d => d.seat !== s.turn || (x.what !== 'draw' && d.what === 'exchange')).concat(x.what === 'draw' ? [] : s.last); };

  function deal(s, random) {
    s.match++; s.out = []; s.bridges = { red: {}, black: {} }; s.places = null; s.last = null; s.did = []; s.zones = {};
    for (const c of COLOURS) {
      Z.make(s, c + '-deck', { kind: 'pile', face: 'down' }); Z.make(s, c + '-discard', { kind: 'pile', face: 'up' });
      Z.add(s, c + '-deck', TL.deck52.ids({ suits: D.suits[c], ranks: TL.deck52.RANKS.slice(0, 11) })); Z.shuffle(s, c + '-deck', random);
    }
    for (let i = 0; i < s.seats; i++) for (const [name, kind, face] of [['hand', 'hand', 'owner'], ['leaders', 'row', 'up'], ['won', 'pile', 'down'], ['red', 'row', 'up'], ['black', 'row', 'up']]) Z.make(s, at(name, i), { kind, face, owner: i });
    for (const c of COLOURS) { const L = random.shuffle(TL.deck52.ids({ suits: D.suits[c], ranks: ['q', 'k'] })); for (let i = 0; i < s.seats; i++) Z.add(s, at('leaders', i), L[i]); }          // (the ones nobody has are out of the game)
    for (let i = 0; i < s.seats; i++) for (const c of D.hand) Z.moveTop(s, c + '-deck', at('hand', i));
    s.turn = s.first = random.int(0, s.seats - 1); s.phase = 'draw';
  }
  function setup(o) {
    const people = (o.players || []).map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0), n = o.seats;
    const s = { rng: o.seed, seats: n, people: people.length ? people : [...Array(n).keys()], match: 0, wins: Array(n).fill(0) }; deal(s, TL.random(s)); return s;
  }
  const need = s => s.need || D.wins;          // the matches that win the game (a level of the campaign may have its own)
  const taken = (s, i) => items(s, at('won', i)).length;
  // the most Leaders win; a tie goes to whoever survived longest
  function finish(s) {
    const stay = i => (s.out.includes(i) ? s.out.indexOf(i) : s.seats); s.places = [...Array(s.seats).keys()].sort((a, b) => taken(s, b) - taken(s, a) || stay(b) - stay(a));
    s.wins[s.places[0]]++; s.phase = s.wins[s.places[0]] >= need(s) ? 'over' : 'scored';
  }
  function endTurn(s, random) {
    if (alive(s).length === 1) return finish(s);
    refill(s, random); do { s.turn = step(s, s.turn, 1); } while (s.out.includes(s.turn));
    s.phase = COLOURS.some(c => canDraw(s, c)) ? 'draw' : 'play';          // (not a card left to draw: only play)
  }
  // the bridge stands: only its straight stays (the lowest one, when it came out longer), the Leader is taken, and whoever has none left is out
  function finished(s, { colour: c, base }, card, low, random) {
    const z = at(c, base), n = length(s), num = p => (p === card && isAce(card) ? Array.from({ length: n }, (_, i) => low + i).find(r => !ranks(s, c, base).includes(r)) : rank(p));
    const ace = isAce(card) ? num(card) : undefined;
    for (const p of items(s, z).slice()) { const r = p === card && ace ? ace : rank(p); if (r < low || r >= low + n) toss(s, p); }
    const leader = items(s, at('leaders', base)).find(p => colour(p) === c); s.bridges[c][base] = Object.assign({ by: s.turn, low, leader }, ace ? { ace } : {}); Z.move(s, leader, at('won', s.turn));
    const gone = !items(s, at('leaders', base)).length; if (gone) { s.out.push(base); for (const p of items(s, at('hand', base)).slice()) toss(s, p); }
    tell(s, { what: 'bridge', colour: c, base, card, gone }); endTurn(s, random);
  }

  const holds = (s, seat, card) => items(s, at('hand', seat)).includes(card);
  const moves = {
    draw(s, { colour: c }, ctx) { if (s.phase !== 'draw') return 'not now'; if (!canDraw(s, c)) return 'none left'; refill(s, ctx.random); Z.moveTop(s, c + '-deck', at('hand', ctx.seat)); s.phase = 'play'; tell(s, { what: 'draw', colour: c }); },
    build(s, { card }, ctx) {
      const w = s.phase === 'play' && holds(s, ctx.seat, card) && site(s, ctx.seat, card); if (!w) return 'not there';
      const lows = straights(s, card, w.colour, w.base); Z.move(s, card, at(w.colour, w.base));
      if (!lows.length) { tell(s, { what: 'build', colour: w.colour, base: w.base, card }); return endTurn(s, ctx.random); }
      finished(s, w, card, lows[0], ctx.random);
    },
    defend(s, { card }, ctx) { const p = s.phase === 'play' && holds(s, ctx.seat, card) && match(s, ctx.seat, card); if (!p) return 'nothing to take away'; toss(s, p); toss(s, card); tell(s, { what: 'defend', colour: colour(card), base: ctx.seat, card }); endTurn(s, ctx.random); },
    jack(s, { card }, ctx) { const w = s.phase === 'play' && holds(s, ctx.seat, card) && jackHits(s, ctx.seat, card); if (!w) return 'nothing to take away'; for (const p of items(s, at(w.colour, w.base)).slice()) toss(s, p); toss(s, card); tell(s, { what: 'jack', colour: w.colour, base: w.base, card }); endTurn(s, ctx.random); },
    exchange(s, { card, colour: c }, ctx) { if (s.phase !== 'play' || !holds(s, ctx.seat, card) || !exchangeable(s, ctx.seat, card)) return 'this card may not be exchanged'; toss(s, card); refill(s, ctx.random); if (!items(s, c + '-deck').length) return 'none left'; Z.moveTop(s, c + '-deck', at('hand', ctx.seat)); tell(s, { what: 'exchange', colour: c, card, times: s.last && s.last.what === 'exchange' && s.last.seat === s.turn ? (s.last.times || 1) + 1 : 1 }); },
    discard(s, { card }, ctx) { if (s.phase !== 'play' || !holds(s, ctx.seat, card)) return 'not now'; toss(s, card); tell(s, { what: 'discard', card }); endTurn(s, ctx.random); },
    next(s, m, ctx) { if (s.phase !== 'scored') return 'not now'; deal(s, ctx.random); },
  };
  function legal(s, seat) {
    if (s.phase === 'scored') return s.people.includes(seat) ? [{ move: 'next', ui: { tap: 'next' } }] : [];
    if (s.phase === 'over' || seat !== s.turn) return [];
    if (s.phase === 'draw') return COLOURS.filter(c => canDraw(s, c)).map(c => ({ move: 'draw', args: { colour: c }, ui: { tap: 'draw-' + c } }));
    return items(s, at('hand', seat)).flatMap(card => {
      if (card === '?') return []; const one = (move, more = {}, id = '') => ({ move, args: Object.assign({ card }, more), ui: { tap: `${move}-${card}${id}` } });
      return [site(s, seat, card) && one('build'), match(s, seat, card) && one('defend'), jackHits(s, seat, card) && one('jack'),
        ...(exchangeable(s, seat, card) ? COLOURS.filter(c => canDraw(s, c) || colour(card) === c).map(c => one('exchange', { colour: c }, '-' + c)) : []), one('discard')].filter(Boolean);
    });
  }
  return { COLOURS, other, colour, rank, isAce, isJack, isResource, items, step, alive, built, length, active, builders, jackAt, ranks, straights, site, match, jackHits, exchangeable, canDraw, setup, need, taken, moves, legal };
})();
