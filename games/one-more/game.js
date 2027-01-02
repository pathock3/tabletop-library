/* =====================================================================
   One More… on the engine (roadmap step 2). Everything you see and touch is the engine's: the table, the piles, the
   dug row, the buttons, the computer players, Undo, online play and watching. This file is the rules, written on the
   engine's zones (modules/zones.js) and turns (modules/turns.js), with every number from GAME_DATA (data.js). The computer
   players are in bots.js.
   The rules are the original game's exactly: the same seed deals the same deck, shuffles the same way at each refresh and
   takes out the same boom, so a game plays out move for move as it did (tests/game.test.js plays thousands side by side).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL, D = GAME_DATA, P = OneMorePieces, R = D.rules, Z = TL.zones;
  const TOTAL = D.deck.gems + D.deck.booms;
  const WAS = 38, gems = s => s.gems || WAS;          // (a game begun before January 2, 2027 has 38 gems, and is played to its end with them)
  const isBoom = uid => /^boom#/.test(uid);
  const saved = seat => Z.at('saved', seat);
  const RUN = [0, 2, 5, 7, 10, 12, 14, 17], runRate = k => Math.pow(2, RUN[Math.min(k, RUN.length - 1)] / 12);          // how a run of gems climbs, in semitones (no thirds: neither glad nor sad)

  // ---------------- what is public ----------------
  const nSeats = s => s.order.length;
  const boomTotal = s => D.deck.booms - Z.count(s, 'out');
  const boomsOut = s => Z.items(s, 'boom-pile').filter(isBoom).length;
  const scores = s => s.order.map((x, i) => Z.count(s, saved(i)));          // by seat
  const savedTotal = s => scores(s).reduce((a, b) => a + b, 0);
  const race = s => !!R.race && nSeats(s) === R.race.players;
  // in the race, the gems dug this turn make it: they are banked by themselves and the game is won, with nothing to choose (Patrick, January 1, 2027)
  const reached = s => race(s) && !s.over && s.phase === 'turn' && Z.count(s, 'dug') > 0 && Z.count(s, saved(s.turn)) + Z.count(s, 'dug') >= R.race.target;
  function counts(s) {
    const draw = Z.items(s, 'draw'), boomsInDraw = draw.filter(isBoom).length;
    return { drawCount: draw.length, boomsInDraw, gemsInDraw: draw.length - boomsInDraw, boomsOut: boomsOut(s), boomTotal: boomTotal(s), atRisk: Z.count(s, 'dug'), saved: savedTotal(s) };
  }

  // ---------------- refresh: everything nobody has saved goes back in (never the cards on the table this turn) ----------------
  function refresh(s) {
    const random = TL.random(s);
    const list = Z.items(s, 'boom-pile').concat(Z.items(s, 'draw'));
    random.shuffle(list);
    s.zones['boom-pile'].items = []; s.zones['boom-pile'].shown = {};
    s.zones.draw.items = list; s.zones.draw.shown = {}; s.zones.draw.seen = {};
    for (let k = 0; k < (R.boomsRemovedPerRefresh || 0); k++) {          // a boom leaves the game each time through, but there are always minBooms
      if (boomTotal(s) <= R.minBooms) break;
      const i = list.findIndex(isBoom); if (i < 0) break;
      Z.move(s, list[i], 'out');
    }
    s.refreshes++;
  }
  // only booms left in the draw pile: refresh at once, if that brings at least one gem back
  function autoRefresh(s) {
    if (s.over) return null;
    if (Z.items(s, 'draw').some(c => !isBoom(c))) return null;
    if (!Z.items(s, 'boom-pile').some(c => !isBoom(c))) return null;
    refresh(s); return 'auto';
  }
  function passTurn(s) { s.lastBoom = null; TL.turns.next(s); s.phase = 'turn'; return autoRefresh(s); }

  // ---------------- the end ----------------
  function result(s, reason) {
    const sc = scores(s), best = Math.max(...sc);
    const winners = sc.map((v, i) => (v === best ? i : -1)).filter(i => i >= 0);
    const pos = seat => s.order.indexOf(seat);
    const ranked = sc.map((v, i) => i).sort((a, b) => sc[b] - sc[a] || pos(a) - pos(b));
    const ranking = [];
    ranked.forEach((seat, k) => ranking.push({ seat, score: sc[seat], place: k > 0 && sc[seat] === ranking[k - 1].score ? ranking[k - 1].place : k + 1 }));
    return { reason, scores: sc, winners, winner: winners.length === 1 ? winners[0] : undefined, tie: winners.length > 1, gems: gems(s), ranking, order: s.order.slice(), ...(s.camp === undefined ? {} : { camp: s.camp }) };
  }
  function checkOver(s) {
    let reason = null;
    if (race(s) && scores(s).some(x => x >= R.race.target)) reason = 'target';
    else if (savedTotal(s) === gems(s)) reason = 'all-saved';
    if (!reason) return false;
    s.over = true; s.phase = 'over'; s.result = result(s, reason);
    return true;
  }
  // a rematch, outside the Campaign (the rulebook; Patrick, January 2, 2027: "random every time in the Campaign only. Loser goes first in a rematch outside of that, including pass and play"): fewest gems first, then the second fewest...; two players: the loser first, after a tie whoever went second
  function rematchOrder(r) {
    const pos = seat => r.order.indexOf(seat);
    if (r.scores.length === 2 && r.scores[0] === r.scores[1]) return r.order.slice().reverse();
    return r.scores.map((v, i) => i).sort((a, b) => r.scores[a] - r.scores[b] || pos(a) - pos(b));
  }

  // most gems, more than once: a tie, and not a win (Patrick, January 2, 2027, when two players could still tie: "I tied, it called it a shared win, but counted it as a loss")
  const tied = (r, nm) => { const w = r.winners.map(nm); return `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]} have ${r.scores[r.winners[0]]} gems each.`; };

  // ---------------- computer players: bots.js ----------------
  const { decide, Rivals } = OneMoreBots;
  // a computer's luck this turn, two numbers from 0 to 1: bots.js makes its mood of them. Fixed by the game's seed and the turn, so Undo, a reload and a
  // save opened later never roll it again; its own generator, so the deck and the shuffles never notice. Only whoever is to move sees it in the view: nobody reads a rival's mood
  const luck = s => { const r = TL.random({ rng: TL.seedFrom(['mood', s.moods, s.turnCount].join(':')) }); return [r.next(), r.next()]; };
  // whether a bold turn goes on: a number from 0 to 1 for this gem of this turn, fixed in the same way
  const nerve = (s, k = 0) => TL.random({ rng: TL.seedFrom(['nerve', s.moods, s.turnCount, Z.count(s, 'dug') + k].join(':')) }).next();
  // how many more gems a computer would dig before it banks, if no boom comes: 1 is its last card. Counted up to n
  function toGo(s, seat, level, n) {
    const v = Game.viewFor(s, seat), L = Rivals.dials(level, s);
    for (let k = 0; k <= n; k++) { const c = v.counts; if (decide(Object.assign({}, v, { nerve: nerve(s, k), counts: Object.assign({}, c, { atRisk: c.atRisk + k, gemsInDraw: c.gemsInDraw - k, drawCount: c.drawCount - k }) }), L) === 'bank') return k; }
    return n + 1;
  }
  const choose = (v, dials, moves) => (v.phase === 'boomed' ? moves.find(m => m.move === 'next') : moves.find(m => m.move === decide(v, dials)) || moves[0]);

  // ---------------- the cards on screen ----------------
  const gemWord = n => n + (n === 1 ? ' gem' : ' gems');
  const SHUFFLED = 'Every card nobody saved was shuffled back in, and a bomb left the game.';
  const inner = svg => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');

  const Game = TL.defineGame({
    id: 'one-more', version: 2,
    title: D.title, tagline: `Push your luck to be the first to collect ${R.race.target} gems!`,
    credits: 'A game by Patrick Blim-Hockberger & Robert Warmka',
    seats: { min: D.players.min, max: D.players.max, colours: ['Teal', 'Pink', 'Yellow', 'Blue', 'Purple', 'Green'] },          // the original game's gem colours, as Tabletop Simulator colours
    components: P.components, faces: P.faces, layout: P.layout,
    theme: 'night', hidden: false,
    ...Rivals.game,
    // glass in an empty cave: high and clear, with an echo, over silence
    soundBook: ({ noise, glass, stone, at, echo }) => { const CAVE = [[.13, .34, 2600], [.29, .15, 1500]]; return {
      dig: { level: 0.94, v: echo([noise(.02, .7, { bp: 2700, q: .9 })].concat(stone(760, .045, .45), noise(.09, .2, { bp: [1500, 700], q: 1, at: .02, a: .01 })), [[.13, .22, 1500]]), cents: 140, db: 1.5 },
      gem: { level: 0.74, v: echo(glass(1046, .5, .34).concat(noise(.004, .3, { hp: 4000 })), CAVE), cents: 0, db: 1, room: 'cue' },
      bank: { level: 0.7, v: [0, .06, .105, .17, .21, .29, .34].flatMap((t, i) => at(t, glass(1500 + (i * 4 % 7) * 210, .16, .22))).concat(noise(.42, .16, { bp: [2600, 1100], q: .7, a: .05 }), at(.43, [{ w: 'sine', f: [230, 120], d: .16, g: .6, a: .002 }, noise(.08, .5, { bp: 700, q: .9 })])), cents: 40, db: 1, room: 'cue' },
      boom: { level: 0.98, v: [noise(.05, 1, { lp: 6000 }), noise(1.5, .9, { lp: [2600, 160], a: .004 }), noise(.9, .5, { bp: [900, 260], q: .8, a: .01 }), { w: 'sine', f: [130, 34], d: 1.1, g: .7, a: .003 }, { w: 'triangle', f: [310, 70], d: .4, g: .4, a: .002, lp: 1200 }]
        .concat([.55, .7, .78, .97, 1.1, 1.32, 1.6].flatMap((t, i) => at(t, stone(620 + (i * 3 % 5) * 170, .04, .2 - i * .02).concat(noise(.012, .16 - i * .015, { bp: 1900, q: 1 }))))), room: 'moment' },
    }; },
    get art() {          // the box art: two gems and a boom fanned out, drawn from the cards themselves
      const card = (id, x, r) => { const c = P.components.find(k => k.id === id); return `<g transform="translate(${x} 16) rotate(${r} 31.5 88)">${(id === 'boom' ? P.faces.boom : P.faces.gem)(c, 1).replace(/^<svg[^>]*>/, '<svg x="0" y="0" width="63" height="88" viewBox="0 0 63 88">')}</g>`; };
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 120">${card('gem-teal', 30, -17)}${card('gem-pink', 79, -3)}${card('boom', 126, 13)}</svg>`;
    },
    help: [
      'Tap the pile to dig: turn over the top card. A gem is yours… for now.',
      'Tap Bank (or your gems, or your own pile) to save every gem you dug this turn. They are yours for good, and your turn ends.',
      'Dig a bomb and you lose every gem you dug this turn: they go to the discard pile. Dig for just one more…?',
      `${D.players.min} players: whoever goes second starts with ${gemWord(R.headStart)} saved. The moment your saved gems and this turn\u2019s gems make ${R.race.target}, you win. With ${D.deck.gems} gems, nobody can tie.\n${D.players.min + 1}–${D.players.max} players: when all ${D.deck.gems} gems are saved, the most gems wins. The same number is a tie.`,
      `There are ${D.deck.gems} gems and ${D.deck.booms} bombs. When the last bomb is drawn, everything nobody has saved is shuffled back in, and one bomb is taken out of the game (never the last one): the deck gets safer each time through.`,
      'The fine print:\n' + D.texts.judgments.map(j => '• ' + j).join('\n'),
    ].join('\n\n'),
    tips: {
      start: D.texts.hintDig,
      more: D.texts.hintMore,
      boom: 'A bomb! Every gem dug this turn went to the discard pile. The turn passes by itself in a moment.',
      refresh: SHUFFLED,
    },

    setup(o) {
      const s = { rng: o.seed, gems: D.deck.gems, phase: 'turn', lastBoom: null, refreshes: 0, over: false, result: null, news: null, banked: 0, moods: o.seed >>> 0 };
      Rivals.setup(s, o);          // (which rival of the campaign, or which style)
      Z.setup(s, Game, o.seats, null);                                     // the zones, from the layout
      s.zones.draw.items = []; s.zones.draw.shown = {};
      const deck = TL.random(s).shuffle(Array.from({ length: TOTAL }, (_, n) => P.uidOf(n)));          // the original game's deal, card for card
      Z.add(s, 'draw', deck);
      // who starts: random (the rulebook), on its own generator so the deck is the same; a rematch seats by the last result, but never in the Campaign, nor after a game of it
      const last = TL.campaign.at(D.campaign, o.level) === undefined && o.previous && o.previous.camp === undefined ? o.previous : null, order = last && last.order && last.order.length === o.seats ? rematchOrder(last)
        : TL.random({ rng: TL.seedFrom('order:' + o.seed) }).shuffle([...Array(o.seats).keys()]);
      // in the race, whoever goes second starts with a gem saved (Patrick, January 2, 2027). Always the same gem card, so the shuffle of the others is as fair as before. (evenStart: without it, to measure what it does)
      if (!(o.options || {}).evenStart && race(Object.assign(s, { order }))) for (let k = 0; k < R.headStart; k++) Z.move(s, P.uidOf(k), saved(order[1]));
      TL.turns.start(s, order);
      return s;
    },
    ...TL.campaign.ladder(D.campaign, s => (s.result ? s.result.winners : [])),
    active: s => (s.over ? [] : [s.turn]),
    result: s => s.result,
    viewFor(s, seat) {
      const v = Z.view(s, seat, Game); delete v.moods;
      return Object.assign(v, { me: seat, counts: counts(s), scores: scores(s), race: race(s), reached: reached(s), target: race(s) ? R.race.target : null, gemTotal: gems(s) }, seat === s.turn && !s.over ? { luck: luck(s), nerve: nerve(s) } : {});
    },

    moves: {
      dig(s) {
        if (s.phase !== 'turn') return 'you cannot dig now';
        if (reached(s)) return 'the game is won';
        if (!Z.count(s, 'draw')) return 'the pile is empty';
        s.news = null;
        const card = Z.top(s, 'draw');
        if (isBoom(card)) {
          const lost = Z.items(s, 'dug').slice();
          for (const c of lost) Z.move(s, c, 'boom-pile');
          Z.move(s, card, 'boom-pile');
          s.lastBoom = { card, lost: lost.length, seat: s.turn, final: boomsOut(s) === boomTotal(s) };
          s.phase = 'boomed';
          return;
        }
        Z.move(s, card, 'dug');
        if (!reached(s) && autoRefresh(s)) s.news = 'refresh';
      },
      bank(s) {
        if (s.phase !== 'turn') return 'you cannot bank now';
        const n = Z.count(s, 'dug'); if (!n) return 'dig first: there is nothing to save';
        s.news = null;
        for (const c of Z.items(s, 'dug').slice()) Z.move(s, c, saved(s.turn));          // in the order they were dug
        s.banked = n;
        if (checkOver(s)) return;
        if (passTurn(s)) s.news = 'refresh';
      },
      next(s) {
        if (s.phase !== 'boomed') return 'there is nothing to pass';
        s.news = null;
        const final = boomsOut(s) === boomTotal(s);
        if (final) refresh(s);
        const again = passTurn(s);
        if (final || again) s.news = 'refresh';
      },
    },
    legalMoves(s, seat) {
      if (s.over || seat !== s.turn) return [];
      if (s.phase === 'boomed') return [{ move: 'next', ui: { button: 'OK', auto: D.pace.boomAutoMs, guard: D.pace.boomGuardMs } }];
      if (reached(s)) return [{ move: 'bank', ui: { tap: saved(seat), auto: D.pace.reachMs } }];
      const out = [], n = Z.count(s, 'dug');
      if (Z.count(s, 'draw')) out.push({ move: 'dig', ui: { tap: 'draw' } });
      if (n) { out.push({ move: 'bank', ui: { button: 'Bank ' + n } }); out.push({ move: 'bank', ui: { tap: saved(seat) } }); }
      return out;
    },
    bots: Rivals.bots(choose),
    // the computer's pace: a beat before its first card, quick while it is an easy choice, slower near the moment it stops, a pause before its last card, a beat before it banks,
    // and a boom clears itself after a moment
    botWait(s, seat, level) {
      const P = D.pace;
      if (s.phase === 'boomed') return P.boomAutoMs; if (reached(s)) return P.reachMs;
      const dug = Z.count(s, 'dug');
      if (!dug) return P.botStart;
      const k = toGo(s, seat, level, P.botNear.length); if (!k) return P.botSave;
      return Math.round(P.botDraw + Math.max(0, (P.botNear[k - 1] || 0) - P.botDraw) * Math.min(1, dug / P.botStakes));
    },
    // a tap makes it go faster (rush in table.js), but every card lands, and the last one, or a boom, lies there long enough to be seen
    botLeast(s, seat, level, fast = 1) {
      const P = D.pace, land = P.landMs / fast; if (s.phase === 'turn' && !reached(s)) { if (!Z.count(s, 'dug')) return P.botStartLeast; if (toGo(s, seat, level, 0)) return Math.min(land, P.botDraw); }
      return land + P.restMs;
    },
    // the end waits until the last gem has landed
    endWait: s => D.pace.gemFly + Math.max(0, (s.banked || 1) - 1) * D.pace.countStep + D.pace.overDelay,
    botSays: (s, seat, level) => (s.phase === 'turn' && Z.count(s, 'dug') >= D.pace.botStakes && toGo(s, seat, level, 1) === 1 ? 'think' : ''),
    table: OneMoreTable,          // (its table in Patrick's original layout: table.js, theme.js)
    reload: 'table', undo: false,          // (no Undo: "I don't think undo should be in one more at all", Patrick, January 1, 2027)
    rematch: true,          // (against the same opponent, a new game from the main menu seats by the last result too)
    check(s) {
      const all = Z.all(s);
      const n = gems(s) + D.deck.booms; if (all.length !== n || new Set(all).size !== n) return 'a card is lost or doubled';
      if (Z.count(s, 'out') > D.deck.booms - R.minBooms) return 'too many bombs left the game';
      return null;
    },

    // ---------------- the screen ----------------
    banner(v, seat, info) {
      const goal = v.race ? ' · first to ' + v.target : '';
      if (v.over) return 'Game over';
      const name = info.names[v.turn] || 'Player ' + (v.turn + 1);
      if (v.phase === 'boomed') { const l = v.lastBoom || {}; return 'BOOM! ' + (seat === v.turn ? 'You lost ' : name + ' lost ') + (l.lost ? gemWord(l.lost) : 'nothing') + (l.final ? ' · that was the last bomb' : ''); }
      if (v.reached) return (seat === v.turn ? 'You have ' : name + ' has ') + gemWord(v.target) + '!';
      if (seat === v.turn) return (v.counts.atRisk ? 'Dig again, or Bank ' + v.counts.atRisk : 'Your turn: tap the pile to dig') + goal;
      return name + (v.counts.atRisk ? ' has ' + gemWord(v.counts.atRisk) + ' at risk' : '\u2019s turn') + goal;
    },
    tipsFor(s, mv) {
      if (s.news === 'refresh') return ['refresh'];
      if (mv.move === 'dig' && s.phase === 'boomed') return ['boom'];
      if (mv.move === 'dig' && Z.count(s, 'dug') === 1 && !reached(s)) return ['more'];
      return [];
    },
    soundFor(before, after, mv) {
      const shuffle = after.news === 'refresh' ? [{ name: 'shuffle', after: 320 }] : [];
      if (mv.move === 'dig') {
        if (after.phase === 'boomed') return ['dig', { name: 'boom', after: 60 }];
        return ['dig', { name: 'gem', rate: runRate(Z.count(before, 'dug')), after: 140 }].concat(shuffle);
      }
      if (mv.move === 'bank') return ['bank'].concat(shuffle);
      return shuffle.length ? shuffle : null;
    },
    fxFor(before, after, mv) {
      if (mv.move === 'dig' && after.phase === 'boomed') return ['shake', { kind: 'flash', zone: 'boom-pile', colour: '#ffb347' }];
      if (mv.move === 'bank') return [{ kind: 'flash', zone: saved(before.turn), colour: '#3df2d0' }];
      return [];
    },
    resultText(s, names) {
      const r = s.result, nm = i => names[i] || 'Player ' + (i + 1);
      let title, why;
      if (r.tie) { title = 'A tie!'; why = tied(r, nm); }
      else { title = nm(r.winners[0]) === 'You' ? 'You win!' : nm(r.winners[0]) + ' wins!'; why = r.reason === 'target' ? `First to ${R.race.target} gems.` : `All ${r.gems || WAS} gems are saved.`; }
      const ord = p => ['', '1st', '2nd', '3rd'][p] || p + 'th';
      const first = r.camp === undefined && nm(rematchOrder(r)[0]);
      return { title, lines: [why].concat(r.ranking.map(x => `${!r.tie && r.winners.includes(x.seat) ? '👑 ' : ord(x.place) + ': '}${nm(x.seat)}, ${gemWord(x.score)}`), first ? [(first === 'You' ? 'You go' : first + ' goes') + ' first next time.'] : []) };
    },

    // a game saved by the page this game had earlier in December 2026 (the original screen on the toolkit) is carried over once: same cards, same seats
    importSave: { key: 'save', convert: text => fromOld(JSON.parse(text)) },
  });

  // ---------------- the save from earlier in December 2026 (the original game's Engine.serialize, plus its seats) ----------------
  // The original game's engine numbered players in turn order; here a seat is a person, so old player k becomes seat k, in that order.
  function fromOld(sv) {
    if (!sv || sv.v2 !== 1 || !sv.game || !Array.isArray(sv.seats)) throw new Error('not an earlier One More… save');
    const g = sv.game, n = g.n, uid = k => P.uidOf(k < WAS ? k : k - WAS + D.deck.gems), u = x => x.map(uid);          // (its numbers: 38 gems, then the booms)
    const s = Game.setup({ seats: n, seed: 1 }); s.gems = WAS;
    s.rng = g.rngState >>> 0;
    s.zones.draw.items = u(g.draw); s.zones['boom-pile'].items = u(g.boomPile); s.zones.dug.items = u(g.table); s.zones.out.items = u(g.gone || []);
    for (let i = 0; i < n; i++) s.zones[saved(i)].items = u(g.safe[i]);
    TL.turns.start(s, [...Array(n).keys()]);
    s.turn = g.current; s.turnCount = g.turnNo; s.refreshes = g.refreshes || 0;
    s.phase = g.final ? 'turn' : g.phase;
    s.lastBoom = s.phase === 'boomed' && g.lastBoom ? { card: uid(g.lastBoom.card), lost: g.lastBoom.lost.length, seat: g.current, final: false } : null;
    if (s.lastBoom) s.lastBoom.final = boomsOut(s) === boomTotal(s);
    if (g.final) { s.over = true; s.phase = 'over'; s.result = result(s, g.final.result.reason); }
    const level = { careful: 'easy', steady: 'medium', daring: 'hard' };
    const players = sv.seats.map(x => (x.kind === 'computer' ? { kind: 'bot', level: level[x.style] || 'medium', name: x.name } : { kind: 'human', name: x.name }));
    const bad = Game.check(s); if (bad) throw new Error('the earlier save does not add up: ' + bad);
    return { players, state: s };
  }

  root.OneMoreGame = Game;
  root.OneMoreRules = { decide, rematchOrder, tied, fromOld, counts, scores };
  if (typeof module !== 'undefined' && module.exports) module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);
