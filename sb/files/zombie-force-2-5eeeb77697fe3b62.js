/* ==== games/zombie-force-2/data.js ==== */
/* =====================================================================
   Zombie Force 2: The Invasion: every number of the rules, from Patrick's rulebook (a PDF of four pages). The game is played with a standard deck of cards.
   ===================================================================== */
const GAME_DATA = {
  title: 'Zombie Force 2', subtitle: 'The Invasion', tagline: 'Build bridges into enemy bases. Capture their leaders.',
  players: [2, 4], straight: { 2: 5, 3: 4, 4: 3 },          // how long a bridge is, by the number of players
  wins: 3, hand: ['red', 'black'],                           // matches to win the game; the cards everybody starts with
  suits: { red: ['hearts', 'diamonds'], black: ['clubs', 'spades'] }, low: 2, high: 10,
  colours: [['Green', '#6fcf5b'], ['Orange', '#f2953a'], ['Blue', '#4fa8ec'], ['Pink', '#ea6fb4']], 
  // how well the computers play (bots.js), by the library's levels (engine/modules/rivals.js: their names stand there). slip: how often in a turn they build with whatever fits, without thinking
  dials: { casual: { slip: 1 }, capable: { slip: .75 }, skilled: { slip: .5 }, expert: { slip: .25 }, master: { slip: 0 } },
  beginner: { slip: .6 },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js zombie-force-2 --climb)
  // The campaign (Patrick, January 1, 2027, yes to five levels: "more rivals and longer matches"). Who they are is Claude's. An id never changes: it is in people's progress.
  // who: your rivals; wins: how many matches win the game (3 in any other game); ai: how well these play. misses: how often Rex overlooks a bridge it could finish
  campaign: [
    { id: 'rex', name: 'Rex', what: 'Forgets where the bridge was going', who: ['Rex'], wins: 1, level: 'casual', ai: { slip: 1, misses: .9 } },
    { id: 'vera', name: 'Vera', what: 'Never wastes a plank', who: ['Vera'], wins: 2, level: 'capable', ai: { slip: .8 } },
    { id: 'twins', name: 'Bolt and Mags', what: 'Two gangs, one appetite', who: ['Bolt', 'Mags'], wins: 2, level: 'skilled', ai: { slip: .65 } },
    { id: 'night', name: 'The night shift', what: 'They never sleep', who: ['Vera', 'Bolt', 'Mags'], wins: 2, level: 'expert', ai: { slip: .35 } },
    { id: 'command', name: 'The high command', what: 'They planned the invasion', who: ['Grave', 'Mold'], wins: 3, level: 'master', ai: { slip: 0 } },
  ],
  // a line about each, what they say, and how they look: shirt, skin, and what they wear (table.js, ghoul)
  people: {
    Rex: { what: 'Forgets where the bridge was going', shirt: '#b3202f', skin: '#8fc46a', wears: 'plaster', says: { score: ['Got one! Which one was it?', 'Oh! It worked!'], lose: 'Was that one mine?', yours: 'Hey, nice bridge.', win: 'I won? I won!', beaten: 'What were we playing?' } },
    Vera: { what: 'Never wastes a plank', shirt: '#4f7fb8', skin: '#a3cf74', wears: 'hat', says: { score: ['Built to last.', 'Measured twice.'], lose: 'That one was load bearing.', yours: 'Solid work.', win: 'Good wood wins.', beaten: 'I’ll need more planks.' } },
    Bolt: { what: 'Runs on batteries', shirt: '#c98a2e', skin: '#7fb9a8', wears: 'bolts', says: { score: ['Zap!', 'Fully charged!'], lose: 'Ow. Short circuit.', yours: 'Shocking.', win: 'Maximum power!', beaten: 'Battery low…' } },
    Mags: { what: 'Always hungry', shirt: '#8a4fb0', skin: '#b5cf6a', wears: 'bow', says: { score: ['Tasty.', 'Is there more?'], lose: 'I was saving that one!', yours: 'Save me a bite.', win: 'I’m full. For now.', beaten: 'Still hungry.' } },
    Grave: { what: 'The general. Has never lost a leader', shirt: '#3d4a2e', skin: '#9fb08a', wears: 'cap', says: { score: ['Exactly as planned.', 'Forward!'], lose: 'That was not in the plan.', yours: 'Enjoy it, soldier.', win: 'Dismissed.', beaten: 'I salute you.' } },
    Mold: { what: 'The major. Writes everything down', shirt: '#5b4a32', skin: '#a8b98f', wears: 'glasses', says: { score: ['Noted.', 'As the map shows.'], lose: 'I’ll correct the map.', yours: 'Noted, with regret.', win: 'File that under victory.', beaten: 'This goes in the report.' } },
  },
};

;
/* ==== games/zombie-force-2/rules.js ==== */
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

