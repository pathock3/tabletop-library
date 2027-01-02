/* =====================================================================
   TL ACHIEVEMENTS: a game's goals, which of them this profile has reached, and what its box looks like for it. No page in it
   (medals.js says it in a game, offline/achievements-shelf.js in the library, box.js draws the box), but for the list itself, which is the same everywhere and so is here: page.

   **The second tier is called Midnight on the screen** (Patrick, January 2, 2027; until then Platinum). In the code and in everything that is
   kept it is still 'platinum', so nobody loses anything: a player reads NAMES, or WORDS in the middle of a sentence, never the tier's id.
   Two tiers (Patrick, December 31, 2026): gold is "beating the main game", platinum is "additional challenges for people who
   want to keep playing beyond beating the main game". No bronze or silver, no set number of them, and each can be reached alone.
   A third kind, 'extra', is for what is fun to go after but stands outside both: no box and neither goal of the library asks for it, so a game may get more
   of them at any time (Patrick, January 1, 2027, of Pokémon Roll!: "additional achievements … that are not required for Gold or Platinum").
   A win on a harder level gives the achievement for every easier one too, and its words say so (beat, and TL.rivals.orHarder; Patrick, January 1, 2027).
   He designs them: until he has, a game has the two of PLACEHOLDERS, which nobody can reach yet. A game that is not far enough
   for them has none: define(id, []), and then it has no button for them either.

   A game's own are in games/<id>/achievements.js, which its page loads before game.js and the library's page loads too (so
   nothing in it may need the game's other files except inside a `when`; the library asks every `before`):
     TL.achievements.define('thrift-shop', [
       { id: 'hard', tier: 'gold', title: 'Best dressed', text: 'Win a game against the computer on Hard.', end: true, when: (s, x) => … },
       TL.achievements.LATER ])          (the platinum one nobody can reach yet)
     id     is in the saved name: never changed, never used again for another goal
     when   (state, x) => true once it is reached; asked after every move, on the whole state. x: { seat: whose achievement it would be, over, won,
            result, level, options, players, progress: what the campaign has kept (campaign.js, its data) or null }. The end of the game is only x.over;
            anything else can come in the middle of one
     before (store) => true when what this device already keeps shows that it was reached before the goal existed (a level beaten, a record): asked
            when the library opens and on the game's main menu, so nobody does again what they have done. store: the game's own, for this profile
            (store.js). The library asks it too, so it uses nothing else of the game
     end    it comes with the end of the game: its note waits until the table says who won, also in a game whose own rules show the end (isOver: false)
     With several people at this screen it is asked for each of them: whoever reaches it, the profile playing gets it (Patrick, December 31, 2026)
     A goal that counts over all games (so many Pokémon caught, a best time) has only `before`, no `when`: what the device keeps is then asked after every move too, and when the game writes something down.
     soon   cannot be reached yet: listed, never asked
     A collection over all games (so many different cards played, a win on every board) has `of` and `each` instead of `when`: each: (state, x) => a key, or a list of them, for
            what was done just now (or nothing); it is reached with `of` different keys, and the list says how far along it is ("3 of 7"). Every key is an entry of its own,
            medals:in:<goal>:<key>, so two devices add up. had: (store) => keys that what the device keeps shows were there before (optional). Keys are like ids: never changed
   What a goal has to know about the game so far and the state does not say (never went BOOM, was five behind) is not put in the state, which is the rules' own. The game's list takes notes:
     define(id, goals, { watch: (memo, s, was, x) => { … } })
            called after every move of anybody, before the goals are asked: memo is a plain object of this game's own, {} at the start, which watch writes in and every `when` and `each` gets as
            x.memo; s the state now, was before the move; x: { move, args, seat: who made it, players, options, level }. Keep it by seat: several people may play here. It is kept with the save, so
            Undo, Continue and online play have it, and no recorded game changes. memo.late: this game was begun before there were notes, so a goal with "never" in it must not trust them
     ladder(levels, o)   the goals "beat this opponent of the campaign", one for each, where a later one counts for every earlier one. levels: [[the level's id, the name], …] in order.
            o.last: { id, title, text, when }: the last one is this goal instead. when: it can be reached in a game outside the campaign too, and then counts for them all. title and text left out: like the others
            o.own: true: every opponent is a game of its own, so none counts for another (Mini Roll & Writes)

   Kept (store.js; per profile, synced): one entry for each, medal:<id> = when, so two devices never undo each other's. It is never taken away.
   A box's colour is not kept but worked out from the goals as they stand now: a game that gets another gold one loses its gold box until that is
   earned too, "Obviously, same for platinum" (Patrick, December 31, 2026). So a goal that is dropped holds nothing up, and no device can bring an old
   colour back. (medals:gold and medals:platinum, which an earlier version kept, are never read.)
   What is kept beside them says only what somebody was told: medals:had-<tier> = the goals the box had that colour for, medals:new:<goal> = when they
   heard that this new one took it. Both only ever grow, so a device with an older version of the game undoes nothing.
     TL.achievements.list(id)            [{ id, tier, title, text, soon, got: when or 0 }]
     TL.achievements.none(id)            true for a game that has none
     TL.achievements.tier(id)            the look of its box now: '' | 'gold' | 'platinum' (platinum: gold and platinum both complete)
     TL.achievements.count(id, kind)     { got, all }
     TL.achievements.earn(id, goal)      -> { goal, tier: the box's new look, or '' when it stays } or null (it had it already)
     TL.achievements.check(id, state, x) -> [what earn answers, …] for everything reached just now
     TL.achievements.counts(id)          has goals with only a `before`: app.js asks again when the game writes something down
     TL.achievements.library(ids)        the two goals over all games: [{ tier, title, text, got: games that have it now, all, done }]
     TL.achievements.before(id, store)   -> what earn answers for everything reached before its goal existed
     TL.achievements.catchUp(ids)        the same for all these games at once, for the library: [{ game: id, goal, tier }]. Only what could be kept, so nothing is told twice
     TL.achievements.lost(id)            { game, was: 'gold' | 'platinum', now: '' | 'gold', left: [the goals to reach for it] } when the box lost its colour
                                         to goals added since, and nobody has been told; else null. The library asks. A reset or a save that is missing is no new content: null
     TL.achievements.told(l)             it is being shown: never again for these goals, on no synced device -> false when that could not be kept (then don't show it)
     TL.achievements.lostWords(ls, title) one note that names all of them, { title, text }. title: id => a game's name.          .and(list), .stop(text) for more such sentences
     TL.achievements.giveUp(id, tiers, to, from)   the question before a game in progress goes to an easier level that ends its chance at these tiers: { title, text, yes, no } for a
                                         setting's `ask` (settings.js), naming only the tiers with something left to earn; null when there is none. to, from: the levels' names.
                                         Instead of a whole tier, the ids of the goals that are lost: where others of that tier can still be had
     TL.achievements.beat(level, x, o)   the same as beatHard for a lower level: a win on that level or any harder one. In words: TL.rivals.orHarder(level)
     TL.achievements.against(x)          a computer plays here: for a goal that two people, or one on both sides, could arrange
     TL.achievements.beatHard(x, o)      true when x.seat won, a computer on the top level (Hard, or master of modules/rivals.js) played, and none of them won too (a shared win beats nobody). o, for a
                                         game that ends or keeps its computers in its own rules: { winners: [seats], hard: [seats] }
     TL.achievements.medal(tier, on)     the medal, as SVG       .css, .cards(list)   the list of goals
     TL.achievements.page(id, o)         a game's achievements as a page over the whole screen, HTML with its own css: the one page for them everywhere (Patrick, January 1, 2027: "tapping on a
                                         game should open that game's achievements full screen"). o: { title: the game's name, back: what the button at the top left says, done: 'Done', a second way out at the right }.
                                         Its buttons are [data-a=ok] and [data-a=done]; it fills what it is put in. --tla-bg, --tla-go: its colours
     TL.achievements.mark(page, ids)     goes to the first of these goals on that page and marks them all ("if you tap on it, it should open up achievements right to that achievement", the same day)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const TIERS = ['gold', 'platinum'], KINDS = TIERS.concat('extra'), NAMES = { gold: 'Gold', platinum: 'Midnight', extra: 'Extra' }, WORDS = { gold: 'gold', platinum: 'Midnight', extra: 'extra' };          // (TIERS: what a box can turn to. Extra ones count for none)
  const PLACEHOLDERS = [
    { id: 'soon-gold', tier: 'gold', title: 'Beat the game', text: 'For beating the game.', soon: true },
    { id: 'soon-platinum', tier: 'platinum', title: 'Extras', text: 'For going beyond beating the game.', soon: true },
  ];
  const LATER = PLACEHOLDERS[1], sets = {}, watches = {};
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function define(id, goals, o) {
    const seen = new Set();
    for (const g of goals) {
      if (!/^[a-z0-9-]+$/.test(g.id || '') || seen.has(g.id)) throw new Error(id + ': achievement id ' + g.id);
      if (!KINDS.includes(g.tier)) throw new Error(id + ' ' + g.id + ': tier is gold or platinum, or extra');
      if (!g.title || !g.text) throw new Error(id + ' ' + g.id + ': a title and a text');
      if (g.of !== undefined && !(g.of > 1 && typeof g.each === 'function' && !g.when && !g.before)) throw new Error(id + ' ' + g.id + ': a collection has of (2 or more) and each, no when or before');
      if (!g.soon && !g.of && typeof (g.when || g.before) !== 'function') throw new Error(id + ' ' + g.id + ': when, or soon: true');          // (or only before)
      seen.add(g.id);
    }
    if (goals.length) for (const tier of TIERS) if (!goals.some(g => g.tier === tier)) throw new Error(id + ': no ' + tier + ' achievement');
    sets[id] = goals; watches[id] = (o && o.watch) || null;
  }
  const goalsOf = id => sets[id] || PLACEHOLDERS, none = id => !goalsOf(id).length;
  const when = (id, name) => +TL.store(id).get(name) || 0;
  // a collection: what is in it so far
  const IN = g => 'medals:in:' + g.id + ':';
  const keysOf = (store, g) => { let was = []; try { was = (g.had && g.had(store)) || []; } catch (e) { /* as if there were none */ } return [...new Set(store.keys(IN(g)).map(k => k.slice(IN(g).length)).concat(was.map(String)))]; };
  const put = (store, g, keys) => { for (const k of [].concat(keys === undefined || keys === null || keys === false ? [] : keys)) { const at = IN(g) + k; if (!store.get(at)) store.set(at, Date.now()); } };
  // the notes of the game on the table
  const watching = id => !!watches[id];
  function watch(id, memo, s, was, x) { try { watches[id](memo, s, was, x); } catch (e) { if (root.console) console.error(id + ' watch', e); } return memo; }          // (notes never stop a game)
  function ladder(levels, o = {}) {
    const last = o.last, ends = (s, x) => !!last && !!last.when && !!last.when(s, x);
    return levels.map(([level, name], i) => {
      const from = o.own ? [level] : levels.slice(i).map(l => l[0]);
      return Object.assign({ id: 'beat-' + level, tier: 'gold', title: 'Beat ' + name, text: `Win level ${i + 1} of the Campaign.`, end: true }, last && i === levels.length - 1 ? { id: last.id, title: last.title || 'Beat ' + name, text: last.text || `Win level ${i + 1} of the Campaign.` } : {}, {
        when: (s, x) => (x.over && !!x.progress && from.some(l => x.progress.beaten.includes(l))) || ends(s, x),
        before: store => from.some(l => ((store.json('campaign') || {}).beaten || []).includes(l)) || (!!last && +store.get('medal:' + last.id) > 0),
      });
    });
  }
  const list = id => goalsOf(id).map(g => Object.assign({ id: g.id, tier: g.tier, title: g.title, text: g.text, soon: !!g.soon, got: when(id, 'medal:' + g.id) }, g.of ? { of: g.of, has: Math.min(g.of, keysOf(TL.store(id), g).length) } : {}));
  const count = (id, tier) => { const l = list(id).filter(g => g.tier === tier); return { got: l.filter(g => g.got).length, all: l.length }; };
  const has = (id, tier) => { const c = count(id, tier); return c.all > 0 && c.got === c.all; };          // (every goal of the tier there is today)
  const tierOf = id => (!has(id, 'gold') ? '' : has(id, 'platinum') ? 'platinum' : 'gold');

  function earn(id, goal, now) {
    const g = goalsOf(id).find(x => x.id === goal), s = TL.store(id); if (!g || g.soon || when(id, 'medal:' + goal)) return null;
    const was = tierOf(id); s.set('medal:' + goal, now || Date.now()); had(id);
    const is = tierOf(id);
    return { goal: Object.assign({ id: g.id, tier: g.tier, title: g.title, text: g.text }, g.end ? { end: true } : {}), tier: is !== was ? is : '' };
  }
  // what was reached before its goal existed
  function before(id, store) {
    const out = [], s = store || TL.store(id);
    for (const g of goalsOf(id)) {
      if (g.soon || !(g.before || g.of) || when(id, 'medal:' + g.id)) continue;
      let hit = false; try { hit = g.of ? keysOf(s, g).length >= g.of : !!g.before(s); } catch (e) { if (root.console) console.error(id + ' ' + g.id, e); }
      if (hit) { const r = earn(id, g.id); if (r) out.push(r); }
    }
    return out;
  }
  // Is it known what this player's other devices have? With saves that sync, only once the server has answered since this page opened: until then nothing old is given or told here, because the other device may have told it
  // already (Patrick, January 1, 2027: "it shouldn't alert me to all the achievements I earned on the other one")
  function settled() { let linked = false; try { linked = !!(JSON.parse(root.localStorage.getItem('tl-sync') || 'null') || {}).code; } catch (e) { /* none */ } return !linked || !!(root.TLSync && root.TLSync.status().heard); }
  const catchUp = ids => (!settled() ? [] : ids).flatMap(id => before(id).filter(r => when(id, 'medal:' + r.goal.id)).map(r => Object.assign({ game: id }, r)));
  // ---- a colour that new content took back (Patrick, December 31, 2026: "you should be notified that new content has been added to the game and that you no longer have gold or whatever") ----
  const hadFor = (id, tier) => { const l = TL.store(id).json('medals:had-' + tier); return Array.isArray(l) ? l : null; };
  const upTo = (goals, tier) => goals.filter(g => g.tier === tier || (tier === 'platinum' && g.tier === 'gold'));          // (a platinum box needs the gold ones too, and none needs an extra one)
  function had(id) {
    const now = tierOf(id); for (const tier of TIERS) if (now === tier || now === 'platinum') {
      const was = hadFor(id, tier) || [], more = upTo(goalsOf(id), tier).map(g => g.id).filter(g => !was.includes(g)); if (more.length) TL.store(id).setJSON('medals:had-' + tier, was.concat(more));
    }
  }
  function lost(id) {
    if (none(id)) return null; had(id);
    const open = upTo(list(id), 'platinum').filter(g => !g.got), mine = TIERS.filter(t => hadFor(id, t)), told1 = g => when(id, 'medals:new:' + g.id) > 0;
    if (!open.length || !mine.length || open.some(g => mine.some(t => hadFor(id, t).includes(g.id)))) return null;          // (one it had is missing: a reset, or the rest of the saves is still to come)
    const was = mine.slice().reverse().find(t => !upTo(open, t).some(told1)) || '', now = tierOf(id);          // (what the box was up to now: a colour that somebody heard was gone is not lost again)
    if (was && was !== now) return { game: id, was, now, left: upTo(open, was).map(g => ({ id: g.id, tier: g.tier, title: g.title, text: g.text })) };
    note(id, mine.flatMap(t => upTo(open, t)).filter(g => !told1(g))); return null;          // (more of it for a box that is waiting already)
  }
  const note = (id, goals) => goals.every(g => TL.store(id).set('medals:new:' + g.id, Date.now()));
  const told = l => note(l.game, l.left);
  const and = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]), stop = t => (/[.!?\u2026]$/.test(t) ? t : t + '.');
  function lostWords(ls, title) {
    const left = ls.flatMap(l => l.left), one = ls[0];
    const todo = ls.length === 1 && left.length < 4 ? 'Still to earn: ' + stop(and(left.map(g => g.title))) : left.length + ' new achievements to earn.';
    if (ls.length === 1) return { title: 'New content in ' + title(one.game), text: 'You no longer have ' + (one.was === 'gold' ? 'gold. ' : one.now ? 'Midnight, so the box is gold again. ' : 'Midnight or gold. ') + todo };
    return { title: 'New content in ' + ls.length + ' games', text: stop('You no longer have ' + TIERS.map(t => [t, ls.filter(l => l.was === t).map(l => title(l.game))]).filter(q => q[1].length).map(([t, l]) => WORDS[t] + ' in ' + and(l)).join(', or ')) + ' ' + todo };
  }
  const or = l => (l.length < 3 ? l.join(' or ') : l.slice(0, -1).join(', ') + ' or ' + l[l.length - 1]);
  function giveUp(id, tiers, to, from) {
    const left = list(id).filter(g => !g.soon && !g.got), open = KINDS.filter(t => left.some(g => g.tier === t && (tiers.includes(t) || tiers.includes(g.id)))); if (!open.length) return null;
    return { title: `Switch to ${to}?`, text: `In this saved game you will no longer be able to earn ${or(open.map(t => WORDS[t]))} achievements, even if you switch back. You keep the ones you have, and a new game gives you another chance.`, yes: 'Switch to ' + to, no: 'Stay on ' + from };
  }
  // a win on a harder level counts for every easier one (Patrick, January 1, 2027), so this asks for that level or above
  function beat(level, x, o = {}) {
    const won = o.winners || x.winners || [], up = TL.rivals.rank(level), them = o.hard || (x.players || []).map((p, i) => (p && p.kind === 'bot' && TL.rivals.rank(p.level) >= up ? i : -1)).filter(i => i >= 0);
    return them.length > 0 && won.includes(x.seat) && !them.some(i => won.includes(i));
  }
  const beatHard = (x, o) => beat('master', x, o), against = x => (x.players || []).some(p => p && p.kind === 'bot');
  function check(id, state, x) {
    const out = [], store = TL.store(id);
    for (const g of goalsOf(id)) {
      if (g.soon || when(id, 'medal:' + g.id)) continue;
      if (g.of) { try { for (const seat of x.seats || []) put(store, g, g.each(state, Object.assign({}, x, { memo: x.memo || {}, seat, won: (x.winners || []).includes(seat) }))); } catch (e) { if (root.console) console.error(id + ' ' + g.id, e); } }
      let hit = false; try { hit = g.of ? !!(x.seats || []).length && keysOf(store, g).length >= g.of : !g.when ? !!(x.seats || []).length && !!g.before(store) : (x.seats || []).some(seat => !!g.when(state, Object.assign({}, x, { memo: x.memo || {}, seat, won: (x.winners || []).includes(seat) }))); } catch (e) { if (root.console) console.error(id + ' ' + g.id, e); }          // (a goal never stops a game)
      if (hit) { const r = earn(id, g.id, x.now); if (r) out.push(r); }
    }
    return out;
  }
  const counts = id => goalsOf(id).some(g => !g.soon && !g.when && !g.of);          // (has goals with only a `before`: app.js)
  const any = id => goalsOf(id).some(g => when(id, 'medal:' + g.id));

  // ---- the two goals over every game ----
  function library(ids) {
    return TIERS.map(tier => {
      const got = ids.filter(id => (tier === 'gold' ? has(id, tier) : tierOf(id) === tier)).length;
      return { tier, title: NAMES[tier] + ' in every game', text: `Get every ${WORDS[tier]} achievement.`, got, all: ids.length, done: ids.length > 0 && got === ids.length };          // (as the games stand now, like the boxes)
    });
  }

  // ---- how they look ----
  let n = 0;
  function medal(tier, on) {
    const g = 'tlm' + (++n), stops = !on ? ['#4c4854', '#35323c', '#2a2730'] : tier === 'gold' ? ['#fff3b8', '#f0bd45', '#c98f1e'] : tier === 'extra' ? ['#d9ffe6', '#45bf83', '#12633f'] : ['#4a4758', '#17161d', '#050507'], rim = !on ? '#5d5866' : tier === 'gold' ? '#17161d' : tier === 'extra' ? '#0c4a2e' : '#f3c64f';
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2=".8" y2="1">${stops.map((c, i) => `<stop offset="${i * .5}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`
      + `<path d="M32 3l7 5 8.5-1 3.5 8 8 3.5-1 8.5 5 7-5 7 1 8.5-8 3.5-3.5 8-8.5-1-7 5-7-5-8.5 1-3.5-8-8-3.5 1-8.5-5-7 5-7-1-8.5 8-3.5 3.5-8 8.5 1z" transform="translate(0 -2)" fill="url(#${g})" stroke="${rim}" stroke-width="2"/>`
      + `<circle cx="32" cy="32" r="18.5" fill="none" stroke="${rim}" stroke-width="2" opacity=".7"/><path d="M32 19l4 8.6 9.4 1.2-6.9 6.5 1.8 9.3L32 40l-8.3 4.6 1.8-9.3-6.9-6.5 9.4-1.2z" fill="${!on ? '#6d6878' : tier === 'platinum' ? '#ffd968' : tier === 'gold' ? '#17161d' : '#fff'}" stroke="${rim}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  }
  const css = `.tla-list { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(min(330px, 100%), 1fr)); }
.tla-tier { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 22px 2px 10px; font-size: 22px; line-height: 1.2; font-weight: 800; } .tla-tier small { display: block; margin-top: 2px; font-size: 16px; font-weight: 600; opacity: .8; } .tla-tier span { font-size: 16px; font-weight: 700; opacity: .75; font-variant-numeric: tabular-nums; }
.tla-goal { display: flex; align-items: center; gap: 14px; box-sizing: border-box; padding: 12px 14px; border-radius: 16px; background: rgba(255,255,255,.06); text-align: left; } .tla-goal > svg { flex: none; width: 50px; height: 50px; } .tla-goal > div { flex: 1; min-width: 0; }
.tla-goal b { display: block; font-size: 18px; line-height: 1.25; } .tla-goal small { display: block; margin-top: 2px; font-size: 16px; line-height: 1.3; opacity: .82; } .tla-goal em { display: block; margin-top: 3px; font-size: 14px; font-style: normal; font-weight: 700; opacity: .7; }
.tla-goal.on.gold { background: linear-gradient(100deg, #d9a032, #f6d47a); box-shadow: inset 0 0 0 2px #17161d, 0 0 0 2px #f0bd45; color: #17161d; } .tla-goal.on.platinum { background: linear-gradient(100deg, #08080b, #25232d); box-shadow: inset 0 0 0 2px #d9ab3c; color: #ffeebd; } .tla-goal.on.extra { background: linear-gradient(100deg, #0f4a33, #1f7a55); color: #fff; } .tla-goal.on small { opacity: 1; }
.tla-goal.new { outline: 3px solid #fff; outline-offset: 2px; animation: tla-new 1.1s ease-in-out 3; } @keyframes tla-new { 50% { box-shadow: 0 0 0 7px rgba(255,255,255,.25), 0 0 44px 12px #ffe08a; } }
.tla-page { position: absolute; inset: 0; box-sizing: border-box; overflow: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; outline: 0; background: var(--tla-bg, #1f1a2a); color: #fff; font: 17px/1.35 -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif; text-align: left; }
.tla-top { position: sticky; z-index: 1; top: 0; background: var(--tla-bg, #1f1a2a); border-bottom: 1px solid rgba(255,255,255,.14); } .tla-top > div, .tla-all { box-sizing: border-box; max-width: 1280px; margin: 0 auto; padding: 10px max(18px, env(safe-area-inset-right)) 10px max(18px, env(safe-area-inset-left)); }
.tla-top > div { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding-top: max(10px, env(safe-area-inset-top)); } .tla-top h2 { flex: 1; min-width: 0; margin: 0; font-size: 26px; line-height: 1.15; } .tla-top h2 small { display: block; font-size: 16px; font-weight: 600; opacity: .75; }
.tla-top button { flex: none; border: 0; background: rgba(255,255,255,.12); color: inherit; font: inherit; font-weight: 700; cursor: pointer; touch-action: manipulation; } .tla-top button.go { background: var(--tla-go, #f5a524); color: #1b130e; } .tla-top button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.tla-all { padding-bottom: max(28px, env(safe-area-inset-bottom)); } .tla-all > :first-child { margin-top: 10px; }
@media (max-width: 560px) { .tla-top .two h2 { order: 3; flex: 1 0 100%; } .tla-top .two { justify-content: space-between; } }
@media (max-height: 480px) { .tla-top h2 { font-size: 22px; } .tla-top h2 small { display: inline; margin-left: 10px; } .tla-top > div { padding-bottom: 6px; padding-top: max(6px, env(safe-area-inset-top)); } }
@media (prefers-reduced-motion: reduce) { .tla-goal.new { animation: none; } }`;
  const REWARD = { gold: 'Reward: gold game box', platinum: 'Reward: Midnight game box', extra: 'No reward' };          // (what a whole tier gives, under its heading: Patrick, January 2, 2027)
  const card = g => `<div class="tla-goal ${g.tier}${g.got ? ' on' : ''}" data-goal="${g.id}">${medal(g.tier, g.got)}<div><b>${esc(g.title)}</b><small>${esc(g.text)}</small>${g.soon ? '<em>Coming later</em>' : g.of && !g.got ? `<em>${g.has} of ${g.of}</em>` : ''}</div></div>`;
<<<<<<< HEAD
  const cards = goals => KINDS.map(tier => { const l = goals.filter(g => g.tier === tier); return !l.length ? '' : `<h3 class="tla-tier"><div>${NAMES[tier]}<small>${REWARD[tier]}</small></div><span>${l.filter(g => g.got).length} / ${l.length}</span></h3><div class="tla-list">${l.map(card).join('')}</div>`; }).join('');
  const page = (id, o = {}) => `<div class="tla-page" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(o.title || id)}, achievements"><style>${css}</style><div class="tla-top"><div${o.done ? ' class="two"' : ''}><button type="button" data-a="ok"><span aria-hidden="true">\u2039 </span>${esc(o.back || 'Back')}</button><h2>${o.inside ? 'Achievements' : `${esc(o.title || id)}<small>Achievements</small>`}</h2>${o.done ? `<button type="button" class="go" data-a="done">${esc(o.done)}</button>` : ''}</div></div><div class="tla-all">${cards(list(id))}</div></div>`;
=======
  const cards = goals => KINDS.map(tier => { const l = goals.filter(g => g.tier === tier); return !l.length ? '' : `<h3 class="tla-tier">${NAMES[tier]}<span>${l.filter(g => g.got).length} / ${l.length}</span></h3><div class="tla-list">${l.map(card).join('')}</div>`; }).join('');
  const page = (id, o = {}) => `<div class="tla-page" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(o.title || id)}, achievements"><style>${TL.button.size}${css}${TL.button.css('.tla-top button')}</style><div class="tla-top"><div${o.done ? ' class="two"' : ''}><button type="button" data-a="ok"><span aria-hidden="true">\u2039 </span>${esc(o.back || 'Back')}</button><h2>${o.inside ? 'Achievements' : `${esc(o.title || id)}<small>Achievements</small>`}</h2>${o.done ? `<button type="button" class="go" data-a="done">${esc(o.done)}</button>` : ''}</div></div><div class="tla-all">${cards(list(id))}</div></div>`;
>>>>>>> origin/main
  function mark(el, ids) {
    const them = [...el.querySelectorAll('.tla-goal')].filter(g => (ids || []).includes(g.dataset.goal)), one = them.find(g => g.dataset.goal === ids[0]) || them[0]; for (const g of them) g.classList.add('new'); if (!one) return;
    const top = (el.querySelector('.tla-top') || {}).offsetHeight || 0; el.scrollTop = Math.max(0, one.offsetTop - top - Math.max(0, (el.clientHeight - top - one.offsetHeight) / 2));          // (in the middle of what is free under the heading)
  }

  TL.achievements = { define, none, list, count, tier: tierOf, has, any, counts, earn, check, before, settled, catchUp, lost, told, lostWords, and, stop, giveUp, beat, beatHard, against, ladder, watching, watch, LATER, library, medal, cards, page, mark, css, TIERS, KINDS, NAMES, WORDS };
})(typeof window !== 'undefined' ? window : globalThis);
