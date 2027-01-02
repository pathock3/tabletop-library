/* =====================================================================
   Pokémon Roll!: its table on the engine (game.table; how to: spec/table-layouts.md). Which of the engine's parts stand where, on Patrick's
   own layout: the map dealt out on the wooden table, a fight with the cards from top to bottom and a rail beside them, the catch, the
   results, the Pokédex. theme.js has the sizes and colours, art.js the drawings, the engine everything that moves or is touched.
   The parts of this file: small words · THE card · the map · a fight (its sizes, what is said, what a touch does) · the round played back ·
   the results · the pop-ups · the main menu · what the engine asks for.
   t.v, the screen's own values: sel (the card picked in your hand), psel (the one picked on the table), die, msel (who slides), returning, slide,
   tweak, gsw, swap, picked (abilities and choices being made), noAuto (you took a card back), play (the round being shown), take (the card to
   catch), seq (cards that come one by one), deal (the map is dealt out when it comes), n (counts the moves).
   ===================================================================== */
const PokemonRollTable = (() => {
  'use strict';
  const E = Engine, D = GAME_DATA, C = E.CARDS, R = D.rules, A = PokemonRollArt, P = PokemonRollPieces, CH = 1.4;          // (a card is 1.4 times as tall as it is wide)
  const store = TL.store('pokemon-roll');

  // ---------------- small words ----------------
  const box = (look, kids, o) => Object.assign({ is: 'box', look, kids }, o), text = (words, look, o) => Object.assign({ is: 'text', text: words, look }, o), btn = (words, look, o) => Object.assign({ is: 'button', text: words, look }, o);
  const die = (value, look = '', o) => Object.assign({ is: 'die', solid: true, sides: 6, digits: true, value, colour: '#ffffff', ink: '#1b1b2b', look: 'die' + look }, o);          // (a real die with numbers: engine/scene-dice.js)
  const pic = (src, look, o) => Object.assign({ is: 'art', src, look }, o), draw = (name, args, look, o) => Object.assign({ is: 'art', name, args: [].concat(args), look }, o);
  const sm = x => box('sm', x), png = x => 'data:image/png;base64,' + x, who = id => png(D.trainerArt[id]);
  const mon = (id, sh) => png((D.art[C[id].dex] || D.art[1])[sh ? 's' : 'n']), el = k => D.elements[k] || D.elements.Normal, big1 = w => w[0].toUpperCase() + w.slice(1);
  const lvName = n => (R.levelLabels || [])[n - 1] || n, viewH = t => t.H - t.safe.top, sum = l => l.reduce((a, x) => a + x, 0);
  const node = id => E.node(id), nameOf = (b, uid) => C[E.U(b, uid).id].name, ended = n => !!n.final;          // (the game is won when the secret last opponent is beaten)
  const lvRange = ids => { const ls = ids.map(id => C[id].level); if (!ls.length) return ''; const a = lvName(Math.min(...ls)), b = lvName(Math.max(...ls)); return a === b ? 'Level ' + a : 'Levels ' + a + '–' + b; };
  const ago = at => { if (!at) return ''; const m = Math.round((Date.now() - at) / 60000); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };
  // your team, left to right: highest level first, then the order you got them
  const teamSort = (list, at) => list.slice().sort((a, b) => C[b.id].level - C[a.id].level || at(a) - at(b)), teamOf = g => teamSort(g.coll, c => c.uid);

  // what this device remembers: your choices, the Pokédex, the Hall of Fame, the fewest turns
  const keep = k => store.json('look-' + k), save = (k, x) => store.setJSON('look-' + k, x);
  function choices() {
    const s = Object.assign({ ai: 'normal', size: 'short', avatar: 'M' }, keep('set')); if (!s.v4) { s.ai = 'normal'; s.v4 = 1; }
    s.ai = { medium: 'normal', hard: 'master' }[s.ai] || (D.ai[s.ai] ? s.ai : 'normal');
    if (s.tips === false) { TL.scene.tips({ id: 'pokemon-roll', table: { tipKey: 'tips' } }).set(false); delete s.tips; save('set', s); }          // (tips off, from before the engine kept that)
    return s;
  }
  const choose = (k, v) => save('set', Object.assign(choices(), { [k]: v }));
  const note1 = (k, ids) => { const x = keep(k) || {}; let more = false; for (const id of ids) if (!x[id]) { x[id] = 1; more = true; } if (more) save(k, x); };
  // how many times you have caught each card, over all your games (the Hall of Fame; Patrick, January 1, 2027: "pokemon caught the most times"). The latest games are kept one by one, as what you have caught in each,
  // so that a catch taken back does not count; older ones are added up in `base`. It was not counted before that day: what the Pokédex and your winning teams knew is where it starts
  function tally(g) {
    const key = g.seed + ':' + g.starter, mine = g.coll.filter(c => !c.starter && C[c.id]).map(c => c.id), x = keep('catches') || { base: null, games: [] }, at = x.games.find(q => q[0] === key); if (at && String(at[1]) === String(mine)) return;
    if (!x.base) { x.base = {}; const was = keep('dexcaught') || {}, own = new Set(D.starters.flatMap(s => s.levels.concat(Object.values(s.evolve || {})))); for (const id of Object.keys(was)) if (C[id] && !own.has(id)) x.base[id] = 1; for (const id in x.base) x.base[id] = Math.max(1, (keep('hof') || []).filter(r => (r.team || []).some(c => c.id === id)).length); }
    if (at) at[1] = mine; else { for (const id of mine) if (x.base[id]) x.base[id]--; x.games.push([key, mine]); }          // (a game that was under way already: its catches are in the base)
    while (x.games.length > 20) for (const id of x.games.shift()[1]) x.base[id] = (x.base[id] || 0) + 1;
    save('catches', x);
  }
  // the most caught first, a species once, with the card of it you caught most
  function mostCaught() {
    const x = keep('catches') || {}, n = Object.assign({}, x.base), by = {}; for (const [, l] of x.games || []) for (const id of l) n[id] = (n[id] || 0) + 1;
    for (const id in n) if (C[id] && n[id] > 0) { const q = by[C[id].dex] = by[C[id].dex] || { n: 0, most: 0 }; q.n += n[id]; if (n[id] > q.most || (n[id] === q.most && C[id].level > C[q.id].level)) { q.most = n[id]; q.id = id; } }
    return Object.values(by).sort((a, b) => b.n - a.n || C[b.id].level - C[a.id].level);
  }
  // the wild Pokémon of a place that stand on the table now. They are in neither pile until the battle is over, and the i of the place shows them all the same (Patrick, January 1, 2027: "immediately update the info for that location … Even while still in that battle!")
  const outHere = (g, loc) => { const b = g.battle; return b && b.mode === 'wild' && b.units && node(b.node).kind === 'loc' && node(b.node).loc === loc ? b.units.filter(u => u.side === 1).map(u => u.was || u.id) : []; };
  // the Pokédex fills in as you meet each Pokémon, in any game: your own cards and everything that stands across from you
  function dexUp(g) {
    const b = g.battle, met = g.coll.concat(((b && b.units) || []).map(u => ({ id: u.was || u.id, sh: u.sh }))).filter(c => C[c.id]);          // (was: a Ditto is a Ditto, whatever it copies)
    tally(g); note1('dexcaught', g.coll.filter(c => C[c.id]).map(c => c.id)); note1('dexshiny', met.filter(c => c.sh).map(c => c.id)); note1('dex', met.map(c => C[c.id].dex).filter(Boolean)); note1('dexcards', met.map(c => c.id));
    // where a card lives is something you learn: what came out of a place in the wild, and every legendary that is in the wild, for you are always told where. Not what Bill, the Dojo or a beaten trainer had otherwise (Patrick, January 1, 2027)
    const f = keep('dexfound2') || {}; let more = false;
    for (const id of (g.legendsHiding || []).concat(E.wildLegends(g))) if (C[id] && C[id].loc && !(f[id] || []).includes(C[id].loc)) { f[id] = (f[id] || []).concat(C[id].loc); more = true; }
    if (more) { save('dexfound2', f); more = false; }
    if (!b || b.mode !== 'wild' || !b.units || node(b.node).kind !== 'loc') return;
    const loc = node(b.node).loc;
    for (const id of outHere(g, loc)) if (!(f[id] || []).includes(loc)) { f[id] = (f[id] || []).concat(loc); more = true; }
    if (more) save('dexfound2', f);
  }
  // how long this game has been played: only while it is on the screen (Patrick, January 1, 2027: "We should also track speed/time PRs"). Games under way before that day have no time
  const watch = TL.stopwatch(store, 'look-clock'), timed = g => { if (g) watch.run(g.seed + ':' + g.starter, !g.turn); };
  const hms = TL.clockText;
  // a win on record: the fewest turns for each leader and for the whole game, and the Hall of Fame (once for each result)
  const ORDER = ['easy', 'normal', 'master'];
  // fewest turns and fastest times, apart for each level (Patrick, January 1, 2027: "we need separate turn and time records for each difficulty level"). A game counts for the lowest level it has been on, as for the achievements.
  // Records from before that day say no level: a win in the Hall of Fame does, and the others stand under Normal, the level a game starts on, unless that trainer was only ever beaten on Easy
  const asLevel = k => ({ hard: 'master', medium: 'normal' })[k] || (ORDER.includes(k) ? k : 'normal'), levelOf = g => asLevel(g.low || g.ai), bestOf = (all, size, level) => { const s = all[size] = all[size] || {}; return (s[level] = s[level] || { turns: {}, times: {} }); };
  function bests() {
    const now = keep('bests'); if (now) return now; const out = {}, hof = keep('hof') || [], lv = keep('levels') || {}, put = (size, level, kind, id, x) => { const b = bestOf(out, size, level)[kind]; if (x != null && (b[id] == null || x < b[id])) b[id] = x; };
    for (const r of hof) { put(r.size || 'short', asLevel(r.low || r.ai), 'turns', 'game', r.turns); put(r.size || 'short', asLevel(r.low || r.ai), 'times', 'game', r.ms); }
    for (const [name, kind, of] of [['scores', 'turns', 'turns'], ['times', 'times', 'ms']]) { const all = keep(name) || {}; for (const size in all) for (const id in all[size]) { const x = all[size][id], win = id === 'game' || /^F/.test(id) ? hof.find(r => r[of] === x) : null; put(size, win ? asLevel(win.low || win.ai) : lv[id] === 'easy' ? 'easy' : 'normal', kind, id, x); } }
    return out;
  }
  const recKey = g => (g.seed | 0) + ':' + g.turn + ':' + (g.res && g.res.node);
  function record(g) {
    const r = g.res; if (!r || !r.win) return; const n = node(r.node), k = recKey(g), done = keep('recorded') || {}, turns = g.bossTurns[n.id]; if (done[k] || n.kind !== 'boss' || turns == null) return;
    timed(g); const ms = watch.ms(), all = bests(), level = levelOf(g), b = bestOf(all, g.size, level), best = b.turns[ended(n) ? 'game' : n.id], fast = b.times[ended(n) ? 'game' : n.id], ids = [n.id].concat(ended(n) ? 'game' : []);          // (the bests first: what was there before this win)
    if (ended(n)) save('hof', (keep('hof') || []).concat({ t: Date.now(), turns, ms: ms === null ? undefined : ms, size: g.size, ai: g.ai, low: g.low || g.ai, starter: g.starter, team: r.team || g.coll.map(c => ({ id: c.id, sh: c.sh })) }));
    for (const id of ids) { if (b.turns[id] == null || turns < b.turns[id]) b.turns[id] = turns; if (ms !== null && (b.times[id] == null || ms < b.times[id])) b.times[id] = ms; } save('bests', all);
    const any = keep('scores') || {}, rec = any[g.size] = any[g.size] || {}; for (const id of ids) if (rec[id] == null || turns < rec[id]) rec[id] = turns; save('scores', any);          // (at any level: which badges you have won, and the achievements)
    const lv = keep('levels') || {}, low = ORDER.indexOf(level); for (const id of ids) if (!(ORDER.indexOf(lv[id]) >= low)) lv[id] = level; save('levels', lv);          // (for the achievements)
    done[k] = Object.assign({ turns, best, level, newBest: best == null || turns < best }, ms === null ? null : { ms, fast, newFast: fast == null || ms < fast }); save('recorded', done);
  }

  // the achievements that a level below this game's lowest ends (Patrick, January 1, 2027): Settings asks first. Below Hard the ones on Hard, below Normal the others that a win gives; of the fast ones, those this game
  // can still get (their ids say how many turns or minutes: achievements.js). The Pokédex's go on at any level
  function lowers(g, to) {
    const was = ORDER.indexOf(g.low || g.ai), is = ORDER.indexOf(to), ms = watch.ms(), fast = (kind, n) => (kind === 'turns' ? g.turn <= n : ms !== null && ms < n * 60000); if (is >= was) return null;
    const lost = TL.achievements.list('pokemon-roll').map(q => q.id).filter(id => { const f = /^(turns|time)-(\d+)$/.exec(id); return /^hard-/.test(id) ? was > 1 : is < 1 && (f ? fast(f[1], +f[2]) : /^(beat-|champion$)/.test(id)); });
    return TL.achievements.giveUp('pokemon-roll', lost, D.ai[to].label, D.ai[g.ai].label);
  }

  // ---------------- what a card says ----------------
  // the keywords, in plain words (tap a status on a card to read it)
  const KW = {
    poison: ['☠ Poison', 'No damage right away. The card takes 1 damage at the end of the next round and every round after, until it is healed. It cannot stack.'],
    stun: ['💫 Stun', 'The card loses its next turn. Stunning a stunned card just refreshes it. A heal removes it.'],
    sleep: ['💤 Sleep', 'The card always loses its next turn. At the start of each round after that, a die is rolled for it: on 4-6 it wakes up and acts normally that round, on 1-3 it stays asleep and loses that turn too. It wakes at once if an attack hurts it (pierce too) or if it is healed. A sleeping card cannot be put to sleep again.'],
    dodge: ['💨 Dodge', 'Only for the card that used it. The first attack against it this round misses completely: no damage (pierce too) and no status, and nothing it would trigger happens. Later attacks that round hit normally. It protects the card for the whole round, whenever its own move happens.'],
    freeze: ['❄ Freeze', 'At the end of the round, whoever froze the card chooses whether it keeps the same die number next round (no reroll). Lock in a bad roll, or let a good one go.'],
    charge: ['⚡ Charge', 'Next round every number on this card\'s move goes up by 1 per charge: attacks, pierce, heals, blocks, counters and recoil. Charges stack, arrive at the end of the round and are all used next round. A blank roll wastes them. "charge ◀▶" charges its neighbours instead.'],
  };
  const statuses = u => { const out = [], ch = (u.chargeNow || 0) + (u.chargeNext || 0); if (u.asleep) out.push(['sleep']); else if (u.skip || u.skipNext) out.push(['stun']); if (u.poison || u.poisonNew) out.push(['poison']); if (u.dodging) out.push(['dodge']); if (u.frozen != null || u.fzBy != null) out.push(['freeze']); if (ch > 0) out.push(['charge', ch]); return out; };
  // a frozen die is ice, on its card and among your dice, and a touch on it says why it stays (Patrick, January 1, 2027: "Be sure to make it clear when a die is frozen")
  const ICE = { colour: '#a9e6ff', ink: '#0b4a7a' }, iceWords = (b, u) => `❄ ${C[u.id].name}’s die is frozen: it keeps its ${b.dice[u.side][b.asg[u.side][u.uid].dice[0]]} this round. You can’t move or reroll it.`;
  // while a round is played back, a token lands with the step that brings it, not before
  function shownStatuses(p, u, b) {
    if (!p) return statuses(u); const seen = new Set(p.shown), cur = p.cur, came = cur && p.beat >= 2 ? cur.evs.concat(p.beat >= 3 ? cur.end || [] : []) : [], soon = new Set(stepsOf(b).filter(x => !seen.has(x.key) || x.key === (cur || {}).key).flatMap(x => x.evs.concat(x.end || [])).concat(b.ask ? b.events : []).filter(e => e.u === u.uid && (e.t === 'skip' || e.t === 'status') && !came.some(c => c.u === e.u && c.t === e.t && c.st === e.st)).map(e => (e.t === 'skip' ? 'stun' : e.st)));
    const old = { stun: u.skip, sleep: u.skip, charge: u.chargeNow, freeze: u.frozen != null }; return statuses(u).filter(([k]) => old[k] || !soon.has(k));
  }
  const tell = (h, p) => ({ open: 'told', arg: { h, p }, over: true });
  // a status is a token lying on the card's picture, the same piece as in the box (pieces.js), and it drops onto it (Patrick, December 30, 2026)
  const lies = (k, n, o) => Object.assign({ is: 'token', of: k, look: 'stk', text: n > 1 ? '×' + n : undefined }, o), DROP = { ms: 420, ease: 'cubic-bezier(.3,1.5,.5,1)', keys: [{ transform: 'translateY(-60%) rotate(-24deg) scale(1.9)', opacity: 0 }, { transform: 'none', opacity: 1 }] };
  // an ability in plain words: "-1d" is "-1 damage", "2h" is "2 heal", the arrows become ◀ ▲ ▶
  const abText = s => String(s)
    .replace(/^Immune to (.+)$/, (m, x) => 'Takes ' + R.typeShield + ' less damage from ' + x + ' attacks')
    .replace(/When enemies enter this column, (\d+)d/g, 'When enemies enter this column: ➜ them $1 💥')
    .replace(/-(\d+)d from matchup/g, 'takes $1 less damage from the card across').replace(/-(\d+)d\b/g, '$1 counter')
    .replace(/(\d+)c\b/g, '$1 counter').replace(/max h\b/g, 'max health').replace(/\b(at|below) (\d+)h\b/g, '$1 $2 health')
    .replace(/(\d+)a\b/g, '$1 attack').replace(/(\d+)b\b/g, '$1 block').replace(/(\d+)h\b/g, '$1 heal').replace(/(\d+)d\b/g, '$1 💥')
    .replace(/[<>^]+/g, m => m.replace(/</g, '◀').replace(/>/g, '▶').replace(/\^/g, '▲')).replace(/\bv\b/g, '▼');
  // a move with a small picture for attack, heal, block, counter and pierce, arrows as glyphs, numbers as numbers; {look|words} is a part inside it
  const ICON = { a: '⚔', h: '♥', b: '🛡', c: '↩', p: '🗡' }, GLYPH = { '<': '◀', '>': '▶', '^': '▲', v: '▼' };
  const glyphs = s => s.trim().replace(/^over\s+/, '÷ ').split(/\s*(?:or|and\/or|and)\s*/).map(g => g.replace(/\s+/g, '').split('').map(c => GLYPH[c] || c).join('')).join('{orw|/}');
  const moveText = s => (/^Use the 6 move/i.test(s) ? 'Copies the 6 across' : String(s)
    .replace(/(\+?)(\d+)([abchp])(\s+drain)?(\s+(?:over\s+)?[<>^v][<>^v ]*(?:(?:or|and\/or|and)\s*[<>^v][<>^v ]*)*)?/g, (m, plus, n, k, drain, to) => `{gm gm-${k}|${plus ? '{sm|+}' : ''}{b|${n}}{ic|${ICON[k]}}${drain ? ' {sm|drain}' : ''}${to ? `{ag|${glyphs(to)}}` : ''}}`)
    .replace(/\b(poison|stun|sleep|freeze)(\s+[<>^v][<>^v ]*(?:(?:or|and\/or|and)\s*[<>^v][<>^v ]*)*)(?=,|$)/gi, (m, st, to) => `${st} {ag|${glyphs(to)}}`)          // (a status may choose its cards too)
    .replace(/recoil\s*(\d+)/gi, '{gm|{b|$1} Recoil}').replace(/\bcharge\b(\s*<>)?/gi, (m, nb) => '⚡ Charge' + (nb ? ' {ag|◀▶}' : ''))
    .replace(/\bpoison\b/gi, '☠ Poison').replace(/\bstun\b/gi, '💫 Stun').replace(/\bsleep\b/gi, '💤 Sleep').replace(/\bfreeze\b/gi, '❄ Freeze').replace(/\bdodge\b/gi, '💨 Dodge')
    .replace(/\bpick (\d+)/g, ' {sm|any $1}').replace(/,\s*/g, '\n').replace(/(\}|\s)or\s+(?=\{gm)/g, '$1\n{orw|or} '));          // (the main effect first; what goes with it, or the other half of an "or", on the next line)
  const parsed = new Map();
  function moveParts(s) {
    if (parsed.has(s)) return parsed.get(s); const str = moveText(s); let i = 0;
    const read = () => { const out = []; let w = ''; const end = () => { if (w) out.push(w); w = ''; }; while (i < str.length && str[i] !== '}') { if (str[i] === '{') { end(); const j = str.indexOf('|', i), look = str.slice(i + 1, j); i = j + 1; out.push(box(look, read())); i++; } else w += str[i++]; } end(); return out; };
    const x = read(); parsed.set(s, x); return x;
  }
  // what a part of a big card is and does, in words
  const offWord = (o, k) => (o === 0 ? (k === 'a' ? 'the card across' : 'itself') : Math.abs(o) === 1 ? (k === 'a' ? 'the opposing card in the column to the ' : 'the ally in the column to the ') + (o < 0 ? 'left' : 'right') : (k === 'a' ? 'the opposing card ' : 'the ally ') + Math.abs(o) + ' columns to the ' + (o < 0 ? 'left' : 'right'));
  const targets = (sp, k) => { if (!sp) return ''; if (sp.pick) return k === 'a' || k === 's' ? ` any ${sp.pick} enemy cards` : ` any ${sp.pick} of your cards`; const grp = g => g.map(o => offWord(o, k)).join(' and '); return sp.spread ? ' split among ' + grp(sp.opts.flat().filter((x, i, a) => a.indexOf(x) === i)) : sp.all ? ' ' + grp(sp.opts[0]) : ' ' + sp.opts.map(grp).join(', or ') + ' (your choice)'; };
  function moveWords(str) {
    if (/^Use the 6 move/i.test(str)) return 'Metronome: use the 6 move of the card across from it. If no card is across, nothing happens.';
    const mv = E.parseMove(str); if (!mv) return '';
    const words = f => {
      const n = f.n, pre = f.bonus ? 'Also ' : '';
      if (f.k === 'a') return pre + `${f.pierce ? 'pierces' : 'deals'} ${n} damage to` + targets(f.spec, 'a') + (f.pierce ? ' (blocks and counters cannot stop it)' : '') + (f.drain ? ', then heals itself for the damage it really dealt' : '') + ((f.sts || []).length ? '; every card it hits is also ' + f.sts.map(x => ({ poison: 'poisoned', stun: 'stunned', freeze: 'frozen' }[x])).join(' and ') : '');
      if (f.k === 'h') return pre + `heals ${n} on` + targets(f.spec, 'h') + ' (and removes every status)';
      if (f.k === 'b') return (f.counter ? `counters ${n}: soaks up to ${n} damage aimed at` : `blocks ${n} damage aimed at`) + targets(f.spec, 'b') + (f.counter ? ' and sends it back to the attacker' : '');
      if (f.k === 'd') return `takes ${n} recoil damage itself (it cannot be blocked)`;
      if (f.k === 's') return f.self ? { poison: 'poisons itself', stun: 'stuns itself', sleep: 'falls asleep (Rest)', freeze: 'freezes itself' }[f.st] : { poison: 'poisons', stun: 'stuns', sleep: 'puts to sleep', freeze: 'freezes' }[f.st] + targets(f.spec, 'a');
      if (f.k === 'o') return 'dodges: the first attack against it this round misses completely';
      if (f.k === 'g') return 'charges' + (f.spec.opts[0].length > 1 || f.spec.opts[0][0] !== 0 ? ' its neighbours' : ' itself') + ': next round every number goes up by 1';
      return '';
    };
    return mv.clauses.map(cl => 'This card ' + cl.map(words).filter(Boolean).join(', and ')).join('\n— or —\n');
  }
  function explain(id, p, i) {
    const c = C[id], e = el(c.type);
    if (p === 'mv') { const s = c.moves[i - 1], nm = E.moveName(c, i), me = c.movEls && c.movEls[i - 1]; return { h: `Move on a ${i}${nm ? ': ' + nm : ''}`, p: s ? `${moveWords(s)}\n\nIt is used when this card's die shows **${i}**.${me ? '\nIts colour: ' + el(big1(me)).icon + ' ' + me + ' (a move of the element it hits is twice as good against a card weak to it).' : ''}` : 'No move on this number: the card does nothing.' }; }
    if (p === 'ab') { const more = c.ability && D.abilityDetails && D.abilityDetails[String(c.ability).trim()]; return { h: 'Ability', p: c.ability ? `**${abText(c.ability)}**${more ? `\n\n${abText(more)}` : ''}` : 'This card has no ability.' }; }
    if (p === 'hp') return { h: '♥ Health', p: `${c.hp} health. At 0 the card is knocked out when the round ends, by the card that brought it to 0. A round is played from left to right. Everyone is back at full health for the next battle.` };
    if (p === 'el') return { h: `${e.icon} ${c.type}`, p: `This card is ${c.type}. A heal move the same element as the card it heals is twice as good, and so is a counter against an attack of its own element.` };
    return { h: `Weak to ${c.weak}`, p: D.elements[c.weak] ? `Attacks of the ${c.weak} element do double damage to this card.` : c.weak === 'Enemy Heals' ? 'This card is weak to healing: an enemy heal can be aimed at it and hurts it for double.' : '' };
  }

  // ---------------- THE card: one design at every size ----------------
  // u: { id, sh, … } (a card you own, or one in a fight). o: cw (how wide), face (the number lit), pf (a number on offer), die (the die on it: { v, piece, land, tap }), mark (a cover),
  // hp, down (health counts to where it is), chg (what just happened to it), statuses, ab (its ability can be used), big (tap a part of it to read what it does), anim ('once', 'loop'; at: which film; fresh),
  // sel, foe, ko, cls, kids, and anything a part may have
  const hash = k => { let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return h; };
  const film = id => D.anim && D.anim[C[id].dex], length = f => sum(f.enter.concat(f.idle).map(x => x[1])) || 1;
  const STAR = [[8, 12], [86, 16], [14, 76], [82, 70], [50, 40]].map(([x, y], i) => box('star', '✦', { style: { left: x + '%', top: y + '%', fontSize: 12 + (i % 3) * 4 + 'px', animationDelay: (i * .3).toFixed(1) + 's' } }));
  function card(u, o = {}) {
    const c = C[u.id], e = el(c.type), cw = o.cw || 180, sh = !!u.sh, mx = u.max || c.hp + (sh ? R.shinyHp : 0), hp = o.hp != null ? o.hp : u.hp != null ? u.hp : mx, now = Math.max(0, o.now != null ? o.now : hp);
    const pct = Math.max(0, Math.min(100, hp / mx * 100)), read = (p, i) => (o.big ? { open: 'explain', arg: { id: u.id, p, i }, over: true } : null), f = film(u.id);
    const moves = [5, 2, 4, 1, 3, 0].map(i => { const m = c.moves[i], me = m && c.movEls && c.movEls[i] ? el(big1(c.movEls[i])) : null, size = !m ? '' : /^\d+[abh]$/.test(m) ? ' sz1' : /^\d+[abhp]\s+[<>^v][<>^v ]*$/.test(m) ? ' sz2' : m.split(',').length > 2 || /\+\d/.test(m) ? ' sz3' : '';
      return box('f' + (m ? '' : ' blank') + (me ? ' elm' : '') + (o.face === i + 1 ? ' hot' : '') + (o.pf === i + 1 && o.face !== i + 1 ? ' pick' : '') + size, [box('n', String(i + 1)), box('mt', m ? moveParts(m) : null), me ? box('eic', me.icon) : null], Object.assign({ style: me ? { '--mc': me.color, '--mb': me.bg } : undefined }, read('mv', i + 1))); });
    const weak = D.elements[c.weak] ? [el(c.weak).color, `weak: ${el(c.weak).icon} ${c.weak} ×2`] : c.weak === 'Enemy Heals' ? ['#d81b60', 'weak: ❤️ Enemy heals ×2'] : null;
    const still = mon(u.id, sh), picture = o.anim && f ? { is: 'sprite', src: still, label: c.name, strip: png(f[sh ? 's' : 'n']), frames: f.f, size: f.w, box: f.box, play: o.anim === 'once' ? f.enter : f.enter.concat(f.idle), once: o.anim === 'once', start: o.at || 'c' + u.id + ':' + (sh ? 1 : 0), phase: o.fresh ? 0 : hash('c' + u.id + ':' + (sh ? 1 : 0) + ':1'), anew: o.fresh } : pic(still);
    const tall = o.tall, nm = c.name.length > 10 ? .095 : c.name.length > 8 ? .108 : .125, ab = c.ability ? abText(c.ability) : 'No ability', abf = !c.ability ? null : c.ability.length > 80 ? .04 : c.ability.length > 60 ? .044 : .05, d = o.die, count = o.key && o.down ? { is: 'count', look: 'hpn', key: o.key + '-hp', value: now, down: true, step: n => Math.min(260, 700 / n), delay: 140 } : box('hpn', String(now));
    const { cw: _1, face: _2, pf: _3, die: _4, mark, hp: _5, now: _6, down: _7, chg, statuses: sts, uid: _11, ab: able, big, anim: _8, at: _9, fresh: _10, sel, foe, ko, cls, kids, style, held, tall: _12, ...more } = o;
    return Object.assign(box(`card grid${tall ? ' tall' : ''}${sh ? ' shiny' : ''}${foe ? ' foe' : ''}${ko ? ' ko' : ''}${sel ? ' sel' : ''}${cls ? ' ' + cls : ''}`, [
      box('wkt2', [box('wt', `${e.icon} ${c.type}`, Object.assign({ style: { background: e.bg } }, read('el'))), weak ? box('ww', weak[1], Object.assign({ style: { background: weak[0] } }, read('wk'))) : box('ww')]),
      box('cbox', [
        box('art', [picture, sh ? STAR : null, mark ? box('mark', mark) : null,
          d ? box('dbadge' + (d.land ? ' land' : '') + (d.ice ? ' iced' : ''), d.ice ? [String(d.v), box('frost', '❄')] : String(d.v), Object.assign({ key: 'die-on' }, d.piece ? { piece: d.piece } : null, d.tap ? { run: d.tap } : d.no ? { run: d.no, quick: true } : null)) : null]),
        box('nm', c.name + (sh ? ' ✨' : ''), { style: { fontSize: tall ? Math.min(15, Math.floor(tall.w * 15.4 / (c.name.length + (sh ? 2.4 : 0))) / 10) + 'px' : `calc(var(--cw)*${nm})` } }),
        box('side', [box('hprow', [box('hpc' + (pct <= 33 ? ' lo' : pct <= 66 ? ' mid' : ''), ['♥ ', count, sm('/' + mx)], read('hp')), chg ? box('hpchg' + (chg.heal ? ' up' : ''), [(chg.heal ? '+' : '−') + chg.n]) : null]), chg ? null : box('lv', 'Lv ' + lvName(c.level))]),
      ]),
      box('ab' + (able ? ' ' + able.state + (able.on ? ' on' : '') : ''), ab, Object.assign({ style: abf ? { fontSize: `calc(var(--cw)*${abf}) !important` } : undefined }, able && able.state === 'ready' ? { run: able.run } : read('ab'))),
      box('faces', moves), sts && sts.length ? box('sts n' + Math.min(3, sts.length), sts.map(([k, n]) => lies(k, n, Object.assign({ key: o.key && o.key + '-st-' + k, enter: DROP }, o.uid === undefined ? null : { open: 'status', arg: { uid: o.uid, k }, over: true })))) : null, kids,
    ], { style: Object.assign({ '--cw': cw + 'px', '--bg': e.bg, '--c': e.color }, tall ? { '--w': tall.w + 'px', '--th': tall.h + 'px' } : null, style), shrink: { key: 'pr:' + u.id + ':' + cw + (tall ? 'T' + tall.w + ',' + tall.h : ''), of: '.faces', least: tall ? .6 : undefined }, hold: big || held === false ? undefined : t => t.open('big', { id: u.id, sh: u.sh }, true) }), more);
  }
  // the Pokédex's ball on a card that has been yours, in any game: where you choose a card to catch, and behind the i of a place (Patrick, December 31, 2026)
  const been = () => box('been', box('pbi'), { label: 'Caught before' });
  const looping = { anim: 'loop' }, biggest = (t, below, most) => Math.max(200, Math.min(most, t.W - 24, Math.floor((t.H - below) / CH)));
  // a deck as a pile: a few cards under the top one, and how many are left
  const pile = (top, pw, o = {}) => box('pile', [[3, 2, 1].filter(i => i <= (o.count == null ? 3 : Math.max(0, Math.min(3, o.count - 1)))).map(i => box('layer pl' + i, null, { style: { background: o.dark || '#222' } })), box('ptop', top), o.count != null && !o.plain ? box('pcount', String(o.count)) : null], { style: { '--pw': pw + 'px' }, key: o.key, enter: o.enter });
  const deck = (loc, pw, o) => pile(draw('back', loc), pw, Object.assign({ dark: A.deckColours(loc)[0] }, o));
  // "Your cards": a pile with your starter on top; a touch, and they fly out of it (the sheet `coll`)
  const partner = g => g.coll.find(c => c.starter) || g.coll[0], mine = g => { const p = partner(g); return [p].concat(teamOf(g).filter(c => c !== p)); };          // (your starter lies first, so the card that flies out of the pile is always one you see land)
  const myPile = (t, g) => { const out = t.lent('coll'); return btn('', 'mypile' + out.look, { style: out.style, kids: [box('layer m3'), box('layer m2'), box('mtop t-ptop', card(partner(g), { cw: 46, held: false, key: 'mypile-top' })), box('pcount', String(g.coll.length))], key: 'mypile', label: 'Your cards', open: 'coll' }); };
  // the corner of the map and of the screens where you choose a card: your cards, and the menu
  const corner = (t, g) => [box('topl', t.menuButton({ key: 'menu' })), box('topr', myPile(t, g))];
  // a legendary in the wild is on the map: its picture in a round pin, whose point is on the deck it hides in. You always know where it is. A touch shows them all, each with its place (the sheet `legends`; Patrick, January 1, 2027)
  const shinyOf = (g, id) => ((g.sh || {})[id] && (keep('dexshiny') || {})[id] ? 1 : 0), legPin = (g, id) => box('legpin', [box('legping'), box('legface', pic(mon(id, shinyOf(g, id)), 'pix'))], { open: 'legends', label: C[id].name + ': a legendary in the wild', key: 'legpin' + id });
  // do you know where a card lives? And why you do or don't: what every "location unknown" says when you touch it
  const placeKnown = id => !!((keep('dexfound2') || {})[id] || []).length, HOWKNOWN = 'You learn where a Pokémon lives by meeting it there in the wild, or when a legendary is spotted there. Getting it from Bill or the Fighting Dojo, or beating a trainer who has it, doesn’t tell you, unless it’s a legendary. What you learn stays in your Pokédex, in every game you play.', NOPLACE = 'linear-gradient(#37474f,#1c262b)';
  const eye = (id, label, o) => box('eye', 'i', Object.assign({ open: 'eye', arg: { id }, label }, o));

  // ---------------- the map ----------------
  const SLOTS = { E: { name: 'Elite Four member', ids: ['E1', 'E2', 'E3'] }, F: { name: 'Secret last opponent', ids: ['F1', 'F2', 'F3'] } };
  const slotOf = n => (n.final ? 'F' : n.elite ? 'E' : null), secret = (g, n) => (n.final ? !g.done.E4 || (g.notes || []).includes('rivals') : n.elite ? !(E.unlocked(g, n) || g.done[n.id]) : false);          // (the place does not say who it holds until it opens)
  const shown = g => n => (!n.elite || !g.elite || g.elite === n.id) && (!n.final || !g.final || g.final === n.id);          // the whole road is on show from the start
  const needs = (g, n) => (n.badges ? 'Win ' + n.badges + ' gym badges first' : n.needs.length ? 'Beat ' + n.needs.filter(id => shown(g)(node(id))).map(id => node(id).name).join(n.any ? ' or ' : ' and ') + ' first' : 'Open from the start');
  const K = PokemonRollKanto, { BW, BH, DW, DH } = K;          // (a trainer's building and a deck, in the map's units)
  // what still shuts a place, in a word or two: the tag on it
  const shut = (g, n) => { const l = n.needs.filter(id => shown(g)(node(id)) && !g.done[id]); return l.length > 2 || l.some(id => node(id).elite) ? 'Elite Four' : l.map(id => node(id).name).join(n.any ? ' or ' : ', '); };
  const DEAL = 'cubic-bezier(.2,.8,.3,1)';
  // how the map lies: Kanto as high as the screen; the rest of it is to the side
  // (on the main menu it lies under the buttons, as big as the room there; what does not fit runs off its edges)
  function road(t, g, menu) { const H = viewH(t), k = menu ? Math.max((t.W - 16) / K.W, Math.min(1, (H - (t.W > H ? 330 : t.W < 700 ? 480 : 490)) / K.H)) : H / K.H, high = Math.round(K.H * k); return { all: D.nodes.filter(shown(g)), high, k, h: K.H, w: K.W }; }
  function map(t, g, menu) {
    // the camera comes closer to the map on the main menu, which knows of nobody beaten; then your road is filled in, from left to right (reveal)
    const now = g, shows = menu ? null : reveal(t, g); if (shows) g = Object.assign({}, g, { done: shows.done, visitors: shows.left ? [] : g.visitors });
    const M = road(t, g, menu), { all, k, h, w } = M, guests = (g.visitors || []).map(id => E.visitorNode(id)).filter(Boolean);
    const go = n => (menu ? {} : { run: t => visit(t, n) }), dealing = menu && t.v.deal !== false && !t.comes;
    const tile = (id, look, [cx, cy], [tw, th], kids, o) => { const x = cx - tw / 2, y = cy - th / 2; return btn('', 'place ' + look, Object.assign({ key: 'at-' + id, kids, style: { left: x + 'px', top: y + 'px' }, _x: x, _y: y }, o)); };
    // a building: a roof in its own colour, the whole picture, and the name on a plate under it (a wild place is a pile of cards, so the two cannot be mistaken for each other)
    const house = (id, look, colour, picture, words, more, o) => tile(id, 'bld ' + look, K.SPOT[id] || K.at(node(id)), [BW, BH], [draw('roof', [colour, /visitor/.test(look)], 'roof'), box('bpic', picture), box('bname', words), /next/.test(look) ? box('bnow') : null, more], o);
    const lock = n => box('lktag', '🔒 ' + shut(g, n)), info = (n, label) => (menu ? box('eye', 'i') : eye(n.id, label));
    const wild = menu || ((g.notes || [])[0] || '').startsWith('dexdone:') ? [] : E.wildLegends(g), pins = loc => wild.filter(id => C[id].loc === loc).map(id => legPin(g, id));
    const tiles = all.concat(guests).map(n => {
      if (n.kind === 'visitor') return house(n.id, 'visitor next', '#3949ab', A.hasScene(n.art) ? draw('portrait', n.art) : pic(who(n.art)), n.name, box('vbang', '!'), menu ? {} : { open: 'eye', arg: { id: n.id } });          // (a touch says who it is and asks, so nothing else has to)
      const open = E.unlocked(g, n), done = n.kind !== 'loc' && g.done[n.id];
      if (n.kind === 'loc') return tile(n.id, 'deck' + (open ? '' : ' lock'), K.at(n), [DW, DH], [deck(n.loc, DW), open ? null : lock(n), info(n, 'What is left in this deck'), pins(n.loc)], Object.assign({ label: n.name + ', ' + E.deckSize(g, n.loc) + ' cards' }, go(n)));
      const hid = !!slotOf(n) && secret(g, n);
      return house(n.id, (open ? '' : 'lock') + (done ? ' done' : '') + (open && !done ? ' next' : ''), hid ? '#78909c' : n.color || '#78909c', draw('trainer', [n.id, n.color || '#78909c', hid]), hid ? '???' : n.name, [open || done ? null : lock(n), done ? box('ck', draw('done'), { key: 'ck-' + n.id, enter: shows ? STAMP : undefined }) : null, info(n, hid ? 'Who could this be?' : 'Their team')], Object.assign({ label: hid ? 'A mystery opponent' : n.name }, go(n)));
    }).filter(Boolean);
    // it opens where you were last (while there is something to do there), else at the next leader
    const last = t.v.last && (/^V_/.test(t.v.last) ? guests.find(n => n.id === t.v.last) : all.find(n => n.id === t.v.last && !now.done[n.id])), next = last || all.find(n => n.kind === 'boss' && !now.done[n.id] && E.unlocked(now, n)), opensAt = next ? Math.max(0, Math.min(w * k - t.W, (K.SPOT[next.id] || K.at(next))[0] * k - t.W / 2)) : 0;
    // the map rolls out over the table, and what stands on it is put down behind the roll; what you have done then lights up
    const off = Math.round(Math.max(0, Math.min(w * k - (t.W - 16), (menu ? 780 : 0) * k - (t.W - 16) / 2))), left = (menu ? off : opensAt) / k, mat = TL.mat({ w, h, key: 'roads', from: left, to: left + t.W / k, roll: 110 }), ms = 900, delay = menu ? 250 : 120, move = menu ? dealing : !t.v.near; let won = 0;
    if (move) for (const x of tiles) {
      const after = mat.at(x._x, ms, delay), seen = x._x > left - BW && x._x < left + t.W / k; if (!seen) continue; const done = !menu && / done/.test(x.look) ? won++ : -1, fall = [{ transform: 'translateY(-110px) scale(1.3)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1, offset: done < 0 ? .7 : .4 }, { transform: 'scale(1.05,.95)', offset: done < 0 ? .82 : .5 }];
      x.enter = { keys: fall.concat(done < 0 ? [{ transform: 'none', opacity: 1 }] : [{ transform: 'none', offset: .6 }, { transform: 'scale(1.16) rotate(-3deg)', offset: .8 }, { transform: 'none', opacity: 1 }]), ms: done < 0 ? 420 : 760, delay: after + Math.round(x._y / h * 160), ease: 'ease-out' };
    }
    const routes = box('routes', draw('routes', [Object.keys(g.done).filter(id => g.done[id]).map(id => (node(id).elite ? 'E' : id))]), { key: 'routes', enter: move ? { keys: [{ opacity: 0 }, { opacity: 1 }], ms: 350, delay: delay + ms * .8, ease: 'ease' } : undefined });
    const inner = [box('mapsp', null, { style: { width: Math.round(w * k) + (menu || t.H >= 500 ? 0 : 120) + 'px', height: Math.round(h * k) + 'px' } }), box('mapin', [mat.parts([draw('kanto')], move ? { ms, delay } : {}), routes, tiles], { key: 'kanto', style: { width: w + 'px', height: h + 'px', transform: `scale(${k})` } })];
    if (menu) return box('mapwrap mmapbox', box('mmin', inner, { style: { left: -off + 'px' } }), { style: { height: M.high + 'px' } });
    return [t.comes ? null : box('top maptop', corner(t, g), { key: 'top' + (t.v.trip || 0), enter: { keys: [{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 1, transform: 'none' }], ms: 400, delay: 250, ease: 'ease' } }),
      { is: 'scroll', look: 'mapwrap', key: 'road' + (t.v.trip || 0), kids: inner, side: { at: opensAt } }];
  }
  const STAMP = { ms: 420, ease: 'cubic-bezier(.2,1.5,.4,1)', keys: [{ transform: 'scale(2.6) rotate(-30deg)', opacity: 0 }, { transform: 'none', opacity: 1 }] };
  // a saved game, opened: whom you have beaten, in the order of the road, up to where the filling in has come (v.show: how many steps of it; null: all of it is there)
  function reveal(t, g) {
    const v = t.v; if (v.show == null && !t.comes) return null; const at = v.show || 0, x = n => (K.SPOT[n.id] || K.at(n))[0], order = D.nodes.filter(n => g.done[n.id]).sort((a, b) => x(a) - x(b));
    const m = t.at('roads'), left = m && m.w && !t.comes ? (m.w / 2 - m.x) / (m.w / K.W) - BW : -1e9, near = order.filter(n => x(n) >= left), far = order.length - near.length, by = Math.max(1, Math.ceil(near.length / 8));          // (what lies further back than the screen shows is there at once)
    const n = t.comes || !at ? 0 : Math.min(order.length, far + at * by); return { done: Object.fromEntries(order.slice(0, n).map(q => [q.id, g.done[q.id]])), left: order.length - n };
  }
  // the trainer in their room, without it: where their picture stands on the building (the room is 160 wide, the picture 132 of it), or null
  function figure(t, n) { const a = face(n) && t.at('at-' + n.id), k = a && a.w / BW, room = 148 / 160; return a && a.w ? { x: a.x + (4 + (14 + 66) * room - BW / 2) * k, y: a.y + (38 + (6 + 66) * room - BH / 2) * k, w: 132 * room * k } : null; }
  // you picked a place: everything else is swept away, and the map rolls up; the table is free for the fight. A deck rises and slides over to be the deck beside the fight; of a trainer
  // only their picture is left, while the room, the roof and the name fade away, and then it goes to their place in the fight as one piece (`arrives`; Patrick, December 31, 2026)
  function visit(t, n) {
    const g = t.view.g; if (t.comes) return; t.v.show = null;
    if (slotOf(n) && secret(g, n)) return t.toast(n.final ? 'A mystery opponent: beat Lance first' : 'A mystery opponent: beat Giovanni first');
    if (!E.unlocked(g, n)) return t.toast(needs(g, n));
    if (n.kind !== 'loc' && n.kind !== 'visitor' && g.done[n.id]) return t.toast('You already beat them!');
    if (n.kind === 'loc' && !E.deckSize(g, n.loc)) return t.toast('That deck is empty');
    t.v.last = n.id; const me = 'at-' + n.id, go = (t, swept) => { t.v.swept = !!swept; t.v.from = n.kind === 'loc' ? t.at(me) : figure(t, n); act(t, { t: 'go', node: n.id }); }, others = D.nodes.filter(shown(g)).map(x => x.id).concat((g.visitors || []).map(id => (E.visitorNode(id) || {}).id)).map(id => 'at-' + id).filter(k => k !== me);
    if (!t.film('sweep', { ms: 980, make(at) {
      const fig = n.kind === 'loc' ? null : figure(t, n), a = at(me), m = at('roads'), k = m.w / K.W, side = m.w / 2 - m.x, gone = k => { const b = at(k); if (!b) return null; const dx = b.x - a.x, dy = b.y - a.y, q = 1500 / (Math.hypot(dx, dy) || 1); return { on: k, moves: [{ ms: 560, ease: 'cubic-bezier(.55,0,.9,.55)', keys: [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * q * .5}px,${dy * q * .5}px) rotate(${dx >= 0 ? 24 : -24}deg) scale(.55)`, opacity: 0 }] }] }; };
      return others.map(gone).filter(Boolean).concat(['routes', 'top' + (t.v.trip || 0)].concat(E.wildLegends(g).map(id => 'legpin' + id)).map(k => ({ on: k, moves: [{ ms: 260, ease: 'ease', keys: [{ opacity: 1 }, { opacity: 0 }] }] })), TL.mat({ w: K.W, h: K.H, key: 'roads', from: side / k, to: (side + t.W) / k, roll: 110 }).up(620, 320), fig ? [{ on: me, moves: [{ ms: 420, delay: 160, ease: 'ease', keys: [{ opacity: 1 }, { opacity: 0 }] }] }, Object.assign({ look: 'figure', kids: pic(face(n)), moves: [{ ms: 160, ease: 'linear', keys: [{ opacity: 0 }, { opacity: 1 }] }] }, fig)] : { on: me, moves: [{ ms: 320, ease: 'ease-out', keys: [{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.12)' }] }] });
    }, landed: t => go(t, true) })) go(t);
  }

  // ---------------- a fight ----------------
  const act = (t, a) => { const r = t.play({ move: 'act', args: { a } }); return !!r.ok; };
  const unitKey = (g, uid) => 'u' + g.turn + '-' + uid, unitPiece = u => P.cardPiece('unit', u.uid, u.id, u.sh), handId = c => (c.hid != null ? c.hid : c.uid), handPiece = c => P.cardPiece('hand', handId(c), c.id, c.sh);
  const PHASE = { heal: '✚ Healing', attack: '⚔️ Attacks', block: '🛡 Blocks', damage: '💥 Damage' };
  // would this card of yours be put against one whose element it is weak to?
  const weakTo = (b, id, col) => { const f = b.cols[col] && b.cols[col][1] != null ? E.U(b, b.cols[col][1]) : null; return f && String(C[id].weak).toLowerCase() === C[f.id].type.toLowerCase() ? f : null; };
  const inHand = (b, k) => E.handOf(b, 0).find(c => handId(c) === k);
  // nothing to decide: every die shows the same number, there are enough for every card, and there is nothing to use on them
  function noDecision(b) {
    if (b.stage !== 'assign') return false; const hd = b.dice[0], us = E.living(b, 0).filter(x => !x.skip);
    if (!hd.length || !us.length || hd.some(v => v !== hd[0]) || hd.length < us.length) return false;
    if (b.rr[0] > 0 || (b.bonus && b.bonus[0] > 0) || ((b.rrFace || [])[0] || []).includes(hd[0])) return false;
    return !us.some(x => E.tags(x).some(q => ['mover', 'swapper', 'setDie', 'incDie', 'turnDie', 'addDie', 'swapOnce', 'ditto', 'retype'].includes(q.t) || (q.t === 'onceA' && !x.onceUsed)));
  }
  // every die still to give out shows the same number and there are enough of them: one tap can hand them all out
  function canHandOut(b) { if (b.stage !== 'assign' || !b.gmReady) return false; const used = E.assignedDice(b, 0), free = b.dice[0].map((v, i) => i).filter(i => !used.has(i)), us = E.living(b, 0).filter(x => !x.skip && !b.asg[0][x.uid]), lk = (b.locked && b.locked[0]) || {}; if (b.rr[0] > 0 && free.some(i => !lk[i])) return false; return us.length > 0 && free.length >= us.length && free.every(i => b.dice[0][i] === b.dice[0][free[0]]); }
  // how many Pokémon each side has left: a ball for each, and a crossed one for each that has fallen (a trainer's best is always the last). p: the round being played back; a ball is crossed as its card falls there, not before
  function balls(b, sd, p) {
    const falls = u => b.events.some(e => e.t === 'ko' && e.u === u.uid), down = u => u.ko && !(p && falls(u) && !shownOn(p, u.uid).ko);
    const fallen = b.units.filter(u => u.side === sd && down(u) && !u.recalled && !u.gone).length, raw = b.units.filter(u => u.side === sd && !down(u)).length + (b.rsv && b.rsv[sd] ? b.rsv[sd].length : 0) + (b.stage === 'place' ? b.hand[sd].length : 0), alive = b.cap0 != null && sd === 0 ? Math.max(0, Math.min(raw + fallen, b.cap0) - fallen) : raw;
    const some = (n, dead) => Array.from({ length: Math.max(0, n) }, () => draw('ball', dead)), best = sd === 1 && b.sigId != null ? b.units.find(u => u.side === 1 && u.id === b.sigId) : null;
    if (best && alive + fallen > 0) return box('balls', [some(fallen - (down(best) ? 1 : 0), true), some(alive - (down(best) ? 0 : 1), false), some(1, !!down(best))]);
    return box('balls', [some(fallen, true), some(alive, false)]);
  }
  // everything about the fight that the screen works out first: who may do what, and how big the cards can be
  function scene(t, g) {
    const v = t.v, b = g.battle, n = node(b.node), p = v.play, placing = b.stage === 'place', assign = b.stage === 'assign', wild = n.kind === 'loc';
    const S = { g, b, n, p, placing, assign, wild, done: b.stage === 'resolved' && !p, H: viewH(t), narrow: t.W < 700 };
    S.railP = placing && t.W >= 700; S.strips = !placing && S.narrow && S.H > t.W; S.RW = (placing && !S.railP) || S.strips ? 0 : t.W >= 1000 ? 212 : t.W >= 700 ? 160 : t.W >= 500 ? 150 : 118;
    const W = Math.min(t.W, 1000 + S.RW) - S.RW; S.HEAD = S.narrow ? 52 : placing ? 6 : 0; S.STAT = placing && S.narrow ? 78 : 0; S.LOW = S.strips ? 104 : 0; S.HB = S.strips ? S.H - S.HEAD - S.LOW : S.H;          // (strips: a phone held upright has its side bar above and below the cards, which get the whole width)
    S.mine = placing && b.pl.side === 0; S.sel = v.sel != null && b.hand[0].includes(v.sel) ? v.sel : null;
    const held = S.mine && S.sel == null && v.psel != null ? b.units.find(u => u.uid === v.psel && !u.ko) : null; S.pick = S.mine && S.sel == null && v.psel == null && !b.pl.canDraw && !b.pl.confirm && E.handOf(b, 0).length > 0 && (b.mode !== 'wild' || !b.pl.optional || E.canExpand(g)); S.slots = (S.mine && S.sel != null) || S.pick ? E.slotsFor(b, 0) : held ? E.moveOut(b, held) : []; if (!S.slots.length) S.pick = false;          // (pick: it is your turn to put one down; the open spots show before you have chosen a card: Patrick, December 31, 2026)
    S.ins = S.slots.filter(s => s.at != null).map(s => s.at);          // (where a new column could go: a spot the size of a card, or half as wide where only one more fits)
    S.moves = b.stage === 'match' && b.mt && b.mt.side === 0 ? E.matchMoves(b, 0) : []; S.msel = v.msel != null && S.moves.some(m => m.uid === v.msel) ? v.msel : null;
    const least = b.grow || (b.fcols ? 0 : b.mode === 'wild' ? b.cap : Math.max(b.need[0], b.need[1])); S.half = !!b.grow && S.ins.length > 1 && b.cols.length + 2 > b.grow;          // (as many columns as there can be: the cards never change size while you put them down)
    const m = placing ? Math.max(1, b.cols.length + (b.grow ? 0 : S.ins.length), least) : Math.max(1, b.cols.length), across = Math.floor((W - 8 - (m + 1) * 4 - m * 11) / m), mB = Math.max(1, b.cols.length, least);
    if (placing) {          // your hand is under the board, all of both to be seen, as big as there is room for, down to the edge of the screen (Patrick, December 31, 2026)
      const nH = E.handOf(b, 0).length + (b.placed ? b.placed[0] : 0), nV = Math.min(nH, 6); S.gap = 4; S.row = S.railP && t.W > S.H;          // (row: on a wide screen the cards lie side by side, about six at a time, left of the side bar; else they are fanned out)
      const hfit = S.row ? Math.floor((t.W - S.RW - 10) / 6.1) - 4 : nV > 1 ? Math.floor((t.W - 20) / (1 + (nV - 1) * .62)) : 999;
      S.fcw = Math.max(64, Math.min(320, Math.floor((W - 8 - (mB + 1) * 4 - mB * 6) / mB * 1.4), hfit, Math.floor(S.H * .3 / CH), Math.floor((S.H - S.HEAD - S.STAT - 40) / 3 / CH))); S.HH = Math.ceil(S.fcw * CH) + S.gap + 12 + (nH > 1 && nH <= 6 && !S.row ? 14 : 0); S.HB = S.H - S.HEAD - S.STAT - S.HH;
    }
    S.cw = Math.max(placing ? 50 : S.ins.length ? 90 : S.strips ? (m > 3 ? 40 : 108) : t.H < 500 ? 70 : 120, Math.min(640, across, Math.floor((S.HB - 12) / 2 / CH))); if (placing) S.fcw = Math.min(S.fcw, Math.round(S.cw * 1.4));
    // four pairs or more on a phone held upright: they all stay on the screen, so the cards are narrow, and as tall as there is room, with their six moves under each other
    if (S.strips && m > 3) S.cw = Math.floor((t.W - 8 - (m - 1) * 4) / m) - 4;
    S.tall = S.strips && m > 3 ? { w: S.cw, h: Math.min(Math.round(S.cw * 4.5), 340, Math.floor((S.HB - 34) / 2)) } : null;
    S.wait = assign && !!t.view.waits; S.rolling = t.rolling; S.asking = b.stage === 'resolving' && !!b.ask && (!p || p.waiting); S.sides = S.asking ? E.sidesOf(b) : null;
    S.haunt = S.done && E.hauntAsk(b); S.frozen = S.done && b.fzAsk && b.fzAsk.length ? E.U(b, b.fzAsk[0]) : null; S.ice = S.done && !S.haunt && !S.frozen && E.iceAsk(b); S.next = S.done && !S.haunt && !S.frozen && !S.ice;          // (next: a touch anywhere goes on)
    S.live = !(p && !p.waiting) && (!!t.tip || (S.wait ? !!(v.returning || v.slide) : !S.next));          // (the cards answer a touch: beside a first-time tip nothing goes on, but a card can still be read; before the roll, only to return one)
    return S;
  }
  const myTurn = S => S.mine && !S.p;
  // ---- one card in the fight ----
  function fighter(t, S, u) {
    const { g, b, p, assign, done, cw } = S, v = t.v, mine = u.side === 0, q = p ? shownOn(p, u.uid) : null, key = unitKey(g, u.uid), fell = u.ko && b.events.some(e => e.t === 'ko' && e.u === u.uid), ko = p ? q.ko || (u.ko && !fell) : u.ko, hp = q && q.hp != null ? q.hp : u.hp;
    const a = b.asg[u.side][u.uid], vals = a ? a.dice.map(i => b.dice[u.side][i]) : null, m = vals && E.chosenMove(b, u, vals), reveal = m && (mine || done || p), tg = E.tags(u), fixed = i => !!(b.fixed && b.fixed[0] && b.fixed[0][i]);
    let cls = '';
    if (q && q.look) cls += q.look;          // (who is in this step, and how)
    if (u.skip && !ko) cls += ' out';          // (it loses this round: grey all over, and a touch says why)
    if (hp <= 0 && !ko) cls += ' zero';
    if (q && q.falls) cls += ' kofall';
    const pair = S.asking && S.sides && S.sides.some(q => q.all.length > 1 && q.all.includes(u.uid)); if (S.asking && b.ask.kind !== 'yn' && b.ask.opts) cls += (pair ? ' both' : b.ask.opts.some(o => o.includes(u.uid)) ? ' tgt' : b.ask.uid === u.uid ? '' : ' notgt') + (b.ask.uid === u.uid ? ' asker' : ''); if (S.asking && b.ask.uid === u.uid) cls += ' act';          // (asker: whose move it is, never greyed, its move lit: Patrick, December 30, 2026)
    if ((v.returning && mine && !ko) || (v.slide && v.slide.opts.includes(u.uid)) || (S.mine && v.psel === u.uid)) cls += ' sel act';
    if (S.moves.some(q => q.uid === u.uid)) cls += S.msel === u.uid ? ' sel act' : ' sel';
    if (S.mine && mine && E.movable(b, u)) cls += ' mov';
    if (S.ice) cls += S.ice.opts.includes(u.uid) ? ' tgt' : S.ice.uid === u.uid ? '' : ' notgt';
    if (v.swap && !mine && !ko) cls += v.swap.picks.includes(u.uid) ? ' sel act' : ' sel';
    // an ability you can use is the ability box itself: lit when you can use it now, greyed when you cannot
    let ab = null; const tw = tg.find(q => ['incDie', 'setDie', 'turnDie', 'addDie'].includes(q.t)), ready = assign && !S.wait && !S.rolling, canMv = ready && mine && !ko && !u.skip && !E.blocksMove(b, 0);
    if (assign && mine && !ko) {
      if (tw) { const ok = ready && (tw.t === 'turnDie' ? !(tw.once && u.onceTurn) && b.dice[0].some((x, i) => x === +tw.from && !fixed(i)) : b.round - u.lastTweak >= tw.every && (tw.t === 'setDie' ? b.dice[0].length > 0 : tw.t === 'addDie' ? b.dice[0].some(x => x < 6) : a && m)); ab = { state: ok ? 'ready' : 'off', on: v.tweak === u.uid, run: t => { if (tw.t === 'incDie') act(t, { t: 'tweak', side: 0, uid: u.uid }); else t.v.tweak = t.v.tweak === u.uid ? null : u.uid; } }; }
      else if (tg.some(q => ['swapOnce', 'swapSelf', 'mover'].includes(q.t))) { const once = tg.some(q => q.t === 'swapOnce'), ok = canMv && (once ? !u.onceUsed : u.swapR !== b.round) && b.cols.length > 1 && !Object.keys(b.asg[0]).length; ab = { state: ok ? 'ready' : 'off', on: v.gsw === u.uid, run: t => { t.v.gsw = t.v.gsw === u.uid ? null : u.uid; } }; }
      else if (tg.some(q => q.t === 'swapper')) ab = { state: canMv && u.swapR !== b.round && E.living(b, 1).length > 1 ? 'ready' : 'off', on: !!(v.swap && v.swap.uid === u.uid), run: t => { t.v.swap = t.v.swap && t.v.swap.uid === u.uid ? null : { uid: u.uid, picks: [] }; } };
      else if (tg.some(q => q.t === 'onceA')) ab = { state: ready && !u.skip && !u.onceUsed ? 'ready' : 'off', on: !u.onceUsed && u.boostR === b.round, run: t => act(t, { t: 'once', uid: u.uid }) };
      else if (tg.some(q => q.t === 'retype')) { const set = u.retype && u.retype.r === b.round; ab = { state: ready && E.canRetype(b, u) && E.living(b, 0).some(x => x !== u && !x.skip) ? 'ready' : 'off', on: v.recast === u.uid || !!set, run: t => { if (set) act(t, { t: 'retype', uid: u.uid, tgt: null }); else t.v.recast = t.v.recast === u.uid ? null : u.uid; } }; }
    }
    const recast = assign && mine && !ko ? E.living(b, 0).map(x => x.retype).find(x => x && x.r === b.round && x.tgt === u.uid) : null; if (v.recast != null && assign && mine && !ko && !u.skip && v.recast !== u.uid) cls += ' sel';
    const entered = t.marked('in-' + key), did = !q && t.marked('did-' + key), flying = t.marked('fly-' + key);
    const slowed = p && b.events.find(e => e.t === 'ab' && e.k === 'slow' && e.to === u.uid), whole = slowed && !(p.shown.length > 1 || (p.cur && p.beat > 0) || (!p.cur && p.shown.length)) ? slowed.was : null, d = reveal ? { v: whole || vals.join('+'), land: !!t.marked('land-' + key) } : null, movable = d && mine && assign && !a.dice.some(fixed);
    if (d) d.ice = E.iced(b, u) || (done && !p && u.frozen != null);          // (locked for the next round: ice from that moment)
     if (d && mine && assign && !movable) d.no = t => t.toast(d.ice ? iceWords(b, u) : `You gave ${C[u.id].name} its ${vals[0]} before you rerolled, so that die stays where it is.`);          // (as the finger lands, so a drag says it too)
    if (movable) { d.tap = t => act(t, { t: 'unassign', side: 0, uid: u.uid }); if (a.dice.length === 1) d.piece = 'die#' + (a.dice[0] + 1); }
    const col = E.colIdx(b, u.uid), pickable = S.mine && mine && E.movable(b, u), from = flying && flying.value;
    return card(u, { cw: S.tall ? Math.round(Math.max(118, cw * 1.72)) : cw, tall: S.tall, key, down: true, foe: !mine, ko, hp, now: hp, statuses: ko ? [] : shownStatuses(p, u, b).filter(([k]) => !(k === 'freeze' && d && d.ice)), face: reveal ? whole || vals[0] : 0, pf: ready && mine && !ko && v.die != null ? b.dice[0][v.die] : 0, die: d, ab,
      mark: ko ? '✕' : '', uid: p ? undefined : u.uid,
      cls: cls.trim() + (t.marked('burst-' + key) ? ' burst' : '') + (flying ? ' flying' : ''), anim: ko ? null : 'once', at: key + ':' + (u.pseq || 0),
      kids: [entered ? box('pop', '-' + entered.value + ' 💥', { key: 'in' }) : null, did ? box('told', box('say', did.value), { key: 'told' }) : recast ? box('told', box('say', `Its move is ${elWord(recast.el)}`), { key: 'told' }) : null, q && q.was != null ? box('nett' + (q.hp < q.was ? '' : ' up'), ['♥ ' + q.was + ' ➜ ', box('b', String(q.hp))], { key: 'nett' }) : null, q && q.chips && (q.chips.length || q.says.length) ? box('told', [q.chips.length ? tags(b, q.chips) : null, q.says.map(x => box('say', x.words, { key: x.words }))], { key: 'told' }) : null],
      // out of the deck: it slides to its spot face down, waits half a second, turns over, and settles
      enter: from ? { ms: 1550, back: from.top, ease: 'linear', keys(at, me) { const q = at('deck'); if (!q) return null; const T = (x, y, s, r, ry) => `perspective(1000px) translate(${x}px,${y}px) scale(${s}) rotate(${r}deg) rotateY(${ry}deg)`; return [{ transform: T(q.x - me.x, q.y - me.y, q.w / me.w, -8, 180), offset: 0, easing: 'ease-out' }, { transform: T(0, 0, 1.03, 0, 180), offset: .28 }, { transform: T(0, 0, 1.03, 0, 180), offset: .63, easing: 'ease-in' }, { transform: T(0, 0, 1.2, 0, 90), offset: .76, easing: 'ease-out' }, { transform: T(0, 0, 1.2, 0, 0), offset: .89, easing: 'ease-out' }, { transform: T(0, 0, 1, 0, 0), offset: 1 }]; } } : undefined,
      target: assign ? unitPiece(u) : mine ? 'slot:field:' + col + ':0' : undefined, piece: pickable ? unitPiece(u) : undefined, run: S.live ? t => touch(t, u.uid) : undefined });
  }
  // ---- a touch on a card in the fight ----
  function touch(t, uid) {
    const v = t.v, b = t.view.g.battle, u = E.U(b, uid), mine = u.side === 0;
    if (v.returning && mine && !u.ko) { v.returning = false; const opts = E.slideOpts(b, uid); if (opts.length) v.slide = { uid, opts }; else act(t, { t: 'recall', uid }); return; }
    if (v.slide && v.slide.opts.includes(uid)) { const from = v.slide.uid; v.slide = null; act(t, { t: 'recall', uid: from, slide: uid }); return; }
    if (b.copyAsk && b.copyAsk.length && !u.ko) { act(t, { t: 'copy', uid: b.copyAsk[0], tgt: uid }); return; }          // Ditto: the card to copy
    if (b.stage === 'place' && mine && b.pl && b.pl.side === 0) {
      const may = E.movable(b, u); if (v.sel != null && b.hand[0].includes(v.sel) && E.canPickUp(b, u)) { const k = v.sel; v.sel = null; act(t, { t: 'exchange', uid, with: k }); return; }          // a card of your hand, then one of yours: they change places
      if (v.psel != null && v.psel !== uid && may) { const a = v.psel; v.psel = null; act(t, { t: 'rearrange', side: 0, uid: a, join: E.colIdx(b, uid) }); return; }          // one card of yours, then another: they swap
      if (may) { v.psel = v.psel === uid ? null : uid; return; }
    }
    if (b.stage === 'match' && b.mt && b.mt.side === 0 && E.matchMoves(b, 0).some(m => m.uid === uid)) { v.msel = v.msel === uid ? null : uid; return; }
    const ice = v.play ? null : E.iceAsk(b); if (ice && !(b.fzAsk && b.fzAsk.length) && !E.hauntAsk(b)) { if (ice.opts.includes(uid)) act(t, { t: 'ice', uid }); return; }
    if (b.ask && b.ask.kind === 'yn') return;
    if (b.ask && b.ask.kind === 'alloc') { if (b.ask.opts.some(o => o[0] === uid)) act(t, { t: 'alloc', tgt: uid }); return; }
    if (b.ask && b.ask.opts) {
      if (!b.ask.opts.some(o => o.includes(uid))) return;
      const sides = E.sidesOf(b); if (sides && !sides.some(q => q.tgt === uid)) { t.toast('Both choices hit this one. Tap the arrows of the side you want'); return; }
      if (!b.ask.pickN) { act(t, { t: 'choose', tgt: uid }); return; }
      const l = v.picked = v.picked || [], i = l.indexOf(uid); if (i >= 0) l.splice(i, 1); else l.push(uid);          // "pick N": the last one sends them all
      if (l.length >= b.ask.pickN) { v.picked = null; act(t, { t: 'choose', tgts: l }); } return;
    }
    if (u.skip && !u.ko && !(v.swap && !mine) && v.gsw == null) { t.open('status', { uid }, true); return; }          // it loses this round: why
    if (v.recast != null && b.stage === 'assign' && mine && uid !== v.recast && !u.ko && !u.skip) { const a = v.recast; v.recast = null; t.open('recast', { uid: a, tgt: uid }); return; }
    if (v.gsw != null && b.stage === 'assign' && mine && uid !== v.gsw && !u.ko) { const a = v.gsw; v.gsw = null; act(t, { t: 'gswap', uid: a, with: uid }); return; }
    if (v.swap && b.stage === 'assign' && !mine && !u.ko) { const l = v.swap.picks, i = l.indexOf(uid); if (i >= 0) l.splice(i, 1); else l.push(uid); if (l.length === 2) { const a = v.swap.uid; v.swap = null; act(t, { t: 'swap', side: 0, uid: a, a: l[0], b: l[1] }); } return; }
    if (b.stage === 'assign' && mine && v.die != null && !u.ko) { give(t, uid, v.die); return; }
    t.open('big', { id: u.id, sh: u.sh });          // nothing else to do with this card: show it big
  }
  function give(t, uid, die) { const k = 'land-' + unitKey(t.view.g, uid); if (act(t, { t: 'assign', side: 0, uid, die })) { t.v.die = null; t.mark(k, '', 700); } }
  // a card of yours goes down: next to one of theirs, or in a new column; against one it is weak to, it asks first
  function join(t, k, col) {
    const v = t.v, b = t.view.g.battle, c = inHand(b, k), foe = c && weakTo(b, c.id, col);
    if (foe && !(v.sure && v.sure[0] === k && v.sure[1] === col)) { v.sure = [k, col]; v.sel = k; t.toast(`${C[c.id].name} is weak to ${C[foe.id].type} (${C[foe.id].name} is ${C[foe.id].type}). Are you sure? Tap the spot again, or pick another card.`); return; }
    v.sure = null; act(t, { t: 'place', side: 0, uid: k, join: col });
  }
  function hand(t, k) {
    const v = t.v, b = t.view.g.battle; if (b.stage !== 'place' || !b.pl || b.pl.side !== 0) return; if (b.pl.canDraw) { t.toast('They go next. Tap the deck for their Pokémon, or Fight!'); return; } v.sel = v.sel === k ? null : k; if (v.sel == null) return;
    const s = E.slotsFor(b, 0); if (s.length === 1 && !(s[0].join != null && weakTo(b, inHand(b, k).id, s[0].join))) { v.sel = null; act(t, Object.assign({ t: 'place', side: 0, uid: k }, s[0])); }          // one spot: no need to tap it
  }
  // ---- your hand, fanned out ----
  const LIFT = 16;          // a strip that slides cuts off what stands out of it, so it is this much taller: a picked card rises, with its yellow edge (Patrick, January 1, 2027: "the top of the yellow is cut off")
  function fan(t, S, cards) {
    const list = teamSort(cards, handId), n = list.length, cw = S.fcw, step = Math.round(S.row ? cw + 4 : cw * .62), wide = S.row ? t.W - S.RW : t.W, long = (n - 1) * step + cw > wide - 8;          // more cards than fit: a flat row that slides sideways
    const kids = list.map((c, i) => { const k = handId(c), a = long || S.row ? 0 : Math.max(-9, Math.min(9, (i - (n - 1) / 2) * 2.6)), on = k === S.sel, y = Math.round(Math.abs(a) * 1.8) + (on ? -7 : 0);
      return box('pc' + (on ? ' on' : ''), card(c, { cw, sel: on, key: 'h' + S.g.turn + '-' + k, piece: S.away || !S.mine ? undefined : handPiece(c), run: S.away ? undefined : t => hand(t, k), held: S.away ? false : undefined }), { key: 'pc' + k, style: { marginLeft: (i ? step - cw : 0) + 'px', transform: `rotate(${a.toFixed(1)}deg) translateY(${y}px)`, zIndex: on ? 20 : i } }); });
    return Object.assign(box('pfan' + (long ? ' pslide' : '') + (S.row ? ' row' : ''), kids, { key: 'fan', zone: S.away ? undefined : 'hand@0', style: Object.assign({ height: S.HH + (long ? LIFT : 0) + 'px', marginTop: long ? -LIFT + 'px' : undefined, paddingBottom: S.gap + 'px' }, S.row ? { width: wide + 'px', marginRight: 'auto' } : null) }), long ? { side: { at: 0 } } : null);
  }
  // ---- what is said, and the buttons that go with it ----
  function said(t, S) {
    const { b, g, n, p, assign, placing, wild } = S, v = t.v, hard = b.sudden ? 'SUDDEN DEATH · ' : '', opt = S.mine && b.pl.optional, name = uid => '**' + nameOf(b, uid) + '**', blink = w => text(w, 'rollhint'), B = (w, look, run, o) => btn(w, look, Object.assign({ run, key: w, fill: true }, o));
    if (placing) return [hard + (S.mine && b.mode === 'wild' && b.fcols && E.unmatched(b) && (b.pl.fix || opt) ? 'Everyone needs an opponent' : S.mine ? (v.psel != null && S.sel == null ? 'Tap a spot or another card of yours to move it, or drag it back to your hand' : S.sel != null ? 'Tap a spot' : opt ? (b.pl.canDraw ? 'They go next: tap the deck, or Fight!' : b.mode === 'wild' && E.canExpand(g) ? 'Another card, or Fight!' : E.living(b, 0).some(u => E.movable(b, u)) ? 'Drag your cards to rearrange · Fight! when you are happy' : 'The matchups are set. Fight!') : b.starts === 0 && !b.firstChosen ? '**You go first!** Pick a Pokémon from your hand' : '**Your turn!** Pick a Pokémon from your hand') : b.starts === 1 && !b.firstChosen ? `**${goesFirst(b, n)}**` : 'Their turn…')];
    if (b.stage === 'match' && b.mt) return b.mt.side === 0 ? [S.msel != null ? 'Tap the empty spot to slide there' : 'Cards with no opponent may slide next to a lone enemy. Tap one.', B('Stay put', 'btn alt', t => act(t, { t: 'matchpass', side: 0 }))] : ['They are choosing where to slide…'];
    if (assign && v.returning) return ['Tap the Pokémon to return', B('Cancel', 'btn alt', t => { t.v.returning = false; })];
    if (assign && v.slide) return ['Slide a neighbour over to face the opponent? Tap it.', B('Leave it empty', 'btn alt', t => { const s = t.v.slide; t.v.slide = null; act(t, { t: 'recall', uid: s.uid }); })];
    if (assign && b.copyAsk && b.copyAsk.length) return ['Tap a card for ' + name(b.copyAsk[0]) + ' to copy', diceButtons(t, S)];
    if (S.wait) return [blink('🎲 Tap anywhere to roll')];
    if (assign) return [hard + (S.rolling ? 'Rolling…' : v.tweak != null ? tweakWords(E.tags(E.U(b, v.tweak)).find(x => ['setDie', 'turnDie', 'addDie'].includes(x.t)) || {}) : v.recast != null ? 'Tap the Pokémon whose move gets another element' : v.die != null ? 'Tap a card to give it that ' + b.dice[0][v.die] : E.readyToGo(b, 0) ? '✅ All set!\nTap here to play the round' : noDecision(b) ? '✅ Nothing to decide!\nTap here to play the round' : 'Drag a die onto a card'), diceButtons(t, S)];
    if (S.asking) {
      const k = b.ask;
      if (k.kind === 'yn') return [`${name(k.uid)} is attacked by ${nameOf(b, k.by)} for ${k.n}. Dodge?`, [B('Dodge!', 'btn big', t => act(t, { t: 'decide', yes: true })), B('Take it', 'btn alt', t => act(t, { t: 'decide', yes: false }))]];
      if (k.kind === 'may') return k.what === 'redirect' ? [`${name(k.by)} attacks ${nameOf(b, k.at)} for ${k.n}. ${name(k.uid)} may turn that on its own team: tap who takes it`, [B('Leave it', 'btn alt', t => act(t, { t: 'decide', yes: false }))]]
        : [`${name(k.uid)} attacks ${nameOf(b, k.at)}. Swap ${nameOf(b, k.at)} with another enemy afterwards? Tap who`, [B('Don’t swap', 'btn alt', t => act(t, { t: 'decide', yes: false }))]];
      if (k.kind === 'alloc') { const left = k.n - sum(Object.values(k.given)), given = Object.keys(k.given); return [`Share ${left} ${k.k === 'a' ? 'attack' : 'heal'} point${left === 1 ? '' : 's'} from ${name(k.uid)}: tap a card for each` + (given.length ? '\n' + given.map(u => nameOf(b, +u) + ' ' + k.given[u]).join(' · ') : '')]; }
      if (k.what === 'ditto') return [`Tap whose move **${nameOf(b, k.uid)}** copies`];
      if (S.sides) return [box('askw', [text(`Pick a side for **${nameOf(b, k.uid)}**`), usedMove(b, k.uid)])];
      return [box('askw', [text(k.pickN ? `Tap **${k.pickN}** cards for **${nameOf(b, k.uid)}** (${(v.picked || []).length} chosen)` : `Tap who **${nameOf(b, k.uid)}** ${k.k === 'a' ? 'attacks' : k.k === 'b' ? 'blocks for' : 'heals'}`), usedMove(b, k.uid)])];
    }
    if (p) return [stepWords(t, p)];
    if (S.frozen) { const u = S.frozen; return [`❄ ${name(u.uid)} is frozen. It rolled a **${u.lastDie}**. Lock that number for next round (no reroll), or let it go?`, [B('Lock the ' + u.lastDie, 'btn big', t => act(t, { t: 'freeze', uid: u.uid, keep: true })), B('Let it go', 'btn alt', t => act(t, { t: 'freeze', uid: u.uid, keep: false }))]]; }
    if (S.haunt) return [name(S.haunt.hid) + ' can keep an ability — tap one', S.haunt.opts.map(id => B('Keep ' + nameOf(b, id), 'btn alt', t => act(t, { t: 'haunt', uid: id }))).concat(B('No thanks', 'btn ghost', t => act(t, { t: 'haunt', uid: null })))];
    if (S.ice) return [`❄ ${name(S.ice.uid)} is out. Freeze an ally’s die? Tap who: it keeps its number next round (no reroll)`, [B('No thanks', 'btn alt', t => act(t, { t: 'ice', uid: null }))]];
    if (S.next) return [blink(b.out === 'hero' ? '🏆 You win! Tap anywhere to continue' : b.out === 'gm' ? 'You lose this one. Tap anywhere to continue' : b.out === 'sudden' ? 'Everyone fell! Tap anywhere for sudden death' : '🎲 Tap anywhere to roll')];
    return [''];
  }
  // the move a card is using, as it is written on the card (Ditto and Mew: the one they copy)
  // "<^ or ^>": a frame round each choice, and its arrows on it to tap; a card both have lies in both frames (Patrick, December 30, 2026: "it should clearly show that … you're picking either left up or up right")
  function sides(t, S, i) {
    const b = S.b; if (!S.sides) return null; const me = E.colIdx(b, b.ask.uid), many = S.sides.filter(q => q.all.length > 1);
    return many.map((q, n) => { const at = q.all.map(u => E.colIdx(b, u)).sort((x, y) => x - y), first = at[0], wide = at[at.length - 1] - first + 1; if (first !== i) return null; const row = E.U(b, q.all[0]).side, left = E.colIdx(b, q.tgt) === first;
      return box('duo d' + n % 2 + (row ? '' : ' mine'), btn(at.map(c => (c < me ? '◀' : c > me ? '▶' : row ? '▲' : '▼') + '\uFE0E').join(' '), 'duob', { key: 'side' + n, label: q.all.map(u => nameOf(b, u)).join(' and '), run: t => act(t, { t: 'choose', tgt: q.tgt }), style: { [left ? 'left' : 'right']: S.cw + 6 + 'px', translate: (left ? '-50%' : '50%') + ' 0' } }), { key: 'duo' + n, style: Object.assign({ '--cw': S.cw + 'px', width: S.tall ? wide * (S.cw + 8) - 8 + 'px' : wide * (S.cw + 12) - 12 + 'px' }, S.tall ? { '--th': S.tall.h + 'px' } : null) }); });
  }
  function usedMove(b, uid) { const u = E.U(b, uid), a = b.asg[u.side][uid], m = a && E.chosenMove(b, u, a.dice.map(i => b.dice[u.side][i])); return m && m.str && !m.sp ? box('askm', moveParts(m.str)) : null; }
  const tweakWords = q => (q.t === 'turnDie' ? 'Tap a ' + q.from + ' to turn it into a ' + q.to : q.t === 'addDie' ? 'Tap a die to add ' + q.n + ' to it' : 'Tap the die to change to ' + q.v);
  function diceButtons(t, S) {
    const b = S.b, v = t.v, hd = b.dice[0], used = E.assignedDice(b, 0), lk = (b.locked && b.locked[0]) || {}, free = hd.map((_, i) => i).filter(i => !used.has(i) && !lk[i]); if (S.wait) return null;
    const again = !S.rolling && b.rr[0] > 0 && free.length > 0, one = !S.rolling && v.die != null && !used.has(v.die) && b.rrFace[0].includes(hd[v.die]);
    return [canHandOut(b) && !S.rolling ? btn('Auto-assign', 'btn big', { fill: true, key: 'auto', run: t => { t.v.die = null; act(t, { t: '_autoassign' }); } }) : null,
      b.rr[0] > 0 ? btn('🔄 Reroll', 'btn alt', { fill: true, key: 'again', off: !again, run: t => { t.v.thrown = free; t.v.die = null; act(t, { t: 'reroll', side: 0, all: true }); } }) : null,          // (every die not on a card yet is thrown again, together; with no reroll left they are locked in after that)
      one ? btn('🔄 Free reroll', 'btn alt', { fill: true, key: 'free', run: t => { const i = t.v.die; t.v.thrown = [i]; t.v.die = null; act(t, { t: 'reroll', side: 0, die: i }); } }) : null];
  }
  // your dice, the highest first; the ones thrown again come after the others, so they never trade places with the dice you kept
  function myDice(t, S) {
    const b = S.b, v = t.v, hd = b.dice[0], used = E.assignedDice(b, 0), lk = (b.again && b.again[0]) || (b.locked && b.locked[0]) || {}, fx = (b.fixed && b.fixed[0]) || {}; if (!(S.wait || S.assign || S.done || S.p) || !hd.length) return null;
    if (S.wait) return hd.map((x, i) => (fx[i] === 'ice' ? die(x, ' iced', Object.assign({ key: 'die' + i, still: true, run: rollAll }, ICE)) : die(null, '', { key: 'die' + i, run: rollAll })));          // (not rolled yet: a tap on them, or anywhere, rolls them where they lie)
    return hd.map((x, i) => [x, i]).sort((x, y) => (lk[x[1]] ? 1 : 0) - (lk[y[1]] ? 1 : 0) || y[0] - x[0] || x[1] - y[1]).map(([x, i]) => { const free = S.assign && !S.rolling && !fx[i];
      const ice = fx[i] === 'ice', on = ice && E.living(b, 0).find(u => b.asg[0][u.uid] && b.asg[0][u.uid].dice.includes(i));
      return die(x, (v.die === i ? ' sel' : '') + (ice ? ' iced' : used.has(i) ? ' used' : ''), Object.assign({ key: 'die' + i }, ice ? Object.assign({ still: true }, ICE, on && S.assign ? { run: t => t.toast(iceWords(b, on)) } : null) : null, free ? { piece: used.has(i) ? undefined : 'die#' + (i + 1), run: t => { if (t.v.tweak != null) { const uid = t.v.tweak; t.v.tweak = null; act(t, { t: 'tweak', side: 0, uid, die: i }); } else t.v.die = t.v.die === i ? null : i; } } : null)); });
  }
  // it is luck who puts down the first card, against a trainer or in the wild: said across the table as the fight begins, and beside it until that card is down (Patrick, December 31, 2026). In the wild, where you go again and again, for a shorter while
  const goesFirst = (b, n) => (b.mode === 'wild' ? 'They go first!' : n.name + ' goes first!'), signFor = b => (b.mode === 'wild' ? 1700 : 2300);
  const starter = (t, b, n) => (t.marked('starts') ? box('starts' + (b.starts ? ' foes' : ''), [draw('ball', false), b.starts ? goesFirst(b, n) : 'You go first!'], { key: 'starts', enter: { ms: 420, delay: 620, ease: 'cubic-bezier(.2,1.4,.4,1)', keys: [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }] } }) : null);
  const yours = (b, ci) => (b.cols[ci] && b.cols[ci][0] != null ? E.U(b, b.cols[ci][0]) : null);
  const first = t => t.rushed || t.toast('Pick a Pokémon from your hand first, or drag it here.');
  // how many against how many: as many as there will be columns (against wild Pokémon you may stop sooner)
  const sizeOf = b => { const n = b.grow || b.cols.length, a = b.mode === 'wild' ? n : Math.min(n, b.need[0] || n), z = b.mode === 'wild' ? n : Math.min(n, b.need[1] || n); return (b.mode === 'wild' && b.grow > 1 ? 'Up to ' : '') + a + ' vs ' + z; };
  const rollAll = t => { if (!t.v.returning && !t.v.slide) { t.v.thrown = null; act(t, { t: 'rollseen' }); } };
  const leaveButton = S => btn('🏃', 'ib barb', { key: 'leave', label: 'Leave', confirm: 'Flee?', within: 3000, run: t => act(t, S.next ? { t: 'next' } : { t: 'forfeit' }) }), menuButton = t => t.menuButton({ key: 'menu' });
  const stepIn = (from, key) => ({ keys: [{ transform: `translateX(${from * 135}%)` }, { transform: 'none' }], ms: 520, ease: 'steps(7, end)' });          // (trainers step in as they did in the old games)
  const face = n => (D.trainerArt[n.art || n.id] ? who(n.art || n.id) : null);
  function fight(t, g) {
    const S = scene(t, g), { b, n, p, placing, cw, RW, narrow } = S, v = t.v; 
    const [words, buttons] = said(t, S), wd = Object.assign({ '--cw': cw + 'px' }, S.tall ? { '--th': S.tall.h + 'px' } : null);
    const place = (ci, side) => { const uid = b.cols[ci][side]; if (uid != null) return fighter(t, S, E.U(b, uid)); const slide = S.msel != null && side === 0 && S.moves.some(m => m.uid === S.msel && m.to === ci), here = side === 0 && S.slots.some(s => s.join === ci), move = side === 0 && S.mine && v.psel != null && S.sel == null;
      return box('slot' + (here || slide ? ' ok' : ''), here || slide ? '＋' : null, Object.assign({ key: 's' + ci + side, style: wd, target: side === 0 ? 'slot:field:' + ci + ':0' : undefined }, slide ? { run: t => { const uid = t.v.msel; t.v.msel = null; act(t, { t: 'matchslide', side: 0, uid, to: ci }); } } : here ? { run: t => (S.pick ? first(t) : join(t, S.sel, ci)) } : move ? { run: t => { const uid = t.v.psel; t.v.psel = null; act(t, { t: 'rearrange', side: 0, uid, join: ci }); } } : null)); };
    const ins = at => (S.ins.includes(at) ? box('col insc' + (S.half ? ' half' : ''), [box('slot ghost', null, { style: wd }), box('slot ok', '＋', { style: wd, target: 'gap:field:' + at, run: t => { if (S.pick) { first(t); return; } const uid = t.v.psel; t.v.psel = null; act(t, S.sel != null ? { t: 'place', side: 0, uid: S.sel, at } : { t: 'rearrange', side: 0, uid, at }); } })], { key: 'gap' + (at ? 'r' : 'l'), style: wd }) : null);
    const cols = b.cols.length || S.ins.length ? [ins(0)].concat(b.cols.flatMap((c, i) => [box('col', [place(i, 1), place(i, 0), sides(t, S, i)], { key: 'col' + i, style: wd }), ins(i + 1)])) : box('vsl', placing ? 'Cards go here' : '');
    // the trainers step in once, when you meet; from then on they only move from where they stood (Patrick, December 31, 2026)
    const stood = v.stood && v.stood.turn === g.turn ? v.stood : null, arrives = side => (stood ? undefined : side > 0 && v.from && !S.wild ? t.from(v.from, { ms: 760 }) : stepIn(side)), shifts = key => { const from = stood && stood[key]; return from ? { ms: 520, ease: 'cubic-bezier(.3,.7,.2,1)', keys: (at, q) => [{ transform: `translate(${from.x - q.x}px,${from.y - q.y}px)` }, { transform: 'none' }] } : undefined; };
    const trainer = !S.wild && face(n) ? box('trainer', [pic(face(n), 'pix tsp', { key: 'foe', enter: arrives(1) }), box('b', n.name), balls(b, 1, p)], { key: 'foeat', enter: shifts('foeat') }) : null, me = !S.wild ? box('me', [pic(who('PLAYER_B' + (choices().avatar || 'M')), 'pix', { key: 'you', enter: arrives(-1) }), balls(b, 0, p)], { key: 'youat', enter: shifts('youat') }) : null;
    const zoom = { grows: { key: 'cards' + g.turn, size: cw } };
    if (placing) {
      const draws = S.mine && b.pl.optional && b.pl.canDraw, pw = narrow ? 54 : Math.min(cw, RW - 24, S.wild ? 999 : Math.floor((S.H - 610) / CH)), from = v.from, glide = from ? { enter: t.from(from, { ms: 950, ease: 'cubic-bezier(.2,.8,.2,1)' }) } : null;
      const bay = kids => box('pilebay' + (draws ? ' tappable' : ''), kids, Object.assign({ key: 'bay', style: { '--pw': pw + 'px' } }, draws ? { run: t => act(t, { t: 'drawwild' }) } : null));
      const guests = b.bill ? b.bill.length : b.hand[1].length, stock = n.kind === 'visitor' ? (guests || b.bill ? bay([pile(draw('guest', n.art), pw, { count: guests, dark: '#283593', key: 'deck' }), eye(n.id, 'Who is here')]) : null) : S.wild ? bay([deck(n.loc, pw, Object.assign({ count: E.deckSize(g, n.loc), key: 'deck' }, glide)), eye(n.id, 'What this holds')]) : null;
      const go = S.mine && b.pl.optional && !(b.mode === 'wild' && b.fcols && E.unmatched(b)) ? btn('Fight!', 'btn big', { fill: true, key: 'fight', run: t => act(t, { t: 'ready' }) }) : null, bar = [leaveButton(S), menuButton(t)], cards = fan(t, S, E.handOf(b, 0));
      if (narrow) return box('bt pl', [box('phead', [box('ptr', S.wild ? null : [face(n) ? pic(face(n), 'pix', { key: 'foe', enter: arrives(1) }) : null, box('b', n.name)]), box('vsn', sizeOf(b)), bar]), box('board', cols, Object.assign({ key: 'board', style: { height: S.HB + 'px' } }, zoom)), box('pstat', [stock, box('status', words), go]), cards, starter(t, b, n)], { key: 'placing' });
      return box('bt pl', [box('board', box('fieldw', cols), Object.assign({ key: 'board', style: { height: S.HB + 'px', width: `calc(100% - ${RW}px)` } }, zoom)), box('prail', [box('rbar', bar), box('vsn', sizeOf(b)), trainer, stock, me, words ? box('status small' + (S.pick ? ' now' : ''), words) : null, go], { style: { top: 0, width: RW + 'px' } }), cards, starter(t, b, n)], { key: 'placing' });
    }
    const ready = S.assign && !S.wait && !S.rolling && !v.slide && !S.asking && b.gmReady && (E.readyToGo(b, 0) || noDecision(b)), back = S.wait && !b.rolled && E.living(b, 0).length > 1, gone = t.marked('fan');
    const ball = back ? btn('', 'ib barb pball' + (v.returning ? ' on' : ''), { key: 'back', kids: box('ballmark'), label: 'Return a Pokémon', run: t => { t.v.returning = !t.v.returning; t.v.slide = null; } }) : null;
    const deal = ready ? { run: t => { if (t.v.die != null || t.v.tweak != null || t.v.recast != null) t.v.die = t.v.tweak = t.v.recast = null; else act(t, { t: '_go' }); } } : null;
    const bars = S.strips ? [box('sttop', [box('ptr', S.wild ? null : [face(n) ? pic(face(n), 'pix', { key: 'foe', enter: arrives(1) }) : null, box('ptrn', [box('b', n.name), balls(b, 1, p)])]), box('rtop', [ball, leaveButton(S), menuButton(t)])]), box('board', cols, Object.assign({ key: 'board' }, zoom)),
      box('rail stlow' + (ready ? ' rgo' : ''), [me, box('rmid', [words ? box('status', words) : null, box('dice', myDice(t, S))]), box('acts', buttons)], Object.assign({ key: 'rail', style: { minHeight: S.LOW + 'px', '--dw': (b.dice[0].length > 4 ? 38 : b.dice[0].length > 3 ? 46 : 52) + 'px', '--dg': (b.dice[0].length > 4 ? 3 : 7) + 'px' } }, deal))] : [box('board', cols, Object.assign({ key: 'board' }, zoom)),
      box('rail' + (ready ? ' rgo' : ''), [box('rtop', [ball, leaveButton(S), menuButton(t)]), trainer, box('rmid', [box('status', words), box('dice', myDice(t, S))]), box('acts', buttons), me], Object.assign({ key: 'rail', style: { width: RW + 'px', '--dw': (RW >= 200 ? 78 : RW >= 150 ? 62 : 46) + 'px', '--ib': (RW >= 200 ? 60 : RW >= 160 ? 68 : RW >= 150 ? 62 : 47) + 'px' } }, deal))];
    return box('bt' + (S.strips ? ' strips' : '') + (S.tall ? ' talls' : ''), bars.concat([
      gone ? box('fanaway', fan(t, gone.value, gone.value.cards), { key: 'fanaway', style: { height: gone.value.HH + 'px' } }) : null, t.marked('deck') ? box('pilebay deckaway', t.marked('deck').value.top, { key: 'deckaway', style: t.marked('deck').value.at }) : null]), { key: 'fighting' });
  }

  // ---------------- a round, played back ----------------
  // The rules have worked the round out already, one attack after another, from left to right; what it did is shown in steps, each only when there is something in it, with a tap between them (Patrick, December 31, 2026):
  // first (whatever comes before healing), heal (both sides), 0 (your attacks), 1 (theirs). In a step, quickly: everyone in it acts at the same time (beat 0), what the others put against it (1), what it comes to,
  // each health from old to new (2), and in the last one the end of the round, when poison hurts and those at 0 fall (3). A tap goes on at once. The rules stay as they are: a step gathers what belongs together,
  // and its numbers add up to the real ones (stepsOf).
  // t.v.play: { cur: the step on show, beat, shown: the keys of the steps so far, hp: health as shown when no step is, waiting: a choice of yours comes first }
  const ACTS = ['strike', 'miss', 'status', 'hit', 'recoil', 'heal'];
  function stepsOf(b) {
    const L = { first: [], heal: [], 0: [], 1: [], end: [] }, side = u => E.U(b, u).side, evs = b.events, last = evs.map(e => (e.t === 'phase' ? e.p : '')).filter(Boolean).pop(), done = !b.ask, hung = new Set(evs.filter(e => e.t === 'ab' && e.k === 'survive').map(e => e.u)); let ph = 'pre', who = 0;
    for (const e of evs) {
      if (e.t === 'phase') { ph = e.p; continue; } if (e.t === 'move' || e.t === 'text' || (e.t === 'ab' && e.k === 'survive')) continue;
      if (ph === 'pre') { if (e.t === 'ab') (e.k === 'tireOn' ? L.end : e.k === 'slow' ? L.first : L[side(e.u)]).push(e); }
      else if (ph === 'first') L.first.push(e); else if (ph === 'end') L.end.push(e); else if (ph === 'heal') (e.t === 'strike' ? L[side(e.u)] : L.heal).push(e);
      else if (e.t === 'guard') continue;          // (seen when it stops something)
      else if (ph === 'block') L[1 - side(e.u)].push(e);
      else if (ph === 'attack') (e.t === 'ab' && e.k === 'first' ? L.first : L[side(e.by != null && e.t !== 'ab' ? e.by : e.u)]).push(e);
      else { if (e.t === 'hit' || e.t === 'recoil' || e.t === 'after') who = side(e.by); else if (e.t === 'ab' && e.k === 'redirect') who = side(e.by); if (e.t !== 'after') L[who].push(e); }
    }
    const has = (l, ...k) => l.some(e => k.includes(e.t)), after = (...k) => evs.some(e => e.t === 'phase' && k.includes(e.p)), keys = [];
    if (L.first.length && (done || after('heal', 'attack'))) keys.push('first'); if ((has(L.heal, 'heal') || L.heal.some(e => e.t === 'ab')) && (done || after('attack'))) keys.push('heal'); if (done) for (const k of [0, 1]) if (has(L[k], ...ACTS)) keys.push(k);
    if (done && (!keys.length || !b.events.length)) keys.push('end');
    // health, step by step: what each did to it, added up. The two sides' attacks really land one by one, so a heal that only had room after the other side's hits (or kept a card above 0 before them) goes to the step where it fits
    const now = {}, truth = {}, atEnd = {}; for (const u of b.units) now[u.uid] = b.before && b.before[u.uid] != null ? Math.max(0, b.before[u.uid]) : Math.max(0, u.hp);
    { let end = false; for (const e of evs) { if (e.t === 'phase' && e.p === 'end') end = true; if (e.t === 'dmg' || e.t === 'heal') { atEnd[e.u] = e.hp; if (!end) truth[e.u] = e.hp; } } }
    const by = (l, uid) => l.reduce((n, e) => n + (e.u !== uid ? 0 : e.t === 'dmg' ? -e.n : e.t === 'heal' ? e.n : 0), 0), send = (from, to, uid) => { for (const e of L[from].filter(e => e.t === 'heal' && e.u === uid)) { L[from].splice(L[from].indexOf(e), 1); L[to].push({ t: 'recoil', u: uid, by: e.by }, e); } };
    if (keys.includes(0) && keys.includes(1)) for (const u of b.units) { const h = now[u.uid] + by(L.first, u.uid) + by(L.heal, u.uid), d = by(L[0], u.uid); if (h + d > u.max) send(0, 1, u.uid); else if (h + d <= 0) send(1, 0, u.uid); }
    const two = keys.filter(k => k !== 'end').pop();
    return keys.map(key => {
      const evs = L[key], x = { key, evs, from: Object.assign({}, now), hung: [] }; if (key !== 'end') for (const u of b.units) {
        const uid = u.uid, hits = evs.filter(e => e.u === uid && (e.t === 'dmg' || e.t === 'heal')); if (!hits.length) continue; let h = now[uid];
        for (const e of hits) { h += e.t === 'dmg' ? -e.n : e.n; if (h <= 0 && hung.has(uid)) { h = 1; hung.delete(uid); x.hung.push(uid); } } now[uid] = Math.max(0, Math.min(u.max + 9, h)); }
      if (done && key === two) for (const k in truth) now[k] = truth[k];
      x.to = Object.assign({}, now); if (done && key === (two === undefined ? 'end' : two)) { x.end = L.end; Object.assign(now, atEnd); x.last = Object.assign({}, now); if (key === 'end') x.evs = []; } return x;
    });
  }
  // who did what to whom, for each card, out of what the rules noted (Patrick, December 31, 2026: "still not that illuminating as to what actually transpired"):
  // { k: hurt, heal, cover (what a block, a counter or an ability took off), dodge or none; n; by: the card that did it (null: poison); self; back: a counter; x2 }
  function ledger(evs) {
    const out = {}, add = (u, x) => (out[u] = out[u] || []).push(x); let h = null, back = null;
    for (const e of evs) {
      if (e.t === 'hit') { h = e; back = null; } else if (e.t === 'recoil' || e.t === 'phase' || e.t === 'ko') { h = null; back = null; }
      else if (e.t === 'counter') back = e;
      else if (e.t === 'blocked') { if (e.n > 0) add(e.u, { k: 'cover', n: e.n, by: h ? h.by : null }); }
      else if (e.t === 'dodge' || e.t === 'immune') add(e.u, { k: e.t === 'dodge' ? 'dodge' : 'none', by: h ? h.by : null });
      else if (e.t === 'heal') add(e.u, { k: 'heal', n: e.n, by: e.by, self: e.by === e.u, x2: e.x2 });
      else if (e.t === 'dmg') { const ret = !!(back && back.to === e.u && back.u === e.by); add(e.u, { k: 'hurt', n: e.n, by: e.by, self: e.by === e.u, own: !!h && h.by === e.u, back: ret, x2: e.weak }); if (ret) back = null; }
    }
    return out;
  }
  // the same, small, on the card: who, and how much. It stays until the step is over
  function tags(b, list) {
    return box('rcs', list.map((x, i) => { const w = x.by != null && (!x.self || x.own) ? E.U(b, x.by) : null, words = x.k === 'hurt' ? '−' + x.n : x.k === 'heal' ? '+' + x.n : x.k === 'dodge' ? 'Dodged' : x.k === 'none' ? 'No effect' : '🛡 ' + x.n;
      return box('rc ' + x.k, [w ? pic(mon(w.id, w.sh)) : x.k === 'cover' || x.k === 'dodge' || x.k === 'heal' ? null : box('rcw', x.self ? 'Recoil' : '☠'), box('b', (x.back ? '↩' : '') + words), x.x2 ? box('x2', '×2') : null], { key: 'rc' + x.k + i }); }));
  }
  // an ability that did something says so on its own card, at the moment it matters, in a few words (Patrick, December 31, 2026: "if an ability is used, that should also be like animated or indicated at the proper time").
  // For each: the beat it belongs to, and the words. Every ability that can do something in a round is here (tests/abilities.test.js counts them)
  const elWord = k => big1(k || ''), SAYS = {
    first: [0, (e, nm) => (e.to ? nm(e.to) + ' can’t act' : 'Acts first')], slow: [0, (e, nm) => `${nm(e.to)}’s die ${e.was} ➜ ${e.n}`], swapped: [0, (e, nm) => `Changed places with ${nm(e.with)}`], swapper: [0, (e, nm) => `Swapped ${nm(e.to)} and ${nm(e.with)}`], dieUp: [0, e => `Changed a die: ${e.was} ➜ ${e.n}`], retype: [0, (e, nm) => `${nm(e.to)}’s move is ${elWord(e.el)}`], tireOn: [3, e => `Rolled a ${e.n}: stunned`],
    aura: [0, (e, nm) => `${nm(e.to)} ${e.for === 'h' ? 'heals' : e.for === 'c' ? 'counters' : e.for === 'b' ? 'blocks' : 'hits'} +${e.n}`], reach: [0, (e, nm) => nm(e.to) + ' reaches further'], dragonSpread: [0, (e, nm) => nm(e.to) + ' hits one more'], anyTarget: [0, () => 'Can hit any enemy'], alone: [0, () => 'Alone: heals are attacks'],
    perBlocked: [0, e => `+${e.n} for its counters`], perHurt: [0, e => `+${e.n} for damage it took`], onceA: [0, e => `Once per battle: +${e.n}`], lowA: [0, e => `Low health: +${e.n}`], soloEl: [0, e => `Only electric card: +${e.n}`], chargeDouble: [0, () => 'Charge counts double'], distFall: [0, e => `Far away: −${e.n}`],
    nido: [e => (e.d ? 1 : 0), e => (e.d ? `Nido allies block ${e.n}` : `Nido allies: +${e.n}`)], shield: [1, e => `Blocks ${e.n}`], typeShield: [1, e => `Blocks ${e.n} ${e.el}`], matchShield: [1, e => `With allies: blocks ${e.n}`], onlyOpp: [1, () => 'Only hit from opposite'], nullLevels: [1, () => 'With allies: immune to level 30+'],
    absorb: [1, e => `${elWord(e.el)} heals it${e.n ? ' +' + e.n : ''}`], dodgeMatch: [1, () => 'Dodged it!'], dodgeAfterFirst: [1, () => 'Only the first can hit'], giveCounter: [1, (e, nm) => `${nm(e.to)} counters ${e.n}`], nidoCounter: [1, e => `Nido allies: counters ${e.n}`],
    redirect: [1, (e, nm) => `Turns it on ${nm(e.to)}!`], noWeak: [1, () => 'No bonus with fire'], ancestor: [1, e => `Counts as ${elWord(e.el)}: ×2`], noHeal: [1, (e, nm) => nm(e.to) + ' can’t be healed'], doubleHeal: [2, () => 'Healed double'],
    thorns: [2, (e, nm) => `${nm(e.to)} takes ${e.n}`], hitSkip: [2, (e, nm) => `Stuns ${nm(e.to)}`], bigHit: [2, (e, nm) => `Big hit: ${nm(e.to)} takes ${e.n}`], survive: [2, () => 'Hangs on with 1 ♥'], tire: [2, () => 'Tired: stunned'],
    splash: [2, e => `Its neighbors take ${e.n}`], chain: [0, e => `Hits every ${elWord(e.el)} card`], grant: [2, (e, nm) => `${elWord(e.el)} attack: ${e.to === e.u ? 'heals' : nm(e.to)} +${e.n}`], edgeRecoil: [2, e => `Hit nobody: takes ${e.n}`], rhySwap: [2, (e, nm) => `Swaps ${nm(e.to)} and ${nm(e.with)}`], enter: [2, (e, nm) => `Burns ${nm(e.to)}: ${e.n}`],
    giveDamage: [3, (e, nm) => `Hands ${nm(e.to)} 1 damage`], koSkip: [3, (e, nm) => `Stuns ${nm(e.to)}`], koThorn: [3, (e, nm) => `Stings ${nm(e.to)}: ${e.n}`], koHeal: [3, e => `Neighbors heal ${e.n}`], koAnyHeal: [3, e => `A KO heals it ${e.n}`], koFreeze: [3, (e, nm) => `Freezes ${nm(e.to)}’s die`], haunt: [3, (e, nm) => `Keeps ${nm(e.to)}’s ability`],
  };
  function saysOf(b, st) {
    const out = {}, nm = u => nameOf(b, u), put = (u, beat, words) => { const l = out[u] = out[u] || []; if (!l.some(q => q.words === words)) l.push({ beat, words }); };
    if (st.key === 'first') for (const e of st.evs) if (e.t === 'strike') put(e.u, 0, SAYS.first[1]({}));
    for (const [l, at] of [[st.evs], [st.end || [], 3]]) for (const e of l) { if (e.t === 'charged') put(e.u, 0, `⚡ Charged: +${e.n}`); if (e.t !== 'ab') continue; const q = SAYS[e.k]; if (q) put(e.u, at || (typeof q[0] === 'function' ? q[0](e) : q[0]), q[1](e, nm)); }
    for (const u of st.hung || []) put(u, 2, SAYS.survive[1]()); return out;
  }
  // who does something to whom in a step
  function actsOf(b, st) {
    const m = new Map(), add = (a, u, heal) => { if (a == null || a === u) { if (a != null && !m.has(a)) m.set(a, { actor: a, to: [], heal }); return; } const x = m.get(a) || { actor: a, to: [], heal }; m.set(a, x); if (!x.to.includes(u)) x.to.push(u); };
    for (const e of st.evs) { if (e.t === 'hit' || e.t === 'heal') add(e.by, e.u, e.t === 'heal' && st.key === 'heal'); else if (e.t === 'strike') { if (st.key !== 'heal') for (const u of e.to) add(e.u, u); } else if (e.t === 'miss') add(e.u, e.u); else if (e.t === 'status' && e.by != null) add(e.by, e.u); else if (e.t === 'ab' && e.k === 'slow') add(e.u, e.to); }
    if (typeof st.key === 'number') for (const [k, x] of m) { if (E.U(b, k).side !== st.key) m.delete(k); else x.to = x.to.filter(u => E.U(b, u).side !== st.key || st.evs.some(e => (e.t === 'status' || e.t === 'hit') && e.by === k && e.u === u)); } return [...m.values()];
  }
  // a step, ready to be drawn
  function prepare(b, st) { const l = ledger(st.evs), pick = f => Object.fromEntries(Object.entries(l).map(([u, x]) => [u, x.filter(f)]).filter(([, x]) => x.length)), hurt = x => x.k === 'hurt' || x.k === 'heal';
    return Object.assign(st, { acts: actsOf(b, st), says: saysOf(b, st), guards: pick(x => !hurt(x)), nets: pick(hurt), ends: ledger(st.end || []) }); }
  const HEADS = { first: 'Before the attacks', heal: 'Healing', 0: 'Your attacks', 1: 'Their attacks', end: 'The end of the round' };
  const stepWords = (t, p) => (p.cur ? [text(`**${HEADS[p.cur.key]}**`), t.step && t.step.waits ? text('Tap to go on', 'rollhint') : null] : '');
  const rest = (t, p) => stepsOf(t.view.g.battle).filter(x => !p.shown.includes(x.key));
  function start(t) {
    const b = t.view.g.battle, hp = {}; for (const u of b.units) hp[u.uid] = b.before && b.before[u.uid] != null ? b.before[u.uid] : u.hp; t.v.play = { cur: null, beat: 0, shown: [], hp, ko: {}, waiting: false }; onward(t);
  }
  function onward(t) {
    const p = t.v.play; p.waiting = false; t.steps('round', {
      show(t) { const b = t.view.g.battle, st = rest(t, p)[0]; if (p.cur) p.hp = p.cur.last || p.cur.to; p.cur = null; if (!st) return null; p.shown.push(st.key); p.cur = prepare(b, st); p.beat = 0; return playing(t, p.cur); },
      over(t) { if (t.view.g.battle.ask) p.waiting = true; else { t.v.play = null; t.v.due = 'round'; t.v.read = true; } } });
  }
  function playing(t, st) {
    const g = t.view.g, p = t.v.play, does = k => st.evs.some(e => e.t === k), falls = (st.end || []).some(e => e.t === 'ko'), says = n => Object.values(st.says).some(l => l.some(q => q.beat === n)), beat = (n, sound) => t => { p.beat = n; if (t.filming) sound(t); };          // (a touch that hurries on makes no noise)
    const def = Object.keys(st.guards).length || says(1), net = Object.keys(st.nets).length || does('status') || says(2), end = st.end && (falls || Object.keys(st.ends).length || says(3)), A = st.acts.length || says(0) ? 560 : 60, D = A + (def ? 480 : 0), N = D + (net ? 560 : 0);
    for (const a of st.acts) if (E.U(g.battle, a.actor).sh) t.mark('burst-' + unitKey(g, a.actor), '', 900);
    return { ms: N + (end ? (falls ? 900 : 520) : 60), make: at => strikes(t, st, at), moments: [
      def ? [A, beat(1, t => t.sound(Object.values(st.guards).some(l => l.some(x => x.k === 'cover')) ? 'shield' : does('dodge') ? 'miss' : 'shield'))] : null,
      [D, beat(2, t => { if (does('dmg')) t.sound(st.evs.some(e => e.weak) ? 'bighit' : 'hit'); else if (does('miss') && !net) t.sound('miss'); if (does('heal')) t.sound('mend', { after: does('dmg') ? 160 : 0 }); })],
      end ? [N, beat(3, t => { if (falls) t.sound('faint', { after: 200 }); else if (st.end.some(e => e.t === 'dmg')) t.sound('hit'); })] : null].filter(Boolean) };
  }
  // what a card shows while a round is played back: its health, what was put against what, what it comes to, and what its ability says
  function shownOn(p, uid) {
    const st = p.cur, n = p.beat; if (!st) return { hp: p.hp[uid], ko: !!p.ko[uid] }; const falls = (st.end || []).some(e => e.t === 'ko' && e.u === uid), act = st.acts.find(a => a.actor === uid), hit = st.acts.some(a => a.to.includes(uid) && a.actor !== uid);
    const a = st.from[uid], z = n >= 3 && st.last ? st.last[uid] : n >= 2 ? st.to[uid] : a, chips = (n >= 1 && st.guards[uid] ? st.guards[uid] : []).concat(n >= 2 && st.nets[uid] ? st.nets[uid] : []).concat(n >= 3 && st.ends[uid] ? st.ends[uid] : []), says = (st.says[uid] || []).filter(q => q.beat <= n);
    const touched = act || hit || st.says[uid] || st.guards[uid] || st.nets[uid] || st.ends[uid] || falls || st.evs.concat(st.end || []).some(e => e.u === uid && (e.t === 'status' || e.t === 'skip'));
    return { hp: z, was: z !== a && n >= 2 ? a : null, ko: !!p.ko[uid] || (falls && n >= 3), falls: falls && n >= 3, chips, says, look: (touched ? '' : ' dim') + (act ? ' fx-actor' : '') + (hit ? (st.key === 'heal' ? ' fx-heal' : ' fx-target') : '') + (n === 2 && st.nets[uid] ? (st.nets[uid].some(x => x.k === 'hurt') ? ' hurt2' : ' heal2') : '') };
  }
  // who reaches whom: an arrow, the cards that lunge, and their elements flying across, all at the same time
  function strikes(t, st, at) {
    const b = t.view.g.battle, g = t.view.g, out = [], lines = [], spot = uid => at(unitKey(g, uid)), edge = (r, ux, uy) => Math.min(ux ? r.w / 2 / Math.abs(ux) : 1e9, uy ? r.h / 2 / Math.abs(uy) : 1e9), heal = st.key === 'heal';
    for (const s of st.acts) {
      const a = spot(s.actor), to = s.to.map(spot).filter(Boolean); if (!a) continue; const ty = E.typeOf(E.U(b, s.actor)), mine = E.U(b, s.actor).side === 0, [dx, dy] = to.length ? [to[0].x - a.x, to[0].y - a.y] : [0, mine ? -1 : 1], d = Math.hypot(dx, dy) || 1;
      out.push({ on: unitKey(g, s.actor), moves: [{ ms: 500, ease: 'ease-out', back: true, keys: [{ transform: 'none' }, { transform: `translate(${dx / d * 40}px,${dy / d * 40}px) scale(1.07)`, offset: .35, easing: 'ease-out' }, { transform: 'none' }] }] });
      for (const r of to) {
        const x = r.x - a.x, y = r.y - a.y, l = Math.hypot(x, y) || 1, ux = x / l, uy = y / l, s1 = edge(a, ux, uy), s2 = edge(r, ux, uy);
        if (l - s1 - s2 >= 28) lines.push({ x0: a.x + ux * s1, y0: a.y + uy * s1, x1: r.x - ux * s2, y1: r.y - uy * s2 });          // (side by side: the outlines say it)
        const T = (p, k) => `translate(${p.x - 24}px,${p.y - 24}px) scale(${k})`; out.push({ look: 'orb', kids: s.heal ? '✚' : el(big1(ty)).icon, x: 24, y: 24, w: 48, style: { width: 'auto', height: 'auto', color: s.heal ? '#4cd964' : '#fff', opacity: 0 }, moves: [{ ms: 330, delay: 150, late: true, ease: 'ease-in', keys: [{ transform: T(a, .6), opacity: 1 }, { transform: T(r, 1.5), opacity: 1, offset: .999 }, { transform: T(r, 1.5), opacity: 0 }] }] });
      }
    }
    return lines.length ? [{ look: 'aimlayer', x: t.W / 2, y: t.H / 2, w: t.W, h: t.H, kids: draw('aims', [t.W, t.H, heal, lines]) }].concat(out) : out;
  }

  // ---------------- the results ----------------
  // cards that come one at a time, each playing its little film; a tap shows them all
  const seqOf = (t, key) => (t.v.seq && t.v.seq.key === key ? t.v.seq.shown : 1), seqAll = t => { const s = coming(t); if (s) t.v.seq = { key: s.key, shown: 99 }; return !!s; };
  function comes(g) { const r = g.res || {}, sd = E.starterOf(g.starter); if (r.win && r.pick) return { key: `pick:${g.turn}:${r.node}`, ids: r.pick.map(c => c.id), gap: 180 }; if (r.win && r.evolve) return { key: `evo:${g.turn}:${r.node}`, ids: [sd.levels[r.evolve - 1], sd.evolve[r.evolve]], gap: 180 }; return null; }
  const coming = t => { const g = t.view && t.view.g, hall = g && inHall(t, g), q = hall ? honours(t, g) : g && g.phase !== 'map' && comes(g); if (!q || (!hall && !onTeam(t, g))) return null; const n = seqOf(t, q.key); return n < q.ids.length ? { key: q.key, shown: n, ms: q.ms ? q.ms[n - 1] : q.gap ? q.gap : film(q.ids[n - 1]) ? Math.round(length(film(q.ids[n - 1]))) : 500 } : null; };
  // your team in the last battle, as the Hall of Fame wrote it down
  const champions = g => { const w = (keep('hof') || []).filter(r => r.turns === g.turn && r.starter === g.starter).pop(), l = (g.res && g.res.team && g.res.team.length ? g.res.team : w && w.team.length ? w.team : g.coll.slice(0, 5)).filter(c => C[c.id]); return l.map(c => ({ id: c.id, sh: c.sh })); };
  const inTurn = (t, key, i, o) => { const on = i < seqOf(t, key); return Object.assign(on ? { anim: 'loop', at: 'q' + key + ':' + i, fresh: true } : { style: { visibility: 'hidden' } }, { key: 'q' + i }, o, coming(t) ? { run: seqAll, open: undefined } : null); };
  // a leader's thanks come first (what they hand you, how long you took); then what it did for your team
  const onTeam = (t, g) => node(g.res.node).kind !== 'boss' || t.v.resFor === g.turn + ':' + g.res.node;
  const speech = (n, words) => box('leadtalk', [D.trainerArt[n.art || n.id] ? pic(who(n.art || n.id), 'pix leadimg', { key: 'lead' }) : null, box('bubble', [box('who', n.name), box('para', '“' + words + '”')])]);
  // where the team of a trainer you beat goes now: place by place those whose place you know, and the others together, without giving it away (Patrick, January 1, 2027)
  // (of Bill's or the Dojo's three, those you did not keep were never theirs: they are still wherever they live, or with a trainer you have not beaten. Patrick, January 1, 2027: "Since bill and fighting dojo work differently, they should explain that too")
  const others = g => { const r = g.res || {}; if (!r.took || !r.visitor) return []; return (r.gm || []).filter(c => c.id !== r.took.id && C[c.id] && C[c.id].loc && !g.coll.some(x => x.id === c.id)); }, outThere = (g, c) => [].concat((g.decks || {})[C[c.id].loc] || [], (g.discard || {})[C[c.id].loc] || []).includes(c.id);
  // { leg: the alert about a legendary, says: what happened to Bill's or the Dojo's, homes: the places }, or nothing
  function whereNow(g) {
    const rest = others(g), wild = rest.length ? rest.filter(c => outThere(g, c)) : (g.res.wild || []).filter(c => C[c.id] && C[c.id].loc), kept = rest.filter(c => !wild.includes(c)); if (!wild.length && !kept.length) return null;
    const known = wild.filter(c => C[c.id].legend || placeKnown(c.id)), lost = wild.filter(c => !known.includes(c)), leg = wild.find(c => C[c.id].legend), at = leg && C[leg.id].loc, lit = on => on ? ' leg' : '',
      mons = (l, k) => box('homec', l.slice().sort((a, b) => (b === leg) - (a === leg)).map((c, i) => box('homem' + lit(c === leg), [pic(mon(c.id, c.sh), 'pix'), c === leg ? box('homen', 'Legendary!') : null], { key: k + c.id + '-' + i, label: C[c.id].name, open: 'big', arg: { id: c.id, sh: c.sh } })));
    const few = l => l.map(c => C[c.id].name).join(' and '), says = !rest.length ? null : [wild.length ? `${few(wild)} ${wild.length > 1 ? 'live' : 'lives'} in the wild, and you can still catch ${wild.length > 1 ? 'them' : 'it'}.` : '', kept.length > 1 ? `Trainers have ${few(kept)}. Beat those trainers to send them to the wild.` : kept.length ? `A trainer has ${few(kept)}. Beat that trainer to send it to the wild.` : ''].filter(Boolean).join(' ');
    // a legendary among them (Lance's, or another trainer's) is the news: its box comes first, lit up, and it is bigger (Patrick, January 1, 2027: "integrated into the rest of the notification about where they went … highlight the legendary one and have like a exciting, alert there that says legendary"). You are always told where a legendary went (the same day)
    const unknown = lost.length ? [box('homeat lost', [box('homep', lost.length > 1 ? 'Find these in the wild to learn where they live' : 'Find this one in the wild to learn where it lives'), mons(lost, 'lost')], { key: 'homeat-q', style: { background: NOPLACE } })] : [];
    return { leg: leg ? box('homeleg', `${C[leg.id].name} is loose at ${D.locations.find(l => l.id === at).name}!`) : null, says, homes: box('homes', D.locations.filter(l => known.some(c => C[c.id].loc === l.id)).sort((a, b) => (b.id === at) - (a.id === at)).map(l => box('homeat' + lit(l.id === at), [box('homep', l.name), mons(known.filter(c => C[c.id].loc === l.id), 'home')], { key: 'homeat' + l.id, style: { background: A.deckColours(l.id)[0] } }))
      .concat(unknown)
      .concat(kept.length ? box('homeat', [box('homep', kept.length > 1 ? 'With trainers' : 'With a trainer'), mons(kept, 'kept')], { key: 'homeat-t', style: { background: '#4a4a55' } }) : [])) };
  }
  const goesHome = g => { const w = whereNow(g); return w ? box('home', [w.leg, box('homet', w.says), w.homes], { key: 'home' }) : null; };
  // what a victory means for you: one list, every line alike. Only the trainer's own words are in their bubble (Patrick, January 1, 2027)
  function gained(g, n, rec) {
    const r = g.res, w = whereNow(g), line = (words, key) => box('vline', [box('ballmark'), words], { key }), best = (isNew, was) => (isNew ? [' ', box('nb', 'New best!')] : was != null ? [' ', box('pb', `(best ${was})`)] : null);
    const l = [rec ? line(box('turnsline', [box('vturns', [`${ended(n) ? 'You beat the game' : 'You beat ' + n.name} in `, box('b', `${rec.turns} turn${rec.turns === 1 ? '' : 's'}`), rec.level ? ` on ${D.ai[rec.level].label}` : null, best(rec.newBest, rec.best)]), rec.ms != null ? box('timeline', ['⏱ ', box('b', hms(rec.ms)), best(rec.newFast, hms(rec.fast))]) : null]), 'v-turns') : null,
      r.wildMax ? line(box('vsays', `You can now face up to ${r.wildMax} wild Pokémon`), 'v-wild') : null, w && w.leg ? line(w.leg, 'v-leg') : null, w ? line(box('vsays', 'Their team can now be found in the wild'), 'v-team') : null, w ? w.homes : null].filter(Boolean);
    return l.length ? box('home vlist', l, { key: 'home' }) : null;
  }
  // the secret last opponent is beaten with fewer than six: you may choose who else of yours goes into the Hall of Fame (Patrick, January 1, 2027). All of yours at once, strongest first, nothing to scroll
  function fillUp(t, g, l) {
    const { n, from } = E.fameMore(g), low = t.H < 500, all = from.slice().sort((a, b) => C[b.id].level - C[a.id].level || C[a.id].dex - C[b.id].dex), W = Math.min(t.W - 32, 1000), sm = low ? 44 : Math.min(72, Math.floor((W - 40) / 6)), room = viewH(t) - (low ? 64 : 330) - sm, size = { px: 0, cols: 1 }, team = g.res.team.filter(c => C[c.id]).concat(l.map(id => all.find(c => c.id === id)));
    for (let c = 1; c <= all.length; c++) { const r = Math.ceil(all.length / c), px = Math.floor(Math.min(120, (W - 8 * (c - 1)) / c, (room - 8 * (r - 1)) / r)); if (px > size.px) Object.assign(size, { px, cols: c }); }
    let per = all.length; if (size.px < 56) { const c = Math.floor((W + 8) / 64); Object.assign(size, { px: Math.floor((W + 8) / c) - 8, cols: c }); per = c * Math.max(1, Math.floor((room + 8) / (size.px + 8))); }          // too many to tap at a good size: pages of them
    const last = Math.ceil(all.length / per) - 1, at = Math.min(t.v.famePage || 0, last), turn = (d, k, w) => last > 0 ? btn(d < 0 ? '‹' : '›', 'hturnb', { key: k, label: w, off: d < 0 ? !at : at === last, run: t => { t.v.famePage = at + d; } }) : null;
    const head = box('fhead', low ? `Choose ${n} more` : n === 1 ? 'Choose one more for the Hall of Fame' : `Choose ${n} more for the Hall of Fame`), six = box('fteam', Array.from({ length: g.res.team.length + n }, (_, i) => box('fslot' + (team[i] ? '' : ' none'), team[i] ? pic(mon(team[i].id, team[i].sh), 'pix') : '?', { key: 'fs' + i, style: { width: sm + 'px', height: sm + 'px' } })));
    const go = box('fgo', [turn(-1, 'fprev', 'The ones before'), btn(l.length ? 'Hall of Fame' : 'Just these', 'btn big', { key: 'famed', run: t => { if (l.length) { act(t, { t: 'fame', ids: l }); refame(t.view.g); } t.v.fame = null; enterHall(t); } }), turn(1, 'fnext', 'The ones after')]);
    const pick = box('fpick', all.slice(at * per, at * per + per).map(c => { const on = l.includes(c.id); return btn('', 'fone' + (on ? ' on' : ''), { key: 'f' + c.id, label: C[c.id].name + ', level ' + lvName(C[c.id].level), on, style: { width: size.px + 'px', height: size.px + 'px' }, kids: [pic(mon(c.id, c.sh), 'pix'), on ? box('fok', '✓') : null], run: t => { const x = t.v.fame; if (on) x.splice(x.indexOf(c.id), 1); else if (x.length < n) x.push(c.id); else if (n === 1) x[0] = c.id; else t.toast('Your team is full. Tap one you chose to take it out.'); } }); }), { style: { maxWidth: size.cols * (size.px + 8) + 'px' } });
    return low ? [box('flow', [head, six, go]), pick] : [head, six, pick, go];
  }
  // (the win is written down the moment it happens; whoever joins later is added to it)
  function refame(g) { const all = keep('hof') || [], r = all.filter(r => r.turns === g.turn && r.starter === g.starter).pop(); if (r) { r.team = g.res.team.map(c => ({ id: c.id, sh: c.sh })); save('hof', all); } }
  function result(t, g) {
    const r = g.res, n = node(r.node), sd = E.starterOf(g.starter), H = viewH(t), st = g.coll.find(c => c.starter) || g.coll[0];
    if (!r.win) return box('scr kos', [box('kobox', [box('kopic', [pic(mon(st.id, st.sh), 'pix'), box('spark', '✦'), box('spark', '✦'), box('spark', '✦')]), box('kotxt', 'You are KO\'d!'), box('kotap', 'Tap anywhere to continue')])], { key: 'ko', run: t => act(t, { t: 'done' }) });
    const won = g.phase === 'won', leave = o => btn(won ? 'Hall of Fame' : 'Continue', 'btn big', Object.assign({ key: 'on', run: won ? (E.fameMore(g).n ? t => { t.v.fame = []; } : enterHall) : t => act(t, { t: 'done' }) }, o)), rec = (keep('recorded') || {})[recKey(g)];
    const team = !!(r.levelUp || r.evolve || r.legend || r.pick || r.took), page = (kids, key) => box('scr full', [box('center mid', kids)], { key });
    if (won && t.v.fame) return page(fillUp(t, g, t.v.fame), 'fame');
    if (!onTeam(t, g)) return page([box('banner', ended(n) ? 'CHAMPION!' : 'Victory!'),
      ended(n) ? null : speech(n, n.say || 'Well fought!'), gained(g, n, rec),
      team ? btn('Continue', 'btn big', { key: 'team', run: t => { t.v.resFor = g.turn + ':' + r.node; } }) : leave()], 'thanks');
    // the cards you choose between are as big as they can be while all of them fit on the screen at once
    const low = t.H < 500, fit = (k, w, h) => { let best = low ? 90 : 120; for (let rows = 1; rows <= 3; rows++) { const per = Math.ceil(k / rows), c = Math.min(Math.floor((w - (per - 1) * 12) / per), Math.floor((h - (rows - 1) * 12) / rows / CH)); if (c > best * (rows > 1 ? 1.12 : 1)) best = c; } return Math.min(best, 420); };
    const guest = n.kind === 'visitor', many = r.pick ? r.pick.length : r.evolve ? 2 : 0, cw = many ? fit(many, t.W - 84, H - (low ? (r.pick ? (guest ? 218 : 140) : 110) : r.pick ? (guest ? 470 : 360) : 230)) : 230, room = H - (low ? 190 : 360), one = (c, words) => [box('status', words), box('hrow mids', card(c, Object.assign({ cw: Math.max(140, Math.min(360, Math.floor(room / CH), t.W - 60)) }, looping)))], seq = comes(g);
    const top = r.pick ? Math.max(...r.pick.map(c => C[c.id].level)) : 0, take = t.v.take != null && r.pick && r.pick[t.v.take] ? t.v.take : null, have = c => !!(r.have && r.have.includes(c.id)), ever = r.pick ? keep('dexcaught') || {} : {};          // (ever: this very card has been yours, in any game: the Pokédex's Poké Ball)
    const before = (() => { const lv = r.levelUp - 1; return lv >= 1 ? (g.evolved && sd.evolve && sd.evolve[lv] ? sd.evolve[lv] : sd.levels[lv - 1]) : st.id; })(), lcw = Math.max(110, Math.min(330, Math.floor(room / CH), Math.floor((t.W - 150) / 2)));
    return [r.pick || r.evolve ? box('top maptop choosing', corner(t, g), { key: 'restop' }) : null, page([
      box('banner', r.pick ? 'Catch one!' : r.evolve ? 'Evolution!' : r.levelUp ? 'Level up!' : ended(n) ? 'CHAMPION!' : 'Victory!'),
      guest && !r.took ? speech(n, r.allHave ? 'Wow, you already have all the evolutions!' : r.fallback ? 'You have all three already! Here, take an Eevee.' : 'Take your pick!') : null,
      r.levelUp && !r.evolve ? [box('status', `Your starter grew to level ${lvName(r.levelUp)}!`), box('hrow lvrow', [card({ id: before, sh: st.sh }, Object.assign({ cw: lcw }, looping)), box('lvarrow', '➜'), card({ id: st.id, sh: st.sh }, Object.assign({ cw: lcw, open: 'zoom', arg: { uid: st.uid, only: true } }, looping))])] : null,
      r.legend ? one(r.legend, `${C[r.legend.id].name}${r.legend.sh ? ' ✨' : ''} joins your team!`) : null,
      r.evolve ? [box('status', `${C[sd.levels[r.evolve - 1]].name} is ready to evolve! Which will it be?`), box('hrow picks', [[sd.levels[r.evolve - 1], false], [sd.evolve[r.evolve], true]].map(([id, yes], i) => card({ id, sh: 0 }, inTurn(t, seq.key, i, { cw, run: t => act(t, { t: 'evolve', yes }) }))))] : null,
      r.pick ? [box('hrow picks', r.pick.map((c, i) => card(c, inTurn(t, seq.key, i, { cw, key: 'pick' + i, sel: take === i, mark: have(c) ? 'You have it' : '', cls: have(c) ? 'owned' : '', kids: ever[c.id] ? been() : null, run: have(c) ? undefined : t => { t.v.take = t.v.take === i ? null : i; } })))),
        box('pickbar', [btn('Throw Pokéball', 'btn big', { key: 'throw', off: take === null, run: caught }), take !== null && C[r.pick[take].id].level < top ? box('pwarn', `⚠ ${C[r.pick[take].id].name} is not the highest level here`) : null])]
        : r.took ? [box('status', `You caught ${C[r.took.id].name}${r.took.sh ? ' ✨' : ''}!`), box('hrow took', [card(r.took, Object.assign({ cw: guest ? Math.max(90, Math.min(260, Math.floor((H - (low ? 190 : 550)) / CH))) : cw }, looping)), low ? goesHome(g) : null]), low ? null : goesHome(g)] : null,
      r.pick || r.evolve ? null : leave()], 'team')];
  }
  // catching a card: a Poké Ball is thrown at the one you picked, it wobbles, clicks, and the card is yours
  function caught(t) {
    seqAll(t); const i = t.v.take, me = 'pick' + i, keep = t => { t.v.take = null; act(t, { t: 'take', i }); };
    if (!t.film('catch', { ms: 2230, landed: keep, moments: [[1790, t => { t.sound('gotcha'); return false; }]], make(at) {
      const c = at(me), s = Math.max(46, Math.min(86, c.w * .4)), from = t.H - c.y + s, ball = { x: c.x, y: c.y, w: s };
      return [{ on: me, moves: [{ ms: 340, delay: 480, ease: 'ease-in', keys: [{ filter: 'brightness(1)', transform: 'scale(1)', opacity: 1 }, { filter: 'brightness(4)', transform: 'scale(.9)', opacity: 1, offset: .35 }, { filter: 'brightness(4)', transform: 'scale(.05)', opacity: 0 }] }] },
        Object.assign({ look: 'cball', kids: box('dot'), moves: [{ ms: 480, ease: 'cubic-bezier(.2,.7,.3,1)', keys: [{ transform: `translate(0,${from}px) rotate(0)` }, { transform: `translate(0,${from * .35}px) rotate(360deg)`, offset: .6 }, { transform: 'translate(0,0) rotate(720deg)' }] },
          { ms: 950, delay: 840, ease: 'ease-in-out', keys: [0, -28, 26, -20, 16, -8, 0].map(r => ({ rotate: r + 'deg' })) }, { of: '.dot', ms: 1, delay: 1790, keys: [{ background: '#fff', boxShadow: 'none' }, { background: '#ffd23f', boxShadow: '0 0 14px #ffd23f' }] }], style: { opacity: 1 } }, ball),
        Object.assign({ look: 'cring', moves: [{ ms: 380, delay: 1790, late: true, ease: 'ease-out', keys: [{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(3.2)', opacity: 0 }] }], style: { opacity: 0 } }, ball),
        { look: 'ctxt', kids: 'Gotcha!', x: c.x, y: c.y + s / 2 + 28, w: 260, h: 36, moves: [{ ms: 260, delay: 1790, ease: 'ease', keys: [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }] }] }];
    } })) { t.sound('gotcha'); keep(t); }
  }
  // ---------------- becoming Champion: Professor Oak takes you into the Hall of Fame (the room itself: fame.js) ----------------
  const hallKey = g => 'won:' + g.turn, inHall = (t, g) => g.phase === 'won' && (!g.res || t.v.hall === hallKey(g));
  function enterHall(t) { const g = t.view.g; t.v.hall = hallKey(g); t.v.seq = null; t.redraw(); t.film('inhall', t.doors(Object.assign({}, DOORS, { on: 'won' }))); }
  // what happens there, one after another: the door, the Poké Balls that go into the machine, each Pokémon alone, and then all of you
  const FALL = 420;
  function honours(t, g) { const team = champions(g); return { key: hallKey(g), ids: ['door', 'balls'].concat(team.map(c => c.id), 'all'), ms: [1500, 1900 + team.length * FALL + 1100].concat(team.map(c => (film(c.id) ? Math.max(1900, Math.min(3400, Math.round(length(film(c.id))))) : 1900))) }; }
  // a Pokémon without its card, moving as on it
  const alive = (c, px, at) => { const f = film(c.id), still = mon(c.id, c.sh), style = { width: px + 'px', height: px + 'px' }; return f ? { is: 'sprite', look: 'hmon', src: still, label: C[c.id].name, strip: png(f[c.sh ? 's' : 'n']), frames: f.f, size: f.w, box: f.box, play: f.enter.concat(f.idle), start: at, phase: 0, least: 20, style } : pic(still, 'hmon', { style }); };
  const hallPaint = (lit, balls, badges, cup) => ({ name: 'hall ' + [lit, balls, badges.join(''), cup].join(' '), paint: PokemonRollHall.paint({ lit, balls, badges, cup }) }), small = (name, w, h, paint) => TL.scene.room.picture('pokemon-roll ' + name, w, h, paint);
  const flames = L => L.torches.map(([x, y], i) => ({ at: [x, y - 5, 22, 26], look: 'hflame', key: 'flame' + i, kids: [0, 1, 2].map(n => pic(small('flame' + n, 22, 26, PokemonRollHall.flame(n)), 'hfl f' + n)) }));
  const won1 = () => PokemonRollHall.facts(keep('hof'), C, D.starters), myBadges = () => { const rec = (keep('scores') || {})[choices().size] || {}; return D.nodes.filter(n => n.gym && rec[n.id] != null).map(n => n.id); };
  const loyalOne = (F, [x, y, w]) => F.loyal[0] && { at: [x - 2, y - 2, w + 4, 40], look: 'hgold', key: 'hgold', kids: pic(mon(F.loyal[0].id, 0)) };
  // how big n things can be side by side in so much room, and how many in a row (fewer rows, unless more make them clearly bigger)
  const NAMED = 88, fitting = (n, w, h, under, gap = 8, most = 400) => { let best = { px: 24, cols: Math.max(1, Math.floor((w + gap) / (NAMED + gap))) }; for (let c = n; c >= 1; c--) { if (c > 1 && c * (NAMED + gap) - gap > w) continue; const r = Math.ceil(n / c), px = Math.floor(Math.min(most, (w - gap * (c - 1)) / c, (h - gap * (r - 1)) / r - under)); if (px > best.px * 1.12) best = { px, cols: Math.ceil(n / r) }; } return best; };          // (never narrower than a name)
  const standing = (team, { px, cols }, at) => box('hteam', box('hrows', team.map((c, i) => { const w = Math.max(px, NAMED), nm = C[c.id].name + (c.sh ? ' ✨' : ''); return box('hone', [alive(c, px, at + i), box('hname', nm, { style: { fontSize: Math.min(17, Math.floor(w * 1.45 / nm.length)) + 'px' } }), box('hlv', 'Level ' + lvName(C[c.id].level))], { key: 'hone' + i, label: C[c.id].name, style: { width: w + 'px' }, open: 'big', arg: { id: c.id, sh: c.sh }, over: true }); }), { style: { maxWidth: cols * (Math.max(px, NAMED) + 8) + 'px' } }));
  function champion(t, g) {
    const F = won1(), team = champions(g), q = honours(t, g), step = seqOf(t, q.key), at = q.ids.length <= step ? 'all' : step === 1 ? 'door' : step === 2 ? 'balls' : 'one', c = at === 'one' ? team[step - 3] : null, mine = bestOf(bests(), g.size, levelOf(g)), best = mine.turns.game, fast = mine.times.game, won = (keep('hof') || []).filter(r => r.turns === g.turn && r.starter === g.starter).pop(), me = who('PLAYER_' + (choices().avatar || 'M')), low = t.H < 500, W = t.W, H = t.H;
    const Q = TL.scene.room.size(W, H), L = PokemonRollHall.plan(Q), u = Q.unit, size = at === 'all' ? fitting(team.length, Math.min(W, 1000) - 32, low ? H - 190 : H * .4, 54, 8, 220) : null;
    return t.room(Object.assign(hallPaint(true, at === 'all' || at === 'one' ? Math.min(12, team.length) : 0, myBadges()), { key: 'won', look: 'hceremony at-' + at, things: () => [loyalOne(F, L.statue)].concat(flames(L),
      at === 'door' || at === 'balls' ? [{ at: [Q.w / 2 - 35, L.people, 34, 34], look: 'hwalk', key: 'hme', kids: pic(me) }, { at: [Q.w / 2 + 1, L.people, 34, 34], look: 'hwalk', key: 'hoak', kids: pic(who('OAK')) }] : [],
      at === 'balls' ? team.map((_, i) => ({ at: L.slots[i % 12], look: 'hball', key: 'hball' + i, style: { animationDelay: 1700 + i * FALL + 'ms', '--from': -(L.slots[0][1] + 8) * u + 'px' }, kids: pic(small('ball', 7, 7, PokemonRollHall.ball)) })) : []),
    kids: [box('hlight', null, { key: 'hlight' }),
      at === 'balls' ? box('hsays', [box('who', 'Professor Oak'), 'Congratulations, Champion! Your Pokémon will be remembered here forever.'], { key: 'hsays' }) : null,
      c ? box('halone', [box('hbeam'), alive(c, Math.floor(Math.min(W * .72, H * (low ? .6 : .46), 520)), 'alone' + q.key + step), box('halname', [C[c.id].name, c.sh ? ' ✨' : '']), box('hallv', 'Level ' + lvName(C[c.id].level))], { key: 'alone' + step }) : null,
      at === 'all' ? box('hphoto', [box('hplaque', [box('hno', 'Hall of Fame No. ' + Math.max(1, F.list.length)), box('hturn', [`${D.ai[levelOf(g)].label} · `, box('b', `${g.turn} turns`), best != null ? ` · Best: ${best}` : null, won && won.ms != null ? box('hfast', [box('b', hms(won.ms)), fast != null ? ` · Best: ${hms(fast)}` : null]) : null])]), pic(me, 'hyou', { style: low ? { height: H * .3 + 'px' } : { height: Math.min(W * .5, H * .25) + 'px' } }), standing(team, size, 'all' + q.key),
        box('hdock', [btn('Keep playing', 'btn big', { key: 'on', run: t => t.play({ move: 'keepgoing' }) }), btn('Main menu', 'btn big alt', { key: 'home', do: 'home' })])], { key: 'hphoto' }) : null] }));
  }

  const PDEX = () => box('pdin', [box('pdbody', [box('pdlens'), ['r', 'y', 'g'].map(c => box('pdled ' + c)), box('pdbtn'), box('pdbar'), box('pdpad')]), box('pdscr'), box('pdlid', [box('pdf'), box('pdb')])]);
  const dexSize = (t, r) => { const k = Math.min(.4 * t.H / r.h, .56 * t.W / r.w), w = r.w * k, h = r.h * k, u = Math.sqrt(w * h) / 100; return { u, small: { x: t.W / 2, y: t.H / 2 - 3 * u, w, h } }; };
  // its size: the same for the list and for one Pokémon, with room beside it to tap (Patrick, December 30, 2026)
  const dexIs = t => ({ w: Math.floor(Math.min(760, t.W * .94, t.W - 24)), h: Math.floor(Math.min(t.H * .92, t.H - t.safe.top - (t.safe.bottom || 0) - 24)) }), dexFits = t => { const r = dexIs(t); return { width: r.w + 'px', maxWidth: 'none', height: r.h + 'px', maxHeight: 'none', flex: 'none', boxSizing: 'border-box' }; };
  // and back, quickly: out of its screen, the lid shuts, and it is put away
  function shutDex(t) {
    if (t.filming) return; const back = m => Object.assign({}, m, { keys: m.keys.slice().reverse() });
    if (!t.film('undex', { ms: 530, high: true, landed: t => t.close(), make(at) {
      const r = at('dexbox'); if (!r) return null; const { u, small } = dexSize(t, r), go = t.into(small, r, { ms: 215 });
      return [{ on: 'dexbox', moves: [back(go.page), { ms: 225, keys: [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }] }] },
        Object.assign({ look: 'pdex', style: { '--u': u + 'px' }, kids: PDEX(), moves: [back(go.frame), { ms: 75, keys: [{ opacity: 0 }, { opacity: 1 }] },
          { of: '.pdscr', ms: 100, delay: 150, keys: [{ opacity: 0 }, { opacity: 1 }] }, { of: '.pdlid', ms: 175, delay: 183, ease: 'inout', keys: [{ transform: 'rotateY(-165deg)' }, { transform: 'rotateY(0deg)' }] },
          { of: '.pdin', ms: 180, delay: 350, ease: 'in', keys: [{ transform: 'none' }, { transform: `translateY(${t.H}px) rotate(8deg)` }] }] }, small)];
    } })) t.close();
  }
  // the Hall of Fame is a place: its doors swing open and you walk in; Done, or a touch on the hall itself, and you are back outside
  const DOORS = { on: 'hall', look: 'hofdoors', kids: box('hsign', 'Hall of Fame') };
  function openHall(t) { t.open('records'); t.film('hall', t.doors(DOORS)); }
  function leaveHall(t) { if (t.filming) return; if (!t.film('unhall', t.doors(Object.assign({ out: true, landed: t => t.close() }, DOORS)))) t.close(); }
  // the Pokédex comes up, its lid swings open, its screen lights up, and you go into it: what is on the little screen is the Pokédex itself
  function openDex(t) {
    t.open('dex');
    t.film('dex', { ms: 1400, high: true, make(at) {
      const r = at('dexbox'); if (!r) return null; const { u, small } = dexSize(t, r), go = t.into(small, r, { ms: 480, delay: 900 });
      return [{ on: 'dexbox', moves: [go.page, { ms: 600, keys: [{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }] }] },
        Object.assign({ look: 'pdex', style: { '--u': u + 'px' }, kids: PDEX(),
          moves: [go.frame, { ms: 160, delay: 1230, keys: [{ opacity: 1 }, { opacity: 0 }] },
            { of: '.pdin', ms: 340, ease: 'pop', keys: [{ transform: `translateY(${t.H * .7}px) rotate(-10deg)` }, { transform: 'none' }] },
            { of: '.pdlens', ms: 280, delay: 260, keys: [{ filter: 'brightness(1)' }, { filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }, { filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }] },
            { of: '.pdlid', ms: 420, delay: 400, ease: 'inout', keys: [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-165deg)' }] },
            { of: '.pdscr', ms: 230, delay: 720, keys: [{ opacity: 1, background: '#0c1a22' }, { opacity: 1, background: '#d8fbff', offset: .35 }, { opacity: 0, background: '#d8fbff' }] }] }, small)];
    } });
  }

  // ---------------- the pop-ups ----------------
  const sheet = (kids, o) => ({ look: 'plain', kids: box('sheet' + (o && o.tall ? ' column' : ''), kids, Object.assign({ close: true, self: true }, o)) }), panel = (kids, look, style, key) => box('box' + (look ? ' ' + look : ''), kids, key ? { style, key } : { style }), h2 = (w, o) => text(w, 'h2', o), cap = (w, size) => text(w, 'hcap', size ? { style: { fontSize: size + 'px' } } : undefined);
  const COLUMN = w => ({ maxWidth: w + 'px', display: 'flex', flexDirection: 'column', gap: '12px' }), close = (words = 'Close', look = 'btn ghost') => btn(words, look, { close: true, mid: true });
  const sprites = (list, px) => list.map(c => pic(mon(c.id, c.sh), 'pix', { style: { width: px } }));
  // what the Pokédex knows of the cards at a place (Patrick, December 30, 2026: "you can actually see at a glance what's in there, what you've encountered"): type by type, the cards whose place you know (`placeKnown`) and a "?" for each of the others.
  // The cards are as big as lets all of them show at once (w x h: the room there is); touch one to read it. It is shown shiny when it is shiny in this game and you have met a shiny one
  const unknown = (cw, colour) => box('glc', box('glq', '?', { style: { height: Math.round(cw * CH) + 'px', fontSize: cw * .6 + 'px', borderRadius: cw * .07 + 'px', background: colour } }), { style: { width: cw + 'px' } });
  function glCard(g, id, cw, known) {
    if (!known) return unknown(cw, el(C[id].type).color); const sh = shinyOf(g, id);
    return box('glc', card({ id, sh }, { cw, open: 'big', arg: { id, sh }, over: true, kids: (keep('dexcaught') || {})[id] ? been() : null }), { key: 'gl' + id, style: { width: cw + 'px' } });
  }
  // (a legendary there comes first, face up: you always know of it)
  function glance(g, ids, w, h) {
    const by = {}, met = keep('dexfound2') || {}, knows = id => !!C[id].legend || !!(met[id] || []).length; for (const id of ids) (by[C[id].type] = by[C[id].type] || []).push(id);
    const kinds = Object.keys(by).sort((a, b) => by[b].length - by[a].length || (a < b ? -1 : 1)), high = cw => { const per = Math.max(1, Math.floor((w - 14) / (cw + 6))); let x = 0, row = 0, all = 0; for (const k of kinds) { const n = by[k].length, me = Math.max(118, 64 + 9.5 * k.length, Math.min(n, per) * (cw + 6) + 10), tall = Math.ceil(n / per) * (cw * CH + 6) + 50; if (x && x + me > w) { all += row; x = row = 0; } x += me + 8; row = Math.max(row, tall); } return all + row; };
    let cw = Math.min(190, Math.floor((w - 14) / 2) - 6); const least = Math.min(h < 260 ? 52 : 84, Math.floor(((w - 8) / 2 - 10) / 2) - 6); while (cw > least && high(cw) > h) cw -= 2;
    return box('glance', kinds.map(k => box('glkind', [box('glhead', [box('tyb', el(k).icon, { style: { background: el(k).color } }), box('b', k), box('tycount', String(by[k].length))]),
      box('glcards', by[k].slice().sort((a, b) => !!C[b].legend - !!C[a].legend || knows(b) - knows(a) || (knows(a) ? C[a].level - C[b].level : 0)).map(id => glCard(g, id, cw, knows(id))))], { key: 'kind-' + k })));
  }
  // a Pokémon you have not seen yet, but were told where it lives (a spotted legendary): its page opens too, with the place and a silhouette. It does not count as seen
  const told = d => { const f = keep('dexfound2') || {}; return Object.values(C).some(c => c.dex === d && (f[c.id] || []).length); };
  const dexList = () => { const by = {}; for (const c of Object.values(C)) if (c.dex && (!by[c.dex] || c.level < by[c.dex].level)) by[c.dex] = c; return by; }, dexNums = () => Object.keys(dexList()).map(Number).sort((a, b) => a - b);
  const sheets = {
    status: (t, x) => { const b = t.view.g.battle, u = b && E.U(b, x.uid); if (!u) return null; const on = statuses(u), list = x.k ? on.filter(q => q[0] === x.k) : on;
      return Object.assign(sheet(panel([h2(C[u.id].name + (u.skip ? ' loses this round' : '')), box('stl', list.map(([k, n]) => box('stw', [lies(k, n), box('stx', [box('b', KW[k][0].replace(/^\S+ /, '')), text(KW[k][1])])]))), box('hnav', [btn('See the card', 'btn alt', { open: 'big', arg: { id: u.id, sh: u.sh }, over: true }), close('OK', 'btn')])], '', COLUMN(480))), { shade: 'high' }); },
    // Porygon: the element a teammate's move gets, with what the enemy across from it is weak to
    recast: (t, x) => { const b = t.view.g.battle, z = b && E.U(b, x.tgt); if (!z || b.stage !== 'assign') return null; const c = b.cols[E.colIdx(b, x.tgt)], foe = c && c[1] != null ? E.U(b, c[1]) : null;
      return Object.assign(sheet(panel([h2(`${C[z.id].name}’s move becomes…`), foe ? cap(`${C[foe.id].name}, across from it, is weak to ${C[foe.id].weak}.`, 20) : null, box('elpick', Object.keys(D.elements).map(el => btn(D.elements[el].icon + ' ' + el, 'chip' + (foe && C[foe.id].weak === el ? ' on' : ''), { key: 'el' + el, run: t => { t.close(); act(t, { t: 'retype', uid: x.uid, tgt: x.tgt, el: el.toLowerCase() }); } }))), close('No change', 'btn alt')], '', COLUMN(480))), { shade: 'high' }); },
    told: (t, x) => Object.assign(sheet(panel([h2(x.h), cap(x.p, 20), close('OK', 'btn')], '', COLUMN(x.wide || 440))), { shade: 'high' }),
    explain: (t, x) => sheets.told(t, explain(x.id, x.p, x.i)),
    big: (t, c) => Object.assign(sheet(box('one', card({ id: c.id, sh: c.sh }, { cw: biggest(t, 90, 700), big: true, anim: 'loop', fresh: true, at: 'big' + c.id + (c.sh ? 's' : '') }))), { shade: 'high' }),          // (over Professor Oak's tip too)
    menu: t => { const inside = !!(t.view.g && t.view.g.battle); const rows = t.menuRows(['engine'], 'btn alt'), first = q => (q.key === 'menu-undo' || q.key === 'menu-restart'); return sheet(panel([h2('Menu'), t.menu([].concat(rows.filter(first), btn('Settings', 'btn alt', { do: 'settings', shut: true }), btn('Pokédex', 'btn alt', { key: 'dex', run: openDex }), inside ? null : btn('Hall of Fame', 'btn alt', { key: 'hof', run: openHall }), rows.filter(q => !first(q)), btn('Main menu', 'btn', { do: 'home', at: { deal: inside || t.view.g.phase !== 'map' ? undefined : false }, also: t => { t.v.trip = (t.v.trip || 0) + 1; t.v.deal = undefined; } })).filter(Boolean)), close()], 'menubox', { maxWidth: '560px' }), { shrink: { key: ['pr:menu', rows.length, inside, t.W, viewH(t)].join(':'), of: '.menubox', least: .55 } }); },          // (every row fits, however low the screen)
    // your cards: the top one flies out of the pile and grows, the rest after it, and they lie side by side so that every picture shows; tap one to see it big, tap beside them and they fly back into the pile (Patrick, December 31, 2026)
    coll: t => { const g = t.view.g; return t.fromPile('coll', { pile: 'mypile-top', top: 'mine' + partner(g).uid, least: t.W < 560 ? 160 : 200, cards: mine(g).map(c => ({ key: 'mine' + c.uid, tap: t => t.open('zoom', { uid: c.uid }, true), draw: (cw, touch) => card(c, Object.assign({ cw }, looping, touch)) })) }); },
    // one of your cards, as big as the screen allows; the arrows, or a finger to the side, go to the next
    zoom(t, x) {
      const list = mine(t.view.g), i = list.findIndex(c => c.uid === x.uid), c = list[i], to = d => ({ uid: list[(i + d + list.length) % list.length].uid }), step = (t, d) => { t.close(); t.open('zoom', to(d), true); }; if (!c) return null;
      return Object.assign(sheet([box('one', card(c, { cw: biggest(t, 130, 760), big: true, anim: 'loop', fresh: true, at: 'zoom' + c.uid, key: 'zoom' + c.uid })), x.only ? null : box('hnav', [btn('◀', 'ib', { run: t => step(t, -1) }), close('Close', 'btn'), btn('▶', 'ib', { run: t => step(t, 1) })])]), x.only ? null : { swipe: step });
    },
    help: t => {
      const m = (id, off) => pic(mon(id, 0), 'pix' + (off ? ' faint' : '')), d = (n, o) => t.chit(n, Object.assign({ shape: 'die' }, o)), place = id => t.chit('', { shape: 'tile', kids: draw('scene', node(id)) });
      return sheet(panel([t.howTo({ goal: 'Catch Pokémon, earn badges and become Champion.', steps: [
        { pic: [m('10'), box('vs', 'VS'), m('4.2')], title: 'Put your Pokémon down', text: 'Drag a card into a column. Each of yours faces one of theirs.' },
        { pic: [d(3), d(6), d(1), '→', m('4.2')], title: 'Roll, and give them out', text: 'Drag each die onto a card. Each number is a different move.' },
        { pic: [m('4.2'), '→', '💥', '←', m('10')], title: 'Fight!', text: 'Everyone attacks at the same time. Tap to go from one step to the next.' },
        { pic: [t.chit('♥ 0', { shape: 'pill', c: '#e5484d', ink: '#fff' }), '→', m('10', true), '✕'], title: 'Knock them all out', text: 'A card at 0 health is out when the round ends.' },
        { pic: [m('10'), '→', t.chit('', { c: '#ffd23f', kids: m('10') }), '✓'], title: 'Catch one', text: 'Beat wild Pokémon, and you keep one of the cards you beat.' },
        { pic: ['L1', 'B1', 'B2'].flatMap((id, i) => (i ? ['→', place(id)] : [place(id)])).concat('→', '🏆'), title: 'Beat the gym leaders', text: 'Each gives you a badge. Beat Lance to become Champion.' },
      ], more: D.how.map(x => '- ' + x).join('\n') }), close('Done', 'btn')], 'hbox howto'));
    },
    // the Pokédex: a toggle only dims the ones that do not match it
    dex(t) {
      const by = dexList(), nums = dexNums(), seen = keep('dex') || {}, cg = keep('dexcaught') || {}, got = new Set(Object.values(C).filter(c => cg[c.id]).map(c => c.dex)), f = t.v.dexf || '', ball = box('pbi');
      return sheet(panel([h2('Pokédex'), box('dxcount', [box('words', `${nums.filter(d => seen[d]).length} of ${nums.length} seen`), box('words', [ball, `${nums.filter(d => got.has(d)).length} of ${nums.length} caught`])]),
        box('dxfilter', [['seen', 'Seen'], ['caught', 'Caught']].map(([k, l]) => btn('', 'chip' + (f === k ? ' on' : ''), { key: k, kids: [k === 'caught' ? [ball, ' '] : null, l], run: t => { t.v.dexf = t.v.dexf === k ? '' : k; } }))),
        box('dxgrid', nums.map(d => { const k = !!seen[d], hint = !k && told(d), mine = got.has(d), dim = f === 'seen' ? !k : f === 'caught' ? !mine : false; return box('dxc' + (k ? ' got' : hint ? ' hint' : '') + (dim ? ' dim' : '') + (f === 'caught' && k && !mine ? ' grey' : ''), [k || hint ? pic(png(D.art[d].n), 'pix' + (hint ? ' sil' : '')) : box('dxq', '?'), box('no', 'No. ' + String(d).padStart(3, '0')), box('b', k || hint ? by[d].name : '???')], k || hint ? { open: 'dexcard', arg: { d }, over: true } : null); })), btn('Done', 'btn', { key: 'dexdone', run: shutDex })], 'hbox dexbox', Object.assign(dexFits(t), { overflow: 'auto' }), 'dexbox'), { close: undefined, run: shutDex });
    },
    // every version of a Pokémon: one card you can turn round, with the deck it comes from on its back; a version you never had is a silhouette
    dexcard(t, { d }) {
      const cs = Object.values(C).filter(c => c.dex === d).sort((a, b) => (a.loc === 0) - (b.loc === 0) || a.level - b.level), own = keep('dexcards') || {}, fnd = keep('dexfound2') || {}, shs = keep('dexshiny') || {}, cg = keep('dexcaught') || {}, seen = keep('dex') || {}, n = cs.length, size = dexIs(t);
      const W = size.w - 34, Hh = size.h - 98; let cw = 70; for (let r = 1; r <= n; r++) { const per = Math.ceil(n / r), rr = Math.ceil(n / per), c = Math.floor(Math.min(460, (W - (per - 1) * 26) / per, (Hh - (rr - 1) * 16 - rr * 128) / rr / CH)); if (c > cw) cw = c; }
      if (cw < 160) { const per = Math.min(n, W >= 700 ? 3 : 2); cw = Math.floor(Math.min(230, (W - (per - 1) * 26) / per)); }          // too many to fit on one screen: they scroll
      const beside = t.W < 520 && n === 2 ? Math.floor(Math.min(W - 100, (Hh - 16) / 2 / CH)) : t.H < 500 && n < 4 ? Math.floor(Math.min((W - (n - 1) * 26) / n - 100, (Hh - 8) / CH)) : 0, left = t.H < 500 ? beside > 110 : beside > cw; if (left) cw = beside;          // two on a phone held upright: the words stand left of each card, and the cards are bigger (Patrick, December 30, 2026)
      const ch = Math.round(cw * CH), known = !!seen[d] && !cs.some(c => own[c.id]), nums = dexNums().filter(x => seen[x] || told(x)), step = by => t => { if (nums.length < 2) return; t.close(); t.open('dexcard', { d: nums[(nums.indexOf(d) + by + nums.length) % nums.length] }, true); }, shy = t.v.shy || {}, at = l => (D.locations.find(x => x.id === l) || {}).name;
      const back = (kids, bg) => box('dxback', kids, { style: { background: bg } });
      return sheet(panel([box('dxtop', [btn('‹ All', 'btn alt', { key: 'dexall', close: true }), box('dxname', [box('b', dexList()[d].name), box('sm', 'Drag a card to turn it')]), btn('◀', 'ib', { label: 'Previous', run: step(-1) }), btn('▶', 'ib', { label: 'Next', run: step(1) })]), box('dxvs2', cs.map(c => { const have = !!own[c.id] || (known && c.loc !== 0 && c === cs.find(x => x.loc !== 0)), sh = !!shy[c.id] && !!shs[c.id], met = !!(fnd[c.id] || []).length;          // you know where it lives: its place shows, and it is always the place it has in the game now (Patrick, December 30, 2026)
        const where = c.loc === 0 ? ['Starter', 'This version is a starter. It only comes to you if you choose it (or grow it) as your starter.'] : met ? [at(c.loc), 'You can find this card in the wild here: ' + at(c.loc) + '.'] : ['Not found yet', HOWKNOWN];
        const other = c.loc === 0 ? back(draw('back', ['oak', true]), '#0c4a26') : met ? back(draw('back', [c.loc, true]), A.deckColours(c.loc)[0]) : back([box('dxq2', '?'), box('dxlab', 'Location unknown')], NOPLACE);
        return box('dxv2' + (left ? ' left' : ''), [{ is: 'sides', look: 'dxturn', key: 'turn' + c.id, up: true, spin: true, label: C[c.id].name + ': turn the card', front: card({ id: c.id, sh: sh ? 1 : 0 }, { cw, cls: have ? '' : 'sil', anim: 'loop', at: 'dex' + c.id }), back: other, style: { width: cw + 'px', height: ch + 'px', '--round': cw * .07 + 'px' } },
          box('dxsays', [box('dxplace', '📍 ' + where[0], tell('📍 Location', where[1])),
          box('dxinfo' + (cw < 240 ? ' two' : ''), [box('dxmark' + (cg[c.id] ? ' on' : ''), [box('pbi'), box('b', cg[c.id] ? 'Caught' : 'Not caught')], tell('Caught', cg[c.id] ? 'This card has been in your collection.' : 'You have not had this card in your collection yet. Beating one in a fight only counts as seeing it.')),
            shs[c.id] ? btn('', 'dxtog' + (sh ? ' on' : ''), { key: 'shiny' + c.id, label: 'Shiny: ' + (sh ? 'on' : 'off'), kids: [box('b', '✨ Shiny'), box('dxsw')], run: t => { t.v.shy = Object.assign({}, t.v.shy, { [c.id]: !sh }); } }) : box('dxmark', [box('si', '✨'), box('b', 'No shiny yet')], tell('✨ Shiny', 'You have never had a shiny version of this card. When you do, you can switch to it here.'))], { style: left ? {} : { width: cw + 'px' } })])], { key: 'v' + c.id }); }))], 'dxone', dexFits(t), 'dexone'), { close: undefined, run: t => { t.close(); shutDex(t); }, style: { background: 'none' } });
    },
    // the Hall of Fame, a room you walk into (openHall): the machine with your wins, the badge case, the statue of your most faithful Pokémon, and the cup with your achievements. Each opens its own page
    records(t) {
      const F = won1(), n = F.list.length, got = myBadges(), top = F.loyal[0], into = (name, from) => ({ run: t => lookAt(t, name, from) });
      return { look: 'plain', stay: true, kids: t.room(Object.assign(hallPaint(n > 0, Math.min(12, n), got, TL.achievements.tier(t.game.id)), { key: 'hall', look: 'hall', things: q => { const L = PokemonRollHall.plan(q); return [loyalOne(F, L.statue)].concat(n ? flames(L) : [], [
        Object.assign({ at: L.machine, key: 'hmachine', look: 'htouch' + (n ? ' lit' : ''), label: 'Your wins', plate: n ? `${n} win${n > 1 ? 's' : ''}` : 'No wins yet', kids: box('hglow') }, into('hofwins', 'hmachine')),
        Object.assign({ at: L.badges, key: 'hcase', look: 'htouch', label: 'Badges', plate: got.length === 8 ? 'All 8 badges' : `Badges ${got.length}/8` }, into('hofbadges', 'hcase')),
        Object.assign({ at: L.statue, key: 'hstatue', look: 'htouch', label: 'Most faithful Pokémon', plate: top ? C[top.id].name : 'Nobody yet' }, into('hofloyal', 'hstatue')),
        { at: L.cup, key: 'hgoals', look: 'htouch', label: 'Achievements', plate: 'Achievements', do: 'menu:achievements', over: true }]); },          // (the engine's own list; goalsIn: it has no button anywhere else)
      kids: [box('hsign', 'Hall of Fame'), btn('Leave', 'btn', { key: 'leave', run: leaveHall })] })) };
    },
    // the machine's screen: one win at a time, the team with its number, as on the PC in the games; under it the Pokémon you have caught the most times and the starters you have won with
    // (Patrick, January 1, 2027, who found turns, dates and the fastest wins not interesting here)
    hofwins(t) {
      const F = won1(), list = F.list.slice().reverse(), at = Math.max(0, list.findIndex(r => r.no === t.v.hofno)), r = list[at], low = t.H < 500, thin = t.W < 560, go = d => { const x = list[at + d]; if (x) t.v.hofno = x.no; }, side = low || (t.W >= 1000 && t.H < 900), S = Object.assign(hofSize(t), side ? { w: Math.floor(Math.min(1080, t.W * .95)) } : null), half = (side ? S.w / 2 : S.w) - 84, top = mostCaught().slice(0, half < 420 ? 4 : 6), small = (n, k) => ({ style: { fontSize: Math.min(17, Math.floor((half / k - 6) * 16 / n.length) / 10) + 'px' } }), times = k => `${k} win${k === 1 ? '' : 's'}`;
      const h = S.h - (low ? 150 : side ? 220 : thin ? 440 : 560), size = r && r.team.length ? fitting(r.team.length, half, h, 50, 8, 230) : { px: 0, cols: 1 };
      return Object.assign(hofPage(t, 'hpc' + (side ? ' side' : ''), [
        r ? box('hpctop', [btn('‹', 'hturnb', { key: 'hprev', label: 'The one before', off: !at, run: () => go(-1) }), box('hpcno', [box('sm', 'Hall of Fame'), `No. ${r.no}`]), btn('›', 'hturnb', { key: 'hnext', label: 'The next one', off: at === list.length - 1, run: () => go(1) })]) : box('hpctop', box('hpcno', 'No wins yet')),
        r ? standing(r.team, size, 'hof' + r.no + '-') : box('hempty', 'Become Champion, and your team stands here.'),
        box('hpcmore', [box('hhead', 'Caught the most times'), top.length ? box('hrowof', top.map(c => box('hmini', [pic(mon(c.id, 0), 'pix'), box('hbn', C[c.id].name, small(C[c.id].name, top.length)), box('hbt', `${c.n} time${c.n === 1 ? '' : 's'}`)], { key: 'most' + c.id, label: C[c.id].name, open: 'big', arg: { id: c.id, sh: 0 }, over: true }))) : box('hsay', 'Nobody yet: catch one!'),
          box('hhead', 'Starters you have won with'), box('hrowof', D.starters.map(s => { const k = F.starters[s.key]; return box('hmini' + (k ? '' : ' none'), [pic(mon(s.levels[0], 0), 'pix'), thin || low ? null : box('hbn', s.name, small(s.name, 5)), box('hbt', k ? times(k) : 'Not yet')], { key: 'st' + s.key, label: s.name }); }))])], S), { swipe: (t, d) => go(d) });
    },
    // the badge case: the eight badges, each with your fewest turns, or your fastest time (two ways to play: Patrick, January 1, 2027); the Elite Four and the last opponents under them, a ? for whom you have not met (Patrick, January 1, 2027: "rather than spoil it")
    hofbadges(t) {
      const fast = !!t.v.fastest, level = t.v.bestAt || choices().ai, mine = bestOf(bests(), choices().size, level), quick = mine.times, had = mine.turns, rec = (keep('scores') || {})[choices().size] || {}, more = D.nodes.filter(n => n.kind === 'boss' && !n.gym), known = n => !slotOf(n) || rec[n.id] != null || !!(keep('trainers-seen') || {})[n.id], S = hofSize(t), low = t.H < 500, px = Math.floor(Math.min((S.w - 60) / (low ? 8 : 4) - 14, low ? S.h * .26 : (S.h - (t.W < 560 ? 575 : 620)) / 2, 150) / 10) * 10;
      const turns = id => box('hbt', fast ? (quick[id] != null ? hms(quick[id]) : '–') : had[id] != null ? `${had[id]} turn${had[id] === 1 ? '' : 's'}` : '–');
      return hofPage(t, 'hcasebox', [h2('Badges'), box('hways', [['Fewest turns', false], ['Fastest time', true]].map(([w, on]) => btn(w, 'hway' + (on === fast ? ' on' : ''), { key: 'way' + w, on: on === fast, run: t => { t.v.fastest = on; } })).concat(box('hwayline'), ORDER.map(k => btn(D.ai[k].label, 'hway' + (k === level ? ' on' : ''), { key: 'at' + k, on: k === level, run: t => { t.v.bestAt = k; } })))),
        box('hbadges', ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'].map(node).map(n => box('hbadge' + (rec[n.id] != null ? ' got' : ''), [pic(small('badge' + n.id + (rec[n.id] != null), 10, 10, PokemonRollHall.badge(n.id, rec[n.id] != null)), 'pix', { style: { width: px + 'px', height: px + 'px' } }), box('hbn', n.name), turns(n.id)], { key: 'badge' + n.id }))),
        box('helites', more.map(n => box('helite' + (rec[n.id] != null ? ' got' : ''), known(n) ? [box('hpor', draw('portrait', n.id)), box('hbn', n.name.replace('Professor ', 'Prof. ')), turns(n.id)] : [box('hpor hwho', '?'), box('hbn', '???'), turns(n.id)], { key: 'elite' + n.id }))),
        box('hgame', fast ? (quick.game != null ? ['Fastest time to beat the game: ', box('b', hms(quick.game))] : 'The clock runs only while the game is on the screen. Games begun before it was added have no time.') : had.game != null ? ['Fewest turns to beat the game: ', box('b', String(had.game))] : `Beat the last opponent on ${D.ai[level].label} to set a record for the whole game.`)]);
    },
    // the statue: the Pokémon that was there for the most of your wins, who else often was, and who never was
    hofloyal(t) {
      const F = won1(), n = F.list.length, [top, ...rest] = F.loyal, S = hofSize(t), low = t.H < 500, caught = keep('dexcaught') || {}, never = [], wins = k => `${k} win${k === 1 ? '' : 's'}`; for (const id of Object.keys(caught)) if (C[id] && !F.won.has(C[id].dex) && !never.some(x => C[x].dex === C[id].dex)) never.push(id); never.sort((a, b) => C[a].dex - C[b].dex);
      return hofPage(t, 'hstatbox', [
        top ? box('hloyal', [box('hgoldbig', pic(mon(top.id, 0), 'pix', { style: { height: Math.min(low ? 120 : 230, S.h * (t.H < 900 ? .18 : .24)) + 'px' } })), box('hloyalt', [box('sm', 'Your most faithful Pokémon'), box('b', C[top.id].name), box('hsay', n === 1 ? 'There for your first win' : top.n === n ? `There for all ${n} of your wins` : `There for ${top.n} of your ${n} wins`)])]) : box('hempty', [box('hq', '?'), 'Become Champion, and the Pokémon that helps you win the most stands here in gold.']),
        rest.length ? [box('hhead', 'Often there too'), box('hrowof', rest.slice(0, t.W < 560 ? 4 : 6).map(c => box('hmini', [pic(mon(c.id, c.sh), 'pix'), box('hbn', C[c.id].name), box('hbt', wins(c.n))], { key: 'also' + c.id, label: C[c.id].name, open: 'big', arg: { id: c.id, sh: c.sh }, over: true })))] : null,
        never.length ? [box('hhead', `Caught, never on a winning team: ${never.length}`), box('hnever', never.map(id => box('hnev', pic(mon(id, 0), 'pix'), { key: 'nev' + id, label: C[id].name, open: 'big', arg: { id, sh: 0 }, over: true })), { key: 'hnever' })] : null]);
    },
    // the legendaries in the wild now, each with its place under it: touch the card to read it, the place for its i.
    legends(t) {
      const g = t.view.g, ids = E.wildLegends(g), n = ids.length, W = Math.min(t.W * .96, 900) - 64, room = viewH(t) * .94 - (t.H < 500 ? 156 : 170); if (!n) return null;
      let cw = 0; for (let r = 1; r <= n; r++) { const per = Math.ceil(n / r), q = Math.floor(Math.min(240, (W - (per - 1) * 14) / per, (room / r - 62) / CH)); if (q > cw * 1.15) cw = q; }          // (another row only when the cards get clearly bigger for it)
      cw = Math.max(cw, Math.min(t.H < 500 ? 110 : 130, Math.floor((W - 14) / 2)));          // too many to fit on one screen: they scroll
      return sheet(panel([h2(n > 1 ? 'Legendaries in the wild' : 'A legendary in the wild'), box('legrow', ids.map(id => { const at = D.nodes.find(x => x.kind === 'loc' && x.loc === C[id].loc);
        return box('legone', [glCard(g, id, cw, true), btn('📍 ' + at.name, 'legat', { fill: true, key: 'legat' + id, open: 'eye', arg: { id: at.id }, over: true, style: { background: A.deckColours(at.loc)[0] } })], { key: 'leg' + id, style: { width: cw + 'px' } }); })), close('OK', 'btn')], 'hbox legbox'));
    },
    // the "i" on the map: what is still in a deck, or whose cards a trainer plays. back: the trainer it was opened from; slot: the mystery place it was opened from
    eye(t, x) {
      const g = t.view.g, n = node(x.id), H = viewH(t);
      if (n.kind === 'loc') {
        const drawn = g.decks[n.loc] || [], disc = g.discard[n.loc] || [], out = outHere(g, n.loc);
        const ids = x.back ? Object.values(C).filter(c => c.loc === n.loc && !c.legend).map(c => c.id) : drawn.concat(disc, out), W = Math.min(t.W * .96, 1080) - 44;
        return sheet(panel([box('loctop', [box('bigpile', deck(n.loc, H < 500 ? 50 : 88, { count: x.back ? 1 : ids.length - out.length, plain: !!x.back })), box('loctx', [h2(n.name), ids.length ? cap(lvRange(ids) + (x.back ? ' · every card with this back' : ' right now'), 18) : null, x.back ? null : box('piles', [[drawn.length, 'in the draw pile'], [disc.length, 'in the discard pile']].concat(out.length ? [[out.length, 'on the table']] : []).map(([k, w]) => box('pbox', [box('b', String(k)), box('words', w)])))])]),
          ids.length ? glance(g, ids, W, H * .94 - (H < 500 ? 150 : x.back ? 280 : 290)) : cap('Nothing left here.'), x.back ? null : cap('When the draw pile runs out, the discard pile is shuffled back in.', 16), x.back ? btn('‹ Back', 'btn alt', { open: 'eye', arg: { id: x.back } }) : close('OK', 'btn')], 'hbox locinfo'));
      }
      if (!x.slot && slotOf(n) && secret(g, n)) {          // one of several trainers: how many there could be, and the ones you have met
        const sl = SLOTS[slotOf(n)], seen = keep('trainers-seen') || {};
        return sheet(panel([box('infoi', 'i'), h2(sl.name), box('oneof', ['One of ', box('b', String(sl.ids.length)), ' possible trainers. You will find out who when it opens.']), box('slotrow', sl.ids.map(id => (seen[id] ? btn('', 'slotc', { key: id, kids: [pic(who(node(id).art || id), 'pix'), box('b', node(id).name)], open: 'eye', arg: { id, slot: x.id } }) : box('slotc unk', [box('q', '?'), box('b', '?')])))), text(sl.ids.some(id => seen[id]) ? 'Tap one you have met to see their team.' : 'You have not met any of them yet.', 'hcap', { style: { fontSize: '16px', marginTop: '10px' } }), close('OK', 'btn')], 'hbox', { height: 'auto', maxWidth: '560px' }));
      }
      if (n.kind === 'visitor') {          // a visitor: who it is and what you can win. The cards stay a surprise, whatever the Pokédex knows
        const d = D.specials.defs[n.special] || {}, many = E.visitorCards(n.special, g).length, cw = Math.floor(Math.max(84, Math.min(130, (Math.min(t.W * .96, 860) - 56) / Math.max(1, many) - 12)));
        return sheet(panel([A.hasScene(n.art) ? box('tscene', draw('portrait', n.art), { style: { width: '150px', height: '150px', borderRadius: '18px', margin: '0 auto' } }) : face(n) ? pic(face(n), 'pix infospr') : null, h2(n.name), box('glcards', Array.from({ length: many }, () => unknown(cw, '#5c6bc0'))), cap(d.info || d.say || '', 19), g.phase === 'map' && (g.visitors || []).includes(n.special) ? box('hrow', [close('Not now', 'btn alt'), btn('Challenge!', 'btn', { key: 'challenge', run: t => { t.close(); visit(t, n); } })]) : close('OK', 'btn')], 'hbox', { height: 'auto', maxHeight: '94vh', overflow: 'auto', maxWidth: 'min(96vw, 860px)', width: 'fit-content' }));
      }
      // a trainer: the backs of their cards, in the order they play (one you have seen them put down is face up), as big as the screen allows
      const team = seenTeam(g, n), nT = Math.max(1, team.length), Wa = Math.min(t.W * .96, 1000) - 72, Hs = H * .92, gap = 12, s = Math.round(H < 500 ? 84 : Math.max(150, Math.min(320, t.W * .42, Hs * .3))), nameH = Math.round(Math.max(H < 500 ? 26 : 34, Math.min(54, s / 5.2))), room = Hs - s - nameH * 1.5 - 70;
      let w = 40; for (let r = 1; r <= 3; r++) { const per = Math.ceil(nT / r), q = Math.floor(Math.min(250, (Wa - (per - 1) * gap) / per, (room - (r - 1) * gap) / r / 1.42)); if (q > w) w = q; }
      const bare = kids => box('gback', box('pilebay', kids, { style: { '--pw': w + 'px' } })), wide = { style: { width: w + 'px' } };
      const cells = team.map(({ c: i, seen, k }) => { const c = C[i.id], ln = D.nodes.find(q => q.loc === c.loc);
        if (seen) return box('gcell', card({ id: i.id, sh: i.sh }, { cw: Math.floor(w / 1.128), anim: 'loop', open: 'seen', arg: { id: x.id, k }, over: true }), wide);
        if (c.trainerLegend) return box('gcell', bare(pile(draw('back', 'legend'), w, { count: 1, plain: true, dark: '#2a1160' })), wide);
        return box('gcell', ln ? box('gback tap', deck(c.loc, w, { count: 1, plain: true }), { style: { '--pw': w + 'px' }, open: 'eye', arg: { id: ln.id, back: x.id }, label: ln.name }) : bare(pile(draw('back', 'star'), w, { count: 1, plain: true, dark: '#4527a0' })), wide); });
      return sheet(panel([x.slot ? btn('‹ Back', 'btn alt', { open: 'eye', arg: { id: x.slot }, style: { alignSelf: 'flex-start' } }) : null, A.hasScene(n.id) ? box('tscene', draw('portrait', n.id), { style: { width: s + 'px', height: s + 'px', borderRadius: Math.round(s / 9) + 'px' } }) : face(n) ? pic(face(n), 'pix infospr') : null, h2(n.name, { style: { fontSize: nameH + 'px', lineHeight: 1.1, margin: '6px 0 4px' } }), box('gline', cells, { style: { gap: gap + 'px !important', flexWrap: 'wrap !important' } })], 'hbox', { height: 'auto', maxHeight: '92vh', overflow: 'hidden', maxWidth: '96vw', paddingLeft: '14px', paddingRight: '14px' }));
    },
    // a trainer's card you have seen, big, with arrows to the others
    seen(t, x) {
      const l = seenTeam(t.view.g, node(x.id)).filter(q => q.seen).map(q => q.c), c = l[x.k], step = (t, d) => { t.close(); t.open('seen', { id: x.id, k: (x.k + d + l.length) % l.length }, true); }, many = l.length > 1; if (!c) return null;
      return sheet([box('one', card({ id: c.id, sh: c.sh }, { cw: biggest(t, 130, 760), big: true, anim: 'loop', fresh: true, at: 'seen' + x.k, key: 'seen' + x.k })), box('hnav', [many ? btn('◀', 'ib', { run: t => step(t, -1) }) : null, close('Close', 'btn'), many ? btn('▶', 'ib', { run: t => step(t, 1) }) : null])]);
    },
    // ---- on the main menu ----
    // the saved games: tap one to carry on; the red cross deletes it (tap twice)
    slots(t) {
      const l = saved(t); if (!l.length) return null;
      return sheet(panel([h2('Saved games')].concat(l.map(s => { const st = s.coll.find(c => c.starter) || s.coll[0], badges = D.nodes.filter(n => n.gym && s.done && s.done[n.id]).length;
        return box('saverow', [btn('', 'slotb', { key: 'go' + s.file, off: !!s.stuck, kids: [st && st.id ? pic(mon(st.id, st.sh)) : null, box('words', [box('b', s.name || starterName(s)), box('slai', [s.stuck ? null : levelTag(s), box('words', `🏅 ${badges}/8`)]), box('sm', `${s.stuck ? s.stuck + ' · ' : ''}${s.coll.length} cards · ${ago(s.at)}`)])], do: 'continue', file: s.file }),
          btn('🃏 ' + s.coll.length, 'slotx cards', { opt: true, key: 'see' + s.file, open: 'team', arg: s.file, over: true, label: 'See the cards' }), btn('✕', 'slotx', { key: 'del' + s.file, confirm: 'Delete?', label: 'Delete', run: t => t.front.files.remove(s.file) })], { key: s.file }); })).concat(close()), '', { maxWidth: '460px', display: 'flex', flexDirection: 'column', gap: '10px' }));
    },
    team(t, id) {
      const s = saved(t).find(q => q.file === id), cw = Math.max(110, Math.min(170, Math.floor((Math.min(t.W, 760) - 60) / 4))); if (!s) return null;
      return sheet(panel([h2(`${s.name || starterName(s)}'s cards`), btn(`✎ ${s.name ? 'Rename' : 'Name'} this saved game`, 'chip rename', { run: t => { t.front.files.rename(id).then(() => t.redraw()); } }), box('cgrid', teamOf(s).map(c => card(c, { cw, anim: 'loop' }))), close('Close', 'btn')], 'hbox', { height: 'auto', maxHeight: '92vh', overflow: 'auto', maxWidth: '96vw' }));
    },
  };
  // a trainer's cards in the order they play them, and which of them you have seen (k: its number among those)
  function seenTeam(g, n) { const pool = ((g.seenCards || {})[n.id] || []).slice(); let k = 0; return E.inOrder(g.bosses[n.id] || []).map(c => { const i = pool.findIndex(q => q.id === c.id && !!q.sh === !!c.sh); if (i < 0) return { c, seen: false }; pool.splice(i, 1); return { c, seen: true, k: k++ }; }); }
  const starterName = s => (D.starters.find(x => x.key === s.starter) || {}).name || 'Game';
  // how hard a saved game is, as a tag in its own colour (Patrick, January 1, 2027: "display difficulty level of save files when selecting one")
  const levelTag = s => box('lvtag ' + s.ai, D.ai[s.ai].label);
  // the saved games, newest first; stuck: why one cannot be played now (it can still be deleted)
  function saved(t) {
    return (t.front && t.front.files ? t.front.files.list() : []).map(f => { const g = (f.state && f.state.g) || (f.save && f.save.state && f.save.state.g) || {}; return { file: f.id, name: f.name, at: f.at, coll: g.coll || [], done: g.done, starter: g.starter, ai: asLevel(g.ai), stuck: f.broken === 'newer' ? 'Needs the newest version: connect and reload' : f.broken || !g.coll ? 'From before the rules changed' : '' }; });
  }

  // ---------------- the main menu: the map itself, dealt out on the table, with the title and the buttons above it ----------------
  let blank = null;
  function front(t) {
    const l = saved(t), one = l.length === 1 && !l[0].stuck; blank = blank || E.newGame({ seed: 1, starter: 'bulbasaur' });
    return t.screen([t.library('libback'),
      box('mm2', [box('mhead', [box('logo', [box('small', 'Pokémon'), box('rl', 'Roll!')]), box('mmenu', [
        l.length ? btn(one ? '' : 'Continue', 'tbtn go', Object.assign({ key: 'go' }, one ? { kids: ['Continue', box('tsub', [l[0].name || starterName(l[0]), levelTag(l[0])])], do: 'continue', file: l[0].file } : { open: 'slots' })) : null,          // (one saved game opens at once, so the button itself says which and how hard)
        btn('New game', 'tbtn ' + (l.length ? 'alt' : 'go'), { key: 'new', run: t => { Object.assign(t.v, { screen: 'new', seed: t.v.seed || Date.now() % 2147483647, pick: null }); } })]),
        box('mextra', [btn('How to play', 'tbtn more', { open: 'help' }), btn('Settings', 'tbtn more', { do: 'settings' }), btn('Pokédex', 'tbtn more', { key: 'dex', run: openDex }), btn('Hall of Fame', 'tbtn more', { key: 'hof', run: openHall })])]), map(t, blank, true), t.credits('Unofficial fan game. Pokémon\u00a0©\u00a0Nintendo\u00a0/ Creatures\u00a0/ GAME\u00a0FREAK')], { key: 'mm' }), t.v.screen === 'new' ? oak(t) : null], 'app');
  }
  // Professor Oak and the starters: tap one, then Start
  function oak(t) {
    const s = choices(), v = t.v, shiny = E.starterShiny(v.seed || 0), flat = t.H < 500,          // (flat: a phone on its side: five in a row, the choices side by side under them)
      cw = flat ? Math.min(130, Math.floor((t.W - 24 - 40) / 5), Math.floor((viewH(t) - 206) / CH)) : t.W < 560 ? Math.min(Math.floor((t.W - 24 - 20) / 3), Math.floor((viewH(t) - 476) / 2 / CH)) : Math.max(100, Math.min(225, Math.floor((Math.min(t.W, 760) - 40 - 20) / 3), Math.floor((viewH(t) - 440) / 2 / CH)));
    return box('oakov' + (flat ? ' flat' : ''), box('oakbox', [box('oaktalk', [pic(who('OAK'), 'pix oak'), box('bubble', [box('who', 'Professor Oak'), text('This is the only Pokémon you will get that will **level up and evolve**. All the rest are static cards.', 'para'), text('Choose a starter you want to evolve with you as you progress through the game.', 'para')])]),
      box('oakst', D.starters.map(st => card({ id: st.levels[R.startLevel - 1], sh: shiny === st.key ? 1 : 0 }, { cw, anim: 'loop', key: st.key, sel: v.pick === st.key, set: { pick: st.key } }))),
      box('oakopts t-choice', [box('words', 'You:')].concat([['M', 'Boy'], ['F', 'Girl']].map(([k, w]) => btn('', 'chip avc' + (s.avatar === k ? ' on' : ''), { opt: true, key: k, kids: [pic(who('PLAYER_' + k), 'pix'), w], run: () => choose('avatar', k) })))),
      box('oakopts t-choice', [box('words', 'Computer:')].concat(['easy', 'normal', 'master'].map(k => btn(D.ai[k].label, 'chip' + (s.ai === k ? ' on' : ''), { opt: true, key: k, run: () => choose('ai', k) })))), t.oneof(['easy', 'normal', 'master'].map(k => D.ai[k].blurb), ['easy', 'normal', 'master'].indexOf(s.ai), 'aiblurb'),
      box('oakgo', [btn('Back', 'btn ghost', { key: 'back', run: t => { Object.assign(t.v, { screen: '', seed: null }); } }), btn('Start', 'btn big', { key: 'start', off: !v.pick, go: t => ({ players: [{ kind: 'human', name: 'You' }], options: { ai: choices().ai, starter: t.v.pick }, seed: t.v.seed || undefined }) })])]), { key: 'oak' });
  }

  // ---------------- what stands over the table for a while ----------------
  // the secret last opponent shows up (Patrick, January 1, 2027, of one sentence on a plain page: "the message when blue appeared was really lame. Improve it, along with the other two secret final bosses"):
  // somebody in the dark, a touch and they step into the light, and then they have their say. The words are Claude's; Red, as ever, says nothing
  const DEBUTS = {
    F1: { look: 'blue', title: 'Your rival', dark: 'Lance has fallen. But somebody is leaning in the doorway, clapping slowly…', says: ['“Took you long enough! I was through here ages ago.”', '“You thought Lance was the end of it? You still have to get past ME. And I don’t lose to you.”'], go: 'Bring it on!' },
    F2: { look: 'red', title: 'The living legend', dark: 'Lance has fallen. The wind turns cold. Somebody is standing in the snow, and has been for a long time…', says: ['“…”', 'Red pulls down the brim of his cap, and reaches for a Poké Ball.'], go: '…!' },
    F3: { look: 'oak', title: 'Where it all began', dark: 'Lance has fallen. You know those footsteps. You heard them on the very first day…', says: ['“Look at you! I gave you one partner, and you came all this way.”', '“What I never told you: I raised the others myself. Come, show an old professor what you have learned!”'], go: 'I’m ready, Professor!' },
  };
  function debut(t, n, seen) {
    const q = DEBUTS[n.id], step = Math.min(t.v.debut || 0, 2), last = step === 2, on = last ? seen : { run: t => { t.v.debut = step + 1; if (!step) t.sound('looms'); } };
    return box('debut ' + q.look + (step ? ' lit' : ''), [box('dbrays'), q.look === 'red' ? box('dbsnow', Array.from({ length: 26 }, (_, i) => box('dbflake', null, { key: 'f' + i, style: { left: (i * 37) % 100 + '%', animationDelay: -(i * 7 % 60) / 10 + 's', animationDuration: 5 + i % 4 + 's' } }))) : null,
      box('dbmid', [q.look === 'oak' && step ? box('dbteam', D.starters.filter(x => x.key !== t.view.g.starter).map((x, i) => pic(mon(x.levels[4], 0), 'pix', { key: 'p' + i, style: { animationDelay: 500 + i * 160 + 'ms' } }))) : null, pic(who(n.art || n.id), 'pix dbwho', { key: 'dbwho' + (step ? 1 : 0) }), step ? box('dbname', [box('dbt', q.title), box('dbn', n.name)], { key: 'dbname' }) : null]),
      step ? box('dbflash', null, { key: 'dbflash' }) : null, box('dbsay', [box('words', step ? q.says[step - 1] : q.dark), last ? btn(q.go, 'btn big', on) : box('dbnext', '▼')], { key: 'dbsay' + step })], Object.assign({ key: 'debut' }, last ? null : on));
  }
  function news(t, g) {          // who has come, or what was spotted: read once
    const n = g.notes[0]; if (!n || t.comes || t.v.show != null || g.phase !== 'map') return null; const seen = { run: t => t.play({ move: 'clearnote' }) }, page = (banner, picture, words, go) => box('sheet', [box('banner', banner), picture, words, btn(go, 'btn big', seen)], Object.assign({ key: 'news', self: true }, seen));
    if (n.startsWith('visitor:')) { const d = D.specials.defs[n.slice(8)]; return d ? page(d.name + ' is here!', pic(who(d.art), 'pix s224'), box('newsline', d.say || ''), `Go see ${d.name}!`) : null; }
    if (n === 'rivals') return debut(t, node(g.final || 'F2'), seen);
    // after the secret last opponent (afterGame in rules.js) something happens that nobody did, Oak least of all (Patrick, January 1, 2027: "it shouldn't be that Oak releases the legendaries. It should be like, wow,
    // this like crazy event appears to be occurring where all these legendaries have appeared"); and once those are caught too, with all the rest, he is proud of you. The words are Claude's
    if (n.startsWith('dexdone:')) {
      const out = n.slice(8).split(',').filter(id => C[id]), many = out.length > 1, at = id => D.locations.find(l => l.id === C[id].loc).name;
      const oak = (...words) => box('dotop', [pic(who('OAK'), 'pix'), box('newsline', words.map(w => box('words', w)))]);
      if (!out.length) return box('sheet dexout', [box('banner', 'Your new Pokédex is complete!'), oak('“Incredible! You caught every Pokémon in the wild, even the legendaries!”', '“There is nothing left out there. I have never seen a Pokédex like it.”'), btn('Thank you, Professor!', 'btn big', seen)], Object.assign({ key: 'news', self: true }, seen));
      if (!t.v.storm) { const on = { run: t => { t.v.storm = true; t.sound('looms'); } }; return box('sheet dexout rumble', [box('banner', 'Your journey isn’t over!'), oak('“Congratulations, Champion! I thought you had seen everything.”', '“Wait… do you feel that? The ground is shaking!”'), btn('What’s happening?!', 'btn big', on)], Object.assign({ key: 'news', self: true }, on)); }
      const go = { run: t => { t.v.storm = false; t.play({ move: 'clearnote' }); } };
      return box('debut lit storm', [box('dbrays'), box('dbflash', null, { key: 'dbflash' }), box('dexout', [box('banner', many ? 'Legendary Pokémon are appearing everywhere!' : 'A legendary Pokémon has appeared!'), oak(many ? 'All the legendaries that were still hiding have come out at once!' : 'The last legendary that was still hiding has come out!', '“In all my years I have never seen anything like it!”'),
        box('homes', out.map((id, i) => box('homeat leg', [box('homep', at(id)), box('homec', box('homem', pic(mon(id, (g.sh || {})[id]), 'pix'))), box('homep', C[id].name)], { key: 'do' + id, style: { background: A.deckColours(C[id].loc)[0], animationDelay: 350 + i * 170 + 'ms, 0s' } }))),
        btn(many ? 'Go find them!' : 'Go find it!', 'btn big', go)])], { key: 'storm' });
    }
    if (!n.startsWith('legend:')) return null; const c = C[n.slice(7)];
    return page('A legendary was spotted!', pic(mon(n.slice(7), 0), 'pix s224'), box('newsline', c.name + ' is hiding at ' + D.locations.find(l => l.id === c.loc).name), 'Go find it!');
  }
  const oakSays = (picture, head, words, ok) => box('tip tipoak', [pic(picture, 'oak pix tipimg'), box('tipt', [box('b', head), box('words', words), btn('OK', 'btn', ok)])]);

  // ---------------- what the engine asks for ----------------
  const TIPS = {
    placeFirst: 'You go first this time! It is luck who does. Pick a Pokémon, then tap the spot on the table. They put down two after that, then you two, and so on.',
    placeWildFirst: 'You go first this time! It is luck who does. Pick a Pokémon, then tap the spot on the table, and a wild one comes out to face it. While there is room the fight can grow: tap the deck and they put down another, then you two, they two, and so on. Press Fight! to stop there.',
    placeGym: 'They put a card down. Pick one of your Pokémon, then tap where it goes: across from theirs, or to the left or right to start a new column. The rest of your Pokémon wait in reserve and step in when one is knocked out.',
    place: 'They put a card down. Pick one of your Pokémon, then tap where it goes: across from theirs, or to the left or right to start a new column. While there is room the fight can grow: you put down another, they put down two, you two, and so on. Press Fight! to stop there.',
    dice: 'Everyone rolls one die per card. Tap a die, then tap the card that should use it (or drag it). Give out the dice you like, then 🔄 throws the rest again together, once a round (some Pokémon give you more): after the last one they stay as they land. Each card does something different on each number: the rows on the card show what.',
    shiny: 'A shiny! Shinies have +1 heart more than usual.',
    bill: 'Bill is here! He brought three rare Pokémon. Send three of yours against them. Beat them all and you may keep one you do not have yet.',
    roll: 'Now tap anywhere to roll the dice for the next round.',
    end: 'Win by knocking out every card on their side. A round is played from left to right, and a card at 0 health is out when the round ends.',
  };
  const vars = () => ({ read: false, sel: null, psel: null, die: null, msel: null, recast: null, returning: false, slide: null, tweak: null, fame: null, famePage: 0, gsw: null, swap: null, picked: null, sure: null, noAuto: false, play: null, take: null, n: 0, due: 'start', thrown: null, show: null, near: false, debut: 0, storm: false });
  const theirs = b => !!b && ((b.stage === 'place' && b.pl && b.pl.side === 1) || (b.stage === 'match' && b.mt && b.mt.side === 1));
  // a lone card with a lone spot goes down by itself (unless you took it back, or it is weak to what it would face); with several spots it is already picked
  function lone(t, b) { if (!b || b.stage !== 'place' || !b.pl || b.pl.side !== 0 || b.pl.optional || t.v.noAuto) return null; const h = E.handOf(b, 0); if (h.length !== 1) return null; const k = handId(h[0]), s = E.slotsFor(b, 0); return { k, spot: s.length === 1 && !(s[0].join != null && weakTo(b, h[0].id, s[0].join)) ? s[0] : null }; }
  const readyUp = t => { const q = lone(t, t.view.g && t.view.g.battle); if (q && !q.spot) t.v.sel = q.k; };
  // a thing in the hall comes closer: its page grows out of where it stands
  function lookAt(t, name, from) { t.v.hofno = null; t.open(name, null, true); t.film('hofin', { ms: 380, high: true, make(at) { const a = at(from), b = at('hofpage'); return a && b ? [{ on: 'hofpage', moves: [t.into(a, b, { ms: 380 }).page] }] : null; } }); }
  const hofSize = t => ({ w: Math.floor(Math.min(760, t.W * .95)), h: Math.floor(Math.min(1020, (t.H - t.safe.top - (t.safe.bottom || 0)) * .94)) });
  const hofPage = (t, look, kids, S = hofSize(t)) => { return sheet(box('hofpage ' + look, [box('hofin', kids), btn('Back', 'btn', { key: 'hofback', close: true })], { key: 'hofpage', style: { width: S.w + 'px', height: S.h + 'px' } })); };
  const PLACES = { map: { x: 0, y: 0 }, battle: { in: 'map' }, result: { in: 'map' }, won: { x: 1, y: 0 } };
  const KEPT = ['dex', 'hof', 'scores', 'trainers-seen', 'dexfound2', 'dexcards', 'dexshiny', 'dexcaught', 'catches', 'tips', 'set'];

  return {
    buttons: { main: ['big', 'go'], small: { legat: 'under a card in a row of up to three, as wide as the card' },
      pieces: { place: 'a place on the map', mypile: 'your pile of cards', htouch: 'a thing in the Hall of Fame', fone: 'a Pokémon to take into the photo', slotc: 'a trainer who may be there', slotb: 'a saved game, with its Pokémon and its badges', duob: 'the arrow over the two cards an attack hits, as wide as the cards', dxtog: 'the switch for the shiny card, among the facts beside it', barb: 'beside the menu button on the side bar, and exactly as big' } },
    css: typeof PokemonRollTheme === 'undefined' ? '' : PokemonRollTheme, art: A.art, vars, toast: 2400,
    carry: KEPT.map(k => ['look-' + k, store.prefix + k, 'pokemon-roll-' + k]),
    _t: { stepsOf, prepare, SAYS }, front, sheets, frontMove: { on: 'kanto' }, goalsIn: 'the Hall of Fame',
    screen(t) {
      const g = t.view.g; if (!g) return null; const sig = t.v.sig && !t.marked('sig') ? t.v.sig : null;
      return t.screen([box('app', g.phase === 'map' ? map(t, g) : g.phase === 'battle' ? fight(t, g) : g.phase === 'result' ? result(t, g) : g.phase === 'won' ? (inHall(t, g) ? champion(t, g) : result(t, g)) : null, { key: 'view' }), news(t, g), sig ? oakSays(who(sig.art), sig.name, '“' + sig.line + '”', { run: t => { t.v.sig = null; } }) : null]);
    },
    // a touch that is on nothing: the dice, the next round, or the rest of the cards that are coming
    pause: (t, on) => { watch.hold(on); if (!on && t.view) timed(t.view.g); },
    nothing(t) {
      const g = t.view.g, b = g && g.phase === 'battle' ? g.battle : null; if (g && inHall(t, g)) { const s = coming(t); if (s) { t.v.seq = { key: s.key, shown: s.shown + 1 }; t.redraw(); } return; } if (seqAll(t)) { t.redraw(); return; } if (!b) return; const S = scene(t, g);
      if (S.wait && !t.v.returning && !t.v.slide) rollAll(t); else if (S.next && !t.tip) act(t, { t: 'next' });
    },
    // a tap skips what still moves, so that nobody waits: "like when cards are being drawn when setting up a battle" (Patrick, January 1, 2027). But what a round does, the cards
    // swept together and a catch go faster first, or you miss who hit whom; a second tap goes on. Kept: what a card did to another as it came, for that is told only there
    rush: { mine: x => (x.kind === 'film' && /^(round|sweep|catch)$/.test(x.key) ? 'faster' : 'skip'), moves: true, alone: true, keeps: k => /^(in|did|burst|land)-/.test(k) },
    roll: { ms: 500, throws: t => ({ quick: true, keys: t.v.thrown ? t.v.thrown.map(i => 'die' + i) : undefined }), when: mv => mv.move === 'act' && (mv.args.a.t === 'rollseen' || mv.args.a.t === 'reroll') },
    landed(t, mv) { if (mv.move === 'act' && mv.args.a.t === 'rollseen') t.v.due = 'dice'; },
    after(t, mv, before) {
      const v = t.v, a = mv.move === 'act' ? mv.args.a : { t: mv.move }, g = t.view.g, b = g.phase === 'battle' ? g.battle : null, was = before.g.phase === 'battle' ? before.g.battle : null; v.n++;
      if (before.g.phase === 'map') { if (g.phase !== 'map') v.deal = true; } else v.from = null;
      if (a.t === 'go') { const { n, deal, from } = v; Object.assign(v, vars(), { n, deal, from }); }
      if (a.t === 'place') v.noAuto = false; if (a.t === 'pickup') v.noAuto = true;
      if (['place', 'pickup', 'rearrange', 'ready', 'drawwild', 'matchslide', 'matchpass'].includes(a.t) || mv.move === 'their') { if (a.t !== 'rearrange') v.sel = null; v.psel = v.msel = null; }
      if (a.t === 'go' && b && b.starts != null) t.mark('starts', '', signFor(b));
      timed(g); record(g); if (!b) { v.play = null; if (was) t.steps(null); }
      if (a.t === 'next') v.die = null;
      if (a.t === '_go') start(t);
      if (['choose', 'decide', 'alloc'].includes(a.t) && b && !(a.t === 'alloc' && b.ask)) { if (v.play) onward(t); else start(t); }
      if (b && was && b.units && was.stage === 'place') {
        const S = scene(Object.assign(Object.create(t), { v: Object.assign({}, v, { sel: null }) }), before.g), deckAt = t.at('deck');
        if (b.stage === 'place' && b.grow) {          // a column more or less: the cards that lay there slide along to make room
          const x = (q, uid) => { const i = E.colIdx(q, uid); return i < 0 ? null : (i - (q.cols.length - 1) / 2) * (S.cw + 10); };
          for (const q of b.units) { const from = x(was, q.uid), to = x(b, q.uid); if (!q.ko && from != null && to != null && from !== to) t.fx({ kind: 'keys', of: unitKey(g, q.uid), ms: 320, ease: 'cubic-bezier(.2,.8,.2,1)', keys: [{ transform: `translateX(${from - to}px)` }, { transform: 'none' }] }); }
        }
        const u = mv.move === 'their' ? b.units.filter(x => x.side === 1 && !x.ko).pop() : null;
        if (u) {          // a card out of their deck
          const k = unitKey(g, u.uid); if (u.sh) t.mark('burst-' + k, '', 1000);
          if (deckAt && b.stage === 'place') { t.mark('fly-' + k, '', 1600, { top: node(b.node).kind === 'loc' ? draw('back', node(b.node).loc) : draw('guest', node(b.node).art) }); t.fx({ kind: 'keys', of: 'deck', ms: 500, ease: 'linear', keys: [{ transform: 'none' }, { transform: 'translate(-3px,-5px) rotate(-2deg)', offset: .1 }, { transform: 'none' }] }); }
          t.mark('drawn', '', 1650);
          if (b.kind === 'boss' && b.sigId != null && u.id === b.sigId && !was.sigShown && b.sigShown) { const n = node(b.node); v.sig = { name: n.name, art: n.art || n.id, line: E.sigLine(b, u.id) }; t.mark('sig', '', 1300); }          // (as its card shows its face the trainer says something about it)
        }
        if (a.t === 'place') { const x = b.units.filter(q => q.side === 0 && q.sh && !q.ko && !was.units.some(w => w.uid === q.uid && !w.ko)).pop(); if (x) t.mark('burst-' + unitKey(g, x.uid), '', 1000); }
        if (b.stage !== 'place') {          // the fight starts: what is left of your hand, and the deck, fly away
          t.mark('fan', '', 600, Object.assign(S, { away: true, sel: null, cards: E.handOf(was, 0).filter(c => !(a.t === 'place' && handId(c) === a.uid)) }));
          if (deckAt) { const n = node(was.node); t.mark('deck', '', 650, { top: n.kind === 'loc' ? [deck(n.loc, deckAt.w, { count: E.deckSize(before.g, n.loc) }), box('eye', 'i')] : [pile(draw('guest', n.art), deckAt.w, { dark: '#283593', count: 0 }), box('eye', 'i')], at: { left: deckAt.x - deckAt.w / 2 + 'px', top: deckAt.y - deckAt.h / 2 + 'px', width: deckAt.w + 'px' } }); }
        }
      }
      // damage from an ability when a card enters a column shows on the card straight away
      if (b && mv.move === 'act' && b.entered && b.entered.length) { const k = g.turn + ':' + b.round + ':' + JSON.stringify(b.entered); if (v.entered !== k) { v.entered = k; for (const x of b.entered.slice(was && was.round === b.round ? (was.entered || []).length : 0)) { t.mark('in-' + unitKey(g, x.u), '', 1800, x.n); const f = b.units.find(q => q.uid === x.by); if (f) t.mark('did-' + unitKey(g, f.uid), '', 1800, SAYS.enter[1]({ to: x.u, n: x.n }, u => nameOf(b, u))); } } }
      if (a.t !== 'rollseen' && !v.play) v.due = v.due === 'round' ? 'round' : 'move'; readyUp(t);
    },
    fresh(t, before) { t.steps(null); const on = v => !!(v && v.g && v.g.phase === 'map'), lies = on(before) && on(t.view) && before.g.seed === t.view.g.seed;          // (the map of this game lies there already: a new level from Settings does not roll it out again)
      t.v.swept = false; const { deal, n } = t.v; Object.assign(t.v, vars(), { n: (n || 0) + 1, deal: t.view.g && t.view.g.phase === 'map' ? deal : true, resFor: null, hall: null, sig: null, show: t.comes && t.view.g && t.view.g.phase === 'map' ? 0 : null }); t.v.near = t.v.show === 0 || lies; if (t.view.g) { record(t.view.g); readyUp(t); const b = t.view.g.phase === 'battle' && t.view.g.battle; if (b && b.events.length && (b.stage === 'resolved' || b.stage === 'resolving') && !b.colMode) start(t); } },          // (a round that has not been read to its end is shown again)
    // what goes on by itself: their cards one at a time, a lone card of yours, the cards that come one by one, the next round
    cue(t) {
      const g = t.view.g, b = g && g.phase === 'battle' ? g.battle : null, v = t.v; if (!g) return null; const s = coming(t);
      if (s) return { key: s.key + s.shown, ms: s.ms, waits: inHall(t, g), run: t => { t.v.seq = { key: s.key, shown: s.shown + 1 }; } };
      if (v.show != null) return { key: 'show' + v.show, ms: v.show ? 190 : 120, run: t => { t.v.show = reveal(t, g).left ? t.v.show + 1 : null; } };
      if (!b || !t.drives) return null;
      if (theirs(b)) return { key: 'their' + v.n, ms: b.starts === 1 && !b.firstChosen ? signFor(b) : 650, move: { move: 'their' } };
      const q = lone(t, b); if (q && q.spot) return { key: 'lone' + v.n, ms: b.starts === 0 && !b.firstChosen ? signFor(b) : 450, run: t => act(t, Object.assign({ t: 'place', side: 0, uid: q.k }, q.spot)) };
      if (b.stage === 'resolved' && !v.play && !t.tip && !E.hauntAsk(b) && !E.iceAsk(b) && !(b.fzAsk && b.fzAsk.length)) return { key: 'next' + v.n, ms: v.read ? 40 : 1300, waits: true, run: t => act(t, { t: 'next' }) };
      return null;
    },
    // a battle won: confetti; Champion: the whole party at once, before there is anything to read under it (Patrick, January 1, 2027), and confetti again over the last picture
    won: t => { const g = t.view.g, r = g && g.res; return !g ? null : g.phase === 'won' ? (inHall(t, g) && !coming(t) ? { key: 'photo', small: true } : { key: 'champion', words: 'CHAMPION!', note: 'You beat the Elite Four and the secret champion!' }) : g.phase !== 'map' && r && r.win ? { key: g.turn + ':' + r.node, small: true } : null; },
    camera: { places: PLACES, at: t => { const g = t.view && t.view.g; return g && PLACES[g.phase] ? g.phase : null; }, moves: (from, to, t) => (from === 'map' && to === 'battle' && t.v.swept ? 'cut' : { 'map>battle': 'wipe-thump', 'battle>result': 'fade', 'result>battle': 'fade', 'battle>won': 'thump', 'result>won': 'thump' }[from + '>' + to]) },          // (once the map has been swept away, the battle is there)
    // a card or a die under a finger: where it can go lights up, and what it is let go on decides
    drag: {
      ghost: (t, piece) => (/^die#/.test(piece) ? die(t.view.g.battle.dice[0][+piece.slice(4) - 1], ' ghost') : null),
      lift(t, piece) { const b = t.view.g.battle, c = E.handOf(b, 0).find(c => handPiece(c) === piece); if (b.stage === 'place') { t.v.sel = c ? handId(c) : null; const u = c ? null : b.units.find(x => x.side === 0 && !x.ko && unitPiece(x) === piece); t.v.psel = u ? u.uid : null; } },
      drop(t, piece, move, target) {
        const v = t.v, b = t.view.g.battle, spot = /^slot:field:(\d+):0$/.exec(target || ''), gap = /^gap:field:(\d+)$/.exec(target || '');
        if (/^die#/.test(piece)) { const i = +piece.slice(4) - 1, had = Object.keys(b.asg[0]).find(k => b.asg[0][k].dice.includes(i)), u = b.units.find(x => x.side === 0 && !x.ko && unitPiece(x) === target); if (u && +had !== u.uid) give(t, u.uid, i); else if (!u && had !== undefined) act(t, { t: 'unassign', side: 0, uid: +had }); return false; }
        const c = E.handOf(b, 0).find(c => handPiece(c) === piece), u = b.units.find(x => x.side === 0 && !x.ko && unitPiece(x) === piece);
        if (c) { const k = handId(c); v.sel = null; if (gap) act(t, { t: 'place', side: 0, uid: k, at: +gap[1] }); else if (spot && E.slotsFor(b, 0).some(s => s.join === +spot[1])) join(t, k, +spot[1]); else if (spot && E.canPickUp(b, yours(b, +spot[1]))) act(t, { t: 'exchange', uid: b.cols[+spot[1]][0], with: k }); return false; }
        v.sel = v.psel = null; v.noAuto = false; if (u && gap) act(t, { t: 'rearrange', side: 0, uid: u.uid, at: +gap[1] }); else if (u && spot && +spot[1] !== E.colIdx(b, u.uid)) act(t, { t: 'rearrange', side: 0, uid: u.uid, join: +spot[1] }); else if (u && target === 'hand@0' && E.canPickUp(b, u)) act(t, { t: 'pickup', uid: u.uid }); return false;
      },
    },
    // Professor Oak's tips, one after a move; one on show stays until OK; what the trainer says goes first
    tip(t) {
      const v = t.v, g = t.view.g, b = g && g.battle, q = k => ({ key: k, text: TIPS[k] }); if (v.play) return []; if (t.tip) return [q(t.tip)]; if (!b || !v.due || v.play || theirs(b) || t.marked('drawn') || v.sig) return []; const l = lone(t, b); if (l && l.spot) return [];
      if (v.due === 'round' && (E.iceAsk(b) || E.hauntAsk(b) || (b.fzAsk && b.fzAsk.length))) return [];          // (a question first)
      if (v.due === 'round') return [q(b.out === 'hero' || b.out === 'gm' ? 'end' : 'roll')];
      return [b.node === 'V_bill' && 'bill', b.units.some(u => u.sh) && 'shiny', b.stage === 'place' && b.pl && !b.isBill && !t.marked('starts') && (b.starts === 0 && !b.firstChosen ? (b.mode === 'wild' ? 'placeWildFirst' : 'placeFirst') : b.mode !== 'wild' ? 'placeGym' : (b.starts !== 0 || b.placed[0] < b.placed[1]) && 'place'), v.due === 'dice' && b.stage === 'assign' && 'dice'].filter(Boolean).map(q);
    },
    tipNote: (t, q) => oakSays(who('OAK'), 'Professor Oak', q.text, { do: 'seen', also: t => { t.v.due = null; } }),
    drawn(t) { const g = t.view && t.view.g; if (!g || !g.coll) return; dexUp(g); if (g.phase === 'battle') t.v.stood = { turn: g.turn, youat: t.at('youat'), foeat: t.at('foeat') }; if (g.phase === 'map') note1('trainers-seen', D.nodes.filter(n => slotOf(n) && shown(g)(n) && !secret(g, n)).map(n => n.id)); },
    tips: false, autoMoves: false,
    // Settings: You, Computer, tips
    settings: ctx => { const s = choices(); return [
      { id: 'avatar', label: 'You', choices: [['M', 'Boy'], ['F', 'Girl']].map(([k, l]) => [k, l, who('PLAYER_' + k)]), get: () => choices().avatar || 'M', set: x => choose('avatar', x) },
      { id: 'ai', label: 'Computer', noteOf: k => D.ai[k].blurb, choices: ['easy', 'normal', 'master'].map(k => [k, D.ai[k].label]), get: () => (ctx.inGame && ctx.state && ctx.state() ? ctx.state().g.ai : choices().ai), ask: x => (ctx.inGame && ctx.state && ctx.state() ? lowers(ctx.state().g, x) : null), set: x => { choose('ai', x); if (ctx.inGame && ctx.play) ctx.play({ move: 'ai', args: { level: x } }); } },
      'tips', 'again']; },
    resets: [
      { id: 'game', label: 'Saved games', note: 'All of them: your team, your badges and how far you got', keys: ['look-at:*', 'look-save', 'look-recorded', 'look-clock'] },
      { id: 'dex', label: 'Pokédex', note: 'Every Pokémon and trainer you have met. A saved game you keep adds its own cards again when you open it.', keys: ['look-dex*', 'look-trainers-seen', 'dex*', 'trainers-seen'] },
      { id: 'hof', label: 'Hall of Fame', note: 'Every time you became Champion, your records, and how many times you caught each Pokémon', keys: ['look-hof', 'look-catches', 'catches', 'look-scores', 'look-times', 'look-bests', 'look-levels', 'hof', 'scores'] },
      { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'Boy or girl, the computer’s level, and tips on or off', keys: ['look-set', 'look-teach', 'set'] }],
  };
})();
if (typeof module !== 'undefined') module.exports = PokemonRollTable;
