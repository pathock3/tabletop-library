/* =====================================================================
   TL MEMORY: face-down grids of tiles or cards: private peeks, flip and match, a memorise phase.  No DOM.
   The tiles lie in a grid zone (TL.zones, face down); s.memory remembers the open ones and the matches.
     TL.memory.deal(s, 'grid', pieces, random)       lays them out face down, shuffled
     TL.memory.peek(s, piece, seat)                  only that seat sees it (zones' peek)
     TL.memory.flip(s, piece)                        turns it face up for everyone (part of a pair being tried)
     TL.memory.open(s)                               the tiles turned up and not yet matched
     TL.memory.resolve(s, same, o)                   when o.size (2) are open: if same(a, b) they are matched
                                                     (moved to o.to, e.g. 'won@0', or left face up), else turned back down
     TL.memory.showAll(s, 'grid') / hideAll(s, 'grid')    the memorise phase (pair it with TL.setTimer)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const Z = () => TL.zones;
  const no = msg => { throw TL.illegal(msg); };
  const M = s => s.memory || (s.memory = { open: [], matched: [] });
  function deal(s, zone, pieces, random) {
    if (!Z().has(s, zone)) Z().make(s, zone, { kind: 'grid', face: 'down' });
    for (const p of pieces) { if (Z().where(s, p)) Z().move(s, p, zone); else Z().add(s, zone, p); }
    if (random) Z().shuffle(s, zone, random);
    M(s); return Z().items(s, zone);
  }
  const peek = (s, piece, seat) => Z().peek(s, piece, seat);
  function flip(s, piece) {
    const m = M(s);
    if (m.matched.includes(piece)) no('that one is already matched');
    if (m.open.includes(piece)) no('that one is already face up');
    Z().flip(s, piece, 'up'); m.open.push(piece);
  }
  const open = s => M(s).open.slice();
  function resolve(s, same, o = {}) {
    const m = M(s), size = o.size || 2;
    if (m.open.length < size) return null;
    const group = m.open.splice(0, size), match = group.every(p => same(group[0], p));
    if (match) { m.matched.push(...group); if (o.to) for (const p of group) Z().move(s, p, o.to, { face: 'up' }); }
    else for (const p of group) Z().flip(s, p, 'down');
    return { match, pieces: group };
  }
  function showAll(s, zone) { for (const p of Z().items(s, zone)) Z().flip(s, p, 'up'); }
  function hideAll(s, zone) { for (const p of Z().items(s, zone)) if (!M(s).matched.includes(p)) Z().flip(s, p, 'down'); }
  const left = (s, zone) => Z().items(s, zone).filter(p => !M(s).matched.includes(p));

  TL.memory = { deal, peek, flip, open, resolve, showAll, hideAll, left };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.memory;
})(typeof window !== 'undefined' ? window : globalThis);
