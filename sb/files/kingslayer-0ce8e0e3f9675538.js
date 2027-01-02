/* ==== games/kingslayer/data.js ==== */
/* Kingslayer: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// All Kingslayer rules, numbers, cards, ravens and lab controls live here. Engine and bots read these; they hard-code none.
const GAME_DATA = {
  title: 'Kingslayer',
  // The rules. Every key can be changed in the Rules Lab; `RULES_DEFAULT` is the 2022 rulebook plus my gap-fillers (see DECISIONS.md).
  rules: {
    winCoins: 10,            // first to this many coins wins (ties: all win)
    startCoins: 2,           // not in the rulebook: my default
    treasuryStart: 1,        // coins on the Royal Treasury at the start
    treasuryAddRepeat: 1,    // a repeat sovereign adds this from the bank to the treasury
    treasuryAddNew: 1,       // a new sovereign leaves this much in the treasury (from the bank)
    tracker: [1, 2, 3, 4, 5],// payout for a repeat sovereign, in order; reset to the start on a new sovereign
    trackerWrap: 5,          // past the end: the amount above plus this (6, 7, 8 ...)
    supporterCoins: 1,       // each house that voted for a new sovereign takes this from the bank
    assassinLoss: 1,         // an Assassins round: coins lost per vote received
    sovereignBlocksByVote: false, // reading B of "unless the sovereign voted to block their coup": the sovereign voting for the top usurper blocks them
    councilEvery: 'round',   // 'round' = the sovereign names a house to the council every round; 'newReign' = only after a coup
    duration: [              // the six duration cards (secs is only the length of the argument: one beat per beatSecs)
      { kind: 'sovereign', secs: 90 }, { kind: 'sovereign', secs: 120 }, { kind: 'assassins', secs: 60 },
      { kind: 'sovereign', secs: 60 }, { kind: 'sovereign', secs: 90 }, { kind: 'assassins', secs: 90 },
    ],
    beatSecs: 30,
    bribes: true,            // coins may be given with a raven
    openVaults: false,       // lab: every vault is face up
    cards: ['fundraising', 'grandMaester', 'handOfTheQueen', 'highSparrow', 'kingslayer', 'lordCommander', 'masterOfCoin', 'masterOfWar', 'masterOfWhispers', 'decoy', 'opportunist', 'peacefulTransition', 'propaganda', 'psychopath', 'royalExecutioner', 'royalSpy', 'prince'],
  },
  houseRange: { min: 4, max: 10, default: 6 },
  // House names, banner colours (also used for the banners you fly).
  houses: [
    ['Stark', '#7d8a99'], ['Lannister', '#c8322f'], ['Targaryen', '#222'], ['Baratheon', '#e6b422'], ['Tyrell', '#4e9a43'],
    ['Martell', '#e8772b'], ['Greyjoy', '#2b3f5c'], ['Tully', '#3a74c2'], ['Arryn', '#8fc7e8'], ['Mormont', '#2f6b4a'],
  ],
  // The 17 Small Council cards. `hook` is how the engine uses the card; the numbers are its parameters.
  cards: {
    fundraising: { title: 'Fundraising', type: 'Opportunity', text: 'If you get precisely one non-sovereign vote, gain a coin and discard this card.', hook: 'exactVotes', votes: 1, gain: 1 },
    grandMaester: { title: 'Grand Maester', type: 'Opportunity', text: 'At the vote, you may reveal this card instead of a banner. After seeing how the other players voted, play a banner and discard this card.', hook: 'lateVote' },
    handOfTheQueen: { title: 'Hand of the Queen/King', type: 'Opportunity', text: 'If the sovereign reaches a payout of 3 or more coins, gain 3 coins and discard this card.', hook: 'bigPayout', payout: 3, gain: 3 },
    highSparrow: { title: 'High Sparrow', type: 'Role', text: 'Once per round, you may accuse two players of having exchanged a bribe this round. If correct, they must pay it to you.', hook: 'accuse' },
    kingslayer: { title: 'Kingslayer', type: 'Opportunity', text: 'If the sovereign votes for you, become the sovereign.', hook: 'sovereignVotesYou' },
    lordCommander: { title: 'Lord Commander of the Kingsguard', type: 'Advantage', text: "Right after the vote, discard this card to change one player's vote.", hook: 'changeVote' },
    masterOfCoin: { title: 'Master of Coin', type: 'Opportunity', text: 'If someone pays you a bribe, discard this card to gain a coin.', hook: 'bribed', gain: 1 },
    masterOfWar: { title: 'Master of War', type: 'Advantage', text: 'Reveal this with your vote. Add 1.5 votes for yourself and discard this card.', hook: 'extraVotes', votes: 1.5 },
    masterOfWhispers: { title: 'Master of Whispers', type: 'Role', text: 'Reveal this card to peek at other players\' council cards. Once per round, you may "cut off" a player\'s tongue, preventing them from speaking until the vote.', hook: 'whispers' },
    decoy: { title: 'Decoy', type: 'Opportunity', text: 'If the sovereign votes for you, gain a coin and discard this card.', hook: 'decoy', gain: 1 },
    opportunist: { title: 'Opportunist', type: 'Opportunity', text: 'Next round, if you vote for a successful revolt, gain an extra coin. Either way, discard this card.', hook: 'armed', gain: 1 },
    peacefulTransition: { title: 'Peaceful Transition', type: 'Opportunity', text: 'If named sovereign unanimously, gain 2 coins.', hook: 'unanimous', gain: 2 },
    propaganda: { title: 'Propaganda', type: 'Opportunity', text: 'Next round, if the sovereign gets the most votes, gain 2 extra coins. Either way, discard this card.', hook: 'armed', gain: 2 },
    psychopath: { title: 'Psychopath', type: 'Opportunity', text: 'Next round, all players who vote for you must pay you one coin. Those votes are invalidated. Then discard this card.', hook: 'armed', fee: 1 },
    royalExecutioner: { title: 'Royal Executioner', type: 'Advantage', text: "Discard this card to steal any player's council cards.", hook: 'steal' },
    royalSpy: { title: 'Royal Spy', type: 'Opportunity', text: 'Next round, if the sovereign stays in power, gain a coin. Either way, discard this card.', hook: 'armed', gain: 1 },
    prince: { title: 'The Prince who was Promised', type: 'Advantage', text: 'Next round, all votes for you are worth double. If you become the sovereign, dispense the royal treasury to other players. Either way, discard this card.', hook: 'armed', mult: 2 },
  },
  // Ravens: the preset messages (from the Ravens sheet). `intent` tells the computer houses what a raven means.
  ravens: [
    { id: 'vote', text: 'Vote for me', intent: 'askVote' },
    { id: 'support', text: 'Support me', intent: 'askVote' },
    { id: 'crown', text: "You'd look good in a crown", intent: 'pledge' },
    { id: 'mysupport', text: 'You have my support', intent: 'pledge' },
    { id: 'back', text: "I've got your back", intent: 'pledge' },
    { id: 'votes', text: 'I have the votes', intent: 'boast' },
    { id: 'down', text: 'Down with the king!', intent: 'revolt' },
    { id: 'kill', text: 'Kill the king!', intent: 'revolt' },
    { id: 'follow', text: 'Follow my lead', intent: 'askVote' },
    { id: 'secret', text: 'Secret alliance!', intent: 'ally' },
    { id: 'long', text: 'Long term alliance?', intent: 'ally' },
    { id: 'hand', text: "I'll make you Hand", intent: 'askVote' },
    { id: 'worth', text: "What's it worth to you?", intent: 'haggle' },
    { id: 'monies', text: 'Monies please!', intent: 'haggle' },
    { id: 'scratch', text: 'Scratch my back', intent: 'haggle' },
    { id: 'half', text: 'Half now, half after', intent: 'haggle' },
    { id: 'bluff', text: "I'm bluffing", intent: 'banter' },
    { id: 'played', text: "You're being played!", intent: 'warn' },
    { id: 'liar', text: 'Liar!', intent: 'warn' },
    { id: 'vote2', text: 'Call a vote', intent: 'banter' },
    { id: 'sowwy', text: "I'm sowwy", intent: 'banter' },
    { id: 'where', text: "Where's my money?!", intent: 'banter' },
  ],
  // How the computer houses behave (all levers here; nothing in the bots hard-codes them).
  ai: {
    personalities: ['loyal', 'greedy', 'schemer', 'wild'],
    // By the library's levels (engine/modules/rivals.js: their names stand there): all one player, the best there is here on the top one.
    levels: {
      casual:  { noise: 1.6, memory: 0.0, trust: 0.2, ravens: 1, bribeChance: 0.1, bribeFor: 0, spread: false },
      skilled: { noise: 0.8, memory: 0.5, trust: 0.6, ravens: 2, bribeChance: 0.3, bribeFor: 2, spread: false },
      master:  { noise: 0.25, memory: 1.0, trust: 1.0, ravens: 3, bribeChance: 0.5, bribeFor: 3, spread: true },
    },
    beginner: { noise: 1.2, memory: 0.3, trust: 0.4, ravens: 1, bribeChance: 0.2, bribeFor: 1, spread: false },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js kingslayer --climb)
    incumbentLoyalty: { loyal: 0.4, greedy: 0.1, schemer: 0.2, wild: 0.25 }, // chance a house backs the sitting sovereign anyway (fear, habit, a past favour)
    lieChance: { loyal: 0, greedy: 0.15, schemer: 0.5, wild: 0.3 },
    bribeMax: { loyal: 1, greedy: 0, schemer: 2, wild: 1 },
    sparrowChance: 0.5, whisperChance: 0.5, executionChance: 0.7, lateTongueChance: 0.3,
  },
  // Rules Lab controls: key, label, kind, bounds. 'list' edits an array of numbers, 'cards' picks council cards, 'duration' the six cards.
  lab: [
    { key: 'winCoins', label: 'Coins to win', kind: 'num', min: 4, max: 40, step: 1 },
    { key: 'startCoins', label: 'Starting coins', kind: 'num', min: 0, max: 10, step: 1 },
    { key: 'treasuryStart', label: 'Royal Treasury at the start', kind: 'num', min: 0, max: 10, step: 1 },
    { key: 'treasuryAddRepeat', label: 'Added to the treasury when the sovereign stays', kind: 'num', min: 0, max: 5, step: 1 },
    { key: 'treasuryAddNew', label: 'Left in the treasury after a coup', kind: 'num', min: 0, max: 5, step: 1 },
    { key: 'supporterCoins', label: 'Coins for each supporter of a new sovereign', kind: 'num', min: 0, max: 5, step: 1 },
    { key: 'assassinLoss', label: 'Coins lost per Assassins vote', kind: 'num', min: 0, max: 5, step: 1 },
    { key: 'tracker', label: 'Payout tracker (a staying sovereign takes these in order)', kind: 'list', min: 0, max: 12 },
    { key: 'trackerWrap', label: 'Added to the tracker after its end', kind: 'num', min: 0, max: 10, step: 1 },
    { key: 'sovereignBlocksByVote', label: "The sovereign's vote for the top usurper blocks the coup", kind: 'toggle' },
    { key: 'councilEvery', label: 'A house joins the council…', kind: 'choice', options: [['round', 'every round'], ['newReign', 'only after a coup']] },
    { key: 'bribes', label: 'Bribes (coins with a raven)', kind: 'toggle' },
    { key: 'openVaults', label: 'Vaults face up (see everyone’s coins)', kind: 'toggle' },
    { key: 'duration', label: 'The six duration cards', kind: 'duration' },
    { key: 'cards', label: 'Small Council cards in the game', kind: 'cards' },
  ],
  sim: { games: 200, maxRounds: 500 },
};

;
/* ==== games/kingslayer/rules.js ==== */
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

