/* Memorize Pi on the engine (TL.defineGame). The rules are rules.js, the table is table.js, its colours theme.js. The state is { s }. */
const MemorizePiGame = (() => {
  const E = Engine, D = GAME_DATA, WORDS = { flip: 'Flip a card', up: 'Flip all up', down: 'Flip all down', miss: 'I messed up', next: 'Next row', stop: 'Stop', finish: 'Finish', again: 'Try again', practice: 'Practice the row' };
  const moves = {}; for (const m of Object.keys(WORDS)) moves[m] = (st, a) => E.move(st.s, m, a && a.i);
  return TL.defineGame({
    id: 'memorize-pi', version: 1,
    title: D.title, tagline: 'Learn 100 digits of pi, one row at a time.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 1 },
    components: MemorizePiPieces.components, faces: MemorizePiPieces.faces, layout: MemorizePiPieces.layout,
    theme: 'felt',
    reload: 'table',          // (an iPad that loads the page again by itself must not end a long run)
    table: MemorizePiTable, undoRow: false,          // (no Undo: a flip is taken back by flipping again)
    help: 'Learn a row: tap it. Flip all up and study. Then flip all down.\n\nCheckpoints: say each digit, then flip its card to check. Flip all ten with no mistakes to clear the row.\n\nGauntlet: start at 3. and see how far you get.\n\nMade a mistake? Tap I messed up. The digit to learn gets a red frame.',
    setup: o => ({ s: E.newState(o.options || {}) }),
    active: () => [0],
    isOver: () => false,
    moves,
    // (all from the shared set: this game is about the digits)
    soundFor: (before, after, mv) => ({ flip: 'flip', up: 'shuffle', down: 'shuffle', next: 'draw', again: 'draw', practice: 'draw', miss: 'miss' }[mv.move] || null),
    candidates: st => {
      const s = st.s, out = [], A = (move, args) => out.push({ move, args: args || {} });
      if (s.mode === 'row' && s.phase === 'play') { s.up.forEach((_, i) => A('flip', { i })); A('up'); A('down'); if (s.live) A('miss'); }
      else if (s.mode === 'row') { A('miss'); if (s.row + 1 < E.ROWS) A('next'); }
      else { if (s.phase === 'run') A('flip'); if (s.phase !== 'over' && s.n) A('miss'); if (s.phase === 'run' && s.n) A('stop'); if (s.phase === 'party') A('finish'); if (s.phase === 'over') A('again'); if (E.missedAt(s) >= 0) A('practice'); }
      return out;
    },
    viewFor: st => ({ s: st.s }),
    describe: m => WORDS[m.move] || m.move,
  });
})();
