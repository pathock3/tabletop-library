/* =====================================================================
   TL TRICKS: trick-taking.  No DOM.  The trick on the table is the zone 'trick' (face up); s.trick remembers who played what.
     TL.tricks.start(s, leader)                       a new trick, led by that seat
     TL.tricks.legal(s, hand, o)                      the cards in a hand that may be played (follow suit if you can)
     TL.tricks.play(s, seat, piece, o)                plays it (refuses a card that must not be played)
     TL.tricks.winner(s, o)                           who wins the trick so far: trumps beat the suit led
     TL.tricks.finish(s, o)                           the cards go to won@winner; the winner leads the next trick
   o.suit(card) and o.rank(card) read cards (default: the standard deck, ace high), o.trump a suit (or null),
   o.mustFollow (default true), o.seats (how many play to each trick).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const Z = () => TL.zones;
  const no = msg => { throw TL.illegal(msg); };
  const opts = o => Object.assign({ suit: c => TL.deck52.suit(c), rank: c => TL.deck52.value(c, { aceHigh: true }), trump: null, mustFollow: true }, o);

  function start(s, leader) {
    if (!Z().has(s, 'trick')) Z().make(s, 'trick', { kind: 'row', face: 'up', owner: null });
    s.trick = { leader, plays: [], led: null };
    return s.trick;
  }
  function legal(s, hand, o0 = {}) {
    const o = opts(o0), t = s.trick, cards = Array.isArray(hand) ? hand : Z().items(s, hand);
    if (!t || !t.led || !o.mustFollow) return cards.slice();
    const follow = cards.filter(c => o.suit(c) === t.led);
    return follow.length ? follow : cards.slice();
  }
  function play(s, seat, piece, o0 = {}) {
    const o = opts(o0), t = s.trick || no('no trick is on');
    if (t.plays.some(p => p.seat === seat)) no('you have played to this trick');
    const from = Z().where(s, piece);
    if (o.hand && !legal(s, o.hand, o).includes(piece)) no('you must follow suit');
    if (!t.led) t.led = o.suit(piece);
    Z().move(s, piece, 'trick', { face: 'up' });
    t.plays.push({ seat, piece, from });
  }
  function winner(s, o0 = {}) {
    const o = opts(o0), t = s.trick;
    if (!t || !t.plays.length) return null;
    const score = p => (o.trump && o.suit(p.piece) === o.trump ? 200 : o.suit(p.piece) === t.led ? 100 : 0) + o.rank(p.piece);
    return t.plays.reduce((best, p) => (score(p) > score(best) ? p : best)).seat;
  }
  const complete = (s, n) => !!s.trick && s.trick.plays.length >= n;
  function finish(s, o0 = {}) {
    const w = winner(s, o0);
    const pile = Z().at(o0.won || 'won', w);
    if (!Z().has(s, pile)) Z().make(s, pile, { kind: 'pile', face: 'down', owner: w });
    Z().moveAll(s, 'trick', pile, { face: 'down' });
    const plays = s.trick.plays;
    start(s, w);
    return { winner: w, plays };
  }

  TL.tricks = { start, legal, play, winner, complete, finish };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.tricks;
})(typeof window !== 'undefined' ? window : globalThis);
