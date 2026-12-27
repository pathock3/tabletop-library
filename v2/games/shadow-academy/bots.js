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
