/* =====================================================================
   OMG Babies! on the engine (TL.defineGame). The rules and the computer parents are the original game's own scripts,
   unchanged (rules.js is its Engine, bots.js its Bots), so every game comes out exactly as it did; the screens are
   laid out on the engine's table (table.js).
   The state is { g, recap }: g is the original game's state as it always was, recap what the computer parents did while you
   slept (the original screen's recap). One seat, yours. The computer parents play their whole turns inside your Next, as
   the original screen did.
   ===================================================================== */
const OmgBabiesGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, R = D.rules, ME = 0;

  // Each person's recap: what everyone else did since their own last turn (s.recaps[seat]). With one person it is the
  // original screen's recap: the computer parents' turns after your Night.
  const people = g => g.players.map((p, i) => (p.human ? i : -1)).filter(i => i >= 0);
  const line = (q, before, sum) => ({ name: q.name, joy: q.joy - before, joy2: q.joy, peak: q.peak, notes: sum.notes.concat(sum.dice && sum.dice.joy ? `Dice +${sum.dice.joy}` : [], sum.night && sum.night.joy ? `Night −${-sum.night.joy} (${sum.night.dirty} 💩)` : []).join(' · ') });
  const tell = (s, entry, but) => { for (const i of people(s.g)) if (i !== but) (s.recaps[i] = s.recaps[i] || []).push(entry); };
  // the computer parents take their turns at once, exactly as the original screen ran them, until it is a person's turn
  function bots(s) {
    const g = s.g;
    while (g.phase !== 'over' && !g.players[g.turn].human) {
      const q = g.players[g.turn], seat = g.turn, before = g.summary.before.joy;
      if (g.phase === 'morning') B.turn(g, seat); else if (g.phase === 'afternoon') B.afternoon(g, seat);          // (a seat handed back to the computer in the middle of a turn finishes it)
      tell(s, line(q, before, g.summary));
      E.apply(g, { type: 'next', seat });
    }
  }
  // Next (after your night): your turn is told to the other people at the table, then the computer parents play
  function next(s, seat) {
    const g = s.g, q = g.players[seat], before = g.summary && g.summary.before ? g.summary.before.joy : q.joy, sum = g.summary;
    const r = E.apply(g, { type: 'next', seat }); if (!r.ok) return r.error;
    s.recaps[seat] = []; tell(s, line(q, before, sum), seat);
    bots(s);
  }
  function act(s, a, seat) {
    if (!a || typeof a.type !== 'string') return 'no action';
    if (a.type === 'next') return next(s, seat);
    const r = E.apply(s.g, Object.assign({}, a, { seat }));
    if (!r.ok) return r.error;
  }
  // a computer parent's seat handed to a person online (they keep the seat's babies, Joy and everything), or back to the computer
  function handOver(s, seat, person, name, by) {
    const g = s.g, p = g.players[seat]; if (!p || g.phase === 'over') return 'no such seat';
    if (person) { if (p.human) return 'a person plays that seat'; if (by) for (const q of g.players) if (q.human && q.name === 'You') q.name = by; p.human = true; p.computerName = p.name; p.name = String(name || p.name).slice(0, 24); s.recaps[seat] = []; }
    else { if (!p.human || p.computerName === undefined) return 'that seat was never the computer\'s'; p.human = false; p.name = p.computerName; delete p.computerName; delete s.recaps[seat]; bots(s); }
  }

  // what you could do now (for the tests, the random player and the engine's checks): the original screen's taps
  function candidates(s) {
    const g = s.g, p = g.players[g.turn], out = [], A = a => out.push({ move: 'act', args: { a } });
    if (g.phase === 'morning') {
      A({ type: 'newBaby' }); A({ type: 'deepClean' }); A({ type: 'toAfternoon' });
      p.babies.forEach((b, i) => A({ type: 'daycare', babies: [i] }));
      if (p.babies.length > 1) A({ type: 'daycare', babies: p.babies.map((b, i) => i) });
    } else if (g.phase === 'afternoon') {
      const free = p.dice.map((d, i) => (d.fixed ? -1 : i)).filter(i => i >= 0);
      free.forEach(i => A({ type: 'reroll', dice: [i] })); if (free.length > 1) A({ type: 'reroll', dice: free });
      g.goalRow.forEach((gi, slot) => { if (gi != null) A({ type: 'buy', slot }); });
      A({ type: 'finish' });
    } else if (g.phase === 'night') A({ type: 'next' });
    return out;
  }
  const label = a => ({ newBaby: 'New Baby', daycare: 'Daycare', deepClean: 'Deep Clean', toAfternoon: 'To the afternoon', reroll: 'Reroll', buy: 'Buy a goal', finish: 'Finish afternoon', next: 'Next' }[a.type] || a.type);

  return TL.defineGame({
    id: 'omg-babies', version: 1,
    title: D.title, tagline: 'Take care of babies. Roll the dice. Clean up the poop. Collect the most Joy!',
    credits: 'A game by Emily & Patrick Blim-Hockberger',
    seats: { min: 1, max: D.limits.bots[1] + 1 },          // you and the computer parents; a friend online can take a computer parent's seat (handOver)
    components: OmgBabiesPieces.components, faces: OmgBabiesPieces.faces, layout: OmgBabiesPieces.layout,
    theme: 'felt',
    // the table, the main menu and the pop-ups, laid out from the engine's parts (table.js, theme.js)
    table: OmgBabiesTable,
    ...Engine.Rivals.game,
    help: [
      'You take care of babies. The player with the most Joy at any point wins. Each turn has a Morning, an Afternoon and a Night.',
      'Morning (each costs ' + R.newBabyCost + '⚡): draw a New Baby; send babies to Daycare (face down: they are not in your Home) or bring them back; or Deep Clean (lose all Poop, Joy and Energy).',
      'Afternoon: roll ' + R.baseDice + ' dice plus 1 for each baby at home (at most ' + R.maxDice + '). Reroll any dice for ' + R.rerollCost + '⚡. Learn, Move, Social, Diaper (removes up to ' + R.diaperRemoves + ' Poop each), Rest (+' + R.restGives + '⚡ each), Play (wild). You never have to choose for a Play die: when you buy a Goal it fills in for a die you are missing, and when you finish, each one left counts as whatever pays best (on the last day always Joy). Under it you see what it counts as right now.',
      'Joy (you need a baby at home): matching Learn, Move or Social dice: 2 of a kind 1 Joy, 3 → 2, 4 → 4, 5 → 6 … 10 → 15. Goals: spend dice to buy a Memory (gain its Joy) or a Skill (a permanent extra die face). When the Goals run out, the Memories that were bought are shuffled and come back; you keep their Joy.',
      'Night: −1 Joy per ' + R.nightJoyPerPoops + ' Poop, then +1 Poop and −1⚡ for each baby at home.',
    ].join('\n\n'),
    // options.settings: the main menu's own (the number of computer parents, their level, the rounds), as the original game took them
    // players: the engine's list (you, then the computer parents); the people in it are the original game's humans
    setup: o => {
      const list = o.players || [{ kind: 'human' }], humans = list.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0);
      const s = { g: E.newGame({ seed: o.seed, settings: (o.options && o.options.settings) || {}, humans: humans.length ? humans : [ME] }), recaps: {} };
      s.g.players.forEach((p, i) => { if (p.human && (i !== ME || humans.length > 1) && list[i] && list[i].name) p.name = list[i].name; });
      for (const i of people(s.g)) s.recaps[i] = [];
      bots(s); return s;
    },
    handOver,
    hidden: false,          // everything is public: no pass-the-iPad screen between people at one iPad, whose turn it is is on their Home
    active: s => (s.g.phase === 'over' ? [] : [s.g.turn]),
    isOver: s => s.g.phase === 'over',
    result: s => (s.g.phase === 'over' ? { winners: s.g.winners.slice(), scores: s.g.players.map(p => p.peak) } : null),
    resultText: s => ({ title: s.g.winners.some(i => s.g.players[i].name === 'You') ? 'You win!' : s.g.players[s.g.winners[0]].name + ' wins', lines: s.g.players.map(p => p.name + ': ' + p.peak + ' Joy at best') }),
    // the toy box: rubber, beads and bubbles, round, small and a little silly
    soundBook: ({ noise, wood, at }) => ({
      baby: { level: 1.5, v: [{ w: 'triangle', f: [560, 1240], d: .11, g: .42, a: .02 }, noise(.1, .16, { bp: [1500, 3000], q: 2, a: .02 })].concat(at(.13, [{ w: 'triangle', f: [1180, 520], d: .17, g: .4, a: .015 }, noise(.15, .13, { bp: [2800, 1200], q: 2, a: .02 })])), cents: 200, db: 1, room: 'cue' },
      rattle: { level: 1.02, v: [0, .055, .1, .17, .215, .27, .34, .385].flatMap((t, i) => at(t, [noise(.032, i % 2 ? .55 : .8, { bp: i % 2 ? 4200 : 3300, q: 1.4, a: .004 }), noise(.02, .2, { bp: 1300, q: 1.5 })])), cents: 100, db: 1 },
      joy: { level: 1.15, v: [0, .075, .135].flatMap((t, i) => at(t, [{ w: 'sine', f: [[430, 980], [560, 1290], [500, 1130]][i], d: .06, g: .6, a: .004 }, noise(.006, .25, { hp: 2500, at: .045 })])), cents: 180, db: 1, room: 'cue' },
      diaper: { level: 0.99, v: Array.from({ length: 15 }, (_, i) => i * .021 + i * i * .0006).flatMap((t, i) => at(t, [{ w: 'sawtooth', f: [210 - i * 5, 130 - i * 3], d: .024, g: .5 - i * .02, a: .002, lp: 1300 }, noise(.018, .34 - i * .015, { bp: 760, q: 1 })])), cents: 200, db: 1 },
      night: { level: 2.08, v: [noise(.5, .34, { bp: [2300, 700], q: .7, a: .18 })].concat(at(.5, [noise(.008, .6, { hp: 1800 })].concat(wood(1500, .025, .3)))), cents: 40, db: 1, room: 'cue' },
    }),
    soundFor(before, after, mv, seat) {
      const a = mv.args.a, D = a.type === 'finish' && after.g.summary && after.g.summary.dice || {};
      if (a.type === 'finish') { const won = Math.min(4, D.joy || 0); return Array.from({ length: won }, (_, i) => ({ name: 'joy', after: 160 + i * 140 })).concat(D.poop ? [{ name: 'diaper', after: won ? 260 + won * 140 : 60 }] : won ? [] : ['piece']); }
      return { newBaby: 'baby', daycare: 'flip', deepClean: ['draw', { name: 'good', after: 200 }], toAfternoon: 'rattle', reroll: 'rattle', buy: 'good', next: 'night' }[a.type] || null;
    },
    moves: { act: (s, m, c) => act(s, m.a, c.seat) },
    candidates: s => candidates(s),
    viewFor: (s, seat) => ({ g: s.g, recap: (s.recaps || {})[seat] || [], say: { morning: 'Morning', afternoon: 'Afternoon', night: 'Night', over: 'Game over' }[s.g.phase] }),
    banner: v => v.say,
    describe: m => label((m.args && m.args.a) || {}),
    // what Undo may not take back: a roll, a baby drawn, a new Goal turned up
    undoStops: TL.changed(s => [s.g.rng, s.g.babyDeck.length, s.g.goalDeck.length]),
  });
})();
