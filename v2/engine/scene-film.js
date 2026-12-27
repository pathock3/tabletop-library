/* =====================================================================
   TL SCENE, FILMS (SPEC 3.5; how to: spec/table-layouts.md): a short film above the table: two halves that fly together and up to their
   player, a chest that opens. Its actors are parts like any other, put where the table's own parts stand and moved by keyframes. While it
   plays, a touch anywhere takes it to its end.

     t.film(name, { make(at) -> [actor, …], ms, value, settle, moments, lets, told, landed(t), then(t) })       false when nothing may move (then nothing is shown and nothing of it is called)
       make: asked once the table is drawn as it now is. at(key) -> { x, y, w, h }: the middle and the size of the part or piece with that key, or null
         (t.at outside a film); null instead of actors: no film after all, straight to its end
       actor: { look, kids, x, y, w, h, style, moves }       something that is there for the film: its middle, its size (h: as w), what is in it
              { on: key, moves }                             a part of the table itself, moved for a moment
         moves: [{ keys: [keyframe, …], ms, delay, ease: 'in' | 'out' | 'inout' | 'pop', of: '.look', back: true }]       of: something inside the actor; back: as it was, afterwards; late: nothing of it shows before its delay is over
       ms: how long until its actors go. landed(t): called then. settle: how long the table is left as it is after that. then(t): what follows (the turn ends, say)
       moments: [[ms, t => …], …]      what happens on the table itself meanwhile (a card is hit); a touch that ends the film brings those that are left, in their order
       lets: true: a part that can be touched still answers a touch. told: true: it tells what happened, so it is played with reduced motion too (nothing moves then, its moments come in time)
       high: true: above the pop-ups too (one that opens while the film plays)
     t.into(small, big, { ms, delay, ease })  -> { frame, page }      going into a screen: the moves for a thing with a little screen in it (small: { x, y, w, h }, its middle and size; the thing is an
                    actor with just that place and size, the rest of it sticks out) and for the part that is on that screen (big: where that part really stands). They grow as one, until the part is itself
     t.film(null)   the film is over, and nothing more of it is called
     t.filming      { name, value, settling } while it plays, else null: so the table can leave out what the film is showing
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, EASE = { in: 'cubic-bezier(.55,0,.9,.5)', out: 'cubic-bezier(.15,.7,.3,1)', inout: 'cubic-bezier(.45,0,.2,1)', pop: 'cubic-bezier(.2,1.5,.4,1)' };
  // R: the table's root; find(key): its element; draw(parts): what they look like; speed: 1 as written, .5 twice as fast. stop() takes everything away
  function play(R, actors, { find, draw, css, speed, high }) {
    const doc = R.ownerDocument, layer = doc.createElement('div'), runs = []; layer.className = 't-film' + (high ? ' high' : ''); layer.dataset.fx = '1'; layer.setAttribute('aria-hidden', 'true');
    const px = n => n.toFixed(1) + 'px', todo = [];
    for (const a of actors) {
      let e;
      if (a.on !== undefined) e = find(a.on);
      else { const h = a.h || a.w; e = doc.createElement('div'); e.className = a.look || ''; e.style.cssText = css(Object.assign({ position: 'absolute', left: px(a.x - a.w / 2), top: px(a.y - h / 2), width: px(a.w), height: px(h) }, a.style)); e.innerHTML = draw(a.kids); layer.appendChild(e); }
      if (e) todo.push([e, a]);
    }
    R.appendChild(layer);
    for (const [e, a] of todo) for (const m of a.moves || []) for (const x of m.of ? e.querySelectorAll(m.of) : [e]) if (x.animate) runs.push(x.animate(m.keys, { duration: m.ms * speed, delay: (m.delay || 0) * speed, easing: EASE[m.ease] || m.ease || 'linear', fill: m.back ? 'none' : m.late ? 'forwards' : 'both' }));
    // stop() takes the film away, and says how it left the table's own parts: Map(element -> style), only what it changed for good
    return { stop() {
      const left = new Map(), SHOWS = ['transform', 'opacity', 'filter', 'translate', 'rotate', 'scale'];
      for (const r of runs) { try { r.finish(); } catch (e) { /* it never began */ } }
      for (const [e, a] of todo) if (a.on !== undefined && root.getComputedStyle && e.isConnected) { const s = root.getComputedStyle(e), q = {}; for (const k of SHOWS) if (s[k] && s[k] !== 'none' && !(k === 'opacity' && s[k] === '1')) q[k] = s[k]; if (Object.keys(q).length) left.set(e, q); }
      for (const r of runs) { try { r.cancel(); } catch (e) { /* it is over */ } } layer.remove(); return left;
    } };
  }
  function into(small, big, o) {
    const x = Object.assign({ ms: 600, delay: 0, ease: 'inout' }, o), dx = big.x - small.x, dy = big.y - small.y, go = (a, b) => ({ ms: x.ms, delay: x.delay, ease: x.ease, keys: [{ transform: a }, { transform: b }] });
    return { frame: go('translate(0px,0px) scale(1,1)', `translate(${dx}px,${dy}px) scale(${big.w / small.w},${big.h / small.h})`), page: go(`translate(${-dx}px,${-dy}px) scale(${small.w / big.w},${small.h / big.h})`, 'translate(0px,0px) scale(1,1)') };
  }
  S.film = { play, into, css: `
.t-film { position: absolute; inset: 0; z-index: 20; pointer-events: none; overflow: hidden; } .t-film.high { z-index: 90; } .t-film > * { position: absolute; will-change: transform, opacity; }
` };
})(typeof window !== 'undefined' ? window : globalThis);
