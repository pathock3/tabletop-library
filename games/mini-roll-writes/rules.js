/* Mini Roll & Writes: the rules. It started as the original game's script and is this game's own file now, so change it here. */
// The rules of the five games, as pure functions over a JSON-able state. No DOM, no hidden information leaks except through `viewFor`.
const Engine = (() => {
  const D = GAME_DATA, G = D.games, other = x => 1 - x;
  // ---- who the computer wizards are (engine/modules/rivals.js; D.campaign, D.people). How far somebody is, as everybody at the table can see it
  const far = (s, i) => (s.kind === 'darts' || s.kind === 'lie' ? s.score[i] : s.kind === 'tp' ? s.flipped[other(i)].filter(x => x).length : s.kind === 'ship' ? s.dead[other(i)].filter(x => x).length : svReward(s.players[i])), FULL = { darts: 10, lie: 15, tp: 4, ship: 2, survivor: 3 };
  const Rivals = TL.rivals.make({
    campaign: D.campaign, people: D.people, dials: D.dials, beginner: D.beginner, skills: [{ name: 'Cleverness', of: d => d.sharp / 2 }],
    // what they have a word for: a good dart, every third target, a number found, a liar caught, and how a journey ended
    moment(before, after, i) {
      const a = before.g, b = after.g, l = b.last; if (!a || a.kind !== b.kind || a.gameNo !== b.gameNo) return null;
      if (b.kind === 'survivor') return a.turn !== i || (b.turn === i && b.phase !== 'gameover') ? null : b.players[i].out ? 'lose' : far(b, i) >= 1 ? 'score' : null;
      if (b.kind === 'lie') return b.phase !== 'result' || a.phase === 'result' || !l || !l.accused || !l.lied ? null : l.seat === i ? 'lose' : 'score';
      const n = far(b, i) - far(a, i); return n > 0 && (b.kind === 'ship' || (b.kind === 'darts' ? n >= 5 : far(b, i) % 3 === 0)) ? 'score' : null;
    },
    standing(v, i) { const s = v.g, all = (s.players || [0, 1]).map((_, k) => k).filter(k => k !== i && (!s.players || s.phase === 'gameover' || k < s.turn)); return !all.length || (s.players && s.phase !== 'gameover' && i >= s.turn) ? 0 : (far(s, i) - Math.max(...all.map(k => far(s, k)))) / FULL[s.kind]; },
  });
  const wizards = kind => D.campaign.find(l => l.id === kind).who;          // (who the computers are in each game)
  const rnd = s => { let t = (s.rng = (s.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const roll = (s, n) => 1 + Math.floor(rnd(s) * n);
  const rollOff = (s, n) => { let a, b; do { a = roll(s, n); b = roll(s, n); } while (a === b); return [a, b]; };      // who is ahead: a roll each, higher wins, ties are rolled again
  const needWins = s => Math.ceil(s.opts.match / 2);

  // ---------------------------------------------------------------- creating a game
  function newGame(kind, o) {
    o = o || {};
    const s = { kind, opts: Object.assign({}, o), vs: o.vs === 'pass' ? 'pass' : 'cpu', level: Rivals.level(o.level), rng: o.seed != null ? o.seed | 0 : (Date.now() % 2147483647), phase: 'play', winner: null, wins: [0, 0], gameNo: 1, turn: 0 };
    const c = G[kind]; if (!c) throw new Error('unknown game ' + kind);
    if (kind === 'darts') { s.opts.rounds = o.rounds || c.rounds; s.opts.goal = o.goal || 0; s.opts.match = o.match || c.match; const r = rollOff(s, c.die); s.rollOff = r; s.adv = r[0] > r[1] ? 0 : 1; startDarts(s); }
    else if (kind === 'ship') { s.opts.match = o.match || c.match; const r = rollOff(s, c.range); s.rollOff = r; s.first = r[0] > r[1] ? 0 : 1; startShip(s); }
    else if (kind === 'lie') { s.opts.goal = o.goal || c.goal; s.hist = []; const r = rollOff(s, c.die); s.rollOff = r; s.turn = r[0] > r[1] ? 0 : 1; s.score = lieStart(s.turn); s.phase = 'roll'; }
    else if (kind === 'tp') { s.flipped = [Array(c.cards.length).fill(false), Array(c.cards.length).fill(false)]; const r = rollOff(s, c.die); s.rollOff = r; s.turn = r[0] > r[1] ? 0 : 1; s.phase = 'roll'; s.dice = null; s.left = 0; s.last = null; }
    else if (kind === 'survivor') startSurvivor(s);
    return s;
  }

  // ---------------------------------------------------------------- Wizard Darts
  function darts_order(s) { const [a, b] = s.score; return a === b ? [other(s.adv), s.adv] : (a < b ? [1, 0] : [0, 1]); }          // the lower score goes second; a tie: the one with the advantage goes second
  function startDarts(s) { s.score = [0, 0]; s.round = 1; s.pad = []; s.order = darts_order(s); s.idx = 0; s.turn = s.order[0]; s.phase = 'declare'; s.n = null; s.last = null; }
  function dartsApply(s, a) {
    const c = G.darts;
    if (a.t === 'declare') { if (s.phase !== 'declare') return 'not now'; if (!(a.n >= c.wall[0] && a.n <= c.wall[1]) || a.n !== Math.floor(a.n)) return 'pick a difficulty from 1 to 10'; s.n = a.n; s.phase = 'throw'; return null; }
    if (a.t === 'throw') {
      if (s.phase !== 'throw') return 'not now'; const r = roll(s, c.die), hit = r >= s.n, pts = hit ? s.n : 0, who = s.turn;
      s.score[who] += pts; (s.pad[s.round - 1] = s.pad[s.round - 1] || [null, null])[who] = pts; s.last = { seat: who, n: s.n, roll: r, hit, pts, round: s.round };
      if (s.idx === 0) { s.idx = 1; s.turn = s.order[1]; s.phase = 'declare'; s.n = null; return null; }
      // the round is over
      const [x, y] = s.score, goal = s.opts.goal; let done;
      if (goal) done = (x >= goal || y >= goal) && x !== y; else done = s.round >= s.opts.rounds && x !== y;
      if (done) { s.winner = x > y ? 0 : 1; s.wins[s.winner]++; s.phase = s.wins[s.winner] >= needWins(s) ? 'matchover' : 'gameover'; return null; }
      s.round++; s.order = darts_order(s); s.idx = 0; s.turn = s.order[0]; s.phase = 'declare'; s.n = null; return null;
    }
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; s.gameNo++; s.adv = other(s.winner); s.winner = null; startDarts(s); return null; }
    return 'unknown action';
  }

  // ---------------------------------------------------------------- Target Practice
  const tpIndex = sum => G.tp.cards.findIndex(c => c.indexOf(sum) >= 0);
  const tpLeft = (s, seat) => s.flipped[seat].filter(f => !f).length;
  const tpRerolls = s => (tpLeft(s, 0) === 1 || tpLeft(s, 1) === 1) ? G.tp.finalRerolls : G.tp.rerolls;
  const tpHitIndex = s => { if (!s.dice) return -1; const i = tpIndex(s.dice[0] + s.dice[1]); return i >= 0 && !s.flipped[other(s.turn)][i] ? i : -1; };
  function tpEnd(s) { if (tpLeft(s, other(s.turn)) === 0) { s.winner = s.turn; s.wins[s.turn]++; s.phase = 'gameover'; return; } s.turn = other(s.turn); s.phase = 'roll'; s.dice = null; s.left = 0; }
  function tpTake(s) { const i = tpHitIndex(s), foe = other(s.turn); s.flipped[foe][i] = true; s.last = { seat: s.turn, dice: s.dice.slice(), sum: s.dice[0] + s.dice[1], hit: i, rerolled: s.rerolled | 0 }; tpEnd(s); }
  function tpApply(s, a) {
    const c = G.tp;
    if (a.t === 'roll') { if (s.phase !== 'roll') return 'not now'; s.dice = [roll(s, c.die), roll(s, c.die)]; s.left = tpRerolls(s); s.rerolled = 0; s.phase = 'decide'; s.last = null; return null; }
    if (a.t === 'take') { if (s.phase !== 'decide') return 'not now'; if (tpHitIndex(s) < 0) return 'that total hits nothing'; tpTake(s); return null; }
    if (a.t === 'reroll') {
      if (s.phase !== 'decide') return 'not now'; if (s.left <= 0) return 'no more re-rolls this turn';
      const keep = (a.keep || []).filter((k, i, arr) => (k === 0 || k === 1) && arr.indexOf(k) === i); if (keep.length > c.keepMax) return 'keep at most one die';
      for (let i = 0; i < 2; i++) if (keep.indexOf(i) < 0) s.dice[i] = roll(s, c.die);
      s.left--; s.rerolled++;
      if (s.left === 0) { if (tpHitIndex(s) >= 0) tpTake(s); else { s.last = { seat: s.turn, dice: s.dice.slice(), sum: s.dice[0] + s.dice[1], hit: -1, rerolled: s.rerolled }; tpEnd(s); } }
      return null;
    }
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; const loser = other(s.winner); s.flipped = [Array(c.cards.length).fill(false), Array(c.cards.length).fill(false)]; s.winner = null; s.turn = loser; s.phase = 'roll'; s.dice = null; s.last = null; s.gameNo++; return null; }
    return 'unknown action';
  }

  // ---------------------------------------------------------------- Where's the Lie?
  const lieStart = first => (first === 0 ? [0, G.lie.secondStart] : [G.lie.secondStart, 0]);          // going first helps, so the second starts with points
  function lieApply(s, a) {
    const c = G.lie, me = s.turn, foe = other(me);
    if (a.t === 'roll') { if (s.phase !== 'roll') return 'not now'; s.secret = roll(s, c.die); s.claim = null; s.last = null; s.phase = 'claim'; return null; }
    if (a.t === 'claim') { if (s.phase !== 'claim') return 'not now'; if (!(a.n >= 1 && a.n <= c.die) || a.n !== Math.floor(a.n)) return 'say a number from 1 to 10'; s.claim = a.n; s.phase = 'accuse'; return null; }
    if (a.t === 'accuse') {
      if (s.phase !== 'accuse') return 'not now'; const lied = s.claim !== s.secret; s.hist.push({ claim: s.claim, lied, accused: !!a.yes, by: foe });
      if (a.yes) {
        if (lied) { const size = Math.abs(s.claim - s.secret); s.score[foe] += size; s.last = { seat: me, claim: s.claim, secret: s.secret, accused: true, lied: true, gain: { seat: foe, pts: size }, next: foe }; }
        else { s.score[me] += s.claim; s.last = { seat: me, claim: s.claim, secret: s.secret, accused: true, lied: false, gain: { seat: me, pts: s.claim }, next: me }; }
        s.phase = 'result'; return null;
      }
      if (!lied) { s.score[me] += s.claim; s.last = { seat: me, claim: s.claim, secret: s.secret, accused: false, lied: false, gain: { seat: me, pts: s.claim }, next: foe }; s.phase = 'result'; return null; }
      s.phase = 'brag'; return null;
    }
    if (a.t === 'brag') {
      if (s.phase !== 'brag') return 'not now'; const pts = s.claim + (a.yes ? c.bonus : 0); s.score[me] += pts;
      s.last = { seat: me, claim: s.claim, secret: a.yes ? s.secret : null, accused: false, lied: true, revealed: !!a.yes, gain: { seat: me, pts }, next: foe }; s.phase = 'result'; return null;
    }
    if (a.t === 'continue') {
      if (s.phase !== 'result') return 'not now'; const w = s.score.findIndex(x => x >= s.opts.goal);
      if (w >= 0) { s.winner = w; s.wins[w]++; s.phase = 'gameover'; return null; }
      s.turn = s.last.next; s.phase = 'roll'; s.secret = null; s.claim = null; return null;
    }
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; const loser = other(s.winner); s.score = lieStart(loser); s.winner = null; s.turn = loser; s.phase = 'roll'; s.secret = null; s.claim = null; s.last = null; s.hist = []; s.gameNo++; return null; }
    return 'unknown action';
  }

  // ---------------------------------------------------------------- Wizard Battleship
  function startShip(s) { s.targets = [null, null]; s.dead = [[false, false], [false, false]]; s.log = []; s.phase = 'setup'; s.turn = s.first; s.dice = null; s.winner = null; }
  const shipLive = (s, seat) => s.targets[seat].filter((t, i) => !s.dead[seat][i]);
  function shipApply(s, a) {
    const c = G.ship;
    if (a.t === 'setup') {
      if (s.phase !== 'setup') return 'not now'; const seat = a.seat, nums = (a.nums || []).slice(); if (s.targets[seat]) return 'already hidden';
      if (nums.length !== c.targets || nums.some(n => !(n >= 1 && n <= c.range) || n !== Math.floor(n)) || new Set(nums).size !== nums.length) return 'pick two different numbers from 1 to 20';
      s.targets[seat] = nums.sort((x, y) => x - y); if (s.targets[0] && s.targets[1]) { s.phase = 'choose'; s.turn = s.first; } return null;
    }
    const me = s.turn, foe = other(me);
    if (a.t === 'radar') { if (s.phase !== 'choose') return 'not now'; s.dice = [roll(s, c.range), roll(s, c.range)]; s.phase = 'radarpick'; return null; }
    if (a.t === 'radarpick') {
      if (s.phase !== 'radarpick') return 'not now'; if (a.pick !== 0 && a.pick !== 1) return 'pick one of the dice'; const centre = s.dice[a.pick], w = a.wide ? c.wide : c.narrow;
      const yes = shipLive(s, foe).some(t => Math.abs(t - centre) <= w); s.log.push({ k: 'radar', seat: me, dice: s.dice.slice(), pick: a.pick, c: centre, w, yes }); s.dice = null; s.turn = foe; s.phase = 'choose'; return null;
    }
    if (a.t === 'attack') {
      if (s.phase !== 'choose') return 'not now'; if (!(a.n >= 1 && a.n <= c.range) || a.n !== Math.floor(a.n)) return 'say a number from 1 to 20';
      const ti = s.targets[foe].findIndex((t, i) => t === a.n && !s.dead[foe][i]), hit = ti >= 0; if (hit) s.dead[foe][ti] = true;
      s.log.push({ k: 'attack', seat: me, n: a.n, hit });
      if (s.dead[foe].every(Boolean)) { s.winner = me; s.wins[me]++; s.phase = s.wins[me] >= needWins(s) ? 'matchover' : 'gameover'; return null; }
      s.turn = foe; return null;
    }
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; s.gameNo++; s.first = other(s.winner); startShip(s); return null; }
    return 'unknown action';
  }

  // ---------------------------------------------------------------- Survivor Dice Game: three contestants, one after another, each for themselves
  function startSurvivor(s) { s.players = Array.from({ length: G.survivor.players }, () => ({ flames: 0, rolls: 0, out: false })); s.turn = 0; s.phase = 'roll'; s.dice = null; s.last = null; }
  const face = v => G.survivor.faces[v - 1], svLive = s => (s.dice || Array(G.survivor.dice).fill(0)).map((v, i) => (v && face(v) === 'skull' ? -1 : i)).filter(i => i >= 0);          // the dice that can be rolled
  const svReward = p => (p.out ? -1 : G.survivor.rewards.reduce((best, r, i) => (p.flames >= r[0] ? i : best), -1));          // which advantage a contestant has (-1: none)
  function svEnd(s, dice) { const p = s.players[s.turn]; s.last = { seat: s.turn, dice, flames: p.flames, out: p.out, reward: svReward(p), played: p.rolls > 0 }; s.dice = null; if (s.turn === s.players.length - 1) s.phase = 'gameover'; else s.turn++; }
  function survivorApply(s, a) {
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; s.gameNo++; startSurvivor(s); return null; }
    if (s.phase !== 'roll') return 'not now'; const p = s.players[s.turn];
    if (a.t === 'stop') { svEnd(s, s.dice); return null; }
    if (a.t !== 'roll') return 'unknown action';
    const live = svLive(s), dice = s.dice ? s.dice.slice() : Array(G.survivor.dice).fill(0);
    for (const i of live) { dice[i] = roll(s, G.survivor.faces.length); if (face(dice[i]) === 'flame') p.flames++; }
    p.rolls++; s.dice = dice; s.last = null;
    if (!svLive(s).length) { p.out = true; svEnd(s, dice); }
    return null;
  }

  // ---------------------------------------------------------------- the common door
  function apply(s, a) {
    const f = { darts: dartsApply, tp: tpApply, lie: lieApply, ship: shipApply, survivor: survivorApply }[s.kind];
    if (s.phase === 'matchover') return { ok: false, error: 'the match is over' };
    const err = f(s, a || {}); return err ? { ok: false, error: err } : { ok: true };
  }
  // who has to act now (a seat, or null), and what the screen needs: `seats` for setup phases where both hide numbers
  function pending(s) {
    if (s.phase === 'gameover' || s.phase === 'matchover') return null;
    if (s.kind === 'darts') return { seat: s.turn };
    if (s.kind === 'tp' || s.kind === 'survivor') return { seat: s.turn };
    if (s.kind === 'ship') return s.phase === 'setup' ? { seat: (s.hid || s.targets)[0] ? 1 : 0 } : { seat: s.turn };
    if (s.kind === 'lie') return { seat: s.phase === 'accuse' ? other(s.turn) : s.turn };
    return null;
  }
  // a copy of the state with what `seat` may not see taken out (the other wizard's targets, a die nobody has revealed)
  function viewFor(s, seat) {
    const v = JSON.parse(JSON.stringify(s)); delete v.rng;
    if (v.kind === 'ship') { const foe = other(seat); v.hid = s.targets.map(Boolean); v.targets = v.targets.map((t, i) => i === seat ? t : null); v.dead = v.dead; if (v.phase === 'gameover' || v.phase === 'matchover') v.targets = s.targets.slice(); }
    if (v.kind === 'lie') { if (seat !== s.turn && v.phase !== 'gameover') v.secret = null; if (v.last && v.last.secret != null && !(v.last.accused || v.last.revealed)) v.last.secret = null; }
    return v;
  }
  // you have won a game against the computer. The Survivor Dice Game names no winner: there it is a better advantage than each of the others
  const beatComputer = s => s.vs === 'cpu' && (s.phase === 'gameover' || s.phase === 'matchover') && (s.kind === 'survivor' ? s.players.slice(1).every(p => svReward(p) < svReward(s.players[0])) : s.winner === 0);
  const finished = s => s.phase === 'matchover' || (s.phase === 'gameover' && s.kind !== 'darts' && s.kind !== 'ship');          // (nothing comes after this but another game; a match may go on)
  // (the Survivor Dice Game: the best advantage, or nobody when nobody has one)
  const winners = s => { if (s.kind !== 'survivor') return s.winner === null ? [] : [s.winner]; const all = s.players.map(svReward), top = Math.max(...all); return top < 0 ? [] : all.map((r, i) => (r === top ? i : -1)).filter(i => i >= 0); };
  return { Rivals, newGame, apply, pending, viewFor, other, rnd, roll, tpIndex, tpLeft, tpRerolls, tpHitIndex, shipLive, needWins, seats: kind => (G[kind] && G[kind].players) || 2, face, svLive, svReward, beatComputer, wizards, finished, winners };
})();
