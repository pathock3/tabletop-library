/* =====================================================================
   TL MELDS: sets and runs, as in the rummy family.  No DOM.
   Works on any cards: o.rank(card) and o.suit(card) read them (default: the standard deck, TL.deck52), and
   o.wild(card) says whether a card is wild (default: jokers).
     isSet(cards, { min: 3 })                         same rank (o.sameColour / o.distinctSuits optional)
     isRun(cards, { min: 3, aceLow: true, aceHigh: true, sameSuit: true, sameColour: false })
     find(hand, o)                                    every set and run that can be made from a hand
     arrangeRun(cards, o)                             the run in order with each wild's stand-in rank, or null
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const D = () => TL.deck52;
  const opts = o => Object.assign({ min: 3, aceLow: true, aceHigh: true, sameSuit: true, rank: c => D().rank(c), suit: c => D().suit(c), colour: c => D().colour(c), wild: c => D().isJoker(c) }, o);

  function isSet(cards, o0 = {}) {
    const o = opts(o0); if (cards.length < o.min) return false;
    const real = cards.filter(c => !o.wild(c)); if (!real.length) return !!o.allWild;
    if (o.maxWild !== undefined && cards.length - real.length > o.maxWild) return false;
    if (!real.every(c => o.rank(c) === o.rank(real[0]))) return false;
    if (o.distinctSuits && new Set(real.map(o.suit)).size !== real.length) return false;
    if (o.sameColour && new Set(real.map(o.colour)).size > 1) return false;
    return true;
  }
  // tries the ace low (1) and, if allowed, high (14)
  function arrangeRun(cards, o0 = {}) {
    const o = opts(o0); if (cards.length < o.min) return null;
    const wild = cards.filter(o.wild), real = cards.filter(c => !o.wild(c));
    if (o.maxWild !== undefined && wild.length > o.maxWild) return null;
    if (!real.length) return null;
    if (o.sameSuit && new Set(real.map(o.suit)).size > 1) return null;
    if (o.sameColour && new Set(real.map(o.colour)).size > 1) return null;
    const tries = [];
    if (o.aceLow !== false) tries.push(c => o.rank(c));
    if (o.aceHigh) tries.push(c => (o.rank(c) === 1 ? 14 : o.rank(c)));
    for (const r of tries) {
      const sorted = real.slice().sort((a, b) => r(a) - r(b)), ranks = sorted.map(r);
      if (new Set(ranks).size !== ranks.length) continue;
      const span = ranks[ranks.length - 1] - ranks[0] + 1, gaps = span - ranks.length;
      if (gaps > wild.length) continue;
      let spare = wild.length - gaps, lo = ranks[0];
      const maxTop = o.aceHigh ? 14 : 13;
      let hi = ranks[ranks.length - 1]; while (spare > 0 && hi < maxTop) { hi++; spare--; } while (spare > 0 && lo > 1) { lo--; spare--; }
      if (spare > 0) continue;
      const out = [], w = wild.slice(); let k = 0;
      for (let v = lo; v <= hi; v++) { if (ranks[k] === v) out.push({ card: sorted[k++], as: v }); else out.push({ card: w.shift(), as: v, wild: true }); }
      return out;
    }
    return null;
  }
  const isRun = (cards, o) => !!arrangeRun(cards, o);
  const isMeld = (cards, o) => isSet(cards, o) || isRun(cards, o);

  // every subset of a hand (up to o.maxSize, default 7) that is a set or a run, largest first
  function find(hand, o0 = {}) {
    const o = opts(o0), max = Math.min(hand.length, o.maxSize || 7), out = [];
    const rec = (start, pick) => {
      if (pick.length >= o.min) { if (isSet(pick, o)) out.push({ kind: 'set', cards: pick.slice() }); else if (isRun(pick, o)) out.push({ kind: 'run', cards: pick.slice() }); }
      if (pick.length === max) return;
      for (let i = start; i < hand.length; i++) { pick.push(hand[i]); rec(i + 1, pick); pick.pop(); }
    };
    if (hand.length <= 14) rec(0, []);
    return out.sort((a, b) => b.cards.length - a.cards.length);
  }
  // can a card be added to a meld already on the table?
  const canLayOff = (meld, card, o) => isMeld(meld.concat(card), o);

  TL.melds = { isSet, isRun, isMeld, arrangeRun, find, canLayOff };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.melds;
})(typeof window !== 'undefined' ? window : globalThis);
