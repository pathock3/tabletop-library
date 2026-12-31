/* Thrift Shop: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
// Computer shoppers. Pure decisions (no timers): the UI asks for one action at a time at the pace in the settings.
// A bot sees only its own hand and the two invites. The mess is face down; with colour-coded backs on, a bot sees the same card types a person does.
const Bots = (() => {
  const D = GAME_DATA, E = Engine, SH = SHEET, CARDS = SH.cards;
  const SLOTS = E.SLOTS, ACC = E.ACC, IMPS = E.IMPS;
  const firstMetric = name => SH.scoring[name][0].metric;
  const abOf = c => CARDS[c].ability;
  // Every pick an accessory could be given.
  function pickChoices(ab) {
    if (!ab || !ab.pick) return [null];
    if (ab.pick === 1) return IMPS.map(x => [x]);
    if (ab.pick === 'pair') return [['Fancy', 'Wacky'], ['Cute', 'Spooky']];
    const out = []; for (const x of IMPS) for (const y of IMPS) if (x !== y && (ab.kind === 'mixtape' || IMPS.indexOf(x) < IMPS.indexOf(y))) out.push([x, y]);
    return out;
  }
  // Lay a set of cards on a board (main slot first, then the bonus slot), or null if the slots or the cap do not allow it.
  function assign(sel, maxPlayed) {
    const open = new Set(sel.filter(c => abOf(c) && abOf(c).kind === 'extraSlot').map(c => abOf(c).slot));
    if (sel.length > maxPlayed + open.size) return null;
    const board = Object.fromEntries(E.ALLSLOTS.map(k => [k, null]));
    for (const c of sel) { const ty = CARDS[c].type, k = board[ty] == null ? ty : (open.has(ty) && board[E.BONUS[ty]] == null ? E.BONUS[ty] : null); if (!k) return null; board[k] = c; }
    return board;
  }
  // What shoppers tend to wear: how often one card of a type shows 0 or less, 1, 2, 3, 4 and 5 of a trait, by how much the round's two invites ask for it
  // (-1: both count it against you, 1: both reward it). Measured over many games; a computer shopper guesses its neighbors' outfits with it, and never looks.
  const WORN = {
    Head: { '-1': [.87, .05, .03, .03, .01, .01], 0: [.77, .09, .05, .07, .01, .01], 0.5: [.47, .08, .09, .22, .04, .1], 1: [.15, .09, .13, .4, .07, .16] },
    Top: { '-1': [.87, .05, .03, .03, .01, .01], 0: [.76, .08, .04, .07, .04, .01], 0.5: [.47, .08, .07, .19, .12, .07], 1: [.15, .09, .1, .33, .2, .13] },
    Bottom: { '-1': [.88, .04, .03, .03, .01, .01], 0: [.76, .08, .05, .07, .03, .01], 0.5: [.46, .08, .09, .19, .13, .05], 1: [.15, .09, .16, .32, .21, .07] },
    bare: .05,
  };
  const wanted = (names, x) => names.reduce((a, nm) => { const m = firstMetric(nm); return a + (m === x || (m.sum && m.sum.includes(x)) || (m.diff && m.diff[0] === x) ? 1 : m.diff && m.diff[1] === x ? -1 : 0); }, 0) / names.length;
  // what a Social accessory is worth on average, before anybody's outfit is seen
  const guess = (names, n) => (ab, x, board) => {
    const k = n > 2 ? 2 : 1, P = ab.slot ? WORN[ab.slot][Math.max(-1, Math.floor(wanted(names, x) * 2) / 2)] || WORN[ab.slot][-1] : null, none = P ? P[0] ** k : 0, atMost = v => P.slice(0, v + 1).reduce((a, b) => a + b, 0) ** k;
    if (ab.kind === 'unique') return ab.n * none;
    if (ab.kind === 'insecure') return ab.n * (1 - none) + ab.miss * none;
    if (ab.kind === 'twins') return ab.n * k * (1 - P[0]);
    if (ab.kind === 'snap') return [1, 2, 3, 4, 5].reduce((a, v) => a + 1 - atMost(v - 1), 0);
    if (ab.kind === 'outdo') { const v = E.printed(board, ab.slot, x); return v > 0 ? ab.n * atMost(v - 1) : 0; }
    return E.bare(board) ? ab.n * (1 - WORN.bare) ** k : 0;
  };
  // How strong a shopper is goes with its speed (Settings: Easy, Medium, Hard): an easy one wants as much as it can get of what its invite names, even where the most earns nothing;
  // a medium one knows what its invite pays, and gives the other invite half a thought; a hard one weighs both the same.
  const OTHER = { normal: .5, fast: 1 }, levelOf = (s, seat) => s.players[seat].level || s.cfg.botSpeed;
  // What another shopper's outfit usually comes to on one trait, two added or one minus another ([average, spread], by how much the round's two invites ask for it). Measured over many games, like WORN: nobody is looked at.
  const USUAL = { one: { '-1': [3.4, 7.7], 0: [5.9, 6.5], 1: [11, 4.4] }, sum: { '-1': [7.8, 9.4], 0: [9.5, 7.9], 1: [13.3, 4.5] }, diff: { '-1': [0, 11.7], 0: [5.8, 11.2], 1: [12.9, 5.5] } };
  // the Likes a set of totals should earn from one invite in a game for n
  function hopes(name, names, totals, n) {
    const others = names.filter(x => x !== name); let likes = 0;
    for (const b of SH.scoring[name]) {
      const m = b.metric, mine = E.metricValue(m, totals), ask = others.length ? Math.round(wanted(others, typeof m === 'string' ? m : (m.sum || m.diff)[0])) : 0, [avg, spread] = USUAL[typeof m === 'string' ? 'one' : m.sum ? 'sum' : 'diff'][ask];
      const below = 1 / (1 + Math.exp(-1.7 * (mine - avg) / spread)), over = 1 - below, k = n - 1;          // (one other shopper has less; or more)
      if (b.kind === 'rank') {
        const p = n === 2 && b.twoPlayer ? b.twoPlayer : b; let ways = 1;
        for (let ahead = 0; ahead <= k; ahead++) { likes += ways * over ** ahead * below ** (k - ahead) * Math.max(p.places[ahead] || 0, ahead === k && p.last != null ? p.last : 0); ways = ways * (k - ahead) / (ahead + 1); }
      } else if (b.kind === 'threshold') likes += mine >= b.atLeast ? b.award * (b.topGetsZero ? 1 - below ** k : 1) : 0;
      else if (b.kind === 'perPoints') likes += Math.min(b.cap, Math.max(mine, 0) / b.per);
      else if (b.kind === 'rivalry') likes += b.award * below;
    }
    return likes;
  }
  // how a shopper judges an outfit's totals while it aims for one of the invites
  const judge = (target, names, n, level) => (OTHER[level] ? t => names.reduce((a, nm) => a + (nm === target ? 1 : OTHER[level]) * hopes(nm, names, t, n), 0) : t => E.metricValue(firstMetric(target), t));
  const pickCombos = board => { let combos = [{}]; for (const k of E.ACCSLOTS) if (board[k] != null && abOf(board[k]) && abOf(board[k]).pick) { const ch = pickChoices(abOf(board[k])); combos = combos.flatMap(cb => ch.map(c => Object.assign({}, cb, { [k]: c }))); } return combos; };
  // The best a board can do, as `worth` judges its totals, with the picks that give it.
  function bestPicks(board, worth, names, n, near) {
    let best = { score: -Infinity, picks: {} }; const g = guess(names, n || 4);
    for (const picks of pickCombos(board)) { const score = worth(E.impressionTotals(board, { picks, names, guess: g, near }).totals); if (score > best.score) best = { score, picks }; }
    return best;
  }
  // The best look from a hand for one invite, as a shopper of that level judges it (no level: its first block's metric): every subset of the hand, every pick.
  function bestLook(hand, target, maxPlayed, names, n, level) {
    const nm = names || [target], worth = judge(target, nm, n || 4, level), cards = [...new Set(hand)];
    let best = { score: -Infinity, board: null, picks: {} };
    for (let mask = 0; mask < (1 << cards.length); mask++) {
      const sel = cards.filter((c, i) => mask >> i & 1), board = assign(sel, maxPlayed); if (!board) continue;
      const r = bestPicks(board, worth, nm, n); if (r.score > best.score) best = { score: r.score, board, picks: r.picks };
    }
    return best;
  }
  // At the start of thrifting a bot picks whichever of the round's two invites its hand fits best (a sum of two traits is halved so pairs are not favoured) and builds for it all round. When neither fits better (an empty hand) it is either, so that shoppers do not all want the same thing.
  function targetInvite(s, seat) {
    const p = s.players[seat]; if (p.mem.target != null) return p.mem.target;
    const names = E.inviteNames(s), scores = names.map(nm => { const m = firstMetric(nm), v = bestLook(p.hand, nm, s.cfg.maxPlayed, names, s.n).score; return m && m.sum ? v / 2 : v; });
    p.mem.target = scores[1] === scores[0] ? Math.floor(E.rnd(s) * 2) : scores[1] > scores[0] ? 1 : 0; return p.mem.target;
  }
  const usedCards = board => E.ALLSLOTS.filter(k => board[k] != null).map(k => board[k]);

  // The card a bot keeps for the next round: the one that adds most to an ordinary outfit for either of the new invites (a garment in place of the ordinary one, an accessory on top of it).
  const plain = metric => Object.fromEntries(E.CLOTHING.map(ty => { let best = -1, far = 99; CARDS.forEach((c, i) => { if (c.type !== ty) return; const d = Math.abs(E.metricValue(metric, Object.fromEntries(IMPS.map((x, k) => [x, c.v[k]]))) - 3); if (d < far) { far = d; best = i; } }); return [ty, best]; }));
  function keep(s, seat) {
    const p = s.players[seat], names = E.inviteNames(s); let best = { gain: 0, card: null };
    for (const nm of names) {
      const metric = firstMetric(nm), usual = Object.assign(Object.fromEntries(E.ALLSLOTS.map(k => [k, null])), plain(metric)), worth = b => bestPicks(b, t => E.metricValue(metric, t), names, s.n).score, from = worth(usual);
      for (const c of p.hand) { const gain = worth(Object.assign({}, usual, { [CARDS[c].type]: c })) - from; if (gain > best.gain) best = { gain, card: c }; }
    }
    return E.apply(s, { type: 'keep', seat, card: best.card });
  }
  const keepAll = s => { for (let i = 0; i < s.n; i++) if (s.phase === 'keep' && !s.players[i].human && !s.players[i].done) keep(s, i); };

  // One action for a bot during thrifting, or null when there is nothing to do.
  function decide(s, seat) {
    const p = s.players[seat], names = E.inviteNames(s), t = targetInvite(s, seat), full = E.handFull(s, p);
    if (!full) {
      const cells = []; s.cells.forEach((c, i) => { if (c) cells.push(i); }); if (!cells.length) return null;
      let pool = cells;
      if (s.cfg.typeBacks) { const have = new Set(p.hand.map(c => CARDS[c].type)), lacking = cells.filter(i => !have.has(CARDS[s.cells[i].c].type)); if (lacking.length) pool = lacking; }   // reads the colour of the backs
      return { type: 'take', seat, cell: pool[Math.floor(E.rnd(s) * pool.length)] };
    }
    // hand full: put back, all at once, every card its best look does not use
    const best = bestLook(p.hand, names[t], s.cfg.maxPlayed, names, s.n, levelOf(s, seat)), rest = p.hand.slice(); for (const c of usedCards(best.board)) rest.splice(rest.indexOf(c), 1);
    if (!rest.length) return null;
    return { type: 'putBack', seat, cards: rest };
  }
  // A bot plays its best look for its target invite at once: accessories first (they open the extra slots), then clothing, then the trait picks.
  function build(s, seat) {
    const p = s.players[seat], names = E.inviteNames(s), t = targetInvite(s, seat), b = bestLook(p.hand, names[t], s.cfg.maxPlayed, names, s.n, levelOf(s, seat));
    const order = [...E.ACCSLOTS, ...E.ALLSLOTS.filter(k => !E.ACCSLOTS.includes(k))];
    for (const k of order) if (b.board[k] != null) E.apply(s, { type: 'place', seat, card: b.board[k], slot: k });
    for (const k of Object.keys(b.picks)) if (b.picks[k]) E.apply(s, { type: 'setTraits', seat, slot: k, traits: b.picks[k] });
    E.apply(s, { type: 'done', seat });
  }
  const buildAll = s => { for (let i = 0; i < s.n; i++) if (!s.players[i].human && !s.players[i].done) build(s, i); };
  // Changing Room Key: every look is out, so a medium or hard shopper takes the swap that earns the most Likes against them (an easy one the most of its invite's trait), or keeps its outfit.
  function swap(s, seat) {
    const p = s.players[seat], names = E.inviteNames(s), level = levelOf(s, seat), hoped = judge(names[targetInvite(s, seat)], names, s.n, level), boards = s.players.map(q => q.board), near = E.neighbors(s.n, seat).map(j => boards[j]);
    const rest = s.players.map((q, i) => (i === seat ? null : E.impressionTotals(q.board, Object.assign(E.ctxOf(s, q), { near: E.neighbors(s.n, i).map(j => boards[j]) })).totals)), penny = s.players.map(q => E.hasPenny(q.board));
    const worth = OTHER[level] ? mine => { const all = rest.map(x => x || mine); return names.reduce((a, nm) => a + E.scoreInvite(nm, all, penny).likes[seat], 0) + hoped(mine) / 100; } : hoped;
    let best = { score: bestPicks(p.board, worth, names, s.n, near).score, a: null };
    for (const k of E.ALLSLOTS) {
      if (p.board[k] == null) continue;
      for (const h of new Set(p.hand)) {
        if (E.ALLSLOTS.some(x => p.board[x] === h) || CARDS[h].type !== CARDS[p.board[k]].type) continue;
        const sim = E.clone({ board: p.board, picks: p.picks }); sim.board[k] = h; delete sim.picks[k]; E.normalize(s, sim);
        const r = bestPicks(sim.board, worth, names, s.n, near);
        if (r.score > best.score) best = { score: r.score, a: { type: 'swap', seat, slot: k, card: h, traits: r.picks[k] } };
      }
    }
    if (best.a) E.apply(s, best.a);
    E.apply(s, { type: 'keepSwap', seat });
  }
  const swapAll = s => { for (const i of s.swapSeats.slice()) if (s.phase === 'swap' && !s.players[i].human && !s.swapped.includes(i)) swap(s, i); };
  const delaySecs = (cfg, r) => { const sp = D.botSpeeds[cfg.botSpeed] || D.botSpeeds.normal; return sp.min + r * (sp.max - sp.min); };
  // A whole game played by bots (tests and later simulations): each bot acts a fixed number of times per round.
  function playGame(s, actionsPerRound) {
    const per = actionsPerRound || Math.round(s.cfg.thriftSecs / 2.5);
    for (let g = 0; g < 10000 && s.phase !== 'over'; g++) {
      if (s.phase === 'invite') { for (let i = 0; i < s.n; i++) E.apply(s, { type: 'start', seat: i }); }
      else if (s.phase === 'keep') { for (let i = 0; i < s.n; i++) if (s.phase === 'keep' && !s.players[i].done) keep(s, i); }
      else if (s.phase === 'thrift') { for (let i = 0; i < s.n; i++) targetInvite(s, i); for (let k = 0; k < per; k++) for (let i = 0; i < s.n; i++) { const a = decide(s, i); if (a) E.apply(s, a); } E.apply(s, { type: 'endThrift' }); }
      else if (s.phase === 'build') { for (let i = 0; i < s.n; i++) if (!s.players[i].done) build(s, i); }
      else if (s.phase === 'swap') swapAll(s);
      else if (s.phase === 'reveal') E.apply(s, { type: 'next', seat: 0 });
    }
    return s;
  }
  return { keep, keepAll, guess, wanted, WORN, hopes, judge, bestLook, bestPicks, decide, build, buildAll, swap, swapAll, targetInvite, delaySecs, playGame };
})();