;
/* ==== games/kingslayer/bots.js ==== */
/* Kingslayer: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
// Computer houses. They read only Engine.viewFor (public table + their own vault/cards/ravens + past votes), never a rival's coins or hand.
const Bots = (() => {
  const D = GAME_DATA, A = D.ai;
  const rawRnd = s => { const x = Math.sin((s.rng = (s.rng + 1) | 0) * 12.9898 + s.round * 78.233) * 43758.5453; return x - Math.floor(x); };
  const intentOf = id => (D.ravens.find(r => r.id === id) || {}).intent;
  const ravenFor = intent => D.ravens.filter(r => r.intent === intent);
  const pickOne = (s, a) => a[Math.floor(rawRnd(s) * a.length)];

  // How far j's pledges to me have been kept (0..1), from the votes everyone saw.
  function trust(v, me, j, lv) {
    let kept = 0, made = 0;
    for (const h of v.history) {
      if (h.kind !== 'sovereign') continue;
      if (v.msgs.some(m => m.round === h.round && m.from === j && m.to === me && intentOf(m.msg) === 'pledge')) { made++; if (h.votes[j] == me) kept++; }
    }
    const t = made ? (kept + 0.5) / (made + 1) : 0.6;
    return 1 - lv.trust + lv.trust * t;
  }

  // What the crown is worth to a house this round: the payout to the sovereign, the treasury to anyone else.
  const prize = (v, i) => (i === v.sov ? Engine.payoutAmount(v, v.tracker) : v.treasury);

  // Guess how many votes each house will get this round.
  function estimate(s, v, me, lv) {
    const est = Array(v.n).fill(0), paid = Array(v.n).fill(0), asked = [], last = v.history.filter(h => h.kind === 'sovereign').slice(-1)[0];
    if (last && lv.memory) for (const k of Object.keys(last.votes)) est[last.votes[k]] += lv.memory * 0.6;
    for (const m of v.msgs) {
      if (m.round !== v.round || m.to !== me) continue;
      const intent = intentOf(m.msg), t = trust(v, me, m.from, lv);
      if ((intent === 'askVote' || intent === 'boast') && !asked.includes(m.from)) { asked.push(m.from); est[m.from] += 0.7 * t; } // (asking again and again adds nothing)
      if (intent === 'revolt') est[v.sov] -= 0.4 * t;
      if (m.coins) paid[m.from] += m.coins * 0.9;
    }
    est[v.sov] = Math.min(est[v.sov], 0) - 0.3; // voting for the incumbent earns the voter nothing (their coins still count)
    for (let i = 0; i < v.n; i++) est[i] += paid[i] + (rawRnd(s) - 0.5) * 2 * lv.noise;
    if (v.flags['late' + me]) for (const k of Object.keys(v.votes)) est[v.votes[k]] += 1; // (the Grand Maester: the banners already up)
    return est;
  }
  const best = (arr, me, sign) => { let b = -1; for (let i = 0; i < arr.length; i++) if (i !== me && (b < 0 || sign * arr[i] > sign * arr[b])) b = i; return b; };

  const heard = (v, me) => v.msgs.filter(m => m.round === v.round && m.to === me).length;

  function chooseVote(s, v, me, lv, persona) {
    const est = estimate(s, v, me, lv);
    if (v.dur.kind === 'sovereign') {
      const pledged = v.msgs.filter(m => m.round === v.round && m.from === me && intentOf(m.msg) === 'pledge').map(m => m.to);
      const mem = s.houses[me].mem, plan = mem.plan === v.sov || (mem.heard === heard(v, me) && !v.flags['late' + me]) ? mem.plan : null; // (a raven or a coin since the plan was made: think again; loyalty to the sovereign holds)
      if (plan != null && plan !== me && !(rawRnd(s) < A.lieChance[persona] && pledged.includes(plan))) return plan;
      if (me === v.sov) return persona === 'loyal' || persona === 'wild' ? best(est, me, -1) : best(est, me, 1);
      return best(est, me, 1);
    }
    // Assassins: hurt whoever is not my friend
    const score = Array(v.n).fill(0), kind = Array(v.n).fill(0);
    for (const m of v.msgs) {
      if (m.round !== v.round) continue;
      if (m.from !== me && m.to === me) { kind[m.from] = Math.max(kind[m.from], (intentOf(m.msg) === 'pledge' ? 1.2 : 0.4) * trust(v, me, m.from, lv)); if (m.coins) score[m.from] -= 1 + m.coins; } // (kind words count once, however often they are said)
      if (m.from === me && m.to !== me) score[m.to] -= 1.5;
    }
    for (let i = 0; i < v.n; i++) score[i] += est[i] * 0.4 - kind[i] + (i === v.sov ? 0.8 : 0) + (v.rules.openVaults && v.houses[i].coins != null ? v.houses[i].coins * 0.3 : 0) + (rawRnd(s) - 0.5) * lv.noise;
    return best(score, me, 1);
  }

  function seatAct(s, me) {
    const lv = Engine.Rivals.dials(s.level), h = s.houses[me], v = Engine.viewFor(s, me), persona = h.persona;
    if (s.phase === 'negotiate') {
      const key = s.round + ':' + s.beat;
      if (h.mem.key !== key) { h.mem.key = key; h.mem.sent = 0; h.mem.heard = heard(v, me); const est = estimate(s, v, me, lv); h.mem.plan = v.dur.kind === 'sovereign' ? (me !== v.sov && rawRnd(s) < A.incumbentLoyalty[persona] ? v.sov : best(est, me, me === v.sov ? -1 : 1)) : null; }
      if (v.dur.kind === 'sovereign' && s.beat === 1) {
        const arm = h.hand.find(id => Engine.card(id).hook === 'armed'); if (arm) return { type: 'play', seat: me, card: arm };
      }
      if (s.beat === 1 && Engine.holds(s, me, 'royalExecutioner') && rawRnd(s) < A.executionChance) {
        const t = s.houses.map((x, i) => [i, x.hand.length]).filter(([i, c]) => i !== me && c > 0).sort((a, b) => b[1] - a[1])[0]; if (t) return { type: 'execute', seat: me, target: t[0] };
      }
      if (Engine.holds(s, me, 'masterOfWhispers')) {
        if (!h.open && rawRnd(s) < A.whisperChance) return { type: 'reveal', seat: me };
        if (h.open && !s.flags['tg' + me] && rawRnd(s) < A.lateTongueChance) return { type: 'tongue', seat: me, target: pickOne(s, s.houses.map((_, i) => i).filter(i => i !== me)) };
      }
      if (Engine.holds(s, me, 'highSparrow') && !s.sparrowUsed.includes(me) && s.beat === s.maxBeat && rawRnd(s) < A.sparrowChance) {
        const o = s.houses.map((_, i) => i).filter(i => i !== me), a = pickOne(s, o), b = pickOne(s, o.filter(i => i !== a)); return { type: 'sparrow', seat: me, a, b };
      }
      if (h.mem.sent < lv.ravens && !s.tongues.includes(me)) {
        h.mem.sent++;
        const others = s.houses.map((_, i) => i).filter(i => i !== me), told = v.msgs.filter(m => m.round === s.round && m.from === me).map(m => m.to);
        // (the best player writes to every house once before it writes to one again)
        const fresh = a => { const b = lv.spread ? a.filter(i => !told.includes(i)) : a; return b.length ? b : a; };
        if (v.dur.kind === 'sovereign') {
          const plan = h.mem.plan, k = h.mem.sent;
          if (k === 1 && plan != null && rawRnd(s) < 0.9) return { type: 'raven', seat: me, to: plan, msg: pickOne(s, ravenFor('pledge')).id, coins: 0 };
          if (k === 2 && me !== v.sov && persona !== 'greedy') return { type: 'raven', seat: me, to: pickOne(s, others), msg: pickOne(s, ravenFor('revolt')).id, coins: 0 };
          const t = pickOne(s, fresh(others.filter(i => i !== plan))), maxB = prize(v, me) >= lv.bribeFor ? Math.min(A.bribeMax[persona], h.coins - 1) : 0;
          const coins = maxB > 0 && rawRnd(s) < lv.bribeChance ? 1 + Math.floor(rawRnd(s) * maxB) : 0;
          return { type: 'raven', seat: me, to: t, msg: pickOne(s, ravenFor(coins || rawRnd(s) > 0.3 ? 'askVote' : 'boast')).id, coins };
        }
        return { type: 'raven', seat: me, to: pickOne(s, fresh(others)), msg: pickOne(s, ravenFor(rawRnd(s) < 0.6 ? 'pledge' : 'haggle')).id, coins: 0 };
      }
      return { type: 'beat', seat: me };
    }
    if (s.phase === 'vote') {
      if (Engine.holds(s, me, 'grandMaester') && !s.flags['late' + me] && !(me in s.votes) && Engine.pending(s).length > 1 && rawRnd(s) < 0.75) return { type: 'vote', seat: me, late: true };
      const t = chooseVote(s, v, me, lv, persona);
      const mow = Engine.holds(s, me, 'masterOfWar') && v.dur.kind === 'sovereign' && rawRnd(s) < 0.7;
      return { type: 'vote', seat: me, target: t, mow };
    }
    if (s.phase === 'after') {
      const tally = Array(s.n).fill(0); for (const k of Object.keys(s.votes)) tally[s.votes[k]]++;
      if (s.dur.kind === 'sovereign') {
        const top = Math.max(...tally);
        if (tally[me] < top) {
          const from = Object.keys(s.votes).map(Number).find(k => k !== me && s.votes[k] !== me && tally[s.votes[k]] === top);
          if (from != null && tally[me] + 1 >= top) return { type: 'lc', seat: me, voter: from, target: me };
        }
      } else if (tally[me] > 0) {
        const from = Object.keys(s.votes).map(Number).find(k => k !== me && s.votes[k] === me);
        const other = s.houses.map((_, i) => i).find(i => i !== me && i !== from);
        if (from != null && other != null) return { type: 'lc', seat: me, voter: from, target: other };
      }
      return { type: 'lc', seat: me, pass: true };
    }
    if (s.phase === 'name') {
      const sup = ((s.last && s.last.supporters) || []).filter(i => i !== me);
      const pool = sup.length && persona !== 'schemer' ? sup : s.houses.map((_, i) => i).filter(i => i !== me);
      return { type: 'name', seat: me, target: pickOne(s, pool) };
    }
    return null;
  }

  // Next bot action (one at a time); null when only humans (or nobody) are left to act.
  function next(s) {
    for (const seat of Engine.pending(s)) if (!s.houses[seat].human) { const a = seatAct(s, seat); if (a) return a; }
    return null;
  }
  function step(s) {
    const a = next(s); if (!a) return false;
    const r = Engine.apply(s, a);
    if (!r.ok) { // never stall: fall back to the safest legal action
      const f = s.phase === 'negotiate' ? { type: 'beat', seat: a.seat } : s.phase === 'vote' ? { type: 'vote', seat: a.seat, target: (a.seat + 1) % s.n } : s.phase === 'after' ? { type: 'lc', seat: a.seat, pass: true } : { type: 'name', seat: a.seat, target: (a.seat + 1) % s.n };
      Engine.apply(s, f);
    }
    return true;
  }
  return { next, step, seatAct };
})();

// Simulate: bots play many whole games on a rule set and report numbers (the playtest lab uses this).
const Sim = (() => {
  function summarize(rec) {
    const n = rec.length, fin = rec.filter(r => r.done), q = (a, p) => { const x = a.slice().sort((p1, p2) => p1 - p2); return x.length ? x[Math.min(x.length - 1, Math.floor(p * x.length))] : 0; };
    const rounds = fin.map(r => r.rounds), sumR = rounds.reduce((a, b) => a + b, 0), coupR = fin.reduce((a, r) => a + r.coups, 0), repR = fin.reduce((a, r) => a + r.repeats, 0), assR = fin.reduce((a, r) => a + r.assassins, 0);
    const win = fin.reduce((a, r) => a + r.winners, 0) || 1;
    return {
      games: n, finished: fin.length,
      avgRounds: fin.length ? sumR / fin.length : 0, p10: q(rounds, 0.1), median: q(rounds, 0.5), p90: q(rounds, 0.9),
      coupShare: coupR + repR ? coupR / (coupR + repR) : 0, assassinShare: sumR ? assR / sumR : 0,
      startSovWin: fin.length ? fin.filter(r => r.startSovWon).length / fin.length : 0,
      winnerWasSov: fin.length ? fin.filter(r => r.sovWon).length / fin.length : 0,
      winByStaying: fin.length ? fin.filter(r => r.stayWin).length / fin.length : 0,
      avgWinnerCoins: fin.length ? fin.reduce((a, r) => a + r.winCoins, 0) / win : 0,
      avgOthersCoins: fin.length ? fin.reduce((a, r) => a + r.others, 0) / fin.length : 0,
      ties: fin.length ? fin.filter(r => r.winners > 1).length / fin.length : 0,
    };
  }
  function one(rules, o, seed) {
    const s = Engine.newGame({ humans: [], houses: o.houses, level: o.level, rules, seed });
    Engine.playOut(s, o.level);
    const w = s.winners || [], oth = s.houses.filter((h, i) => !w.includes(i));
    return { done: s.phase === 'over', rounds: s.round, coups: s.stats.coups, repeats: s.stats.repeats, assassins: s.stats.assassins, winners: w.length,
      startSovWon: w.includes(s.startSov), sovWon: w.includes(s.sov), stayWin: s.last && s.last.outcome === 'repeat' && w.includes(s.sov),
      winCoins: w.reduce((a, i) => a + s.houses[i].coins, 0), others: oth.length ? oth.reduce((a, h) => a + h.coins, 0) / oth.length : 0 };
  }
  // Runs `games` games, `chunk` at a time, calling back so the page can breathe. Returns a cancel function.
  function run(rules, o, progress, done) {
    const rec = [], base = (o.seed || 1) * 1000; let g = 0, stop = false;
    (function tick() {
      if (stop) return;
      for (let k = 0; k < 8 && g < o.games; k++, g++) rec.push(one(rules, o, base + g));
      if (progress) progress(g / o.games);
      if (g < o.games) setTimeout(tick, 0); else done(summarize(rec));
    })();
    return () => { stop = true; };
  }
  function runSync(rules, o) { const rec = []; for (let g = 0; g < o.games; g++) rec.push(one(rules, o, (o.seed || 1) * 1000 + g)); return summarize(rec); }
  return { run, runSync };
})();

;
/* ==== games/kingslayer/pieces.js ==== */
/* =====================================================================
   Kingslayer: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data: the
   council cards and the duration cards (as the rules in play deal them), a banner and a vault card for every house,
   coins, the sovereign's crown and the Royal Treasury tracker, all from the engine's parts (TL.parts, SPEC 3.9).
   Nothing here changes play. pieces.csv is the card list in the required columns (id, deck, count, name, back).
   ===================================================================== */
