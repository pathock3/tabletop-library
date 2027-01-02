/* ==== games/gladiators/data.js ==== */
/* =====================================================================
   GLADIATORS (but monsters): the numbers of its rules, from the rulebook ("GLADIATORS (but monsters)", Google Drive). Change a number only here.
   ===================================================================== */
const GAME_DATA = {
  title: 'GLADIATORS',
  players: [2, 6],
  // each element is strong against the next one: its power counts double
  elements: {
    water: { name: 'Water', beats: 'magma', colour: '#1f8fd1', dark: '#0b3f66', light: '#a9e4f5' },
    magma: { name: 'Magma', beats: 'gears', colour: '#d8401f', dark: '#4d0f08', light: '#ffb04a' },
    gears: { name: 'Gears', beats: 'electricity', colour: '#8d8078', dark: '#3d2f26', light: '#dfd6cc' },
    electricity: { name: 'Electricity', beats: 'water', colour: '#6a3fc0', dark: '#1e1138', light: '#ffe14d' },
  },
  // monsters of power 1 to this in each element, by the number of players; and how many of them are taken out, face up
  highest: { 2: 6, 3: 7, 4: 8, 5: 9, 6: 10 },
  removed: { 2: 6, 3: 7, 4: 8, 5: 9, 6: 10 },
  bids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  hand: 3, limit: 5, pay: 2, queue: 2, max: 19,
  reveals: 3,          // so many times a tie for the first turn is fought out; then lots are drawn
  // How well the computers play (bots.js). The levels are the library's (engine/modules/rivals.js: their names stand there), all the same player: sharp: how well it judges what a
  // monster is worth, bold: how freely it spends; in battle rollouts: games played on in its head for each monster, slips: how often it just plays any, eager: it always wants to go first itself
  dials: {
    casual: { sharp: .15, bold: .6, rollouts: 0, slips: .6, eager: true }, capable: { sharp: .4, bold: .8, rollouts: 0, slips: .35, eager: true }, skilled: { sharp: .7, bold: 1, rollouts: 0, slips: .12 },
    expert: { sharp: .8, bold: 1.1, rollouts: 1, slips: .1 }, master: { sharp: .95, bold: 1.2, rollouts: 40, slips: 0 },
  },
  // the three levels there were until January 1, 2027, in people's saves, and the same players now
  oldLevels: { easy: 'capable', medium: 'expert' },
  beginner: { sharp: .4, bold: .8, rollouts: 0, slips: .35, eager: true },          // somebody's first games, for `node tools/balance.js gladiators --climb`
  // The campaign (Patrick, December 31, 2026): five shows in the arena, one after another; beat one outright to meet the next.
  // An id never changes: it is in people's progress. level: which of the five it is; ai: how well these rivals play (the more of them,
  // the weaker each one may be for the same step up).
  // who: your rivals; card: the monster on its poster (people: on the picture of each rival, and a line about them). The most rivals come in the middle; the last one is a duel, so losing it does not cost a long evening
  campaign: [
    { id: 'rookie', name: 'Spike', what: 'First day in the arena', who: ['Spike'], card: 'gears-2', level: 'casual', ai: { sharp: .15, bold: .6, rollouts: 0, slips: .6, eager: true } },
    { id: 'pair', name: 'Flamma and Maximus', what: 'Two at once', who: ['Flamma', 'Maximus'], card: 'magma-5', level: 'capable', ai: { sharp: .15, bold: .6, rollouts: 0, slips: .5, eager: true } },
    { id: 'crowd', name: 'The crowd', what: 'Everybody wants to fight', who: ['Spike', 'Flamma', 'Maximus', 'Titus'], card: 'electricity-7', level: 'skilled', ai: { sharp: .2, bold: .7, rollouts: 0, slips: .5, eager: true } },
    { id: 'champions', name: 'Xena and Titus', what: 'They have done this before', who: ['Xena', 'Titus'], card: 'water-8', level: 'expert', ai: { sharp: .5, bold: .9, rollouts: 0, slips: .2 } },
    { id: 'emperor', name: 'The Emperor', what: 'Has never lost a duel', who: ['The Emperor'], card: 'magma-10', level: 'master', ai: { sharp: .95, bold: 1.2, rollouts: 40, slips: 0 } },
  ],
  people: {
    Spike: { what: 'First day in the arena', card: 'gears-2',
      says: { score: ['I won one! Did you see?', 'Is this what winning is like?'], yours: 'Ow. Is it always like this?', win: 'Best first day ever!', beaten: 'Same time tomorrow?' } },
    Flamma: { what: 'Loves to hear the crowd', card: 'magma-5',
      says: { score: ['Listen to them cheer!', 'Louder! I can’t hear you!'], yours: 'They cheer for you? Fine.', win: 'The crowd goes wild!', beaten: 'Hear that? That is for you.' } },
    Maximus: { what: 'Waves to everybody', card: 'gears-9',
      says: { score: ['Thank you, thank you!', 'Hello, everybody!'], yours: 'They like you. Wave!', win: 'I’d like to thank everybody!', beaten: 'Well fought. Now wave!' } },
    Xena: { what: 'Seldom surprised', card: 'water-8',
      says: { score: ['As expected.', 'Next.'], yours: 'Hm. Not bad.', win: 'I saw it coming.', beaten: 'Now that was a surprise.' } },
    Titus: { what: 'Has the scars to show for it', card: 'electricity-7',
      says: { score: ['That’ll leave a mark.', 'I’ve had worse.'], yours: 'One more scar.', win: 'Worth every scar.', beaten: 'I’ll remember this one.' } },
    'The Emperor': { what: 'Has never lost a duel', card: 'magma-10',
      says: { score: ['Naturally.', 'Was there ever any doubt?'], yours: 'Enjoy it while it lasts.', win: 'I have never lost a duel.', beaten: 'Impossible! Guards!' } },
  },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;

;
/* ==== games/gladiators/rules.js ==== */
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

;
/* ==== games/gladiators/bots.js ==== */
/* =====================================================================
   GLADIATORS: the computer players. Bidding: every monster is a life, a strong one a better one (TL.house.think does the bidding). In battle everything is known, since
   the monsters were bought in the open: the weaker ones go by simple sense; the better ones play the game on in their head, the best forty times for every monster it could play.
   All five levels are one player; its dials, and the rivals', are in data.js.
   ===================================================================== */
const ArenaBots = (() => {
  const E = ArenaRules, D = GAME_DATA, copy = x => JSON.parse(JSON.stringify(x));
  const Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, old: D.oldLevels, beginner: D.beginner, people: D.people,
    // what they react to: who won the battle just fought, and how many monsters everybody has left; they were all bought in the open
    points: (v, seat) => E.count(v, seat), moment: (a, b, seat) => (b.battles && b.last && JSON.stringify(a.last) !== JSON.stringify(b.last) && b.last.plays.length > 1 && b.last.seat === seat ? 'score' : null),
    standing: (v, seat) => { const n = Array.from({ length: v.seats }, (_, i) => E.count(v, i)); return (n[seat] - Math.max(...n.filter((_, i) => i !== seat))) / (Math.max(...n) + 3); },
    // the bars: how well it judges a monster's worth, how freely it spends, and how seldom it just sends any monster out
    skills: [{ name: 'Bidding', of: d => d.sharp }, { name: 'Nerve', of: d => d.bold / 1.25 }, { name: 'Fighting', of: d => (1 - d.slips) * (d.rollouts ? 1 : .85) }] });
  const value = (s, c) => { const p = E.power(c), N = E.top(s); return p === 1 ? .62 : p / N; };
  // simple sense: win with the cheapest monster that does it, if that is likely to last; else give away the least
  function sense(s, seat, r, slip) {
    const H = s.hand[seat], N = E.top(s); if (H.length === 1) return H[0]; if (r.next() < slip) return H[r.int(0, H.length - 1)]; const by = H.slice().sort((a, b) => value(s, a) - value(s, b)), t = s.ring.top, left = s.ring.order.length - s.ring.i - 1;
    if (!t) return r.next() < .6 ? by[by.length - 1] : by[by.length >> 1];
    const win = by.filter(c => E.beats(c, t.card, N)); if (!win.length) return by[0]; if (left && E.power(win[0]) * 2 < N && r.next() < .5) return left > 1 ? by[0] : win[win.length - 1]; return win[0];
  }
  function ahead(v, seat, moves, r, n) {
    const base = copy({ seats: v.seats, phase: v.phase, hand: v.hand, front: v.front, gone: [], ring: v.ring, battles: 0, last: null, outs: [] }); let best = null, top = -1;
    for (const m of moves) { let w = 0; for (let k = 0; k < n; k++) { const s = copy(base); E.play(s, seat, m.args.card); while (s.phase === 'battle') { const i = s.ring.order[s.ring.i]; E.play(s, i, sense(s, i, r, .15)); } if (E.count(s, seat)) w++; } const x = w + value(v, m.args.card) * -.01; if (x > top) { top = x; best = m; } }
    return best;
  }
  function choose(v, ai, moves, r, ctx, seat) {
    if (v.phase === 'sale') { const m = v.house.queue[0], few = E.count(v, seat) < 2 ? .12 : 0; return TL.house.think(v, seat, moves, { want: m ? .3 + .5 * value(v, m) + few : 0, random: r, sharp: ai.sharp, bold: ai.bold }); }
    if (v.phase === 'reveal') { const by = v.hand[seat].slice().sort((a, b) => value(v, b) - value(v, a)); return { move: 'reveal', args: { card: by[r.int(0, Math.min(2, by.length - 1))] } }; }
    // it likes the player on its left to begin, and to play last itself
    if (v.phase === 'choose') { const A = E.alive(v), k = A.indexOf(seat); return { move: 'first', args: { who: ai.eager ? seat : A[(k + 1) % A.length] } }; }
    return ai.rollouts && moves.length > 1 ? ahead(v, seat, moves, r, ai.rollouts) : { move: 'play', args: { card: sense(v, seat, r, ai.slips) } };
  }
  return { Rivals, choose };
})();

