/* ==== games/blockzilla/data.js ==== */
/* =====================================================================
   Blockzilla: the numbers of its rules. Patrick's rulebook ("Blockzilla Rulebook") and his sheet of boards ("Blockzilla boards",
   Google Drive): the size of every board, the pieces each player has, and how many are placed on a turn. Change a number only here.
   ===================================================================== */
const GAME_DATA = {
  title: 'Blockzilla',
  players: [2, 4],
  sizes: [['mini', 'Mini'], ['basic', 'Basic'], ['advanced', 'Advanced']],
  boards: {
    // side: how many squares along a side
    square: { name: 'Square', side: { 2: { mini: 4, basic: 6, advanced: 8 }, 3: { mini: 6, basic: 8, advanced: 10 }, 4: { mini: 6, basic: 8, advanced: 10 } },
      opening: { 2: [1, 2], 3: [1, 2, 3], 4: [1, 2, 3, 4] }, turn: { 2: 2, 3: 3, 4: 4 } },
    // side: how many hexes along a side; the one in the middle is never played on
    hex: { name: 'Hex', side: { 2: { mini: 3, basic: 4, advanced: 5 }, 3: { mini: 4, basic: 5, advanced: 6 }, 4: { mini: 5, basic: 6, advanced: 7 } },
      opening: { 2: [2, 4], 3: [1, 2, 3], 4: [1, 2, 3, 4] }, turn: { 2: 4, 3: 3, 4: 4 } },
  },
  chips: 33,          // of each colour in the box (his count: "33 for each of four colors?"), enough for every board here
  wins: [1, 2, 3],          // one game, best of 3, best of 5: the wins it takes
  colours: [['green', '#4fc26b'], ['orange', '#ff8a3c'], ['blue', '#4b9bff'], ['pink', '#f56fb5'], ['yellow', '#f7cf3d'], ['purple', '#a074f0']],
  // The campaign (Patrick, December 31, 2026): five monsters, each on its own board, one game each; beat one outright to open the next. The board and its size are two of
  // the ones above. `level`: which of the library's five it is (engine/modules/rivals.js: their names stand there). `ai`: how well it plays, explained in bots.js: how many endings it
  // imagines (`times`), how often it only minds its own block (`own`) or puts a piece just anywhere (`wander`). In a custom game they play the same way. `face`: how it is drawn (pieces.js); `colour`: a number in `colours`. An id never changes: it is in people's progress.
  // Blockzilla itself is not the best there is: with 900 endings a piece hardly anybody would ever beat it (Patrick, January 1, 2027: "the master difficulty level should still be worse than perfect")
  campaign: [
    { id: 'mini-square', name: 'Nibbles', what: 'New in town', board: 'square', size: 'mini', colour: 3, face: 4, level: 'casual', ai: { times: 1, wander: .7 },
      says: { score: ['Look! I made a big one!', 'They fit together!'], yours: ['Wow, how did you do that?', 'That is a lot of blocks.'], win: 'I won? I only just moved here!', beaten: 'You won! Can we be neighbors?' } },
    { id: 'basic-square', name: 'Chomper', what: 'Always hungry', board: 'square', size: 'basic', colour: 1, face: 1, level: 'capable', ai: { times: 3, own: .5 },
      says: { score: ['Gulp! One big bite.', 'Mmm. More blocks.'], yours: ['Hey, I wanted to eat that!', 'Save some for me.'], win: 'Burp. All gone.', beaten: 'I think I lost my appetite.' } },
    { id: 'basic-hex', name: 'Stompy', what: 'Knows every corner', board: 'hex', size: 'basic', colour: 2, face: 2, level: 'skilled', ai: { times: 5, own: .3 },
      says: { score: ['Stomp! That corner is mine.', 'I know a shortcut.'], yours: ['Hm. I forgot about that corner.', 'Mind my toes!'], win: 'Every corner, just as I planned.', beaten: 'You found a corner I didn’t know.' } },
    { id: 'advanced-square', name: 'Rumbles', what: 'Has four eyes on you', board: 'square', size: 'advanced', colour: 5, face: 3, level: 'expert', ai: { times: 10, own: .15 },
      says: { score: ['Grrrumble!', 'Saw it coming. Twice.'], yours: ['All four eyes saw that.', 'I am watching you.'], win: 'Four eyes are better than two.', beaten: 'How did I miss that? With four eyes!' } },
    { id: 'advanced-hex', name: 'Blockzilla', what: 'The biggest of them all', board: 'hex', size: 'advanced', colour: 4, face: 5, level: 'master', ai: { times: 16, own: .1 },
      says: { score: ['ROAR!', 'The town shakes.'], yours: ['Tiny blocks. Nice try.', 'You dare build here?'], win: 'This town is mine!', beaten: 'ROAR? Nobody has ever beaten me.' } },
  ],
  talk: 2,          // a monster says something when a block grows by at least this much at once (what they say: `says` above, drafts of January 1, 2027, for Patrick to change)
  few: 3,          // with this many spaces left, every computer thinks properly: nobody misses a win that is plain to see
  beginner: { times: 3, own: .5 },          // somebody's first games, for `node tools/balance.js blockzilla --climb`: every other piece only makes their own block bigger
  // the three levels there were until January 1, 2027, in people's saves: each became the one about as strong (Hard was Blockzilla as it was then, with 900 endings a piece)
  oldLevels: { easy: 'skilled', medium: 'expert' },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;

;
/* ==== games/blockzilla/rules.js ==== */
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

;
/* ==== games/blockzilla/bots.js ==== */
/* =====================================================================
   Blockzilla: the computer players. Every piece ends up on the board, so a computer imagines how the empty spaces might be filled, many times over, and
   sees which space decided the most: the one that did it the most good to have, and the most harm to lose. All five levels are this one player (engine/modules/rivals.js);
   their dials are the `ai` of the campaign's opponents in data.js: how many endings it imagines (`times`), how often it only minds its own biggest block and never looks at
   yours (`own`, 0 to 1), and how often it puts a piece just anywhere (`wander`, 0 to 1). With only a few spaces left every one of them looks properly.
   ===================================================================== */
const BlockBots = (() => {
  const E = BlockRules, D = GAME_DATA, Rivals = TL.rivals.make({ campaign: D.campaign, old: D.oldLevels, beginner: D.beginner,
    // what the monsters react to and how they look: everybody's biggest block, all of it on the board. Two blocks that become one are worth a word (data.js, talk), and the first time it reaches three, not every piece
    points: (v, seat) => E.sizes(v, seat)[0] || 0, moment: (a, b, seat) => { const top = v => E.sizes(v, seat)[0] || 0, n = top(b), more = n - top(a); return a.game === b.game && (more >= D.talk || (more > 0 && n === 3)) ? 'score' : null; },
    standing: (v, seat) => { const top = i => E.sizes(v, i)[0] || 0; return 2 * (top(seat) - Math.max(...Array.from({ length: v.seats }, (_, i) => (i === seat ? 0 : top(i))))) / E.pieces(v.cfg, v.seats); },
    // the bars: how many endings it imagines (one is none, the last monster's number is full), and how seldom it forgets to look at your blocks
    skills: [{ name: 'Planning', of: d => Math.log(d.times) / Math.log(D.campaign[D.campaign.length - 1].ai.times) }, { name: 'Attention', of: d => 1 - (d.own || 0) - (d.wander || 0) }] });
  function think(s, seat, moves, random, times) {
    const G = E.gridOf(s), cells = G.cells(), at = new Map(cells.map((c, i) => [c, i])), N = cells.length, near = cells.map(c => G.neighbours(c).map(x => at.get(x)));
    const own = cells.map(c => (s.on[c] === undefined ? -1 : s.on[c])), free = own.map((o, i) => (o < 0 ? i : -1)).filter(i => i >= 0), bag = [];
    s.left.forEach((k, i) => { for (let j = 0; j < k; j++) bag.push(i); }); while (bag.length < free.length) bag.push(-1);
    const sum = [new Float64Array(N), new Float64Array(N)], num = [new Float64Array(N), new Float64Array(N)], stack = [], seen = new Int32Array(N);
    for (let k = 1; k <= times; k++) {
      random.shuffle(bag); free.forEach((c, i) => { own[c] = bag[i]; });
      const best = Array(s.seats).fill(0), second = Array(s.seats).fill(0);
      for (let c = 0; c < N; c++) {
        if (seen[c] === k || own[c] < 0) continue; const o = own[c]; let n = 0; stack.push(c); seen[c] = k;
        while (stack.length) { const x = stack.pop(); n++; for (const y of near[x]) if (seen[y] !== k && own[y] === o) { seen[y] = k; stack.push(y); } }
        if (n > best[o]) { second[o] = best[o]; best[o] = n; } else if (n > second[o]) second[o] = n;
      }
      const mark = i => best[i] + second[i] / N; let rival = 0; for (let i = 0; i < s.seats; i++) if (i !== seat) rival = Math.max(rival, mark(i));
      const v = (mark(seat) > rival ? 1 : 0) + (mark(seat) - rival) / N;
      for (const c of free) { const mine = own[c] === seat ? 1 : 0; sum[mine][c] += v; num[mine][c]++; }
    }
    let pick = null, top = -Infinity;
    for (const m of moves) { const c = at.get(m.args.cell), v = (num[1][c] ? sum[1][c] / num[1][c] : 0) - (num[0][c] ? sum[0][c] / num[0][c] : 0) + random.next() * 1e-6; if (v > top) { top = v; pick = m; } }
    return pick;
  }
  // its own block, made as big as one piece can, wherever everybody else is
  function grow(s, seat, moves, random) {
    const G = E.gridOf(s), areas = E.areas(s, seat), of = {}; areas.forEach((a, i) => a.forEach(c => { of[c] = i; })); let top = -1, L = [];
    for (const m of moves) { const near = new Set(G.neighbours(m.args.cell).map(c => of[c]).filter(i => i !== undefined)), n = [...near].reduce((k, i) => k + areas[i].length, 0); if (n > top) { top = n; L = []; } if (n === top) L.push(m); }
    return random.pick(L);
  }
  function choose(view, dials, moves, random) {
    if (view.phase !== 'play') return moves[0]; const seat = view.turn;
    if (moves.length > D.few) { if (dials.wander && random.next() < dials.wander) return random.pick(moves); if (dials.own && random.next() < dials.own) return grow(view, seat, moves, random); }
    return think(view, seat, moves, random, moves.length > D.few ? dials.times : Math.max(dials.times, 30));
  }
  return { Rivals, choose };
})();

;
/* ==== games/blockzilla/pieces.js ==== */
/* =====================================================================
   Blockzilla: the physical pieces (spec/tabletop-simulator.md): 33 chips in each of four colours, and the largest board of each shape. The smaller
   boards are the middle of the larger ones.
   ===================================================================== */
const BlockzillaPieces = (() => {
  const D = GAME_DATA, P = TL.parts, four = D.colours.slice(0, 4), big = k => Math.max(...Object.values(D.boards[k].side).map(x => x.advanced));
  // a chip's face: a block of a monster with as many eyes as its seat (1 to 4), so nobody needs to tell the colours apart. Faces 4 and 5 are the campaign's first and last opponent
  function monster(seat, colour, extra = '') {
    const eyes = [[[0, -2, 11]], [[-9, -3, 8], [9, -3, 8]], [[-12, -2, 6.5], [0, -7, 6.5], [12, -2, 6.5]], [[-9, -9, 6], [9, -9, 6], [-9, 5, 6], [9, 5, 6]], [[-13, 0, 5], [13, 0, 5]], [[-10, -4, 8.5], [10, -4, 8.5]]][seat];
    const top = ['<path d="M-6 -24L0 -34L6 -24Z"/>', '<path d="M-22 -22L-20 -35L-10 -24ZM22 -22L20 -35L10 -24Z"/>', '<path d="M-18 -24L-13 -32L-8 -24ZM-5 -24L0 -34L5 -24ZM8 -24L13 -32L18 -24Z"/>', '<circle cx="-15" cy="-28" r="5"/><circle cx="15" cy="-28" r="5"/>',
      '<path d="M-1.5 -24V-29Q-13 -28 -12 -37Q-2 -37 0 -30Q2 -37 12 -37Q13 -28 1.5 -29V-24Z"/>', '<path d="M-24 -20L-31 -33L-15 -24ZM24 -20L31 -33L15 -24ZM-12 -24L-7 -35L-2 -24ZM2 -24L7 -35L12 -24Z"/>'][seat];
    if (seat === 5) extra += '<path d="M-21 -15L-3 -8L-3 -13L-21 -20ZM21 -15L3 -8L3 -13L21 -20Z" fill="#141225" stroke="none"/><path d="M-17 11H17L13 20L8.500 12L4 21L0 12L-4 21L-8.500 12L-13 20Z" fill="#fff" stroke-width="1.8"/>';
    return `<g class="mon" stroke="#141225" stroke-width="2.6" stroke-linejoin="round"><g fill="${colour}">${top}</g><rect x="-25" y="-25" width="50" height="50" rx="11" fill="${colour}"/><path d="M-19 -16Q-18 -20 -13 -20H8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>${eyes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y + 1}" r="${r * .45}" fill="#141225" stroke="none"/>`).join('')}<path d="M-9 15H9L6 20L3 15L0 20L-3 15L-6 20Z" fill="#fff" stroke-width="1.8"/>${extra}</g>`;
  }
  const components = four.map(([id, colour], seat) => ({ id: 'chip-' + id, kind: 'token', name: id[0].toUpperCase() + id.slice(1) + ' chip', count: D.chips, size: [20, 20], face: 'chip-' + seat, seat, colour }));
  const faces = Object.fromEntries(four.map(([, colour], seat) => ['chip-' + seat, () => `<svg xmlns="http://www.w3.org/2000/svg" width="20mm" height="20mm" viewBox="-37 -37 74 74">${monster(seat, colour)}</svg>`]));
  for (const k of ['square', 'hex']) {
    const side = big(k), G = k === 'hex' ? TL.grid.hex({ radius: side - 1 }) : TL.grid.square(side, side), u = k === 'hex' ? 12.5 : 22, half = k === 'hex' ? u * Math.sqrt(3) * (side - .5) + 6 : u * side / 2 + 6, S = Math.round(half * 2);
    components.push({ id: 'board-' + k, kind: 'board', name: D.boards[k].name + ' board', count: 1, size: [S, S], face: 'board-' + k, grid: k === 'hex' ? { type: 'hex', radius: side - 1, cell: u } : { type: 'square', cols: side, rows: side, cell: u } });
    faces['board-' + k] = () => `<svg xmlns="http://www.w3.org/2000/svg" width="${S}mm" height="${S}mm" viewBox="0 0 ${S} ${S}"><rect width="${S}" height="${S}" rx="6" fill="#1d1a38"/>` + G.cells().map(c => { const [x, y] = G.toPixel(c, u); return k === 'hex' ? `<polygon points="${G.corners(c, u * .95).map(p => p.map(n => (n + S / 2).toFixed(1)).join(',')).join(' ')}" fill="${c === '0,0' ? '#0b0a18' : '#4a4580'}"/>` : `<rect x="${x + 6 - u * .46}" y="${y + 6 - u * .46}" width="${u * .92}" height="${u * .92}" rx="3" fill="#4a4580"/>`; }).join('') + '</svg>';
  }
  const layout = {
    table: [900, 800],
    zones: { board: { kind: 'area', at: [0, 0], label: 'The board' }, spare: { kind: 'area', at: [380, 0], label: 'The other board', hidden: true }, box: { kind: 'tray', at: [-380, 0], label: 'Chips' } },
    setup: four.map(([id]) => ({ component: 'chip-' + id, zone: 'box' })).concat({ component: 'board-square', zone: 'board' }, { component: 'board-hex', zone: 'spare' }),
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(components.map(c => [c.id, '', c.count, c.name, ''])));
  return { csv, components, faces, layout, monster };
})();

;
/* ==== games/blockzilla/theme.js ==== */
/* Blockzilla: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const BlockzillaTheme = String.raw`
.t-root { --night: #100e24; --line: #6a61b8; --gold: #ffd45e; --ink: #17142e; color: #f5f2ff; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, "Segoe UI", Roboto, sans-serif; background: radial-gradient(ellipse 90% 60% at 50% 30%, #2f2870 0%, #1a1640 55%, #100e24 100%); }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-button { min-height: 54px; padding: 6px 20px; border-radius: 14px; font-size: 19px; font-weight: 800; color: #f5f2ff; background: #342d72; border: 2px solid var(--line); display: inline-flex; align-items: center; justify-content: center; text-align: center; line-height: 1.15; }
.t-button:active { transform: translateY(2px); } .t-button.go { background: linear-gradient(#ffe48f, #f7be3a); color: var(--ink); border-color: #fff0b8; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; }
.t-button.chip { min-height: 50px; padding: 0 16px; font-size: 17px; } .t-button.chip.on { background: var(--gold); color: var(--ink); border-color: #fff0b8; }
.t-row { display: flex; gap: 10px; align-items: center; } .t-col { display: flex; flex-direction: column; } .t-choice { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; }
/* the main menu */
.t-screen.front { padding-top: 0; justify-content: flex-start; }
.t-link.back { background: #17142e; border-color: var(--line); }
.t-box.scene { position: relative; align-self: stretch; margin: 0 -12px; flex: 1 1 240px; min-height: 150px; overflow: hidden; container-type: size; } @container (max-height: 250px) { .crowd { display: none; } } .t-art.city { position: absolute; inset: 0; } .t-art.city > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; top: max(12%, calc(max(10px, env(safe-area-inset-top)) + 40px)); text-align: center; font-size: clamp(44px, 11vw, 92px); font-weight: 900; letter-spacing: 1px; line-height: 1; color: #fff; -webkit-text-stroke: 9px #0f0c24; paint-order: stroke fill; } .t-title.logo b { color: var(--gold); }
.t-text.tagline { font-size: 20px; font-weight: 700; } .t-col.stack { width: min(700px, 94vw); gap: 10px; align-items: center; } .t-row.line { gap: 8px 22px; flex-wrap: wrap; justify-content: center; }
.t-text.small { font-size: 15px; font-weight: 600; color: #bdb5ea; }
.t-col.people { gap: 6px; align-self: stretch; } .t-row.who .t-field { flex: 1 1 100px; min-width: 0; } .t-button.kind { flex: none; min-height: 50px; padding: 0 34px 0 14px; font-size: 17px; position: relative; } .t-button.kind::after { content: '▾'; position: absolute; right: 12px; } .t-button.kind.open::after { content: '▴'; } .t-col.seat-set { gap: 6px; } .t-row.who { justify-content: flex-start; flex-wrap: nowrap; gap: 6px 10px; background: #0f0c2466; border-radius: 16px; padding: 6px 10px; }
.t-button.colour { width: 58px; min-height: 58px; padding: 2px; background: #17142e; } .t-button.colour .t-art, .t-button.colour svg { width: 50px; height: 50px; display: block; }
.t-field { width: 150px; min-height: 50px; border-radius: 12px; border: 2px solid var(--line); background: #17142e; color: #fff; font: 700 18px/1.2 inherit; font-family: inherit; padding: 0 12px; } .t-field::placeholder { color: #cfc8f3; opacity: 1; }  
.t-button.big { width: min(380px, 100%); min-height: 60px; font-size: 22px; } .t-row.two { width: min(380px, 100%); } .t-row.two .t-button { flex: 1; padding: 6px 8px; }
/* the campaign and the custom game, each a page of its own */
.t-title.t-where { font-weight: 900; } .t-button.big:not(.t-camp) { flex-direction: column; }
.t-button.t-level { font-size: 21px; background: #2a2460; } .t-button.t-level.next { border-color: var(--gold); background: #3b3380; box-shadow: 0 0 0 3px #ffd45e44; }
/* (a monster fills its place on the ladder) */ .t-level-art > .t-art.face, .t-level-art > .t-art.face svg { width: 100%; height: 100%; }
/* the table */
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; } .t-box.gap { width: var(--menu); }
.t-title.say { flex: 1; text-align: center; font-size: clamp(22px, 4vw, 32px); font-weight: 900; line-height: 1.1; } .t-title.say small { display: block; font-size: 15px; font-weight: 700; color: #bdb5ea; }
.t-grid.seats { width: 100%; max-width: 1000px; display: grid; gap: 8px; grid-template-columns: 1fr 1fr; flex: none; } .t-grid.n3 { grid-template-columns: repeat(3, 1fr); }
.t-row.seat { background: #17142ecc; border: 3px solid transparent; border-radius: 16px; padding: 6px 12px 6px 6px; gap: 8px; min-width: 0; } .t-row.seat.turn { border-color: var(--c); background: #2a2460; }
.t-art.face, .t-art.face svg { width: 52px; height: 52px; display: block; flex: none; } .t-row.seat .t-col { flex: 1; min-width: 0; } .t-text.name { font-size: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .t-text.left { white-space: nowrap; font-size: 14px; color: #bdb5ea; font-weight: 600; }
.t-score { text-align: center; line-height: 1; } .t-score b { font-size: 30px; font-weight: 900; display: block; } .t-score small { font-size: 12px; color: #bdb5ea; font-weight: 700; }
.t-map.board { flex: 1 1 0; min-height: 0; width: 100%; } .t-space { cursor: pointer; } .t-space.can:hover .hex { fill: #564fa0; } .t-space.armed .hex { fill: #6d64c4; stroke: #fff; stroke-width: 3; }
.t-space.full .hex { fill-opacity: .3; } .t-space.big .hex { fill-opacity: .72; } .t-space.late .hex { stroke: #fff; stroke-width: 2.5; stroke-dasharray: 6 5; } .t-space.dim { opacity: .45; } .t-space.lit .hex { fill-opacity: .85; stroke: #fff; stroke-width: 3; } .t-art.ghost { opacity: .6; }
.t-space.lit .mon { animation: bz-hop 1s ease-in-out infinite; } @keyframes bz-hop { 50% { transform: translateY(-5px); } }
.t-col.ending { flex: none; align-items: center; gap: 8px; } .t-title.won { font-size: 28px; font-weight: 900; } .t-text.say { font-size: 18px; font-weight: 600; } .t-row.ends { justify-content: center; }
.t-button.t-who { --face: 52px; min-height: 0; padding: 0; background: none; border: 0; } :has(> :is(.t-howto, .t-menu)) { background: #2a2460; } .t-sheet.about { border-radius: 22px; background: #2a2460; border: 2px solid var(--line); box-shadow: 0 12px 40px #000a; }
@media (max-width: 560px) { .t-title.logo { top: max(12%, calc(max(10px, env(safe-area-inset-top)) + 54px)); } .t-grid.n3 { grid-template-columns: 1fr 1fr; } .t-art.face, .t-art.face svg { width: 40px; height: 40px; } .t-text.name { font-size: 15px; } .t-score b { font-size: 24px; }  .t-row.seat { padding-right: 9px; gap: 6px; } .t-score small { font-size: 11px; } .t-button.t-who { --face: 40px; min-width: 40px; margin: 0 -2px 0 -3px; } .t-row.seat .t-text.name { font-size: 14px; } }
/* an iPhone on its side: the names and the end stand beside the board, which has the whole height (above it they left the board an inch) */
@media (orientation: landscape) and (max-height: 500px) {
  .t-screen.play { display: grid; grid-template-columns: minmax(0, 46%) minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr); gap: 8px 12px; align-items: start; }
  .play > .t-bar, .play > .t-grid.seats, .play > .t-col.ending { grid-column: 1; } .play > .t-map.board { grid-column: 2; grid-row: 1 / -1; height: 100%; } .play > .t-col.ending { align-self: center; justify-self: center; text-align: center; }
  .t-grid.n2 { grid-template-columns: 1fr; } .t-grid.n3 { grid-template-columns: 1fr 1fr; } .t-title.say { font-size: 23px; } .t-box.gap { width: 0; }
  .t-art.face, .t-art.face svg { width: 34px; height: 34px; } .t-button.t-who { --face: 40px; } .t-text.name { font-size: 15px; } .t-score b { font-size: 23px; } .t-score small { font-size: 11px; } .t-row.seat { padding: 4px 9px 4px 5px; gap: 6px; } .t-text.say { font-size: 16px; }
}
`;

;
/* ==== games/blockzilla/table.js ==== */
/* =====================================================================
   Blockzilla: its table, laid out from the engine's parts (engine/scene.js), the board with engine/scene-map.js. What stands where at the table, on the
   main menu and in the pop-ups. The sizes and colours are in theme.js, the monsters are drawn in pieces.js.
   ===================================================================== */
const BlockzillaTable = (() => {
  const D = GAME_DATA, E = BlockRules, { Rivals } = BlockBots, LEVELS = () => [['person', 'Person']].concat(Rivals.levels.map(l => [l.id, l.name]));
  const colour = (cfg, seat) => D.colours[cfg.colours[seat]][1], xy = c => c.split(',').map(Number);
  const mon = (t, cfg, seat, look) => t.art('monster', [cfg.faces ? cfg.faces[seat] : seat, colour(cfg, seat)], look);
  const says = (name, you, they) => (name === 'You' ? 'You ' + you : name + ' ' + they), plain = n => (n === 1 ? '1 piece' : n + ' pieces');

  // ---------------- the board ----------------
  function board(t) {
    const v = t.view, C = v.cfg, G = E.gridOf(v), lit = new Set(), late = new Set(), big = new Set();
    // while playing: each monster's biggest area stands out, and what the others placed last. At the end: the area that won, which after a tie is a smaller one
    if (v.phase === 'play') for (let i = 0; i < v.seats; i++) { if (i !== v.turn) for (const c of v.last[i] || []) late.add(c); const L = E.areas(v, i); for (const a of L) if (a.length > 1 && a.length === L[0].length) for (const c of a) big.add(c); }
    else for (const x of v.places) if (x.place === 1) for (const c of E.areas(v, x.seat)[E.decided(v.places)] || []) lit.add(c);
    const spaces = G.cells().map(c => {
      const who = v.on[c], target = 'at-' + c, armed = t.armed('tap:' + target);
      return t.space(xy(c), { tap: who === undefined && v.phase === 'play' ? target : undefined, fill: who === undefined ? '#3d3870' : colour(C, who), shine: who === undefined, label: 'space ' + c, look: [who === undefined ? 'free' : 'full', late.has(c) ? 'late' : '', big.has(c) ? 'big' : '', lit.has(c) ? 'lit' : lit.size ? 'dim' : ''].filter(Boolean).join(' '), kids: who !== undefined ? mon(t, C, who) : armed ? mon(t, C, v.turn, 'ghost') : null });
    });
    return t.map([C.board === 'hex' ? t.space([0, 0], { fill: '#141129', look: 'middle' }) : null, spaces], { hex: C.board === 'hex' ? 'pointy' : 'square', unit: 34, rim: '#0b0919', look: 'board' });
  }

  // ---------------- the table ----------------
  function seat(t, i) {
    const v = t.view, won = v.cfg.wins > 1 && v.won[i] ? ' ' + '★'.repeat(v.won[i]) : '', S = E.sizes(v, i), rest = S.slice(1, 3);
    return t.row([t.face(i) || mon(t, v.cfg, i, 'face'), t.col([t.text(`**${t.names[i]}**${won}`, 'name'), t.text(v.phase === 'play' ? v.left[i] + ' left' : rest.length ? 'then ' + rest.join(', ') + (S.length > 3 ? '…' : '') : 'all in one', 'left')]), t.score(S[0] || 0, 'biggest')], { look: 'seat' + (v.phase === 'play' && v.turn === i ? ' turn' : ''), key: 'seat-' + i, style: { '--c': colour(v.cfg, i) } });
  }
  // an opponent's picture at the table and on the card about them: the monster as it stands on the board
  const portrait = (t, who) => mon(t, t.view.cfg, who.seat);
  const custom = t => { const c = choices(t); return { players: seats(c), options: options(c) }; };
  const against = (t, L) => TL.campaign.start(L, { colours: choices(t).colours });
  const start = t => { const k = t.view && t.view.camp; return D.campaign[k] ? against(t, D.campaign[k]) : custom(t); };          // (the same game again: this opponent, or the custom game)
  function ending(t) {
    const v = t.view, best = v.places.filter(x => x.place === 1), over = v.phase === 'over', A = best[0].sizes, B = v.places.find(x => x.place > 1), k = E.decided(v.places);
    const L = D.campaign[v.camp], on = L && t.onward(D.campaign, v.camp, { won: best.length === 1 && best[0].seat === 0, go: L => against(t, L) });
    const title = L && best.length > 1 ? 'A tie. So close!' : L && on.title ? on.title : best.length > 1 ? 'A tie, all the way down' : over && v.cfg.wins > 1 ? says(t.names[best[0].seat], 'win the match!', 'wins the match!') : says(t.names[best[0].seat], 'win!', 'wins!');
    return t.col([t.title(title, 'won'), t.text(k > 0 && best.length === 1 ? `${k > 1 ? `The first ${k} areas are tied` : `Tied at ${A[0]}`}. The next one decides: ${A[k]} against ${B.sizes[k] || 0}.` : `The biggest area: ${A[0]}.`, 'say'),
      over ? t.row(L ? on.buttons : [t.button('Play again', { look: 'go', go: start(t) }), t.button('Main menu', { do: 'home' })], 'ends') : t.button('Next game', { look: 'go', tap: 'next' })], 'ending');
  }
  function screen(t) {
    const v = t.view, mine = t.mine.includes(v.turn), games = v.cfg.wins > 1 ? `Game ${v.game} · first to ${v.cfg.wins}` : undefined;
    return t.screen([
      t.bar([t.menuButton('menu'), t.title(v.phase !== 'play' ? 'Game over' : mine ? (t.names[v.turn] === 'You' || t.own >= 0 ? '' : t.names[v.turn] + ': ') + `Place ${v.more}` : `${t.names[v.turn]} is thinking…`, { look: 'say', note: games }), t.box(null, 'gap')]),
      t.grid([...Array(v.seats).keys()].map(i => seat(t, i)), 'seats n' + v.seats),
      board(t),
      v.phase === 'play' ? null : ending(t),
    ], { look: 'play' });
  }

  // ---------------- the main menu ----------------
  function choices(t) {
    const k = t.keep('choices', {}) || {}, n = [2, 3, 4].includes(k.n) ? k.n : 2, was = Array.isArray(k.seats) ? k.seats : [];
    return Object.assign(E.clean(k), { n, seats: Array.from({ length: D.players[1] }, (_, i) => { const x = was[i] || {}; return { name: String(x.name || '').slice(0, 12), kind: !i || t.who === 'here' && (i === 1 || x.kind === 'person') ? 'person' : Rivals.level(x.kind) }; }) });          // (pass and play: the second player is a person, the others what you choose)
  }
  // who plays in each place: the monster whose level it is, or, when that one is in the game already, another one playing as well. null: a person
  function cast(c) { const out = []; c.seats.slice(0, c.n).forEach((x, i) => out.push(x.kind === 'person' ? null : [D.campaign.find(l => l.level === x.kind), ...D.campaign].find(l => !out.includes(l)))); return out; }
  const options = c => ({ board: c.board, size: c.size, wins: c.wins, colours: c.colours });
  const nameOf = (c, i) => c.seats[i].name || (!i ? 'You' : c.seats[i].kind === 'person' ? 'Player ' + (i + 1) : cast(c)[i].name);
  const seats = c => c.seats.slice(0, c.n).map((x, i) => (x.kind === 'person' ? { kind: 'human', name: nameOf(c, i) } : { kind: 'bot', level: x.kind, name: nameOf(c, i) }));
  // the main menu (Patrick, December 31, 2026: opening the game was "a very complicated screen"): the campaign first, everything there is to set behind Custom game
  function front(t) {
    if (t.v.page === 'campaign') return ladder(t); if (t.v.page === 'custom') return setUp(t);
    const c = choices(t);
    return t.screen([
      t.library('back'), t.box([t.art('city', [c.colours.map(k => D.colours[k][1])], 'city'), t.title('BLOCK**ZILLA**', 'logo')], 'scene'),
      t.text('Claim the biggest block in town.', 'tagline'),
      t.col(t.openers({ note: '2 to 4 players, any board, online' }).concat(
        t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two'),
      ), 'stack'),
      t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  // the campaign: the five monsters, each with its board
  function ladder(t) {
    const mine = choices(t).colours;
    return t.paged(t.campaignPage({ start: l => against(t, D.campaign[l.index]),
      art: l => { const L = D.campaign[l.index]; return t.art('monster', [L.face, D.colours[E.against(L, { colours: mine })[1]][1]], 'face'); },
      note: l => { const L = D.campaign[l.index], side = D.boards[L.board].side[2][L.size]; return `${L.board === 'hex' ? 'Hex board' : `${side}×${side} squares`} · ${plain(E.pieces(L, 2))} each`; } }), 'campaign');
  }
  // a game set up piece by piece: who plays, the board, how many games
  function setUp(t) {
    const c = choices(t), put = x => t.save('choices', Object.assign({}, c, x)), set = x => ({ run: () => put(x) });
    const seatSet = (i, x) => put({ seats: c.seats.map((s, k) => (k === i ? Object.assign({}, s, x) : s)) });
    // a tap on a monster gives it the next colour that nobody in the game has
    const recolour = i => { const L = c.colours.slice(), taken = L.slice(0, c.n); let x = L[i]; do { x = (x + 1) % D.colours.length; } while (taken.includes(x)); const other = L.indexOf(x); if (other >= 0) L[other] = L[i]; L[i] = x; put({ colours: L }); };
    const wins = w => (w === 1 ? 'One game' : c.n === 2 ? `Best of ${2 * w - 1}` : `First to ${w}`), cells = E.pieces(c, c.n), faces = E.faces(cast(c));
    const kinds = LEVELS().slice(t.who === 'here' ? 0 : 1), called = k => kinds.find(x => x[0] === k)[1], open = t.v.seat === undefined ? t.who === 'here' ? 2 : 1 : t.v.seat;          // (one opponent's answers are open at a time: with all of them there were eighteen buttons)
    const row = (s, i) => t.col([t.row([
      t.button('', { look: 'colour', run: () => recolour(i), label: 'Another colour', kids: mon(t, { faces, colours: c.colours }, i), key: 'colour-' + i }),
      t.field(s.name, (_, x) => seatSet(i, { name: x.slice(0, 12) }), { max: 12, plain: true, hint: nameOf(Object.assign({}, c, { seats: c.seats.map(z => Object.assign({}, z, { name: '' })) }), i), label: 'Name of player ' + (i + 1), key: 'name-' + i }),
      i && !(i === 1 && t.who === 'here') ? t.button(called(s.kind), { look: 'kind' + (open === i ? ' open' : ''), set: { seat: open === i ? 0 : i }, key: 'kind-' + i, label: `Player ${i + 1}: ${called(s.kind)}. Change` }) : null,
    ], { look: 'who', key: 'who-' + i }), i && open === i && !(i === 1 && t.who === 'here') ? t.pick(s.kind, kinds, kind => ({ run: () => seatSet(i, { kind }) }), { look: 'kinds', of: kinds.length > 5 && t.W < 560 ? 3 : kinds.length }) : null], { look: 'seat-set', key: 'seat-set-' + i });
    return t.paged([t.head('Custom game'), t.setUp({
      who: { note: { online: 'Each on your own device. You send a link, and friends take the computer’s places.' } },
      asks: [
        { ask: 'How many players?', kids: [t.pick(c.n, [2, 3, 4].map(n => [n, n + ' players']), n => set({ n })), t.col(c.seats.slice(0, c.n).map(row), 'people')] },
        { ask: 'Which board?', kids: [t.pick(c.board, Object.entries(D.boards).map(([id, b]) => [id, b.name]), board => set({ board })), t.pick(c.size, D.sizes, size => set({ size }))],
          note: `${plain(cells)} each${c.size === 'mini' ? ' · good practice' : c.size === 'basic' ? ' · the recommended size' : ' · once Basic gets stale'}` },
      ],
      more: { now: [wins(c.wins)], asks: [{ ask: 'How many games?', kids: t.pick(c.wins, D.wins.map(w => [w, wins(w)]), w => set({ wins: w })) }] },
      play: custom(t),
    })], 'custom');
  }

  // ---------------- the pop-ups ----------------
  const how = (t, v) => {
    const n = v ? v.seats : 2, B = D.boards[v ? v.cfg.board : 'square'];
    const piece = i => ({ c: D.colours[i][1] + '55', kids: t.art('monster', [i, D.colours[i][1]]) }), g = piece(0), o = piece(1), G = Object.assign({ ring: true }, g);
    return t.howTo({ goal: 'Have the biggest block when every piece is on the board.', steps: [
      { pic: [t.cells(['g...', '...g', '....'], { g: G })], title: `Place ${B.turn[n]} each turn`, text: 'On any empty spaces, side by side or far apart.' },
      { pic: [t.cells(['gg..', '.gg.', '...g'], { g }), '→', t.bunch([t.chit('4', { shape: 'round', c: D.colours[0][1] })], 'in one block')], title: 'Grow one big block', text: 'Only side by side counts. Corners do not.' },
      { pic: [t.cells(['oogo', '..g.', '.oo.'], { g: G, o })], title: 'Get in their way', text: 'One piece in the right place cuts a block in two.' },
      { pic: [t.cells(['ggg', 'gg.'], { g }), '>', t.cells(['oo', 'oo'], { o })], title: 'The biggest block wins', text: 'A tie? Then the second biggest decides, and so on.' },
    ], more: `- **Your turn**: place your pieces on any empty spaces. They need not touch each other.
- **How many**: ${B.turn[n]} on each turn. In the first round, fewer for whoever starts: ${B.opening[n].join(', then ')}.
- **Connected** means side by side. Corners do not count.
- **The end**: once all pieces are placed, the largest area wins. If it is a tie, compare the second largest, and so on. ${v && v.cfg.wins > 1 ? 'Tied all the way down: nobody gets that game.' : 'Tied all the way down: you share the win.'}
- **Not enough left?** Place as many as you have.
- **Hex boards**: nobody can use the middle.
- **More than one game**: whoever goes first changes every game.` });
  };
  const sheets = { how: t => ({ kids: [how(t, t.view && t.view.cfg ? t.view : null), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the game', { look: 'go', close: true })]);

  // a city at night, with the four monsters in it
  function city(colours) {
    const M = BlockzillaPieces.monster, sky = [[0, 150, 60], [58, 110, 50], [104, 170, 66], [166, 90, 58], [220, 140, 70], [286, 70, 56], [338, 160, 64], [398, 105, 60], [454, 150, 62], [512, 85, 52], [560, 140, 60]];
    const block = ([x, y, w], k) => `<rect x="${x}" y="${y}" width="${w}" height="300" fill="${k % 2 ? '#231d4e' : '#2d2662'}"/>` + Array.from({ length: 24 }, (_, i) => ((i * 7 + k * 5) % 3 ? `<rect x="${x + 9 + (i % 3) * (w - 24) / 2}" y="${y + 14 + Math.floor(i / 3) * 24}" width="7" height="11" fill="#ffd76a" opacity="${(i + k) % 4 ? .75 : .25}"/>` : '')).join('');
    return `<svg viewBox="0 0 620 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="500" cy="60" r="34" fill="#fff3c4"/>${sky.map(block).join('')}<rect y="296" width="620" height="60" fill="#0f0c24"/><g class="crowd">${[[142, 236, 1.95], [262, 250, 1.5], [378, 231, 2.1], [488, 250, 1.5]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})">${M(i, colours[i])}</g>`).join('')}</g></svg>`;
  }

  return {
    versus: { now: true, start: custom }, who: { bot: true, here: true, online: true, was: t => (((t.keep('choices', {}) || {}).seats || []).slice(1, 4).some(x => x && x.kind === 'person') ? 'here' : 'bot') },
    vars: () => ({ page: 'home' }), camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },          // (Play online: a friend takes one of the other places)
    css: typeof BlockzillaTheme === 'string' ? BlockzillaTheme : '', art: { monster: (seat, c) => `<svg viewBox="-38 -38 76 76" x="-25" y="-25" width="50" height="50" aria-hidden="true">${BlockzillaPieces.monster(seat, c)}</svg>`, city }, screen, front, sheets, menu, rivals: { art: portrait, look: 'about', shade: 'dark' },
    ui: (m, t) => (m.move === 'place' ? { tap: 'at-' + m.args.cell, confirm: t.keep('confirm', true) !== false } : null),
    cover: () => false,          // (nothing here is secret: people pass the screen as they like)
    won(t) { const v = t.view, W = v.phase === 'over' ? E.winners(v) : []; return !W.length ? null : { key: 'over', lost: !W.some(i => t.mine.includes(i)) || (!!D.campaign[v.camp] && W.length > 1), words: W.length > 1 ? D.campaign[v.camp] ? 'A tie. So close!' : 'A tie!' : D.campaign[v.camp] && W[0] === 0 ? `You beat ${D.campaign[v.camp].name}!` : says(t.names[W[0]], 'win!', 'wins!'), note: 'The biggest block in town' }; },
    settings: ['sound', { id: 'confirm', label: 'Tap twice to place', note: 'The first tap shows the piece, the second one places it.', toggle: true, key: 'look-confirm', default: true }],
    resets: [{ id: 'campaign', note: 'The monsters you beat' }, { id: 'game' }, { id: 'choices', note: 'The players, colours and board of a custom game, and Tap twice', keys: ['look-choices', 'look-confirm'] }],
  };
})();

;
/* ==== games/blockzilla/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; platinum and the extra one are special ways to win (why these: NOTES.md).
(() => {
  const A = TL.achievements, orHarder = TL.rivals.orHarder('skilled'), BIG = ['basic-square', 'basic-hex', 'advanced-square', 'advanced-hex'];
  const won = x => x.over && A.beat('skilled', x), board = s => s.cfg.size + '-' + s.cfg.board, big = s => s.cfg.size !== 'mini';
  const mine = (s, x) => s.places.find(p => p.seat === x.seat).sizes, best = (s, x) => Math.max(...s.places.filter(p => p.seat !== x.seat).map(p => p.sizes[0] || 0));
  A.define('blockzilla', A.ladder([['mini-square', 'Nibbles'], ['basic-square', 'Chomper'], ['basic-hex', 'Stompy'], ['advanced-square', 'Rumbles'], ['advanced-hex', 'Blockzilla']],
    { last: { id: 'hard', title: 'Biggest block in town', text: 'Beat Blockzilla, in the campaign or a custom game.', when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'boards', tier: 'platinum', title: 'All over town', text: `Win on ${orHarder} on each of the four bigger boards: Square and Hex, Basic and Advanced.`, end: true, of: 4,
      each: (s, x) => (won(x) && big(s) ? board(s) : null),
      had: store => ((store.json('campaign') || {}).beaten || []).filter(l => BIG.indexOf(l) > 0) },          // (from Stompy's board on, the campaign's monsters are strong enough)
    { id: 'one-block', tier: 'platinum', title: 'One big happy block', text: `Win on ${orHarder} with all your pieces in one block, on a Basic or Advanced board.`, end: true, when: (s, x) => won(x) && big(s) && mine(s, x).length === 1 },
    { id: 'twice', tier: 'platinum', title: 'Twice the town', text: `Win on ${orHarder} with a block at least twice as big as any of theirs, on a Basic or Advanced board.`, end: true, when: (s, x) => won(x) && big(s) && mine(s, x)[0] >= 2 * best(s, x) },
    { id: 'crowd', tier: 'platinum', title: 'Crowded town', text: `Win against three monsters at once, all on ${orHarder}.`, end: true,
      when: (s, x) => won(x) && x.players.length === 4 && x.players.every((p, i) => i === x.seat || (p.kind === 'bot' && TL.rivals.rank(p.level) >= TL.rivals.rank('skilled'))) },
    { id: 'photo-finish', tier: 'extra', title: 'Photo finish', text: 'Win when the biggest blocks are the same size and the next ones decide.', end: true,
      when: (s, x) => x.over && (x.winners || []).length === 1 && x.won && mine(s, x)[0] === best(s, x) },
  ]));
})();

;
/* ==== games/blockzilla/game.js ==== */
/* =====================================================================
   Blockzilla on the engine (TL.defineGame). The rules are rules.js, the computer players bots.js, the screens table.js and theme.js.
   ===================================================================== */
const BlockzillaGame = (() => {
  const D = GAME_DATA, E = BlockRules, P = BlockzillaPieces;
  return TL.defineGame({
    id: 'blockzilla', version: 1, title: D.title, tagline: 'Claim the biggest block in town.', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players[0], max: D.players[1], colours: ['Green', 'Orange', 'Blue', 'Pink'] },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table', hidden: false,
    table: BlockzillaTable,
    help: 'Take turns placing pieces on any empty space. They need not touch each other.\n\nWhen all the pieces are placed, whoever has the largest connected area wins. Corners do not connect. A tie goes to the second largest area, and so on.\n\nWhoever goes first places fewer pieces on their first turn.',
    setup: o => E.setup(o),
    ...TL.campaign.ladder(D.campaign, E.winners),
    moves: { place: (s, m, c) => E.place(s, m.cell, c.seat), next: { anytime: true, run: s => E.next(s) } },
    legalMoves: (s, seat) => (s.phase === 'scored' ? (s.people.includes(seat) ? [{ move: 'next', ui: { tap: 'next' } }] : []) : s.phase === 'play' && seat === s.turn ? E.open(s).map(cell => ({ move: 'place', args: { cell } })) : []),
    active: s => (s.phase === 'over' ? [] : s.phase === 'scored' ? s.people.slice() : [s.turn]),
    isOver: s => s.phase === 'over',
    result: s => (s.phase === 'over' ? { winners: E.winners(s) } : null),
    resultText: (s, names) => ({ title: E.winners(s).map(i => names[i]).join(' and ') + ' won', lines: s.places.map(x => `${names[x.seat]}: ${x.sizes[0]}`) }),
    ...BlockBots.Rivals.game, bots: BlockBots.Rivals.bots(BlockBots.choose),
    botWait: s => (s.more > 1 ? 450 : 650),
    score: (s, seat) => E.sizes(s, seat)[0] || 0,          // (only for the fairness tool: does whoever is ahead early win?)
    // Undo takes back your own pieces, until your turn is over
    undoStops: TL.changed(s => [s.turn, s.game, s.phase]),
    sounds: { place: 'piece', next: 'draw' },
    banner: v => (v.phase === 'play' ? `Place ${v.more}` : 'Game over'),
    check(s) { const on = Object.values(s.on); for (let i = 0; i < s.seats; i++) if (on.filter(x => x === i).length + s.left[i] !== E.pieces(s.cfg, s.seats)) return 'a piece is lost'; return null; },
  });
})();

;
