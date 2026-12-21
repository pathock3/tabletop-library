/* =====================================================================
   TL TRADE: offers between players (SPEC 3.6).  No DOM.
   An offer says what one seat gives and what it wants back: tokens ({ coin: 2 }) and pieces (['wheat#3']).
     const id = TL.trade.offer(s, from, to, { give: { tokens: { coin: 2 } }, get: { pieces: ['ore#1'] } })   to: a seat or 'all'
     TL.trade.counter(s, id, seat, { give, get })   the other side answers with its own terms (the first offer closes)
     TL.trade.accept(s, id, seat, o)                both sides must still hold what they promised; then it all changes hands
       o.zoneOf(piece, seat) -> the zone a received piece goes to (default: the same zone name, the receiver's copy)
     TL.trade.decline(s, id, seat) · withdraw(s, id, seat) · clear(s) (end of a trading window)
     TL.trade.open(s, seat) -> offers this seat may answer · mine(s, seat) -> offers it made
     TL.trade.describe(offer, nameOf) -> '2 Coins and Wheat for Ore' (nameOf(piece or token type) gives names)
   The table draws the open offers to the viewer with their buttons (game moves with ui.button), and a move with
   ui.trade = { with: [seats], tokens: ['coin', …], pieces: true } opens the offer builder, which fills the move's args
   { to, give, get } for TL.trade.offer.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = why => { if (TL.illegal) TL.illegal(why); throw new Error(why); };
  const T = s => s.trades || (s.trades = { n: 0, list: [] });
  const side = x => ({ tokens: Object.assign({}, (x && x.tokens) || {}), pieces: ((x && x.pieces) || []).slice() });
  const empty = x => !x.pieces.length && !Object.values(x.tokens).some(n => n > 0);
  const zoneHolding = (s, piece) => { for (const [n, z] of Object.entries(s.zones || {})) if (z.items.includes(piece)) return n; return null; };
  const ownerOf = (s, zone) => (s.zones[zone] ? s.zones[zone].owner : null);
  function holds(s, seat, x) {
    for (const [t, n] of Object.entries(x.tokens)) if (n > 0 && !(TL.tokens && TL.tokens.count(s, seat, t) >= n)) return 'not enough ' + t;
    for (const p of x.pieces) { const z = zoneHolding(s, p); if (!z || ownerOf(s, z) !== seat) return p + ' is not theirs to trade'; }
    return '';
  }
  function offer(s, from, to, terms = {}) {
    const give = side(terms.give), get = side(terms.get);
    if (empty(give) && empty(get)) no('an offer needs something in it');
    if (to === from) no('an offer goes to someone else');
    const w = holds(s, from, give); if (w) no(w);
    const t = T(s), id = ++t.n;
    t.list.push({ id, from, to, give, get, status: 'open', reply: terms.reply || null });
    return id;
  }
  const find = (s, id) => T(s).list.find(x => x.id === id) || no('no such offer');
  const mayAnswer = (o, seat) => o.status === 'open' && o.from !== seat && (o.to === 'all' || o.to === seat);
  function counter(s, id, seat, terms) {
    const o = find(s, id); if (!mayAnswer(o, seat)) no('that offer is not yours to answer');
    const nid = offer(s, seat, o.from, Object.assign({}, terms, { reply: id }));
    o.status = 'countered';
    return nid;
  }
  function accept(s, id, seat, opt = {}) {
    const o = find(s, id); if (!mayAnswer(o, seat)) no('that offer is not yours to answer');
    let w = holds(s, o.from, o.give); if (w) no(w);
    w = holds(s, seat, o.get); if (w) no(w);
    const zoneOf = opt.zoneOf || ((p, who) => { const z = zoneHolding(s, p), base = z.split('@')[0]; return s.zones[base + '@' + who] ? base + '@' + who : z; });
    const pass = (x, a, b) => {
      for (const [t, n] of Object.entries(x.tokens)) if (n > 0) TL.tokens.transfer(s, a, b, t, n);
      for (const p of x.pieces) TL.zones.move(s, p, zoneOf(p, b));
    };
    pass(o.give, o.from, seat); pass(o.get, seat, o.from);
    o.status = 'accepted'; o.by = seat;
    for (const x of T(s).list) if (x.status === 'open' && x !== o && (x.from === o.from || x.from === seat) && holds(s, x.from, x.give)) x.status = 'void';
  }
  function decline(s, id, seat) { const o = find(s, id); if (!mayAnswer(o, seat)) no('that offer is not yours to answer'); if (o.to === 'all') (o.declined || (o.declined = [])).push(seat); else o.status = 'declined'; }
  function withdraw(s, id, seat) { const o = find(s, id); if (o.from !== seat || o.status !== 'open') no('only an open offer of your own can be taken back'); o.status = 'withdrawn'; }
  const open = (s, seat) => T(s).list.filter(o => mayAnswer(o, seat) && !(o.declined || []).includes(seat));
  const mine = (s, seat) => T(s).list.filter(o => o.from === seat && o.status === 'open');
  function clear(s) { for (const o of T(s).list) if (o.status === 'open') o.status = 'closed'; }
  function describe(o, nameOf = x => x) {
    const part = x => { const bits = []; for (const [t, n] of Object.entries(x.tokens)) if (n > 0) bits.push(n + ' ' + nameOf(t, n)); for (const p of x.pieces) bits.push(nameOf(p, 1)); return bits.length ? bits.join(' and ') : 'nothing'; };
    return part(o.give) + ' for ' + part(o.get);
  }
  TL.trade = { offer, counter, accept, decline, withdraw, open, mine, clear, describe };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.trade;
})(typeof window !== 'undefined' ? window : globalThis);
