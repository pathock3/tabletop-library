/* =====================================================================
   Triathlon on the engine (TL.defineGame). The rules are rules.js, the computer players bots.js, the table table.js (drawn by the engine).
   The state is { g }. The computer players take their turns inside each of your moves, until it is a person's turn.
   ===================================================================== */
const TriathlonGame = (() => {
  const E = Engine, D = GAME_DATA, R = D.rules, ME = 0;
  function act(s, a, seat) {
    if (!a || typeof a.type !== 'string') return 'no action';
    const r = E.apply(s.g, Object.assign({}, a, { seat })); if (!r.ok) return r.error;
    Bots.run(s.g);
  }
  // a computer player's seat handed to a person online (they keep its deck, points and place in the race), or back to the computer
  function handOver(s, seat, person, name, by) {
    const g = s.g, p = g.players[seat]; if (!p || g.phase === 'over') return 'no such seat';
    if (person) { if (p.human) return 'a person plays that seat'; if (by) for (const q of g.players) if (q.human && q.name === 'You') q.name = by; p.human = true; p.computerName = p.name; p.name = String(name || p.name).slice(0, 24); }
    else { if (!p.human || p.computerName === undefined) return 'that seat was never the computer\'s'; p.human = false; p.name = p.computerName; delete p.computerName; Bots.run(g); }
  }
  // what a seat could do now (the tests, the random player, the engine's checks)
  function candidates(s, seat) {
    const g = s.g, i = seat === undefined ? E.active(g)[0] : seat, p = g.players[i], out = [], A = a => out.push({ move: 'act', args: { a } }); if (!p) return out;
    if (g.phase === 'course') { for (const order of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) A({ type: 'course', order }); if (E.canSwap(g)) for (const k of [0, 1, 2]) A({ type: 'swapCourse', i: k }); }
    else if (g.phase === 'train') { if (p.offer) p.offer.forEach((c, k) => A({ type: 'keep', i: k })); else { A({ type: 'ready' }); if (p.pool.length > 1) A({ type: 'stash', card: p.pool[0] }); } }
    else if (g.phase === 'results') A({ type: 'next' });
    else if (g.phase === 'race') {
      if (p.choice) { p.choice.forEach((c, k) => A({ type: 'keepSpeed', i: k })); return out; }
      for (const [type, list] of [['play', p.hand], ['speed', p.held]]) for (const c of list) if (!E.usable(g, p, c)) continue; else if ((E.card(c).fx || []).some(f => f.do === 'rob')) E.loot(g, p).forEach(u => A({ type, card: c, loot: u })); else if (E.needsTarget(g, p, c)) E.targets(g, p, c).forEach(t => A({ type, card: c, target: t })); else if (type === 'play' || !p.more) { A({ type, card: c }); if (E.instead(g, p, c)) A({ type, card: c, take: 'speed' }); }
      if (E.canBuy(g, p)) A({ type: 'buy' }); A({ type: p.more ? 'endTurn' : 'rest' });
    }
    return out;
  }
  const label = a => ({ keep: 'Keep a card', stash: 'Change the race deck', ready: 'To the start line', play: 'Play a card', speed: 'Play a speed card', buy: 'Draw speed cards', keepSpeed: 'Keep a speed card', rest: 'Rest', endTurn: 'End your turn', course: 'Lay out the race', swapCourse: 'Replace a race card', next: 'Next' }[a.type] || a.type);

  return TL.defineGame({
    id: 'triathlon', version: 1,
    title: D.title, tagline: 'Train, Race, Score!', credits: 'A game by Emily & Patrick Blim-Hockberger',
    seats: { min: 1, max: D.limits.bots[1] + 1 },
    components: TriathlonPieces.components, faces: TriathlonPieces.faces, layout: TriathlonPieces.layout,
    theme: 'felt',
    table: TriathlonTable, ...E.Rivals.game,
    help: [
      'Swim, then bike, then run. Finish first. Score points in every race of the circuit; the most points wins.',
      'Your turn: draw ' + R.draw + ' cards and play one. The rest are discarded, and shuffled back in when your deck runs out. Played cards are gone for the race.',
      'Speed: spend ' + R.speedCost + ' tokens to draw ' + R.speedOffer + ' speed cards and keep one. Play it on any turn instead of a deck card.',
      'Fatigue: for every ' + R.fatiguePer + ' tokens, draw one card fewer. Rest instead of playing to remove ' + R.restRemoves + '.',
      'Training: before a race, draw ' + R.trainOffer + ' cards of each tier from 1 to 4 and keep one of each. Stash any cards you don\'t want in your race deck.',
      'Scoring: last place gets ' + R.lastPlacePoints + ', second to last 2, and so on, times the race\'s multiplier.',
    ].join('\n\n'),
    setup: o => {
      const list = o.players || [{ kind: 'human' }], humans = list.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0), opt = o.options || {};
      const s = { g: E.newGame({ seed: o.seed, settings: opt.settings || {}, standIns: !!opt.standIns, humans: humans.length ? humans : [ME] }) };
      s.g.players.forEach((p, i) => { if (p.human && i !== ME && list[i] && list[i].name) p.name = list[i].name; });
      Bots.run(s.g); return s;
    },
    handOver,
    active: s => E.active(s.g),
    isOver: s => s.g.phase === 'over',
    result: s => (s.g.phase === 'over' ? { winners: s.g.winners.slice(), scores: s.g.players.map(p => p.points) } : null),
    resultText: s => ({ title: s.g.winners.includes(ME) ? 'You win!' : s.g.players[s.g.winners[0]].name + ' wins', lines: E.standings(s.g).map(i => s.g.players[i].name + ': ' + s.g.players[i].points) }),
    moves: { act: (s, m, c) => act(s, m.a, c.seat) },
    candidates,
    soundFor: (before, after, mv) => ({ play: 'place', speed: 'place', buy: 'coin', keep: 'draw', keepSpeed: 'draw', rest: 'flip', endTurn: 'flip', stash: 'flip', course: 'shuffle', swapCourse: 'flip', ready: 'good', next: 'draw' }[mv.args.a.type] || null),
    viewFor: (s, seat) => ({ g: E.viewFor(s.g, seat) }),
    banner: v => (v.g.phase === 'race' ? E.course(v.g).name : { course: 'Lay out the race', train: 'Training', results: 'Results', over: 'Game over' }[v.g.phase]),
    describe: m => label((m.args && m.args.a) || {}),
    undoStops: TL.changed(s => s.g.shown),          // what Undo may not take back: every draw shows somebody new cards
  });
})();