;
/* ==== games/zombie-force-2/bots.js ==== */
/* =====================================================================
   Zombie Force 2: the computer players. They see their own hand, the table and the discards, like anybody.
   A card that can do something is never thrown away (Patrick, December 29, 2026: "I think they were discarding cards instead of adding to their bridges?"): a useless one is exchanged first, and only what is left over is discarded.
   All five levels are one player, the best there is here (`slip` 0): it builds towards the nearest straight, counts which cards are still to come, likes a Worksite that several numbers
   would finish, plans with the cards it holds, would rather not build where somebody else builds too, and defends its last Leader first. `slip` (data.js) is how often in a turn it does not
   stop to think and builds with whatever fits. A bridge it can finish, it always finishes, but for
   the first rival of the campaign, who overlooks one now and then (`misses`).
   ===================================================================== */
const ZombieBots = (() => {
  const D = GAME_DATA, E = ZombieRules, at = TL.zones.at;
  const fresh = (a, b) => b.last && b.last.what === 'bridge' && (!a.last || a.last.n !== b.last.n || a.match !== b.match) ? b.last : null;          // a bridge that was just finished
  const Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, beginner: D.beginner, people: D.people,
    // what they react to: a Leader captured, theirs lost; and how it goes for them: the matches won, and the Leaders of this one
    moment: (a, b, seat) => { const L = fresh(a, b); return !L ? null : L.seat === seat ? 'score' : L.base === seat ? 'lose' : null; },
    standing: (v, seat) => { const n = Array.from({ length: v.seats }, (_, i) => v.wins[i] / E.need(v) + E.taken(v, i) * .2 - (v.out.includes(i) ? .3 : 0)); return n[seat] - Math.max(...n.filter((_, i) => i !== seat)); },
    skills: [{ name: 'Planning', of: d => 1 - d.slip }] });
  const WORTH = [100, 34, 14, 5, 1, 0];
  // how good a Worksite is: what the nearest straight still needs (only straights whose missing cards are not all gone; and a second and a third one that is near count too: more cards finish it)
  function worth(s, list, ok) {
    const have = new Set(list), n = E.length(s); const all = [];
    for (let low = D.low; low + n - 1 <= D.high; low++) { const miss = Array.from({ length: n }, (_, i) => low + i).filter(r => !have.has(r)); if (!ok || miss.every(ok)) all.push(WORTH[miss.length] + miss.length % 2 * .01); }
    all.sort((a, b) => b - a); const best = (all[0] || 0) + (ok ? .4 * (all[1] || 0) + .2 * (all[2] || 0) : 0);
    return best + [...have].reduce((a, r) => a + .15 * Math.min(4, r - 1, 11 - r), 0);          // (the middle numbers fit more straights)
  }
  // how many more of a number of a colour may still turn up: two of each, less those that lie on the table for good or were just thrown away
  const left = (s, c) => r => 2 - E.items(s, c + '-discard').filter(p => E.rank(p) === r).length - [...Array(s.seats).keys()].filter(b => E.built(s, c, b)).reduce((a, b) => a + E.ranks(s, c, b).filter(x => x === r).length, 0) > 0;
  function value(s, seat, m) {
    const card = m.args.card, c = card && E.colour(card), W = (col, base, list) => worth(s, list, left(s, col)), dear = E.items(s, at('leaders', seat)).length === 1 ? 1.5 : 1;
    const keep = !card ? 0 : E.isAce(card) ? 9 : E.isJack(card) ? (E.built(s, c, seat) ? 0 : 7) : (() => { const w = E.site(s, seat, card); if (!w) return 0; const R = E.ranks(s, w.colour, w.base); return .6 * (W(w.colour, w.base, R.concat(E.rank(card))) - W(w.colour, w.base, R)); })();          // what this card is good for later
    const danger = (col, base, after) => W(col, base, E.ranks(s, col, base)) - W(col, base, after);
    if (m.move === 'build') {
      const w = E.site(s, seat, card), R = E.ranks(s, w.colour, w.base); if (E.straights(s, card, w.colour, w.base).length) return 200 + (E.items(s, at('leaders', w.base)).length === 1 ? 20 : 0);
      const next = R.concat(E.rank(card)), more = E.items(s, at('hand', seat)).filter(p => p !== card && E.colour(p) === w.colour && E.isResource(p) && !next.includes(E.rank(p))).map(E.rank);
      const gain = W(w.colour, w.base, next) - W(w.colour, w.base, R) + .6 * (more.length ? W(w.colour, w.base, next.concat(more)) - W(w.colour, w.base, next) : 0), shared = E.builders(s, w.colour, w.base).length > 1;
      return shared ? gain * .5 : gain;
    }
    if (m.move === 'defend') { const R = E.ranks(s, c, seat); return danger(c, seat, R.filter(r => r !== E.rank(card))) * 1.2 * dear - keep; }
    if (m.move === 'jack') { const w = E.jackHits(s, seat, card); return danger(w.colour, w.base, []) * (w.base === seat ? 1.2 * dear : .3) - 9; }
    return m.move === 'discard' ? -keep : 0;
  }
  // what a card can do; throwing one away only when none can do anything
  const does = moves => { const good = moves.filter(m => ['build', 'defend', 'jack'].includes(m.move)); return good.length ? good : moves.filter(m => m.move === 'discard'); };
  // how many cards it has exchanged in a row this turn: after a few it plays on, because when every card that is left of a colour is useless it would go on for ever
  const swaps = (s, seat) => (s.last && s.last.what === 'exchange' && s.last.seat === seat ? s.last.times || 1 : 0), ENOUGH = 4;
  function pull(s, seat, moves, random) {          // the colour whose Worksite is nearest to a bridge; with both hands full of one, the other
    const good = c => { const base = E.active(s, seat, c); return base === null ? -50 : worth(s, E.ranks(s, c, base).concat(E.items(s, at('hand', seat)).filter(p => E.colour(p) === c && E.isResource(p)).map(E.rank)), left(s, c)) + random.next() * 6 - 4 * E.items(s, at('hand', seat)).filter(p => E.colour(p) === c).length; };
    return moves.slice().sort((a, b) => good(b.args.colour) - good(a.args.colour))[0];
  }
  // without stopping to think: a bridge it can finish, else whatever fits
  function quick(s, seat, moves, random, misses) {
    if (s.phase !== 'play') return random.pick(moves);
    const build = moves.filter(m => m.move === 'build'), ends = m => { const w = m.move === 'build' && E.site(s, seat, m.args.card); return w && E.straights(s, m.args.card, w.colour, w.base).length; }, win = build.find(ends), swap = swaps(s, seat) < ENOUGH ? moves.filter(m => m.move === 'exchange') : [];
    if (win && misses && random.next() < misses) { const others = does(moves).filter(m => !ends(m)).concat(swap); if (others.length) return random.pick(others); }          // (it doesn't see it)
    return win || (build.length && random.next() < .85 ? random.pick(build) : random.pick(does(moves).some(m => m.move !== 'discard') || !swap.length ? does(moves) : swap));
  }
  function choose(s, d, moves, random, ctx, seat) {
    if (random.next() < d.slip) return quick(s, seat, moves, random, d.misses);
    if (s.phase === 'draw') return pull(s, seat, moves, random);
    if (s.phase !== 'play') return moves[0];
    // a card that is no use here goes back for another one, for nothing
    const useless = moves.filter(m => m.move === 'exchange' && ['double', 'gone'].includes(E.exchangeable(s, seat, m.args.card)) && !E.match(s, seat, m.args.card)), jack = moves.filter(m => m.move === 'exchange' && E.isJack(m.args.card) && E.built(s, E.colour(m.args.card), seat) && !E.jackHits(s, seat, m.args.card));
    const best = does(moves).map(m => [value(s, seat, m), random.next(), m]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0];
    if (best[0] < 100 && swaps(s, seat) < ENOUGH && useless.concat(jack).length) return pull(s, seat, useless.concat(jack), random);
    return best[2];
  }
  return { Rivals, choose };
})();

