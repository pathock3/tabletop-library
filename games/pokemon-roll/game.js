/* =====================================================================
   Pokémon Roll! on the engine (TL.defineGame): the table, the cards, the dice, the drags and the buttons are the
   engine's; the rules and the computer opponent are the original game's own scripts, unchanged (rules.js is its Engine,
   bots.js its Bots), so every fight comes out exactly as it did.
   The state is { g, pb, noAuto, toRoll }: g is the original game's state as it always was (so earlier saves load as they are),
   pb is how far the round being played back on the table has got, and noAuto remembers that you took a card back
   on purpose (it is not put down again by itself). toRoll: a later round has begun and its dice wait for your tap
   (the original rules keep `rolled` from the first round on, so the original screen kept track of this itself).
   One seat, the player. The other side plays itself: its dice and choices straight after each of your moves, and
   its cards one at a time (each a move the table makes by itself, so you can watch it happen).
   ===================================================================== */
const PokemonRollGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, C = E.CARDS, R = D.rules, P = PokemonRollPieces;
  const clone = x => JSON.parse(JSON.stringify(x));
  const LEVEL = { easy: 'easy', medium: 'normal', hard: 'master' };
  const name = id => (C[id] ? C[id].name : '?');

  // ---------------- the cards on screen ----------------
  const cardPiece = P.cardPiece;          // (pieces.js: which card on the screen is which)
  const unitPiece = u => cardPiece('unit', u.uid, u.id, u.sh);
  const diePiece = (side, i) => 'die#' + (side * 10 + i + 1);
  const slot = (ci, row) => 'slot:field:' + ci + ':' + row;
  const gap = n => 'gap:field:' + n;
  const backOf = b => { const nd = E.node(b.node); return '?back-' + (nd.kind === 'loc' ? P.deckOf(nd.loc) : 'trainers'); };
  const trainerPiece = nd => { const c = P.components.find(x => x.kind === 'card' && x.name === nd.name && /^trainer-/.test(x.id)); return c ? c.id + '#1' : null; };

  // ---------------- the original rules, run for one action ----------------
  function failed(r) {
    if (r && r.ok) return null;
    if (r && r.stack) { const e = new Error(r.error); e.stack = r.stack; throw e; }
    return (r && r.error) || 'not now';
  }
  // the other side's steps that need no watching (its dice, its rerolls, its choices), as the original screen ran them after
  // each of yours; its cards (and where they slide) come one at a time instead, as moves of their own
  const theirTurn = b => !!(b && ((b.stage === 'place' && b.pl && b.pl.side === 1) || (b.stage === 'match' && b.mt && b.mt.side === 1)));
  function computer(g) {
    for (let k = 0; ; k++) {
      if (theirTurn(g.battle)) return;
      const a = B.step(g, g.ai); if (!a) return;
      if (k > 5000) throw new Error('the computer side did not stop moving');
      if (!E.apply(g, a).ok) return;          // (the original screen stopped there too)
    }
  }
  // the dice not on a card yet and the cards still without one; "nothing to decide" when every die shows the same number
  // and nothing could change that (the original screen's Auto-assign, and the hand-out its Fight! button did)
  function remaining(b) { const used = E.assignedDice(b, 0), free = b.dice[0].map((v, i) => i).filter(i => !used.has(i)), us = E.living(b, 0).filter(x => !x.skip && !b.asg[0][x.uid]); return { free, us }; }
  function noDecision(b) {
    if (!b || b.colMode || b.stage !== 'assign') return false; const hd = b.dice[0], us = E.living(b, 0).filter(x => !x.skip);
    if (!hd.length || !us.length || hd.some(v => v !== hd[0]) || hd.length < us.length) return false;
    if (b.rr[0] > 0 || (b.bonus && b.bonus[0] > 0) || ((b.rrFace || [])[0] || []).indexOf(hd[0]) >= 0) return false;
    if (us.some(x => E.tags(x).some(t => ['mover', 'swapper', 'setDie', 'incDie', 'turnDie', 'addDie', 'swapOnce', 'ditto', 'retype'].indexOf(t.t) >= 0) || (E.tags(x).some(t => t.t === 'onceA') && !x.onceUsed))) return false;
    return true;
  }
  function canAutoAssign(b) { if (!b || b.colMode || b.stage !== 'assign' || !b.gmReady) return false; const { free, us } = remaining(b), lk = (b.locked && b.locked[0]) || {}; if (b.rr[0] > 0 && free.some(i => !lk[i])) return false; return us.length > 0 && free.length >= us.length && free.every(i => b.dice[0][i] === b.dice[0][free[0]]); }
  function autoAssign(g) { const b = g.battle, { free, us } = remaining(b); us.forEach((x, k) => { E.apply(g, { t: 'assign', side: 0, uid: x.uid, die: free[k] }); }); }

  // your dice wait for a tap at the start of every round
  const waits = s => { const b = s.g.battle; return !!b && b.stage === 'assign' && !b.colMode && (!b.rolled || !!s.toRoll); };
  // one of your actions (the original game's own, plus the original screen's two hand-outs); returns why not, or nothing
  function act(s, a) {
    const g = s.g, b = g.battle; delete s.toRoll;
    if (a.t === '_go') { if (b && !E.readyToGo(b, 0) && noDecision(b)) autoAssign(g); return failed(E.apply(g, { t: 'go2' })); }
    if (a.t === '_autoassign') { if (!canAutoAssign(b)) return 'nothing to hand out'; autoAssign(g); return null; }
    if (a.t === 'place' || a.t === 'go') s.noAuto = false; if (a.t === 'pickup') s.noAuto = true;
    const err = failed(E.apply(g, a)); if (err) return err;
    if (a.t === 'take' && g.phase === 'result' && g.res && !g.res.evolve && !g.res.pick && !(g.res.visitor && g.res.took && (g.res.gm || []).some(c => c.id !== g.res.took.id && !g.coll.some(x => x.id === c.id)))) E.apply(g, { t: 'done' });          // you caught one: back to the map (from Bill or the Dojo, first where the others are)
    return null;
  }
  // after any move: the other side's quiet steps, and the play-back of a round that has just been worked out
  const roundOf = s => { const b = s.g.battle; return b && b.stage === 'assign' && !b.colMode ? s.g.turn + ':' + b.round : null; };
  function after(s, was) {
    computer(s.g);
    const b = s.g.battle; if (roundOf(s) && roundOf(s) !== was && b.rolled) s.toRoll = true;
    if (b && (b.stage === 'resolving' || b.stage === 'resolved')) { if (!s.pb || s.pb.round !== b.round || s.pb.node !== b.node || s.pb.turn !== s.g.turn) s.pb = { round: b.round, node: b.node, turn: s.g.turn, n: 0, done: false }; }
    else s.pb = null;
  }

  // ---------------- a round, played back card by card (the original screen's beats) ----------------
  // Everyone does the same step together: all the heals, then all the attacks, then all the blocks, then the damage.
  function beatsOf(b) {
    const beats = []; let cur = null, ph = 'heal';
    const open = (kind, actor) => { cur = { kind, actor, evs: [], ph }; beats.push(cur); return cur; };
    for (const e of b.events || []) {
      if (e.t === 'phase') { ph = e.p; cur = null; continue; }
      if (e.t === 'move' || e.t === 'hit' || e.t === 'recoil') continue;
      if (e.t === 'strike') { if (!(cur && cur.kind === 'special' && cur.actor === e.u && !cur.struck)) open('strike', e.u); cur.struck = true; cur.to = e.to; }
      else if (e.t === 'special') open('special', e.u);
      else if (e.t === 'guard') open('guard', e.u);
      else if (e.t === 'miss') open('miss', e.u);
      else if (e.t === 'heal' && e.by != null && !(cur && cur.actor === e.by && cur.kind === 'heal')) open('heal', e.by);
      else if (e.t === 'ko') { if (!(cur && cur.kind === 'misc' && cur.evs.every(x => x.t === 'ko'))) open('misc', null); }
      else if (!cur) open('misc', null);
      cur.evs.push(e);
    }
    const out = [];
    for (const bt of beats) { const last = out[out.length - 1]; if (last && last.ph === bt.ph) { last.subs.push(bt); last.evs = last.evs.concat(bt.evs); } else out.push({ ph: bt.ph, subs: [bt], evs: bt.evs.slice() }); }
    return out;
  }
  const PHASE = { heal: '✚ Healing', attack: '⚔ Attacks', block: '🛡 Blocks', damage: '💥 Damage', end: 'After the round' };
  const BEAT_MS = { heal: 900, attack: 900, block: 650, damage: 1050 };
  const playing = (s, b) => !!(s.pb && b && (s.pb.n < beatsOf(b).length || !s.pb.done));
  // what the beat on show says, in one line: who did what to whom, and health from this to that
  function caption(b, beat, moves, hp) {
    const nm = uid => name(E.U(b, uid).id), bits = [];
    for (const sub of beat.subs) {
      const parts = [];
      if (sub.actor != null) parts.push(nm(sub.actor) + (moves[sub.actor] ? ' ' + P.moveText(moves[sub.actor]) : ''));
      if (sub.kind === 'special') parts.push('SPECIAL!');
      if (sub.kind === 'miss') parts.push('misses');
      const seen = {};
      for (const e of sub.evs) if (e.t === 'dmg' || e.t === 'heal') { const k = e.t + e.u; seen[k] = seen[k] || { e, n: 0, from: hp[e.u] }; seen[k].n += e.n; seen[k].to = e.hp; hp[e.u] = e.hp; seen[k].weak = seen[k].weak || e.weak; }
      for (const x of Object.values(seen)) parts.push((x.e.t === 'heal' ? '✚ ' : '▶ ') + nm(x.e.u) + (x.e.t === 'heal' ? ' +' : ' −') + x.n + (x.weak ? ' ×2 weak!' : '') + ' (' + x.from + '➜' + x.to + ')');
      for (const e of sub.evs) {
        if (e.t === 'blocked') parts.push(e.n ? '🛡 −' + e.n : '🛡 no damage');
        else if (e.t === 'guard') parts.push('🛡 guards ' + (e.n || ''));
        else if (e.t === 'dodge') parts.push('dodged!');
        else if (e.t === 'immune') parts.push('no effect');
        else if (e.t === 'skip') parts.push('💫 loses a round');
        else if (e.t === 'ko') parts.push(nm(e.u) + ' is knocked out!');
        else if (e.t === 'text') parts.push(e.msg);
      }
      if (parts.length) bits.push(parts.join(' '));
    }
    return (PHASE[beat.ph] ? PHASE[beat.ph] + ': ' : '') + bits.join(' · ');
  }
  // health and who is out, as far as the play-back has got
  function shownSoFar(s, b) {
    const hp = {}, ko = {}, moves = {};
    for (const u of b.units) { hp[u.uid] = b.before && b.before[u.uid] !== undefined ? b.before[u.uid] : u.hp; ko[u.uid] = u.ko && !(b.events || []).some(e => e.t === 'ko' && e.u === u.uid); }
    for (const e of b.events || []) if (e.t === 'move') moves[e.u] = e.txt;
    const beats = beatsOf(b), n = Math.min(s.pb.n, beats.length), start = Object.assign({}, hp);
    for (let k = 0; k < n; k++) for (const e of beats[k].evs) { if (e.t === 'dmg' || e.t === 'heal') hp[e.u] = e.hp; if (e.t === 'ko') ko[e.u] = true; }
    const cur = n > 0 && !(s.pb.done && n >= beats.length) ? beats[n - 1] : null;
    let line = '';
    if (cur) { const h = start; for (let k = 0; k < n - 1; k++) for (const e of beats[k].evs) if (e.t === 'dmg' || e.t === 'heal') h[e.u] = e.hp; line = caption(b, cur, moves, h); }
    return { hp, ko, cur, line, n, total: beats.length };
  }

  // ---------------- what you may do ----------------
  const A = (a, ui) => ({ move: 'act', args: { a }, ui });
  const weakAgainst = (b, id, col) => { const f = b.cols[col] && b.cols[col][1] != null ? E.U(b, b.cols[col][1]) : null; return f && String(C[id].weak).toLowerCase() === C[f.id].type.toLowerCase() ? f : null; };
  function candidates(s) {
    const g = s.g, b = g.battle, out = [];
    if (g.phase === 'start') {
      const shk = E.starterShiny(g.seed);
      D.starters.forEach((st, i) => out.push(A({ t: 'start', starter: st.key }, { tap: cardPiece('starter', i, st.levels[R.startLevel - 1], shk === st.key), label: 'Choose ' + st.name })));
      return out;
    }
    if (g.phase === 'map') {
      for (const n of D.nodes.concat((g.visitors || []).map(id => E.visitorNode(id)).filter(Boolean))) out.push(A({ t: 'go', node: n.id }, { tap: 'place:' + n.id, label: n.name }));
      return out;
    }
    if (g.phase === 'result' || (g.phase === 'won' && g.res)) {          // (beating the last opponent: its result is read first, then the game is over)
      const r = g.res || {};
      if (r.evolve) {
        const sd = E.starterOf(g.starter), st = g.coll.find(c => c.starter) || {};
        out.push(A({ t: 'evolve', yes: false }, { tap: cardPiece('evo', 0, sd.levels[r.evolve - 1], st.sh), label: 'Stay as ' + name(sd.levels[r.evolve - 1]) }));
        out.push(A({ t: 'evolve', yes: true }, { tap: cardPiece('evo', 1, sd.evolve[r.evolve], st.sh), label: 'Evolve into ' + name(sd.evolve[r.evolve]) }));
      } else if (r.pick) {
        r.pick.forEach((c, i) => { if (!(r.have && r.have.indexOf(c.id) >= 0)) out.push(A({ t: 'take', i }, { tap: cardPiece('pick', i, c.id, c.sh), label: 'Catch ' + name(c.id) })); });
      } else out.push(A({ t: 'done' }, { button: 'Continue' }));
      return out;
    }
    if (!b) return out;
    if (theirTurn(b)) return [{ move: 'their', args: {}, ui: { auto: 650 } }];
    const mine = E.living(b, 0), flee = A({ t: 'forfeit' }, { button: 'Flee', confirm: true, label: 'flee (you lose this fight)' });
    if (b.copyAsk && b.copyAsk.length) {
      const dit = b.copyAsk[0];
      for (const u of b.units) if (!u.ko && u.uid !== dit) out.push(A({ t: 'copy', uid: dit, tgt: u.uid }, { tap: unitPiece(u), label: name(E.U(b, dit).id) + ' copies ' + name(u.id) }));
      return out;
    }
    if (b.stage === 'place' && b.pl && b.pl.side === 0) {
      const hand = E.handOf(b, 0), spots = E.slotsFor(b, 0), lone = !b.pl.optional && !s.noAuto && hand.length === 1 && spots.length === 1;
      for (const hc of hand) {
        const k = hc.hid != null ? hc.hid : hc.uid, p = cardPiece('hand', k, hc.id, hc.sh);
        for (const sp of spots) {
          const foe = sp.join != null ? weakAgainst(b, hc.id, sp.join) : null;
          const ui = { drag: p, to: sp.join != null ? slot(sp.join, 0) : gap(sp.at), label: name(hc.id) + (sp.join != null ? ' here' : ' in a new column') };
          if (foe) { ui.confirm = true; ui.label = 'put ' + name(hc.id) + ' there: it is weak to ' + C[foe.id].type + ' (' + name(foe.id) + ')'; }
          else if (lone) ui.auto = 450;          // a lone card with a lone spot goes down by itself
          out.push(A(Object.assign({ t: 'place', side: 0, uid: k }, sp), ui));
        }
      }
      for (const u of mine) {
        if (E.canPickUp(b, u)) for (const hc of hand) { const k = hc.hid != null ? hc.hid : hc.uid; out.push(A({ t: 'exchange', uid: u.uid, with: k }, { drag: cardPiece('hand', k, hc.id, hc.sh), to: slot(E.colIdx(b, u.uid), 0), label: 'Put ' + name(hc.id) + ' there instead of ' + name(u.id) })); }
        if (E.canPickUp(b, u)) out.push(A({ t: 'pickup', uid: u.uid }, { drag: unitPiece(u), to: 'hand@0', label: 'Take ' + name(u.id) + ' back' }));
        const ci = E.colIdx(b, u.uid);
        if (E.movable(b, u)) b.cols.forEach((c, j) => { if (j !== ci && (c[0] == null || E.movable(b, E.U(b, c[0])))) out.push(A({ t: 'rearrange', side: 0, uid: u.uid, join: j }, { drag: unitPiece(u), to: slot(j, 0), label: c[0] == null ? 'Move ' + name(u.id) + ' here' : 'Swap with ' + name(E.U(b, c[0]).id) })); });
        for (const { at } of E.moveOut(b, u)) out.push(A({ t: 'rearrange', side: 0, uid: u.uid, at }, { drag: unitPiece(u), to: gap(at), label: 'Move ' + name(u.id) + ' to a new column' }));
      }
      if (b.pl.optional) out.push(A({ t: 'ready' }, { button: 'Fight!' }));
      if (b.mode === 'wild' && b.pl.optional && b.pl.canDraw) out.push(A({ t: 'drawwild' }, { tap: 'wild', label: 'Draw the next wild card' }));
      out.push(flee);
      return out;
    }
    if (b.stage === 'match' && b.mt && b.mt.side === 0) {
      for (const m of E.matchMoves(b, 0)) out.push(A({ t: 'matchslide', side: 0, uid: m.uid, to: m.to }, { drag: unitPiece(E.U(b, m.uid)), to: slot(m.to, 0), label: 'Slide ' + name(E.U(b, m.uid).id) + ' over' }));
      out.push(A({ t: 'matchpass', side: 0 }, { button: 'Stay put' }));
      return out;
    }
    if (b.stage === 'assign' && !b.colMode) {
      if (waits(s)) {
        out.push(A({ t: 'rollseen' }, { button: 'Roll!' }));
        if (!b.rolled && mine.length > 1) for (const u of mine) {
          out.push(A({ t: 'recall', uid: u.uid }, { tap: unitPiece(u), confirm: true, label: 'return ' + name(u.id) + ' to your cards' }));
          for (const z of E.slideOpts(b, u.uid)) out.push(A({ t: 'recall', uid: u.uid, slide: z }, { tap: unitPiece(u), label: 'Return ' + name(u.id) + ' and slide ' + name(E.U(b, z).id) + ' over' }));
        }
        out.push(flee);
        return out;
      }
      const fx = (b.fixed && b.fixed[0]) || {}, lk = (b.locked && b.locked[0]) || {}, used = E.assignedDice(b, 0);
      b.dice[0].forEach((v, i) => {
        if (fx[i]) return;
        for (const u of mine) { if (u.skip) continue; const had = b.asg[0][u.uid]; if (had && had.dice.indexOf(i) >= 0) continue; out.push(A({ t: 'assign', side: 0, uid: u.uid, die: i }, { drag: diePiece(0, i), to: unitPiece(u), label: 'Give ' + name(u.id) + ' the ' + v })); }
        if (used.has(i)) { const k = Object.keys(b.asg[0]).find(id => b.asg[0][id].dice.indexOf(i) >= 0); out.push(A({ t: 'unassign', side: 0, uid: +k }, { drag: diePiece(0, i), to: 'dice@0', label: 'Take the die back' })); }
        if (!used.has(i) && (b.rrFace[0] || []).indexOf(v) >= 0) out.push(A({ t: 'reroll', side: 0, die: i }, { button: '🔄 Free reroll', label: 'the ' + v }));
      });
      if (b.rr[0] > 0) out.push(A({ t: 'reroll', side: 0, all: true }, { button: '🔄 Reroll' }));
      for (const u of mine) {
        const tw = E.tags(u).find(t => ['incDie', 'setDie', 'turnDie', 'addDie'].indexOf(t.t) >= 0), nm = name(u.id), ci = E.colIdx(b, u.uid), tg = E.tags(u);
        if (tw && (tw.t === 'turnDie' || tw.t === 'addDie')) b.dice[0].forEach((v, i) => out.push(A({ t: 'tweak', side: 0, uid: u.uid, die: i }, { tap: unitPiece(u), label: nm + ': ' + (tw.t === 'turnDie' ? 'turn the ' + v + ' into a ' + tw.to : 'add ' + tw.n + ' to the ' + v) })));
        else if (tw) out.push(A({ t: 'tweak', side: 0, uid: u.uid }, { tap: unitPiece(u), label: 'Use ' + nm + '\u2019s power' }));
        if (tg.some(t => t.t === 'swapOnce' || t.t === 'swapSelf' || t.t === 'mover')) for (const z of mine) if (z !== u) out.push(A({ t: 'gswap', uid: u.uid, with: z.uid }, { drag: unitPiece(u), to: slot(E.colIdx(b, z.uid), 0), label: nm + ' swaps places with ' + name(z.id) }));
        if (tg.some(t => t.t === 'mover')) for (const dir of [-1, 1]) { const j = ci + dir; out.push(A({ t: 'move', side: 0, uid: u.uid, dir }, { drag: unitPiece(u), to: j >= 0 && j < b.cols.length ? slot(j, 0) : gap(dir < 0 ? 0 : b.cols.length), label: nm + ' moves one column ' + (dir < 0 ? 'left' : 'right') })); }
        if (tg.some(t => t.t === 'onceA')) out.push(A({ t: 'once', uid: u.uid }, { tap: unitPiece(u), label: nm + ': +3 to its attack, or not' }));
        if (E.canRetype(b, u)) { for (const z of mine) if (z !== u) for (const el of Object.keys(D.elements)) out.push(A({ t: 'retype', uid: u.uid, tgt: z.uid, el: el.toLowerCase() }, { tap: unitPiece(u), label: name(z.id) + '\u2019s move becomes ' + el })); if (u.retype && u.retype.r === b.round) out.push(A({ t: 'retype', uid: u.uid, tgt: null }, { tap: unitPiece(u), label: 'Change no move' })); }
        if (tg.some(t => t.t === 'swapper')) { const foes = E.living(b, 1); foes.forEach((p, i) => foes.slice(i + 1).forEach(q => out.push(A({ t: 'swap', side: 0, uid: u.uid, a: p.uid, b: q.uid }, { button: nm + ': swap two', label: 'Swap ' + name(p.id) + ' and ' + name(q.id) })))); }
      }
      if (canAutoAssign(b)) out.push(A({ t: '_autoassign' }, { button: 'Auto-assign' }));
      out.push(A({ t: '_go' }, { button: 'Fight!' }));
      out.push(flee);
      return out;
    }
    if (playing(s, b)) { const bs = beatsOf(b), n = s.pb.n; return [{ move: 'beat', args: {}, ui: { auto: n === 0 ? 700 : n <= bs.length ? (BEAT_MS[bs[n - 1].ph] || 900) + 160 : 300 } }, { move: 'skip', args: {}, ui: { button: 'Skip' } }]; }
    if (b.stage === 'resolving' && b.ask) {
      const k = b.ask;
      if (k.kind === 'yn') { out.push(A({ t: 'decide', yes: true }, { button: 'Dodge!' })); out.push(A({ t: 'decide', yes: false }, { button: 'Take it' })); }
      else if (k.kind === 'may') { for (const o of k.opts) out.push(A({ t: 'choose', tgt: o[0] }, { tap: unitPiece(E.U(b, o[0])), label: name(E.U(b, o[0]).id) })); out.push(A({ t: 'decide', yes: false }, { button: 'No thanks' })); }
      else if (k.kind === 'alloc') for (const o of k.opts) out.push(A({ t: 'alloc', tgt: o[0] }, { tap: unitPiece(E.U(b, o[0])), label: 'Give ' + name(E.U(b, o[0]).id) + ' one' }));
      else if (k.pickN) for (const o of k.opts) out.push(A({ t: 'choose', tgts: o.slice() }, { button: 'Choose ' + k.pickN, label: o.map(u => name(E.U(b, u).id)).join(' + ') }));
      else if (E.sidesOf(b)) for (const q of E.sidesOf(b)) out.push(A({ t: 'choose', tgt: q.tgt }, { tap: unitPiece(E.U(b, q.tgt)), label: q.all.map(u => name(E.U(b, u).id)).join(' + ') }));          // (a card both sides have would not say which)
      else for (const uid of [...new Set([].concat(...k.opts))]) out.push(A({ t: 'choose', tgt: uid }, { tap: unitPiece(E.U(b, uid)), label: name(E.U(b, uid).id) }));
      return out;
    }
    if (b.stage === 'resolved') {
      const hk = E.hauntAsk(b);
      if (b.fzAsk && b.fzAsk.length) { const u = E.U(b, b.fzAsk[0]); out.push(A({ t: 'freeze', uid: u.uid, keep: true }, { button: 'Lock the ' + u.lastDie })); out.push(A({ t: 'freeze', uid: u.uid, keep: false }, { button: 'Let it go' })); }
      else if (hk) { for (const id of hk.opts) out.push(A({ t: 'haunt', uid: id }, { button: 'Keep ' + name(E.U(b, id).id) + '\u2019s ability' })); out.push(A({ t: 'haunt', uid: null }, { button: 'No thanks' })); }
      else if (E.iceAsk(b)) { for (const id of E.iceAsk(b).opts) out.push(A({ t: 'ice', uid: id }, { tap: unitPiece(E.U(b, id)), label: 'Freeze ' + name(E.U(b, id).id) + '\u2019s ' + E.U(b, id).lastDie })); out.push(A({ t: 'ice', uid: null }, { button: 'No thanks' })); }
      else out.push(A({ t: 'next' }, { button: b.out === 'hero' || b.out === 'gm' ? 'Continue' : b.out === 'sudden' ? 'Sudden death' : 'Next round', auto: 1300 }));
    }
    return out;
  }
  function legalMoves(s) {
    const g = s.g; if (g.phase === 'won' && !g.res) return [];
    const out = [];
    for (const c of candidates(s)) {
      if (c.move !== 'act') { out.push(c); continue; }
      if (!act({ g: clone(g), pb: s.pb, noAuto: s.noAuto }, c.args.a)) out.push(c);
    }
    // what each computer level would do in your place (the computer playing your seat, and the tests); no gesture
    for (const level of ['easy', 'normal', 'master']) { const c = clone(g), a = B.heroStep(c, level); if (a && B.applyHero(c, a).ok) out.push({ move: 'auto', args: { level } }); }
    return out;
  }

  // ---------------- what the screen shows ----------------
  const Z = (kind, items, o) => Object.assign({ kind, owner: null, face: 'up', items, shown: {}, seen: {} }, o || {});
  function statusBadges(u) {
    const out = [], ch = (u.chargeNow || 0) + (u.chargeNext || 0);
    if (u.poison || u.poisonNew) out.push({ name: '☠ Poison' });
    if (u.asleep) out.push({ name: '💤 Asleep' }); else if (u.skip || u.skipNext) out.push({ name: '💫 Stunned' });
    if (u.dodging) out.push({ name: '💨 Dodge' });
    if (u.frozen != null || u.fzBy != null) out.push({ name: '❄ Frozen' });
    if (ch > 0) out.push({ name: '⚡ Charge' + (ch > 1 ? ' ×' + ch : '') });
    if (u.shield) out.push({ name: '🛡 ' + u.shield });
    return out;
  }
  const reqMsg = n => (n.badges ? 'Needs ' + n.badges + ' badges' : n.needs.length ? 'Beat ' + n.needs.map(id => E.node(id).name).join(n.any ? ' or ' : ' and ') : '');
  const lvName = n => (R.levelLabels || [])[n - 1] || n;
  function mapPlaces(g) {
    const places = {}, hiddenSlot = n => (n.final ? !g.done.E4 : n.elite ? !(E.unlocked(g, n) || g.done[n.id]) : false);
    const shown = n => (!n.elite || !g.elite || g.elite === n.id) && (!n.final || !g.final || g.final === n.id);
    for (const n of (g.visitors || []).map(id => E.visitorNode(id)).filter(Boolean)) places[n.id] = { at: [], limit: null, name: n.name + '!', note: 'Visiting', state: 'open', colour: '#ffd23f' };
    for (const n of D.nodes.filter(shown).slice().sort((a, b) => a.stage - b.stage || a.lane - b.lane)) {
      const open = E.unlocked(g, n), done = n.kind !== 'loc' && g.done[n.id], hid = hiddenSlot(n);
      let note;
      if (n.kind === 'loc') { const ls = Object.values(C).filter(c => c.loc === n.loc && !c.legend).map(c => c.level); note = E.deckSize(g, n.loc) + ' cards' + (ls.length ? ' · Lv ' + lvName(Math.min(...ls)) + (Math.max(...ls) > Math.min(...ls) ? '–' + lvName(Math.max(...ls)) : '') : ''); }
      else note = done ? 'Beaten' : n.gym ? 'Gym leader' : n.elite ? 'Elite Four' : n.final ? 'The last one' : 'Trainer';
      if (!open && !done) note = reqMsg(n) || note;
      places[n.id] = { at: [], limit: null, name: hid ? (n.final ? 'Secret last opponent' : 'Elite Four member') : n.name, note, state: done ? 'done' : open ? 'open' : 'locked', colour: n.kind === 'loc' ? undefined : n.color };
    }
    for (const loc of new Set(E.wildLegends(g).filter(id => (g.legendsHiding || []).includes(id)).map(id => C[id].loc))) { const n = D.nodes.find(x => x.kind === 'loc' && x.loc === loc); if (n && places[n.id]) places[n.id].note += ' · ✨ a legendary is hiding'; }
    return places;
  }
  function viewFor(s) {
    const g = s.g, b = g.battle, v = { phase: g.phase, zones: {}, dice: {}, attached: {}, statuses: {}, tokens: { 0: { badges: D.nodes.filter(n => n.gym && g.done[n.id]).length } }, say: '', g };          // (g: the game as the original screen reads it; a game for one, so nothing in it is anyone else's secret)
    if (s.showing) v.showing = s.showing;
    if (waits(s)) v.waits = true;          // (your dice wait to be rolled)
    const coll = () => { v.zones['collection@0'] = Z('hand', g.coll.map(c => cardPiece('coll', c.uid, c.id, c.sh)), { owner: 0 }); };
    if (g.phase === 'start') {
      const shk = E.starterShiny(g.seed);
      v.zones.partners = Z('row', D.starters.map((st, i) => cardPiece('starter', i, st.levels[R.startLevel - 1], shk === st.key)));
      v.say = 'Professor Oak: choose your partner. It is the only Pokémon that levels up and evolves with you.';
      return v;
    }
    if (g.phase === 'map' || (g.phase === 'won' && !g.res)) {
      v.zones.map = Z('area', []); v.places = mapPlaces(g); coll();
      v.say = g.phase === 'won' ? 'Champion!' : 'Turn ' + (g.turn + 1) + ' · Where next? Tap a place to fight there.';
      return v;
    }
    if (g.phase === 'result' || g.phase === 'won') {
      const r = g.res || {}, nd = E.node(r.node) || {};
      if (r.evolve) { const sd = E.starterOf(g.starter), st = g.coll.find(c => c.starter) || {}; v.zones.pick = Z('row', [cardPiece('evo', 0, sd.levels[r.evolve - 1], st.sh), cardPiece('evo', 1, sd.evolve[r.evolve], st.sh)]); v.say = name(sd.levels[r.evolve - 1]) + ' is ready to evolve! Which will it be?'; }
      else if (r.pick) { v.zones.pick = Z('row', r.pick.map((c, i) => cardPiece('pick', i, c.id, c.sh))); r.pick.forEach((c, i) => { if (r.have && r.have.indexOf(c.id) >= 0) v.statuses[cardPiece('pick', i, c.id, c.sh)] = [{ name: 'You have it' }]; }); v.say = r.pick.length ? 'Catch one! Tap the card you want.' : 'Nothing to catch.'; }
      else {
        const bits = [];
        if (!r.win) bits.push('You are KO\u2019d!');
        else {
          bits.push(nd.kind === 'boss' ? 'You beat ' + nd.name + '!' + (nd.say ? ' “' + nd.say + '”' : '') : 'Victory!');
          if (r.took) bits.push('You caught ' + name(r.took.id) + (r.took.sh ? ' ✨' : '') + '.');
          if (r.levelUp) bits.push('Your partner grew to level ' + lvName(r.levelUp) + '!');
          if (r.evolved) bits.push('It evolved!');
          if (r.wildMax) bits.push('You can now face up to ' + r.wildMax + ' wild Pokémon at a time.');
          if (r.legend) bits.push(name(r.legend.id) + ' joins your team!');
          if (r.wild && r.wild.length) bits.push('Their team goes back into the wild.');
        }
        v.say = bits.join(' ');
      }
      coll();
      return v;
    }
    if (!b) return v;
    // ---- a fight ----
    const nd = E.node(b.node), pb = s.pb && (b.stage === 'resolving' || b.stage === 'resolved') ? shownSoFar(s, b) : null;
    const lanes = b.cols.map(c => [0, 1].map(sd => { const u = c[sd] != null ? E.U(b, c[sd]) : null; return u ? unitPiece(u) : null; }));
    v.zones.field = Z('lanes', [].concat(...lanes).filter(Boolean), { lanes });
    const onBoard = new Set([].concat(...b.cols).filter(x => x != null));
    for (const u of b.units) {
      if (!onBoard.has(u.uid)) continue;
      const p = unitPiece(u), hp = pb ? pb.hp[u.uid] : u.hp, ko = pb ? pb.ko[u.uid] : u.ko;
      v.statuses[p] = ko ? [{ name: '✕ Knocked out' }] : [{ name: '♥ ' + Math.max(0, hp) + '/' + u.max }].concat(statusBadges(u));
      if (pb && pb.cur) { let n = 0, heal = false, weak = false; for (const e of pb.cur.evs) if (e.u === u.uid && (e.t === 'dmg' || e.t === 'heal')) { n += e.n; heal = e.t === 'heal'; weak = weak || e.weak; } if (n) v.statuses[p].unshift({ name: (heal ? '+' : '−') + n + (weak ? ' ×2' : '') }); }
    }
    // dice: yours in your tray until you give them out; theirs only once the round is shown
    const showDice = side => b.stage !== 'place' && b.stage !== 'match' && (side === 0 ? !waits(s) : b.stage !== 'assign');
    for (const side of [0, 1]) {
      if (!showDice(side)) continue;
      const fx = (b.fixed && b.fixed[side]) || {}, lk = (b.locked && b.locked[side]) || {}, on = new Set();
      for (const [uid, x] of Object.entries(b.asg[side] || {})) { const u = E.U(b, +uid); if (!u) continue; v.attached[unitPiece(u)] = x.dice.map(i => diePiece(side, i)); x.dice.forEach(i => on.add(i)); }
      b.dice[side].forEach((val, i) => { v.dice[diePiece(side, i)] = { sides: 6, value: val, locked: !!(fx[i] || lk[i]) }; });
      const free = b.dice[side].map((_, i) => i).filter(i => !on.has(i)).map(i => diePiece(side, i));
      if (side === 0) v.zones['dice@0'] = Z('tray', free, { owner: 0 }); else if (free.length) v.zones['their-dice'] = Z('tray', free);
    }
    if (b.stage === 'place') {
      v.zones['hand@0'] = Z('hand', E.handOf(b, 0).map(hc => cardPiece('hand', hc.hid != null ? hc.hid : hc.uid, hc.id, hc.sh)), { owner: 0 });
      if (b.mode === 'wild') { const n = b.isBill ? (b.bill || []).length : nd.kind === 'loc' ? E.deckSize(g, nd.loc) : 0; v.zones.wild = Z('pile', Array(Math.max(0, n)).fill(backOf(b)), { face: 'down' }); }
    }
    const theirs = (b.hand[1] || []).length + (b.rsv && b.rsv[1] ? b.rsv[1].length : 0);
    if (nd.kind !== 'loc') { const tp = trainerPiece(nd); if (tp) v.zones.trainer = Z('row', [tp]); }
    if (theirs && b.mode !== 'wild') v.zones['their-hand'] = Z('row', Array(theirs).fill(backOf(b)), { face: 'down' });
    v.say = sayFight(s, b, pb);
    return v;
  }
  function sayFight(s, b, pb) {
    const pre = b.sudden ? 'SUDDEN DEATH · ' : '';
    if (b.copyAsk && b.copyAsk.length) return 'Tap a card for ' + name(E.U(b, b.copyAsk[0]).id) + ' to copy';
    if (b.stage === 'place') {
      if (!b.pl || b.pl.side !== 0) return b.starts === 1 && !b.firstChosen ? 'They go first' : 'Their turn…';
      if (b.mode === 'wild' && b.fcols && E.unmatched(b) && (b.pl.fix || b.pl.optional)) return 'Everyone needs an opponent';
      if (b.pl.optional) return pre + (b.pl.canDraw ? 'They go next: tap the deck, or Fight!' : b.mode === 'wild' && E.canExpand(s.g) ? 'Another card, or Fight!' : E.living(b, 0).some(u => E.movable(b, u)) ? 'Drag your cards to rearrange · Fight! when you are happy' : 'The matchups are set. Fight!');
      return pre + (b.starts === 0 && !b.firstChosen ? 'You go first! ' : '') + 'Drag a Pokémon from your hand to where it goes';
    }
    if (b.stage === 'match') return b.mt && b.mt.side === 0 ? 'Cards with no opponent may slide next to a lone enemy: drag one, or Stay put' : 'They are choosing where to slide…';
    if (b.stage === 'assign') {
      if (waits(s)) return pre + (b.rolled ? '🎲 Roll!' : '🎲 Roll! (or tap one of your Pokémon to return it first)');
      return pre + (E.readyToGo(b, 0) ? '✅ All set! Fight! plays the round' : noDecision(b) ? '✅ Nothing to decide! Fight! plays the round' : 'Drag a die onto a card');
    }
    if (pb && (pb.n < pb.total || !s.pb.done)) return pb.n === 0 ? 'Here is what everyone rolled…' : pb.line;
    if (b.stage === 'resolving' && b.ask) {
      const k = b.ask;
      if (k.kind === 'yn') return name(E.U(b, k.uid).id) + ' is attacked by ' + name(E.U(b, k.by).id) + ' for ' + k.n + '. Dodge?';
      if (k.kind === 'may') return name(E.U(b, k.uid).id) + (k.what === 'redirect' ? ' may turn ' + name(E.U(b, k.by).id) + '\u2019s attack on its own team: tap who' : ' may swap ' + name(E.U(b, k.at).id) + ' with another enemy after its attack: tap who');
      if (k.kind === 'alloc') { const left = k.n - Object.values(k.given).reduce((t, x) => t + x, 0); return 'Share ' + left + ' ' + (k.k === 'a' ? 'attack' : 'heal') + ' point' + (left === 1 ? '' : 's') + ' from ' + name(E.U(b, k.uid).id) + ': tap a card for each'; }
      if (k.pickN) return 'Choose ' + k.pickN + ' cards for ' + name(E.U(b, k.uid).id);
      return k.what === 'ditto' ? 'Tap whose move ' + name(E.U(b, k.uid).id) + ' copies' : 'Tap who ' + name(E.U(b, k.uid).id) + ' ' + (k.k === 'a' ? 'attacks' : k.k === 'b' ? 'blocks for' : 'heals');
    }
    if (b.stage === 'resolved') {
      if (b.fzAsk && b.fzAsk.length) { const u = E.U(b, b.fzAsk[0]); return '❄ ' + name(u.id) + ' is frozen. It rolled a ' + u.lastDie + '. Lock that number for next round (no reroll), or let it go?'; }
      const hk = E.hauntAsk(b); if (hk) return name(E.U(b, hk.hid).id) + ' can keep an ability'; if (E.iceAsk(b)) return name(E.U(b, E.iceAsk(b).uid).id) + ' may freeze the die of one of your Pok\u00e9mon';
      return b.out === 'hero' ? '🏆 You win!' : b.out === 'gm' ? 'You lose this one.' : b.out === 'sudden' ? 'Everyone fell! Sudden death next' : 'Next round…';
    }
    return '';
  }

  // ---------------- the game ----------------
  // a game kept by the page this game had earlier in December 2026 (the original game's own state, as its screen saved it)
  const fromOld = text => { const g = JSON.parse(text); if (!g || g.v !== D.version || !g.phase || g.phase === 'start') throw new Error('not a Pokémon Roll! game'); delete g.at; delete g.slot; return { state: { g: E.repair(g), pb: null, noAuto: true }, players: [{ kind: 'human', name: 'You' }] }; };
  const bot = level => (view, seat, moves) => moves.find(m => m.move === 'auto' && m.args.level === LEVEL[level]) || moves.find(m => m.move === 'their') || moves.find(m => m.move === 'skip') || moves.find(m => m.move === 'beat') || moves[0];

  return TL.defineGame({
    id: 'pokemon-roll', version: 2,
    title: D.title, tagline: 'Roll the dice, build your team, beat the gym leaders.',
    credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 1 },
    components: P.components, faces: P.faces, layout: P.layout,
    theme: 'felt', saves: 'many', slotsWere: { n: 5, at: k => 'look-at:' + k },          // (as many saved games as you like; until 2026-12-25 it had five slots)
    table: PokemonRollTable,          // its layout (table.js), drawn by the engine
    levels: [{ id: 'easy', name: 'Easy', blurb: D.ai.easy.label }, { id: 'medium', name: 'Normal', blurb: D.ai.normal.label }, { id: 'hard', name: 'Master', blurb: D.ai.master.label }],
    options: [{ id: 'ai', label: 'The other trainers', choices: [['easy', D.ai.easy.label], ['normal', D.ai.normal.label], ['master', D.ai.master.label]], default: 'normal', note: v => D.ai[v].blurb }],
    tokens: { badges: { label: 'Badges', colour: '#ffd23f' } },
    help: [
      'Choose your partner: the only Pokémon that levels up and evolves with you. Every other card stays as it is.',
      'On the map, tap a place to fight the wild Pokémon there, or a gym leader to challenge them. Win a wild fight and you catch one of the cards you beat.',
      'Put your Pokémon down: drag a card from your hand into a column. Each of your cards faces one of theirs.',
      'It is luck who puts down the first card, you or they: that side puts down one, the other side two, and so on. Against wild Pokémon you may stop whenever both sides are equal.',
      'Roll! Then drag each die onto a card: each number is a different move on the card (the six boxes). 🔄 Reroll throws the dice you have not given out again, once a round.',
      'Fight! plays the round in steps: the heals, if there are any, then your attacks, then theirs. Tap to go from one to the next, also before it is over. An ability that does something says so on its card. Everyone attacks at the same time, so a card at 0 still gets its attack in. Within all that, things happen from left to right. The card that brings a Pokémon to 0 health knocks it out. It falls when the round ends.',
      'Win by knocking out every card on their side. Each gym leader you beat gives you a badge, and some let you face more wild Pokémon at a time. Beat the Elite Four and the last opponent to become Champion.',
    ].join('\n\n'),
    tips: {
      place: 'They put a card down. Drag one of your Pokémon to where it goes. While there is room you can bring more cards (they draw one more each time), or press Fight!',
      placeGym: 'They put a card down. Drag one of your Pokémon into a column. The rest wait in reserve and step in when one is knocked out.',
      dice: 'Everyone rolls one die per card. Drag a die onto the card that should use it (or tap the die, then the card). 🔄 Reroll throws the rest again together, once a round.',
      shiny: 'A shiny! Shinies have +1 heart more than usual.',
      bill: 'Bill is here! He brought three rare Pokémon. Send three of yours against them. Beat them all and you may keep one you do not have yet.',
      end: 'Win by knocking out every card on their side. A round is played from left to right, and a card at 0 health is out when the round ends.',
    },
    tipsFor(s) {
      const b = s.g.battle; if (!b) return [];
      const out = [];
      if (b.node === 'V_bill') out.push('bill');
      if (b.units.some(u => u.sh && !u.ko)) out.push('shiny');
      if (b.stage === 'place' && b.pl && b.pl.side === 0 && !b.isBill && (b.mode !== 'wild' || b.starts !== 0 || b.placed[0] < b.placed[1])) out.push(b.mode === 'wild' ? 'place' : 'placeGym');
      if (b.stage === 'assign' && !waits(s)) out.push('dice');
      if (b.stage === 'resolved' && (b.out === 'hero' || b.out === 'gm')) out.push('end');
      return out;
    },
    // ai: how well the other trainers play (the original game's three levels); the partner is chosen on the table
    // (a starter chosen before the game begins, as the original menu does it: options.starter)
    setup: o => ({ g: E.newGame({ seed: o.seed, size: 'short', ai: (o.options && o.options.ai) || o.ai || 'normal', starter: o.starter || (o.options && o.options.starter) }), pb: null, noAuto: false }),
    encode: s => { const { at, slot, ...g } = s.g; return Object.assign({}, s, { g }); },
    decode: x => { if (x && x.g) { E.mend(x.g); E.dexDone(x.g); } return x; },          // (a game from when trainers who are not in it held cards, and Blue and Red had seven)
    active: s => (s.g.phase === 'won' && !s.g.res ? [] : [0]),
    isOver: s => s.g.phase === 'won' && !s.g.res,
    result: s => (s.g.phase === 'won' ? { winners: [0], turns: s.g.turn } : null),
    resultText: s => ({ title: 'Champion!', lines: ['You beat the Elite Four and the secret last opponent in ' + s.g.turn + ' turns.'] }),
    moves: {
      // the original screen's own changes to the game: Keep playing after becoming Champion, a note on the map read, the other trainers' level from Settings
      keepgoing: { afterEnd: true, run: s => { const g = s.g; if (g.phase !== 'won') return 'not the Champion yet'; g.phase = 'map'; g.res = null; g.battle = null; s.pb = null; E.dexDone(g); } },
      clearnote: s => { if (!s.g.notes || !s.g.notes.length) return 'no note'; s.g.notes.shift(); },
      ai: (s, m) => { if (!D.ai[m.level]) return 'no such level'; const g = s.g, at = ['easy', 'normal', 'master'], was = g.low || g.ai; g.low = at[Math.min(at.indexOf(was), at.indexOf(m.level))]; g.ai = m.level; },          // (low: the lowest level this game has been on, for its achievements)
      act: (s, m) => { const was = roundOf(s), err = act(s, m.a); if (err) return err; if (s.pb) s.pb.done = false; after(s, was); },
      auto: (s, m) => { const was = roundOf(s), a = B.heroStep(s.g, m.level); if (!a) return 'nothing to decide'; delete s.toRoll; const err = failed(B.applyHero(s.g, a)); if (err) return err; after(s, was); },
      their: s => {
        const g = s.g; if (!theirTurn(g.battle)) return 'not their turn';
        const a = B.step(g, g.ai); if (!a || !E.apply(g, a).ok) return 'they have nothing to do';
        const bb = g.battle, u = bb && bb.units.filter(x => x.side === 1 && !x.ko).pop();
        if (u && bb.kind === 'boss' && bb.sigId != null && u.id === bb.sigId && !bb.sigShown) {          // a gym leader's signature Pokémon comes out with a line of its own
          bb.sigShown = true; const nd = E.node(bb.node);
          TL.cards.show(s, { title: nd.name, pieces: [unitPiece(u)], result: '“' + E.sigLine(bb, u.id) + '”' });
        }
        after(s);
      },
      beat: s => { const b = s.g.battle; if (!playing(s, b)) return 'nothing to show'; if (s.pb.n < beatsOf(b).length) s.pb.n++; else s.pb.done = true; },
      skip: s => { const b = s.g.battle; if (!playing(s, b)) return 'nothing to show'; s.pb.n = beatsOf(b).length; s.pb.done = true; },
    },
    legalMoves: s => legalMoves(s),
    viewFor: s => viewFor(s),
    banner: v => v.say,
    bots: { easy: bot('easy'), medium: bot('medium'), hard: bot('hard') },
    describe: m => (m.ui && m.ui.label) || (m.args && m.args.a && m.args.a.t) || m.move,
    // what Undo may not take back: your dice once you have seen them, the round once it is played (their dice are shown), a wild card once it is on the table, a prize (each moves
    // the game's one random number), and a card shown with its leader's line. (Dice still waiting for your tap are not seen: Fight! may be taken back until then.)
    undoStops: (a, b, usual) => { const p = a.g.battle, q = b.g.battle, wild = x => (x && x.mode === 'wild' ? x.units.filter(u => u.side === 1).length : 0); return wild(q) > wild(p) || (waits(a) && !waits(b)) || (!!p && !!q && p.stage === 'assign' && q.stage !== 'assign') || (a.g.rng !== b.g.rng && !(waits(b) && !(p && p.stage === 'assign'))) || usual(); },
    // quick and springy, and nothing borrowed from the real games; the round itself is heard as the table plays it (table.js)
    soundBook: ({ noise, wood, metal, pluck, at }) => ({
      // the one thing borrowed from the real games: what Red and Blue play when a Pokémon is caught (Patrick, January 1, 2027: "use the best official pokeball catch sound"), note for note from the game's own score:
      // the Game Boy's two square voices and its soft third one ([note]:[tenths of a second]; v: how loud, of 15; the last note fades more slowly)
      gotcha: { level: 0.18, room: 'moment', v: (() => {
        const T = .1005, N = { E4: 329.6, 'F#4': 370, 'G#4': 415.3, B4: 493.9, 'C#5': 554.4, 'D#5': 622.3, E5: 659.3, 'F#5': 740, G5: 784, 'G#5': 830.6, A5: 880, B5: 987.8 };
        const line = (notes, v, more) => { let t = 0; return notes.split(' ').flatMap(x => { const [n, k] = x.split(':'), s = t; t += +k; return n === '-' ? [] : [Object.assign({ w: 'square', f: N[n], at: s * T, d: k * T, g: v / 15, a: .002, fall: v * (k === '8' ? 5 : 2) / 64 }, more)]; }); };
        return line('G#5:2 G#5:1 G#5:1 E5:2 E5:1 E5:1 B5:2 B5:1 B5:1 A5:2 A5:1 A5:1 G#5:8', 12).concat(line('E4:2 F#4:2 G#4:2 G#4:1 G#4:1 B4:2 C#5:2 D#5:2 D#5:1 D#5:1 E5:8', 11, { duty: .25 }), line('B4:2 -:2 C#5:2 -:2 D#5:2 -:2 F#5:2 G5:2 G#5:4', 9, { w: 'triangle', fall: 9 }));
      })() },
      looms: { level: 0.6, v: [{ w: 'sine', f: [150, 44], d: .7, g: .9, a: .002 }, { w: 'triangle', f: [300, 80], d: .35, g: .5, a: .002 }, noise(.5, .6, { bp: [2600, 400], q: .7, a: .004 })].concat(metal(620, .8, .16)), cents: 0, db: 0, room: 'cue' },          // the secret last opponent steps into the light
      spring: { level: 1.26, v: [noise(.04, .5, { bp: 1900, q: .9 }), { w: 'triangle', f: [260, 520], d: .1, g: .4, a: .004 }].concat(at(.09, [{ w: 'triangle', f: [440, 330], d: .08, g: .22, a: .004 }]), wood(620, .05, .3)), cents: 140, db: 1.5 },
      hit: { level: 1.44, v: [noise(.05, 1, { bp: 1300, q: .7 }), { w: 'triangle', f: [380, 130], d: .12, g: .6, a: .002 }, noise(.012, .5, { hp: 2800 })], cents: 160, db: 1.5, room: 'cue' },
      bighit: { level: 0.81, v: [noise(.09, 1.1, { bp: [1700, 700], q: .7 }), { w: 'triangle', f: [440, 85], d: .28, g: .8, a: .002 }, { w: 'sine', f: [170, 60], d: .3, g: .7, a: .002 }, noise(.02, .8, { hp: 2400 })].concat(at(.07, [noise(.16, .5, { bp: [2600, 900], q: .8, a: .01 })])), cents: 80, db: 1, room: 'cue' },
      shield: { level: 0.65, v: metal(820, .28, .3).concat(wood(410, .08, .5), noise(.015, .5, { bp: 2100, q: .9 })), cents: 80, db: 1, room: 'cue' },
      mend: { level: 0.81, v: [0, .07, .14].flatMap((t, i) => at(t, [{ w: 'sine', f: [500 + i * 170, 760 + i * 240], d: .13, g: .4, a: .03 }])).concat(noise(.3, .12, { bp: [3000, 5200], q: 1.4, a: .08 })), cents: 50, db: 1, room: 'cue' },
      faint: { level: 1.02, v: [{ w: 'triangle', f: [620, 120], d: .42, g: .5, a: .01, lp: 2600 }, noise(.3, .2, { bp: [1800, 500], q: 1, a: .02 })].concat(at(.4, [{ w: 'sine', f: [150, 65], d: .16, g: .6, a: .002 }, noise(.04, .7, { bp: 800, q: .8 })])), cents: 40, db: 1, room: 'cue' },
      badge: { level: 0.35, v: metal(1560, .7, .3).concat(at(.07, metal(2340, .8, .18)), noise(.008, .5, { hp: 3200 }), wood(700, .05, .3)), cents: 0, db: .5, room: 'cue' },
    }),
    soundFor(before, after, mv) {
      const t = mv.move === 'act' ? mv.args.a.t : mv.move, r = after.g.res, over = r && !before.g.res && after.g.phase === 'result', badges = g => D.nodes.filter(n => n.gym && g.done[n.id]).length, out = [];
      const one = { their: { name: 'spring', far: true, after: 380 }, place: 'spring', exchange: 'spring', matchslide: 'piece', pickup: 'draw', rearrange: 'draw', recall: 'draw', drawwild: 'draw', evolve: 'good', assign: 'piece', unassign: 'piece', copy: 'flip', swap: 'flip', gswap: 'flip' }[t]; if (one) out.push(one);
      if (over && !r.win) out.push({ name: 'miss', after: 200 }); if (over && r.win && badges(after.g) > badges(before.g)) out.push({ name: 'badge', after: 1000 });
      return out.length ? out : null;          // (dice are heard as they roll)
    },
    fxFor(before, after, mv) {
      if (mv.move !== 'beat') return [];
      const b = after.g.battle, bs = b ? beatsOf(b) : [], cur = bs[after.pb ? after.pb.n - 1 : -1];
      return cur && cur.evs.some(e => e.t === 'ko' || (e.t === 'dmg' && e.weak)) ? ['shake'] : [];
    },
    // the page this game had earlier in December 2026 (the original screen on the toolkit) kept up to five games: each comes over as a saved game
    importSave: { key: ['save', 'save-2', 'save-3', 'save-4', 'save-5'], convert: fromOld },
  });
})();
if (typeof module !== 'undefined') module.exports = PokemonRollGame;
