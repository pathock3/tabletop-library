/* =====================================================================
   This Means WAR! on the engine (TL.defineGame). The rules and the computer are the old game's own scripts, unchanged
   (rules.js is its Engine, bots.js its Bots), so every game comes out exactly as it did; the table is laid
   out in table.js from the engine's parts.
   The state is { g, mode, human, level }: the old game's own state, and what the old page saved with it (against the computer
   or pass and play, and which side you are; level: easy, medium or hard, the computer's). Every action at this screen is one move, made by the screen's seat, as v1
   made them: yours, the other side's in pass and play, and the computer's (its screen plays it at v1's pace). The old
   rules say whose action it is and refuse anything else. The old game's own one-step undo stays as it was.
   Pass and play is two seats (side 0 and side 1), so it can also be played online, each side on its own device, where
   neither sees the other's hand: there a move is refused unless it is made by the side whose action it is.
   Play online begins with picking: [red's faction, blue's], each chosen on its own device (the move faction) and unseen by
   the other until both have; only then are the decks dealt. Until then g is a game nobody plays.
   ===================================================================== */
const ThisMeansWarGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA;
  // a repeatable random number for the computer's choice offered as the move to make (the tests' random player)
  const rngOf = s => { let a = (s.g.rng ^ (s.g.turns * 2654435761)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function candidates(s) {
    const g = s.g; E.use(g); const p = E.actor(g); if (p == null) return [];
    const a = B.nextAction(E.viewFor(g, p), rngOf(s), 'medium');
    return a ? [{ move: 'act', args: { a } }] : [];
  }
  const news = TL.changed(s => [s.g.rng, s.g.revealN || 0, s.g.decks.map(d => d.length), s.g.step === 'battle']);
  return TL.defineGame({
    id: 'this-means-war', version: 1,
    title: D.title, tagline: D.texts.tagline, credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 2 },          // (against the computer: you; pass and play: the two sides)
    hidden: false,          // (at one shared screen the table hands the device over itself, with its own cover)
    components: ThisMeansWarPieces.components, faces: ThisMeansWarPieces.faces, layout: ThisMeansWarPieces.layout,
    theme: 'felt',
    table: ThisMeansWarTable,
    help: D.texts.help.join('\n\n'),
    // options: { mode: ai | pass, factions: [red, blue], map, level }, as v1's side and board pick chose them; net: online, where each side chooses its own faction
    setup: o => {
      const opt = o.options || {}, mode = opt.mode === 'pass' ? 'pass' : 'ai';
      const s = { g: E.createGame({ first: mode === 'ai' ? 1 : 0, factions: opt.factions, map: opt.map || 'small', seed: o.seed | 0 }), mode, human: 1 };
      if (mode === 'ai') s.level = ['easy', 'hard'].includes(opt.level) ? opt.level : 'medium';
      if (mode === 'pass' && (o.players || []).length === 2) s.players2 = true;          // (a side for each seat)
      if (s.players2 && opt.net) { s.net = true; s.seed = o.seed | 0; s.picking = [null, null]; }
      return s;
    },
    atOnce: s => !!s.picking,
    active: s => { if (s.picking) return [0, 1].filter(i => !s.picking[i]); if (s.mode !== 'pass') return [0]; E.use(s.g); const p = E.actor(s.g); return [p == null ? 0 : p]; },
    isOver: () => false,          // (v1's own end screen)
    moves: { faction: (s, m, c) => {
      if (!s.picking || s.picking[c.seat]) return 'not now'; if (!E.offered.some(f => f.id === m.id)) return 'no such faction';
      s.picking[c.seat] = m.id; if (!s.picking.every(Boolean)) return;
      s.g = E.createGame({ first: 0, factions: s.picking, map: s.g.map, seed: s.seed }); delete s.picking; delete s.seed;
    }, act: { anytime: true, run: (s, m, c) => {
      if (s.picking) return 'the factions are not chosen yet';
      E.use(s.g); const a = m.a || {};
      // two sides, two seats (pass and play, or online): each side acts only for itself
      if (s.mode === 'pass' && c && c.seat >= 0 && s.players2) { const who = E.actor(s.g); if (who != null && c.seat !== who) return 'not your side'; }
      const r = E.apply(s.g, a); if (!r.ok) return r.error;
    } } },
    candidates: (s, seat) => (s.picking ? E.offered.map(f => ({ move: 'faction', args: { id: f.id } })) : candidates(s)),
    // (picking: your own faction, and only whether the other side has chosen)
    viewFor: (s, seat) => Object.assign({ g: s.g, mode: s.mode, human: s.human, level: s.level || 'medium' }, s.net ? { net: true } : {}, s.picking ? { picking: s.picking.map((f, i) => (i === seat ? f : !!f)) } : {}),
    describe: m => (m.args && m.args.a && m.args.a.type) || m.move,
    // what Undo may not take back: the computer's move, a card drawn or dealt by chance, a castle turned over, a battle begun
    undoStops: (a, b) => { if (a.picking) return true; E.use(a.g); return a.mode === 'ai' && E.actor(a.g) === 1 - a.human ? 'played' : news(a, b); },
  });
})();
