/* =====================================================================
   GLADIATORS (but monsters): the rules. The auctions are the engine's (engine/modules/house.js). No page here.
   A monster is 'water-7'. The state: { rng, seats, camp (which level of the campaign, only in one), phase: 'sale' | 'reveal' | 'choose' | 'battle' | 'over', removed: [monsters], hand: [monsters, by seat], front: [monsters that won, by seat],
     gone: [defeated], reveal: { who, picks, tries, last } or null, chooser, ring: { order, i, top: { seat, card } or null, plays: [{ seat, card, beat }] } or null,
     battles, last: { plays, seat, card } or null, outs: [seats, first out first], house, auction }
   ===================================================================== */
const ArenaRules = (() => {
  const D = GAME_DATA, ELS = Object.keys(D.elements), top = s => D.highest[s.seats], el = c => c.split('-')[0], power = c => Number(c.split('-')[1]);
  const strong = (a, b) => D.elements[el(a)].beats === el(b), worth = (a, b) => power(a) * (b && strong(a, b) ? 2 : 1);
  // does monster a defeat monster b, the one that lies there? (a tie: the one that lies there stays)
  function beats(a, b, highest) { if (power(a) === 1 && power(b) === highest) return true; if (power(b) === 1 && power(a) === highest) return false; return worth(a, b) > worth(b, a); }
  const H = TL.house.make({ cards: D.bids, hand: D.hand, limit: D.limit, pay: D.pay, queue: D.queue, max: D.max, sold(s, seat, m) { s.hand[seat].push(m); }, over: s => battleOf(s) });
  const deck = n => ELS.flatMap(e => Array.from({ length: D.highest[n] }, (_, i) => `${e}-${i + 1}`));
  function setup(o) {
    const n = o.seats, none = () => Array.from({ length: n }, () => []), s = { rng: o.seed, seats: n, phase: 'sale', removed: [], hand: none(), front: none(), gone: [], reveal: null, chooser: null, ring: null, battles: 0, last: null, outs: [] };
    const camp = TL.campaign.at(D.campaign, o.level); if (camp !== undefined) s.camp = camp;
    const all = TL.random(s).shuffle(deck(n)); s.removed = all.splice(0, D.removed[n]).sort((a, b) => ELS.indexOf(el(a)) - ELS.indexOf(el(b)) || power(a) - power(b)); H.open(s, all); return s;
  }
  const count = (s, i) => s.hand[i].length + s.front[i].length, alive = s => [...Array(s.seats).keys()].filter(i => count(s, i));
  // everybody takes their monsters; who has the most goes first, a tie is fought out
  function battleOf(s) {
    const A = alive(s); s.outs = [...Array(s.seats).keys()].filter(i => !A.includes(i)); if (A.length < 2) { s.phase = 'over'; return; }
    const most = Math.max(...A.map(i => count(s, i))), who = A.filter(i => count(s, i) === most); if (who.length === 1) return lead(s, who[0]);
    s.phase = 'reveal'; s.reveal = { who, picks: {}, tries: 0, last: null };
  }
  function lead(s, seat) { const A = alive(s), k = A.indexOf(seat); s.phase = 'battle'; s.chooser = null; s.battles++; s.ring = { order: A.slice(k).concat(A.slice(0, k)), i: 0, top: null, plays: [] }; }
  function reveal(s, seat, card) {
    const r = s.reveal; if (s.phase !== 'reveal' || !r.who.includes(seat) || r.picks[seat]) return 'not now'; if (!s.hand[seat].includes(card)) return 'you do not have that monster'; r.picks[seat] = card; if (r.who.some(i => !r.picks[i])) return;
    const N = top(s), W = r.who.filter(i => r.who.every(j => j === i || (beats(r.picks[i], r.picks[j], N) && !beats(r.picks[j], r.picks[i], N)))); r.last = r.picks; r.picks = {}; r.tries++;
    if (W.length || r.tries >= D.reveals) { s.chooser = W.length ? W[0] : TL.random(s).pick(r.who); r.lots = !W.length; s.phase = 'choose'; }
  }
  function first(s, seat, who) { if (s.phase !== 'choose' || s.chooser !== seat) return 'not now'; if (!alive(s).includes(who)) return 'that player has no monsters'; lead(s, who); }
  function play(s, seat, card) {
    const r = s.ring; if (s.phase !== 'battle' || r.order[r.i] !== seat) return 'not now'; const k = s.hand[seat].indexOf(card); if (k < 0) return 'you do not have that monster';
    s.hand[seat].splice(k, 1); const beat = !r.top || beats(card, r.top.card, top(s)); r.plays.push({ seat, card, beat }); if (beat) { if (r.top) s.gone.push(r.top.card); r.top = { seat, card }; } else s.gone.push(card);
    if (++r.i < r.order.length) return;
    const w = r.top; s.front[w.seat].push(w.card); s.last = { plays: r.plays, seat: w.seat, card: w.card };
    for (const i of r.order) { if (!s.hand[i].length) { s.hand[i] = s.front[i]; s.front[i] = []; } if (!count(s, i)) s.outs.push(i); }
    if (alive(s).length < 2) { s.phase = 'over'; s.ring = null; } else lead(s, w.seat);
  }
  const active = s => (s.phase === 'sale' ? H.waiting(s) : s.phase === 'reveal' ? s.reveal.who.filter(i => !s.reveal.picks[i]) : s.phase === 'choose' ? [s.chooser] : s.phase === 'battle' ? [s.ring.order[s.ring.i]] : []);
  return { H, ELS, el, power, strong, worth, beats, top, deck, setup, count, alive, reveal, first, play, active };
})();
