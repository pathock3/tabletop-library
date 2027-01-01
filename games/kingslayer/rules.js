/* Kingslayer: the rules. It started as the original game's script and is this game's own file now, so change it here. */
// Kingslayer rules: pure, no DOM. State is plain JSON mutated in place by apply(); the RNG state lives in the state.
const Engine = (() => {
  const D = GAME_DATA, Rivals = TL.rivals.make({ levels: 3, dials: D.ai.levels, beginner: D.ai.beginner });
  const clone = o => JSON.parse(JSON.stringify(o));
  const rnd = s => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (s, n) => Math.floor(rnd(s) * n);
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = pick(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mergeRules = over => Object.assign(clone(D.rules), clone(over || {}));
  const card = id => D.cards[id];
  const nm = (s, i) => s.houses[i].name;
  // (`told`: what everybody saw happen this round, for its summary)
  const log = (s, t) => { (s.told = s.told || []).push(t); s.log.push(t); if (s.log.length > 60) s.log.shift(); };

  function newGame(opts = {}) {
    const o = Object.assign({ houses: D.houseRange.default, humans: [0], seed: (Math.random() * 2 ** 31) | 0, level: 'skilled', rules: {} }, opts);
    const rules = mergeRules(o.rules);
    const n = Math.max(D.houseRange.min, Math.min(D.houseRange.max, o.houses));
    const s = { v: 1, rules, rng: o.seed | 0, n, level: o.level, humans: o.humans.slice(), round: 0, phase: 'negotiate', houses: [], sov: 0, treasury: rules.treasuryStart, tracker: 0,
      durDeck: [], durPos: 0, dur: null, deck: [], discard: [], beat: 1, maxBeat: 1, done: [], early: [], msgs: [], bribes: [], tongues: [], sparrowUsed: [], whispered: [], armed: [],
      votes: {}, flags: {}, afterPass: [], last: null, history: [], log: [], winners: null, stats: { repeats: 0, coups: 0, assassins: 0 } };
    const order = shuffle(s, D.houses.map((_, i) => i)).slice(0, n);
    for (let i = 0; i < n; i++) {
      const h = D.houses[order[i]];
      s.houses.push({ name: h[0], color: h[1], coins: rules.startCoins, hand: [], open: false, human: o.humans.includes(i),
        persona: D.ai.personalities[pick(s, D.ai.personalities.length)], mem: {} });
    }
    s.sov = pick(s, n); s.startSov = s.sov;
    s.deck = shuffle(s, rules.cards.slice());
    startRound(s);
    return s;
  }

  function drawDuration(s) {
    if (s.durPos >= s.durDeck.length) { s.durDeck = shuffle(s, s.rules.duration.map((_, i) => i)); s.durPos = 0; }
    return s.rules.duration[s.durDeck[s.durPos++]];
  }
  function startRound(s) {
    s.round++; s.dur = drawDuration(s); s.maxBeat = Math.max(1, Math.round(s.dur.secs / s.rules.beatSecs)); s.beat = 1;
    if (s.msgs.length > 400) s.msgs = s.msgs.filter(m => m.round >= s.round - 6);
    s.done = []; s.early = []; s.bribes = []; s.tongues = []; s.sparrowUsed = []; s.armed = []; s.votes = {}; s.flags = {}; s.afterPass = []; s.told = []; s.phase = 'negotiate';
  }

  const sovereignRound = s => s.dur.kind === 'sovereign';
  const holds = (s, i, id) => s.houses[i].hand.includes(id);
  const discardCard = (s, i, id) => { const h = s.houses[i].hand, k = h.indexOf(id); if (k >= 0) { h.splice(k, 1); s.discard.push(id); } };
  const gain = (s, i, n) => { s.houses[i].coins += n; };
  const pay = (s, from, to, n) => { const t = Math.min(n, s.houses[from].coins); s.houses[from].coins -= t; s.houses[to].coins += t; return t; };

  // Who has to act right now (seats), by phase.
  function pending(s) {
    const all = s.houses.map((_, i) => i);
    if (s.phase === 'negotiate') return all.filter(i => !s.done.includes(i));
    if (s.phase === 'vote') {
      const rest = all.filter(i => !(i in s.votes) && !s.flags['late' + i]);
      if (rest.length) return rest;
      return all.filter(i => s.flags['late' + i] && !(i in s.votes));
    }
    if (s.phase === 'after') return all.filter(i => holds(s, i, 'lordCommander') && !s.afterPass.includes(i)).slice(0, 1);
    if (s.phase === 'name') return [s.sov];
    return [];
  }

  function payoutAmount(s, step) {
    const t = s.rules.tracker; if (!t.length) return 0;
    return t[step % t.length] + s.rules.trackerWrap * Math.floor(step / t.length);
  }

  function err(e) { return { ok: false, error: e }; }
  function apply(s, a) {
    if (s.phase === 'over') return err('over');
    const i = a.seat, H = s.houses[i];
    if (!H) return err('seat');
    switch (a.type) {
      case 'raven': {
        if (s.phase !== 'negotiate') return err('phase');
        if (a.to === i || !s.houses[a.to]) return err('to');
        if (s.tongues.includes(i)) return err('tongue');
        const coins = s.rules.bribes ? Math.max(0, Math.min(a.coins | 0, H.coins)) : 0;
        const r = D.ravens.find(x => x.id === a.msg); if (!r) return err('raven');
        if (coins) { pay(s, i, a.to, coins); s.bribes.push({ from: i, to: a.to, coins }); const to = s.houses[a.to]; if (holds(s, a.to, 'masterOfCoin')) { discardCard(s, a.to, 'masterOfCoin'); gain(s, a.to, card('masterOfCoin').gain); log(s, to.name + ' the Master of Coin took a bribe and gains ' + card('masterOfCoin').gain + '.'); } }
        s.msgs.push({ round: s.round, beat: s.beat, from: i, to: a.to, msg: a.msg, coins });
        return { ok: true };
      }
      case 'play': { // arm a "next round" card
        if (s.phase !== 'negotiate' || !holds(s, i, a.card) || card(a.card).hook !== 'armed') return err('card');
        if (!sovereignRound(s)) return err('round');
        H.hand.splice(H.hand.indexOf(a.card), 1); s.armed.push({ seat: i, id: a.card }); return { ok: true }; // (discarded when the round is counted)
      }
      case 'sparrow': {
        if (s.phase !== 'negotiate' || !holds(s, i, 'highSparrow') || s.sparrowUsed.includes(i) || a.a === a.b || a.a === i || a.b === i) return err('sparrow');
        s.sparrowUsed.push(i);
        const b = s.bribes.find(x => (x.from === a.a && x.to === a.b) || (x.from === a.b && x.to === a.a));
        if (b) { const got = pay(s, b.to, i, b.coins); log(s, nm(s, i) + ' caught ' + nm(s, b.from) + ' and ' + nm(s, b.to) + ' in a bribe: ' + got + ' to the High Sparrow.'); return { ok: true, correct: true, got }; }
        log(s, nm(s, i) + ' accused ' + nm(s, a.a) + ' and ' + nm(s, a.b) + ', wrongly.'); return { ok: true, correct: false };
      }
      case 'reveal': { // Master of Whispers: show the card, peek at the council
        if (!holds(s, i, 'masterOfWhispers')) return err('card'); H.open = true; if (!s.whispered.includes(i)) s.whispered.push(i); return { ok: true };
      }
      case 'tongue': {
        if (s.phase !== 'negotiate' || !holds(s, i, 'masterOfWhispers') || !H.open || s.flags['tg' + i] || a.target === i) return err('tongue');
        s.flags['tg' + i] = 1; if (!s.tongues.includes(a.target)) s.tongues.push(a.target); return { ok: true };
      }
      case 'execute': {
        if (!holds(s, i, 'royalExecutioner') || a.target === i || !s.houses[a.target] || !['negotiate', 'vote', 'name'].includes(s.phase)) return err('card');
        discardCard(s, i, 'royalExecutioner'); const T = s.houses[a.target]; H.hand.push(...T.hand); log(s, nm(s, i) + ' the Royal Executioner stole ' + (T.hand.length === 1 ? 'a council card' : T.hand.length + ' council cards') + ' from ' + T.name + '.'); T.hand = []; return { ok: true };
      }
      case 'beat': case 'early': {
        if (s.phase !== 'negotiate' || s.done.includes(i)) return err('done');
        s.done.push(i); if (a.type === 'early') s.early.push(i);
        if (s.done.length === s.n) {
          if (s.early.length === s.n || s.beat >= s.maxBeat) { s.phase = 'vote'; s.tongues = []; }
          else { s.beat++; s.done = s.early.slice(); }
        }
        return { ok: true };
      }
      case 'vote': {
        if (s.phase !== 'vote' || (i in s.votes) || !pending(s).includes(i)) return err('vote');
        if (a.late) { if (!holds(s, i, 'grandMaester') || s.flags['late' + i] || !sovereignRound(s) && false) return err('late'); s.flags['late' + i] = 1; s.houses[i].open = s.houses[i].open; discardCard(s, i, 'grandMaester'); log(s, nm(s, i) + ' reveals the Grand Maester and votes last.'); return { ok: true, late: true }; }
        if (a.target === i || !s.houses[a.target]) return err('target');
        if (a.mow) { if (!holds(s, i, 'masterOfWar') || !sovereignRound(s)) return err('mow'); discardCard(s, i, 'masterOfWar'); s.flags['mow' + i] = 1; log(s, nm(s, i) + ' reveals the Master of War: +' + card('masterOfWar').votes + ' votes.'); }
        s.votes[i] = a.target;
        if (!pending(s).length) afterVote(s);
        return { ok: true };
      }
      case 'lc': {
        if (s.phase !== 'after' || !pending(s).includes(i)) return err('lc');
        if (a.pass) { s.afterPass.push(i); } else {
          if (a.voter === i || !(a.voter in s.votes) || a.target === a.voter || !s.houses[a.target]) return err('lc');
          discardCard(s, i, 'lordCommander'); s.votes[a.voter] = a.target; s.flags.forced = a.voter; log(s, nm(s, i) + ' the Lord Commander made ' + nm(s, a.voter) + ' vote for ' + nm(s, a.target) + '.');
        }
        if (!pending(s).length) resolve(s);
        return { ok: true };
      }
      case 'name': {
        if (s.phase !== 'name' || i !== s.sov) return err('name');
        if (a.target === i && s.n > 1 || !s.houses[a.target]) return err('target');
        nameToCouncil(s, a.target); startRound(s); return { ok: true };
      }
      default: return err('type');
    }
  }

  function afterVote(s) { s.phase = 'after'; s.afterPass = []; if (!pending(s).length) resolve(s); }

  function drawCouncil(s) {
    if (!s.deck.length) { s.deck = shuffle(s, s.discard.splice(0)); }
    return s.deck.pop();
  }
  function nameToCouncil(s, t) {
    const c = drawCouncil(s);
    if (c) { s.houses[t].hand.push(c); s.last.named = t; log(s, nm(s, s.sov) + ' names ' + nm(s, t) + ' to the small council.'); }
  }

  function resolve(s) {
    const n = s.n, R = s.rules, ev = (s.told || []).slice(), old = s.sov;
    const before = s.houses.map(h => h.coins), tally = Array(n).fill(0), valid = {}; let outcome, winner = old, payout = 0, rps = false;
    const armed = id => s.armed.filter(x => x.id === id).map(x => x.seat);
    const psy = armed('psychopath'), prince = armed('prince');
    for (const v of Object.keys(s.votes).map(Number)) {
      const t = s.votes[v]; let w = 1;
      if (psy.includes(t)) { w = 0; const got = pay(s, v, t, card('psychopath').fee); ev.push(nm(s, v) + ' pays the Psychopath ' + nm(s, t) + ' ' + got + '; the vote is void.'); }
      else if (prince.includes(t)) w = card('prince').mult;
      valid[v] = w > 0; tally[t] += w;
    }
    for (let i = 0; i < n; i++) if (s.flags['mow' + i]) tally[i] += card('masterOfWar').votes;
    const result = { before, round: s.round, kind: s.dur.kind, votes: Object.assign({}, s.votes), tally: tally.slice(), sovBefore: old, events: ev, supporters: [], flags: {} };
    if (s.flags.forced !== undefined) result.forced = s.flags.forced;
    s.last = result;
    if (s.dur.kind === 'assassins') {
      outcome = 'assassins'; s.stats.assassins++;
      for (let i = 0; i < n; i++) { const loss = Math.min(s.houses[i].coins, Math.ceil(tally[i]) * R.assassinLoss); if (loss) { s.houses[i].coins -= loss; ev.push(nm(s, i) + ' loses ' + loss + '.'); } }
      result.losses = tally.map(t => Math.ceil(t) * R.assassinLoss);
    } else {
      const top = Math.max(...tally), tops = tally.map((t, i) => t === top ? i : -1).filter(i => i >= 0);
      if (tops.includes(old)) winner = old;
      else if (tops.length === 1) winner = tops[0];
      else { winner = tops[pick(s, tops.length)]; rps = true; }
      if (R.sovereignBlocksByVote && winner !== old && s.votes[old] === winner) { winner = old; ev.push(nm(s, old) + ' blocked the coup by voting for ' + nm(s, winner) + '.'); }
      // Kingslayer: the sovereign voted for the holder
      const ks = s.houses.findIndex((h, i) => i !== old && holds(s, i, 'kingslayer') && s.votes[old] === i);
      if (ks >= 0 && winner !== ks) { winner = ks; ev.push(nm(s, ks) + ' the Kingslayer takes the throne.'); }
      result.rps = rps && winner !== old;
      const repeat = winner === old;
      outcome = repeat ? 'repeat' : 'new';
      const sup = Object.keys(s.votes).map(Number).filter(v => s.votes[v] === winner && valid[v]);
      result.supporters = sup;
      if (repeat) {
        payout = payoutAmount(s, s.tracker); s.tracker++; gain(s, old, payout); s.treasury += R.treasuryAddRepeat; s.stats.repeats++;
        ev.push((tops.length > 1 && tops.includes(old) ? 'A tie leaves the crown where it is: ' : '') + nm(s, old) + ' stays sovereign and takes the payout of ' + payout + '.');
      } else {
        s.stats.coups++;
        const tr = s.treasury;
        if (prince.includes(winner)) {
          let k = winner; for (let c = 0; c < tr; c++) { k = (k + 1) % n; if (k === winner) k = (k + 1) % n; gain(s, k, 1); }
          ev.push(nm(s, winner) + ' the Prince who was Promised gives the treasury (' + tr + ') to the other houses.');
        } else { gain(s, winner, tr); ev.push(nm(s, winner) + ' is the new sovereign and takes the treasury (' + tr + ').'); }
        payout = tr; s.treasury = R.treasuryAddNew; s.tracker = 0;
        for (const v of sup) gain(s, v, R.supporterCoins);
        if (R.supporterCoins && sup.length) ev.push(sup.map(v => nm(s, v)).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' backed the new sovereign: +' + R.supporterCoins + (sup.length > 1 ? ' each.' : '.'));
        s.sov = winner;
      }
      // council cards that fire now
      for (let i = 0; i < n; i++) {
        if (holds(s, i, 'fundraising')) { const f = card('fundraising'); const cnt = Object.keys(s.votes).filter(v => s.votes[v] === i && +v !== old && valid[v]).length; if (cnt === f.votes) { discardCard(s, i, 'fundraising'); gain(s, i, f.gain); ev.push(nm(s, i) + ' gains ' + f.gain + ' (Fundraising).'); } }
        if (holds(s, i, 'handOfTheQueen') && repeat && payout >= card('handOfTheQueen').payout) { const c = card('handOfTheQueen'); discardCard(s, i, 'handOfTheQueen'); gain(s, i, c.gain); ev.push(nm(s, i) + ' the Hand gains ' + c.gain + '.'); }
        if (holds(s, i, 'decoy') && i !== old && s.votes[old] === i) { discardCard(s, i, 'decoy'); gain(s, i, card('decoy').gain); ev.push(nm(s, i) + ' gains ' + card('decoy').gain + ' (Decoy).'); }
        if (holds(s, i, 'peacefulTransition') && !repeat && winner === i && Object.keys(s.votes).filter(v => s.votes[v] === i).length === n - 1) { gain(s, i, card('peacefulTransition').gain); ev.push(nm(s, i) + ' is named unanimously: +' + card('peacefulTransition').gain + '.'); }
      }
      for (const a of s.armed) {
        const c = card(a.id);
        if (a.id === 'opportunist' && !repeat && s.votes[a.seat] === winner && valid[a.seat]) { gain(s, a.seat, c.gain); ev.push(nm(s, a.seat) + ' the Opportunist gains ' + c.gain + '.'); }
        if (a.id === 'propaganda' && repeat) { gain(s, a.seat, c.gain); ev.push(nm(s, a.seat) + ' (Propaganda) gains ' + c.gain + '.'); }
        if (a.id === 'royalSpy' && repeat) { gain(s, a.seat, c.gain); ev.push(nm(s, a.seat) + ' the Royal Spy gains ' + c.gain + '.'); }
      }
      if (!repeat) { // a coup: all council cards are discarded and shuffled together
        for (const h of s.houses) { s.discard.push(...h.hand); h.hand = []; }
        s.deck = shuffle(s, s.deck.concat(s.discard.splice(0)));
      }
    }
    for (const a of s.armed) s.discard.push(a.id);
    s.armed = [];
    result.outcome = outcome; result.winner = outcome === 'assassins' ? null : winner; result.payout = payout; result.sovAfter = s.sov; result.coins = s.houses.map(h => h.coins);
    s.history.push({ round: s.round, kind: s.dur.kind, votes: Object.assign({}, s.votes), sov: old, winner: result.winner });
    if (s.history.length > 8) s.history.shift();
    const top = Math.max(...s.houses.map(h => h.coins));
    if (top >= R.winCoins) { s.winners = s.houses.map((h, i) => h.coins >= R.winCoins ? i : -1).filter(i => i >= 0); s.phase = 'over'; log(s, 'Game over.'); return; }
    if (R.councilEvery === 'newReign' && outcome !== 'new') { startRound(s); return; }
    s.phase = 'name';
  }

  // What a seat may see: others' vaults and cards are hidden (unless open); votes stay hidden until all are cast.
  function viewFor(s, seat) {
    const peek = s.whispered.includes(seat);
    const v = { n: s.n, rules: s.rules, round: s.round, phase: s.phase, sov: s.sov, treasury: s.treasury, tracker: s.tracker, dur: s.dur, beat: s.beat, maxBeat: s.maxBeat, history: s.history, seat, level: s.level,
      armed: s.armed, tongues: s.tongues, last: s.last, winners: s.winners, done: s.done, early: s.early, log: s.log, sparrowUsed: s.sparrowUsed, flags: s.flags };
    v.houses = s.houses.map((h, i) => {
      if (i === seat) return { name: h.name, color: h.color, coins: h.coins, hand: h.hand.slice(), open: h.open, human: h.human, handCount: h.hand.length };
      const hidden = !(peek || h.open);
      return { name: h.name, color: h.color, coins: s.rules.openVaults ? h.coins : null, hand: hidden ? h.hand.map(() => null) : h.hand.slice(), open: h.open, human: h.human, handCount: h.hand.length };
    });
    v.msgs = s.msgs.filter(m => m.from === seat || m.to === seat);
    v.bribes = s.bribes.filter(b => b.from === seat || b.to === seat);
    v.votes = {};
    if (s.phase === 'vote') { const seen = s.flags['late' + seat]; for (const k of Object.keys(s.votes)) if (+k === seat || seen) v.votes[k] = s.votes[k]; v.voted = Object.keys(s.votes).map(Number); }
    else Object.assign(v.votes, s.votes);
    return v;
  }

  // Bot-only playout helper (used by tests and the Simulate lab).
  function playOut(s, level, max) {
    let g = 0; max = max || 400000;
    while (s.phase !== 'over' && g++ < max) { if (s.round > D.sim.maxRounds) break; if (!Bots.step(s, level)) break; }
    return s;
  }
  return { Rivals, newGame, apply, pending, viewFor, clone, playOut, card, payoutAmount, startRound, sovereignRound, holds };
})();
