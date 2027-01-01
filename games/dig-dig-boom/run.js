/* Dig Dig BOOM!: rounds, Prep, the Match against the computer opponents and the two-player game. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   RUN — rounds of Dig + Prep for one player: Escape Bonus, gem count, Booster Pack, Starter Kit, reset; the Leaderboard and Crown.
   No DOM. Numbers come from DDB.run and DDB.rules. A Dig itself is the Dig engine; this keeps what carries between rounds.
   ===================================================================== */
const Run = (() => {
  const RN = DDB.run, R = DDB.rules;
  const ME = 'me';
  let uid = 500000;
  const copy = card => ({ ...card, uid: uid++ });
  const kitSize = (run, round) => R.kitSizes[Math.min(round, R.kitSizes.length) - 1];
  const rollDie = run => (run.dice && run.dice.length ? run.dice.shift() : 1 + run.rng.int(R.die));
  const packFor = (name) => RN.ladder.find(p => p.name === name);
  const ladderFor = gems => { let best = RN.ladder[0]; for (const p of RN.ladder) if (gems >= p.at) best = p; return best; };
  const log = (run, text) => run.log.push(text);

  // crown and best are read off the Board after every change, so the rest of the game can ask run.crown / run.best.
  function sync(run) {
    run.crown = { tracker: Board.tracker(run.board), holder: Board.holder(run.board) === run.me };
    const m = Board.marker(run.board, run.me, 'best'); run.best = m ? m.n : 0;
  }
  // all: every card of the sheet. opts: { rounds, seed, dice }
  // The Booster Deck: every Booster card by its count, shuffled.
  const boosted = c => RN.boosterBan.some(re => new RegExp(re).test(c.text));          // a card that boosts gems
  function makeDeck(all, rng) {
    const deck = []; for (const c of all) if (c.deck === RN.boosterDeck && Dig.supported(c) && !boosted(c)) for (let i = 0; i < (c.count || 1); i++) deck.push(copy(c));          // cards whose text the game cannot play wait outside the deck
    return Dig.shuffle({ rng }, deck);
  }
  // opts.shared = { board, deck, trash }: several players (see Match) share one Leaderboard, one Booster Deck and one Trash.
  function start(all, opts = {}) {
    const seed = opts.seed === undefined || opts.seed === null ? null : opts.seed >>> 0;
    const me = opts.me || ME, sh = opts.shared;
    const run = { seed, rng: Dig.makeRng(seed), dice: opts.dice ? opts.dice.slice() : null, all, rounds: opts.rounds || RN.rounds, round: 1, phase: 'prep',
      owned: [], kit: [], trash: sh ? sh.trash : [], deck: sh ? sh.deck : [], me, shared: !!sh, board: sh ? sh.board : Board.create([{ id: me, name: 'You', color: DDB.table.playerColors[0] }]), crown: { tracker: RN.crownStart, holder: false }, best: 0, history: [], dig: null, prep: null, log: [], result: null };
    if (!sh) run.deck = makeDeck(all, run.rng);
    sync(run);
    run.prep = newPrep(run, null); setPack(run);
    log(run, `A new game: ${run.rounds} rounds. Crown tracker at ${run.crown.tracker}. Before round 1, open a ${RN.firstPack} Pack.`);
    return run;
  }
  // A Prep: the Escape Bonus step only exists after a banked Dig.
  function newPrep(run, over) {
    const banked = !!over && over.kind === 'bank';
    const base = over ? { geodes: over.kind === 'bank' ? over.geodes : 0, monsters: over.kind === 'bank' ? over.monsters : 0 } : { geodes: 0, monsters: 0 };
    return { step: banked ? 'escape' : 'pack', banked, boom: !!over && over.kind === 'boom', first: !over, geodes: base.geodes, monsters: base.monsters, escape: null, gems: null, pack: null,
      offer: [], picked: [], extra: [], gained: [], kitPick: [], kitMax: kitSize(run, run.round) };
  }
  function setPack(run) {
    const pr = run.prep;
    pr.gems = pr.banked ? pr.geodes + pr.monsters + (pr.escape || 0) : 0;
    pr.pack = pr.first ? packFor(RN.firstPack) : pr.boom ? packFor(RN.boomPack) : ladderFor(pr.gems);
  }
  // 1. Escape Bonus: one roll of the die for the table; everyone who banked adds that many gems.
  function rollEscape(run) {
    const pr = run.prep; if (!pr || pr.step !== 'escape') return false;
    pr.escape = rollDie(run); pr.step = 'pack'; setPack(run);
    log(run, `Escape Bonus: ${pr.escape} gems. ${pr.geodes} + ${pr.monsters} + ${pr.escape} = ${pr.gems} gems.`); return true;
  }
  // The Escape Bonus is one roll for the whole table; every player who banked adds it.
  function setEscape(run, v) {
    const pr = run.prep; if (!pr || pr.step !== 'escape') return false;
    pr.escape = v; pr.step = 'pack'; setPack(run);
    log(run, `Escape Bonus: ${pr.escape} gems. ${pr.geodes} + ${pr.monsters} + ${pr.escape} = ${pr.gems} gems.`); return true;
  }
  function packInfo(run) { const pr = run.prep; if (!pr.pack) setPack(run); return { name: pr.pack.name, draw: pr.pack.draw, keep: pr.pack.keep }; }
  // 3. Booster Pack: draw, then keep some.
  function openPack(run) {
    const pr = run.prep; if (!pr || pr.step !== 'pack') return false;
    if (!pr.pack) setPack(run);
    const n = pr.pack.draw; pr.offer = run.deck.splice(0, n); pr.picked = []; pr.step = 'keep';
    log(run, `${pr.pack.name} Pack: drew ${pr.offer.length}${pr.offer.length ? ': ' + pr.offer.map(c => c.name).join(', ') : ''}; keep ${Math.min(pr.pack.keep, pr.offer.length)}.`);
    return true;
  }
  const keepCount = run => Math.min(run.prep.pack.keep, run.prep.offer.length);
  function toggleKeep(run, id) {
    const pr = run.prep; if (!pr || pr.step !== 'keep') return false;
    const i = pr.picked.indexOf(id);
    if (i >= 0) pr.picked.splice(i, 1);
    else if (pr.picked.length < keepCount(run) && pr.offer.some(c => c.uid === id)) pr.picked.push(id); else return false;
    return true;
  }
  // Drag a card onto a Keep place: from the pack it takes that place (what was there goes back among the cards), or it swaps with another chosen card.
  function moveKeep(run, id, to) {
    const pr = run.prep; if (!pr || pr.step !== 'keep' || !pr.offer.some(c => c.uid === id) || to < 0 || to >= keepCount(run)) return false;
    const k = pr.picked, from = k.indexOf(id);
    if (from >= 0) { const j = Math.min(to, k.length - 1); [k[from], k[j]] = [k[j], k[from]]; return true; }
    if (to < k.length) k[to] = id; else k.push(id);
    return true;
  }
  function confirmKeep(run) {
    const pr = run.prep; if (!pr || pr.step !== 'keep' || pr.picked.length !== keepCount(run)) return false;
    const kept = pr.offer.filter(c => pr.picked.includes(c.uid)), rest = pr.offer.filter(c => !pr.picked.includes(c.uid));
    run.trash.push(...rest); run.owned.push(...kept);
    const queue = kept.slice();          // a Mystery Box that comes as another one's extra card keeps one more, in its turn (the cards of the deck run out long before this goes on for ever)
    for (let q = 0; q < queue.length; q++) for (const e of Dig.compile(queue[q]).effects) if (e.op === 'whenKept' && (e.kept === 'alsoKeepTop' || e.kept === 'alsoKeepImmediate')) {
      const c = queue[q];
      const i = e.kept === 'alsoKeepTop' ? 0 : run.deck.findIndex(x => x.type === 'Immediate'), top = i >= 0 ? run.deck.splice(i, 1)[0] : null;          // the top card, or the next Immediate card down the deck (the cards above it stay where they are)
      if (top) { run.owned.push(top); pr.extra.push(top); queue.push(top); log(run, `${c.name}: also keep the ${e.kept === 'alsoKeepTop' ? 'top card' : 'next Immediate card'} of the Booster Deck — ${top.name}.`); }
    }
    log(run, `Kept: ${kept.map(c => c.name).join(', ')}.`);
    pr.gained = [...kept, ...pr.extra].map(c => c.uid);
    pr.kitPick = (run.kit || []).map(c => c.uid).filter(id => run.owned.some(c => c.uid === id && !c.cantStart)).slice(0, pr.kitMax);          // last round's Starter Kit is already in: your default is to keep it, or swap some of it out
    pr.step = pr.extra.length ? 'reveal' : 'kit'; return true;          // a Mystery Box shows you the extra card before you go on
  }
  function continueReveal(run) { const pr = run.prep; if (!pr || pr.step !== 'reveal') return false; pr.step = 'kit'; return true; }
  // 4. Starter Kit: choose cards you own to start the next Dig with (up to the Round tracker).
  function toggleKit(run, id) {
    const pr = run.prep; if (!pr || pr.step !== 'kit') return false;
    const i = pr.kitPick.indexOf(id);
    if (i >= 0) pr.kitPick.splice(i, 1);
    else if (pr.kitPick.length < pr.kitMax && run.owned.some(c => c.uid === id && !c.cantStart)) pr.kitPick.push(id); else return false;          // (a "Can't Start" card is never in a Starter Kit)
    return true;
  }
  // Drag a card onto a Kit place: a card from your hand takes that place (the card that was there goes back to your hand, or the place is simply filled); a card already in the Kit swaps places.
  function moveKit(run, id, to) {
    const pr = run.prep; if (!pr || pr.step !== 'kit' || !run.owned.some(c => c.uid === id && !c.cantStart) || to < 0 || to >= pr.kitMax) return false;
    const from = pr.kitPick.indexOf(id), k = pr.kitPick;
    if (from >= 0) { const j = Math.min(to, k.length - 1); [k[from], k[j]] = [k[j], k[from]]; return true; }
    if (to < k.length) k[to] = id; else k.push(id);
    return true;
  }
  // 5-6. Reset and ready: a fresh Drill, a Mine of the 30 starting cards plus every card you own that is not in the kit.
  function beginDig(run, opts = {}) {
    const pr = run.prep; if (!pr || pr.step !== 'kit') return false;
    run.kit = pr.kitPick.map(id => run.owned.find(c => c.uid === id)).filter(Boolean);       // in the order you chose
    const rest = run.owned.filter(c => !pr.kitPick.includes(c.uid));
    run.dig = Dig.start(run.all, run.kit, { seed: opts.seed !== undefined ? opts.seed : run.seed === null ? undefined : (run.rng() * 4294967296) >>> 0, dice: opts.dice, extra: rest, gems: Math.max(0, pr.kitMax - run.kit.length) * RN.startGems,          // places you did not fill with a card are gems, face up on top
      board: { crown: Board.tracker(run.board), final: run.round === run.rounds, leadN: Board.leadN(run.board, run.me) } });
    run.phase = 'dig'; run.prep = null;
    log(run, `Round ${run.round}${run.round === run.rounds ? ' (the final round: a race, nobody banks; whoever is in the lead may wait)' : ''}. Kit: ${run.kit.map(c => c.name).join(', ') || 'none'}.`);
    return true;
  }
  // The Dig is over (banked or BOOM): update the Leaderboard, then Prep (or the end of the run).
  function finishDig(run) {
    const st = run.dig; if (!st || !st.over || run.phase !== 'dig') return false;
    const o = st.over, final = run.round === run.rounds, rec = { round: run.round, kind: o.kind, survived: st.survived, geodes: st.geodeGems, monsters: st.monsterGems, seq: o.seq };
    checkOver(run);
    const ei = run.endInfo || { stoleCrown: false, newBest: false, rank: null }; rec.stoleCrown = ei.stoleCrown; rec.newBest = ei.newBest; rec.rank = ei.rank;
    run.history.push(rec);
    log(run, o.kind === 'bank' ? `Round ${run.round}: banked with ${st.survived} Monsters survived${rec.stoleCrown ? ' — you take the Crown' : ''}.` : `Round ${run.round}: BOOM after ${st.survived} Monsters survived.`);
    if (final) { run.phase = 'done'; run.result = { crown: run.crown.holder, best: run.best, tracker: run.crown.tracker }; return true; }
    const over = o;
    run.round++; run.phase = 'prep'; run.prep = newPrep(run, over);
    if (!run.prep.banked) setPack(run);
    return true;
  }

  // ---------------- saving and resuming ----------------
  const refOf = c => ({ id: c.id, uid: c.uid });
  function save(run) {
    const pr = run.prep;
    return { v: 3, shared: run.shared, ...(run.shared ? {} : { board: run.board, deck: run.deck.map(refOf), trash: run.trash.map(refOf) }), me: run.me, seed: run.seed, rng: run.rng.state(), dice: run.dice, rounds: run.rounds, round: run.round, phase: run.phase,
      owned: run.owned.map(refOf), kit: run.kit.map(refOf), history: run.history, log: run.log, result: run.result, endInfo: run.endInfo,
      prep: pr && { ...pr, pack: pr.pack && pr.pack.name, offer: pr.offer.map(refOf), extra: pr.extra.map(refOf) },
      dig: run.dig && Dig.save(run.dig) };
  }
  function load(all, d, shared) {
    if (d.v !== 3) throw new Error('an older save');
    const memo = new Map();
    const deref = r => { if (memo.has(r.uid)) return memo.get(r.uid); const base = all.find(x => x.id === r.id); if (!base) throw new Error('the sheet no longer has card ' + r.id); const c = { ...base, uid: r.uid }; memo.set(r.uid, c); return c; };
    const rng = Dig.makeRng(d.seed); rng.restore(d.rng);
    const run = { seed: d.seed, rng, dice: d.dice, all, rounds: d.rounds, round: d.round, phase: d.phase,
      me: d.me, shared: !!d.shared, board: d.shared ? shared.board : d.board, crown: null, best: 0, owned: d.owned.map(deref), kit: d.kit.map(deref), trash: d.shared ? shared.trash : d.trash.map(deref), deck: d.shared ? shared.deck : d.deck.map(deref), history: d.history, log: d.log, result: d.result, endInfo: d.endInfo,
      prep: d.prep && { ...d.prep, pack: d.prep.pack ? packFor(d.prep.pack) : null, offer: d.prep.offer.map(deref), extra: d.prep.extra.map(deref) },
      dig: d.dig ? Dig.load(all, d.dig) : null };
    for (const k of memo.keys()) uid = Math.max(uid, k + 1);
    sync(run);
    return run;
  }
  // Pledge (needs the Crown's number reached): say your number, or 1 more, aloud — the best open spot under it is yours.
  // The Dig keeps a copy of the Leaderboard's numbers (tracker, what it takes to lead). Other players can change them, so refresh before asking the Dig.
  function refresh(run) {
    const st = run.dig; if (!st || !st.board) return;
    if (!st.over && !st.boardApplied) { const n = Math.max(st.monstersDug, st.survived); if (Board.track(run.board, run.me, n)) Board.note(run.board, { r: run.round, id: run.me, k: 'move', n }); }      // the live marker moves the moment you ENCOUNTER a Monster (owner), before you have faced it
    st.board.crown = Board.tracker(run.board); st.board.leadN = Board.leadN(run.board, run.me); st.board.lead = Board.inLead(run.board, run.me); st.board.leader = Board.finalLeader(run.board);
  }
  // The moment a Dig ends (bank or BOOM) the Board changes: a BOOM removes the Pledge marker, a bank locks the score in and may take the Crown right away.
  function checkOver(run) {
    const st = run.dig; if (!st || !st.over || st.boardApplied || run.phase !== 'dig') return false;
    st.boardApplied = true;
    if (st.over.kind === 'bank') { const lock = Board.lockIn(run.board, run.me, st.survived); run.endInfo = { stoleCrown: lock.tookLead, newBest: lock.newBest, rank: lock.rank }; Board.note(run.board, { r: run.round, id: run.me, k: 'bank', n: st.survived, gems: st.over.total, crown: lock.tookLead, newBest: lock.newBest, final: !!(st.board && st.board.final) }); }
    else { Board.clearPledge(run.board, run.me); run.endInfo = { stoleCrown: false, newBest: false, rank: null }; Board.note(run.board, { r: run.round, id: run.me, k: 'boom', n: Math.max(st.monstersDug, st.survived) }); }
    sync(run); return true;
  }
  function bank(run) { refresh(run); const st = run.dig; if (!st || !Dig.bank(st)) return false; checkOver(run); return true; }
  function pledge(run, n) {
    const st = run.dig; if (!st || st.over || run.phase !== 'dig') return false;
    refresh(run);
    if (!Dig.canPledge(st, n) || !Board.canPledge(run.board, run.me, st.survived, n)) return false;
    Board.pledge(run.board, run.me, st.survived, n); Dig.pledge(st, n);
    st.board.leadN = Board.leadN(run.board, run.me);          // your spot may now be good enough to lead at the Crown's own number
    return true;
  }
  // The final round ends when nobody still digging has to: the players left standing are all out (BOOM) but one, and that one is in the lead.
  // runs: every player's Run. Returns true if it ended someone's Dig.
  function finalCheck(runs) {
    const alive = runs.filter(r => r.phase === 'dig' && r.dig && !r.dig.over);
    if (alive.length !== 1 || !alive[0].dig.board || !alive[0].dig.board.final) return false;
    const r = alive[0]; refresh(r);
    if (!r.dig.board.lead) return false;
    const person = runs.length > 1 && !((r.board.players.find(p => p.id === r.me) || {}).ai);
    if (person) { r.dig.board.allOut = true; return false; }          // you, at a table with opponents: you have won the round, but you may keep digging or go and see the result (the 'hold' tap)
    if (!Dig.hold(r.dig)) return false;
    checkOver(r); return true;
  }
  const reserve = n => { uid = Math.max(uid, n + 1); };
  return { makeDeck, setEscape, reserve, pledge, bank, finalCheck, refresh, checkOver, sync, save, load, start, rollEscape, packInfo, openPack, keepCount, toggleKeep, moveKeep, confirmKeep, continueReveal, toggleKit, moveKit, beginDig, finishDig, ladderFor, kitSize };
})();

