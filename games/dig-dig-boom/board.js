/* Dig Dig BOOM!: the Leaderboard and the Crown. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   BOARD — the Leaderboard and the Crown (v2.7 Rules tab), for any number of players. No DOM, no Dig.
   Positions are Monsters survived. Under each number there are spots, best spot first. Every player has two markers: the best locked-in
   Dig (stays between rounds) and a live Pledge (this Dig only). Saying a number gets you the best open spot under it, so ties go to
   whoever said it first. The leader (highest locked-in number; ties to the better spot) holds the Crown; the Crown tracker is their number.
   ===================================================================== */
const Board = (() => {
  const RN = DDB.run;
  const maxN = 99;
  // players: [{ id, name, color }]
  function create(players, crownStart = RN.crownStart) {
    return { players: players.map(p => ({ ...p })), crownStart, spots: {}, clock: 0 };
  }
  // Round 1: every player's best marker starts on the starred space, the Crown tracker's 2 (a best of 2 or less is nothing).
  const row = (b, n) => b.spots[n] || (b.spots[n] = Array(Math.max(2, b.players.length * 2)).fill(null));
  // where a player's marker of this kind is: { n, rank (1 = best spot) } or null
  function marker(b, id, kind) {
    for (const n of Object.keys(b.spots)) { const i = b.spots[n].findIndex(s => s && s.pid === id && s.kind === kind); if (i >= 0) return { n: Number(n), rank: i + 1, t: b.spots[n][i].t }; }
    return null;
  }
  function remove(b, id, kind) {
    for (const n of Object.keys(b.spots)) { const r = b.spots[n], i = r.findIndex(s => s && s.pid === id && s.kind === kind); if (i >= 0) { r[i] = null; return; } }
  }
  function claim(b, id, kind, n) {                         // "Move your marker to the best open spot under that number."
    remove(b, id, kind);
    const r = row(b, n), i = r.findIndex(s => !s);
    r[i] = { pid: id, kind, t: ++b.clock };
    return i + 1;
  }
  // The leader: the highest locked-in best; ties go to the better spot. null while nobody has locked in a score.
  function leader(b) {
    let best = null;
    for (const p of b.players) { const m = marker(b, p.id, 'best'); if (m && m.n > b.crownStart && (!best || m.n > best.n || (m.n === best.n && m.rank < best.rank))) best = { pid: p.id, n: m.n, rank: m.rank }; }
    return best;
  }
  const tracker = b => { const l = leader(b); return l ? l.n : b.crownStart; };
  const holder = b => { const l = leader(b); return l ? l.pid : null; };
  // "When you reach it, you may pledge 1 more": the Crown's number reached, and only your current number or 1 more.
  function canPledge(b, id, survived, n) {
    const pl = marker(b, id, 'pledge');
    return survived >= tracker(b) && (n === survived || n === survived + 1) && !(pl && n <= pl.n);       // once said, a pledge can only go up
  }
  function pledge(b, id, survived, n) { if (!canPledge(b, id, survived, n)) return false; claim(b, id, 'pledge', n); return true; }
  const clearPledge = (b, id) => remove(b, id, 'pledge');
  // What happened in each round, in the order it happened (a marker moved, a Dig ended): the Leaderboard plays it back when the round is over, and the end of the game can look at any round again.
  function note(b, ev) { (b.log || (b.log = [])).push(ev); }
  // The digital board moves your live marker for you: each Monster encountered puts it on the best open spot under your new number
  // (a pledge puts it ahead of you; it stays there until you catch up).
  // Undo: put the live marker back on a lower number (or take it off the board at 0).
  function setLive(b, id, n) { if (n < 1) remove(b, id, 'pledge'); else claim(b, id, 'pledge', n); }
  function track(b, id, survived) {
    if (survived < 1) return false;
    const m = marker(b, id, 'pledge');
    if (m && m.n >= survived) return false;
    claim(b, id, 'pledge', survived); return true;
  }
  // The final round is a race. Everyone's score is the better of their locked-in best and their live marker (a player who went BOOM keeps only their best).
  // Whoever is highest (ties to the better spot, and past the Crown's starting number) is in the lead and may wait; everyone else has to keep digging.
  function finalLeader(b) {
    let lead = null;
    for (const p of b.players) {
      let m = null; for (const k of ['best', 'pledge']) { const x = marker(b, p.id, k); if (x && (!m || x.n > m.n || (x.n === m.n && x.rank < m.rank))) m = x; }
      if (m && m.n > b.crownStart && (!lead || m.n > lead.n || (m.n === lead.n && m.rank < lead.rank))) lead = { pid: p.id, n: m.n, rank: m.rank };
    }
    return lead;
  }
  // Alone at the table there is nobody to race: you are in the lead once your live number is past the Crown tracker (matching it does not count).
  function inLead(b, id) {
    if (b.players.length === 1) { const m = marker(b, id, 'pledge'); return !!m && m.n > tracker(b); }
    const l = finalLeader(b); return !!l && l.pid === id;
  }
  // The spot a player would hold if they locked in n now (their pledge's spot if it is under n, else the best open one).
  function rankIf(b, id, n) {
    const pl = marker(b, id, 'pledge'); if (pl && pl.n === n) return pl.rank;
    const r = row(b, n), i = r.findIndex(s => !s || (s.pid === id && s.kind === 'best')); return i + 1;
  }
  // Would locking in n put this player in the lead (past the Crown tracker, or level with it on a better spot)?
  function wouldLead(b, id, n) {
    const l = leader(b), cur = marker(b, id, 'best');
    if (l && l.pid === id) return n >= l.n;                   // the leader stays the leader at their own number (and above)
    if (cur && n < cur.n) return false;                       // a lower score than your best changes nothing
    if (!l) return n > b.crownStart;
    return n > l.n || (n === l.n && rankIf(b, id, n) < l.rank);
  }
  function leadN(b, id) { for (let n = 0; n <= maxN; n++) if (wouldLead(b, id, n)) return n; return maxN; }
  // Bank: your best marker moves to n if it is a new best; the Pledge marker goes. Returns { rank, tookLead, newBest }.
  function lockIn(b, id, n) {
    const before = holder(b), cur = marker(b, id, 'best'), pl = marker(b, id, 'pledge');
    let newBest = false, rank = cur ? cur.rank : null;
    if (cur && n === cur.n) {                               // locking in the number you already hold: a better spot (your pledge's, or one left open) moves the marker
      const target = rankIf(b, id, n);
      if (target < cur.rank) {
        remove(b, id, 'best');
        if (pl && pl.n === n && pl.rank === target) { row(b, n)[target - 1] = { pid: id, kind: 'best', t: pl.t }; rank = target; return { rank, tookLead: before !== id && holder(b) === id, newBest: false }; }
        rank = claim(b, id, 'best', n);
      }
      remove(b, id, 'pledge');
      return { rank, tookLead: before !== id && holder(b) === id, newBest: false };
    }
    if (!cur || n > cur.n) {
      newBest = true; remove(b, id, 'best');
      if (pl && pl.n === n) { const r = row(b, n); r[pl.rank - 1] = { pid: id, kind: 'best', t: pl.t }; rank = pl.rank; return { rank, tookLead: before !== id && holder(b) === id, newBest }; }
      rank = claim(b, id, 'best', n);
    }
    remove(b, id, 'pledge');
    return { rank, tookLead: before !== id && holder(b) === id, newBest };
  }
  return { create, setLive, marker, leader, tracker, holder, canPledge, pledge, clearPledge, note, track, wouldLead, leadN, lockIn, rankIf, finalLeader, inLead };
})();