;
/* ==== games/zombie-force-2/pieces.js ==== */
/* =====================================================================
   Zombie Force 2: the physical pieces (spec/tabletop-simulator.md): a standard deck in its two halves, red and black, each with a back of its own, and the kings and queens as Leaders.
   ===================================================================== */
const ZombiePieces = (() => {
  // a hand reaching up out of a grave
  const HAND = '<path d="M11 36V24L6 15Q5 11 9 12L14 19V7Q14 3 17 4L19 17L21 3Q24 1 25 5L25 18L30 8Q34 7 33 11L30 24V36Z" fill="#fbf7ee"/><path d="M4 37H36" stroke="#fbf7ee" stroke-width="3"/>', BACKS = { red: { fill: '#b3202f', line: '#f0a0a8', mark: HAND }, black: { fill: '#22262d', line: '#8b94a1', mark: HAND } };
  const full = TL.deck52.make({ split: true, back: BACKS }), faces = full.faces, components = full.components.map(c => (c.rank > 11 ? Object.assign({}, c, { deck: 'leaders' }) : c));
  const row = (at, label) => ({ kind: 'row', owner: 'seat', at, face: 'up', label });
  const layout = {
    table: [1000, 800],
    zones: { 'red-deck': { kind: 'pile', at: [-120, 0], label: 'Red cards' }, 'black-deck': { kind: 'pile', at: [40, 0], label: 'Black cards' }, 'red-discard': { kind: 'pile', at: [-200, 0], face: 'up', label: 'Red discards' }, 'black-discard': { kind: 'pile', at: [120, 0], face: 'up', label: 'Black discards' },
      'leader-cards': { kind: 'pile', at: [-40, 0], face: 'up', label: 'Leaders: one red and one black each' }, hand: { kind: 'hand', owner: 'seat', at: [0, 0], label: 'Hand' }, leaders: row([0, 60], 'Base'), won: { kind: 'pile', owner: 'seat', at: [120, 60], label: 'Captured' }, red: row([160, 0], 'Red Worksite'), black: row([-160, 0], 'Black Worksite') },
    setup: [{ deck: 'red', zone: 'red-deck', faceDown: true }, { deck: 'black', zone: 'black-deck', faceDown: true }, { deck: 'leaders', zone: 'leader-cards' }],
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(components.map(c => [c.id, c.deck, c.count, c.name, c.back])));
  return { BACKS, csv, components, faces, layout };
})();

