/* ==== games/omg-babies/data.js ==== */
/* OMG Babies!: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// OMG Babies! All rules, numbers, goal cards and baby names live here (rulebook Dec 2023 + the Babies Photo Cards sheet).
const GAME_DATA = {
  title: 'OMG Babies!',
  rules: {
    rounds: 7,              // "a week"; the rulebook says play as long as it is fun, so the app ends after this many rounds (settings)
    energyMax: 10,          // the trackers' top (not in the rulebook)
    startPoop: 1,           // everyone gains 1 Poop and draws a Baby
    startEnergy: 3,         // the first player starts with 3 Energy, the next with 1 more, and so on up to startEnergyCap (it was 1 until December 31, 2026: NOTES.md)
    startEnergyCap: 5,      // the Setup says 5: no one starts with more than this
    newBabyCost: 1, daycareCost: 1, deepCleanCost: 1, rerollCost: 1,
    baseDice: 5, maxDice: 10,            // 5 dice, plus 1 for each Baby in your Home, at most 10
    diaperRemoves: 2, restGives: 2,      // each Diaper removes up to 2 Poop; each Rest gives 2 Energy
    nightJoyPerPoops: 2,                 // -1 Joy for every 2 Poop in your Home
    goalSlots: 5,                        // face-up Goal cards to buy from
    skillCost: 3,                        // the sheet leaves Skill costs blank: 3 of the matching die
  },
  // The dice: 1 Learn, 2 Move, 3 Social, 4 Diaper, 5 Rest, 6 Play (wild).
  faces: [
    { n: 1, id: 'L', name: 'Learn', icon: '💡', color: '#f5c542' }, { n: 2, id: 'M', name: 'Move', icon: '👟', color: '#5fb36b' }, { n: 3, id: 'S', name: 'Social', icon: '💬', color: '#e0589f' },
    { n: 4, id: 'D', name: 'Diaper', icon: '🧷', color: '#4aa6d9' }, { n: 5, id: 'R', name: 'Rest', icon: '😴', color: '#8a7ad0' }, { n: 6, id: 'P', name: 'Play', icon: '⭐', color: '#ff8a4a' },
  ],
  joyTable: { 2: 1, 3: 2, 4: 4, 5: 6, 6: 8, 7: 10, 8: 12, 9: 14, 10: 15 },   // n of a kind (Learn, Move or Social) -> Joy
  // Goal cards (sheet "Babies Photo Cards"). Skill: a permanent extra die face. Memory: pay the dice, gain the Joy.
  goals: [
    { name: 'First Word', type: 'Skill', gives: 'L' }, { name: 'Baby Sign Language Class', type: 'Skill', gives: 'L' }, { name: 'First Steps', type: 'Skill', gives: 'M' }, { name: 'First Friend', type: 'Skill', gives: 'S' },
    { name: 'Play Date', type: 'Memory', cost: '1M 1S', joy: 1 }, { name: 'Visit the Playground', type: 'Memory', cost: '1M 1S', joy: 1 }, { name: 'Story Time at the Library', type: 'Memory', cost: '2L', joy: 1 },
    { name: 'Music Class', type: 'Memory', cost: '1L 1S', joy: 1 }, { name: 'Puppet Show', type: 'Memory', cost: '1L 1S', joy: 1 }, { name: 'Neighborhood Walk', type: 'Memory', cost: '2M', joy: 1 },
    { name: 'Go to the Zoo', type: 'Memory', cost: '2M 1L', joy: 2 }, { name: 'Visit the Park', type: 'Memory', cost: '2M 1S', joy: 2 }, { name: 'Go for a Hike', type: 'Memory', cost: '3M', joy: 2 },
    { name: 'Out on the Lake', type: 'Memory', cost: '3S', joy: 2 }, { name: 'First Day of Daycare', type: 'Memory', cost: '1S 1M 1L', joy: 2 }, { name: 'Aquarium', type: 'Memory', cost: '2L 1M', joy: 2 },
    { name: 'Family Picnic', type: 'Memory', cost: '2S 1M', joy: 2 }, { name: 'Beach Day', type: 'Memory', cost: '2M 2S', joy: 3 },
    // the unnamed cards of the sheet: named here by what they are
    { name: 'Tummy Time', type: 'Memory', cost: '2M', joy: 1 }, { name: 'Bedtime Story', type: 'Memory', cost: '2L', joy: 1 }, { name: 'Peekaboo', type: 'Memory', cost: '2S', joy: 1 }, { name: 'Cozy Nap', type: 'Memory', cost: '2R', joy: 1 },
    { name: 'Crawling Race', type: 'Memory', cost: '3M', joy: 2 }, { name: 'Picture Book', type: 'Memory', cost: '3L', joy: 2 }, { name: 'Giggle Party', type: 'Memory', cost: '3S', joy: 2 }, { name: 'Lazy Sunday', type: 'Memory', cost: '3R', joy: 2 },
    { name: 'Big Adventure', type: 'Memory', cost: '4M', joy: 4 }, { name: 'First Birthday', type: 'Memory', cost: '4L', joy: 4 }, { name: 'Family Reunion', type: 'Memory', cost: '4S', joy: 4 }, { name: 'Perfect Day', type: 'Memory', cost: '4R', joy: 4 },
  ],
  babyNames: ['Ella', 'Noah', 'Mia', 'Leo', 'Ava', 'Max', 'Zoe', 'Finn', 'Ivy', 'Jack', 'Lily', 'Sam', 'Ruby', 'Ben', 'Nora', 'Theo', 'Cleo', 'Owen', 'Maya', 'Eli', 'Rosie', 'Gus', 'Hazel', 'Milo', 'Pearl', 'Otto', 'Daisy', 'Felix', 'June', 'Ollie', 'Poppy', 'Rex', 'Wren', 'Bo', 'Tess', 'Jude', 'Opal', 'Hank', 'Lulu', 'Moe'],
  names: ['Maya', 'Theo', 'Priya', 'Jonas', 'Alma', 'Ravi', 'Lena'],
  settings: { bots: 3, rounds: 7, level: 'skilled', people: 1 },          // bots: everybody but you; people: how many of the players sit at this screen, you among them
  limits: { bots: [1, 7], rounds: [3, 20], people: [1, 4] },
  // The computer parents. babies: how many at home they go for; rerolls: at most so many an afternoon; reserve: Energy they keep;
  // buys: at most so many Goals a day. weighs: how often (1: always) a Goal is bought only when it beats what its dice would do anyway.
  // tries: before a reroll they try each set of dice worth keeping this many times in their heads (rng of their own, never the game's).
  // By the library's levels (engine/modules/rivals.js: their names stand there): one player, the best there is here on the top one.
  ai: { levels: {
    casual:  { babies: 1, rerolls: 0, reserve: 1, buys: 1 },
    skilled: { babies: 2, rerolls: 1, reserve: 1, buys: 2, weighs: .5 },
    master:  { babies: 3, rerolls: 3, reserve: 0, buys: 9, weighs: 1, tries: 12 },
  }, beginner: { babies: 2, rerolls: 1, reserve: 1, buys: 2, weighs: .5 } },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js omg-babies --climb)
};

;
/* ==== games/omg-babies/rules.js ==== */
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