/* =====================================================================
   OPPONENT — the most basic AI, and the Match that runs you against it. The AI is another Run on the same Leaderboard, Booster Deck and Trash.
   It plays only from what a player can see: its own Dig and the Leaderboard. It digs at its own pace (you watch it climb the Leaderboard); once you
   are done, Fast forward speeds it up.
   ===================================================================== */
const Basic = (() => {
  const R = DDB.rules, A = DDB.ai;
  // One action of the AI's Dig. Returns false when there is nothing to do.
  // It plays a Monster with the plain battle policy (Grit before the roll when the Monster is big, Extra Rolls when the damage would hurt), and does not bank
  // for the lead while it is confident it can go further.
  function act(run) {
    const st = run.dig; if (!st || st.over) return false;
    Run.refresh(run);
    const c = Dig.can(st), f = st.fight;
    if (c.choose) { if (st.pending.kind === 'clone') Dig.chooseClone(st, st.line.find(e => !e.pet) || st.line[0]); else Dig.chooseDug(st, 'resolve'); return true; }
    if (f) { Dig.autoBattle(st); return true; }
    if (st.board.final && st.board.lead) return false;                       // in the final round the leader waits; everyone else has to keep digging
    const confident = st.heart >= A.confidentHealth;
    if (c.bank && st.digs >= A.giveUpDigs) { Run.bank(run); return true; }          // a loop of cards (Echo and Rewind Tape) that never reaches a Monster: it stops digging
    if (c.bank && st.survived >= 1 && (st.heart <= A.bankAtHealth || st.mine.length === 0 || (!confident && st.survived >= st.board.leadN))) { Run.bank(run); return true; }          // (an empty Mine means only gauntlet Monsters are left: it stops there)
    if (c.dig) { Dig.dig(st); return true; }
    return false;
  }
  // Prep: open the pack, keep the first cards offered, choose a kit at random.
  function prep(run) {
    const pr = run.prep; if (!pr) return;
    if (pr.step === 'pack') Run.openPack(run);
    if (run.prep.step === 'keep') { for (const c of run.prep.offer.slice().sort((x, y) => (x.cantStart ? 1 : 0) - (y.cantStart ? 1 : 0)).slice(0, Run.keepCount(run))) Run.toggleKeep(run, c.uid); Run.confirmKeep(run); }          // (the first cards offered, a card that cannot start last)
    if (run.prep.step === 'reveal') Run.continueReveal(run);
    if (run.prep.step === 'kit' && !run.prep.kitPick.length) {
      const pool = Dig.shuffle({ rng: run.rng }, run.owned.filter(c => !c.cantStart));
      for (const c of pool.slice(0, run.prep.kitMax)) Run.toggleKit(run, c.uid);
    }
  }
  return { act, prep };
})();

