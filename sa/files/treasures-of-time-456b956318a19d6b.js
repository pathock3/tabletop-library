/* ==== games/treasures-of-time/data.js ==== */
/* =====================================================================
   Treasures of Time: the numbers of its rules, from the rulebook ("Treasures of Time Rulebook") and the card sheet ("Treasures of Time cards",
   Google Drive). Change a number only here. The pictures are ours: the sheet has none for the treasures yet.
   ===================================================================== */
const GAME_DATA = {
  title: 'Treasures of Time',
  players: [2, 6],
  eras: {
    egypt: { name: 'Ancient Egypt', colour: '#c8402a', dark: '#6e1a10', pictures: ['🏺', '🪶', '🐈', '🐍', '🐪', '🪲', '🐊', '⚱️', '👁️', '🌞', '🗿', '👑'] },
    greece: { name: 'Ancient Greece', colour: '#1f86c0', dark: '#0d3f66', pictures: ['🫒', '🍇', '🐚', '🪙', '🎭', '🏹', '🦉', '🐎', '🎺', '🏛️', '🔱', '⚡'] },
    viking: { name: 'Viking Age', colour: '#6d7f8d', dark: '#2c3942', pictures: ['🐟', '🍖', '🪵', '🐺', '🍺', '🛶', '🐻', '🪓', '🛡️', '⚔️', '🔨', '🐉'] },
    modern: { name: '21st Century', colour: '#8a4cc9', dark: '#43206e', pictures: ['🧦', '🎧', '🛹', '📷', '🎮', '⌚', '📱', '💻', '🎸', '🚁', '🛰️', '🤖'] },
  },
  // treasures 1 to this many of each era, by the number of players; and the wild card
  highest: { 2: 4, 3: 6, 4: 8, 5: 10, 6: 12 },
  rounds: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2 },
  bids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  bidPictures: ['🥉', '🥈', '🪙', '💚', '❤️', '💎', '💍', '📿', '👑', '🧰'],          // Bronze Coin, Silver Coin, Gold Coin, Emerald, Ruby, Diamond, Gold Ring, Gold Bracelet, Crown, Treasure Chest
  hand: 3, limit: 5, pay: 2, queue: 2, max: 19,
  best: 2,          // how many of each era count
  drop: { 2: 0, 3: 1, 4: 1, 5: 1, 6: 1 },          // how many eras are dropped, the lowest first
  // How well the computers play (bots.js). The levels are the library's (engine/modules/rivals.js: their names stand there), all the same player: sharp: how well it judges what a
  // treasure is worth to it; bold: how freely it spends; boldTwo: the same with two players, where saving pays (measured: NOTES.md)
  dials: { casual: { sharp: .15, bold: .55 }, capable: { sharp: .45, bold: .75 }, skilled: { sharp: .6, bold: .9 }, expert: { sharp: .75, bold: 1 }, master: { sharp: .95, bold: 1.7, boldTwo: .85 } },
  // the three levels there were until January 1, 2027, in people's saves, and the same players now
  oldLevels: { easy: 'capable', medium: 'expert' },
  beginner: { sharp: .45, bold: .75 },          // somebody's first games, for `node tools/balance.js treasures-of-time --climb`
  // The campaign (Patrick, December 31, 2026): five sales, one after another; beat one outright to meet the next.
  // An id never changes: it is in people's progress. level: which of the five it is; ai: how well these rivals play (the more of them,
  // the weaker each one may be for the same step up). who: your rivals (people: a line about each, and their picture). The most rivals come in the middle; the last one is a duel of one round, so losing it does not cost a long evening
  campaign: [
    { id: 'garage', name: 'Pixel', what: 'New to collecting', who: ['Pixel'], icon: '🎮', level: 'casual', ai: { sharp: .15, bold: .55 } },
    { id: 'pair', name: 'Homer and Freya', what: 'Two sharp pairs of eyes', who: ['Homer', 'Freya'], icon: '🦉', level: 'capable', ai: { sharp: .1, bold: .45 } },
    { id: 'full-house', name: 'The full house', what: 'Every chair is taken', who: ['Pixel', 'Homer', 'Freya'], icon: '🏛️', level: 'skilled', ai: { sharp: .15, bold: .55 } },
    { id: 'royals', name: 'Cleo and Ramses', what: 'Money is no object', who: ['Cleo', 'Ramses'], icon: '👑', level: 'expert', ai: { sharp: .35, bold: .75 } },
    { id: 'curator', name: 'The Curator', what: 'Knows what everything is worth', who: ['The Curator'], icon: '🧐', level: 'master', ai: { sharp: .95, bold: .85 } },
  ],
  talk: .6,          // a treasure worth at least this part of the highest one is worth a word (what they say: `says`, drafts of January 1, 2027, for Patrick to change)
  people: {
    Pixel: { what: 'New to collecting', icon: '🎮',
      says: { score: ['Ooh! Does it come in a box?', 'One for my shelf!'], yours: 'Nice find!', win: 'High score!', beaten: 'Good game!' } },
    Homer: { what: 'Has a story about every piece', icon: '🦉',
      says: { score: ['There’s a story behind this one.', 'Let me tell you about this one.'], yours: 'That one has a story too.', win: 'And that is how I won.', beaten: 'Now you have a story to tell.' } },
    Freya: { what: 'Came a long way for this', icon: '🪓',
      says: { score: ['Worth the voyage!', 'Into the boat with it!'], yours: 'I rowed all this way for that!', win: 'My ship is full!', beaten: 'A long row home, then.' } },
    Cleo: { what: 'Money is no object', icon: '👑',
      says: { score: ['Wrap it up.', 'Put it with the others.'], yours: 'I have two of those.', win: 'I simply took it all.', beaten: 'Keep it. I’ll buy another.' } },
    Ramses: { what: 'Has a pyramid to fill', icon: '🐪',
      says: { score: ['Another for the pyramid.', 'This goes in the big chamber.'], yours: 'My pyramid has a gap now.', win: 'The pyramid is full.', beaten: 'I’ll need a smaller pyramid.' } },
    'The Curator': { what: 'Knows what everything is worth', icon: '🧐',
      says: { score: ['A fine addition.', 'Exactly what was missing.'], yours: 'You have an eye for this.', win: 'The museum thanks you.', beaten: 'Your collection beats my museum.' } },
  },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;

