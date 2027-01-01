/* =====================================================================
   Flip Wizard on the engine (TL.defineGame). The rules are rules.js, the computer wizards bots.js, the screens table.js and theme.js.
   Both wizards play at the same moment (atOnce): two people at one iPad each have their own half of it (the engine's split screen).
   ===================================================================== */
const FlipWizardGame = (() => {
  const D = GAME_DATA, E = FlipRules, P = FlipWizardPieces;
  const run = f => ({ anytime: true, run: f });
  return TL.defineGame({
    id: 'flip-wizard', version: 1, title: D.title, tagline: 'Memorise your spells. Flip them fast. Outwit the other wizard.', credits: 'A game by Robert Warmka & Patrick Blim-Hockberger',
    seats: { min: 2, max: 2, colours: ['Purple', 'White'] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table', atOnce: true, undoRow: false,
    variants: [{ id: 'arrows', label: 'Arrows', note: 'The four symbols come in a set order, each with an arrow: flip row by row or column by column the way it points, and never go back' }],
    table: FlipWizardTable,
    help: 'Memorise your 25 cards before the time is up. Then flip: the first card says which symbol to match. A card with another symbol counts too, and is the one to match from then on. A card of a symbol you already left ends your round.\n\nSwords are stopped by shields, fireballs by force fields. What is left over does the damage.',
    setup: o => E.setup(o),
    ...TL.campaign.ladder(D.campaign, s => (E.winner(s) < 0 ? [] : [E.winner(s)])),
    moves: { ready: run((s, m, c) => E.ready(s, c.seat)), time: run(s => E.time(s)), flip: run((s, m, c) => { const r = E.flip(s, m.i, c.seat); return r; }), done: run((s, m, c) => E.done(s, c.seat)) },
    legalMoves(s, seat) {
      if (s.phase === 'over') return []; if (s.phase !== 'flip') return s.ready[seat] ? [] : [{ move: 'ready', ui: { tap: 'ready' } }]; if (s.done[seat]) return [];
      const out = [{ move: 'done', ui: { tap: 'done' } }], a = E.ordered(s) ? s.pairs[s.k].arrow : null, N = E.size(s); for (let i = 0; i < N * N; i++) if (!s.up[seat][i] && (!a || E.lineOf(i, a, N) >= s.line[seat])) out.push({ move: 'flip', args: { i }, ui: { tap: 'c-' + i } }); return out;
    },
    // a friend online takes the computer's place (or leaves it again): what the computer was ready for, a person may not be
    handOver(s, seat, person) { s.bots[seat] = !person; if (person && s.phase !== 'flip') s.ready[seat] = false; },
    active: s => (s.phase === 'over' ? [] : [0, 1].filter(i => (s.phase === 'flip' ? !s.done[i] : !s.ready[i]))),
    viewFor: E.viewFor,
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: E.winner(s) < 0 ? [] : [E.winner(s)] } : null),
    resultText: (s, names) => ({ title: E.winner(s) < 0 ? 'Both wizards lose' : names[E.winner(s)] + ' won', lines: names.map((n, i) => `${n}: ${s.hp[i]} health`) }),
    ...FlipBots.Rivals.game, bots: FlipBots.Rivals.bots(FlipBots.choose),
    botWait: (s, seat) => (s.phase !== 'flip' ? 500 : s.done[1 - seat] ? 450 : 1100),          // (quicker once the other wizard only waits)
    score: (s, seat) => s.hp[seat],
    undoStops: () => true,          // (a card you have seen cannot be unseen)
    // sparks: a spell that comes off crackles, one that does not fizzles out, and the battle is steel, fire and force
    soundBook: ({ noise, metal, glass, at }) => ({
      spark: { level: 0.63, v: [0, .035, .06, .1, .13].flatMap((t, i) => at(t, [noise(.012, .7 - i * .1, { hp: 3200 })].concat(glass(1700 + (i * 3 % 5) * 330, .09, .16)))), cents: 150, db: 1 },
      fizzle: { level: 1.14, v: [noise(.32, .5, { bp: [3600, 700], q: 1.1, a: .01 }), { w: 'triangle', f: [520, 170], d: .26, g: .3, a: .01, lp: 1800 }], cents: 80, db: 1, room: 'cue' },
      sword: { level: 0.47, v: [noise(.12, .4, { bp: [2200, 5200], q: 1.5, a: .05 })].concat(at(.1, metal(1480, .5, .3)), at(.1, metal(1571, .4, .16)), at(.1, [noise(.01, .6, { hp: 3000 })])), cents: 120, db: 1, room: 'cue' },
      fire: { level: 1.48, v: [noise(.55, .6, { bp: [420, 1700], q: .7, a: .09 }), noise(.4, .3, { bp: [2600, 5200], q: .9, a: .12 }), { w: 'sine', f: [95, 58], d: .4, g: .4, a: .04 }], cents: 120, db: 1, room: 'cue' },
      field: { level: 0.87, v: glass(620, .7, .26).concat(glass(931, .6, .2), [noise(.3, .18, { bp: [1200, 3000], q: 2, a: .1 })]), cents: 60, db: 1, room: 'cue' },
    }),
    soundFor(before, after, mv) {
      // the last symbol is done: what each kind of spell did in the battle, one after another
      const fought = before.phase === 'flip' && after.phase !== 'flip' && after.report ? ['sword', 'fire', 'field'].filter((_, i) => after.report.had.some(h => (i === 2 ? h.force + h.shield : i ? h.fireball : h.sword) > 0)).map((name, i) => ({ name, after: 420 + i * 380 })) : [];
      if (mv.move === 'flip') return ['flip', { name: after.wrong.some((w, i) => w !== null && w !== before.wrong[i]) ? 'fizzle' : 'spark', after: 90 }].concat(fought);
      return after.phase === 'memorise' && before.phase !== 'memorise' ? 'shuffle' : ['tap'].concat(fought);
    },
    check: s => (s.grid.some(g => new Set(g).size !== g.length) ? 'a card is there twice' : null),
  });
})();
