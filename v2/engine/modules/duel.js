/* =====================================================================
   TL DUEL: one fighter a side, the rest on a bench, and shields behind them (creature duels, card battlers).  No DOM.
   Zones for each seat: active@n (one piece), bench@n (up to o.bench), shields@n (face down, their owner may look), and one shared
   pile for the fallen ('lost', or o.lost). Damage is a mark on the piece (modules/marks.js), so it stays when a fighter steps back.
     TL.duel.create(s, seats, { bench: 3 })       zones the game's layout has already are kept
     TL.duel.turn(s, seat)                        this seat's turn starts: everyone on its side is rested
     TL.duel.join(s, seat, piece)                 a new one comes in from anywhere: to fight when nobody is there, else to the bench. It rests this turn
                                                  (o.ready: it may fight at once). Refused when there is no room: room(s, seat)
     TL.duel.send(s, seat, piece)                 from the bench into the empty fighting place; it may fight at once
     TL.duel.swap(s, seat, piece)                 changes places with the fighter, once a turn; the one that comes in rests this turn
     TL.duel.ready(s, seat)                       may the fighter act now? (there is one, it is rested, and has not acted)     act(s, seat): it does
     TL.duel.hit(s, game, piece, n, { times })    n damage, times more when o.times says so -> { dealt, left, out }; at no health left it falls (out: true)
     TL.duel.health(s, game, piece) -> { of, left }        of: the component's `health`
     TL.duel.shield(s, seat, piece)               lays a shield     TL.duel.crack(s, seat, to) -> the next one, moved to `to` (null: none left)
   active(s, seat) and bench(s, seat) read a side (null and [] when empty).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const Z = () => TL.zones;
  const no = msg => { throw TL.illegal(msg); };
  const side = (s, seat) => s.duel.sides[seat] || no('there is no seat ' + seat);

  function create(s, seats, o = {}) {
    s.duel = { bench: o.bench === undefined ? 3 : o.bench, lost: o.lost || 'lost', sides: Array.from({ length: seats }, () => ({ acted: false, swapped: false, rests: [] })) };
    for (let i = 0; i < seats; i++) for (const [n, kind, face] of [['active', 'row', 'up'], ['bench', 'row', 'up'], ['shields', 'row', 'owner']])
      if (!Z().has(s, Z().at(n, i))) Z().make(s, Z().at(n, i), { kind, face, owner: i });
    if (!Z().has(s, s.duel.lost)) Z().make(s, s.duel.lost, { kind: 'pile', face: 'up', owner: null });
    return s;
  }
  const active = (s, seat) => Z().items(s, Z().at('active', seat))[0] || null;
  const bench = (s, seat) => Z().items(s, Z().at('bench', seat)).slice();
  const room = (s, seat) => (active(s, seat) ? 0 : 1) + Math.max(0, s.duel.bench - bench(s, seat).length);
  function turn(s, seat) { Object.assign(side(s, seat), { acted: false, swapped: false, rests: [] }); }
  function into(s, piece, zone) { if (Z().where(s, piece)) Z().move(s, piece, zone, { face: 'up' }); else Z().add(s, zone, piece, { face: 'up' }); }
  function join(s, seat, piece, o = {}) {
    if (!room(s, seat)) no('the bench is full');
    const to = active(s, seat) ? 'bench' : 'active'; into(s, piece, Z().at(to, seat));
    if (!o.ready) side(s, seat).rests.push(piece);
    return to;
  }
  function send(s, seat, piece) {
    if (active(s, seat)) no('somebody is fighting already');
    if (!bench(s, seat).includes(piece)) no('it is not on the bench');
    into(s, piece, Z().at('active', seat));
  }
  function swap(s, seat, piece) {
    const was = active(s, seat), S = side(s, seat);
    if (!was) no('nobody is fighting'); if (S.swapped) no('you have switched this turn'); if (!bench(s, seat).includes(piece)) no('it is not on the bench');
    const i = Z().items(s, Z().at('bench', seat)).indexOf(piece);
    into(s, piece, Z().at('active', seat)); Z().move(s, was, Z().at('bench', seat), { at: i, face: 'up' });
    S.swapped = true; if (!S.rests.includes(piece)) S.rests.push(piece);
    return was;
  }
  const ready = (s, seat) => { const a = active(s, seat), S = side(s, seat); return !!a && !S.acted && !S.rests.includes(a); };
  function act(s, seat) { if (!ready(s, seat)) no('it cannot act now'); side(s, seat).acted = true; }
  function health(s, game, piece) { const c = TL.cards.info(game, piece) || {}, of = Number(c.health) || 0; return { of, left: Math.max(0, of - TL.marks.count(s, piece, 'damage')) }; }
  function hit(s, game, piece, n, o = {}) {
    const dealt = n * (o.times || 1); TL.marks.put(s, piece, 'damage', dealt);
    const left = health(s, game, piece).left, out = left <= 0;
    if (out) { TL.marks.clear(s, piece); Z().move(s, piece, o.to || s.duel.lost, { face: 'up' }); }
    return { dealt, left, out };
  }
  function shield(s, seat, piece) { if (Z().where(s, piece)) Z().move(s, piece, Z().at('shields', seat), { at: 'bottom' }); else Z().add(s, Z().at('shields', seat), piece, { at: 'bottom' }); }
  // the first one laid is the first to break
  function crack(s, seat, to) { const p = Z().top(s, Z().at('shields', seat)); if (!p) return null; Z().move(s, p, to); return p; }

  TL.duel = { create, active, bench, room, turn, join, send, swap, ready, act, health, hit, shield, crack };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.duel;
})(typeof window !== 'undefined' ? window : globalThis);
