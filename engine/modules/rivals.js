/* =====================================================================
   TL RIVALS: the computer players' levels, the same in every game on the standard, and the rivals a player meets (SPEC 3.5d; how to: spec/rivals.md).  No DOM.
   Patrick, January 1, 2027: five levels to beat, each one opening the next; the top one is the best player there is (a little less where hardly anybody would ever beat it), and the others are that player made weaker.

   THE NAMES OF THE LEVELS STAND IN `LEVELS` BELOW AND NOWHERE ELSE. A game, a help page or an achievement that says one asks for it: TL.rivals.name('master'), or TL.rivals.orHarder('skilled') for a goal that a harder level gives too.
   Change a name here and it is changed everywhere (tests/rivals.test.js renames them all and looks for what is left). An id never changes: it is in people's saves.

     const Rivals = TL.rivals.make({
       levels: 5            how many: 5, or 3 (the first, the middle and the last)
       dials: { casual: { … }, …, master: { … } }      how well each level plays: the game's own numbers, for its one best player (how much it remembers, how far it looks
                            ahead). A level left out plays as the rival of the campaign at that level does (its `ai`); so a game may put them in either place
       styles: [{ id, name, … }]      ways to go wrong that hardly change how hard a level is, each with dials of its own, which are laid over the level's; left out: the game has none
       campaign: […]        the rivals, TL.campaign.ladder's list: { id, name, what: a line about them, level: one of the five, style, ai: { dials of its own }, who: [names, for several],
                            … anything that makes this level another game: a board, a size, a rule: the game reads Rivals.rival(s) for it,
                            face: '🐢', for a game that draws no picture of them, colour: of their speech bubble,
                            says: { score, lose, yours, win, beaten, think } }     what they say, in their own voice: a line, or several, used in turn. score: they scored; lose: they lost a lot at once;
                            yours: you scored; win, beaten: at the end; think: while it thinks, when the game says so (botSays in defineGame: (state, seat, level) => 'think' or nothing). A line left out is not said
       people: { Xena: 'Seldom surprised' }      where an entry of the campaign is several rivals (`who`): a line about each of them, by name; or { what, says }, so that each has a voice of their own too
       flawless: 'master'   the level that makes no mistakes, so it has no style to show (the top one; null: every level has one)
       old: { easy: 'skilled' }      levels this game had before, in people's saves, where the usual does not fit (easy: casual, medium: skilled, hard: master)
       points: (view, seat) => n      the score everybody at the table sees. From it come what they react to, their mood and your best score against them. lower: true, when few is good;
                            goal: what wins the game (else how far ahead somebody is goes by the scores themselves); big: a change smaller than this is not worth a word (1)
       best: { of: (view, seat) => n, lower, wins, name: 'best win', say: '20 to #', as: 'least' }      a best score of another kind than most points: of: what counts (null: this game doesn't), lower: few is good, wins: only
                            a game won alone, name: what it is called ('high score'), say: how the number reads, as: the name it is kept under, which must be a new one when the meaning changes
                            until: { as, name: 'best try', say: '# of 20 gems', of, lower, last: (result, seat) => n }      with wins: what to show for as long as there is no win yet: the best of the games not won.
                            last: the same number out of the result of the last finished game, for a game that was lost before this was kept
       moment: (before, after, seat) => 'score', 'lose', null or undefined      what a game cannot tell from points alone; undefined: go by points
       standing: (view, seat) => -1 … 1      how it is going for them, where points do not say
                            All of these get only what the person at the screen may see, never the state, so no line and no face can give away what is hidden
       as: (view, seat) => ({ name, what })      a game whose opponents are no characters: who sits there goes by the game itself (the side they play: This Means WAR!). Then it has no campaign here,
                            only levels and dials, and your record is kept for each level
       forfeit: true        every way out of an unfinished game against them counts as a loss, and asks first (app.js: leaving). Without it a game that is left counts for nothing
       skills: [{ name: 'Memory', of: (dials, rival, met) => 0 … 1 }]      the bars on the card about them, from the numbers they really play by, in words a player would use (rival: the one of that level; met: only in a campaign game). bars: false turns them off
       beginner: { … }      dials that play like somebody's very first game, for `node tools/balance.js <game> --climb`: how often they beat each rival. (With --good somebody who plays well goes instead: dials('good'), which nobody writes)
     })
     Rivals.levels  [{ id, name }] weakest first          Rivals.styles          Rivals.list: the campaign
     Rivals.bots((view, dials, moves, random, ctx, seat) => move)      defineGame's bots: one chooser, for every level and every old one
     Rivals.dials(level, view or state)     those numbers: the level's, then the style's, then the rival's own
     Rivals.setup(s, o)   in the game's setup: s.camp in a campaign game; else s.style, in a game with styles: the one chosen (o.options.style), or drawn once for the game from its seed
     Rivals.rival(s)      the campaign's entry that this game is against, or undefined
     Rivals.who(level, s, seat's name)      { name, what, level, style, label: 'Skilled · Aggressive', index: its number in the list or -1 } for the card about them (engine/scene-rivals.js)
     Rivals.names(level, n)   n different names for a custom table at that level: its own rival or rivals first, then the others
     Rivals.skills(level, s)      [{ name, value }]        Rivals.mood(view, seat, seats, winners)      '' | 'happy' | 'smug' | 'worried'
     Rivals.react(before, after, seats, bots, names, turn)      { seat, key } of the rival with something to say about what just changed, or null. Rivals.line(level, s, key, n, name): the words
     Your record against each: kept by app.js at the end of a game of one person against the computer, one entry a rival (rival:<id>), so two devices never undo each other's
     TL.rivals.streak(store, id)  { run: wins in a row up to now, 0 after a loss or a tie, top: the most there have ever been } against one of them, zeros when never met; for a goal too (achievements.js, `before`), which has no Rivals at hand
     Rivals.record(store, id)     { won, lost, tied, run, top, best } or null (never met)     Rivals.high(store, id)   your high score against them, won or not: { best, before, fresh } or null (until: true: the best of the games not won, for want of a win), and Rivals.best: { as, name, say(n), until: the same }; Rivals.kind(high): the one of the two it is          Rivals.meet, Rivals.keep: app.js's
     Rivals.start(level, style)      what starts a custom game against the rival of that level: { players, options }
     ...Rivals.game       in defineGame: levels, defaultLevel and rivals. Then the whole engine knows them: the new-game screen, the label on the campaign's page, the card about an opponent
   A game that has not moved to this keeps its own levels: easy, medium and hard work as they did.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const LEVELS = [{ id: 'casual', name: 'Casual' }, { id: 'capable', name: 'Capable' }, { id: 'skilled', name: 'Skilled' }, { id: 'expert', name: 'Expert' }, { id: 'master', name: 'Master' }];
  const OLD = { easy: 'casual', medium: 'skilled', hard: 'master' };
  // what the engine's own computer players, for a game with no chooser of its own, and its pace make of them
  const LIKE = { casual: 'easy', capable: 'medium', skilled: 'medium', expert: 'hard', master: 'hard' };
  const known = id => LEVELS.find(l => l.id === id), name = id => { const l = known(id); if (!l) throw new Error('rivals: there is no level "' + id + '"'); return l.name; };
  // the most wins in a row against a rival. A record from before this was kept says only what it proves: so many wins with so few games between them that were not won cannot all have been
  // apart, so that many stood together (never beaten: all of them). It may have been more; it is never less
  const KEY = id => 'rival:' + id, topOf = x => { if (x.top !== undefined && x.top !== null) return x.top | 0; const won = x.won | 0, run = x.run | 0, not = (x.lost | 0) + (x.tied | 0); return Math.max(run, not ? Math.ceil((won - run) / not) : won); };
  const streak = (store, id) => { const x = store.json(KEY(id)); return x ? { run: x.run | 0, top: topOf(x) } : { run: 0, top: 0 }; };
  // a list of names in a sentence: 'A, B and C'
  const and = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);

  function make(o = {}) {
    const list = o.campaign || [], styles = o.styles || [], old = Object.assign({}, OLD, o.old), flawless = o.flawless === undefined ? 'master' : o.flawless;
    if (o.levels !== undefined && o.levels !== 5 && o.levels !== 3) throw new Error('rivals: a game has five levels, or three');
    const levels = o.levels === 3 ? [0, 2, 4].map(i => LEVELS[i]) : LEVELS, style = id => styles.find(x => x.id === id);
    for (const L of list) { name(L.level); if (L.style !== undefined && !style(L.style)) throw new Error(`rivals: ${L.name} has a style nobody knows: ${L.style}`); }
    for (const id of Object.keys(o.dials || {}).concat(Object.values(old))) name(id);
    const at = id => list.find(l => l.level === id), own = id => (o.dials || {})[id] || (at(id) || {}).ai;
    for (const l of levels) if (!own(l.id)) throw new Error(`rivals: nothing says how ${l.id} plays: give it dials, or a rival of the campaign at that level with ai`);
    const rival = s => (s ? list[s.camp] : undefined), middle = levels[levels.length >> 1].id;
    // the level somebody plays at: a rival's own (also in a game saved when it was called something else), one of the five, or the one that took an old one's place
    const level = (id, s) => { const L = rival(s); return L ? L.level : known(id) ? id : old[id] || middle; };
    // the style of this game: a rival's own, the one the game was given, or (a game from before there were styles) that of the rival at its level
    const styleOf = (id, s) => { const L = rival(s), q = level(id, s); return !styles.length || q === flawless ? null : style(L ? L.style : (s && s.style) || (at(q) || {}).style) || styles[styles.length >> 1]; };
    // somebody who plays well, for the same measure: level 4, or in a game with three half-way between the last two
    const good = () => { if (levels.length > 3) return own('expert'); const a = own('skilled'), b = own('master'); return Object.assign({}, b, Object.fromEntries(Object.keys(b).filter(k => typeof a[k] === 'number' && typeof b[k] === 'number').map(k => [k, (a[k] + b[k]) / 2]))); };
    const dials = (id, s) => { if (id === 'beginner' && o.beginner) return Object.assign({ level: id }, o.beginner); if (id === 'good') return Object.assign({ level: id }, good()); const L = rival(s), q = level(id, s), y = styleOf(id, s); return Object.assign({}, own(q) || own(middle), y, L && L.ai, { level: q }); };
    const label = (id, s) => { const y = styleOf(id, s); return name(level(id, s)) + (y ? ' · ' + y.name : ''); };
    // the one they are: a campaign game's; at a custom table the one with that name, whatever level they play at; else the one of their level
    const rivalAt = (id, s, called) => rival(s) || list.find(l => l.name === called || (l.who || []).includes(called)) || at(level(id, s));
    const one = called => { const p = (o.people || {})[called]; return typeof p === 'string' ? { what: p } : p || {}; };
    const ids = [...new Set(LEVELS.map(l => l.id).concat(Object.keys(old)))];
    const R = {
      levels, styles, list, middle, beginner: o.beginner, rival, level, style: styleOf, dials, label,
      bots: choose => Object.fromEntries(ids.map(id => [id, (v, seat, moves, random, ctx) => choose(v, dials(id, v), moves, random, ctx, seat)]).concat(o.beginner ? [['beginner', (v, seat, moves, random, ctx) => choose(v, o.beginner, moves, random, ctx, seat)]] : []).concat([['good', (v, seat, moves, random, ctx) => choose(v, good(), moves, random, ctx, seat)]])),
      setup(s, opts) {
        const camp = TL.campaign.at(list, opts.level), x = (opts.options || {}).style; if (camp !== undefined) s.camp = camp;
        else if (styles.length) s.style = (style(x) || styles[Math.floor(TL.random({ rng: TL.seedFrom('style:' + opts.seed) }).next() * styles.length)]).id;
        return s;
      },
      who(id, s, called, seat) {
        const as = (o.as && s && seat !== undefined && o.as(s, seat)) || {}, L = rivalAt(id, s, called), y = styleOf(id, s), words = x => (typeof x === 'string' ? x : undefined);          // (a game may use face and colour for numbers of its own)
        return { id: L ? L.id : level(id, s), face: L && words(L.face), colour: L && words(L.colour), name: as.name || called || (L && L.name) || 'Computer', what: as.what || one(called).what || (L && L.what), level: name(level(id, s)), style: y ? y.name : '', label: label(id, s), index: L ? list.indexOf(L) : -1 };
      },
      names: (id, n) => { const of = l => l.who || [l.name]; return [...new Set(list.filter(l => l.level === level(id)).concat(list.slice().reverse()).flatMap(of))].slice(0, n); },
      start: (id, x) => ({ players: [{ kind: 'human', name: 'You' }].concat(((at(id) || {}).who || [(at(id) || { name: 'Computer' }).name]).map(n => ({ kind: 'bot', level: id, name: n }))), options: styles.length ? { style: x || 'random' } : {} }),
    };
    // ---- what they make of the game (all of it from what the person at the screen may see) ----
    const up = o.lower ? -1 : 1, big = o.big || 1, pts = o.points && ((v, i) => up * (+o.points(v, i) || 0)), seatsOf = n => Array.from({ length: n }, (_, i) => i);
    const moment = (a, b, i) => { const x = o.moment ? o.moment(a, b, i) : undefined; if (x !== undefined || !pts) return x || null; const n = pts(b, i) - pts(a, i); return n >= big ? 'score' : n <= -big ? 'lose' : null; };
    const lines = (id, s, key, called) => [].concat((one(called).says || {})[key] || ((rivalAt(id, s, called) || {}).says || {})[key] || []);
    R.line = (id, s, key, n, called) => { const l = lines(id, s, key, called); return l.length ? l[(n || 0) % l.length] : ''; };
    R.react = (a, b, n, bots, names = [], turn = 0) => {
      const own = seatsOf(n).filter(i => bots[i] !== undefined), can = (i, key) => lines(bots[i], b, key, names[i]).length > 0;
      for (const i of own) { const key = moment(a, b, i); if (key && can(i, key)) return { seat: i, key }; }
      const you = seatsOf(n).some(i => bots[i] === undefined && moment(a, b, i) === 'score'), who = you ? own.filter(i => can(i, 'yours')) : []; return who.length ? { seat: who[turn % who.length], key: 'yours' } : null;          // (with several rivals they take turns)
    };
    R.mood = (v, seat, n, winners) => {
      if (winners && winners.length) return winners.includes(seat) ? (winners.length > 1 ? 'happy' : 'smug') : 'worried';
      let x = 0; if (o.standing) x = +o.standing(v, seat) || 0; else if (pts) { const all = seatsOf(n).map(i => pts(v, i)), best = Math.max(...all.filter((_, i) => i !== seat)); x = (all[seat] - best) / (o.goal || Math.max(...all.map(Math.abs)) + 3 * big); }
      return x >= .4 ? 'smug' : x >= .15 ? 'happy' : x <= -.15 ? 'worried' : '';
    };
    R.skills = (id, s) => { const d = dials(id, s), L = rivalAt(id, s) || {}; return o.bars === false ? [] : (o.skills || []).map(k => ({ name: k.name, value: Math.max(0, Math.min(1, +k.of(d, L, rival(s)) || 0)) })); };

    // ---- your record against each ----
    const none = { won: 0, lost: 0, tied: 0, run: 0 }, idOf = (bots, i, s, names) => R.who(bots[i], s, (names || [])[i]).id;
    // what the best score is: most points, or the game's own (o.best)
    const B = Object.assign({ as: 'best', lower: o.lower, name: 'high score' }, o.best), scoreOf = o.best ? B.of : o.points && ((v, i) => +o.points(v, i) || 0), none2 = n => n === undefined || n === null;
    const say = b => ({ as: b.as, name: b.name, pattern: b.say || '#', say: n => (b.say || '#').replace('#', n) }), U = B.until, above = (b, n, m) => !none2(n) && (none2(m) || (b.lower ? n < m : n > m));
    R.best = Object.assign(say(B), { own: !!o.best }, U ? { until: say(U) } : {}); R.kind = h => (h && h.until ? R.best.until : R.best);
    R.record = (store, id) => { const x = store.json(KEY(id)); return x ? { won: x.won | 0, lost: x.lost | 0, tied: x.tied | 0, run: x.run | 0, top: topOf(x), best: x[B.as], ...(U && none2(x[B.as]) && !none2(x[U.as]) ? { best: x[U.as], until: true } : {}) } : null; };
    // your high score against one of them, won or not: { best, before: what it was before the last game you finished, fresh: that game beat it }, or null
    R.high = (store, id) => { const x = store.json(KEY(id)), k = !x ? null : !none2(x[B.as]) ? B : U && !none2(x[U.as]) ? U : null; if (!k) return null; const b = (x.was || {})[k.as], had = !none2(b); return Object.assign({ best: x[k.as], before: had ? b : null, fresh: had && above(k, x[k.as], b) }, k === B ? {} : { until: true }); };
    R.meet = (store, s, bots, names) => { for (const i of Object.keys(bots)) { const id = idOf(bots, i, s, names); if (!store.json(KEY(id))) store.setJSON(KEY(id), Object.assign({}, none)); } };
    // the end of a game: bots: { seat: level }, seat: the person's. The same game once more (Undo after the end, a reload) takes the place of what it left before
    R.keep = (store, s, { game, bots, names, seat, winners, view }) => {
      const W = winners || [], mine = W.includes(seat); if (!W.length) return;
      for (const id of new Set(Object.keys(bots).map(i => idOf(bots, i, s, names)))) {
        const theirs = Object.keys(bots).some(i => W.includes(+i) && idOf(bots, i, s, names) === id), how = mine ? (W.length > 1 ? 'tied' : 'won') : theirs ? 'lost' : '';
        const was = store.json(KEY(id)) || Object.assign({}, none), from = was.game === game ? was.was : { won: was.won, lost: was.lost, tied: was.tied, run: was.run, top: topOf(was), [B.as]: was[B.as], ...(U ? { [U.as]: was[U.as] } : {}) }, x = Object.assign({}, from, { top: topOf(from), game, was: from });
        if (how) { x[how]++; x.run = how === 'won' ? x.run + 1 : 0; x.top = Math.max(x.top, x.run); const n = scoreOf && (!B.wins || how === 'won') ? scoreOf(view, seat) : null; if (above(B, n, x[B.as])) x[B.as] = n; const u = U && how !== 'won' ? U.of(view, seat) : null; if (U && above(U, u, x[U.as])) x[U.as] = u; }
        store.setJSON(KEY(id), x);
      }
    };
    // a game left unfinished, where that is a loss (o.forfeit). leave: the same as keep, for a game nobody has won; running: the longest streak it would end, 0 for none
    R.forfeit = !!o.forfeit;
    R.leave = (store, s, x) => R.keep(store, s, Object.assign({}, x, { winners: Object.keys(x.bots).map(Number) }));
    R.running = (store, s, bots, names) => Math.max(0, ...Object.keys(bots).map(i => streak(store, idOf(bots, i, s, names)).run));
    // a game lost before such a best was kept: the last finished one is still there (app.js: 'last'), so it counts
    R.recall = store => {
      const l = U && U.last && store.json('last'), who = l && typeof l.who === 'string' ? l.who.split('|') : [], r = (l && l.previous) || {}, W = [].concat(r.winner !== undefined ? r.winner : r.winners || []).filter(i => i !== null), seat = who.findIndex(p => /^human:/.test(p));
      if (!W.length || W.includes(seat) || who.length < 2 || who.filter(p => /^bot:/.test(p)).length !== who.length - 1) return;
      const n = U.last(r, seat); for (const L of new Set(who.filter((_, i) => i !== seat).map(p => p.slice(4)).map(x => list.find(q => q.name === x || (q.who || []).includes(x))).filter(Boolean))) { const x = store.json(KEY(L.id)); if (x && x.lost && above(U, n, x[U.as])) { x[U.as] = n; store.setJSON(KEY(L.id), x); } }
    };
    R.game = { levels, defaultLevel: middle, rivals: R };
    return R;
  }
  // a level among the others, 0 the weakest (also by what it was called before), and how a goal says it: a harder one counts too (Patrick, January 1, 2027), 'Skilled or harder'; the top one is only itself
  const rank = id => LEVELS.findIndex(l => l.id === (known(id) ? id : OLD[id])), orHarder = id => name(id) + (rank(id) < LEVELS.length - 1 ? ' or harder' : '');
  TL.rivals = { LEVELS, OLD, LIKE, name, rank, orHarder, and, streak, make };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.rivals;
})(typeof window !== 'undefined' ? window : globalThis);
