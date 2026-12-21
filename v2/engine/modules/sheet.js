/* =====================================================================
   TL SHEET: roll-and-write score sheets (SPEC 3.6).  No DOM.
   Each seat has its own copy of a sheet: sections of boxes to cross off, circle, or write a number in.
     TL.sheet.create(s, 'pad', {
       sections: [
         { id: 'red', label: 'Red', boxes: ['2','3','4',…,'12'], order: 'ltr' },   // cross left to right, skipping allowed
         { id: 'fill', label: 'Fives', boxes: 6, kind: 'number', min: 1, max: 30 }, // write numbers in any box
         { id: 'misses', label: 'Misses', boxes: 4, order: 'next' } ] },           // the next box only
       seats, { hidden: false })
     TL.sheet.mark(s, 'pad', seat, 'red', 4)          refuses a box that is marked, out of order, or past a locked row
     TL.sheet.mark(s, 'pad', seat, 'fill', 2, 17)     a number box takes its value
     TL.sheet.can(s, 'pad', seat, 'red', 4) · open(s, 'pad', seat, 'red') -> indexes that may be marked
     TL.sheet.marks(s, 'pad', seat, 'red') -> [index, …] · value(…, i) · count(…) · total(…) (sum of number boxes)
     TL.sheet.lock(s, 'pad', 'red') closes a section for everyone; locked(s, 'pad', 'red')
     TL.sheet.target('pad', seat, 'red', 4) is the tap target the table draws for that box (ui: { tap: … }).
     A number box's move asks with ui.prompt ({ kind: 'number', min, max }, arg: 'v'); give it a value that passes
     (the smallest allowed) so it counts as legal, and the person's answer replaces it.
     TL.sheet.triangle(n) = 1 + 2 + … + n, the usual crossed-boxes score.
   A layout zone with sheet: 'pad' (owner: 'seat') draws that seat's copy; other seats' copies show small at the top.
   With hidden: true, each seat sees only its own copy.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = why => { if (TL.illegal) TL.illegal(why); throw new Error(why); };
  function create(s, name, def, seats, o = {}) {
    const sections = (def.sections || []).map(x => ({ id: x.id, label: x.label || x.id, kind: x.kind || 'check', order: x.order || 'any',
      boxes: Array.isArray(x.boxes) ? x.boxes.map(String) : [...Array(x.boxes || 0).keys()].map(i => String(i + 1)), min: x.min, max: x.max, points: x.points }));
    const by = {}; for (let i = 0; i < seats; i++) by[i] = Object.fromEntries(sections.map(x => [x.id, {}]));
    (s.sheets || (s.sheets = {}))[name] = { sections, by, locked: [], hidden: !!(o.hidden || def.hidden) };
    return s.sheets[name];
  }
  const sh = (s, name) => (s.sheets && s.sheets[name]) || no('no sheet ' + name);
  const sec = (S, id) => S.sections.find(x => x.id === id) || no('no section ' + id);
  const marks = (s, name, seat, id) => Object.keys(((sh(s, name).by[seat] || {})[id]) || {}).map(Number).sort((a, b) => a - b);
  const value = (s, name, seat, id, i) => { const m = (sh(s, name).by[seat] || {})[id] || {}; return m[i] === undefined ? null : m[i]; };
  function why(s, name, seat, id, i, v, anyValue) {
    const S = sh(s, name), X = sec(S, id), m = (S.by[seat] || no('no seat ' + seat))[id];
    if (!(i >= 0 && i < X.boxes.length)) return 'no such box';
    if (S.locked.includes(id)) return X.label + ' is closed';
    if (m[i] !== undefined) return 'that box is already marked';
    const got = Object.keys(m).map(Number), last = got.length ? Math.max(...got) : -1;
    if (X.order === 'ltr' && i < last) return 'boxes in ' + X.label + ' go left to right';
    if (X.order === 'next' && i !== last + 1) return 'mark the next box in ' + X.label;
    if (X.kind === 'number' && !anyValue) {
      if (v === undefined || v === null || isNaN(v)) return 'write a number';
      if (X.min !== undefined && v < X.min || X.max !== undefined && v > X.max) return 'the number must be from ' + (X.min !== undefined ? X.min : '') + ' to ' + (X.max !== undefined ? X.max : '');
    }
    return '';
  }
  // with no value given, a number box counts as open when any allowed number could go in it
  const can = (s, name, seat, id, i, v) => !why(s, name, seat, id, i, v, v === undefined);
  function mark(s, name, seat, id, i, v) {
    const w = why(s, name, seat, id, i, v); if (w) no(w);
    const X = sec(sh(s, name), id);
    sh(s, name).by[seat][id][i] = X.kind === 'number' ? Number(v) : X.kind === 'circle' ? 'o' : 'x';
  }
  const open = (s, name, seat, id) => sec(sh(s, name), id).boxes.map((_, i) => i).filter(i => can(s, name, seat, id, i));
  const count = (s, name, seat, id) => marks(s, name, seat, id).length;
  const total = (s, name, seat, id) => marks(s, name, seat, id).reduce((t, i) => t + (Number(value(s, name, seat, id, i)) || 0), 0);
  function lock(s, name, id) { const S = sh(s, name); sec(S, id); if (!S.locked.includes(id)) S.locked.push(id); }
  const locked = (s, name, id) => sh(s, name).locked.includes(id);
  const target = (name, seat, id, i) => 'sheet:' + name + ':' + seat + ':' + id + ':' + i;
  const parse = t => { const p = String(t).split(':'); return p[0] === 'sheet' ? { name: p[1], seat: Number(p[2]), id: p[3], i: Number(p[4]) } : null; };
  const triangle = n => (n * (n + 1)) / 2;
  // each seat sees only its own copy of a hidden sheet
  function view(v, seat) { for (const S of Object.values(v.sheets || {})) if (S.hidden) for (const k of Object.keys(S.by)) if (Number(k) !== seat) S.by[k] = null; return v; }
  TL.sheet = { create, mark, can, why, open, marks, value, count, total, lock, locked, target, parse, triangle, view };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.sheet;
})(typeof window !== 'undefined' ? window : globalThis);
