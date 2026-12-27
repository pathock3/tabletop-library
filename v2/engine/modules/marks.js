/* =====================================================================
   TL MARKS: counted things that lie on a piece: damage on a creature, coins put towards a card, charges, stamina.  No DOM.
   (Coins in front of a player are modules/tokens.js; a named state with a duration, such as poison, is a status: effects.js.)
   s.marks[piece][type] = n, public to everybody who can see the piece (TL.zones.view leaves out those on a hidden one).
     TL.marks.put(s, 'whale#1', 'magic', 3, { max: 8 })     adds, up to a most -> how many went on
     TL.marks.take(s, 'whale#1', 'magic', 2)                takes off as many as there are -> how many came off
     TL.marks.count(s, piece, type)     all(s, piece) -> { damage: 40, … }     set(s, piece, type, n)
     TL.marks.clear(s, piece, type)     every mark of a type, or with no type all of them -> what was on it
   Marks stay on a piece wherever it goes: a game clears them when its rules say so (a card that leaves the row loses its coins).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw TL.illegal(msg); };
  const M = s => s.marks || (s.marks = {});

  const count = (s, piece, type) => (s.marks && s.marks[piece] && s.marks[piece][type]) || 0;
  const all = (s, piece) => Object.assign({}, (s.marks && s.marks[piece]) || {});
  function set(s, piece, type, n) {
    if (!Number.isFinite(n) || n < 0) no('a piece cannot have ' + n + ' ' + type);
    if (n) { (M(s)[piece] = M(s)[piece] || {})[type] = n; return n; }
    if (M(s)[piece]) { delete M(s)[piece][type]; if (!Object.keys(M(s)[piece]).length) delete M(s)[piece]; }
    return 0;
  }
  function put(s, piece, type, n = 1, o = {}) {
    if (!(n >= 0)) no('put a number of ' + type + ' on it');
    const was = count(s, piece, type), now = o.max === undefined ? was + n : Math.max(was, Math.min(o.max, was + n));
    set(s, piece, type, now); return now - was;
  }
  function take(s, piece, type, n = 1) { const was = count(s, piece, type), k = Math.min(n, was); set(s, piece, type, was - k); return k; }
  function clear(s, piece, type) {
    const was = type === undefined ? all(s, piece) : count(s, piece, type);
    if (type !== undefined) set(s, piece, type, 0); else if (s.marks) delete s.marks[piece];
    return was;
  }

  TL.marks = { count, all, set, put, take, clear };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.marks;
})(typeof window !== 'undefined' ? window : globalThis);
