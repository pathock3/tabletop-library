/* =====================================================================
   TL PLACES: named spaces that workers or pieces occupy, with limits; majorities for area control.  No DOM.
     TL.places.create(s, { farm: { limit: 1 }, market: { limit: 3 }, castle: { region: 'north' } })
     TL.places.put(s, 'farm', 0)            seat 0 puts a worker there (refuses when it is full, or o.once a seat is there)
     TL.places.free(s) / who(s, 'farm') / of(s, 0) / clear(s)  (everyone takes their workers back)
     TL.places.majority(s, region)          { first: [seats], second: [seats], counts } over the places in a region
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw TL.illegal(msg); };
  const P = s => s.places || (s.places = {});
  function create(s, defs) { for (const [k, d] of Object.entries(defs)) P(s)[k] = { limit: d.limit === undefined ? null : d.limit,          // null: no limit (plain JSON, so it saves)
       region: d.region || null, once: !!d.once, at: [] }; return P(s); }
  const place = (s, k) => P(s)[k] || no('there is no place ' + k);
  const who = (s, k) => place(s, k).at.slice();
  const full = (s, k) => { const p = place(s, k); return p.limit !== null && p.limit !== undefined && p.at.length >= p.limit; };
  function put(s, k, seat, o = {}) {
    const p = place(s, k);
    if (full(s, k)) no(k + ' is full');
    if ((p.once || o.once) && p.at.includes(seat)) no('you are already on ' + k);
    p.at.push(seat);
  }
  function take(s, k, seat) { const p = place(s, k), i = p.at.indexOf(seat); if (i < 0) no('you have nobody on ' + k); p.at.splice(i, 1); }
  const free = s => Object.keys(P(s)).filter(k => !full(s, k));
  const open = (s, seat) => Object.keys(P(s)).filter(k => !full(s, k) && !(P(s)[k].once && P(s)[k].at.includes(seat)));
  const of = (s, seat) => Object.keys(P(s)).flatMap(k => P(s)[k].at.filter(x => x === seat).map(() => k));
  function clear(s) { for (const p of Object.values(P(s))) p.at = []; }
  function majority(s, region) {
    const counts = {};
    for (const p of Object.values(P(s))) if (!region || p.region === region) for (const x of p.at) counts[x] = (counts[x] || 0) + 1;
    const vals = [...new Set(Object.values(counts))].sort((a, b) => b - a);
    const at = v => Object.keys(counts).filter(k => counts[k] === v).map(k => (isNaN(k) ? k : Number(k)));
    return { counts, first: vals.length ? at(vals[0]) : [], second: vals.length > 1 ? at(vals[1]) : [] };
  }

  TL.places = { create, put, take, who, full, free, open, of, clear, majority };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.places;
})(typeof window !== 'undefined' ? window : globalThis);
