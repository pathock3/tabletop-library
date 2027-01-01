/* =====================================================================
   Stackjack on the engine (TL.defineGame). The rules and the computer players are the original game's own scripts (rules.js is
   its Engine, ai.js its AI), with Patrick's playtest changes of Dec 24
   (turns around the table, 4/3/2/1 points and 0 for a bust, one each of 1 to 8, land on exactly 21, two rows of wildcards); the table
   is laid out in table.js from the engine's parts.
   The state is { g }: the original game's own state as it always was. Every action is one move: a person's hits, stands and
   answers, made by their own seat, and the computer players' (the screen plays each on its turn; online, the host's). The
   old rules say who may act and refuse anything else. Online, a friend can take a computer player's seat (handOver).
   ===================================================================== */
const StackjackGame = (() => {
  const E = Engine, D = GAME_DATA;
  // The original rules keep one object per card (in g.cards) and put that same object in the decks and the lines, so a change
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
    table: StackjackTable, ...Engine.Rivals.game,
    help: D.texts.steps.map(x => x.title + ': ' + x.text).join('\n\n'),
    // options: the seats (you against one computer of each level) and the original game's switches; the seed deals the cards
    setup: o => { const opt = o.options || {}; return { g: E.newGame({ seats: opt.seats, seed: o.seed | 0, quick: opt.quick, friendly: opt.friendly, showAll: opt.showAll }) }; },
    active: due, handOver,
    isOver: () => false,          // (the original's own end: the final scores, Play again)
    // clay chips on felt
    soundBook: ({ noise, wood, at }) => ({
      chip: { level: 0.78, v: wood(2650, .04, .4).concat(noise(.006, .5, { hp: 3000 }), at(.045, wood(2380, .05, .3)), [{ w: 'sine', f: [420, 330], d: .04, g: .2, a: .001 }]), cents: 90, db: 1.5 },
      // the stack goes over
      bust: { level: 0.71, v: [0, .045, .08, .13, .16, .21, .27, .31, .38, .47].flatMap((t, i) => at(t, wood(2300 + (i * 5 % 7) * 170, .045, .42 - i * .03).concat(noise(.008, .4 - i * .03, { hp: 2600 })))).concat({ w: 'triangle', f: [300, 120], d: .4, g: .4, a: .01, lp: 1500 }), cents: 60, db: 1, room: 'cue' },
    }),
    soundFor(before, after, mv) {
      const g = before.g, h = after.g, who = mv.move === 'act' ? mv.args.p | 0 : g.pending ? g.pending.who : 0, far = !!g.pl[who] && g.pl[who].kind === 'ai', out = [], id = String(mv.args.id), same = g.round === h.round;
      const more = i => same && !!h.pl[i] && h.pl[i].line.length > g.pl[i].line.length, bust = i => h.pl[i].status === 'busted' && g.pl[i].status !== 'busted', people = i => h.pl[i].kind === 'human', won = Math.max(0, ...h.pl.map((p, i) => (people(i) ? p.pts - g.pl[i].pts : 0)));
      if (id === 'hit' || id === 'double' || more(who)) out.push({ name: 'draw', far }, { name: 'flip', far, after: 190 }); else out.push({ name: mv.move === 'act' && id !== 'pass' ? 'flip' : 'piece', far });
      h.pl.forEach((p, i) => { if (bust(i)) out.push({ name: 'bust', after: 480, far: !people(i) }); });
      if (won) for (let i = 0; i < Math.min(4, won); i++) out.push({ name: 'chip', after: 700 + i * 120 }); if (!same) out.push({ name: 'shuffle', after: 260 }); return out;
    },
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
