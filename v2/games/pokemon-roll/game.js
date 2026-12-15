/* =====================================================================
   Pokémon Roll! in the toolkit's one shape (TL.defineGame), wrapping the game's own rules and computer player
   (the `Engine` and `Bots` scripts, unchanged). The page uses it to tell when something random happened (for fair
   Undo); the tests use it to play whole campaigns.
   One seat: the player. The computer's side plays itself after every move of the player's, as it does on screen.
   The old engine has no list of every legal move in a battle, so a battle move here is "what the Easy, Normal or
   Master computer would do in your place" (picked at random among the ones the engine takes), and a map move is any
   place that is open.
   ===================================================================== */
const PokemonRollGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA;
  const LEVELS = ['easy', 'normal', 'master'];
  // The old engine reports a refused move as { ok: false, error }, and a crash the same way with a stack.
  function done(r) {
    if (r && r.ok) return null;
    if (r && r.stack) { const e = new Error(r.error); e.stack = r.stack; throw e; }
    return (r && r.error) || 'not now';
  }
  // after the player's move the computer's side moves until the player has something to decide (as the screen's drive() does)
  function computer(s) {
    for (let k = 0, a; (a = B.step(s, s.ai)); k++) {
      if (k > 5000) throw new Error('the computer side did not stop moving');
      const r = E.apply(s, a); if (!r.ok) throw new Error('computer: ' + r.error + (r.stack ? '\n' + r.stack : ''));
    }
  }
  const openNodes = s => D.nodes.filter(n => E.unlocked(s, n) && !(n.kind === 'boss' && s.done[n.id])
    && !(n.kind === 'loc' && E.deckSize(s, n.loc) < 1) && !(n.kind === 'visitor' && (s.visitors || []).indexOf(n.special) < 0));

  return TL.defineGame({
    id: 'pokemon-roll',
    version: 1,
    seats: { min: 1, max: 1 },
    // size: 'short' or 'long'; ai: the computer's level; starter: picked now, or left for the first move
    setup: o => E.newGame({ seed: o.seed, size: o.size || 'short', ai: o.ai || 'normal', starter: o.starter }),
    // what the screen adds to a save (when it was saved, which of the five slots) is not part of the game
    encode: s => { const { at, slot, ...game } = s; return game; },
    decode: g => g,
    active: s => (s.phase === 'won' ? [] : [0]),
    isOver: s => s.phase === 'won',
    result: s => (s.phase === 'won' ? { winners: [0], turns: s.turn } : null),
    moves: {
      // a move the screen makes (the same objects the old engine takes: { t: 'roll' }, { t: 'place', ... } and so on)
      act: (s, m) => { const err = done(B.applyHero(s, m.a)); if (err) return err; computer(s); },
      // what one of the computer levels would do in the player's place
      auto: (s, m) => {
        const a = B.heroStep(s, m.level); if (!a) return 'nothing to decide';
        const err = done(B.applyHero(s, a)); if (err) return err; computer(s);
      },
    },
    legalMoves: s => {
      if (s.phase === 'won') return [];
      if (s.phase === 'start') return D.starters.map(st => ({ move: 'act', args: { a: { t: 'start', starter: st.key } } }));
      // the three computer levels can disagree halfway through a battle turn (one has handed out a die another wants to
      // reroll), so only the levels whose move the engine takes are offered
      const out = LEVELS.filter(level => { const c = JSON.parse(JSON.stringify(s)), a = B.heroStep(c, level); return a && B.applyHero(c, a).ok; })
        .map(level => ({ move: 'auto', args: { level } }));
      if (s.phase === 'map') openNodes(s).forEach(n => out.push({ move: 'act', args: { a: { t: 'go', node: n.id } } }));
      return out;
    },
    // every roll, draw and shuffle moves the game's one random number, so a change in it means something was shown
    reveals: (a, b) => a.rng !== b.rng,
    // the physical pieces and the table, ready for Tabletop Simulator (pieces.js; SPEC 3.8). Play never reads them.
    components: PokemonRollPieces.components, faces: PokemonRollPieces.faces, layout: PokemonRollPieces.layout,
  });
})();
if (typeof module !== 'undefined') module.exports = PokemonRollGame;
