/* =====================================================================
   TL MOTION: show what just happened on a screen that redraws itself (SPEC 3.5). A look that rebuilds its screen
   (innerHTML, as the original screens do) loses the pieces it had, so nothing moves: a card a computer player drew is simply
   there. Motion keeps the eye on it:
     const before = TL.motion.snap(root);          just before the screen draws: where each keyed piece is
     ...the screen draws...
     TL.motion.play(root, before, opts);           just after: each piece glides from where it was; a new one flies
                                                   in from where it came from (its deck, a market) and lands with a glow
   A piece is any element with data-key (or opts.sel). opts:
     from(el)  the element a new piece comes from (or null: it fades in where it is)
     ms        how long a glide takes (default 380); a flight takes 1.4 times that
     mark      a class put on a piece that arrived, for the game's own highlight (default 'tl-moved'); markMoved: on
               pieces that only glided too
     only(el)  which pieces may move at all (default: every keyed piece)
     above     their z-index while they glide
   A piece in a part that is turned round or drawn smaller (a seat across the table) glides from where it was all the same: TL.motion.lies(el, scope) -> { turn (degrees), size }.
   play() returns a promise that settles when the motion is done (at once with no Web Animations, or with reduced motion,
   where pieces only get their mark). Nothing here touches the game's state, and taps go through while pieces move.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const SEL = '[data-key]';
  const rectOf = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const reduced = () => { try { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };
  // how the part a piece lies in is turned and scaled, all the way up to scope
  function lies(el, scope) {
    let a = 1, b = 0, c = 0, d = 1;
    for (let e = el.parentElement; e && e !== scope; e = e.parentElement) {
      const m = /^matrix\(([^)]*)\)/.exec(root.getComputedStyle(e).transform || ''); if (!m) continue;
      const [A, B, C, D] = m[1].split(',').map(Number); [a, b, c, d] = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d];
    }
    return { a, b, c, d, turn: Math.round(Math.atan2(b, a) * 180 / Math.PI), size: Math.hypot(a, b) || 1 };
  }
  // where every keyed piece is now
  function snap(scope, sel) {
    const out = new Map(); if (!scope || !scope.querySelectorAll) return out;
    scope.querySelectorAll(sel || SEL).forEach(el => { const k = el.dataset.key; if (k && !out.has(k)) out.set(k, rectOf(el)); });
    return out;
  }
  const CSS = '.tl-moved{animation:tl-moved-glow 1.1s ease-out 1;}@keyframes tl-moved-glow{0%{filter:brightness(1.45) drop-shadow(0 0 10px rgba(255,236,160,.95));}100%{filter:none;}}';
  function style(doc) { if (!doc || doc.getElementById('tl-motion-css')) return; const s = doc.createElement('style'); s.id = 'tl-motion-css'; s.textContent = CSS; (doc.head || doc.documentElement).appendChild(s); }
  // what changed since snap(): glide the pieces that moved, fly in the new ones
  function play(scope, before, o) {
    o = o || {}; if (!scope || !scope.querySelectorAll || !before) return Promise.resolve([]);
    style(scope.ownerDocument);
    const ms = o.ms || 380, mark = o.mark === undefined ? 'tl-moved' : o.mark, calm = reduced(), runs = [], moved = [];
    scope.querySelectorAll(o.sel || SEL).forEach(el => {
      const k = el.dataset.key; if (!k || (o.only && !o.only(el))) return;
      const now = rectOf(el); let from = before.get(k), fly = false;
      if (!from) {
        const src = o.from ? o.from(el) : null; if (src === undefined) return;
        if (src) { from = src.getBoundingClientRect ? rectOf(src) : src; fly = true; }
      }
      if (from && Math.abs(from.x - now.x) < 2 && Math.abs(from.y - now.y) < 2 && Math.abs(from.w - now.w) < 2) return;          // (it did not move)
      moved.push(el); if (mark && (fly || !before.has(k) || o.markMoved)) { el.classList.remove(mark); void el.offsetWidth; el.classList.add(mark); }
      if (calm || !el.animate) return;
      let frames;
      if (from) {
        const m = el.ownerSVGElement && el.getScreenCTM ? el.getScreenCTM() : null, k = m && m.a ? m.a : 1;          // (inside a drawing: in its own units)
        let dx = (from.x + from.w / 2 - (now.x + now.w / 2)) / k, dy = (from.y + from.h / 2 - (now.y + now.h / 2)) / k;
        if (!m) { const l = lies(el, scope), n = l.a * l.d - l.b * l.c || 1; [dx, dy] = [(l.d * dx - l.c * dy) / n, (l.a * dy - l.b * dx) / n]; }
        const sc = now.w ? Math.max(.2, Math.min(4, from.w / now.w)) : 1;
        frames = [{ transform: `translate(${dx}px, ${dy}px) scale(${sc})`, opacity: fly ? .6 : 1 }, { transform: 'none', opacity: 1 }];
        if (o.above) for (const f of frames) f.zIndex = o.above;
      } else frames = [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }];
      try { const a = el.animate(frames, { duration: fly ? ms * 1.4 : ms, easing: o.easing || 'cubic-bezier(.2,.8,.25,1)' }); runs.push(a.finished ? a.finished.catch(() => {}) : Promise.resolve()); } catch (e) { /* old browser: no motion */ }
    });
    return Promise.all(runs).then(() => moved);
  }
  TL.motion = { snap, play, lies };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.motion;
})(typeof window !== 'undefined' ? window : globalThis);
