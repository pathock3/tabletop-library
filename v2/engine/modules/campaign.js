/* =====================================================================
   TL CAMPAIGN: progress kept between sessions: unlocks, levels and ladders, a deck carried from act to act, story
   cards seen, records.  No DOM.  The progress is one plain object, saved through any store with get/set
   (TL.store(gameId) in the page; a plain object in the tests), under the key 'campaign' (or o.key).
     const C = TL.campaign.open(TL.store('my-game'), { levels: 10 })
     C.unlock('forest'); C.unlocked('forest'); C.level(); C.levelUp(); C.carry(['strike#1', 'heal#2']); C.carried()
     C.seen('intro') / C.see('intro'); C.record('best', 42) (keeps the higher, or o.lower); C.data (all of it); C.reset()
   A game's state can hold the carried things too, so a campaign game in progress saves and undoes like any other.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const blank = () => ({ unlocks: [], level: 1, carried: [], seen: [], records: {}, act: 1, extra: {} });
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
      set(k, v) { data.extra[k] = v; save(); },
      get: k => data.extra[k],
      reset() { data = blank(); save(); },
    };
    return C;
  }
  TL.campaign = { open, memoryStore };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.campaign;
})(typeof window !== 'undefined' ? window : globalThis);
