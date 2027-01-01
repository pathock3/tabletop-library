/* =====================================================================
   Blockzilla: the computer players. Every piece ends up on the board, so a computer imagines how the empty spaces might be filled, many times over, and
   sees which space decided the most: the one that did it the most good to have, and the most harm to lose. All five levels are this one player (engine/modules/rivals.js);
   their dials are the `ai` of the campaign's opponents in data.js: how many endings it imagines (`times`), how often it only minds its own biggest block and never looks at
   yours (`own`, 0 to 1), and how often it puts a piece just anywhere (`wander`, 0 to 1). With only a few spaces left every one of them looks properly.
   ===================================================================== */
const BlockBots = (() => {
  const E = BlockRules, D = GAME_DATA, Rivals = TL.rivals.make({ campaign: D.campaign, old: D.oldLevels, beginner: D.beginner,
    // what the monsters react to and how they look: everybody's biggest block, all of it on the board. Two blocks that become one are worth a word (data.js, talk), and the first time it reaches three, not every piece
    points: (v, seat) => E.sizes(v, seat)[0] || 0, moment: (a, b, seat) => { const top = v => E.sizes(v, seat)[0] || 0, n = top(b), more = n - top(a); return a.game === b.game && (more >= D.talk || (more > 0 && n === 3)) ? 'score' : null; },
    standing: (v, seat) => { const top = i => E.sizes(v, i)[0] || 0; return 2 * (top(seat) - Math.max(...Array.from({ length: v.seats }, (_, i) => (i === seat ? 0 : top(i))))) / E.pieces(v.cfg, v.seats); },
    // the bars: how many endings it imagines (one is none, the last monster's number is full), and how seldom it forgets to look at your blocks
    skills: [{ name: 'Planning', of: d => Math.log(d.times) / Math.log(D.campaign[D.campaign.length - 1].ai.times) }, { name: 'Attention', of: d => 1 - (d.own || 0) - (d.wander || 0) }] });
  function think(s, seat, moves, random, times) {
    const G = E.gridOf(s), cells = G.cells(), at = new Map(cells.map((c, i) => [c, i])), N = cells.length, near = cells.map(c => G.neighbours(c).map(x => at.get(x)));
    const own = cells.map(c => (s.on[c] === undefined ? -1 : s.on[c])), free = own.map((o, i) => (o < 0 ? i : -1)).filter(i => i >= 0), bag = [];
    s.left.forEach((k, i) => { for (let j = 0; j < k; j++) bag.push(i); }); while (bag.length < free.length) bag.push(-1);
    const sum = [new Float64Array(N), new Float64Array(N)], num = [new Float64Array(N), new Float64Array(N)], stack = [], seen = new Int32Array(N);
    for (let k = 1; k <= times; k++) {
      random.shuffle(bag); free.forEach((c, i) => { own[c] = bag[i]; });
      const best = Array(s.seats).fill(0), second = Array(s.seats).fill(0);
      for (let c = 0; c < N; c++) {
        if (seen[c] === k || own[c] < 0) continue; const o = own[c]; let n = 0; stack.push(c); seen[c] = k;
        while (stack.length) { const x = stack.pop(); n++; for (const y of near[x]) if (seen[y] !== k && own[y] === o) { seen[y] = k; stack.push(y); } }
        if (n > best[o]) { second[o] = best[o]; best[o] = n; } else if (n > second[o]) second[o] = n;
      }
      const mark = i => best[i] + second[i] / N; let rival = 0; for (let i = 0; i < s.seats; i++) if (i !== seat) rival = Math.max(rival, mark(i));
      const v = (mark(seat) > rival ? 1 : 0) + (mark(seat) - rival) / N;
      for (const c of free) { const mine = own[c] === seat ? 1 : 0; sum[mine][c] += v; num[mine][c]++; }
    }
    let pick = null, top = -Infinity;
    for (const m of moves) { const c = at.get(m.args.cell), v = (num[1][c] ? sum[1][c] / num[1][c] : 0) - (num[0][c] ? sum[0][c] / num[0][c] : 0) + random.next() * 1e-6; if (v > top) { top = v; pick = m; } }
    return pick;
  }
  // its own block, made as big as one piece can, wherever everybody else is
  function grow(s, seat, moves, random) {
    const G = E.gridOf(s), areas = E.areas(s, seat), of = {}; areas.forEach((a, i) => a.forEach(c => { of[c] = i; })); let top = -1, L = [];
    for (const m of moves) { const near = new Set(G.neighbours(m.args.cell).map(c => of[c]).filter(i => i !== undefined)), n = [...near].reduce((k, i) => k + areas[i].length, 0); if (n > top) { top = n; L = []; } if (n === top) L.push(m); }
    return random.pick(L);
  }
  function choose(view, dials, moves, random) {
    if (view.phase !== 'play') return moves[0]; const seat = view.turn;
    if (moves.length > D.few) { if (dials.wander && random.next() < dials.wander) return random.pick(moves); if (dials.own && random.next() < dials.own) return grow(view, seat, moves, random); }
    return think(view, seat, moves, random, moves.length > D.few ? dials.times : Math.max(dials.times, 30));
  }
  return { Rivals, choose };
})();
