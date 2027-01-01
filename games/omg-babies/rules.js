/* OMG Babies!: the rules. It started as the original game's script and is this game's own file now, so change it here. */
// OMG Babies! rules: pure, no DOM. State is plain JSON changed in place by apply().
const Engine = (() => {
  const D = GAME_DATA, R = D.rules, F = Object.fromEntries(D.faces.map(f => [f.id, f])), Rivals = TL.rivals.make({ levels: 3, dials: D.ai.levels, beginner: D.ai.beginner });
  const clone = o => JSON.parse(JSON.stringify(o));
  const rnd = s => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v));
  const parseCost = c => { const o = {}; for (const m of String(c || '').match(/\d[A-Z]/g) || []) o[m[1]] = (o[m[1]] || 0) + +m[0]; return o; };
  const home = p => p.babies.filter(b => b.up);
  const log = (s, seat, text) => { s.log.push({ round: s.round, seat, text }); if (s.log.length > 200) s.log.shift(); };
  const addJoy = (p, n) => { p.joy = Math.max(0, p.joy + n); p.peak = Math.max(p.peak, p.joy); };
  const cleanSettings = o => { const c = Object.assign(clone(D.settings), o || {}); for (const k of Object.keys(D.limits)) c[k] = clamp(Math.round(+c[k] || D.settings[k]), D.limits[k]); c.people = Math.min(c.people, c.bots + 1); c.level = Rivals.level(c.level); return c; };

  function newGame(opts = {}) {
    const o = Object.assign({ seed: (Math.random() * 2 ** 31) | 0, humans: [0], settings: {} }, opts), cfg = cleanSettings(o.settings), n = cfg.bots + 1;
    const s = { v: 1, cfg, rng: o.seed | 0, n, round: 1, turn: 0, phase: 'morning', players: [], babyDeck: [], goalDeck: [], goalRow: [], log: [], winners: null, summary: null };
    s.babyDeck = shuffle(s, D.babyNames.map((nm, i) => i)); s.goalDeck = shuffle(s, D.goals.map((g, i) => i));
    for (let i = 0; i < n; i++) s.players.push({ name: i === 0 && o.humans.includes(0) ? 'You' : D.names[(i - 1) % D.names.length], human: o.humans.includes(i), energy: Math.min(R.startEnergyCap, R.startEnergy + i), joy: 0, peak: 0, poop: R.startPoop, babies: [], goals: [], skills: [], dice: [], rolled: false, rerolls: 0, mem: {} });
    for (const p of s.players) drawBaby(s, p);
    for (let k = 0; k < R.goalSlots; k++) s.goalRow.push(s.goalDeck.length ? s.goalDeck.pop() : null);
    startTurn(s); return s;
  }
  function drawBaby(s, p) { if (!s.babyDeck.length) return false; p.babies.push({ id: s.babyDeck.pop(), up: true }); return true; }
  function startTurn(s) { refill(s); const p = s.players[s.turn]; p.dice = []; p.rolled = false; p.rerolls = 0; s.phase = 'morning'; s.summary = { before: { joy: p.joy, poop: p.poop, energy: p.energy, babies: home(p).length }, notes: [] }; }
  // Goals never run out (Patrick, December 31, 2026): with the deck empty, the Memories people bought are shuffled and are the deck again.
  // A Skill stays with whoever bought it, because it goes on working (so nobody gets the same one twice).
  const refill = s => { for (let k = 0; k < R.goalSlots; k++) if (s.goalRow[k] == null) {
    if (!s.goalDeck.length) s.goalDeck = shuffle(s, D.goals.map((g, i) => i).filter(i => D.goals[i].type !== 'Skill' && !s.goalRow.includes(i)));
    if (s.goalDeck.length) s.goalRow[k] = s.goalDeck.pop();
  } };
  const roll1 = s => 1 + Math.floor(rnd(s) * 6);
  const lastDay = s => s.round >= s.cfg.rounds;
  const diceCount = p => Math.min(R.maxDice, R.baseDice + home(p).length);

  // ---------- the afternoon: what a set of dice is worth ----------
  const countsOf = dice => { const c = { L: 0, M: 0, S: 0, D: 0, R: 0, P: 0 }; for (const d of dice) c[D.faces[d.f - 1].id]++; return c; };
  const joyFor = (c, hasBaby) => hasBaby ? ['L', 'M', 'S'].reduce((a, k) => a + (D.joyTable[Math.min(10, c[k])] || 0), 0) : 0;
  // Play dice are wild: give them to whatever pays best. Returns the best split and what it does.
  // last: the last afternoon of the game (lastDay), when only Joy still counts: Poop and Energy only break ties.
  function bestUse(p, dice, last) {
    const c = countsOf(dice), wild = c.P, hasBaby = home(p).length > 0; let best = null;
    const kinds = ['L', 'M', 'S', 'D', 'R'];
    (function go(i, left, add) {
      if (i === kinds.length - 1) { add[kinds[i]] = left; evalIt(add); return; }
      for (let k = 0; k <= left; k++) { add[kinds[i]] = k; go(i + 1, left - k, add); }
    })(0, wild, {});
    function evalIt(add) {
      const t = { L: c.L + add.L, M: c.M + add.M, S: c.S + add.S, D: c.D + add.D, R: c.R + add.R };
      const joy = joyFor(t, hasBaby), poop = Math.min(p.poop, R.diaperRemoves * t.D), energy = Math.min(R.energyMax - p.energy, R.restGives * t.R), value = joy + (poop * 0.7 + energy * 0.8) * (last ? 0.01 : 1);
      if (!best || value > best.value) best = { value, joy, poop, energy, t };
    }
    return best || { value: 0, joy: 0, poop: 0, energy: 0, t: c };
  }
  // What each Play die counts as if you finish now, in the order the dice lie: [{ i, as: 'L' … 'R', or null when it would do nothing }]
  // (the same split as bestUse, so the screen shows exactly what Finish does)
  function wilds(p, dice, last) {
    const c = countsOf(dice), u = bestUse(p, dice, last), left = {}; for (const k of ['L', 'M', 'S', 'D', 'R']) left[k] = u.t[k] - c[k];
    const pays = t => [joyFor(t, home(p).length > 0), Math.min(p.poop, R.diaperRemoves * t.D), Math.min(R.energyMax - p.energy, R.restGives * t.R)].join(), t = Object.assign({}, u.t);
    return dice.map((d, i) => (D.faces[d.f - 1].id === 'P' ? i : -1)).filter(i => i >= 0).map(i => {
      const k = Object.keys(left).find(q => left[q] > 0), less = Object.assign({}, t, { [k]: t[k] - 1 }); left[k]--;
      if (pays(less) === pays(t)) { t[k]--; return { i, as: null }; } return { i, as: k };
    });
  }
  // Can these dice pay a cost like {M:1,S:1}? Natural dice first, Play dice fill in. Returns the dice indices to spend, or null.
  function payment(dice, cost) {
    const used = new Set(), need = Object.entries(cost);
    for (const [k, n] of need) { let left = n; dice.forEach((d, i) => { if (left && !used.has(i) && D.faces[d.f - 1].id === k) { used.add(i); left--; } }); cost = cost; if (left) { dice.forEach((d, i) => { if (left && !used.has(i) && D.faces[d.f - 1].id === 'P') { used.add(i); left--; } }); } if (left) return null; }
    return [...used];
  }
  const goalCost = g => g.type === 'Skill' ? { [g.gives]: R.skillCost } : parseCost(g.cost);

  // ---------- actions ----------
  const err = e => ({ ok: false, error: e });
  function spend(s, p, n) { if (p.energy < n) return false; p.energy -= n; return true; }
  function apply(s, a) {
    const p = s.players[a.seat]; if (s.phase === 'over' || !p || a.seat !== s.turn) return err('turn');
    switch (a.type) {
      case 'newBaby': {
        if (s.phase !== 'morning') return err('phase'); if (!s.babyDeck.length) return err('deck'); if (!spend(s, p, R.newBabyCost)) return err('energy');
        drawBaby(s, p); s.summary.notes.push('New baby: ' + D.babyNames[p.babies[p.babies.length - 1].id]); return { ok: true, baby: p.babies[p.babies.length - 1] };
      }
      case 'daycare': { // flip any number of babies face down or up for 1 Energy
        if (s.phase !== 'morning') return err('phase'); const ids = a.babies || []; if (!ids.length) return err('none'); if (!spend(s, p, R.daycareCost)) return err('energy');
        const went = up => ids.filter(i => p.babies[i] && p.babies[i].up === up).map(i => D.babyNames[p.babies[i].id]).join(', ');
        for (const i of ids) if (p.babies[i]) p.babies[i].up = !p.babies[i].up; if (went(false)) s.summary.notes.push('To daycare: ' + went(false)); if (went(true)) s.summary.notes.push('Back home: ' + went(true)); return { ok: true };
      }
      case 'deepClean': {
        if (s.phase !== 'morning') return err('phase'); if (!spend(s, p, R.deepCleanCost)) return err('energy');
        p.poop = 0; p.joy = 0; p.energy = 0; s.summary.notes.push('Deep Clean: lost all Poop, Joy and Energy'); return { ok: true };
      }
      case 'toAfternoon': {
        if (s.phase !== 'morning') return err('phase'); s.phase = 'afternoon'; p.dice = [];
        for (let i = 0; i < diceCount(p); i++) p.dice.push({ f: roll1(s) });
        for (const k of p.skills) p.dice.push({ f: D.faces.find(f => f.id === k).n, fixed: true });
        p.rolled = true; return { ok: true };
      }
      case 'reroll': { // for 1 Energy, reroll any number of (rolled, not skill) dice
        if (s.phase !== 'afternoon') return err('phase'); const idx = (a.dice || []).filter(i => p.dice[i] && !p.dice[i].fixed); if (!idx.length) return err('none'); if (!spend(s, p, R.rerollCost)) return err('energy');
        for (const i of idx) p.dice[i].f = roll1(s); p.rerolls++; return { ok: true };
      }
      case 'buy': {
        if (s.phase !== 'afternoon') return err('phase'); const gi = s.goalRow[a.slot]; if (gi == null) return err('slot'); const g = D.goals[gi], pay = payment(p.dice, goalCost(g)); if (!pay) return err('cost'); const w = pay.filter(i => D.faces[p.dice[i].f - 1].id === 'P').length, by = w ? `, with ${w} ⭐` : '';          // (Play dice fill in for what is missing)
        p.dice = p.dice.filter((d, i) => !pay.includes(i));
        if (g.type === 'Skill') { p.skills.push(g.gives); p.goals.push(gi); s.summary.notes.push('Skill: ' + g.name + by); } else { addJoy(p, g.joy); p.goals.push(gi); s.summary.notes.push(g.name + ' (+' + g.joy + ' Joy' + by + ')'); }
        s.goalRow[a.slot] = null; refill(s); return { ok: true, goal: g };
      }
      case 'finish': return finishAfternoon(s, p);
      case 'next': { if (s.phase !== 'night') return err('phase'); return nextTurn(s); }
      default: return err('type');
    }
  }
  // Resolve the dice, then the Night, in one go; the turn waits on 'next' (so you can read what happened).
  function finishAfternoon(s, p) {
    if (s.phase !== 'afternoon') return err('phase');
    const u = bestUse(p, p.dice, lastDay(s)), w = wilds(p, p.dice, lastDay(s)).map(x => x.as), mid = { joy: p.joy, poop: p.poop, energy: p.energy }; p.dice = [];
    addJoy(p, u.joy); p.poop -= u.poop; p.energy = Math.min(R.energyMax, p.energy + u.energy);
    s.summary.dice = { wild: w, joy: u.joy, poop: u.poop, energy: u.energy, t: u.t };
    // Night
    const babies = home(p).length, lose = Math.floor(p.poop / R.nightJoyPerPoops);
    const joy = p.joy, energy = p.energy, dirty = p.poop;
    addJoy(p, -lose); p.poop += babies; p.energy = Math.max(0, p.energy - babies);
    s.summary.mid = mid; s.summary.night = { joy: p.joy - joy, poop: babies, energy: p.energy - energy, dirty };          // (what really went: Joy and Energy stop at 0)
    s.summary.after = { joy: p.joy, poop: p.poop, energy: p.energy, peak: p.peak };
    s.phase = 'night'; return { ok: true };
  }
  function nextTurn(s) {
    s.turn = (s.turn + 1) % s.n; if (s.turn === 0) { s.round++; if (s.round > s.cfg.rounds) { s.phase = 'over'; const top = Math.max(...s.players.map(p => p.peak)); s.winners = s.players.map((p, i) => p.peak === top ? i : -1).filter(i => i >= 0); return { ok: true }; } }
    startTurn(s); return { ok: true };
  }
  // What a seat may see: everything on the table is public in this game (dice are rolled in the open).
  const viewFor = s => s;
  return { Rivals, newGame, apply, home, diceCount, lastDay, bestUse, wilds, payment, goalCost, parseCost, countsOf, joyFor, cleanSettings, viewFor, clone, rnd, F };
})();
