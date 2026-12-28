/* =====================================================================
   Stackjack on the engine (TL.defineGame). The rules and the computer players are the old game's own scripts (rules.js is
   its Engine, ai.js its AI), with Patrick's playtest changes of Dec 24
   (turns around the table, 4/3/2/1 points and 0 for a bust, one each of 1 to 8, land on exactly 21, two rows of wildcards); the table
   is laid out in table.js from the engine's parts.
   The state is { g }: the old game's own state as it always was. Every action is one move: a person's hits, stands and
   answers, made by their own seat, and the computer players' (the screen plays each on its turn; online, the host's). The
   old rules say who may act and refuse anything else. Online, a friend can take a computer player's seat (handOver).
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
  // a computer player's seat handed to a person online, who goes on with its cards and points, or back to the computer
  function handOver(s, seat, person, name, by) {
    const g = s.g, p = g.pl[seat]; if (!p || g.phase === 'over') return 'no such seat';
    if (person) { if (p.kind === 'human') return 'a person plays that seat'; if (by) for (const q of g.pl) if (q.kind === 'human' && q.name === 'You') q.name = by; p.kind = 'human'; p.computerName = p.name; p.name = String(name || p.name).slice(0, 24); }
    else { if (p.kind !== 'human' || p.computerName === undefined) return 'that seat was never the computer\'s'; p.kind = 'ai'; p.name = p.computerName; delete p.computerName; }
  }
  const people = g => g.pl.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0);
  // who has to act: the one asked or whose turn it is; everybody, when it is anyone's (the results) or a computer player's
  function due(s) { const g = s.g, who = g.pending ? g.pending.who : (E.openPlayers(g) || [])[0], all = people(g); return all.includes(who) ? [who] : all.length ? all : [0]; }
  const theirs = (g, who, c) => who !== null && who !== undefined && g.pl[who] && g.pl[who].kind === 'human' && c && c.seat >= 0 && c.seat !== who;          // (somebody else's to do)
  return TL.defineGame({
    id: 'stackjack', version: 1,
    title: D.title, tagline: D.tagline, credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 6 }, hidden: false,
    components: StackjackPieces.components, faces: StackjackPieces.faces, layout: StackjackPieces.layout,
    theme: 'felt',
    table: StackjackTable,
    help: D.texts.steps.map(x => x.title + ': ' + x.text).join('\n\n'),
    // options: the seats (you against Easy, Medium and Hard) and the old game's switches; the seed deals the cards
    setup: o => { const opt = o.options || {}; return { g: E.newGame({ seats: opt.seats, seed: o.seed | 0, quick: opt.quick, friendly: opt.friendly, showAll: opt.showAll }) }; },
    active: due, handOver,
    isOver: () => false,          // (v1's own end: the final scores, Play again)
    moves: {
      act: { anytime: true, run: (s, m, c) => { if (theirs(s.g, m.p | 0, c)) return 'not your turn'; const r = E.act(s.g, m.p | 0, m.id); if (!r.ok) return r.error; } },
      answer: { anytime: true, run: (s, m, c) => { if (s.g.pending && theirs(s.g, s.g.pending.who, c)) return 'not yours to answer'; const r = E.answer(s.g, m.id); if (!r.ok) return r.error; } },
    },
    decode: x => relink(x),
    candidates: s => candidates(s),
    viewFor: s => ({ g: s.g }),
    describe: m => String((m.args && m.args.id) || m.move),
    // what Undo may not take back: a computer player's move, a card drawn, a look into a deck, a shuffle, the end of a round
    undoStops(a, b) { const p = a.g.pending ? a.g.pending.who : (E.openPlayers(a.g) || [])[0]; return p !== undefined && p !== null && a.g.pl[p] && a.g.pl[p].kind === 'ai' ? 'played' : news(a, b); },
  });
})();
