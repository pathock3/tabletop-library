/* =====================================================================
   This Means WAR! on the engine (TL.defineGame). The rules and the computer are the old game's own scripts, unchanged
   (rules.js is its Engine, bots.js its Bots), so every game comes out exactly as it did; the screens are the v1 screens
   (look.js).
   The state is { g, mode, human }: the old game's own state, and what the old page saved with it (against the computer
   or pass and play, and which side you are). Every action at this screen is one move, made by the screen's seat, as v1
   made them: yours, the other side's in pass and play, and the computer's (its screen plays it at v1's pace). The old
   rules say whose action it is and refuse anything else. The old game's own one-step undo stays as it was.
   ===================================================================== */
const ThisMeansWarGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA;
  // a repeatable random number for the computer's choice offered as the move to make (the tests' random player)
  const rngOf = s => { let a = (s.g.rng ^ (s.g.turns * 2654435761)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function candidates(s) {
    const g = s.g; E.use(g); const p = E.actor(g); if (p == null) return [];
    const a = B.nextAction(E.viewFor(g, p), rngOf(s));
    return a ? [{ move: 'act', args: { a } }] : [];
  }
  return TL.defineGame({
    id: 'this-means-war', version: 1,
    title: D.title, tagline: D.texts.tagline, credits: 'By Patrick Blim-Hockberger',
    seats: { min: 1, max: 1 },
    components: ThisMeansWarPieces.components, faces: ThisMeansWarPieces.faces, layout: ThisMeansWarPieces.layout,
    theme: 'felt',
    // its own screens: the v1 screens themselves (look.js, look-ui.js), the engine running everything else
    look: (typeof window !== 'undefined' ? window : globalThis).ThisMeansWarLook, dock: { x: 'left', y: 'bottom' },
    help: D.texts.help.join('\n\n'),
    // options: { mode: ai | pass, factions: [red, blue], map }, as v1's side and board pick chose them
    setup: o => {
      const opt = o.options || {}, mode = opt.mode === 'pass' ? 'pass' : 'ai';
      return { g: E.createGame({ first: mode === 'ai' ? 1 : 0, factions: opt.factions, map: opt.map || 'small', seed: o.seed | 0 }), mode, human: 1 };
    },
    active: () => [0],
    isOver: () => false,          // (v1's own end screen)
    moves: { act: (s, m) => { E.use(s.g); const r = E.apply(s.g, m.a || {}); if (!r.ok) return r.error; } },
    candidates: s => candidates(s),
    viewFor: s => ({ g: s.g, mode: s.mode, human: s.human }),
    describe: m => (m.args && m.args.a && m.args.a.type) || m.move,
    reveals: (a, b) => a.g.rng !== b.g.rng || (a.g.revealN || 0) !== (b.g.revealN || 0),
  });
})();
