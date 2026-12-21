/* =====================================================================
   SAMPLE GAME: Crazy Eights, built only from the engine (SPEC 3.10). Copy this folder to start a new game.
   Everything a player sees and touches comes from the engine: the table, the hand, dragging cards, the draw pile,
   computer players, Undo, online play. This file is only the pieces, the setup, the moves and their ui hints.
   The rules (a well-known public-domain card game, used here only as an example):
     2 to 5 players. 7 cards each (5 each with 4 or 5 players). Play a card of the same suit or rank as the top
     of the discard pile, or an 8 at any time and name the next suit. If you cannot or will not play, draw one card:
     you may play it if it fits, otherwise pass. The first player with no cards left wins. If nobody can draw or play
     for a whole round, the player holding the fewest cards wins (ties go to the earlier seat).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL;
  const RULES = { handSize: { 2: 7, 3: 7, 4: 5, 5: 5 }, wild: 8 };          // the game's numbers, in one place
  const D52 = TL.deck52.make({ look: 'big' });
  const D = TL.deck52;
  const SUIT_NAME = { clubs: 'Clubs ♣', diamonds: 'Diamonds ♦', hearts: 'Hearts ♥', spades: 'Spades ♠' };

  const layout = {
    table: [700, 500],
    zones: {
      draw: { kind: 'pile', at: [-60, 0], label: 'Draw' },
      discard: { kind: 'pile', at: [60, 0], face: 'up', label: 'Discard' },
      hand: { kind: 'hand', owner: 'seat', at: [0, -40] },
    },
    setup: [{ deck: 'standard', zone: 'draw' }],
  };

  const top = s => TL.zones.top(s, 'discard');
  const fits = (s, card) => D.rank(card) === RULES.wild || D.suit(card) === s.suit || D.rank(card) === D.rank(top(s));
  const hand = seat => TL.zones.at('hand', seat);

  function endTurn(s, passed) {
    s.drew = null;
    s.passes = passed ? (s.passes || 0) + 1 : 0;
    const n = i => TL.zones.count(s, hand(i));
    const tally = () => TL.scoring.summary(s, { title: 'Cards left', low: true, rows: s.order.map(i => ({ seat: i, lines: [['Cards left', n(i)]] })) });
    if (s.passes >= s.order.length) { s.over = true; s.stuck = true; s.winner = s.order.slice().sort((a, b) => n(a) - n(b) || a - b)[0]; tally(); return; }
    if (!n(s.turn)) { s.over = true; s.winner = s.turn; tally(); return; }
    TL.turns.next(s);
  }

  const Game = TL.defineGame({
    id: 'sample-crazy-eights', title: 'Crazy Eights', tagline: 'A sample game built only from the engine', version: 1,
    seats: { min: 2, max: 5 },
    components: D52.components, faces: D52.faces, layout,
    theme: 'felt',
    help: 'Play a card of the same suit or the same number as the top of the discard pile.\n\nAn 8 can be played on anything: then you choose the next suit.\n\nIf you cannot play (or would rather not), tap the draw pile to draw one card. If it fits you may play it; otherwise tap Pass.\n\nThe first player to play all their cards wins.\n\nDrag a card onto the discard pile, or tap the card and then tap the pile.',
    // Learn by playing: a guided first game against two easy computers
    tutorial: { seed: 7, players: [{ kind: 'human', level: 'medium', name: 'You' }, { kind: 'bot', level: 'easy', name: 'Computer 2' }, { kind: 'bot', level: 'easy', name: 'Computer 3' }], steps: [
      { say: 'Get rid of all your cards first. A card can go on the discard pile when it matches the top card\u2019s suit or number. Eights match anything.' },
      { say: 'Drag a card that matches onto the discard pile. The cards you can play are lit.', move: 'play' },
      { say: 'Now the computers take their turns. When you have nothing that matches, tap the draw pile.', move: ['play', 'draw'] },
      { say: 'Keep going: play a match, or draw. After drawing you may play the card you drew, or pass.', move: ['play', 'draw', 'pass'] },
    ], done: 'You know the whole game now. The first to play their last card wins.' },
    tips: { start: 'Drag a card from your hand onto the discard pile, or tap the draw pile if you cannot play.', eight: 'You played an 8, so you chose the next suit.' },
    sounds: { draw: 'draw', play: 'place', pass: 'tap' },
    setup(o) {
      const s = { rng: o.seed, drew: null, over: false, winner: -1 };
      const random = TL.random(s);
      TL.zones.setup(s, Game, o.seats, random);
      TL.cards.deal(s, 'draw', 'hand', o.seats, RULES.handSize[o.seats]);
      // the first discard is never an 8, so the first suit is plain
      do { TL.cards.draw(s, 'draw', 'discard', 1, { face: 'up' }); } while (D.rank(top(s)) === RULES.wild && TL.zones.count(s, 'draw'));
      s.suit = D.suit(top(s));
      TL.turns.start(s, o.seats);
      return s;
    },
    moves: {
      play(s, { card, suit }, ctx) {
        TL.cards.mustHold(s, hand(ctx.seat), card);
        if (s.drew && card !== s.drew) return 'after drawing, only the card you drew may be played';
        if (!fits(s, card)) return 'it must match the suit or the number, or be an 8';
        TL.cards.play(s, card, 'discard', { face: 'up' });
        if (D.rank(card) === RULES.wild) { if (!D.SUITS.includes(suit)) return 'choose a suit'; s.suit = suit; } else s.suit = D.suit(card);
        endTurn(s);
      },
      draw(s, a, ctx) {
        if (s.drew) return 'you have drawn this turn';
        const got = TL.cards.draw(s, 'draw', hand(ctx.seat), 1, { reshuffle: 'discard', keepTop: true, random: ctx.random });
        if (!got.length) return 'there is nothing left to draw';
        s.drew = got[0];
      },
      pass(s) { const stuck = TL.zones.count(s, 'draw') + TL.zones.count(s, 'discard') <= 1; if (!s.drew && !stuck) return 'draw a card first'; endTurn(s, stuck); },
    },
    legalMoves(s, seat) {
      if (s.over || seat !== s.turn) return [];
      const out = [];
      for (const card of TL.zones.items(s, hand(seat))) {
        if (s.drew && card !== s.drew) continue;
        if (!fits(s, card)) continue;
        if (D.rank(card) === RULES.wild) for (const suit of D.SUITS) out.push({ move: 'play', args: { card, suit }, ui: { drag: card, to: 'discard', label: 'Next suit: ' + SUIT_NAME[suit] } });
        else out.push({ move: 'play', args: { card }, ui: { drag: card, to: 'discard' } });
      }
      const canDraw = TL.zones.count(s, 'draw') + TL.zones.count(s, 'discard') > 1;
      if (!s.drew && canDraw) out.push({ move: 'draw', ui: { tap: 'draw' } });
      if (s.drew || !canDraw) out.push({ move: 'pass', ui: { button: 'Pass', last: true } });
      return out;
    },
    active: s => (s.over ? [] : [s.turn]),
    result: s => ({ winner: s.winner }),
    score: (s, seat) => -TL.zones.count(s, hand(seat)) * 10 + TL.zones.items(s, hand(seat)).filter(c => D.rank(c) === RULES.wild).length * 3,
    tipsFor: (s, mv) => (mv.move === 'play' && mv.args.suit ? ['eight'] : []),
    banner(v, seat, info) {
      const suit = SUIT_NAME[v.suit] || '';
      if (v.over) return 'Game over';
      if (seat === v.turn) return (v.drew ? 'Play the card you drew, or Pass' : 'Your turn') + ' · suit: ' + suit;
      return (info.names[v.turn] || 'Player') + '\u2019s turn · suit: ' + suit;
    },
    resultText: (s, names) => ({ title: names[s.winner] + (names[s.winner] === 'You' ? ' win!' : ' wins!'), lines: [s.stuck ? 'Nobody could play, so the fewest cards left wins.' : 'They played their last card.'] }),
  });

  root.SampleGame = Game;
  if (typeof module !== 'undefined' && module.exports) module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);