const Match = (() => {
  const HUMAN = 'me', BOT = 'ai';
  const rollDie = m => (m.dice && m.dice.length ? m.dice.shift() : 1 + m.rng.int(R_.die));
  const R_ = DDB.rules;
  // You, and one or more computer opponents (m.bots: their seats; a plain Match has one, 'ai'; the game has one of each level, all at the same table).
  const human = m => m.runs[HUMAN], botIds = m => m.bots || [BOT], bots = m => botIds(m).map(id => m.runs[id]), bot = m => m.runs[botIds(m)[0]];
  const levelBrains = {};
  // The AI's decisions for a seat: its level's brain (a simulation can give every computer seat another brain, m.brain).
  const brainOf = (m, id) => { if (m.brain) return m.brain; const p = m.board.players.find(x => x.id === id); return p && p.level ? (levelBrains[p.level] || (levelBrains[p.level] = AI.level(p.level))) : AI; };
  // A name is what the players typed (trimmed, one line, at most 12 letters), or the default when they left it empty.
  const cleanName = (n, dflt) => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 12) || dflt;
  function start(all, opts = {}) {
    const seed = opts.seed === undefined || opts.seed === null ? null : opts.seed >>> 0, rng = Dig.makeRng(seed), colors = DDB.table.playerColors;
    const opp = opts.bots && opts.bots.length ? opts.bots : [{ id: BOT, name: 'AI', color: colors[1] }];
    const board = Board.create([{ id: HUMAN, name: 'You', color: colors[0] }, ...opp.map(o => ({ id: o.id, name: o.name, color: o.color, ai: true, ...(o.tag ? { tag: o.tag } : {}), ...(o.level ? { level: o.level } : {}), ...(o.speed ? { speed: o.speed } : {}) }))]);
    const shared = { board, deck: Run.makeDeck(all, rng), trash: [] };
    const m = { seed, rng, dice: opts.dice ? opts.dice.slice() : null, all, board, deck: shared.deck, trash: shared.trash, rounds: opts.rounds || DDB.run.rounds, runs: {}, bots: opp.map(o => o.id), result: null, aiDug: 0 };
    m.runs[HUMAN] = Run.start(all, { ...opts, seed, me: HUMAN, shared });
    opp.forEach((o, i) => { m.runs[o.id] = Run.start(all, { ...opts, seed: seed === null ? null : seed + 1 + i, me: o.id, shared }); });
    return m;
  }
  // A computer seat digs one card (and plays out any Monster it finds). It does this on its own clock (see the game screen), not when you tap.
  function aiStep(m, id = botIds(m)[0]) {
    const ai = m.runs[id]; if (!ai || !ai.dig || ai.dig.over || ai.phase !== 'dig') return false;
    const st = ai.dig, before = st.digs, mon0 = st.monstersDug; let acts = 0;
    for (let n = 0; n < 80 && !st.over; n++) {
      if (!brainOf(m, id).act(ai)) break;
      acts++;
      Run.checkOver(ai);
      if (st.digs > before && !st.fight && !st.pending) break;
    }
    if (!st.over) Run.refresh(ai);
    m.aiLast = (m.last || (m.last = {}))[id] = { cards: st.digs - before, monsters: st.monstersDug - mon0, acts, banked: !!st.over && st.over.kind === 'bank' };          // what it just did: the game screen waits as long as a person would
    finalCheck(m); m.aiDug++; return true;
  }
  // The final round: when everyone but the leader is out, the leader's Dig simply ends.
  function finalCheck(m) { return Run.finalCheck([human(m), ...bots(m)]); }
  // Finish the computer seats' Digs at once (when you move on, and tests). They move in the order their clocks would have had them move (the quicker one first), so the Leaderboard can tell it as it happened;
  // in the last round a waiting leader can only be ended by what the others do, so the loop also watches for that.
  // Nobody sees this happen, and it happens in one go, so it may not run for ever: two computer players whom nothing can beat and who still overtake each other after SETTLE_MOVES moves
  // (hundreds of Monsters past anything a real Dig reaches) stop where they are. Whoever leads, leads. No rule: a Dig on the table has no limit (Patrick, January 1, 2027).
  const SETTLE_MOVES = 1200;
  function settle(m) {
    const me = human(m); if (!me.dig || !me.dig.over) return;
    const ids = botIds(m).filter(id => m.runs[id].dig), speed = id => ((m.board.players.find(p => p.id === id) || {}).speed) || 1, clock = Object.fromEntries(ids.map(id => [id, 0]));
    for (let n = 0; n < SETTLE_MOVES; n++) {
      const live = ids.filter(id => !m.runs[id].dig.over); if (!live.length) break;
      live.sort((a, b) => clock[a] - clock[b]);
      let moved = false;
      for (const id of live) {
        const ai = m.runs[id];
        if (brainOf(m, id).act(ai, { quick: true })) { moved = true; clock[id] += speed(id); Run.checkOver(ai); if (!ai.dig.over) Run.refresh(ai); finalCheck(m); break; }          // one move, then the clocks are looked at again
        clock[id] += speed(id);
      }
      if (!moved && !finalCheck(m)) break;
    }
    for (const id of ids) { const ai = m.runs[id]; if (!ai.dig.over) Dig.halt(ai.dig); if (!ai.dig.over) throw new Error('the AI could not finish its Dig'); Run.checkOver(ai); }
  }
  // Everyone reads the Escape Bonus from one roll of the die.
  function rollEscape(m) {
    const v = rollDie(m);
    for (const r of Object.values(m.runs)) Run.setEscape(r, v);
    m.escape = v; return v;
  }
  // Prep happens at the same time: when you open your Booster Pack, so does each opponent (yours is drawn first), and they make their choices without seeing yours.
  // opts.defer: do not make their Prep decisions now (the screen is busy opening your pack); call prepAI a moment later (beginRound does it anyway if you have not).
  function openPack(m, opts = {}) {
    const me = human(m); if (!Run.openPack(me)) return false;
    if (!opts.defer) for (const id of botIds(m)) brainOf(m, id).prep(m.runs[id]);
    return true;
  }
  function prepAI(m) { let all = true; for (const id of botIds(m)) { const ai = m.runs[id]; if (ai.prep && ai.prep.step !== 'kit') brainOf(m, id).prep(ai); if (!ai.prep || ai.prep.step !== 'kit') all = false; } return all; }
  // The same, but in small slices (about `sliceMs` of thinking, then a breath for the screen), so an animation that is playing never stalls. done() is called when they have chosen.
  // beginRound finishes whatever is left at once, should you be quicker than they are.
  function prepAIAsync(m, done, sliceMs = 8) {
    if (m.aiJob) return;
    const todo = botIds(m).map(id => ({ run: m.runs[id], b: brainOf(m, id) })).filter(x => x.run.prep);
    if (!todo.length) return;
    if (!todo.some(x => x.b.prepSteps)) { prepAI(m); if (done) done(); return; }
    const job = m.aiJob = { k: 0, g: null, next() {                    // one small step of the next opponent's choosing; true when all have chosen
      for (;;) {
        if (this.k >= todo.length) return true;
        const x = todo[this.k];
        if (!x.b.prepSteps) { if (x.run.prep && x.run.prep.step !== 'kit') x.b.prep(x.run); this.k++; this.g = null; continue; }
        if (!this.g) this.g = x.b.prepSteps(x.run);
        if (this.g.next().done) { this.k++; this.g = null; continue; }
        return false;
      }
    } };
    const slice = () => {
      if (m.aiJob !== job) return;                                    // finished early by beginRound
      const t = Date.now(); let r;
      do { r = job.next(); } while (!r && Date.now() - t < sliceMs);
      if (r) { m.aiJob = null; if (done) done(); } else setTimeout(slice, 0);
    };
    setTimeout(slice, 0);
  }
  // Everyone begins the round (the opponents finish their Prep if they have not).
  function beginRound(m) {
    const me = human(m);
    if (!me.prep || me.prep.step !== 'kit') return false;
    if (!Run.beginDig(me)) return false;                         // yours first: before round 1 the card you chose leaves the deck, so nobody else can take it
    if (m.aiJob) { const j = m.aiJob; m.aiJob = null; while (!j.next()); }          // they are still thinking: let them finish now
    let ok = true;
    for (const id of botIds(m)) { brainOf(m, id).prep(m.runs[id]); if (!Run.beginDig(m.runs[id])) ok = false; }          // (prep does nothing if they have already chosen)
    return ok;
  }
  // Tap "To Prep": the round is over for everyone. The Board has already changed; now the Preps (or the end of the run).
  function finishRound(m) {
    const me = human(m), ids = botIds(m), first = bot(m);
    settle(m);
    if (!Run.finishDig(me)) return false;
    for (const r of bots(m)) Run.finishDig(r);
    if (me.phase === 'done') {
      const w = Board.holder(m.board);
      m.result = { winner: w, human: w === HUMAN, rounds: me.history.map((h, i) => ({ round: h.round, me: h, ai: first.history[i], bots: Object.fromEntries(ids.map(id => [id, m.runs[id].history[i]])) })), bests: { me: me.best, ai: first.best, ...Object.fromEntries(ids.map(id => [id, m.runs[id].best])) } };
      return true;
    }
    if (me.prep.step !== 'escape' && bots(m).some(r => r.prep && r.prep.step === 'escape')) rollEscape(m);     // you went BOOM, but someone banked: someone still rolls
    return true;
  }
  function save(m) {
    const refOf = c => ({ id: c.id, uid: c.uid });
    return { v: 1, seed: m.seed, rng: m.rng.state(), dice: m.dice, rounds: m.rounds, escape: m.escape, aiDug: m.aiDug, result: m.result, board: m.board, deck: m.deck.map(refOf), trash: m.trash.map(refOf), bots: botIds(m),
      runs: Object.fromEntries([HUMAN, ...botIds(m)].map(id => [id, Run.save(m.runs[id])])) };
  }
  function load(all, d) {
    if (d.v !== 1) throw new Error('an older save');
    const memo = new Map();
    const deref = r => { if (memo.has(r.uid)) return memo.get(r.uid); const base = all.find(x => x.id === r.id); if (!base) throw new Error('the sheet no longer has card ' + r.id); const c = { ...base, uid: r.uid }; memo.set(r.uid, c); return c; };
    const rng = Dig.makeRng(d.seed); rng.restore(d.rng);
    const shared = { board: d.board, deck: d.deck.map(deref), trash: d.trash.map(deref) };
    const ids = d.bots || [BOT];
    const m = { seed: d.seed, rng, dice: d.dice, all, board: shared.board, deck: shared.deck, trash: shared.trash, rounds: d.rounds, escape: d.escape, aiDug: d.aiDug, result: d.result, runs: {}, bots: ids };
    for (const k of memo.keys()) Run.reserve(k);
    for (const id of [HUMAN, ...ids]) m.runs[id] = Run.load(all, d.runs[id], shared);
    return m;
  }
  return { start, aiStep, settle, finalCheck, rollEscape, openPack, prepAI, prepAIAsync, beginRound, finishRound, save, load, human, bot, bots, botIds, brainOf, HUMAN, BOT };
})();