;
/* ==== games/treasures-of-time/rules.js ==== */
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

;
/* ==== games/treasures-of-time/bots.js ==== */
/* Treasures of Time: the computer collectors. What a treasure would add to their collection says how much they bid (rules.js, want; the bidding itself is TL.house.think). All five levels are one player;
   its dials, and the rivals', are in data.js. */
const TreasureBots = (() => {
  const E = TreasureRules, D = GAME_DATA, Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, old: D.oldLevels, beginner: D.beginner, people: D.people,
    // what they react to: a treasure that adds a good part of the highest one's worth to a collection; the collections lie open
    points: (v, seat) => E.score(v, seat).total, moment: (a, b, seat) => (E.score(b, seat).total - E.score(a, seat).total >= D.talk * E.top(b) ? 'score' : null),
    standing: (v, seat) => { const n = Array.from({ length: v.seats }, (_, i) => E.score(v, i).total); return 1.5 * (n[seat] - Math.max(...n.filter((_, i) => i !== seat))) / (Math.max(...n) + E.top(v)); },
    // the bars: how well it judges what a treasure is worth to it, and how freely it spends
    skills: [{ name: 'Expertise', of: d => d.sharp }, { name: 'Nerve', of: d => d.bold / 1.2 }] });
  function choose(v, ai, moves, random, ctx, seat) {
    if (v.phase === 'recess') return moves[0]; if (v.house.step === 'hold') return { move: 'assign', args: { era: E.bestEra(v, seat) } };
    return TL.house.think(v, seat, moves, { want: E.want(v, seat, v.house.queue[0]), random, sharp: ai.sharp, bold: (v.seats === 2 && ai.boldTwo) || ai.bold });
  }
  return { Rivals, choose };
})();

;
/* ==== games/treasures-of-time/pieces.js ==== */
/* =====================================================================
   Treasures of Time: the physical cards and the table (spec/tabletop-simulator.md): 49 treasure cards, a bid deck for each of six players,
   and the wild token; with the signs of the four eras, which the screen uses too.
   ===================================================================== */
