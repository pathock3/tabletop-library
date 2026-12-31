/* =====================================================================
   TL HOUSE: an auction house: lots sold one after another in a live auction (auction.js), paid for with cards from a bid deck of one's own.
   No DOM. (Treasures of Time and GLADIATORS: the same rules in both.)  On the screen: engine/scene-house.js.
     const H = TL.house.make({ cards: [1, 2, …], hand: 3, limit: 5, pay: 2, queue: 2, max: 19, sold(s, seat, lot), over(s) })
       cards: what each seat's bid deck holds; hand: how many it starts with; limit: how many it may keep; pay: at most so many cards a purchase;
       queue: how many lots lie open; max: the highest bid there is.  sold: the lot is theirs (return true: the house waits until H.resume(s), say
       while they choose something about it); over: the last lot has gone.
     H.open(s, lots)          a new sale: everybody's deck is shuffled, a hand is drawn, the first lot is up
     H.moves                  the moves: bid { amount }, pass, pay { cards }, refuse, discard { card }: spread them in the game's own
     H.legal(s, seat)         what a seat may do now        H.waiting(s)   the seats the house waits for (not in the same order every time)
     H.view(v, seat)          hides the hands and decks of the others, and the lots to come (v: a copy of the state)
     TL.house.think(v, seat, moves, { want, random, sharp, bold })   a computer's move: want, 0 to 1, how much it would like this lot; sharp, 0 to 1, how well it judges;
       bold: how freely it spends (1; more is better the faster bid cards come in)
     TL.house.cheapest(hand, price, n)   the cards that pay it with the least to spare, or null
   A purchase that is refused, or cannot be paid, costs the highest bid card in the hand, and the lot is auctioned again. Between two auctions everybody draws
   a card and keeps at most `limit`. A pass stands for that lot, also when somebody bids more, until the seat bids again.
   A seat with no bid cards at all cannot bid. A lot nobody bids on is gone.
   The state: s.house = { lots: [to come], queue: [the one that is up, the next, …], step: 'bid' | 'pay' | 'hold' | 'trim' | 'over', hands, decks, discards: [by seat],
     n: how many auctions so far, last: { n, lot, seat, price, paid, what: 'sold' | 'none' | 'refused' } } and s.auction.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const sum = a => a.reduce((x, y) => x + y, 0);
  // every way to pay with one to n cards
  function ways(hand, n) { const out = []; const go = (from, got) => { if (got.length) out.push(got); if (got.length < n) for (let i = from; i < hand.length; i++) go(i + 1, got.concat(hand[i])); }; go(0, []); return out; }
  const cheapest = (hand, price, n = 2) => ways(hand, n).filter(w => sum(w) >= price).sort((a, b) => sum(a) - sum(b) || b.length - a.length)[0] || null;
  const most = (hand, n = 2) => sum(hand.slice().sort((a, b) => b - a).slice(0, n));

  function make(o) {
    const O = Object.assign({ hand: 3, limit: 5, pay: 2, queue: 2, max: 19, sold: () => {}, over: () => {} }, o), A = TL.auction;
    function draw(s, seat) {
      const h = s.house; if (!h.decks[seat].length) { h.decks[seat] = TL.random(s).shuffle(h.discards[seat]); h.discards[seat] = []; }
      if (h.decks[seat].length) h.hands[seat].push(h.decks[seat].pop());
    }
    function open(s, lots) {
      const n = s.seats, r = TL.random(s), all = lots.slice();
      s.house = { lots: all, queue: all.splice(0, O.queue), step: 'bid', hands: Array.from({ length: n }, () => []), decks: Array.from({ length: n }, () => r.shuffle(O.cards.slice())), discards: Array.from({ length: n }, () => []), n: 0, last: null };
      for (let i = 0; i < n; i++) for (let k = 0; k < O.hand; k++) draw(s, i);
      start(s);
    }
    function start(s) {
      const h = s.house; if (!h.queue.length) { h.step = 'over'; delete s.auction; O.over(s); return; }
      h.step = 'bid'; h.n++; const able = h.hands.map((c, i) => (c.length ? i : -1)).filter(i => i >= 0); A.start(s, h.queue[0], able, { kind: 'open', min: 1, stands: true });
      if (!able.length) settle(s, A.close(s));
    }
    function settle(s, r) {
      const h = s.house; if (r.winner === null) { h.last = { n: h.n, lot: r.lot, seat: null, price: 0, paid: null, what: 'none' }; between(s); } else h.step = 'pay';
    }
    // the lot is gone; everybody draws a card, and the next one comes up once nobody holds too many
    function between(s) { const h = s.house; h.queue.shift(); if (h.lots.length) h.queue.push(h.lots.shift()); if (!h.queue.length) return start(s); for (let i = 0; i < s.seats; i++) draw(s, i); h.step = 'trim'; trimmed(s); }
    const trimmed = s => { if (!s.house.hands.some(c => c.length > O.limit)) start(s); };
    const on = (s, step) => !!s.house && s.house.step === step;
    function bid(s, seat, amount) { if (!on(s, 'bid')) return 'not now'; if (!Number.isInteger(amount) || amount > O.max) return 'the highest bid is ' + O.max; if (s.auction.high && s.auction.high.seat === seat) return 'yours is the highest bid'; A.bid(s, seat, amount); if (s.auction.closed) settle(s, A.result(s)); }
    function pass(s, seat) { if (!on(s, 'bid')) return 'not now'; if (!A.waitingOn(s).includes(seat)) return 'not now'; A.pass(s, seat); if (s.auction.closed) settle(s, A.result(s)); }
    function pay(s, seat, cards) {
      const h = s.house; if (!on(s, 'pay') || s.auction.winner !== seat) return 'not now'; if (!Array.isArray(cards) || !cards.length || cards.length > O.pay || new Set(cards).size !== cards.length || cards.some(c => !h.hands[seat].includes(c))) return `pay with one or ${O.pay} of your cards`;
      if (sum(cards) < s.auction.price) return `that is less than ${s.auction.price}`;
      h.hands[seat] = h.hands[seat].filter(c => !cards.includes(c)); h.discards[seat].push(...cards); const lot = h.queue[0]; h.last = { n: h.n, lot, seat, price: s.auction.price, paid: cards.slice(), what: 'sold' };
      if (O.sold(s, seat, lot) === true) h.step = 'hold'; else between(s);
    }
    function refuse(s, seat) {
      const h = s.house; if (!on(s, 'pay') || s.auction.winner !== seat) return 'not now'; const top = Math.max(...h.hands[seat]);
      h.hands[seat] = h.hands[seat].filter(c => c !== top); h.discards[seat].push(top); h.last = { n: h.n, lot: h.queue[0], seat, price: s.auction.price, paid: [top], what: 'refused' }; start(s);
    }
    function discard(s, seat, card) { const h = s.house; if (!on(s, 'trim') || h.hands[seat].length <= O.limit) return 'not now'; if (!h.hands[seat].includes(card)) return 'you do not have that card'; h.hands[seat] = h.hands[seat].filter(c => c !== card); h.discards[seat].push(card); trimmed(s); }
    const resume = s => { if (on(s, 'hold')) between(s); };
    function waiting(s) {
      const h = s.house; if (!h) return []; if (h.step === 'pay') return [s.auction.winner]; if (h.step === 'trim') return h.hands.map((c, i) => (c.length > O.limit ? i : -1)).filter(i => i >= 0); if (h.step !== 'bid') return [];
      const list = A.waitingOn(s), k = (h.n + s.auction.order) % Math.max(1, list.length); return list.slice(k).concat(list.slice(0, k));
    }
    function legal(s, seat) {
      const h = s.house, out = []; if (!h || !waiting(s).includes(seat)) { if (on(s, 'bid') && s.auction.passed.includes(seat) && !(s.auction.high && s.auction.high.seat === seat)) return bids(s); return out; }
      if (h.step === 'bid') return bids(s).concat({ move: 'pass', ui: { tap: 'pass' } });
      if (h.step === 'trim') return h.hands[seat].map(card => ({ move: 'discard', args: { card }, ui: { tap: 'gold-' + card } }));
      return ways(h.hands[seat], O.pay).filter(w => sum(w) >= s.auction.price).map(cards => ({ move: 'pay', args: { cards }, ui: { tap: 'pay-' + cards.join('-') } })).concat({ move: 'refuse', ui: { tap: 'refuse' } });
    }
    const bids = s => { const out = []; for (let a = A.minBid(s); a <= O.max; a++) out.push({ move: 'bid', args: { amount: a }, ui: { tap: 'bid-' + a } }); return out; };
    function view(v, seat) { const h = v.house; if (h) { h.hands = h.hands.map((c, i) => (i === seat ? c : c.map(() => 0))); h.decks = h.decks.map(c => c.map(() => 0)); h.lots = h.lots.map(() => 0); } return v; }
    // what a move at an auction sounds like (a game's soundFor asks here first): the paddle, the gavel when it is sold, the price, and the next lot turned over
    function sounds(a, b, m) {
      const w = a.house, h = b.house, sold = w.step === 'bid' && h.step === 'pay' ? [{ name: 'gavel', after: 200 }] : [], next = h.n !== w.n || h.step === 'trim' && w.step !== 'trim' ? [{ name: 'flip', after: 420 }] : [];
      return ({ bid: ['bid'], pass: ['tap'], pay: ['coin'], refuse: ['miss'], discard: ['flip'] }[m.move] || []).concat(sold, m.move === 'discard' ? [] : next);
    }
    const run = f => ({ anytime: true, run: f });
    return { O, open, bid, pass, pay, refuse, discard, resume, waiting, legal, view, sounds,
      moves: { bid: run((s, m, c) => bid(s, c.seat, m.amount)), pass: run((s, m, c) => pass(s, c.seat)), pay: run((s, m, c) => pay(s, c.seat, m.cards)), refuse: run((s, m, c) => refuse(s, c.seat)), discard: run((s, m, c) => discard(s, c.seat, m.card)) } };
  }

  function think(v, seat, moves, o = {}) {
    const h = v.house, hand = h.hands[seat], random = o.random, sharp = o.sharp === undefined ? .8 : o.sharp, bold = o.bold || 1, say = m => moves.find(x => x.move === m);
    if (h.step === 'trim') return { move: 'discard', args: { card: Math.min(...hand) } };
    if (h.step === 'pay') { const cards = cheapest(hand, v.auction.price); return cards ? { move: 'pay', args: { cards } } : { move: 'refuse', args: {} }; }
    // what it would pay: the same all through one auction, a little wrong the less sharp it is; more when its hand is full, for the next card would be lost
    const luck = TL.random({ rng: TL.seedFrom(`${v.auction.lot}:${seat}:${h.n}`) }).next() * 2 - 1, cap = Math.min(most(hand), Math.round(20 * Math.max(0, Math.min(1, o.want || 0)) * bold * (1 + luck * (1 - sharp)) * (hand.length >= 5 ? 1.15 : 1))), least = v.auction.high ? v.auction.high.amount + v.auction.step : v.auction.min;
    if (least > cap) return say('pass') || moves[0]; const room = cap - least, amount = least + (room > 2 && random ? random.int(0, Math.min(3, Math.floor(room / 2))) : 0);
    return { move: 'bid', args: { amount } };
  }
  TL.house = { make, think, cheapest, most, ways };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.house;
})(typeof window !== 'undefined' ? window : globalThis);
