/* =====================================================================
   TL DECK52: the standard deck of 52 cards, with jokers, one or several decks shuffled together.  No DOM.
     const D = TL.deck52.make({ decks: 2, jokers: 2, look: 'classic' })     -> { components, faces } (SPEC 3.8)
   Ids: hearts-a, hearts-2 … hearts-10, hearts-j, hearts-q, hearts-k (same for clubs, diamonds, spades), joker.
   Each component's count is the number of decks (jokers: jokers per deck × decks), so copies are hearts-a#1, #2...
   rank(piece) 1..13 (ace 1, jack 11, queen 12, king 13; joker 0), value(piece, { aceHigh }) 14 for a high ace.
   Part of a deck: make({ suits: ['hearts'], ranks: ['a', '7', 'k'] }).  Two decks out of one, the red and the black cards, each with its own back: make({ split: true })
   (the decks are then called red and black).  ids({ suits, ranks, decks }) lists the pieces, 'hearts-7#1' and so on, for a game that lays its zones out itself.
   Looks: 'classic' (corner indexes and pips, a crowned letter on the court cards) and 'big' (one huge rank and suit, easy to read across a table or when it is small).
   Backs: 'classic' (blue), 'red', 'black', 'green', or a colour of your own: { fill, mark: svg inside a box of 40 by 40 }.
   svg(piece, { look })  and  backSvg(back)  are the same drawings for a screen; in a game's own table the part t.playing draws them (engine/scene-cards.js).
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
  // the four suits, drawn in a box of 20 by 20 around the middle (never letters: a tablet may show those as emoji)
  const SUIT = {
    hearts: 'M0 9C-4 5 -9 1 -9 -4C-9 -9 -2 -10 0 -5C2 -10 9 -9 9 -4C9 1 4 5 0 9Z', diamonds: 'M0 -10L7.500 0L0 10L-7.500 0Z',
    spades: 'M0 -10C4 -5 9 -2 9 3C9 7.500 3 8 1.200 4.500C1.300 7 2 8.500 3.500 10H-3.500C-2 8.500 -1.300 7 -1.200 4.500C-3 8 -9 7.500 -9 3C-9 -2 -4 -5 0 -10Z',
    clubs: 'M1.200 3.500C1.300 6.500 2 8.500 3.500 10H-3.500C-2 8.500 -1.300 6.500 -1.200 3.500C-3 6.500 -9 6 -9 1.500C-9 -2 -6 -3.500 -3.600 -2.800C-6 -6 -3.500 -10 0 -10C3.500 -10 6 -6 3.600 -2.800C6 -3.500 9 -2 9 1.500C9 6 3 6.500 1.200 3.500Z',
  };
  const pip = (su, x, y, size, ink, turn) => `<path transform="translate(${x} ${y})${turn ? ' rotate(180)' : ''} scale(${Math.round(size / 20 * 1000) / 1000})" d="${SUIT[su]}" fill="${ink}"/>`;
  // pip positions (as fractions of the card) for 1..10
  const PIPS = { 1: [[.5, .5]], 2: [[.5, .2], [.5, .8]], 3: [[.5, .2], [.5, .5], [.5, .8]], 4: [[.3, .2], [.7, .2], [.3, .8], [.7, .8]],
    5: [[.3, .2], [.7, .2], [.5, .5], [.3, .8], [.7, .8]], 6: [[.3, .2], [.7, .2], [.3, .5], [.7, .5], [.3, .8], [.7, .8]],
    7: [[.3, .2], [.7, .2], [.5, .35], [.3, .5], [.7, .5], [.3, .8], [.7, .8]], 8: [[.3, .2], [.7, .2], [.5, .35], [.3, .5], [.7, .5], [.5, .65], [.3, .8], [.7, .8]],
    9: [[.3, .2], [.7, .2], [.3, .4], [.7, .4], [.5, .5], [.3, .6], [.7, .6], [.3, .8], [.7, .8]], 10: [[.3, .2], [.7, .2], [.5, .3], [.3, .4], [.7, .4], [.3, .6], [.7, .6], [.5, .7], [.3, .8], [.7, .8]] };
  const LOOKS = {
    classic(c, W, H) {
      const x = parse(c.id), ink = x.joker ? '#5b2a86' : red(x.suit) ? '#c8102e' : '#1b1b1b';
      if (x.joker) return frame(W, H, t(W / 2, H / 2, 13, ink, '★') + t(W / 2, H * .78, 6, ink, 'JOKER', ' font-weight="700" letter-spacing="1"') + t(6, 7, 5, ink, '★'));
      const r = RANKS[x.rank - 1].toUpperCase();
      let mid = '';
      if (x.rank >= 11) {
        const crown = x.rank === 11 ? 'M-9 5L-7 -4Q0 -9 7 -4L9 5Z' : x.rank === 12 ? 'M-10 5L-11 -5L-5 -1L0 -8L5 -1L11 -5L10 5Z' : 'M-11 5L-11 -6L-5 -2L-1.500 -7V-11H1.500V-7L5 -2L11 -6L11 5Z';
        mid = `<rect x="${W * .2}" y="${H * .14}" width="${W * .6}" height="${H * .72}" rx="2" fill="${ink}" fill-opacity=".07" stroke="${ink}" stroke-width="0.7"/><path transform="translate(${W / 2} ${H * .27})" d="${crown}" fill="#e3b23c" stroke="${ink}" stroke-width=".8" stroke-linejoin="round"/>` + t(W / 2, H * .49, 25, ink, r, ' font-weight="700"') + pip(x.suit, W / 2, H * .72, 15, ink);
      } else for (const [px, py] of PIPS[x.rank]) mid += pip(x.suit, W * px, H * py, x.rank === 1 ? 26 : 10.500, ink, py > .5);
      const idx = t(6, 7.5, 7.500, ink, r, ' font-weight="700"') + pip(x.suit, 6, 14.500, 5.500, ink);
      return frame(W, H, idx + `<g transform="rotate(180 ${W / 2} ${H / 2})">${idx}</g>` + mid);
    },
    big(c, W, H) {
      const x = parse(c.id), ink = x.joker ? '#5b2a86' : red(x.suit) ? '#c8102e' : '#1b1b1b';
      if (x.joker) return frame(W, H, t(W / 2, H * .45, 30, ink, '★') + t(W / 2, H * .78, 8, ink, 'JOKER', ' font-weight="800"'));
      const r = RANKS[x.rank - 1].toUpperCase();
      return frame(W, H, `<text x="${W / 2}" y="${H * .33}" font-family="Arial, Helvetica, sans-serif" font-size="46" font-weight="800"${r === '10' ? ' textLength="46" lengthAdjust="spacingAndGlyphs"' : ''} fill="${ink}" text-anchor="middle" dominant-baseline="central">${r}</text>` + pip(x.suit, W / 2, H * .72, 32, ink));
    },
  };
  const plain = (fill, line, mark) => (c, W, H) => frame(W, H, `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="2.5" fill="${fill}"/>` + (mark ? `<svg x="${W / 2 - 20}" y="${H / 2 - 20}" width="40" height="40" viewBox="0 0 40 40">${mark}</svg><rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="1.5" fill="none" stroke="${line}" stroke-width=".8"/>`
    : `<circle cx="${W / 2}" cy="${H / 2}" r="${W / 4}" fill="none" stroke="${line}" stroke-width="1.5"/>${pip('spades', W / 2, H / 2, 14, line)}<rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="1.5" fill="none" stroke="${line}" stroke-width=".8"/>`));
  const BACKS = {
    classic: (c, W, H) => frame(W, H, `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="2.5" fill="#1f4e9c"/>` + Array.from({ length: 9 }, (_, i) => `<line x1="4" y1="${4 + i * (H - 8) / 8}" x2="${W - 4}" y2="${4 + (i + 1) * (H - 8) / 8}" stroke="#3d6fc4" stroke-width="1.2"/>`).join(''), '#fbf7ee'),
    red: plain('#a3172f', '#e08a97'), black: plain('#23272e', '#8b94a1'), green: plain('#1f6b45', '#8fcfab'),
  };
  const backOf = b => (typeof b === 'function' ? b : b && typeof b === 'object' ? plain(b.fill || '#1f4e9c', b.line || '#ffffff88', b.mark) : BACKS[b || 'classic'] || BACKS.classic);
  function addLook(name, draw) { LOOKS[name] = draw; }

  // o: decks (1), jokers per deck (0), suits, ranks (only these), split (the red and the black cards as two decks), size ('poker'), deck id ('standard'), look ('classic'), back ('classic'; with split { red, black })
  function make(o = {}) {
    const decks = o.decks || 1, size = o.size || 'poker', deck = o.deck || 'standard';
    const [W, H] = (TL.components && TL.components.SIZES[size]) || [63, 88];
    const look = LOOKS[o.look || 'classic'] || (typeof o.look === 'function' ? o.look : LOOKS.classic), B = o.split ? Object.assign({ red: 'red', black: 'black' }, o.back) : null, in_ = su => (B ? colour(su + '-a') : deck);
    const components = [], faces = { [deck + '-face']: c => look(c, W, H) }; for (const [k, b] of B ? Object.entries(B) : [[deck, o.back]]) { const draw = backOf(b); faces[k + '-back'] = c => draw(c, W, H); }
    for (const su of o.suits || SUITS) for (const r of o.ranks || RANKS) components.push({ id: su + '-' + r, kind: 'card', deck: in_(su), count: decks, name: name(su + '-' + r), size, face: deck + '-face', back: in_(su) + '-back', suit: su, rank: RANKS.indexOf(r) + 1 });
    if (o.jokers) components.push({ id: 'joker', kind: 'card', deck: B ? 'black' : deck, count: o.jokers * decks, name: 'Joker', size, face: deck + '-face', back: (B ? 'black' : deck) + '-back', rank: 0 });
    return { components, faces };
  }
  const ids = (o = {}) => (o.suits || SUITS).flatMap(su => (o.ranks || RANKS).flatMap(r => Array.from({ length: o.decks || 1 }, (_, k) => su + '-' + r + '#' + (k + 1))));
  const svg = (piece, o = {}) => (LOOKS[o.look || 'classic'] || LOOKS.classic)({ id: String(piece).split('#')[0] }, 63, 88), backSvg = b => backOf(b)({}, 63, 88);

  TL.deck52 = { SUITS, RANKS, SYM, make, ids, svg, backSvg, addLook, suit, rank, value, colour, name, isJoker, compare, parse, looks: () => Object.keys(LOOKS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.deck52;
})(typeof window !== 'undefined' ? window : globalThis);
