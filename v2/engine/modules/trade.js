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
   Computer players and fair trades:
     TL.trade.worth(s, seat, side, game) -> what a side is worth to a seat: game.tradeValue(s, seat, side) if the game
       says, else game.tokenValue[type] (1 each) for tokens and 1 for each piece
     TL.trade.gain(s, offer, seat, game) -> what answering yes is worth to that seat (what it gets less what it gives)
     TL.trade.ideas(s, seat, game, o) -> offers this seat could make that it would gain from, best first (o.with, o.max)
     A move with ui.trade gets its terms from ideas() when a computer plays it; a computer answers an offer by gain().
     TL.trade.waiting(s) -> seats with an offer to answer (a game adds them to who may act)
   A trading window: TL.trade.window(s, ms) opens trading for that long (a timer named 'trade' that clears the open
   offers when it runs out; a game lists timers: { trade: TL.trade.timer }); TL.trade.isOpen(s).
   A counter-offer: a move with ui.trade = { counter: id } opens the builder with that offer's terms the other way round.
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
  function worth(s, seat, x, game = {}) {
    if (game.tradeValue) return game.tradeValue(s, seat, x);
    const tv = game.tokenValue || {};
    return Object.entries(x.tokens || {}).reduce((t, [k, n]) => t + (tv[k] === undefined ? 1 : tv[k]) * n, 0) + (x.pieces || []).length;
  }
  const gain = (s, o, seat, game) => worth(s, seat, side(o.give), game) - worth(s, seat, side(o.get), game);
  function ideas(s, seat, game = {}, o = {}) {
    const seats = o.with || [], types = o.tokens || Object.keys(game.tokens || {}), out = [];
    const has = (h, t) => (TL.tokens ? TL.tokens.count(s, h, t) : 0);
    for (const to of seats) for (const a of types) for (const b of types) {
      if (a === b || has(seat, a) < 1 || has(to, b) < 1) continue;
      for (const [na, nb] of [[1, 1], [2, 1], [1, 2]]) {
        if (has(seat, a) < na || has(to, b) < nb) continue;
        const terms = { give: { tokens: { [a]: na }, pieces: [] }, get: { tokens: { [b]: nb }, pieces: [] } };
        const mine = worth(s, seat, terms.get, game) - worth(s, seat, terms.give, game), theirs = gain(s, { give: terms.give, get: terms.get }, to, game);
        if (mine > 0 || (mine === 0 && theirs >= 0 && o.even)) out.push({ to, give: terms.give, get: terms.get, mine, theirs });
      }
    }
    // the best for this seat that the other seat would also take, then the rest
    out.sort((x, y) => ((y.theirs >= 0) - (x.theirs >= 0)) || y.mine - x.mine);
    return out.slice(0, o.max || 6);
  }
  const waiting = s => [...new Set(T(s).list.filter(o => o.status === 'open').flatMap(o => (o.to === 'all' ? [] : [o.to])))];
  function window(s, ms) { if (TL.setTimer) TL.setTimer(s, 'trade', ms); T(s).open = true; }
  const isOpen = s => !!T(s).open;
  const timer = { onExpire(s) { clear(s); T(s).open = false; } };
  TL.trade = { offer, counter, accept, decline, withdraw, open, mine, clear, describe, worth, gain, ideas, waiting, window, isOpen, timer };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.trade;
})(typeof window !== 'undefined' ? window : globalThis);
