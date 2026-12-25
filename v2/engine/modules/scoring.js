/* =====================================================================
   TL SCORING: adding up and ranking.  No DOM.
     bestN(values, n)                 the n best numbers, added
     dropLowest(values, k)            the sum without the k lowest
     sets(items, groupOf, valueOf, { bestPerSet, dropLowestSets })   score sets (Treasures of Time: best two per era, drop the lowest era)
     majorities(counts, { points })   { first: [who], second: [who] } (and points shared when given, e.g. [5, 2])
     rank(whos, keys)                 order by a chain of tiebreaks: keys = [w => score, w => -cards, …]; returns
                                      [{ who, place }] with shared places for a full tie
     winners(scores)                  the holders of the top score
     setCollection(counts, table)     points for having n of a kind from a table { 1: 1, 2: 3, 3: 6 }
   On the table: summary(s, { title, rows: [{ seat, lines: [['Sets', 6]] }], low, note })   a scoreboard for everyone
     record(s, 'Round 2', { 0: 12, 1: 7 })   totals(s)     the running scores behind the menu's Scores
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const sum = a => a.reduce((x, y) => x + y, 0);
  const bestN = (values, n) => sum(values.slice().sort((a, b) => b - a).slice(0, n));
  const dropLowest = (values, k = 1) => sum(values.slice().sort((a, b) => a - b).slice(k));
  function sets(items, groupOf, valueOf, o = {}) {
    const groups = {};
    for (const it of items) (groups[groupOf(it)] = groups[groupOf(it)] || []).push(valueOf(it));
    let perSet = Object.entries(groups).map(([g, v]) => ({ group: g, score: o.bestPerSet ? bestN(v, o.bestPerSet) : sum(v) }));
    if (o.dropLowestSets) perSet = perSet.sort((a, b) => b.score - a.score).slice(0, Math.max(0, perSet.length - o.dropLowestSets));
    return { total: sum(perSet.map(x => x.score)), sets: perSet };
  }
  function majorities(counts, o = {}) {
    const keys = Object.keys(counts).filter(k => counts[k] > 0), vals = [...new Set(keys.map(k => counts[k]))].sort((a, b) => b - a);
    const at = v => keys.filter(k => counts[k] === v).map(k => (isNaN(k) ? k : Number(k)));
    const first = vals.length ? at(vals[0]) : [], second = first.length === 1 && vals.length > 1 ? at(vals[1]) : [];
    const out = { first, second };
    if (o.points) {
      out.points = {};
      if (first.length > 1) { const p = Math.floor(((o.points[0] || 0) + (o.points[1] || 0)) / first.length); for (const w of first) out.points[w] = p; }
      else { for (const w of first) out.points[w] = o.points[0] || 0; const p2 = second.length ? Math.floor((o.points[1] || 0) / second.length) : 0; for (const w of second) out.points[w] = p2; }
    }
    return out;
  }
  function rank(whos, keys) {
    const cmp = (a, b) => { for (const k of keys) { const d = k(b) - k(a); if (d) return d; } return 0; };
    const sorted = whos.slice().sort(cmp), out = [];
    sorted.forEach((w, i) => out.push({ who: w, place: i && cmp(sorted[i - 1], w) === 0 ? out[i - 1].place : i + 1 }));
    return out;
  }
  const winners = scores => { const vals = Object.values(scores); if (!vals.length) return []; const top = Math.max(...vals); return Object.keys(scores).filter(k => scores[k] === top).map(k => (isNaN(k) ? k : Number(k))); };
  const setCollection = (counts, table) => sum(Object.values(counts).map(n => { const keys = Object.keys(table).map(Number).filter(k => k <= n); return keys.length ? table[Math.max(...keys)] : 0; }));

  // A score summary the table shows to everyone (after a round, at the end): each seat's lines and total, best first.
  //   TL.scoring.summary(s, { title: 'Round 2', rows: [{ seat: 0, lines: [['Sets', 6], ['Bonus', 2]] }, …], note, low })
  //   (a row may give name: a player who is not a seat, such as a computer opponent inside the game)
  // low: true when the smallest total is best (penalty points, cards left).
  // Totals are added up from the lines unless a row gives total. record(s, label, { seat: points }) keeps the
  // running scoreboard (s.scoreHistory) that the menu's Scores shows.
  function summary(s, o) {
    const n = ((s.summary && s.summary.n) || 0) + 1;
    const rows = (o.rows || []).map(r => ({ seat: r.seat, ...(r.name ? { name: String(r.name) } : {}), lines: (r.lines || []).map(l => [String(l[0]), Number(l[1]) || 0]), total: r.total !== undefined ? r.total : sum((r.lines || []).map(l => Number(l[1]) || 0)) }));
    rows.sort((a, b) => (o.low ? a.total - b.total : b.total - a.total) || (a.seat | 0) - (b.seat | 0));
    s.summary = { n, title: o.title || 'Scores', rows, note: o.note || '' };
    return n;
  }
  function record(s, label, scores) { (s.scoreHistory || (s.scoreHistory = [])).push({ label: String(label), scores: Object.assign({}, scores) }); return s.scoreHistory; }
  const totals = s => { const t = {}; for (const r of s.scoreHistory || []) for (const [k, v] of Object.entries(r.scores)) t[k] = (t[k] || 0) + v; return t; };

  TL.scoring = { summary, record, totals, sum, bestN, dropLowest, sets, majorities, rank, winners, setCollection };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.scoring;
})(typeof window !== 'undefined' ? window : globalThis);
