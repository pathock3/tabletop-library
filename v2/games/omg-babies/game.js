/* =====================================================================
   OMG Babies! on the engine (TL.defineGame). The rules and the computer parents are the old game's own scripts,
   unchanged (rules.js is its Engine, bots.js its Bots), so every game comes out exactly as it did; the screens are the
   v1 screens (look.js).
   The state is { g, recap }: g is the old game's state as it always was, recap what the computer parents did while you
   slept (the old screen's recap). One seat, yours. The computer parents play their whole turns inside your Next, as
   the old screen did.
   ===================================================================== */
const OmgBabiesGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, R = D.rules, ME = 0;

  // Next (after your night): the computer parents take their turns at once, exactly as the old screen ran them
  function next(s) {
    const g = s.g, r = E.apply(g, { type: 'next', seat: ME }); if (!r.ok) return r.error;
    const recap = [];
    while (g.phase !== 'over' && g.turn !== ME) {
      const q = g.players[g.turn], before = q.joy, sum = B.turn(g, g.turn);
      recap.push({ name: q.name, joy: q.joy - before, joy2: q.joy, peak: q.peak, notes: (sum.notes.length ? sum.notes.join(', ') + '. ' : '') + (sum.dice && sum.dice.joy ? `Dice gave +${sum.dice.joy} Joy.` : '') });
      E.apply(g, { type: 'next', seat: g.turn });
    }
    s.recap = recap;
  }
  function act(s, a) {
    if (!a || typeof a.type !== 'string') return 'no action';
    if (a.type === 'next') return next(s);
    const r = E.apply(s.g, Object.assign({}, a, { seat: ME }));
    if (!r.ok) return r.error;
  }

  // what you could do now (for the tests, the random player and the engine's checks): the old screen's taps
  function candidates(s) {
    const g = s.g, p = g.players[ME], out = [], A = a => out.push({ move: 'act', args: { a } });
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
    seats: { min: 1, max: 1 },
    components: OmgBabiesPieces.components, faces: OmgBabiesPieces.faces, layout: OmgBabiesPieces.layout,
    theme: 'felt',
    // its own screens: the v1 screens themselves (look.js, look-ui.js), the engine running everything else
    look: (typeof window !== 'undefined' ? window : globalThis).OmgBabiesLook, dock: { x: 'left', y: 'top', dx: 62 },
    help: [
      'You take care of babies. The player with the most Joy at any point wins. Each turn has a Morning, an Afternoon and a Night.',
      'Morning (each costs ' + R.newBabyCost + '⚡): draw a New Baby; send babies to Daycare (face down: they are not in your Home) or bring them back; or Deep Clean (lose all Poop, Joy and Energy).',
      'Afternoon: roll ' + R.baseDice + ' dice plus 1 for each baby at home (at most ' + R.maxDice + '). Reroll any dice for ' + R.rerollCost + '⚡. Learn, Move, Social, Diaper (removes up to ' + R.diaperRemoves + ' Poop each), Rest (+' + R.restGives + '⚡ each), Play (wild).',
      'Joy (you need a baby at home): matching Learn, Move or Social dice: 2 of a kind 1 Joy, 3 → 2, 4 → 4, 5 → 6 … 10 → 15. Goals: spend dice to buy a Memory (gain its Joy) or a Skill (a permanent extra die face).',
      'Night: −1 Joy per ' + R.nightJoyPerPoops + ' Poop, then +1 Poop and −1⚡ for each baby at home.',
    ].join('\n\n'),
    // options.settings: the main menu's own (the number of computer parents, their level, the rounds), as the old game took them
    setup: o => ({ g: E.newGame({ seed: o.seed, settings: (o.options && o.options.settings) || {} }), recap: [] }),
    active: s => (s.g.phase === 'over' ? [] : [ME]),
    isOver: s => s.g.phase === 'over',
    result: s => (s.g.phase === 'over' ? { winners: s.g.winners.slice(), scores: s.g.players.map(p => p.peak) } : null),
    resultText: s => ({ title: s.g.winners.includes(ME) ? 'You win!' : s.g.players[s.g.winners[0]].name + ' wins', lines: s.g.players.map(p => p.name + ': ' + p.peak + ' Joy at best') }),
    moves: { act: (s, m) => act(s, m.a) },
    candidates: s => candidates(s),
    viewFor: s => ({ g: s.g, recap: s.recap, say: { morning: 'Morning', afternoon: 'Afternoon', night: 'Night', over: 'Game over' }[s.g.phase] }),
    banner: v => v.say,
    describe: m => label((m.args && m.args.a) || {}),
    // every roll and draw moves the game's one random number, so a change in it means something was shown
    reveals: (a, b) => a.g.rng !== b.g.rng,
  });
})();