const KingslayerPieces = (() => {
  const D = GAME_DATA, R = D.rules, C = TL.components, P = TL.parts;
  const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const cardIds = Object.keys(D.cards), durations = R.duration;
  const durName = d => (d.kind === 'sovereign' ? 'Sovereign' : 'Assassins') + ' · ' + d.secs + ' s';
  const cards = P.combine(
    P.make('card', { id: 'council', name: 'Council card', deck: 'council', back: 'back-council', look: 'rules', variants: cardIds.map(id => {
      const c = D.cards[id]; return { id: 'council-' + slug(id), name: c.title, subtitle: c.type, text: c.text, fill: '#f6ecd6', band: '#6e1a30' };
    }) }),
    P.make('card', { id: 'duration', name: 'Duration card', deck: 'duration', back: 'back-duration', look: 'plain', variants: durations.map((d, i) => ({ id: 'duration-' + (i + 1), name: durName(d), subtitle: d.kind === 'sovereign' ? 'A new sovereign is crowned' : 'Every vote costs a coin', fill: d.kind === 'sovereign' ? '#f6ecd6' : '#2a1a20', band: d.kind === 'sovereign' ? '#c9a227' : '#8a1c2b', lines: ['Argue for ' + d.secs + ' seconds'] })) }),
    P.make('card', { id: 'vault', name: 'Vault', deck: 'vaults', back: 'back-vaults', look: 'portrait', variants: D.houses.map(([n, col]) => ({ id: 'vault-' + slug(n), name: 'House ' + n, subtitle: 'Vault', fill: col, lines: ['Keep your coins here'] })) }),
    P.back('back-council', { look: 'framed', title: 'Small council', subtitle: D.title, fill: '#3a0c19', accent: '#e8b84a', edge: '#1a0d12', icon: 'crown' }),
    P.back('back-duration', { look: 'striped', title: 'Duration', fill: '#1a0d12', accent: '#e8b84a', edge: '#6e1a30' }),
    P.back('back-vaults', { look: 'framed', title: 'Vault', subtitle: D.title, fill: '#1a0d12', accent: '#cfd6df', edge: '#e8b84a', icon: 'shield' }),
  );
  const parts = P.combine(
    P.make('token', { id: 'banner', name: 'Banner', look: 'badge', size: [22, 24], variants: D.houses.map(([n, col]) => ({ id: 'banner-' + slug(n), name: n + ' banner', label: n, fill: col })) }),
    P.make('token', { id: 'coin', name: 'Coin', count: R.winCoins * D.houseRange.max + 20, look: 'disc', label: '1', fill: '#e8b84a', size: [16, 16] }),
    P.make('token', { id: 'crown', name: 'Crown', look: 'disc', icon: 'crown', fill: '#e8b84a', size: [24, 24] }),
    P.make('track', { id: 'treasury', name: 'Royal Treasury', look: 'strip', tracks: [{ id: 'tracker', name: 'Treasury', from: 1, to: R.trackerWrap, start: 1 }], fill: '#f6ecd6' }),
    P.make('token', { id: 'treasury-marker', name: 'Treasury marker', look: 'cube', fill: '#6e1a30', size: [10, 10] }),
  );
  const components = cards.components.concat(parts.components), faces = Object.assign({}, cards.faces, parts.faces);
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'type']]
    .concat(cardIds.map(id => ['council-' + slug(id), 'council', 1, D.cards[id].title, 'back-council', D.cards[id].type]))
    .concat(durations.map((d, i) => ['duration-' + (i + 1), 'duration', 1, durName(d), 'back-duration', d.kind]))
    .concat(D.houses.map(([n]) => ['vault-' + slug(n), 'vaults', 1, 'House ' + n, 'back-vaults', 'vault'])));
  const layout = {
    table: [900, 700],
    zones: {
      council: { kind: 'pile', at: [-90, 0], label: 'Small council' },
      duration: { kind: 'pile', at: [0, 0], label: 'Duration' },
      treasury: { kind: 'track', at: [110, 0], label: 'Royal Treasury' },
      vault: { kind: 'area', owner: 'seat', at: [0, 60], label: 'Vault', face: 'up' },
      hand: { kind: 'hand', owner: 'seat', at: [0, 30], label: 'Council cards' },
      coins: { kind: 'bag', at: [-200, 0], label: 'Coins' },
    },
    setup: [{ deck: 'council', zone: 'council', faceDown: true }, { deck: 'duration', zone: 'duration', faceDown: true }, { component: 'treasury', zone: 'treasury' }, { component: 'coin', zone: 'coins' }],
  };
  return { csv, components, faces, layout };
})();

