/* =====================================================================
   TL TRACK: markers on numbered tracks and paths: score tracks, health, race courses with checkpoints and laps.  No DOM.
     TL.track.create(s, 'health', { min: 0, max: 10, start: 10 })      a capped track (each seat starts at start)
     TL.track.create(s, 'course', { length: 30, laps: 3, checkpoints: [10, 20], legs: [10, 20, 30] })
     TL.track.move(s, 'course', 0, 4)     returns what happened: { from, to, passed: [checkpoints], lap, finished, leg }
     TL.track.set / get / leaders(s, name) / order(s, name)  (furthest first; ties keep seat order)
   s.tracks[name] = { def, at: { who: position }, laps: { who: n }, done: [who in finishing order] }.  who: a seat or a name.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw TL.illegal(msg); };
  const TR = s => s.tracks || (s.tracks = {});
  function create(s, name, def = {}) { TR(s)[name] = { def: Object.assign({ min: 0, start: def.min || 0 }, def), at: {}, laps: {}, done: [] }; return TR(s)[name]; }
  const t = (s, name) => TR(s)[name] || no('there is no track ' + name);
  const get = (s, name, who) => { const T = t(s, name); return who in T.at ? T.at[who] : T.def.start; };
  function set(s, name, who, v) { const T = t(s, name), d = T.def; let x = v; if (d.max !== undefined) x = Math.min(d.max, x); if (d.min !== undefined) x = Math.max(d.min, x); T.at[who] = x; return x; }
  function move(s, name, who, steps) {
    const T = t(s, name), d = T.def, from = get(s, name, who);
    if (T.done.includes(who)) return { from, to: from, passed: [], finished: true, lap: T.laps[who] || 0 };
    const ev = { from, passed: [], lap: T.laps[who] || 0, finished: false };
    if (d.length !== undefined) {
      let to = from + steps;
      for (const c of d.checkpoints || []) { const lo = Math.min(from, to), hi = Math.max(from, to); if (c > lo && c <= hi) ev.passed.push(c); }
      if (to >= d.length) {
        const laps = d.laps || 1; ev.lap = (T.laps[who] || 0) + 1;
        if (ev.lap >= laps) { to = d.length; ev.finished = true; T.done.push(who); } else to -= d.length;
        T.laps[who] = Math.min(ev.lap, laps);
      }
      to = Math.max(d.min || 0, to); T.at[who] = to; ev.to = to;
      if (d.legs) ev.leg = d.legs.findIndex(e => to <= e);
      return ev;
    }
    ev.to = set(s, name, who, from + steps); ev.capped = ev.to !== from + steps; return ev;
  }
  function order(s, name, whos) { const T = t(s, name); const list = whos || Object.keys(T.at).map(k => (isNaN(k) ? k : Number(k)));
    const score = w => { const i = T.done.indexOf(w); return i >= 0 ? 1e9 - i : (T.laps[w] || 0) * 1e6 + get(s, name, w); };
    return list.slice().sort((a, b) => score(b) - score(a)); }
  const leaders = (s, name, whos) => { const o = order(s, name, whos); return o.filter(w => get(s, name, w) === get(s, name, o[0]) && (t(s, name).laps[w] || 0) === (t(s, name).laps[o[0]] || 0)); };
  const finished = (s, name, who) => t(s, name).done.includes(who);

  TL.track = { create, get, set, move, order, leaders, finished };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.track;
})(typeof window !== 'undefined' ? window : globalThis);
