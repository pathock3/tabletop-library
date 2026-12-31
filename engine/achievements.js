/* =====================================================================
   TL ACHIEVEMENTS: a game's goals, which of them this profile has reached, and what its box looks like for it. No page in it
   (medals.js shows them in a game, offline/achievements-shelf.js in the library, box.js draws the box).

   Two tiers (Patrick, December 31, 2026): gold is "beating the main game", platinum is "additional challenges for people who
   want to keep playing beyond beating the main game". No bronze or silver, no set number of them, and each can be reached alone.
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
     soon   cannot be reached yet: listed, never asked

   Kept (store.js; per profile, synced): one entry for each, medal:<id> = when, so two devices never undo each other's. It is never taken away.
   A box's colour is not kept but worked out from the goals as they stand now: a game that gets another gold one loses its gold box until that is
   earned too, "Obviously, same for platinum" (Patrick, December 31, 2026). So a goal that is dropped holds nothing up, and no device can bring an old
   colour back. (medals:gold and medals:platinum, which an earlier version kept, are never read.)
     TL.achievements.list(id)            [{ id, tier, title, text, soon, got: when or 0 }]
     TL.achievements.none(id)            true for a game that has none
     TL.achievements.tier(id)            the look of its box now: '' | 'gold' | 'platinum' (platinum: gold and platinum both complete)
     TL.achievements.count(id, tier)     { got, all }
     TL.achievements.earn(id, goal)      -> { goal, tier: the box's new look, or '' when it stays } or null (it had it already)
     TL.achievements.check(id, state, x) -> [what earn answers, …] for everything reached just now
     TL.achievements.library(ids)        the two goals over all games: [{ tier, title, text, got: games that have it now, all, done }]
     TL.achievements.before(id, store)   -> what earn answers for everything reached before its goal existed
     TL.achievements.catchUp(ids)        the same for all these games at once, for the library: [{ game: id, goal, tier }]. Only what could be kept, so nothing is told twice
     TL.achievements.beatHard(x, o)      true when x.seat won, a Hard computer played, and no Hard computer won too (a shared win beats nobody). o, for a
                                         game that ends or keeps its computers in its own rules: { winners: [seats], hard: [seats] }
     TL.achievements.medal(tier, on)     the medal, as SVG       .css, .cards(list)   the list of goals, the same in a game and in the library
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const TIERS = ['gold', 'platinum'], NAMES = { gold: 'Gold', platinum: 'Platinum' };
  const PLACEHOLDERS = [
    { id: 'soon-gold', tier: 'gold', title: 'Beat the game', text: 'For beating the game.', soon: true },
    { id: 'soon-platinum', tier: 'platinum', title: 'Extras', text: 'For going beyond beating the game.', soon: true },
  ];
  const LATER = PLACEHOLDERS[1], sets = {};
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function define(id, goals) {
    const seen = new Set();
    for (const g of goals) {
      if (!/^[a-z0-9-]+$/.test(g.id || '') || seen.has(g.id)) throw new Error(id + ': achievement id ' + g.id);
      if (!TIERS.includes(g.tier)) throw new Error(id + ' ' + g.id + ': tier is gold or platinum');
      if (!g.title || !g.text) throw new Error(id + ' ' + g.id + ': a title and a text');
      if (!g.soon && typeof g.when !== 'function') throw new Error(id + ' ' + g.id + ': when, or soon: true');
      seen.add(g.id);
    }
    if (goals.length) for (const tier of TIERS) if (!goals.some(g => g.tier === tier)) throw new Error(id + ': no ' + tier + ' achievement');
    sets[id] = goals;
  }
  const goalsOf = id => sets[id] || PLACEHOLDERS, none = id => !goalsOf(id).length;
  const when = (id, name) => +TL.store(id).get(name) || 0;
  const list = id => goalsOf(id).map(g => ({ id: g.id, tier: g.tier, title: g.title, text: g.text, soon: !!g.soon, got: when(id, 'medal:' + g.id) }));
  const count = (id, tier) => { const l = list(id).filter(g => g.tier === tier); return { got: l.filter(g => g.got).length, all: l.length }; };
  const has = (id, tier) => { const c = count(id, tier); return c.all > 0 && c.got === c.all; };          // (every goal of the tier there is today)
  const tierOf = id => (!has(id, 'gold') ? '' : has(id, 'platinum') ? 'platinum' : 'gold');

  function earn(id, goal, now) {
    const g = goalsOf(id).find(x => x.id === goal), s = TL.store(id); if (!g || g.soon || when(id, 'medal:' + goal)) return null;
    const was = tierOf(id); s.set('medal:' + goal, now || Date.now());
    const is = tierOf(id);
    return { goal: Object.assign({ id: g.id, tier: g.tier, title: g.title, text: g.text }, g.end ? { end: true } : {}), tier: is !== was ? is : '' };
  }
  // what was reached before its goal existed
  function before(id, store) {
    const out = [], s = store || TL.store(id);
    for (const g of goalsOf(id)) {
      if (g.soon || !g.before || when(id, 'medal:' + g.id)) continue;
      let hit = false; try { hit = !!g.before(s); } catch (e) { if (root.console) console.error(id + ' ' + g.id, e); }
      if (hit) { const r = earn(id, g.id); if (r) out.push(r); }
    }
    return out;
  }
  const catchUp = ids => ids.flatMap(id => before(id).filter(r => when(id, 'medal:' + r.goal.id)).map(r => Object.assign({ game: id }, r)));
  function beatHard(x, o = {}) {
    const won = o.winners || x.winners || [], hard = o.hard || (x.players || []).map((p, i) => (p && p.kind === 'bot' && p.level === 'hard' ? i : -1)).filter(i => i >= 0);
    return hard.length > 0 && won.includes(x.seat) && !hard.some(i => won.includes(i));
  }
  function check(id, state, x) {
    const out = [];
    for (const g of goalsOf(id)) {
      if (g.soon || when(id, 'medal:' + g.id)) continue;
      let hit = false; try { hit = (x.seats || []).some(seat => !!g.when(state, Object.assign({}, x, { seat, won: (x.winners || []).includes(seat) }))); } catch (e) { if (root.console) console.error(id + ' ' + g.id, e); }          // (a goal never stops a game)
      if (hit) { const r = earn(id, g.id, x.now); if (r) out.push(r); }
    }
    return out;
  }
  const any = id => goalsOf(id).some(g => when(id, 'medal:' + g.id));

  // ---- the two goals over every game ----
  function library(ids) {
    return TIERS.map(tier => {
      const got = ids.filter(id => (tier === 'gold' ? has(id, tier) : tierOf(id) === tier)).length;
      return { tier, title: NAMES[tier] + ' in every game', text: tier === 'gold' ? 'Get every gold achievement.' : 'Get every platinum achievement.', got, all: ids.length, done: ids.length > 0 && got === ids.length };          // (as the games stand now, like the boxes)
    });
  }

  // ---- how they look ----
  let n = 0;
  function medal(tier, on) {
    const g = 'tlm' + (++n), stops = !on ? ['#4c4854', '#35323c', '#2a2730'] : tier === 'gold' ? ['#fff4bd', '#e2a92f', '#93600f'] : ['#ffffff', '#bfe6fb', '#a996d8'], rim = !on ? '#5d5866' : tier === 'gold' ? '#7c4f08' : '#66769a';
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2=".8" y2="1">${stops.map((c, i) => `<stop offset="${i * .5}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`
      + `<path d="M32 3l7 5 8.5-1 3.5 8 8 3.5-1 8.5 5 7-5 7 1 8.5-8 3.5-3.5 8-8.5-1-7 5-7-5-8.5 1-3.5-8-8-3.5 1-8.5-5-7 5-7-1-8.5 8-3.5 3.5-8 8.5 1z" transform="translate(0 -2)" fill="url(#${g})" stroke="${rim}" stroke-width="2"/>`
      + `<circle cx="32" cy="32" r="18.5" fill="none" stroke="${rim}" stroke-width="2" opacity=".7"/><path d="M32 19l4 8.6 9.4 1.2-6.9 6.5 1.8 9.3L32 40l-8.3 4.6 1.8-9.3-6.9-6.5 9.4-1.2z" fill="${on ? '#fff' : '#6d6878'}" stroke="${rim}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  }
  const css = `.tla-tier { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 18px 2px 8px; font-size: 20px; font-weight: 800; } .tla-tier span { font-size: 16px; font-weight: 700; opacity: .75; font-variant-numeric: tabular-nums; }
.tla-goal { display: flex; align-items: center; gap: 14px; margin: 0 0 8px; padding: 12px 14px; border-radius: 16px; background: rgba(255,255,255,.06); text-align: left; } .tla-goal > svg { flex: none; width: 50px; height: 50px; } .tla-goal > div { flex: 1; min-width: 0; }
.tla-goal b { display: block; font-size: 18px; line-height: 1.25; } .tla-goal small { display: block; margin-top: 2px; font-size: 16px; line-height: 1.3; opacity: .82; } .tla-goal em { display: block; margin-top: 3px; font-size: 14px; font-style: normal; font-weight: 700; opacity: .7; }
.tla-goal.on.gold { background: linear-gradient(100deg, #6b4707, #a87314); color: #fff8e0; } .tla-goal.on.platinum { background: linear-gradient(100deg, #46557a, #6f6ba6); color: #fff; } .tla-goal.on small { opacity: 1; }`;
  const card = g => `<div class="tla-goal ${g.tier}${g.got ? ' on' : ''}">${medal(g.tier, g.got)}<div><b>${esc(g.title)}</b><small>${esc(g.text)}</small>${g.soon ? '<em>Coming later</em>' : ''}</div></div>`;
  const cards = goals => TIERS.map(tier => { const l = goals.filter(g => g.tier === tier); return !l.length ? '' : `<h3 class="tla-tier">${NAMES[tier]}<span>${l.filter(g => g.got).length} / ${l.length}</span></h3>${l.map(card).join('')}`; }).join('');

  TL.achievements = { define, none, list, count, tier: tierOf, has, any, earn, check, before, catchUp, beatHard, LATER, library, medal, cards, css, TIERS, NAMES };
})(typeof window !== 'undefined' ? window : globalThis);