;
/* ==== games/kingslayer/theme.js ==== */
/* Kingslayer: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const KingslayerTheme = String.raw`
:root { --ink: #1a0d12; --wine: #5c1426; --gold: #e8b84a; --gold-d: #9c6f1c; --paper: #f3e6c4; --paper-d: #d8c595; --text: #f6ecd8; --dim: #c9b79a; --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
.t-root { color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; background: radial-gradient(ellipse 100% 60% at 50% 0%, #6e1a30 0%, #3a0c19 45%, #1a0d12 80%); }
h1, h2, h3 { font-family: var(--serif); }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.btn { min-height: 56px; padding: 0 22px; border-radius: 14px; font-size: 20px; font-weight: 800; background: linear-gradient(#ffffff22, #ffffff08), #4a1a2a; border: 2px solid #ffffff3a; box-shadow: 0 5px 0 #0008; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-align: center; }
.btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0008; }
.btn.gold, .btn.armed { background: linear-gradient(#ffe6a0, #e8b84a 55%, #c4902a); color: var(--ink); border: 0; box-shadow: 0 6px 0 #7a5410, 0 12px 22px #0008; font-size: 24px; min-height: 66px; }
.btn.gold:active { transform: translateY(5px); box-shadow: 0 1px 0 #7a5410; }
.btn.alt { background: #ffffff14; }
.t-screen.setup { justify-content: center; } .btn.sm { min-height: 48px; font-size: 17px; padding: 0 16px; }
.btn[disabled] { opacity: .4; pointer-events: none; }
.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 17px; font-weight: 700; background: #ffffff14; border: 2px solid #ffffff30; display: inline-flex; align-items: center; justify-content: center; gap: 6px; text-align: center; }
.chip.on { background: linear-gradient(#ffe6a0, #e8b84a); color: var(--ink); border-color: #fff3; }
.row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; align-items: center; } .row.one { flex-wrap: nowrap; }
.libback { background: #0008; border-color: var(--gold-d); }
/* the main menu */
.t-screen.menu { justify-content: flex-start; padding-top: max(60px, env(safe-area-inset-top)); }
.crest { flex: none; } .crest > svg { width: min(420px, 70vw); filter: drop-shadow(0 10px 18px #000a); }
.t-title.big { font-size: clamp(40px, 9vw, 74px); letter-spacing: 3px; line-height: 1; text-align: center; color: #fff1cc; text-shadow: 0 3px 0 var(--wine), 0 0 24px #e8b84a66; text-transform: uppercase; }
.menu .sub { font-size: clamp(16px, 3vw, 22px); color: var(--dim); text-align: center; max-width: 560px; }
.begin { gap: 14px; width: min(620px, 100%); flex: none; } .begin .btn { flex: 1; min-width: 0; min-height: 72px; } .stack { gap: 14px; width: min(460px, 92vw); margin-top: 8px; } .halves { gap: 10px; width: 100%; } .halves .btn { flex: 1; min-width: 0; }

/* the new-game screen and the Rules Lab */
.t-panel { width: min(760px, 100%); background: #00000040; border: 2px solid #ffffff22; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.t-title.h3 { font-size: 22px; color: #fff1cc; } .hint { font-size: 15px; color: var(--dim); line-height: 1.35; } .hint.gilt b { color: var(--gold); }
.t-screen > .t-scroll:not(.inbox) { flex: 1; min-height: 0; width: min(760px, 100%); -webkit-overflow-scrolling: touch; display: flex; flex-direction: column; gap: 12px; padding-bottom: 8px; }
.top { width: min(760px, 100%); align-items: center; gap: 10px; min-height: 48px; } .top .t-title { flex: 1; font-size: 26px; color: #fff1cc; }
.btn.wide { width: min(760px, 100%); }
.ctl { flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 0; border-top: 1px solid #ffffff18; } .ctl.plain { border: 0; } .ctl.plain:not(.tight), .ctl.preset { flex-wrap: nowrap; } .ctl.tight { padding: 2px 0; }
.label { font-size: 16px; flex: 1; line-height: 1.25; } .chg .label { color: var(--gold); } .preset .label { font-size: 13px; color: var(--dim); } .preset .label b { font-size: 16px; color: var(--text); }
.t-stepper { display: flex; align-items: center; gap: 6px; } .t-stepper b { min-width: 44px; text-align: center; font-size: 24px; font-family: var(--serif); } .t-stepper.secs b { min-width: 70px; font-size: 20px; }
.t-stepper .t-button { width: 48px; height: 48px; border-radius: 12px; background: #ffffff1a; border: 2px solid #ffffff30; font-size: 26px; font-weight: 800; }
.wrapchips { flex-wrap: wrap; gap: 6px; justify-content: flex-end; } .wrapchips.left { justify-content: flex-start; } .wrapchips .chip { min-height: 44px; font-size: 15px; padding: 0 12px; } .chip.kind { min-width: 130px; } .deck { width: 100%; gap: 6px; }
.cmp { width: 100%; border-collapse: collapse; font-size: 16px; } .cmp td, .cmp th { padding: 7px 6px; border-top: 1px solid #ffffff18; text-align: right; } .cmp td:first-child, .cmp th:first-child { text-align: left; } .cmp .d { font-size: 13px; color: var(--gold); }
.t-gauge { height: 10px; border-radius: 5px; background: #ffffff20; overflow: hidden; } .t-gauge i { display: block; height: 100%; background: var(--gold); }
.t-field { width: 100%; border-radius: 12px; border: 2px solid #ffffff30; background: #00000050; color: var(--text); padding: 10px 12px; font: inherit; font-size: 17px; }
/* the table */
.t-screen.game { padding-top: max(8px, env(safe-area-inset-top)); gap: 8px; }
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; }
.menubtn { border-radius: 27%; background: #0008; border: 2px solid var(--gold-d); }
.status { flex: 1; text-align: center; line-height: 1.15; } .status .big { font-family: var(--serif); font-weight: 700; font-size: 22px; color: #fff1cc; } .status .sub { font-size: 15px; color: var(--dim); }
.vault { flex: none; min-width: 84px; height: 52px; border-radius: 14px; background: linear-gradient(#ffe6a0, #e8b84a); color: var(--ink); font-weight: 900; font-size: 24px; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 12px; }
.throne { width: 100%; gap: 8px; flex: none; } .throne > .t-box { flex: 1; border-radius: 14px; background: #00000050; border: 2px solid #ffffff20; padding: 6px 8px; text-align: center; line-height: 1.1; }
.throne .small { font-size: 12px; color: var(--dim); text-transform: uppercase; letter-spacing: 1px; } .throne .big { font-size: 24px; font-weight: 700; font-family: var(--serif); color: #fff1cc; } .throne .dur .big { font-size: 20px; }
.throne > .dur.assassins { background: #5b1010; border-color: #e0585a; }
.houses { width: 100%; grid-template-columns: repeat(var(--cols, 3), 1fr); gap: 8px; flex: 1; min-height: 0; align-content: stretch; grid-auto-rows: minmax(0, 1fr); }
.house { position: relative; border-radius: 14px; background: linear-gradient(160deg, #ffffff12, #00000040); border: 3px solid #ffffff25; padding: 6px 8px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; overflow: hidden; min-height: 0; } .house .t-icon { display: contents; }
.shield { display: block; width: clamp(34px, 8vw, 62px); aspect-ratio: 5 / 6; background: var(--c); clip-path: polygon(0 0, 100% 0, 100% 62%, 50% 100%, 0 62%); box-shadow: inset 0 0 0 3px #ffffff55; flex: none; } .house.sov .shield { filter: drop-shadow(0 0 6px #e8b84a); }
.house b { font-family: var(--serif); font-size: clamp(16px, 3.2vw, 26px); color: #fff1cc; line-height: 1.1; } .house small { font-size: clamp(12px, 1.8vw, 14px); color: var(--dim); }
.house.sov { border-color: var(--gold); box-shadow: 0 0 0 2px #e8b84a55, 0 0 18px #e8b84a44; } .house.sel { border-color: #fff; background: linear-gradient(160deg, #ffffff30, #ffffff10); transform: translateY(-3px); }
.house.target { border-color: #fff9; animation: pulse 1.2s infinite; } @keyframes pulse { 50% { border-color: var(--gold); } } .house.voted { opacity: .75; }
.house .crown { position: absolute; right: 6px; top: 2px; font-size: 24px; } .house .badge { position: absolute; right: 6px; bottom: 4px; font-size: 13px; font-weight: 800; background: var(--gold); color: var(--ink); border-radius: 10px; padding: 1px 7px; }
.inbox { width: 100%; flex: none; max-height: 20%; display: flex; flex-direction: column; gap: 4px; }
.raven { background: var(--paper); color: var(--ink); border-radius: 10px; padding: 6px 10px 6px 14px; font-size: 16px; font-weight: 700; border-left: 10px solid var(--c); line-height: 1.2; } .raven .paid { font-size: 13px; color: #6b4a1a; font-weight: 600; }
.hand { width: 100%; flex: none; gap: 8px; overflow-x: auto; touch-action: pan-x; padding-bottom: 2px; }
.council { flex: 0 0 min(300px, 78%); background: linear-gradient(170deg, #f6ebc9, #e2cf9c); color: var(--ink); border-radius: 14px; border: 3px solid var(--gold-d); padding: 8px 12px 10px; display: flex; flex-direction: column; gap: 4px; text-align: left; }
.council.none { background: #ffffff10; color: var(--dim); border: 2px dashed #ffffff30; display: block; align-content: center; text-align: center; font-size: 17px; min-height: 90px; }
.council .s-type { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #7a5410; } .council .s-title { font-family: var(--serif); font-weight: 700; font-size: 21px; line-height: 1.1; } .council .s-text { font-size: 16px; line-height: 1.25; }
.council .btn { min-height: 44px; font-size: 16px; margin-top: 2px; color: var(--ink); background: linear-gradient(#ffe6a0, #e8b84a); border: 0; box-shadow: 0 3px 0 #7a5410; } .council .btn.on { background: var(--ink); color: var(--gold); }
.actions { width: 100%; flex: none; gap: 8px; } .actions .row { flex-wrap: nowrap; } .actions .btn { flex: 1; } .actions .btn.gold { font-size: 20px; }
.say { width: 100%; text-align: center; font-size: 17px; color: #fff1cc; background: #00000050; border-radius: 12px; padding: 7px 10px; line-height: 1.25; } .say b { color: var(--gold); }
/* the pop-ups, and the pages over the table */
.t-shade { background: #000a; align-items: flex-end; }
.t-sheet { width: min(760px, 100%); background: linear-gradient(#3a0c19, #240810); border: 2px solid var(--gold-d); border-bottom: 0; border-radius: 22px 22px 0 0; padding: 14px 14px max(14px, env(safe-area-inset-bottom)); gap: 10px; -webkit-overflow-scrolling: touch; } .t-sheet.full { height: 92%; }
.t-sheet > .t-title { font-size: 24px; color: #fff1cc; } .to-house small { font-size: inherit; color: var(--c); } .t-sheet > .hint { line-height: normal; } .words { font-size: 19px; line-height: 1.4; }
.ravens { flex-wrap: wrap; gap: 8px; } .ravens .chip { min-height: 52px; background: var(--paper); color: var(--ink); border-color: var(--paper-d); }
.howto .h1 { font-size: 28px; margin-top: 6px; color: #fff1cc; } .howto h3 { margin-top: 6px; font-size: 24px; color: #fff1cc; } .howto p, .howto li { font-size: 17px; line-height: 1.4; color: #f0e3c8; } .howto ul { margin: 4px 0; padding-left: 22px; }
.over { position: absolute; inset: 0; z-index: 30; background: linear-gradient(#240810, #14070c); display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(14px, env(safe-area-inset-top)) 14px max(14px, env(safe-area-inset-bottom)); } .over > * { width: min(720px, 100%); flex: none; }
.over > button.vrow { width: 100%; } .over .t-title { font-size: clamp(26px, 5vw, 38px); text-align: center; color: #fff1cc; } .quip { text-align: center; color: var(--dim); } .t-panel.tally { padding: 10px; }
.vrow { display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 10px; background: #ffffff10; font-size: 17px; border-left: 12px solid var(--c); text-align: left; animation: flip .45s backwards; } .vrow .nm { flex: 1; font-weight: 700; } .vrow .arrow { color: var(--gold); font-weight: 800; }
.vrow .to { display: flex; align-items: center; gap: 6px; font-weight: 800; border-left: 10px solid var(--c2); padding-left: 8px; } @keyframes flip { from { transform: rotateX(90deg); opacity: 0; } }
.vrow .word { white-space: nowrap; font-size: 14px; font-weight: 700; color: #bfe6a8; } .vrow .word.broke { color: #ffb0a0; } @media (max-width: 520px) { .vrow { gap: 6px; } .vrow .word { font-size: 13px; letter-spacing: -.3px; } } .over > button.vrow { min-height: 50px; max-width: 760px; } .tallyrow .t-gauge i { box-shadow: inset 0 0 0 1px #ffffff55; border-radius: 5px; } .tally.coins .n { width: 62px; }
/* (the way on stays in reach however long the page is) */
.over > .foot { position: sticky; bottom: 0; z-index: 2; flex: none; width: min(720px, 100%); padding: 12px 0 4px; background: linear-gradient(#14070c00, #14070c 30%); box-shadow: 0 40px 0 #14070c; } .over > .foot > .btn:only-child { flex: 1; }
/* (a house with little height, on a phone or a sideways iPad: a smaller shield, so that no name is cut off) */
.house { container-type: size; padding: 0 8px; gap: 1px; } @container (max-height: 84px) { .shield { width: 24px; } .crown { font-size: 18px; } }
@container (max-height: 66px) { .shield { width: 17px; } .house b { font-size: 16px; } .house small { line-height: 1; } }
.tallyrow { align-items: center; gap: 8px; font-size: 16px; } .tallyrow .nm { width: 38%; text-align: right; } .tallyrow .t-gauge { flex: 1; height: 16px; } .tallyrow .n { width: 38px; font-weight: 800; }
.events { font-size: 17px; line-height: 1.4; } .events .t-text { padding: 3px 0; border-top: 1px solid #ffffff18; }
.t-toast { bottom: 120px; background: var(--gold); color: var(--ink); padding: 10px 18px; border-radius: 22px; font-weight: 800; font-size: 17px; animation: fadein .15s; max-width: 90%; text-align: center; } @keyframes fadein { from { opacity: 0 } to { opacity: 1 } }
@media (max-width: 520px) { .btn.gold { font-size: 21px; min-height: 60px; } .council { flex-basis: 84%; } .council .s-text { font-size: 15px; } }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.chip { min-width: 54px; min-height: 52px; font-size: 18px; } .btn.wide { width: 100%; max-width: 400px; min-height: 72px; } .t-panel > .btn { align-self: center; width: 100%; max-width: 400px; margin-left: auto; margin-right: auto; } .btn.sm { min-height: 54px; }
.stack .btn { min-height: 70px; } .t-sheet > .btn { width: 100%; max-width: 360px; align-self: center; margin-left: auto; margin-right: auto; }
@media (min-width: 700px) { .t-shade { align-items: center; } .t-sheet { border-radius: 24px; border-bottom: 2px solid var(--gold-d); } }
`;

;
/* ==== games/kingslayer/table.js ==== */
/* =====================================================================
   Kingslayer: its table, laid out from the engine's parts (engine/scene.js): the main menu, the new-game screen, the houses,
   the ravens, the banners, the council cards, the round summaries, and the Rules Lab with Simulate. The numbers shown come from
   the rules in play (GAME_DATA.rules and the lab's changes). The sizes and colours are in theme.js.
   ===================================================================== */
const KingslayerTable = (() => {
  const D = GAME_DATA, E = Engine;
  const clone = o => JSON.parse(JSON.stringify(o)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const kindName = k => (k === 'sovereign' ? 'Sovereign' : 'Assassins'), raven = id => D.ravens.find(r => r.id === id);

  // ---------------- drawings ----------------
  const crest = () => `<svg viewBox="0 0 300 250" role="img" aria-label="Crown and dagger"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".6" stop-color="#e8b84a"/><stop offset="1" stop-color="#a87518"/></linearGradient></defs>
    <path d="M150 238 L136 70 L150 30 L164 70Z" fill="#cfd6df" stroke="#1a0d12" stroke-width="4" stroke-linejoin="round" transform="rotate(14 150 140)"/>
    <rect x="118" y="180" width="64" height="12" rx="5" fill="url(#gg)" stroke="#1a0d12" stroke-width="4" transform="rotate(14 150 186)"/>
    <path d="M60 170 L48 70 L98 112 L150 40 L202 112 L252 70 L240 170Z" fill="url(#gg)" stroke="#1a0d12" stroke-width="6" stroke-linejoin="round"/>
    <rect x="58" y="164" width="184" height="26" rx="6" fill="url(#gg)" stroke="#1a0d12" stroke-width="6"/>
    <circle cx="150" cy="38" r="11" fill="#c8322f" stroke="#1a0d12" stroke-width="4"/><circle cx="48" cy="66" r="9" fill="#3a74c2" stroke="#1a0d12" stroke-width="4"/><circle cx="252" cy="66" r="9" fill="#4e9a43" stroke="#1a0d12" stroke-width="4"/>
    <circle cx="150" cy="177" r="8" fill="#c8322f" stroke="#1a0d12" stroke-width="3"/><circle cx="100" cy="177" r="6" fill="#fff" stroke="#1a0d12" stroke-width="3"/><circle cx="200" cy="177" r="6" fill="#fff" stroke="#1a0d12" stroke-width="3"/></svg>`;

  // ---------------- the rules in play: the 2022 rulebook and the lab's changes, kept on the device ----------------
  const edits = t => t.keep('rules', {}), rules = t => Object.assign(clone(D.rules), clone(edits(t))), changed = t => Object.keys(edits(t)).length;
  function setRule(t, k, val) { const x = edits(t); if (same(val, D.rules[k])) delete x[k]; else x[k] = clone(val); t.save('rules', x); }
  const houses = t => t.keep('houses', D.houseRange.default), level = t => E.Rivals.level(t.keep('level'));
  function rulesText(t) {
    const R = rules(t), tr = R.tracker.join(', ') + (R.trackerWrap ? ', then +' + R.trackerWrap + ' each time round' : '');
    return `# The goal
Be the first house to hold **${R.winCoins} coins**. If several get there together, they all win. Everyone starts with ${R.startCoins}.${R.openVaults ? '' : ' Vaults are secret: they are opened at the end.'}
# A round
- A duration card says **Sovereign** or **Assassins** and how long the arguing lasts (here: a beat of ${R.beatSecs} seconds each, set by the card).
- **Argue.** Tap a house to send it a raven (a ready-made message).${R.bribes ? ' Add coins to make it a bribe.' : ''} Computer houses answer, plot and lie; asking one of them again in the same round adds nothing. “Vote now” skips the wait.
- **Vote.** Everyone flies the banner of one *other* house at the same moment, the sovereign too.
# Sovereign round
- Most votes becomes sovereign. A tie with the sitting sovereign: the sovereign stays. A tie between challengers is decided by rock-paper-scissors (the app draws it).${R.sovereignBlocksByVote ? ' **Lab rule:** the sovereign voting for the top challenger blocks the coup.' : ''}
- **Sovereign stays:** takes the next payout on the tracker (${tr}), the tracker moves on, and ${plural(R.treasuryAddRepeat, 'coin')} from the bank goes into the Royal Treasury.
- **New sovereign:** takes the whole Royal Treasury, then ${R.treasuryAddNew} from the bank is left in it and the tracker resets. Every house that voted for them takes ${R.supporterCoins} from the bank. All council cards are shuffled back.
- ${R.councilEvery === 'round' ? 'Every round' : 'After a coup'} the sovereign names one house to the **small council**: it draws a council card.
# Assassins round
Every house loses ${plural(R.assassinLoss, 'coin')} for each vote it receives (down to an empty vault).
# Small council cards
${R.cards.length} cards are in the game. Each says what it does; the ones that work by themselves do so when the round is counted.
# What this app is
A playtest table, not a replacement for people. Ravens stand in for talking; there is no timer; the computer houses reason from their ravens, past votes and bribes, and some lie. The **Rules Lab** lets you change any number above and **Simulate** has the computer houses play whole games to see what the change does.
# My calls where the rulebook is silent
- Payout tracker numbers, starting coins and the duration cards’ lengths are my guesses; change them in the Rules Lab.
- The sovereign’s own vote counts like anyone’s.
- The empty-vault fee for late voters does not apply: nobody can be late here.`;
  }

  // the same in pictures (rulesText: every rule in words, folded under it)
  function how(t) {
    const R = rules(t), H = ['#c43d3d', '#3f74c9', '#3f9c5a', '#c99a2e'], house = (i, o) => t.chit('🏰', Object.assign({ shape: 'tile', c: H[i] }, o)), coin = n => t.chit(n, { shape: 'round', c: '#ffd45e' }), flag = i => t.chit('⚑', { shape: 'round', c: H[i], ink: '#fff' });
    return t.howTo({ goal: `Be the first house to hold ${R.winCoins} coins.`, steps: [
      { pic: [house(0), '→', t.bunch(['🐦‍⬛'], R.bribes ? 'or a bribe' : 'a word'), '→', house(1)], title: 'Argue', text: 'Tap a house to send it a raven. Promise, plot, lie.' },
      { pic: [flag(0), flag(2), flag(3), '→', house(1, { ring: true })], title: 'Vote, all at once', text: 'Everyone flies the banner of one other house.' },
      { pic: [house(1, { ring: true }), '→', '👑', '+', t.bunch(['💰'], 'the Treasury')], title: 'The most votes rules', text: `A new sovereign takes the Royal Treasury. Each house that backed them gets ${plural(R.supporterCoins, 'coin')}.` },
      { pic: R.tracker.slice(0, 4).flatMap((n, i) => (i ? ['→', coin(n)] : [coin(n)])), title: 'Stay on the throne', text: 'A sovereign who stays takes more each time.' },
      { pic: [flag(0), flag(2), '→', house(3, { off: true }), t.bunch([coin('−' + 2 * R.assassinLoss)], 'two votes')], title: 'Assassins round', text: `Nobody rules. Each vote costs the house it names ${plural(R.assassinLoss, 'coin')}.` },
      { pic: ['👑', '→', t.chit('📜', { c: '#f0e2bd', note: 'Council' }), '→', house(2)], title: 'The small council', text: `${R.councilEvery === 'round' ? 'Every round' : 'After a coup'} the sovereign gives one house a card with a power.` },
    ], more: rulesText(t) });
  }

  // ---------------- the main menu, and the new-game screen ----------------
  const btn = (t, text, o, look) => t.button(text, Object.assign({ look: 'btn' + (look ? ' ' + look : '') }, o));
  const LEVELS = () => E.Rivals.levels.map(l => [l.id, l.name, { casual: 'Plots clumsily', skilled: 'Remembers favours', master: 'Holds grudges, hunts bribes' }[l.id]]);
  // the engine's seats: you, then a computer player for each other house (named after its house once the game is dealt; online, a friend can take one over)
  function playersFor(t) {
    const n = Math.max(D.houseRange.min, Math.min(D.houseRange.max, houses(t)));
    return [{ kind: 'human', name: 'You' }].concat(Array.from({ length: n - 1 }, (_, k) => ({ kind: 'bot', name: 'House ' + (k + 2), level: level(t) })));
  }
  const start = t => ({ players: playersFor(t), options: { houses: houses(t), level: level(t), rules: clone(edits(t)) } });
  const back = t => btn(t, '‹ Back', { set: { screen: 'menu' }, also: () => { if (lab.stop) lab.stop(); } }, 'sm alt');
  function front(t) {
    if (t.v.screen !== 'menu') return t.v.screen === 'lab' ? labScreen(t) : setup(t);
    const kept = t.savedGame(), going = !!kept && !kept.over, n = changed(t);
    return t.screen([
      t.library('libback'), t.art('crest', [], 'crest'), t.title('Kingslayer', 'big'), t.text('A negotiation game of thrones. Swear, bribe, betray, take the crown.', 'sub'),
      t.col([
        going ? btn(t, 'Continue', { do: 'continue' }, 'gold') : null, btn(t, 'Take the throne', { set: { screen: 'setup' } }, going ? '' : 'gold'),
        btn(t, `Rules Lab & Simulate${n ? ` · ${n} changed` : ''}`, { set: { screen: 'lab' } }),
        t.row([btn(t, 'How to play', { open: 'how' }, 'alt'), btn(t, 'Settings', { do: 'settings' }, 'alt'), t.achievements('btn alt')], 'halves'),
      ], 'stack'),
      t.credits(),
    ], { look: 'menu', whole: true, grow: 1.45 });          // (without a saved game only the last small line is cut on a sideways iPad, as in the original)
  }
  const keep = (name, v) => ({ run: t => t.save(name, v) }), chips = (t, now, list, name) => t.choice(now, list, v => keep(name, v), 'row');
  function setup(t) {
    const n = changed(t), teach = t.tips.on();
    return t.screen([
      t.row([back(t), t.title('New game')], 'top'),
      t.setUp({
        who: { ask: 'Who wants the throne?', note: { online: 'Each on your own device. You send a link, and friends take the computer houses.' } },
        asks: [
          { ask: 'How many houses?', kids: t.pick(houses(t), Array.from({ length: D.houseRange.max - D.houseRange.min + 1 }, (_, i) => [D.houseRange.min + i, String(D.houseRange.min + i)]), v => keep('houses', v), { name: 'houses' }) },
          { ask: `The ${houses(t) - 1} computer houses`, kids: t.pick(level(t), LEVELS().map(l => l.slice(0, 2)), v => keep('level', v), { name: 'level' }), note: LEVELS().find(l => l[0] === level(t))[2] + '.' },
        ],
        more: { now: [n ? plural(n, 'rule') + ' changed' : 'The 2022 rulebook', teach ? 'Teach me' : ''].filter(Boolean), asks: [
          { ask: 'Rules', kids: btn(t, 'Open the Rules Lab', { set: { screen: 'lab' } }, 'sm alt'), note: n ? `**${plural(n, 'rule')} changed** from the 2022 rulebook.` : 'The 2022 rulebook (with my guesses where it is silent).' },
          { ask: 'Teach me', kids: t.pick(teach, [[true, 'On'], [false, 'Off']], v => ({ run: () => t.tips.set(v) }), { small: true }), note: 'Short tips the first time something comes up.' },
        ] },
        play: start(t), word: 'Begin', look: 'btn gold',
      }),
    ], { look: 'setup', whole: true, grow: t.setGrow });
  }

  // ---------------- the Rules Lab ----------------
  const cap = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  // one rule: its name and its control
  function control(t, c) {
    const val = rules(t)[c.key], chg = !same(val, D.rules[c.key]), chip = (text, on, change, o) => t.button(text, Object.assign({ look: 'chip', on, run: () => setRule(t, c.key, change()) }, o));
    const list = change => () => { const a = clone(val); change(a); return a; }, act = change => ({ run: () => setRule(t, c.key, change()) });
    const deck = change => list(a => { change(a); if (!a.some(x => x.kind === 'sovereign')) a[0].kind = 'sovereign'; });          // (a deck with no Sovereign card has no game in it)
    const right = {
      num: () => t.stepper(val, act(() => cap(val - c.step, c.min, c.max)), act(() => cap(val + c.step, c.min, c.max))),
      toggle: () => chip(val ? 'On' : 'Off', val, () => !val),
      choice: () => t.row(c.options.map(o => chip(o[1], val === o[0], () => o[0])), 'wrapchips'),
      list: () => t.row(val.map((x, i) => chip(String(x), true, list(a => { a[i] = a[i] >= c.max ? c.min : a[i] + 1; }))).concat(chip('＋', false, list(a => a.push(a.length ? a[a.length - 1] + 1 : 1))), chip('－', false, list(a => { if (a.length > 1) a.pop(); }))), 'wrapchips'),
    }[c.kind];
    const below = {
      duration: () => t.col(val.map((d, i) => t.row([
        chip(kindName(d.kind), d.kind !== 'assassins', list(a => { a[i].kind = a[i].kind === 'sovereign' ? 'assassins' : 'sovereign'; if (!a.some(x => x.kind === 'sovereign')) a[i].kind = 'sovereign'; }), { look: 'chip kind' }),
        t.stepper(`${d.secs} s`, act(list(a => { a[i].secs = cap(a[i].secs - 30, 30, 180); })), act(list(a => { a[i].secs = cap(a[i].secs + 30, 30, 180); })), 'secs')], 'ctl plain tight'))
        .concat(t.row([chip('＋ Add a card', false, list(a => { if (a.length < 12) a.push({ kind: 'sovereign', secs: 90 }); })), chip('－ Remove the last', false, deck(a => { if (a.length > 2) a.pop(); }))], 'row')), 'deck'),
      cards: () => t.row(Object.keys(D.cards).map(id => chip(D.cards[id].title, val.includes(id), () => Object.keys(D.cards).filter(k => (k === id ? !val.includes(k) : val.includes(k))))), 'wrapchips left'),
    }[c.kind];
    return t.row([t.text(c.label + (chg ? ' · changed' : ''), 'label'), right && right(), below && below()], 'ctl' + (chg ? ' chg' : ''));
  }
  // Simulate: the computer houses play whole games on the 2022 rules and on yours (it goes on while you look at another part of the lab)
  const lab = { set: { houses: 6, level: 'skilled', games: 100 }, sim: null, base: {}, stop: null };
  function simulate(t) {
    const S = Object.assign({}, lab.set), key = JSON.stringify(S), o = { houses: S.houses, level: S.level, games: S.games, seed: 7 }, show = () => { if (t.root.isConnected && t.v.screen === 'lab') t.redraw(); };
    const sim = lab.sim = { running: true, progress: 0, base: lab.base[key] || null, mine: null }, from = sim.base ? 0 : 0.5;
    const mine = () => { lab.stop = Sim.run(rules(t), o, p => { sim.progress = from + p * (1 - from); show(); }, r => { sim.mine = r; sim.running = false; show(); }); };
    if (sim.base) mine(); else lab.stop = Sim.run({}, o, p => { sim.progress = p * 0.5; show(); }, r => { sim.base = lab.base[key] = r; mine(); });
  }
  const one = v => v.toFixed(1), pct = v => Math.round(v * 100) + '%', points = d => Math.round(d * 100) + ' pts';
  const METRICS = [
    ['Rounds per game (average)', 'avgRounds', one, one], ['Shortest 10% / median / longest 10%', null, r => r.p10 + ' / ' + r.median + ' / ' + r.p90],
    ['Sovereign rounds that were a coup', 'coupShare', pct, points], ['Rounds that were Assassins', 'assassinShare', pct, points],
    ['Winner held the throne at the end', 'winnerWasSov', pct, points], ['Won by a sovereign who stayed on', 'winByStaying', pct, points],
    ['Starting sovereign won', 'startSovWin', pct, points], ['Winner’s coins', 'avgWinnerCoins', one, one], ['Other houses’ coins at the end', 'avgOthersCoins', one, one], ['Games ending in a tie', 'ties', pct, points],
  ];
  function compared(t, a, b) {
    return t.table([{ head: true, cells: ['', '2022 rules', 'Your rules'] }].concat(METRICS.map(([label, k, f, d]) => {
      const by = k ? b[k] - a[k] : 0;
      return [label, f(k ? a[k] : a), [f(k ? b[k] : b), Math.abs(by) > 1e-9 ? ['\n', t.token(`${by > 0 ? '▲' : '▼'} ${d(Math.abs(by))}`, 'd')] : null]];
    }), [['Games finished', `${a.finished}/${a.games}`, `${b.finished}/${b.games}`]]), { look: 'cmp' });
  }
  function simPanel(t) {
    const S = lab.set, sim = lab.sim, set = k => v => ({ run: () => { S[k] = v; } }), done = sim && !sim.running && sim.base && sim.mine;
    return t.panel([t.title('Simulate', 'h3'), t.text('The computer houses play whole games on your rules and on the 2022 rules, so you can see what an idea does.', 'hint'),
      t.choice(S.houses, [4, 6, 8, 10].map(n => [n, `${n} houses`]), set('houses'), 'row'), t.choice(S.level, LEVELS().map(l => l.slice(0, 2)), set('level'), 'row'), t.choice(S.games, [50, 100, 300].map(n => [n, `${n} games`]), set('games'), 'row'),
      btn(t, 'Run the simulation', { run: () => simulate(t), off: !!(sim && sim.running) }, 'gold'),
      sim && sim.running ? [t.gauge(sim.progress), t.text(`The computer houses are playing… ${Math.round(sim.progress * 100)}%`, 'hint')] : null,
      done ? [compared(t, sim.base, sim.mine), t.text(`${S.games} games each, ${S.houses} computer houses at ${TL.rivals.name(S.level)}. Same dice and seats for both. Computer houses are not people: read the swing, not the exact number.${same(rules(t), D.rules) ? ' (You have not changed any rules yet, so both columns match.)' : ''}`, 'hint')] : null]);
  }
  function labScreen(t) {
    const presets = t.keep('presets', []), note = t.keep('note', ''), drop = i => presets.filter((_, k) => k !== i);
    const savePreset = () => { const name = (t.v.preset || '').trim() || 'Preset ' + (presets.length + 1); t.save('presets', presets.concat({ name, rules: clone(edits(t)), note: t.keep('note', '') })); t.v.preset = '';          // (the note as it stands now: typing one does not draw the page again)
      t.toast('Saved “' + name + '”', 1600); };
    return t.screen([
      t.row([back(t), t.title('Rules Lab'), btn(t, 'Reset to 2022', { run: () => t.save('rules', {}), off: !changed(t) }, 'sm alt')], 'top'),
      t.scroll([
        t.panel([t.text('Change any rule, then **Simulate** to see what it does or **Play** to feel it. Your changes are kept on this device.', 'hint'), btn(t, 'Play with these rules', { set: { screen: 'setup' } }, 'gold')]),
        simPanel(t),
        t.panel([t.title('Rules', 'h3'), D.lab.map(c => control(t, c))]),
        t.panel([t.title('Notes & presets', 'h3'), t.field(note, (_, v) => t.save('note', v), { lines: 3, hint: 'What are you testing?', key: 'note' }),
          t.row([t.field(t.v.preset, (_, v) => { t.v.preset = v; }, { hint: 'Preset name', key: 'preset' }), btn(t, 'Save', { run: savePreset }, 'sm')], 'row one'),
          presets.map((p, i) => t.row([t.text([`**${p.name}**`, p.note || ''].join('\n'), 'label'), t.button('Load', { look: 'chip', run: () => { t.save('rules', clone(p.rules)); t.save('note', p.note || ''); } }), t.button('✕', { look: 'chip', label: 'Delete', run: () => t.save('presets', drop(i)) })], 'ctl preset'))]),
      ]),
    ]);
  }

  // ---------------- the table ----------------
  const act = a => ({ move: { move: 'act', args: { a } } }), summaryDue = v => !!(v.g.last && v.ack < v.g.last.round && (v.g.phase === 'name' || v.g.phase === 'over' || v.g.round > v.g.last.round));
  // what tapping another house does now
  function tapHouse(t, s, i) {
    const me = t.me, m = t.v.mode, sure = E.pending(s).includes(me);
    if (m && m.type === 'sparrow') return m.a === null ? { set: { mode: { type: 'sparrow', a: i } } } : act({ type: 'sparrow', seat: me, a: m.a, b: i });
    if (m) return act({ type: m.type, seat: me, target: i });
    if (s.phase === 'negotiate') return s.tongues.includes(me) ? { off: true, why: 'Your tongue is cut off.' } : { open: 'raven', arg: i, also: x => { x.v.coins = 0; } };
    if (s.phase === 'vote' && !(me in s.votes) && sure) return t.v.sel === i ? act({ type: 'vote', seat: me, target: i, mow: t.v.mow }) : { set: { sel: i } };
    return s.phase === 'name' && s.sov === me ? act({ type: 'name', seat: me, target: i }) : {};
  }
  function house(t, s, v, i) {
    const h = v.houses[i], sov = i === s.sov, mine = i === t.me, ravens = v.msgs.filter(m => m.round === s.round && m.from === i && m.to === t.me).length, voted = s.phase === 'vote' && (v.voted || []).includes(i);
    const wanted = !mine && (!!t.v.mode || (s.phase === 'name' && s.sov === t.me && t.view.ack >= (s.last ? s.last.round : 0)));
    const note = [mine ? 'Your house' : '', sov ? 'Sovereign' : '', h.coins !== null ? `🪙 ${h.coins}` : '', h.handCount ? `📜${h.handCount}` : '', voted ? 'banner flown' : '', !mine && h.open ? h.hand.map(c => (c ? D.cards[c].title : '')).join(', ') : ''].filter(Boolean).join(' · ');
    return t.button(h.name, Object.assign({ note, key: 'house-' + i, icon: t.token('', 'shield'), look: ['house', sov ? 'sov' : '', t.v.sel === i && s.phase === 'vote' ? 'sel' : '', wanted ? 'target' : '', voted ? 'voted' : ''].filter(Boolean).join(' '), style: { '--c': h.color },
      kids: [sov ? t.token('👑', 'crown') : null, ravens ? t.token(`✉ ${ravens}`, 'badge') : null] }, mine ? { off: true } : tapHouse(t, s, i)));
  }
  // whose banner a house flies: a line
  const line = (t, v, i, to, word, o, make) => (make || t.row)(make ? null : [], Object.assign({ look: 'vrow' }, o, { style: Object.assign({ '--c': v.houses[i].color }, (o || {}).style), kids: [t.text(v.houses[i].name + ((o || {}).you ? ' (you)' : ''), 'nm'), (o || {}).word || null, to === undefined ? null : [t.token(word, 'arrow'), t.token(v.houses[to].name, { look: 'to', style: { '--c2': v.houses[to].color } })]] }));
  function inbox(t, s, v) {
    if (s.phase === 'vote' && s.flags['late' + t.me]) return t.scroll(Object.keys(v.votes).map(k => line(t, v, k, v.votes[k], 'flies')), 'inbox');
    const list = v.msgs.filter(x => x.round === s.round).reverse(); if (!list.length) return null;
    return t.scroll(list.slice(0, 6).map(x => {
      const mine = x.from === t.me, o = v.houses[mine ? x.to : x.from];
      return t.box([`${mine ? 'You → ' : ''}${o.name}: “${raven(x.msg).text}”`, x.coins ? t.text(`${mine ? 'you paid' : 'paid you'} ${x.coins} 🪙`, 'paid') : null], { look: 'raven', style: { '--c': o.color } });
    }), 'inbox');
  }
  function councilCard(t, s, v, id) {
    const c = D.cards[id], me = t.me, sovereign = s.dur.kind === 'sovereign', mode = type => ({ set: { mode: { type, a: null } } }); let b = null;
    if (s.phase === 'negotiate' && !t.v.mode) {
      if (c.hook === 'armed' && sovereign) b = ['Play it for this round', act({ type: 'play', seat: me, card: id })];
      else if (c.hook === 'accuse' && !s.sparrowUsed.includes(me)) b = ['Accuse two houses', mode('sparrow')];
      else if (c.hook === 'whispers') b = !v.houses[me].open ? ['Reveal and peek at the council', act({ type: 'reveal', seat: me })] : s.flags['tg' + me] ? null : ['Cut off a tongue', mode('tongue')];
      else if (c.hook === 'steal') b = ['Steal a house’s cards', mode('execute')];
    }
    if (s.phase === 'vote' && !(me in s.votes)) {
      if (c.hook === 'lateVote' && !s.flags['late' + me] && E.pending(s).length > 1) b = ['Vote last, after seeing the others', act({ type: 'vote', seat: me, late: true })];
      if (c.hook === 'extraVotes' && sovereign) b = [t.v.mow ? '✓ Revealed with my vote' : `Reveal with my vote (+${c.votes})`, { set: { mow: !t.v.mow }, on: t.v.mow }];
    }
    return t.card({ type: c.type, title: c.title, text: c.text }, { look: 'council', key: 'card-' + id, kids: b ? btn(t, b[0], b[1]) : null });
  }
  function actions(t, s, v) {
    const m = t.v.mode, me = t.me, say = text => t.text(text, 'say'), late = s.flags['late' + me];
    if (m) return [say({ sparrow: m.a === null ? 'High Sparrow: tap the first house' : 'Now tap the second house', tongue: 'Tap the house to silence', execute: 'Tap the house whose cards you steal' }[m.type]), btn(t, 'Cancel', { set: { mode: null } }, 'sm alt')];
    if (s.phase === 'negotiate') return [say(s.tongues.includes(me) ? 'Your tongue is cut off: no ravens until the vote.' : `Tap a house to send a raven${s.rules.bribes && v.houses[me].coins ? ' (and coins as a bribe)' : ''}.`),
      t.row([btn(t, s.beat < s.maxBeat ? 'Listen: next beat' : 'Time! To the vote', act({ type: 'beat', seat: me })), btn(t, 'Vote now', act({ type: 'early', seat: me }), 'gold')], 'row')];
    if (s.phase === 'vote') {
      const assassins = s.dur.kind === 'assassins';
      if (me in s.votes) return say('Banner flown. Waiting for the others…');
      if (t.v.sel === null) return say((assassins ? 'Tap the house that should **lose a coin**.' : 'Tap the house whose banner you fly.') + (late ? ' (You see how the others voted.)' : ''));
      return say(`Tap **${v.houses[t.v.sel].name}** again to ${assassins ? 'send the assassins' : 'fly their banner'}${t.v.mow ? ' (Master of War revealed)' : ''}.`);
    }
    return say(s.phase === 'name' && s.sov === me ? 'You are the sovereign: tap a house to name it to the small council.' : '…');
  }
  function screen(t) {
    const s = t.view.g, v = E.viewFor(s, t.me), me = v.houses[t.me], order = v.houses.map((_, i) => i).filter(i => i !== t.me).concat(t.me);
    const sub = { negotiate: `Argue · beat ${s.beat} of ${s.maxBeat}`, vote: 'Fly a banner', after: 'The banners are up' }[s.phase] || 'Round counted', small = (label, value, look) => t.box([t.text(label, 'small'), t.text(value, 'big')], look);
    return [t.screen([
      t.bar([t.menuButton('menubtn'), t.box([t.text(`Round ${s.round} · ${s.dur.kind === 'sovereign' ? 'Sovereign vote' : 'Assassins'}`, 'big'), t.token(sub, 'sub')], 'status'), t.score(`🪙 ${me.coins}`, undefined, { look: 'vault', label: 'Your vault' })]),
      t.row([small('Royal Treasury', `🪙 ${s.treasury}`), small('Next payout', String(E.payoutAmount(s, s.tracker))), small('Duration card', `${kindName(s.dur.kind)} · ${s.dur.secs}s`, 'dur ' + s.dur.kind)], 'throne'),
      t.grid(order.map(i => house(t, s, v, i)), { look: 'houses', style: { '--cols': t.W < 560 ? 2 : 3 } }),
      inbox(t, s, v),
      t.row([me.hand.map(id => councilCard(t, s, v, id)), s.armed.filter(a => a.seat === t.me).map(a => t.card({}, { look: 'council none', key: 'played-' + a.id, kids: `Played this round:\n${D.cards[a.id].title}` })),
        me.hand.length || s.armed.some(a => a.seat === t.me) ? null : t.card({}, { look: 'council none', kids: 'No council card.\nThe sovereign may name you to the small council.' })], 'hand'),
      t.col(actions(t, s, v), 'actions'),
    ], 'game'), summaryDue(t.view) ? summary(t, s, v) : s.phase === 'after' && E.pending(s).includes(t.me) ? lordCommander(t, s, v) : null];
  }

  // ---------------- the round summary, and the Lord Commander ----------------
  // a house that promised you its support this round, and what it did (a vote the Lord Commander changed says nothing about it)
  function word(t, s, v, L, i) {
    if (i === t.me || L.forced === i || !v.msgs.some(m => m.round === L.round && m.from === i && m.to === t.me && raven(m.msg).intent === 'pledge')) return null;
    const kept = L.kind === 'assassins' ? L.votes[i] !== t.me : L.votes[i] === t.me; return t.token((kept ? '✓ kept ' : '✗ broke ') + (t.W < 560 ? 'word' : 'their word'), kept ? 'word' : 'word broke');
  }
  const tally = (t, hs, tallied, look) => { const most = Math.max(1, ...tallied); return t.panel(hs.map((h, i) => ({ i, n: tallied[i] })).filter(x => x.n || look || (t.W >= 560 && hs.length < 7)).sort((a, b) => b.n - a.n).map(({ i, n }) => t.row([t.token(hs[i].name, 'nm'), t.gauge(n / most, { colour: hs[i].color }), t.token(look === 'coins' ? `🪙 ${n}` : String(n), 'n')], 'tallyrow')), 'tally' + (look ? ' ' + look : '')); };
  function summary(t, s, v) {
    const L = s.last, hs = v.houses, over = s.phase === 'over', name = i => hs[i].name + (i === t.me ? ' (you)' : '');
    const title = L.outcome === 'assassins' ? 'The assassins strike' : `${hs[L.winner].name} ${L.outcome === 'repeat' ? 'stays sovereign' : 'takes the throne'}`;
    return t.scroll([
      over ? [t.title(`👑 ${s.winners.map(name).join(' and ')} ${s.winners.length > 1 ? 'win' : 'wins'}!`), t.text(`${s.winners.includes(t.me) ? 'Your savvy and ruthlessness have broken your fellow houses.' : 'They will despise you, and you them.'} ${s.round} rounds.`, 'quip'), t.title('The vaults are opened', 'h3'), tally(t, hs, s.houses.map(h => h.coins), 'coins')] : null,
      t.title(over ? 'Last round' : `Round ${L.round}: ${title}`), L.rps ? t.text('Challengers tied: rock-paper-scissors decided it.', 'say') : null,
      hs.map((h, i) => line(t, v, i, L.votes[i], L.kind === 'assassins' ? 'strikes' : 'flies', { you: i === t.me, word: word(t, s, v, L, i), style: { 'animation-delay': i * 90 + 'ms' } })),
      tally(t, hs, L.tally),
      t.col(L.events.concat(`**Your vault: ${L.before[t.me]} → ${hs[t.me].coins}**`).map(e => t.text(e)), 'events'),
      over ? t.row([btn(t, 'Play again', { do: 'again' }, 'gold'), btn(t, 'Menu', { do: 'home' }), changed(t) ? btn(t, 'Rules Lab', { do: 'home', at: { screen: 'lab' } }, 'alt') : null], 'row foot') : t.row(btn(t, 'Continue', { move: { move: 'read' } }, 'gold'), 'foot'),
    ], { look: 'over', key: 'summary-' + L.round });
  }
  function lordCommander(t, s, v) {
    const who = t.v.voter, me = t.me, pick = (i, to, o) => line(t, v, i, to, 'flies', o, t.button);
    return t.scroll([
      t.title('The banners are up'), tally(t, v.houses, v.houses.map((_, i) => Object.values(s.votes).filter(x => x === i).length)), t.text(who === null ? 'You hold the Lord Commander: tap a vote to change it…' : `…and tap who ${v.houses[who].name} will vote for instead.`, 'say'),
      who === null ? Object.keys(s.votes).map(Number).filter(k => k !== me).map(k => pick(k, s.votes[k], { set: { voter: k } })) : v.houses.map((h, i) => (i === who ? null : pick(i, undefined, act({ type: 'lc', seat: me, voter: who, target: i })))),
      t.row(btn(t, who === null ? 'Keep every vote' : 'Back', who === null ? act({ type: 'lc', seat: me, pass: true }) : { set: { voter: null } }, 'gold'), 'foot'),
    ], { look: 'over', key: 'commander' });
  }

  // ---------------- the pop-ups ----------------
  const close = (t, text, look) => btn(t, text, { close: true }, look);
  const sheets = {
    raven(t, to) {
      const s = t.view.g, h = s.houses[to], me = s.houses[t.me], n = t.v.coins, step = d => ({ set: { coins: cap(n + d, 0, me.coins) } });
      return { kids: [t.title('Raven to ', { note: 'House ' + h.name, look: 'to-house', style: { '--c': h.color === '#222' ? '#fff' : h.color } }),
        s.rules.bribes ? t.row([t.text('Bribe', 'label'), t.stepper(n, step(-1), step(1)), t.token(`🪙 of ${me.coins}`)], 'ctl plain') : null,
        t.row(D.ravens.map(r => t.button(r.text, Object.assign({ look: 'chip', shut: true }, act({ type: 'raven', seat: t.me, to, msg: r.id, coins: n })))), 'ravens'), close(t, 'Never mind', 'alt')] };
    },
    how: t => ({ kids: [how(t), close(t, 'Got it', 'gold')] }),
    tip: (t, q) => ({ title: q.title, kids: [t.text(q.text, 'words'), close(t, 'Got it', 'gold'), q.more ? btn(t, 'Full rules', { open: 'how' }, 'alt') : null] }),
  };
  const menu = t => t.menu([t.text(`Rules in this game: ${changed(t) ? changed(t) + ' changed from the 2022 rulebook' : 'the 2022 rulebook'}. Council cards: ${rules(t).cards.map(id => D.cards[id].title).join(', ')}.`, 'hint'),
    'settings', 'engine', btn(t, 'Main menu', { do: 'home' }), close(t, 'Back to the table', 'alt')], 'btn');
  // the first time something comes up
  function tip(t) {
    const s = t.view.g; if (s.phase !== 'negotiate' || summaryDue(t.view)) return null;
    return [s.round === 1 ? { key: 'first', more: true, title: 'Your first round', text: 'Argue first: tap a house to send it a raven, with coins if you want to bribe. When everyone is ready, you each fly one other house’s banner at the same time. A new sovereign takes the Royal Treasury, and everyone who backed them gets a coin.' } : null,
      s.dur.kind === 'assassins' ? { key: 'assassins', title: 'Assassins round', text: 'This round nobody becomes sovereign. Each vote a house receives costs it coins, so vote for the house you want to hurt, and make friends so they do not vote for you.' }
        : s.houses[t.me].hand.length ? { key: 'card', title: 'A council card', text: 'The sovereign named you to the small council. The card says what it does; some work by themselves, others have a button on the card.' } : null];
  }

  const START = { sel: null, mow: false, mode: null, voter: null };          // what a move, or a game from elsewhere, clears
  return {
    who: { bot: true, online: true },
    versus: { now: true, start },          // (Play online: a friend takes a seat, in the game as it is set up)
    css: typeof KingslayerTheme === 'string' ? KingslayerTheme : '', art: { crest }, screen, front, sheets, menu, tip, tipKey: 'tip-*',
    vars: () => Object.assign({ screen: 'menu', coins: 0, preset: '' }, START), fresh: t => Object.assign(t.v, START),
    // once: what the original game kept (its settings, the lab's changes, notes and presets, and the tips already seen) comes along
    carry: ['rules', 'note', 'presets', 'houses', 'level', 'teach', 'tip-first', 'tip-assassins', 'tip-card'].map(k => ['look-' + k, 'kingslayer-' + k]),
    errors(e, m, t) { t.v.mode = null; return m.args && m.args.a.type === 'vote' && !m.args.a.late ? 'Not allowed' : 'Not allowed: ' + e; },
    after(t, m, was, r) {
      Object.assign(t.v, START); const a = (m.args || {}).a || {}, out = r.out || {}, say = (x, ms) => t.toast(x, ms || 1600), g = t.view.g, o = was && was.g, hs = g.houses;
      if (a.type === 'raven') say('Raven sent' + (a.coins ? ` with ${a.coins} 🪙` : ''));
      if (a.type === 'sparrow') say(out.correct ? `Caught them! ${out.got} coins to you.` : 'Wrong: nobody paid you.');
      // what the other houses did meanwhile: a card used in the open, and who joined the council
      const news = o && o.round === g.round && a.type !== 'sparrow' && !summaryDue(t.view) ? (g.told || []).slice((o.told || []).length) : [];
      if (news.length) say(news.join(' '), 3200);
      if (o && g.round > o.round && g.last && g.last.named !== undefined && g.last.sovAfter !== t.me) say(`${hs[g.last.sovAfter].name} names ${g.last.named === t.me ? 'you' : hs[g.last.named].name} to the small council`, 2400);
      if (a.type === 'reveal') say('Council cards: ' + hs.map((h, i) => (i !== t.me && h.hand.length ? h.name + ': ' + h.hand.map(c => D.cards[c].title).join(', ') : '')).filter(Boolean).join(' · '));
    },
    won: t => { const s = t.view.g, W = s.winners || []; return s.phase !== 'over' ? null : { key: 'over', lost: !W.includes(t.me), words: W.length > 1 ? 'You share the throne!' : 'You win!', note: 'The crown is yours.' }; },
    tips: false, settings: ['tips', 'again'],
    resets: [{ id: 'game' }, { id: 'lab', label: 'Rules Lab', note: 'The rules you changed, your notes and your presets', keys: ['look-rules', 'look-note', 'look-presets'] },
      { id: 'tips', keys: ['look-tip-*'] }, { id: 'choices', note: 'Houses, the computer’s level and Teach me', keys: ['look-houses', 'look-level', 'look-teach'] }],
  };
})();

;
/* ==== games/kingslayer/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). The Rules Lab can make winning as easy as you like (4 coins, say), so a game with changed rules does not count. Why the others: NOTES.md.
(() => {
  const A = TL.achievements, asIs = x => !Object.keys((x.options || {}).rules || {}).length, of = (x, k) => (x.memo[x.seat] || {})[k], won = (s, x, level) => s.g.phase === 'over' && asIs(x) && A.beat(level, x, { winners: s.g.winners || [] });
  A.define('kingslayer', [
    { id: 'hard', tier: 'gold', title: 'The crown is yours', text: `Win a game against the computer on ${TL.rivals.name('master')}, with the rules as they are (nothing changed in the Rules Lab).`, end: true, when: (s, x) => won(s, x, 'master') },
    { id: 'kingslayer', tier: 'platinum', title: 'The Kingslayer', text: 'Take the crown with the Kingslayer card: hold it while the sovereign votes for you. With the rules as they are.', when: (s, x) => asIs(x) && !!of(x, 'slayer') },
    { id: 'no-crown', tier: 'extra', title: 'Power behind the throne', text: `Win on ${TL.rivals.orHarder('skilled')} without ever wearing the crown, with the rules as they are.`, end: true, when: (s, x) => won(s, x, 'skilled') && !x.memo.late && !of(x, 'crown') },
  ], {
    // who has ever been sovereign, and who took the crown with the Kingslayer (the card is gone by the time the votes are counted: everybody's cards are shuffled back in)
    watch: (memo, s, was) => {
      const g = s.g, L = g.last; for (const i of [g.startSov, was.g.sov, g.sov]) (memo[i] || (memo[i] = {})).crown = true;
      if (!L || (was.g.last && was.g.last.round === L.round) || L.kind === 'assassins' || g.sov === L.sovBefore || L.votes[L.sovBefore] !== g.sov) return;
      if (was.g.houses[g.sov].hand.includes('kingslayer')) memo[g.sov].slayer = true;
    },
  });
})();

;
/* ==== games/kingslayer/game.js ==== */
/* =====================================================================
   Kingslayer on the engine (TL.defineGame). The rules, the computer houses and the Rules Lab's simulator are the old
   game's own scripts, unchanged (rules.js is its Engine, bots.js its Bots and Sim), so every game comes out exactly as it
   did; the table is the engine's, laid out in table.js.
   The state is { g, ack, acks }: g is the original game's own state, ack the last round whose summary seat 0 has read (acks:
   the other people's, online). The computer houses play inside each move, as far as the original screen let them (until a
   summary waits for someone, or it is a person's turn). Online, a friend can take over a computer house (handOver) and
   give it back; every move is made by its own seat.
   ===================================================================== */
const KingslayerGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, ME = 0;
  const ackOf = (s, i) => (i > 0 ? (s.acks && s.acks[i]) || 0 : s.ack);
  const people = s => s.g.houses.map((h, i) => (h.human ? i : -1)).filter(i => i >= 0);
  const needSummary = (s, i = ME) => !!(s.g.last && ackOf(s, i) < s.g.last.round && (s.g.phase === 'name' || s.g.phase === 'over' || s.g.round > s.g.last.round));
  const anyNeed = s => people(s).some(i => needSummary(s, i));
  // the original screen's drive(): the computer houses act until a summary waits for someone, the game ends, or nobody else can act
  function houses(s) { for (let k = 0; k < 600; k++) { if (s.g.phase === 'over' || anyNeed(s)) break; if (!B.step(s.g)) break; } }
  // what you could do now (for the tests and the random player): the original screen's buttons
  function candidates(s) {
    const g = s.g, out = [], A = a => out.push({ move: 'act', args: { a: Object.assign({ seat: ME }, a) } }), others = [...Array(g.n).keys()].filter(i => i !== ME);
    if (needSummary(s)) { out.push({ move: 'read' }); return out; }
    if (g.phase === 'negotiate') { A({ type: 'beat' }); A({ type: 'early' }); for (const to of others) A({ type: 'raven', to, msg: D.ravens[(g.round + to) % D.ravens.length].id, coins: 0 }); }
    if (g.phase === 'vote') { for (const target of others) A({ type: 'vote', target, mow: false }); A({ type: 'vote', late: true }); }
    if (g.phase === 'name') for (const target of others) A({ type: 'name', target });
    if (g.phase === 'after') { A({ type: 'lc', pass: true }); }
    for (const id of (g.houses[ME].hand || [])) A({ type: 'play', card: id });
    return out;
  }
  return TL.defineGame({
    id: 'kingslayer', version: 1,
    title: D.title, tagline: 'Argue, bribe and back a sovereign: the first house to the coins wins.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: D.houseRange.max },          // (you and the computer houses; online, a friend can take one over)
    components: KingslayerPieces.components, faces: KingslayerPieces.faces, layout: KingslayerPieces.layout,
    theme: 'wood',
    // the engine's table, in this game's own layout
    table: KingslayerTable,
    ...Engine.Rivals.game,
    // options: { houses, level, rules } as the new-game screen and the Rules Lab chose them
    setup: o => {
      const opt = o.options || {}, ps = o.players || [{ kind: 'human' }], hs = ps.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0);
      const s = { g: E.newGame({ houses: opt.houses, level: opt.level, humans: hs.length ? hs : [ME], rules: opt.rules || {}, seed: o.seed | 0 }), ack: 0, acks: {} }; houses(s); return s;
    },
    seatNames: s => s.g.houses.map(h => h.name),
    // who the game waits on: the people with something to do (a summary to read, a beat, a banner, a name to give)
    active: s => { const p = people(s), w = p.filter(i => needSummary(s, i) || E.pending(s.g).includes(i)); return w.length ? w : [p[0] === undefined ? ME : p[0]]; },
    handOver(s, seat, person) {
      const h = s.g.houses[seat]; if (!h) return 'no such house';
      if (person) { if (h.human) return 'a person plays that house'; h.human = true; s.g.humans = people(s); if (!s.acks) s.acks = {}; s.acks[seat] = s.g.last ? s.g.last.round : 0; return; }
      if (!h.human || seat === ME) return 'that house is not a person\'s'; h.human = false; s.g.humans = people(s); if (s.acks) delete s.acks[seat]; houses(s);
    },
    isOver: () => false,          // (the original's own end: the last summary, with Play again)
    // steel, wax and parchment in a stone hall: low and dry, and metal only when somebody is in danger
    soundBook: ({ noise, wood, metal, at }) => ({
      raven: { level: 2.21, v: [0, .1, .19, .275, .35].flatMap((t, i) => at(t, [noise(.085, .75 - i * .12, { bp: [420, 1150], q: 1.1, a: .035 }), noise(.05, .22 - i * .03, { bp: 2600, q: .8, a: .02 })])), cents: 120, db: 1.5 },
      seal: { level: 1.4, v: [noise(.12, .22, { bp: [3800, 2400], q: .8, a: .03 })].concat(at(.13, [{ w: 'sine', f: [190, 95], d: .16, g: .5, a: .002 }, noise(.05, 1.1, { bp: 760, q: .9 }), noise(.09, .5, { bp: 1700, q: .7, a: .02 })])), cents: 60, db: 1 },
      vote: { level: 0.8, v: [{ w: 'sine', f: [150, 72], d: .3, g: .5, a: .002 }, noise(.05, 1.3, { bp: 950, q: .8 })].concat(wood(330, .13, .5), wood(690, .07, .35), at(.11, [noise(.2, .22, { bp: [900, 1700], q: .8, a: .06 })]), at(.17, [{ w: 'sine', f: [140, 75], d: .2, g: .2, a: .004, lp: 600 }])), cents: 70, db: 1 },
      blade: { level: 0.32, v: [noise(.3, .5, { bp: [2400, 6800], q: 1.6, a: .14 })].concat(at(.2, metal(1130, 1.5, .24)), at(.2, metal(1137, 1.2, .14)), at(.2, [noise(.012, .5, { hp: 3000 })])), cents: 50, db: 1, room: 'cue' },
      crown: { level: 0.69, v: metal(690, 1.1, .34).concat(metal(702, .9, .2), [{ w: 'sine', f: [120, 50], d: .8, g: 1, a: .002 }, noise(.07, .6, { bp: 520, q: .8 }), noise(.9, .16, { lp: [1400, 300], a: .05 })], at(.09, wood(420, .08, .3))), room: 'moment' },
    }),
    soundFor(before, after, mv, seat) {
      const g = before.g, h = after.g, a = mv.args && mv.args.a || {}, out = [], me = Math.max(0, seat), mail = (h.msgs || []).slice((g.msgs || []).length).filter(m => m.to === me && m.from !== me), L = h.last && (!g.last || h.last.round !== g.last.round) ? h.last : null;
      if (a.type === 'raven') out.push('raven', ...(a.coins > 0 ? [{ name: 'coin', after: 350 }] : []));
      if (a.type === 'sparrow') out.push(h.houses[me].coins > g.houses[me].coins ? 'good' : 'miss');
      if (['play', 'reveal'].includes(a.type) || (a.type === 'lc' && !a.pass)) out.push('flip'); if (a.type === 'execute' || a.type === 'tongue') out.push('blade'); if (a.type === 'vote') out.push('vote');
      if (a.type === 'name') out.push('seal');
      // everybody's banners go up one after another, and then what they came to: the crown changes heads, or the assassins come
      if (L) { const n = Math.min(4, Object.keys(L.votes).length - 1); for (let i = 0; i < n; i++) out.push({ name: 'vote', after: 260 + i * 170, far: true }); const t = 420 + n * 170; if (L.outcome === 'assassins') out.push({ name: 'blade', after: t }); else if (L.outcome === 'new') out.push({ name: 'crown', after: t }); else out.push({ name: 'coin', after: t }); }
      if (h.last && h.last.named !== undefined && a.type !== 'name' && (L || g.last.named === undefined)) out.push({ name: 'seal', after: L ? 1900 : 300, far: true });
      if (mail.length && !L) out.push({ name: 'raven', after: 500, far: true }); return out;
    },
    moves: {
      // (every house may act whenever the original rules let it: a raven, a card; the rules themselves refuse the rest)
      act: { anytime: true, run: (s, m, c) => { const seat = c && c.seat >= 0 ? c.seat : ME; if (!s.g.houses[seat] || !s.g.houses[seat].human) return 'not your house'; const a = Object.assign({}, m.a || {}, { seat }), r = E.apply(s.g, a); if (!r.ok) return r.error; houses(s); return r; } },
      read: { anytime: true, run: (s, m, c) => { const seat = c && c.seat >= 0 ? c.seat : ME; if (!s.g.last) return 'nothing to read'; if (seat > 0) { if (!s.acks) s.acks = {}; s.acks[seat] = s.g.last.round; } else s.ack = s.g.last.round; houses(s); } },
    },
    candidates: s => candidates(s),
    viewFor: (s, seat) => ({ g: s.g, ack: ackOf(s, seat > 0 ? seat : ME) }),
    describe: m => (m.args && m.args.a && m.args.a.type) || m.move,
    // what Undo may not take back: whatever told you something: the houses' answers and votes, cards that came to you, a card drawn or shuffled
    undoStops: TL.changed(s => { const g = s.g, ps = people(s); return [g.rng, g.round, g.beat, g.phase, g.deck.length, (g.msgs || []).filter(m => !ps.includes(m.from)).length, ps.map(i => (g.houses[i].hand || []).length), (g.sparrowUsed || []).length, (g.whispered || []).length]; }),
  });
})();

;
