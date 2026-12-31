/* =====================================================================
   TL AUCTION: bidding for a lot.  No DOM.  One auction at a time in s.auction; a queue of lots in s.auctionQueue.
   Kinds:
     'open'    live: anyone may raise at any time (make the bid move anytime: true); it closes when everyone else
               has passed since the last raise, or on a timer the game sets (TL.setTimer) that calls close().
               o.stands: a pass stands when somebody raises, so nobody has to pass twice; whoever passed may still bid again
     'round'   once around: each seat in turn bids once (higher than the last) or passes
     'sealed'  everyone bids in secret at once; reveal() when all have bid; highest wins
   o.min (lowest first bid), o.step (smallest raise), o.ties: 'first' (earliest bid wins, default) | 'order' (seat order
   from the auctioneer) | 'none' (nobody wins a tie).  Paying with cards: bid with { cards: [...] }, o.value(card) gives
   each card's worth and o.maxCards caps how many.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw TL.illegal(msg); };
  const A = s => s.auction || no('no auction is on');

  function start(s, lot, seats, o = {}) {
    const list = Array.isArray(seats) ? seats.slice() : [...Array(seats).keys()];
    s.auction = { lot, kind: o.kind || 'open', seats: list, min: o.min || 0, step: o.step || 1, ties: o.ties || 'first', stands: !!o.stands, maxCards: o.maxCards || 0,
      high: null, bids: {}, passed: [], turn: o.kind === 'round' ? 0 : null, order: 0, closed: false, winner: null, price: 0 };
    return s.auction;
  }
  const worth = (bid, o = {}) => (typeof bid === 'number' ? bid : (bid.cards || []).reduce((a, c) => a + (o.value ? o.value(c) : 1), 0) + (bid.coins || 0));
  const minBid = s => { const a = A(s); return a.high ? a.high.amount + a.step : a.min; };
  const whoseTurn = s => { const a = A(s); return a.kind === 'round' && !a.closed ? a.seats[a.turn] : null; };
  const waitingOn = s => { const a = A(s); if (a.closed) return []; if (a.kind === 'round') return [a.seats[a.turn]]; if (a.kind === 'sealed') return a.seats.filter(x => !(x in a.bids) && !a.passed.includes(x)); return a.seats.filter(x => !a.passed.includes(x) && !(a.high && a.high.seat === x)); };

  function bid(s, seat, b, o = {}) {
    const a = A(s);
    if (a.closed) no('the auction is over');
    if (!a.seats.includes(seat)) no('you are not in this auction');
    if (a.kind === 'round' && whoseTurn(s) !== seat) no('not your turn to bid');
    if (typeof b === 'object' && a.maxCards && (b.cards || []).length > a.maxCards) no('bid with at most ' + a.maxCards + ' cards');
    const amount = worth(b, o);
    if (a.kind === 'sealed') { if (seat in a.bids) no('you have bid'); a.bids[seat] = { amount, bid: b, order: a.order++ }; if (!waitingOn(s).length) reveal(s); return; }
    if (amount < minBid(s)) no('the bid must be at least ' + minBid(s));
    a.high = { seat, amount, bid: b, order: a.order++ };
    a.passed = a.kind !== 'open' ? a.passed : a.stands ? a.passed.filter(x => x !== seat) : [];
    a.bids[seat] = a.high;
    if (a.kind === 'round') nextTurn(s); else if (!waitingOn(s).length) close(s);
  }
  function pass(s, seat) {
    const a = A(s);
    if (a.closed) no('the auction is over');
    if (a.kind === 'round' && whoseTurn(s) !== seat) no('not your turn to bid');
    if (!a.passed.includes(seat)) a.passed.push(seat);
    if (a.kind === 'round') nextTurn(s);
    else if (a.kind === 'sealed') { if (!waitingOn(s).length) reveal(s); }
    else if (!waitingOn(s).length) close(s);
  }
  function nextTurn(s) { const a = s.auction; a.turn++; if (a.turn >= a.seats.length) close(s); }
  function reveal(s) {
    const a = A(s), list = Object.entries(a.bids).map(([seat, b]) => Object.assign({ seat: Number(seat) }, b));
    const top = list.length ? Math.max(...list.map(b => b.amount)) : -1;
    let best = list.filter(b => b.amount === top);
    if (best.length > 1) best = a.ties === 'none' ? [] : a.ties === 'order' ? [best.sort((x, y) => a.seats.indexOf(x.seat) - a.seats.indexOf(y.seat))[0]] : [best.sort((x, y) => x.order - y.order)[0]];
    a.high = best[0] || null;
    return close(s);
  }
  function close(s) { const a = A(s); a.closed = true; a.winner = a.high ? a.high.seat : null; a.price = a.high ? a.high.amount : 0; return { winner: a.winner, price: a.price, bid: a.high ? a.high.bid : null, lot: a.lot }; }
  const result = s => { const a = A(s); return a.closed ? { winner: a.winner, price: a.price, bid: a.high ? a.high.bid : null, lot: a.lot } : null; };
  // what one seat may see: in a sealed auction, the others' bids stay hidden until the reveal
  function view(a, seat) { if (!a || a.kind !== 'sealed' || a.closed) return a; const v = JSON.parse(JSON.stringify(a)); for (const k of Object.keys(v.bids)) if (Number(k) !== seat) v.bids[k] = { hidden: true }; return v; }
  function queue(s, lots) { s.auctionQueue = (s.auctionQueue || []).concat(lots); return s.auctionQueue; }
  const nextLot = s => (s.auctionQueue && s.auctionQueue.length ? s.auctionQueue.shift() : null);

  TL.auction = { start, bid, pass, close, reveal, result, minBid, whoseTurn, waitingOn, view, queue, nextLot, worth };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.auction;
})(typeof window !== 'undefined' ? window : globalThis);
