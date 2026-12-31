/* =====================================================================
   Advanced Counting on the engine (TL.defineGame). The rules are the original game's own script, unchanged (rules.js is its
   Engine), so every round comes out exactly as it did; the table is laid out in table.js from the engine's parts.
   The state is { r }: the round on the table, the original game's own round as it always was. A game is one climb (or one
   practice round): Next level deals the next level as a move. The clock is the device's: each move carries the time it
   was made (now, in milliseconds), as the original screen passed it in, so a round plays back and goes online exactly.
   ===================================================================== */
const AdvancedCountingGame = (() => {
  const E = Engine, D = GAME_DATA;
  const num = (v, d) => (Number.isFinite(+v) ? +v : d);
  const deal = (o, seed) => E.newRound({ levelIndex: Math.max(0, Math.min(E.levelCount() - 1, num(o.levelIndex, 0) | 0)), practice: !!o.practice, seed: seed >>> 0, now: num(o.now, 0) });
  // what you could do now (for the tests and the random player): tap any card, or turn them all down
  function candidates(s) {
    const r = s.r, now = num(r.acc, 0) + 1000, out = r.layout.map((n, pos) => ({ move: 'tap', args: { pos, now } }));
    if (E.primaryLabel(r)) out.push({ move: 'flip', args: { now } });
    if (r.phase === 'done') out.push({ move: 'deal', args: { levelIndex: r.levelIndex, practice: r.practice, seed: r.seed + 1, now } });          // (Again: the same level once more)
    if (r.phase === 'done' && !r.practice && r.levelIndex + 1 < E.levelCount()) out.push({ move: 'deal', args: { levelIndex: r.levelIndex + 1, practice: false, seed: r.seed + 1, now } });
    return out;
  }
  return TL.defineGame({
    id: 'advanced-counting', version: 1,
    title: D.title, tagline: D.texts.tagline, credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 1 },
    components: AdvancedCountingPieces.components, faces: AdvancedCountingPieces.faces, layout: AdvancedCountingPieces.layout,
    theme: 'felt',
    table: AdvancedCountingTable,
    // one bar for every number, higher as you count; the rest is the shared set's
    soundBook: ({ pluck }) => ({ chime: { level: 1.18, v: pluck(0, .5, .26).concat(pluck(12, .34, .16)), db: .5, room: 'cue' } }),
    help: D.texts.rulesLines.join('\n\n'),
    // options: which level, practice or the climb, and when the clock starts (the device's time); the seed deals the cards
    setup: o => ({ r: deal(o.options || {}, o.seed) }),
    active: () => [0],
    isOver: () => false,
    moves: {
      deal: (s, m) => { if (s.r.phase !== 'done') return 'finish this level first'; s.r = deal(m, num(m.seed, s.r.seed + 1)); },
      tap: (s, m) => { const res = E.tapCard(s.r, m.pos, num(m.now, 0)); if (res.type === 'ignored') return 'nothing to turn'; return res; },
      flip: (s, m) => (E.flip(s.r, num(m.now, 0)) ? undefined : 'nothing to turn down'),
      pause: (s, m) => { if (s.r.phase === 'done' || s.r.paused) return 'not running'; E.pause(s.r, num(m.now, 0)); },
      resume: (s, m) => { if (!s.r.paused) return 'not paused'; E.resume(s.r, num(m.now, 0)); },
    },
    candidates: s => candidates(s),
    // Undo turns back only cards turned while looking: a Flip, a tap while counting (so a mistake too), the clock and a level that was dealt stand, or the records would say nothing
    undoStops: (a, b) => a.r.seed !== b.r.seed || a.r.levelIndex !== b.r.levelIndex || a.r.paused !== b.r.paused || a.r.phase !== 'study' || b.r.phase !== 'study' || b.r.faceUp.every(f => !f) ? 'It counts, so it stands.' : false,
    viewFor: s => ({ r: s.r }),
    describe: m => ({ tap: 'Tap a card', flip: 'Turn them down', deal: 'Deal a level', pause: 'Pause', resume: 'Go on' }[m.move] || m.move),
    // nothing is hidden from the player in this game: what you see face down you have already seen
  });
})();
