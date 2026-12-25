/* Stackjack: the computer players. It started as version 1's script; this copy is version 2's own now, so change it here. */
// ---- THE COMPUTER PLAYERS: they answer the same pending decisions a person does, from `Engine.viewFor(s, who, true)` only (their own cards, what they have peeked at, and what everyone can see) ----
const AI = (() => {
  const E = Engine, D = GAME_DATA, A = D.ai, T = E.T, DEF = E.DEF;
  const hashOf = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const low = id => { const v = DEF[id].val; return v.kind === 'fixed' ? v.v : v.kind === 'flex' ? Math.min(...v.opts) : v.kind === 'range' ? v.min : v.kind === 'ringer' ? 1 : 1; };
  const high = id => { const v = DEF[id].val; return v.kind === 'fixed' ? v.v : v.kind === 'flex' ? Math.max(...v.opts) : v.kind === 'range' ? v.max : v.kind === 'ringer' ? 8 : 4; };
  // another player's total counting only what is face up
  function faceUpMax(v, j) {
    const pl = v.pl[j], fake = { pl: { [j]: Object.assign({}, pl, { line: pl.line.filter(e => !e.down) }) }, mod: v.mod };
    return E.range(fake, j).max;
  }
  const selfBest = v => E.bestTotal(v, v.me);
  const selfMin = v => E.minTotal(v, v.me);
  function bustChance(v) {
    const me = v.pl[v.me], mn = selfMin(v);
    if (me.known && me.known.topIds && me.known.topIds[0] && me.known.topIds[0] !== '?') return mn + low(me.known.topIds[0]) > T ? 1 : 0;
    const ids = me.deckIds || []; if (!ids.length) return 0;
    return ids.filter(id => mn + low(id) > T).length / ids.length;
  }
  const rival = (v, ids) => ids.slice().sort((a, b) => { const fa = faceUpMax(v, a), fb = faceUpMax(v, b), ea = fa > T ? -1 : fa, eb = fb > T ? -1 : fb; return (eb - ea) || (v.pl[b].pts - v.pl[a].pts); })[0];
  function bestWith(v, u, d) {          // my best total if card u counted d more
    const m = v.mod[u] || (v.mod[u] = { fd: 0, half: 0, side: false, chosen: null }); const old = m.fd; m.fd += d; const b = selfBest(v); m.fd = old; return b === null ? -1 : b;
  }
  const level = (v, who) => v.pl[who].level;
  const optional = (v, who, u) => level(v, who) !== 'easy' || hashOf(u * 31 + v.round) < A.easyUsesOptional;

  function turn(v, pd) {
    const me = v.me, lv = level(v, me), ids = pd.opts.map(o => o.id), pl = v.pl[me];
    const useOf = id => { const o = pd.opts.find(x => x.id.startsWith('use') && v.pl[me].line.find(e => e.c.u === Number(x.id.slice(3)) && e.c.id === id)); return o ? o.id : null; };
    const best = selfBest(v);
    // 1. peeks and information before deciding
    let u;
    if ((u = useOf('shiner')) && optional(v, me, 1) && !(pl.known.topIds && pl.known.topIds[0])) return u;
    if ((u = useOf('spotter')) && optional(v, me, 2)) return u;
    if ((u = useOf('heat')) && optional(v, me, 3)) return u;
    if ((u = useOf('bribe')) && optional(v, me, 4)) return u;
    if ((u = useOf('fixer')) && optional(v, me, 5)) { const cur = best === null ? -1 : best; let gain = false; for (const e of pl.line) if (e.c.id !== 'fixer') for (const d of [1, -1]) { const b = bestWith(v, e.c.u, d); if (b > cur) gain = true; } if (gain) return u; }
    if ((u = useOf('split')) && optional(v, me, 6) && best !== null && best < T) { /* only when it helps: checked at the card choice */ if (pl.line.some(e => e.c.id !== 'split' && E.lineValuesFor(v, me, null))) { /* try */ } }
    // 2. hit or pass
    const hasDD = ids.includes('double');
    const others = E.others(v, me), topOthers = others.length ? Math.max(...others.map(j => faceUpMax(v, j))) : 0;
    const bc = bustChance(v);
    if (hasDD && lv !== 'easy' && best !== null && best <= 9 && bc < .2 && optional(v, me, 7)) return 'double';
    if (!ids.includes('hit')) return 'pass';
    if (lv === 'easy') return best !== null && best <= A.easyHitAtMost ? 'hit' : 'pass';
    if (lv === 'medium') return bc < A.mediumBustChance ? 'hit' : 'pass';
    let lim = best !== null && best < topOthers ? A.hardBustChanceBehind : A.hardBustChanceAhead;
    { const close = v.winAt - A.closeToTarget, rivalTop = Math.max(...v.part.filter(j => j !== me).map(j => v.pl[j].pts), 0); if (rivalTop >= close && pl.pts < rivalTop) lim += .1; else if (pl.pts >= close && pl.pts >= rivalTop) lim -= .08; }          /* late in the game = near the winning score: take more risk when behind a rival who is close, less when you are the one close */
    return bc < lim ? 'hit' : 'pass';
  }

  function choose(v, pd) {
    const me = v.me, pl = v.pl[me], src = pd.srcId, ids = pd.opts.map(o => o.id), lv = level(v, me);
    if (pd.kind === 'ack' || pd.kind === 'results') return pd.opts[0].id;
    if (pd.kind === 'turn') return turn(v, pd);
    if (pd.kind === 'window') {
      for (const id of ['palm', 'stacker', 'bribe', 'holdout', 'fall-guy', 'getaway-car']) if (ids.includes(id)) return id;
      return 'decline';
    }
    if (pd.kind === 'pick') {
      const cards = pd.opts.map(o => ({ o, id: o.id2 })); const own = v.pl[me].line.length;
      const score = c => { let s = DEF[c.id].ai; if (lv === 'hard') { const lowCount = (pl.deckIds || []).filter(id => low2(id) <= 4).length; if ((c.id === "shave-job" || c.id === "headcount") && lowCount >= 5) s += .6; const leader = Math.max(...v.part.map(j => v.pl[j].pts)); if (leader > pl.pts && DEF[c.id].ai >= 4) s += .2; } return s + (hashOf(c.o.id.length * 7 + v.round) * .01); };
      if (lv === 'easy') return cards[Math.floor(hashOf(v.round * 13 + cards.length * 7 + (pl.pts || 0)) * cards.length)].o.id;
      return cards.slice().sort((a, b) => score({ id: b.id, o: b.o }) - score({ id: a.id, o: a.o }))[0].o.id;
    }
    if (pd.kind === 'target') {
      const t = pd.opts.map(o => o.p); const sid = src;
      const helpful = false;
      return 'p' + rival(v, t);
    }
    if (pd.kind === 'card') {
      const cs = pd.opts.map(o => ({ o, id: o.id2, u: o.u })), val = c => E.lineValuesFor(v, me, null)[pl.line.findIndex(e => e.c.u === c.u)] || 0;
      if (src === 'holdout' || src === 'stacker') return cs.slice().sort((a, b) => val(b) - val(a))[0].o.id;
      if (src === 'fixer') { let bestO = cs[0].o.id, bv = -2; for (const c of cs) for (const d of [1, -1]) { const b = bestWith(v, c.u, d); if (b > bv) { bv = b; bestO = c.o.id; } } return bestO; }
      if (src === 'split') { let bestO = cs[0].o.id, bv = -2; for (const c of cs) { const m = v.mod[c.u] || (v.mod[c.u] = { fd: 0, half: 0, side: false, chosen: null }); m.half++; const b = selfBest(v); m.half--; if ((b === null ? -1 : b) > bv) { bv = b === null ? -1 : b; bestO = c.o.id; } } return bestO; }
      return cs[0].o.id;
    }
    // generic choices
    const sh = pd.showIds || [];
    if (pd.alibi) { const b = selfBest(v); if (pd.fx === 'load') return b !== null && b >= T - 2 ? 'cancel' : 'allow'; if (pd.fx === 'force') return b !== null && b >= 17 ? 'cancel' : 'allow'; return pd.fx === 'plant' || pd.fx === 'swap' ? 'cancel' : 'allow'; }
    const fits = id => { const b = selfBest(v); return b !== null && b + low(id) <= T; };
    if (src === 'second-deal' || pd.prompt.startsWith('Second Deal')) return sh[0] && selfMin(v) + low(sh[0]) > T ? 'use' : 'keep';
    if (pd.prompt.startsWith('Shiner')) return sh[0] && !fits(sh[0]) ? 'bottom' : 'keep';
    if (pd.prompt.startsWith('Nerve')) return sh[0] && fits(sh[0]) ? 'draw' : 'bottom';
    if (pd.prompt.startsWith('Bottom Deal')) { const b = pd.showIds && pd.showIds[0]; return b && fits(b) && bustChance(v) > .3 ? 'bottom' : 'top'; }
    if (pd.prompt.startsWith('Marked Card')) { const a = low(sh[0]), b = low(sh[1] || sh[0]); const bt = selfBest(v) || 0; return bt >= 14 ? (a <= b ? 'a' : 'b') : (a >= b ? 'a' : 'b'); }
    if (pd.prompt.startsWith('Card Counter')) { const bt = selfBest(v) || 0; let pick = null, pv = -1; for (const o of pd.opts) { const lo = low(o.id2); if (bt + lo <= T && lo > pv) { pv = lo; pick = o.id; } } return pick || pd.opts.slice().sort((a, b) => low(a.id2) - low(b.id2))[0].id; }
    if (pd.prompt.startsWith('Cold Deck')) { const bt = selfBest(v) || 0; let pick = null, pv = -1; for (const o of pd.opts) { const id = o.id2, lo = low(id); if (bt + lo <= T && lo > pv) { pv = lo; pick = o.id; } } return pick || pd.opts.slice().sort((a, b) => low(a.id2) - low(b.id2))[0].id; }
    if (pd.prompt.startsWith('Fixer')) { const t = sh[0]; const u = Number(pd.opts[0].id); let up = -2, dn = -2; const cu = pd.fixU; return 'up'; }
    if (pd.prompt.startsWith('Sleight')) return pd.opts[0].id;
    return pd.opts[0].id;
  }
  const low2 = id => (DEF[id] ? low(id) : 5);

  // the best answer for the Fixer direction needs the card that was picked
  function fixerDir(v, pd) {
    const u = pd.show && pd.show[0]; if (u === undefined) return 'up';
    const up = bestWith(v, u, 1), dn = bestWith(v, u, -1); return up >= dn ? 'up' : 'down';
  }

  function answer(s, who) {
    const v = E.viewFor(s, who, true), pd = v.pending; if (!pd) return null;
    if (pd.prompt && pd.prompt.startsWith('Fixer') && pd.opts.some(o => o.id === 'up')) return fixerDir(v, pd);
    return choose(v, pd);
  }
  return { answer };
})();
