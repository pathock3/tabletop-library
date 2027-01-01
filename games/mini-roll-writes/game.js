/* =====================================================================
   Mini Roll & Writes on the engine (TL.defineGame). The five games' rules and the computer wizard are the original game's own
   scripts, unchanged (rules.js is its Engine, bots.js its Bots), so every game comes out exactly as it did; the table is
   the engine's, laid out in table.js.
   The state is { g }: the original game's own state as it always was. Every action at this screen is one move, made by the
   screen's seat, as the original made them: yours, the other wizard's in Pass & Play, and the computer's (its screen plays it, at
   the original's pace, after each Tap to continue). The original rules say whose turn it is and refuse anything else.
   Pass & Play is a seat for each player (two; three in the Survivor Dice Game), so it can also be played online, each wizard on their own device: then each one acts only
   for themselves, and each device is sent only what that wizard may see (the original rules' own viewFor: the other wizard's
   hidden numbers and an unrevealed die are left out).
   ===================================================================== */
const MiniRollWritesGame = (() => {
  const E = Engine, D = GAME_DATA, G = D.games, rank = level => TL.rivals.LEVELS.findIndex(l => l.id === E.Rivals.level(level));
  // what could be done now (for the tests and the random player): the original screen's buttons for the wizard whose turn it is
  function candidates(s) {
    const g = s.g, c = G[g.kind], out = [], A = a => out.push({ move: 'act', args: { a } }), p = E.pending(g);
    if (g.phase === 'gameover') { A({ t: 'nextgame' }); return out; }
    if (!p) return out;
    if (g.kind === 'darts') { for (let n = 1; n <= 10; n++) A({ t: 'declare', n }); A({ t: 'throw' }); }
    if (g.kind === 'tp') { A({ t: 'roll' }); A({ t: 'take' }); A({ t: 'reroll', keep: [] }); for (let i = 0; i < 3; i++) A({ t: 'reroll', keep: [i] }); }
    if (g.kind === 'lie') { A({ t: 'roll' }); A({ t: 'continue' }); for (let n = 1; n <= 10; n++) A({ t: 'claim', n }); for (const yes of [true, false]) { A({ t: 'accuse', yes }); A({ t: 'brag', yes }); } }
    if (g.kind === 'survivor') { A({ t: 'roll' }); A({ t: 'stop' }); }
    if (g.kind === 'ship') {
      if (g.phase === 'setup') { const a = 1 + ((g.rng >>> 0) % c.range), b = 1 + (((g.rng >>> 0) + 3) % c.range); A({ t: 'setup', seat: p.seat, nums: [a, b === a ? 1 + (a % c.range) : b] }); }
      A({ t: 'radar' }); for (let n = 1; n <= c.range; n++) A({ t: 'attack', n });
      for (let pick = 0; pick < 6; pick++) for (const wide of [false, true]) A({ t: 'radarpick', pick, wide });
    }
    return out;
  }
  return TL.defineGame({
    id: 'mini-roll-writes', version: 1,
    title: D.title, tagline: 'Five tiny dice games', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 3 },          // (against the computer: you; Pass & Play: the two wizards, or the three contestants)
    hidden: false,          // (at one shared screen the original screens hand the device over themselves, with the original's own Pass to …)
    components: MiniRollWritesPieces.components, faces: MiniRollWritesPieces.faces, layout: MiniRollWritesPieces.layout,
    theme: 'night',
    // the engine's table, in this game's own layout; and the game's own sounds
    table: MiniRollWritesTable, ...Engine.Rivals.game,
    soundBook: ({ noise, at }) => ({
        pencil: { level: 1.08, v: [noise(.05, .5, { bp: [3000, 4600], q: 1, a: .012 })].concat(at(.07, [noise(.075, .6, { bp: [4400, 2700], q: 1, a: .015 })])), cents: 200, db: 2 },
    }),
    help: Object.keys(G).map(k => G[k].title + ': ' + D.help[k].join(' ')).join('\n\n'),
    // options: { kind: darts | ship | lie | tp | survivor, o: { vs: cpu | pass, level, rounds, goal, match } }, as the setup screen chose
    // or the campaign's wizard, by the level's id: one game against them
    setup: o => {
      const opt = o.options || {}, L = D.campaign.find(l => l.id === o.level), kind = L ? L.id : G[opt.kind] ? opt.kind : 'darts', g = E.newGame(kind, Object.assign({}, L ? { vs: 'cpu', level: L.level, match: 1 } : opt.o || {}, { seed: o.seed | 0 }));
      delete g.opts.seed; const s = { g }; if (L) g.camp = s.camp = D.campaign.indexOf(L);
      if (g.vs === 'cpu' && (o.players || []).some(p => p.kind === 'bot')) s.foes = true;          // (the computer wizards have seats: who they are, and your record against them. Their moves are still made by the table, one at a time)
      if (g.vs === 'pass' && (o.players || []).length === E.seats(kind)) s.two = true;          // (a seat for each player)
      return s;
    },
    // the campaign: a wizard for each game, each one opening the next (Patrick, January 1, 2027). A win in a game of your own counts too, against that wizard at their level or a harder one
    campaign: Object.assign(TL.campaign.ladder(D.campaign).campaign, {
      before: () => (TL.achievements ? TL.achievements.list('mini-roll-writes').filter(a => a.got && a.id.startsWith('hard-')).map(a => a.id.slice(5)) : []),          // (whoever has beaten the best one has beaten the computer)
      during: s => (E.beatComputer(s.g) && rank(s.g.level) >= rank(D.campaign.find(l => l.id === s.g.kind).level) ? { beat: s.g.kind } : null) }),
    active: s => { if (!s.two) return [0]; const p = E.pending(s.g); return [p ? p.seat : 0]; },
    isOver: s => !!s.foes && E.finished(s.g),          // (the original's own end panels are drawn by the table. Two people, and games from before the wizards had seats, just go on)
    result: s => (s.foes && E.finished(s.g) ? { winners: E.winners(s.g) } : null),
    moves: { act: { anytime: true, run: (s, m, c) => {
      const a = m.a || {}, p = E.pending(s.g);
      if (s.two && c && c.seat >= 0 && p && a.t !== 'nextgame' && c.seat !== p.seat) return 'not your turn';          // (each wizard for themselves)
      const r = E.apply(s.g, a); if (!r.ok) return r.error;
    } } },
    // online, a friend may take the computer wizard's seat, and give it back (not in the Survivor Dice Game, where another computer would be left)
    handOver(s, seat, person) { if (s.g.kind === 'survivor') return 'The three contestants stay as they are'; s.g.vs = person ? 'pass' : 'cpu'; if (person) { s.two = true; delete s.foes; } else { delete s.two; s.foes = true; } },
    candidates: s => candidates(s),
    viewFor: (s, seat) => Object.assign(s.camp === undefined ? {} : { camp: s.camp }, { g: s.two && seat >= 0 ? Object.assign(E.viewFor(s.g, seat), { rng: 0 }) : s.g }),
    describe: m => (m.args && m.args.a && m.args.a.t) || m.move,
    // what Undo may not take back: the computer wizard's move, and a roll (each moves the game's one random number)
    undoStops: (a, b) => { const p = a.g.vs === 'cpu' && Engine.pending(a.g); return p && p.seat > 0 ? 'played' : a.g.rng !== b.g.rng; },
  });
})();
