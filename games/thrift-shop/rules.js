/* Thrift Shop: the rules. It started as the original game's script and is this game's own file now, so change it here. */
// Thrift Shop rules: pure, no DOM, no clock. State is plain JSON changed in place by apply(); the RNG state lives in it.
// The UI (or a simulator) decides when the thrifting time is up by calling { type: 'endThrift' }.
const Engine = (() => {
  const D = GAME_DATA, SH = SHEET, CARDS = SH.cards, Rivals = TL.rivals.make({ levels: 3, dials: D.botSpeeds, old: D.oldSpeeds, beginner: D.beginner });
  const IMPS = D.impressions.map(i => i.id), SLOTS = D.slots.map(s => s.id), ACC = SLOTS[SLOTS.length - 1], CLOTHING = SLOTS.slice(0, -1);
  // Every type has a bonus slot ("Head2") that opens only while an accessory that allows it is worn (Hatbox, Safety Pins, Spare Pants Backpack, Second Handbag).
  const BONUS = Object.fromEntries(SLOTS.map(k => [k, k + '2'])), ALLSLOTS = SLOTS.flatMap(k => [k, BONUS[k]]), ACCSLOTS = [ACC, BONUS[ACC]];
  const typeOfSlot = k => k.replace(/2$/, ''), emptyBoard = () => Object.fromEntries(ALLSLOTS.map(k => [k, null]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const rnd = s => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v));
  const cardOf = i => CARDS[i];
  const ordinal = n => ['1st', '2nd', '3rd'][n] || (n + 1) + 'th';

  function cleanSettings(o) {
    const s = Object.assign(clone(D.settings), o || {});
    for (const k of Object.keys(D.limits)) s[k] = clamp(Math.round(+s[k] || D.settings[k]), D.limits[k]);
    s.rounds = Math.min(s.rounds, Math.floor(SH.invites.length / D.invitesPerRound));
    s.startHand = Math.min(s.startHand, s.handLimit); s.typeBacks = !!s.typeBacks;
    s.botSpeed = Rivals.level(s.botSpeed);
    s.debug = !!s.debug; return s;
  }

  function newGame(opts = {}) {
    const o = Object.assign({ seed: (Math.random() * 2 ** 31) | 0, humans: [0], settings: {} }, opts);
    const cfg = cleanSettings(o.settings), n = cfg.bots + 1;
    const s = { v: 4, cfg, rng: o.seed | 0, n, round: 0, phase: 'invite', cells: [], invites: [], players: [], results: null, roundLog: [], ready: [] };
    for (let i = 0; i < n; i++) s.players.push({ name: i === 0 && o.humans.includes(0) ? 'You' : D.names[(i - 1) % D.names.length], human: o.humans.includes(i), hand: [], board: emptyBoard(), picks: {}, done: false, likes: [], mem: {} });
    // the whole thrift deck laid out in a grid, face down; the dealt hands leave empty spaces
    const deck = shuffle(s, CARDS.map((_, i) => i)); s.cells = deck.map(c => ({ c }));
    const spots = shuffle(s, s.cells.map((_, i) => i)); let k = 0;
    for (const p of s.players) for (let j = 0; j < cfg.startHand; j++) { const cell = spots[k++]; p.hand.push(s.cells[cell].c); s.cells[cell] = null; }
    s.invites = shuffle(s, SH.invites.map((_, i) => i)).slice(0, cfg.rounds * D.invitesPerRound);
    startRound(s); return s;
  }
  function startRound(s) {
    s.round++; s.phase = 'invite'; s.results = null; s.ready = [];
    s.flips = []; s.swaps = []; s.swapSeats = []; s.swapped = [];
    for (const p of s.players) { p.done = false; p.picks = {}; p.mem = {}; for (const k of ALLSLOTS) p.board[k] = null; }
  }
  // The two invites of the round: [A, B].
  const invitesOf = s => Array.from({ length: D.invitesPerRound }, (_, k) => SH.invites[s.invites[(s.round - 1) * D.invitesPerRound + k]]);
  const inviteNames = s => invitesOf(s).map(i => i.name);
  const handFull = (s, p) => p.hand.length >= s.cfg.handLimit;
  const filled = p => ALLSLOTS.filter(k => p.board[k] != null).length;
  const wornAcc = board => ACCSLOTS.filter(k => board[k] != null).map(k => ({ slot: k, c: cardOf(board[k]) })).filter(a => a.c.ability);
  const openBonus = board => new Set(wornAcc(board).filter(a => a.c.ability.kind === 'extraSlot').map(a => a.c.ability.slot));
  const capOf = (s, p) => s.cfg.maxPlayed + openBonus(p.board).size;
  const hasKind = (board, kind) => wornAcc(board).some(a => a.c.ability.kind === kind), hasPenny = board => hasKind(board, 'penny');

  // ---------------- scoring ----------------
  const metricImps = m => typeof m === 'string' ? [m] : Object.values(m)[0];
  const asList = x => Array.isArray(x) ? x : x ? [x] : [];
  // The Impressions the invites' rules name, in order (invite A first, then B): used for Golden Trophy ties.
  function inviteImpOrder(names) { const out = []; for (const nm of asList(names)) for (const b of SH.scoring[nm] || []) for (const x of metricImps(b.metric)) if (!out.includes(x)) out.push(x); return out; }
  function metricValue(m, t) {
    if (typeof m === 'string') return t[m];
    if (m.sum) return m.sum.reduce((a, x) => a + t[x], 0);
    if (m.diff) return t[m.diff[0]] - t[m.diff[1]];
    throw new Error('unknown metric');
  }
  // The traits in the order the round's invites care about them (rewarded by invite A, then B, then the rest): used for default picks.
  function traitOrder(names) {
    const out = [], add = x => { if (!out.includes(x)) out.push(x); };
    for (const nm of asList(names)) { const inv = SH.invites.find(i => i.name === nm); if (inv) inv.rewards.forEach(add); }
    inviteImpOrder(names).forEach(add); IMPS.forEach(add); return out;
  }
  const PAIRS = [['Fancy', 'Wacky'], ['Cute', 'Spooky']];
  // A sensible choice for an accessory that asks for traits, so a board is always valid (the owner or a bot may change it).
  function defaultPick(names, ab) {
    const o = traitOrder(names);
    if (ab.pick === 'pair') return (PAIRS.find(p => p.includes(o[0])) || PAIRS[0]).slice();
    if (ab.kind === 'mixtape') return [o[1], o[0]];
    if (ab.kind === 'flat' && ab.n < 0 || ab.kind === 'zero') return [o[o.length - 1]];
    return ab.pick === 2 ? [o[0], o[1]] : [o[0]];
  }
  function validPick(ab, tr) {
    if (!ab || !ab.pick) return true; if (!Array.isArray(tr) || tr.some(x => !IMPS.includes(x))) return false;
    if (ab.pick === 1) return tr.length === 1;
    if (ab.pick === 'pair') return tr.length === 2 && PAIRS.some(p => p.includes(tr[0]) && p.includes(tr[1]) && tr[0] !== tr[1]);
    return tr.length === 2 && tr[0] !== tr[1];
  }
  // Social accessories (Patrick, December 29, 2026) look only at the printed numbers and empty spaces of the players to your left and right (two players: the other one).
  // near = what those wear; without it (you are still building) nobody knows. guess: a computer shopper's own estimate instead, made without seeing anybody.
  const neighbors = (n, i) => [...new Set([(i + 1) % n, (i - 1 + n) % n])].filter(j => j !== i);
  const printed = (board, type, x) => Math.max(0, ...[type, BONUS[type]].filter(k => board[k] != null).map(k => cardOf(board[k]).v[IMPS.indexOf(x)]));          // (an empty space counts as 0)
  const bare = board => CLOTHING.some(k => board[k] == null);
  function social(ab, x, board, near) {
    const has = near.filter(b => printed(b, ab.slot || 'Head', x) > 0).length;
    if (ab.kind === 'unique') return has ? 0 : ab.n;
    if (ab.kind === 'insecure') return has ? ab.n : ab.miss;
    if (ab.kind === 'twins') return ab.n * has;
    if (ab.kind === 'snap') return Math.max(...near.map(b => printed(b, ab.slot, x)));
    if (ab.kind === 'outdo') return near.every(b => printed(board, ab.slot, x) > printed(b, ab.slot, x)) ? ab.n : 0;
    return bare(board) && !near.some(bare) ? ab.n : 0;          // standOut
  }
  // Totals for one board, in the rules' order: (1) clothing incl. bonus slots, Duct Tape, Rhinestone Brooch, Mystery Grab Bag;
  // (2) every other bonus/penalty, each read from the step-1 snapshot; (3) Mixtape then Reversible Tote; (4) Invisible Dog Leash; (5) Golden Trophy.
  // ctx = { picks: {slot: [traits]}, names: the round's invites, grab: {slot: card the reveal flipped}, near: the neighbors' boards, guess: see social }.
  function impressionTotals(board, ctx = {}) {
    const picks = ctx.picks || {}, names = ctx.names || [], grab = ctx.grab || {}, fx = [];
    const t = Object.fromEntries(IMPS.map(i => [i, 0])), ix = x => IMPS.indexOf(x);
    const worn = ALLSLOTS.filter(k => typeOfSlot(k) !== ACC && board[k] != null).map(k => ({ type: typeOfSlot(k), c: cardOf(board[k]) }));
    const accs = wornAcc(board).map(a => Object.assign(a, { pick: picks[a.slot] || [], ab: a.c.ability }));
    const of = kind => accs.filter(a => a.ab.kind === kind), pos = (w, x) => w.c.v[ix(x)] > 0, sg = n => (n >= 0 ? '+' : '') + n;
    const say = (a, text) => fx.push(`${a.c.name}: ${text}`);
    const tape = new Set(of('ductTape').map(a => a.pick[0]));
    for (const w of worn) IMPS.forEach((imp, i) => { t[imp] += tape.has(imp) ? Math.max(0, w.c.v[i]) : w.c.v[i]; });
    for (const a of of('ductTape')) say(a, `negative ${a.pick[0]} counts as 0`);
    for (const a of of('brooch')) { const x = a.pick[0], best = Math.max(0, ...worn.map(w => w.c.v[ix(x)])); t[x] += best; say(a, `${sg(best)} ${x}`); }
    for (const a of of('grabBag')) { const g = grab[a.slot]; if (g != null) { IMPS.forEach((imp, i) => { t[imp] += cardOf(g).v[i]; }); say(a, `added ${cardOf(g).name}`); } else say(a, 'found no clothing'); }
    const emptyN = CLOTHING.filter(k => board[k] == null).length;
    for (const a of accs.filter(a => a.ab.step === 2)) {
      const b = a.ab, x = a.pick[0]; let d = 0, label = x;
      if (b.kind === 'flat') d = b.n;
      else if (b.kind === 'flatEach') { for (const y of a.pick) t[y] += b.n; say(a, `${sg(b.n)} ${a.pick.join(' and ')}`); continue; }
      else if (b.kind === 'pinwheel') { for (const y of IMPS) t[y] += b.n; say(a, `${sg(b.n)} to all four`); continue; }
      else if (b.social) { if (ctx.near) d = social(b, x, board, ctx.near); else if (ctx.guess) d = ctx.guess(b, x, board); else { say(a, `${x}, if your neighbors play along`); continue; } }
      else if (b.kind === 'perPositive') d = b.n * worn.filter(w => pos(w, x)).length;
      else if (b.kind === 'orIf') d = worn.some(w => w.type === b.slot && pos(w, x)) ? b.bonus : b.base;
      else if (b.kind === 'ifAll') d = b.slots.every(S => worn.some(w => w.type === S && pos(w, x))) ? b.n : 0;
      else if (b.kind === 'ifAllThree') d = CLOTHING.every(k => board[k] != null) && worn.every(w => pos(w, x)) ? b.n : 0;
      else if (b.kind === 'ifNoneNegative') d = worn.every(w => w.c.v[ix(x)] >= 0) ? b.n : 0;
      else if (b.kind === 'perEmpty') d = b.n * emptyN;
      else if (b.kind === 'perNegative') d = b.n * worn.reduce((c, w) => c + w.c.v.filter(v => v < 0).length, 0);
      else if (b.kind === 'scratch') { const g = grab[a.slot]; d = g != null && cardOf(g).v[ix(x)] > 0 ? b.n : 0; }
      t[x] += d; say(a, `${sg(d)} ${label}`);
    }
    for (const a of of('mixtape')) { const [x, y] = a.pick; t[y] += t[x]; say(a, `${sg(t[x])} ${y} (from ${x})`); }
    for (const a of of('swap')) { const [x, y] = a.pick; [t[x], t[y]] = [t[y], t[x]]; say(a, `${x} and ${y} swapped`); }
    for (const a of of('zero')) { say(a, t[a.pick[0]] ? `${a.pick[0]} ${t[a.pick[0]]} becomes 0` : `${a.pick[0]} is already 0`); t[a.pick[0]] = 0; }
    for (const a of of('doubleHighest')) {
      const top = Math.max(...IMPS.map(i => t[i]));
      if (top > 0) { const tied = IMPS.filter(i => t[i] === top), pick = inviteImpOrder(names).find(x => tied.includes(x)) || tied[0]; t[pick] += top; say(a, `${pick} doubled (+${top})`); }
      else say(a, 'nothing to double');
    }
    return { totals: t, effects: fx, effect: fx.join(' · ') };
  }
  // Dense ranking: equal values share a place; the next distinct value takes the next place.
  function denseRanks(values, pennies) { const key = values.map((v, i) => v * 2 + (pennies && pennies[i] ? 1 : 0)), d = [...new Set(key)].sort((a, b) => b - a); return key.map(v => d.indexOf(v)); }

  // Likes for every player from ONE invite, with the reasons. totalsList is in seat order.
  function scoreInvite(name, totalsList, pennies) {
    const blocks = SH.scoring[name]; if (!blocks) throw new Error('no scoring rule for ' + name);
    const n = totalsList.length, likes = Array(n).fill(0), parts = totalsList.map(() => []), pen = pennies || Array(n).fill(false);
    const label = m => typeof m === 'string' ? m : m.sum ? m.sum.join('+') : m.diff.join('−');
    for (const b of blocks) {
      const vals = totalsList.map(t => metricValue(b.metric, t)), L = label(b.metric);
      if (b.kind === 'rank') {
        const p = n === 2 && b.twoPlayer ? b.twoPlayer : b, ranks = denseRanks(vals, pen), min = Math.min(...vals);
        const holders = vals.map((v, i) => i).filter(i => vals[i] === min), lastSet = holders.some(i => !pen[i]) ? holders.filter(i => !pen[i]) : holders, lastCount = lastSet.length;   // Lucky Penny ranks ahead in a tie
        for (let i = 0; i < n; i++) {
          const placeLikes = p.places[ranks[i]] || 0; let lastLikes = 0;
          if (p.last != null && lastSet.includes(i)) lastLikes = p.leastTie3 != null && lastCount >= 3 ? p.leastTie3 : p.last;
          const g = Math.max(placeLikes, lastLikes); likes[i] += g;
          parts[i].push({ text: `${L} ${vals[i]}: ${lastLikes > placeLikes ? 'last' : ordinal(ranks[i])}`, likes: g });
        }
      } else if (b.kind === 'threshold') {
        const top = Math.max(...vals), tied = vals.map((v, i) => i).filter(i => vals[i] === top), topSet = tied.some(i => pen[i]) ? tied.filter(i => pen[i]) : tied;
        for (let i = 0; i < n; i++) { const g = vals[i] >= b.atLeast && !(b.topGetsZero && topSet.includes(i)) ? b.award : 0; likes[i] += g; parts[i].push({ text: `${L} ${vals[i]} (needs ${b.atLeast})`, likes: g }); }
      } else if (b.kind === 'perPoints') {
        for (let i = 0; i < n; i++) { const g = Math.min(b.cap, Math.floor(Math.max(vals[i], 0) / b.per)); likes[i] += g; parts[i].push({ text: `${L} ${vals[i]} (1 per ${b.per})`, likes: g }); }
      } else if (b.kind === 'rivalry') {
        for (let i = 0; i < n; i++) { const nb = b.neighbor === 'right' ? (i - 1 + n) % n : (i + 1) % n, g = vals[i] > vals[nb] || (vals[i] === vals[nb] && pen[i] && !pen[nb]) ? b.award : 0; likes[i] += g; parts[i].push({ text: `${L} ${vals[i]} vs ${vals[nb]}`, likes: g, vs: nb }); }
      }
    }
    return { likes, parts };
  }

  // The reveal flip of Mystery Grab Bag / Scratch-Off Ticket: random face-down cards from the mess until one is clothing; then every flipped card goes back face down to a random empty space.
  function flipUntilClothing(s) {
    const order = shuffle(s, s.cells.map((c, i) => c ? i : -1).filter(i => i >= 0)), seen = []; let hit = null;
    for (const i of order) { const c = s.cells[i].c; seen.push(c); if (cardOf(c).type !== ACC) { hit = c; break; } }
    for (const i of order) if (s.cells[i] && seen.includes(s.cells[i].c)) s.cells[i] = null;
    const empty = shuffle(s, s.cells.map((c, i) => c ? -1 : i).filter(i => i >= 0)); seen.forEach((c, k) => { s.cells[empty[k]] = { c }; });
    return { seen, hit };
  }
  const ctxOf = (s, p, grab) => ({ picks: p.picks, names: inviteNames(s), grab: grab || {} });
  // Both invites score for everyone; the round's Likes are the two added together.
  function scoreRound(s) {
    const names = inviteNames(s), grabs = s.players.map(() => ({})); s.flips = [];
    s.players.forEach((p, i) => { for (const a of wornAcc(p.board)) if (a.c.ability.kind === 'grabBag' || a.c.ability.kind === 'scratch') { const r = flipUntilClothing(s); grabs[i][a.slot] = r.hit; s.flips.push({ seat: i, slot: a.slot, accessory: a.c.name, cards: r.seen, hit: r.hit }); } });
    const calc = s.players.map((p, i) => impressionTotals(p.board, Object.assign(ctxOf(s, p, grabs[i]), { near: neighbors(s.n, i).map(j => s.players[j].board) }))), tl = calc.map(c => c.totals), pen = s.players.map(p => hasPenny(p.board));
    const per = names.map(nm => scoreInvite(nm, tl, pen)), total = s.players.map((_, i) => per.reduce((a, r) => a + r.likes[i], 0));
    s.results = { invites: names, flips: s.flips, swaps: s.swaps, players: s.players.map((p, i) => ({ totals: calc[i].totals, effect: calc[i].effect, effects: calc[i].effects, likes: total[i], board: clone(p.board), picks: clone(p.picks), byInvite: per.map((r, k) => ({ name: names[k], likes: r.likes[i], parts: r.parts[i] })) })) };
    s.players.forEach((p, i) => p.likes.push(total[i]));
    s.roundLog.push({ round: s.round, invites: invitesOf(s).map(v => ({ name: v.name, payout: v.payout })), players: s.players.map((p, i) => ({ name: p.name, board: Object.fromEntries(ALLSLOTS.map(k => [k, p.board[k] != null ? cardOf(p.board[k]).name : null])), totals: calc[i].totals, effect: calc[i].effect, byInvite: s.results.players[i].byInvite.map(x => ({ name: x.name, likes: x.likes })), likes: total[i] })) });
    s.phase = 'reveal';
  }
  const totalLikes = (s, i) => s.players[i].likes.reduce((a, b) => a + b, 0);

  // After any change to a board: bonus slots that are no longer open give their card back (it stays in the hand), a bonus card slides into an empty main slot,
  // and every worn accessory that asks for traits has a valid pick (the default if none was chosen).
  function normalize(s, p) {
    for (let guard = 0; guard < 8; guard++) {
      let changed = false; const open = openBonus(p.board);
      for (const k of SLOTS) {
        const b = BONUS[k];
        if (p.board[b] != null && !open.has(k)) { p.board[b] = null; delete p.picks[b]; changed = true; }
        if (p.board[k] == null && p.board[b] != null) { p.board[k] = p.board[b]; p.board[b] = null; if (p.picks[b]) { p.picks[k] = p.picks[b]; delete p.picks[b]; } changed = true; }
      }
      if (!changed) break;
    }
    const names = inviteNames(s);
    for (const k of ACCSLOTS) {
      const c = p.board[k] != null ? cardOf(p.board[k]) : null;
      if (!c || !c.ability || !c.ability.pick) delete p.picks[k]; else if (!validPick(c.ability, p.picks[k])) p.picks[k] = defaultPick(names, c.ability);
    }
  }
  const hasKey = p => hasKind(p.board, 'key');
  function finishBuild(s) {
    s.swapSeats = s.players.map((q, i) => hasKey(q) ? i : -1).filter(i => i >= 0); s.swapped = [];
    if (s.swapSeats.length) s.phase = 'swap'; else scoreRound(s);
  }

  // ---------------- actions ----------------
  const err = e => ({ ok: false, error: e });
  function apply(s, a) {
    const p = s.players[a.seat];
    switch (a.type) {
      case 'start': { // the human is ready; the bots always are
        if (s.phase !== 'invite') return err('phase'); if (!s.ready.includes(a.seat)) s.ready.push(a.seat);
        if (s.players.every((q, i) => !q.human || s.ready.includes(i))) s.phase = 'thrift'; return { ok: true };
      }
      case 'take': {
        if (s.phase !== 'thrift' || !p) return err('phase'); const cell = s.cells[a.cell];
        if (!cell) return err('empty'); if (handFull(s, p)) return err('full');
        p.hand.push(cell.c); s.cells[a.cell] = null; return { ok: true, card: cell.c };
      }
      case 'putBack': { // one or several cards at once; each goes face down into a random empty space
        if (s.phase !== 'thrift' || !p) return err('phase'); const cards = a.cards || [];
        if (!cards.length) return err('none');
        const rest = p.hand.slice(); for (const c of cards) { const k = rest.indexOf(c); if (k < 0) return err('card'); rest.splice(k, 1); }
        const empty = []; s.cells.forEach((c, i) => { if (!c) empty.push(i); }); if (empty.length < cards.length) return err('nospace');
        p.hand = rest; shuffle(s, empty); const placed = []; cards.forEach((c, k) => { s.cells[empty[k]] = { c }; placed.push(empty[k]); }); return { ok: true, cells: placed };
      }
      case 'reorder': {
        if (!p || a.from === a.to || a.from < 0 || a.to < 0 || a.from >= p.hand.length || a.to >= p.hand.length) return err('reorder');
        const [c] = p.hand.splice(a.from, 1); p.hand.splice(a.to, 0, c); return { ok: true };
      }
      case 'endThrift': {
        if (s.phase !== 'thrift') return err('phase'); s.phase = 'build'; return { ok: true };
      }
      case 'place': {
        if (s.phase !== 'build' || !p || p.done || !p.hand.includes(a.card)) return err('place'); const c = cardOf(a.card), type = c.type;
        if (a.slot && (typeOfSlot(a.slot) !== type || !ALLSLOTS.includes(a.slot))) return err('slot');
        const backup = clone({ board: p.board, picks: p.picks });
        for (const k of ALLSLOTS) if (p.board[k] === a.card) { p.board[k] = null; delete p.picks[k]; }
        normalize(s, p);
        const open = openBonus(p.board).has(type); let slot = a.slot;
        if (slot === BONUS[type] && !open) slot = null;
        if (!slot) slot = p.board[type] == null ? type : (open && p.board[BONUS[type]] == null ? BONUS[type] : type);
        delete p.picks[slot]; p.board[slot] = a.card; normalize(s, p);
        if (filled(p) > capOf(s, p)) { p.board = backup.board; p.picks = backup.picks; return err('limit'); }
        return { ok: true, slot };
      }
      case 'unplace': { if (s.phase !== 'build' || !p || p.done || !ALLSLOTS.includes(a.slot)) return err('phase'); p.board[a.slot] = null; delete p.picks[a.slot]; normalize(s, p); return { ok: true }; }
      case 'setTraits': {
        const c = p && p.board[a.slot] != null ? cardOf(p.board[a.slot]) : null;
        if (!c || !c.ability || !c.ability.pick || !(s.phase === 'build' || s.phase === 'swap') || !validPick(c.ability, a.traits)) return err('traits');
        p.picks[a.slot] = a.traits.slice(); return { ok: true };
      }
      case 'done': {
        if (s.phase !== 'build' || !p || p.done) return err('phase'); p.done = true;
        if (s.players.every(q => q.done)) finishBuild(s); return { ok: true };
      }
      case 'swap': case 'keepSwap': { // Changing Room Key: after everyone is done, before scoring; every key holder decides at the same time. One swap each, then confirm with keepSwap.
        if (s.phase !== 'swap' || !p || !s.swapSeats.includes(a.seat) || s.swapped.includes(a.seat)) return err('phase');
        if (a.type === 'swap') {
          const cur = p.board[a.slot], inHand = p.hand.includes(a.card) && !ALLSLOTS.some(k => p.board[k] === a.card);
          if (p.mem.swapUsed || cur == null || !inHand || cardOf(a.card).type !== cardOf(cur).type) return err('swap');
          p.mem.swapUsed = true; s.swaps.push({ seat: a.seat, slot: a.slot, out: cur, in: a.card }); p.board[a.slot] = a.card; delete p.picks[a.slot]; normalize(s, p);
          const nc = cardOf(a.card); if (a.traits && nc.ability && nc.ability.pick && validPick(nc.ability, a.traits)) p.picks[a.slot] = a.traits.slice();
          return { ok: true };
        }
        s.swapped.push(a.seat); if (s.swapSeats.every(q => s.swapped.includes(q))) scoreRound(s); return { ok: true };
      }
      case 'next': {
        if (s.phase !== 'reveal') return err('phase');
        if (s.round >= s.cfg.rounds) { s.phase = 'over'; return { ok: true }; }
        startRound(s); s.phase = 'keep'; return { ok: true };          // (the new invites are out; everybody chooses the one card they keep)
      }
      case 'keep': { // one card, worn or not, or none; once everybody has chosen, all the others go back into the mess, face down, and the thrift starts
        if (s.phase !== 'keep' || !p || p.done) return err('phase'); if (a.card != null && !p.hand.includes(a.card)) return err('card');
        p.keep = a.card == null ? null : a.card; p.done = true; if (!s.players.every(q => q.done)) return { ok: true };
        const back = [], empty = []; s.cells.forEach((c, i) => { if (!c) empty.push(i); }); shuffle(s, empty);
        for (const q of s.players) { back.push(...q.hand.filter(c => c !== q.keep)); q.hand = q.keep == null ? [] : [q.keep]; delete q.keep; q.done = false; }
        shuffle(s, back).forEach((c, k) => { s.cells[empty[k]] = { c }; }); s.phase = 'thrift'; return { ok: true };
      }
      default: return err('type');
    }
  }

  // What a seat may see: its own hand and board, the mess as face-down backs (names only in the debug view), others' hands as counts.
  function viewFor(s, seat, reveal) {
    return { n: s.n, seat, cfg: s.cfg, round: s.round, phase: s.phase, invites: invitesOf(s), likes: s.players.map(p => p.likes.slice()),
      cells: s.cells.map(c => c ? { c: reveal ? c.c : null, t: reveal || s.cfg.typeBacks ? cardOf(c.c).type : null } : null),
      players: s.players.map((p, i) => ({ name: p.name, handCount: p.hand.length, done: p.done, picks: i === seat || s.phase === 'reveal' || reveal ? Object.assign({}, p.picks) : null, hand: i === seat || reveal ? p.hand.slice() : null, board: i === seat || s.phase === 'reveal' || reveal ? Object.assign({}, p.board) : null })),
      results: s.phase === 'reveal' ? s.results : null, swapSeats: s.swapSeats, swapped: s.swapped };
  }
  function logText(s) {
    const lines = [];
    for (const r of s.roundLog) {
      lines.push(`Round ${r.round}: ${r.invites.map(v => `${v.name} (${v.payout})`).join('  +  ')}`);
      for (const p of r.players) lines.push(`  ${p.name}: ${ALLSLOTS.filter(k => p.board[k] || SLOTS.includes(k)).map(k => `${k}=${p.board[k] || '-'}`).join(', ')} | ${IMPS.map(i => `${i} ${p.totals[i]}`).join(', ')}${p.effect ? ' | ' + p.effect : ''} | ${p.byInvite.map(x => `${x.name} +${x.likes}`).join(', ')} = +${p.likes} Likes`);
    }
    if (s.phase === 'over') lines.push('Final: ' + s.players.map((p, i) => `${p.name} ${totalLikes(s, i)}`).join(', '));
    return lines.join('\n');
  }
  return { Rivals, newGame, apply, viewFor, neighbors, printed, bare, cleanSettings, impressionTotals, scoreInvite, scoreRound, metricValue, denseRanks, traitOrder, defaultPick, validPick, normalize, openBonus, capOf, wornAcc, hasPenny, hasKey, ctxOf, ALLSLOTS, BONUS, ACCSLOTS, typeOfSlot, inviteImpOrder, invitesOf, inviteNames, handFull, filled, totalLikes, logText, cardOf, shuffle, rnd, clone, IMPS, SLOTS, CLOTHING, ACC };
})();
