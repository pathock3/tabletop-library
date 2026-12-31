/* =====================================================================
   Treasures of Time: the rules. The auctions are the engine's (engine/modules/house.js). No page here.
   A treasure is 'egypt-7', or 'wild'. The state: { rng, seats, camp (which level of the campaign, only in one), round, phase: 'sale' | 'recess' | 'over', later: [the treasures of round two], won: [treasures, by seat],
     wild: { seat, era } or null, ready: [bool], house, auction }
   ===================================================================== */
const TreasureRules = (() => {
  const D = GAME_DATA, ERAS = Object.keys(D.eras), top = s => D.highest[s.seats];
  const eraOf = (s, t) => (t === 'wild' ? (s.wild ? s.wild.era : null) : t.split('-')[0]), valueOf = (s, t) => (t === 'wild' ? top(s) : Number(t.split('-')[1]));
  const H = TL.house.make({ cards: D.bids, hand: D.hand, limit: D.limit, pay: D.pay, queue: D.queue, max: D.max,
    sold(s, seat, t) { s.won[seat].push(t); if (t !== 'wild') return false; s.wild = { seat, era: null }; return true; },
    over(s) { if (s.round < D.rounds[s.seats]) { s.phase = 'recess'; s.ready = Array(s.seats).fill(false); } else s.phase = 'over'; } });
  const deck = n => ERAS.flatMap(e => Array.from({ length: D.highest[n] }, (_, i) => `${e}-${i + 1}`)).concat('wild');
  function setup(o) {
    const n = o.seats, s = { rng: o.seed, seats: n, round: 1, phase: 'sale', won: Array.from({ length: n }, () => []), wild: null, ready: [] };
    const camp = TL.campaign.at(D.campaign, o.level); if (camp !== undefined) s.camp = camp;
    const all = TL.random(s).shuffle(deck(n)), half = D.rounds[n] > 1 ? Math.ceil(all.length / 2) : all.length;
    s.later = all.slice(half); H.open(s, all.slice(0, half)); return s;
  }
  function assign(s, era, seat) { if (!s.wild || s.wild.era || s.wild.seat !== seat || s.house.step !== 'hold') return 'not now'; if (!ERAS.includes(era)) return 'no such era'; s.wild.era = era; H.resume(s); }
  function ready(s, seat) { if (s.phase !== 'recess' || s.ready[seat]) return 'not now'; s.ready[seat] = true; if (!s.ready.every(Boolean)) return; s.round++; s.phase = 'sale'; const lots = s.later; s.later = []; H.open(s, lots); }
  // what a collection is worth: { total, eras: { egypt: { cards: [values, best first], score, dropped } } }
  function score(s, seat, more) {
    const eras = Object.fromEntries(ERAS.map(e => [e, { cards: [], score: 0, dropped: false }]));
    for (const t of s.won[seat]) { const e = eraOf(s, t); if (e) eras[e].cards.push(valueOf(s, t)); }
    if (more) eras[more.era].cards.push(more.value);
    for (const e of ERAS) { eras[e].cards.sort((a, b) => b - a); eras[e].score = TL.scoring.bestN(eras[e].cards, D.best); }
    for (const e of ERAS.slice().sort((a, b) => eras[a].score - eras[b].score).slice(0, D.drop[s.seats])) eras[e].dropped = true;
    return { total: ERAS.reduce((a, e) => a + (eras[e].dropped ? 0 : eras[e].score), 0), eras };
  }
  // everybody's place: the total; then who has the most of the highest treasures, the next highest, and so on
  function places(s) { const n = (i, v) => s.won[i].filter(t => valueOf(s, t) === v).length; return TL.scoring.rank([...Array(s.seats).keys()], [i => score(s, i).total].concat(Array.from({ length: top(s) }, (_, k) => i => n(i, top(s) - k)))); }
  // how much a seat would like a treasure, 0 to 1: what it adds now, and a little for what it may add later
  function want(s, seat, t) {
    const now = score(s, seat).total, N = top(s), gain = e => score(s, seat, { era: e, value: valueOf(s, t) }).total - now;
    const g = t === 'wild' ? Math.max(...ERAS.map(gain)) : gain(t.split('-')[0]), left = s.house.lots.length + s.house.queue.length + s.later.length;
    return Math.min(1, (g / N) * .85 + (valueOf(s, t) / N) * (left > 3 ? .12 : 0) + (left <= 3 && g > 0 ? .25 : 0));
  }
  const bestEra = (s, seat) => ERAS.slice().sort((a, b) => score(s, seat, { era: b, value: top(s) }).total - score(s, seat, { era: a, value: top(s) }).total || score(s, seat).eras[b].score - score(s, seat).eras[a].score)[0];
  return { H, ERAS, top, eraOf, valueOf, deck, setup, assign, ready, score, places, want, bestEra };
})();
