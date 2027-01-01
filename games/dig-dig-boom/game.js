/* =====================================================================
   Dig Dig BOOM! on the engine: the original game's rules, cards and computer opponents (data.js, cards.js, dig.js, board.js,
   run.js, ai.js, byte for byte but for the one fix NOTES.md describes) under the engine's table.
   State: the original game's Match (you against the three computer opponents) or Duel (two people), kept as the original game saved it,
   plus what the original screen kept for itself: the opponents' clocks (engine timers), Fast forward, the notes that wait for you
   (the final round, Careful!, what a card let you look at), and the steps of your Dig that Undo can take back.
   Every move does what the original screen did for that tap, in the same order (see act() in the original page), so a game goes the same.
   Seats: 1 = you against the computer opponents (they dig at the same time, on their own clocks, at a person's pace);
   2 = the two-player game (each digs their own Mine; one Leaderboard, one Booster Deck), face to face on one iPad or online.
   ===================================================================== */
const DigDigBoomGame = (() => {
  'use strict';
  const D = DDB, R = D.rules, RN = D.run, A = D.ai, P = DigDigBoomPieces;
  const ALL = Engine.cards();
  const clone = x => JSON.parse(JSON.stringify(x));
  const lower = s => String(s).toLowerCase();
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const words = t => String(t).replace(/\{(\w+)\}/g, (m, k) => { const g = D.glossary.find(e => e.key === k); return g ? g.name : k; });

  // ---------------- who is who ----------------
  const IDS = s => (s.mode === 'duel' ? Duel.IDS : [Match.HUMAN]);
  const runOf = (s, seat) => s.m.runs[IDS(s)[seat]];
  const seatOf = (s, id) => IDS(s).indexOf(id);
  const humans = s => IDS(s).map((_, i) => i);
  const bots = s => (s.mode === 'duel' ? [] : Match.botIds(s.m));
  const digging = s => bots(s).filter(id => { const r = s.m.runs[id]; return r.phase === 'dig' && r.dig && !r.dig.over; });
  const playerOf = (s, id) => s.m.board.players.find(p => p.id === id) || {};
  const speedOf = (s, id) => playerOf(s, id).speed || 1;
  // each player's marker colour on the Leaderboard: you Blue; the opponents Red (the best), Green (the easiest) and Yellow, as their own colours
  const COLOURS = ['Blue', 'Red', 'Green', 'Yellow'];
  const BYCOLOUR = { '#e8344e': 1, '#2eaf68': 2, '#e8b923': 3 };
  const keyOf = (s, id) => { const k = seatOf(s, id); if (k >= 0) return k; const c = BYCOLOUR[String(playerOf(s, id).color).toLowerCase()]; return c !== undefined ? c : 1 + bots(s).indexOf(id); };
  const nameOf = (s, id, names) => { const k = seatOf(s, id); return k >= 0 ? (names && names[k]) || playerOf(s, id).name || 'Player ' + (k + 1) : playerOf(s, id).name || id; };

  // ---------------- pieces ----------------
  // A card on the screen is its component in pieces.js with the card's own number as its copy, so it keeps its piece wherever it goes.
  // A Gauntlet Monster (beyond the Mine) is the Gauntlet card of its damage (8 to 11; past 11, the last one with its damage as the copy).
  const pieceOf = c => (c.id === 'BONUS' ? 'gauntlet-' + Math.max(8, Math.min(11, c.damageNow)) + '#' + (c.damageNow > 11 ? c.damageNow : 1) : lower(c.id) + '#' + c.uid);
  const BACK = '?card-back';
  const dieOf = seat => 'die#' + (seat + 1);
  const Z = (kind, items, o) => Object.assign({ kind, owner: null, face: 'up', items, shown: {}, seen: {} }, o || {});

  // ---------------- what the original screen did after every tap ----------------
  function tail(s, seat) {
    const run = runOf(s, seat);
    Run.checkOver(run); if (run.phase === 'dig') Run.refresh(run);
    if (s.mode === 'duel') Duel.finalCheck(s.m); else Match.finalCheck(s.m);
    notesFor(s, seat);
  }
  // the notes that wait for you: Careful! (once a Dig, when the next card could put you out) and what a card let you look at
  function notesFor(s, seat) {
    const run = runOf(s, seat), st = run.dig, x = s.x;
    if (run.phase !== 'dig' || !st || st.over) return;
    if (st.peek && x.peekSeen[seat] !== st.peek.n) {
      x.peekSeen[seat] = st.peek.n;
      note(s, seat, st.peek.src, st.peek.cards.map(c => pieceOf(c)), words(st.peek.note || ''));
    }
    const tok = tokOf(run);
    if (!st.fight && !st.pending && Dig.can(st).dig && x.danger[seat] !== tok && Dig.maxNextDamage(st) >= st.heart && !finalWaitFor(s, seat)) {
      x.danger[seat] = tok;
      note(s, seat, 'Careful!', [], 'The next Monster could make you go BOOM! Banking now keeps your gems safe.');
    }
  }
  function note(s, seat, title, pieces, result) { const x = s.x; x.noteN = (x.noteN || 0) + 1; x.notes[seat] = { n: x.noteN, title, pieces, result }; }
  const tokOf = run => (run.dig ? run.round + ':' + run.dig.seed : '');
  const finalWait = s => !!s.x.finalWait && humans(s).some(i => !s.x.finalSeen[i]);          // (the opponents wait until you have read it)
  const finalWaitFor = (s, seat) => !!s.x.finalWait && !s.x.finalSeen[seat];          // (each player digs once they have read it, as the original game)

  // ---------------- the opponents' clocks ----------------
  // How long a person would take over what an opponent just did: a card, a Monster (roll, look at the line, trigger cards, take the damage),
  // a decision to bank; never the same twice. Once your Dig is over, Fast forward makes them all quick.
  function humanWait(s, id, random) {
    const PC = A.pace, last = (s.m.last || {})[id];
    let ms = PC.cardMs * Math.max(1, last ? last.cards : 1);
    if (last && last.monsters) ms += PC.monsterMs + PC.actionMs * Math.max(0, last.acts - 2);
    if (last && last.banked) ms += PC.bankMs;
    return Math.round(ms * speedOf(s, id) * (1 + (random.next() * 2 - 1) * PC.jitter));
  }
  const pace = (s, id, ms) => (s.x.ff ? A.fastMs : ms);
  function startClocks(s) { for (const id of digging(s)) TL.setTimer(s, 'bot:' + id, pace(s, id, Math.round(A.pace.startMs * speedOf(s, id)))); }
  function stopClocks(s) { for (const k of Object.keys(s.timers || {})) if (k.startsWith('bot:')) TL.clearTimer(s, k); }
  function botStep(s, ctx) {
    const id = ctx.timer.slice(4);
    if (!digging(s).includes(id)) return;
    Match.aiStep(s.m, id);
    const me = Match.human(s.m);
    if (me.dig && !me.dig.over) Run.refresh(me);
    // an opponent has taken the lead from you in the final round: Fast forward stops, and a note says who and how far
    if (s.x.ff && me.round === me.rounds && me.dig && !me.dig.over && me.dig.board && !me.dig.board.lead) {
      s.x.ff = false;
      const ld = me.dig.board.leader, p = ld && playerOf(s, ld.pid);
      if (ld) note(s, 0, (ld.pid === me.me ? 'You' : p.name) + ' took the lead!', [], 'Fast-forward has stopped. ' + (ld.pid === me.me ? 'You are' : p.name + ' is') + ' in the lead with ' + plural(ld.n, 'Monster') + '.');
      for (const b of digging(s)) if (b !== id) TL.setTimer(s, 'bot:' + b, humanWait(s, b, ctx.random));
    }
    if (digging(s).includes(id)) TL.setTimer(s, 'bot:' + id, pace(s, id, humanWait(s, id, ctx.random)));
  }

  // ---------------- Undo: a step of your own Dig, with the opponents going on ----------------
  // Before each step at the table the Dig is kept (its log as a length: the log only grows), so the step can be taken back:
  // one step. The die is put back as it was, so a roll comes out the same.
  const UNDO_MAX = 30;
  function keep(s, seat) { const st = runOf(s, seat).dig; const snap = Dig.save(st); snap.log = snap.log.length; return clone(snap); }          // (a copy: the step to come changes the battle's own lists)
  function kept(s, seat, snap, logLen) {
    const run = runOf(s, seat), st = run.dig; if (!st || st.log.length === logLen) return;
    const u = s.x.undo[seat] && s.x.undo[seat].tok === tokOf(run) ? s.x.undo[seat] : (s.x.undo[seat] = { tok: tokOf(run), list: [] });
    u.list.push(snap); if (u.list.length > UNDO_MAX) u.list.shift(); u.fair = true;
  }
  function undoReady(s, seat) {
    if (seat === null || seat === undefined || seat < 0) return false;
    const run = runOf(s, seat), u = s.x.undo[seat];
    return !!run && run.phase === 'dig' && !!run.dig && !run.dig.over && !!u && u.tok === tokOf(run) && u.list.length > 0 && !!u.fair;
  }
  function undoNow(s, seat) {
    const run = runOf(s, seat), u = s.x.undo[seat], snap = clone(u.list.pop());
    snap.log = run.dig.log.slice(0, snap.log); u.fair = false;
    const st = Dig.load(ALL, snap); run.dig = st;
    const n = Math.max(st.monstersDug, st.survived), mk = Board.marker(run.board, run.me, 'pledge');
    if (mk && mk.n > n) { Board.setLive(run.board, run.me, n); run.board.log = (run.board.log || []).filter(e => !(e.r === run.round && e.id === run.me && e.k === 'move' && e.n > n)); }
  }

  // ---------------- the round ----------------
  function roundBegan(s) {
    s.x.ff = false; s.x.undo = {}; s.x.finalSeen = {};
    const r0 = runOf(s, 0);
    s.x.finalWait = r0.round === r0.rounds;          // the final round is announced before anyone digs (and the opponents wait for you to read it)
    if (s.x.finalWait) for (const i of humans(s)) note(s, i, 'The final round', [], 'A race: nobody banks. Whoever is in the lead when everyone else has gone BOOM wins the round, and the leader may wait. ' + (s.mode === 'duel' ? 'Tap Ready when you are.' : 'Your opponents wait until you tap Ready.'));
    if (!finalWait(s)) startClocks(s);
    for (const i of humans(s)) notesFor(s, i);
  }
  // the round is over for everyone: a look at where everyone stands, then the next Prep (or the end)
  function roundOver(s) {
    stopClocks(s); s.x.ff = false; s.x.undo = {}; s.x.finalWait = false;
    const r0 = runOf(s, 0), round = r0.phase === 'done' ? r0.round : r0.round - 1;
    const rows = s.m.board.players.map(p => {
      const run = s.m.runs[p.id], h = run.history[run.history.length - 1] || {};
      return { seat: seatOf(s, p.id) >= 0 ? seatOf(s, p.id) : undefined, name: seatOf(s, p.id) >= 0 ? undefined : p.name, id: p.id, lines: [[h.kind === 'bank' ? 'Banked' : 'BOOM', h.kind === 'bank' ? h.survived : 0], ['Best', run.best]], total: run.best };
    });
    const w = Board.holder(s.m.board);
    TL.scoring.summary(s, { title: r0.phase === 'done' ? 'The game is over' : 'Round ' + round + ' is over', rows: rows.map(r => ({ seat: r.seat, name: r.name, lines: r.lines, total: r.total })),
      note: w ? (seatOf(s, w) >= 0 && s.mode !== 'duel' ? 'You hold the Crown.' : (playerOf(s, w).name || '') + ' holds the Crown.') : 'Nobody holds the Crown yet.' });
    // what you banked, as the old Prep showed it: Geodes + Monsters survived + the Escape Bonus = gems, and the pack they buy
    for (const i of humans(s)) {
      const pr = runOf(s, i).prep; if (!pr) continue;
      if (pr.banked) note(s, i, 'You banked ' + plural(pr.gems, 'gem'), [], pr.geodes + ' from Geodes + ' + pr.monsters + ' from Monsters + an Escape Bonus of ' + pr.escape + ' = ' + plural(pr.gems, 'gem') + ': a ' + pr.pack.name + ' Pack (draw ' + pr.pack.draw + ', keep ' + pr.pack.keep + ').');
      else if (pr.boom) note(s, i, 'BOOM', [], 'You went BOOM, so you open a ' + pr.pack.name + ' Pack (draw ' + pr.pack.draw + ', keep ' + pr.pack.keep + ').');
    }
  }

  // ---------------- setup and saving ----------------
  function setup(o) {
    const seats = o.seats || (o.players ? o.players.length : 1), seed = o.seed >>> 0;
    const s = { mode: seats >= 2 ? 'duel' : 'match', rng: (seed ^ 0x5bd1e995) >>> 0, now: 0, timers: {},
      x: { ff: false, undo: {}, notes: {}, noteN: 0, peekSeen: {}, danger: {}, finalWait: false, finalSeen: {} } };
    if (s.mode === 'duel') { const nm = o.names || []; s.m = Duel.start(ALL, { seed, rounds: RN.rounds, names: { p1: nm[0], p2: nm[1] } }); }
    else s.m = Match.start(ALL, { seed, rounds: RN.rounds, bots: A.opponents });
    return s;
  }
  const encode = s => Object.assign({}, s, { m: s.mode === 'duel' ? Duel.save(s.m) : Match.save(s.m) });
  const decode = x => Object.assign({}, x, { m: x.mode === 'duel' ? Duel.load(ALL, x.m) : Match.load(ALL, x.m) });

  // ---------------- moves ----------------
  const no = why => why;
  function prep(s, a, ctx) {
    const seat = ctx.seat, run = runOf(s, seat), pr = run.prep, id = IDS(s)[seat];
    if (!pr || run.phase !== 'prep') return no('not in Prep');
    if (s.mode === 'duel' && s.m.ready[id]) return no('you are ready: waiting for the other player');
    if (a.t === 'open') { if (pr.step !== 'pack') return no('no pack to open'); if (s.mode === 'duel' ? !Duel.openPack(s.m, id) : !Match.openPack(s.m)) return no('the pack did not open'); return; }
    if (a.t === 'pick') return Run.toggleKeep(run, Number(a.uid)) ? undefined : no('you have chosen as many as you may keep: put one back first');
    if (a.t === 'keep') return Run.confirmKeep(run) ? undefined : no('choose ' + Run.keepCount(run) + ' first');
    if (a.t === 'reveal') return Run.continueReveal(run) ? undefined : no('nothing to see');
    if (a.t === 'kit') return Run.toggleKit(run, Number(a.uid)) ? undefined : no('your Starter Kit is full: take one out first');
    // dragging a card onto a place (the original screen): it takes that place, or swaps with the card in it
    if (a.t === 'movekit') return Run.moveKit(run, Number(a.uid), Number(a.i)) ? undefined : no('that card cannot go there');
    if (a.t === 'movekeep') return Run.moveKeep(run, Number(a.uid), Number(a.i)) ? undefined : no('that card cannot go there');
    if (a.t === 'start') {
      if (pr.step !== 'kit') return no('choose your Starter Kit first');
      if (s.mode === 'duel') { if (!Duel.ready(s.m, id)) return no('not ready'); if (s.m.stage === 'dig') roundBegan(s); return; }
      if (!Match.beginRound(s.m)) return no('the round did not begin');
      tail(s, seat); roundBegan(s); return;
    }
    return no('unknown Prep step');
  }
  const UNDOABLE = ['dig', 'roll', 'face', 'all', 'trig', 'cons', 'defeat', 'act', 'choose', 'clone', 'mod', 'reroll', 'gspend'];          // (as the original screen: Grit into a roll is not a step of its own)
  const uidOf = p => { const u = String(p).split('#')[1]; return Number(u === undefined ? p : u); };          // (a chosen card comes as its piece or as its number)
  function dig(s, a, ctx) {
    const seat = ctx.seat, run = runOf(s, seat), st = run.dig;
    if (run.phase !== 'dig' || !st) return no('not digging');
    if (a.t === 'finalok') { s.x.finalSeen[seat] = true; if (!finalWait(s)) { startClocks(s); for (const i of humans(s)) notesFor(s, i); } return; }
    if (a.t === 'next') return next(s, seat);
    if (a.t === 'ff') { if (s.mode === 'duel' || !st.over || !digging(s).length) return no('nobody to hurry'); s.x.ff = true; for (const b of digging(s)) TL.setTimer(s, 'bot:' + b, A.fastMs); return; }
    if (st.over) return no('your Dig is over');
    if (finalWaitFor(s, seat)) return no('the final round: read the note first');
    const f = st.fight, snap = UNDOABLE.includes(a.t) ? keep(s, seat) : null, logLen = st.log.length;
    const find = uid => [...st.line.map(e => e.card), ...st.ongoing, ...st.cons, ...st.discard, ...(st.pending && st.pending.card ? [st.pending.card] : [])].find(c => String(c.uid) === String(uid));
    let ok = true;
    switch (a.t) {
      case 'dig': if (f && f.defeat) Dig.face(st); ok = !!st.over || Dig.dig(st); break;          // (a Dig can end with the Monster just finished: rules.mostMonsters)
      case 'bank': if (f && f.defeat) Dig.face(st); ok = !!st.over || Run.bank(run); break;
      case 'hold': Dig.hold(st); Run.checkOver(run); return next(s, seat);
      case 'roll': ok = Dig.roll(st); break;
      case 'gplus': ok = !!f && f.phase === 'before' && Dig.planGrit(st, f.plan + 1); break;
      case 'gminus': ok = !!f && f.phase === 'before' && Dig.planGrit(st, f.plan - 1); break;
      case 'gset': ok = !!f && f.phase === 'before' && Number(a.n) >= 0 && Number(a.n) <= Dig.gritLeft(st, f) && Dig.planGrit(st, Number(a.n)); break;          // (the original screen's Grit button: one more each tap, round to none after the most)
      case 'gspend': ok = !!f && Dig.spendGrit(st, 1); break;
      case 'reroll': ok = !!f && f.phase === 'after' && Dig.can(st).reroll && Dig.reroll(st); break;
      case 'face': ok = Dig.face(st); break;
      case 'all': Dig.triggerAll(st); break;
      case 'trig': { const c = find(a.uid), e = c && st.line.find(x => x.card === c); ok = !!e && !!f && f.phase === 'after' && Dig.eligible(st).includes(e) && Dig.trigger(st, e) !== false; break; }
      case 'clone': { const c = find(a.uid); ok = !!c && !!st.pending && st.pending.kind === 'clone' && Dig.chooseClone(st, c); break; }
      case 'defeat': { const c = find(a.uid); ok = !!c && Dig.useDefeat(st, c); break; }
      case 'mod': { const c = find(a.uid); ok = !!c && Dig.useMod(st, c); break; }
      case 'cons': {
        const c = find(a.uid); if (!c) { ok = false; break; }
        if (a.op === 'luck' && a.die !== undefined) ok = Dig.useConsumable(st, c, { op: 'luck', die: Number(a.die) });
        else if (a.op === 'ductTape' || a.op === 'generator') ok = Dig.useConsumable(st, c, { op: a.op, pick: a.pick === undefined || a.pick === 'grit' ? null : Number(a.pick) });
        else if (a.op === 'timeTurner' && a.pick !== undefined) ok = Dig.useConsumable(st, c, { op: a.op, pick: Number(a.pick) });
        else if (a.op === 'goodFortune' && a.pick) ok = Dig.useConsumable(st, c, { op: a.op, pick: a.pick.map(uidOf) });
        else ok = Dig.useConsumable(st, c, a.op ? { op: a.op } : {});
        break;
      }
      case 'act': {
        const c = find(a.uid); if (!c) { ok = false; break; }
        if (a.dir) ok = Dig.useAction(st, c, { dir: a.dir });
        else ok = Dig.useAction(st, c, { pick: (a.pick || []).map(uidOf) });
        break;
      }
      case 'choose': ok = !!st.pending && Dig.chooseDug(st, a.v); break;
      default: return no('unknown step');
    }
    if (ok === false) return no('that cannot be done now');
    if (snap) kept(s, seat, snap, logLen);
    tail(s, seat);
  }
  // Your Dig is over: on to the Leaderboard. Against the computer opponents the round ends for everyone (they finish their Digs at once);
  // in the two-player game it ends once both have gone on.
  function next(s, seat) {
    const run = runOf(s, seat), id = IDS(s)[seat];
    if (!(run.phase === 'dig' && run.dig && run.dig.over)) return no('your Dig is not over');
    if (s.mode === 'duel') {
      if (!Duel.proceed(s.m, id)) return no('waiting for the other player');
      if (s.m.stage !== 'dig') { Duel.afterRoll(s.m); roundOver(s); }
      return;
    }
    if (!Match.finishRound(s.m)) return no('the round could not end');
    const me = Match.human(s.m);
    if (me.prep && me.prep.step === 'escape') Match.rollEscape(s.m);          // the Escape Bonus: one roll of the die for the table
    roundOver(s);
  }
  function undo(s, a, ctx) {
    let seat = a.seat;
    if (seat === null || seat === undefined) seat = latest(s);
    if (!undoReady(s, seat)) return no('nothing to undo');
    undoNow(s, seat); tail(s, seat);
  }
  // several people at one screen: the last step taken (by whoever has the most recent step kept)
  function latest(s) { let best = null, n = -1; for (const i of humans(s)) if (undoReady(s, i)) { const st = runOf(s, i).dig; if (st.log.length > n) { n = st.log.length; best = i; } } return best; }

  // ---------------- legal moves, with where they are on the table ----------------
  function legalMoves(s, seat) {
    if (s.m.result || seat < 0) return [];
    const run = runOf(s, seat), out = [], id = IDS(s)[seat];
    const mv = (move, args, ui) => out.push({ move, args, ui });
    if (run.phase === 'prep' && run.prep) {
      const pr = run.prep;
      if (s.mode === 'duel' && s.m.ready[id]) return out;
      if (pr.step === 'pack') mv('prep', { t: 'open' }, { tap: 'booster', label: 'Open your ' + pr.pack.name + ' Pack' });
      else if (pr.step === 'keep') {
        const full = pr.picked.length >= Run.keepCount(run);
        for (const c of pr.offer) { const on = pr.picked.includes(c.uid); if (on || !full) mv('prep', { t: 'pick', uid: c.uid }, { tap: pieceOf(c), label: on ? 'Put back' : 'Keep' }); }
        if (full) mv('prep', { t: 'keep' }, { button: pr.picked.length === 1 ? 'Keep it' : 'Keep these ' + pr.picked.length });
      } else if (pr.step === 'reveal') mv('prep', { t: 'reveal' }, { button: 'Go on' });
      else if (pr.step === 'kit') {
        for (const c of run.owned) { if (c.cantStart) continue; const on = pr.kitPick.includes(c.uid); if (on || pr.kitPick.length < pr.kitMax) mv('prep', { t: 'kit', uid: c.uid }, { tap: pieceOf(c), label: on ? 'Take out of the Kit' : 'Put in the Kit' }); }
        mv('prep', { t: 'start' }, { button: (s.mode === 'duel' ? 'Ready: round ' : 'Start round ') + run.round + (pr.kitPick.length < pr.kitMax ? ' (' + plural((pr.kitMax - pr.kitPick.length) * RN.startGems, 'gem') + ' for the empty places)' : '') });
      }
      return out;
    }
    const st = run.dig; if (run.phase !== 'dig' || !st) return out;
    if (st.over) {
      if (s.mode === 'duel' && s.m.moved[id]) return out;
      if (s.mode !== 'duel' && digging(s).length && !s.x.ff) mv('dig', { t: 'ff' }, { button: 'Fast forward' });
      const last = run.round === run.rounds;
      if (s.mode !== 'duel' || Duel.bothOver(s.m)) mv('dig', { t: 'next' }, { button: last ? 'See the result' : 'To the Leaderboard' });
      return out;
    }
    if (finalWaitFor(s, seat)) { mv('dig', { t: 'finalok' }, { button: 'Ready' }); return out; }
    const c = Dig.can(st), f = st.fight, mine = 'mine';
    if (c.choose) {
      const p = st.pending;
      if (p.kind === 'clone') for (const e of st.line) mv('dig', { t: 'clone', uid: e.card.uid }, { tap: pieceOf(e.card), label: 'Put ' + p.card.name + ' under it' });
      else { mv('dig', { t: 'choose', v: 'resolve' }, { button: 'Dig it as it is' }); for (const o of p.options || []) mv('dig', { t: 'choose', v: String(o.card.uid) }, { tap: pieceOf(o.card), label: 'Use ' + o.card.name }); }
      return out;
    }
    const skip = !!(f && f.defeat && Dig.defeatReady(st).length);          // a defeated Monster with cards that react to it, not yet used: a second tap
    if (c.dig || (f && f.defeat && c.face)) mv('dig', { t: 'dig' }, { tap: mine, label: 'Dig', confirm: skip });
    if (c.bank || (f && f.defeat && c.face && !(st.board && st.board.final) && (D.rules.rulings.bankWhen === 'anytime' || st.survived >= 1) && st.pledge === null)) mv('dig', { t: 'bank' }, { button: 'Bank', confirm: true });
    if (st.board && st.board.allOut && !f) mv('dig', { t: 'hold' }, { button: 'Stand and win' });
    if (c.roll) mv('dig', { t: 'roll' }, { tap: dieOf(seat), label: 'Roll' });
    if (f && f.phase === 'before') {
      if (f.plan < Dig.gritLeft(st, f)) mv('dig', { t: 'gplus' }, { button: '+1 Grit (' + (f.plan + 1) + ')' });
      if (f.plan > 0) mv('dig', { t: 'gminus' }, { button: '−1 Grit' });
    }
    if (f && f.phase === 'after') {
      const el = Dig.eligible(st), may = Dig.mayUse(st);
      for (const e of el) mv('dig', { t: 'trig', uid: e.card.uid }, { tap: pieceOf(e.card), label: 'Use ' + e.card.name });
      for (const o of may) mv('dig', { t: 'mod', uid: o.uid }, { tap: pieceOf(o), label: o.name + ': change your power' });
      if (el.length + may.length > 1) mv('dig', { t: 'all' }, { button: 'Use all' });
      if (c.reroll) mv('dig', { t: 'reroll' }, { button: 'Extra Roll' });
      if (c.gritAfter) mv('dig', { t: 'gspend' }, { button: 'Spend ' + Dig.gritAfterCost(st) + ' Grit: +1' });
      for (const r of Dig.defeatReady(st)) mv('dig', { t: 'defeat', uid: r.card.uid }, { tap: pieceOf(r.card), label: r.card.name + ': you defeated the Monster' });
      if (c.face && !f.defeat) {
        const dmg = Dig.previewDamage(st), lethal = dmg > 0 && dmg >= st.heart;
        const more = el.length || may.length || (lethal && (c.reroll || c.gritAfter || Dig.usable(st).length));
        mv('dig', { t: 'face' }, { button: dmg ? 'Take ' + dmg + ' damage' + (lethal ? ': BOOM' : '') : 'Take no damage', confirm: !!more });
      }
    }
    for (const u of Dig.usable(st)) {
      const card = u.card, ab = u.ab, tap = pieceOf(card);
      if (ab.op === 'ductTape' || ab.op === 'generator') {
        const pool = st.discard.filter(x => ab.op === 'generator' ? x.type === 'Consumable' : (x.type === 'Consumable' || x.type === 'Ongoing'));
        mv('dig', { t: 'cons', uid: card.uid, op: ab.op, pick: 'grit' }, { tap, label: card.name + ': +' + ab.a + ' Grit' });
        for (const x of pool) mv('dig', { t: 'cons', uid: card.uid, op: ab.op, pick: x.uid }, { tap, label: card.name + ': take ' + x.name + ' from your discard pile' });
      } else if (ab.op === 'luck' && f && f.result >= ab.min) {
        for (let v = 1; v <= R.die; v++) mv('dig', { t: 'cons', uid: card.uid, op: 'luck', die: v }, { tap, label: card.name + ': set the die to ' + v });
      } else if (ab.op === 'timeTurner') for (const x of Dig.immediates(st)) mv('dig', { t: 'cons', uid: card.uid, op: ab.op, pick: x.uid }, { tap, label: card.name + ': ' + x.name + ' on top of your Mine' });
      else if (ab.op === 'goodFortune' && Dig.immediates(st).length > ab.a) mv('dig', { t: 'cons', uid: card.uid, op: ab.op }, { select: Dig.immediates(st).map(pieceOf), min: 1, max: ab.a, arg: 'pick', button: card.name + ': shuffle up to ' + ab.a + ' back into your Mine' });
      else mv('dig', { t: 'cons', uid: card.uid, op: ab.op }, { tap, label: 'Use ' + card.name });
    }
    for (const a of Dig.actions(st)) {
      const card = a.card, ab = a.ab, tap = pieceOf(card), res = k => (k === 'reroll' ? 'Extra Roll' : k === 'heart' ? 'Health' : 'Grit');
      if (ab.op === 'workbench') mv('dig', { t: 'act', uid: card.uid, dir: a.dir }, { tap, label: a.dir === 'g2e' ? card.name + ': ' + ab.g + ' Grit for ' + plural(ab.e, 'Extra Roll') : card.name + ': ' + plural(ab.e2, 'Extra Roll') + ' for ' + ab.g2 + ' Grit' });
      else if (ab.op === 'discardSelf') mv('dig', { t: 'act', uid: card.uid, pick: [] }, { tap, label: card.name + ': discard it for +' + ab.n + ' ' + res(ab.res), confirm: true });
      else if (ab.op === 'risk') mv('dig', { t: 'act', uid: card.uid, pick: [] }, { tap, label: card.name + ': +' + ab.n + ' to this roll, then a die says if it stays' });
      else if (ab.op === 'untapAll') mv('dig', { t: 'act', uid: card.uid, pick: [] }, { tap, label: card.name + ': stand your cards up again' });
      else {
        const pool = ab.op === 'tapFor' ? st.line.filter(e => !e.tapped).map(e => e.card) : ab.op === 'untapTwo' ? st.line.filter(e => e.tapped).map(e => e.card) : ab.op === 'scrap' ? st.ongoing : st.cons;
        const max = ab.op === 'tapFor' ? Math.max(1, Math.ceil((R.caps[ab.res] - st[ab.res]) / ab.n)) : ab.op === 'untapTwo' ? ab.n : pool.length;
        if (pool.length) mv('dig', { t: 'act', uid: card.uid }, { select: pool.map(pieceOf), min: 1, max: Math.min(max, pool.length), arg: 'pick',
          button: ab.op === 'tapFor' ? card.name + ': tap cards, +' + ab.n + ' ' + res(ab.res) + ' each' : ab.op === 'untapTwo' ? card.name + ': stand up to ' + ab.n + ' again' : ab.op === 'scrap' ? card.name + ': discard cards, +' + ab.n + ' ' + res(ab.res) + ' each' : card.name + ': discard Single-Use cards, +' + ab.n + ' Health each' });
      }
    }
    return out;
  }
  // ---------------- what each seat sees ----------------
  function viewFor(s, seat0, names) {
    const seat = seat0 < 0 ? 0 : seat0, run = runOf(s, seat), v = { zones: {}, dice: {}, attached: {}, statuses: {}, tokens: {}, tracks: {}, say: '' };
    if (s.summary) v.summary = s.summary;
    const nt = s.x.notes[seat]; if (nt) v.showing = { n: nt.n, title: nt.title, pieces: nt.pieces, result: nt.result };
    // the game as the table reads it (table.js loads it back into the rules' own objects): nothing is hidden in this game
    v.old = { mode: s.mode, m: s.mode === 'duel' ? Duel.save(s.m) : Match.save(s.m), x: { ff: !!s.x.ff, undo: Object.fromEntries(humans(s).map(i => [i, undoReady(s, i)])) } };
    v.tracks.board = boardTrack(s, names);
    v.zones.board = Z('track', []);
    v.tracks.round = { def: { min: 1, max: run.rounds, start: 1 }, at: { round: run.round }, notes: { [run.rounds]: '♛' } };
    v.zones.round = Z('track', []);
    const own = (k, kind, items, o) => { v.zones[k + '@' + seat] = Z(kind, items, Object.assign({ owner: seat }, o || {})); };
    const tbl = (k, kind, items, o) => { v.zones[k] = Z(kind, items, o); };
    if (run.phase === 'prep' && run.prep) { prepView(s, seat, run, v, own, tbl); return v; }
    if (run.phase === 'done') { v.say = resultLine(s, names); return v; }
    const st = run.dig; if (!st) return v;
    // the Monster you face, and the die
    const f = st.fight;
    if (f) {
      const mp = pieceOf(f.monster);
      tbl('fight', 'area', [mp]);
      const dmg = Dig.previewDamage(st), bits = [{ name: (f.defeat ? 'Defeated' : 'Damage ' + dmg) }];
      if (f.markers) bits.push({ name: '−' + f.markers + ' on it' });
      if (f.halve) bits.push({ name: 'Half' });
      if (f.noDamage) bits.push({ name: 'No damage' });
      v.statuses[mp] = bits;
    } else if (st.pending && st.pending.kind === 'dug') tbl('fight', 'area', [pieceOf(st.pending.card)]);
    const dv = f ? (f.phase === 'after' ? f.die || f.lastDie || 1 : f.lastDie || 1) : 1;
    v.dice[dieOf(seat)] = { sides: R.die, value: dv };
    tbl('roll', 'tray', [dieOf(seat)]);
    // your Mine: face down, the cards you know face up on top (dug first)
    const known = st.mine.slice(0, st.known), next = { id: 'BONUS', damageNow: Math.min(R.beyond.maxDamage, R.beyond.firstDamage + st.beyond) };
    tbl('mine', 'pile', st.mine.length ? [...st.mine.slice(st.known).map(() => BACK), ...known.slice().reverse().map(pieceOf)] : [pieceOf(next)], { label: st.mine.length ? 'Mine · ' + st.mine.length : 'Mine: empty, the Gauntlet' });
    tbl('discard', 'pile', st.discard.map(pieceOf), { label: 'Discard · ' + st.discard.length });
    tbl('survived', 'pile', st.monsterPile.map(pieceOf), { label: 'Survived · ' + st.survived });
    // your cards in play: the Power cards in a row by number, the rest, and your Single-Use cards
    const line = st.line.slice().sort((a, b) => a.at - b.at || st.line.indexOf(a) - st.line.indexOf(b));
    own('line', 'row', line.map(e => pieceOf(e.card)));
    for (const e of line) {
      const p = pieceOf(e.card), b = [];
      if (e.at !== e.base) b.push({ name: 'at ' + e.at });
      if (e.tapped) b.push({ name: 'Used' });
      if (e.cloned) b.push({ name: '×2' });
      if (b.length) v.statuses[p] = b;
      if ((st.under[e.card.uid] || []).length) v.attached[p] = st.under[e.card.uid].map(pieceOf);
    }
    own('gear', 'row', st.ongoing.map(pieceOf));
    own('cons', 'row', st.cons.map(pieceOf));
    for (const [k, name] of [['heart', 'Health'], ['reroll', 'Extra Rolls'], ['grit', 'Grit']]) {
      v.tracks[k] = { def: { min: 0, max: R.caps[k], start: R.start[k] }, at: { [seat]: st[k] } };
      own(k, 'track', [], { label: name });
    }
    v.tokens[seat] = { gems: st.geodeGems + st.monsterGems, survived: st.survived };
    if (f && f.phase === 'before' && f.plan) v.tokens[seat].plan = f.plan;
    v.say = digLine(s, seat, run, st, names);
    return v;
  }
  function prepView(s, seat, run, v, own, tbl) {
    const pr = run.prep;
    tbl('booster', 'pile', s.m.deck.map(() => BACK), { label: 'Booster Deck · ' + s.m.deck.length });
    if (pr.step === 'keep' || pr.step === 'reveal') {
      own('offer', 'row', pr.offer.filter(c => !pr.picked.includes(c.uid)).map(pieceOf), { label: 'Your ' + pr.pack.name + ' Pack' });
      const kept = pr.picked.map(u => pr.offer.find(c => c.uid === u)).filter(Boolean).concat(pr.step === 'reveal' ? pr.extra : []);
      own('keep', 'row', kept.map(pieceOf), { label: 'Keep ' + Run.keepCount(run) });
      for (const c of pr.extra) v.statuses[pieceOf(c)] = [{ name: 'Extra card' }];
    }
    if (pr.step === 'kit') {
      own('kit', 'row', pr.kitPick.map(u => run.owned.find(c => c.uid === u)).filter(Boolean).map(pieceOf), { label: 'Starter Kit · ' + pr.kitPick.length + ' of ' + pr.kitMax });
      own('owned', 'hand', run.owned.filter(c => !pr.kitPick.includes(c.uid)).map(pieceOf));
      for (const c of run.owned) { const b = []; if (c.cantStart) b.push({ name: "Can't start" }); if (pr.gained.includes(c.uid)) b.push({ name: 'New' }); if (b.length) v.statuses[pieceOf(c)] = b; }
    }
    v.say = prepLine(s, seat, run);
  }
  // the Leaderboard: everyone's best Dig (a solid marker) and where they are in this Dig (a ring), best spot first under each number; the Crown tracker's number marked
  function boardTrack(s, names) {
    const b = s.m.board, at = {}, legend = [];
    let hi = RN.boardNumbers;
    const spots = Object.keys(b.spots).map(Number).sort((x, y) => x - y);
    for (const n of spots) for (const sp of b.spots[n]) if (sp) { const k = keyOf(s, sp.pid) + (sp.kind === 'best' ? '' : ':ring'); at[k] = n; hi = Math.max(hi, n + 1); }
    for (const p of b.players) {
      const run = s.m.runs[p.id], st = run.dig, k = keyOf(s, p.id);
      let state = '';
      if (run.phase === 'dig' && st) state = !st.over ? (st.fight ? 'fighting' : 'digging') : st.over.kind === 'bank' ? 'banked ' + st.survived : 'BOOM';
      else if (run.phase === 'prep') state = 'in Prep';
      legend.push({ who: String(k), name: nameOf(s, p.id, names) + (Board.holder(b) === p.id ? ' ♛' : ''), note: state });
    }
    return { def: { min: 0, max: hi, start: Board.tracker(b) }, at, notes: { [Board.tracker(b)]: '♛' }, legend };
  }
  function prepLine(s, seat, run) {
    const pr = run.prep, pk = pr.pack;
    if (s.mode === 'duel' && s.m.ready[IDS(s)[seat]]) return 'Ready. Waiting for ' + nameOf(s, Duel.other(IDS(s)[seat])) + '…';
    const tally = pr.banked ? plural(pr.gems, 'gem') + ': ' : pr.boom ? 'BOOM: ' : '';
    if (pr.step === 'pack') return tally + (tally ? 'tap' : 'Tap') + ' the Booster Deck for your ' + pk.name + ' Pack (draw ' + pk.draw + ', keep ' + pk.keep + ')';
    if (pr.step === 'keep') { const k = Run.keepCount(run); return pr.picked.length < k ? 'Tap ' + (k === 1 ? 'the card' : plural(k - pr.picked.length, 'more card')) + ' to keep. The rest go to the Trash' : 'Keep ' + (k === 1 ? 'it' : 'these') + '? Tap a kept card to put it back'; }
    if (pr.step === 'reveal') return 'Your Mystery Box keeps one more: ' + pr.extra.map(c => c.name).join(', ');
    if (pr.step === 'kit') return 'Round ' + run.round + (run.round === run.rounds ? ' (the last)' : '') + ': tap up to ' + plural(pr.kitMax, 'card') + ' for your Starter Kit';
    return '';
  }
  function digLine(s, seat, run, st, names) {
    if (st.over) {
      const me = st.over.kind === 'bank' ? (st.over.held ? 'You stand and win the round with ' + plural(st.survived, 'Monster') + '.' : st.over.capped ? plural(st.survived, 'Monster') + ' is as far as a Dig goes.' : st.over.looped ? 'Your Mine only goes round in a loop, so your Dig ends with ' + plural(st.survived, 'Monster') + '.' : 'Banked: ' + plural(st.over.total, 'gem') + ', ' + plural(st.survived, 'Monster') + ' survived.') : 'BOOM! This Dig earns you nothing.';
      if (s.mode === 'duel' && !Duel.bothOver(s.m)) return me + ' Waiting for ' + nameOf(s, Duel.other(IDS(s)[seat]), names) + '…';
      return me + (digging(s).length ? ' The others are still digging.' : '');
    }
    if (finalWaitFor(s, seat)) return 'The final round is a race: nobody banks';
    const f = st.fight, p = st.pending;
    if (p) return p.kind === 'clone' ? 'Tap a Power card for ' + p.card.name + ': it triggers twice' : 'You dug ' + p.card.name + ': use a card on it, or dig it as it is';
    if (f) {
      const dmg = Dig.previewDamage(st);
      if (f.phase === 'before') return f.monster.name + ': ' + f.damage + ' damage. ' + (f.risk ? f.risk.name + ' rolled ' + f.risk.die + ': it ' + (f.risk.gone ? 'is discarded. ' : 'stays. ') : '') + (f.pre && f.pre.plus ? '+' + f.pre.plus + ' from cards. ' : '') + (f.plan ? '+' + f.plan + ' Grit in the roll. Tap the die' : st.grit ? 'Add Grit, or tap the die to roll' : 'Tap the die to roll');
      const parts = (f.parts || []).map(x => (x.set ? '= ' : '+') + x.v).join(' ').replace(/^\+/, '');
      if (f.defeat) return 'Defeated! ' + (Dig.defeatReady(st).length ? 'Tap the cards that react to it, then dig on' : 'Dig on, or bank');
      return 'Power ' + f.result + (parts && f.parts.length > 1 ? ' (' + parts + ')' : '') + ': ' + (Dig.eligible(st).length ? 'tap the cards it reaches, then ' : '') + (dmg ? 'take ' + dmg + ' damage' : 'no damage');
    }
    if (st.board && st.board.allOut) return 'Everyone else went BOOM: stand and win, or dig on';
    if (st.board && st.board.final) return st.board.lead ? 'You are in the lead: wait, or dig on' : 'Dig on to take the lead';
    return 'Tap your Mine to dig' + (Dig.can(st).bank ? ', or Bank ' + plural(st.geodeGems + st.monsterGems, 'gem') : '');
  }
  function resultLine(s, names) {
    const w = Board.holder(s.m.board);
    if (!w) return 'Nobody took the Crown.';
    return (seatOf(s, w) >= 0 && s.mode !== 'duel' ? 'You hold' : nameOf(s, w, names) + ' holds') + ' the Crown with ' + plural(Board.marker(s.m.board, w, 'best').n, 'Monster') + '.';
  }
  function result(s) {
    if (!s.m.result) return null;
    const w = s.m.result.winner, k = w ? seatOf(s, w) : -1;
    return { winners: k >= 0 ? [k] : [], winner: w, text: resultLine(s) };
  }
  function resultText(s, names) {
    const w = s.m.result && s.m.result.winner, k = w ? seatOf(s, w) : -1;
    const lines = s.m.board.players.map(p => nameOf(s, p.id, names) + ': best Dig ' + plural(s.m.runs[p.id].best, 'Monster'));
    if (!w) return { title: 'Nobody took the Crown', lines };
    return { title: k >= 0 ? (s.mode === 'duel' ? nameOf(s, w, names) + ' takes the Crown!' : 'You take the Crown!') : nameOf(s, w, names) + ' takes the Crown', lines };
  }

  // ---------------- a save from earlier in December 2026 (the original game's screen, its own save) ----------------
  function fromOld(text) {
    const d = JSON.parse(text);
    if (!d || d.v !== 2 || !d.match) throw new Error('not a Dig Dig BOOM! game');
    const m = Match.load(ALL, d.match);
    const s = { mode: 'match', rng: ((d.match.seed || 1) ^ 0x5bd1e995) >>> 0, now: 0, timers: {}, x: { ff: false, undo: {}, notes: {}, noteN: 0, peekSeen: {}, danger: {}, finalWait: false, finalSeen: { 0: true } }, m };
    const me = Match.human(m);
    if (me.dig && me.dig.peek) s.x.peekSeen[0] = me.dig.peek.n;
    if (me.phase === 'dig' && me.dig && !m.result) startClocks(s);
    return { state: s, players: [{ kind: 'human', name: 'You' }] };
  }

  const TIPS = Object.fromEntries(D.tips.map(t => [t.id, t.title + ': ' + t.body.replace(/\[\[([\w.]+)\]\]/g, (m0, k) => { let o = D; for (const p of k.split('.')) o = o == null ? o : o[p]; return o == null ? m0 : o; })]));
  function tipsFor(s, mv, seat) {
    const run = runOf(s, seat), out = [];
    if (run.phase === 'prep' && run.prep && run.prep.step === 'keep') out.push('pack');
    const st = run.dig;
    if (run.phase === 'dig' && st) {
      if (st.over) out.push(st.over.kind === 'bank' ? 'bank' : 'boom');
      else if (st.fight) { out.push('monster'); if (st.fight.phase === 'after' && Dig.eligible(st).length) out.push('lit'); if (st.grit) out.push('grit'); if (st.reroll) out.push('extra'); }
      else out.push('dig');
    }
    if (s.summary && mv.args && mv.args.t === 'next') out.push('board');
    return out.filter(id => TIPS[id]);
  }

  return TL.defineGame({
    id: 'dig-dig-boom', version: 2,
    title: D.title, tagline: 'Push your luck in your Mine, survive the Monsters, take the Crown.',
    credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 2, colours: COLOURS },
    bots: false,                      // the computer opponents are the game's own (you against all three at once)
    defaultSeats: 1,
    faceToFace: 'always',             // two people on one iPad: each at their own end (as the original two-player game)
    hidden: false,
    realtime: true,                   // the opponents dig on their own clocks
    components: P.components, faces: P.faces, layout: P.layout,
    theme: 'felt',
    // its own layout on the engine's table (table.js), with Undo and the engine's menu in its own Pause menu
    ...AI.Rivals.game,
    table: typeof DigDigBoomTable === 'undefined' ? undefined : DigDigBoomTable, undoRow: false, reload: 'table',
    tokens: { gems: { label: 'Gems', colour: '#7fd1ff' }, survived: { label: 'Survived', colour: '#ff8a5c' }, plan: { label: 'Grit in the roll', colour: '#ffb02e' } },
    help: [
      'Dig: tap your Mine to flip its top card. Gems go in your Bank.',
      'Face the Monster: tap the die. Your roll plus bonuses is your power. Every upright Power card (green) with that number or less lights up: tap the ones you want, and each lies down until the fight is over. Then take the damage (less the damage tokens on the Monster). Survive, and take its Loot.',
      'Grit: before a roll, each Grit you put in is +1. After a roll, Grit can still buy +1. An Extra Roll rolls again (the new roll counts).',
      'Bank or push on: Bank between any two cards to keep your gems and end your Dig. Health at 0 is BOOM: you lose what you were carrying.',
      'After each round, gems buy a Booster Pack: the more you banked, the more cards you see and keep. Then choose your Starter Kit, the cards on top of your Mine next round.',
      'The Leaderboard: whoever survives the most Monsters in a single Dig holds the Crown. The final round is a race: nobody banks, and whoever is in the lead when everyone else has gone BOOM wins.',
    ].join('\n\n'),
    tips: TIPS, tipsFor,
    setup, encode, decode,
    active: s => (s.m.result ? [] : humans(s)),
    isOver: s => !!s.m.result,
    result, resultText,
    undoStops: () => true,              // (Undo is the game's own: undo, below)
    viewFor: (s, seat) => viewFor(s, seat),
    banner: v => v.say,
    legalMoves,
    moves: {
      prep: { run: (s, a, ctx) => prep(s, a, ctx), anytime: false },
      dig: { run: (s, a, ctx) => dig(s, a, ctx), anytime: false },
      undo: { run: (s, a, ctx) => undo(s, a, ctx), anytime: true },
    },
    timers: { bot: { onExpire: (s, ctx) => botStep(s, ctx) } },
    undo: {
      move: (s, seat) => { const who = seat === null || seat === undefined ? latest(s) : seat; return undoReady(s, who) ? { move: 'undo', args: { seat: who } } : null; },
      why: (s, seat) => { const who = seat === null || seat === undefined ? 0 : seat, run = runOf(s, who) || {}; if (run.phase !== 'dig' || !run.dig || run.dig.over) return 'Undo works while you dig.'; const u = s.x.undo[who]; return !u || u.tok !== tokOf(run) || !u.list.length ? 'Nothing to undo yet.' : 'Undo takes back one step at a time.'; },
    },
    importSave: { key: 'solo.save.v1', convert: fromOld },          // (the save of the page this game had earlier in December 2026: tl2-dig-dig-boom-solo.save.v1)
    // the game log: what your step did, card by card, in the Dig's own words
    logText(mv, seat, names, before, after) {
      const a = (runOf(before, seat) || {}).dig, b = (runOf(after, seat) || {}).dig;
      if (!b || !a || a.seed !== b.seed || b.log.length <= a.log.length) return null;
      return (names[seat] || 'You') + ': ' + b.log.slice(a.log.length).map(e => words(e.text)).join('. ');
    },
    // dirt, rock and tools
    soundBook: ({ noise, wood, stone, metal, glass, at }) => ({
      dig: { level: 1.19, v: [noise(.09, .8, { bp: [2300, 900], q: .8, a: .012 })].concat(at(.03, metal(1650, .05, .1)), at(.1, [noise(.13, .5, { bp: [700, 380], q: .8, a: .03 }), noise(.03, .3, { bp: 1900, q: 1.2, at: .05 }), noise(.02, .25, { bp: 1400, q: 1.2, at: .1 })])), cents: 160, db: 1.5 },
      // a Monster comes up out of the rock: lower for a stronger one
      monster: { level: 0.86, v: stone(300, .3, .5).concat([{ w: 'sine', f: [150, 58], d: .38, g: .8, a: .003 }, noise(.08, .9, { bp: 650, q: .7 }), noise(.4, .3, { bp: [1500, 500], q: .8, a: .04 })]), cents: 40, db: 1, room: 'cue' },
      gem: { level: 0.62, v: glass(1180, .4, .34).concat(noise(.005, .4, { hp: 3500 })), cents: 40, db: 1 },
      // gems into a tin bucket
      bank: { level: 0.69, v: [0, .07, .12, .2, .25, .33, .38].flatMap((t, i) => at(t, glass(1350 + (i * 3 % 5) * 230, .14, .2).concat(metal(760 + (i % 3) * 90, .12, .12)))).concat(at(.44, metal(420, .35, .24)), at(.44, [noise(.03, .6, { bp: 1200, q: .8 })])), cents: 40, db: 1, room: 'cue' },
      boom: { level: 0.9, v: [noise(.05, 1, { lp: 7000 }), noise(1.3, 1, { lp: [3200, 200], a: .003 }), noise(.8, .6, { bp: [1100, 300], q: .7, a: .008 }), { w: 'sine', f: [140, 32], d: 1.1, g: .9, a: .003 }, { w: 'triangle', f: [340, 70], d: .4, g: .5, a: .002, lp: 1400 }]
        .concat([.5, .62, .7, .84, .95, 1.1, 1.3, 1.45].flatMap((t, i) => at(t, stone(380 + (i * 3 % 5) * 150, .05, .24 - i * .02).concat(noise(.02, .24 - i * .02, { bp: 1300, q: .9 }))))), room: 'moment' },
      pack: { level: 0.73, v: [noise(.3, .55, { bp: [2300, 5400], q: .8, a: .06 }), noise(.05, .5, { hp: 3000, at: .27 }), noise(.12, .25, { bp: 1200, q: .8, at: .28 })], cents: 120, db: 1 },
      hurt: { level: 1.44, v: [{ w: 'sine', f: [210, 90], d: .18, g: .35, a: .002 }, noise(.06, 1.2, { bp: 1050, q: .7 }), { w: 'triangle', f: [620, 340], d: .18, g: .4, a: .005 }], cents: 60, db: 1, room: 'cue' },
    }),
    soundFor(before, after, mv, seat) {
      const a = mv.args || {}, run = runOf(before, seat) || {}, st = (runOf(after, seat) || {}).dig, was = run.dig;
      if (mv.move === 'prep') return { open: 'pack', pick: 'draw', keep: 'place', kit: 'place', movekit: 'place', movekeep: 'place', reveal: 'flip', start: 'shuffle' }[a.t] || null;
      if (mv.move !== 'dig' || !st || !was) return null; const out = [], boomed = st.over && st.over.kind === 'boom' && !was.over;
      if (a.t === 'dig') { out.push('dig'); if (st.fight && st.monstersDug > was.monstersDug) out.push({ name: 'monster', rate: Math.max(.7, 1.12 - .035 * (st.fight.damage || 0)), after: 230 }); if (st.geodeGems > was.geodeGems) out.push({ name: 'gem', after: 190 }); }
      else if (a.t === 'bank' || a.t === 'hold') out.push('bank');
      else if (a.t === 'face') { if (!boomed) out.push(st.heart < was.heart ? 'hurt' : 'good'); }
      else if (['trig', 'all', 'cons', 'act', 'clone', 'mod', 'choose', 'defeat'].includes(a.t)) out.push('flip');
      if (boomed) out.push({ name: 'boom', after: a.t === 'dig' ? 200 : 0 }); return out.length ? out : null;          // (a die is heard as it rolls)
    },
    fxFor(before, after, mv, seat) {
      const st = (runOf(after, seat) || {}).dig;
      if (st && st.over && st.over.kind === 'boom' && !((runOf(before, seat) || {}).dig || {}).over) return ['shake'];
      return null;
    },
  });
})();
if (typeof window !== 'undefined') window.DigDigBoomGame = DigDigBoomGame;
