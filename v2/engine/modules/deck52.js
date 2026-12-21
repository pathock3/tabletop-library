/* =====================================================================
   TL DECK52: the standard deck of 52 cards, with jokers, one or several decks shuffled together.  No DOM.
     const D = TL.deck52.make({ decks: 2, jokers: 2, look: 'classic' })     -> { components, faces } (SPEC 3.8)
   Ids: hearts-a, hearts-2 … hearts-10, hearts-j, hearts-q, hearts-k (same for clubs, diamonds, spades), joker.
   Each component's count is the number of decks (jokers: jokers per deck × decks), so copies are hearts-a#1, #2...
   rank(piece) 1..13 (ace 1, jack 11, queen 12, king 13; joker 0), value(piece, { aceHigh }) 14 for a high ace.
   Looks: 'classic' (corner indexes and pips) and 'big' (one huge rank and suit, easy to read across a table).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const SUITS = ['clubs', 'diamonds', 'hearts', 'spades'];
  const SYM = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' };
  const RANKS = ['a', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'j', 'q', 'k'];
  const NAMES = { a: 'Ace', j: 'Jack', q: 'Queen', k: 'King' };
  const red = suit => suit === 'hearts' || suit === 'diamonds';

  const parse = piece => { const id = String(piece).split('#')[0]; if (id === 'joker') return { suit: null, rank: 0, joker: true }; const [suit, r] = id.split('-'); return { suit, rank: RANKS.indexOf(r) + 1, joker: false }; };
  const suit = p => parse(p).suit;
  const rank = p => parse(p).rank;
  const isJoker = p => parse(p).joker;
  const colour = p => { const x = parse(p); return x.joker ? null : red(x.suit) ? 'red' : 'black'; };
  const value = (p, o = {}) => { const r = rank(p); return r === 1 && o.aceHigh ? 14 : r; };
  const name = p => { const x = parse(p); if (x.joker) return 'Joker'; const r = RANKS[x.rank - 1]; return (NAMES[r] || r) + ' of ' + x.suit[0].toUpperCase() + x.suit.slice(1); };
  const compare = (a, b, o = {}) => value(a, o) - value(b, o);

  const xml = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function frame(w, h, inner, fill = '#fbf7ee') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}"><rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="3.5" fill="${fill}" stroke="#2b2b2b" stroke-width="0.6"/>${inner}</svg>`;
  }
  const t = (x, y, size, ink, text, extra = '') => `<text x="${x}" y="${y}" font-family="Georgia, 'Times New Roman', serif" font-size="${size}" fill="${ink}" text-anchor="middle" dominant-baseline="central"${extra}>${xml(text)}</text>`;
  // pip positions (as fractions of the card) for 1..10
  const PIPS = { 1: [[.5, .5]], 2: [[.5, .2], [.5, .8]], 3: [[.5, .2], [.5, .5], [.5, .8]], 4: [[.3, .2], [.7, .2], [.3, .8], [.7, .8]],
    5: [[.3, .2], [.7, .2], [.5, .5], [.3, .8], [.7, .8]], 6: [[.3, .2], [.7, .2], [.3, .5], [.7, .5], [.3, .8], [.7, .8]],
    7: [[.3, .2], [.7, .2], [.5, .35], [.3, .5], [.7, .5], [.3, .8], [.7, .8]], 8: [[.3, .2], [.7, .2], [.5, .35], [.3, .5], [.7, .5], [.5, .65], [.3, .8], [.7, .8]],
    9: [[.3, .2], [.7, .2], [.3, .4], [.7, .4], [.5, .5], [.3, .6], [.7, .6], [.3, .8], [.7, .8]], 10: [[.3, .2], [.7, .2], [.5, .3], [.3, .4], [.7, .4], [.3, .6], [.7, .6], [.5, .7], [.3, .8], [.7, .8]] };
  const LOOKS = {
    classic(c, W, H) {
      const x = parse(c.id), ink = x.joker ? '#5b2a86' : red(x.suit) ? '#c8102e' : '#1b1b1b';
      if (x.joker) return frame(W, H, t(W / 2, H / 2, 13, ink, '★') + t(W / 2, H * .78, 6, ink, 'JOKER', ' font-weight="700" letter-spacing="1"') + t(6, 7, 5, ink, '★'));
      const r = RANKS[x.rank - 1].toUpperCase(), sym = SYM[x.suit];
      let mid = '';
      if (x.rank >= 11) mid = `<rect x="${W * .2}" y="${H * .17}" width="${W * .6}" height="${H * .66}" rx="2" fill="none" stroke="${ink}" stroke-width="0.6"/>` + t(W / 2, H * .42, 22, ink, r, ' font-weight="700"') + t(W / 2, H * .66, 14, ink, sym);
      else for (const [px, py] of PIPS[x.rank]) mid += t(W * px, H * py, x.rank === 1 ? 26 : 10, ink, sym);
      const idx = t(6, 7.5, 6.5, ink, r, ' font-weight="700"') + t(6, 14, 5.5, ink, sym);
      return frame(W, H, idx + `<g transform="rotate(180 ${W / 2} ${H / 2})">${idx}</g>` + mid);
    },
    big(c, W, H) {
      const x = parse(c.id), ink = x.joker ? '#5b2a86' : red(x.suit) ? '#c8102e' : '#1b1b1b';
      if (x.joker) return frame(W, H, t(W / 2, H * .45, 30, ink, '★') + t(W / 2, H * .78, 8, ink, 'JOKER', ' font-weight="800"'));
      const r = RANKS[x.rank - 1].toUpperCase();
      return frame(W, H, t(W / 2, H * .36, 34, ink, r, ' font-weight="800"') + t(W / 2, H * .7, 30, ink, SYM[x.suit]) + t(7, 8, 7, ink, r, ' font-weight="800"'));
    },
  };
  const BACKS = {
    classic: (c, W, H) => frame(W, H, `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="2.5" fill="#1f4e9c"/>` + Array.from({ length: 9 }, (_, i) => `<line x1="4" y1="${4 + i * (H - 8) / 8}" x2="${W - 4}" y2="${4 + (i + 1) * (H - 8) / 8}" stroke="#3d6fc4" stroke-width="1.2"/>`).join(''), '#fbf7ee'),
    red: (c, W, H) => frame(W, H, `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="2.5" fill="#a3172f"/>` + `<circle cx="${W / 2}" cy="${H / 2}" r="${W / 4}" fill="none" stroke="#f3c" stroke-opacity=".4" stroke-width="1.5"/>`, '#fbf7ee'),
  };
  function addLook(name, draw) { LOOKS[name] = draw; }

  // o: decks (1), jokers per deck (0), size ('poker'), deck id ('standard'), look ('classic'), back ('classic')
  function make(o = {}) {
    const decks = o.decks || 1, size = o.size || 'poker', deck = o.deck || 'standard';
    const [W, H] = (TL.components && TL.components.SIZES[size]) || [63, 88];
    const look = LOOKS[o.look || 'classic'] || (typeof o.look === 'function' ? o.look : LOOKS.classic);
    const backDraw = BACKS[o.back || 'classic'] || (typeof o.back === 'function' ? o.back : BACKS.classic);
    const components = [], faces = { [deck + '-face']: c => look(c, W, H), [deck + '-back']: c => backDraw(c, W, H) };
    for (const su of SUITS) for (const r of RANKS) components.push({ id: su + '-' + r, kind: 'card', deck, count: decks, name: name(su + '-' + r), size, face: deck + '-face', back: deck + '-back', suit: su, rank: RANKS.indexOf(r) + 1 });
    if (o.jokers) components.push({ id: 'joker', kind: 'card', deck, count: o.jokers * decks, name: 'Joker', size, face: deck + '-face', back: deck + '-back', rank: 0 });
    return { components, faces };
  }

  TL.deck52 = { SUITS, RANKS, SYM, make, addLook, suit, rank, value, colour, name, isJoker, compare, parse, looks: () => Object.keys(LOOKS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.deck52;
})(typeof window !== 'undefined' ? window : globalThis);
