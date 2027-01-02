/* =====================================================================
   TL SCENE, FILMS (SPEC 3.5; how to: spec/table-layouts.md): a short film above the table: two halves that fly together and up to their
   player, a chest that opens. Its actors are parts like any other, put where the table's own parts stand and moved by keyframes. While it
   plays, a touch anywhere makes it go faster, and another one takes it to its end (spec/taps.md).

     t.film(name, { make(at) -> [actor, …], ms, value, settle, moments, lets, told, landed(t), then(t) })       false when nothing may move (then nothing is shown and nothing of it is called)
       make: asked once the table is drawn as it now is. at(key) -> { x, y, w, h }: the middle and the size of the part or piece with that key, or null
         (t.at outside a film); null instead of actors: no film after all, straight to its end
       actor: { look, kids, x, y, w, h, style, moves }       something that is there for the film: its middle, its size (h: as w), what is in it
              { on: key, moves }                             a part of the table itself, moved for a moment
         moves: [{ keys: [keyframe, …], ms, delay, ease: 'in' | 'out' | 'inout' | 'pop', of: '.look', back: true }]       of: something inside the actor; back: as it was, afterwards; late: nothing of it shows before its delay is over
                { to: key, ms, delay, ease }      instead of keys, for a part of the table: it flies onto that other part, as wide as it, from wherever it is now (also halfway on its way in)
       ms: how long until its actors go. landed(t): called then. settle: how long the table is left as it is after that. then(t): what follows (the turn ends, say)
       moments: [[ms, t => …], …]      what happens on the table itself meanwhile (a card is hit); a touch that ends the film brings those that are left, in their order. One that returns false (a sound) changes nothing on the table, which is not drawn again then
       lets: true: a part that can be touched still answers a touch. told: true: it tells what happened, so it is played with reduced motion too (nothing moves then, its moments come in time)
       high: true: above the pop-ups too (one that opens while the film plays)
     t.into(small, big, { ms, delay, ease })  -> { frame, page }      going into a screen: the moves for a thing with a little screen in it (small: { x, y, w, h }, its middle and size; the thing is an
                    actor with just that place and size, the rest of it sticks out) and for the part that is on that screen (big: where that part really stands). They grow as one, until the part is itself
     t.film('hall', t.doors({ on, look, kids, out: true, landed }))       going through a double door into a room, the part with the key `on` (it fills the table), or (out) back out of it and the doors shut.
                    look: the door's own (its colours: --wall, --far (the wall beyond the screen), --door, --trim), kids: what is above the doorway (a sign)
     t.from(rect, { ms, ease })       the `enter` of a part that comes from where something else was ({ x, y, w }, as t.at gives it): it starts there, at that size, and goes to its own place as one piece
                    (a picture left alone by a film, then in its place on the next screen: Pokémon Roll!'s trainers). null when there is no such place
     t.steps(name, { show(t, i) -> a film's description, or null when there are no more steps, over(t) })       a story told in steps, such as what a round did: each step is a film (with reduced
                    motion everything is there at once), and the player's touch goes from one to the next. A touch while it plays does not wait for its end, and a step that has played to its end stays on
                    the table until a touch. What can be touched itself (a menu button) still answers. over: after the last touch. t.step: { name, i, waits } meanwhile, else null; t.steps(null) stops it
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
    const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
    // (where it lies without what moves it now: a move or a size, never a turn)
    const onto = (e, key) => { const to = find(key); if (!to) return null; const now = root.getComputedStyle(e).transform || 'none', q = (/^matrix\((.+)\)$/.exec(now) || [0, '1,0,0,1,0,0'])[1].split(',').map(Number), [x, y, w] = mid(e), [X, Y, W] = mid(to); return [{ transform: now }, { transform: `translate(${X - x + q[4]}px,${Y - y + q[5]}px) scale(${W / (w / (q[0] || 1) || W)})` }]; };
    const ways = new Map(); for (const [e, a] of todo) for (const m of a.moves || []) if (m.to !== undefined) ways.set(m, onto(e, m.to) || [{ opacity: 1 }, { opacity: 0 }]);          // (all looked up before anything moves)
    for (const [e, a] of todo) for (const m of a.moves || []) for (const x of m.of ? e.querySelectorAll(m.of) : [e]) if (x.animate) runs.push(x.animate(ways.get(m) || m.keys, { duration: m.ms * speed, delay: (m.delay || 0) * speed, easing: EASE[m.ease] || m.ease || 'linear', fill: m.back ? 'none' : m.late ? 'forwards' : 'both' }));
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
  // (a shadow its place gives it comes on the way)
  const from = (q, o) => (q ? Object.assign({ ms: 700, ease: EASE.inout, keys: (at, me) => [{ transform: `translate(${q.x - me.x}px,${q.y - me.y}px) scale(${q.w / (me.w || q.w)})`, filter: 'none' }, { transform: 'none' }] }, o) : null);
  function doors(t, x) {
    const box = (look, kids) => ({ is: 'box', look, kids }), W = t.W, H = t.H, w = Math.min(W * .74, H * .5), leaf = side => box('t-leaf ' + side, [box('t-panel'), box('t-panel'), box('t-knob')]);
    const swing = (side, k) => ({ of: '.t-leaf.' + side, ms: x.out ? 260 : 520, delay: x.out ? 130 : 520, ease: 'inout', keys: x.out ? [{ transform: `rotateY(${k}deg)` }, { transform: 'none' }] : [{ transform: 'none' }, { transform: `rotateY(${k}deg)` }] });
    const face = x.out ? { ms: 640, keys: [{ transform: 'scale(2.8)', opacity: 0 }, { transform: 'scale(1.5)', opacity: 1, offset: .25 }, { transform: 'scale(1)', opacity: 1, offset: .7 }, { transform: 'scale(.8)', opacity: 0 }] }
      : { ms: 1500, keys: [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(.68)', opacity: 1, offset: .12 }, { transform: 'scale(1)', opacity: 1, offset: .4, easing: 'ease-in' }, { transform: 'scale(1.5)', opacity: 1, offset: .8 }, { transform: 'scale(2.8)', opacity: 0 }] };
    const room = x.out ? { ms: 240, ease: 'in', keys: [{ transform: 'none', opacity: 1 }, { transform: 'scale(.72)', opacity: 0 }] } : { ms: 620, delay: 880, ease: 'out', keys: [{ transform: 'scale(.72)', opacity: 0 }, { transform: 'scale(.82)', opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }] };
    return { ms: x.out ? 640 : 1500, high: true, landed: x.landed, make: () => [{ on: x.on, moves: [room] }, { look: 't-doors ' + (x.look || ''), x: W / 2, y: H / 2, w: W, h: H, style: { '--dw': w + 'px' }, kids: [box('t-doorway', [box('t-doorlight'), leaf('l'), leaf('r')]), box('t-lintel', x.kids)], moves: [face, swing('l', -104), swing('r', 104)] }] };
  }
  S.film = { play, into, from, doors, css: `
.t-doors { background: var(--wall, #2a2140); box-shadow: 0 0 0 100vmax var(--far, #2a2140); } .t-doorway { position: absolute; left: calc(50% - var(--dw) / 2); bottom: 9%; width: var(--dw); height: calc(var(--dw) * 1.32); perspective: calc(var(--dw) * 2.4); box-shadow: 0 0 0 calc(var(--dw) * .035) var(--trim, #e8c14a), 0 0 0 calc(var(--dw) * .06) #0006, 0 calc(var(--dw) * .1) calc(var(--dw) * .2) #000a; }
.t-doorlight { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 60%, #fff8dc, #ffd97a 60%, #b9771f); } .t-leaf { position: absolute; top: 0; bottom: 0; width: 50%; display: grid; grid-template-rows: 1fr 1.5fr; gap: calc(var(--dw) * .05); padding: calc(var(--dw) * .055); background: var(--door, #6b3a1d); box-shadow: inset 0 0 0 calc(var(--dw) * .008) #0007; } .t-leaf.l { left: 0; transform-origin: 0 50%; } .t-leaf.r { right: 0; transform-origin: 100% 50%; }
.t-panel { border-radius: calc(var(--dw) * .015); box-shadow: inset 0 0 0 calc(var(--dw) * .01) var(--trim, #e8c14a), inset 0 calc(var(--dw) * .02) calc(var(--dw) * .05) #0006; } .t-knob { position: absolute; top: 50%; width: calc(var(--dw) * .055); height: calc(var(--dw) * .055); border-radius: 50%; background: var(--trim, #e8c14a); box-shadow: 0 2px 5px #000a; } .t-leaf.l .t-knob { right: 4%; } .t-leaf.r .t-knob { left: 4%; }
.t-lintel { position: absolute; left: 0; right: 0; bottom: calc(9% + var(--dw) * 1.4); text-align: center; }
.t-film { position: absolute; inset: 0; z-index: 20; pointer-events: none; overflow: hidden; } .t-film.high { z-index: 90; } .t-film > * { position: absolute; will-change: transform, opacity; }
` };
})(typeof window !== 'undefined' ? window : globalThis);
