/* =====================================================================
   Torn Treasure on the engine (roadmap step 2). The table, the hex board, the tiles, taps, the menu, the new-game
   screen, tips, sounds, the end screen, Undo, online play and watching are the engine's. This file is the rules,
   on the engine's zones (a hex grid zone of face-down tiles; peeks are private, flips public) and turns, with every
   number from GAME_DATA (data.js: the original game's data block, byte for byte).
   The rules are the original game's exactly: the same seed lays the same board and rolls the same first player.
   The computer opponents are the original game's own (bots.js, byte for byte); what each one remembers is kept in the
   state (s.minds), so it saves, undoes and goes online with the game, and it learns only what its seat saw.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL, D = GAME_DATA, P = FossilFrenzyPieces, Z = TL.zones;
  const LEVELS = D.campaign.levels;
  const levelIndexOf = id => LEVELS.findIndex(l => l.id === id);
  const kindId = t => (t.gem ? 'gem-map-' : 'map-') + t.value;

  // ---------------- the original game's random numbers (its bots keep their own generator, saved with them) ----------------
  function mulberry32(seed) {
    let a = seed >>> 0;
    const next = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.getState = () => a; next.setState = v => { a = v >>> 0; };
    return next;
  }

  // ---------------- the board: the original game's shapes, spaces in reading order ----------------
  function buildBoard(shapeId) {
    const sh = D.shapes[shapeId], keep = new Set(), key = (x, y, z) => x + ',' + y + ',' + z;
    if (sh.triangle) { for (let x = 0; x < sh.triangle; x++) for (let z = 0; x + z < sh.triangle; z++) keep.add(key(x, -x - z, z)); }
    else {
      const R = sh.radius;
      for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const y = -x - z; if (Math.abs(y) <= R) keep.add(key(x, y, z)); }
      for (const c of sh.remove || []) keep.delete(key(...c));
      for (const c of sh.add || []) keep.add(key(...c));
    }
    const cells = [...keep].map(k => k.split(',').map(Number)).map(([x, , z]) => ({ q: x, r: z }));
    cells.sort((a, b) => a.r - b.r || a.q - b.q);
    cells.forEach((c, i) => { c.id = i; });
    return cells;
  }
  const levelOf = s => LEVELS[s.level];
  const cellKey = c => c.q + ',' + c.r;

  // ---------------- small queries ----------------
  const tile = (s, tid) => s.tiles[tid];                                    // { uid, value, gem }
  const matched = (s, tid) => Z.where(s, tile(s, tid).uid) !== 'dig-site';
  const unmatched = (s, tid) => tid >= 0 && tid < s.tiles.length && !matched(s, tid);
  const unmatchedIds = s => s.tiles.map((t, i) => i).filter(i => !matched(s, i));
  const hiddenOthers = s => unmatchedIds(s).filter(i => !s.t.revealed.includes(i) && i !== s.t.T);
  const cellOfTid = (s, tid) => s.cells[tid];                                // tid i lies on space i (the original game's layout)
  const target = (s, tid) => 'cell:dig-site:' + cellOfTid(s, tid);
  const cur = s => s.players[s.turn];
  const canBank = s => s.phase === 'action' && cur(s).sets.length > 0;

  // ---------------- what each seat's computer brain learns (the original game's events) ----------------
  function brain(m, seat, dials) {
    const rng = mulberry32(1); if (m.rngState !== null && m.rngState !== undefined) rng.setState(m.rngState);
    const b = Bots.create({ seat, profile: dials || m.profile || 'expert', rng });
    b.facts = new Map(m.facts); b.gone = Object.assign({}, m.gone); b.lost = new Set(m.lost); b.turnIx = m.turnIx | 0; b.slips = m.slips | 0;
    return b;
  }
  const mindOf = b => Object.assign(b.save(), { slips: b.slips });
  function tell(s, ev) {
    for (const k of Object.keys(s.minds)) { const b = brain(s.minds[k], +k); b.onEvent(ev); const m = mindOf(b); m.profile = s.minds[k].profile; s.minds[k] = m; }
  }

  // ---------------- the turn ----------------
  function beginTurn(s) {
    s.t = { T: null, F: null, F2: null, revealed: [], peeked: null };
    s.phase = 'action';
    tell(s, { type: 'turn', actor: s.turn });
  }
  function reveal(s, tid, step) {
    const t = tile(s, tid);
    s.t.revealed.push(tid);
    Z.flip(s, t.uid, 'up');
    tell(s, { type: 'reveal', actor: s.turn, tid, cell: tid, value: t.value, gem: t.gem, step });
  }
  function popSet(s, tids) {
    const p = cur(s), seat = s.turn;
    for (const tid of tids) Z.move(s, tile(s, tid).uid, Z.at('maps', seat), { face: 'up' });
    const t0 = tile(s, tids[0]);
    p.sets.push({ value: t0.value, gem: t0.gem, size: tids.length, ids: tids.slice() });
    p.poppedSets++; s.lastPopper = seat; s.matchedCount += tids.length;
    s.t.matched = tids.slice();
    tell(s, { type: 'match', actor: seat, tids: tids.slice(), value: t0.value, gem: t0.gem });
    s.phase = 'resolved';
    if (s.matchedCount === s.tiles.length) finish(s);
  }
  function peek(s, tid) {
    if (s.phase !== 'action') return 'peek first, before anything else this turn';
    if (!unmatched(s, tid)) return 'that tile is already matched';
    s.t.T = tid; s.t.peeked = tid; s.phase = 'peeked';
    Z.peek(s, tile(s, tid).uid, s.turn);
    const t = tile(s, tid);
    tell(s, { type: 'peek', actor: s.turn, tid, cell: tid, value: t.value, gem: t.gem });
  }
  function flipOther(s, tid) {
    if (s.phase !== 'peeked') return 'peek at a tile first';
    if (tid === s.t.T || !unmatched(s, tid)) return 'flip a different tile';
    s.t.F = tid; reveal(s, tid, 'other'); s.phase = 'flipped';
  }
  function flipOwn(s) {
    if (s.phase !== 'flipped') return 'you cannot turn your peeked tile over now';
    const T = tile(s, s.t.T), F = tile(s, s.t.F);
    reveal(s, s.t.T, 'own');
    if (!T.gem && !F.gem && T.value === F.value) return popSet(s, [s.t.T, s.t.F]);
    if (T.gem && F.gem && hiddenOthers(s).length > 0) { s.phase = 'gemThird'; return; }
    s.phase = 'resolved';
  }
  function flipSecond(s, tid) {
    if (!(s.phase === 'gemThird' && hiddenOthers(s).length > 0)) return 'there is no third tile to flip';
    if (!hiddenOthers(s).includes(tid)) return 'flip a tile that is still face down';
    s.t.F2 = tid; reveal(s, tid, 'second');
    if (tile(s, tid).gem) popSet(s, [s.t.T, s.t.F, tid]); else s.phase = 'resolved';
  }
  function bank(s, i) {
    if (!canBank(s)) return 'you can only dig up a map instead of peeking';
    const p = cur(s), set = p.sets[i]; if (!set) return 'there is no such map';
    const sc = s.rules.scoring, base = sc.setPoints === 'tile-number' ? set.value : sc.setPoints;
    s.lastBank = { player: s.turn, value: set.value, gem: set.gem, base, total: base, setsLeft: p.sets.length - 1 };
    p.points += base; p.sets.splice(i, 1); p.banked.push({ value: set.value, gem: set.gem, base });
    for (const tid of set.ids) Z.move(s, tile(s, tid).uid, Z.at('dug', s.turn), { face: 'up' });
    s.tokens[s.turn].points = p.points;
    s.t.T = null; s.t.peeked = null; s.t.banked = true;
    s.phase = 'resolved';
  }
  function endTurn(s) {
    if (s.over) return;
    if (!['flipped', 'gemThird', 'resolved'].includes(s.phase)) return 'peek and flip first (or dig up a map)';
    const z = s.zones['dig-site']; z.shown = {}; z.seen = {};          // every tile left on the board lies face down again; peeks are forgotten (by the screen)
    TL.turns.next(s);
    beginTurn(s);
  }
  function finish(s) {
    s.over = true; s.phase = 'over';
    const st = s.players.map((p, i) => ({ idx: i, score: p.points, sets: p.poppedSets, finalPair: s.lastPopper === i ? 1 : 0, stranded: p.sets.length }));
    const keys = s.rules.tiebreaks, cmp = (a, b) => { for (const k of keys) if (a[k] !== b[k]) return b[k] - a[k]; return 0; };
    const ranking = st.slice().sort(cmp), winners = ranking.filter(r => cmp(r, ranking[0]) === 0).map(r => r.idx);
    s.result = { ranking, winners, winner: winners.length === 1 ? winners[0] : undefined, standings: st };
  }

  // ---------------- the original game's public view, for its computer opponents ----------------
  function oldView(s, idx) {
    const L = levelOf(s), seen = new Map();
    for (const tid of s.t.revealed) seen.set(tid, tile(s, tid).value);
    const status = { phase: s.phase, canPeek: s.phase === 'action' && unmatchedIds(s).length > 0, canBank: canBank(s), canFlipOwn: s.phase === 'flipped',
      canFlipSecond: s.phase === 'gemThird' && hiddenOthers(s).length > 0, canEnd: !s.over && ['flipped', 'gemThird', 'resolved'].includes(s.phase) };
    return {
      n: s.players.length, me: idx, current: s.turn, phase: s.phase, over: s.over, rules: s.rules, die: D.die, turnNo: s.turnCount,
      setPair: D.matching.pairSize, setGem: D.matching.gemSetSize, kinds: L.tokens,
      cells: s.board,
      tokens: s.tiles.map((t, i) => ({ id: i, cell: i, matched: matched(s, i) })),
      tokensLeft: s.tiles.length - s.matchedCount,
      revealed: s.t.revealed.map(tid => ({ tid, value: seen.get(tid), gem: tile(s, tid).gem })),
      T: idx === s.turn ? s.t.T : null, F: s.t.F,
      peeked: idx === s.turn && s.t.peeked !== null ? { tid: s.t.peeked, value: tile(s, s.t.peeked).value, gem: tile(s, s.t.peeked).gem } : null,
      players: s.players.map((p, i) => ({ idx: i, sets: p.sets.map(x => ({ value: x.value, gem: x.gem, size: x.size })), points: p.points })),
      status: idx === s.turn ? status : null,
    };
  }
  // the five opponents (modules/rivals.js): one player, whose skills (its `ai` in data.js) are the dials
  const CH = typeof TornTreasureCharacters !== 'undefined' ? TornTreasureCharacters : {}, Cap = x => x[0].toUpperCase() + x.slice(1);
  const Rivals = TL.rivals.make({ beginner: D.beginner, campaign: LEVELS.map(l => Object.assign({}, l, CH[l.id], { name: (CH[l.id] || { name: l.id }).name, what: CH[l.id] && Cap(CH[l.id].what) })),
    points: (v, seat) => v.old.players[seat].points, goal: D.talk.goal,          // (what they react to and how they look: the score, and how far ahead somebody is)
    // the bars on the card about them: how well it remembers, how seldom it taps any old tile, and how well it weighs what it knows
    skills: [{ name: 'Memory', of: d => d.memory / 10 }, { name: 'Focus', of: d => 1 - (d.wander || 0) }, { name: 'Judgment', of: d => ['selfAwareness', 'valueSense', 'leadSense', 'endSense', 'setsSense', 'gemSense'].reduce((n, k) => n + d[k], 0) / 60 }] });
  const choose = (v, dials) => {
    const seat = v.old.me, b = brain(v.minds[seat], seat, dials), a = b.decide(v.old);          // its own memory and the public view, nothing else
    if (!a) return null;
    return { move: a.type, args: Object.assign(a.tid !== undefined ? { tid: a.tid } : a.set !== undefined ? { set: a.set } : {}, { mind: mindOf(b) }) };
  };
  // a computer's move carries what its brain now remembers (its memory fades and slips as it thinks)
  const withMind = fn => (s, a = {}, ctx = {}) => { if (a.mind && s.minds[ctx.seat] && a.mind.seat === ctx.seat) { const m = Object.assign({}, a.mind); m.profile = s.minds[ctx.seat].profile; s.minds[ctx.seat] = m; } return fn(s, a, ctx); };

  // ---------------- the screen ----------------
  const gemValue = s => { const g = levelOf(s).tokens.find(t => t.gem); return g ? g.value : 0; };
  const nameOf = (names, i) => names[i] || 'Player ' + (i + 1);
  const BOARDS = D.passBoards.map(b => [levelIndexOf(b.level), b.name]);
  // the campaign is you against one computer opponent; any other seating is Pass & Play on a board of your choice
  const campaignSeating = ps => ps.length === 2 && ps[0].kind === 'human' && ps[1].kind === 'bot';
  // every finished campaign game goes on that level's top three (Patrick Dec 24): by point difference, then your points, then first
  const tops = s => ({ ['level:' + LEVELS[s.campaign].id]: { entry: { diff: s.players[0].points - s.players[1].points, me: s.players[0].points, them: s.players[1].points }, o: { keep: 3, by: ['diff', 'me'] } } });

  const Game = TL.defineGame({
    id: 'fossil-frenzy', version: 2,
    title: D.theme.title, tagline: 'Peek, flip and put torn treasure maps back together',
    credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players.min, max: D.players.max },
    components: P.components, faces: P.faces, layout: P.layout,
    theme: 'sand', privateTurns: true,
    coverText: 'Peeks are private: only the player whose turn it is should see the screen.',
    ...Rivals.game,
    options: [{ id: 'board', label: 'Board', choices: BOARDS, default: n => levelIndexOf(D.passBoards.find(b => b.id === D.passBoardByPlayers[n]).level), when: ps => !campaignSeating(ps),
      note: v => { const L = LEVELS[v]; return L.tokens.reduce((k, t) => k + t.count, 0) + ' tiles' + (L.tokens.some(t => t.gem) ? ', with gem maps' : ''); } }],
    // the campaign (engine campaign screens): five opponents, each on its own board; beat one outright to open the next
    campaign: { title: 'Campaign', linear: true, when: campaignSeating, levels: LEVELS.map((l, i) => ({ id: l.id, name: (CH[l.id] || { name: l.id }).name, blurb: `Level ${i + 1} · ${l.tokens.reduce((k, t) => k + t.count, 0)} tiles${l.tokens.some(t => t.gem) ? ', with gem maps' : ''}` })) },
    campaignResult: s => (s.campaign === null || s.campaign === undefined ? {} : s.result.winners.length === 1 && s.result.winners[0] === 0
      ? { beat: LEVELS[s.campaign].id, records: { ['level:' + LEVELS[s.campaign].id]: s.players[0].points }, tops: tops(s) } : { tops: tops(s) }),
    // an old map in the sand: paper, sand and brass
    soundBook: ({ noise, wood, metal, pluck, at }) => ({
      peek: { level: 1.52, v: [noise(.09, .4, { bp: [1500, 3300], q: 1.1, a: .03 }), noise(.05, .3, { bp: 5200, q: 1.2, a: .02 })], cents: 160, db: 1.5 },
      // the torn edges meet, and the map is whole
      match: { level: 0.93, v: [noise(.05, .5, { bp: [2600, 3900], q: 1, a: .015 })].concat(at(.07, [noise(.04, .7, { lp: 4200, hp: 400 })]), pluck(7, .5, .3, .09), pluck(12, .6, .3, .1)), room: 'cue' },
      gem: { level: 0.63, v: pluck(12, .5, .24).concat(pluck(19, .6, .24, .05), pluck(24, .8, .24, .1), [0, .07, .13].flatMap((t, i) => at(.1 + t, metal(3100 + i * 420, .4, .07)))), room: 'cue' },
      // the chest: a spade in the sand, then the brass latch, and coins
      bank: { level: 0.71, v: [noise(.16, .4, { bp: [900, 2100], q: .8, a: .03 })].concat(at(.17, wood(300, .12, .5)), at(.17, metal(1300, .16, .2)), [.27, .33, .4, .46].flatMap((t, i) => at(t, metal(2100 + (i * 3 % 4) * 260, .22, .12)))), cents: 40, db: 1, room: 'cue' },
      slip: { level: 0.63, v: [noise(.42, .5, { bp: [2700, 1100], q: .7, a: .08 }), noise(.2, .25, { bp: 5200, q: 1, a: .05 })], cents: 120, db: 1.5 },
    }),
    tokens: { points: { label: 'Points', colour: '#f5a524' } },
    get art() {
      const pick = id => P.components.find(c => c.id === id);
      const t = (id, x, y, face) => `<g transform="translate(${x} ${y})">${P.faces[face](pick(id), 1).replace(/^<svg[^>]*>/, '<svg x="-17.3" y="-20" width="34.6" height="40" viewBox="-17.3 -20 34.6 40">')}</g>`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110"><rect width="200" height="110" rx="10" fill="#c9a96a"/>${t('map-7', 52, 55, 'sand')}${t('map-7', 88, 34, 'map')}${t('map-7', 124, 55, 'map')}${t('gem-map-12', 160, 34, 'map')}${t('map-2', 88, 76, 'sand')}${t('map-3', 160, 76, 'sand')}</svg>`;
    },
    help: [
      '1 · Peek: tap a tile of sand. Only you see the half map under it.',
      '2 · Flip: tap another tile. Everyone sees it.',
      '3 · Match: the same number? The two halves make a map, and it goes to your maps. If not, they lie face down again at the end of your turn: remember them!',
      'Or dig: a map scores nothing until it is dug up. Instead of peeking, tap one of your maps to score its number. Digging is your whole turn.',
      '💎 Gem maps are torn in three pieces: peek a gem, flip a gem, then tap a third tile. Three gems make a gem map; otherwise they all lie face down again.',
      '🏆 Most points wins once every tile is matched. Maps you never dig score nothing. Ties go to the most maps found, then whoever found the last map.',
      `The fine print:\n• After a peek you must flip another tile: you cannot dig a map once you have peeked.\n• Only the tile you peeked can be matched, against the one you flipped.\n• Who goes first: everyone rolls a die (a repeated number is rolled again); the highest roll starts.\n• Computer opponents remember the tiles they see, and forget as turns pass: ${TL.rivals.name('casual')} forgets fast, ${TL.rivals.name('master')} hardly ever. Now and then they tap the wrong spot.`,
    ].join('\n\n'),
    tips: {
      start: 'Tap a tile to peek at it: only you see it. Then tap another to flip it for everyone.',
      peeked: 'Now flip another tile. If it matches your peek, the map is yours.',
      match: D.coach.match.title + ' ' + D.coach.match.body,
      gem: D.coach.gem.title + ': ' + D.coach.gem.body.replace('{value}', '12'),
    },

    setup(o) {
      const opt = (o.options || {}).board, camp = typeof o.level === 'string' ? levelIndexOf(o.level) : -1;          // o.level: a campaign level's id (the engine's campaign screen)
      const level = camp >= 0 ? camp : Number.isInteger(o.level) ? o.level : Number.isInteger(opt) && LEVELS[opt] ? opt : levelIndexOf(D.passBoards.find(b => b.id === D.passBoardByPlayers[o.seats]).level);
      const L = LEVELS[level], n = o.seats;
      const s = { rng: o.seed >>> 0, level, campaign: camp >= 0 ? camp : null, rules: D.rules, over: false, result: null, matchedCount: 0, lastPopper: -1, lastBank: null, minds: {}, tokens: {} };
      Rivals.setup(s, o);          // (the same again, under the name the engine's rivals know: s.camp)
      const random = TL.random(s);
      s.board = buildBoard(L.shape);
      s.cells = s.board.map(cellKey);
      // the tiles, shuffled as the original game shuffles them
      let values = [];
      for (const t of L.tokens) for (let i = 0; i < t.count; i++) values.push({ value: t.value, gem: !!t.gem });
      if (values.length !== s.cells.length) throw new Error(L.id + ': ' + values.length + ' tiles for ' + s.cells.length + ' spaces');
      random.shuffle(values);
      const seenKind = {};
      s.tiles = values.map(v => { const k = kindId(v); seenKind[k] = (seenKind[k] || 0) + 1; return { uid: TL.components.uid(k, seenKind[k]), value: v.value, gem: v.gem }; });
      // the table
      Z.make(s, 'dig-site', { kind: 'grid', face: 'down' });
      s.zones['dig-site'].grid = { type: 'hex', cells: s.cells.slice() };
      s.tiles.forEach((t, i) => Z.add(s, 'dig-site', t.uid, { cell: s.cells[i] }));
      Z.make(s, 'die', { kind: 'area' });
      for (let i = 0; i < n; i++) { Z.make(s, Z.at('maps', i), { kind: 'area', face: 'up', owner: i }); Z.make(s, Z.at('dug', i), { kind: 'pile', face: 'up', owner: i }); s.tokens[i] = { points: 0 }; }
      // who starts: everyone rolls; a duplicate roll is rolled again by whoever rolled it second; highest goes first
      s.players = [...Array(n).keys()].map(() => ({ roll: 0, sets: [], banked: [], points: 0, poppedSets: 0 }));
      const used = new Set();
      for (const p of s.players) { let r, guard = 0; do { r = random.die(D.die.sides); } while (used.has(r) && ++guard < 1000); used.add(r); p.roll = r; }
      s.firstPlayer = s.players.reduce((b, p, i) => (p.roll > s.players[b].roll ? i : b), 0);
      TL.turns.start(s, n, { first: s.firstPlayer });
      s.t = { T: null, F: null, F2: null, revealed: [], peeked: null }; s.phase = 'action';
      // a brain for every seat (only a computer seat uses its own), each with the generator the original game gave its bots
      const rng0 = mulberry32((o.seed || 1) * 7919 + 13);
      const bots = o.players ? o.players.map(p => p.kind === 'bot') : Array(n).fill(true);
      for (let i = 0; i < n; i++) {
        const r = bots[i] ? mulberry32(Math.floor(rng0() * 4294967296)) : mulberry32(TL.seedFrom('mind' + i + ':' + o.seed));
        const b = Bots.create({ seat: i, profile: 'expert', rng: r });
        s.minds[i] = Object.assign(mindOf(b), { profile: null });
      }
      return s;
    },
    active: s => (s.over ? [] : [s.turn]),
    result: s => s.result,
    viewFor(s, seat) {
      const v = Z.view(s, seat, Game);
      const own = s.minds[seat];
      delete v.tiles; delete v.minds;
      v.t = Object.assign({}, s.t, { T: seat === s.turn ? s.t.T : null, peeked: seat === s.turn ? s.t.peeked : null });
      v.old = oldView(s, seat);
      if (s.campaign !== null && s.campaign !== undefined) v.camp = s.campaign;          // (the name the engine's rivals know it by; also in a game saved before there were any)
      if (own) v.minds = { [seat]: own };          // (a seat's own brain: what it saw and remembers)
      // for the table: which tile is being peeked at (everyone sees the hand go to it, not what is under it), how often each
      // computer has slipped (its tell), and which piece of a gem map each gem now in view is (its torn section)
      v.peekAt = s.t.peeked === undefined ? null : s.t.peeked;
      v.slips = Object.keys(s.minds).map(k => (s.minds[k] && s.minds[k].slips) | 0);
      const inView = s.t.revealed.concat(seat === s.turn && s.t.peeked !== null && s.t.peeked !== undefined ? [s.t.peeked] : []);
      v.gemPiece = {}; for (const tid of inView) if (tile(s, tid).gem) v.gemPiece[tid] = s.tiles.filter((t, i) => t.gem && i < tid).length % 3;
      return v;
    },

    moves: {
      // the original game's own moves (the computer opponents make these)
      peek: withMind((s, a) => peek(s, a.tid | 0)),
      flipOther: withMind((s, a) => flipOther(s, a.tid | 0)),
      flipOwn: withMind(s => flipOwn(s)),
      flipSecond: withMind((s, a) => flipSecond(s, a.tid | 0)),
      bank: withMind((s, a) => bank(s, a.set | 0)),
      endTurn: withMind(s => endTurn(s)),
      // a person's taps: the flip takes a pair at once; with two gems, tapping a third tile is the consent to turn your own gem over
      flip: (s, a) => { const r = flipOther(s, a.tid | 0); if (r) return r; const T = tile(s, s.t.T), F = tile(s, s.t.F); if (!T.gem && !F.gem && T.value === F.value) return flipOwn(s); },
      third: (s, a) => { const T = tile(s, s.t.T), F = s.t.F === null ? null : tile(s, s.t.F); if (s.phase !== 'flipped' || !T.gem || !F || !F.gem) return 'a third tile is only for two gems'; if (!hiddenOthers(s).includes(a.tid | 0)) return 'tap a tile that is still face down'; flipOwn(s); return flipSecond(s, a.tid | 0); },
    },
    legalMoves(s, seat) {
      if (s.over || seat !== s.turn) return [];
      const out = [], ids = unmatchedIds(s);
      if (s.phase === 'action') {
        for (const tid of ids) out.push({ move: 'peek', args: { tid }, ui: { tap: target(s, tid) } });
        if (canBank(s)) cur(s).sets.forEach((set, i) => { for (const tid of set.ids) out.push({ move: 'bank', args: { set: i }, ui: { tap: tile(s, tid).uid } }); });
      } else if (s.phase === 'peeked') {
        for (const tid of ids) if (tid !== s.t.T) out.push({ move: 'flip', args: { tid }, ui: { tap: target(s, tid) } });
      } else {
        const T = s.t.T === null ? null : tile(s, s.t.T), F = s.t.F === null ? null : tile(s, s.t.F);
        const thirds = s.phase === 'flipped' && T && F && T.gem && F.gem ? hiddenOthers(s) : s.phase === 'gemThird' ? hiddenOthers(s) : [];
        for (const tid of thirds) out.push({ move: s.phase === 'gemThird' ? 'flipSecond' : 'third', args: { tid }, ui: { tap: target(s, tid) } });
        const auto = s.phase === 'resolved' && (s.t.matched || s.t.banked) ? { auto: s.t.banked ? 900 : 1100 } : {};
        out.push({ move: 'endTurn', ui: Object.assign({ button: 'End turn', last: true }, auto) });
        for (const tid of ids) if (!thirds.includes(tid)) out.push({ move: 'endTurn', ui: { tap: target(s, tid) } });          // once you have flipped, a tap on the board ends the turn
      }
      return out;
    },
    bots: Rivals.bots(choose),
    // the original screen's pace for a computer's turn: its peek at once (a turn that is only digging shows the table first), then each move after the one before
    // (and once its turn is played out it stays on the table at once: the end of its turn waits for a tap on the original screen)
    botWait(s, seat, level) {
      const v = Game.viewFor(s, seat), mv = choose(v, Rivals.dials(level, v));
      if (!mv || mv.move === 'endTurn') return 0;
      if (s.phase === 'action') return mv.move === 'bank' ? 700 : 0;
      return s.phase === 'peeked' ? D.pace.peek : D.pace.flip;
    },
    table: TornTreasureTable,          // (its table in Patrick's original layout: table.js, theme.js)
    check(s) {
      const all = Z.all(s);
      if (all.length !== s.tiles.length || new Set(all).size !== all.length) return 'a tile is lost or doubled';
      if (Z.count(s, 'dig-site') !== s.tiles.length - s.matchedCount) return 'the board and the matches disagree';
      return null;
    },
    // what Undo may not take back: a tile that was looked at or turned over
    undoStops: (a, b) => {
      const shown = s => s.t.revealed.length + (s.t.peeked !== null && s.t.peeked !== undefined ? 1 : 0);
      return b.turnCount !== a.turnCount ? shown(b) > 0 : shown(b) > shown(a);
    },

    banner(v, seat, info) {
      if (v.over) return 'Game over';
      const name = nameOf(info.names, v.turn), mine = seat === v.turn;
      const lead = mine ? (info.active.length && info.names.filter(x => x).length > 1 && info.names[seat] !== 'You' ? name + ': ' : '') : '';
      switch (v.phase) {
        case 'action': return mine ? lead + (v.players[seat].sets.length ? 'Peek at a tile, or tap one of your maps to dig it up' : 'Tap a tile to peek at it') : name + '\u2019s turn';
        case 'peeked': return mine ? lead + 'Now flip another tile' : name + ' peeked at a tile';
        case 'flipped': { const T = v.old.peeked, F = v.old.revealed.find(r => r.tid === v.old.F); return mine && T && F && T.gem && F.gem ? 'Two gems! Tap a third tile, or End turn' : mine ? 'No match: End turn (tap the board)' : name + ' flipped a tile'; }
        case 'gemThird': return mine ? 'Flip a third tile' : name + ' goes for a third gem';
        case 'resolved': return v.lastBank && v.t.banked ? (mine ? 'You' : name) + ' dug up a map: +' + v.lastBank.base : v.t.matched ? (mine ? 'You' : name) + ' found a map!' : 'End of the turn';
        default: return '';
      }
    },
    tipsFor(s, mv) {
      const out = [];
      if (mv.move === 'peek') out.push('peeked');
      if (s.t.matched && (mv.move === 'flip' || mv.move === 'third' || mv.move === 'flipOwn' || mv.move === 'flipSecond')) out.push('match');
      if (s.t.revealed.some(tid => tile(s, tid).gem) || (mv.move === 'peek' && tile(s, s.t.T).gem)) out.push('gem');
      return out;
    },
    soundFor(before, after, mv) {
      if (mv.move === 'peek') return 'peek';
      if (mv.move === 'bank') return 'bank';
      if (['flip', 'flipOther', 'third', 'flipSecond', 'flipOwn'].includes(mv.move)) {
        const T = after.t.T === null ? null : tile(after, after.t.T), F = after.t.F === null ? null : tile(after, after.t.F);
        const popped = after.matchedCount > before.matchedCount, gems = T && F && T.gem && F.gem;
        // a computer flips its second tile, then turns its own over: the chime comes with the first of the two, as when a person's pair turns at once
        if (mv.move === 'flipOwn') return null; const pair = T && F && !T.gem && !F.gem && T.value === F.value;
        const chime = popped || pair ? (gems ? 'gem' : 'match') : gems && (mv.move === 'flip' || mv.move === 'flipOther') ? '' : 'miss';          // two gems stay quiet until the third lands (the chime would give it away)
        return ['flip'].concat(chime ? [{ name: chime, after: 110 }] : []);
      }
      return null;
    },
    fxFor(before, after, mv) {
      if (after.matchedCount > before.matchedCount) return [{ kind: 'flash', zone: Z.at('maps', before.turn), colour: '#ffe08a' }];
      if (mv.move === 'bank') return [{ kind: 'flash', zone: Z.at('dug', before.turn), colour: '#f5a524' }];
      return [];
    },
    resultText(s, names) {
      const r = s.result, WHY = { sets: 'maps found', finalPair: 'the last map' };
      let why = '';
      if (r.winners.length > 1) why = r.winners.length === s.players.length ? 'Dead heat.' : 'Shared win: every tie-break is level.';
      else if (r.ranking.length > 1) { const a = r.ranking[0], b = r.ranking[1], k = s.rules.tiebreaks.find(x => a[x] !== b[x]); why = k === 'score' ? '' : 'Tied on points: won on ' + WHY[k] + '.'; }
      const title = r.winners.length > 1 ? 'Shared win!' : nameOf(names, r.winners[0]) === 'You' ? 'You win!' : nameOf(names, r.winners[0]) + ' wins!';
      const lines = (why ? [why] : []).concat(r.ranking.map(x => `${r.winners.includes(x.idx) ? '🏆 ' : ''}${nameOf(names, x.idx)}: ${x.score} points · dug ${s.players[x.idx].banked.map(b => b.value).join(', ') || 'none'}${s.players[x.idx].sets.length ? ' · found, not dug: ' + s.players[x.idx].sets.map(z => z.value).join(', ') : ''}`));
      return { title, lines };
    },

    // a game saved by the page this game had earlier in December 2026 (the original screen on the toolkit) is carried over once: same board, same seats, same opponents' memories
    importSave: { key: ['save-pass', 'save-campaign'], convert: text => fromOld(JSON.parse(text)) },
  });

  // ---------------- the save from earlier in December 2026 (the original game's Engine.serialize, its bots' memories and its seats) ----------------
  function fromOld(sv) {
    if (!sv || !sv.game || !Array.isArray(sv.bots)) throw new Error('not an earlier Torn Treasure save');
    const g = sv.game, level = sv.mode === 'campaign' ? sv.levelIdx | 0 : Number.isInteger(sv.boardLevel) ? sv.boardLevel : levelIndexOf('challenging');
    const n = g.n, players = sv.bots.map((b, i) => (b ? { kind: 'bot', level: sv.mode === 'campaign' ? LEVELS[level].level : 'skilled', name: (sv.names || [])[i] || 'Computer' } : { kind: 'human', name: (sv.names || [])[i] || 'Player ' + (i + 1) }));
    const s = Game.setup({ seats: n, seed: 1, level: sv.mode === 'campaign' ? LEVELS[level].id : level, players });
    if (g.tokens.length !== s.tiles.length) throw new Error('the board does not match');
    s.rng = g.rngState >>> 0;
    const seenKind = {};
    s.tiles = g.tokens.map(t => { const k = kindId(t); seenKind[k] = (seenKind[k] || 0) + 1; return { uid: TL.components.uid(k, seenKind[k]), value: t.value, gem: !!t.gem }; });
    for (const z of Object.values(s.zones)) { z.items = []; z.shown = {}; z.seen = {}; z.cells = {}; }
    s.players = g.players.map(p => ({ roll: p.roll, sets: p.sets.map(x => Object.assign({}, x)), banked: p.banked.map(x => Object.assign({}, x)), points: p.points, poppedSets: p.poppedSets }));
    g.tokens.forEach((t, tid) => { if (!t.matched) Z.add(s, 'dig-site', s.tiles[tid].uid, { cell: s.cells[t.cell] }); });
    s.players.forEach((p, i) => { for (const set of p.sets) for (const tid of set.ids) Z.add(s, Z.at('maps', i), s.tiles[tid].uid); s.tokens[i].points = p.points; });
    const inPlay = new Set(Z.all(s));
    s.players.forEach((p, i) => { const k = Z.at('dug', i); for (const b of p.banked) { const need = D.matching[b.gem ? 'gemSetSize' : 'pairSize']; const left = s.tiles.filter(t => !inPlay.has(t.uid) && t.value === b.value && t.gem === b.gem).slice(0, need); for (const t of left) { Z.add(s, k, t.uid); inPlay.add(t.uid); } } });
    s.matchedCount = g.matchedCount; s.lastPopper = g.lastPopper; s.lastBank = g.lastBank; s.firstPlayer = g.firstPlayer;
    TL.turns.start(s, n, { first: g.current }); s.turnCount = g.turnNo;
    s.phase = g.phase; s.t = Object.assign({ T: null, F: null, F2: null, revealed: [], peeked: null }, g.turn);
    for (const tid of s.t.revealed) if (!matched(s, tid)) Z.flip(s, s.tiles[tid].uid, 'up');
    if (s.t.peeked !== null && unmatched(s, s.t.peeked)) Z.peek(s, s.tiles[s.t.peeked].uid, g.current);
    sv.bots.forEach((b, i) => { if (b) s.minds[i] = { v: 3, seat: i, profile: null, facts: b.facts, gone: b.gone || {}, lost: b.lost || [], turnIx: b.turnIx | 0, rngState: b.rngState, slips: 0 }; });
    const bad = Game.check(s); if (bad) throw new Error('the earlier save does not add up: ' + bad);
    return { players, state: s };
  }

  root.FossilFrenzyGame = Game;
  root.TornTreasure = { buildBoard, oldView, fromOld, mulberry32, levelIndexOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);
