/* =====================================================================
   Blockzilla: the rules. No page here.
   The state: { rng, seats, cfg: { board, size, wins, colours }, people, on: { '<x,y>': seat }, left: [pieces to place, by seat], first, turn, more (pieces still
   to place this turn), camp (which level of the campaign, only in one), turns: [turns taken, by seat], last: { seat: [the spaces of its latest turn] }, game, won: [games won], phase: 'play' | 'scored' | 'over', places }
   ===================================================================== */
const BlockRules = (() => {
  const D = GAME_DATA, kept = {};
  const clean = (o = {}) => ({ board: D.boards[o.board] ? o.board : 'square', size: D.sizes.some(([id]) => id === o.size) ? o.size : 'basic', wins: D.wins.includes(o.wins) ? o.wins : 1, colours: colours(o.colours) });
  // which colour each seat plays (numbers in D.colours), no two the same
  function colours(list = []) { const out = []; for (let i = 0; i < D.players[1]; i++) { const c = Array.isArray(list) ? list[i] : -1; out.push(D.colours[c] && !out.includes(c) ? c : D.colours.findIndex((_, k) => !out.includes(k) && !(Array.isArray(list) && list.indexOf(k) > i))); } return out; }
  // the colours of a campaign game: yours, and the opponent's own, or the next free one when you have that
  const against = (L, o) => { const mine = clean(o).colours[0]; return [mine, mine === L.colour ? (L.colour + 1) % D.colours.length : L.colour]; };
  // the face of each seat: a monster of the campaign (an entry of D.campaign, or nothing) its own; anybody else the first one nobody has, so no two look alike
  function faces(list) { const out = list.map(L => (L ? L.face : -1)); return out.map((f, i) => { if (f < 0) { f = [i, 0, 1, 2, 3].find(k => !out.includes(k)); out[i] = f; } return f; }); }
  // the board of a game: its grid (engine/modules/grid.js), without the middle of a hex board
  function grid(cfg, n) {
    const side = D.boards[cfg.board].side[n][cfg.size], k = cfg.board + side;
    if (!kept[k]) kept[k] = cfg.board === 'hex' ? TL.grid.hex({ cells: TL.grid.hex({ radius: side - 1 }).cells().filter(c => c !== '0,0') }) : TL.grid.square(side, side);
    return kept[k];
  }
  const gridOf = s => grid(s.cfg, s.seats);
  const pieces = (cfg, n) => Math.floor(grid(cfg, n).cells().length / n);
  // how many a seat places on its next turn: fewer in the first round, and never more than it has
  const quota = (s, seat) => { const B = D.boards[s.cfg.board]; return Math.min(s.left[seat], s.turns[seat] ? B.turn[s.seats] : B.opening[s.seats][(seat - s.first + s.seats) % s.seats]); };
  // a seat's areas, the largest first, each a list of spaces
  const areas = (s, seat) => gridOf(s).areas(c => s.on[c] === seat);
  const sizes = (s, seat) => areas(s, seat).map(a => a.length);
  // the larger area wins; if they are the same, the next largest, and so on
  const compare = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] || 0) !== (b[i] || 0)) return (b[i] || 0) - (a[i] || 0); return 0; };
  // everybody's place, best first: [{ seat, sizes, place }]; the same areas all the way down share a place
  function places(s) {
    const list = Array.from({ length: s.seats }, (_, seat) => ({ seat, sizes: sizes(s, seat) })).sort((a, b) => compare(a.sizes, b.sizes) || a.seat - b.seat);
    list.forEach((x, i) => { x.place = i && !compare(list[i - 1].sizes, x.sizes) ? list[i - 1].place : i + 1; }); return list;
  }
  // which area decided it: 0 for the largest, 1 for the second largest after a tie, and so on (0 too when all of them are tied)
  const decided = list => { const A = list[0].sizes, B = list.find(x => x.place > 1); return B ? Math.max(0, A.findIndex((n, i) => n !== (B.sizes[i] || 0))) : 0; };
  function deal(s, first) {
    s.game++; s.first = first; s.turn = first; s.on = {}; s.last = {}; s.places = null; s.phase = 'play';
    s.left = Array(s.seats).fill(pieces(s.cfg, s.seats)); s.turns = Array(s.seats).fill(0); s.more = quota(s, first);
  }
  function setup(o) {
    const n = o.seats, people = (o.players || []).map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0);
    const camp = D.campaign.findIndex(l => l.id === o.level), L = D.campaign[camp];
    const s = { rng: o.seed, seats: n, cfg: clean(L ? { board: L.board, size: L.size, colours: against(L, o.options) } : o.options), people: people.length ? people : [...Array(n).keys()], game: 0, won: Array(n).fill(0) };
    if (L) { s.camp = camp; s.cfg.faces = [0, L.face]; }          // (each opponent has a face of its own)
    else { const list = (o.players || []).map(p => (p.kind === 'bot' ? D.campaign.find(l => l.name === p.name) : null)); if (list.some(Boolean)) s.cfg.faces = faces(list); }
    deal(s, TL.random(s).int(0, n - 1)); return s;
  }
  function finish(s) {
    s.places = places(s); const best = s.places.filter(x => x.place === 1);
    if (best.length === 1) s.won[best[0].seat]++;          // (a tie all the way down counts for nobody: in a match, that game is played again)
    s.phase = s.cfg.wins === 1 || s.won.some(w => w >= s.cfg.wins) ? 'over' : 'scored';
  }
  function place(s, cell, seat) {
    if (s.phase !== 'play') return 'the game is over'; if (seat !== s.turn) return 'not your turn';
    if (!gridOf(s).has(cell)) return 'not on the board'; if (s.on[cell] !== undefined) return 'that space is taken';
    s.on[cell] = seat; (s.last[seat] = s.last[seat] || []).push(cell); s.left[seat]--; s.more--;
    if (s.more) return;
    s.turns[seat]++;
    if (!s.left.some(x => x)) return finish(s);
    do { s.turn = (s.turn + 1) % s.seats; } while (!s.left[s.turn]);
    s.last[s.turn] = []; s.more = quota(s, s.turn);
  }
  const next = s => { if (s.phase !== 'scored') return 'not now'; deal(s, (s.first + 1) % s.seats); };          // (whoever goes first changes from game to game)
  const open = s => gridOf(s).cells().filter(c => s.on[c] === undefined);
  const winners = s => (s.cfg.wins === 1 ? s.places.filter(x => x.place === 1).map(x => x.seat) : [s.won.findIndex(w => w >= s.cfg.wins)]);
  return { clean, colours, faces, against, grid, gridOf, pieces, quota, areas, sizes, compare, places, decided, setup, place, next, open, winners };
})();
