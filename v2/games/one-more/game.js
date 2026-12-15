/* =====================================================================
   One More… in the toolkit's one shape (TL.defineGame), wrapping the game's own rules (the `Engine` script, unchanged).
   The page uses it to save and load (hooks.js); the tests use it to play thousands of random games.
   ===================================================================== */
const OneMoreGame = TL.defineGame({
  id: 'one-more',
  version: 1,
  seats: { min: GAME_DATA.players.min, max: GAME_DATA.players.max },
  setup: o => Engine.createGame({ players: o.seats, seed: o.seed }),
  // The old save leaves a finished game out; online play needs it too (the winning move has to reach the other device),
  // so a finished game is saved as the position before it ended plus how it ended.
  encode: s => (s.over
    ? Object.assign(Engine.serialize(Object.assign({}, s, { over: false, phase: 'turn' })), { final: { phase: s.phase, result: s.result } })
    : Engine.serialize(s)),
  decode: g => { const s = Engine.restore(g); if (g.final) Object.assign(s, { phase: g.final.phase, over: true, result: g.final.result }); return s; },
  active: s => (s.over ? [] : [s.current]),
  isOver: s => !!s.over,
  result: s => s.result,
  viewFor: (s, seat) => Engine.publicView(s, seat),
  moves: {
    draw: s => { if (!Engine.canDraw(s)) return 'you cannot dig now'; Engine.draw(s); },
    save: s => { if (!Engine.canSave(s)) return 'nothing to save'; Engine.save(s); },
    endTurn: s => { if (!Engine.canPass(s)) return 'you cannot pass now'; Engine.endTurn(s); },
  },
  legalMoves: s => [Engine.canDraw(s) && { move: 'draw' }, Engine.canSave(s) && { move: 'save' }, Engine.canPass(s) && { move: 'endTurn' }].filter(Boolean),
  reveals: (a, b) => b.draw.length < a.draw.length,          // a card came off the pile
  // the physical pieces and the table, ready for Tabletop Simulator (pieces.js; SPEC 3.8). Play never reads them.
  components: OneMorePieces.components, faces: OneMorePieces.faces, layout: OneMorePieces.layout,
});
if (typeof module !== 'undefined') module.exports = OneMoreGame;