;
/* ==== games/gladiators/pieces.js ==== */
/* =====================================================================
   GLADIATORS (but monsters): the drawings of the monsters (each element its own body; the higher the power, the bigger and scarier: a small number is cute and has a
   little armour, the 1 is a baby assassin, the 10 a god), the signs of the elements, and the physical cards and the table (spec/tabletop-simulator.md).
   ===================================================================== */
const ArenaPieces = (() => {
  const D = GAME_DATA, P = TL.parts, O = 'stroke="#140c10" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const polar = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`, ring = (n, R, r, w = .5) => 'M' + Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n - Math.PI / 2, h = Math.PI / n; return w === .5 ? `${polar(R, a)}L${polar(r, a + h)}` : `${polar(R, a - h * w)}L${polar(R, a + h * w)}L${polar(r, a + h * w * 1.3)}L${polar(r, a + h * 2 - h * w * 1.3)}`; }).join('L') + 'Z';
  const SIGN = {
    water: '<path d="M50 8C62 32 80 46 80 64A30 30 0 0 1 20 64C20 46 38 32 50 8Z" fill="#fff"/>',
    magma: '<path d="M8 90L34 40H66L92 90Z" fill="#fff"/><path d="M50 6C58 18 64 22 58 34H42C36 22 46 18 50 6Z" fill="#fff"/>',
    gears: `<g transform="translate(50 50)"><path d="${ring(8, 44, 31, .55)}" fill="#fff"/><circle r="13" fill="#0007"/></g>`,
    electricity: '<path d="M60 4L18 56H46L36 96L82 40H54Z" fill="#fff"/>',
  };
  const sign = id => `<svg viewBox="0 0 100 100" aria-hidden="true">${SIGN[id]}</svg>`;
  const BODY = {
    water: (n, E) => `<path d="M0 -74C22 -52 64 -34 64 14C64 48 38 64 0 64C-38 64 -64 48 -64 14C-64 -34 -22 -52 0 -74Z" fill="${E.colour}" ${O}/><path d="M-40 42Q-20 28 0 42T40 42Q30 58 0 58T-40 42Z" fill="${E.light}"/>${n > 3 ? `<path d="M-60 0L-92 -20L-84 18L-96 40L-58 34ZM60 0L92 -20L84 18L96 40L58 34Z" fill="#2fb79c" ${O}/>` : `<path d="M-60 12Q-80 8 -82 26Q-70 34 -56 30M60 12Q80 8 82 26Q70 34 56 30" fill="#2fb79c" ${O}/>`}${n > 6 ? `<path d="M-30 62Q-44 84 -66 78M-10 64Q-14 90 -34 92M10 64Q14 90 34 92M30 62Q44 84 66 78" fill="none" stroke="#140c10" stroke-width="17" stroke-linecap="round"/><path d="M-30 62Q-44 84 -66 78M-10 64Q-14 90 -34 92M10 64Q14 90 34 92M30 62Q44 84 66 78" fill="none" stroke="#2fb79c" stroke-width="9" stroke-linecap="round"/>` : ''}`,
    magma: (n, E) => `${n > 5 ? `<path d="M-46 -40C-60 -66 -40 -76 -42 -98C-20 -84 -18 -72 -12 -60C-8 -84 6 -88 4 -108C26 -88 22 -72 24 -58C34 -66 38 -76 34 -90C56 -76 58 -56 46 -40Z" fill="${E.light}" ${O}/>` : `<path d="M-16 -48C-22 -64 -4 -70 -4 -84C14 -72 20 -60 14 -48Z" fill="${E.light}" ${O}/>`}<path d="M-34 -54L30 -58L62 -20L68 34L44 64L-40 66L-68 36L-60 -18Z" fill="#33191a" ${O}/><path d="M-66 34L-40 24L-26 44L0 32L20 50L44 34L67 36L44 64L-40 66Z" fill="${E.colour}"/><path d="M-48 -30L-34 -12M50 -26L38 -8M-54 6L-44 16M56 8L46 18" stroke="${E.light}" stroke-width="6" stroke-linecap="round"/>${n > 3 ? `<path d="M-64 0L-96 14L-90 50L-66 40ZM64 0L96 14L90 50L66 40Z" fill="${E.colour}" ${O}/>` : ''}`,
    electricity: (n, E) => `<path d="${ring(n > 6 ? 14 : n > 3 ? 11 : 9, n > 6 ? 92 : 80, 54)}" fill="${E.light}" ${O}/><circle r="50" fill="${n > 6 ? '#2a1650' : E.colour}" ${O}/>${n > 3 ? `<path d="M-52 8L-78 -2L-72 22L-100 30M52 8L78 -2L72 22L100 30" fill="none" stroke="#140c10" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><path d="M-52 8L-78 -2L-72 22L-100 30M52 8L78 -2L72 22L100 30" fill="none" stroke="#fff6b0" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` : ''}`,
    gears: (n, E) => `<g transform="translate(0 6)"><path d="${ring(n > 6 ? 12 : 9, 78, 62, .55)}" fill="#a8622c" ${O}/></g><rect x="-50" y="-50" width="100" height="108" rx="${n > 3 ? 12 : 30}" fill="${E.light}" ${O}/><path d="M-50 32H50V46A12 12 0 0 1 38 58H-38A12 12 0 0 1 -50 46Z" fill="${E.colour}"/><circle cx="-38" cy="-38" r="5" fill="#a8622c"/><circle cx="38" cy="-38" r="5" fill="#a8622c"/><path d="M0 -50V-68" ${O}/><circle cy="-72" r="8" fill="#ff9d3c" ${O}/>${n > 3 ? `<path d="M-66 12H-92V-10L-106 -18M-92 12V34L-106 42M66 12H92V-10L106 -18M92 12V34L106 42" fill="none" stroke="#140c10" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><path d="M-66 12H-92V-10L-106 -18M-92 12V34L-106 42M66 12H92V-10L106 -18M92 12V34L106 42" fill="none" stroke="#cfc6bd" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` : ''}`,
  };
  function face(n) {
    if (n === 1) return `<path d="M-46 -24H46V12H-46Z" fill="#17131f"/><path d="M44 -10L74 -26L70 -6L80 8Z" fill="#17131f" ${O}/><circle cx="-18" cy="-6" r="13" fill="#fff"/><circle cx="18" cy="-6" r="13" fill="#fff"/><circle cx="-15" cy="-4" r="7" fill="#17131f"/><circle cx="21" cy="-4" r="7" fill="#17131f"/><path d="M-8 24Q0 31 8 24" fill="none" ${O}/>`;
    const eyes = n < 7 ? [[-20, -8], [20, -8]] : n < 9 ? [[-26, -6], [0, -26], [26, -6]] : [[-28, 0], [-13, -26], [13, -26], [28, 0]], r = n < 4 ? 15 : n < 7 ? 12 : 10, mad = n > 3;
    const eye = ([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${n > 6 ? '#ffe14d' : '#fff'}" ${O} stroke-width="4"/>${n > 6 ? `<path d="M${x} ${y - r + 2}Q${x + 5} ${y} ${x} ${y + r - 2}Q${x - 5} ${y} ${x} ${y - r + 2}Z" fill="#140c10"/>` : `<circle cx="${x}" cy="${y + 2}" r="${r * .55}" fill="#140c10"/><circle cx="${x + 3}" cy="${y - 2}" r="${r * .2}" fill="#fff"/>`}`;
    const teeth = n < 4 ? '<path d="M-9 20Q0 30 9 20" fill="none" ' + O + '/><circle cx="-34" cy="14" r="7" fill="#ff8fa3" opacity=".8"/><circle cx="34" cy="14" r="7" fill="#ff8fa3" opacity=".8"/>' : n < 7 ? `<path d="M-22 22H22Q16 38 0 38T-22 22Z" fill="#7a1022" ${O}/><path d="M-17 22L-12 32L-7 22ZM7 22L12 32L17 22Z" fill="#fff"/>` : `<path d="M-34 18Q0 28 34 18Q30 50 0 50T-34 18Z" fill="#7a1022" ${O}/><path d="M-29 21L-23 34L-16 23L-9 36L-2 24L5 36L12 23L19 35L28 21M-20 47L-13 38L-6 49L2 39L9 49L16 39L22 46" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`;
    return eyes.map(eye).join('') + (mad ? `<path d="M${eyes[0][0] - 14} ${eyes[0][1] - r - 9}L${eyes[0][0] + 12} ${eyes[0][1] - r + 1}M${eyes[eyes.length - 1][0] + 14} ${eyes[eyes.length - 1][1] - r - 9}L${eyes[eyes.length - 1][0] - 12} ${eyes[eyes.length - 1][1] - r + 1}" ${O} stroke-width="7"/>` : '') + teeth;
  }
  // what it wears: a small one a little helmet, a big one horns, the biggest a crown and rays of light
  const wear = n => (n === 1 ? '<g transform="translate(-70 34) rotate(-35)"><path d="M-5 -34L0 -44L5 -34V0H-5Z" fill="#e8eef5" ' + O + ' stroke-width="4"/><path d="M-13 0H13V6H-13ZM-4 6H4V20H-4Z" fill="#8a4a2c" ' + O + ' stroke-width="4"/></g>' : n < 4 ? `<path d="M-38 -30Q-36 -66 0 -66T38 -30Q0 -42 -38 -30Z" fill="#d9a441" ${O}/><path d="M-6 -64Q-10 -94 0 -98Q10 -94 6 -64Z" fill="#d8303a" ${O}/>`
    : n < 7 ? `<path d="M-46 -34Q-66 -48 -60 -74Q-46 -66 -28 -50ZM46 -34Q66 -48 60 -74Q46 -66 28 -50Z" fill="#f3e6c8" ${O}/>` : `<path d="M-50 -26Q-92 -40 -84 -92Q-66 -70 -30 -54ZM50 -26Q92 -40 84 -92Q66 -70 30 -54Z" fill="#f3e6c8" ${O}/>${n > 8 ? `<path d="M-30 -56L-38 -92L-16 -76L0 -102L16 -76L38 -92L30 -56Q0 -66 -30 -56Z" fill="#ffd45e" ${O}/><circle cy="-72" r="6" fill="#d8303a"/>` : ''}`);
  function monster(card) {
    const [e, x] = card.split('-'), n = Number(x), E = D.elements[e], k = (.52 + n * .043).toFixed(3);
    return `<svg viewBox="-110 -110 220 220" aria-hidden="true">${n === 10 ? `<path d="${ring(16, 150, 60)}" fill="#fff3b0" opacity=".55"/>` : ''}<ellipse cy="${(74 * k + 14).toFixed(0)}" rx="${(80 * k).toFixed(0)}" ry="9" fill="#0005"/><g transform="translate(0 ${(20 - 16 * k).toFixed(0)}) scale(${k})">${n > 6 ? wear(n) : ''}${BODY[e](n, E)}${face(n)}${n < 7 ? wear(n) : ''}</g></svg>`;
  }
  const picture = (svg, bg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" `).replace('aria-hidden="true">', `><rect x="-110" y="-110" width="220" height="220" fill="${bg}"/>`));
  const all = P.combine(
    P.make('card', { id: 'monster', name: 'Monster', deck: 'monsters', back: 'back-monster', look: 'rules', fill: '#f4e3c4', variants: Object.entries(D.elements).flatMap(([id, e]) => Array.from({ length: 10 }, (_, i) => ({ id: `${id}-${i + 1}`, name: `${e.name} ${i + 1}`, title: String(i + 1), subtitle: `${e.name}: twice as strong against ${D.elements[e.beats].name}`, image: picture(monster(`${id}-${i + 1}`), e.light), band: e.dark }))) }),
    P.back('back-monster', { look: 'framed', title: 'GLADIATORS', fill: '#5a1712', accent: '#ffcf5c' }),
    ...Array.from({ length: D.players[1] }, (_, i) => P.make('card', { id: 'bid-' + (i + 1), name: 'Bid card', deck: 'bids-' + (i + 1), back: 'back-bid', look: 'rules', fill: '#ffe9a8', variants: D.bids.map(n => ({ id: `bid-${i + 1}-${n}`, name: n + ' gold', title: n + 'g', subtitle: 'Bid card', band: '#8d5d14' })) })),
    P.back('back-bid', { look: 'framed', title: 'Gold', fill: '#8d5d14', accent: '#ffe9a8' }),
  );
  const seatAt = Array.from({ length: D.players[1] }, (_, i) => [Math.round(-375 + 150 * i), 330]);
  const layout = {
    table: [1100, 900],
    zones: Object.assign({ draw: { kind: 'pile', at: [-150, 0], label: 'Monsters' }, queue: { kind: 'row', at: [60, 0], face: 'up', label: 'The auction' }, removed: { kind: 'row', at: [0, -300], face: 'up', label: 'Taken out' } }, Object.fromEntries(seatAt.map((at, i) => ['bids-' + (i + 1), { kind: 'pile', at, label: `Bid deck ${i + 1}` }]))),
    setup: [{ deck: 'monsters', zone: 'draw', shuffle: true }].concat(seatAt.map((_, i) => ({ deck: 'bids-' + (i + 1), zone: 'bids-' + (i + 1), shuffle: true }))),
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(all.components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components: all.components, faces: all.faces, layout, sign, monster };
})();

;
/* ==== games/gladiators/theme.js ==== */
/* GLADIATORS (but monsters): the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where; the auction's own sizes are in
   engine/scene-house.js). Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const GladiatorsTheme = String.raw`
.t-root { --panel: #2c0f0bD9; --line: #b98a3e; --gold: #ffcf5c; --ink: #2a1608; color: #fff4dc; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; background: radial-gradient(ellipse 90% 60% at 50% 32%, #9a3a24 0%, #641d14 48%, #2c0c0a 100%); }
.t-title { font-family: "Trajan Pro", "Iowan Old Style", Georgia, serif; font-weight: 900; }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-choice { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.t-button { min-height: 54px; padding: 6px 20px; border-radius: 14px; font-size: 19px; font-weight: 800; color: #fff4dc; background: #7a2b1a; border: 2px solid var(--line); display: inline-flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; line-height: 1.15; }
.t-button:active { transform: translateY(2px); } .t-button:disabled { opacity: .5; } .t-button.go { background: linear-gradient(#ffe69a, #f2b83c); color: var(--ink); border-color: #fff0c0; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; }
.t-button.chip { min-height: 50px; min-width: 54px; padding: 0 16px; border-radius: 25px; font-size: 18px; } .t-button.chip.on { background: var(--gold); color: var(--ink); border-color: #fff0c0; }
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; } .t-box.gap { width: var(--menu); } .t-title.say { flex: 1; text-align: center; font-size: 25px; line-height: 1.1; } .t-title.say small { display: block; font: 700 15px/1.3 -apple-system, system-ui, sans-serif; color: #ecd2a4; }
/* the pop-ups */
.t-sheet { width: min(640px, 94vw); background: linear-gradient(#6a1f16, #2e0c0a); border: 2px solid var(--line); border-radius: 22px; padding: 18px 20px; gap: 12px; box-shadow: 0 16px 40px #000a; } .t-page { font-size: 17px; line-height: 1.4; } .t-page h3 { font-family: "Iowan Old Style", Palatino, Georgia, serif; font-size: 25px; color: var(--gold); margin: 0 0 4px; } .t-page h4 { font-size: 19px; color: var(--gold); margin: 10px 0 2px; } .t-page ul { margin: 6px 0; padding-left: 20px; } .t-page li { margin: 5px 0; } .t-sheet > .t-button.t-close { position: sticky; bottom: 0; flex: none; }
@media (max-width: 560px) { .t-sheet { padding: 12px 14px; gap: 8px; } .t-page { font-size: 15px; line-height: 1.32; } .t-page h3 { font-size: 21px; } .t-page h4 { margin-top: 6px; } .t-page ul { margin: 3px 0; padding-left: 17px; } .t-page li { margin: 3px 0; } }
/* a rival: on a disc of sand, beside their name and on the card about them */
.t-sheet.about { width: min(360px, calc(100% - 32px)); padding: 26px 24px 24px; align-items: center; gap: 8px; } .t-choice.levels .chip { padding: 0 13px; } .t-portrait { border-radius: 50%; overflow: hidden; background: radial-gradient(circle, #edc487, #b9783c); }
/* the main menu */
.t-screen.front { padding-top: 0; justify-content: flex-start; gap: 8px; } .t-link.back { background: #2c180a; border-color: var(--line); }
.t-box.scene { position: relative; align-self: stretch; margin: 0 -12px; flex: 1 1 280px; min-height: 180px; overflow: hidden; } .t-art.cover { position: absolute; inset: 0; } .t-art.cover > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; bottom: 14px; text-align: center; font-size: clamp(38px, 9vw, 78px); line-height: 1; color: #fff; -webkit-text-stroke: 9px #2a1608; paint-order: stroke fill; } .t-title.logo small { display: block; font-size: .38em; color: var(--gold); -webkit-text-stroke-width: 6px; margin-top: 4px; }
.t-text.tagline { font-size: 19px; font-weight: 700; text-align: center; } .t-col.stack { width: min(640px, 94vw); gap: 7px; align-items: center; } .t-text.label { font-size: 15px; font-weight: 700; color: #ecd2a4; margin-top: 3px; }
.t-button.big { width: min(380px, 100%); min-height: 60px; font-size: 22px; } .t-row.two { width: min(380px, 100%); gap: 8px; } .t-row.two .t-button { flex: 1; padding: 6px 8px; }
/* the campaign */ .t-button.t-level { font-size: 21px; background: #4a2214; } .t-button.t-level.next { border-color: var(--gold); background: #8a4a22; box-shadow: 0 0 0 3px #ffcf5c44; } .t-button.t-camp .t-pips { color: inherit; }
/* a monster */
.t-card.mon { position: relative; flex: none; width: var(--w); height: calc(var(--w) * 1.3); border-radius: calc(var(--w) * .09); border: calc(var(--w) * .02 + 1px) solid var(--d); background: radial-gradient(circle at 50% 58%, var(--l), var(--e) 72%); display: flex; flex-direction: column; align-items: center; color: #fff; }
.t-card.mon .s-num { position: absolute; z-index: 1; left: 7%; top: 2%; font-size: calc(var(--w) * .27); font-weight: 900; line-height: 1.05; -webkit-text-stroke: calc(var(--w) * .035) var(--d); paint-order: stroke fill; } .t-card.mon .s-sign { position: absolute; z-index: 1; right: 6%; top: 4%; background: var(--d); border-radius: 50%; padding: calc(var(--w) * .035); } .t-card.mon .s-sign svg { display: block; width: calc(var(--w) * .15); height: calc(var(--w) * .15); }
.t-card.mon .s-pic { margin-top: 18%; width: 100%; } .t-card.mon .s-pic svg { display: block; width: 100%; height: calc(var(--w) * .92); } .t-card.mon .s-name { position: absolute; bottom: 0; left: 0; right: 0; text-align: center; background: var(--d); border-radius: 0 0 calc(var(--w) * .06) calc(var(--w) * .06); font-size: calc(var(--w) * .11); font-weight: 800; line-height: 1.5; }
.t-card.mon.big { --w: var(--lot, 210px); box-shadow: 0 10px 30px #0008; } .t-card.mon.next { --w: var(--next, 104px); } .t-card.mon.past { opacity: .8; } .t-card.mon.own { --w: 92px; } .t-row.many .t-card.mon.own { --w: 76px; } .t-card.mon.wins { box-shadow: 0 0 0 4px #7be08a; } .t-card.mon .s-badge { position: absolute; bottom: calc(var(--w) * .17); left: 50%; transform: translateX(-50%); background: #140c10; border-radius: 9px; padding: 1px 6px; font-size: 12px; font-weight: 800; white-space: nowrap; }
.t-card.mon.armed { transform: translateY(-10px); box-shadow: 0 0 0 4px #fff; } .t-row.own { flex-wrap: wrap; justify-content: center; gap: 8px; padding-top: 10px; }
.t-card.mon.mini { width: auto; height: 26px; border-radius: 8px; border-width: 1px; background: var(--e); flex-direction: row; gap: 2px; padding: 0 5px; } .t-card.mon.mini .s-num { position: static; font-size: 16px; -webkit-text-stroke: 0; } .t-card.mon.mini .s-sign { position: static; padding: 0; background: none; } .t-card.mon.mini .s-sign svg { width: 13px; height: 13px; } .t-card.mon.dead { opacity: .5; } .t-card.mon.dead .s-num { text-decoration: line-through; } .t-card.mon.mini.won { border: 2px solid var(--gold); }
.t-row.minis { flex-wrap: wrap; gap: 4px; min-height: 26px; align-items: center; } .t-text.none, .t-text.wonw { font-size: 13px; opacity: .8; }
.t-row.cycle { gap: 5px; align-items: center; justify-content: center; } .t-art.sg { border-radius: 50%; padding: 4px; } .t-art.sg svg { width: 16px; height: 16px; } .t-text.gt { font-size: 18px; font-weight: 900; line-height: 1; } .c-water { background: #1f8fd1; } .c-magma { background: #d8401f; } .c-gears { background: #8d8078; } .c-electricity { background: #6a3fc0; }
.t-button.side { min-height: 46px; font-size: 15px; padding: 4px 12px; }
/* the arena */
.t-box.sand { flex: 1 0 auto; align-self: stretch; display: flex; align-items: center; justify-content: center; border-radius: 26px; padding: 12px; background: radial-gradient(ellipse at 50% 45%, #edc487, #c98d4b 70%, #9a6430); color: #2a1608; box-shadow: inset 0 0 0 6px #7a4522; } .hs-left .t-box.sand { flex: 0 1 auto; min-height: 60%; }
.t-col.ringside { align-items: center; gap: 9px; } .t-text.talk { font-size: 19px; font-weight: 700; text-align: center; max-width: 480px; } .t-box.sand .hs-high { background: #2c100cE0; color: #fff4dc; } .t-box.sand .hs-high.on { background: #2c100c; color: #fff4dc; } .t-row.plays { gap: 10px; flex-wrap: wrap; justify-content: center; min-height: 48px; } .t-col.play { align-items: center; gap: 2px; } .t-text.who { font-size: 13px; font-weight: 700; }
.t-text.why { font-size: 16px; font-weight: 700; text-align: center; min-height: 1.3em; }
.t-row.reveals { gap: 14px; flex-wrap: wrap; justify-content: center; } .t-box.hid { width: var(--next, 104px); height: calc(var(--next, 104px) * 1.3); border-radius: 10px; border: 3px dashed #7a4522; display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: 900; } .t-sides.shown { width: var(--next, 104px); height: calc(var(--next, 104px) * 1.3); } .t-box.hid.in { background: #5a1712; border-style: solid; color: var(--gold); }
.t-row.rankrow { align-items: center; gap: 10px; }
.t-screen.between { justify-content: center; } .t-screen.between .t-bar { margin-bottom: auto; } .t-title.big { font-size: 34px; text-align: center; } .t-col.ranks { width: min(760px, 100%); gap: 8px; } .t-row.rankrow { background: var(--panel); border: 2px solid transparent; border-radius: 14px; padding: 8px 12px; gap: 6px; } .t-row.rankrow.first { border-color: var(--gold); } .t-text.place { font-size: 22px; font-weight: 900; color: var(--gold); min-width: 24px; } .t-row.ends { gap: 10px; margin: 6px 0 auto; } .t-screen.between > .t-button.big { margin: 6px 0 auto; }
@media (max-width: 560px) { .t-card.mon.own { --w: 74px; } .t-row.many .t-card.mon.own { --w: 62px; } .t-text.talk { font-size: 16px; } .t-row.hs-acts .t-button { padding: 6px 12px; } }
.lotbk { display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px; box-sizing: border-box; border: 3px solid #ffcf5c; border-radius: inherit; background: #5a1712; box-shadow: inset 0 0 0 4px #5a1712, inset 0 0 0 5px #ffcf5c; color: #ffcf5c; font-size: calc(var(--next, 104px) * .13); font-weight: 900; line-height: 1.1; overflow: hidden; }
`;

;
/* ==== games/gladiators/table.js ==== */
/* =====================================================================
   GLADIATORS (but monsters): its table, laid out from the engine's parts (engine/scene.js). The auction is the engine's screen (engine/scene-house.js);
   here is how a monster looks, the arena, the main menu and the end. Sizes and colours: theme.js.
   ===================================================================== */
const GladiatorsTable = (() => {
  const D = GAME_DATA, E = ArenaRules, H = E.H, house = typeof TL !== 'undefined' && TL.scene ? TL.scene.house : null, { Rivals } = ArenaBots;
  const says = (n, you, they) => (n === 'You' ? 'You ' + you : n + ' ' + they), called = c => `${D.elements[E.el(c)].name} ${E.power(c)}`, style = c => ({ '--e': D.elements[E.el(c)].colour, '--d': D.elements[E.el(c)].dark, '--l': D.elements[E.el(c)].light });

  // ---------------- a monster ----------------
  const monster = (t, c, look, o = {}) => t.card({ num: String(E.power(c)), sign: t.art('sign', [E.el(c)]), pic: look.startsWith('mini') ? null : t.art('monster', [c]), name: look.startsWith('mini') ? null : D.elements[E.el(c)].name, badge: o.badge }, Object.assign({ look: 'mon ' + look, key: `lot-${c}-${look.split(' ')[0]}`, style: style(c), label: called(c) }, o.act));
  const sorted = L => L.slice().sort((a, b) => E.power(b) - E.power(a) || E.ELS.indexOf(E.el(a)) - E.ELS.indexOf(E.el(b)));
  // what somebody has: in the hand, and the ones that won
  function stable(t, i) { const v = t.view, F = v.front[i]; return t.row(sorted(v.hand[i]).map(c => monster(t, c, 'mini')).concat(F.length ? [t.text('won:', 'wonw')] : [], sorted(F).map(c => monster(t, c, 'mini won'))).concat(E.count(v, i) ? [] : t.text(v.phase === 'sale' ? 'no monsters yet' : 'out', 'none')), 'minis'); }
  const cycle = t => t.row(E.ELS.flatMap(e => [t.art('sign', [e], 'sg c-' + e), t.text('›', 'gt')]).concat(t.art('sign', ['water'], 'sg c-water')), { look: 'cycle', label: 'Water beats Magma, Magma beats Gears, Gears beats Electricity, Electricity beats Water' });

  // ---------------- the screens ----------------
  function bar(t) { const v = t.view, n = v.house.lots.length + v.house.queue.length; return t.bar([t.menuButton('menu'), t.title(v.phase === 'sale' ? 'The auction' : v.phase === 'battle' ? `Battle ${v.battles}` : 'The arena', { look: 'say', note: v.phase === 'sale' ? (n === 1 ? 'the last monster' : `${n} monsters left`) : v.phase === 'battle' ? `${E.alive(v).length} players left` : undefined }), v.phase === 'sale' ? t.button('Taken out', { look: 'side', open: 'out' }) : t.box(null, 'gap')]); }
  const fighter = (t, i) => { const v = t.view, r = v.ring, p = r && r.plays.find(x => x.seat === i), up = v.phase === 'battle' && r.order[r.i] === i; return t.col([t.row([t.face(i, 'hs-face'), t.text(`**${t.names[i]}**`, 'hs-name'), t.text(p ? (r.top.seat === i ? 'on top' : 'beaten') : up ? '…' : '', 'hs-now')], 'hs-line'), stable(t, i)], { look: 'hs-seat' + (up ? ' high' : '') + (E.count(v, i) || p ? '' : ' out'), key: 'seat-' + i }); };
  // what a card of yours would do against the one on top
  function forecast(v, c) { const T = v.ring && v.ring.top; if (!T) return null; const a = E.worth(c, T.card), b = E.worth(T.card, c), win = E.beats(c, T.card, E.top(v)); return { win, text: win && a <= b ? 'beats it' : !win && a > b ? 'loses to it' : `${win ? '✓ ' : ''}${a} v ${b}` }; }
  // the last fight of a battle in words: who beat whom, and why
  function fight(v, plays) {
    let top = null, last = null; for (const p of plays) { if (top) last = { a: p, b: top }; if (p.beat) top = p; } if (!last) return '';
    const [x, y] = last.a.beat ? [last.a.card, last.b.card] : [last.b.card, last.a.card], n = E.worth(x, y), m = E.worth(y, x), N = E.top(v), side = (a, b) => E.worth(a, b) + (E.strong(a, b) ? ' (double)' : '');
    if (n === m && !last.a.beat) return `${called(y)} v ${called(x)}: ${E.strong(x, y) || E.strong(y, x) ? `${side(y, x)} v ${side(x, y)}, ` : ''}a tie, so the one on top stays`;
    return `${called(x)} beats ${called(y)}: ` + (E.power(x) === 1 && E.power(y) === N ? `a 1 beats the ${N}s` : `${side(x, y)} v ${side(y, x)}`);
  }
  // the players who lost their last monster in the battle that has just ended
  const fell = (t, plays) => plays.map(p => p.seat).filter(i => !E.count(t.view, i)).map(i => says(t.names[i], 'are out!', 'is out!')).join(' ');
  function middle(t) {
    const v = t.view, r = v.ring, R = v.reveal;
    if (v.phase === 'reveal' || v.phase === 'choose') {
      const L = v.phase === 'choose' ? R.last : null, show = L || R.picks, names = R.who.map(i => t.names[i]);
      return t.col([t.text(v.phase === 'choose' ? (R.lots ? 'Nobody won, so lots were drawn: ' : '') + `**${says(t.names[v.chooser], 'choose', 'chooses')}** who goes first.` : R.tries ? 'Nobody beat all the others. Reveal again!' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} have the most monsters. Each reveals one: the winner chooses who goes first.`, 'talk'),
        t.row(R.who.map(i => t.col([show[i] ? t.sides(show[i] === '?' ? null : monster(t, show[i], 'next'), t.box(t.text('?'), 'hid in'), { key: `shown-${v.battles}-${R.tries || 0}-${i}`, up: show[i] !== '?', turns: true, look: 'shown' }) : t.box(t.text('?'), 'hid'), t.text(t.names[i], 'hs-label')], 'hs-next')), 'reveals'), t.text('The monsters go back to their owners.', 'hs-label')], 'ringside');
    }
    const T = r.top, fresh = !r.plays.length && v.last, plays = fresh ? v.last.plays : r.plays, show = fresh ? { seat: v.last.seat, card: v.last.card } : T;
    return t.col([t.box(show ? monster(t, show.card, 'big' + (fresh ? ' past' : '')) : t.text(says(t.names[r.order[0]], 'go first', 'goes first'), 'talk'), { look: 'hs-lot', key: 'lot' }),
      t.text(!show ? 'The arena is empty' : fresh ? `**${t.names[show.seat]}** won battle ${v.battles - 1}` : `On top: **${t.names[show.seat]}**`, { look: 'hs-high' + (show ? ' on' : ''), key: 'high' }),
      t.text([fight(v, plays), fresh ? fell(t, plays) : ''].filter(Boolean).join('. ') || ' ', 'why'),
      t.row(plays.map(p => t.col([monster(t, p.card, 'mini' + (show && p.card === show.card ? '' : ' dead')), t.text(t.names[p.seat], 'who')], 'play')), 'plays')], 'ringside');
  }
  function hand(t) {
    const v = t.view, me = t.me, H = v.hand[me], up = E.active(v).includes(me), r = v.ring; let say = '';
    if (v.phase === 'battle') say = up ? (r.top ? 'Play a monster.' : 'You go first. Play a monster.') : r.order.includes(me) ? (r.plays.some(p => p.seat === me) ? 'Wait for the others…' : `${t.names[r.order[r.i]]} ${r.i ? 'is choosing' : 'goes first'}…`) : 'You are out of monsters.';
    if (v.phase === 'reveal') say = up ? 'Choose a monster to reveal.' : v.reveal.who.includes(me) ? 'Waiting for the others…' : 'The others reveal a monster…';
    if (v.phase === 'choose') return t.col([t.text(v.chooser === me ? 'Who goes first?' : `Waiting for ${t.names[v.chooser]}…`, 'hs-say'), v.chooser === me ? t.row(E.alive(v).map(i => t.button(i === me ? 'Me' : t.names[i], { tap: 'first-' + i })), 'hs-acts') : null], 'hs-low');
    return t.col([t.text(say + (up ? ' Tap it twice.' : ''), 'hs-say'), t.row(sorted(H).map(c => { const f = up && v.phase === 'battle' ? forecast(v, c) : null; return monster(t, c, 'own' + (f && f.win ? ' wins' : ''), { badge: f ? t.text(f.text, 'badge') : null, act: { key: 'mine-' + c, tap: 'mine-' + c, confirm: true } }); }), { look: 'own' + (H.length > 6 ? ' many' : '') })], 'hs-low');
  }
  function screen(t) {
    const v = t.view;
    if (v.phase === 'sale') return house(t, { H, bar: bar(t), lot: (t, c, look) => monster(t, c, look), back: t => t.box(t.text('GLADI­ATORS'), 'lotbk'), seat: stable, mine: cycle(t) });
    if (v.phase === 'over') {
      const W = E.alive(v), on = D.campaign[v.camp] && t.onward(D.campaign, v.camp, { won: W[0] === 0, go: against }), L = W.concat(v.outs.slice().reverse().filter(i => !W.includes(i)));
      return t.screen([bar(t), t.title(on && on.title ? on.title : W.length ? says(t.names[W[0]], 'win!', 'wins!') : 'Nobody bought a monster', 'big'), W.length ? t.row(sorted(v.hand[W[0]].concat(v.front[W[0]])).slice(0, 4).map(c => monster(t, c, 'next')), 'reveals') : null, t.text(W.length ? `The last one standing, after ${v.battles} battle${v.battles === 1 ? '' : 's'}` : 'No battle, and no winner.', 'hs-say'), v.last ? t.text(`The last battle: ${fight(v, v.last.plays)}.`, 'why') : null,
        t.col(L.map((i, k) => t.row([t.text(String(k + 1), 'place'), t.text(`**${t.names[i]}**`, 'hs-name')], 'rankrow' + (k ? '' : ' first'))), 'ranks'), t.row(on ? on.buttons : [t.button('Play again', { look: 'go', go: start(t) }), t.button('Main menu', { do: 'home' })], 'ends')], { look: 'between', whole: .5, grow: 1.35 });
    }
    const wide = t.W > t.H * 1.15, others = [...Array(v.seats).keys()].filter(i => i !== t.me), lot = Math.round(Math.max(120, wide ? Math.min(t.W * .22, (t.H - 300) * .55) : Math.min(t.W * .4, (t.H - 640) * .5))), seats = t.grid(others.map(i => fighter(t, i)), 'hs-seats n' + others.length);
    const mid = t.box(middle(t), { look: 'sand', key: 'stage', style: { '--lot': lot + 'px', '--next': Math.round(Math.max(84, lot * .6)) + 'px' } });
    return t.screen(wide ? [bar(t), t.row([t.col([mid], 'hs-left'), t.col([seats, t.col([fighter(t, t.me), cycle(t)], 'hs-mine'), hand(t)], 'hs-right')], 'hs-wide')] : [bar(t), seats, mid, t.col([fighter(t, t.me), cycle(t)], 'hs-mine'), hand(t)], { look: 'house arena' + (wide ? ' wide' : ''), whole: .5, grow: 1.35 });
  }

  // ---------------- the main menu ----------------
  function choices(t) { const k = t.keep('choices', {}) || {}, n = k.n >= 2 && k.n <= 6 ? k.n | 0 : 4; return { n, people: t.who === 'here' ? Math.max(2, Math.min(4, n, k.people | 0)) : 1, level: Rivals.level(k.level) }; }
  const seats = c => Array.from({ length: c.n }, (_, i) => (i < c.people ? { kind: 'human', name: c.people === 1 ? 'You' : 'Player ' + (i + 1) } : { kind: 'bot', level: c.level, name: Rivals.names(c.level, c.n)[i - c.people] }));
  const custom = t => { const c = choices(t); return { players: seats(c), split: c.people > 1 }; }, against = L => TL.campaign.start(L);
  const start = t => (t.view && D.campaign[t.view.camp] ? against(D.campaign[t.view.camp]) : custom(t));          // (the same game again: these rivals, or the custom game)
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ start: l => against(D.campaign[l.index]),
      art: l => t.art('monster', [D.campaign[l.index].card]), note: l => { const n = D.campaign[l.index].who.length; return `${n} rival${n > 1 ? 's' : ''} · ${E.deck(n + 1).length - D.removed[n + 1]} monsters`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    return t.screen([
      t.library('back'), t.box([t.art('cover', [], 'cover'), t.title('GLADIATORS', { look: 'logo', note: '(but monsters)' })], 'scene'), t.text('Buy monsters. Send them into the arena. Be the last one standing.', 'tagline'),
      t.col(t.openers({ note: '2 to 6 players, any level, online' }).concat(t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two')), 'stack'),
      t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  function setUp(t) {
    const c = choices(t), set = x => ({ run: () => t.save('choices', Object.assign({}, t.keep('choices', {}), { n: c.n, level: c.level }, x)) }), up = n => Array.from({ length: n }, (_, i) => i + 1);
    const bots = c.n - c.people;
    return t.paged([t.head('Custom game'), t.setUp({
      who: { note: { online: 'Each on your own device. You send a link, and friends take the computer’s places.' } },
      asks: [
        { ask: 'How many players?', kids: [
          t.pick(c.n, up(D.players[1]).slice(1).map(n => [n, String(n)]), n => set({ n }), { name: 'n' }),
          t.who === 'here' && c.n > 2 ? t.part2('How many of them are people?', t.pick(c.people, up(Math.min(4, c.n)).slice(1).map(n => [n, String(n)]), people => set({ people }), { name: 'people' })) : null,
        ] },
        bots && !(t.who === 'online' && c.n === 2) ? { ask: bots === 1 ? 'The computer player' : `The ${bots} computer players`, kids: t.levelPick(c.level, level => set({ level })) } : null,
      ],
      play: custom(t),
    })], 'custom');
  }

  // ---------------- the pop-ups ----------------
  function how(t, n) {
    const m = (el, p, o) => t.chit(p, Object.assign({ c: D.elements[el].colour, ink: '#fff', kids: t.art('monster', [`${el}-${p}`]) }, o)), sign = el => t.chit('', { shape: 'round', c: D.elements[el].dark, kids: t.art('sign', [el]) }), coin = (x, o) => t.chit(x, Object.assign({ c: '#f6e3b4' }, o)), top = n ? D.highest[n] : 9;
    return t.howTo({ goal: 'Buy monsters, then be the last one with any left.', steps: [
      { pic: [m('water', 6), t.bunch([t.chit('3', { shape: 'pill' }), t.chit('5', { shape: 'pill' }), t.chit('7!', { shape: 'pill', ring: true })], 'anyone, any time')], title: 'Bid for a monster', text: 'The highest bid wins it, once everybody else has passed.' },
      { pic: [coin(4), '+', coin(3), '→', m('water', 6)], title: 'Pay with bid cards', text: 'One or two of them. You get no change. Can’t pay? You lose your highest.' },
      { pic: [m('water', 6, { ring: true }), '>', m('water', 4, { off: true })], title: 'Battle', text: 'Everybody plays one monster. The strongest stays on top, the others are out.' },
      { pic: [sign('water'), '>', sign('magma'), '>', sign('gears'), '>', sign('electricity'), '>', sign('water')], title: 'Elements', text: 'Against the element it beats, a monster has twice its power.' },
      { pic: [m('gears', 1, { ring: true }), '>', m('magma', top, { off: true })], title: 'The smallest beats the biggest', text: `A 1 defeats the strongest monsters in the game${n ? `, the ${top}s` : ''}.` },
      { pic: [t.bunch([m('electricity', 5)], 'yours'), '>', t.bunch(['0'], 'everybody else')], title: 'Last one standing', text: 'No monsters left? You are out. The last player with monsters wins.' },
    ], more: `## The auction
- The big monster is up, the small one comes next. Anyone can bid at any time, higher than the last bid, up to ${D.max}. When everybody else has passed, it is yours. Whoever passed may still bid until then.
- **Pay** with one or two of your bid cards. You get no change. You may bid more than you have, but if you cannot or will not pay, you lose your highest bid card, and the monster is auctioned again.
- Between auctions everybody draws a bid card. You may keep ${D.limit}.
## The arena
- Whoever has the most monsters goes first. After that, the winner of each battle does.
- **In each battle** everybody plays one monster, in turn. If it is stronger than the one on top, it takes its place. The weaker one is out of the game. In a tie the one on top stays.
- **The last one on top** survives and lies in front of its owner. When your hand is empty, you pick those up again.
- **Elements**: Water beats Magma, Magma beats Gears, Gears beats Electricity, Electricity beats Water. Against the element it beats, a monster has **twice** its power.
- **A 1** defeats the strongest monsters in the game${n ? `: the ${D.highest[n]}s` : ''}.
- No monsters left? You are out. The last player with monsters wins.` });
  }
  const sheets = {
    how: t => ({ kids: [how(t, t.view && t.view.seats), t.button('Got it', { look: 'go', close: true })] }),
    out: t => ({ kids: [t.page('# Taken out\nThese monsters are not in this game.'), t.row(t.view.removed.map(c => monster(t, c, 'own')), 'own'), t.button('Close', { look: 'go', close: true })] }),
  };
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the game', { look: 'go', close: true })]);
  function cover() {
    const at = (c, x, y, k) => `<svg x="${x - 110 * k}" y="${y - 110 * k}" width="${220 * k}" height="${220 * k}" ${ArenaPieces.monster(c).slice(5)}`;
    return `<svg viewBox="0 0 640 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0H640V120H0Z" fill="#f7a552"/><path d="M0 60Q320 10 640 60V220H0Z" fill="#8e4a2a"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${12 + i * 58} 176V${106 - 14 * Math.sin((i + .5) / 11 * Math.PI)}a18 18 0 0 1 36 0V176Z" fill="#4d1f14"/>`).join('')}<path d="M0 170Q320 130 640 170V330H0Z" fill="#e2b06c"/><path d="M0 176Q320 136 640 176" stroke="#b67c40" stroke-width="8" fill="none"/>${at('gears-8', 200, 128, .8)}${at('electricity-9', 440, 128, .8)}${at('water-9', 320, 120, .95)}${at('magma-1', 236, 214, .55)}${at('water-2', 404, 214, .55)}</svg>`;
  }

  return {
    versus: { now: true, start: t => { const c = choices(t); return { players: seats(Object.assign({}, c, { people: 1 })) }; } }, who: { bot: true, here: true, online: true, was: t => ((t.keep('choices', {}) || {}).people > 1 ? 'here' : 'bot') },          // (Play online: friends take the computer's places)
    css: (house ? house.css : '') + (typeof GladiatorsTheme === 'string' ? GladiatorsTheme : ''), art: { sign: ArenaPieces.sign, monster: ArenaPieces.monster, cover }, screen, front, sheets, menu, cover: () => false,
    rivals: { art: (t, who) => t.art('monster', [(D.people[who.name] || D.campaign[who.index]).card]), look: 'about' },          // (a rival's picture, beside their name and on the card about them)
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    vars: Object.assign({ page: 'home' }, house ? house.vars : {}), fresh: (t, before) => news(t, before), after: (t, m, before) => news(t, before),
    errors: text => text[0].toUpperCase() + text.slice(1) + '.',
    won(t) { const v = t.view; if (v.phase !== 'over') return null; const W = E.alive(v); return W.length ? { key: 'over', lost: !t.mine.includes(W[0]), words: D.campaign[v.camp] && W[0] === 0 ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : says(t.names[W[0]], 'win!', 'wins!'), note: 'The last one standing' } : null; },
    settings: ['sound'],
    resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'choices', note: 'The players and the level of a custom game', keys: ['look-choices'] }],
  };
  function news(t, before) { const v = t.view, n = x => (x && x.ring ? x.battles * 10 + x.ring.plays.length : 0); if (v.phase === 'sale') return house.fx(t, before); if (n(v) !== n(before)) t.fx({ kind: 'hop', of: 'lot', size: 1.12, ms: 300 }); }
})();

;
/* ==== games/gladiators/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones: NOTES.md.
(() => {
  const A = TL.achievements, of = (x, k) => (x.memo[x.seat] || {})[k];
  A.define('gladiators', A.ladder([['rookie', 'Spike'], ['pair', 'Flamma and Maximus'], ['crowd', 'the crowd'], ['champions', 'Xena and Titus'], ['emperor', 'The Emperor']],
    { last: { id: 'hard', title: 'Last one standing', text: 'Beat The Emperor, in the campaign or a custom game.', when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'giant', tier: 'platinum', title: 'David and Goliath', text: 'Beat the highest monster there is with a 1, in a battle against the computer.', when: (s, x) => A.against(x) && !!of(x, 'giant') },
    { id: 'elements', tier: 'platinum', title: 'Elementary', text: 'Win a fight with double power in each of the four elements, against the computer.', of: 4, each: (s, x) => (A.against(x) ? of(x, 'double') : null) },
  ]), {
    // every monster that is sent in fights the one that lies there: who won with a 1 against the highest, and with which elements each player has won a fight at double power
    watch: (memo, s, was, x) => {
      const E = ArenaRules, top = was.ring && was.ring.top; if (x.move !== 'play' || !top) return;
      const a = { seat: x.seat, card: x.args.card }, up = E.beats(a.card, top.card, E.top(s)), [w, l] = up ? [a, top] : [top, a], m = Object.assign({}, memo[w.seat]);
      if (E.power(w.card) === 1 && E.power(l.card) === E.top(s)) m.giant = true;
      else if (E.strong(w.card, l.card)) m.double = [...new Set((m.double || []).concat(E.el(w.card)))];
      else return;
      memo[w.seat] = m;
    },
  });
})();

;
/* ==== games/gladiators/game.js ==== */
/* =====================================================================
   GLADIATORS (but monsters) on the engine (TL.defineGame). The rules are rules.js, the computer players bots.js, the screens table.js and theme.js.
   Everybody bids at the same moment (atOnce): people at one iPad each have their own part of it (the engine's split screen).
   ===================================================================== */
const GladiatorsGame = (() => {
  const D = GAME_DATA, E = ArenaRules, H = E.H, P = ArenaPieces, copy = x => JSON.parse(JSON.stringify(x)), run = f => ({ anytime: true, run: f });
  return TL.defineGame({
    id: 'gladiators', version: 1, title: D.title, tagline: 'Buy monsters. Send them into the arena. Be the last one standing.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players[0], max: D.players[1] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'wood', reload: 'table', atOnce: true, undoRow: false,
    table: GladiatorsTable,
    help: 'First buy monsters at the auction: anyone can bid at any time.\n\nThen battle: everybody plays one monster in turn, and only the strongest survives. The last player with monsters wins.',
    setup: o => E.setup(o),
    ...TL.campaign.ladder(D.campaign, E.alive),
    moves: Object.assign({}, H.moves, { reveal: run((s, m, c) => E.reveal(s, c.seat, m.card)), first: run((s, m, c) => E.first(s, c.seat, m.who)), play: run((s, m, c) => E.play(s, c.seat, m.card)) }),
    legalMoves(s, seat) {
      if (s.phase === 'sale') return H.legal(s, seat); if (!E.active(s).includes(seat)) return [];
      return s.phase === 'choose' ? E.alive(s).map(who => ({ move: 'first', args: { who }, ui: { tap: 'first-' + who } })) : s.hand[seat].map(card => ({ move: s.phase === 'reveal' ? 'reveal' : 'play', args: { card }, ui: { tap: 'mine-' + card } }));
    },
    active: E.active,
    viewFor(s, seat) { const v = H.view(copy(s), seat); if (v.reveal) for (const i of Object.keys(v.reveal.picks)) if (Number(i) !== seat) v.reveal.picks[i] = '?'; return v; },
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: E.alive(s) } : null),
    resultText: (s, names) => { const W = E.alive(s); return { title: W.length ? names[W[0]] + ' won' : 'Nobody bought a monster', lines: W.length ? [`${E.count(s, W[0])} monsters left after ${s.battles} battles`] : [] }; },
    ...ArenaBots.Rivals.game, bots: ArenaBots.Rivals.bots(ArenaBots.choose),
    // there is time to look at a new monster, and at the end of a battle
    botWait: s => (s.phase === 'battle' ? (s.ring.i ? 1500 : 2600) : s.phase === 'reveal' ? 900 : s.phase === 'choose' ? 2200 : s.house.step === 'pay' ? 1300 : s.house.step === 'bid' && !s.auction.high && !s.auction.passed.length ? 2400 : 1000),
    score: (s, seat) => E.count(s, seat),
    undoStops: () => true,          // (a live auction)
    // sand and iron: a gate goes up for every battle, and a monster lands as heavily as it is strong
    soundBook: ({ noise, wood, metal, at }) => ({
      gate: { level: 0.84, v: [0, .1, .2, .3, .4].flatMap((t, i) => at(t, [noise(.05, .5, { bp: 1900 + i * 90, q: 1.4 })].concat(metal(520 + i * 22, .09, .22)))).concat(at(.54, wood(210, .2, .5).concat(noise(.09, .7, { bp: 640, q: .8 })))), cents: 40, db: 1, room: 'cue' },
      land: { level: 1.18, v: [{ w: 'sine', f: [170, 70], d: .22, g: .4, a: .002 }, noise(.06, 1.1, { bp: 1000, q: .7 }), noise(.3, .3, { bp: [2300, 900], q: .7, a: .03 })], cents: 80, db: 1 },
    }),
    soundFor(before, after, mv) {
      const gate = after.battles > before.battles ? [{ name: 'gate', after: mv.move === 'play' ? 900 : 350 }] : [];
      if (mv.move === 'play') { const hurt = !!after.last && after.battles > before.battles ? after.last.plays[after.last.plays.length - 1] : after.ring && after.ring.plays[after.ring.plays.length - 1]; return [{ name: 'land', rate: 1.3 - .055 * E.power(mv.args.card) }].concat(hurt && !hurt.beat ? [{ name: 'miss', after: 260 }] : [], gate); }
      return (mv.move === 'reveal' ? ['flip'] : mv.move === 'first' ? [] : H.sounds(before, after, mv)).concat(gate);
    },
    check(s) {
      const all = s.removed.concat(s.hand.flat(), s.front.flat(), s.gone, s.ring && s.ring.top ? [s.ring.top.card] : [], s.phase === 'sale' ? s.house.queue.concat(s.house.lots) : []); if (new Set(all).size !== all.length) return 'a monster is there twice';
      for (let i = 0; i < s.seats; i++) if (s.house.hands[i].length + s.house.decks[i].length + s.house.discards[i].length !== D.bids.length) return 'a bid card is lost'; return null;
    },
  });
})();

;
