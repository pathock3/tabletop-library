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
