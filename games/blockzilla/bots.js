/* =====================================================================
   Blockzilla: the computer players. Every piece ends up on the board, so a computer imagines how the empty spaces might be filled, many times over, and
   sees which space decided the most: the one that did it the most good to have, and the most harm to lose. The levels differ in how many it imagines (`times`),
   and the campaign's opponents (data.js) also in how often they place a piece anywhere at all (`wander`, 0 to 1).
   ===================================================================== */
const BlockBots = (() => {
  const E = BlockRules, TIMES = { easy: 6, medium: 40, hard: 900 };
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
  const level = id => (view, seat, moves, random) => {
    if (view.phase !== 'play') return moves[0];
    const L = view.camp === undefined ? null : GAME_DATA.campaign[view.camp].ai, w = (L && L.wander) || 0;
    return w && random.next() < w ? moves[random.int(0, moves.length - 1)] : think(view, seat, moves, random, L ? L.times : TIMES[id]);
  };
  return { easy: level('easy'), medium: level('medium'), hard: level('hard') };
})();
