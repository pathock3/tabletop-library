/* =====================================================================
   Shadow Academy on the engine (TL.defineGame): the rules are rules.js, the computer players bots.js, the table table.js (drawn by the
   engine). A bare prototype of Patrick's deckbuilder duel: NOTES.md says what is his and what is a placeholder until he decides.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL, D = GAME_DATA, E = ShadowRules, P = ShadowAcademyPieces, R = D.rules, Z = TL.zones;

  const Game = TL.defineGame({
    id: 'shadow-academy', version: 1, title: D.title, tagline: 'Build the wild. Recruit your creatures. Win the duel.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 2, max: 2, colours: ['Purple', 'Teal'] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table',
    table: ShadowAcademyTable,          // the table, the main menu and the pop-ups (table.js, theme.js)
    // (the same in short, for the engine's own help page; the table's page, table.js, follows the rules chosen for this duel)
    help: [
      `Recruit creatures from your wild and break through your rival\u2019s ${R.shields} shields. One more strike after the last shield wins.`,
      `Each turn, the magic cards in your hand of ${R.hand} are magic to spend. Put it on cards in your wild, over several turns if you like: paid in full, a creature joins your side and a spell your deck.`,
      'Once a turn your fighter attacks, for free or harder for magic. Damage stays on a creature. An element does double damage to the one that is weak to it. Once a turn you may switch fighters; the one you switch in rests.',
      'When your turn ends a new card comes into your wild, and the oldest leaves it: one more turn to pay for it, then the magic on it is lost.',
    ].join('\n\n'),
    setup: o => E.setup({ rng: o.seed }, Game, o),
    moves: E.moves, legalMoves: E.legalMoves,
    active: s => (s.over ? [] : [s.turn]),
    result: s => (s.over ? (s.winner < 0 ? { winners: [0, 1], reason: s.why } : { winner: s.winner, reason: s.why }) : null),
    bots: ShadowBots,
    banner: v => (v.phase === 'shields' ? 'Choose your shields' : `Round ${v.round}`),
    resultText: (s, names) => ({ title: s.winner < 0 ? 'A draw' : (names[s.winner] === 'You' ? 'You win!' : names[s.winner] + ' wins!'), lines: names.map((n, i) => `${n}: ${Z.count(s, Z.at('shields', i))} shields left`) }),
    // Undo may not take back a card that was turned up, drawn or shuffled, nor a turn that has ended
    undoStops: TL.changed(s => [s.rng, s.turn, s.round, s.order.map(i => [Z.count(s, Z.at('wild', i)), Z.count(s, Z.at('shields', i))])]),
    sounds: { put: 'coin', buy: 'coin', shield: 'place', send: 'place', swap: 'flip', play: 'place', end: 'draw' },
    soundFor: (before, after, mv) => (mv.move !== 'fight' ? undefined : after.told[after.told.length - 1].what === 'crack' ? [{ name: 'roll', rate: .7 }, { name: 'miss', after: 500 }] : { name: 'roll', rate: mv.args.big ? .6 : .9 }),
    fxFor: (before, after) => after.told.filter(e => e.n > before.tells),          // (what happened, in order: table.js says how it looks)
    // the computer takes its time, so that you can see each thing it does; longer after a blow
    botWait: s => { const e = s.told[s.told.length - 1]; if (s.phase === 'shields') return 220; return !e ? 500 : ['hit', 'crack'].includes(e.what) ? 1700 : e.what === 'left' ? 1000 : 900; },
    score: (s, seat) => E.strength(s, seat),          // how strong a seat stands: only for the fairness tool (does whoever is ahead early win?)
    check(s) { const bad = Z.problems(s); if (bad.length) return bad[0]; if (Z.all(s).length !== total) return 'a card is lost'; if (s.magic < 0) return 'magic below nothing'; return null; },
  });
  const total = P.components.reduce((a, c) => a + c.count, 0);
  root.ShadowAcademyGame = Game;
  if (typeof module !== 'undefined' && module.exports) module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);