;
/* ==== games/omg-babies/bots.js ==== */
/* OMG Babies!: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
// Computer parents: they play a whole turn with the same actions as a person, and see only what lies on the table.
const Bots = (() => {
  const D = GAME_DATA, E = Engine, R = D.rules, id = d => D.faces[d.f - 1].id;
  const lv = s => E.Rivals.dials(s.cfg.level);
  // the kind (Learn / Move / Social) a hand of dice is closest to a big set of
  const topKind = (dice) => { const c = E.countsOf(dice); return ['L', 'M', 'S'].sort((a, b) => c[b] - c[a])[0]; };
  function morning(s, seat) {
    const p = s.players[seat], L = lv(s), want = L.tries && E.lastDay(s) ? R.maxDice - R.baseDice : L.babies;          // (on the last day nothing is lost with a full house)
    while (E.home(p).length < want && p.energy > L.reserve && s.babyDeck.length) E.apply(s, { type: 'newBaby', seat });
    // too much poop and several babies: put the extras in daycare for a round (whoever weighs things up keeps their dice)
    if (!L.tries && p.poop >= 8 && E.home(p).length > 1 && p.energy > L.reserve) { const idx = p.babies.map((b, i) => b.up ? i : -1).filter(i => i >= 0).slice(1); E.apply(s, { type: 'daycare', seat, babies: idx }); }
    else if (E.home(p).length === 0 && p.babies.length && p.energy > 0) E.apply(s, { type: 'daycare', seat, babies: p.babies.map((b, i) => i) });
  }

  // ---------- weighing things up ----------
  // what finishing the afternoon with these dice is worth, in Joy: on the last day only the Joy itself
  function worth(s, p, dice) { const last = E.lastDay(s), u = E.bestUse(p, dice, last); return last ? u.joy : u.joy + u.poop * Math.min(1, .5 * (s.cfg.rounds - s.round)) + u.energy * .8; }
  // the Goal that adds the most to that (a Skill: about 1 Joy for every day still to come), or null when none adds anything
  function bestGoal(s, p, dice, now = worth(s, p, dice)) {
    let best = null;
    s.goalRow.forEach((gi, slot) => {
      const g = gi == null ? null : D.goals[gi], pay = g && E.payment(dice, E.goalCost(g)); if (!pay) return;
      const v = (g.type === 'Skill' ? s.cfg.rounds - s.round : g.joy) + worth(s, p, dice.filter((d, i) => !pay.includes(i))) - now;
      if (v > .01 && (!best || v > best.v)) best = { v, slot };
    });
    return best;
  }
  const withGoal = (s, p, dice) => { const now = worth(s, p, dice), g = bestGoal(s, p, dice, now); return now + (g ? g.v : 0); };
  const KEEP = ['L', 'M', 'S', 'LM', 'LS', 'MS'].flatMap(k => ['', 'R', 'D', 'DR'].map(x => 'P' + k + x));
  // the dice to reroll for the best afternoon on average, or null to keep them all
  function bestReroll(s, p, tries) {
    const pick = TL.random({ rng: TL.seedFrom([s.round, s.turn, p.joy, p.energy, p.dice.map(d => d.f).join('')].join('/')) }), last = E.lastDay(s), seen = new Set(); let best = null;
    for (const keep of KEEP) {
      if (last && /[DR]/.test(keep)) continue;
      const idx = p.dice.map((d, i) => (d.fixed || keep.includes(id(d)) ? -1 : i)).filter(i => i >= 0), key = idx.join(); if (!idx.length || seen.has(key)) continue; seen.add(key);
      let v = 0; for (let n = 0; n < tries; n++) v += withGoal(s, p, p.dice.map((d, i) => (idx.includes(i) ? { f: pick.int(1, 6) } : d))) / tries;
      if (!best || v > best.v) best = { v, idx };
    }
    return best && best.v > withGoal(s, p, p.dice) + (last ? .1 : 1) ? best.idx : null;          // (the Energy it costs is worth about 1 Joy, except on the last day)
  }

  // does a parent who weighs only now and then do it this afternoon? (from what lies on the table, never from the game's own dice)
  const thinks = (s, p) => TL.random({ rng: TL.seedFrom(['weighs', s.round, s.turn, p.joy, p.energy, p.poop].join('/')) }).next();
  function afternoon(s, seat) {
    const p = s.players[seat], L = lv(s);
    for (let k = 0; k < L.rerolls && p.energy > L.reserve; k++) {
      let idx;
      if (L.tries) { idx = bestReroll(s, p, L.tries); if (!idx) break; } else {
        const kind = topKind(p.dice), keep = new Set(['P', kind]); if (p.poop > 2) keep.add('D'); if (p.energy <= 2) keep.add('R');
        idx = p.dice.map((d, i) => keep.has(id(d)) || d.fixed ? -1 : i).filter(i => i >= 0); if (idx.length < 2) break;
      }
      E.apply(s, { type: 'reroll', seat, dice: idx });
    }
    for (let b = 0; b < L.buys; b++) {
      let best = null;
      if (L.weighs >= 1 || (L.weighs && thinks(s, p) < L.weighs)) best = bestGoal(s, p, p.dice);
      else s.goalRow.forEach((gi, slot) => { if (gi == null) return; const g = D.goals[gi], ok = E.payment(p.dice, E.goalCost(g)); if (!ok) return; const v = g.type === 'Skill' ? 1.5 : g.joy; if (!best || v > best.v) best = { v, slot }; });
      if (!best) break; E.apply(s, { type: 'buy', seat, slot: best.slot });
    }
    E.apply(s, { type: 'finish', seat });
  }
  // One whole turn for a bot; returns the summary of it.
  function turn(s, seat) {
    morning(s, seat); E.apply(s, { type: 'toAfternoon', seat }); afternoon(s, seat); const sum = s.summary; return sum;
  }
  function playGame(s) {
    for (let g = 0; g < 5000 && s.phase !== 'over'; g++) { turn(s, s.turn); E.apply(s, { type: 'next', seat: s.turn }); }
    return s;
  }
  return { turn, playGame, morning, afternoon };
})();

;
/* ==== games/omg-babies/pieces.js ==== */
/* =====================================================================
   OMG Babies!: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8), made from the game's own
   data (GAME_DATA), so the pieces always match the rules. Nothing here changes play.
   The 40 baby cards and the goal cards (the "Babies Photo Cards" sheet), the custom dice (Learn, Move, Social, Diaper,
   Rest, Play), and the engine's parts (TL.parts, SPEC 3.9): Poop tokens and each parent's Energy, Joy and best-Joy dials.
   pieces.csv is the card list in the required columns (id, deck, count, name, back) plus type, cost, joy and gives.
   ===================================================================== */
const OmgBabiesPieces = (() => {
  const D = GAME_DATA, R = D.rules, C = TL.components, P = TL.parts;
  const SEATS = D.limits.bots[1] + 1;                                   // you and up to seven computer parents
  const SUIT = ['#ff8fb8', '#8ad4f0', '#ffd23f', '#8fe3c0', '#cdb4f0', '#ffb08a'];          // the screen's baby-suit colours
  const face = id => D.faces.find(f => f.id === id);
  const costText = g => (g.type === 'Skill' ? R.skillCost + ' ' + face(g.gives).name : g.cost.match(/\d[A-Z]/g).map(m => m[0] + ' ' + face(m[1]).name).join(' + '));

  const cards = P.combine(
    P.make('card', { id: 'baby', name: 'Baby', deck: 'babies', back: 'back-babies', look: 'portrait', variants: D.babyNames.map((n, i) => ({ id: 'baby-' + (i + 1), name: n, subtitle: 'Baby', fill: SUIT[(i * 7 + 2) % 6], lines: ['At home: one more die,', 'one more Poop at night'] })) }),
    P.make('card', { id: 'goal', name: 'Goal', deck: 'goals', back: 'back-goals', look: 'rules', variants: D.goals.map((g, i) => ({
      id: 'goal-' + (i + 1), name: g.name, subtitle: g.type, fill: g.type === 'Skill' ? '#bfeaff' : '#fff8ec', band: g.type === 'Skill' ? '#4aa6d9' : '#e0589f',
      text: 'Pay: ' + costText(g) + '\n' + (g.type === 'Skill' ? 'Forever **+1 ' + face(g.gives).name + '** die' : 'Gain **' + g.joy + ' Joy**'),
    })) }),
    P.back('back-babies', { look: 'framed', title: 'Baby', subtitle: D.title, fill: '#ff8fb8', accent: '#fff8ec', edge: '#4a2f5a', icon: 'heart' }),
    P.back('back-goals', { look: 'striped', title: 'Goal', fill: '#8ad4f0', accent: '#ffffff', edge: '#4a2f5a' }),
  );
  const parts = P.combine(
    P.make('token', { id: 'poop', name: 'Poop', count: 60, look: 'chip', icon: 'drop', fill: '#8a5a2e', size: [16, 16] }),
    P.make('counter', { id: 'energy', name: 'Energy', count: SEATS, look: 'dial', min: 0, max: R.energyMax, start: R.startEnergyCap, icon: 'bolt', fill: '#ffd23f' }),
    P.make('counter', { id: 'joy', name: 'Joy', count: SEATS, look: 'plate', min: 0, max: 99, start: 0, icon: 'star', fill: '#ff8fb8' }),
    P.make('counter', { id: 'best-joy', name: 'Best Joy', count: SEATS, look: 'plate', min: 0, max: 99, start: 0, icon: 'crown', fill: '#8fe3c0' }),
  );
  // the dice: one face per kind, in the rules' order (1 Learn … 6 Play); as many as anyone rolls, plus a die for each Skill card
  const dice = { id: 'die', kind: 'die', sides: 6, count: R.maxDice + D.goals.filter(g => g.type === 'Skill').length, name: 'Die', labels: D.faces.map(f => f.name) };
  const components = cards.components.concat([dice], parts.components);
  const faces = Object.assign({}, cards.faces, parts.faces);

  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'type', 'cost', 'joy', 'gives']]
    .concat(D.babyNames.map((n, i) => ['baby-' + (i + 1), 'babies', 1, n, 'back-babies', 'Baby', '', '', '']))
    .concat(D.goals.map((g, i) => ['goal-' + (i + 1), 'goals', 1, g.name, 'back-goals', g.type, g.type === 'Skill' ? R.skillCost + g.gives : g.cost, g.joy || '', g.gives || ''])));

  // ---- the table (millimetres from the centre; seats face in) ----
  const layout = {
    table: [900, 700],
    zones: {
      babies: { kind: 'pile', at: [-120, 0], label: 'Babies' },
      goals: { kind: 'pile', at: [-50, 0], label: 'Goals' },
      'goal-row': { kind: 'row', at: [100, 0], face: 'up', label: 'Goals to buy' },
      home: { kind: 'row', owner: 'seat', at: [0, 70], face: 'up', label: 'Home' },
      daycare: { kind: 'row', owner: 'seat', at: [0, 110], label: 'Daycare' },
      dice: { kind: 'area', at: [0, 110], label: 'Dice' },
      poop: { kind: 'area', owner: 'seat', at: [-120, 70], label: 'Poop' },
    },
    setup: [{ deck: 'babies', zone: 'babies', faceDown: true }, { deck: 'goals', zone: 'goals', faceDown: true }, { component: 'die', zone: 'dice' }, { component: 'poop', zone: 'dice' }],
  };
  return { csv, components, faces, layout };
})();

