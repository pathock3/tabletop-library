/* =====================================================================
   Stackjack on the engine (TL.defineGame). The rules and the computer players are the old game's own scripts (rules.js is
   its Engine, ai.js its AI), with Patrick's playtest changes of Dec 24
   (turns around the table, 4/3/2/1 points and 0 for a bust, one each of 1 to 8, land on exactly 21, two rows of wildcards); the table
   is laid out in table.js from the engine's parts.
   The state is { g }: the old game's own state as it always was. Every action at this screen is one move, made by the
   screen's seat, as v1 made them: your hits and stands, your answers, and the computer players' (its screen plays each on
   its turn). The old rules say who may act and refuse anything else.
   ===================================================================== */
const StackjackGame = (() => {
  const E = Engine, D = GAME_DATA;
  // The old rules keep one object per card (in g.cards) and put that same object in the decks and the lines, so a change
  // to a card shows everywhere. A copy made through JSON (every move, a save) splits them, so they are joined up again:
  // each card-shaped object becomes its g.cards object.
  function relink(x) {
    const g = x && x.g, cards = g && g.cards; if (!cards) return x;
    const same = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => k in b); };
    const walk = (v, inCards) => {
      if (!v || typeof v !== 'object') return v;
      if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) v[i] = walk(v[i]); return v; }
      if (!inCards && typeof v.u === 'number' && cards[v.u] && cards[v.u] !== v && cards[v.u].id === v.id && same(v, cards[v.u])) return cards[v.u];
      for (const k of Object.keys(v)) if (!(v === cards)) v[k] = walk(v[k], v === g && k === 'cards');
      return v;
    };
    for (const k of Object.keys(g)) if (k !== 'cards') g[k] = walk(g[k]);
    return x;
  }
  // what could be done now (for the tests and the random player): an answer to the question on the table, or any open player's turn options
  function candidates(s) {
    const g = relink({ g: JSON.parse(JSON.stringify(s.g)) }).g, out = [];          // (on a copy: asking for the options sets up a card's choices)
    if (g.pending) { for (const o of g.pending.opts || []) out.push({ move: 'answer', args: { id: o.id } }); return out; }
    for (const p of E.openPlayers(g) || []) for (const o of E.turnOptions(g, p)) out.push({ move: 'act', args: { p, id: o.id } });
    return out;
  }
  const news = TL.changed(({ g }) => [g.rng, g.phase, g.round, g.wild.length, g.pl.map(p => [p.deck.length, p.known.top, p.known.all, p.known.bottom])]);
  return TL.defineGame({
    id: 'stackjack', version: 1,
    title: D.title, tagline: D.tagline, credits: 'By Patrick Blim-Hockberger',
    seats: { min: 1, max: 1 },
    components: StackjackPieces.components, faces: StackjackPieces.faces, layout: StackjackPieces.layout,
    theme: 'felt',
    table: StackjackTable, dock: { x: 'right', y: 'top', dx: 120, narrow: { x: 'left', y: 'top' } },
    help: D.texts.steps.map(x => x.title + ': ' + x.text).join('\n\n'),
    // options: the seats (you against Easy, Medium and Hard) and the old game's switches; the seed deals the cards
    setup: o => { const opt = o.options || {}; return { g: E.newGame({ seats: opt.seats, seed: o.seed | 0, quick: opt.quick, friendly: opt.friendly, showAll: opt.showAll }) }; },
    active: () => [0],
    isOver: () => false,          // (v1's own end: the final scores, Play again)
    moves: {
      act: (s, m) => { const r = E.act(s.g, m.p | 0, m.id); if (!r.ok) return r.error; },
      answer: (s, m) => { const r = E.answer(s.g, m.id); if (!r.ok) return r.error; },
    },
    decode: x => relink(x),
    candidates: s => candidates(s),
    viewFor: s => ({ g: s.g }),
    describe: m => String((m.args && m.args.id) || m.move),
    // what Undo may not take back: a computer player's move, a card drawn, a look into a deck, a shuffle, the end of a round
    undoStops(a, b) { const p = a.g.pending ? a.g.pending.who : (E.openPlayers(a.g) || [])[0]; return p !== undefined && p !== null && a.g.pl[p] && a.g.pl[p].kind === 'ai' ? 'played' : news(a, b); },
  });
})();