const TreasuresPieces = (() => {
  const D = GAME_DATA, P = TL.parts, S = 'fill="#fff"';
  const SIGN = {
    egypt: `<path d="M50 12L94 86H6Z" ${S}/><path d="M50 12L62 86H94Z" fill="#0004"/>`,
    greece: `<path d="M10 14H90V28H10ZM10 74H90V88H10Z" ${S}/><path d="M22 32H34V70H22ZM44 32H56V70H44ZM66 32H78V70H66Z" ${S}/>`,
    viking: `<path d="M46 10H56V92H46Z" ${S}/><path d="M56 16Q92 14 92 54Q74 42 56 48Z" ${S}/><path d="M46 16Q10 14 10 54Q28 42 46 48Z" ${S}/>`,
    modern: `<path d="M26 26H74V74H26Z" ${S}/><path d="M34 8V26M50 8V26M66 8V26M34 74V92M50 74V92M66 74V92M8 34H26M8 50H26M8 66H26M74 34H92M74 50H92M74 66H92" stroke="#fff" stroke-width="7"/><circle cx="50" cy="50" r="12" fill="#0005"/>`,
    wild: `<path d="M50 6L62 38 96 40 69 60 79 94 50 74 21 94 31 60 4 40 38 38Z" ${S}/>`,
  };
  const sign = id => `<svg viewBox="0 0 100 100" aria-hidden="true">${SIGN[id]}</svg>`;
  const picture = (icon, bg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 70"><rect width="100" height="70" fill="${bg}"/><text x="50" y="53" font-size="46" text-anchor="middle">${icon}</text></svg>`);
  const all = P.combine(
    P.make('card', { id: 'treasure', name: 'Treasure', deck: 'treasures', back: 'back-treasure', look: 'rules', fill: '#f7ecd2', variants: Object.entries(D.eras).flatMap(([id, e]) => e.pictures.map((icon, i) => ({ id: `${id}-${i + 1}`, name: `${e.name} ${i + 1}`, title: String(i + 1), subtitle: e.name, image: picture(icon, e.colour), band: e.dark }))).concat({ id: 'wild', name: 'Wild', title: 'Wild', subtitle: 'Any era', image: picture('🌈', '#2b2140'), band: '#2b2140', text: 'Worth as much as the highest treasure in the game.' }) }),
    P.back('back-treasure', { look: 'framed', title: 'Treasures of Time', fill: '#3a2412', accent: '#f0bd45' }),
    ...Array.from({ length: D.players[1] }, (_, i) => P.make('card', { id: 'bid-' + (i + 1), name: 'Bid card', deck: 'bids-' + (i + 1), back: 'back-bid', look: 'rules', fill: '#ffe9a8', variants: D.bids.map((n, k) => ({ id: `bid-${i + 1}-${n}`, name: n + ' gold', title: n + 'g', subtitle: 'Bid card', image: picture(D.bidPictures[k], '#d9a03a'), band: '#8d5d14' })) })),
    P.back('back-bid', { look: 'framed', title: 'Gold', fill: '#8d5d14', accent: '#ffe9a8' }),
    P.make('token', { id: 'wild-token', name: 'Wild token', look: 'chip', count: 1, icon: 'star', fill: '#7b4fd6' }),
  );
  const seatAt = Array.from({ length: D.players[1] }, (_, i) => [Math.round(-375 + 150 * i), 330]);
  const layout = {
    table: [1100, 900],
    zones: Object.assign({ draw: { kind: 'pile', at: [-150, 0], label: 'Treasures' }, queue: { kind: 'row', at: [60, 0], face: 'up', label: 'The auction' }, token: { kind: 'tray', at: [260, 0], label: 'Wild token' } }, Object.fromEntries(seatAt.map((at, i) => ['bids-' + (i + 1), { kind: 'pile', at, label: `Bid deck ${i + 1}` }]))),
    setup: [{ deck: 'treasures', zone: 'draw', shuffle: true }, { component: 'wild-token', zone: 'token' }].concat(seatAt.map((_, i) => ({ deck: 'bids-' + (i + 1), zone: 'bids-' + (i + 1), shuffle: true }))),
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(all.components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components: all.components, faces: all.faces, layout, sign };
})();

;
/* ==== games/treasures-of-time/theme.js ==== */
/* Treasures of Time: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where; the auction's own sizes are in
   engine/scene-house.js). Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const TreasuresTheme = String.raw`
.t-root { --panel: #2c180aD9; --line: #b98a3e; --gold: #ffcf5c; --ink: #2a1608; color: #fff4dc; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; background: radial-gradient(ellipse 90% 60% at 50% 32%, #8a5628 0%, #5a3315 48%, #2c180a 100%); }
.t-title { font-family: "Iowan Old Style", Palatino, Georgia, serif; font-weight: 900; }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-choice { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.t-button { min-height: 54px; padding: 6px 20px; border-radius: 14px; font-size: 19px; font-weight: 800; color: #fff4dc; background: #6b3f1a; border: 2px solid var(--line); display: inline-flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; line-height: 1.15; }
.t-button:active { transform: translateY(2px); } .t-button:disabled { opacity: .5; } .t-button.go { background: linear-gradient(#ffe69a, #f2b83c); color: var(--ink); border-color: #fff0c0; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; }
.t-button.chip { min-height: 50px; min-width: 54px; padding: 0 16px; border-radius: 25px; font-size: 18px; } .t-button.chip.on { background: var(--gold); color: var(--ink); border-color: #fff0c0; }
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; } .t-box.gap { width: var(--menu); } .t-title.say { flex: 1; text-align: center; font-size: 25px; line-height: 1.1; } .t-title.say small { display: block; font: 700 15px/1.3 -apple-system, system-ui, sans-serif; color: #ecd2a4; }
/* the pop-ups */
.t-sheet { width: min(640px, 94vw); background: linear-gradient(#5a3315, #2c180a); border: 2px solid var(--line); border-radius: 22px; padding: 18px 20px; gap: 12px; box-shadow: 0 16px 40px #000a; } .t-page { font-size: 17px; line-height: 1.4; } .t-page h3 { font-family: "Iowan Old Style", Palatino, Georgia, serif; font-size: 25px; color: var(--gold); margin: 0 0 4px; } .t-page h4 { font-size: 19px; color: var(--gold); margin: 10px 0 2px; } .t-page ul { margin: 6px 0; padding-left: 20px; } .t-page li { margin: 5px 0; } .t-sheet > .t-button.t-close { position: sticky; bottom: 0; flex: none; }
@media (max-width: 560px) { .t-sheet { padding: 12px 14px; gap: 8px; } .t-page { font-size: 15px; line-height: 1.32; } .t-page h3 { font-size: 21px; } .t-page h4 { margin-top: 6px; } .t-page ul { margin: 3px 0; padding-left: 17px; } .t-page li { margin: 3px 0; } }
/* a rival: beside their name and on the card about them */
.t-sheet.about { width: min(360px, calc(100% - 32px)); padding: 26px 24px 24px; align-items: center; gap: 8px; } .t-choice.levels .chip { padding: 0 13px; } .t-portrait > .icon { display: grid; place-items: center; border-radius: 50%; background: radial-gradient(circle at 42% 34%, #fff7e2, #e3c48c); font-size: calc(var(--face) * .6); line-height: 1; }
/* the main menu */
.t-screen.front { padding-top: 0; justify-content: flex-start; gap: 8px; } .t-link.back { background: #2c180a; border-color: var(--line); }
.t-box.scene { position: relative; align-self: stretch; margin: 0 -12px; flex: 1 1 280px; min-height: 180px; overflow: hidden; } .t-art.cover { position: absolute; inset: 0; } .t-art.cover > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; bottom: 4px; text-align: center; font-size: clamp(38px, 9vw, 78px); line-height: 1; color: #fff; -webkit-text-stroke: 9px #2a1608; paint-order: stroke fill; } .t-title.logo b { color: var(--gold); }
.t-text.tagline { font-size: 19px; font-weight: 700; text-align: center; } .t-col.stack { width: min(640px, 94vw); gap: 7px; align-items: center; } .t-text.label { font-size: 15px; font-weight: 700; color: #ecd2a4; margin-top: 3px; }
.t-button.big { width: min(380px, 100%); min-height: 60px; font-size: 22px; } .t-row.two { width: min(380px, 100%); gap: 8px; } .t-row.two .t-button { flex: 1; padding: 6px 8px; }
/* the campaign */ .t-button.t-level { font-size: 21px; background: #4a2214; } .t-button.t-level.next { border-color: var(--gold); background: #8a4a22; box-shadow: 0 0 0 3px #ffcf5c44; } .t-button.t-camp .t-pips { color: inherit; } .t-level-art > .face { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 46px; line-height: 1; background: #fff3d6; border-radius: 16px; } @media (min-width: 700px) and (min-height: 900px) { .t-level-art > .face { font-size: 74px; } }
/* a treasure */
.t-card.big, .t-card.next, .t-card.mini, .t-card.wild { position: relative; flex: none; width: var(--w); height: calc(var(--w) * 1.38); border-radius: calc(var(--w) * .09); border: calc(var(--w) * .02 + 1px) solid var(--d, #2b2140); background: linear-gradient(var(--e, #7b4fd6), var(--d, #2b2140)); display: flex; flex-direction: column; align-items: center; color: #fff; }
.t-card.big { --w: var(--lot, 210px); box-shadow: 0 10px 30px #0008; } .t-card.next { --w: var(--next, 104px); } .t-card.mini { --w: 32px; border-width: 1px; } .t-card.wild { background: linear-gradient(120deg, #c8402a, #1f86c0 40%, #6d7f8d 65%, #8a4cc9); }
.t-card .s-num { position: absolute; left: 8%; top: 3%; font-size: calc(var(--w) * .25); font-weight: 900; line-height: 1; } .t-card .s-sign { position: absolute; right: 8%; top: 5%; } .t-card .s-sign svg { width: calc(var(--w) * .17); height: calc(var(--w) * .17); }
.t-card .s-pic { margin-top: 33%; width: 82%; height: calc(var(--w) * .72); border-radius: calc(var(--w) * .06); background: #fff3d6; display: flex; align-items: center; justify-content: center; font-size: calc(var(--w) * .46); line-height: 1; } .t-card .s-name { font-size: calc(var(--w) * .105); font-weight: 800; margin-top: 3%; white-space: nowrap; } .t-card .s-note { font-size: calc(var(--w) * .085); font-weight: 700; }
.t-card.mini .s-pic, .t-card.mini .s-name, .t-card.mini .s-sign { display: none; } .t-card.mini .s-num { position: static; margin: auto; font-size: 19px; }
.t-text.hs-high { font-family: inherit; }
/* a collection */
.t-row.eras { gap: 4px; align-items: stretch; } .t-row.era { flex: 1; min-width: 0; align-items: center; justify-content: center; gap: 4px; background: var(--e); border-radius: 8px; padding: 3px 5px; min-height: 28px; } .t-row.era.none { opacity: .4; } .t-row.era.dropped { opacity: .55; } .t-row.era.dropped .vals { text-decoration: line-through; } .t-art.sg svg { width: 15px; height: 15px; display: block; }
.t-text.vals { font-size: 14px; font-weight: 800; white-space: nowrap; } .t-text.spare { font-size: 12px; opacity: .7; white-space: nowrap; } .t-text.total { min-width: 34px; font-size: 20px; font-weight: 900; color: var(--gold); text-align: center; align-self: center; }
.t-row.full .t-row.era { min-height: 38px; } .t-row.full .vals { font-size: 17px; } .t-row.full .sg svg { width: 20px; height: 20px; } .t-row.full .total { font-size: 27px; min-width: 46px; }
.t-button.pickera { background: var(--e); flex: 1; min-width: 150px; } .t-button.pickera .sg svg { width: 26px; height: 26px; } .t-row.eras4 { flex-wrap: wrap; }
.t-screen.between { justify-content: center; } .t-screen.between .t-bar { margin-bottom: auto; } .t-title.big { font-size: 34px; text-align: center; } .t-col.ranks { width: min(760px, 100%); gap: 8px; } .t-screen.between > * { flex-shrink: 0; } .t-col.rankrow { container-type: inline-size; background: var(--panel); border: 2px solid transparent; border-radius: 14px; padding: 8px 12px; gap: 6px; } .t-col.rankrow.first { border-color: var(--gold); } .t-text.place { font-size: 22px; font-weight: 900; color: var(--gold); min-width: 24px; } .t-row.ends { gap: 10px; margin: 6px 0 auto; } .t-screen.between > .t-button.big { margin: 6px 0 auto; }
.t-text.tied { font-size: 14px; font-weight: 700; color: #ecd2a4; }
@container (max-width: 420px) { .t-text.spare { display: none; } .t-row.full .t-row.era { padding: 3px 2px; gap: 3px; } .t-row.full .vals { font-size: 15px; word-spacing: -.16em; } .t-row.full .sg svg { width: 16px; height: 16px; } .t-row.full .total { min-width: 40px; } }
@container (max-width: 330px) { .t-row.eras:not(.full) { flex-wrap: wrap; } .t-row.eras:not(.full) .t-row.era { flex: 1 1 38%; } .t-row.eras:not(.full) .t-text.total { margin: 0 auto; } }
@container (max-width: 150px) { .t-row.era { flex-direction: column; gap: 1px; } .t-text.vals { font-size: 13px; } }
@media (max-width: 560px) { .t-row.hs-acts .t-button { padding: 6px 12px; } }
.lotbk { display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px; box-sizing: border-box; border: 3px solid #f0bd45; border-radius: inherit; background: #3a2412; box-shadow: inset 0 0 0 4px #3a2412, inset 0 0 0 5px #f0bd45; color: #f0bd45; font-size: calc(var(--next, 104px) * .13); font-weight: 900; line-height: 1.1; overflow: hidden; }
`;

;
/* ==== games/treasures-of-time/table.js ==== */
/* =====================================================================
   Treasures of Time: its table, laid out from the engine's parts (engine/scene.js). The auction itself is the engine's screen (engine/scene-house.js);
   here is how a treasure and a collection look, the main menu, the break between the rounds and the end. Sizes and colours: theme.js.
   ===================================================================== */
const TreasuresTable = (() => {
  const D = GAME_DATA, E = TreasureRules, H = E.H, house = typeof TL !== 'undefined' && TL.scene ? TL.scene.house : null, { Rivals } = TreasureBots;
  const says = (n, you, they) => (n === 'You' ? 'You ' + you : n + ' ' + they);

  // ---------------- a treasure ----------------
  function treasure(t, id, look) {
    if (id === 'wild') return t.card({ num: '★', pic: '🌈', name: 'Wild', note: look === 'big' ? `Any era, worth ${E.top(t.view)}` : null }, { look: look + ' wild', key: 'lot-wild-' + look, label: 'The wild card' });
    const [e, n] = id.split('-'), era = D.eras[e]; return t.card({ num: n, sign: t.art('sign', [e]), pic: era.pictures[n - 1], name: era.name }, { look, key: `lot-${id}-${look}`, style: { '--e': era.colour, '--d': era.dark }, label: `${era.name} ${n}` });
  }
  // what somebody has: an era each, with the treasures that count in front
  function collection(t, i, look) {
    const v = t.view, S = E.score(v, i), wild = v.wild && v.wild.seat === i ? v.wild.era : null;
    return t.row(E.ERAS.map(e => { const x = S.eras[e]; return t.row([t.art('sign', [e], 'sg'), t.text(x.cards.length ? x.cards.slice(0, D.best).map((n, k) => (wild === e && k === 0 ? '★' : '') + n).join(look === 'full' ? ' + ' : '+') : '–', 'vals'), look === 'full' && x.cards.length > D.best ? t.text(x.cards.slice(D.best).join(' '), 'spare') : null], { look: 'era' + (x.cards.length ? '' : ' none') + (x.dropped && x.score ? ' dropped' : ''), key: `era-${i}-${e}`, style: { '--e': D.eras[e].colour }, label: D.eras[e].name }); }).concat(t.text(String(S.total), 'total')), 'eras' + (look ? ' ' + look : ''));
  }

  // ---------------- the screens ----------------
  function bar(t) { const v = t.view, n = v.house.lots.length + v.house.queue.length; return t.bar([t.menuButton('menu'), t.title(D.rounds[v.seats] > 1 ? `Round ${v.round} of ${D.rounds[v.seats]}` : 'The auction', { look: 'say', note: v.phase === 'sale' ? (n === 1 ? 'the last treasure' : `${n} treasures left`) : undefined }), t.box(null, 'gap')]); }
  const sale = (t, seat) => (t.view.wild && t.view.wild.seat === seat && !t.view.wild.era ? t.col([t.text('Which era does your wild card join?', 'hs-say'), t.row(E.ERAS.map(e => t.button(D.eras[e].name, { icon: t.art('sign', [e], 'sg'), note: `your score: ${E.score(t.view, seat, { era: e, value: E.top(t.view) }).total}`, look: 'pickera', tap: 'era-' + e, style: { '--e': D.eras[e].colour } })), 'hs-acts eras4')], 'hs-do') : null);
  // the same total, one place higher or lower: why
  function tied(t, x, L) {
    const v = t.view, T = i => E.score(v, i).total, y = v.phase === 'over' && L.find(o => o.place === x.place + 1 && T(o.who) === T(x.who)); if (!y) return null;
    const n = (i, k) => v.won[i].filter(c => E.valueOf(v, c) === k).length; let k = E.top(v); while (k > 1 && n(x.who, k) === n(y.who, k)) k--; return t.text(`tied: more ${k}s than ${t.names[y.who] === 'You' ? 'you' : t.names[y.who]}`, 'tied');
  }
  function standings(t) {
    const v = t.view, L = E.places(v);
    return t.col(L.map(x => t.col([t.row([t.text(String(x.place), 'place'), t.text(`**${t.names[x.who]}**`, 'hs-name'), tied(t, x, L)], 'hs-line'), collection(t, x.who, 'full')], { look: 'rankrow' + (x.place === 1 ? ' first' : ''), key: 'rank-' + x.who })), 'ranks');
  }
  function screen(t) {
    const v = t.view;
    if (v.phase === 'sale') return house(t, { H, bar: bar(t), lot: treasure, back: t => t.box(t.text('Treasures of Time'), 'lotbk'), seat: (t, i) => (i === t.me ? collection(t, i, 'full') : collection(t, i)), sale });
    const over = v.phase === 'over', W = over ? E.places(v).filter(x => x.place === 1) : [], on = over && D.campaign[v.camp] && t.onward(D.campaign, v.camp, { won: W.length === 1 && W[0].who === 0, go: against });
    return t.screen([bar(t), t.title(!over ? 'Half of the treasures are sold' : on && on.title ? on.title : W.length > 1 ? W.map(x => t.names[x.who]).join(' and ') + ' share the win' : says(t.names[W[0].who], 'win!', 'wins!'), 'big'),
      t.text((D.drop[v.seats] ? 'Your two best of each era count. The lowest era is dropped.' : 'Your two best of each era count.') + (over ? '' : ' Everybody starts the second round with all ten bid cards.'), 'hs-say'), standings(t),
      over ? t.row(on ? on.buttons : [t.button('Play again', { look: 'go', go: start(t) }), t.button('Main menu', { do: 'home' })], 'ends') : t.button(v.ready[t.me] ? 'Waiting for the others…' : 'Round two', { look: 'go big', tap: 'ready', off: v.ready[t.me] })], { look: 'between', whole: .5, grow: 1.35 });
  }

  // ---------------- the main menu ----------------
  function choices(t) { const k = t.keep('choices', {}) || {}, n = k.n >= 2 && k.n <= 6 ? k.n | 0 : 4; return { n, people: t.who === 'here' ? Math.max(2, Math.min(4, n, k.people | 0)) : 1, level: Rivals.level(k.level) }; }
  const seats = c => Array.from({ length: c.n }, (_, i) => (i < c.people ? { kind: 'human', name: c.people === 1 ? 'You' : 'Player ' + (i + 1) } : { kind: 'bot', level: c.level, name: Rivals.names(c.level, c.n)[i - c.people] }));
  const custom = t => { const c = choices(t); return { players: seats(c), split: c.people > 1 }; }, against = L => TL.campaign.start(L);
  const start = t => (t.view && D.campaign[t.view.camp] ? against(D.campaign[t.view.camp]) : custom(t));          // (the same game again: these rivals, or the custom game)
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ start: l => against(D.campaign[l.index]),
      art: l => t.text(D.campaign[l.index].icon, 'face'), note: l => { const n = D.campaign[l.index].who.length; return `${n} rival${n > 1 ? 's' : ''} · ${E.deck(n + 1).length} treasures · ${D.rounds[n + 1] > 1 ? 'two rounds' : 'one round'}`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    return t.screen([
      t.library('back'), t.box([t.art('cover', [], 'cover'), t.title('Treasures **of Time**', 'logo')], 'scene'), t.text('Outbid your rivals for the treasures of four eras.', 'tagline'),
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
    const x = (era, p, o) => t.chit(p, Object.assign({ c: D.eras[era].colour, ink: '#fff', kids: t.text(D.eras[era].pictures[p - 1], 'how-pic') }, o)), coin = (v, o) => t.chit(v, Object.assign({ c: '#f6e3b4' }, o));
    return t.howTo({ goal: 'Buy the most valuable collection.', steps: [
      { pic: [x('egypt', 9), t.bunch([t.chit('5', { shape: 'pill' }), t.chit('8', { shape: 'pill' }), t.chit('9!', { shape: 'pill', ring: true })], 'anyone, any time')], title: 'Bid for a treasure', text: 'The highest bid wins it, once everybody else has passed.' },
      { pic: [coin(6), '+', coin(3), '→', x('egypt', 9)], title: 'Pay with bid cards', text: 'One or two of them. You get no change.' },
      { pic: [t.chit('12!', { shape: 'pill', ring: true }), '→', t.bunch([coin(8, { off: true })], 'gone')], title: 'Or only pretend', text: 'Bid more than you have, to drive up the price. If nobody tops it, you lose your highest card.' },
      { pic: [x('greece', 12), x('greece', 7), x('greece', 3, { off: true })], title: 'Two of each era count', text: 'Your best two. Any others of that era are worth nothing.' },
      n === 2 ? { pic: Object.keys(D.eras).map(e => x(e, 8)), title: 'Every era counts', text: 'With two players: one round, and all four eras.' }
        : { pic: Object.keys(D.eras).map((e, i) => x(e, [9, 8, 11, 2][i], { off: i === 3 })), title: 'Drop your lowest era', text: 'Three eras score, after two rounds of auctions. The highest total wins.' },
      { pic: [t.chit('★', { c: '#ffd45e', note: 'Wild' }), '=', x('viking', n ? D.highest[n] : 12)], title: 'The wild card', text: 'Worth as much as the highest treasure. Its buyer chooses the era.' },
    ], more: `- **The auction**: the big treasure is up, the small one comes next. Anyone can bid at any time, higher than the last bid, up to ${D.max}. When everybody else has passed, it is yours. Whoever passed may still bid until then.
- **Pay** with one or two of your bid cards. You get no change.
- **Cannot pay, or do not want to?** You may bid more than you have, to drive up the price. If nobody bids more, you lose your highest bid card, and the treasure is auctioned again.
- **Between auctions** everybody draws a bid card. You may keep ${D.limit}. Cards you spent come back when your deck runs out.
- **The wild card** is worth as much as the highest treasure in the game${n ? ` (${D.highest[n]})` : ''}. Whoever buys it chooses its era.
- **Two rounds**: each sells half of the treasures. You start each round with all your bid cards again, so spend them.
- **Score**: your two best treasures of each era count. Your lowest era is dropped.
- **A tie** goes to whoever has more of the highest treasures.
- **Two players**: one round, and all four eras count.` });
  }
  const sheets = { how: t => ({ kids: [how(t, t.view && t.view.seats), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the auction', { look: 'go', close: true })]);
  function cover() {
    const card = (x, y, r, e, n) => { const E0 = D.eras[e]; return `<g transform="translate(${x} ${y}) rotate(${r}) scale(.72)"><rect x="-52" y="-72" width="104" height="144" rx="12" fill="${E0.colour}" stroke="#2a1608" stroke-width="5"/><rect x="-42" y="-34" width="84" height="74" rx="8" fill="#fff3d6"/><text y="24" font-size="56" text-anchor="middle">${E0.pictures[n - 1]}</text><text x="-32" y="-44" font-size="26" font-weight="900" fill="#fff" text-anchor="middle">${n}</text><g transform="translate(16 -68) scale(.28)">${TreasuresPieces.sign(e).replace(/<\/?svg[^>]*>/g, '')}</g></g>`; };
    return `<svg viewBox="0 0 640 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 252H640V330H0Z" fill="#4a2a12"/><path d="M0 252H640V262H0Z" fill="#7a4a20"/>${card(162, 172, -11, 'egypt', 12)}${card(267, 160, -4, 'greece', 12)}${card(373, 160, 4, 'viking', 12)}${card(478, 172, 11, 'modern', 12)}</svg>`;
  }

  return {
    versus: { now: true, start: t => { const c = choices(t); return { players: seats(Object.assign({}, c, { people: 1 })) }; } }, who: { bot: true, here: true, online: true, was: t => ((t.keep('choices', {}) || {}).people > 1 ? 'here' : 'bot') },          // (Play online: friends take the computer's places)
    css: (house ? house.css : '') + (typeof TreasuresTheme === 'string' ? TreasuresTheme : ''), art: { sign: TreasuresPieces.sign, cover }, screen, front, sheets, menu, cover: () => false,
    rivals: { art: (t, who) => t.box((D.people[who.name] || D.campaign[who.index]).icon, 'icon'), look: 'about' },          // (a rival's picture, beside their name and on the card about them)
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    vars: Object.assign({ page: 'home' }, house ? house.vars : {}), after: (t, m, before) => house.fx(t, before), fresh: (t, before) => house.fx(t, before),
    errors: text => text[0].toUpperCase() + text.slice(1) + '.',
    won(t) { const v = t.view; if (v.phase !== 'over') return null; const W = E.places(v).filter(x => x.place === 1).map(x => x.who); return { key: 'over', lost: !W.some(i => t.mine.includes(i)), words: D.campaign[v.camp] && W.length === 1 && W[0] === 0 ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : W.length > 1 ? 'A shared win!' : says(t.names[W[0]], 'win!', 'wins!'), note: 'The finest collection of all time' }; },
    settings: ['sound'],
    resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'choices', note: 'The players and the level of a custom game', keys: ['look-choices'] }],
  };
})();

;
/* ==== games/treasures-of-time/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones: NOTES.md.
(() => {
  const A = TL.achievements;
  A.define('treasures-of-time', A.ladder([['garage', 'Pixel'], ['pair', 'Homer and Freya'], ['full-house', 'the full house'], ['royals', 'Cleo and Ramses'], ['curator', 'The Curator']],
    { last: { id: 'hard', title: 'The finest collection', text: 'Beat The Curator, in the campaign or a custom game.', when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'crowns', tier: 'platinum', title: 'Three crowns', text: 'Own the highest treasure of three different eras, in a game against the computer.', when: (s, x) => A.against(x) && TreasureRules.ERAS.filter(e => s.won[x.seat].includes(e + '-' + TreasureRules.top(s))).length >= 3 },
    { id: 'wild', tier: 'platinum', title: 'Wild at heart', text: `Win on ${TL.rivals.orHarder('skilled')} with the wild treasure in your collection.`, end: true, when: (s, x) => x.over && s.won[x.seat].includes('wild') && A.beat('skilled', x) },
  ]));
})();

;
/* ==== games/treasures-of-time/game.js ==== */
/* =====================================================================
   Treasures of Time on the engine (TL.defineGame). The rules are rules.js, the computer collectors bots.js, the screens table.js and theme.js.
   Everybody bids at the same moment (atOnce): people at one iPad each have their own part of it (the engine's split screen).
   ===================================================================== */
const TreasuresGame = (() => {
  const D = GAME_DATA, E = TreasureRules, H = E.H, P = TreasuresPieces, copy = x => JSON.parse(JSON.stringify(x));
  const doing = s => (s.phase === 'over' ? [] : s.phase === 'recess' ? s.ready.map((r, i) => (r ? -1 : i)).filter(i => i >= 0) : s.house.step === 'hold' ? [s.wild.seat] : H.waiting(s));
  return TL.defineGame({
    id: 'treasures-of-time', version: 1, title: D.title, tagline: 'Outbid your rivals for the treasures of four eras.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players[0], max: D.players[1] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'wood', reload: 'table', atOnce: true, undoRow: false,
    table: TreasuresTable,
    help: 'Bid on the treasure that is up. Anyone can bid at any time, until everybody else has passed.\n\nPay with one or two of your bid cards. Your two best treasures of each era count, and your lowest era is dropped.',
    setup: o => E.setup(o),
    ...TL.campaign.ladder(D.campaign, s => E.places(s).filter(x => x.place === 1).map(x => x.who)),
    moves: Object.assign({}, H.moves, { assign: { anytime: true, run: (s, m, c) => E.assign(s, m.era, c.seat) }, ready: { anytime: true, run: (s, m, c) => E.ready(s, c.seat) } }),
    legalMoves: (s, seat) => (s.phase === 'over' ? [] : s.phase === 'recess' ? (s.ready[seat] ? [] : [{ move: 'ready', ui: { tap: 'ready' } }]) : s.house.step === 'hold' ? (s.wild.seat === seat ? E.ERAS.map(era => ({ move: 'assign', args: { era }, ui: { tap: 'era-' + era } })) : []) : H.legal(s, seat)),
    active: doing,
    viewFor(s, seat) { const v = H.view(copy(s), seat); v.later = v.later.map(() => 0); return v; },
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: E.places(s).filter(x => x.place === 1).map(x => x.who) } : null),
    resultText: (s, names) => ({ title: E.places(s).filter(x => x.place === 1).map(x => names[x.who]).join(' and ') + ' won', lines: E.places(s).map(x => `${names[x.who]}: ${E.score(s, x.who).total}`) }),
    ...TreasureBots.Rivals.game, bots: TreasureBots.Rivals.bots(TreasureBots.choose),
    // a new lot can be looked at before anybody bids on it
    botWait: s => (s.phase !== 'sale' ? 500 : s.house.step === 'pay' ? 1300 : s.house.step === 'bid' && !s.auction.high && !s.auction.passed.length ? 2400 : 1000),
    score: (s, seat) => E.score(s, seat).total,
    undoStops: () => true,          // (a live auction)
    soundFor: (before, after, mv) => ({ assign: 'place', ready: 'shuffle' }[mv.move] || H.sounds(before, after, mv)),
    check(s) { const n = s.won.flat().length + s.later.length + s.house.lots.length + s.house.queue.length - (s.house.step === 'hold' ? 1 : 0); if (n > E.deck(s.seats).length) return 'too many treasures'; for (let i = 0; i < s.seats; i++) if (s.house.hands[i].length + s.house.decks[i].length + s.house.discards[i].length !== D.bids.length) return 'a bid card is lost'; return null; },
  });
})();

;