/* =====================================================================
   DUEL — two people at one iPad, one on each side. No computer opponents. Both play at the same time and share one Leaderboard, one Booster Deck and one Trash.
   They dig together (each waits when finished), the Escape Bonus is ONE roll of the die for both, then each does their Prep (pack, Starter Kit) at their own pace;
   a round begins when both are Ready. Like Match, it only knows the rules: the screen (two seats and the middle) is elsewhere.
   ===================================================================== */
const Duel = (() => {
  const IDS = ['p1', 'p2'];
  const rollDie = d => (d.dice && d.dice.length ? d.dice.shift() : 1 + d.rng.int(DDB.rules.die));
  const runs = d => IDS.map(id => d.runs[id]);
  const other = id => IDS.find(x => x !== id);
  // A name is what the players typed (trimmed, one line, at most 12 letters), or the default when they left it empty.
  const cleanName = (n, dflt) => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 12) || dflt;
  function start(all, opts = {}) {
    const seed = opts.seed === undefined || opts.seed === null ? null : opts.seed >>> 0, rng = Dig.makeRng(seed), colors = DDB.table.playerColors;
    const names = Object.fromEntries(IDS.map((id, i) => [id, cleanName(opts.names && opts.names[id], `Player ${i + 1}`)]));
    const board = Board.create(IDS.map((id, i) => ({ id, name: names[id], tag: names[id], color: colors[i] })));
    const shared = { board, deck: Run.makeDeck(all, rng), trash: [] };
    const d = { kind: 'duel', seed, rng, dice: opts.dice ? opts.dice.slice() : null, all, board, deck: shared.deck, trash: shared.trash, rounds: opts.rounds || DDB.run.rounds, runs: {}, bots: [], ids: IDS, names,
      result: null, stage: 'prep', ready: { p1: false, p2: false }, moved: { p1: false, p2: false }, escape: null };
    IDS.forEach((id, i) => { d.runs[id] = Run.start(all, { ...opts, seed: seed === null ? null : seed + 1 + i, me: id, shared }); });
    return d;
  }
  // Booster Pack: whoever opens first draws first (one shared deck).
  const openPack = (d, id) => Run.openPack(d.runs[id]);
  // You are Ready once your Starter Kit is chosen. When both are, the round begins for both.
  function ready(d, id) {
    const run = d.runs[id];
    if (d.stage !== 'prep' || !run.prep || run.prep.step !== 'kit' || run.phase !== 'prep') return false;
    d.ready[id] = true;
    if (IDS.every(x => d.ready[x])) return begin(d);
    return true;
  }
  function begin(d) {
    if (!IDS.every(id => d.runs[id].prep && d.runs[id].prep.step === 'kit')) return false;
    for (const id of IDS) if (!Run.beginDig(d.runs[id])) return false;
    d.stage = 'dig'; d.ready = { p1: false, p2: false }; d.moved = { p1: false, p2: false }; d.escape = null;
    return true;
  }
  // The final round: the leader's Dig ends when the other is out.
  const finalCheck = d => Run.finalCheck(runs(d));
  const bothOver = d => d.stage === 'dig' && IDS.every(id => d.runs[id].dig && d.runs[id].dig.over);
  // "Continue" after your Dig is over. When both have, the round ends for both: the Escape Bonus is rolled once (if anybody banked), the Preps (or the end of the game) follow.
  function proceed(d, id) {
    if (!bothOver(d) || d.moved[id]) return false;
    d.moved[id] = true;
    if (IDS.every(x => d.moved[x])) finishRound(d);
    return true;
  }
  function finishRound(d) {
    for (const r of runs(d)) Run.finishDig(r);
    const a = d.runs.p1;
    if (a.phase === 'done') {
      const w = Board.holder(d.board);
      d.result = { duel: true, winner: w, rounds: a.history.map((h, i) => ({ round: h.round, runs: { p1: d.runs.p1.history[i], p2: d.runs.p2.history[i] } })), bests: { p1: d.runs.p1.best, p2: d.runs.p2.best } };
      d.stage = 'prep'; return true;
    }
    if (runs(d).some(r => r.prep && r.prep.step === 'escape')) { d.escape = rollDie(d); for (const r of runs(d)) Run.setEscape(r, d.escape); d.stage = 'roll'; }
    else d.stage = 'prep';
    return true;
  }
  // The middle die has been shown: everyone goes on to their own Leaderboard and Prep.
  const afterRoll = d => { if (d.stage === 'roll') d.stage = 'prep'; };
  // Saving and resuming (a reload, or leaving to the main menu and tapping Continue): the same shape as a Match's.
  function save(d) {
    const refOf = c => ({ id: c.id, uid: c.uid });
    return { v: 1, seed: d.seed, rng: d.rng.state(), dice: d.dice, rounds: d.rounds, escape: d.escape, result: d.result, stage: d.stage, ready: d.ready, moved: d.moved, names: d.names, board: d.board, deck: d.deck.map(refOf), trash: d.trash.map(refOf),
      runs: Object.fromEntries(IDS.map(id => [id, Run.save(d.runs[id])])) };
  }
  function load(all, x) {
    if (x.v !== 1) throw new Error('an older save');
    const memo = new Map();
    const deref = r => { if (memo.has(r.uid)) return memo.get(r.uid); const base = all.find(c => c.id === r.id); if (!base) throw new Error('the sheet no longer has card ' + r.id); const c = { ...base, uid: r.uid }; memo.set(r.uid, c); return c; };
    const rng = Dig.makeRng(x.seed); rng.restore(x.rng);
    const shared = { board: x.board, deck: x.deck.map(deref), trash: x.trash.map(deref) };
    const d = { kind: 'duel', seed: x.seed, rng, dice: x.dice, all, board: shared.board, deck: shared.deck, trash: shared.trash, rounds: x.rounds, runs: {}, bots: [], ids: IDS, names: x.names, result: x.result, stage: x.stage, ready: x.ready, moved: x.moved, escape: x.escape };
    for (const k of memo.keys()) Run.reserve(k);
    for (const id of IDS) d.runs[id] = Run.load(all, x.runs[id], shared);
    return d;
  }
  return { start, save, load, openPack, ready, begin, finalCheck, bothOver, proceed, finishRound, afterRoll, other, runs, IDS };
})();
