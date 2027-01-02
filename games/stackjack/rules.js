/* Stackjack: the rules. It started as the original game's script and is this game's own file now, so change it here. */
// ---- THE RULES ENGINE: pure, no DOM. State is plain JSON. The engine never goes past a pending decision: it stops with `s.pending`, and `answer(s, optionId)` carries on. ----
const Engine = (() => {
  const D = GAME_DATA, R = D.rules, T = R.target, Rivals = TL.rivals.make({ levels: 3, dials: D.ai.dials, beginner: D.ai.beginner });
  const DEF = {}; D.numbers.concat(D.wild).forEach(c => { DEF[c.id] = c; });
  DEF['?'] = { id: '?', name: '?', val: { kind: 'fixed', v: 5 }, trig: 'none', text: '', cat: '' };          // a card you may not see (counted as an average card)

  // ---------- randomness and small helpers ----------
  const rnd = s => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = s.rng; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const def = c => DEF[c.id];
  // the lines are written about somebody else ("Ava draws 8."); said to you they read "You draw 8."
  const toYou = x => x.replace(/^You's /, 'Your ').replace(/You's/g, 'your').replace(/ (to|from) You\b/g, ' $1 you')
    .replace(/^You (\w+)(.*)$/, (_, verb, rest) => 'You ' + (verb === 'is' ? 'are' : verb === 'passes' ? 'pass' : verb.replace(/s$/, '')) + rest.replace(/\btheir\b/g, 'your').replace('they drew', 'you drew').replace('so scores', 'so score'));
  const log = (s, text, p) => { s.log.push({ r: s.round, p: p === undefined ? null : p, t: toYou(text) }); if (s.log.length > 400) s.log.shift(); };
  const nameOf = (s, i) => s.pl[i].name;
  const inst = (s, id, o) => { const c = { u: s.nextU++, id, o }; s.cards[c.u] = c; return c; };
  const alive = s => s.part.filter(i => s.pl[i].status === 'active');
  const others = (s, i) => alive(s).filter(j => j !== i);
  const seatOrder = (s, from) => { const k = s.part.indexOf(from); return s.part.slice(k).concat(s.part.slice(0, k)); };
  const nextSeat = (s, i) => s.part[(s.part.indexOf(i) + 1) % s.part.length];
  const faceUp = (s, p, id) => s.pl[p].line.some(e => !e.down && e.c.id === id);
  const entry = (s, p, id) => { const L = s.pl[p].line.filter(e => !e.down && e.c.id === id); return L.find(e => usable(s, e)) || L[0]; };          /* (with two copies in a line, the one that can still be used comes first) */
  const mod = (s, u) => s.mod[u] || (s.mod[u] = { fd: 0, half: 0, side: false, chosen: null });
  const usable = (s, e) => !e.down && !mod(s, e.c.u).side;           // face up and not sideways
  const hasMuscle = (s, p) => faceUp(s, p, 'muscle');
  const touch = (s, p, kind) => { const k = s.pl[p].known; if (kind === 'top') { k.top = []; k.all = null; } else if (kind === 'bottom') { k.bottom = null; k.all = null; } else { k.top = []; k.bottom = null; k.all = null; } };

  // ---------- card values and totals ----------
  // Options a card can count as, left to right (a Ringer may copy the card on its left).
  function optionsFor(s, p, i, leftVal) {
    const L = s.pl[p].line, v = def(L[i].c).val;
    if (v.kind === 'fixed') return [v.v];
    if (v.kind === 'flex') return v.opts;
    if (v.kind === 'range') { const o = []; for (let x = v.min; x <= v.max; x++) o.push(x); return o; }
    if (v.kind === 'ringer') return i === 0 || leftVal === 1 ? [1] : [1, leftVal];
    return [L.length];               // headcount
  }
  // The resolved value of card i once its base is chosen: Fixer, Split, Shave Job, then never below 0.
  function resolveOne(s, p, i, base, shaves) {
    const m = s.mod[s.pl[p].line[i].c.u] || {};
    let v = base + (m.fd || 0);
    for (let h = 0; h < (m.half || 0); h++) v = Math.floor(v / 2);
    if (v !== 0 && shaves) v = Math.max(1, v - shaves);
    return Math.max(0, v);
  }
  // Walk every choice of the flexible cards; call leaf(values, picks) for each. Return early when leaf returns true.
  function walk(s, p, leaf, ignoreDown) {
    const L = s.pl[p].line, vals = [], picks = [];
    const rec = (i, shaves) => {
      if (i === L.length) return leaf(vals, picks);
      const opts = optionsFor(s, p, i, i ? vals[i - 1] : 0), e = L[i], ns = shaves + (!e.down && e.c.id === 'shave-job' ? 1 : 0);
      for (const o of opts) {
        vals[i] = resolveOne(s, p, i, o, shaves); picks[i] = o;
        if (rec(i + 1, ns)) return true;
      }
      return false;
    };
    rec(0, 0);
  }
  function range(s, p, faceUpOnly) {          // the lowest and highest total this line can count as
    const pl = s.pl[p]; if (pl.getaway !== null) { const t = pl.getaway + pl.load; return { min: t, max: t }; }
    let lo = Infinity, hi = -Infinity;
    walk(s, p, (vals) => { let t = pl.load; for (let i = 0; i < vals.length; i++) if (!(faceUpOnly && pl.line[i].down)) t += vals[i]; if (t < lo) lo = t; if (t > hi) hi = t; return false; });
    return { min: lo === Infinity ? pl.load : lo, max: hi === -Infinity ? pl.load : hi };
  }
  const minTotal = (s, p) => range(s, p).min;
  // The best total that is 21 or less (null when there is none: a bust). `pref` can ask for a choice that also satisfies Run.
  function bestChoice(s, p, wantRun) {
    const pl = s.pl[p]; if (pl.getaway !== null) { const t = pl.getaway + pl.load; return t <= T ? { total: t, picks: null } : null; }
    let best = -1, bp = null, runBest = null;
    walk(s, p, (vals, picks) => {
      let t = pl.load; for (const v of vals) t += v;
      if (t > T) return false;
      if (t > best) { best = t; bp = picks.slice(); runBest = null; }
      if (wantRun && t === best && !runBest && hasRun(vals)) runBest = picks.slice();
      return false;
    });
    if (best < 0) return null;
    return { Rivals, total: best, picks: runBest || bp };
  }
  const bestTotal = (s, p) => { const b = bestChoice(s, p); return b ? b.total : null; };
  function hasRun(vals) {                      // any three cards, in any positions, with consecutive resolved values (like 4-5-6)
    const set = new Set(vals);
    for (const v of set) if (set.has(v + 1) && set.has(v + 2)) return true;
    return false;
  }
  function lineValuesFor(s, p, picks) {         // the resolved values for a given choice
    const vals = []; let shaves = 0; const L = s.pl[p].line;
    for (let i = 0; i < L.length; i++) { const opts = optionsFor(s, p, i, i ? vals[i - 1] : 0); const base = picks ? (opts.includes(picks[i]) ? picks[i] : opts[0]) : opts[0]; vals.push(resolveOne(s, p, i, base, shaves)); if (!L[i].down && L[i].c.id === 'shave-job') shaves++; }
    return vals;
  }

  // ---------- starting a game ----------
  function newGame(opts) {
    const seats = opts.seats, n = seats.length;
    const s = { v: 2, rng: (opts.seed == null ? Date.now() : opts.seed) | 0, seed: opts.seed, n, winAt: opts.target || (opts.quick ? R.QUICK_WIN_POINTS : R.WIN_POINTS), friendly: !!opts.friendly, showAll: !!opts.showAll,
      round: 1, nextU: 1, cards: {}, mod: {}, pl: [], part: [], first: 0, active: 0, stack: [], pending: null, log: [], discard: [], removed: [], market: [], wild: [],
      tick: 1, phase: 'play', tiebreak: false, result: null, history: [], draft: null, winner: null, cause: {}, handoff: null };
    seats.forEach((st, i) => {
      const p = { name: st.name || 'Player ' + (i + 1), kind: st.kind || 'ai', level: Rivals.level(st.level), deck: [], line: [], load: 0, status: 'active', last: 'none', getaway: null, prio: false, known: { top: [], bottom: null, all: null, hidden: {}, tell: [] }, pts: 0, lastDrawn: null };
      D.numbers.forEach(c => { for (let k = 0; k < (R.NUMBER_COPIES || 1); k++) p.deck.push(inst(s, c.id, i)); }); /* Patrick, Dec 25: one each of 1 to 8, 8 in all */
      shuffle(s, p.deck); s.pl.push(p); s.part.push(i);
    });
    D.wild.forEach(c => { if (!(s.friendly && c.mean)) for (let k = 0; k < R.WILDCARD_COPIES; k++) s.wild.push(inst(s, c.id, -1)); });
    shuffle(s, s.wild);
    s.first = Math.floor(rnd(s) * n);
    startRound(s);
    return s;
  }

  // ---------- one round ----------
  function startRound(s) {
    s.phase = 'play'; s.result = null; s.stack = []; s.pending = null; s.cause = {}; s.mod = {};
    s.part.forEach(i => { const p = s.pl[i]; p.status = 'active'; p.line = []; p.hitRound = false; p.locked = false; p.load = 0; p.last = 'none'; p.getaway = null; p.prio = false; p.lastDrawn = null; p.known = { top: [], bottom: null, all: null, hidden: {}, tell: [] }; });
    s.pl.forEach((p, i) => { if (!s.part.includes(i)) p.status = 'out'; });
    const order = seatOrder(s, s.first);
    for (const i of s.part) { const p = s.pl[i], dealt = []; for (let k = 0; k < (R.OPENING_CARDS || 2) && p.deck.length; k++) dealt.push(p.deck.shift()); for (const c of dealt) p.line.push({ c, down: false, unk: false }); const b = dealt[dealt.length - 1]; p.lastDrawn = b ? b.u : null; touch(s, i, 'top'); p.opening = bestTotal(s, i) || minTotal(s, i); p.runRound = false; p.chip = undefined; }
    for (const i of seatOrder(s, s.first)) if (s.part.includes(i)) track(s, i);
    log(s, `Round ${s.round}${s.tiebreak ? ' (tiebreak)' : ''} begins.`);
    s.active = s.first;
    const tasks = [];
    for (const i of order) { const e = s.pl[i].line[s.pl[i].line.length - 1]; if (e && def(e.c).trig === 'drawn') tasks.push({ t: 'abil', u: e.c.u, h: i, step: 0, d: {} }); }
    s.stack.push({ t: 'turn', step: 0 }, { t: 'bustcheck' });
    for (let k = tasks.length - 1; k >= 0; k--) s.stack.push(tasks[k], { t: 'bustcheck' });
    s.stack.push({ t: 'bustcheck' });
    run(s);
  }

  // ---------- the task loop ----------
  const ask = (s, who, kind, prompt, opts, extra) => { s.pending = Object.assign({ who, kind, prompt, opts }, extra || {}); };
  const top = s => s.stack[s.stack.length - 1];
  const done = (s, t) => { if (top(s) === t) s.stack.pop(); else { const k = s.stack.indexOf(t); if (k >= 0) s.stack.splice(k, 1); } };
  function run(s) {
    let guard = 0;
    while (!s.pending && s.stack.length && s.phase !== 'over') {
      if (++guard > 5000) throw new Error('the engine looped');
      const t = top(s); if (t.t === 'turn' && t.step === 'open') break; H[t.t](s, t, undefined); if (s.phase === 'play') trackAll(s);
    }
  }
  function answer(s, id) {
    const pd = s.pending; if (!pd) return { ok: false, error: 'nothing to answer' };
    const opt = pd.opts.find(o => String(o.id) === String(id)); if (!opt) return { ok: false, error: 'not an option' };
    s.pending = null;
    if (pd.kind === 'results') { afterResults(s); run(s); return { ok: true }; }
    if (pd.kind === 'pick') { const t = top(s); H[t.t](s, t, opt.id); run(s); return { ok: true }; }
    const t = top(s); H[t.t](s, t, opt.id); if (s.phase === 'play') trackAll(s); run(s); return { ok: true };
  }
  const opt = (id, label, extra) => Object.assign({ id, label }, extra || {});
  const targetOpts = (s, ids) => ids.map(j => opt('p' + j, nameOf(s, j), { p: j }));
  const idx = a => Number(String(a).slice(1));          // 'p3' -> 3, 'c17' -> 17

  /* Arrival: each player's chip sits on their best total plus Load. `arrivedAt` is an increasing action counter for the moment the chip last moved onto its current space; whoever arrived first wins a tie. The sweep after every step finds changes of any kind; Load is tracked the moment it is given, so one effect that moves several chips gives each its own number in the order the effect is applied. Choosing flex values at the end of the round does not move a chip. */
  function track(s, p) {
    const pl = s.pl[p]; if (pl.status !== 'active') { pl.chip = null; return; }
    const b = bestTotal(s, p), now = b === null ? null : b;
    if (pl.chip !== now) { pl.chip = now; if (now !== null) pl.arrivedAt = s.tick++; }
  }
  const trackAll = s => { for (const i of s.part) track(s, i); };
  // ---------- giving things ----------
  function giveLoad(s, to, n, from) {
    if (hasMuscle(s, to)) { log(s, `${nameOf(s, to)}'s Muscle blocks the Load.`, to); return 0; }
    s.pl[to].load += n; s.cause[to] = { k: 'load' };
    s.pl[to].seenLoad = true; track(s, to);
    log(s, `${nameOf(s, to)} takes ${n} Load${from == null ? '' : ' from ' + nameOf(s, from)}.`, to);
    return n;
  }
  function placeRight(s, to, c, how) {                  // a card arrives in a line face up
    s.pl[to].line.push({ c, down: false, unk: false }); s.cause[to] = { k: 'card', u: c.u, how: how || 'moved' };
  }
  function removeFromLine(s, p, u) { const L = s.pl[p].line, k = L.findIndex(e => e.c.u === u); return k < 0 ? null : L.splice(k, 1)[0]; }

  // ---------- bust checks and windows ----------
  const interrupts = (s, p) => {
    const pl = s.pl[p], out = [], c = s.cause[p] || {}, ln = pl.line;
    const has = id => { const e = entry(s, p, id); return e && usable(s, e) ? e : null; };
    const palm = has('palm'); if (palm && s.active === p && c.k === 'card' && c.how === 'draw' && c.u === pl.lastDrawn && ln.some(e => e.c.u === c.u)) out.push('palm');
    const st = has('stacker'); if (st && ln.some(e => e.c.o === p)) out.push('stacker');
    const ho = has('holdout'); if (ho && ln.length > 1) out.push('holdout');
    const fg = has('fall-guy'); if (fg && c.k === 'card' && ln.some(e => e.c.u === c.u) && others(s, p).length) out.push('fall-guy');
    if (has('getaway-car')) out.push('getaway-car');
    const bb = has('bribe'); if (bb && pl.load > 0 && others(s, p).filter(j => !hasMuscle(s, j)).length) out.push('bribe');
    return out;
  }
  function busted(s, p) {
    const pl = s.pl[p]; pl.status = 'busted'; 
    log(s, `${nameOf(s, p)} busts!`, p); s.bustedNow = (s.bustedNow || []).concat([p]);
  }

  // ---------- targeted abilities: an Alibi may cancel them ----------
  const alibiOf = (s, p) => { const e = entry(s, p, 'alibi'); return e && usable(s, e) ? e : null; };
  function effect(s, fx) {                          // what a targeted ability does, once it was not cancelled
    const e = fx;
    if (e.k === 'load') { giveLoad(s, e.to, e.n, e.from); s.stack.push({ t: 'bustcheck' }); }
    else if (e.k === 'force') { s.stack.push({ t: 'draw', p: e.to, how: 'forced', step: 0 }); }
    else if (e.k === 'plant') {
      const en = removeFromLine(s, e.from, e.u); if (en) { placeRight(s, e.to, en.c, 'moved'); log(s, `${nameOf(s, e.from)} puts ${def(en.c).name} into ${nameOf(s, e.to)}'s line.`, e.from); s.stack.push({ t: 'bustcheck' }); }
    }
    else if (e.k === 'fallguy') {
      const en = removeFromLine(s, e.from, e.u); if (en) { placeRight(s, e.to, en.c, 'moved'); log(s, `${nameOf(s, e.from)} passes ${def(en.c).name} to ${nameOf(s, e.to)}'s line.`, e.from); s.stack.push({ t: 'bustcheck' }); }
    }
    else if (e.k === 'bribe') { s.pl[e.from].load -= 1; s.pl[e.to].load += 1; s.cause[e.to] = { k: 'load' }; log(s, `${nameOf(s, e.from)} moves 1 Load to ${nameOf(s, e.to)}.`, e.from); s.stack.push({ t: 'bustcheck' }); }
  }

  // ---------- the handlers ----------
  const H = {};
  H.bustcheck = (s, t) => {
    for (const p of seatOrder(s, s.first)) {
      const pl = s.pl[p]; if (pl.status !== 'active') continue;
      if (minTotal(s, p) > T) { s.stack.push({ t: 'bustwin', p, step: 0 }); return; }
    }
    done(s, t);
  };
  H.bustwin = (s, t, a) => {
    const p = t.p, pl = s.pl[p];
    if (t.step === 0) {
      if (pl.status !== 'active' || minTotal(s, p) <= T) { done(s, t); return; }
      const list = interrupts(s, p);
      if (!list.length) { busted(s, p); done(s, t); return; }
      const lab = { palm: 'Palm: put the last card you drew on the bottom of your deck', stacker: 'Stacker: put a card from your line back on top of your deck', holdout: 'Holdout: discard a card from your line', 'fall-guy': 'Fall Guy: put the card that busted you into another line', 'getaway-car': 'Getaway Car: your total becomes 17', bribe: 'Bribe: move 1 Load to another player' };
      ask(s, p, 'window', `You would bust at ${minTotal(s, p)}. Use a trick?`, list.map(id => opt(id, lab[id], { u: entry(s, p, id).c.u })).concat([opt('decline', 'Bust')]), { src: null });
      t.step = 1; return;
    }
    if (t.step === 1) {
      if (a === 'decline') { busted(s, p); done(s, t); return; }
      const e = entry(s, p, a); log(s, `${nameOf(s, p)} uses ${DEF[a].name} to avoid busting.`, p);
      done(s, t);
      s.stack.push({ t: 'bustcheck' });
      s.stack.push({ t: 'abil', u: e.c.u, h: p, step: 0, d: {}, how: 'bust' });
    }
  };

  // The abilities. Each handler runs a few steps and calls done() when finished.
  const ABIL = {};
  H.abil = (s, t, a) => {
    const e = s.pl[t.h].line.find(x => x.c.u === t.u);
    if (!e && t.step === 0) { done(s, t); return; }          // the card left before its ability began; one already under way is finished (Double Down's second hit, after its card was given up to stay under 21)
    const c = s.cards[t.u], f = ABIL[c.id];
    if (!f) { done(s, t); return; }
    f(s, t, a, e, t.h, c);
  };
  const yes = [opt('yes', 'Yes'), opt('no', 'No')];
  const markUsed = (s, c) => { mod(s, c.u).side = true; };
  const nonBusted = (s, p) => others(s, p);
  // choose a target among `ids`, check the Alibi, then apply fx(to). Returns true when a prompt was raised.
  function pickTarget(s, t, p, ids, prompt, key, then) {
    if (!ids.length) { log(s, `${DEF[s.cards[t.u].id].name}: nobody to target.`, p); done(s, t); return false; }
    if (ids.length === 1) { t.d[key] = ids[0]; then(); return false; }
    ask(s, p, 'target', prompt, targetOpts(s, ids), { src: t.u }); t.step = key; return true;
  }
  function targeted(s, t, from, to, fx, src) { s.stack.push({ t: 'tgt', from, to, fx, src, step: 0 }); }
  H.tgt = (s, t, a) => {
    if (t.step === 0) {
      const al = t.to === t.from ? null : alibiOf(s, t.to);
      if (al && s.pl[t.to].status === 'active') { ask(s, t.to, 'choice', `${nameOf(s, t.from)} targets you with ${t.src ? DEF[s.cards[t.src].id].name : 'an ability'}. Use Alibi to cancel it?`, [opt('cancel', 'Cancel it'), opt('allow', 'Let it happen')], { fx: t.fx.k, alibi: 1 }); t.step = 1; return; }
      effect(s, Object.assign({}, t.fx, { from: t.from, to: t.to })); done(s, t); return;
    }
    if (a === 'cancel') { const al = alibiOf(s, t.to); if (al) markUsed(s, al.c); log(s, `${nameOf(s, t.to)} uses Alibi: the ability is cancelled.`, t.to); done(s, t); return; }
    effect(s, Object.assign({}, t.fx, { from: t.from, to: t.to })); done(s, t);
  };
  const askAck = (s, p, prompt, cards) => { ask(s, p, 'ack', prompt, [opt('ok', 'OK')], { show: cards || [] }); };
  const topCards = (s, p, n) => s.pl[p].deck.slice(0, n);
  const val1 = (c, hi) => { const v = def(c).val; return v.kind === 'fixed' ? v.v : v.kind === 'flex' ? (hi ? Math.max(...v.opts) : Math.min(...v.opts)) : v.kind === 'range' ? v.max : 1; };

  // --- when drawn ---
  ABIL['marked-card'] = (s, t, a, e, p) => {
    if (t.step === 0) {
      const c2 = topCards(s, p, 2); if (c2.length < 2) { s.pl[p].known.top = c2.map(c => c.u); log(s, `${nameOf(s, p)} looks at the top of their deck.`, p); askAck(s, p, `Marked Card: the card${c2.length === 1 ? '' : 's'} on top of your deck`, c2.map(c => c.u)); t.step = 9; return; }
      log(s, `${nameOf(s, p)} looks at the top 2 cards of their deck.`, p);
      ask(s, p, 'choice', 'Marked Card: put them back in this order, or swap them?', [opt('a', 'Keep this order'), opt('b', 'Swap them')], { show: c2.map(c => c.u), showLabel: 'Top of your deck, first one on top' });
      t.step = 1; return;
    }
    if (t.step === 1) { const d = s.pl[p].deck; if (a === 'b') { const x = d[0]; d[0] = d[1]; d[1] = x; } s.pl[p].known.top = [d[0].u, d[1].u]; s.pl[p].known.all = null; }
    done(s, t);
  };
  ABIL['cold-deck'] = (s, t, a, e, p) => {
    if (t.step === 0) {
      const c3 = topCards(s, p, 3); if (!c3.length) { done(s, t); return; }
      log(s, `${nameOf(s, p)} looks at the top ${c3.length} cards of their deck.`, p);
      if (c3.length === 1) { s.pl[p].known.top = [c3[0].u]; done(s, t); return; }
      ask(s, p, 'choice', 'Cold Deck: put one on top; the rest go to the bottom.', c3.map(c => opt('c' + c.u, DEF[c.id].name + ' (' + val1(c, true) + ')', { u: c.u })), { show: c3.map(c => c.u) });
      t.step = 1; return;
    }
    const d = s.pl[p].deck, u = idx(a), pick = d.find(c => c.u === u), c3 = d.slice(0, 3), rest = c3.filter(c => c.u !== u);
    s.pl[p].deck = [pick].concat(d.slice(3), rest); s.pl[p].known.top = [pick.u]; s.pl[p].known.all = null; s.pl[p].known.bottom = rest.length ? rest[rest.length - 1].u : null;
    done(s, t);
  };
  ABIL['card-counter'] = (s, t, a, e, p) => {
    if (t.step === 0) {
      const d = s.pl[p].deck; if (!d.length) { done(s, t); return; }
      log(s, `${nameOf(s, p)} looks through their deck.`, p);
      ask(s, p, 'choice', 'Card Counter: your deck, top to bottom. Put one card on top.', d.map(c => opt('c' + c.u, DEF[c.id].name + ' (' + val1(c, true) + ')', { u: c.u })), { show: d.map(c => c.u) });
      t.step = 1; return;
    }
    /* RULING: the chosen card moves to the top and every other card keeps its order (no shuffle); choosing the card already on top changes nothing */
    const d = s.pl[p].deck, k = d.findIndex(c => c.u === idx(a));
    if (k > 0) { const pick = d.splice(k, 1)[0]; d.unshift(pick); touch(s, p, 'both'); }
    s.pl[p].known.all = d.map(c => c.u); s.pl[p].known.top = [d[0].u]; s.pl[p].known.bottom = d[d.length - 1].u;
    done(s, t);
  };
  ABIL['crimp'] = (s, t, a, e, p) => {
    if (t.step === 0) {
      const c1 = s.pl[p].deck[0]; if (!c1) { done(s, t); return; }
      log(s, `${nameOf(s, p)} looks at the top card of their deck.`, p);
      const bottomIt = val1(c1, true) >= 6;
      if (bottomIt) { s.pl[p].deck.push(s.pl[p].deck.shift()); touch(s, p, 'both'); s.pl[p].known.bottom = c1.u; log(s, `${nameOf(s, p)} puts it on the bottom.`, p); }
      else s.pl[p].known.top = [c1.u];
      askAck(s, p, bottomIt ? 'Crimp: the top card was 6 or higher, so it went to the bottom' : 'Crimp: the top card stays on top', [c1.u]); t.step = 1; return;
    }
    done(s, t);
  };
  const giveOne = (s, t, p, n, label, ids) => {};
  ABIL['shill'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { pickTarget(s, t, p, nonBusted(s, p), 'Shill: give 1 Load to which player?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['squeeze'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const ids = nonBusted(s, p).filter(j => s.pl[j].line.length >= 4); pickTarget(s, t, p, ids, 'Squeeze: which player takes 2 Load?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'load', n: 2 }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'load', n: 2 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['pit-boss'] = (s, t, a, e, p) => { for (const j of seatOrder(s, p).filter(x => x !== p && s.pl[x].status === 'active')) { giveLoad(s, j, 1, p); } s.stack.push({ t: 'bustcheck' }); done(s, t); };
  ABIL['hot-streak'] = (s, t, a, e, p) => { if (s.pl[p].line.length >= 5) { for (const j of seatOrder(s, p).filter(x => x !== p && s.pl[x].status === 'active')) giveLoad(s, j, 1, p); s.stack.push({ t: 'bustcheck' }); } done(s, t); };
  ABIL['cooler'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { pickTarget(s, t, p, nonBusted(s, p), 'Cooler: which player must hit?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'force' }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'force' }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['hit-man'] = (s, t, a, e, p) => { const ids = seatOrder(s, p).filter(x => x !== p && s.pl[x].status === 'active' && s.pl[x].locked); for (let k = ids.length - 1; k >= 0; k--) s.stack.push({ t: 'draw', p: ids[k], how: 'forced', step: 0 }); done(s, t); };
  ABIL['plant'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { pickTarget(s, t, p, nonBusted(s, p), 'Plant: whose line does it go into?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'plant', u: c.u }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'plant', u: c.u }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['comp'] = (s, t, a, e, p) => { if (s.pl[p].load > 0) { s.pl[p].load -= 1; log(s, `${nameOf(s, p)} removes 1 Load.`, p); } done(s, t); };
  const askSplit = (s, t, p, n, key, ids, label, c) => {          // give n Load one at a time
    if (t.d.left === undefined) t.d.left = n;
    if (t.d.left <= 0 || !ids.length) { done(s, t); return; }
    ask(s, p, 'target', `${label} (${t.d.left} left)`, targetOpts(s, ids), { src: c.u }); t.step = 'give';
  };
  ABIL['high-roller'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const b = t.d.before !== undefined ? t.d.before : null; const before = bestTotalWithout(s, p, c.u); if (before === null || before < 15) { done(s, t); return; } t.step = 'go'; }
    if (t.step === 'give') { t.d.left--; targeted(s, t, p, idx(a), { k: 'load', n: 1 }, c.u); t.step = 'go'; return; }
    askSplit(s, t, p, 2, 'give', nonBusted(s, p), 'High Roller: give 1 Load to which player?', c);
  };
  ABIL['chain-gang'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { let n = 0; for (const x of s.pl[p].line) { if (x.c.u === c.u) continue; const v = def(x.c).val; if (v.kind === 'fixed' && (v.v === 1 || v.v === 2)) n++; /* RULING: the other cards in your line whose printed value is a fixed 1 or 2 count (starting 1s and 2s, and fixed 1 or 2 wildcards); Chain Gang itself (a 2) does not, and flex or range cards do not */ } t.d.n = n; if (!n) { done(s, t); return; } t.step = 'go'; }
    if (t.step === 'give') { t.d.left--; targeted(s, t, p, idx(a), { k: 'load', n: 1 }, c.u); t.step = 'go'; return; }
    askSplit(s, t, p, t.d.n, 'give', nonBusted(s, p), 'Chain Gang: give 1 Load to which player?', c);
  };
  ABIL['long-shot'] = (s, t, a, e, p, c) => {
    if (t.step === 0) {
      const mine = s.pl[p].pts, lowest = s.part.every(j => s.pl[j].pts >= mine), maxp = Math.max(...s.part.map(j => s.pl[j].pts));
      if (!lowest || maxp <= mine) { done(s, t); return; }
      const ids = alive(s).filter(j => j !== p && s.pl[j].pts === maxp);
      pickTarget(s, t, p, ids, 'Long Shot: give 2 Load to which leader?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'load', n: 2 }, c.u); t.step = 'end'; }); return;
    }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'load', n: 2 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  // the total a player had before the card that was just drawn
  function bestTotalWithout(s, p, u) {
    const L = s.pl[p].line, k = L.findIndex(e => e.c.u === u); if (k < 0) return bestTotal(s, p);
    const saved = L.splice(k, 1)[0]; const b = bestTotal(s, p); L.splice(k, 0, saved); return b;
  }
  ABIL['nerve'] = (s, t, a, e, p, c) => {
    if (t.step === 0) {
      const before = bestTotalWithout(s, p, c.u); if (before === null || before < 17 || !s.pl[p].deck.length) { done(s, t); return; }
      const c1 = s.pl[p].deck[0]; s.pl[p].known.top = [c1.u]; log(s, `${nameOf(s, p)} looks at the top card of their deck.`, p);
      ask(s, p, 'choice', 'Nerve: draw the top card, or put it on the bottom?', [opt('draw', 'Draw it'), opt('bottom', 'Put it on the bottom')], { show: [c1.u] }); t.step = 1; return;
    }
    if (t.step === 1) {
      if (a === 'bottom') { const d = s.pl[p].deck; d.push(d.shift()); touch(s, p, 'both'); s.pl[p].known.bottom = d[d.length - 1].u; log(s, `${nameOf(s, p)} puts it on the bottom.`, p); done(s, t); return; }
      t.step = 2; s.stack.push({ t: 'draw', p, how: 'nerve', step: 0 }); return;
    }
    done(s, t);
  };

  // --- once per round (free actions) and bust-window uses ---
  ABIL['fixer'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const cs = s.pl[p].line.filter(x => x.c.u !== c.u); if (!cs.length) { done(s, t); return; } ask(s, p, 'card', 'Fixer: change which card by 1?', cs.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    if (t.step === 1) { t.d.u = idx(a); ask(s, p, 'choice', `Fixer: ${DEF[s.cards[t.d.u].id].name} counts 1 more or 1 less?`, [opt('up', '+1'), opt('down', '−1')], { show: [t.d.u] }); t.step = 2; return; }
    const m = mod(s, t.d.u); m.fd += a === 'up' ? 1 : -1; markUsed(s, c); log(s, `${nameOf(s, p)} uses Fixer on ${DEF[s.cards[t.d.u].id].name}: ${a === 'up' ? '+1' : '−1'}.`, p);
    s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['split'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const cs = s.pl[p].line.filter(x => x.c.u !== c.u); if (!cs.length) { done(s, t); return; } ask(s, p, 'card', 'Split: halve which card?', cs.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    const u = idx(a); mod(s, u).half += 1; markUsed(s, c); log(s, `${nameOf(s, p)} uses Split on ${DEF[s.cards[u].id].name}.`, p); s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['shiner'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const c1 = s.pl[p].deck[0]; if (!c1) { done(s, t); return; } markUsed(s, c); s.pl[p].known.top = [c1.u]; log(s, `${nameOf(s, p)} looks at the top card of their deck.`, p); ask(s, p, 'choice', 'Shiner: keep the top card, or put it on the bottom?', [opt('keep', 'Keep it on top'), opt('bottom', 'Put it on the bottom')], { show: [c1.u] }); t.step = 1; return; }
    if (a === 'bottom') { const d = s.pl[p].deck; d.push(d.shift()); touch(s, p, 'both'); s.pl[p].known.bottom = d[d.length - 1].u; log(s, `${nameOf(s, p)} puts it on the bottom.`, p); }
    done(s, t);
  };
  ABIL['stacker'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const cs = s.pl[p].line.filter(x => x.c.o === p); if (!cs.length) { done(s, t); return; } ask(s, p, 'card', 'Stacker: put which card back on top of your deck?', cs.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    const u = idx(a), en = removeFromLine(s, p, u); if (en) { s.pl[p].deck.unshift(en.c); touch(s, p, 'top'); s.pl[p].known.top = [en.c.u]; markUsed(s, c); log(s, `${nameOf(s, p)} puts ${DEF[en.c.id].name} back on top of their deck.`, p); }
    s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['palm'] = (s, t, a, e, p, c) => {
    const u = s.pl[p].lastDrawn, en = u && s.pl[p].line.find(x => x.c.u === u);
    if (en) { removeFromLine(s, p, u); s.pl[p].deck.push(en.c); touch(s, p, 'bottom'); s.pl[p].known.bottom = en.c.u; markUsed(s, c); log(s, `${nameOf(s, p)} palms the last card they drew onto the bottom of their deck.`, p); s.pl[p].lastDrawn = null; }
    s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['holdout'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const cs = s.pl[p].line.filter(x => x.c.u !== c.u); if (!cs.length) { done(s, t); return; } ask(s, p, 'card', 'Holdout: discard which card from your line?', cs.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    const u = idx(a), en = removeFromLine(s, p, u), h = removeFromLine(s, p, c.u);
    if (en) s.discard.push(en.c); if (h) s.discard.push(h.c);
    log(s, `${nameOf(s, p)} discards ${en ? DEF[en.c.id].name : 'a card'} and Holdout.`, p); done(s, t);
  };
  ABIL['getaway-car'] = (s, t, a, e, p, c) => {
    const h = removeFromLine(s, p, c.u); if (h) s.removed.push(h.c);
    s.pl[p].getaway = R.getawayTotal; s.pl[p].load = 0; log(s, `${nameOf(s, p)} escapes in the Getaway Car: their total is ${R.getawayTotal}.`, p); done(s, t);
  };
  ABIL['fall-guy'] = (s, t, a, e, p, c) => {
    const cs = s.cause[p];
    if (t.step === 0) { if (!cs || cs.k !== 'card') { done(s, t); return; } pickTarget(s, t, p, nonBusted(s, p), 'Fall Guy: whose line does the card go into?', 'to', () => { markUsed(s, c); s.stack.push({ t: 'tgt', from: p, to: t.d.to, fx: { k: 'fallguy', u: cs.u }, src: c.u, step: 0 }); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); markUsed(s, c); s.stack.push({ t: 'tgt', from: p, to: t.d.to, fx: { k: 'fallguy', u: cs.u }, src: c.u, step: 0 }); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['bribe'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const ids = nonBusted(s, p).filter(j => !hasMuscle(s, j)); if (!ids.length || s.pl[p].load < 1) { done(s, t); return; } pickTarget(s, t, p, ids, 'Bribe: move 1 Load to which player?', 'to', () => { markUsed(s, c); targeted(s, t, p, t.d.to, { k: 'bribe' }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); markUsed(s, c); targeted(s, t, p, t.d.to, { k: 'bribe' }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['heat'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const ids = nonBusted(s, p).filter(j => s.pl[j].locked); pickTarget(s, t, p, ids, 'Heat: give 1 Load to which player who passed?', 'to', () => { markUsed(s, c); targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); markUsed(s, c); targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['sleight'] = (s, t, a, e, p, c) => {
    const L = s.pl[p].line;
    if (t.step === 0) { if (L.length < 2) { done(s, t); return; } ask(s, p, 'card', 'Sleight: move which card?', L.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    if (t.step === 1) { t.d.u = idx(a); ask(s, p, 'choice', 'Sleight: move it to which place?', L.map((x, i) => opt('i' + i, i === 0 ? 'First (left)' : i === L.length - 1 ? 'Last (right)' : 'Place ' + (i + 1))), { show: L.map(x => x.c.u), moving: t.d.u }); t.step = 2; return; }
    const k = L.findIndex(x => x.c.u === t.d.u), to = Number(String(a).slice(1)); if (k >= 0) { const en = L.splice(k, 1)[0]; L.splice(Math.min(to, L.length), 0, en); markUsed(s, c); log(s, `${nameOf(s, p)} uses Sleight to move a card.`, p); }
    s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['double-down'] = (s, t, a, e, p, c) => {   // replaces the hit
    if (t.step === 0) { markUsed(s, c); log(s, `${nameOf(s, p)} doubles down: two hits in a row.`, p); t.step = 1; s.stack.push({ t: 'draw', p, how: 'hit', step: 0, dd: 1 }); return; }
    if (t.step === 1) { if (s.pl[p].status !== 'active') { done(s, t); return; } t.step = 2; if (s.pl[p].deck.length) { s.stack.push({ t: 'draw', p, how: 'hit', step: 0, dd: 2 }); return; } }
    if (t.step === 2) {
      if (s.pl[p].status !== 'active') { done(s, t); return; }
      const ids = nonBusted(s, p); if (!ids.length) { done(s, t); return; }
      pickTarget(s, t, p, ids, "Double Down: you didn't bust. Give 1 Load to which player?", 'to', () => { targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; }); return;
    }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };

  // ---------- drawing a card ----------
  H.draw = (s, t, a) => {
    const p = t.p, pl = s.pl[p];
    if (t.step === 0) {
      if (pl.status !== 'active' || pl.getaway !== null && t.how === 'forced' || !pl.deck.length) { done(s, t); return; }
      if (t.how !== 'nerve' && faceUp(s, p, 'bottom-deal') && pl.deck.length > 1) {
        const bt = pl.deck[pl.deck.length - 1]; pl.known.bottom = bt.u;
        ask(s, p, 'choice', 'Bottom Deal: draw from the top or the bottom?', [opt('top', 'Top of the deck'), opt('bottom', 'Bottom of the deck')], { show: [bt.u], showLabel: 'The bottom card' }); t.step = 1; return;
      }
      t.from = 'top'; t.step = 2;
    }
    if (t.step === 1) { t.from = a; t.step = 2; }
    if (t.step === 2) {
      const d = pl.deck; t.card = t.from === 'bottom' ? d.pop() : d.shift();
      if (t.from === 'bottom') { pl.known.bottom = null; pl.known.all = null; } else { const k = pl.known; k.top = k.top.filter((u, i) => !(i === 0 && u === t.card.u)); if (k.all) k.all = k.all.filter(u => u !== t.card.u); }
      if (t.how === 'hit' || t.how === 'forced') { pl.last = 'hit'; }
      const sd = entry(s, p, 'second-deal');
      if (sd && usable(s, sd) && t.how !== 'deal') { ask(s, p, 'choice', 'Second Deal: discard this card and draw again?', [opt('use', 'Discard it and draw again'), opt('keep', 'Keep it')], { show: [t.card.u], showLabel: 'You drew' }); t.step = 3; return; }
      t.step = 4;
    }
    if (t.step === 3) {
      if (a === 'use') { markUsed(s, entry(s, p, 'second-deal').c); s.discard.push(t.card); log(s, `${nameOf(s, p)} uses Second Deal: ${DEF[t.card.id].name} is discarded.`, p); if (!pl.deck.length) { done(s, t); return; } t.from = 'top'; t.step = 2; return; }
      t.step = 4;
    }
    if (t.step === 4) {
      placeRight(s, p, t.card, 'draw'); pl.lastDrawn = t.card.u;
      log(s, `${nameOf(s, p)} draws ${DEF[t.card.id].name}.`, p);
      s.stack.pop();
      s.stack.push({ t: 'bustcheck' });
      if (def(t.card).trig === 'drawn') s.stack.push({ t: 'abil', u: t.card.u, h: p, step: 0, d: {} });
      return;
    }
  };

  // ---------- turns ----------
  const canUseFree = (s, p) => {
    const pl = s.pl[p], out = [];
    for (const e of pl.line) {
      if (!usable(s, e)) continue; const id = e.c.id;
      const L = pl.line;
      let ok = false;
      if (id === 'fixer' || id === 'split') ok = L.length > 1;
      else if (id === 'shiner') ok = pl.deck.length > 0;
      else if (id === 'stacker') ok = L.some(x => x.c.o === p);
      else if (id === 'palm') ok = !!(pl.lastDrawn && L.some(x => x.c.u === pl.lastDrawn));
      else if (id === 'heat') ok = others(s, p).some(j => s.pl[j].locked);
      else if (id === 'bribe') ok = pl.load > 0 && others(s, p).some(j => !hasMuscle(s, j));
      else if (id === 'sleight') ok = L.length > 1;
      if (ok) out.push(e);
    }
    return out;
  };
  /* Turns go around the table (Patrick, Dec 24; the original had none): on your turn you hit or pass, then the next player still in the round goes. Pass locks in your score. The round ends when every player still in it has passed. The engine sits in 'open' while that goes on; `act` is how a player (or the computer) hits or passes, and while any question is waiting for an answer nobody else can act. */
  H.turn = (s, t, a) => {
    if (t.step === 0 || t.step === 'check') {
      const live = alive(s), fresh = t.step === 0;
      for (const i of live) if (s.pl[i].getaway !== null && !s.pl[i].locked) { s.pl[i].locked = true; s.pl[i].last = 'pass'; log(s, `${nameOf(s, i)} is locked in at 17 (Getaway Car).`, i); }
      if (!live.length || live.every(i => s.pl[i].locked)) { if (live.length) log(s, 'Everyone has passed. The round ends.'); done(s, t); s.stack.push({ t: 'reveal', step: 0 }); return; }
      const can = i => s.pl[i] && s.pl[i].status === 'active' && !s.pl[i].locked;
      if (fresh || t.next || !can(s.active)) { let p = fresh && s.part.includes(s.first) ? s.first : nextSeat(s, s.active), k = 0; while (!can(p) && k++ < s.part.length) p = nextSeat(s, p); s.active = p; }
      t.next = false;
      t.step = 'open';
    }
  };
  const isOpen = s => { const t = s.stack && s.stack[s.stack.length - 1]; return !!(t && t.t === 'turn' && t.step === 'open' && !s.pending && s.phase === 'play'); };
  function turnOptions(s, p) {
    const pl = s.pl[p], opts = [];
    opts.push(opt('hit', 'Hit', { off: !pl.deck.length })); opts.push(opt('pass', 'Pass'));
    const dd = entry(s, p, 'double-down'); if (dd && usable(s, dd) && pl.deck.length) opts.push(opt('double', 'Double Down', { u: dd.c.u }));
    for (const e of canUseFree(s, p)) opts.push(opt('use' + e.c.u, 'Use ' + DEF[e.c.id].name, { u: e.c.u }));
    return opts.filter(o => !o.off);
  }
  const openPlayers = s => isOpen(s) ? alive(s).filter(i => !s.pl[i].locked && i === s.active) : null;
  function act(s, p, a) {
    if (!isOpen(s)) return { ok: false, error: 'not now' };
    const pl = s.pl[p]; if (!pl || pl.status !== 'active' || pl.locked) return { ok: false, error: 'cannot act' };
    if (p !== s.active) return { ok: false, error: 'not your turn' };
    if (!turnOptions(s, p).some(o => o.id === a)) return { ok: false, error: 'not an option' };
    const t = top(s); s.active = p; t.step = 'check'; t.next = a === 'hit' || a === 'pass' || a === 'double';
    if (a === 'hit') { pl.hitRound = true; s.stack.push({ t: 'draw', p, how: 'hit', step: 0 }); }
    else if (a === 'pass') { pl.locked = true; pl.last = 'pass'; log(s, `${nameOf(s, p)} passes: ${nameOf(s, p)}'s score is locked in.`, p); }
    else if (a === 'double') { pl.hitRound = true; const e = entry(s, p, 'double-down'); s.stack.push({ t: 'abil', u: e.c.u, h: p, step: 0, d: {} }); }
    else { const u = Number(String(a).slice(3)); s.stack.push({ t: 'abil', u, h: p, step: 0, d: {} }); }
    trackAll(s); run(s); return { ok: true };
  }
  H.turn.__ = 1;

  // ---------- reveal and scoring ----------
  H.reveal = (s, t, a) => {
    if (t.step === 0) {
      alive(s).forEach(i => s.pl[i].line.forEach(e => { e.down = false; e.unk = false; }));
      log(s, 'The round is over: scores are counted.');
      t.calls = []; t.cards = [];          // one call for every Last Call face up, in seat order: whose it is, and which card
      for (const i of seatOrder(s, s.first)) if (s.pl[i].status === 'active') for (const e of s.pl[i].line) if (!e.down && e.c.id === 'last-call') { t.calls.push(i); t.cards.push(e.c.u); }
      t.k = 0; t.step = 1;
    }
    /* RULING: a Last Call works only from its owner's line. If its player busted, or an earlier Last Call made them give the card up (Holdout, Stacker), it does nothing. (A save from before has no t.cards: any Last Call of theirs) */
    const call = () => { const pl = s.pl[t.calls[t.k]]; return pl && pl.status === 'active' ? pl.line.find(e => !e.down && (t.cards ? e.c.u === t.cards[t.k] : e.c.id === 'last-call')) : null; };
    const give = to => { s.stack.push({ t: 'bustcheck' }, { t: 'tgt', from: t.calls[t.k], to, fx: { k: 'load', n: 1 }, src: call().c.u, step: 0 }); t.k++; t.step = 1; };
    if (t.step === 1) {
      while (t.k < t.calls.length && !call()) t.k++;
      if (t.k >= t.calls.length) { t.step = 3; }
      else {
        const p = t.calls[t.k], ids = others(s, p);
        if (!ids.length) { t.k++; return; }
        if (ids.length === 1) { give(ids[0]); return; }
        ask(s, p, 'target', 'Last Call: give 1 Load to which player?', targetOpts(s, ids), { src: call().c.u }); t.step = 2; return;
      }
    }
    if (t.step === 2) { give(idx(a)); return; }
    if (t.step === 3) { t.step = 4; s.stack.push({ t: 'bustcheck' }); return; }
    if (t.step === 4) { done(s, t); finish(s); }
  };
  function finish(s) {                    // choose flex values, score the round
    const N = s.part.length, live = alive(s);
    const info = {};
    for (const i of live) {
      const wantRun = faceUp(s, i, 'run'), b = bestChoice(s, i, wantRun);
      if (b && b.picks) { const L = s.pl[i].line; L.forEach((e, k) => { mod(s, e.c.u).chosen = b.picks[k]; }); }
      info[i] = { total: b ? b.total : null, vals: b && b.picks ? lineValuesFor(s, i, b.picks) : lineValuesFor(s, i, null) };
      if (b === null) { s.pl[i].status = 'busted'; log(s, `${nameOf(s, i)} busts at the reveal.`, i); }
    }
    const ok = live.filter(i => s.pl[i].status === 'active');
    const seatPos = i => seatOrder(s, s.first).indexOf(i), early = i => (s.pl[i].arrivedAt == null ? 1e9 : s.pl[i].arrivedAt);
    /* RULING: tied totals are broken by arrival (the earlier chip ranks higher); Tightrope at exactly 21 beats every other 21, and two Tightropes are ordered by arrival; a last tie (no arrival recorded) goes to the seat nearest the first player, so every place is different */
    const rank = (i, j) => { const ta = info[i].total, tb = info[j].total; if (ta !== tb) return tb - ta; if (ta === T) { const ra = faceUp(s, i, 'tightrope'), rb = faceUp(s, j, 'tightrope'); if (ra !== rb) return ra ? -1 : 1; } return (early(i) - early(j)) || (seatPos(i) - seatPos(j)); };
    const sorted = ok.slice().sort(rank);
    const place = {}; sorted.forEach(i => { place[i] = 1 + sorted.filter(j => rank(j, i) < 0).length; });
    const pts = {}, table = R.POINTS_BY_PLACE[N];
    ok.forEach(i => { pts[i] = table[place[i] - 1]; });
    const bust = s.part.filter(i => s.pl[i].status === 'busted');
    bust.forEach(i => { pts[i] = 0; if (faceUp(s, i, 'side-bet') && bust.some(j => j !== i)) pts[i] += R.sideBetBonus; });          /* RULING: a busted player scores the last-place entry; Side Bet adds 1 more, but only when another player also busted */
    if (s.tiebreak) s.part.forEach(i => { pts[i] = 0; });          /* RULING: a tiebreak round only compares places, it scores nothing */
    // draft priority
    s.part.forEach(i => { s.pl[i].prio = false; });
    if (!s.tiebreak) {
      for (const i of ok) {
        if (faceUp(s, i, 'run') && hasRun(info[i].vals)) { s.pl[i].prio = true; s.pl[i].runRound = true; }
        if (faceUp(s, i, 'sandbag') && ok.length >= 2 && place[i] === Math.max(...ok.map(j => place[j]))) s.pl[i].prio = true;
      }
    }
    const over = {}; s.part.forEach(i => { if (pts[i] && s.pl[i].pts + pts[i] > s.winAt) { over[i] = pts[i]; pts[i] = 0; log(s, `${nameOf(s, i)} would go past ${s.winAt} points, so scores nothing this round.`, i); } });
    s.part.forEach(i => { s.pl[i].pts += pts[i]; });
    s.result = { round: s.round, rows: s.part.map(i => ({ p: i, total: info[i] ? info[i].total : null, busted: s.pl[i].status === 'busted', place: s.pl[i].status === 'busted' ? null : place[i], pts: pts[i], over: over[i] || 0, line: s.pl[i].line.map(e => ({ id: e.c.id, u: e.c.u })), load: s.pl[i].load, prio: s.pl[i].prio, arrived: s.pl[i].arrivedAt })) };
    s.history.push({ round: s.round, tiebreak: s.tiebreak, pts: Object.fromEntries(s.part.map(i => [i, pts[i]])), len: Object.fromEntries(s.part.map(i => [i, s.pl[i].line.length])), hit: Object.fromEntries(s.part.map(i => [i, !!s.pl[i].hitRound])), open: Object.fromEntries(s.part.map(i => [i, s.pl[i].opening])), run: Object.fromEntries(s.part.map(i => [i, !!s.pl[i].runRound])) });
    log(s, `Round ${s.round} scores: ` + s.part.map(i => `${nameOf(s, i)} ${pts[i]}`).join(', ') + '.');
    s.phase = 'results';
    ask(s, null, 'results', 'Round results', [opt('continue', 'Continue')]);
  }
  function afterResults(s) {
    if (s.tiebreak) {
      const rows = s.result.rows;                                   // only the highest finisher(s) go on; none of them busted, unless everybody did
      const live = rows.filter(r => !r.busted), top = live.length ? live.filter(r => r.place === 1).map(r => r.p) : rows.map(r => r.p);
      if (top.length === 1) { s.winner = top[0]; s.phase = 'over'; log(s, `${nameOf(s, top[0])} wins the game!`); return; }
      s.part = top.slice().sort((a, b) => a - b); s.first = s.part.includes(s.first) ? s.first : s.part[0]; cleanup(s, true); startRound(s); return;
    }
    if (Math.max(...s.pl.map(p => p.pts)) >= s.winAt) {          // someone reached the target: the game ends, with no draft
      const mx = Math.max(...s.pl.map(p => p.pts)), tied = s.pl.map((p, i) => i).filter(i => s.pl[i].pts === mx);
      if (tied.length === 1) { s.winner = tied[0]; s.phase = 'over'; log(s, `${nameOf(s, tied[0])} wins the game!`); return; }
      s.tiebreak = true; s.part = tied.slice().sort((a, b) => a - b); s.first = tied.includes(s.first) ? s.first : tied[0]; cleanup(s, true); startRound(s); return;
    }
    startDraft(s);
  }

  // ---------- the draft ----------
  function startDraft(s) {
    const N = s.n, count = Math.min(s.wild.length, R.marketPerPlayer * N);
    s.market = s.wild.splice(0, count);
    const byPts = (a, b) => a.pts - b.pts || a.r - b.r;
    const mk = i => ({ i, pts: s.pl[i].pts, r: rnd(s) });
    const pri = s.part.filter(i => s.pl[i].prio).map(mk).sort(byPts), rest = s.part.filter(i => !s.pl[i].prio).map(mk).sort(byPts);
    const order = pri.concat(rest).map(x => x.i);
    const ties = (arr) => arr.some((x, k) => k && arr[k - 1].pts === x.pts);
    s.draft = { order: order.concat(order), k: 0, tie: ties(pri) || ties(rest), picks: [], row: 1, per: order.length };
    s.phase = 'draft'; log(s, 'Draft: ' + order.map(i => nameOf(s, i)).join(', ') + (s.draft.tie ? ' (ties broken at random)' : '') + '.');
    s.stack = [{ t: 'draftpick', step: 0 }];
  }
  H.draftpick = (s, t, a) => {
    const dr = s.draft;
    if (t.step === 1) { const u = idx(a), k = s.market.findIndex(c => c.u === u), c = s.market.splice(k, 1)[0], p = dr.order[dr.k]; c.o = p; s.pl[p].deck.push(c); dr.picks.push({ p, u: c.u }); log(s, `${nameOf(s, p)} drafts ${DEF[c.id].name}.`, p); dr.k++; t.step = 0; }
    if (dr.row && dr.k < dr.order.length && dr.k >= dr.per * dr.row) { s.removed.push(...s.market.splice(0)); s.market = s.wild.splice(0, Math.min(s.wild.length, R.marketPerPlayer * s.n)); dr.row++; log(s, 'A new row of wildcards comes out.'); }
    if (dr.k >= dr.order.length || !s.market.length) { done(s, t); s.removed.push(...s.market.splice(0)); cleanup(s, false); s.round++; s.first = nextSeat(s, s.first); s.draft = null; startRound(s); return; }
    const p = dr.order[dr.k];
    ask(s, p, 'pick', `${nameOf(s, p)}: pick a wildcard`, s.market.map(c => opt('c' + c.u, DEF[c.id].name, { u: c.u }))); t.step = 1;
  };
  function cleanup(s, tiebreak) {
    for (const i of s.part) { const p = s.pl[i]; for (const e of p.line) { const o = e.c.o; if (o >= 0) s.pl[o].deck.push(e.c); } p.line = []; }
    for (const c of s.discard) if (c.o >= 0) s.pl[c.o].deck.push(c);
    s.discard = [];
    s.pl.forEach((p, i) => { if (s.part.includes(i) || true) { shuffle(s, p.deck); } p.load = 0; p.known = { top: [], bottom: null, all: null, hidden: {}, tell: [] }; });
    if (tiebreak) s.round++;
    s.mod = {};
  }

  // ---------- views and helpers for the UI and the AI ----------
  const deckList = (s, p) => Object.values(s.cards).filter(c => c.o === p && !s.removed.includes(c)).map(c => c.id);
  function viewFor(s, who, forAI) {          // what `who` may know: everything public, plus their own hidden card and private info
    const showAll = s.showAll && !forAI, pend = s.pending || (isOpen(s) && s.pl[who] && s.pl[who].status === 'active' && !s.pl[who].locked && who === s.active ? { who, kind: 'turn', prompt: '', opts: turnOptions(s, who) } : null);
    const v = JSON.parse(JSON.stringify(Object.assign({}, s, { cards: null, stack: null })));
    v.me = who; delete v.rng; v.cards = null; v.wild = s.wild.length;
    const idOf = u => (s.cards[u] ? s.cards[u].id : '?');
    v.pl.forEach((p, i) => {
      p.deckCount = p.deck.length; if (i === who) p.deckIds = s.pl[i].deck.map(c => c.id).sort();
      const mask = c => ({ u: c.u, id: '?', o: c.o });
      if (i !== who && !showAll) { p.deck = p.deck.map(mask); p.known = null; p.line.forEach(e => { if (e.down) e.c = mask(e.c); }); }
      else if (i === who && !showAll) { p.deck = p.deck.map(mask); p.line.forEach(e => { if (e.unk) e.c = mask(e.c); }); const k = p.known, bd = faceUp(s, i, 'bottom-deal') ? s.pl[i].deck[s.pl[i].deck.length - 1] : null; if (bd) k.bottom = bd.u; k.topIds = k.top.map(idOf); k.bottomId = k.bottom ? idOf(k.bottom) : null; k.hiddenIds = Object.fromEntries(Object.entries(k.hidden).map(([j, u]) => [j, idOf(u)])); k.allIds = k.all ? k.all.map(idOf) : null; }
      else if (showAll) { p.deck = p.deck.map(c => ({ u: c.u, id: idOf(c.u), o: c.o })); p.known = p.known || { top: [], bottom: null, all: null, hidden: {}, tell: [] }; }
    });
    if (pend) { v.pending = JSON.parse(JSON.stringify(pend)); if (pend.src) v.pending.srcId = idOf(pend.src); if (pend.show) v.pending.showIds = pend.show.map(idOf); if (pend.opts) v.pending.opts.forEach(o => { if (o.u) o.id2 = idOf(o.u); }); }
    return v;
  }
  const info = { act, turnOptions, openPlayers, isOpen, track, trackAll, DEF, T, def, minTotal, bestTotal, bestChoice, range, walk, lineValuesFor, optionsFor, hasRun, deckList, alive, others, faceUp, entry, usable, canUseFree, interrupts, hasMuscle, seatOrder, nextSeat, nameOf, mod };

  // ---------- checks used by the tests and the simulation ----------
  function auditCards(s) {            // every card is in exactly one place
    const seen = new Map(); const put = (c, where) => { if (seen.has(c.u)) throw new Error('card ' + c.u + ' is in two places: ' + seen.get(c.u) + ' and ' + where); seen.set(c.u, where); };
    s.pl.forEach((p, i) => { p.deck.forEach(c => put(c, 'deck' + i)); p.line.forEach(e => put(e.c, 'line' + i)); });
    s.discard.forEach(c => put(c, 'discard')); s.removed.forEach(c => put(c, 'removed')); s.market.forEach(c => put(c, 'market')); s.wild.forEach(c => put(c, 'wild'));
    if (seen.size !== Object.keys(s.cards).length) throw new Error('a card is missing: ' + seen.size + ' of ' + Object.keys(s.cards).length);
    s.pl.forEach((p, i) => { if (p.load < 0) throw new Error('negative Load'); });
    return true;
  }

  return Object.assign({ Rivals, newGame, answer, run, startRound, viewFor, auditCards, giveLoad, rnd, shuffle, log, T }, info);
})();
