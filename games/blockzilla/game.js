/* =====================================================================
   Blockzilla on the engine (TL.defineGame). The rules are rules.js, the computer players bots.js, the screens table.js and theme.js.
   ===================================================================== */
const BlockzillaGame = (() => {
  const D = GAME_DATA, E = BlockRules, P = BlockzillaPieces;
  return TL.defineGame({
    id: 'blockzilla', version: 1, title: D.title, tagline: 'Claim the biggest block in town.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players[0], max: D.players[1], colours: ['Green', 'Orange', 'Blue', 'Pink'] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table', hidden: false,
    table: BlockzillaTable,
    help: 'Take turns placing pieces on any empty space. They need not touch each other.\n\nWhen all the pieces are placed, whoever has the largest connected area wins. Corners do not connect. A tie goes to the second largest area, and so on.\n\nWhoever goes first places fewer pieces on their first turn.',
    setup: o => E.setup(o),
    campaign: { title: 'Campaign', linear: true, levels: D.campaign.map((l, i) => ({ id: l.id, name: l.name, blurb: l.what, index: i })) },
    campaignResult: s => { const W = E.winners(s); return s.camp !== undefined && W.length === 1 && W[0] === 0 ? { beat: D.campaign[s.camp].id } : {}; },          // (a tie beats nobody)
    moves: { place: (s, m, c) => E.place(s, m.cell, c.seat), next: { anytime: true, run: s => E.next(s) } },
    legalMoves: (s, seat) => (s.phase === 'scored' ? (s.people.includes(seat) ? [{ move: 'next', ui: { tap: 'next' } }] : []) : s.phase === 'play' && seat === s.turn ? E.open(s).map(cell => ({ move: 'place', args: { cell } })) : []),
    active: s => (s.phase === 'over' ? [] : s.phase === 'scored' ? s.people.slice() : [s.turn]),
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: E.winners(s) } : null),
    resultText: (s, names) => ({ title: E.winners(s).map(i => names[i]).join(' and ') + ' won', lines: s.places.map(x => `${names[x.seat]}: ${x.sizes[0]}`) }),
    bots: BlockBots,
    botWait: s => (s.more > 1 ? 450 : 650),
    score: (s, seat) => E.sizes(s, seat)[0] || 0,          // (only for the fairness tool: does whoever is ahead early win?)
    // Undo takes back your own pieces, until your turn is over
    undoStops: TL.changed(s => [s.turn, s.game, s.phase]),
    sounds: { place: 'piece', next: 'draw' },
    banner: v => (v.phase === 'play' ? `Place ${v.more}` : 'Game over'),
    check(s) { const on = Object.values(s.on); for (let i = 0; i < s.seats; i++) if (on.filter(x => x === i).length + s.left[i] !== E.pieces(s.cfg, s.seats)) return 'a piece is lost'; return null; },
  });
})();
