/* =====================================================================
   TL CAMPAIGN: progress kept between sessions: unlocks, levels and ladders, a deck carried from act to act, story
   cards seen, records.  No DOM.  The progress is one plain object, saved through any store with get/set
   (TL.store(gameId) in the page; a plain object in the tests), under the key 'campaign' (or o.key).
     const C = TL.campaign.open(TL.store('my-game'), { levels: 10 })
     C.unlock('forest'); C.unlocked('forest'); C.level(); C.levelUp(); C.carry(['strike#1', 'heal#2']); C.carried()
     C.seen('intro') / C.see('intro'); C.record('best', 42) (keeps the higher, or o.lower); C.data (all of it); C.reset()
     Leaderboards: C.top('level:forest', { diff: 12, me: 30, them: 18 }, { keep: 3, by: ['diff', 'me'] }) keeps the best
     few results under a name, ranked by each key in by (higher first) and then by which came first; it answers the new
     result's place (1, 2, 3) or 0 when it did not make the list. C.tops(name) is the list, best first, each with when (at).
   A game's state can hold the carried things too, so a campaign game in progress saves and undoes like any other.
   Levels (game.campaign = { levels: [{ id, name, blurb, needs: ['id'] }], linear, map }):
     C.beat('forest') / C.beaten('forest'); C.status(camp) -> [{ id, name, blurb, state: 'locked' | 'open' | 'beaten', best }]
     A level is open when every level in its needs is beaten (by default, linear: the one before it), or one of those in `any: ['id', …]`, or it was unlocked.
     C.apply(result) takes what a finished game earned: { beat, unlock: [ids], records: { name: value | [value, { lower }] },
     carry, levelUp, set: { k: v } } and answers what was new, in words, for the end screen.
   A campaign of opponents, one game each (Blockzilla, Flip Wizard, GLADIATORS, Treasures of Time, One More…): the game's data lists them as
     [{ id, name, what (a line about them), level: one of the five of modules/rivals.js ('easy' | 'medium' | 'hard' in a game that has not moved there), who: [names, for more than one rival], … the game's own }]
     ...TL.campaign.ladder(list, s => winners)   in defineGame: its campaign and campaignResult. The game's setup keeps s.camp = TL.campaign.at(list, o.level) (only in a
                                                 campaign game); you are seat 0, and only an outright win beats a level
     TL.campaign.start(L, options)               what starts a game against L: { players, options, level }       TL.campaign.said(name)   'the Curator', inside a sentence
     On the screen: t.openers, t.campaignPage, t.onward (engine/scene.js).
   More for any campaign: before(store) -> [ids beaten before there was a campaign]; during(state) -> { beat } asked after every move, for a game whose own rules
     show the end (isOver: false; Mini Roll & Writes).
   Each person has their own: the store is the playing profile's (engine/profiles.js).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const ALL = typeof location !== 'undefined' && /[?&]unlock\b/.test(location.search);          // (?unlock in the page's address: every level is open, to look at)
  const blank = () => ({ unlocks: [], beaten: [], level: 1, carried: [], seen: [], records: {}, act: 1, extra: {}, tops: {} });
  function memoryStore() { const m = {}; return { get: k => (k in m ? m[k] : null), set: (k, v) => { m[k] = String(v); }, del: k => { delete m[k]; } }; }
  function open(store, o = {}) {
    const key = o.key || 'campaign', st = store || memoryStore();
    let data; try { data = Object.assign(blank(), JSON.parse(st.get(key) || 'null') || {}); } catch (e) { data = blank(); }
    const save = () => st.set(key, JSON.stringify(data));
    const C = {
      get data() { return data; },
      unlock(x) { if (!data.unlocks.includes(x)) { data.unlocks.push(x); save(); return true; } return false; },
      unlocked: x => data.unlocks.includes(x),
      level: () => data.level,
      setLevel(n) { data.level = Math.max(1, Math.min(o.levels || Infinity, n)); save(); return data.level; },
      levelUp() { return C.setLevel(data.level + 1); },
      atTop: () => o.levels !== undefined && data.level >= o.levels,
      act: () => data.act,
      nextAct() { data.act++; save(); return data.act; },
      carry(list) { data.carried = list.slice(); save(); },
      carried: () => data.carried.slice(),
      see(x) { if (!data.seen.includes(x)) { data.seen.push(x); save(); } },
      seen: x => data.seen.includes(x),
      record(name, v, ro = {}) { const cur = data.records[name]; if (cur === undefined || (ro.lower ? v < cur : v > cur)) { data.records[name] = v; save(); return true; } return false; },
      best: name => data.records[name],
      top(name, entry, to = {}) {
        const keep = to.keep || 3, by = to.by || Object.keys(entry).filter(k => typeof entry[k] === 'number');
        const list = (data.tops[name] || []).slice(), at = to.at !== undefined ? to.at : Date.now(), mine = Object.assign({}, entry, { at, n: (data.topN = (data.topN || 0) + 1) });
        list.push(mine);
        list.sort((a, b) => { for (const k of by) { const d = (b[k] || 0) - (a[k] || 0); if (d) return d; } return (a.at - b.at) || (a.n - b.n); });          // (a tie: the one that came first)
        data.tops[name] = list.slice(0, keep); save();
        return data.tops[name].indexOf(mine) + 1;
      },
      tops: name => (data.tops[name] || []).map(x => Object.assign({}, x)),
      set(k, v) { data.extra[k] = v; save(); },
      get: k => data.extra[k],
      reset() { data = blank(); save(); },
      beat(x) { if (!data.beaten.includes(x)) { data.beaten.push(x); save(); return true; } return false; },
      beaten: x => data.beaten.includes(x),
      status(camp = {}) {
        const lv = camp.levels || [];
        return lv.map((l, i) => {
          const one = !l.any || l.any.some(n => data.beaten.includes(n)), needs = l.needs || (l.any || camp.linear === false || i === 0 ? [] : [lv[i - 1].id]);
          const state = data.beaten.includes(l.id) ? 'beaten' : ((one && needs.every(n => data.beaten.includes(n))) || data.unlocks.includes(l.id) || ALL ? 'open' : 'locked');
          return { id: l.id, name: l.name || l.id, blurb: l.blurb || '', state, best: data.records['level:' + l.id], at: l.at };
        });
      },
      apply(r = {}, camp = {}) {
        const news = [], name = id => ((camp.levels || []).find(l => l.id === id) || {}).name || id;
        const was = {}; for (const x of C.status(camp)) was[x.id] = x.state;
        if (r.beat && C.beat(r.beat)) news.push(name(r.beat) + ' beaten');
        for (const u of r.unlock || []) if (C.unlock(u)) news.push('Unlocked: ' + name(u));
        for (const [k, v] of Object.entries(r.records || {})) { const [val, ro] = Array.isArray(v) ? v : [v, {}]; if (C.record(k, val, ro)) news.push('New record' + (k.startsWith('level:') ? '' : ' for ' + k) + ': ' + val); }
        for (const [k, v] of Object.entries(r.tops || {})) { const place = C.top(k, v.entry || v, v.o || {}); if (place) news.push((place === 1 ? 'Your best yet' : 'Your top three: number ' + place) + (k.startsWith('level:') ? ' on ' + name(k.slice(6)) : ' for ' + k)); }
        if (r.carry) C.carry(r.carry);
        if (r.levelUp) C.levelUp();
        for (const [k, v] of Object.entries(r.set || {})) C.set(k, v);
        for (const x of C.status(camp)) if (was[x.id] === 'locked' && x.state === 'open' && !(r.unlock || []).includes(x.id)) news.push('Now open: ' + x.name);
        return news;
      },
    };
    return C;
  }
  const at = (list, id) => { const k = list.findIndex(l => l.id === id); return k < 0 ? undefined : k; }, said = name => name.replace(/^The /, 'the ');
  const ladder = (list, winners) => ({
    campaign: { title: 'Campaign', linear: true, levels: list.map(l => Object.assign({ id: l.id, name: l.name, blurb: l.what }, l.story ? { story: l.story } : {})) },
    campaignResult: s => { const W = s.camp === undefined ? [] : winners(s); return W.length === 1 && W[0] === 0 ? { beat: list[s.camp].id } : {}; },
  });
  const start = (L, options) => ({ players: [{ kind: 'human', name: 'You' }].concat((L.who || [L.name]).map(name => ({ kind: 'bot', level: L.level, name }))), options: options || {}, level: L.id });
  TL.campaign = { open, memoryStore, at, said, ladder, start };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.campaign;
})(typeof window !== 'undefined' ? window : globalThis);
