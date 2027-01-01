/* =====================================================================
   TL RIVALS: the computer players' levels, the same in every game on the standard, and the rivals a player meets (SPEC 3.5d; how to: spec/rivals.md).  No DOM.
   Patrick, January 1, 2027: five levels to beat, each one opening the next; the top one is the best player there is, and the others are that player made weaker.

   THE NAMES OF THE LEVELS STAND IN `LEVELS` BELOW AND NOWHERE ELSE. A game, a help page or an achievement that says one asks for it: TL.rivals.name('master').
   Change a name here and it is changed everywhere (tests/rivals.test.js renames them all and looks for what is left). An id never changes: it is in people's saves.

     const Rivals = TL.rivals.make({
       levels: 5            how many: 5, or 3 (the first, the middle and the last)
       dials: { casual: { … }, …, master: { … } }      how well each level plays: the game's own numbers, for its one best player (how much it remembers, how far it looks
                            ahead). A level left out plays as the rival of the campaign at that level does (its `ai`); so a game may put them in either place
       styles: [{ id, name, … }]      ways to go wrong that hardly change how hard a level is, each with dials of its own, which are laid over the level's; left out: the game has none
       campaign: […]        the rivals, TL.campaign.ladder's list: { id, name, what: a line about them, level: one of the five, style, ai: { dials of its own }, who: [names, for several],
                            … anything that makes this level another game: a board, a size, a rule: the game reads Rivals.rival(s) for it }.
       people: { Xena: 'Seldom surprised' }      where an entry of the campaign is several rivals (`who`): a line about each of them, by name
       flawless: 'master'   the level that makes no mistakes, so it has no style to show (the top one; null: every level has one)
       old: { easy: 'skilled' }      levels this game had before, in people's saves, where the usual does not fit (easy: casual, medium: skilled, hard: master)
       beginner: { … }      dials that play like somebody's very first game, for `node tools/balance.js <game> --climb`: how often they beat each rival
     })
     Rivals.levels  [{ id, name }] weakest first          Rivals.styles          Rivals.list: the campaign
     Rivals.bots((view, dials, moves, random, ctx, seat) => move)      defineGame's bots: one chooser, for every level and every old one
     Rivals.dials(level, view or state)     those numbers: the level's, then the style's, then the rival's own
     Rivals.setup(s, o)   in the game's setup: s.camp in a campaign game; else s.style, in a game with styles: the one chosen (o.options.style), or drawn once for the game from its seed
     Rivals.rival(s)      the campaign's entry that this game is against, or undefined
     Rivals.who(level, s, seat's name)      { name, what, level, style, label: 'Skilled · Aggressive', index: its number in the list or -1 } for the card about them (engine/scene-rivals.js)
     Rivals.names(level, n)   n different names for a custom table at that level: its own rival or rivals first, then the others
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
    const dials = (id, s) => { const L = rival(s), q = level(id, s), y = styleOf(id, s); return Object.assign({}, own(q) || own(middle), y, L && L.ai, { level: q }); };
    const label = (id, s) => { const y = styleOf(id, s); return name(level(id, s)) + (y ? ' · ' + y.name : ''); };
    const ids = [...new Set(LEVELS.map(l => l.id).concat(Object.keys(old)))];
    const R = {
      levels, styles, list, middle, beginner: o.beginner, rival, level, style: styleOf, dials, label,
      bots: choose => Object.fromEntries(ids.map(id => [id, (v, seat, moves, random, ctx) => choose(v, dials(id, v), moves, random, ctx, seat)]).concat(o.beginner ? [['beginner', (v, seat, moves, random, ctx) => choose(v, o.beginner, moves, random, ctx, seat)]] : [])),
      setup(s, opts) {
        const camp = TL.campaign.at(list, opts.level), x = (opts.options || {}).style; if (camp !== undefined) s.camp = camp;
        else if (styles.length) s.style = (style(x) || styles[Math.floor(TL.random({ rng: TL.seedFrom('style:' + opts.seed) }).next() * styles.length)]).id;
        return s;
      },
      who(id, s, called) {
        const L = rival(s) || list.find(l => l.name === called) || at(level(id, s)), y = styleOf(id, s);          // (at a custom table the one with that name, whatever level they play at)
        return { name: called || (L && L.name) || 'Computer', what: (o.people || {})[called] || (L && L.what), level: name(level(id, s)), style: y ? y.name : '', label: label(id, s), index: L ? list.indexOf(L) : -1 };
      },
      names: (id, n) => { const of = l => l.who || [l.name]; return [...new Set(list.filter(l => l.level === level(id)).concat(list.slice().reverse()).flatMap(of))].slice(0, n); },
      start: (id, x) => ({ players: [{ kind: 'human', name: 'You' }].concat(((at(id) || {}).who || [(at(id) || { name: 'Computer' }).name]).map(n => ({ kind: 'bot', level: id, name: n }))), options: styles.length ? { style: x || 'random' } : {} }),
    };
    R.game = { levels, defaultLevel: middle, rivals: R };
    return R;
  }
  TL.rivals = { LEVELS, OLD, LIKE, name, and, make };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.rivals;
})(typeof window !== 'undefined' ? window : globalThis);
