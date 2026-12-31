/* =====================================================================
   This Means WAR! on the engine (TL.defineGame). The rules and the computer are the original game's own scripts, unchanged
   (rules.js is its Engine, bots.js its Bots), so every game comes out exactly as it did; the table is laid
   out in table.js from the engine's parts.
   The state is { g, mode, human, level }: the original game's own state, and what the original page saved with it (against the computer
   or pass and play, and which side you are; level: easy, medium or hard, the computer's). Every action at this screen is one move, made by the screen's seat, as the original
   made them: yours, the other side's in pass and play, and the computer's (its screen plays it at the original's pace). The original
   rules say whose action it is and refuse anything else. The original game's own one-step undo stays as it was.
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
    // options: { mode: ai | pass, factions: [red, blue], level }, as the choice of a side made them; net: online, where each side chooses its own faction
    setup: o => {
      const opt = o.options || {}, mode = opt.mode === 'pass' ? 'pass' : 'ai';
      const s = { g: E.createGame({ first: mode === 'ai' ? 1 : 0, factions: opt.factions, seed: o.seed | 0 }), mode, human: 1 };
      if (mode === 'ai') s.level = ['easy', 'hard'].includes(opt.level) ? opt.level : 'medium';
      if (mode === 'pass' && (o.players || []).length === 2) s.players2 = true;          // (a side for each seat)
      if (s.players2 && opt.net) { s.net = true; s.seed = o.seed | 0; s.picking = [null, null]; }
      return s;
    },
    atOnce: s => !!s.picking,
    active: s => { if (s.picking) return [0, 1].filter(i => !s.picking[i]); if (s.mode !== 'pass') return [0]; E.use(s.g); const p = E.actor(s.g); return [p == null ? 0 : p]; },
    isOver: () => false,          // (the original's own end screen)
    // boots, drums and canvas: single hits, never a march
    soundBook: ({ noise, wood, metal, at }) => ({
      boot: { level: 0.95, v: [0, .15].flatMap((t, i) => at(t, [{ w: 'sine', f: [140 - i * 12, 70], d: .1, g: .5, a: .002 }, noise(.045, .9 - i * .2, { bp: 900 + i * 130, q: .8 }), noise(.09, .3, { bp: 2600, q: .8, a: .01, at: .01 })])), cents: 120, db: 1.5 },
      drum: { level: 1.17, v: [{ w: 'sine', f: [175, 98], d: .36, g: .42, a: .002 }, { w: 'triangle', f: [540, 330], d: .14, g: .4, a: .002 }, noise(.07, 1.1, { bp: 1200, q: .7 }), noise(.22, .4, { bp: 2500, q: .7, a: .004 })], cents: 30, db: 1, room: 'cue' },
      clash: { level: 0.48, v: metal(1240, .45, .3).concat(metal(1330, .35, .2), noise(.014, .8, { hp: 2600 }), { w: 'sine', f: [180, 80], d: .14, g: .5, a: .002 }, at(.13, metal(1510, .25, .13))), cents: 120, db: 1, room: 'cue' },
      gate: { level: 1.41, v: [noise(.06, 1.1, { bp: 1000, q: .7 }), { w: 'sine', f: [130, 58], d: .35, g: .4, a: .002 }].concat(wood(290, .24, .5), at(.13, [noise(.35, .6, { bp: [620, 1100], q: 3, a: .1 })]), at(.46, wood(380, .16, .5).concat(noise(.05, .9, { bp: 1100, q: .8 })))), cents: 40, db: 1, room: 'cue' },
      flag: { level: 3.26, v: [0, .11, .2, .31, .39].flatMap((t, i) => at(t, [noise(.075, .7 - i * .08, { bp: [700 + (i % 2) * 500, 1900], q: .9, a: .02 }), noise(.012, .4, { hp: 2400, at: .06 })])).concat({ w: 'sine', f: [150, 60], d: .4, g: .5, a: .002 }), room: 'moment' },
    }),
    soundFor(before, after, mv) {
      if (mv.move === 'faction') return 'place';
      const g = before.g, h = after.g, a = mv.args.a || {}, was = (E.use(g), E.actor(g)); E.use(h); const theirs = before.mode === 'ai' && was !== before.human, out = [], say = (name, after) => out.push({ name, after, ...(theirs ? { far: true } : {}) });
      const first = { flag: 'place', deploy: 'place', move: 'boot', endMove: 'drum', play: 'flip', power: 'flip', ability: 'flip', guess: 'tap', swap: 'draw', retreat: 'boot', answer: 'tap', undo: 'draw' }[a.type]; if (first) say(first);
      if (h.battle && h.battle.stage === 'result' && !(g.battle && g.battle.stage === 'result')) say('clash', 220);
      if (Object.keys(h.castles).some(c => g.castles[c] && g.castles[c].owner !== h.castles[c].owner)) say('gate', 280); else if (h.step === 'battle' && g.step !== 'battle') say('drum', 260);
      if ((h.revealN || 0) > (g.revealN || 0) && (h.reveals || []).some(x => x.n > (g.revealN || 0) && x.flag)) out.push({ name: 'flag', after: 620 });
      return out;
    },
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
