/* =====================================================================
   TL MATCH: several games or hands in a row.  No DOM.  A match is a plain object kept beside the games (saved with
   TL.store, or inside a game's state for hand-by-hand games such as rummy).
     const m = TL.match.create({ seats: 4, games: 6 })           a fixed number of games, running scores
     TL.match.create({ seats: 2, bestOf: 5 })                    first to win most of 5
     TL.match.create({ seats: 3, games: 3, multipliers: [1, 2, 3] })   a circuit: later races count more
     TL.match.record(m, { scores: { 0: 12, 1: 7 } })  or  record(m, { winner: 1 })
     TL.match.standings(m)   [{ seat, total, wins, place }]     TL.match.over(m)     TL.match.winner(m)
     TL.match.nextOrder(m, { lastFirst: true })   turn order for the next game by standings (last place first)
     TL.match.handicap(m, o.amount)   { seat: n } for the last game's winner (Flip Wizard)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  function create(o = {}) { return { seats: o.seats || 2, games: o.games || null, bestOf: o.bestOf || null, multipliers: o.multipliers || null, played: [], totals: {}, wins: {} }; }
  function record(m, r) {
    const k = m.played.length, mult = m.multipliers ? (m.multipliers[k] || m.multipliers[m.multipliers.length - 1]) : 1;
    m.played.push(r);
    for (let i = 0; i < m.seats; i++) { m.totals[i] = (m.totals[i] || 0) + (r.scores ? (r.scores[i] || 0) * mult : 0); m.wins[i] = m.wins[i] || 0; }
    const w = r.winner !== undefined ? [].concat(r.winner) : r.scores ? TL.scoring.winners(r.scores) : [];
    for (const x of w) m.wins[x] = (m.wins[x] || 0) + 1;
    return m;
  }
  const need = m => Math.floor(m.bestOf / 2) + 1;
  const over = m => (m.bestOf ? Object.values(m.wins).some(n => n >= need(m)) || m.played.length >= m.bestOf : m.games !== null && m.played.length >= m.games);
  function standings(m) {
    const seats = [...Array(m.seats).keys()];
    const key = m.bestOf ? [x => m.wins[x] || 0, x => m.totals[x] || 0] : [x => m.totals[x] || 0, x => m.wins[x] || 0];
    return TL.scoring.rank(seats, key).map(r => ({ seat: r.who, total: m.totals[r.who] || 0, wins: m.wins[r.who] || 0, place: r.place }));
  }
  const winner = m => (over(m) ? standings(m).filter(r => r.place === 1).map(r => r.seat) : null);
  const nextOrder = (m, o = {}) => { const st = standings(m).map(r => r.seat); return o.lastFirst ? st.reverse() : st; };
  function handicap(m, amount = 1) { const last = m.played[m.played.length - 1]; if (!last) return {}; const w = last.winner !== undefined ? [].concat(last.winner) : TL.scoring.winners(last.scores || {}); const out = {}; for (const x of w) out[x] = amount; return out; }
  TL.match = { create, record, over, standings, winner, nextOrder, handicap };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.match;
})(typeof window !== 'undefined' ? window : globalThis);