;
/* ==== games/omg-babies/theme.js ==== */
/* OMG Babies!: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const OmgBabiesTheme = String.raw`
.t-root { --ink: #4a2f5a; --pink: #ff8fb8; --pink-d: #e0589f; --sky: #8ad4f0; --sun: #ffd23f; --mint: #8fe3c0; --cream: #fff8ec;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; --serif: "Avenir Next Rounded", "Marker Felt", "Trebuchet MS", system-ui, sans-serif;
  color: var(--ink); font-family: var(--sans);
  background: radial-gradient(circle at 12% 10%, #fff 0 4%, transparent 4.2%), radial-gradient(circle at 88% 18%, #fff 0 3%, transparent 3.2%), radial-gradient(circle at 70% 92%, #fff8 0 5%, transparent 5.2%), linear-gradient(#ffe3ee, #d9f1ff); }
.t-title, .t-head, .t-page h3 { font-family: var(--serif); }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); }
.t-button { min-height: 56px; padding: 0 22px; border-radius: 18px; font-size: 20px; font-weight: 900; background: #fff; border: 3px solid var(--ink); box-shadow: 0 5px 0 var(--ink); display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-align: center; text-decoration: none; }
.t-button:active { transform: translateY(3px); box-shadow: 0 2px 0 var(--ink); }
.t-button.go { background: linear-gradient(#ffb3d0, #ff8fb8); font-size: 24px; min-height: 66px; }
.t-button.sky { background: linear-gradient(#bfeaff, #8ad4f0); } .t-button.sun, .t-button.armed { background: linear-gradient(#ffe98a, #ffd23f); } .t-button.mint { background: linear-gradient(#c8f5e0, #8fe3c0); }
.t-button:disabled { opacity: .4; pointer-events: none; }
.t-button.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 17px; font-weight: 800; background: #fff; box-shadow: none; gap: 6px; } .t-button.chip:active { transform: none; } .t-button.chip.on { background: var(--sun); }
.t-row { gap: 10px; flex-wrap: wrap; justify-content: center; align-items: center; } .t-choice { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; align-items: center; } .t-row.chips { gap: 6px; } .t-row.chips .t-choice { display: contents; } .t-row.ends { margin-top: 10px; }
.t-link.back { background: #fff; border-color: var(--ink); }
/* the main menu */
.t-screen.menu { justify-content: flex-start; padding-top: max(76px, env(safe-area-inset-top)); overflow: hidden; }
.t-title.logo { font-size: clamp(46px, 11vw, 96px); font-weight: 400; line-height: .9; text-align: center; color: #fff; -webkit-text-stroke: 3px var(--ink); paint-order: stroke fill; text-shadow: 0 6px 0 var(--ink); letter-spacing: 1px; transform: rotate(-2deg); }
.t-title.logo b { color: var(--pink); display: block; font-size: 1.15em; }
.t-text.tagline { font-size: clamp(16px, 2.6vw, 22px); font-weight: 800; text-align: center; max-width: 560px; }
/* (the babies fit their crib, so they lie on no button when it is low: a sideways iPad) */
.t-box.crib { position: relative; flex: 1; min-height: 140px; width: min(640px, 96vw); display: flex; align-items: center; justify-content: center; container-type: size; }
.t-art.bb { position: absolute; width: clamp(90px, 24vw, 170px); width: min(clamp(90px, 24vw, 170px), 74cqh); animation: ob-bounce 2.4s ease-in-out infinite; filter: drop-shadow(0 8px 0 #4a2f5a33); } .t-art.bb > svg { display: inline; } .t-text.toys { position: absolute; bottom: 2%; font-size: 54px; font-size: min(54px, 27cqh); }
@keyframes ob-bounce { 50% { transform: translateY(-14px) rotate(3deg); } }
.t-col.stack { gap: 12px; width: min(460px, 92vw); } .t-row.two { width: 100%; flex-wrap: nowrap; } .t-row.two .t-button { flex: 1; min-width: 0; width: auto; }

/* the table */
.t-bar { width: 100%; display: flex; gap: 8px; align-items: center; flex: none; max-width: 860px; }
.t-button.menu { border-radius: 30%; font-weight: 400; box-shadow: 0 4px 0 var(--ink); } .t-button.menu:active { transform: none; box-shadow: 0 4px 0 var(--ink); }
.t-title.round { flex: 1; text-align: center; font-size: 22px; font-weight: 900; line-height: 1.1; } .t-title.round small { display: block; font-size: 14px; font-weight: 800; opacity: .8; font-family: var(--sans); }
.t-score { background: var(--sun); border: 3px solid var(--ink); border-radius: 16px; padding: 4px 12px; text-align: center; font-weight: 900; line-height: 1.05; box-shadow: 0 4px 0 var(--ink); } .t-score b { font-size: 26px; display: block; font-family: var(--serif); } .t-score small { font-size: 12px; font-weight: 800; }
.t-row.rivals { width: 100%; max-width: 860px; flex-wrap: nowrap; align-items: stretch; justify-content: flex-start; gap: 6px; flex: none; overflow-x: auto; touch-action: pan-x; }
.t-seat { white-space: nowrap; flex: 1 0 106px; background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 4px 6px; text-align: center; font-size: 13px; font-weight: 800; line-height: 1.2; } .t-seat.turn { background: var(--mint); } .t-seat b { display: block; font-size: 15px; }
.t-panel.home { width: 100%; max-width: 860px; flex: none; background: var(--cream); border: 4px solid var(--ink); border-radius: 22px; padding: 8px 10px 10px; box-shadow: 0 6px 0 var(--ink); display: flex; flex-direction: column; gap: 6px; }
.t-head { font-size: 18px; display: flex; justify-content: space-between; align-items: baseline; } .t-head small { font-size: 13px; font-weight: 800; opacity: .8; font-family: var(--sans); }
.t-zone.babies { display: flex; gap: 8px; flex-wrap: wrap; min-height: 92px; align-items: stretch; }
.t-card.baby { width: 84px; border-radius: 14px; border: 3px solid var(--ink); background: #fff; padding: 2px 2px 3px; text-align: center; font-size: 13px; font-weight: 900; line-height: 1.1; position: relative; display: flex; flex-direction: column; justify-content: center; } .t-card.baby .s-art svg { width: 100%; height: 66px; display: block; }
.t-card.down { background: repeating-linear-gradient(45deg, #cfd8f5, #cfd8f5 6px, #e4eafc 6px, #e4eafc 12px); } .t-card.down svg { opacity: .35; } .t-card.down::after { content: "Daycare"; position: absolute; left: 0; right: 0; top: 24px; font-size: 12px; font-weight: 900; }
.babe { border-radius: 14px; } .babe .t-card.baby { height: 100%; box-sizing: border-box; } .babe.picked { outline: 4px solid var(--pink-d); transform: translateY(-4px); } .babe.new { animation: ob-pop .45s; } @keyframes ob-pop { from { transform: scale(.3) rotate(-10deg); } }
.t-row.meters { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-weight: 900; font-size: 16px; align-items: stretch; }
.t-meter { background: #fff; border: 3px solid var(--ink); border-radius: 12px; padding: 3px 8px; min-height: 40px; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; line-height: 1; } .t-meter small { font-size: 12px; opacity: .8; width: 100%; } .t-none { opacity: .5; }
.t-pip { font-size: 18px; } .t-pip.off { opacity: .2; }
.t-scroll.panel { width: 100%; max-width: 860px; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; padding-bottom: 4px; }
.t-grid.tiles { grid-template-columns: repeat(2, 1fr); gap: 8px; }
.t-button.tile { border-radius: 16px; background: #fff; padding: 8px 10px; text-align: left; min-height: 74px; display: flex; flex-direction: column; align-items: stretch; justify-content: center; gap: 2px; font-size: 16px; font-weight: 400; } .t-button.tile.sun { background: var(--sun); }
.t-button.tile b { font-family: var(--serif); font-size: 20px; } .t-button.tile small { font-size: 14px; font-weight: 700; }
.t-text.say { width: 100%; text-align: center; font-size: 16px; font-weight: 800; background: #fff; border: 3px dashed var(--ink); border-radius: 14px; padding: 6px 10px; line-height: 1.25; }
.t-zone[data-zone=dice] { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.t-die.solid { width: 78px; height: 92px; border-radius: 16px; font-weight: 900; font-size: 13px; text-align: center; position: relative; } .t-die.solid > svg { height: 74px; transform: translateY(-5px) scale(1.18); } .t-die.wild { color: var(--pink-d); font-weight: 900; } .t-die.picked { outline: 5px solid var(--pink-d); background: #fff; transform: translateY(-6px); } .t-die.fixed::after { content: "🎓"; position: absolute; right: 2px; top: 0; font-size: 14px; }
.t-title.small { font-size: 1.17em; font-weight: 700; } .t-zone[data-zone=goals] { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
.t-card.goal { border-radius: 14px; border: 3px solid var(--ink); background: #fff; padding: 6px 8px; text-align: left; display: flex; flex-direction: column; gap: 3px; min-height: 92px; }
.t-card.goal.can { background: #e8ffe8; box-shadow: 0 0 0 4px var(--mint); } .t-card.goal.armed { outline: 4px solid var(--pink-d); } .t-card.goal.skill { background: #eaf6ff; } .t-card.goal.empty { opacity: .3; }
.s-top { display: flex; align-items: center; } .s-name b { display: block; font-size: 15px; line-height: 1.1; font-family: var(--serif); } .s-gives, .s-again { font-size: 13.3333px; } .s-again b { font-size: 15px; line-height: 1.1; font-family: var(--serif); }
.t-row.cost { gap: 3px; justify-content: flex-start; align-items: normal; font-weight: 900; font-size: 14px; } .t-row.cost .t-token { background: #f3ecff; border-radius: 8px; padding: 0 5px; border: 2px solid #4a2f5a33; }
.t-token.worth { white-space: nowrap; margin-left: auto; background: var(--sun); border-radius: 10px; padding: 0 8px; border: 2px solid var(--ink); font-weight: 900; font-size: 14px; } .goal.skill .t-token.worth { background: #bfeaff; }
.t-table { width: 100%; border-collapse: collapse; background: #fff; border: 3px solid var(--ink); border-radius: 14px; overflow: hidden; } .t-table td, .t-table th { padding: 4px 8px; text-align: left; font-weight: 800; }
.t-title.won { font-size: 34px; text-align: center; } .t-text.why { text-align: center; font-weight: 800; }
.t-rank { display: flex; align-items: center; gap: 10px; background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 8px 12px; font-weight: 900; } .t-rank.win { background: var(--sun); } .t-rank b { flex: 1; font-size: 20px; } .t-rank em { font-style: normal; font-size: 28px; font-family: var(--serif); }
@media (min-width: 700px) { .rivals:is(.n6, .n7) { gap: 4px; } .rivals:is(.n6, .n7) .t-seat { flex-basis: 0; font-size: 12px; padding: 4px 1px; } }
/* a phone: the dice and Finish afternoon are on the screen with a full Home, too (they were under its edge) */
@media (max-width: 500px) {
  .t-pip { font-size: 11.5px; } .t-meter { min-height: 44px; gap: 1px; padding: 3px 5px; }
  .t-zone.babies { gap: 6px; } .babies.n4 .t-card.baby { width: 81px; } .babies.n5 .t-card.baby { width: 64px; } .babies.n5 .t-card.baby .s-art svg { height: 54px; }
  .babies:is(.n6, .n7, .n8, .n9, .n10, .n11, .n12) .t-card.baby { width: 53px; font-size: 12px; } .babies:is(.n6, .n7, .n8, .n9, .n10, .n11, .n12) .t-card.baby .s-art svg { height: 44px; } .babies:is(.n5, .n6, .n7, .n8, .n9, .n10, .n11, .n12) .t-card.down::after { font-size: 10.5px; top: 18px; }
  .t-zone[data-zone=dice] { gap: 6px; } .t-die.solid { width: 68px; height: 82px; font-size: 12px; } .t-die.solid > svg { height: 65px; }
  .t-scroll.panel .t-row { gap: 8px; flex-wrap: nowrap; } .t-scroll.panel .t-row .t-button { font-size: 17px; padding: 0 14px; white-space: nowrap; }
}
/* the pop-ups */
.t-shade { background: #4a2f5aaa; align-items: flex-end; }
.t-sheet { width: min(720px, 100%); background: var(--cream); border: 4px solid var(--ink); border-bottom: 0; border-radius: 24px 24px 0 0; padding: 14px 14px max(14px, env(safe-area-inset-bottom)); gap: 10px; }
.t-sheet .t-title, .t-page h3 { font-size: 26px; } .t-text.line { background: #fff; border: 3px solid var(--ink); border-radius: 14px; padding: 6px 10px; font-weight: 700; font-size: 16px; line-height: 1.3; } .t-text.line b { font-family: var(--serif); }
.t-page p, .t-page li { font-size: 17px; line-height: 1.4; font-weight: 600; } .t-page ul { margin: 4px 0; padding-left: 22px; }
.t-toast { background: var(--sun); border: 3px solid var(--ink); padding: 8px 16px; border-radius: 20px; font-weight: 900; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.stack .t-button { min-height: 62px; } .chip { min-height: 52px; font-size: 17px; }
@media (min-width: 700px) { .t-shade { align-items: center; } .t-sheet { border-radius: 24px; border-bottom: 4px solid var(--ink); } }
`;

;
/* ==== games/omg-babies/table.js ==== */
/* =====================================================================
   OMG Babies!: its table, laid out from the engine's parts (engine/scene.js). What stands where on the table, in the main menu and in
   the pop-ups; how a baby, a die and a Goal look; and what a touch on each does. The sizes and colours are in theme.js.
   ===================================================================== */
const OmgBabiesTable = (() => {
  const D = GAME_DATA, R = D.rules, E = Engine, F = D.faces, face = id => F.find(f => f.id === id);
  const PHASE = { morning: '🌅 Morning', afternoon: '☀️ Afternoon', night: '🌙 Night', over: 'Game over' };

  // ---------------- drawings: a cartoon baby, different for every baby card ----------------
  const SKIN = ['#f9d3b4', '#f2c19a', '#d9a07a', '#b97f5a', '#8a5a3c', '#fbe0c8'], HAIR = ['#6a3f1e', '#2b1d12', '#e0a838', '#b9501e', '#3a3a3a', '#f0c870'], SUIT = ['#ff8fb8', '#8ad4f0', '#ffd23f', '#8fe3c0', '#cdb4f0', '#ffb08a'];
  function baby(id) {
    const sk = SKIN[id % 6], hr = HAIR[(id * 5 + 1) % 6], su = SUIT[(id * 7 + 2) % 6], style = id % 4, eyes = id % 3;
    const tuft = [`<path d="M40 22Q50 6 60 22Q50 14 40 22Z" fill="${hr}"/>`, `<path d="M32 28Q50 4 68 28Q50 18 32 28Z" fill="${hr}"/>`, `<circle cx="50" cy="16" r="8" fill="${hr}"/><circle cx="40" cy="20" r="6" fill="${hr}"/><circle cx="60" cy="20" r="6" fill="${hr}"/>`, ''][style];
    const eye = [`<circle cx="38" cy="48" r="4.5" fill="#2b1d12"/><circle cx="62" cy="48" r="4.5" fill="#2b1d12"/><circle cx="39.5" cy="46.5" r="1.5" fill="#fff"/><circle cx="63.5" cy="46.5" r="1.5" fill="#fff"/>`, `<path d="M32 48Q38 42 44 48M56 48Q62 42 68 48" fill="none" stroke="#2b1d12" stroke-width="3.5" stroke-linecap="round"/>`, `<circle cx="38" cy="48" r="5.5" fill="#fff" stroke="#2b1d12" stroke-width="2.5"/><circle cx="62" cy="48" r="5.5" fill="#fff" stroke="#2b1d12" stroke-width="2.5"/><circle cx="39" cy="48.5" r="2.6" fill="#2b1d12"/><circle cx="61" cy="48.5" r="2.6" fill="#2b1d12"/>`][eyes];
    const mouth = id % 5 === 0 ? `<ellipse cx="50" cy="66" rx="6" ry="7" fill="#c0455a" stroke="#4a2f5a" stroke-width="2"/>` : `<path d="M42 64Q50 72 58 64" fill="none" stroke="#4a2f5a" stroke-width="3" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 100Q22 80 50 80Q78 80 78 100Z" fill="${su}" stroke="#4a2f5a" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="48" r="30" fill="${sk}" stroke="#4a2f5a" stroke-width="3"/><circle cx="20" cy="50" r="6" fill="${sk}" stroke="#4a2f5a" stroke-width="3"/><circle cx="80" cy="50" r="6" fill="${sk}" stroke="#4a2f5a" stroke-width="3"/>${tuft}${eye}<circle cx="30" cy="58" r="5" fill="#ff9aa8" opacity=".55"/><circle cx="70" cy="58" r="5" fill="#ff9aa8" opacity=".55"/>${mouth}</svg>`;
  }

  const mix = c => '#' + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(c.slice(i, i + 2), 16)) * .5).toString(16).padStart(2, '0')).join('');
  const FACES = F.map(f => ({ icon: f.icon, fill: mix(f.color), size: .95 }));
  // ---------------- the pieces: which are in which zone, and how each looks ----------------
  const babyId = b => `baby-${b.id + 1}#1`, goalId = gi => `goal-${gi + 1}#1`, dieId = i => 'die#' + (i + 1);
  const act = a => ({ move: 'act', args: { a } }), did = (t, ...types) => !!t.just && types.includes(t.just.args.a.type);
  const pieces = {
    baby(p, t) { const side = down => t.card({ art: t.art('baby', p.n - 1), name: D.babyNames[p.n - 1] }, { look: 'baby', down }); return t.sides(side(false), side(true), { up: p.up, look: 'babe' + (did(t, 'newBaby') && p.last ? ' new' : ''), label: D.babyNames[p.n - 1] + (p.up ? '' : ', at daycare') }); },
    die: (p, t) => t.die({ sides: 6, solid: true, value: p.f, faces: FACES, text: p.wild === undefined ? F[p.f - 1].name : p.wild ? `= ${face(p.wild).name}` : '= nothing', look: p.fixed ? 'fixed' : p.wild === undefined ? '' : 'wild', still: !!p.fixed, fling: t.picks('reroll').includes(p.index) ? { commit: 'reroll' } : undefined }),
    goal(p, t) {
      const g = D.goals[p.n - 1], skill = g.type === 'Skill', armed = t.armed('tap:' + p.id), q = t.view.g.players[t.me], stars = armed ? (E.payment(q.dice, E.goalCost(g)) || []).filter(i => F[q.dice[i].f - 1].id === 'P').length : 0;
      return t.card({ top: [t.row(Object.entries(E.goalCost(g)).map(([k, n]) => t.token(n + face(k).icon)), 'cost'), t.token(skill ? 'Skill' : `+${g.joy} Joy`, 'worth')], name: `**${g.name}**`, gives: skill ? `forever +1 ${face(g.gives).name}` : null, again: armed ? `**Tap again to buy**${stars ? ` (uses ${stars} ⭐)` : ''}` : null }, { look: 'goal' + (skill ? ' skill' : ''), why: 'You cannot pay for that' });
    },
    empty: (p, t) => t.card({}, { look: 'goal', empty: true }),
  };
  function zones(v, t) {
    const s = v.g, p = s.players[t.me], wild = t.rolling || s.phase !== 'afternoon' ? {} : Object.fromEntries(E.wilds(p, p.dice, E.lastDay(s)).map(x => [x.i, x.as]));          // (what each Play die counts as right now)
    return {
      home: { items: p.babies.map((b, i) => ({ id: babyId(b), up: b.up, last: i === p.babies.length - 1 })) },
      dice: { items: p.dice.map((d, i) => ({ id: dieId(i), f: d.f, fixed: d.fixed, wild: wild[i] })) },
      goals: { items: s.goalRow.map((gi, k) => (gi === null || gi === undefined ? 'empty-' + k : goalId(gi))) },
    };
  }
  // what a touch does: the legal moves on the table, and the two that take the pieces you picked
  const TAP = { newBaby: 'new-baby', deepClean: 'deep-clean', toAfternoon: 'afternoon', finish: 'finish', next: 'next' };
  const ui = (m, t) => { const a = m.args.a; return a.type === 'buy' ? { tap: goalId(t.view.g.goalRow[a.slot]), confirm: true } : TAP[a.type] ? { tap: TAP[a.type] } : null; };
  function moves(t) {
    const s = t.view.g, p = s.players[t.me], all = () => [...p.dice.keys()].filter(k => !p.dice[k].fixed);
    if (s.phase === 'morning' && t.v.daycare) return [Object.assign(act({ type: 'daycare', babies: [] }), { ui: { id: 'daycare', select: p.babies.map(babyId), values: [...p.babies.keys()], arg: 'a.babies' } })];
    if (s.phase === 'afternoon') return [Object.assign(act({ type: 'reroll', dice: [] }), { ui: { id: 'reroll', select: all().map(dieId), values: all(), arg: 'a.dice' } })];
    return [];
  }

  // ---------------- the table ----------------
  const several = t => (t.mine || []).length > 1;          // (several people at this iPad: the screen is whose turn it is, and calls everybody by name)
  const recapping = t => !!t.sheet && t.sheet.name === 'recap';          // (the last recap is read first: its button shows the winner, and the party waits for it)
  const counted = l => { const n = {}; for (const k of l) n[k] = (n[k] || 0) + 1; return Object.entries(n).map(([k, c]) => (k === 'null' ? `${c} × nothing` : `${c} × ${face(k).icon} ${face(k).name}`)).join(', '); };          // [L, L, D] -> 2 × 💡 Learn, 1 × 🧷 Diaper
  const signed = n => (n < 0 ? '−' + -n : n > 0 ? '+' + n : '0'), many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
  function home(t, s, p) {
    const n = E.home(p).length;
    return t.panel([
      t.zone('home', { look: 'babies n' + p.babies.length, empty: t.text('No babies yet.', 'say') }),
      t.row([t.meter({ label: `Poop (−1 Joy per ${R.nightJoyPerPoops})`, icon: '💩', n: p.poop, max: 24, none: 'none!' }), t.meter({ label: `Energy ${p.energy}`, icon: '⚡', n: p.energy, of: R.energyMax, max: R.energyMax })], 'meters'),
      p.skills.length ? t.text('Skills: ' + [...new Set(p.skills)].map(k => `${face(k).icon} +${p.skills.filter(q => q === k).length} ${face(k).name}`).join(' · '), 'say') : null,
    ], { look: 'home', title: (several(t) ? p.name + '\u2019s' : 'Your') + ' Home ', note: `${n === 1 ? '1 baby' : n + ' babies'} at home${p.babies.length - n ? ` · ${p.babies.length - n} at daycare` : ''}` });
  }
  const tile = (t, text, note, o) => t.button(text, Object.assign({ note, look: 'tile' }, o));
  function morning(t, s, p) {
    const e = p.energy, n = t.picks('daycare').length;
    if (t.v.daycare) return [t.text(`Daycare: tap the babies to send to daycare (face down) or bring home (face up). **${n}** picked.`, 'say'), t.row([t.button(`Do it (${R.daycareCost}⚡)`, { look: 'mint', commit: 'daycare' }), t.button('Cancel', { set: { daycare: false } })])];
    return [t.text(e ? `Morning: spend Energy, or go straight to the afternoon. (You have ${e}⚡.)` : 'Morning: no Energy to spend, so on to the afternoon. (😴 dice give ⚡.)', 'say'), t.grid([
      tile(t, '👶 New Baby', `${R.newBabyCost}⚡ · ${E.diceCount(p) >= R.maxDice ? `no more dice: ${R.maxDice} is the most` : 'one more die a day'} (${s.babyDeck.length} left)`, { tap: 'new-baby' }),
      tile(t, '🏠 Daycare', `${R.daycareCost}⚡ · babies there: no dice, no mess`, { set: { daycare: true }, off: !(e >= R.daycareCost && p.babies.length) }),
      tile(t, '🧹 Deep Clean', `${R.deepCleanCost}⚡ · lose all Poop, Energy and Joy (your best stays)`, { tap: 'deep-clean' }),
      tile(t, '☀️ To the afternoon', `roll ${E.diceCount(p)} dice${p.skills.length ? ' + ' + p.skills.length + ' skill' : ''}`, { tap: 'afternoon', look: 'tile sun' }),
    ], 'tiles')];
  }
  function afternoon(t, s, p) {
    const u = E.bestUse(p, p.dice, E.lastDay(s)), n = E.home(p).length, held = t.picks('reroll').length;
    return [t.text((p.energy >= R.rerollCost ? `Afternoon: tap dice, then fling them to reroll (${R.rerollCost}⚡).` : 'Afternoon: no Energy to reroll.') + (!t.rolling && p.dice.some(d => F[d.f - 1].id === 'P') ? ' ⭐ is wild: it counts as what you see under it, or fills in when you buy a Goal.' : ' Spend dice on Goals, then finish.'), 'say'),
      t.zone('dice', { empty: t.text('No dice left.', 'say') }),
      t.row([t.button(`Reroll ${held || ''} (${R.rerollCost}⚡)`, { look: 'sun', commit: 'reroll', off: p.energy < R.rerollCost }), t.button('Finish afternoon ▸', { look: 'mint', tap: 'finish' })]),
      t.text(t.rolling ? 'Rolling…\n\u00a0' : E.lastDay(s) ? `If you finish now: ${n ? `**+${u.joy} Joy**` : 'no Joy (you need a baby at home)'}\nThe last day: only Joy counts now, so your ⭐ go to Joy.` : `If you finish now: ${n ? `**+${u.joy} Joy**` : 'no Joy (you need a baby at home)'} · 🧷 −${u.poop} poop · 😴 +${u.energy}⚡\nThen night: ${signed(-Math.min(p.joy + u.joy, Math.floor((p.poop - u.poop) / R.nightJoyPerPoops)))} Joy, +${n} 💩, ${signed(-Math.min(n, p.energy + u.energy))}⚡`, 'say'),
      t.title('Goals to buy', 'small'), t.zone('goals')];
  }
  function night(t, s) {
    const m = s.summary, b = m.before, d = m.dice || {}, n = m.night || {}, a = m.after || {}, mid = m.mid, did = mid && ['joy', 'poop', 'energy'].map(k => signed(mid[k] - b[k]));
    return [t.table([{ head: true, cells: ['', 'Joy', 'Poop', 'Energy'] }, mid ? ['This morning', b.joy, b.poop, b.energy] : null, mid && did.some(x => x !== '0') ? ['What you did', ...did] : null, m.notes.length ? { wide: m.notes.join(' · ') } : null,
      ['Afternoon dice', signed(d.joy || 0), signed(-d.poop || 0), signed(d.energy || 0)], d.wild && d.wild.length ? { wide: `Your ⭐ counted as ${counted(d.wild)}` } : null, [n.dirty === undefined ? 'Night' : `Night with ${n.dirty} 💩`, signed(n.joy || 0), signed(n.poop || 0), signed(n.energy || 0)],
      { head: true, cells: ['Now', a.joy, a.poop, a.energy] }].filter(Boolean), { cols: 4 }), t.button('Next ▸', { look: 'go', tap: 'next' })];
  }
  function final(t, s) {
    const who = i => (i === t.me && !several(t) ? 'You' : s.players[i].name), win = s.winners, order = s.players.map((p, i) => i).sort((a, b) => s.players[b].peak - s.players[a].peak);
    return [t.col([t.title(`🏆 ${win.map(who).join(' and ')} ${win.length > 1 ? 'tie' : who(win[0]) === 'You' ? 'win' : 'wins'}!`, 'won'), t.text('The most Joy at any point wins.', 'why'),
      order.map(i => t.rank(who(i), `${many(s.players[i].babies.length, 'baby', 'babies')} · ${many(s.players[i].goals.length, 'goal', 'goals')}`, s.players[i].peak, { win: win.includes(i) }))], 'final'),
      t.row([t.button('Play again', { look: 'go', go: start(t) }), t.button('Menu', { do: 'home' })], 'ends')];
  }
  function screen(t) {
    const s = t.view.g, p = s.players[t.me], over = s.phase === 'over', at = Math.min(s.round, s.cfg.rounds);
    return t.screen([
      t.bar([t.menuButton('menu'), t.title(`Round ${at} of ${s.cfg.rounds}`, { note: PHASE[s.phase], look: 'round' }), t.score(p.joy, `best ${p.peak}`)]),
      t.row(s.players.map((q, i) => (i === t.me ? null : t.seat(q.name, [`${q.joy} Joy · best ${q.peak}`, `👶${E.home(q).length} 💩${q.poop} ⚡${q.energy}`], Object.assign({ turn: !over && s.turn === i }, t.opponent(i) ? { open: 'rival', arg: i } : {})))), 'rivals n' + (s.n - 1)),
      home(t, s, p),
      t.scroll(over && recapping(t) ? t.text('The last day is over.', 'say') : over ? final(t, s) : s.turn !== t.me ? t.text(`**${s.players[s.turn].name}** is taking their turn: ${PHASE[s.phase]}.`, 'say') : { morning, afternoon, night }[s.phase](t, s, p), 'panel'),
    ], { whole: .7, grow: 1.4 });
  }

  // ---------------- the main menu ----------------
  const settings = t => { const c = E.cleanSettings(t.keep('settings', {})); return Object.assign(c, { people: t.who === 'here' ? Math.max(2, c.people) : 1 }); };
  // the engine's seats: you, then the computer parents with their names (a friend online can take one over)
  function playersFor(c) {
    return Array.from({ length: c.bots + 1 }, (_, i) => (i < c.people ? { kind: 'human', name: c.people === 1 ? 'You' : 'Player ' + (i + 1) } : { kind: 'bot', level: c.level, name: D.names[(i - 1) % D.names.length] }));
  }
  // a new game, one question after the other (Patrick, January 1, 2027; until then all of it stood on the main menu)
  function setUp(t, c) {
    const change = x => ({ run: () => t.save('settings', E.cleanSettings(Object.assign({}, c, x))) }), bots = c.bots + 1 - c.people, most = Math.min(D.limits.people[1], c.bots + 1), rounds = [...new Set([3, 5, 7, 9, 11, c.rounds])].sort((a, b) => a - b);
    return t.paged([t.head('New game'), t.setUp({
      who: { note: { online: 'Each on your own device. You send a link, and friends take the computer’s places.' } },
      asks: [
        { ask: 'How many players?', kids: [
          t.pick(c.bots, [1, 3, 5, 7].map(n => [n, String(n + 1)]), bots => change({ bots }), { name: 'n' }),
          t.who === 'here' && most > 2 ? t.part2('How many of them are people?', t.pick(c.people, Array.from({ length: most - 1 }, (_, i) => [i + 2, String(i + 2)]), people => change({ people }), { name: 'people' })) : null,
        ] },
        bots > 0 && !(t.who === 'online' && bots === 1) ? { ask: bots === 1 ? 'The computer parent' : `The ${bots} computer parents`, kids: t.levelPick(c.level, level => change({ level })) } : null,
      ],
      more: { now: [c.rounds + ' rounds'], asks: [{ ask: 'How many rounds?', kids: t.pick(c.rounds, rounds.map(n => [n, String(n)]), rounds => change({ rounds })) }] },
      play: start(t), word: 'Start the day!', look: 'go',
    })], 'custom');
  }
  const start = (t, o) => { const c = Object.assign(settings(t), o); return { players: playersFor(c), options: { settings: c } }; };
  function front(t) {
    const c = settings(t), kept = t.savedGame(), going = !!kept && !kept.over;
    if (t.v.page === 'custom') return setUp(t, c);
    return t.screen([
      t.library('back'), t.title('OMG**Babies!**', 'logo'), t.text('Take care of babies. Roll the dice. Clean up the poop. Collect the most Joy!', 'tagline'),
      t.box([0, 7, 14].map((id, k) => t.art('baby', id, { look: 'bb', style: { left: [6, 36, 66][k] + '%', top: [18, 4, 22][k] + '%', 'animation-delay': k * .4 + 's' } })).concat(t.text('💩 ⭐ 🧸', 'toys')), 'crib'),
      t.col([
        going ? t.button('Continue', { look: 'go', do: 'continue' }) : null,
        t.button('New game', { look: going ? '' : 'go', set: { page: 'custom' } }),
        t.row([t.button('How to play', { look: 'sky', open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two'),
      ], 'stack'),
      t.credits(),
    ], { look: 'menu', whole: true, grow: 1.4 });
  }

  // ---------------- the pop-ups ----------------
  const sheets = {
    how: t => ({ kids: [how(t, `You take care of babies. The player with the most **Joy at any point** wins. Play ${settings(t).rounds} rounds; each turn has a Morning, an Afternoon and a Night. Everyone starts with a baby and ${R.startPoop} 💩; the first player has ${R.startEnergy}⚡, the next ${R.startEnergy + 1}⚡, everyone after that ${R.startEnergyCap}⚡.
- **Morning** (each costs ${R.newBabyCost}⚡): draw a **New Baby**; send babies to **Daycare** (face down: they are not in your Home) or bring them back; or **Deep Clean** (lose all Poop, Joy and Energy).
- **Afternoon**: roll ${R.baseDice} dice plus 1 for each baby at home (at most ${R.maxDice}). Reroll any dice for ${R.rerollCost}⚡. 💡 Learn, 👟 Move, 💬 Social, 🧷 Diaper (removes up to ${R.diaperRemoves} Poop each), 😴 Rest (+${R.restGives}⚡ each), ⭐ Play (wild).
- **Play dice ⭐**: you never have to choose. Buy a Goal and they fill in for dice you are missing. When you finish, each one left counts as whatever pays best: Joy, Diapers or Rest, and on the last day always Joy. Under each ⭐ you see what it counts as right now.
- **Joy** (you need a baby at home): matching Learn, Move or Social dice: 2 of a kind 1 Joy, 3 → 2, 4 → 4, 5 → 6 … 10 → 15.
- **Goals**: spend dice to buy a Memory (gain its Joy) or a Skill (a permanent extra die face). When the Goals run out, the Memories that were bought are shuffled and come back; you keep their Joy.
- **Night**: −1 Joy per ${R.nightJoyPerPoops} Poop, then +1 Poop and −1⚡ for each baby at home.`), t.button('Got it', { look: 'go', close: true })] }),
    recap: (t, list) => ({ title: several(t) && t.view.g.phase !== 'over' ? `${t.view.g.players[t.me].name}, while you slept…` : 'While you slept…', kids: list.map(r => t.text(`**${r.name}: ${r.joy2} Joy** (${signed(r.joy)} today, best ${r.peak})${r.notes ? '\n' + r.notes : ''}`, 'line')).concat(t.button(t.view.g.phase === 'over' ? 'See the winner' : 'My turn!', { look: 'go', close: true })) }),
  };
  // (how it is played, in pictures; more: every rule in words)
  function how(t, more) {
    const die = (id, o) => t.chit(face(id).icon, Object.assign({ shape: 'die', c: face(id).color }, o)), baby = (i, o) => t.chit('', Object.assign({ shape: 'tile', c: '#fff', kids: t.art('baby', [i]) }, o)), pill = (w, c = '#fff') => t.chit(w, { shape: 'pill', c });
    return t.howTo({ goal: 'Take care of babies. The most Joy at any point of the game wins.', steps: [
      { pic: [pill(`−${R.newBabyCost} ⚡`), '→', baby(0), 'or', t.bunch(['🏫'], 'Daycare')], title: 'Morning', text: 'Spend Energy: draw a new baby, or send babies to Daycare.' },
      { pic: [die('L'), die('M'), die('S'), '+', t.bunch([baby(7), '→', die('P')], '1 more each')], title: 'Afternoon: roll', text: `${R.baseDice} dice, and 1 more for each baby at home. Reroll any for ${R.rerollCost} ⚡.` },
      { pic: [die('L'), die('L'), die('L'), die('L'), '→', pill('+4 Joy', '#ffd23f')], title: 'Match dice for Joy', text: 'The same Learn, Move or Social dice. Two give 1 Joy, three give 2, four give 4.' },
      { pic: [die('M'), die('M'), '→', t.chit('🎞️', { c: '#fff', note: 'Memory' }), 'or', t.chit('🎓', { c: '#fff', note: 'Skill' })], title: 'Or buy a Goal', text: 'A Memory gives Joy. A Skill adds to your dice for good.' },
      { pic: [t.bunch([die('D')], `−${R.diaperRemoves} 💩`), t.bunch([die('R')], `+${R.restGives} ⚡`), t.bunch([die('P')], 'any')], title: 'The other dice', text: 'Diapers clean up. Rest gives Energy. Play counts as whatever you need.' },
      { pic: [baby(14), '→', pill('+1 💩'), pill('−1 ⚡')], title: 'Night', text: `For each baby at home. And every ${R.nightJoyPerPoops} Poop cost you 1 Joy, so clean up first.` },
    ], more });
  }
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the babies', { look: 'go', close: true })]);

  const seen = {};          // the recaps already shown at this screen (a recap is shown when it comes round to your turn)
  return {
    who: { bot: true, here: true, online: true, was: t => ((t.keep('settings', {}) || {}).people > 1 ? 'here' : 'bot') },
    versus: { now: true, start: t => start(t, { people: 1 }) },          // (Play online: a friend takes a seat, in the game as it is set up)
    rivals: { look: 'own' },          // (the card about a computer parent looks like the game's other pop-ups)
    css: typeof OmgBabiesTheme === 'string' ? OmgBabiesTheme : '', art: { baby }, pieces, zones, ui, moves, screen, front, sheets, menu,
    vars: { daycare: false, page: 'home' }, camera: { places: { home: { x: 0, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page || 'home' : null) }, carry: [['look-settings', 'omgbabies-settings']],
    errors: { energy: 'Not enough Energy', cost: 'You cannot pay for that', deck: 'No more babies', '*': 'Not allowed' },
    roll: { ms: 0, when: m => ['toAfternoon', 'reroll'].includes(m.args.a.type), throws: (t, m) => ({ keys: m.args.a.type === 'reroll' ? m.args.a.dice.map(dieId) : undefined }) },
    after(t, m, was) {
      const a = m.args.a; t.v.daycare = false;
      if (a.type === 'deepClean') t.toast('All clean (and tired)');
      if (a.type === 'buy') t.toast('Got it: ' + D.goals[was.g.goalRow[a.slot]].name);
      if (a.type === 'next' && t.view.recap.length) t.open('recap', t.view.recap);
    },
    // a move from elsewhere (Undo, a friend online, a reload): when it made it your turn, what happened since your last one, once
    fresh(t) {
      const g = t.view.g, key = t.me + ':' + g.round + ':' + g.turn; t.v.daycare = false;
      if (g.phase === 'morning' && g.turn === t.me && t.view.recap.length && !seen[key] && g.players.some((p, i) => p.human && i !== t.me)) { seen[key] = 1; t.open('recap', t.view.recap); }
    },
    won: t => { const s = t.view.g, W = s.winners || []; return s.phase !== 'over' || recapping(t) ? null : { key: 'over', lost: !W.some(i => i === t.me || (several(t) && t.mine.includes(i))), words: W.length > 1 ? 'A tie for the win!' : several(t) ? s.players[W[0]].name + ' wins!' : 'You win!', note: 'The most Joy of all!' }; },
    tips: false, settings: [],
    resets: [{ id: 'game' }, { id: 'choices', note: 'The players, level and rounds on the main menu', keys: ['look-settings'] }],
  };
})();

;
/* ==== games/omg-babies/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Beating the game is a win on the middle level; the best level is platinum (until January 1, 2027 it was the gold one, so its id says nothing). Why the others: NOTES.md.
(() => {
  const A = TL.achievements, N = TL.rivals, me = (s, x) => s.g.players[x.seat];
  A.define('omg-babies', [
    { id: 'win', tier: 'gold', title: 'Home in one piece', text: `Win a game against the computer on ${N.orHarder('skilled')}.`, end: true, when: (s, x) => x.over && A.beat('skilled', x), before: store => +store.get('medal:hard') > 0 },
    { id: 'hard', tier: 'platinum', title: 'Parent of the year', text: `Win a game against the computer on ${N.name('master')}.`, end: true, when: (s, x) => x.over && A.beatHard(x) },
    { id: 'joy-30', tier: 'platinum', title: 'Bundle of joy', text: 'Reach 30 Joy.', when: (s, x) => me(s, x).peak >= 30 },
    { id: 'two-babies', tier: 'platinum', title: 'Two is plenty', text: `Win on ${N.orHarder('skilled')} with no more than two babies.`, end: true, when: (s, x) => x.over && me(s, x).babies.length <= 2 && A.beat('skilled', x) },
  ]);
})();

;
/* ==== games/omg-babies/game.js ==== */
/* =====================================================================
   OMG Babies! on the engine (TL.defineGame). The rules and the computer parents are the original game's own scripts,
   unchanged (rules.js is its Engine, bots.js its Bots), so every game comes out exactly as it did; the screens are
   laid out on the engine's table (table.js).
   The state is { g, recap }: g is the original game's state as it always was, recap what the computer parents did while you
   slept (the original screen's recap). One seat, yours. The computer parents play their whole turns inside your Next, as
   the original screen did.
   ===================================================================== */
const OmgBabiesGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, R = D.rules, ME = 0;

  // Each person's recap: what everyone else did since their own last turn (s.recaps[seat]). With one person it is the
  // original screen's recap: the computer parents' turns after your Night.
  const people = g => g.players.map((p, i) => (p.human ? i : -1)).filter(i => i >= 0);
  const line = (q, before, sum) => ({ name: q.name, joy: q.joy - before, joy2: q.joy, peak: q.peak, notes: sum.notes.concat(sum.dice && sum.dice.joy ? `Dice +${sum.dice.joy}` : [], sum.night && sum.night.joy ? `Night −${-sum.night.joy} (${sum.night.dirty} 💩)` : []).join(' · ') });
  const tell = (s, entry, but) => { for (const i of people(s.g)) if (i !== but) (s.recaps[i] = s.recaps[i] || []).push(entry); };
  // the computer parents take their turns at once, exactly as the original screen ran them, until it is a person's turn
  function bots(s) {
    const g = s.g;
    while (g.phase !== 'over' && !g.players[g.turn].human) {
      const q = g.players[g.turn], seat = g.turn, before = g.summary.before.joy;
      if (g.phase === 'morning') B.turn(g, seat); else if (g.phase === 'afternoon') B.afternoon(g, seat);          // (a seat handed back to the computer in the middle of a turn finishes it)
      tell(s, line(q, before, g.summary));
      E.apply(g, { type: 'next', seat });
    }
  }
  // Next (after your night): your turn is told to the other people at the table, then the computer parents play
  function next(s, seat) {
    const g = s.g, q = g.players[seat], before = g.summary && g.summary.before ? g.summary.before.joy : q.joy, sum = g.summary;
    const r = E.apply(g, { type: 'next', seat }); if (!r.ok) return r.error;
    s.recaps[seat] = []; tell(s, line(q, before, sum), seat);
    bots(s);
  }
  function act(s, a, seat) {
    if (!a || typeof a.type !== 'string') return 'no action';
    if (a.type === 'next') return next(s, seat);
    const r = E.apply(s.g, Object.assign({}, a, { seat }));
    if (!r.ok) return r.error;
  }
  // a computer parent's seat handed to a person online (they keep the seat's babies, Joy and everything), or back to the computer
  function handOver(s, seat, person, name, by) {
    const g = s.g, p = g.players[seat]; if (!p || g.phase === 'over') return 'no such seat';
    if (person) { if (p.human) return 'a person plays that seat'; if (by) for (const q of g.players) if (q.human && q.name === 'You') q.name = by; p.human = true; p.computerName = p.name; p.name = String(name || p.name).slice(0, 24); s.recaps[seat] = []; }
    else { if (!p.human || p.computerName === undefined) return 'that seat was never the computer\'s'; p.human = false; p.name = p.computerName; delete p.computerName; delete s.recaps[seat]; bots(s); }
  }

  // what you could do now (for the tests, the random player and the engine's checks): the original screen's taps
  function candidates(s) {
    const g = s.g, p = g.players[g.turn], out = [], A = a => out.push({ move: 'act', args: { a } });
    if (g.phase === 'morning') {
      A({ type: 'newBaby' }); A({ type: 'deepClean' }); A({ type: 'toAfternoon' });
      p.babies.forEach((b, i) => A({ type: 'daycare', babies: [i] }));
      if (p.babies.length > 1) A({ type: 'daycare', babies: p.babies.map((b, i) => i) });
    } else if (g.phase === 'afternoon') {
      const free = p.dice.map((d, i) => (d.fixed ? -1 : i)).filter(i => i >= 0);
      free.forEach(i => A({ type: 'reroll', dice: [i] })); if (free.length > 1) A({ type: 'reroll', dice: free });
      g.goalRow.forEach((gi, slot) => { if (gi != null) A({ type: 'buy', slot }); });
      A({ type: 'finish' });
    } else if (g.phase === 'night') A({ type: 'next' });
    return out;
  }
  const label = a => ({ newBaby: 'New Baby', daycare: 'Daycare', deepClean: 'Deep Clean', toAfternoon: 'To the afternoon', reroll: 'Reroll', buy: 'Buy a goal', finish: 'Finish afternoon', next: 'Next' }[a.type] || a.type);

  return TL.defineGame({
    id: 'omg-babies', version: 1,
    title: D.title, tagline: 'Take care of babies. Roll the dice. Clean up the poop. Collect the most Joy!',
    credits: 'A game by Emily & Patrick Blim-Hockberger',
    seats: { min: 1, max: D.limits.bots[1] + 1 },          // you and the computer parents; a friend online can take a computer parent's seat (handOver)
    components: OmgBabiesPieces.components, faces: OmgBabiesPieces.faces, layout: OmgBabiesPieces.layout,
    theme: 'felt',
    // the table, the main menu and the pop-ups, laid out from the engine's parts (table.js, theme.js)
    table: OmgBabiesTable,
    ...Engine.Rivals.game,
    help: [
      'You take care of babies. The player with the most Joy at any point wins. Each turn has a Morning, an Afternoon and a Night.',
      'Morning (each costs ' + R.newBabyCost + '⚡): draw a New Baby; send babies to Daycare (face down: they are not in your Home) or bring them back; or Deep Clean (lose all Poop, Joy and Energy).',
      'Afternoon: roll ' + R.baseDice + ' dice plus 1 for each baby at home (at most ' + R.maxDice + '). Reroll any dice for ' + R.rerollCost + '⚡. Learn, Move, Social, Diaper (removes up to ' + R.diaperRemoves + ' Poop each), Rest (+' + R.restGives + '⚡ each), Play (wild). You never have to choose for a Play die: when you buy a Goal it fills in for a die you are missing, and when you finish, each one left counts as whatever pays best (on the last day always Joy). Under it you see what it counts as right now.',
      'Joy (you need a baby at home): matching Learn, Move or Social dice: 2 of a kind 1 Joy, 3 → 2, 4 → 4, 5 → 6 … 10 → 15. Goals: spend dice to buy a Memory (gain its Joy) or a Skill (a permanent extra die face). When the Goals run out, the Memories that were bought are shuffled and come back; you keep their Joy.',
      'Night: −1 Joy per ' + R.nightJoyPerPoops + ' Poop, then +1 Poop and −1⚡ for each baby at home.',
    ].join('\n\n'),
    // options.settings: the main menu's own (the number of computer parents, their level, the rounds), as the original game took them
    // players: the engine's list (you, then the computer parents); the people in it are the original game's humans
    setup: o => {
      const list = o.players || [{ kind: 'human' }], humans = list.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0);
      const s = { g: E.newGame({ seed: o.seed, settings: (o.options && o.options.settings) || {}, humans: humans.length ? humans : [ME] }), recaps: {} };
      s.g.players.forEach((p, i) => { if (p.human && (i !== ME || humans.length > 1) && list[i] && list[i].name) p.name = list[i].name; });
      for (const i of people(s.g)) s.recaps[i] = [];
      bots(s); return s;
    },
    handOver,
    hidden: false,          // everything is public: no pass-the-iPad screen between people at one iPad, whose turn it is is on their Home
    active: s => (s.g.phase === 'over' ? [] : [s.g.turn]),
    isOver: s => s.g.phase === 'over',
    result: s => (s.g.phase === 'over' ? { winners: s.g.winners.slice(), scores: s.g.players.map(p => p.peak) } : null),
    resultText: s => ({ title: s.g.winners.some(i => s.g.players[i].name === 'You') ? 'You win!' : s.g.players[s.g.winners[0]].name + ' wins', lines: s.g.players.map(p => p.name + ': ' + p.peak + ' Joy at best') }),
    // the toy box: rubber, beads and bubbles, round, small and a little silly
    soundBook: ({ noise, wood, at }) => ({
      baby: { level: 1.5, v: [{ w: 'triangle', f: [560, 1240], d: .11, g: .42, a: .02 }, noise(.1, .16, { bp: [1500, 3000], q: 2, a: .02 })].concat(at(.13, [{ w: 'triangle', f: [1180, 520], d: .17, g: .4, a: .015 }, noise(.15, .13, { bp: [2800, 1200], q: 2, a: .02 })])), cents: 200, db: 1, room: 'cue' },
      rattle: { level: 1.02, v: [0, .055, .1, .17, .215, .27, .34, .385].flatMap((t, i) => at(t, [noise(.032, i % 2 ? .55 : .8, { bp: i % 2 ? 4200 : 3300, q: 1.4, a: .004 }), noise(.02, .2, { bp: 1300, q: 1.5 })])), cents: 100, db: 1 },
      joy: { level: 1.15, v: [0, .075, .135].flatMap((t, i) => at(t, [{ w: 'sine', f: [[430, 980], [560, 1290], [500, 1130]][i], d: .06, g: .6, a: .004 }, noise(.006, .25, { hp: 2500, at: .045 })])), cents: 180, db: 1, room: 'cue' },
      diaper: { level: 0.99, v: Array.from({ length: 15 }, (_, i) => i * .021 + i * i * .0006).flatMap((t, i) => at(t, [{ w: 'sawtooth', f: [210 - i * 5, 130 - i * 3], d: .024, g: .5 - i * .02, a: .002, lp: 1300 }, noise(.018, .34 - i * .015, { bp: 760, q: 1 })])), cents: 200, db: 1 },
      night: { level: 2.08, v: [noise(.5, .34, { bp: [2300, 700], q: .7, a: .18 })].concat(at(.5, [noise(.008, .6, { hp: 1800 })].concat(wood(1500, .025, .3)))), cents: 40, db: 1, room: 'cue' },
    }),
    soundFor(before, after, mv, seat) {
      const a = mv.args.a, D = a.type === 'finish' && after.g.summary && after.g.summary.dice || {};
      if (a.type === 'finish') { const won = Math.min(4, D.joy || 0); return Array.from({ length: won }, (_, i) => ({ name: 'joy', after: 160 + i * 140 })).concat(D.poop ? [{ name: 'diaper', after: won ? 260 + won * 140 : 60 }] : won ? [] : ['piece']); }
      return { newBaby: 'baby', daycare: 'flip', deepClean: ['draw', { name: 'good', after: 200 }], toAfternoon: 'rattle', reroll: 'rattle', buy: 'good', next: 'night' }[a.type] || null;
    },
    moves: { act: (s, m, c) => act(s, m.a, c.seat) },
    candidates: s => candidates(s),
    viewFor: (s, seat) => ({ g: s.g, recap: (s.recaps || {})[seat] || [], say: { morning: 'Morning', afternoon: 'Afternoon', night: 'Night', over: 'Game over' }[s.g.phase] }),
    banner: v => v.say,
    describe: m => label((m.args && m.args.a) || {}),
    // what Undo may not take back: a roll, a baby drawn, a new Goal turned up
    undoStops: TL.changed(s => [s.g.rng, s.g.babyDeck.length, s.g.goalDeck.length]),
  });
})();

;