;
/* ==== games/zombie-force-2/theme.js ==== */
/* Zombie Force 2: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const ZombieTheme = String.raw`
.t-root { --gold: #ffd45e; --red: #cf2f3b; --ink: #131a14; --line: #5f7d57; color: #f0f6ea; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, "Segoe UI", Roboto, sans-serif; background: linear-gradient(#22352a, #131a14 75%); }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-button { min-height: 54px; padding: 5px 18px; border-radius: 14px; font-size: 19px; font-weight: 800; color: #f0f6ea; background: #35513c; border: 2px solid var(--line); display: inline-flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; line-height: 1.15; } .t-button small { font-size: 14px; font-weight: 600; opacity: .9; }
.t-button:active { transform: translateY(2px); } .t-button.go { background: linear-gradient(#ffe48f, #f7be3a); color: var(--ink); border-color: #fff0b8; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; } .t-button.off { opacity: .45; }
.t-button.chip { min-height: 52px; font-size: 18px; } .t-button.chip.on { background: var(--gold); color: var(--ink); border-color: #fff0b8; } .t-button.xred { background: #9d2230; border-color: #f0808a; } .t-button.xblack { background: #22262d; border-color: #9aa3b0; }
.t-row { display: flex; gap: 8px; align-items: center; justify-content: center; } .t-col { display: flex; flex-direction: column; } .t-choice { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
/* the pop-ups */
.t-sheet { box-sizing: border-box; width: min(720px, 94vw); background: #1b2a20; border: 3px solid #5f7d57; border-radius: 22px; padding: 18px; gap: 12px; box-shadow: 0 12px 40px #000a; } .t-page { font-size: 18px; line-height: 1.4; } .t-page ul { padding-left: 22px; } .t-button:disabled { opacity: .45; } .t-button.deck:disabled { opacity: 1; }
.t-toast { background: #131a14; color: #f0f6ea; border: 2px solid var(--gold); border-radius: 14px; padding: 10px 18px; font-size: 18px; font-weight: 800; white-space: nowrap; }
/* the main menu */
.t-screen.front { padding-top: 0; justify-content: flex-start; } .t-link.back { background: #131a14; border-color: var(--line); }
.t-box.scene { position: relative; align-self: stretch; margin: 0 -12px; flex: 1 1 240px; min-height: 190px; overflow: hidden; } .t-art.invasion { position: absolute; inset: 0; } .t-art.invasion > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; top: max(8%, calc(max(10px, env(safe-area-inset-top)) + 48px)); text-align: center; font-size: clamp(36px, 9vw, 76px); font-weight: 900; line-height: 1; color: #b9ef7f; -webkit-text-stroke: 9px #131a14; paint-order: stroke fill; } .t-title.logo b { color: #ff5a4d; } .t-title.logo small { display: block; margin-top: 6px; font-size: .42em; color: #fff; -webkit-text-stroke-width: 6px; }
.t-text.tagline { font-size: 20px; font-weight: 700; text-align: center; } .t-text.small { font-size: 16px; color: #b9d3ad; margin-top: -8px; } .t-col.stack { width: min(560px, 94vw); gap: 12px; align-items: center; }
.t-button.big { width: min(380px, 100%); min-height: 60px; font-size: 22px; } .t-row.two { width: min(380px, 100%); } .t-row.two .t-button { flex: 1; padding: 6px 8px; }
/* the campaign */ .t-button.t-level { font-size: 21px; background: #2a4131; } .t-button.t-level.next { border-color: var(--gold); background: #3d6347; box-shadow: 0 0 0 3px #ffd45e44; }
.t-head .t-button { flex-direction: row; white-space: nowrap; }
/* a rival's face, on the corner of their base */ .t-button.t-who.who-is { --face: 38px; position: absolute; left: -9px; top: -11px; min-width: 0; min-height: 0; padding: 0; background: none; border: 0; }
/* cards */
.t-playing { filter: drop-shadow(0 1px 1.5px #000a); } .t-playing.held { --card: 92px; } .t-playing.held.can { touch-action: none; box-shadow: 0 0 0 3px #ffd45e88; } .t-playing.held.t-lift { opacity: .3; } .t-playing.held.sel { box-shadow: 0 0 0 5px var(--gold); transform: translateY(-8px); } .t-playing.leader { --card: 44px; } .t-playing.prize { --card: 88px; } .t-playing.mini { --card: 46px; }
/* the table */
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; } .t-button.heap { min-height: 52px; font-size: 17px; padding: 5px 12px; }
.t-title.say { flex: 1; text-align: center; font-size: clamp(21px, 4vw, 30px); font-weight: 900; line-height: 1.1; } .t-title.say small { display: block; font-size: 15px; font-weight: 700; color: #b9d3ad; }
.t-box.field { position: relative; flex: none; } .field > * { position: absolute; }
.t-col.base { box-sizing: border-box; padding: 5px 7px; gap: 4px; align-items: center; justify-content: center; background: #1b2a20; border: 3px solid #5f7d57; border-radius: 16px; box-shadow: 0 4px 10px #0007; } .t-col.base.own { background: #2f4c38; } .t-col.base.turn { border-color: var(--c); box-shadow: 0 0 16px var(--c); } .t-col.base.out { opacity: .6; }
.t-text.name { font-size: 18px; line-height: 1.1; white-space: nowrap; border-bottom: 4px solid var(--c); } .t-row.leaders { gap: 4px; width: 100%; justify-content: center; } .n2 .t-row.leaders { justify-content: space-between; padding: 0 30px; box-sizing: border-box; } .t-col.mid { align-items: center; min-width: 52px; } .t-text.got { font-size: 24px; line-height: 1.1; } .t-text.cap { font-size: 12px; font-weight: 700; } .t-text.stars { font-size: 15px; color: var(--gold); }
.t-box.leader { width: 44px; aspect-ratio: 63 / 88; border: 2px dashed #ffffff66; border-radius: 6px; display: grid; place-items: center; box-sizing: border-box; } .t-text.gone { font-size: 12px; opacity: .85; }
.t-box.track { display: flex; align-items: center; justify-content: space-between; box-sizing: border-box; border-radius: 8px; border: 2px solid transparent; } .t-box.track.red { background: #7d2029; } .t-box.track.black { background: #39414c; } .t-box.track.mine { border-color: #ffffffb0; } .t-box.track.just { border-color: #ffd45eb0; } .t-box.track.go { border-color: var(--gold); box-shadow: 0 0 0 3px var(--gold), 0 0 22px #ffd45e; }
.t-box.track.built { background: repeating-linear-gradient(90deg, #a5733f 0 17px, #5b3a1c 17px 20px); border-color: #3b2511; } .t-box.track.built.red { box-shadow: 0 0 0 3px #cf2f3b; } .t-box.track.built.black { box-shadow: 0 0 0 3px #12151a; }
.field .t-row.who { flex-direction: column; gap: 2px; width: 17px; } .t-token.dot { width: 13px; height: 13px; border-radius: 50%; background: var(--c); display: block; border: 1.5px solid #131a14; box-sizing: border-box; } .t-text.tip { width: 17px; text-align: center; font-size: 30px; font-weight: 900; line-height: .5; padding-bottom: 6px; box-sizing: border-box; } .built .t-text.tip { text-shadow: 0 0 4px #000; }
.t-playing.on { pointer-events: none; }
.t-box.track.t-over { box-shadow: 0 0 0 5px var(--gold), 0 0 30px #ffd45e; } .t-playing.t-ghost { transform-origin: 50% 50%; } .t-playing.on.new { box-shadow: 0 0 0 3px var(--gold); }
.t-col.dock { flex: none; width: 100%; gap: 8px; align-items: center; } .t-text.hint { font-size: 18px; font-weight: 700; text-align: center; min-height: 1.3em; } .t-row.cards { gap: 10px; min-width: 296px; min-height: 134px; }
.t-row.decks { transform: translate(-50%, -50%); gap: 16px; } .t-button.deck { background: none; border: 0; padding: 0; min-height: 0; border-radius: 12px; } .t-button.deck.can .t-playing { box-shadow: 0 0 0 4px var(--gold); } .t-button.deck.off { opacity: 1; } .t-text.left { font-size: 15px; font-weight: 700; margin-top: 6px; color: #f0f6ea; }
.t-row.deeds { min-height: 60px; flex-wrap: wrap; } .t-title.won { font-size: clamp(26px, 5vw, 38px); font-weight: 900; color: var(--gold); text-align: center; }
.t-row.heaprow { flex-wrap: wrap; justify-content: flex-start; gap: 6px; } .t-col.heapcol { gap: 6px; }
/* the end of a match */
.t-box.ending { inset: -4px; z-index: 5; display: flex; flex-direction: column; border-radius: 18px; background: #131a14; padding: 14px; box-sizing: border-box; overflow: auto; animation: zf-end .5s var(--wait) backwards; } .ending > .t-podium { flex: 1; } @keyframes zf-end { from { opacity: 0; } }
.t-podium p b, .t-podium .win p b { font-size: 26px; color: var(--gold); letter-spacing: 2px; } .t-podium .win p b { color: #fff; } .t-col.prizebox { align-items: center; gap: 4px; } .t-text.whose { font-size: 14px; font-weight: 800; padding: 1px 9px; border-radius: 9px; background: var(--c); color: #131a14; }
@media (orientation: landscape) and (min-width: 700px) and (min-height: 501px) {
  .t-screen.play { display: grid; grid-template-columns: minmax(0, 1fr) 340px; grid-template-rows: auto minmax(0, 1fr); column-gap: 16px; align-items: center; } .play > .t-bar { grid-column: 1 / 3; } .t-row.cards { min-width: 0; min-height: 90px; gap: 6px; } .t-playing.held { --card: 84px; } .t-playing.prize { --card: 76px; }
  .t-text.hint { min-height: 4.6em; font-size: 20px; display: grid; align-items: end; } .t-row.deeds { min-height: 200px; align-items: flex-start; align-content: flex-start; } .t-row.deeds .t-button { min-width: 156px; }
  .t-screen.front:not(.t-paged) { display: grid; grid-template-columns: 1fr 1fr; column-gap: 24px; align-content: stretch; justify-items: center; align-items: center; } .front .t-box.scene { grid-column: 1; grid-row: 1 / span 4; align-self: stretch; justify-self: stretch; margin: 0 0 -10px -12px; min-height: 560px; } .front .t-text.tagline { padding-top: 14px; } .front .t-title.logo { font-size: 5vw; }
}
@media (max-width: 560px), (max-height: 500px) { .t-title.logo { top: max(8%, calc(max(10px, env(safe-area-inset-top)) + 56px)); } }          /* (a phone: the name stands under ‹ Library) */
@media (max-width: 560px), (max-height: 500px) {
  .t-button.t-who.who-is { --face: 25px; left: -6px; top: -7px; } .t-screen.play { gap: 5px; } .t-col.base { padding: 3px; gap: 2px; border-radius: 11px; border-width: 2px; } .t-text.name { font-size: 14px; border-width: 3px; } .t-row.leaders { gap: 2px; } .n2 .t-row.leaders { padding: 0 22px; } .t-playing.leader { --card: 28px; } .t-playing.prize { --card: 44px; } .t-podium > * { padding: 8px 10px; } .t-podium .t-held { gap: 5px; } .t-podium p b, .t-podium .win p b { font-size: 19px; } .t-podium b { font-size: 19px; } .t-podium > .win b { font-size: 24px; } .t-podium { gap: 7px; } .t-box.ending { padding: 6px; } .t-text.whose { font-size: 12px; } .t-box.leader { width: 28px; } .t-col.mid { min-width: 22px; } .t-text.got { font-size: 16px; } .t-text.cap { font-size: 8px; display: none; } .t-text.stars { font-size: 8px; } .t-text.gone { font-size: 9px; }
  .field .t-row.who { width: 10px; gap: 1px; } .t-token.dot { width: 8px; height: 8px; border-width: 1px; } .t-text.tip { width: 10px; font-size: 18px; }
  .t-row.cards { min-width: 0; min-height: 88px; gap: 5px; } .t-row.decks { gap: 9px; } .t-playing.held { --card: 72px; } .t-text.hint { font-size: 15px; min-height: 2.5em; } .t-row.deeds { gap: 5px; min-height: 52px; } .t-row.deeds .t-button { font-size: 16px; padding: 4px 10px; min-height: 50px; } .t-row.deeds small { font-size: 12px; } .t-text.left { margin-top: 3px; }
}
/* an upright phone: up to four things to do with a card, side by side */
@media (max-width: 560px) and (orientation: portrait) { .t-row.deeds { flex-wrap: nowrap; width: 100%; } .t-row.deeds .t-button { flex: 0 1 auto; min-width: 0; font-size: 15px; padding: 4px 7px; } .t-row.deeds small { font-size: 11px; line-height: 1.05; } .t-row.deeds { align-items: stretch; min-height: 62px; } }
/* a phone on its side: the table on the left, as high as the screen, and everything else in a column beside it */
@media (max-height: 500px) and (orientation: landscape) {
  .t-screen.play { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); column-gap: 14px; align-items: center; padding-top: 8px; padding-bottom: 8px; } .play > .t-box.field { grid-row: 1 / 3; grid-column: 1; } .play > .t-bar { grid-column: 2; gap: 6px; } .play > .t-bar .t-title.say { font-size: 17px; } .play > .t-bar .t-title.say small { font-size: 12px; } .t-button.menu { width: 46px; } .t-button.menu, .t-button.heap { min-height: 46px; } .t-button.heap { font-size: 14px; padding: 4px 8px; }
  .t-screen.front:not(.t-paged) { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; row-gap: 4px; align-content: center; justify-items: center; align-items: center; padding-bottom: 4px; } .front .t-box.scene { grid-column: 1; grid-row: 1 / span 4; align-self: stretch; justify-self: stretch; margin: 0 0 -4px -12px; min-height: 0; } .front .t-title.logo { font-size: 5vw; } .front .t-text.tagline { font-size: 14px; padding-top: 6px; } .front .t-text.small { display: none; }
  .front .t-col.stack { gap: 6px; width: 100%; } .front .t-button { min-height: 40px; font-size: 16px; padding: 3px 14px; } .front .t-button.big { min-height: 42px; font-size: 18px; }
  .t-row.deeds { min-height: 104px; align-content: flex-start; } .t-row.cards { min-height: 100px; }
}
`;

;
/* ==== games/zombie-force-2/table.js ==== */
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
  function choices(t) { const k = t.keep('choices', {}) || {}; return { n: [2, 3, 4].includes(k.n) ? k.n : 3, who: t.who, level: Rivals.level(k.level) }; }
  function custom(t, online) { const c = choices(t), here = c.who === 'here' && !online, names = Rivals.names(c.level, c.n - 1); return { players: Array.from({ length: c.n }, (_, i) => (here ? { kind: 'human', name: 'Player ' + (i + 1) } : i ? { kind: 'bot', level: c.level, name: names[i - 1] } : { kind: 'human', name: 'You' })) }; }
  const against = L => TL.campaign.start(L);
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ start: l => against(D.campaign[l.index]),
      art: l => t.art('ghoul', [D.campaign[l.index].who[0]]), note: l => { const L = D.campaign[l.index], n = L.who.length; return `${n} rival${n > 1 ? 's' : ''} · ${L.wins === 1 ? 'one match' : 'first to ' + L.wins}`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    return t.screen([
      t.library('back'), t.box([t.art('invasion', [], 'invasion'), t.title('ZOMBIE FORCE **2**', { look: 'logo', note: D.subtitle })], 'scene'), t.text(D.tagline, 'tagline'),
      t.col(t.openers({ note: '2 to 4 players, any level, online' }).concat(t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two')), 'stack'), t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  function setUp(t) {
    const c = choices(t), put = x => ({ run: () => t.save('choices', Object.assign({}, c, x)) });
    const level = t.levelPick(c.level, level => put({ level }));
    return t.paged([t.head('Custom game'), t.setUp({
      who: { kids: { bot: level, online: c.n > 2 ? level : null }, note: { online: c.n > 2 ? 'You send a link, and friends take the computer’s places.' : 'You send a link.' } },
      asks: [
        { ask: 'How many players?', kids: t.pick(c.n, [2, 3, 4].map(n => [n, n === 3 ? '3' : String(n), n === 3 ? { note: 'The best number' } : undefined]), n => put({ n })) },
      ],
      play: custom(t),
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
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the game', { look: 'go', close: true })]);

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
    versus: { now: true, start: t => custom(t, true) }, who: { bot: true, here: true, online: true, was: t => ((t.keep('choices', {}) || {}).who === 'here' ? 'here' : 'bot') }, vars: { page: 'home' },
    css: typeof ZombieTheme === 'string' ? ZombieTheme : '', art: { invasion, ghoul }, front, screen, moves, drag, sheets, menu, motion: { ms: 480 },
    rivals: { art: (t, who) => t.art('ghoul', [who.name, who.mood]), moods: true },          // (a zombie's face, which shows how they feel)
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    won(t) { const v = t.view, w = v.places && v.places[0]; if (!v.places) return null; const over = v.phase === 'over', n = t.names[w]; return { key: `won-${v.match}`, lost: !t.mine.includes(w), small: !over, sound: !over && !t.mine.includes(w) ? 'cage' : undefined, words: over && D.campaign[v.camp] && you(n) ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : you(n) ? 'You win!' : n + ' wins!', note: over ? (E.need(v) === 1 ? 'One match, and that was it' : `${E.need(v)} matches won`) : `Match ${v.match}` }; },
    settings: ['sound'], resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'choices', note: 'The players and the level of a custom game', keys: ['look-choices'] }],
  };
})();

;
/* ==== games/zombie-force-2/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones and the extra one: NOTES.md.
(() => {
  const A = TL.achievements, E = () => ZombieRules, ended = s => s.phase === 'scored' || s.phase === 'over';
  A.define('zombie-force-2', A.ladder([['rex', 'Rex'], ['vera', 'Vera'], ['twins', 'Bolt and Mags'], ['night', 'the night shift'], ['command', 'the high command']],
    { last: { id: 'hard', title: 'Leader of the invasion', text: `Win a game against the computer on ${TL.rivals.name('master')}.`, when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'no-leader-lost', tier: 'platinum', title: 'Nobody gets in', text: `Win a match on ${TL.rivals.orHarder('skilled')} without losing a Leader.`, when: (s, x) => ended(s) && A.beat('skilled', x, { winners: [s.places[0]] }) && E().COLOURS.every(c => !s.bridges[c][x.seat]) },
    { id: 'too-far', tier: 'platinum', title: 'A bridge too far', text: 'In one match against two computers or more, cross a red bridge and a black one that you built, and capture a Leader from the base beyond each.',
      when: (s, x) => A.against(x) && E().COLOURS.every(c => { const by = k => (s.bridges[c][E().step(s, x.seat, (c === 'red' ? -1 : 1) * k)] || {}).by === x.seat; return by(1) && Array.from({ length: Math.max(0, s.seats - 2) }, (_, k) => k + 2).some(by); }) },
    { id: 'whitewash', tier: 'extra', title: 'Dishonorable discharge', text: 'Beat the high command in the campaign without losing a single match.', end: true, when: (s, x) => x.over && x.won && x.level === 'command' && s.wins.every((w, i) => i === x.seat || !w) },
  ]));
})();

;
/* ==== games/zombie-force-2/game.js ==== */
/* =====================================================================
   Zombie Force 2 on the engine (TL.defineGame). The rules are rules.js, the computer players bots.js, the screens table.js and theme.js.
   ===================================================================== */
const ZombieForceGame = (() => {
  const D = GAME_DATA, E = ZombieRules, P = ZombiePieces;
  return TL.defineGame({
    id: 'zombie-force-2', version: 1, title: D.title, tagline: D.tagline, credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players[0], max: D.players[1], colours: D.colours.map(c => c[0]) },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table',
    table: ZombieTable,
    help: 'Build bridges into the other bases and capture their leaders. Whoever has captured the most when only one player is left wins the match. The first to win three matches wins the game.\n\nOn your turn, draw a red or a black card, then play or discard one.\n\nPut a card in your Worksite of its colour. A straight there is a bridge: you capture the leader of that colour. Or throw a card away to remove the same card from a Worksite into your own base.\n\nAn Ace is any number, but only to complete a bridge. A Jack clears a Worksite into your base.',
    setup: o => { const s = ZombieBots.Rivals.setup(E.setup(o), o), L = ZombieBots.Rivals.rival(s); if (L) s.need = L.wins; return s; },
    ...TL.campaign.ladder(D.campaign, s => (s.phase === 'over' ? [s.places[0]] : [])),
    moves: Object.fromEntries(Object.entries(E.moves).map(([k, run]) => [k, k === 'next' ? { anytime: true, run } : run])),
    legalMoves: (s, seat) => E.legal(s, seat),
    active: s => (s.phase === 'over' ? [] : s.phase === 'scored' ? s.people.slice() : [s.turn]),
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: [s.places[0]] } : null),
    resultText: (s, names) => ({ title: names[s.places[0]] + ' won', lines: s.places.map(i => `${names[i]}: ${s.wins[i]} ${s.wins[i] === 1 ? 'match' : 'matches'}`) }),
    ...ZombieBots.Rivals.game, bots: ZombieBots.Rivals.bots(ZombieBots.choose), botWait: s => (s.phase === 'draw' ? 700 : 1300) * (s.people.every(i => s.out.includes(i)) ? .5 : 1),          // (quicker when every person is out and only watches)
    score: (s, seat) => s.wins[seat] * 10 + E.taken(s, seat),          // (only for the fairness tool)
    undoStops: TL.changed(s => [s.rng, s.turn, s.match, s.phase === 'draw']),          // (a card drawn, or your turn over)
    // planks and iron: a bridge is nailed together, locks into place, and the cage shuts on a Leader
    soundBook: ({ noise, wood, metal, at }) => ({
      plank: { level: 0.71, v: wood(310, .15, .6).concat(noise(.02, .6, { bp: 1500, q: .8 }), at(.09, wood(390, .1, .3)), at(.17, metal(1700, .05, .16)), at(.17, [noise(.012, .5, { bp: 2900, q: 1 })])), cents: 110, db: 1.5 },
      lock: { level: 0.6, v: metal(430, .5, .34).concat([noise(.05, .8, { bp: 1100, q: .8 }), { w: 'sine', f: [140, 70], d: .25, g: .5, a: .002 }], at(.1, metal(610, .3, .18))), cents: 40, db: 1, room: 'cue' },
      cage: { level: 0.46, v: [0, .06, .12, .18].flatMap((t, i) => at(t, metal(900 + i * 60, .06, .2).concat(noise(.02, .4, { bp: 2300, q: 1.3 })))).concat(at(.27, metal(360, .7, .42)), at(.27, [noise(.05, .9, { bp: 950, q: .8 }), { w: 'sine', f: [120, 55], d: .3, g: .6, a: .002 }])), cents: 40, db: 1, room: 'cue' },
      snap: { level: 1.14, v: [0, .03, .07, .12].flatMap((t, i) => at(t, [noise(.022, .9 - i * .18, { bp: 1200 + (i * 3 % 4) * 600, q: .9 })].concat(wood(480 - i * 50, .06, .35 - i * .07)))), cents: 140, db: 1.5 },
    }),
    soundFor(before, after, mv) {
      if (after.last && after.last.what === 'bridge' && after.last !== before.last && mv.move === 'build') return ['plank', { name: 'lock', after: 220 }, { name: 'cage', after: 640 }];
      return { draw: 'draw', build: 'plank', defend: 'snap', jack: ['snap', { name: 'snap', after: 130, rate: .85 }], exchange: 'draw', discard: 'flip', next: 'shuffle' }[mv.move];
    },
    banner: v => (v.phase === 'draw' ? 'Draw a card' : v.phase === 'play' ? 'Play or discard a card' : 'The match is over'),
    check(s) {
      const all = Object.values(s.zones).flatMap(z => z.items); if (all.length !== 44 + 2 * s.seats || new Set(all).size !== all.length) return 'a card is lost';
      if (s.phase === 'draw' && E.alive(s).some(i => E.items(s, 'hand@' + i).length !== 2)) return 'a hand is not two cards'; return null;
    },
  });
})();

;
