/* =====================================================================
   Torn Treasure in the toolkit's one shape (TL.defineGame), wrapping the game's own rules (the `Engine` and `Campaign`
   scripts, unchanged). The page uses it to save and load (hooks.js); the tests use it to play thousands of random games.
   A game is played on one level's board with that level's fossils, so the level travels with the save.
   ===================================================================== */
const FossilFrenzyGame = (() => {
  const LEVELS = GAME_DATA.campaign.levels;
  const dataOf = level => Campaign.gameData(LEVELS[level]);
  // The old engine refuses a move by throwing "Illegal: …"; the toolkit treats that as a refusal, not a bug.
  const run = fn => { try { fn(); } catch (e) { if (/^Illegal/.test(e.message)) throw TL.illegal(e.message.replace(/^Illegal: /, '')); throw e; } };
  const unmatched = s => s.tokens.filter(t => !t.matched);
  const hiddenOthers = s => s.tokens.filter(t => !t.matched && !s.turn.revealed.includes(t.id) && t.id !== s.turn.T);

  return TL.defineGame({
    id: 'fossil-frenzy',
    version: 1,
    seats: { min: GAME_DATA.players.min, max: GAME_DATA.players.max },
    // level: which campaign level's board and fossils (Pass & Play picks one by size)
    setup: o => { const level = o.level | 0; const s = Engine.createGame({ players: o.seats, seed: o.seed, data: dataOf(level) }); s._level = level; return s; },
    // The old save leaves a finished game out; online play needs it (the last match has to reach the other device),
    // so a finished game is saved as the position before it ended plus how it ended.
    encode: s => Object.assign(
      s.over ? Engine.serialize(Object.assign({}, s, { over: false })) : Engine.serialize(s),
      { level: s._level | 0 },
      s.over ? { final: { phase: s.phase, result: s.result } } : {}),
    decode: g => {
      const s = Engine.restore(g, { data: dataOf(g.level | 0) });
      s._level = g.level | 0;
      if (g.final) Object.assign(s, { over: true, phase: g.final.phase, result: g.final.result });
      return s;
    },
    active: s => (s.over ? [] : [s.current]),
    isOver: s => !!s.over,
    result: s => s.result,
    viewFor: (s, seat) => Engine.publicView(s, seat),
    moves: {
      peek: (s, a) => run(() => Engine.peek(s, a.tid)),
      flipOther: (s, a) => run(() => Engine.flipOther(s, a.tid)),
      flipOwn: s => run(() => Engine.flipOwn(s)),
      flipSecond: (s, a) => run(() => Engine.flipSecond(s, a.tid)),
      bank: (s, a) => run(() => Engine.bank(s, a.set | 0)),
      endTurn: s => { if (!Engine.status(s).canEnd) return 'you cannot end your turn yet'; Engine.endTurn(s); },
    },
    legalMoves: s => {
      const out = [], st = Engine.status(s);
      if (s.phase === 'action') {
        for (const t of unmatched(s)) out.push({ move: 'peek', args: { tid: t.id } });
        if (st.canBank) s.players[s.current].sets.forEach((x, i) => out.push({ move: 'bank', args: { set: i } }));
      }
      if (s.phase === 'peeked') for (const t of unmatched(s)) if (t.id !== s.turn.T) out.push({ move: 'flipOther', args: { tid: t.id } });
      if (st.canFlipOwn) out.push({ move: 'flipOwn' });
      if (st.canFlipSecond) for (const t of hiddenOthers(s)) out.push({ move: 'flipSecond', args: { tid: t.id } });
      if (st.canEnd) out.push({ move: 'endTurn' });
      return out;
    },
    // Something hidden was shown: a peek (to the player) or a flip (to everyone), including a computer player's whole turn.
    reveals: (a, b) => {
      const shown = s => s.turn.revealed.length + (s.turn.peeked !== null && s.turn.peeked !== undefined ? 1 : 0);
      return b.turnNo !== a.turnNo ? shown(b) > 0 : shown(b) > shown(a);
    },
    // the physical pieces and the table, ready for Tabletop Simulator (pieces.js; SPEC 3.8). Play never reads them.
    components: FossilFrenzyPieces.components, faces: FossilFrenzyPieces.faces, layout: FossilFrenzyPieces.layout,
  });
})();
if (typeof module !== 'undefined') module.exports = FossilFrenzyGame;
