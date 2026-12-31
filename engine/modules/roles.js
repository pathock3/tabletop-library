/* =====================================================================
   TL ROLES: who is who: asymmetric powers and hidden roles.  No DOM.
     TL.roles.deal(s, ['king', 'assassin', 'guard', 'guard'], seats, random, { hidden: true })
     TL.roles.of(s, seat)          that seat's role (or null)
     TL.roles.reveal(s, seat)      turns it face up for everyone
     TL.roles.seats(s, role)       the seats with that role
     TL.roles.power(game, s, seat, name)   a game's own powers table, game.powers[role][name], or undefined
     TL.roles.view(s, seat)        the state as a seat sees it: other hidden roles show as '?'
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  function deal(s, list, seats, random, o = {}) {
    const pool = list.slice(); if (random) random.shuffle(pool);
    s.roles = { of: {}, hidden: !!o.hidden, shown: [] };
    for (let i = 0; i < seats; i++) s.roles.of[i] = pool[i] === undefined ? null : pool[i];
    if (o.spare) s.roles.spare = pool.slice(seats);
    return s.roles;
  }
  function assign(s, seat, role) { if (!s.roles) s.roles = { of: {}, hidden: false, shown: [] }; s.roles.of[seat] = role; }
  const of = (s, seat) => (s.roles && seat in s.roles.of ? s.roles.of[seat] : null);
  function reveal(s, seat) { if (s.roles && !s.roles.shown.includes(seat)) s.roles.shown.push(seat); }
  const seats = (s, role) => Object.keys((s.roles || {}).of || {}).map(Number).filter(k => s.roles.of[k] === role);
  const power = (game, s, seat, name) => { const r = of(s, seat), p = (game.powers || {})[r]; return p ? p[name] : undefined; };
  function view(s, seat) {
    if (!s || !s.roles || !s.roles.hidden) return s;
    const v = JSON.parse(JSON.stringify(s));
    for (const k of Object.keys(v.roles.of)) if (Number(k) !== seat && !v.roles.shown.includes(Number(k))) v.roles.of[k] = '?';
    if (v.roles.spare) v.roles.spare = v.roles.spare.map(() => '?');
    return v;
  }
  TL.roles = { deal, assign, of, reveal, seats, power, view };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.roles;
})(typeof window !== 'undefined' ? window : globalThis);
