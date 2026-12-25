/* Thrift Shop: the computer players. It started as version 1's script; this copy is version 2's own now, so change it here. */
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
  const pickCombos = board => { let combos = [{}]; for (const k of E.ACCSLOTS) if (board[k] != null && abOf(board[k]) && abOf(board[k]).pick) { const ch = pickChoices(abOf(board[k])); combos = combos.flatMap(cb => ch.map(c => Object.assign({}, cb, { [k]: c }))); } return combos; };
  // The best score a board can reach for a metric, with the picks that give it.
  function bestPicks(board, metric, names) {
    let best = { score: -Infinity, picks: {} };
    for (const picks of pickCombos(board)) { const score = E.metricValue(metric, E.impressionTotals(board, { picks, names }).totals); if (score > best.score) best = { score, picks }; }
    return best;
  }
  // The best look from a hand for one invite (its first block's metric): every subset of the hand, every pick.
  function bestLook(hand, target, maxPlayed, names) {
    const metric = firstMetric(target), nm = names || [target], cards = [...new Set(hand)];
    let best = { score: -Infinity, board: null, picks: {} };
    for (let mask = 0; mask < (1 << cards.length); mask++) {
      const sel = cards.filter((c, i) => mask >> i & 1), board = assign(sel, maxPlayed); if (!board) continue;
      const r = bestPicks(board, metric, nm); if (r.score > best.score) best = { score: r.score, board, picks: r.picks };
    }
    return best;
  }
  // At the start of thrifting a bot picks whichever of the round's two invites its hand fits best (a sum of two traits is halved so pairs are not favoured) and builds for it all round.
  function targetInvite(s, seat) {
    const p = s.players[seat]; if (p.mem.target != null) return p.mem.target;
    const names = E.inviteNames(s), scores = names.map(nm => { const m = firstMetric(nm), v = bestLook(p.hand, nm, s.cfg.maxPlayed, names).score; return m && m.sum ? v / 2 : v; });
    p.mem.target = scores[1] > scores[0] ? 1 : 0; return p.mem.target;
  }
  const usedCards = board => E.ALLSLOTS.filter(k => board[k] != null).map(k => board[k]);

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
    const best = bestLook(p.hand, names[t], s.cfg.maxPlayed, names), rest = p.hand.slice(); for (const c of usedCards(best.board)) rest.splice(rest.indexOf(c), 1);
    if (!rest.length) return null;
    return { type: 'putBack', seat, cards: rest };
  }
  // A bot plays its best look for its target invite at once: accessories first (they open the extra slots), then clothing, then the trait picks.
  function build(s, seat) {
    const p = s.players[seat], names = E.inviteNames(s), t = targetInvite(s, seat), b = bestLook(p.hand, names[t], s.cfg.maxPlayed, names);
    const order = [...E.ACCSLOTS, ...E.ALLSLOTS.filter(k => !E.ACCSLOTS.includes(k))];
    for (const k of order) if (b.board[k] != null) E.apply(s, { type: 'place', seat, card: b.board[k], slot: k });
    for (const k of Object.keys(b.picks)) if (b.picks[k]) E.apply(s, { type: 'setTraits', seat, slot: k, traits: b.picks[k] });
    E.apply(s, { type: 'done', seat });
  }
  const buildAll = s => { for (let i = 0; i < s.n; i++) if (!s.players[i].human && !s.players[i].done) build(s, i); };
  // Changing Room Key: the swap that raises the target invite's score most, or keep.
  function swap(s, seat) {
    const p = s.players[seat], names = E.inviteNames(s), metric = firstMetric(names[targetInvite(s, seat)]);
    let best = { score: bestPicks(p.board, metric, names).score, a: null };
    for (const k of E.ALLSLOTS) {
      if (p.board[k] == null) continue;
      for (const h of new Set(p.hand)) {
        if (E.ALLSLOTS.some(x => p.board[x] === h) || CARDS[h].type !== CARDS[p.board[k]].type) continue;
        const sim = E.clone({ board: p.board, picks: p.picks }); sim.board[k] = h; delete sim.picks[k]; E.normalize(s, sim);
        const r = bestPicks(sim.board, metric, names);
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
      else if (s.phase === 'thrift') { for (let i = 0; i < s.n; i++) targetInvite(s, i); for (let k = 0; k < per; k++) for (let i = 0; i < s.n; i++) { const a = decide(s, i); if (a) E.apply(s, a); } E.apply(s, { type: 'endThrift' }); }
      else if (s.phase === 'build') { for (let i = 0; i < s.n; i++) if (!s.players[i].done) build(s, i); }
      else if (s.phase === 'swap') swapAll(s);
      else if (s.phase === 'reveal') E.apply(s, { type: 'next', seat: 0 });
    }
    return s;
  }
  return { bestLook, bestPicks, decide, build, buildAll, swap, swapAll, targetInvite, delaySecs, playGame };
})();
