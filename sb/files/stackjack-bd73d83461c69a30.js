/* ==== games/stackjack/data.js ==== */
/* Stackjack: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// ---- THE RULES AND THE CARDS: everything a rule or a card is lives here; the engine below only does what this says ----
const GAME_DATA = {
  title: 'Stackjack',
  tagline: 'Stack the deck. Hit 21.',
  rules: {
    target: 21,                    // the number you try to reach without going over
    WIN_POINTS: 21, QUICK_WIN_POINTS: 13,   // the game ends at the end of a round in which someone has exactly this many points (points that would take you past it are not scored)
    WILDCARD_COPIES: 2,             // how many of each wildcard are in the wild deck
    /* points for each place in a round, by the number of players (a busted player scores 0) */
    POINTS_BY_PLACE: { 2: [2, 1], 3: [3, 2, 1], 4: [4, 3, 2, 1], 5: [5, 4, 3, 2, 1], 6: [6, 5, 4, 3, 2, 1] },
    minPlayers: 2, maxPlayers: 6,
    marketPerPlayer: 1,            // wildcards dealt face up for each player, in each row
    picksPerPlayer: 2,             // everyone drafts this many: one from each row (a new row is dealt for each pick)
    NUMBER_COPIES: 1,              // copies of each number card in a starting deck
    OPENING_CARDS: 3,              // cards each player starts a round with, face up in their line (Patrick, Dec 25; the original: 2)
    sideBetBonus: 1,               // Side Bet: a bust scores the last-place entry plus this (only when at least one other player also busted)
    getawayTotal: 17,              // Getaway Car: your total becomes this
    passDelayMs: 800,              // a computer player answers a question about this often
    aiTurnMs: 900,                 // a computer player decides at once on its turn; the move before it shows for this long (milliseconds)
    nextPickMs: 400,               // several people at one screen: how long a pick in the draft shows before the next person's
  },
  ai: {
    // The library's levels (engine/modules/rivals.js: their names stand there), all three at one table. casual: draws on up to hitAtMost, without counting, and uses a card it might use only
    // now and then (uses); skilled counts its chances, with every point worth the same (pointWorth); master plays the rest of the round out in its head (playsOut; ai.js says how it thinks)
    dials: { casual: { hitAtMost: 14, uses: .5 }, skilled: { pointWorth: .12 }, master: { playsOut: true } },
    othersStop: .35,               // the chance to bust at which a computer expects the others to stop
    endings: 60,              // how many ways it imagines the round could end for the others
    pointsWorth: [0.00, 0.16, 0.30, 0.44, 0.58, 0.68, 0.87, 1.08, 1.17, 1.24, 1.52, 1.67, 1.69, 1.89, 2.13, 2.37, 2.12, 3.03, 3.00, 2.78, 2.23],   // how good each number of points is on the way to exactly 21 (measured: 17 and 18 are better than 20)
    unknownWild: [[2], [3], [1, 5], [2], [5], [4], [1], [2, 7]],   // what a card nobody has seen in a rival's deck could count as
    useFor: .004, getawayCost: .015, loadWorth: .01,   // what an ability must gain to be used now; what losing Getaway Car for good costs; what 1 Load given is worth
    /* what owning one copy adds to your points in a round, in hundredths (measured over 25,000 rounds of the best player against itself with random drafts, give or take 1). The two better ones draft by it, but not surely: two cards closer than draftDoubt can be mixed up, so they don't always take the same cards */
    draftDoubt: 24,
    draftWorth: { mechanic: 24, holdout: 16, 'fall-guy': 16, 'dealers-choice': 15, stacker: 13, feather: 12, 'sleeve-card': 11, 'two-faced': 9, 'hi-lo': 6, 'getaway-car': 5, ringer: 5, 'bottom-deal': 4, 'card-counter': 2, palm: 2, 'marked-card': 0, fixer: 0, tightrope: 0, 'last-call': -1, 'cold-deck': -1, crimp: -1,
      shill: -2, 'hot-streak': -2, alibi: -2, 'chain-gang': -2, 'side-bet': -2, bribe: -3, heat: -3, shiner: -3, muscle: -3, 'shave-job': -3, run: -3, plant: -4, sandbag: -4, split: -4, squeeze: -4, 'second-deal': -4, comp: -4, sleight: -5, 'long-shot': -5, 'high-roller': -5, nerve: -6, 'double-down': -6, 'pit-boss': -7, cooler: -8, headcount: -12, 'hit-man': -15 },
    landingFrom: 13,               // the two lower levels stop on this total or more when their place as things stand would win the game
  },
  // The number cards every player starts with: one each of 1 to 8 (rules.NUMBER_COPIES copies). All fixed; there is no Ace and there are no suits.
  numbers: [
    ...['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'].map((id, k) => ({ id, name: String(k + 1), val: { kind: 'fixed', v: k + 1 }, cat: 'Number card', trig: 'none', text: '' })),
  ],
  // The 50 wildcards (the cards drafted between rounds). val: fixed, flex (counts as either number), range, ringer (1 or the card to its left), headcount.
  // trig: when drawn / once per round / passive / when you would bust / scoring / at reveal.
  wild: [
    // Control
    { id: 'two-faced', name: 'Two-Faced', cat: 'Control', val: { kind: 'flex', opts: [2, 7] }, trig: 'none', text: '' },
    { id: 'sleeve-card', name: 'Sleeve Card', cat: 'Control', val: { kind: 'flex', opts: [1, 5] }, trig: 'none', text: '' },
    { id: 'feather', name: 'Feather', cat: 'Control', val: { kind: 'flex', opts: [0, 3] }, trig: 'none', text: '' },
    { id: 'hi-lo', name: 'Hi-Lo', cat: 'Control', val: { kind: 'flex', opts: [1, 10] }, trig: 'none', text: '' },
    { id: 'dealers-choice', name: "Dealer's Choice", cat: 'Control', val: { kind: 'flex', opts: [2, 4, 6] }, trig: 'none', text: '' },
    { id: 'mechanic', name: 'Mechanic', cat: 'Control', val: { kind: 'range', min: 1, max: 5 }, trig: 'passive', text: 'Counts as any value from 1 to 5.' },
    { id: 'ringer', name: 'Ringer', cat: 'Control', val: { kind: 'ringer' }, trig: 'passive', text: 'Counts as 1, or as the value of the card to its left.' },
    { id: 'fixer', name: 'Fixer', cat: 'Control', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: change another card in your line by 1, up or down.' },
    { id: 'split', name: 'Split', cat: 'Control', val: { kind: 'fixed', v: 5 }, trig: 'once', text: 'Once per round: halve another card in your line, rounding down.' },
    // Peek
    { id: 'shiner', name: 'Shiner', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: look at the top card of your deck. You may put it on the bottom.' },
    { id: 'marked-card', name: 'Marked Card', cat: 'Peek', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: look at the top 2 cards of your deck and return them in any order.' },
    { id: 'cold-deck', name: 'Cold Deck', cat: 'Peek', val: { kind: 'fixed', v: 1 }, trig: 'drawn', text: 'When drawn: look at the top 3 cards of your deck. Put one on top and the rest on the bottom.' },
    { id: 'bottom-deal', name: 'Bottom Deal', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'passive', text: 'You may look at the bottom card of your deck at any time. When you hit, you may draw from the bottom instead.' },
    { id: 'card-counter', name: 'Card Counter', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: look through your deck and put any card on top.' },
    { id: 'stacker', name: 'Stacker', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: put a card from your line back on top of your deck.' },
    { id: 'crimp', name: 'Crimp', cat: 'Peek', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: "When drawn: look at the top card of your deck. If it's 6 or higher, put it on the bottom." },
    // Protection
    { id: 'palm', name: 'Palm', cat: 'Protection', val: { kind: 'fixed', v: 4 }, trig: 'once', text: 'Once per round: put the last card you drew on the bottom of your deck.' },
    { id: 'holdout', name: 'Holdout', cat: 'Protection', val: { kind: 'fixed', v: 1 }, trig: 'bust', text: 'If you would bust, you may discard a card from your line. Then discard Holdout.' },
    { id: 'second-deal', name: 'Second Deal', cat: 'Protection', val: { kind: 'fixed', v: 3 }, trig: 'once', text: 'Once per round: when you draw a card, discard it and draw again.' },
    { id: 'getaway-car', name: 'Getaway Car', cat: 'Protection', val: { kind: 'fixed', v: 2 }, trig: 'bust', text: 'If you would bust, your total becomes 17 instead. Then remove Getaway Car from your deck for the rest of the game.' },
    { id: 'fall-guy', name: 'Fall Guy', cat: 'Protection', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: if you would bust, put the card that busted you into another player\'s line instead.' },
    { id: 'side-bet', name: 'Side Bet', cat: 'Protection', val: { kind: 'fixed', v: 3 }, trig: 'scoring', text: 'If you bust and so does another player, you still score 1 point.' },
    // Attack
    { id: 'shill', name: 'Shill', cat: 'Attack', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: give 1 Load to another player.' },
    { id: 'heat', name: 'Heat', cat: 'Attack', val: { kind: 'fixed', v: 4 }, trig: 'once', text: 'Once per round: give 1 Load to a player who has passed.' },
    { id: 'squeeze', name: 'Squeeze', cat: 'Attack', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: a player with 4 or more cards in their line takes 2 Load.' },
    { id: 'pit-boss', name: 'Pit Boss', cat: 'Attack', val: { kind: 'fixed', v: 5 }, trig: 'drawn', text: 'When drawn: every other player takes 1 Load.' },
    { id: 'cooler', name: 'Cooler', cat: 'Attack', val: { kind: 'fixed', v: 6 }, trig: 'drawn', text: 'When drawn: choose another player. They must hit.',  mean: true },
    { id: 'hit-man', name: 'Hit Man', cat: 'Attack', val: { kind: 'fixed', v: 8 }, trig: 'drawn', text: 'When drawn: every player who has passed must hit.',  mean: true },
    { id: 'plant', name: 'Plant', cat: 'Attack', val: { kind: 'fixed', v: 1 }, trig: 'drawn', text: 'When drawn: put this card into another player\'s line. It counts for them this round.' },
    { id: 'last-call', name: 'Last Call', cat: 'Attack', val: { kind: 'fixed', v: 5 }, trig: 'reveal', text: 'At reveal: give 1 Load to another player.',  mean: true },
    // Defense
    { id: 'bribe', name: 'Bribe', cat: 'Defense', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: move 1 Load from you to another player.' },
    { id: 'muscle', name: 'Muscle', cat: 'Defense', val: { kind: 'fixed', v: 4 }, trig: 'passive', text: 'Nobody can give you Load while Muscle is face up.' },
    { id: 'alibi', name: 'Alibi', cat: 'Defense', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: cancel an ability that targets you.' },
    { id: 'comp', name: 'Comp', cat: 'Defense', val: { kind: 'fixed', v: 1 }, trig: 'drawn', text: 'When drawn: remove 1 Load from yourself.' },
    // Push Your Luck
    { id: 'high-roller', name: 'High Roller', cat: 'Push Your Luck', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: if your total was already 15 or more, give 2 Load, split however you like among other players.' },
    { id: 'nerve', name: 'Nerve', cat: 'Push Your Luck', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: if your total was already 17 or more, look at the top card of your deck. You may draw it or put it on the bottom.' },
    { id: 'double-down', name: 'Double Down', cat: 'Push Your Luck', val: { kind: 'fixed', v: 2 }, trig: 'once', text: "Once per round: hit twice in a row. If you don't bust, give 1 Load to another player." },
    { id: 'hot-streak', name: 'Hot Streak', cat: 'Push Your Luck', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: if you have 5 or more cards in your line, every other player takes 1 Load.' },
    { id: 'tightrope', name: 'Tightrope', cat: 'Push Your Luck', val: { kind: 'fixed', v: 1 }, trig: 'scoring', text: 'At reveal: if your total is exactly 21, you rank above every other player with 21.' },
    // Line
    { id: 'headcount', name: 'Headcount', cat: 'Line', val: { kind: 'headcount' }, trig: 'passive', text: 'Counts as the number of cards in your line, including itself.' },
    { id: 'shave-job', name: 'Shave Job', cat: 'Line', val: { kind: 'fixed', v: 5 }, trig: 'passive', text: 'Each card to its right counts 1 less, to a minimum of 1.' },
    { id: 'sleight', name: 'Sleight', cat: 'Line', val: { kind: 'fixed', v: 1 }, trig: 'once', text: 'Once per round: move a card in your line to any position.' },
    { id: 'chain-gang', name: 'Chain Gang', cat: 'Line', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: give 1 Load to another player for each other 1 or 2 in your line.' },
    { id: 'run', name: 'Run', cat: 'Line', val: { kind: 'fixed', v: 3 }, trig: 'scoring', text: 'At reveal: if three cards in your line have consecutive values (like 4-5-6), you pick first in the next draft.' },
    // Catch-up
    { id: 'sandbag', name: 'Sandbag', cat: 'Catch-up', val: { kind: 'fixed', v: 1 }, trig: 'scoring', text: 'At reveal: if you finish last without busting, you pick first in the next draft.' },
    { id: 'long-shot', name: 'Long Shot', cat: 'Catch-up', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: "When drawn: if you're last in total points, give 2 Load to the leader." },
  ],
  texts: {
    steps: [
      { title: 'Get close to 21', text: 'Everyone starts with the same eight number cards, 1 through 8, shuffled into their own deck. Each round you start with three cards from it in your line, then build on it, and every card is face up for everyone. Add them up: the highest total that is 21 or less wins the round. Go over 21 and you bust. Tied totals? Whoever got there first wins the tie.' },
      { title: 'Take turns: hit or pass', text: "Play goes around the table. On your turn, hit to take one card, or pass to lock in your score; then it is the next player's turn. Your chip moves up the leaderboard as your total grows. When everyone has passed, the round ends. In Pass & Play the table turns to whoever's turn it is, and when a card lets someone look into their deck, only they look." },
      { title: 'Draft and land on 21 points', text: 'First place in a round scores 4 points, second 3, third 2 and fourth 1; a bust scores 0. Then a row of wildcards comes out, one for each player, and everyone takes one, fewest points first; then a second row, and everyone takes another. Land on exactly 21 points to win: a round that would take you past 21 scores you nothing.' },
    ],
    tips: {
      welcome: ['Welcome', 'Get closest to 21 without going over. Each round, the highest total scores the most points. Between rounds, draft wildcards to stack your deck. Land on exactly 21 points to win.'],
      turn: ['Your turn', "Hit to take a card, or pass to lock in your score. Then it's the next player's turn. The round ends when everyone has passed."],
      tied: ['Tied!', 'The chip that got here first wins the tie.'],
      load: ['Load', 'Load adds 1 to your total. Watch out, it can push you over 21.'],
      window: ['A way out', "You're about to bust, but you have a trick that can save you."],
      bust: ['Bust!', 'Bust! You score no points this round.'],
      reveal: ['Round over', "Everyone has passed. Here's who won the round."],
      draft: ['Draft wildcards', 'A row of wildcards comes out, one for each player. Take one, fewest points first. Then a new row comes out and everyone takes another.'],
    },
  },
};

;
/* ==== games/stackjack/rules.js ==== */
/* Stackjack: the rules. It started as the original game's script and is this game's own file now, so change it here. */
// ---- THE RULES ENGINE: pure, no DOM. State is plain JSON. The engine never goes past a pending decision: it stops with `s.pending`, and `answer(s, optionId)` carries on. ----
const Engine = (() => {
  const D = GAME_DATA, R = D.rules, T = R.target, Rivals = TL.rivals.make({ levels: 3, dials: D.ai.dials });
  const DEF = {}; D.numbers.concat(D.wild).forEach(c => { DEF[c.id] = c; });
  DEF['?'] = { id: '?', name: '?', val: { kind: 'fixed', v: 5 }, trig: 'none', text: '', cat: '' };          // a card you may not see (counted as an average card)

  // ---------- randomness and small helpers ----------
  const rnd = s => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = s.rng; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const def = c => DEF[c.id];
  // the lines are written about somebody else ("Ava draws 8."); said to you they read "You draw 8."
  const toYou = x => x.replace(/^You's /, 'Your ').replace(/You's/g, 'your').replace(/ (to|from) You\b/g, ' $1 you')
    .replace(/^You (\w+)(.*)$/, (_, verb, rest) => 'You ' + (verb === 'is' ? 'are' : verb === 'passes' ? 'pass' : verb.replace(/s$/, '')) + rest.replace(/\btheir\b/g, 'your').replace('they drew', 'you drew').replace('so scores', 'so score'));
  const log = (s, text, p) => { s.log.push({ r: s.round, p: p === undefined ? null : p, t: toYou(text) }); if (s.log.length > 400) s.log.shift(); };
  const nameOf = (s, i) => s.pl[i].name;
  const inst = (s, id, o) => { const c = { u: s.nextU++, id, o }; s.cards[c.u] = c; return c; };
  const alive = s => s.part.filter(i => s.pl[i].status === 'active');
  const others = (s, i) => alive(s).filter(j => j !== i);
  const seatOrder = (s, from) => { const k = s.part.indexOf(from); return s.part.slice(k).concat(s.part.slice(0, k)); };
  const nextSeat = (s, i) => s.part[(s.part.indexOf(i) + 1) % s.part.length];
  const faceUp = (s, p, id) => s.pl[p].line.some(e => !e.down && e.c.id === id);
  const entry = (s, p, id) => { const L = s.pl[p].line.filter(e => !e.down && e.c.id === id); return L.find(e => usable(s, e)) || L[0]; };          /* (with two copies in a line, the one that can still be used comes first) */
  const mod = (s, u) => s.mod[u] || (s.mod[u] = { fd: 0, half: 0, side: false, chosen: null });
  const usable = (s, e) => !e.down && !mod(s, e.c.u).side;           // face up and not sideways
  const hasMuscle = (s, p) => faceUp(s, p, 'muscle');
  const touch = (s, p, kind) => { const k = s.pl[p].known; if (kind === 'top') { k.top = []; k.all = null; } else if (kind === 'bottom') { k.bottom = null; k.all = null; } else { k.top = []; k.bottom = null; k.all = null; } };

  // ---------- card values and totals ----------
  // Options a card can count as, left to right (a Ringer may copy the card on its left).
  function optionsFor(s, p, i, leftVal) {
    const L = s.pl[p].line, v = def(L[i].c).val;
    if (v.kind === 'fixed') return [v.v];
    if (v.kind === 'flex') return v.opts;
    if (v.kind === 'range') { const o = []; for (let x = v.min; x <= v.max; x++) o.push(x); return o; }
    if (v.kind === 'ringer') return i === 0 || leftVal === 1 ? [1] : [1, leftVal];
    return [L.length];               // headcount
  }
  // The resolved value of card i once its base is chosen: Fixer, Split, Shave Job, then never below 0.
  function resolveOne(s, p, i, base, shaves) {
    const m = s.mod[s.pl[p].line[i].c.u] || {};
    let v = base + (m.fd || 0);
    for (let h = 0; h < (m.half || 0); h++) v = Math.floor(v / 2);
    if (v !== 0 && shaves) v = Math.max(1, v - shaves);
    return Math.max(0, v);
  }
  // Walk every choice of the flexible cards; call leaf(values, picks) for each. Return early when leaf returns true.
  function walk(s, p, leaf, ignoreDown) {
    const L = s.pl[p].line, vals = [], picks = [];
    const rec = (i, shaves) => {
      if (i === L.length) return leaf(vals, picks);
      const opts = optionsFor(s, p, i, i ? vals[i - 1] : 0), e = L[i], ns = shaves + (!e.down && e.c.id === 'shave-job' ? 1 : 0);
      for (const o of opts) {
        vals[i] = resolveOne(s, p, i, o, shaves); picks[i] = o;
        if (rec(i + 1, ns)) return true;
      }
      return false;
    };
    rec(0, 0);
  }
  function range(s, p, faceUpOnly) {          // the lowest and highest total this line can count as
    const pl = s.pl[p]; if (pl.getaway !== null) { const t = pl.getaway + pl.load; return { min: t, max: t }; }
    let lo = Infinity, hi = -Infinity;
    walk(s, p, (vals) => { let t = pl.load; for (let i = 0; i < vals.length; i++) if (!(faceUpOnly && pl.line[i].down)) t += vals[i]; if (t < lo) lo = t; if (t > hi) hi = t; return false; });
    return { min: lo === Infinity ? pl.load : lo, max: hi === -Infinity ? pl.load : hi };
  }
  const minTotal = (s, p) => range(s, p).min;
  // The best total that is 21 or less (null when there is none: a bust). `pref` can ask for a choice that also satisfies Run.
  function bestChoice(s, p, wantRun) {
    const pl = s.pl[p]; if (pl.getaway !== null) { const t = pl.getaway + pl.load; return t <= T ? { total: t, picks: null } : null; }
    let best = -1, bp = null, runBest = null;
    walk(s, p, (vals, picks) => {
      let t = pl.load; for (const v of vals) t += v;
      if (t > T) return false;
      if (t > best) { best = t; bp = picks.slice(); runBest = null; }
      if (wantRun && t === best && !runBest && hasRun(vals)) runBest = picks.slice();
      return false;
    });
    if (best < 0) return null;
    return { Rivals, total: best, picks: runBest || bp };
  }
  const bestTotal = (s, p) => { const b = bestChoice(s, p); return b ? b.total : null; };
  function hasRun(vals) {                      // any three cards, in any positions, with consecutive resolved values (like 4-5-6)
    const set = new Set(vals);
    for (const v of set) if (set.has(v + 1) && set.has(v + 2)) return true;
    return false;
  }
  function lineValuesFor(s, p, picks) {         // the resolved values for a given choice
    const vals = []; let shaves = 0; const L = s.pl[p].line;
    for (let i = 0; i < L.length; i++) { const opts = optionsFor(s, p, i, i ? vals[i - 1] : 0); const base = picks ? (opts.includes(picks[i]) ? picks[i] : opts[0]) : opts[0]; vals.push(resolveOne(s, p, i, base, shaves)); if (!L[i].down && L[i].c.id === 'shave-job') shaves++; }
    return vals;
  }

  // ---------- starting a game ----------
  function newGame(opts) {
    const seats = opts.seats, n = seats.length;
    const s = { v: 2, rng: (opts.seed == null ? Date.now() : opts.seed) | 0, seed: opts.seed, n, winAt: opts.target || (opts.quick ? R.QUICK_WIN_POINTS : R.WIN_POINTS), friendly: !!opts.friendly, showAll: !!opts.showAll,
      round: 1, nextU: 1, cards: {}, mod: {}, pl: [], part: [], first: 0, active: 0, stack: [], pending: null, log: [], discard: [], removed: [], market: [], wild: [],
      tick: 1, phase: 'play', tiebreak: false, result: null, history: [], draft: null, winner: null, cause: {}, handoff: null };
    seats.forEach((st, i) => {
      const p = { name: st.name || 'Player ' + (i + 1), kind: st.kind || 'ai', level: Rivals.level(st.level), deck: [], line: [], load: 0, status: 'active', last: 'none', getaway: null, prio: false, known: { top: [], bottom: null, all: null, hidden: {}, tell: [] }, pts: 0, lastDrawn: null };
      D.numbers.forEach(c => { for (let k = 0; k < (R.NUMBER_COPIES || 1); k++) p.deck.push(inst(s, c.id, i)); }); /* Patrick, Dec 25: one each of 1 to 8, 8 in all */
      shuffle(s, p.deck); s.pl.push(p); s.part.push(i);
    });
    D.wild.forEach(c => { if (!(s.friendly && c.mean)) for (let k = 0; k < R.WILDCARD_COPIES; k++) s.wild.push(inst(s, c.id, -1)); });
    shuffle(s, s.wild);
    s.first = Math.floor(rnd(s) * n);
    startRound(s);
    return s;
  }

  // ---------- one round ----------
  function startRound(s) {
    s.phase = 'play'; s.result = null; s.stack = []; s.pending = null; s.cause = {}; s.mod = {};
    s.part.forEach(i => { const p = s.pl[i]; p.status = 'active'; p.line = []; p.hitRound = false; p.locked = false; p.load = 0; p.last = 'none'; p.getaway = null; p.prio = false; p.lastDrawn = null; p.known = { top: [], bottom: null, all: null, hidden: {}, tell: [] }; });
    s.pl.forEach((p, i) => { if (!s.part.includes(i)) p.status = 'out'; });
    const order = seatOrder(s, s.first);
    for (const i of s.part) { const p = s.pl[i], dealt = []; for (let k = 0; k < (R.OPENING_CARDS || 2) && p.deck.length; k++) dealt.push(p.deck.shift()); for (const c of dealt) p.line.push({ c, down: false, unk: false }); const b = dealt[dealt.length - 1]; p.lastDrawn = b ? b.u : null; touch(s, i, 'top'); p.opening = bestTotal(s, i) || minTotal(s, i); p.runRound = false; p.chip = undefined; }
    for (const i of seatOrder(s, s.first)) if (s.part.includes(i)) track(s, i);
    log(s, `Round ${s.round}${s.tiebreak ? ' (tiebreak)' : ''} begins.`);
    s.active = s.first;
    const tasks = [];
    for (const i of order) { const e = s.pl[i].line[s.pl[i].line.length - 1]; if (e && def(e.c).trig === 'drawn') tasks.push({ t: 'abil', u: e.c.u, h: i, step: 0, d: {} }); }
    s.stack.push({ t: 'turn', step: 0 }, { t: 'bustcheck' });
    for (let k = tasks.length - 1; k >= 0; k--) s.stack.push(tasks[k], { t: 'bustcheck' });
    s.stack.push({ t: 'bustcheck' });
    run(s);
  }

  // ---------- the task loop ----------
  const ask = (s, who, kind, prompt, opts, extra) => { s.pending = Object.assign({ who, kind, prompt, opts }, extra || {}); };
  const top = s => s.stack[s.stack.length - 1];
  const done = (s, t) => { if (top(s) === t) s.stack.pop(); else { const k = s.stack.indexOf(t); if (k >= 0) s.stack.splice(k, 1); } };
  function run(s) {
    let guard = 0;
    while (!s.pending && s.stack.length && s.phase !== 'over') {
      if (++guard > 5000) throw new Error('the engine looped');
      const t = top(s); if (t.t === 'turn' && t.step === 'open') break; H[t.t](s, t, undefined); if (s.phase === 'play') trackAll(s);
    }
  }
  function answer(s, id) {
    const pd = s.pending; if (!pd) return { ok: false, error: 'nothing to answer' };
    const opt = pd.opts.find(o => String(o.id) === String(id)); if (!opt) return { ok: false, error: 'not an option' };
    s.pending = null;
    if (pd.kind === 'results') { afterResults(s); run(s); return { ok: true }; }
    if (pd.kind === 'pick') { const t = top(s); H[t.t](s, t, opt.id); run(s); return { ok: true }; }
    const t = top(s); H[t.t](s, t, opt.id); if (s.phase === 'play') trackAll(s); run(s); return { ok: true };
  }
  const opt = (id, label, extra) => Object.assign({ id, label }, extra || {});
  const targetOpts = (s, ids) => ids.map(j => opt('p' + j, nameOf(s, j), { p: j }));
  const idx = a => Number(String(a).slice(1));          // 'p3' -> 3, 'c17' -> 17

  /* Arrival: each player's chip sits on their best total plus Load. `arrivedAt` is an increasing action counter for the moment the chip last moved onto its current space; whoever arrived first wins a tie. The sweep after every step finds changes of any kind; Load is tracked the moment it is given, so one effect that moves several chips gives each its own number in the order the effect is applied. Choosing flex values at the end of the round does not move a chip. */
  function track(s, p) {
    const pl = s.pl[p]; if (pl.status !== 'active') { pl.chip = null; return; }
    const b = bestTotal(s, p), now = b === null ? null : b;
    if (pl.chip !== now) { pl.chip = now; if (now !== null) pl.arrivedAt = s.tick++; }
  }
  const trackAll = s => { for (const i of s.part) track(s, i); };
  // ---------- giving things ----------
  function giveLoad(s, to, n, from) {
    if (hasMuscle(s, to)) { log(s, `${nameOf(s, to)}'s Muscle blocks the Load.`, to); return 0; }
    s.pl[to].load += n; s.cause[to] = { k: 'load' };
    s.pl[to].seenLoad = true; track(s, to);
    log(s, `${nameOf(s, to)} takes ${n} Load${from == null ? '' : ' from ' + nameOf(s, from)}.`, to);
    return n;
  }
  function placeRight(s, to, c, how) {                  // a card arrives in a line face up
    s.pl[to].line.push({ c, down: false, unk: false }); s.cause[to] = { k: 'card', u: c.u, how: how || 'moved' };
  }
  function removeFromLine(s, p, u) { const L = s.pl[p].line, k = L.findIndex(e => e.c.u === u); return k < 0 ? null : L.splice(k, 1)[0]; }

  // ---------- bust checks and windows ----------
  const interrupts = (s, p) => {
    const pl = s.pl[p], out = [], c = s.cause[p] || {}, ln = pl.line;
    const has = id => { const e = entry(s, p, id); return e && usable(s, e) ? e : null; };
    const palm = has('palm'); if (palm && s.active === p && c.k === 'card' && c.how === 'draw' && c.u === pl.lastDrawn && ln.some(e => e.c.u === c.u)) out.push('palm');
    const st = has('stacker'); if (st && ln.some(e => e.c.o === p)) out.push('stacker');
    const ho = has('holdout'); if (ho && ln.length > 1) out.push('holdout');
    const fg = has('fall-guy'); if (fg && c.k === 'card' && ln.some(e => e.c.u === c.u) && others(s, p).length) out.push('fall-guy');
    if (has('getaway-car')) out.push('getaway-car');
    const bb = has('bribe'); if (bb && pl.load > 0 && others(s, p).filter(j => !hasMuscle(s, j)).length) out.push('bribe');
    return out;
  }
  function busted(s, p) {
    const pl = s.pl[p]; pl.status = 'busted'; 
    log(s, `${nameOf(s, p)} busts!`, p); s.bustedNow = (s.bustedNow || []).concat([p]);
  }

  // ---------- targeted abilities: an Alibi may cancel them ----------
  const alibiOf = (s, p) => { const e = entry(s, p, 'alibi'); return e && usable(s, e) ? e : null; };
  function effect(s, fx) {                          // what a targeted ability does, once it was not cancelled
    const e = fx;
    if (e.k === 'load') { giveLoad(s, e.to, e.n, e.from); s.stack.push({ t: 'bustcheck' }); }
    else if (e.k === 'force') { s.stack.push({ t: 'draw', p: e.to, how: 'forced', step: 0 }); }
    else if (e.k === 'plant') {
      const en = removeFromLine(s, e.from, e.u); if (en) { placeRight(s, e.to, en.c, 'moved'); log(s, `${nameOf(s, e.from)} puts ${def(en.c).name} into ${nameOf(s, e.to)}'s line.`, e.from); s.stack.push({ t: 'bustcheck' }); }
    }
    else if (e.k === 'fallguy') {
      const en = removeFromLine(s, e.from, e.u); if (en) { placeRight(s, e.to, en.c, 'moved'); log(s, `${nameOf(s, e.from)} passes ${def(en.c).name} to ${nameOf(s, e.to)}'s line.`, e.from); s.stack.push({ t: 'bustcheck' }); }
    }
    else if (e.k === 'bribe') { s.pl[e.from].load -= 1; s.pl[e.to].load += 1; s.cause[e.to] = { k: 'load' }; log(s, `${nameOf(s, e.from)} moves 1 Load to ${nameOf(s, e.to)}.`, e.from); s.stack.push({ t: 'bustcheck' }); }
  }

  // ---------- the handlers ----------
  const H = {};
  H.bustcheck = (s, t) => {
    for (const p of seatOrder(s, s.first)) {
      const pl = s.pl[p]; if (pl.status !== 'active') continue;
      if (minTotal(s, p) > T) { s.stack.push({ t: 'bustwin', p, step: 0 }); return; }
    }
    done(s, t);
  };
  H.bustwin = (s, t, a) => {
    const p = t.p, pl = s.pl[p];
    if (t.step === 0) {
      if (pl.status !== 'active' || minTotal(s, p) <= T) { done(s, t); return; }
      const list = interrupts(s, p);
      if (!list.length) { busted(s, p); done(s, t); return; }
      const lab = { palm: 'Palm: put the last card you drew on the bottom of your deck', stacker: 'Stacker: put a card from your line back on top of your deck', holdout: 'Holdout: discard a card from your line', 'fall-guy': 'Fall Guy: put the card that busted you into another line', 'getaway-car': 'Getaway Car: your total becomes 17', bribe: 'Bribe: move 1 Load to another player' };
      ask(s, p, 'window', `You would bust at ${minTotal(s, p)}. Use a trick?`, list.map(id => opt(id, lab[id], { u: entry(s, p, id).c.u })).concat([opt('decline', 'Bust')]), { src: null });
      t.step = 1; return;
    }
    if (t.step === 1) {
      if (a === 'decline') { busted(s, p); done(s, t); return; }
      const e = entry(s, p, a); log(s, `${nameOf(s, p)} uses ${DEF[a].name} to avoid busting.`, p);
      done(s, t);
      s.stack.push({ t: 'bustcheck' });
      s.stack.push({ t: 'abil', u: e.c.u, h: p, step: 0, d: {}, how: 'bust' });
    }
  };

  // The abilities. Each handler runs a few steps and calls done() when finished.
  const ABIL = {};
  H.abil = (s, t, a) => {
    const e = s.pl[t.h].line.find(x => x.c.u === t.u);
    if (!e && t.step === 0) { done(s, t); return; }          // the card left before its ability began; one already under way is finished (Double Down's second hit, after its card was given up to stay under 21)
    const c = s.cards[t.u], f = ABIL[c.id];
    if (!f) { done(s, t); return; }
    f(s, t, a, e, t.h, c);
  };
  const yes = [opt('yes', 'Yes'), opt('no', 'No')];
  const markUsed = (s, c) => { mod(s, c.u).side = true; };
  const nonBusted = (s, p) => others(s, p);
  // choose a target among `ids`, check the Alibi, then apply fx(to). Returns true when a prompt was raised.
  function pickTarget(s, t, p, ids, prompt, key, then) {
    if (!ids.length) { log(s, `${DEF[s.cards[t.u].id].name}: nobody to target.`, p); done(s, t); return false; }
    if (ids.length === 1) { t.d[key] = ids[0]; then(); return false; }
    ask(s, p, 'target', prompt, targetOpts(s, ids), { src: t.u }); t.step = key; return true;
  }
  function targeted(s, t, from, to, fx, src) { s.stack.push({ t: 'tgt', from, to, fx, src, step: 0 }); }
  H.tgt = (s, t, a) => {
    if (t.step === 0) {
      const al = t.to === t.from ? null : alibiOf(s, t.to);
      if (al && s.pl[t.to].status === 'active') { ask(s, t.to, 'choice', `${nameOf(s, t.from)} targets you with ${t.src ? DEF[s.cards[t.src].id].name : 'an ability'}. Use Alibi to cancel it?`, [opt('cancel', 'Cancel it'), opt('allow', 'Let it happen')], { fx: t.fx.k, alibi: 1 }); t.step = 1; return; }
      effect(s, Object.assign({}, t.fx, { from: t.from, to: t.to })); done(s, t); return;
    }
    if (a === 'cancel') { const al = alibiOf(s, t.to); if (al) markUsed(s, al.c); log(s, `${nameOf(s, t.to)} uses Alibi: the ability is cancelled.`, t.to); done(s, t); return; }
    effect(s, Object.assign({}, t.fx, { from: t.from, to: t.to })); done(s, t);
  };
  const askAck = (s, p, prompt, cards) => { ask(s, p, 'ack', prompt, [opt('ok', 'OK')], { show: cards || [] }); };
  const topCards = (s, p, n) => s.pl[p].deck.slice(0, n);
  const val1 = (c, hi) => { const v = def(c).val; return v.kind === 'fixed' ? v.v : v.kind === 'flex' ? (hi ? Math.max(...v.opts) : Math.min(...v.opts)) : v.kind === 'range' ? v.max : 1; };

  // --- when drawn ---
  ABIL['marked-card'] = (s, t, a, e, p) => {
    if (t.step === 0) {
      const c2 = topCards(s, p, 2); if (c2.length < 2) { s.pl[p].known.top = c2.map(c => c.u); log(s, `${nameOf(s, p)} looks at the top of their deck.`, p); askAck(s, p, `Marked Card: the card${c2.length === 1 ? '' : 's'} on top of your deck`, c2.map(c => c.u)); t.step = 9; return; }
      log(s, `${nameOf(s, p)} looks at the top 2 cards of their deck.`, p);
      ask(s, p, 'choice', 'Marked Card: put them back in this order, or swap them?', [opt('a', 'Keep this order'), opt('b', 'Swap them')], { show: c2.map(c => c.u), showLabel: 'Top of your deck, first one on top' });
      t.step = 1; return;
    }
    if (t.step === 1) { const d = s.pl[p].deck; if (a === 'b') { const x = d[0]; d[0] = d[1]; d[1] = x; } s.pl[p].known.top = [d[0].u, d[1].u]; s.pl[p].known.all = null; }
    done(s, t);
  };
  ABIL['cold-deck'] = (s, t, a, e, p) => {
    if (t.step === 0) {
      const c3 = topCards(s, p, 3); if (!c3.length) { done(s, t); return; }
      log(s, `${nameOf(s, p)} looks at the top ${c3.length} cards of their deck.`, p);
      if (c3.length === 1) { s.pl[p].known.top = [c3[0].u]; done(s, t); return; }
      ask(s, p, 'choice', 'Cold Deck: put one on top; the rest go to the bottom.', c3.map(c => opt('c' + c.u, DEF[c.id].name + ' (' + val1(c, true) + ')', { u: c.u })), { show: c3.map(c => c.u) });
      t.step = 1; return;
    }
    const d = s.pl[p].deck, u = idx(a), pick = d.find(c => c.u === u), c3 = d.slice(0, 3), rest = c3.filter(c => c.u !== u);
    s.pl[p].deck = [pick].concat(d.slice(3), rest); s.pl[p].known.top = [pick.u]; s.pl[p].known.all = null; s.pl[p].known.bottom = rest.length ? rest[rest.length - 1].u : null;
    done(s, t);
  };
  ABIL['card-counter'] = (s, t, a, e, p) => {
    if (t.step === 0) {
      const d = s.pl[p].deck; if (!d.length) { done(s, t); return; }
      log(s, `${nameOf(s, p)} looks through their deck.`, p);
      ask(s, p, 'choice', 'Card Counter: your deck, top to bottom. Put one card on top.', d.map(c => opt('c' + c.u, DEF[c.id].name + ' (' + val1(c, true) + ')', { u: c.u })), { show: d.map(c => c.u) });
      t.step = 1; return;
    }
    /* RULING: the chosen card moves to the top and every other card keeps its order (no shuffle); choosing the card already on top changes nothing */
    const d = s.pl[p].deck, k = d.findIndex(c => c.u === idx(a));
    if (k > 0) { const pick = d.splice(k, 1)[0]; d.unshift(pick); touch(s, p, 'both'); }
    s.pl[p].known.all = d.map(c => c.u); s.pl[p].known.top = [d[0].u]; s.pl[p].known.bottom = d[d.length - 1].u;
    done(s, t);
  };
  ABIL['crimp'] = (s, t, a, e, p) => {
    if (t.step === 0) {
      const c1 = s.pl[p].deck[0]; if (!c1) { done(s, t); return; }
      log(s, `${nameOf(s, p)} looks at the top card of their deck.`, p);
      const bottomIt = val1(c1, true) >= 6;
      if (bottomIt) { s.pl[p].deck.push(s.pl[p].deck.shift()); touch(s, p, 'both'); s.pl[p].known.bottom = c1.u; log(s, `${nameOf(s, p)} puts it on the bottom.`, p); }
      else s.pl[p].known.top = [c1.u];
      askAck(s, p, bottomIt ? 'Crimp: the top card was 6 or higher, so it went to the bottom' : 'Crimp: the top card stays on top', [c1.u]); t.step = 1; return;
    }
    done(s, t);
  };
  const giveOne = (s, t, p, n, label, ids) => {};
  ABIL['shill'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { pickTarget(s, t, p, nonBusted(s, p), 'Shill: give 1 Load to which player?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['squeeze'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const ids = nonBusted(s, p).filter(j => s.pl[j].line.length >= 4); pickTarget(s, t, p, ids, 'Squeeze: which player takes 2 Load?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'load', n: 2 }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'load', n: 2 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['pit-boss'] = (s, t, a, e, p) => { for (const j of seatOrder(s, p).filter(x => x !== p && s.pl[x].status === 'active')) { giveLoad(s, j, 1, p); } s.stack.push({ t: 'bustcheck' }); done(s, t); };
  ABIL['hot-streak'] = (s, t, a, e, p) => { if (s.pl[p].line.length >= 5) { for (const j of seatOrder(s, p).filter(x => x !== p && s.pl[x].status === 'active')) giveLoad(s, j, 1, p); s.stack.push({ t: 'bustcheck' }); } done(s, t); };
  ABIL['cooler'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { pickTarget(s, t, p, nonBusted(s, p), 'Cooler: which player must hit?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'force' }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'force' }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['hit-man'] = (s, t, a, e, p) => { const ids = seatOrder(s, p).filter(x => x !== p && s.pl[x].status === 'active' && s.pl[x].locked); for (let k = ids.length - 1; k >= 0; k--) s.stack.push({ t: 'draw', p: ids[k], how: 'forced', step: 0 }); done(s, t); };
  ABIL['plant'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { pickTarget(s, t, p, nonBusted(s, p), 'Plant: whose line does it go into?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'plant', u: c.u }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'plant', u: c.u }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['comp'] = (s, t, a, e, p) => { if (s.pl[p].load > 0) { s.pl[p].load -= 1; log(s, `${nameOf(s, p)} removes 1 Load.`, p); } done(s, t); };
  const askSplit = (s, t, p, n, key, ids, label, c) => {          // give n Load one at a time
    if (t.d.left === undefined) t.d.left = n;
    if (t.d.left <= 0 || !ids.length) { done(s, t); return; }
    ask(s, p, 'target', `${label} (${t.d.left} left)`, targetOpts(s, ids), { src: c.u }); t.step = 'give';
  };
  ABIL['high-roller'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const b = t.d.before !== undefined ? t.d.before : null; const before = bestTotalWithout(s, p, c.u); if (before === null || before < 15) { done(s, t); return; } t.step = 'go'; }
    if (t.step === 'give') { t.d.left--; targeted(s, t, p, idx(a), { k: 'load', n: 1 }, c.u); t.step = 'go'; return; }
    askSplit(s, t, p, 2, 'give', nonBusted(s, p), 'High Roller: give 1 Load to which player?', c);
  };
  ABIL['chain-gang'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { let n = 0; for (const x of s.pl[p].line) { if (x.c.u === c.u) continue; const v = def(x.c).val; if (v.kind === 'fixed' && (v.v === 1 || v.v === 2)) n++; /* RULING: the other cards in your line whose printed value is a fixed 1 or 2 count (starting 1s and 2s, and fixed 1 or 2 wildcards); Chain Gang itself (a 2) does not, and flex or range cards do not */ } t.d.n = n; if (!n) { done(s, t); return; } t.step = 'go'; }
    if (t.step === 'give') { t.d.left--; targeted(s, t, p, idx(a), { k: 'load', n: 1 }, c.u); t.step = 'go'; return; }
    askSplit(s, t, p, t.d.n, 'give', nonBusted(s, p), 'Chain Gang: give 1 Load to which player?', c);
  };
  ABIL['long-shot'] = (s, t, a, e, p, c) => {
    if (t.step === 0) {
      const mine = s.pl[p].pts, lowest = s.part.every(j => s.pl[j].pts >= mine), maxp = Math.max(...s.part.map(j => s.pl[j].pts));
      if (!lowest || maxp <= mine) { done(s, t); return; }
      const ids = alive(s).filter(j => j !== p && s.pl[j].pts === maxp);
      pickTarget(s, t, p, ids, 'Long Shot: give 2 Load to which leader?', 'to', () => { targeted(s, t, p, t.d.to, { k: 'load', n: 2 }, c.u); t.step = 'end'; }); return;
    }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'load', n: 2 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  // the total a player had before the card that was just drawn
  function bestTotalWithout(s, p, u) {
    const L = s.pl[p].line, k = L.findIndex(e => e.c.u === u); if (k < 0) return bestTotal(s, p);
    const saved = L.splice(k, 1)[0]; const b = bestTotal(s, p); L.splice(k, 0, saved); return b;
  }
  ABIL['nerve'] = (s, t, a, e, p, c) => {
    if (t.step === 0) {
      const before = bestTotalWithout(s, p, c.u); if (before === null || before < 17 || !s.pl[p].deck.length) { done(s, t); return; }
      const c1 = s.pl[p].deck[0]; s.pl[p].known.top = [c1.u]; log(s, `${nameOf(s, p)} looks at the top card of their deck.`, p);
      ask(s, p, 'choice', 'Nerve: draw the top card, or put it on the bottom?', [opt('draw', 'Draw it'), opt('bottom', 'Put it on the bottom')], { show: [c1.u] }); t.step = 1; return;
    }
    if (t.step === 1) {
      if (a === 'bottom') { const d = s.pl[p].deck; d.push(d.shift()); touch(s, p, 'both'); s.pl[p].known.bottom = d[d.length - 1].u; log(s, `${nameOf(s, p)} puts it on the bottom.`, p); done(s, t); return; }
      t.step = 2; s.stack.push({ t: 'draw', p, how: 'nerve', step: 0 }); return;
    }
    done(s, t);
  };

  // --- once per round (free actions) and bust-window uses ---
  ABIL['fixer'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const cs = s.pl[p].line.filter(x => x.c.u !== c.u); if (!cs.length) { done(s, t); return; } ask(s, p, 'card', 'Fixer: change which card by 1?', cs.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    if (t.step === 1) { t.d.u = idx(a); ask(s, p, 'choice', `Fixer: ${DEF[s.cards[t.d.u].id].name} counts 1 more or 1 less?`, [opt('up', '+1'), opt('down', '−1')], { show: [t.d.u] }); t.step = 2; return; }
    const m = mod(s, t.d.u); m.fd += a === 'up' ? 1 : -1; markUsed(s, c); log(s, `${nameOf(s, p)} uses Fixer on ${DEF[s.cards[t.d.u].id].name}: ${a === 'up' ? '+1' : '−1'}.`, p);
    s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['split'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const cs = s.pl[p].line.filter(x => x.c.u !== c.u); if (!cs.length) { done(s, t); return; } ask(s, p, 'card', 'Split: halve which card?', cs.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    const u = idx(a); mod(s, u).half += 1; markUsed(s, c); log(s, `${nameOf(s, p)} uses Split on ${DEF[s.cards[u].id].name}.`, p); s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['shiner'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const c1 = s.pl[p].deck[0]; if (!c1) { done(s, t); return; } markUsed(s, c); s.pl[p].known.top = [c1.u]; log(s, `${nameOf(s, p)} looks at the top card of their deck.`, p); ask(s, p, 'choice', 'Shiner: keep the top card, or put it on the bottom?', [opt('keep', 'Keep it on top'), opt('bottom', 'Put it on the bottom')], { show: [c1.u] }); t.step = 1; return; }
    if (a === 'bottom') { const d = s.pl[p].deck; d.push(d.shift()); touch(s, p, 'both'); s.pl[p].known.bottom = d[d.length - 1].u; log(s, `${nameOf(s, p)} puts it on the bottom.`, p); }
    done(s, t);
  };
  ABIL['stacker'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const cs = s.pl[p].line.filter(x => x.c.o === p); if (!cs.length) { done(s, t); return; } ask(s, p, 'card', 'Stacker: put which card back on top of your deck?', cs.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    const u = idx(a), en = removeFromLine(s, p, u); if (en) { s.pl[p].deck.unshift(en.c); touch(s, p, 'top'); s.pl[p].known.top = [en.c.u]; markUsed(s, c); log(s, `${nameOf(s, p)} puts ${DEF[en.c.id].name} back on top of their deck.`, p); }
    s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['palm'] = (s, t, a, e, p, c) => {
    const u = s.pl[p].lastDrawn, en = u && s.pl[p].line.find(x => x.c.u === u);
    if (en) { removeFromLine(s, p, u); s.pl[p].deck.push(en.c); touch(s, p, 'bottom'); s.pl[p].known.bottom = en.c.u; markUsed(s, c); log(s, `${nameOf(s, p)} palms the last card they drew onto the bottom of their deck.`, p); s.pl[p].lastDrawn = null; }
    s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['holdout'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const cs = s.pl[p].line.filter(x => x.c.u !== c.u); if (!cs.length) { done(s, t); return; } ask(s, p, 'card', 'Holdout: discard which card from your line?', cs.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    const u = idx(a), en = removeFromLine(s, p, u), h = removeFromLine(s, p, c.u);
    if (en) s.discard.push(en.c); if (h) s.discard.push(h.c);
    log(s, `${nameOf(s, p)} discards ${en ? DEF[en.c.id].name : 'a card'} and Holdout.`, p); done(s, t);
  };
  ABIL['getaway-car'] = (s, t, a, e, p, c) => {
    const h = removeFromLine(s, p, c.u); if (h) s.removed.push(h.c);
    s.pl[p].getaway = R.getawayTotal; s.pl[p].load = 0; log(s, `${nameOf(s, p)} escapes in the Getaway Car: their total is ${R.getawayTotal}.`, p); done(s, t);
  };
  ABIL['fall-guy'] = (s, t, a, e, p, c) => {
    const cs = s.cause[p];
    if (t.step === 0) { if (!cs || cs.k !== 'card') { done(s, t); return; } pickTarget(s, t, p, nonBusted(s, p), 'Fall Guy: whose line does the card go into?', 'to', () => { markUsed(s, c); s.stack.push({ t: 'tgt', from: p, to: t.d.to, fx: { k: 'fallguy', u: cs.u }, src: c.u, step: 0 }); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); markUsed(s, c); s.stack.push({ t: 'tgt', from: p, to: t.d.to, fx: { k: 'fallguy', u: cs.u }, src: c.u, step: 0 }); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['bribe'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const ids = nonBusted(s, p).filter(j => !hasMuscle(s, j)); if (!ids.length || s.pl[p].load < 1) { done(s, t); return; } pickTarget(s, t, p, ids, 'Bribe: move 1 Load to which player?', 'to', () => { markUsed(s, c); targeted(s, t, p, t.d.to, { k: 'bribe' }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); markUsed(s, c); targeted(s, t, p, t.d.to, { k: 'bribe' }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['heat'] = (s, t, a, e, p, c) => {
    if (t.step === 0) { const ids = nonBusted(s, p).filter(j => s.pl[j].locked); pickTarget(s, t, p, ids, 'Heat: give 1 Load to which player who passed?', 'to', () => { markUsed(s, c); targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; }); return; }
    if (t.step === 'to') { t.d.to = idx(a); markUsed(s, c); targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };
  ABIL['sleight'] = (s, t, a, e, p, c) => {
    const L = s.pl[p].line;
    if (t.step === 0) { if (L.length < 2) { done(s, t); return; } ask(s, p, 'card', 'Sleight: move which card?', L.map(x => opt('c' + x.c.u, '', { u: x.c.u })), { src: c.u }); t.step = 1; return; }
    if (t.step === 1) { t.d.u = idx(a); ask(s, p, 'choice', 'Sleight: move it to which place?', L.map((x, i) => opt('i' + i, i === 0 ? 'First (left)' : i === L.length - 1 ? 'Last (right)' : 'Place ' + (i + 1))), { show: L.map(x => x.c.u), moving: t.d.u }); t.step = 2; return; }
    const k = L.findIndex(x => x.c.u === t.d.u), to = Number(String(a).slice(1)); if (k >= 0) { const en = L.splice(k, 1)[0]; L.splice(Math.min(to, L.length), 0, en); markUsed(s, c); log(s, `${nameOf(s, p)} uses Sleight to move a card.`, p); }
    s.stack.push({ t: 'bustcheck' }); done(s, t);
  };
  ABIL['double-down'] = (s, t, a, e, p, c) => {   // replaces the hit
    if (t.step === 0) { markUsed(s, c); log(s, `${nameOf(s, p)} doubles down: two hits in a row.`, p); t.step = 1; s.stack.push({ t: 'draw', p, how: 'hit', step: 0, dd: 1 }); return; }
    if (t.step === 1) { if (s.pl[p].status !== 'active') { done(s, t); return; } t.step = 2; if (s.pl[p].deck.length) { s.stack.push({ t: 'draw', p, how: 'hit', step: 0, dd: 2 }); return; } }
    if (t.step === 2) {
      if (s.pl[p].status !== 'active') { done(s, t); return; }
      const ids = nonBusted(s, p); if (!ids.length) { done(s, t); return; }
      pickTarget(s, t, p, ids, "Double Down: you didn't bust. Give 1 Load to which player?", 'to', () => { targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; }); return;
    }
    if (t.step === 'to') { t.d.to = idx(a); targeted(s, t, p, t.d.to, { k: 'load', n: 1 }, c.u); t.step = 'end'; return; }
    done(s, t);
  };

  // ---------- drawing a card ----------
  H.draw = (s, t, a) => {
    const p = t.p, pl = s.pl[p];
    if (t.step === 0) {
      if (pl.status !== 'active' || pl.getaway !== null && t.how === 'forced' || !pl.deck.length) { done(s, t); return; }
      if (t.how !== 'nerve' && faceUp(s, p, 'bottom-deal') && pl.deck.length > 1) {
        const bt = pl.deck[pl.deck.length - 1]; pl.known.bottom = bt.u;
        ask(s, p, 'choice', 'Bottom Deal: draw from the top or the bottom?', [opt('top', 'Top of the deck'), opt('bottom', 'Bottom of the deck')], { show: [bt.u], showLabel: 'The bottom card' }); t.step = 1; return;
      }
      t.from = 'top'; t.step = 2;
    }
    if (t.step === 1) { t.from = a; t.step = 2; }
    if (t.step === 2) {
      const d = pl.deck; t.card = t.from === 'bottom' ? d.pop() : d.shift();
      if (t.from === 'bottom') { pl.known.bottom = null; pl.known.all = null; } else { const k = pl.known; k.top = k.top.filter((u, i) => !(i === 0 && u === t.card.u)); if (k.all) k.all = k.all.filter(u => u !== t.card.u); }
      if (t.how === 'hit' || t.how === 'forced') { pl.last = 'hit'; }
      const sd = entry(s, p, 'second-deal');
      if (sd && usable(s, sd) && t.how !== 'deal') { ask(s, p, 'choice', 'Second Deal: discard this card and draw again?', [opt('use', 'Discard it and draw again'), opt('keep', 'Keep it')], { show: [t.card.u], showLabel: 'You drew' }); t.step = 3; return; }
      t.step = 4;
    }
    if (t.step === 3) {
      if (a === 'use') { markUsed(s, entry(s, p, 'second-deal').c); s.discard.push(t.card); log(s, `${nameOf(s, p)} uses Second Deal: ${DEF[t.card.id].name} is discarded.`, p); if (!pl.deck.length) { done(s, t); return; } t.from = 'top'; t.step = 2; return; }
      t.step = 4;
    }
    if (t.step === 4) {
      placeRight(s, p, t.card, 'draw'); pl.lastDrawn = t.card.u;
      log(s, `${nameOf(s, p)} draws ${DEF[t.card.id].name}.`, p);
      s.stack.pop();
      s.stack.push({ t: 'bustcheck' });
      if (def(t.card).trig === 'drawn') s.stack.push({ t: 'abil', u: t.card.u, h: p, step: 0, d: {} });
      return;
    }
  };

  // ---------- turns ----------
  const canUseFree = (s, p) => {
    const pl = s.pl[p], out = [];
    for (const e of pl.line) {
      if (!usable(s, e)) continue; const id = e.c.id;
      const L = pl.line;
      let ok = false;
      if (id === 'fixer' || id === 'split') ok = L.length > 1;
      else if (id === 'shiner') ok = pl.deck.length > 0;
      else if (id === 'stacker') ok = L.some(x => x.c.o === p);
      else if (id === 'palm') ok = !!(pl.lastDrawn && L.some(x => x.c.u === pl.lastDrawn));
      else if (id === 'heat') ok = others(s, p).some(j => s.pl[j].locked);
      else if (id === 'bribe') ok = pl.load > 0 && others(s, p).some(j => !hasMuscle(s, j));
      else if (id === 'sleight') ok = L.length > 1;
      if (ok) out.push(e);
    }
    return out;
  };
  /* Turns go around the table (Patrick, Dec 24; the original had none): on your turn you hit or pass, then the next player still in the round goes. Pass locks in your score. The round ends when every player still in it has passed. The engine sits in 'open' while that goes on; `act` is how a player (or the computer) hits or passes, and while any question is waiting for an answer nobody else can act. */
  H.turn = (s, t, a) => {
    if (t.step === 0 || t.step === 'check') {
      const live = alive(s), fresh = t.step === 0;
      for (const i of live) if (s.pl[i].getaway !== null && !s.pl[i].locked) { s.pl[i].locked = true; s.pl[i].last = 'pass'; log(s, `${nameOf(s, i)} is locked in at 17 (Getaway Car).`, i); }
      if (!live.length || live.every(i => s.pl[i].locked)) { if (live.length) log(s, 'Everyone has passed. The round ends.'); done(s, t); s.stack.push({ t: 'reveal', step: 0 }); return; }
      const can = i => s.pl[i] && s.pl[i].status === 'active' && !s.pl[i].locked;
      if (fresh || t.next || !can(s.active)) { let p = fresh && s.part.includes(s.first) ? s.first : nextSeat(s, s.active), k = 0; while (!can(p) && k++ < s.part.length) p = nextSeat(s, p); s.active = p; }
      t.next = false;
      t.step = 'open';
    }
  };
  const isOpen = s => { const t = s.stack && s.stack[s.stack.length - 1]; return !!(t && t.t === 'turn' && t.step === 'open' && !s.pending && s.phase === 'play'); };
  function turnOptions(s, p) {
    const pl = s.pl[p], opts = [];
    opts.push(opt('hit', 'Hit', { off: !pl.deck.length })); opts.push(opt('pass', 'Pass'));
    const dd = entry(s, p, 'double-down'); if (dd && usable(s, dd) && pl.deck.length) opts.push(opt('double', 'Double Down', { u: dd.c.u }));
    for (const e of canUseFree(s, p)) opts.push(opt('use' + e.c.u, 'Use ' + DEF[e.c.id].name, { u: e.c.u }));
    return opts.filter(o => !o.off);
  }
  const openPlayers = s => isOpen(s) ? alive(s).filter(i => !s.pl[i].locked && i === s.active) : null;
  function act(s, p, a) {
    if (!isOpen(s)) return { ok: false, error: 'not now' };
    const pl = s.pl[p]; if (!pl || pl.status !== 'active' || pl.locked) return { ok: false, error: 'cannot act' };
    if (p !== s.active) return { ok: false, error: 'not your turn' };
    if (!turnOptions(s, p).some(o => o.id === a)) return { ok: false, error: 'not an option' };
    const t = top(s); s.active = p; t.step = 'check'; t.next = a === 'hit' || a === 'pass' || a === 'double';
    if (a === 'hit') { pl.hitRound = true; s.stack.push({ t: 'draw', p, how: 'hit', step: 0 }); }
    else if (a === 'pass') { pl.locked = true; pl.last = 'pass'; log(s, `${nameOf(s, p)} passes: ${nameOf(s, p)}'s score is locked in.`, p); }
    else if (a === 'double') { pl.hitRound = true; const e = entry(s, p, 'double-down'); s.stack.push({ t: 'abil', u: e.c.u, h: p, step: 0, d: {} }); }
    else { const u = Number(String(a).slice(3)); s.stack.push({ t: 'abil', u, h: p, step: 0, d: {} }); }
    trackAll(s); run(s); return { ok: true };
  }
  H.turn.__ = 1;

  // ---------- reveal and scoring ----------
  H.reveal = (s, t, a) => {
    if (t.step === 0) {
      alive(s).forEach(i => s.pl[i].line.forEach(e => { e.down = false; e.unk = false; }));
      log(s, 'The round is over: scores are counted.');
      t.calls = []; t.cards = [];          // one call for every Last Call face up, in seat order: whose it is, and which card
      for (const i of seatOrder(s, s.first)) if (s.pl[i].status === 'active') for (const e of s.pl[i].line) if (!e.down && e.c.id === 'last-call') { t.calls.push(i); t.cards.push(e.c.u); }
      t.k = 0; t.step = 1;
    }
    /* RULING: a Last Call works only from its owner's line. If its player busted, or an earlier Last Call made them give the card up (Holdout, Stacker), it does nothing. (A save from before has no t.cards: any Last Call of theirs) */
    const call = () => { const pl = s.pl[t.calls[t.k]]; return pl && pl.status === 'active' ? pl.line.find(e => !e.down && (t.cards ? e.c.u === t.cards[t.k] : e.c.id === 'last-call')) : null; };
    const give = to => { s.stack.push({ t: 'bustcheck' }, { t: 'tgt', from: t.calls[t.k], to, fx: { k: 'load', n: 1 }, src: call().c.u, step: 0 }); t.k++; t.step = 1; };
    if (t.step === 1) {
      while (t.k < t.calls.length && !call()) t.k++;
      if (t.k >= t.calls.length) { t.step = 3; }
      else {
        const p = t.calls[t.k], ids = others(s, p);
        if (!ids.length) { t.k++; return; }
        if (ids.length === 1) { give(ids[0]); return; }
        ask(s, p, 'target', 'Last Call: give 1 Load to which player?', targetOpts(s, ids), { src: call().c.u }); t.step = 2; return;
      }
    }
    if (t.step === 2) { give(idx(a)); return; }
    if (t.step === 3) { t.step = 4; s.stack.push({ t: 'bustcheck' }); return; }
    if (t.step === 4) { done(s, t); finish(s); }
  };
  function finish(s) {                    // choose flex values, score the round
    const N = s.part.length, live = alive(s);
    const info = {};
    for (const i of live) {
      const wantRun = faceUp(s, i, 'run'), b = bestChoice(s, i, wantRun);
      if (b && b.picks) { const L = s.pl[i].line; L.forEach((e, k) => { mod(s, e.c.u).chosen = b.picks[k]; }); }
      info[i] = { total: b ? b.total : null, vals: b && b.picks ? lineValuesFor(s, i, b.picks) : lineValuesFor(s, i, null) };
      if (b === null) { s.pl[i].status = 'busted'; log(s, `${nameOf(s, i)} busts at the reveal.`, i); }
    }
    const ok = live.filter(i => s.pl[i].status === 'active');
    const seatPos = i => seatOrder(s, s.first).indexOf(i), early = i => (s.pl[i].arrivedAt == null ? 1e9 : s.pl[i].arrivedAt);
    /* RULING: tied totals are broken by arrival (the earlier chip ranks higher); Tightrope at exactly 21 beats every other 21, and two Tightropes are ordered by arrival; a last tie (no arrival recorded) goes to the seat nearest the first player, so every place is different */
    const rank = (i, j) => { const ta = info[i].total, tb = info[j].total; if (ta !== tb) return tb - ta; if (ta === T) { const ra = faceUp(s, i, 'tightrope'), rb = faceUp(s, j, 'tightrope'); if (ra !== rb) return ra ? -1 : 1; } return (early(i) - early(j)) || (seatPos(i) - seatPos(j)); };
    const sorted = ok.slice().sort(rank);
    const place = {}; sorted.forEach(i => { place[i] = 1 + sorted.filter(j => rank(j, i) < 0).length; });
    const pts = {}, table = R.POINTS_BY_PLACE[N];
    ok.forEach(i => { pts[i] = table[place[i] - 1]; });
    const bust = s.part.filter(i => s.pl[i].status === 'busted');
    bust.forEach(i => { pts[i] = 0; if (faceUp(s, i, 'side-bet') && bust.some(j => j !== i)) pts[i] += R.sideBetBonus; });          /* RULING: a busted player scores the last-place entry; Side Bet adds 1 more, but only when another player also busted */
    if (s.tiebreak) s.part.forEach(i => { pts[i] = 0; });          /* RULING: a tiebreak round only compares places, it scores nothing */
    // draft priority
    s.part.forEach(i => { s.pl[i].prio = false; });
    if (!s.tiebreak) {
      for (const i of ok) {
        if (faceUp(s, i, 'run') && hasRun(info[i].vals)) { s.pl[i].prio = true; s.pl[i].runRound = true; }
        if (faceUp(s, i, 'sandbag') && ok.length >= 2 && place[i] === Math.max(...ok.map(j => place[j]))) s.pl[i].prio = true;
      }
    }
    const over = {}; s.part.forEach(i => { if (pts[i] && s.pl[i].pts + pts[i] > s.winAt) { over[i] = pts[i]; pts[i] = 0; log(s, `${nameOf(s, i)} would go past ${s.winAt} points, so scores nothing this round.`, i); } });
    s.part.forEach(i => { s.pl[i].pts += pts[i]; });
    s.result = { round: s.round, rows: s.part.map(i => ({ p: i, total: info[i] ? info[i].total : null, busted: s.pl[i].status === 'busted', place: s.pl[i].status === 'busted' ? null : place[i], pts: pts[i], over: over[i] || 0, line: s.pl[i].line.map(e => ({ id: e.c.id, u: e.c.u })), load: s.pl[i].load, prio: s.pl[i].prio, arrived: s.pl[i].arrivedAt })) };
    s.history.push({ round: s.round, tiebreak: s.tiebreak, pts: Object.fromEntries(s.part.map(i => [i, pts[i]])), len: Object.fromEntries(s.part.map(i => [i, s.pl[i].line.length])), hit: Object.fromEntries(s.part.map(i => [i, !!s.pl[i].hitRound])), open: Object.fromEntries(s.part.map(i => [i, s.pl[i].opening])), run: Object.fromEntries(s.part.map(i => [i, !!s.pl[i].runRound])) });
    log(s, `Round ${s.round} scores: ` + s.part.map(i => `${nameOf(s, i)} ${pts[i]}`).join(', ') + '.');
    s.phase = 'results';
    ask(s, null, 'results', 'Round results', [opt('continue', 'Continue')]);
  }
  function afterResults(s) {
    if (s.tiebreak) {
      const rows = s.result.rows;                                   // only the highest finisher(s) go on; none of them busted, unless everybody did
      const live = rows.filter(r => !r.busted), top = live.length ? live.filter(r => r.place === 1).map(r => r.p) : rows.map(r => r.p);
      if (top.length === 1) { s.winner = top[0]; s.phase = 'over'; log(s, `${nameOf(s, top[0])} wins the game!`); return; }
      s.part = top.slice().sort((a, b) => a - b); s.first = s.part.includes(s.first) ? s.first : s.part[0]; cleanup(s, true); startRound(s); return;
    }
    if (Math.max(...s.pl.map(p => p.pts)) >= s.winAt) {          // someone reached the target: the game ends, with no draft
      const mx = Math.max(...s.pl.map(p => p.pts)), tied = s.pl.map((p, i) => i).filter(i => s.pl[i].pts === mx);
      if (tied.length === 1) { s.winner = tied[0]; s.phase = 'over'; log(s, `${nameOf(s, tied[0])} wins the game!`); return; }
      s.tiebreak = true; s.part = tied.slice().sort((a, b) => a - b); s.first = tied.includes(s.first) ? s.first : tied[0]; cleanup(s, true); startRound(s); return;
    }
    startDraft(s);
  }

  // ---------- the draft ----------
  function startDraft(s) {
    const N = s.n, count = Math.min(s.wild.length, R.marketPerPlayer * N);
    s.market = s.wild.splice(0, count);
    const byPts = (a, b) => a.pts - b.pts || a.r - b.r;
    const mk = i => ({ i, pts: s.pl[i].pts, r: rnd(s) });
    const pri = s.part.filter(i => s.pl[i].prio).map(mk).sort(byPts), rest = s.part.filter(i => !s.pl[i].prio).map(mk).sort(byPts);
    const order = pri.concat(rest).map(x => x.i);
    const ties = (arr) => arr.some((x, k) => k && arr[k - 1].pts === x.pts);
    s.draft = { order: order.concat(order), k: 0, tie: ties(pri) || ties(rest), picks: [], row: 1, per: order.length };
    s.phase = 'draft'; log(s, 'Draft: ' + order.map(i => nameOf(s, i)).join(', ') + (s.draft.tie ? ' (ties broken at random)' : '') + '.');
    s.stack = [{ t: 'draftpick', step: 0 }];
  }
  H.draftpick = (s, t, a) => {
    const dr = s.draft;
    if (t.step === 1) { const u = idx(a), k = s.market.findIndex(c => c.u === u), c = s.market.splice(k, 1)[0], p = dr.order[dr.k]; c.o = p; s.pl[p].deck.push(c); dr.picks.push({ p, u: c.u }); log(s, `${nameOf(s, p)} drafts ${DEF[c.id].name}.`, p); dr.k++; t.step = 0; }
    if (dr.row && dr.k < dr.order.length && dr.k >= dr.per * dr.row) { s.removed.push(...s.market.splice(0)); s.market = s.wild.splice(0, Math.min(s.wild.length, R.marketPerPlayer * s.n)); dr.row++; log(s, 'A new row of wildcards comes out.'); }
    if (dr.k >= dr.order.length || !s.market.length) { done(s, t); s.removed.push(...s.market.splice(0)); cleanup(s, false); s.round++; s.first = nextSeat(s, s.first); s.draft = null; startRound(s); return; }
    const p = dr.order[dr.k];
    ask(s, p, 'pick', `${nameOf(s, p)}: pick a wildcard`, s.market.map(c => opt('c' + c.u, DEF[c.id].name, { u: c.u }))); t.step = 1;
  };
  function cleanup(s, tiebreak) {
    for (const i of s.part) { const p = s.pl[i]; for (const e of p.line) { const o = e.c.o; if (o >= 0) s.pl[o].deck.push(e.c); } p.line = []; }
    for (const c of s.discard) if (c.o >= 0) s.pl[c.o].deck.push(c);
    s.discard = [];
    s.pl.forEach((p, i) => { if (s.part.includes(i) || true) { shuffle(s, p.deck); } p.load = 0; p.known = { top: [], bottom: null, all: null, hidden: {}, tell: [] }; });
    if (tiebreak) s.round++;
    s.mod = {};
  }

  // ---------- views and helpers for the UI and the AI ----------
  const deckList = (s, p) => Object.values(s.cards).filter(c => c.o === p && !s.removed.includes(c)).map(c => c.id);
  function viewFor(s, who, forAI) {          // what `who` may know: everything public, plus their own hidden card and private info
    const showAll = s.showAll && !forAI, pend = s.pending || (isOpen(s) && s.pl[who] && s.pl[who].status === 'active' && !s.pl[who].locked && who === s.active ? { who, kind: 'turn', prompt: '', opts: turnOptions(s, who) } : null);
    const v = JSON.parse(JSON.stringify(Object.assign({}, s, { cards: null, stack: null })));
    v.me = who; delete v.rng; v.cards = null; v.wild = s.wild.length;
    const idOf = u => (s.cards[u] ? s.cards[u].id : '?');
    v.pl.forEach((p, i) => {
      p.deckCount = p.deck.length; if (i === who) p.deckIds = s.pl[i].deck.map(c => c.id).sort();
      const mask = c => ({ u: c.u, id: '?', o: c.o });
      if (i !== who && !showAll) { p.deck = p.deck.map(mask); p.known = null; p.line.forEach(e => { if (e.down) e.c = mask(e.c); }); }
      else if (i === who && !showAll) { p.deck = p.deck.map(mask); p.line.forEach(e => { if (e.unk) e.c = mask(e.c); }); const k = p.known, bd = faceUp(s, i, 'bottom-deal') ? s.pl[i].deck[s.pl[i].deck.length - 1] : null; if (bd) k.bottom = bd.u; k.topIds = k.top.map(idOf); k.bottomId = k.bottom ? idOf(k.bottom) : null; k.hiddenIds = Object.fromEntries(Object.entries(k.hidden).map(([j, u]) => [j, idOf(u)])); k.allIds = k.all ? k.all.map(idOf) : null; }
      else if (showAll) { p.deck = p.deck.map(c => ({ u: c.u, id: idOf(c.u), o: c.o })); p.known = p.known || { top: [], bottom: null, all: null, hidden: {}, tell: [] }; }
    });
    if (pend) { v.pending = JSON.parse(JSON.stringify(pend)); if (pend.src) v.pending.srcId = idOf(pend.src); if (pend.show) v.pending.showIds = pend.show.map(idOf); if (pend.opts) v.pending.opts.forEach(o => { if (o.u) o.id2 = idOf(o.u); }); }
    return v;
  }
  const info = { act, turnOptions, openPlayers, isOpen, track, trackAll, DEF, T, def, minTotal, bestTotal, bestChoice, range, walk, lineValuesFor, optionsFor, hasRun, deckList, alive, others, faceUp, entry, usable, canUseFree, interrupts, hasMuscle, seatOrder, nextSeat, nameOf, mod };

  // ---------- checks used by the tests and the simulation ----------
  function auditCards(s) {            // every card is in exactly one place
    const seen = new Map(); const put = (c, where) => { if (seen.has(c.u)) throw new Error('card ' + c.u + ' is in two places: ' + seen.get(c.u) + ' and ' + where); seen.set(c.u, where); };
    s.pl.forEach((p, i) => { p.deck.forEach(c => put(c, 'deck' + i)); p.line.forEach(e => put(e.c, 'line' + i)); });
    s.discard.forEach(c => put(c, 'discard')); s.removed.forEach(c => put(c, 'removed')); s.market.forEach(c => put(c, 'market')); s.wild.forEach(c => put(c, 'wild'));
    if (seen.size !== Object.keys(s.cards).length) throw new Error('a card is missing: ' + seen.size + ' of ' + Object.keys(s.cards).length);
    s.pl.forEach((p, i) => { if (p.load < 0) throw new Error('negative Load'); });
    return true;
  }

  return Object.assign({ Rivals, newGame, answer, run, startRound, viewFor, auditCards, giveLoad, rnd, shuffle, log, T }, info);
})();

;
/* ==== games/stackjack/ai.js ==== */
/* Stackjack: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
// ---- THE COMPUTER PLAYERS: they answer the same pending decisions a person does, from `Engine.viewFor(s, who, true)` only (their own cards, what they have peeked at, and what everyone can see) ----
const AI = (() => {
  const E = Engine, D = GAME_DATA, A = D.ai, T = E.T, DEF = E.DEF;
  const hashOf = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const low = id => { const v = DEF[id].val; return v.kind === 'fixed' ? v.v : v.kind === 'flex' ? Math.min(...v.opts) : v.kind === 'range' ? v.min : v.kind === 'ringer' ? 1 : 1; };
  const high = id => { const v = DEF[id].val; return v.kind === 'fixed' ? v.v : v.kind === 'flex' ? Math.max(...v.opts) : v.kind === 'range' ? v.max : v.kind === 'ringer' ? 8 : 4; };
  // another player's total counting only what is face up
  function faceUpMax(v, j) {
    const pl = v.pl[j], fake = { pl: { [j]: Object.assign({}, pl, { line: pl.line.filter(e => !e.down) }) }, mod: v.mod };
    return E.range(fake, j).max;
  }
  const selfBest = v => E.bestTotal(v, v.me);
  const selfMin = v => E.minTotal(v, v.me);
  function bustChance(v) {
    const me = v.pl[v.me], mn = selfMin(v);
    if (me.known && me.known.topIds && me.known.topIds[0] && me.known.topIds[0] !== '?') return mn + low(me.known.topIds[0]) > T ? 1 : 0;
    const ids = me.deckIds || []; if (!ids.length) return 0;
    return ids.filter(id => mn + low(id) > T).length / ids.length;
  }
  const rival = (v, ids) => ids.slice().sort((a, b) => { const fa = faceUpMax(v, a), fb = faceUpMax(v, b), ea = fa > T ? -1 : fa, eb = fb > T ? -1 : fb; return (eb - ea) || (v.pl[b].pts - v.pl[a].pts); })[0];
  function bestWith(v, u, d) {          // my best total if card u counted d more
    const m = v.mod[u] || (v.mod[u] = { fd: 0, half: 0, side: false, chosen: null }); const old = m.fd; m.fd += d; const b = selfBest(v); m.fd = old; return b === null ? -1 : b;
  }
  const level = (v, who) => E.Rivals.level(v.pl[who].level), dials = (v, who) => E.Rivals.dials(v.pl[who].level);          // (also a game saved when they were called something else)
  const optional = (v, who, u) => dials(v, who).uses === undefined || hashOf(u * 31 + v.round) < dials(v, who).uses;

  // the two lower levels: stopping here, with the totals as they stand, would land me on exactly the points that win
  function landing(v) {
    const me = v.me, mine = selfBest(v), at = v.pl[me].arrivedAt; if (v.tiebreak || mine === null) return false;
    const place = E.others(v, me).filter(j => { const b = E.bestTotal(v, j); return b !== null && (b > mine || b === mine && v.pl[j].arrivedAt < at); }).length;
    return mine >= A.landingFrom && v.pl[me].pts + D.rules.POINTS_BY_PLACE[v.part.length][place] === v.winAt;
  }

  function turn(v, pd) {
    const me = v.me, lv = level(v, me), ids = pd.opts.map(o => o.id), pl = v.pl[me];
    const useOf = id => { const o = pd.opts.find(x => x.id.startsWith('use') && v.pl[me].line.find(e => e.c.u === Number(x.id.slice(3)) && e.c.id === id)); return o ? o.id : null; };
    const best = selfBest(v);
    // 1. peeks and information before deciding
    let u;
    if ((u = useOf('shiner')) && optional(v, me, 1) && !(pl.known.topIds && pl.known.topIds[0])) return u;
    if ((u = useOf('spotter')) && optional(v, me, 2)) return u;
    if ((u = useOf('heat')) && optional(v, me, 3)) return u;
    if ((u = useOf('bribe')) && optional(v, me, 4)) return u;
    if ((u = useOf('fixer')) && optional(v, me, 5)) { const cur = best === null ? -1 : best; let gain = false; for (const e of pl.line) if (e.c.id !== 'fixer') for (const d of [1, -1]) { const b = bestWith(v, e.c.u, d); if (b > cur) gain = true; } if (gain) return u; }
    if ((u = useOf('split')) && optional(v, me, 6) && best !== null && best < T) { /* only when it helps: checked at the card choice */ if (pl.line.some(e => e.c.id !== 'split' && E.lineValuesFor(v, me, null))) { /* try */ } }
    // 2. hit or pass
    const hasDD = ids.includes('double');
    const others = E.others(v, me), topOthers = others.length ? Math.max(...others.map(j => faceUpMax(v, j))) : 0;
    const bc = bustChance(v);
    if (hasDD && lv !== 'casual' && best !== null && best <= 9 && bc < .2 && optional(v, me, 7)) return 'double';
    if (!ids.includes('hit')) return 'pass';
    if (landing(v)) return 'pass';
    const near = v.tiebreak || D.rules.POINTS_BY_PLACE[v.part.length].includes(v.winAt - pl.pts);          // (this round could win me the game: then casual thinks too)
    if (lv === 'casual' && !near) return best !== null && best <= dials(v, me).hitAtMost ? 'hit' : 'pass';
    const th = thinking(v, {}, p => Math.exp(p * (dials(v, me).pointWorth || D.ai.dials.skilled.pointWorth))), first = nextUp(v).map(id => adds(v, me, id));
    return th.hit(th.m, th.deckOf(less(th.ids, nextUp(v))), th.trick, first) > th.stay(th.m) ? 'hit' : 'pass';
  }

  function choose(v, pd) {
    const me = v.me, pl = v.pl[me], src = pd.srcId, ids = pd.opts.map(o => o.id), lv = level(v, me);
    if (pd.kind === 'ack' || pd.kind === 'results') return pd.opts[0].id;
    if (pd.kind === 'turn') return turn(v, pd);
    if (pd.kind === 'window') {
      for (const id of ['palm', 'stacker', 'bribe', 'holdout', 'fall-guy', 'getaway-car']) if (ids.includes(id)) return id;
      return 'decline';
    }
    if (pd.kind === 'pick') {
      if (lv === 'casual') return ids[Math.floor(hashOf(v.round * 13 + ids.length * 7 + (pl.pts || 0)) * ids.length)];
      const sure = o => A.draftWorth[o.id2] + (hashOf(o.u * 53 + v.round * 7 + me) - .5) * A.draftDoubt;
      return pd.opts.slice().sort((a, b) => sure(b) - sure(a))[0].id;
    }
    if (pd.kind === 'target') {
      const t = pd.opts.map(o => o.p); const sid = src;
      const helpful = false;
      return 'p' + rival(v, t);
    }
    if (pd.kind === 'card') {
      const cs = pd.opts.map(o => ({ o, id: o.id2, u: o.u })), val = c => E.lineValuesFor(v, me, null)[pl.line.findIndex(e => e.c.u === c.u)] || 0;
      if (src === 'holdout' || src === 'stacker') return cs.slice().sort((a, b) => val(b) - val(a))[0].o.id;
      if (src === 'fixer') { let bestO = cs[0].o.id, bv = -2; for (const c of cs) for (const d of [1, -1]) { const b = bestWith(v, c.u, d); if (b > bv) { bv = b; bestO = c.o.id; } } return bestO; }
      if (src === 'split') { let bestO = cs[0].o.id, bv = -2; for (const c of cs) { const m = v.mod[c.u] || (v.mod[c.u] = { fd: 0, half: 0, side: false, chosen: null }); m.half++; const b = selfBest(v); m.half--; if ((b === null ? -1 : b) > bv) { bv = b === null ? -1 : b; bestO = c.o.id; } } return bestO; }
      return cs[0].o.id;
    }
    // generic choices
    const sh = pd.showIds || [];
    if (pd.alibi) { const b = selfBest(v); if (pd.fx === 'load') return b !== null && b >= T - 2 ? 'cancel' : 'allow'; if (pd.fx === 'force') return b !== null && b >= 17 ? 'cancel' : 'allow'; return pd.fx === 'plant' || pd.fx === 'swap' ? 'cancel' : 'allow'; }
    const fits = id => { const b = selfBest(v); return b !== null && b + low(id) <= T; };
    if (src === 'second-deal' || pd.prompt.startsWith('Second Deal')) return sh[0] && selfMin(v) + low(sh[0]) > T ? 'use' : 'keep';
    if (pd.prompt.startsWith('Shiner')) return sh[0] && !fits(sh[0]) ? 'bottom' : 'keep';
    if (pd.prompt.startsWith('Nerve')) return sh[0] && fits(sh[0]) ? 'draw' : 'bottom';
    if (pd.prompt.startsWith('Bottom Deal')) { const b = pd.showIds && pd.showIds[0]; return b && fits(b) && bustChance(v) > .3 ? 'bottom' : 'top'; }
    if (pd.prompt.startsWith('Marked Card')) { const a = low(sh[0]), b = low(sh[1] || sh[0]); const bt = selfBest(v) || 0; return bt >= 14 ? (a <= b ? 'a' : 'b') : (a >= b ? 'a' : 'b'); }
    if (pd.prompt.startsWith('Card Counter')) { const bt = selfBest(v) || 0; let pick = null, pv = -1; for (const o of pd.opts) { const lo = low(o.id2); if (bt + lo <= T && lo > pv) { pv = lo; pick = o.id; } } return pick || pd.opts.slice().sort((a, b) => low(a.id2) - low(b.id2))[0].id; }
    if (pd.prompt.startsWith('Cold Deck')) { const bt = selfBest(v) || 0; let pick = null, pv = -1; for (const o of pd.opts) { const id = o.id2, lo = low(id); if (bt + lo <= T && lo > pv) { pv = lo; pick = o.id; } } return pick || pd.opts.slice().sort((a, b) => low(a.id2) - low(b.id2))[0].id; }
    if (pd.prompt.startsWith('Fixer')) { const t = sh[0]; const u = Number(pd.opts[0].id); let up = -2, dn = -2; const cu = pd.fixU; return 'up'; }
    if (pd.prompt.startsWith('Sleight')) return pd.opts[0].id;
    return pd.opts[0].id;
  }

  // the best answer for the Fixer direction needs the card that was picked
  function fixerDir(v, pd) {
    const u = pd.show && pd.show[0]; if (u === undefined) return 'up';
    const up = bestWith(v, u, 1), dn = bestWith(v, u, -1); return up >= dn ? 'up' : 'down';
  }

  // ---------- the best player ----------
  /* It weighs every choice by what it is likely to be worth. It plays the rest of the round out many times for the others (what is in their lines,
     the number cards they have not drawn yet, a few ordinary wildcards for the ones nobody can see), which gives a worth to every total it could stop
     on: the points of that place, and how good that many points are on the way to exactly 21. Then it counts through its own deck, whose cards it
     knows but not their order, for what hitting is worth. A line is a set of totals (bit n: it can count as n), so cards with two values are kept open.
     Nothing here looks past what the seat may see. */
  const FULL = (1 << (T + 1)) - 1, BUST = T + 1, TRICKS = ['holdout', 'stacker', 'fall-guy'];
  const highBit = m => 31 - Math.clz32(m), plus = (m, opts) => { let r = 0; for (const o of opts) r |= m << o; return r & FULL; };
  const dice = seed => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // a player's line as a set of totals, with their Load, and with some cards left out or changed
  function totals(v, p, change = {}) {
    const pl = v.pl[p], load = pl.load + (change.load || 0); if (pl.getaway !== null) return plus(1, [pl.getaway + load]);
    const line = change.line || pl.line.filter(e => !(change.without || []).includes(e.c.u)); let m = 0;
    E.walk({ pl: { [p]: { line } }, mod: v.mod }, p, vals => { let t = load; for (const x of vals) t += x; if (t <= T) m |= 1 << t; return false; }); return m;
  }
  // what a card could add if this player drew it
  function adds(v, p, id) {
    const d = DEF[id].val, line = v.pl[p].line, shaves = line.filter(e => e.c.id === 'shave-job').length, more = line.filter(e => e.c.id === 'headcount').length;
    const opts = d.kind === 'fixed' ? [d.v] : d.kind === 'flex' ? d.opts : d.kind === 'range' ? [1, 2, 3, 4, 5] : d.kind === 'ringer' ? [1, line.length ? low(line[line.length - 1].c.id) : 1] : [line.length + 1];
    return id === 'plant' ? [0] : opts.map(x => (x && shaves ? Math.max(1, x - shaves) : x) + more);
  }
  const trick = (v, p) => { const has = id => v.pl[p].line.some(e => e.c.id === id && E.usable(v, e)); return TRICKS.some(has) || (v.active === p && has('palm')) ? 1 : has('getaway-car') ? 2 : 0; };
  // how the others may end this round: for each imagined ending, each rival's total (BUST: busted) and when they got there.  hurt: what is about to happen to one of them
  function endings(v, hurt = {}) {
    const me = v.me, next = dice(v.round * 7919 + v.tick * 31 + me), list = [];
    const rivals = v.part.filter(j => j !== me).map(j => {
      const pl = v.pl[j], mine = c => c.o === j, seen = v.pl.flatMap(p => p.line.map(e => e.c)).concat(v.discard).filter(mine).map(c => c.id), h = hurt.to === j ? hurt : {};
      const deck = D.numbers.filter(c => !seen.includes(c.id)).slice(0, pl.deckCount).map(c => adds(v, j, c.id)); while (deck.length < pl.deckCount) deck.push(A.unknownWild[deck.length % A.unknownWild.length]);
      const was = pl.status === 'busted' ? 0 : totals(v, j), m0 = !was ? 0 : totals(v, j, { load: h.load || 0 });
      return { j, pl, deck, was, m0, force: h.force, trick: trick(v, j), stop: {} };
    });
    for (let k = 0; k < A.endings; k++) list.push(rivals.map(r => {
      let m = r.m0, t = r.trick, moved = r.m0 !== r.was, open = !r.pl.locked && r.pl.getaway === null, force = r.force, n = 0;
      const lost = back => { if (t === 2) m = 1 << 17; else if (t === 1) m = back; else m = 0; if (t === 2) open = false; t = 0; };
      if (!r.was) return [BUST, 0];
      if (!m) lost(1 << Math.max(1, highBit(r.was) - 4));
      while (m && r.deck.length && (force || open) && n++ < 9) {
        if (!force) { if (r.stop[m] === undefined) r.stop[m] = r.deck.filter(o => !plus(m, o)).length / r.deck.length >= A.othersStop; if (r.stop[m]) break; }
        force = false; const to = plus(m, r.deck[Math.floor(next() * r.deck.length)]); if (to) m = to; else lost(m); moved = true;
      }
      return m ? [highBit(m), moved || !r.pl.arrivedAt ? v.tick + n * 4 + next() * 4 : r.pl.arrivedAt] : [BUST, 0];
    }));
    return { rivals, list };
  }
  const good = p => Math.exp(A.pointsWorth[Math.min(p, A.pointsWorth.length - 1)]);
  // what each total (BUST too) is worth to stop on: about the chance to win the game from there. Worked out when it is asked for
  function worths(v, hurt, like = good) {
    const me = v.me, { rivals, list } = endings(v, hurt), N = v.part.length, table = D.rules.POINTS_BY_PLACE[N] || [1], now = E.bestTotal(v, me), known = [];
    // each player: how good their points are after 0, 1, 2 … points for this round, and whether that wins
    const who = j => { const pts = v.pl[j].pts, after = Array.from({ length: N + 1 }, (_, k) => (pts + k > v.winAt ? pts : pts + k)); return { j, good: after.map(p => like(p)), wins: after.map(p => p === v.winAt), rope: E.faceUp(v, j, 'tightrope'), side: E.faceUp(v, j, 'side-bet') ? D.rules.sideBetBonus : 0 }; };
    const mine = who(me), them = rivals.map(r => who(r.j)), beats = (a, b) => a.n !== b.n ? a.n > b.n : a.n === T && a.p.rope !== b.p.rope ? a.p.rope : a.at < b.at;
    const ends = list.map(end => { const all = end.map(([n, at], k) => ({ n, at, p: them[k] })); return { up: all.filter(x => x.n !== BUST).sort((a, b) => (beats(a, b) ? -1 : 1)), out: all.filter(x => x.n === BUST) }; });
    return x => {
      if (known[x] !== undefined) return known[x];
      const my = { n: x, at: x === now ? v.pl[me].arrivedAt : v.tick + 5, p: mine }; let sum = 0;
      for (const { up, out } of ends) {
        let place = x === BUST ? up.length : 0; if (x !== BUST) while (place < up.length && beats(up[place], my)) place++;
        const got = x === BUST ? (out.length ? mine.side : 0) : table[place], busts = out.length + (x === BUST);
        if (v.tiebreak) { sum += x !== BUST && !place ? 1 : x === BUST && !up.length ? 1 / N : 0; continue; }
        let whole = mine.good[got], won = mine.wins[got] ? 1 : 0;
        for (let k = 0; k < up.length; k++) { const pts = table[k + (x !== BUST && k >= place ? 1 : 0)]; whole += up[k].p.good[pts]; if (up[k].p.wins[pts]) won++; }
        for (const o of out) { const pts = busts > 1 ? o.p.side : 0; whole += o.p.good[pts]; if (o.p.wins[pts]) won++; }
        sum += won ? (mine.wins[got] ? 1 / won : 0) : mine.good[got] / whole;
      }
      return (known[x] = sum / ends.length);
    };
  }
  // everything it needs for one decision
  function thinking(v, hurt, like) {
    const me = v.me, pl = v.pl[me], at = worths(v, hurt, like), ids = pl.deckIds || [], seen = new Map();
    const deckOf = list => list.map(id => adds(v, me, id)), stay = m => (m ? at(highBit(m)) : at(BUST));
    // what it is worth to be free to hit or stop with this line; `first`: the next cards, when they are known
    function free(m, deck, t, first = [], depth = 6, used = 0, key = '') {
      if (!m) return at(BUST);
      const stop = stay(m); if (!deck.length && !first.length || !depth) return stop;
      const k = first.length ? null : key + m + ',' + t + ',' + (deck.length <= 10 ? used : depth); if (k && seen.has(k)) return seen.get(k);
      const h = hit(m, deck, t, first, depth, used, key), r = Math.max(stop, h); if (k) seen.set(k, r); return r;
    }
    const saved = (m, t) => (t === 2 ? at(17) - A.getawayCost : t === 1 ? stay(m) : at(BUST));
    function hit(m, deck, t, first = [], depth = 6, used = 0, key = '') {
      if (first.length) { const to = plus(m, first[0]); return to ? free(to, deck, t, first.slice(1), depth - 1, used, key) : saved(m, t); }
      let sum = 0, n = 0; const small = deck.length <= 10;
      for (let i = 0; i < deck.length; i++) { if (small && used >> i & 1) continue; n++; const to = plus(m, deck[i]); sum += to ? free(to, deck, t, [], depth - 1, small ? used | 1 << i : 0, key) : saved(m, t); }
      return n ? sum / n : stay(m);
    }
    return { at, stay, free, hit, deckOf, ids, deck: deckOf(ids), trick: trick(v, me), m: totals(v, me) };
  }
  const less = (ids, gone) => { const r = ids.slice(); for (const g of gone) { const k = r.indexOf(g); if (k >= 0) r.splice(k, 1); } return r; };
  const most = (list, worth) => { let b = null, bw = -Infinity; for (const x of list) { const w = worth(x); if (w > bw + 1e-9) { bw = w; b = x; } } return { it: b, w: bw }; };
  const changed = (v, u, key, by, then) => { const m = v.mod[u] || (v.mod[u] = { fd: 0, half: 0, side: false, chosen: null }); m[key] += by; const r = then(); m[key] -= by; return r; };

  // the best use of a card with a once-per-round ability: { w: its worth, u, d, to } for the questions that follow
  function plan(v, id, own, th, first) {
    const me = v.me, L = v.pl[me].line, others = E.others(v, me), can = L.filter(e => e.c.u !== own), at = (m, h) => (h || th).free(m, th.deck, th.trick, h ? [] : first, 6, 0, id);
    if (id === 'fixer') return most(can.flatMap(e => [1, -1].map(d => ({ u: e.c.u, d }))), x => changed(v, x.u, 'fd', x.d, () => at(totals(v, me))));
    if (id === 'split') return most(can.map(e => ({ u: e.c.u })), x => changed(v, x.u, 'half', 1, () => at(totals(v, me))));
    if (id === 'sleight') return most(L.flatMap(e => L.map((_, k) => ({ u: e.c.u, to: k }))), x => { const line = L.filter(e => e.c.u !== x.u); line.splice(x.to, 0, L.find(e => e.c.u === x.u)); return at(totals(v, me, { line })); });
    if (id === 'stacker') return most(L.filter(e => e.c.o === me), e => th.free(totals(v, me, { without: [e.c.u] }), th.deck, 0, [adds(v, me, e.c.id)], 6, 0, 'st'));
    if (id === 'holdout') return most(can, e => th.free(totals(v, me, { without: [e.c.u, own] }), th.deck, 0, [], 6, 0, 'h'));
    if (id === 'palm') { const last = v.pl[me].lastDrawn; return { w: th.free(totals(v, me, { without: [last] }), th.deck, 0, first, 6, 0, 'p') }; }
    const ok = others.filter(j => !E.hasMuscle(v, j));
    if (id === 'heat') return most(ok.filter(j => v.pl[j].locked), j => at(th.m, thinking(v, { to: j, load: 1 })));
    if (id === 'bribe') return most(ok, j => at(totals(v, me, { load: -1 }), thinking(v, { to: j, load: 1 })));
    return { w: -1 };
  }
  // the next cards of its own deck, as far as it has looked
  const nextUp = v => { const k = v.pl[v.me].known; return ((k && k.topIds) || []).filter(id => id && id !== '?'); };
  function hardTurn(v, pd) {
    const me = v.me, pl = v.pl[me], th = thinking(v), first = nextUp(v).map(id => adds(v, me, id)), deck = th.deckOf(less(th.ids, nextUp(v))), can = pd.opts.map(o => o.id);
    const shiner = pd.opts.find(o => o.u && o.id2 === 'shiner'); if (shiner && !first.length) return shiner.id;
    const stop = th.stay(th.m), bottom = E.faceUp(v, me, 'bottom-deal') && pl.known.bottomId ? adds(v, me, pl.known.bottomId) : null;
    let best = { id: 'pass', w: stop }; const offer = (id, w) => { if (w > best.w + 1e-9) best = { id, w }; };
    if (can.includes('hit')) { offer('hit', Math.max(th.hit(th.m, deck, th.trick, first), bottom ? th.free(plus(th.m, bottom), deck, th.trick, first, 5, 0, 'b') : 0)); }
    if (can.includes('double')) {          // two hits whatever the first brings, then 1 Load for somebody else
      const one = (m, f, then) => (f ? then(plus(m, f)) : deck.reduce((sum, o) => sum + then(plus(m, o)), 0) / Math.max(1, deck.length)), bust = m => (th.trick ? th.stay(m) : th.at(BUST));
      offer('double', one(th.m, first[0], a => (a ? one(a, first[1], b => (b ? th.free(b, deck, th.trick) + A.loadWorth : bust(a))) : bust(th.m))));
    }
    for (const o of pd.opts) if (o.u && o.id.startsWith('use')) { const p = plan(v, o.id2, o.u, th, first), saving = ['palm', 'bribe'].includes(o.id2) ? 2 : 1; if (p.w > best.w + A.useFor * saving) best = { id: o.id, w: p.w }; }
    return best.id;
  }
  function hardAnswer(v, pd) {
    const me = v.me, ids = pd.opts.map(o => o.id), is = name => (pd.prompt || '').startsWith(name), show = (pd.showIds || []).map(id => adds(v, me, id)), src = pd.srcId, first = nextUp(v).map(id => adds(v, me, id));
    if (pd.kind === 'turn') return hardTurn(v, pd);
    const th = thinking(v), m = th.m, free = (x, f, deck, key) => th.free(x, deck || th.deck, th.trick, f || [], 6, 0, key || '');
    if (pd.kind === 'window') return most(ids, id => {
      const own = (pd.opts.find(o => o.id === id) || {}).u; if (id === 'decline') return th.at(BUST); if (id === 'getaway-car') return th.at(17) - A.getawayCost;
      if (id !== 'fall-guy') return plan(v, id, own, th, first).w;
      const c = v.cause[me].u, e = v.pl[me].line.find(x => x.c.u === c), to = most(E.others(v, me), j => th.free(totals(v, me, { without: [c] }), th.deck, 0, [], 6, 0, 'f') + (E.minTotal(v, j) + low(e.c.id) > T ? .02 : 0)); return to.w;
    }).it;
    if (pd.kind === 'target') {
      const load = is('Squeeze') || is('Long Shot') ? 2 : 1, card = is('Fall Guy') ? v.pl[me].line.find(x => x.c.u === v.cause[me].u) : null, own = v.pl[me].line.find(e => e.c.u === pd.src);
      const mine = card ? totals(v, me, { without: [card.c.u] }) : is('Bribe') ? totals(v, me, { load: -1 }) : is('Plant') ? totals(v, me, { without: [own.c.u] }) : m;
      return most(pd.opts, o => { if (E.hasMuscle(v, o.p) && !card && !is('Plant') && !is('Cooler')) return thinking(v).free(mine, th.deck, th.trick, first); return thinking(v, is('Cooler') ? { to: o.p, force: true } : { to: o.p, load: card ? low(card.c.id) : load }).free(mine, th.deck, th.trick, first); }).it.id;
    }
    if (pd.kind === 'card') { const p = plan(v, src, pd.src, th, first).it; return p ? 'c' + (p.u || p.c.u) : ids[0]; }
    if (pd.alibi) { const hurt = pd.fx === 'force' ? null : totals(v, me, { load: 1 }), allow = pd.fx === 'force' ? th.hit(m, th.deck, th.trick, first) : th.free(hurt, th.deck, th.trick, first, 6, 0, 'a'); return free(m, first) > allow + A.useFor * 2 ? 'cancel' : 'allow'; }
    if (is('Second Deal')) return free(plus(m, show[0])) >= th.hit(m, th.deck, th.trick) ? 'keep' : 'use';
    if (is('Shiner')) return free(m, show) >= free(m, [], th.deckOf(less(th.ids, pd.showIds)), 's') ? 'keep' : 'bottom';
    if (is('Nerve')) return free(plus(m, show[0])) > free(m, [], th.deckOf(less(th.ids, pd.showIds)), 'n') ? 'draw' : 'bottom';
    if (is('Bottom Deal')) return free(plus(m, show[0])) > (first.length ? free(plus(m, first[0]), first.slice(1)) : th.hit(m, th.deckOf(less(th.ids, pd.showIds)), th.trick, [], 6, 0, 'd')) ? 'bottom' : 'top';
    if (is('Marked Card') && show.length === 2) return free(m, show) >= free(m, [show[1], show[0]]) ? 'a' : 'b';
    if (is('Cold Deck') || is('Card Counter')) return most(pd.opts, o => free(m, [adds(v, me, o.id2)])).it.id;
    if (is('Fixer')) { const u = pd.show[0]; return most([1, -1], d => changed(v, u, 'fd', d, () => free(totals(v, me), first, null, 'x'))).it > 0 ? 'up' : 'down'; }
    if (is('Sleight')) { const u = pd.moving, L = v.pl[me].line, e = L.find(x => x.c.u === u); return 'i' + (e ? most(L.map((_, k) => k), k => { const line = L.filter(x => x !== e); line.splice(k, 0, e); return free(totals(v, me, { line }), first, null, 'z'); }).it : 0); }
    return ids[0];
  }

  function answer(s, who) {
    const v = E.viewFor(s, who, true), pd = v.pending; if (!pd) return null;
    if (level(v, who) === 'master' && !['ack', 'results', 'pick'].includes(pd.kind)) return hardAnswer(v, pd);
    if (pd.prompt && pd.prompt.startsWith('Fixer') && pd.opts.some(o => o.id === 'up')) return fixerDir(v, pd);
    return choose(v, pd);
  }
  return { answer };
})();

;
/* ==== games/stackjack/pieces.js ==== */
/* =====================================================================
   Stackjack: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data: each
   player's eight number cards (one each of 1 to 8), the wild cards (as many copies as the rules deal), a score chip for each player
   and the score track, from the engine's parts (TL.parts, SPEC 3.9). Nothing here changes play.
   pieces.csv is the card list in the required columns (id, deck, count, name, back) plus the category and value.
   ===================================================================== */
const StackjackPieces = (() => {
  const D = GAME_DATA, R = D.rules, P = TL.parts, SEATS = R.maxPlayers;
  const COLOURS = ['#e8c14a', '#58b6f0', '#e8744c', '#7ad08a', '#b48cf0', '#f08ab4'];          // the screen's seat colours
  const valText = v => (v.kind === 'fixed' ? String(v.v) : v.kind === 'flex' ? v.opts.join(' or ') : v.kind || '');
  const cards = P.combine(
    P.make('card', { id: 'number', name: 'Number card', deck: 'numbers', back: 'back-numbers', look: 'plain', count: SEATS * (R.NUMBER_COPIES || 1), variants: D.numbers.map(c => ({ id: 'number-' + c.id, name: c.name, subtitle: c.cat, fill: '#fbf6e8', band: '#1b4a35', byCopy: k => ({ band: COLOURS[(k - 1) % COLOURS.length] }) })) }),
    P.make('card', { id: 'wild', name: 'Wild card', deck: 'wilds', back: 'back-wilds', look: 'rules', count: R.WILDCARD_COPIES, variants: D.wild.map(c => ({ id: 'wild-' + c.id, name: c.name, subtitle: c.cat, text: (valText(c.val) ? 'Counts as **' + valText(c.val) + '**' : '') + (c.text ? (valText(c.val) ? '\n' : '') + c.text : ''), fill: '#fbf6e8', band: '#2a6b4d' })) }),
    P.back('back-numbers', { look: 'framed', title: '21', subtitle: D.title, fill: '#1b4a35', accent: '#e8c14a', edge: '#0c1a14', icon: 'star' }),
    P.back('back-wilds', { look: 'striped', title: 'Wild', fill: '#0c1a14', accent: '#e8c14a', edge: '#c8321a' }),
  );
  const parts = P.combine(
    P.make('token', { id: 'score-chip', name: 'Score chip', count: SEATS, look: 'disc', size: [14, 14], byCopy: k => ({ fill: COLOURS[(k - 1) % COLOURS.length] }) }),
    P.make('track', { id: 'score', name: 'Score track', look: 'ladder', tracks: [{ id: 'points', name: 'Points', from: 0, to: R.WIN_POINTS, start: 0 }], fill: '#e8d9b8' }),
  );
  const components = cards.components.concat(parts.components), faces = Object.assign({}, cards.faces, parts.faces);
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'category', 'value']]
    .concat(D.numbers.map(c => ['number-' + c.id, 'numbers', SEATS * (R.NUMBER_COPIES || 1), c.name, 'back-numbers', c.cat, valText(c.val)]))
    .concat(D.wild.map(c => ['wild-' + c.id, 'wilds', R.WILDCARD_COPIES, c.name, 'back-wilds', c.cat, valText(c.val)])));
  const layout = {
    table: [900, 700],
    zones: {
      market: { kind: 'row', at: [0, 0], label: 'Market', face: 'up' },
      wilds: { kind: 'pile', at: [-200, 0], label: 'Wild cards' },
      discard: { kind: 'pile', at: [200, 0], face: 'up', label: 'Discard' },
      deck: { kind: 'pile', owner: 'seat', at: [-60, 40], label: 'Deck' },
      line: { kind: 'row', owner: 'seat', at: [30, 40], face: 'up', label: 'Line' },
      score: { kind: 'track', at: [0, -150], label: 'Score' },
    },
    setup: [{ deck: 'wilds', zone: 'wilds', faceDown: true }, { component: 'score', zone: 'score' }],
  };
  return { csv, components, faces, layout };
})();

;
/* ==== games/stackjack/theme.js ==== */
/* Stackjack: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where; --u is worked out there).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const StackjackTheme = String.raw`
.t-root { --gold:#f2c14e; --text:#f4efe0; --dim:#b9c9b8; color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; background: radial-gradient(ellipse 90% 70% at 50% 38%, #2f8a5f 0%, #1b5a3d 45%, #0b2418 100%); }
/* what the old page's own tags did by themselves */
.t-title { font-size: 24px; font-weight: 700; } .h3 { font-size: 18.72px; } .who, .pile .n, .lbchip .n, .chp .n { font-weight: 700; } .small { font-size: 13.33px; } .hist th { font-weight: 700; }

.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: calc(env(safe-area-inset-top) + 8px) 12px calc(env(safe-area-inset-bottom) + 10px); overflow: hidden; }
/* ---- menus ---- */
.home, .over { justify-content: center; gap: 18px; }
.over { overflow-y: auto; justify-content: flex-start; padding-top: calc(env(safe-area-inset-top) + 50px); }
.hero { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.suits { font-size: 44px; font-weight: 900; letter-spacing: 6px; color: #f2c14e; text-shadow: 0 3px 0 #000; }

.h1 { margin: -4px 0 0; font-size: 84px; line-height: 1; font-weight: 1000; font-style: italic; color: #fff7d6; -webkit-text-stroke: 3px #0a2a1a; paint-order: stroke fill; text-shadow: 0 6px 0 #0d3b25, 0 14px 22px rgba(0,0,0,.6); text-align: center; }
.over .h1 { font-size: 56px; }
.tag { margin: 8px 0 0; color: #d6e8d2; text-align: center; font-size: 19px; max-width: 460px; text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.choices { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.big { min-width: 280px; max-width: 92%; padding: 14px 26px; min-height: 56px; border-radius: 16px; background: linear-gradient(#2f6b4b, #1b4430); border: 3px solid #e0b052; font-size: 20px; font-weight: 800; color: #fbf3d8; box-shadow: 0 5px 0 #06140d, inset 0 2px 0 rgba(255,255,255,.2); }
.big:active { transform: translateY(2px); }
.big.gold { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; border-color: #fff1bd; }
.big.ghost { background: rgba(0,0,0,.28); box-shadow: none; } .big.armed { background: linear-gradient(#e0583a, #a02612); border-color: #ffd0c0; }

.libback { background: rgba(8,20,14,.85); border-color: var(--gold); color: var(--text); }
.topbar { width: 100%; min-height: max(46px, calc(54px * var(--u, 1))); display: flex; align-items: center; justify-content: flex-end; gap: 8px; position: relative; flex: none; }
.topbar .rnd { position: absolute; left: 50%; transform: translateX(-50%); font-weight: 800; font-size: calc(19px * var(--u, 1)); color: var(--dim); white-space: nowrap; }
.chip { min-width: 46px; height: max(46px, calc(52px * var(--u, 1))); padding: 0 18px; border-radius: 26px; background: linear-gradient(#2f6b4b, #1b4430); border: 2px solid #e0b052; font-size: calc(18px * var(--u, 1)); font-weight: 800; box-shadow: 0 3px 0 #06140d; }
.sdot { width: 16px; height: 16px; border-radius: 50%; display: inline-block; flex: none; }
/* ---- the table ---- */
.game { gap: calc(8px * var(--u, 1)); padding-left: calc(14px * var(--u, 1)); padding-right: calc(14px * var(--u, 1)); }
.opps { width: 100%; display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: calc(8px * var(--u, 1)); flex: none; height: var(--oppH, auto); align-content: stretch; }
.opps .pnl { display: flex; flex-direction: column; }
.opps .pnl .line { flex: 1; align-content: center; justify-content: center; }
.merow { display: flex; gap: calc(10px * var(--u, 1)); flex: 1; min-height: 0; width: 100%; }
.merow .pnl.me { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.merow .pnl.me .line { flex: 1; align-content: center; justify-content: center; }
.score { width: 100%; display: flex; gap: calc(8px * var(--u, 1)); flex: none; }
.score .sc { flex: 1; min-width: 0; border: 3px solid var(--pc); border-radius: 12px; padding: calc(4px * var(--u, 1)) calc(10px * var(--u, 1)); background: rgba(0,0,0,.3); font-weight: 800; font-size: calc(17px * var(--u, 1)); } .score .sc .small { display: block; color: var(--dim); font-weight: 600; font-size: max(11px, calc(13px * var(--u, 1))); } .score .sc.now { background: var(--gold); color: #3b230a; } .score .sc.now .small { color: #5a3a10; }
.score .bar { height: calc(6px * var(--u, 1)); border-radius: 4px; background: rgba(255,255,255,.18); margin-top: 3px; overflow: hidden; } .score .bar i { display: block; height: 100%; background: var(--pc); }
.pnl { position: relative; background: rgba(0,0,0,.28); border: 3px solid var(--pc, #888); border-radius: 14px; padding: calc(6px * var(--u, 1)) calc(10px * var(--u, 1)) calc(8px * var(--u, 1)); min-width: 0; min-height: 0; }
.pnl.me { border-width: 4px; background: rgba(0,0,0,.34); }
.pnl.tgt { box-shadow: 0 0 0 4px var(--gold), 0 0 24px 6px rgba(242,193,78,.7); animation: pulse 1s ease-in-out infinite alternate; }
@keyframes pulse { to { box-shadow: 0 0 0 4px var(--gold), 0 0 6px 1px rgba(242,193,78,.4); } }
.phead { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: calc(16px * var(--u, 1)); } .phead .who { font-size: calc(20px * var(--u, 1)); } .pts { color: var(--dim); font-size: max(9.5px, calc(15px * var(--u, 1))); font-weight: 700; }
.bdg { font-size: max(9px, calc(12px * var(--u, 1))); font-weight: 800; padding: 2px calc(8px * var(--u, 1)); border-radius: 99px; background: rgba(255,255,255,.14); } .bdg.on { background: var(--gold); color: #3b230a; } .bdg.bad { background: #c0392b; }
.tot { margin-left: auto; font-size: calc(30px * var(--u, 1)); font-weight: 900; color: var(--gold); text-shadow: 0 2px 0 #000; }
.line { display: flex; flex-wrap: wrap; gap: calc(6px * var(--u, 1)); margin-top: 4px; align-items: flex-start; min-height: 40px; }
.load { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; font-weight: 800; align-self: center; margin-left: 4px; color: #ffd45e; } .load .dot { width: 14px; height: 14px; border-radius: 50%; background: #e8a61c; border: 2px solid #fff3c0; display: inline-block; margin-left: -6px; } .load .dot:first-child { margin-left: 0; }
.stamp { position: absolute; right: 12px; top: 40%; transform: rotate(-12deg); border: 4px solid #ff5a4a; color: #ff5a4a; font-weight: 1000; font-size: 28px; padding: 2px 12px; border-radius: 8px; background: rgba(0,0,0,.4); letter-spacing: 3px; animation: stamp .45s cubic-bezier(.2,1.6,.4,1); pointer-events: none; }
@keyframes stamp { from { transform: scale(2.6) rotate(-12deg); opacity: 0; } }
.pnl.busted .t-card { opacity: .7; }
.status { text-align: center; font-weight: 800; font-size: calc(22px * var(--u, 1)); min-height: calc(46px * var(--u, 1)); flex: none; } .status .small { display: block; color: var(--dim); font-weight: 500; font-size: max(12px, calc(15px * var(--u, 1))); min-height: 18px; }
.actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; flex: none; min-height: calc(76px * var(--u, 1)); }
.merow .actions { flex-direction: column; flex-wrap: nowrap; width: calc(210px * var(--u, 1)); min-height: 0; justify-content: stretch; }
.merow .actions .act { flex: 1; }
.act { min-width: calc(150px * var(--u, 1)); min-height: max(60px, calc(76px * var(--u, 1))); padding: 0 22px; border-radius: 18px; font-size: calc(30px * var(--u, 1)); font-weight: 900; border: 3px solid #fff3d6; box-shadow: 0 5px 0 #06140d; }
.wait { color: var(--dim); font-weight: 700; font-size: calc(18px * var(--u, 1)); align-self: center; text-align: center; padding: 0 10px; }
.act.hit { background: linear-gradient(#ff7a5a, #c8321a); } .act.pass { background: linear-gradient(#5ab0f0, #1f6fc0); } .act.dd { background: linear-gradient(#ffd45e, #e0a21b); color: #3b230a; font-size: calc(22px * var(--u, 1)); } .act.flip { background: linear-gradient(#b48cf0, #6d45c0); font-size: calc(20px * var(--u, 1)); }
/* ---- cards ---- */
.t-card { --w: var(--cw, 54px); position: relative; width: var(--w); height: calc(var(--w) * 1.42); flex: none; border-radius: 7px; background: linear-gradient(#fffaf0, #eadfc4); color: #1c1c24; border: 3px solid #59616e; display: flex; flex-direction: column; align-items: center; padding: 2px 1px; box-shadow: 0 2px 0 rgba(0,0,0,.5); overflow: hidden; text-align: center; }
.t-card .cval { font-size: calc(var(--w) * .42); font-weight: 900; line-height: 1.05; } .t-card .cname { font-size: calc(var(--w) * .17); font-weight: 800; line-height: 1.05; margin-top: 1px; } .t-card .cval.wide { font-size: calc(var(--w) * .3); } .t-card.lg .cval.wide { font-size: calc(var(--w) * .24); }
.t-card .cname.x1 { font-size: calc(var(--w) * .145); }

.t-card .cab { font-size: calc(var(--w) * .1); line-height: 1.12; margin: 3px 3px 2px; text-align: left; font-weight: 600; flex: 1; } .t-card .cab.sm { font-size: calc(var(--w) * .092); } .t-card .cab.tiny { font-size: calc(var(--w) * .08); }
.t-card.start .cval { margin: auto 0; font-size: calc(var(--w) * .62); } .t-card.lg { --w: var(--cw, 112px); border-width: 4px; border-radius: 10px; } .t-card.lg .cval { font-size: calc(var(--w) * .34); } .t-card.lg .cname { font-size: calc(var(--w) * .15); } .t-card.lg .cname.x1 { font-size: calc(var(--w) * .13); } .t-card.lg .cab { font-size: calc(var(--w) * .115); } .t-card.lg .cab.sm { font-size: calc(var(--w) * .105); } .t-card.lg .cab.tiny { font-size: calc(var(--w) * .092); }
.t-card.zoom { --w: calc(240px * var(--u, 1)); } 


.t-card.side { transform: rotate(90deg) scale(.85); margin: 0 calc(var(--w) * .2); opacity: .8; } .t-card.glow { outline: 4px solid var(--gold); outline-offset: 2px; animation: pulse 1s ease-in-out infinite alternate; }
.t-shade, .sheet { position: absolute; inset: 0; z-index: 30; background: rgba(0,0,0,.66); display: grid; justify-content: normal; place-items: center; padding: 14px; overflow: auto; }
.sheet.bottom { align-items: end; background: rgba(0,0,0,.25); }
.t-sheet, .sheetin { background: linear-gradient(#20523a, #12301f); border: 3px solid #e0b052; border-radius: 22px; padding: 18px; width: min(calc(600px * var(--u, 1) + 80px), 100%); max-height: 94%; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.t-sheet .t-title, .sheetin .t-title { margin: 0; color: var(--gold); } .t-sheet .p { margin: 0; font-size: 16px; line-height: 1.4; max-width: 460px; }
.opts2 { display: flex; flex-direction: column; gap: 8px; width: 100%; align-items: center; } .opts2 .big { width: 100%; max-width: 420px; }
.pickrow { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; } .pickrow .small { width: 100%; color: var(--dim); } .pickc { padding: 2px; border-radius: 10px; } .pickc .t-card { --w: calc(84px * var(--u, 1)); } .showrow .t-card { --w: calc(84px * var(--u, 1)); }
.decklist { width: 100%; max-height: 52vh; overflow-y: auto; text-align: left; } .drow { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; padding: 5px 2px; border-bottom: 1px solid rgba(255,255,255,.12); } .drow .small { width: 100%; color: var(--dim); font-size: 12px; }
/* ---- draft ---- */
.draft { flex: 1; min-height: 0; width: 100%; display: flex; flex-direction: column; gap: calc(8px * var(--u, 1)); text-align: center; } .draft .t-title { margin: 0; color: var(--gold); font-size: calc(30px * var(--u, 1)); } .dsub { margin: 0; color: var(--dim); font-size: calc(18px * var(--u, 1)); }
.market { flex: 1; min-height: 0; display: flex; flex-wrap: wrap; gap: calc(12px * var(--u, 1)); justify-content: center; align-content: center; } .mk { padding: 3px; border-radius: 14px; } .mk.canpick { outline: 4px dashed var(--gold); outline-offset: 2px; }
.dfoot { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; flex: none; } .pk { font-size: max(11px, calc(14px * var(--u, 1))); background: rgba(0,0,0,.3); padding: 3px 10px; border-radius: 99px; } .dfoot .chip { height: 44px; font-size: 16px; }
/* ---- results: the big moment ---- */
.results { position: absolute; inset: 0; z-index: 20; background: rgba(8,20,14,.96); --cw: calc(66px * var(--u, 1)); padding: calc(env(safe-area-inset-top) + 8px) 14px 12px; display: flex; flex-direction: column; align-items: center; gap: 8px; overflow-y: auto; }
.results .t-title { margin: 0; color: var(--gold); font-size: calc(30px * var(--u, 1)); } .rrows { width: 100%; max-width: 1100px; display: flex; flex-direction: column; gap: 8px; }
.rrow { border: 3px solid var(--pc); border-radius: 12px; padding: 6px 8px; background: rgba(255,255,255,.05); animation: slidein .5s var(--d, 0s) backwards; } .rrow.bad { border-style: dashed; }
.rtop { display: flex; align-items: baseline; gap: 10px; } .rtop .who { font-size: calc(22px * var(--u, 1)); } .rt { font-size: calc(32px * var(--u, 1)); font-weight: 900; color: var(--gold); animation: pop .5s calc(var(--d, 0s) + 1.4s) backwards; } .rp { margin-left: auto; font-weight: 800; color: var(--dim); animation: slidein .5s calc(var(--d, 0s) + 1.8s) backwards; }
.rline { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px; }
@media (min-aspect-ratio: 21/20) { .rrows { display: grid; grid-template-columns: 1fr 1fr; align-items: start; } }          /* (an iPad on its side: two and two, so the button below stays on the screen) */
@keyframes slidein { from { opacity: 0; transform: translateY(14px); } } @keyframes pop { from { opacity: 0; transform: scale(2); } }
.cardbk { display: flex; align-items: center; justify-content: center; border-radius: 7px; background: #1b4a35; border: 3px solid #0c1a14; box-shadow: inset 0 0 0 2px #e8c14a, 0 4px 0 rgba(0,0,0,.45); color: #e8c14a; font-weight: 900; font-size: calc(var(--cw) * .36); } .cardbk.wild { background: repeating-linear-gradient(45deg, #0c1a14 0 8px, #1c3329 8px 16px); border-color: #c8321a; font-size: calc(var(--cw) * .26); }
.results.skip *, .results.skip { animation: none !important; }

.track { display: flex; gap: calc(14px * var(--u, 1)); justify-content: center; align-items: flex-end; flex-wrap: wrap; padding: 6px 12px 0; min-height: calc(110px * var(--u, 1)); } .space { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: calc(70px * var(--u, 1)); } .space .sn { font-weight: 900; font-size: calc(22px * var(--u, 1)); color: var(--gold); border-top: 4px solid rgba(255,255,255,.3); width: 100%; text-align: center; padding-top: 2px; }
.stack { display: flex; flex-direction: column-reverse; align-items: center; padding-top: calc(30px * var(--u, 1)); } .chp { position: relative; width: calc(52px * var(--u, 1)); height: calc(52px * var(--u, 1)); border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0, var(--pc) 45%, #000 140%); border: 4px dashed rgba(255,255,255,.85); box-shadow: 0 4px 0 #000; display: grid; place-items: center; margin-top: calc(-30px * var(--u, 1)); } .chp:first-child { margin-top: 0; } .chp .n { font-size: calc(17px * var(--u, 1)); color: #0b0b0b; } .chp .first { position: absolute; right: -10px; top: -10px; font-weight: 900; font-size: calc(12px * var(--u, 1)); background: var(--gold); color: #3b230a; border-radius: 99px; padding: 1px 6px; box-shadow: 0 2px 0 #000; }
.tiehint { margin: 0; font-size: max(12px, calc(15px * var(--u, 1))); color: var(--dim); } .ractions { display: flex; gap: 10px; align-items: center; margin-top: auto; padding-top: 8px; flex-wrap: wrap; justify-content: center; }
.final { width: 100%; max-width: 420px; } .frow { display: flex; justify-content: space-between; padding: 8px 14px; margin: 4px 0; background: rgba(0,0,0,.3); border-radius: 12px; font-size: 18px; }
.hist { border-collapse: collapse; background: rgba(0,0,0,.28); border-radius: 12px; overflow: hidden; margin: 6px 0; } .hist td, .hist th { padding: 6px 12px; text-align: center; font-size: 15px; } .hist td:first-child { text-align: left; font-weight: 700; }
@media (max-width: 500px) { .hist td, .hist th { padding: 6px 2px; min-width: 21px; font-size: 13px; } .hist th { font-size: 11px; } .hist td:first-child { padding: 6px 4px 6px 8px; } }          /* (a phone: 14 rounds side by side) */
@media (orientation: landscape) and (max-height: 700px) { .h1 { font-size: 56px; } }
@media (orientation: portrait) { .merow { flex-direction: column; } .merow .actions { flex-direction: row; width: 100%; } }
@media (max-width: 520px) { .h1 { font-size: 60px; } }

/* ---- the tabletop look: felt, a wooden rail, cards and chips you could pick up ---- */

.t-root::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5; mix-blend-mode: overlay; background: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='.35'/></svg>"); }
.t-root::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 45; border: calc(9px * var(--u, 1)) solid transparent; border-image: linear-gradient(135deg, #8a5a2b, #5a3519 40%, #7a4b25 60%, #3d2310) 1; box-shadow: inset 0 0 0 2px rgba(0,0,0,.55), inset 0 0 70px 14px rgba(0,0,0,.55); }
.spot { position: absolute; left: 50%; top: 4%; width: min(120vw, 1100px); height: 70%; transform: translateX(-50%); pointer-events: none; background: radial-gradient(ellipse at 50% 35%, rgba(255,240,180,.38), rgba(255,240,180,0) 62%); }
.home { gap: calc(14px * var(--u, 1)); justify-content: center; }
.home > *:not(.libback):not(.spot):not(.chipstack):not(.t-credits) { position: relative; z-index: 1; } .home > .spot { z-index: 0; position: absolute; }
.fan { position: relative; width: min(94vw, calc(760px * var(--u, 1))); height: calc(310px * var(--u, 1)); flex: none; margin-bottom: calc(30px * var(--u, 1)); }
.fc { position: absolute; left: 50%; bottom: 0; --cw: calc(150px * var(--u, 1)); transform-origin: 50% 135%; transform: translateX(-50%) rotate(var(--r)); animation: dealin .7s calc(var(--k) * 90ms + .15s) cubic-bezier(.2,.9,.3,1.1) backwards; filter: drop-shadow(0 12px 10px rgba(0,0,0,.55)); }
.fc .t-card { transform: scale(1.0); }
@keyframes dealin { from { transform: translateX(-50%) translateY(140%) rotate(0deg) scale(.7); opacity: 0; } }
.chipstack { position: absolute; bottom: calc(26% * 1); display: flex; flex-direction: column-reverse; z-index: 2 !important; filter: drop-shadow(0 8px 6px rgba(0,0,0,.55)); }
.chipstack.l { left: max(2%, calc(50% - 560px * var(--u, 1))); } .chipstack.r { right: max(2%, calc(50% - 560px * var(--u, 1))); }
.chipstack .pchip + .pchip { margin-bottom: calc(-17px * var(--u, 1)); }
.chipstack { bottom: 34%; }
.pchip { display: block; width: calc(92px * var(--u, 1)); height: calc(34px * var(--u, 1)); border-radius: 50%; background: radial-gradient(ellipse at 50% 40%, var(--c) 0 52%, #fff 53% 60%, var(--c) 61% 100%); box-shadow: inset 0 -4px 0 rgba(0,0,0,.35), 0 4px 0 rgba(0,0,0,.5); border: 3px dashed rgba(255,255,255,.9); }
.home .h1 { font-size: calc(124px * var(--u, 1)); letter-spacing: 1px; background: linear-gradient(#fffbe0 10%, #f6cf5a 55%, #d58a1c 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: 0; paint-order: normal; text-shadow: none; filter: drop-shadow(0 4px 0 #6b3d08) drop-shadow(0 12px 14px rgba(0,0,0,.65)); margin: calc(-6px * var(--u, 1)) 0 0; }
.home > .t-credits.t-credits { bottom: calc(max(4px, env(safe-area-inset-bottom)) + 9px * var(--u, 1)); z-index: 46; }
.home .tag { font-size: calc(26px * var(--u, 1)); font-weight: 800; letter-spacing: 1px; color: #ffeebe; margin: 0; }
.choices { gap: calc(12px * var(--u, 1)); margin-top: calc(6px * var(--u, 1)); }
.choices .big { min-width: calc(360px * var(--u, 1)); min-height: max(60px, calc(68px * var(--u, 1))); font-size: calc(26px * var(--u, 1)); border-radius: 14px; letter-spacing: .5px; background: linear-gradient(#8a5a2b, #5a3519 55%, #46280f); border: 3px solid #e0b052; box-shadow: 0 6px 0 #1e1006, inset 0 2px 0 rgba(255,220,160,.45), inset 0 0 18px rgba(0,0,0,.35); }
.choices .big.gold { background: linear-gradient(#ffe48f, #e8a92c 60%, #c68416); color: #3b230a; border-color: #fff4c4; }
.choices .big.armed { background: linear-gradient(#e0583a, #a02612); }
/* the table */
.topbar .rnd { background: linear-gradient(#8a5a2b, #5a3519); border: 2px solid #2c1a0b; border-radius: 10px; padding: 5px 18px; color: #ffe9b0; box-shadow: inset 0 2px 0 rgba(255,220,160,.35), 0 3px 0 #1a0f06; text-shadow: 0 1px 0 rgba(0,0,0,.6); }
.chip { background: linear-gradient(#8a5a2b, #5a3519); border-color: #e0b052; box-shadow: 0 3px 0 #1a0f06, inset 0 2px 0 rgba(255,220,160,.35); }
.pnl { background: radial-gradient(ellipse at 50% 40%, rgba(0,0,0,.16), rgba(0,0,0,.38)); box-shadow: inset 0 0 0 2px rgba(0,0,0,.25), inset 0 6px 14px rgba(0,0,0,.35); outline: 2px dashed rgba(255,255,255,.12); outline-offset: -9px; }
.pnl.me { background: radial-gradient(ellipse at 50% 40%, rgba(255,255,255,.05), rgba(0,0,0,.42)); }
.pbody { display: flex; align-items: center; gap: calc(12px * var(--u, 1)); flex: 1; min-height: 0; }
.pbody .line { flex: 1; margin: 0; justify-content: center; align-content: center; align-self: stretch; }
.pile { position: relative; flex: none; width: calc(46px * var(--u, 1)); height: calc(64px * var(--u, 1)); margin-right: calc(6px * var(--u, 1)); }
.pnl.me .pile { width: calc(78px * var(--u, 1)); height: calc(110px * var(--u, 1)); }
.pile .bk { position: absolute; inset: 0; border-radius: 6px; background: radial-gradient(circle at 50% 50%, #9a2a2a 0 22%, transparent 23%), repeating-linear-gradient(45deg, #7a1d1d 0 4px, #5a1212 4px 8px); border: 3px solid #e8d49a; box-shadow: 0 2px 0 rgba(0,0,0,.6); }
.pile .bk:nth-child(1) { transform: translate(0, 0); } .pile .bk:nth-child(2) { transform: translate(3px, -3px); } .pile .bk:nth-child(3) { transform: translate(6px, -6px); }
.pile .n { position: absolute; right: -10px; bottom: -8px; z-index: 2; min-width: calc(26px * var(--u, 1)); text-align: center; font-size: calc(15px * var(--u, 1)); background: #0b0b0b; color: var(--gold); border: 2px solid var(--gold); border-radius: 99px; padding: 0 5px; }
.t-card { box-shadow: 0 4px 0 rgba(0,0,0,.45), 0 8px 12px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.7); background: linear-gradient(160deg, #fffdf6, #f0e4c6 70%, #e6d8b4); }
.t-card .cn { position: absolute; font-weight: 900; font-size: calc(var(--w) * .17); line-height: 1; } .t-card .cn.tl { top: 5%; left: 8%; } .t-card .cn.br { bottom: 5%; right: 8%; transform: rotate(180deg); }


.load .dot { width: calc(22px * var(--u, 1)); height: calc(22px * var(--u, 1)); background: radial-gradient(circle, #e0a82e 0 45%, #fff 46% 55%, #e0a82e 56%); border: 3px dashed #fff; box-shadow: 0 2px 0 rgba(0,0,0,.6); margin-left: calc(-9px * var(--u, 1)); }
.load { font-size: max(11px, calc(16px * var(--u, 1))); }
.score .sc { background: linear-gradient(#5a3519, #3d2310); border-width: 3px; box-shadow: inset 0 2px 0 rgba(255,220,160,.25), 0 3px 0 #1a0f06; } .score .sc.now { background: linear-gradient(#ffe48f, #e0a82e); }
.t-sheet, .sheetin { background: linear-gradient(#2a6a49, #123223); box-shadow: 0 0 0 4px #5a3519, 0 20px 40px rgba(0,0,0,.6); }
@media (orientation: portrait) { .chipstack { bottom: 8%; transform: scale(.85); transform-origin: 50% 100%; } }
/* ---- the leaderboard: a space for every total ---- */
.lb { width: 100%; flex: none; display: grid; grid-template-columns: repeat(21, minmax(0, 1fr)) minmax(0, 1.7fr); gap: 2px; padding: calc(4px * var(--u, 1)) calc(6px * var(--u, 1)); background: linear-gradient(#5a3519, #3d2310); border: 2px solid #2c1a0b; border-radius: 12px; box-shadow: inset 0 2px 0 rgba(255,220,160,.3), 0 4px 0 rgba(0,0,0,.4); }
.lbc { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; background: rgba(0,0,0,.28); border-radius: 6px; padding-bottom: 3px; min-height: calc((26px + 40px * var(--rows, 1)) * var(--u, 1)); }
.lbc.top { background: rgba(224,168,46,.35); } .lbc.bust { background: rgba(160,38,18,.45); }
.lbn { font-weight: 900; font-size: max(10px, calc(15px * var(--u, 1))); color: #ffe9b0; line-height: calc(24px * var(--u, 1)); } .lbc.bust .lbn { font-size: calc(13px * var(--u, 1)); }
.lbchip { position: relative; width: min(calc(38px * var(--u, 1)), 92%); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0, var(--pc) 48%, #000 150%); border: 3px dashed rgba(255,255,255,.9); box-shadow: 0 3px 0 #000; display: grid; place-items: center; z-index: 2; }
.lbchip .n { font-size: calc(15px * var(--u, 1)); color: #0b0b0b; } .lbchip.me { outline: 3px solid var(--gold); outline-offset: 1px; }
.lbchip .first { position: absolute; right: -6px; top: -9px; font-weight: 900; font-size: calc(10px * var(--u, 1)); background: var(--gold); color: #3b230a; border-radius: 99px; padding: 0 4px; box-shadow: 0 2px 0 #000; }
@media (prefers-reduced-motion: reduce) { .fc { animation: none; } }
.pnl.turn { background: rgba(255,255,255,.07); box-shadow: 0 0 0 2px var(--pc, #888), 0 0 22px 4px color-mix(in srgb, var(--pc, #888) 55%, transparent); }
.pnl.turn .phead .who::after { content: " · turn"; font-weight: 600; opacity: .8; }
.topbar .chip { border-radius: 50%; }
/* the main menu's buttons: flat, dark and plain, so the words are easy to read */
.choices .big { min-height: max(50px, calc(66px * var(--u, 1))); font-size: max(19px, calc(25px * var(--u, 1))); font-weight: 700; letter-spacing: 0; color: #fff; background: #43260f; box-shadow: 0 5px 0 #1e1006; padding: 6px 18px; }
.choices .big.gold { background: #f4c04a; color: #241300; }
.choices .big.armed { background: #a02612; color: #fff; }
.choices .two { display: flex; gap: 12px; width: calc(100% - 8px); max-width: max(320px, calc(420px * var(--u, 1))); } .choices .two .big { flex: 1; min-width: 0; max-width: none; } .choices > .big { width: calc(100% - 8px); min-width: 0; max-width: max(320px, calc(420px * var(--u, 1))); }
.asked { font-size: 24px; font-weight: 900; }
/* Pass & Play */
.people { gap: 14px; } .people .big.armed { color: #fff; } .people .t-choice { display: flex; gap: 10px; justify-content: center; width: 100%; } .people .chip { flex: 1; max-width: 150px; min-height: 52px; height: auto; padding: 0 6px; font-size: 18px; color: #fff; } .people .chip.on { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; border-color: #fff1bd; }
.persons { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 420px; } .person { display: flex; align-items: center; gap: 12px; } .person .sdot { width: 24px; height: 24px; }
.person .t-field { flex: 1; min-width: 0; height: 52px; padding: 0 16px; border-radius: 12px; border: 2px solid #e0b052; background: rgba(0,0,0,.35); color: var(--text); font: inherit; font-size: 20px; font-weight: 700; } .person .t-field::placeholder { color: var(--dim); opacity: 1; }
`;

;
/* ==== games/stackjack/table.js ==== */
/* =====================================================================
   Stackjack: its table, laid out from the engine's parts (engine/scene.js): the main menu with its fan of cards and chips, the leaderboard,
   every player's line and deck, the questions a card asks, the round results, the draft and the end. The computer players' moves are played
   from here, each at its own pace. The sizes and colours are in theme.js; --u is how big everything is on this screen.
   ===================================================================== */
const StackjackTable = (() => {
  const D = GAME_DATA, R = D.rules, E = Engine, DEF = E.DEF;
  const COLOURS = ['#e8c14a', '#58b6f0', '#e8744c', '#7ad08a', '#b48cf0', '#f08ab4'], colour = p => ({ '--pc': COLOURS[p % 6] });
  const SEATS = [{ name: 'You', kind: 'human' }].concat(E.Rivals.levels.map(l => ({ name: l.name, kind: 'ai', level: l.id })));
  const cls = (...x) => x.filter(Boolean).join(' '), big = (t, text, o, look) => t.button(text, Object.assign({}, o, { look: cls('big', look) }));
  // the game, with each card one object again, as the rules keep them (game.js, decode); worked out once for each state
  const joined = new WeakMap();
  const game = t => { const g = t.view.g; if (!joined.has(g)) joined.set(g, StackjackGame.decode({ g: JSON.parse(JSON.stringify(g)) }).g); return joined.get(g); };
  // ---------------- who sits here ----------------
  // Several people at one screen: the screen is one seat's at a time, that of the person whose turn it is, and calls everybody by name. The move before
  // stays in view for a moment (t.v.at, still the seat of whoever made it), then the table turns to the next person (cue).
  const several = t => (t.mine || []).length > 1, here = (t, p) => (several(t) ? t.mine.includes(p) : p === t.me);
  const turnOf = s => (s.pending ? s.pending.who : (E.openPlayers(s) || [])[0]);
  function seat(t, s) {
    if (!several(t)) return t.me; if (here(t, t.v.at)) return t.v.at;
    const p = turnOf(s), from = p === null || p === undefined ? s.active : p; for (let k = 0; k < s.n; k++) if (here(t, (from + k) % s.n)) return (from + k) % s.n;          // (a computer player begins: who comes after it)
    return t.me;
  }
  // a look into a deck, which nobody else at the screen may see: a question that shows a card still in the deck of the one who is asked
  const secret = s => !!(s.pending && s.pending.show && s.pl[s.pending.who] && s.pl[s.pending.who].deck.some(c => s.pending.show.includes(c.u)));
  const asked = s => JSON.stringify([s.round, s.log.length, s.rng, s.pending.who, s.pending.prompt]);
  // a player's name on a chip: its first letters, as many as it takes to tell the players apart (Player 2: P2)
  function initials(s, i, n) {
    const short = (q, k) => { const m = /^Player (\d)$/.exec(q.name); return m ? 'P' + m[1] : q.name.slice(0, k); };
    for (let k = n; k <= 3; k++) if (!s.pl.some((q, j) => j !== i && short(q, k).toLowerCase() === short(s.pl[i], k).toLowerCase())) return short(s.pl[i], k); return String(i + 1);
  }
  // a card as the pieces know it: number-eight#1, wild-squeeze#2
  const cardId = (s, c) => `${DEF[c.id].cat === 'Number card' ? 'number' : 'wild'}-${c.id}#${1 + Object.values(s.cards).filter(x => x.id === c.id && x.u < c.u).length}`;

  // ---------------- sizes ----------------
  function dims(t) { const W = t.W, H = t.H, land = W > H * 1.05, u = land ? Math.min(W / 1180, H / 820) : Math.min(W / 820, H / 1180); return { W, H, land, u: Math.max(.55, Math.min(u, 1.7)) }; }
  // the main menu's: also small enough for everything on it to fit between the edges, with Continue or without
  const frontSize = (t, saved) => Math.max(.4, Math.min(dims(t).u, (t.H - t.safe.top - t.safe.bottom - 74) / (saved ? 930 : 850)));
  // the widest a card can be so that n of them fit in a w x h box (a card is 1.42 times as tall as it is wide)
  const fitW = (n, w, h, max) => Math.max(34, Math.floor(Math.min(max, (w - 8) / Math.max(n, 1) - 8, (h - 6) / 1.42)));
  // how big the cards are so that the table fills the screen: the others on top, you below
  function tableSizes(t, s, occupied) {
    const d = dims(t), px = n => Math.round(n * d.u), body = d.H - (px(56) + 8) - px(50) - 28 - (px(26 + 40 * occupied) + 10), others = s.pl.length - 1, me = seat(t, s), longest = i => s.pl[i].line.length;
    const cols = Math.max(1, Math.min(others, d.land ? 3 : 2)), rows = Math.max(1, Math.ceil(others / cols)), oppH = Math.round(body * (d.land ? .4 : .36)), head = px(40) + 14;
    const oppCw = fitW(Math.max(4, ...s.pl.map((p, i) => (i === me ? 0 : longest(i)))), (d.W - 28 - (cols - 1) * 8) / cols - 24 - px(56), oppH / rows - head - 8, px(190));
    const actions = d.land ? px(210) + 12 : 0, mine = body - oppH - (d.land ? 0 : px(90)) - 8;
    return { cols, oppH, oppCw, meCw: fitW(Math.max(4, longest(me)), d.W - 28 - actions - 28 - px(92), mine - head - 12, px(300)) };
  }

  // ---------------- cards ----------------
  const valText = id => { const v = DEF[id].val; return v.kind === 'fixed' ? String(v.v) : v.kind === 'flex' ? v.opts.join('/') : v.kind === 'range' ? v.min + '–' + v.max : v.kind === 'ringer' ? '1/←' : '#'; };
  function face(t, id, o = {}) {
    const d = DEF[id], start = d.cat === 'Number card', val = o.val !== undefined ? String(o.val) : valText(id), long = d.text.length > 70 ? 'tiny' : d.text.length > 40 ? 'sm' : '';
    return t.card(null, Object.assign({ look: cls(o.big && 'lg', start && 'start', o.look), kids: [start ? t.text(val, 'cn tl') : null, start ? t.text(val, 'cn br') : null, t.text(val, cls('cval', val.length > 3 && 'wide')), start ? null : t.text(d.name, cls('cname', d.name.length > 11 && 'x1')), o.big && d.text ? t.text(d.text, cls('cab', long)) : null] }, o.more));
  }
  // what you may do now (null: it is not your turn)
  const options = (t, s) => { const me = seat(t, s), pl = s.pl[me]; return E.isOpen(s) && pl.status === 'active' && !pl.locked && s.active === me ? E.turnOptions(s, me) : null; };
  const mineToAnswer = (t, s) => !!s.pending && s.pending.who === seat(t, s);
  const named = (t, s, p) => (p === t.me && !several(t) ? 'You' : s.pl[p].name), whose = (t, s, p) => (named(t, s, p) === 'You' ? 'your' : s.pl[p].name + "'s");
  function lines(v, t) {
    const s = game(t), zones = {};
    s.pl.forEach((pl, p) => {
      const vals = E.lineValuesFor(s, p, null);
      zones['line-' + p] = { items: pl.line.map((e, i) => {
        const m = s.mod[e.c.u] || {}, kind = DEF[e.c.id].val.kind, shown = m.chosen != null || kind === 'fixed' || kind === 'headcount' ? vals[i] : valText(e.c.id);
        return { id: cardId(s, e.c), u: e.c.u, card: e.c.id, seat: p, val: shown + (m.chosen == null && (m.fd || m.half) ? ` (${vals[i]})` : ''), look: m.side ? 'side' : '' };
      }) };
    });
    return zones;
  }

  // ---------------- a player: their name, points and total, their deck and their line ----------------
  const total = (s, p) => { const b = s.pl[p].status === 'busted' ? null : E.bestTotal(s, p); return b === null ? 'BUST' : String(b); };
  const badges = pl => (pl.status === 'busted' ? ['Busted'] : pl.getaway !== null ? ['Getaway 17'] : pl.locked ? ['Locked in'] : []);
  const load = (t, n, dots) => t.row(Array.from({ length: dots ? Math.min(n, 5) : 0 }, () => t.box(null, 'dot')).concat(t.text(`**${n}**`), 'Load'), { look: 'load', label: n + ' Load' });
  function player(t, s, p, target, cw) {
    const pl = s.pl[p], turn = E.isOpen(s) && s.active === p && pl.status === 'active' && !pl.locked, mine = p === seat(t, s);
    return t.box([
      t.row([t.text(named(t, s, p), 'who'), t.text(`${pl.pts} / ${s.winAt}`, 'pts')].concat(badges(pl).map(x => t.text(x, cls('bdg', x === 'Busted' && 'bad'))), t.text(total(s, p), 'tot')), 'phead'),
      t.row([t.box([t.box(null, 'bk'), t.box(null, 'bk'), t.box(null, 'bk'), t.text(String(pl.deck.length), 'n')], { look: 'pile', key: 'pile-' + p, label: pl.deck.length + ' cards in the deck' }), t.zone('line-' + p, { look: cls('line', mine && 'bigline'), kids: pl.load ? load(t, pl.load, true) : null })], { look: 'pbody', style: { '--cw': (cw || 54) + 'px' } }),
      pl.status === 'busted' ? t.text('BUST', 'stamp') : null,
    ], Object.assign({ look: cls('pnl', mine && 'me', pl.status === 'busted' && 'busted', target && 'tgt', turn && 'turn'), key: 'player-' + p, style: colour(p) }, target ? { tap: 'answer ' + target } : mine ? { open: 'deck' } : null));
  }

  // ---------------- the leaderboard: a space for every total, a chip for every player (the first to arrive on top) ----------------
  function spaces(s) {
    const cols = { bust: [] }, at = i => (s.pl[i].arrivedAt == null ? 1e9 : s.pl[i].arrivedAt); for (let k = 1; k <= 21; k++) cols[k] = [];
    for (const i of s.part) { const b = s.pl[i].status === 'busted' ? null : E.bestTotal(s, i); cols[b === null ? 'bust' : Math.max(1, Math.min(21, b))].push(i); }
    for (const k of Object.keys(cols)) cols[k].sort((a, b) => at(a) - at(b));
    return cols;
  }
  const crowd = cols => Math.max(1, ...Object.values(cols).map(c => c.length));
  function leaderboard(t, s, cols) {
    const cell = (k, label) => t.box([t.text(label, 'lbn')].concat(cols[k].map((i, n, all) => t.box([t.text(initials(s, i, 1), 'n'), all.length > 1 && !n ? t.text('1st', 'first') : null], { look: cls('lbchip', i === seat(t, s) && 'me'), key: 'chip-' + i, piece: `score-chip#${i + 1}`, label: s.pl[i].name, style: colour(i) }))), cls('lbc', k === 21 && 'top', k === 'bust' && 'bust'));
    return t.grid(Array.from({ length: 21 }, (_, k) => cell(k + 1, String(k + 1))).concat(cell('bust', 'BUST')), { look: 'lb', style: { '--rows': crowd(cols) } });
  }

  // ---------------- the table ----------------
  function saying(t, s, ho) {
    const me = seat(t, s), pl = s.pl[me], pd = s.pending, turn = E.isOpen(s) && s.pl[s.active] && s.active !== me ? s.pl[s.active].name + "'s turn…" : '', deciding = pd && pd.who != null && !mineToAnswer(t, s) ? s.pl[pd.who].name + ' is deciding…' : '';
    if (several(t)) return ho ? pl.name + ': hit, or pass to lock in your score.' : deciding || turn;
    if (ho) return 'Your turn: hit, or pass to lock in your score.';
    if (pl.status === 'busted') return 'You busted.' + (turn ? ' ' + turn : '');
    if (pl.locked) return 'Your score is locked in. ' + (turn || 'Waiting for the others…');
    return deciding || turn;
  }
  // what the last move did: the card drawn (or the pass, or the ability used) and everything that came of it, not only its last line
  function lately(s) {
    const L = s.log.slice(-6).filter(x => x.r === s.round).map(x => x.t); let k = L.length - 1; while (k > 0 && !/ (draws?|pass(es)?|uses?|doubles? down)\b/.test(L[k])) k--;
    return L.slice(Math.max(k, L.length - 3)).join(' ');
  }
  function table(t, s) {
    const pd = s.pending, me = seat(t, s), ho = options(t, s), cols = spaces(s), z = tableSizes(t, s, crowd(cols)), aim = p => { const o = mineToAnswer(t, s) && pd.kind === 'target' && pd.opts.find(o => o.p === p); return o ? o.id : null; };
    const order = s.pl.map((p, i) => (several(t) ? (me + i) % s.n : i)).filter(i => i !== me).sort((a, b) => s.part.includes(b) - s.part.includes(a)), can = id => ho && ho.some(o => o.id === id), act = (id, text, look) => t.button(text, { look: 'act ' + look, tap: 'act ' + id });
    return [leaderboard(t, s, cols), t.grid(order.map(i => player(t, s, i, aim(i), z.oppCw)), { look: 'opps', style: { '--cols': z.cols, '--oppH': z.oppH + 'px' } }),
      t.box([t.text(saying(t, s, ho)), t.text(lately(s), 'small')], 'status'),
      t.row([player(t, s, me, aim(me), z.meCw), t.row(ho ? [can('hit') ? act('hit', 'Hit', 'hit') : null, act('pass', 'Pass', 'pass'), can('double') ? act('double', 'Double Down', 'dd') : null] : null, 'actions')], 'merow')];
  }
  // the question a card asks
  function question(t, s) {
    const pd = s.pending, name = several(t) && pd && pd.who !== null ? s.pl[pd.who].name : null; if (!mineToAnswer(t, s) || pd.kind === 'pick' || (t.sheet && ['card', 'deck'].includes(t.sheet.name))) return null;
    if (name && secret(s) && t.v.look !== asked(s)) return t.box(t.box([t.title(`Only ${name} looks`, 'h3'), big(t, `I'm ${name}: show me`, { set: { look: asked(s) } }, 'gold')], 'sheetin'), { look: 'sheet', key: 'question' });
    const show = (pd.show || []).map(u => s.cards[u]).filter(Boolean), ans = o => ({ tap: 'answer ' + o.id });
    const inside = pd.kind === 'target' ? t.col(pd.opts.map(o => big(t, '', Object.assign({ kids: [t.box(null, { look: 'sdot', style: { background: COLOURS[o.p % 6] } }), ' ' + o.label] }, ans(o)))), 'opts2')
      : pd.kind === 'card' ? t.row(pd.opts.map(o => t.button('', Object.assign({ look: 'pickc', kids: face(t, s.cards[o.u].id) }, ans(o)))), 'pickrow')
        : [show.length ? t.row([pd.showLabel ? t.text(pd.showLabel, 'small') : null].concat(show.map(c => face(t, c.id))), 'pickrow showrow') : null, t.col(pd.opts.map(o => big(t, o.label, ans(o), pd.kind === 'window' && o.id === 'decline' && 'ghost')), 'opts2')];
    return t.box(t.box([name ? t.text(name, 'asked') : null, t.title(pd.prompt, 'h3'), inside], 'sheetin'), { look: cls('sheet', pd.kind === 'target' && 'bottom'), key: 'question' });
  }

  // ---------------- the draft, the round's results, the end ----------------
  const points = (t, s, now) => t.row(s.pl.map((p, i) => t.box([named(t, s, i), t.text(`${p.pts} / ${s.winAt} points`, 'small'), t.gauge(Math.round(p.pts / s.winAt * 100) / 100, 'bar')], { look: cls('sc', now === i && 'now'), style: colour(i) })), 'score');
  function draft(t, s) {
    const dr = s.draft, mine = mineToAnswer(t, s) && s.pending.kind === 'pick', who = dr && dr.k < dr.order.length ? dr.order[dr.k] : null, d = dims(t), px = n => Math.round(n * d.u);
    const n = Math.max(1, s.market.length), W = d.W - 36, H = d.H - px(56) - 8 - px(64) - px(84) - px(58) - 44; let cw = 40;
    for (let c = 1; c <= n; c++) { const rows = Math.ceil(n / c); cw = Math.max(cw, Math.floor(Math.min((W - (c - 1) * 14) / c - 8, (H - (rows - 1) * 14) / rows / 1.42 - 6, 320))); }
    return t.box([points(t, s, who), t.title('Draft wildcards'),
      t.text(`${who === null ? '' : mine ? (several(t) ? s.pl[who].name + ', pick' : 'Pick') + ' a wildcard! Tap a card.' : s.pl[who].name + ' is picking…'} Row ${dr && dr.row || 1} of ${R.picksPerPlayer}: one pick each, fewest points first${dr && dr.tie ? ' (ties broken at random)' : ''}.`, 'dsub'),
      t.row(s.market.map(c => t.button('', Object.assign({ look: cls('mk', mine && 'canpick'), key: 'm' + c.u, kids: face(t, c.id, { big: true }) }, mine ? { tap: 'answer c' + c.u } : { open: 'card', arg: c.u }))), { look: 'market', style: { '--cw': cw + 'px' } }),
      t.row([t.button(several(t) ? `${s.pl[seat(t, s)].name}'s deck` : 'Your deck', { look: 'chip', open: 'deck' })].concat(dr ? dr.picks.map(x => t.text(`${named(t, s, x.p)}: ${DEF[s.cards[x.u].id].name}`, 'pk')) : []), 'dfoot')], 'draft');
  }
  // the totals as spaces on a track: chips that share one stand in the order they arrived, the first in front
  function track(t, s, rows) {
    const live = rows.filter(x => !x.busted), at = x => (x.arrived == null ? 1e9 : x.arrived), totals = [...new Set(live.map(x => x.total))].sort((a, b) => b - a); if (!totals.length) return null;
    return [t.row(totals.map(n => { const here = live.filter(x => x.total === n).sort((a, b) => at(b) - at(a));
      return t.box([t.box(here.map((x, k) => t.box([t.text(initials(s, x.p, 2), 'n'), here.length > 1 && k === here.length - 1 ? t.text('1st', 'first') : null], { look: 'chp', style: Object.assign({ zIndex: k + 1 }, colour(x.p)) })), 'stack'), t.text(String(n), 'sn')], 'space'); }), 'track'), t.text('Tied totals? Whoever got there first wins the tie.', 'tiehint')];
  }
  function results(t, s) {
    const r = s.result; if (!r) return null; const rows = r.rows.slice().sort((a, b) => (b.pts - a.pts) || ((a.place || 99) - (b.place || 99)));
    return t.box([t.title(s.tiebreak ? 'Tiebreak round results' : `Round ${r.round} results`), track(t, s, r.rows),
      t.col(rows.map((x, k) => t.box([t.row([t.text(named(t, s, x.p), 'who'), t.text(x.busted ? 'BUST' : String(x.total), 'rt'), t.text(`${x.busted ? 'bust' : 'place ' + x.place} · +${x.pts}${x.busted && x.pts ? ' for Side Bet' : ''}${x.prio ? ' · picks first' : ''}${x.over ? ` (+${x.over} would pass ${s.winAt})` : ''}`, 'rp')], 'rtop'),
        t.row(x.line.map(l => t.sides(face(t, s.cards[l.u].id), t.box(t.text(DEF[s.cards[l.u].id].cat === 'Number card' ? '21' : 'Wild'), 'cardbk' + (DEF[s.cards[l.u].id].cat === 'Number card' ? '' : ' wild')), { key: `end-${r.round}-${x.p}-${l.u}`, up: true, turns: { ms: 700, delay: 'calc(var(--d, 0s) + .5s)' } })).concat(x.load ? load(t, x.load) : null), 'rline')], { look: cls('rrow', x.busted && 'bad'), style: Object.assign({ '--d': (.5 + k * .6) + 's' }, colour(x.p)) })), 'rrows'),
      points(t, s, null), t.row([t.button('Skip', { look: 'chip', set: { skip: true } }), big(t, s.tiebreak ? 'Continue' : Math.max(...s.pl.map(p => p.pts)) >= s.winAt ? 'Finish' : 'Continue to the draft', { tap: 'answer continue' }, 'gold')], 'ractions')], { look: cls('results', t.v.skip && 'skip'), key: 'results-' + r.round });
  }
  const wins = (t, s) => (named(t, s, s.winner) === 'You' ? 'You win!' : `${s.pl[s.winner].name} wins!`);
  function over(t, s) {
    const order = s.pl.map((p, i) => i).sort((a, b) => s.pl[b].pts - s.pl[a].pts), H = s.history;
    return t.screen([t.box([t.text('21', 'suits'), t.title(wins(t, s), 'h1')], 'hero'),
      t.box(order.map((i, k) => t.row([t.text(`${k + 1}. ${named(t, s, i)}`, 'who'), t.text(`${s.pl[i].pts} / ${s.winAt} pts`)], 'frow')), 'final'),
      t.table([{ head: true, cells: [''].concat(H.map(h => `R${h.round}${h.tiebreak ? 'T' : ''}`)) }].concat(order.map(i => [named(t, s, i)].concat(H.map(h => (h.pts[i] != null ? String(h.pts[i]) : '–'))))), { look: 'hist' }),
      big(t, 'Play again', { do: 'again' }, 'gold'), big(t, 'Main menu', { do: 'home' }, 'ghost')], 'over');
  }
  // the round, and what you are after: the place that would win you the game, once one would
  function goal(t, s) {
    if (s.tiebreak) return 'Tiebreak round · The highest total wins'; const me = seat(t, s), k = several(t) && s.phase !== 'play' ? -1 : R.POINTS_BY_PLACE[s.n].indexOf(s.winAt - s.pl[me].pts);
    return `Round ${s.round} · ` + (k < 0 ? `Land on ${s.winAt} points` : ['1st', '2nd', '3rd'][k] || k + 1 + 'th').concat(k < 0 ? '' : ` place wins ${several(t) ? s.pl[me].name : 'you'} the game`);
  }
  function screen(t) {
    const s = game(t); if (s.phase === 'over') return over(t, s);
    return t.screen([t.bar([t.text(goal(t, s), 'rnd'), t.menuButton('chip')], 'topbar'),
      s.phase === 'draft' ? draft(t, s) : s.phase === 'results' ? results(t, s) : table(t, s), question(t, s)], 'game');
  }

  // ---------------- the main menu ----------------
  const start = seats => ({ players: seats.map(x => (x.kind === 'human' ? { kind: 'human', name: x.name } : { kind: 'bot', name: x.name, level: x.level })), options: { seats }, seed: (Math.random() * 2 ** 31) | 0 });
  // Pass & Play: 2 to 4 people at this screen; computer players fill the table, which always seats four
  const ERASE = 'Tap again to erase your current game', going = t => { const x = t.savedGame(); return !!(x && x.state && x.state.g && x.state.g.phase !== 'over'); };
  const FILL = { 2: ['casual', 'master'], 3: ['skilled'], 4: [] }, NAME = 10;
  const kept = t => { const k = t.keep('people', {}) || {}; return { n: FILL[k.n] ? k.n : 2, names: Array.from({ length: 4 }, (_, i) => String((k.names || [])[i] || '').slice(0, NAME)) }; };
  const together = t => { const k = kept(t), name = i => { const x = k.names[i].trim(); return !x || /^you$/i.test(x) ? 'Player ' + (i + 1) : x; };
    return start(Array.from({ length: k.n }, (_, i) => ({ name: name(i), kind: 'human' })).concat(FILL[k.n].map(level => SEATS.find(x => x.level === level)))); };
  function pass(t) {
    const k = kept(t), bots = FILL[k.n].map(level => SEATS.find(x => x.level === level).name);
    return { look: 'people', kids: [t.title('Pass & Play'), t.choice(k.n, [2, 3, 4].map(n => [n, n + ' people']), n => ({ run: () => { t.save('people', Object.assign(kept(t), { n })); t.redraw(); } })),
      t.col(Array.from({ length: k.n }, (_, i) => t.row([t.box(null, { look: 'sdot', style: { background: COLOURS[i] } }), t.field(k.names[i], (t, x) => { const now = kept(t); now.names[i] = x; t.save('people', now); }, { hint: 'Player ' + (i + 1), max: NAME, plain: true, label: 'Name of player ' + (i + 1), key: 'name-' + i })], 'person')), 'persons'),
      t.text(bots.length ? `${bots.join(' and ')} fill${bots.length > 1 ? '' : 's'} the table.` : ' ', 'small'), big(t, 'Deal', { go: together, confirm: going(t) ? ERASE : undefined, key: 'deal' }, 'gold')] };
  }
  function front(t) {
    const saved = going(t);
    const stack = (side, ...list) => t.box([].concat(...list.map(([n, c]) => Array.from({ length: n }, () => t.box(null, { look: 'pchip', style: { '--c': c } })))), 'chipstack ' + side);
    return t.screen([t.library('libback'), t.box(null, 'spot'), t.box([['eight', -26], ['four', -13], ['seven', 0], ['two', 13], ['five', 26]].map(([id, r], k) => t.box(face(t, id), { look: 'fc', style: { '--r': r + 'deg', '--k': k } })), 'fan'),
      stack('l', [6, '#c8321a'], [3, '#1f6fc0']), stack('r', [5, '#1c1c24'], [4, '#e0a82e']), t.box([t.title('Stackjack', 'h1'), t.text(D.tagline, 'tag')], 'hero'),
      t.col([saved ? big(t, 'Continue', { do: 'continue' }, 'gold') : null, big(t, 'New game', { go: () => start(SEATS), confirm: saved ? ERASE : undefined, key: 'new' }, !saved && 'gold'), t.row([big(t, 'Pass & Play', { open: 'pass' }), big(t, 'Play online', { do: 'versus', confirm: saved ? ERASE : undefined })], 'two'), t.row([big(t, 'How to play', { open: 'help' }), big(t, 'Settings', { do: 'settings' }), t.achievements('big')], 'two')], 'choices'),
      t.credits()], { look: 'home', style: { '--u': frontSize(t, saved).toFixed(3) } });
  }

  // ---------------- the pop-ups ----------------
  const close = (t, text, look) => big(t, text, { close: true }, look);
  // how it is played, in pictures; every rule in words (data.js, texts.steps) is folded under it
  function how(t) {
    const c = (v, o) => t.chit(v, Object.assign({ c: '#f7efd8', ink: '#2a1a0a' }, o)), back = () => c('♠', { c: '#8f2b1c', ink: '#f0c95a' }), say = (x, c) => t.chit(x, { shape: 'pill', c, ink: '#fff' }), P = R.POINTS_BY_PLACE[SEATS.length], wild = id => c(valText(id), { note: DEF[id].name });
    return t.howTo({ goal: `Win rounds of 21, stack your deck, and land on exactly ${R.WIN_POINTS} points.`, steps: [
      { pic: [back(), '→', c(8), c(7), c(5)], title: 'Three cards each', text: 'From your own deck of eight, 1 to 8. Everybody sees them.' },
      { pic: [say('Hit', '#c8321a'), 'or', say('Pass', '#1f6fc0')], title: 'Hit or pass', text: 'Take one more card, or lock in your score. Then it is the next player’s turn.' },
      { pic: [c(8), '+', c(7), '+', c(5), '=', t.chit('20', { shape: 'round', c: '#ffd45e' })], title: 'Get close to 21', text: 'The highest total wins the round. A tie? Whoever got there first.' },
      { pic: [t.chit('20', { shape: 'round', c: '#ffd45e' }), '+', c(4), '=', t.chit('24', { shape: 'round', c: '#c8321a', ink: '#fff' }), '✕'], title: 'Over 21: you bust', text: 'You score nothing this round.' },
      { pic: [wild('long-shot'), wild('squeeze'), '→', back()], title: 'Draft wildcards', text: 'After a round everyone takes two, one at a time. Fewest points picks first.' },
      { pic: [t.bunch(P.map((n, i) => t.chit(n, { shape: 'round', c: ['#ffd45e', '#dfe4ea', '#e0a070', '#a9b6a4'][i] })), '1st to ' + P.length + 'th'), '→', '🏆'], title: `Exactly ${R.WIN_POINTS} points wins`, text: `A round that would take you past ${R.WIN_POINTS} scores you nothing.` },
    ], more: D.texts.steps.map(x => `- **${x.title}.** ${x.text}`).join('\n') });
  }
  const sheets = {
    pass,
    help: (t, from) => ({ stay: true, kids: [how(t), big(t, 'Got it', from ? { open: from } : { close: true }, 'gold')] }),
    tip: (t, q) => ({ stay: true, kids: [t.title(q.title), t.text(q.text, 'p'), close(t, 'Got it', 'gold')] }),
    deck(t) {
      const s = game(t), me = seat(t, s), list = E.deckList(s, me), count = {}; list.forEach(id => { count[id] = (count[id] || 0) + 1; });
      const ids = Object.keys(count).sort((a, b) => (DEF[a].cat === 'Number card') - (DEF[b].cat === 'Number card') || DEF[a].name.localeCompare(DEF[b].name));
      return { live: true, kids: [t.title(`${several(t) ? s.pl[me].name + "'s" : 'Your'} deck (${list.length} cards)`, 'h3'), t.scroll(ids.map(id => t.row([t.text(DEF[id].name, 'who'), count[id] > 1 ? t.text('×' + count[id]) : null, t.text(`${valText(id)} · ${DEF[id].text || DEF[id].cat}`, 'small')], 'drow')), 'decklist'), close(t, 'Close')] };
    },
    card(t, u) {
      const s = game(t), c = s.cards[u]; if (!c) return null;
      const d = DEF[c.id], at = s.pl.findIndex(p => p.line.some(e => e.c.u === c.u)), use = at === seat(t, s) && (options(t, s) || []).find(o => o.u === c.u);
      return { live: true, kids: [face(t, c.id, { big: true, look: 'zoom' }), t.title(d.name, 'h3'), t.text(`**${d.cat}** · value ${valText(c.id)}${at >= 0 ? ` · in ${whose(t, s, at)} line` : ''}${c.o >= 0 && c.o !== at ? ' · owned by ' + named(t, s, c.o).replace('You', 'you') : ''}`, 'p'), t.text(d.text || 'No ability.', 'p'),
        use ? big(t, 'Use ' + d.name, { tap: 'act ' + use.id, shut: true }, 'gold') : null, close(t, 'Close', 'ghost')] };
    },
  };
  const menu = t => [close(t, 'Back to the game', 'gold')].concat(t.menu(['engine', big(t, 'Settings', { do: 'settings' }), big(t, 'Main menu', { do: 'home' }, 'ghost')], 'big'));

  // the first-time tips, the most important first
  function tip(t) {
    const s = game(t), pd = s.pending, pl = s.pl[seat(t, s)], tied = s.phase === 'results' && s.result && s.result.rows.some((x, k, a) => !x.busted && a.some((y, m) => m !== k && !y.busted && y.total === x.total));
    return [[s.phase === 'play', 'welcome'], [options(t, s), 'turn'], [pl.load > 0, 'load'], [mineToAnswer(t, s) && pd.kind === 'window', 'window'], [pl.status === 'busted', 'bust'], [s.phase === 'results', 'reveal'], [tied, 'tied'], [s.phase === 'draft', 'draft']]
      .filter(x => x[0]).map(([, k]) => ({ key: k, title: D.texts.tips[k][0], text: D.texts.tips[k][1] }));
  }
  // the computer players: one decides on its turn, the move before it staying in view for a moment; or it answers a question
  function cue(t) {
    const s = game(t), pd = s.pending, p = turnOf(s); if (s.phase === 'over' || p === null || p === undefined) return null;
    if (several(t) && here(t, p) && seat(t, s) !== p) return { key: 'seat-' + JSON.stringify([s.round, s.log.length, s.rng, p]), ms: s.phase === 'draft' ? R.nextPickMs : R.aiTurnMs, set: { at: p } };          // (the next person at this screen)
    if (!t.drives || s.pl[p].kind !== 'ai') return null;
    return { key: JSON.stringify([s.round, s.log.length, s.rng, p, pd, s.pl.map(x => x.line.length + x.status)]), ms: !pd ? R.aiTurnMs : pd.kind === 'ack' ? 250 : R.passDelayMs, move: () => { const id = AI.answer(s, p); return id ? (pd ? { move: 'answer', args: { id } } : { move: 'act', args: { p, id } }) : null; } };
  }
  return {
    css: typeof StackjackTheme === 'string' ? StackjackTheme : '', sizes: t => ({ '--u': dims(t).u.toFixed(3) }),
    pieces: { '*': (c, t) => { const s = game(t), me = c.seat === seat(t, s); return face(t, c.card, { big: me, look: cls(c.look, me && (options(t, s) || []).some(o => o.u === c.u) && 'glow'), val: c.val, more: { open: 'card', arg: c.u, label: DEF[c.card].name } }); } },
    versus: { now: true, start: () => start(SEATS) },          // (Play online: a friend takes a computer player's seat)
    zones: lines, front, screen, sheets, menu, tip, cue,
    ui: (m, t) => ({ tap: m.move === 'answer' ? 'answer ' + m.args.id : m.args.p === t.me ? 'act ' + m.args.id : 'act ' + m.args.p + ' ' + m.args.id }),
    vars: { skip: false, at: null, look: null },
    after(t, m, was) { const p = m.move === 'act' ? m.args.p : was.g.pending ? was.g.pending.who : null; if (several(t) && here(t, p)) t.v.at = p; if (m.move === 'answer') t.v.skip = false; },
    // (Undo, a reload: the table is at once that of whoever's turn it is; a friend's move online stays in view for a moment, as any other)
    fresh(t, was) { const g = t.view.g; t.v.skip = false; t.v.look = null; if (!was || g.round < was.g.round || g.log.length <= was.g.log.length) t.v.at = null; },
    // a card drawn flies in from its deck; a chip slides to its new space
    motion: { ms: 420, from: (id, zone) => (zone ? 'pile-' + zone.slice(5) : null), glow: true },
    carry: [['look-tips', 'tabletop-library-stackjack-tips']],          // (once: the tips already seen in the original game)
    won: t => { const s = game(t); return s.phase !== 'over' ? null : { key: 'over', lost: !here(t, s.winner), words: wins(t, s) }; },
    tips: false, end: false,
    settings: [{ use: 'again', note: 'As if it were your first game' }],
    resets: [{ id: 'game', keys: ['look-save'] }, { id: 'choices', note: 'The names under Pass & Play', keys: ['look-people'] }, { id: 'tips', keys: ['look-tips'] }],
  };
})();

;
/* ==== games/stackjack/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). New game always seats you with one computer of each level; Pass & Play has the best one at the table with two people. The game ends in its
// own rules (isOver: false). Why the platinum ones: NOTES.md.
(() => {
  const A = TL.achievements, row = (s, x) => ((s.g.result || {}).rows || []).find(r => r.p === x.seat) || {};
  A.define('stackjack', [
    { id: 'hard', tier: 'gold', title: 'Beat the table', text: `Win a game with ${TL.rivals.name('master')} at the table.`, end: true, when: (s, x) => s.g.phase === 'over' && A.beatHard(x, { winners: [s.g.winner] }) },
    { id: 'getaway', tier: 'platinum', title: 'Smooth getaway', text: 'Escape a bust with Getaway Car, Holdout or Fall Guy, and still win the round against the computer.',
      when: (s, x) => A.against(x) && s.g.phase === 'results' && row(s, x).place === 1 && (x.memo[x.seat] || {}).escaped === s.g.round },
    { id: 'blackjack', tier: 'platinum', title: 'Blackjack', text: 'Win the game against the computer with a line of exactly 21 in the last round.', end: true, when: (s, x) => A.against(x) && s.g.phase === 'over' && s.g.winner === x.seat && row(s, x).total === GAME_DATA.rules.target },
  ], {
    // the last round in which each player used one of those three to get out of a bust
    watch: (memo, s, was, x) => { const q = was.g.pending; if (x.move === 'answer' && q && q.kind === 'window' && ['getaway-car', 'holdout', 'fall-guy'].includes(x.args.id)) memo[q.who] = { escaped: was.g.round }; },
  });
})();

;
/* ==== games/stackjack/game.js ==== */
/* =====================================================================
   Stackjack on the engine (TL.defineGame). The rules and the computer players are the original game's own scripts (rules.js is
   its Engine, ai.js its AI), with Patrick's playtest changes of Dec 24
   (turns around the table, 4/3/2/1 points and 0 for a bust, one each of 1 to 8, land on exactly 21, two rows of wildcards); the table
   is laid out in table.js from the engine's parts.
   The state is { g }: the original game's own state as it always was. Every action is one move: a person's hits, stands and
   answers, made by their own seat, and the computer players' (the screen plays each on its turn; online, the host's). The
   old rules say who may act and refuse anything else. Online, a friend can take a computer player's seat (handOver).
   ===================================================================== */
const StackjackGame = (() => {
  const E = Engine, D = GAME_DATA;
  // The original rules keep one object per card (in g.cards) and put that same object in the decks and the lines, so a change
  // to a card shows everywhere. A copy made through JSON (every move, a save) splits them, so they are joined up again:
  // each card-shaped object becomes its g.cards object.
  function relink(x) {
    const g = x && x.g, cards = g && g.cards; if (!cards) return x;
    const same = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => k in b); };
    const walk = (v, inCards) => {
      if (!v || typeof v !== 'object') return v;
      if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) v[i] = walk(v[i]); return v; }
      if (!inCards && typeof v.u === 'number' && cards[v.u] && cards[v.u] !== v && cards[v.u].id === v.id && same(v, cards[v.u])) return cards[v.u];
      for (const k of Object.keys(v)) if (!(v === cards)) v[k] = walk(v[k], v === g && k === 'cards');
      return v;
    };
    for (const k of Object.keys(g)) if (k !== 'cards') g[k] = walk(g[k]);
    return x;
  }
  // what could be done now (for the tests and the random player): an answer to the question on the table, or any open player's turn options
  function candidates(s) {
    const g = relink({ g: JSON.parse(JSON.stringify(s.g)) }).g, out = [];          // (on a copy: asking for the options sets up a card's choices)
    if (g.pending) { for (const o of g.pending.opts || []) out.push({ move: 'answer', args: { id: o.id } }); return out; }
    for (const p of E.openPlayers(g) || []) for (const o of E.turnOptions(g, p)) out.push({ move: 'act', args: { p, id: o.id } });
    return out;
  }
  const news = TL.changed(({ g }) => [g.rng, g.phase, g.round, g.wild.length, g.pl.map(p => [p.deck.length, p.known.top, p.known.all, p.known.bottom])]);
  // a computer player's seat handed to a person online, who goes on with its cards and points, or back to the computer
  function handOver(s, seat, person, name, by) {
    const g = s.g, p = g.pl[seat]; if (!p || g.phase === 'over') return 'no such seat';
    if (person) { if (p.kind === 'human') return 'a person plays that seat'; if (by) for (const q of g.pl) if (q.kind === 'human' && q.name === 'You') q.name = by; p.kind = 'human'; p.computerName = p.name; p.name = String(name || p.name).slice(0, 24); }
    else { if (p.kind !== 'human' || p.computerName === undefined) return 'that seat was never the computer\'s'; p.kind = 'ai'; p.name = p.computerName; delete p.computerName; }
  }
  const people = g => g.pl.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0);
  // who has to act: the one asked or whose turn it is; everybody, when it is anyone's (the results) or a computer player's
  function due(s) { const g = s.g, who = g.pending ? g.pending.who : (E.openPlayers(g) || [])[0], all = people(g); return all.includes(who) ? [who] : all.length ? all : [0]; }
  const theirs = (g, who, c) => who !== null && who !== undefined && g.pl[who] && g.pl[who].kind === 'human' && c && c.seat >= 0 && c.seat !== who;          // (somebody else's to do)
  return TL.defineGame({
    id: 'stackjack', version: 1,
    title: D.title, tagline: D.tagline, credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 6 }, hidden: false,
    components: StackjackPieces.components, faces: StackjackPieces.faces, layout: StackjackPieces.layout,
    theme: 'felt',
    table: StackjackTable, ...Engine.Rivals.game,
    help: D.texts.steps.map(x => x.title + ': ' + x.text).join('\n\n'),
    // options: the seats (you against one computer of each level) and the original game's switches; the seed deals the cards
    setup: o => { const opt = o.options || {}; return { g: E.newGame({ seats: opt.seats, seed: o.seed | 0, quick: opt.quick, friendly: opt.friendly, showAll: opt.showAll }) }; },
    active: due, handOver,
    isOver: () => false,          // (the original's own end: the final scores, Play again)
    // clay chips on felt
    soundBook: ({ noise, wood, at }) => ({
      chip: { level: 0.78, v: wood(2650, .04, .4).concat(noise(.006, .5, { hp: 3000 }), at(.045, wood(2380, .05, .3)), [{ w: 'sine', f: [420, 330], d: .04, g: .2, a: .001 }]), cents: 90, db: 1.5 },
      // the stack goes over
      bust: { level: 0.71, v: [0, .045, .08, .13, .16, .21, .27, .31, .38, .47].flatMap((t, i) => at(t, wood(2300 + (i * 5 % 7) * 170, .045, .42 - i * .03).concat(noise(.008, .4 - i * .03, { hp: 2600 })))).concat({ w: 'triangle', f: [300, 120], d: .4, g: .4, a: .01, lp: 1500 }), cents: 60, db: 1, room: 'cue' },
    }),
    soundFor(before, after, mv) {
      const g = before.g, h = after.g, who = mv.move === 'act' ? mv.args.p | 0 : g.pending ? g.pending.who : 0, far = !!g.pl[who] && g.pl[who].kind === 'ai', out = [], id = String(mv.args.id), same = g.round === h.round;
      const more = i => same && !!h.pl[i] && h.pl[i].line.length > g.pl[i].line.length, bust = i => h.pl[i].status === 'busted' && g.pl[i].status !== 'busted', people = i => h.pl[i].kind === 'human', won = Math.max(0, ...h.pl.map((p, i) => (people(i) ? p.pts - g.pl[i].pts : 0)));
      if (id === 'hit' || id === 'double' || more(who)) out.push({ name: 'draw', far }, { name: 'flip', far, after: 190 }); else out.push({ name: mv.move === 'act' && id !== 'pass' ? 'flip' : 'piece', far });
      h.pl.forEach((p, i) => { if (bust(i)) out.push({ name: 'bust', after: 480, far: !people(i) }); });
      if (won) for (let i = 0; i < Math.min(4, won); i++) out.push({ name: 'chip', after: 700 + i * 120 }); if (!same) out.push({ name: 'shuffle', after: 260 }); return out;
    },
    moves: {
      act: { anytime: true, run: (s, m, c) => { if (theirs(s.g, m.p | 0, c)) return 'not your turn'; const r = E.act(s.g, m.p | 0, m.id); if (!r.ok) return r.error; } },
      answer: { anytime: true, run: (s, m, c) => { if (s.g.pending && theirs(s.g, s.g.pending.who, c)) return 'not yours to answer'; const r = E.answer(s.g, m.id); if (!r.ok) return r.error; } },
    },
    decode: x => relink(x),
    candidates: s => candidates(s),
    viewFor: s => ({ g: s.g }),
    describe: m => String((m.args && m.args.id) || m.move),
    // what Undo may not take back: a computer player's move, a card drawn, a look into a deck, a shuffle, the end of a round
    undoStops(a, b) { const p = a.g.pending ? a.g.pending.who : (E.openPlayers(a.g) || [])[0]; return p !== undefined && p !== null && a.g.pl[p] && a.g.pl[p].kind === 'ai' ? 'played' : news(a, b); },
  });
})();

;
