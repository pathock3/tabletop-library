/* =====================================================================
   TL DRAFT: choosing cards from a few.  No DOM.
   Draw N keep 1:  TL.draft.offer(s, 'deck', seat, 3)  puts 3 in choose@seat (only that seat sees them);
                   TL.draft.keep(s, seat, piece, 'hand@0', { rest: 'discard' })  keeps one, the rest go back or away.
   Pick and pass:  TL.draft.packs(s, 'deck', seats, size)  deals a pack to each seat (pack@seat);
                   TL.draft.pick(s, seat, piece, 'picked@seat')  everyone picks one (in secret, at the same time);
                   when all have picked, the packs pass left (or right: s.draftDir = -1) and the next pick starts.
                   TL.draft.done(s) when the packs are empty.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const Z = () => TL.zones;
  const no = msg => { throw TL.illegal(msg); };
  const ensure = (s, name, owner, kind = 'hand') => { if (!Z().has(s, name)) Z().make(s, name, { kind, face: 'owner', owner }); };

  function offer(s, from, seat, n, o = {}) { const zn = Z().at(o.zone || 'choose', seat); ensure(s, zn, seat, 'row'); return TL.cards.draw(s, from, zn, n, o); }
  function keep(s, seat, piece, to, o = {}) {
    const zn = Z().at(o.zone || 'choose', seat);
    TL.cards.mustHold(s, zn, piece);
    Z().move(s, piece, to);
    if (o.rest) Z().moveAll(s, zn, o.rest, o.restAt ? { at: o.restAt } : {});
    return piece;
  }
  function packs(s, from, seats, size, o = {}) {
    s.draft = { seats, dir: o.dir || 1, picked: {}, round: 0, pickZone: o.picked || 'picked' };
    for (let i = 0; i < seats; i++) { ensure(s, Z().at('pack', i), i); ensure(s, Z().at(s.draft.pickZone, i), i, 'area'); TL.cards.draw(s, from, Z().at('pack', i), size, o); }
    return s.draft;
  }
  const waiting = s => (s.draft ? [...Array(s.draft.seats).keys()].filter(i => !(i in s.draft.picked) && Z().count(s, Z().at('pack', i))) : []);
  function pick(s, seat, piece) {
    const d = s.draft || no('no draft is on');
    if (seat in d.picked) no('you have picked already');
    TL.cards.mustHold(s, Z().at('pack', seat), piece);
    d.picked[seat] = piece;
    if (waiting(s).length) return false;
    // everyone has picked: the picks land, then each pack passes on
    for (const [st, p] of Object.entries(d.picked)) Z().move(s, p, Z().at(d.pickZone, Number(st)));
    d.picked = {}; d.round++;
    const n = d.seats, contents = [...Array(n).keys()].map(i => Z().items(s, Z().at('pack', i)).slice());
    for (let i = 0; i < n; i++) Z().zone(s, Z().at('pack', ((i + d.dir) % n + n) % n)).items = contents[i];
    return true;
  }
  const done = s => !!s.draft && [...Array(s.draft.seats).keys()].every(i => !Z().count(s, Z().at('pack', i)));

  TL.draft = { offer, keep, packs, pick, waiting, done };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.draft;
})(typeof window !== 'undefined' ? window : globalThis);
