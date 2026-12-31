/* =====================================================================
   Dig Dig BOOM!: the Leaderboard, told. What a round looked like after each thing that happened in it (the Board's own log), and
   the words for a thing on it. Nothing here draws: table.js does.
   ===================================================================== */
const DigDigBoomShow = (() => {
  'use strict';
  const D = DDB, RN = D.run;
  const nth = i => ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'][i] || (i + 1) + 'th', mons = n => `${n} Monster${n === 1 ? '' : 's'}`, gems = n => `${n} gem${n === 1 ? '' : 's'}`;
  const best = (bd, p) => (Board.marker(bd, p.id, 'best') || { n: 0 }).n, spot = (bd, p) => (Board.marker(bd, p.id, 'best') || { rank: 99 }).rank;
  // the Digs that have ended this round: a piece whose Dig is over stays on the board (a gem or a starburst), so nobody vanishes
  const ended = run => { const out = {}; for (const e of run.board.log || []) if (e.r === run.round && (e.k === 'bank' || e.k === 'boom')) out[e.id] = e; return out; };
  // one round played back: k of its events have been shown. hist: a round looked back at; without it, the end is the board as it stands
  function round(run, r, k, hist) {
    const log = run.board.log || [], events = log.filter(e => e.r === r), from = Object.fromEntries(run.board.players.map(p => [p.id, 0]));
    for (const e of log) if (e.r < r && e.k === 'bank') from[e.id] = Math.max(from[e.id] || 0, e.n);
    return { round: r, events, from, k: k === undefined ? events.length : Math.min(k, events.length), hist: !!hist };
  }
  // where everyone stands after those events
  function after(run, an) {
    const bd = run.board, ps = bd.players, top0 = bd.crownStart, top = Object.fromEntries(ps.map(p => [p.id, an.from[p.id] || 0])), pos = {}, at = { 0: ps.map(p => p.id) }, over = {};
    const put = (id, n) => { for (const q of Object.keys(at)) at[q] = at[q].filter(x => x !== id); (at[n] || (at[n] = [])).push(id); };
    let high = top0, holder = null; for (const p of ps) if (top[p.id] > high) { high = top[p.id]; holder = p.id; }          // (who held the Crown before the round)
    for (const e of an.events.slice(0, an.k)) {
      if (e.k === 'move') { pos[e.id] = e.n; put(e.id, e.n); continue; }
      over[e.id] = e; if (e.k === 'bank') { if (e.n > top[e.id]) top[e.id] = e.n; if (e.crown) holder = e.id; }
    }
    if (an.k >= an.events.length && !an.hist) { for (const p of ps) top[p.id] = best(bd, p); holder = Board.holder(bd); }
    return { best: top, pos, at, holder, ended: over };
  }
  // the board to draw: who holds the Crown, how far it is out, every chip (best Dig) and every piece (this round)
  function board(run, m, an) {
    const bd = run.board, ps = bd.players, rs = an && an.events.length ? after(run, an) : null, top = p => (rs ? rs.best[p.id] : best(bd, p)), over = rs ? rs.ended : ended(run);
    const free = rs ? Math.max(bd.crownStart, ...ps.map(p => rs.best[p.id])) : Board.tracker(bd), holder = rs ? rs.holder : Board.holder(bd);
    let live;
    if (rs) live = ps.map(p => { const n = rs.pos[p.id] || 0; return { p, n, rank: rs.at[n].indexOf(p.id) + 1 }; });
    else {
      live = ps.map(p => { const r = m ? m.runs[p.id] : p.id === run.me ? run : null; if (!r || r.phase !== 'dig' || !r.dig || r.dig.over) return null; const q = Board.marker(bd, p.id, 'pledge'); return { p, n: q ? q.n : 0, rank: q ? q.rank : 1 + ps.indexOf(p) }; }).filter(Boolean);
      for (const p of ps) if (over[p.id] && !live.some(x => x.p === p)) live.push({ p, n: over[p.id].n, rank: 100 + ps.indexOf(p) });
    }
    const rank = p => { const q = Board.marker(bd, p.id, 'best'); return q ? q.rank : 0; };
    return { players: ps, over, free, holder, live, top, crownAt: bd.crownStart + 1, max: Math.max(RN.boardNumbers, free + 1, ...ps.map(p => top(p) + 1), ...live.map(x => x.n + 1)), stack: ps.slice().reverse().sort((a, b) => rank(b) - rank(a)) };          // (in a stack the better spot lies on top; before anyone has banked, you do)
  }
  // what one event was
  function says(run, e) {
    const you = e.id === run.me, who = you ? 'You' : run.board.players.find(p => p.id === e.id).name;
    if (e.k === 'move') return `${who} ${you ? 'reach' : 'reaches'} ${e.n}.`;
    if (e.k === 'boom') return `${who} went BOOM${e.n ? ` at ${e.n}` : ''}.`;
    if (e.final) return `${who} ${you ? 'win' : 'wins'}.`;
    return `${who} banked at ${e.n} with ${gems(e.gems || 0)}${e.crown ? ' and took the Crown' : ''}${you && e.newBest ? '. New Best!' : '.'}`;
  }
  // a tap on a chip (a best Dig) or a piece (this round): what it is
  function explain(run, m, an, what, pid) {
    const bd = run.board, ps = bd.players, rs = an && an.events.length ? after(run, an) : null, over = rs ? rs.ended : ended(run), me = p => p.id === run.me, nm = p => (me(p) ? 'You' : p.name), is = p => (me(p) ? 'are' : 'is'), top = p => (rs ? rs.best[p.id] : best(bd, p)), p = ps.find(x => x.id === pid);
    if (what === 'chip') {          // tied players share a place, and the one who got there first has the better spot
      const b = top(p), title = `**${nm(p)}'s best Dig**\n`; if (!b) return `${title}${nm(p)} ${me(p) ? 'have' : 'has'} not banked yet, so ${me(p) ? 'your' : 'their'} best is 0.`;
      const above = ps.filter(q => top(q) > b).length, tied = ps.filter(q => top(q) === b).sort((x, y) => spot(bd, x) - spot(bd, y));
      return title + (tied.length === 1 ? `${nm(p)} ${is(p)} in ${nth(above)} place with ${mons(b)} banked.` : `${tied.map(nm).join(' and ')} are tied for ${nth(above)} place with ${mons(b)} banked. ${nm(tied[0])} got there first, so ${me(tied[0]) ? 'you hold' : 'they hold'} the better spot.`);
    }
    const e = over[pid];
    if (e && e.k === 'boom') return `**${nm(p)} went BOOM**\nThe Dig ended on Monster ${e.n} and earned nothing.`;
    if (e) return `**${nm(p)} ${e.final ? 'finished ahead' : 'banked'}**\n${nm(p)} ${e.final ? 'ended the last round with' : 'banked after surviving'} ${mons(e.n)}${e.final ? '' : `, with ${gems(e.gems || 0)}`}.${e.crown ? ' That took the Crown.' : ''}`;
    const r = m ? m.runs[p.id] : me(p) ? run : null, d = r && r.dig, n = rs ? rs.pos[p.id] || 0 : d ? Math.max(d.monstersDug, d.survived) : 0;
    return `**${nm(p)}**\n${nm(p)} ${is(p)} on Monster ${n} this round and ${me(p) ? 'have' : 'has'} not banked yet.`;
  }
  return { nth, mons, gems, ended, round, after, board, says, explain };
})();
if (typeof window !== 'undefined') window.DigDigBoomShow = DigDigBoomShow;
