/* ==== games/flip-wizard/data.js ==== */
/* =====================================================================
   Flip Wizard: the numbers of its rules, from the rulebook ("Flip Wizard Rulebook", Google Drive). Change a number only here.
   ===================================================================== */
const GAME_DATA = {
  title: 'Flip Wizard',
  symbols: {
    sword: { name: 'Swords', one: 'Sword', colour: '#c9d6e8', dark: '#3b5f94', cards: 11, doubles: 2 },
    fireball: { name: 'Fireballs', one: 'Fireball', colour: '#ff9a3c', dark: '#a5331c', cards: 11, doubles: 2 },
    shield: { name: 'Shields', one: 'Shield', colour: '#ffd45e', dark: '#7a5a14', cards: 7, doubles: 1 },
    force: { name: 'Force fields', one: 'Force field', colour: '#7de8f0', dark: '#1c6f7d', cards: 7, doubles: 1 },
  },
  // an arrow (the variant 'arrows', with the symbols in a set order): the way you go from one row or column to the next, never back
  arrows: { right: { name: 'right', by: 'column', turn: 0 }, down: { name: 'down', by: 'row', turn: 90 }, left: { name: 'left', by: 'column', turn: 180 }, up: { name: 'up', by: 'row', turn: 270 } },
  grid: 5,
  health: 42,          // "equal to the number of cards per player"
  secs: [30, 60, 90], normalSecs: 60,
  damage: { sword: 1, fireball: 1, shield: 1 }, heal: 2,          // for each one that is left over
  // The campaign (Patrick, December 31, 2026): five wizards, one after another; beat one outright to meet the next.
  // An id never changes: it is in people's progress. level: which of the library's five it is (engine/modules/rivals.js: their names
  // stand there); ai: how well it plays, in a custom game too: how much of the grid it remembers (knows) and how much of it wrongly (wrong).
  // grid: so many rows and columns; secs: to memorise them; health: what both start with, so that a small grid is a short game and the last one is not a long one
  campaign: [
    { id: 'apprentice', name: 'Fizzle', what: 'Forgets nearly everything', level: 'casual', grid: 3, secs: 30, health: 10, ai: { knows: .3, wrong: .15 },
      says: { score: ['It worked! What did I do?', 'Ha! Wait, which spell was that?'], lose: ['Ow! I forgot to duck.', 'Where did I put my shield?'], yours: 'Good one! Show me again?', win: 'I won? I must write this down.', beaten: 'You won! I already forgot how.' } },
    { id: 'student', name: 'Wanda', what: 'Studied last night', level: 'capable', grid: 4, secs: 45, health: 20, ai: { knows: .5, wrong: .08 },
      says: { score: ['Just like page forty!', 'I studied this one.'], lose: ['That wasn’t in the book!', 'Ouch. I skipped that chapter.'], yours: 'I’m taking notes.', win: 'Top of the class!', beaten: 'Back to the library for me.' } },
    { id: 'duellist', name: 'Merrick', what: 'Never backs down', level: 'skilled', grid: 5, secs: 60, health: 42, ai: { knows: .42, wrong: .08 },
      says: { score: ['Have at you!', 'Stand your ground!'], lose: ['Only a scratch.', 'Is that all?'], yours: 'Well struck.', win: 'A good duel. Again?', beaten: 'I yield. This once.' } },
    { id: 'sage', name: 'Orla', what: 'Remembers most of it', level: 'expert', grid: 5, secs: 60, health: 36, ai: { knows: .47, wrong: .06 },
      says: { score: ['I remember that one well.', 'As it was written.'], lose: ['Hm. That one slipped my mind.', 'I had almost remembered.'], yours: 'You were paying attention.', win: 'My memory serves me well.', beaten: 'I will remember this day.' } },
    { id: 'archmage', name: 'The Archmage', what: 'Hardly forgets a card', level: 'master', grid: 5, secs: 60, health: 25, ai: { knows: .7, wrong: .03 },
      says: { score: ['Child’s play.', 'The old magic holds.'], lose: ['Impressive.', 'You surprise me.'], yours: 'A fair spell.', win: 'Study harder, young one.', beaten: 'The hat may be yours one day.' } },
  ],
  // what the wizards say (`says` above; drafts of January 1, 2027, for Patrick to change): after a battle that one of them won by this much health, or lost by this much
  talk: { won: 2, lost: 3 },
  beginner: { cards: 10, wrong: .04 },          // somebody's first games, for `node tools/balance.js flip-wizard --climb`: ten cards of any grid stay in their head
  // the three levels there were until January 1, 2027, in people's saves: each became the one about as strong
  oldLevels: { easy: 'skilled', medium: 'expert' },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;

;
/* ==== games/flip-wizard/rules.js ==== */
/* =====================================================================
   Flip Wizard: the rules. No page here, and no clock: the screen says when the time is up (the move `time`).
   A card is 'sword', 'sword2' (a double) and so on, with a copy: 'sword#3'. A place in the grid is 0 to 24, row by row.
   The state: { rng, seats: 2, cfg: { secs, handicap: [less health, by seat], keep, arrows (the variant: the rulebook's way, four symbols in a set order, each with an arrow); in the campaign grid and health too }, camp (which level of the campaign, only in one), bots: [seat is the computer's], hp, round, ready: [bool, bool],
     phase: 'ready' | 'memorise' | 'flip' | 'battle' | 'over', grid: [25 cards, by seat], up: [{ place: true }], line: [how far this symbol has gone, by seat], done: [bool],
     wrong: [the place of the wrong card, still showing, or null], type: [the symbol each is matching, or null], shut: [[symbols each has left], by seat],
     with the variant 'arrows': pairs: [{ symbol, arrow } ×4] (empty without it), k: which pair, mind: [25 chances, by seat], report, out }
   ===================================================================== */
const FlipRules = (() => {
  const D = GAME_DATA, size = s => s.cfg.grid || D.grid, health = s => s.cfg.health || D.health, SYMBOLS = Object.keys(D.symbols), ARROWS = Object.keys(D.arrows);
  const deck = SYMBOLS.flatMap(k => Array.from({ length: D.symbols[k].cards }, (_, i) => `${k}#${i + 1}`).concat(Array.from({ length: D.symbols[k].doubles }, (_, i) => `${k}2#${i + 1}`)));
  const symbolOf = card => card.split('#')[0].replace('2', ''), worth = card => (card.split('#')[0].endsWith('2') ? 2 : 1);
  const arrows = s => s.cfg.arrows !== false;          // (a game begun before December 31, 2026 does not say: it was played with them)
  const ordered = s => s.pairs.length > 0;          // (a round begun on December 31, 2026, when the symbols came in order without arrows, is finished that way)
  const clean = (o = {}) => ({ arrows: o.arrows === true, secs: D.secs.includes(o.secs) ? o.secs : D.normalSecs, keep: o.keep !== false, handicap: [0, 1].map(i => Math.max(0, Math.min(D.health - 1, ((o.handicap || [])[i] | 0)))) });
  // how far along an arrow's way a place lies: 0 to 4 (N: the size of the grid)
  const lineOf = (i, arrow, N = D.grid) => ({ right: i % N, left: N - 1 - i % N, down: Math.floor(i / N), up: N - 1 - Math.floor(i / N) })[arrow];
  const both = v => [v(0), v(1)];
  function setup(o) {
    const camp = TL.campaign.at(D.campaign, o.level), L = D.campaign[camp], cfg = L ? { arrows: clean(o.options).arrows, secs: L.secs, keep: false, handicap: [0, 0], grid: L.grid, health: L.health } : clean(o.options);
    return Object.assign({ rng: o.seed, seats: 2, cfg, bots: both(i => !!(o.players && o.players[i] && o.players[i].kind === 'bot')), hp: both(i => health({ cfg }) - cfg.handicap[i]), round: 0, ready: [false, false], phase: 'ready', grid: [[], []], up: [{}, {}], line: [0, 0], done: [false, false], wrong: [null, null], pairs: [], k: 0, mind: [[], []], report: null }, L ? { camp } : {});
  }
  function deal(s) {
    const r = TL.random(s), N = size(s); s.round++; s.phase = 'memorise'; s.ready = [false, false]; s.report = null; s.up = [{}, {}]; s.wrong = [null, null]; s.k = 0; s.line = [0, 0]; s.done = [false, false];
    s.grid = both(() => r.shuffle(deck.slice()).slice(0, N * N)); s.mind = both(() => Array.from({ length: N * N }, () => Math.round(r.next() * 1000) / 1000));
    s.type = [null, null]; s.shut = [[], []]; s.pairs = [];
    if (arrows(s)) { const symbols = r.shuffle(SYMBOLS.slice()), ways = r.shuffle(ARROWS.slice()); s.pairs = symbols.map((symbol, i) => ({ symbol, arrow: ways[i] })); }
  }
  const flipping = s => { s.phase = 'flip'; s.ready = [false, false]; };
  // ready for the cards, done memorising, or ready for the next round: when both are, it goes on
  function ready(s, seat) {
    if (!['ready', 'memorise', 'battle'].includes(s.phase)) return 'not now'; if (s.ready[seat]) return 'waiting for the other wizard';
    s.ready[seat] = true; if (!s.ready.every(Boolean)) return;
    if (s.phase === 'memorise') flipping(s); else deal(s);
  }
  const time = s => { if (s.phase !== 'memorise') return 'not now'; flipping(s); };
  function flip(s, i, seat) {
    if (s.phase !== 'flip' || !(i >= 0 && i < size(s) ** 2)) return 'not now'; if (s.done[seat]) return 'you are done with this symbol'; if (s.up[seat][i]) return 'that card is up';
    if (!ordered(s)) return match(s, i, seat);
    const { symbol, arrow } = s.pairs[s.k], line = arrow ? lineOf(i, arrow, size(s)) : 0; if (line < s.line[seat]) return 'you cannot go back';
    s.wrong[seat] = null; s.line[seat] = line; const card = s.grid[seat][i];
    if (symbolOf(card) === symbol) { s.up[seat][i] = true; return { right: true }; }
    s.wrong[seat] = i; s.done[seat] = true; next(s); return { right: false };
  }
  // the first card says which symbol to match. Another one counts too, and is the one to match from then on; the symbol you left is over, and a card of one that is over ends your round
  function match(s, i, seat) {
    const now = symbolOf(s.grid[seat][i]), was = s.type[seat];
    if (was && now !== was) s.shut[seat].push(was);
    if (s.shut[seat].includes(now)) { s.wrong[seat] = i; done(s, seat); return { right: false }; }
    s.type[seat] = now; s.up[seat][i] = true; if (Object.keys(s.up[seat]).length === size(s) ** 2) done(s, seat); return { right: true };
  }
  function done(s, seat) { if (s.phase !== 'flip' || s.done[seat]) return 'not now'; s.done[seat] = true; next(s); }
  function next(s) { if (!s.done.every(Boolean)) return; if (!ordered(s)) return battle(s); s.k++; s.done = [false, false]; s.line = [0, 0]; if (s.k >= s.pairs.length) battle(s); }
  // what each wizard has turned up: { sword, fireball, shield, force }
  const spells = (s, seat) => { const n = Object.fromEntries(SYMBOLS.map(k => [k, 0])); for (const i of Object.keys(s.up[seat])) { const c = s.grid[seat][i]; n[symbolOf(c)] += worth(c); } return n; };
  function battle(s) {
    const had = both(i => spells(s, i)), lines = [];
    for (const seat of [0, 1]) for (const [hit, stop] of [['sword', 'shield'], ['fireball', 'force']]) {
      const foe = 1 - seat, a = had[seat][hit], b = had[foe][stop], x = { seat, hit, stop, a, b, hurt: null, n: 0 };
      if (a > b) Object.assign(x, { hurt: foe, n: (a - b) * D.damage[hit] }); else if (b > a) Object.assign(x, stop === 'shield' ? { hurt: seat, n: (b - a) * D.damage.shield } : { heals: foe, n: (b - a) * D.heal });
      lines.push(x);
    }
    const change = [0, 0]; for (const x of lines) { if (x.hurt !== null) change[x.hurt] -= x.n; else if (x.heals !== undefined) change[x.heals] += x.n; }
    s.hp = s.hp.map((h, i) => h + change[i]); s.report = { had, lines, change }; s.phase = s.hp.some(h => h <= 0) ? 'over' : 'battle'; s.ready = [false, false];
  }
  const winner = s => (s.phase !== 'over' || s.hp.every(h => h <= 0) ? -1 : s.hp[0] > 0 ? 0 : 1);
  // the handicap of the next game: one less health for each game won in a row, and none once you lose
  const nextHandicap = s => { const w = winner(s); return !s.cfg.keep || w < 0 ? [0, 0] : both(i => (i === w ? s.cfg.handicap[i] + 1 : 0)); };
  // what a computer wizard thinks lies where: { place: symbol }. m: how well it plays (data.js): the share of the grid it knows, or so many cards of any grid (a person's memory)
  function belief(s, seat, m) {
    const out = {}, knows = m.cards ? Math.min(.95, m.cards / size(s) ** 2) : m.knows;
    s.mind[seat].forEach((r, i) => { if (r < knows) out[i] = symbolOf(s.grid[seat][i]); else if (r > 1 - m.wrong) out[i] = SYMBOLS[Math.floor(r * 1000) % SYMBOLS.length]; });
    return out;
  }
  // what one seat may see: no card that lies face down (a computer sees its own: what it makes of them is belief())
  function viewFor(s, seat) {
    const v = JSON.parse(JSON.stringify(s)); if (seat < 0) return v; if (s.phase === 'memorise') v.pairs = [];          // (the pairs are turned up when the cards are down)
    for (const i of [0, 1]) if (!(s.bots[seat] && i === seat)) { v.mind[i] = []; v.grid[i] = s.grid[i].map((c, p) => (s.up[i][p] || s.wrong[i] === p || (i === seat && s.phase === 'memorise' && !s.ready[i]) || s.phase === 'over' || s.phase === 'battle' ? c : null)); }
    return v;
  }
  return { SYMBOLS, ARROWS, deck, symbolOf, worth, clean, lineOf, setup, ready, time, flip, done, spells, winner, nextHandicap, belief, viewFor, size, health, arrows, ordered };
})();

;
/* ==== games/flip-wizard/bots.js ==== */
/* Flip Wizard: the computer wizards. All five levels are one player (engine/modules/rivals.js), who remembers a part of their grid, and a little of it
   wrongly (data.js: the `ai` of each wizard, knows and wrong), and flips what it thinks is right, in any order; with the variant 'arrows' row by row the way the arrow points. */
const FlipBots = (() => {
  const E = FlipRules, D = GAME_DATA, Rivals = TL.rivals.make({ campaign: D.campaign, old: D.oldLevels, beginner: D.beginner,
    // what they react to: how a battle went for each of them, and the health everybody sees. Never a card that is face down
    points: (v, seat) => Math.max(0, v.hp[seat]), standing: (v, seat) => 1.5 * (v.hp[seat] - v.hp[1 - seat]) / E.health(v),
    moment: (a, b, seat) => { if (a.phase !== 'flip' || !b.report || !['battle', 'over'].includes(b.phase)) return null; const c = b.report.change, d = c[seat] - c[1 - seat]; return d >= D.talk.won ? 'score' : -d >= D.talk.lost ? 'lose' : null; },
    // the bars: how many of the 25 cards of a full grid it remembers, and how seldom it remembers one wrongly
    skills: [{ name: 'Memory', of: (d, L) => d.knows * (L.grid || D.grid) ** 2 / D.grid ** 2 }, { name: 'Accuracy', of: d => 1 - 4 * d.wrong }] });
  const jump = (v, seat, i) => (v.mind[seat][i] * 997) % 1;          // (here and there, as cards come to mind)
  function choose(v, dials, moves, random, ctx, seat) {
    const say = m => moves.find(x => x.move === m); if (v.phase !== 'flip') return say('ready') || moves[0];
    const mind = E.belief(v, seat, dials), N = E.size(v), can = new Set(moves.filter(m => m.move === 'flip').map(m => m.args.i)), known = k => Object.keys(mind).map(Number).filter(i => mind[i] === k && can.has(i));
    // without the arrows: all it knows of the symbol it is matching, then the one it knows most of that is not over yet
    const open = () => E.SYMBOLS.filter(k => !v.shut[seat].includes(k) && known(k).length).sort((a, b) => (b === v.type[seat]) - (a === v.type[seat]) || known(b).length - known(a).length)[0];
    const { symbol, arrow } = E.ordered(v) ? v.pairs[v.k] : { symbol: open() };
    const next = known(symbol).sort((a, b) => (arrow ? E.lineOf(a, arrow, N) - E.lineOf(b, arrow, N) || a - b : jump(v, seat, a) - jump(v, seat, b)))[0];
    return next === undefined ? say('done') : { move: 'flip', args: { i: next } };
  }
  return { Rivals, choose };
})();

;
/* ==== games/flip-wizard/pieces.js ==== */
/* =====================================================================
   Flip Wizard: the physical pieces and the table (spec/tabletop-simulator.md): two decks of 42 wizard cards, the two randomizer decks, and the
   drawings of the four symbols, which the screen uses too.
   ===================================================================== */
const FlipWizardPieces = (() => {
  const D = GAME_DATA, P = TL.parts, K = '#1a1330', S = `stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
  const DRAW = {
    sword: `<path d="M50 6L60 20V60H40V20Z" fill="#eef4ff" ${S}/><path d="M50 12V60" stroke="#9db3d1" stroke-width="4"/><path d="M26 60H74V69H26Z" fill="#f2b63c" ${S}/><path d="M45 69H55V86H45Z" fill="#8a4a2c" ${S}/><circle cx="50" cy="90" r="6" fill="#f2b63c" ${S}/>`,
    fireball: `<path d="M50 94C22 94 12 72 20 54C24 44 32 40 32 26C42 30 46 38 47 46C52 34 50 18 44 6C66 14 84 40 82 64C80 82 68 94 50 94Z" fill="#ff5a2c" ${S}/><path d="M50 88C36 88 31 76 36 66C40 60 45 58 46 50C56 56 66 64 64 76C62 84 57 88 50 88Z" fill="#ffd45e"/>`,
    shield: `<path d="M50 8C62 16 74 19 86 19C88 56 76 82 50 94C24 82 12 56 14 19C26 19 38 16 50 8Z" fill="#ffcb47" ${S}/><path d="M50 20V82C31 72 23 53 23 28C33 28 42 25 50 20Z" fill="#e8942e"/><path d="M50 38L55 49 67 50 58 58 61 70 50 63 39 70 42 58 33 50 45 49Z" fill="#fff" ${S} stroke-width="3"/>`,
    force: `<circle cx="50" cy="50" r="42" fill="#36b7c8" ${S}/><circle cx="50" cy="50" r="29" fill="#8ff0f5" stroke="#fff" stroke-width="3" stroke-dasharray="9 7"/><circle cx="50" cy="50" r="14" fill="#fff"/><path d="M22 36Q28 22 42 16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  };
  const arrow = turn => `<g transform="rotate(${turn} 50 50)"><path d="M10 38H52V16L92 50 52 84V62H10Z" fill="#fff" ${S}/></g>`;
  // a symbol, or two of them for a double
  const symbol = (id, two) => `<svg viewBox="0 0 100 100" aria-hidden="true">${two ? `<g transform="translate(-4 -2) scale(.66)">${DRAW[id]}</g><g transform="translate(38 36) scale(.66)">${DRAW[id]}</g>` : DRAW[id]}</svg>`;
  const pointer = id => `<svg viewBox="0 0 100 100" aria-hidden="true">${arrow(D.arrows[id].turn)}</svg>`;
  const image = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  const cards = deck => Object.entries(D.symbols).flatMap(([id, x]) => [1, 2].map(n => ({ id: `${deck}-${id}${n === 2 ? '2' : ''}`, name: (n === 2 ? 'Double ' + x.one.toLowerCase() : x.one), count: n === 2 ? x.doubles : x.cards, title: n === 2 ? 'Double' : ' ', image: image(symbol(id, n === 2)), band: x.dark })));
  const all = P.combine(
    ...[['black', '#241a3f', '#f7f2e4'], ['white', '#f7f2e4', '#241a3f']].flatMap(([id, fill, ink]) => [
      P.make('card', { id: 'wizard-' + id, name: id[0].toUpperCase() + id.slice(1) + ' wizard card', deck: id, back: 'back-' + id, look: 'rules', fill, ink, variants: cards(id) }),
      P.back('back-' + id, { look: 'framed', title: 'Flip Wizard', fill, accent: '#8f6cf0' })]),
    P.make('card', { id: 'symbol', name: 'Randomizer: symbol', deck: 'symbols', back: 'back-random', look: 'rules', fill: '#f7f2e4', variants: Object.entries(D.symbols).map(([id, x]) => ({ id: 'random-' + id, name: x.name, title: x.name, image: image(symbol(id)), band: x.dark })) }),
    P.make('card', { id: 'arrow', name: 'Randomizer: arrow', deck: 'arrows', back: 'back-random', look: 'rules', fill: '#4a3390', variants: Object.keys(D.arrows).map(id => ({ id: 'random-' + id, name: 'Arrow ' + id, title: ' ', image: image(pointer(id)), band: '#4a3390' })) }),
    P.back('back-random', { look: 'framed', title: 'Flip Wizard', fill: '#4a3390', accent: '#ffd45e' }),
    P.make('token', { id: 'health', name: 'Health', look: 'chip', variants: [{ id: 'health-1', name: '1 health', count: 24, icon: 'heart', label: '1', fill: '#d94b5e' }, { id: 'health-10', name: '10 health', count: 10, icon: 'heart', label: '10', fill: '#8d2540' }] }),
  );
  const layout = {
    table: [1000, 900],
    zones: {
      symbols: { kind: 'pile', at: [-60, 0], label: 'Symbols' }, arrows: { kind: 'pile', at: [60, 0], label: 'Arrows' }, hearts: { kind: 'tray', at: [380, 0], label: 'Health' },
      grid: { kind: 'area', owner: 'seat', at: [0, -230], label: 'Your 5 by 5 grid' }, night: { kind: 'pile', at: [330, 220], label: 'Black deck' }, day: { kind: 'pile', at: [-330, -220], label: 'White deck' },
    },
    setup: [{ deck: 'black', zone: 'night', shuffle: true }, { deck: 'white', zone: 'day', shuffle: true }, { deck: 'symbols', zone: 'symbols', shuffle: true }, { deck: 'arrows', zone: 'arrows', shuffle: true }, { component: 'health-1', zone: 'hearts' }, { component: 'health-10', zone: 'hearts' }],
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(all.components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components: all.components, faces: all.faces, layout, symbol, pointer };
})();

;
/* ==== games/flip-wizard/theme.js ==== */
/* Flip Wizard: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const FlipWizardTheme = String.raw`
.t-root { --gold: #ffd45e; --line: #8f6cf0; --ink: #1a1330; color: #f7f2ff; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; background: radial-gradient(ellipse 100% 60% at 50% 20%, #4a3390 0%, #261a52 50%, #120c28 100%); }
.t-title { font-family: "Iowan Old Style", Palatino, Georgia, serif; font-weight: 900; }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); }
.t-row { display: flex; align-items: center; gap: 8px; } .t-col { display: flex; flex-direction: column; } .t-choice { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.t-button { min-height: 54px; padding: 6px 20px; border-radius: 16px; font-size: 19px; font-weight: 800; color: #f7f2ff; background: #3a2a7a; border: 2px solid var(--line); display: inline-flex; align-items: center; justify-content: center; text-align: center; line-height: 1.15; }
.t-button:active { transform: translateY(2px); } .t-button:disabled { opacity: .55; } .t-button.go { background: linear-gradient(#ffe89a, #f7be3a); color: var(--ink); border-color: #fff0b8; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; }
.t-button.chip { min-height: 50px; padding: 0 16px; border-radius: 25px; font-size: 17px; } .t-button.chip.on { background: var(--gold); color: var(--ink); border-color: #fff0b8; }
/* the main menu */
.t-screen.front { padding-top: 0; justify-content: flex-start; gap: 10px; } .t-link.back { background: #1d1440; border-color: var(--line); }
.t-box.scene { position: relative; align-self: stretch; margin: 0 -10px; flex: 1 1 260px; min-height: 180px; overflow: hidden; } .t-art.cover { position: absolute; inset: 0; } .t-art.cover > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; bottom: 6px; text-align: center; font-size: clamp(44px, 10vw, 84px); line-height: 1; color: #fff; -webkit-text-stroke: 9px #150f2c; paint-order: stroke fill; } .t-title.logo b { color: var(--gold); }
.t-text.tagline { font-size: 19px; font-weight: 700; text-align: center; } .t-col.stack { width: min(680px, 94vw); gap: 8px; align-items: center; } .t-text.label { font-size: 15px; font-weight: 700; color: #cdbdf5; text-align: center; margin-top: 4px; }
.t-button.big { width: min(380px, 100%); min-height: 60px; font-size: 22px; } .t-row.two { width: min(380px, 100%); } .t-row.two .t-button { flex: 1; padding: 6px 8px; }
/* the campaign */ .t-button.big { flex-direction: column; } .t-button.t-level { font-size: 21px; background: #2c2058; } .t-button.t-level.next { border-color: var(--gold); background: #46338f; box-shadow: 0 0 0 3px #ffd45e44; }
/* the cards */
.t-box.near { flex: 1 1 0; min-height: 0; min-width: 0; align-self: stretch; display: flex; align-items: center; justify-content: center; } .t-grid.cards { display: grid; grid-template-columns: repeat(var(--n, 5), var(--w)); grid-auto-rows: var(--h); gap: var(--g); }
.t-card { width: var(--w); height: var(--h); border-radius: calc(var(--h) * .13); position: relative; } .t-card.can { cursor: pointer; }
.t-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; border-radius: calc(var(--h) * .13); display: flex; align-items: center; justify-content: center; border: 3px solid var(--c, #8f6cf0); overflow: hidden; }
.t-face.front { background: #fbf6e8; } .t-card.nite .front { background: #2b2150; } .t-face.back { background: repeating-linear-gradient(45deg, #2c2058 0 9px, #362869 9px 18px); border-color: #8f6cf0; } .t-card.day .back { background: repeating-linear-gradient(45deg, #f7f2e4 0 9px, #e8dfc6 9px 18px); border-color: #b9a76f; }
.s-star { font-size: calc(var(--h) * .34); color: #cdbdf5; } .t-card.day .s-star { color: #b08a2e; } .s-pic svg { display: block; width: calc(var(--h) * .74); height: calc(var(--h) * .74); } .s-two { position: absolute; right: 5%; top: 3%; font-weight: 900; font-size: calc(var(--h) * .2); color: var(--gold); } .t-card.day .s-two { color: #7a5a14; } .s-two:empty { display: none; }
.t-card.good { box-shadow: 0 0 0 3px var(--gold), 0 0 16px #ffd45e99; } .t-card.bad { box-shadow: 0 0 0 4px #ff5a4a; } .t-card.past { opacity: .35; } .t-card.spent { opacity: .38; } .t-card.small { --none: 0; border-radius: 5px; } .t-card.small .t-face { border-width: 1.5px; } .t-card.small.good { box-shadow: 0 0 0 1.5px var(--gold); }
/* the other wizard: their picture stands in their box, a touch opens the card about them */
:has(> :is(.t-howto, .t-menu)) { background: linear-gradient(#3a2a78, #1d1440); border-color: #8f7ae0; } .t-col.health.met { position: relative; padding-left: 62px; } .t-button.pic { position: absolute; left: 6px; top: 50%; transform: translateY(-50%); --face: 50px; min-height: 0; padding: 0; background: none; border: 0; } .t-button.pic:active { transform: translateY(-50%); } .t-sheet.about { border-radius: 22px; background: #2c2058; border: 2px solid var(--line); box-shadow: 0 12px 40px #000a; } .t-col.beside .t-col.health.met { padding-left: 48px; } .t-col.beside .t-button.pic { --face: 40px; left: 4px; min-width: 40px; } .t-choice.rivals { gap: 6px; } .t-choice.rivals .chip { flex-direction: column; min-height: 58px; padding: 0 12px; border-radius: 18px; } .t-choice.rivals .chip small { font-size: 13px; font-weight: 600; opacity: .85; }
/* around them */
.t-bar { width: 100%; display: flex; gap: 10px; align-items: stretch; flex: none; } .t-col.health { flex: 1; min-width: 0; background: #1d1440cc; border-radius: 14px; padding: 5px 12px 7px; gap: 4px; justify-content: center; border: 2px solid #8f6cf0; } .t-col.health.day { background: #f7f2e4; color: var(--ink); border-color: #d8c68c; }
.t-row.line { justify-content: space-between; } .t-text.who { font-size: 17px; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .t-count.hp { font-size: 24px; font-weight: 900; line-height: 1; } .t-gauge { height: 8px; border-radius: 5px; background: #0005; overflow: hidden; } .t-gauge i { display: block; height: 100%; transition: width .8s; }
.t-text.hurt { color: #ff7a68; font-weight: 900; } .t-text.up { color: #58d68c; font-weight: 900; } .t-col.day .t-text.hurt { color: #c02a1a; } .t-col.day .t-text.up { color: #14804a; } .t-text.even { color: #cdbdf5; font-weight: 700; }
.t-row.pairs { justify-content: center; flex: none; gap: 8px; } .t-col.beside .t-row.pairs { flex-wrap: wrap; } .t-col.pair { flex-direction: row; align-items: center; gap: 4px; background: #1d1440; border: 3px solid #5a45a8; border-radius: 14px; padding: 4px 8px; } .t-col.pair .t-art svg { display: block; width: 40px; height: 40px; } .t-col.pair .arr svg { width: 30px; height: 30px; }
.t-col.pair.now { border-color: var(--gold); background: #5a3fc0; transform: scale(1.1); margin: 0 5px; } .t-col.pair.gone { opacity: .35; }
.t-text.status { font-size: 18px; font-weight: 600; text-align: center; flex: none; min-height: 1.3em; } .t-text.oops { color: #ff9a8a; font-weight: 800; } .t-row.clock { width: min(560px, 100%); flex: none; } .t-row.clock .t-gauge { flex: 1; height: 16px; border-radius: 9px; } .t-gauge.time i { background: var(--gold); transition: none; } .t-text.secs { font-size: 28px; font-weight: 900; min-width: 44px; text-align: right; line-height: 1; } .t-row.clock.low .t-text.secs { color: #ff8a78; } .t-row.clock.low .t-gauge.time i { background: #ff6a55; } .t-row.clock.low .t-text.secs { animation: fw-low 1s ease-in-out infinite; } @keyframes fw-low { 50% { transform: scale(1.3); } }
.t-row.foot { flex: none; justify-content: center; gap: 20px; width: 100%; } .t-box.far { width: 190px; height: 150px; flex: none; display: flex; align-items: center; justify-content: center; } .t-button.main { min-width: min(260px, 60%); min-height: 60px; font-size: 21px; }
.t-row.across { flex: 1; align-self: stretch; min-height: 0; align-items: stretch; gap: 14px; } .t-col.beside { flex: 0 0 min(430px, 44%); min-width: 0; gap: 10px; align-items: center; justify-content: center; } .t-col.beside .t-bar { margin-bottom: auto; } .t-col.beside .t-box.far { margin: auto; } .t-col.beside > .t-button.main { margin-top: auto; } .t-col.beside .t-col.health { padding: 5px 8px 7px; } .t-col.beside .t-row.line { gap: 4px; } .t-col.beside .t-text.who { font-size: 15px; } .t-col.beside .t-count.hp { font-size: 21px; }
.t-col.middle { flex: 1; align-items: center; justify-content: center; gap: 16px; } .t-title.big { font-size: 34px; line-height: 1.05; text-align: center; }
.t-col.battle { flex: none; align-items: center; gap: 8px; } .t-col.clashes { gap: 5px; } .t-row.clash { background: #1d1440; border-radius: 12px; padding: 5px 10px; gap: 10px; font-size: 18px; } .t-row.side { gap: 4px; border-radius: 9px; padding: 2px 8px; background: #3a2a7a; } .t-row.side.day { background: #f7f2e4; color: var(--ink); } .t-text.n { font-weight: 900; font-size: 20px; min-width: 1.2em; text-align: right; } .t-art.sm svg { display: block; width: 28px; height: 28px; } .t-text.vs { font-size: 14px; color: #cdbdf5; } .t-row.clash > .t-text:last-child { min-width: 96px; text-align: right; }
.t-text.note { font-size: 16px; font-weight: 600; color: #e6dcff; } .t-row.ends { justify-content: center; }
@media (max-width: 560px) { .t-box.far { width: 120px; height: 110px; }  .t-col.pair { padding: 3px 5px; } .t-col.pair .t-art svg { width: 30px; height: 30px; } .t-col.pair .arr svg { width: 24px; height: 24px; } .t-text.status { font-size: 16px; } .t-row.clash { font-size: 16px; padding: 4px 6px; gap: 6px; } .t-text.who { font-size: 15px; } .t-count.hp { font-size: 20px; } .t-col.health { padding: 4px 7px 6px; } .t-row.foot { gap: 10px; } }
`;

;
/* ==== games/flip-wizard/table.js ==== */
/* =====================================================================
   Flip Wizard: its table, laid out from the engine's parts (engine/scene.js). One wizard's side fills the screen; two people at one iPad each have
   half of it, face to face (the engine's split screen draws this table twice). The minute runs on the screen (tick) and ends with the move `time`.
   Sizes and colours: theme.js. The symbols are drawn in pieces.js.
   ===================================================================== */
const FlipWizardTable = (() => {
  const D = GAME_DATA, E = FlipRules, P = FlipWizardPieces, Y = D.symbols, { Rivals } = FlipBots;
  const says = (n, you, they) => (n === 'You' ? 'You ' + you : n + ' ' + they), other = t => 1 - t.me, face = t => !!(t.view.cfg && t.mine.length > 1);
  const mark = (t, id, look, two) => t.art('symbol', [id, !!two], look);

  // when the cards have just turned down, the next symbol has just come up or the battle is just there, a tap meant for what was there before does nothing for a moment
  const step = v => [v.round, v.phase, v.k].join('-'), early = t => ['flip', 'battle'].includes(t.view.phase) && t.v.step !== step(t.view), EARLY = .6;

  // ---------------- the grid ----------------
  function card(t, i, seat, small) {
    const v = t.view, c = v.grid[seat][i], mine = !small && seat === t.me, study = v.phase === 'memorise' && mine, hid = study && t.v.hid[i], up = !!c && !hid, P0 = v.pairs[v.k], flip = v.phase === 'flip' && mine && !v.done[seat];
    const past = v.phase === 'flip' && mine && P0 && P0.arrow && !v.up[seat][i] && v.wrong[seat] !== i && E.lineOf(i, P0.arrow, E.size(v)) < v.line[seat], good = v.up[seat][i], bad = v.wrong[seat] === i;
    return t.card(null, Object.assign({ front: { pic: c ? mark(t, E.symbolOf(c), '', E.worth(c) === 2) : null, two: c && E.worth(c) === 2 ? '×2' : null }, back: { star: '✦' }, up, key: (small ? 's' : 'c') + seat + '-' + i, style: c ? { '--c': Y[E.symbolOf(c)].dark } : {}, look: [small ? 'small' : '', seat ? 'day' : 'nite', good ? 'good' : '', bad ? 'bad' : '', past ? 'past' : '', v.phase === 'battle' || v.phase === 'over' ? (good ? '' : 'spent') : ''].filter(Boolean).join(' '), label: up ? Y[E.symbolOf(c)].one : 'A card, face down' },
      study && !v.ready[seat] ? { quick: true, run: t => { t.v.hid = Object.assign({}, t.v.hid, { [i]: !t.v.hid[i] }); } } : flip && !early(t) ? { quick: true, tap: 'c-' + i, why: v.up[seat][i] || !P0 || !P0.arrow ? undefined : 'You cannot go back' } : {}));
  }
  const grid = (t, seat, small) => t.box(t.grid(Array.from({ length: E.size(t.view) ** 2 }, (_, i) => card(t, i, seat, small)), { look: 'cards', style: { '--n': E.size(t.view) } }), { look: small ? 'far' : 'near', key: (small ? 'far' : 'near') + v5(t), fit: { cols: E.size(t.view), lines: E.size(t.view), gap: small ? 3 : 7, tall: 1, wide: 1.25, max: small ? 40 : 170 } });
  const v5 = t => t.view.round;

  // ---------------- what stands around it ----------------
  function health(t, seat) {
    const v = t.view, h = v.hp[seat], d = v.report ? v.report.change[seat] : 0;
    return t.col([t.row([t.text(`**${t.names[seat]}**`, 'who'), d ? t.text((d > 0 ? '+' : '−') + Math.abs(d), d > 0 ? 'up' : 'hurt') : null, t.count(Math.max(h, h), { key: 'hp-' + seat, down: true, look: 'hp', step: 60 })], 'line'), t.gauge(h / E.health(v), { colour: h > E.health(v) / 2 ? '#5fd68a' : h > E.health(v) / 4 ? '#f2b63c' : '#ef5a4a' }), t.face(seat, 'pic')], { look: 'health' + (seat ? ' day' : ' nite') + (t.opponent(seat) ? ' met' : ''), key: 'health-' + seat });
  }
  // the four symbols: which one you are matching and which are over. With the variant 'arrows' in the order they come, and which way
  const symbols = t => { const v = t.view, me = t.me; return t.row(E.SYMBOLS.map(k => t.col([mark(t, k, 'sym')], { look: 'pair' + (v.type[me] === k && !v.done[me] ? ' now' : v.shut[me].includes(k) ? ' gone' : ''), key: 'sym-' + k, label: Y[k].name + (v.type[me] === k ? ', now' : v.shut[me].includes(k) ? ', over' : '') })), 'pairs'); };
  const pairs = t => { const v = t.view; return !E.ordered(v) ? symbols(t) : t.row(v.pairs.map((p, i) => t.col([mark(t, p.symbol, 'sym'), p.arrow ? t.art('pointer', [p.arrow], 'arr') : null], { look: 'pair' + (v.phase === 'flip' && i === v.k ? ' now' : i < v.k ? ' gone' : ''), key: 'pair-' + i, label: Y[p.symbol].name + (p.arrow ? `, going ${p.arrow}` : '') })), 'pairs'); };
  const left = t => Math.max(0, Math.ceil(t.view.cfg.secs - (t.v.clock || 0)));
  function status(t) {
    const v = t.view, foe = t.names[other(t)], p = v.pairs[v.k], a = p && p.arrow && D.arrows[p.arrow];
    if (v.phase === 'memorise') return v.ready[t.me] ? t.text(`Waiting for ${foe}…`, 'status') : t.text('**Memorise your cards.** Tap one to test yourself.', 'status');
    if (v.phase === 'flip' && !p) {
      const now = v.type[t.me], shut = v.shut[t.me], last = shut[shut.length - 1], low = k => Y[k].name.toLowerCase();
      if (v.done[t.me]) return t.text((v.wrong[t.me] !== null ? `${Y[E.symbolOf(v.grid[t.me][v.wrong[t.me]])].name} were over! ` : '') + `Waiting for ${foe}…`, 'status' + (v.wrong[t.me] !== null ? ' oops' : ''));
      return t.text(!now ? '**Flip any card.** Then match it.' : `${last ? Y[last].name + ' are over. ' : ''}${last ? 'Now' : 'Flip'} **${low(now)}**: all you remember.`, 'status');
    }
    if (v.phase === 'flip' && !v.done[t.me]) return t.text(`${v.wrong[t.me] !== null ? '**Wrong card!** Now' : 'Flip'} **${Y[p.symbol].name.toLowerCase()}**${a ? `, ${a.by} by ${a.by}, going **${a.name}**.` : ': all you remember.'}`, 'status');
    if (v.phase === 'flip') return t.text(v.wrong[t.me] !== null ? `Wrong card! Waiting for ${foe}…` : `Waiting for ${foe}…`, 'status' + (v.wrong[t.me] !== null ? ' oops' : ''));
    return null;
  }
  const clock = t => t.live(t => t.row([t.gauge(1 - (t.v.clock || 0) / t.view.cfg.secs, 'time'), t.text(String(left(t)), 'secs')], 'clock' + (left(t) <= 10 ? ' low' : '')), {});
  function action(t) {
    const v = t.view;
    if (v.phase === 'memorise') return t.button(v.ready[t.me] ? 'Waiting…' : 'I am ready', { look: 'go main', tap: 'ready', key: 'main', off: v.ready[t.me], confirm: left(t) > 5 ? 'Tap again to hide them' : undefined });
    return t.button(v.done[t.me] ? 'Waiting…' : E.ordered(v) ? 'Done with these' : 'I am done', { look: 'go main', confirm: E.ordered(v) ? undefined : 'Tap again to stop', tap: early(t) ? undefined : 'done', key: 'main', off: v.done[t.me] });
  }

  // ---------------- the battle ----------------
  function battle(t) {
    const v = t.view, R = v.report, over = v.phase === 'over', me = t.me, W = E.winner(v), n = i => t.names[i];
    const line = x => {
      const who = x.hurt !== null ? n(x.hurt) : x.heals !== undefined ? n(x.heals) : '', what = x.hurt !== null ? t.text(`${who} −${x.n}`, 'hurt') : x.heals !== undefined ? t.text(`${who} +${x.n}`, 'up') : t.text('blocked', 'even');
      return t.row([t.row([t.text(String(x.a), 'n'), mark(t, x.hit, 'sm')], 'side' + (x.seat ? ' day' : ' nite')), t.text('against', 'vs'), t.row([t.text(String(x.b), 'n'), mark(t, x.stop, 'sm')], 'side' + (x.seat ? ' nite' : ' day')), what], 'clash');
    };
    const L = D.campaign[v.camp], on = L && over && t.onward(D.campaign, v.camp, { won: W === 0, go: against }), title = !over ? `Round ${v.round}` : on && on.title ? on.title : W < 0 ? 'Both wizards lose' : says(n(W), 'win!', 'wins!');
    const next = E.nextHandicap(v), note = !over ? null : W < 0 ? (v.hp[0] === v.hp[1] ? null : `${n(v.hp[0] < v.hp[1] ? 0 : 1)} lost most.`) : !L && next[W] ? `Next game, ${n(W) === 'You' ? 'you start' : n(W) + ' starts'} with ${D.health - next[W]} health.` : null;
    return t.col([t.title(title, 'big'), t.col(R.lines.slice().sort((a, b) => (a.seat === me ? 0 : 1) - (b.seat === me ? 0 : 1)).map(line), 'clashes'), note ? t.text(note, 'note') : null,
      over ? t.row(on ? on.buttons : [t.button('Play again', { look: 'go', go: again(t) }), t.button('Main menu', { do: 'home' })], 'ends')
        : t.button(v.ready[me] ? `Waiting for ${n(1 - me)}…` : 'Next round', { look: 'go main', tap: early(t) ? undefined : 'ready', key: 'main', off: v.ready[me] })], { look: 'battle', key: 'battle' });
  }
  function screen(t) {
    const v = t.view, wide = t.W > t.H * 1.1, two = face(t), busy = v.phase === 'memorise' || v.phase === 'flip';
    const top = t.bar([t.menuButton('menu'), health(t, t.me), health(t, other(t))]);
    if (v.phase === 'ready') return t.screen([top, t.col([t.title('Ready?', 'big'), t.text(`You have ${v.cfg.secs} seconds to memorise ${E.size(v) ** 2} cards.`, 'status'), t.button(v.ready[t.me] ? `Waiting for ${t.names[other(t)]}…` : 'Deal the cards', { look: 'go main', tap: 'ready', off: v.ready[t.me] })], 'middle')], 'play');
    if (!busy) return t.screen(wide ? [t.row([grid(t, t.me), t.col([top, battle(t)], 'beside')], 'across')] : [top, two && t.H < 560 ? null : grid(t, t.me), battle(t)], 'play' + (wide ? ' wide' : ''));
    const info = [v.phase === 'flip' ? pairs(t) : null, v.phase === 'memorise' ? clock(t) : null, status(t), two ? null : grid(t, other(t), true), action(t)];
    return t.screen(wide ? [t.row([grid(t, t.me), t.col([top].concat(info), 'beside')], 'across')]
      : [top, v.phase === 'flip' ? pairs(t) : null, v.phase === 'memorise' ? clock(t) : null, status(t), grid(t, t.me), t.row([two ? null : grid(t, other(t), true), action(t)], 'foot')], 'play' + (wide ? ' wide' : ''));
  }

  // ---------------- the main menu ----------------
  function choices(t) { const k = t.keep('choices', {}) || {}; return Object.assign({ who: t.who === 'here' ? 'two' : 'one', level: Rivals.level(k.level) }, { secs: E.clean(k).secs, keep: E.clean(k).keep }); }
  const people = c => (c.who === 'two' ? [{ kind: 'human', name: 'Night' }, { kind: 'human', name: 'Day' }] : [{ kind: 'human', name: 'You' }, Rivals.start(c.level).players[1]]);
  const against = L => TL.campaign.start(L);
  const start = t => (t.view && D.campaign[t.view.camp] ? against(D.campaign[t.view.camp]) : custom(t));          // (the same game again: this wizard, or the custom game)
  const custom = t => { const c = choices(t); return { players: people(c), split: c.who === 'two', options: { secs: c.secs, keep: c.keep } }; };
  const again = t => ({ split: face(t), options: { secs: t.view.cfg.secs, keep: t.view.cfg.keep, handicap: E.nextHandicap(t.view) } });
  const HATS = [['#7fc97a', 0], ['#ef7fb0', 1], ['#e0713a', 2], ['#4fa3e0', 3], ['#8f5bf0', 4]];
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ start: l => against(D.campaign[l.index]),
      art: l => t.art('wizard', HATS[l.index]), note: l => { const L = D.campaign[l.index]; return `${L.grid * L.grid} cards · ${L.secs} seconds · ${L.health} health`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    return t.screen([
      t.library('back'), t.box([t.art('cover', [], 'cover'), t.title('Flip **Wizard**', 'logo')], 'scene'),
      t.text('Memorise your spells. Flip them fast. Outwit the other wizard.', 'tagline'),
      t.col(t.openers({ note: 'Two people, any level, online' }).concat(t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two')), 'stack'),
      t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  function setUp(t) {
    const c = choices(t), set = x => ({ run: () => t.save('choices', Object.assign({}, c, x)) });
    return t.paged([t.head('Custom game'), t.setUp({
      who: { kids: { bot: t.levelPick(c.level, level => set({ level }), { names: id => Rivals.names(id, 1)[0] }) }, note: { here: 'One on each side of the iPad' } },
      more: { now: [c.secs + ' seconds to memorise', 'Handicap ' + (c.keep ? 'on' : 'off')], asks: [
        { ask: 'Time to memorise', kids: t.pick(c.secs, D.secs.map(n => [n, n + ' seconds']), secs => set({ secs })) },
        { ask: 'Handicap', note: 'Whoever wins starts the next game with less health.', kids: t.pick(c.keep, [[true, 'On'], [false, 'Off']], keep => set({ keep }), { small: true }) },
      ] },
      play: custom(t),
    })], 'custom');
  }
  // a wizard of the campaign: a hat in their colour, and a beard that grows with what they know
  const wizard = (c, k) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#1a1330" stroke-width="4" stroke-linejoin="round">${k ? `<path d="M${30 - k} 56Q${26 - k} ${72 + k * 4} 50 ${74 + k * 5.5}Q${74 + k} ${72 + k * 4} ${70 + k} 56Z" fill="${['', '#8a4b2a', '#3a2a2a', '#b9b3c9', '#fff'][k]}"/>` : ''}<circle cx="50" cy="54" r="21" fill="${['#ffd9b0', '#c98a5a', '#f2c79a', '#8d5a3a', '#f0d2b8'][k]}"/><path d="M14 46Q50 60 86 46Q70 38 66 34L${56 + k * 2} 4L34 34Q30 38 14 46Z" fill="${c}"/></g><g fill="#1a1330"><circle cx="42" cy="58" r="3.4"/><circle cx="58" cy="58" r="3.4"/></g><path d="${k === 4 ? 'M35 51L46 55M65 51L54 55' : ''}M43 ${k ? 67 : 66}Q50 ${k === 4 ? 64 : 72} 57 ${k ? 67 : 66}" fill="none" stroke="#1a1330" stroke-width="3" stroke-linecap="round"/><path d="M50 22l2.500 6 6 2.500-6 2.500-2.500 6-2.500-6-6-2.500 6-2.500z" fill="#ffe27a"/></svg>`;

  // ---------------- the pop-ups ----------------
  const count = id => Y[id].cards + 2 * Y[id].doubles;
  function how(t, v, ways) {
    const s = (id, o) => t.chit('', Object.assign({ shape: 'tile', c: '#f7f2e4', kids: t.art('symbol', [id]) }, o)), back = () => t.chit('?', { shape: 'tile', c: '#4b378c', ink: '#cdbdf5' });
    return t.howTo({ goal: 'Take the other wizard\u2019s health down to nothing.', steps: [
      { pic: [s('sword'), s('shield'), s('fireball'), s('sword')], title: 'Memorise your cards', text: 'They lie face up until the time is over. Then they all turn face down.' },
      ways ? { pic: [s('sword', { ring: true }), '→', s('sword'), back(), s('sword')], title: 'Flip the symbol', text: 'Four symbols come up, one after another. Flip all you remember.' }
        : { pic: [s('sword'), back(), s('sword'), back()], title: 'Flip the same symbol', text: 'Your first card is the symbol to match. Flip all you remember.' },
      ways ? { pic: [t.art('pointer', [Object.keys(D.arrows)[0]]), '→', s('sword'), s('sword')], title: 'Follow the arrow', text: 'Finish one row or column before the next. You can never go back.' }
        : { pic: [s('sword', { off: true }), '→', s('fireball', { ring: true })], title: 'Change when you like', text: 'Flip another symbol and match that one. The one you left is over.' },
      ways ? { pic: [s('sword'), s('sword'), s('shield'), '✕'], title: 'A wrong card', text: 'It ends that symbol for you.' }
        : { pic: [s('fireball'), s('sword', { off: true }), '✕'], title: 'Don’t go back', text: 'A symbol that is over ends your round. You can also stop when you like.' },
      { pic: [s('sword'), '→', s('shield'), t.box(null, 't-gapx'), s('fireball'), '→', s('force')], title: 'The battle', text: 'Your swords hit their shields, fireballs hit force fields. Each one left over does 1 damage.' },
      { pic: [s('shield'), '→', t.bunch(['💔'], '1 damage'), s('force'), '→', t.bunch(['💙'], `+${D.heal} health`)], title: 'Left over', text: `Spare shields do 1 damage too. Each spare force field heals you ${D.heal}.` },
    ], more: `- **Memorise**: your ${v ? E.size(v) ** 2 : 25} cards lie face up until the time is over. Then they all turn face down.
${ways ? '- **Flip**: four symbols come up, one after another. Flip as many cards of each as you can remember. Both wizards flip at the same time.' : '- **Flip**: turn up any card. Its symbol is the one to match: flip as many of those as you can remember. Both wizards flip at the same time.\n- **Another symbol**: that card counts too, and now you match that one. The symbol you left is over.'}
${ways ? '- **The arrow**: each symbol has one. Finish one row or column before you go to the next one it points to. You can never go back.\n' : ''}${ways ? '- **A wrong card** ends that symbol for you. It turns face down again.' : '- **The end**: a card with a symbol that is over ends your round, and does not count. You can also stop when you like.'}
- **The battle**: your swords hit their shields, your fireballs hit their force fields. Each one left over does 1 damage. Shields left over do 1 damage too, and each force field left over gives ${D.heal} health back.
- **Doubles** count as two.
- **A new round**: shuffle everything and go again. You both start with ${v ? E.health(v) : D.health} health.
- **Each deck** has ${D.symbols.sword.cards + D.symbols.sword.doubles} sword cards, ${D.symbols.fireball.cards + D.symbols.fireball.doubles} fireballs, ${D.symbols.shield.cards + D.symbols.shield.doubles} shields and ${D.symbols.force.cards + D.symbols.force.doubles} force fields.` });
  }
  // (the card about the other wizard: the time stands still while you read it)
  const rival = (t, seat) => Object.assign({}, TL.scene.rivals.card(t, seat, { rivals: about }), { stops: true }), about = { art: (t, who) => t.art('wizard', HATS[who.index]), look: 'about' };
  const sheets = { rival, how: t => ({ stops: true, kids: [t.view && t.view.cfg ? how(t, t.view, E.arrows(t.view)) : how(t, null, t.variant('arrows')), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the game', { look: 'go', close: true })]);

  function cover() {
    const stars = Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 137) % 640}" cy="${(i * 71) % 210}" r="${1 + i % 3}" fill="#fff" opacity="${.4 + (i % 4) * .15}"/>`).join('');
    const at = (id, x, y, r, s, bg) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-14" y="-14" width="128" height="128" rx="16" fill="${bg}" stroke="#1a1330" stroke-width="5"/>${P.symbol(id).replace(/<\/?svg[^>]*>/g, '')}</g>`;
    return `<svg viewBox="0 0 640 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${stars}<path d="M0 330V262Q160 212 320 258T640 246V330Z" fill="#150f2c"/>${at('fireball', 96, 128, -14, .95, '#f7f2e4')}${at('sword', 214, 158, -4, .95, '#3a2a6b')}${at('shield', 330, 152, 5, .95, '#f7f2e4')}${at('force', 446, 118, 13, .95, '#3a2a6b')}</svg>`;
  }

  return {
    versus: { now: true, start: t => { const c = choices(t); return { players: people(Object.assign({}, c, { who: 'one' })), options: { secs: c.secs, keep: c.keep } }; } }, who: { bot: true, here: 'Face to face', online: true, was: t => ((t.keep('choices', {}) || {}).who === 'two' ? 'here' : 'bot') },          // (Play online: a friend is the other wizard)
    css: typeof FlipWizardTheme === 'string' ? FlipWizardTheme : '', art: { symbol: P.symbol, pointer: P.pointer, cover, wizard }, screen, front, sheets, menu, rivals: about,
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    vars: { page: 'home', hid: {}, clock: 0, round: 0, step: '', wait: 0 }, cover: () => false,
    // the minute: on every device; the one that drives the game ends it. How far it had run is kept, for a page that is opened again
    tick: { every: 200, all: true, run(t, secs) {
      const v = t.view; if (!v) return;
      if (early(t)) { t.v.wait += secs; if (t.v.wait >= EARLY) t.set({ step: step(v), wait: 0 }); return; }
      if (v.phase !== 'memorise') return;
      if (t.v.round !== v.round) { t.v.round = v.round; t.v.hid = {}; const k = t.keep('clock', null); t.v.clock = k && k.game === v.rng && k.round === v.round ? k.at : 0; }
      const was = left(t); t.v.clock += secs; if (left(t) < was && left(t) <= 5 && left(t) > 0 && t.me === t.mine[0]) t.sound('tick');          // (the last five seconds are heard, once for both halves of the screen)
      if (Math.floor(t.v.clock) !== t.v.kept) { t.v.kept = Math.floor(t.v.clock); t.save('clock', { game: v.rng, round: v.round, at: t.v.kept }); }
      if (t.v.clock >= v.cfg.secs && t.drives) t.play({ move: 'time', args: {} });
    } },
    fresh(t) { if (t.v.round !== t.view.round) { t.v.hid = {}; t.v.clock = 0; } },
    after(t, m) { if (m.move === 'flip') { const i = m.args.i, k = 'c' + t.me + '-' + i; if (t.view.wrong[t.me] === i) t.fx({ kind: 'no', of: k }); } },
    errors: text => text[0].toUpperCase() + text.slice(1) + '.',
    won(t) { const v = t.view, W = v.phase === 'over' ? E.winner(v) : -1; return v.phase !== 'over' ? null : { key: 'over', lost: W < 0 || !t.mine.includes(W), words: W < 0 ? 'Both lose' : D.campaign[v.camp] && W === 0 ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : says(t.names[W], 'win!', 'wins!'), note: 'The better memory wins' }; },
    settings: ['sound'],
    resets: [{ id: 'campaign', note: 'The wizards you beat' }, { id: 'game', keys: ['look-clock'] }, { id: 'choices', note: 'The opponent, the time and the handicap of a custom game', keys: ['look-choices'] }],
  };
})();

;
/* ==== games/flip-wizard/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones: NOTES.md.
(() => {
  const A = TL.achievements;
  A.define('flip-wizard', A.ladder([['apprentice', 'Fizzle'], ['student', 'Wanda'], ['duellist', 'Merrick'], ['sage', 'Orla'], ['archmage', 'The Archmage']],
    { last: { id: 'hard', title: 'The better memory', text: 'Beat The Archmage, in the campaign or a custom game.', when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'photographic', tier: 'platinum', title: 'Photographic memory', text: 'Flip 18 of your 25 cards right in a single round.', when: (s, x) => s.grid[x.seat].length === 25 && Object.keys(s.up[x.seat]).length >= 18 },
    { id: 'arrows', tier: 'platinum', title: 'By the book', text: `Win on ${TL.rivals.orHarder('skilled')} with the Arrows variant on.`, end: true, when: (s, x) => x.over && s.cfg.arrows === true && A.beat('skilled', x) },
  ]));
})();

;
/* ==== games/flip-wizard/game.js ==== */
/* =====================================================================
   Flip Wizard on the engine (TL.defineGame). The rules are rules.js, the computer wizards bots.js, the screens table.js and theme.js.
   Both wizards play at the same moment (atOnce): two people at one iPad each have their own half of it (the engine's split screen).
   ===================================================================== */
const FlipWizardGame = (() => {
  const D = GAME_DATA, E = FlipRules, P = FlipWizardPieces;
  const run = f => ({ anytime: true, run: f });
  return TL.defineGame({
    id: 'flip-wizard', version: 1, title: D.title, tagline: 'Memorise your spells. Flip them fast. Outwit the other wizard.', credits: 'A game by Robert Warmka & Patrick Blim-Hockberger',
    seats: { min: 2, max: 2, colours: ['Purple', 'White'] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table', atOnce: true, undoRow: false,
    variants: [{ id: 'arrows', label: 'Arrows', note: 'The four symbols come in a set order, each with an arrow: flip row by row or column by column the way it points, and never go back' }],
    table: FlipWizardTable,
    help: 'Memorise your 25 cards before the time is up. Then flip: the first card says which symbol to match. A card with another symbol counts too, and is the one to match from then on. A card of a symbol you already left ends your round.\n\nSwords are stopped by shields, fireballs by force fields. What is left over does the damage.',
    setup: o => E.setup(o),
    ...TL.campaign.ladder(D.campaign, s => (E.winner(s) < 0 ? [] : [E.winner(s)])),
    moves: { ready: run((s, m, c) => E.ready(s, c.seat)), time: run(s => E.time(s)), flip: run((s, m, c) => { const r = E.flip(s, m.i, c.seat); return r; }), done: run((s, m, c) => E.done(s, c.seat)) },
    legalMoves(s, seat) {
      if (s.phase === 'over') return []; if (s.phase !== 'flip') return s.ready[seat] ? [] : [{ move: 'ready', ui: { tap: 'ready' } }]; if (s.done[seat]) return [];
      const out = [{ move: 'done', ui: { tap: 'done' } }], a = E.ordered(s) ? s.pairs[s.k].arrow : null, N = E.size(s); for (let i = 0; i < N * N; i++) if (!s.up[seat][i] && (!a || E.lineOf(i, a, N) >= s.line[seat])) out.push({ move: 'flip', args: { i }, ui: { tap: 'c-' + i } }); return out;
    },
    // a friend online takes the computer's place (or leaves it again): what the computer was ready for, a person may not be
    handOver(s, seat, person) { s.bots[seat] = !person; if (person && s.phase !== 'flip') s.ready[seat] = false; },
    active: s => (s.phase === 'over' ? [] : [0, 1].filter(i => (s.phase === 'flip' ? !s.done[i] : !s.ready[i]))),
    viewFor: E.viewFor,
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: E.winner(s) < 0 ? [] : [E.winner(s)] } : null),
    resultText: (s, names) => ({ title: E.winner(s) < 0 ? 'Both wizards lose' : names[E.winner(s)] + ' won', lines: names.map((n, i) => `${n}: ${s.hp[i]} health`) }),
    ...FlipBots.Rivals.game, bots: FlipBots.Rivals.bots(FlipBots.choose),
    botWait: (s, seat) => (s.phase !== 'flip' ? 500 : s.done[1 - seat] ? 450 : 1100),          // (quicker once the other wizard only waits)
    score: (s, seat) => s.hp[seat],
    undoStops: () => true,          // (a card you have seen cannot be unseen)
    // sparks: a spell that comes off crackles, one that does not fizzles out, and the battle is steel, fire and force
    soundBook: ({ noise, metal, glass, at }) => ({
      spark: { level: 0.63, v: [0, .035, .06, .1, .13].flatMap((t, i) => at(t, [noise(.012, .7 - i * .1, { hp: 3200 })].concat(glass(1700 + (i * 3 % 5) * 330, .09, .16)))), cents: 150, db: 1 },
      fizzle: { level: 1.14, v: [noise(.32, .5, { bp: [3600, 700], q: 1.1, a: .01 }), { w: 'triangle', f: [520, 170], d: .26, g: .3, a: .01, lp: 1800 }], cents: 80, db: 1, room: 'cue' },
      sword: { level: 0.47, v: [noise(.12, .4, { bp: [2200, 5200], q: 1.5, a: .05 })].concat(at(.1, metal(1480, .5, .3)), at(.1, metal(1571, .4, .16)), at(.1, [noise(.01, .6, { hp: 3000 })])), cents: 120, db: 1, room: 'cue' },
      fire: { level: 1.48, v: [noise(.55, .6, { bp: [420, 1700], q: .7, a: .09 }), noise(.4, .3, { bp: [2600, 5200], q: .9, a: .12 }), { w: 'sine', f: [95, 58], d: .4, g: .4, a: .04 }], cents: 120, db: 1, room: 'cue' },
      field: { level: 0.87, v: glass(620, .7, .26).concat(glass(931, .6, .2), [noise(.3, .18, { bp: [1200, 3000], q: 2, a: .1 })]), cents: 60, db: 1, room: 'cue' },
    }),
    soundFor(before, after, mv) {
      // the last symbol is done: what each kind of spell did in the battle, one after another
      const fought = before.phase === 'flip' && after.phase !== 'flip' && after.report ? ['sword', 'fire', 'field'].filter((_, i) => after.report.had.some(h => (i === 2 ? h.force + h.shield : i ? h.fireball : h.sword) > 0)).map((name, i) => ({ name, after: 420 + i * 380 })) : [];
      if (mv.move === 'flip') return ['flip', { name: after.wrong.some((w, i) => w !== null && w !== before.wrong[i]) ? 'fizzle' : 'spark', after: 90 }].concat(fought);
      return after.phase === 'memorise' && before.phase !== 'memorise' ? 'shuffle' : ['tap'].concat(fought);
    },
    check: s => (s.grid.some(g => new Set(g).size !== g.length) ? 'a card is there twice' : null),
  });
})();

;
