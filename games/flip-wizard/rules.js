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
