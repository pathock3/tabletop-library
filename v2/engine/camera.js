/* =====================================================================
   TL CAMERA: one table, a camera (SPEC 3.5, "One table, a camera"). A game's screens are places on one table, and going
   from one to the next is the camera moving over the table: a pan to the place beside it, a dive into a place inside
   another (and back out to the same spot), a zoom, a wipe, a thump. Never a hard cut.
   How: only the place in view is drawn (its v1 screen, at v1's sizes). When the place changes, a frozen copy of the screen
   it leaves is kept for the move; the live screen draws the new place at once, and the two move together (transforms and
   opacity only), over the table's own surface. Then the copy is gone and the live screen is left with no transform.
   Taps are never blocked: the live screen takes them while it moves.

     const cam = TL.camera.create(viewElement, {
       places: { dig: { x: 0, y: 0 }, prep: { x: 1, y: 0 }, battle: { in: 'map' }, … },   (table units: one unit is one screen)
       moves: (from, to) => 'thump' | { 'map>battle': 'wipe-thump' },   optional: the move for a pair (else from the places)
       surface: 'radial-gradient(…)',   optional: the table's surface, drawn under the screens while they move
       speed: () => 1, reduced: () => false })
     cam.before(place, { at, left })   just before the screen draws the place it is about to show (at: the element or rect it came from; left: Map(element -> style), how a film left them)
     cam.after(place)            just after it has drawn
     cam.memo(place, value)      a note kept for a place (read it back with cam.memo(place)): coming back finds it as it was
     cam.at()                    the place in view
   TL.camera.move(oldEl, newEl, how, o)   the same moves between two elements (the front screen and the table)
   Moves: pan, dive, surface, zoom, wipe, thump, wipe-thump, fade, cut. Reduced motion: a short fade. Speed 0: cut.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const MOVES = ['pan', 'dive', 'surface', 'zoom', 'wipe', 'thump', 'wipe-thump', 'fade', 'cut'];
  const BASE_MS = 520;
  const sign = n => (n > 0 ? 1 : n < 0 ? -1 : 0);
  const doc = () => root.document;
  const canAnimate = el => !!(el && typeof el.animate === 'function');
  let cssIn = false;
  function css() {
    if (cssIn || !doc()) return; cssIn = true;
    const s = doc().createElement('style'); s.id = 'tl-camera-css';
    s.textContent = '.tl-cam-copy, .tl-cam-copy * { animation-delay: -60s !important; animation-play-state: paused !important; transition: none !important; pointer-events: none !important; }'
      + ' .tl-cam-copy { margin: 0 !important; } .tl-cam-tile { position: absolute; pointer-events: none; }';
    doc().head.appendChild(s);
  }

  // the move for a pair of places, from where they are on the table
  function decide(places, from, to) {
    const A = places[from], B = places[to];
    if (!A || !B) return { how: 'fade' };
    if (B.in === from) return { how: 'dive' };
    if (A.in === to) return { how: 'surface' };
    if ((A.in || null) === (B.in || null)) {
      const dx = sign((B.x || 0) - (A.x || 0)), dy = sign((B.y || 0) - (A.y || 0));
      return dx || dy ? { how: 'pan', dx, dy } : { how: 'fade' };
    }
    // further apart in the nesting: deeper is a dive, shallower a surface
    const depth = p => { let d = 0, q = places[p]; while (q && q.in && d < 20) { d++; q = places[q.in]; } return d; };
    return { how: depth(to) > depth(from) ? 'dive' : depth(to) < depth(from) ? 'surface' : 'zoom' };
  }

  // a frozen, inert copy of a screen as it is now (its scroll kept; left: how a film that has just ended left some of its parts, so nothing it took away comes back)
  function freeze(el, left) {
    css();
    const c = el.cloneNode(true);
    c.classList.add('tl-cam-copy'); c.dataset.fx = '1'; c.setAttribute('aria-hidden', 'true'); try { c.inert = true; } catch (e) { /* older browsers */ }
    try {
      const a = el.querySelectorAll('*'), b = c.querySelectorAll('*');
      for (let i = 0; i < a.length && i < b.length; i++) { if (a[i].scrollTop || a[i].scrollLeft) b[i].dataset.camScroll = a[i].scrollTop + ',' + a[i].scrollLeft; if (left && left.has(a[i])) Object.assign(b[i].style, left.get(a[i])); }
    } catch (e) { /* the copy just starts at the top */ }
    for (const e of [c, ...c.querySelectorAll('*')]) for (const x of [...e.attributes]) if (/^data-(field|loose|count|live|key|piece|fit|deals|by|crop)$/.test(x.name)) e.removeAttribute(x.name);          // (a picture: the table does not take it for its own parts)
    return c;
  }
  function placeCopy(el, c) {
    c.style.position = 'absolute'; c.style.left = el.offsetLeft + 'px'; c.style.top = el.offsetTop + 'px';
    c.style.width = el.offsetWidth + 'px'; c.style.height = el.offsetHeight + 'px';
    if (el.nextSibling) el.parentNode.insertBefore(c, el.nextSibling); else el.parentNode.appendChild(c);
    for (const n of c.querySelectorAll('[data-cam-scroll]')) { const [t, l] = n.dataset.camScroll.split(',').map(Number); n.scrollTop = t; n.scrollLeft = l; }
  }
  const rectOf = x => (!x ? null : x.getBoundingClientRect ? x.getBoundingClientRect() : x);

  // one move: copy (the screen left behind, already in the page) and live (the screen now) move together
  function play(live, copy, mv, o) {
    const sp = o.speed ? Number(o.speed()) : 1, reduced = !!(o.reduced && o.reduced());
    const done = () => { if (copy && copy.parentNode) copy.remove(); for (const t of tiles) t.remove(); };
    const tiles = [];
    if (mv.how === 'cut' || !(sp > 0) || !canAnimate(live)) { done(); return { finish: done }; }
    const D = Math.round(BASE_MS * Math.max(0.3, Math.min(3, sp)));
    const R = rectOf(live) || { left: 0, top: 0, width: 0, height: 0 }, W = R.width || live.offsetWidth || 1, H = R.height || live.offsetHeight || 1;
    // the screen's own transform (an inline scale, or a turn its stylesheet gives it) stays under the camera's move
    const turned = el => { if (el.style.transform) return ''; try { const t = root.getComputedStyle(el).transform; return t && t !== 'none' ? t : ''; } catch (e) { return ''; } };
    const base = el => el.style.transform || turned(el);
    const tf = (el, pre) => ({ transform: pre + (base(el) ? ' ' + base(el) : '') });
    const keepOrigin = el => { if (!base(el)) el.style.transformOrigin = '0 0'; };
    const anims = [];
    const an = (el, frames, opts) => { if (!el || !canAnimate(el)) return null; const a = el.animate(frames, Object.assign({ duration: D, easing: 'cubic-bezier(.55,.05,.25,1)', fill: 'none' }, opts)); anims.push(a); return a; };
    // scale about a point P (px from the screen's top left)
    const about = (P, s, extra = '') => `translate(${P.x}px, ${P.y}px) scale(${s}) translate(${-P.x}px, ${-P.y}px)${extra}`;
    let how = reduced ? 'fade' : mv.how;
    if (!MOVES.includes(how)) how = 'fade';
    if (turned(live) && /dive|surface|zoom|thump/.test(how)) how = 'fade';          // (a screen its stylesheet turns, such as a seat on a sideways iPad: zooms would turn about the wrong point)
    if (copy) { keepOrigin(copy); copy.style.zIndex = how === 'wipe' || how === 'wipe-thump' || how === 'fade' ? 3 : 1; }
    const liveZ = live.style.zIndex, livePos = live.style.position, liveOrigin = live.style.transformOrigin;
    keepOrigin(live);
    if (how === 'thump' || how === 'pan' || how === 'dive' || how === 'zoom') { if (!livePos && root.getComputedStyle && root.getComputedStyle(live).position === 'static') live.style.position = 'relative'; live.style.zIndex = 2; }
    live._hold = { position: live.style.position, zIndex: live.style.zIndex, transformOrigin: live.style.transformOrigin };          // (a redraw while it moves leaves these as they are: scene.js, morph)
    let total = D;
    if (how === 'fade') { if (copy) an(copy, [{ opacity: 1 }, { opacity: 0 }], { duration: reduced ? 160 : Math.round(D * 0.7), easing: 'ease-out', fill: 'forwards' }); total = reduced ? 160 : D * 0.7; }
    else if (how === 'pan') {
      const dx = mv.dx || 0, dy = mv.dy || 0;
      // the table's own surface goes along under both screens, so it reads as one table
      if (o.surface && copy) for (const [el, k] of [[copy, 0], [live, 1]]) {
        const t = doc().createElement('div'); t.className = 'tl-cam-tile'; t.dataset.fx = '1';
        t.style.cssText += `left:${live.offsetLeft}px;top:${live.offsetTop}px;width:${live.offsetWidth}px;height:${live.offsetHeight}px;background:${typeof o.surface === 'function' ? o.surface() : o.surface};z-index:0;`;
        live.parentNode.insertBefore(t, live); tiles.push(t);
        an(t, k ? [{ transform: `translate(${dx * W}px, ${dy * H}px)` }, { transform: 'none' }] : [{ transform: 'none' }, { transform: `translate(${-dx * W}px, ${-dy * H}px)` }], { fill: 'forwards' });
      }
      an(live, [tf(live, `translate(${dx * W}px, ${dy * H}px)`), tf(live, 'translate(0px, 0px)')]);
      if (copy) an(copy, [tf(copy, 'translate(0px, 0px)'), tf(copy, `translate(${-dx * W}px, ${-dy * H}px)`)], { fill: 'forwards' });
    } else if (how === 'dive' || how === 'surface' || how === 'zoom') {
      const P = mv.at ? { x: Math.max(0, Math.min(W, mv.at.x * W)), y: Math.max(0, Math.min(H, mv.at.y * H)) } : { x: W / 2, y: H / 2 };
      const dur = how === 'zoom' ? D : Math.round(D * 1.15);
      const big = how === 'zoom' ? 1.25 : 3.2, small = how === 'zoom' ? 0.82 : 0.2;
      // dive: the new place grows out of its spot while the old one rushes past; surface: the reverse
      const liveFrom = how === 'surface' ? big : small, copyTo = how === 'surface' ? small : big;
      an(live, [Object.assign(tf(live, about(P, liveFrom)), { opacity: 0 }), Object.assign(tf(live, about(P, 1)), { opacity: 1 })], { duration: dur, easing: 'cubic-bezier(.3,.7,.2,1)' });
      if (copy) an(copy, [Object.assign(tf(copy, about(P, 1)), { opacity: 1 }), Object.assign(tf(copy, about(P, copyTo)), { opacity: 0 })], { duration: dur, easing: 'cubic-bezier(.5,0,.6,.6)', fill: 'forwards' });
      total = dur;
    } else if (how === 'wipe') {
      if (copy) an(copy, [{ clipPath: 'inset(0 0 0 0)', webkitClipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)', webkitClipPath: 'inset(0 0 0 100%)' }], { duration: Math.round(D * 0.9), easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
      total = D * 0.9;
    } else if (how === 'thump' || how === 'wipe-thump') {
      const wipe = how === 'wipe-thump', delay = wipe ? Math.round(D * 0.5) : 0, C = { x: W / 2, y: H / 2 };
      if (copy && wipe) an(copy, [{ clipPath: 'inset(0 0 0 0)', webkitClipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)', webkitClipPath: 'inset(0 0 0 100%)' }], { duration: Math.round(D * 0.6), easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
      else if (copy) an(copy, [{ opacity: 1 }, { opacity: 0.25 }], { duration: Math.round(D * 0.6), easing: 'ease-in', fill: 'forwards' });
      an(live, [Object.assign(tf(live, about(C, 1.16, ` translate(0px, ${-0.04 * H}px)`)), { opacity: 0, offset: 0 }), Object.assign(tf(live, about(C, 0.985)), { opacity: 1, offset: 0.62 }), Object.assign(tf(live, about(C, 1)), { opacity: 1, offset: 1 })], { duration: Math.round(D * 0.85), delay, easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'backwards' });
      // the table shakes a little as it lands (the individual translate property, so the screen's own transforms are left alone)
      const host = live.parentNode;
      if (host && canAnimate(host) && 'translate' in host.style) setTimeout(() => { try { host.animate([{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 -2px' }, { translate: '0 1px' }, { translate: '0 0' }], { duration: 220, easing: 'ease-out' }); } catch (e) { /* no shake */ } }, delay + Math.round(D * 0.85 * 0.62));
      total = delay + D * 0.85;
    }
    let finished = false;
    const finish = () => { if (finished) return; finished = true; for (const a of anims) { try { a.cancel(); } catch (e) { /* gone */ } } delete live._hold; live.style.zIndex = liveZ; live.style.position = livePos; live.style.transformOrigin = liveOrigin; done(); };
    const t = setTimeout(finish, Math.round(total) + 60);
    return { finish: () => { clearTimeout(t); finish(); } };
  }

  function create(view, o = {}) {
    const places = o.places || {};
    let at = null, pending = null, running = null;
    const anchors = {}, memos = {};          // anchors: for each place, the spot on it the last dive into one of its places started from
    let lastTap = null;          // (where the last touch on this screen was: a dive starts from what was tapped)
    try { view.addEventListener('pointerdown', e => { const t = e.target && e.target.closest ? e.target.closest('button, [data-act], [data-p], a') || e.target : e.target; if (t && t.getBoundingClientRect) lastTap = { r: t.getBoundingClientRect(), t: Date.now() }; }, true); } catch (e) { /* no touches to follow */ }
    const moveFor = (from, to) => {
      let how = null;
      if (typeof o.moves === 'function') how = o.moves(from, to);
      else if (o.moves) how = o.moves[from + '>' + to] || null;
      const d = decide(places, from, to);
      return how ? Object.assign({}, d, { how }) : d;
    };
    const cam = {
      at: () => at,
      before(place, opts = {}) {
        pending = null;
        if (place === undefined || place === null || at === null || place === at || !view.isConnected) return;
        if (running) { running.finish(); running = null; }
        const mv = moveFor(at, place);
        // where a dive starts: the spot on this screen it came from, kept so coming back out returns to it
        const vr = rectOf(view), ar = rectOf(opts.at) || (lastTap && Date.now() - lastTap.t < 4000 ? lastTap.r : null);
        const inner = places[place] && places[place].in === at, outer = places[at] && places[at].in === place;
        if (mv.how === 'dive' || inner) {
          const spot = ar && vr && vr.width ? { x: (ar.left + ar.width / 2 - vr.left) / vr.width, y: (ar.top + ar.height / 2 - vr.top) / vr.height } : anchors[at] || (places[place] && places[place].spot) || null;
          if (spot) anchors[at] = spot;
          mv.at = spot;
        } else if (mv.how === 'surface' || outer) mv.at = anchors[place] || (places[at] && places[at].spot) || null;
        else if (ar && vr && vr.width) mv.at = { x: (ar.left + ar.width / 2 - vr.left) / vr.width, y: (ar.top + ar.height / 2 - vr.top) / vr.height };
        pending = { from: at, to: place, mv, copy: mv.how === 'cut' ? null : freeze(view, opts.left) };
      },
      after(place) {
        const p = pending; pending = null;
        if (place === undefined || place === null) return;
        at = place;
        if (!p || p.to !== place || !view.isConnected) return;
        if (p.copy) placeCopy(view, p.copy);
        running = play(view, p.copy, p.mv, o);
      },
      memo(place, v) { if (arguments.length > 1) memos[place] = v; return memos[place]; },
      reset(place) { if (running) running.finish(); running = null; pending = null; at = place === undefined ? null : place; },
      destroy() { if (running) running.finish(); running = null; pending = null; },
    };
    return cam;
  }

  // the same moves between two elements (the front screen and the table): copy the one being left now, move both
  // (the copy is made now, before the old one goes; the move starts on the next frame, once the new one is showing)
  function move(oldEl, newEl, how, o = {}) {
    if (!oldEl || !newEl || !oldEl.parentNode) return;          // (newEl: the element, or a function that gives it once it exists)
    const mv = typeof how === 'object' && how ? how : { how: how || 'fade' };
    const copy = freeze(oldEl), host = oldEl.parentNode;
    const go = () => {
      const to = typeof newEl === 'function' ? newEl() : newEl;
      if (!to || !to.isConnected || !to.offsetWidth) return;
      copy.style.position = 'absolute'; copy.style.left = '0'; copy.style.top = '0'; copy.style.right = '0'; copy.style.bottom = '0'; copy.style.zIndex = 60;
      host.appendChild(copy);
      for (const n of copy.querySelectorAll('[data-cam-scroll]')) { const [t, l] = n.dataset.camScroll.split(',').map(Number); n.scrollTop = t; n.scrollLeft = l; }
      play(to, copy, mv, o);
    };
    if (root.requestAnimationFrame) root.requestAnimationFrame(go); else setTimeout(go, 16);
  }

  TL.camera = { create, move, decide, MOVES };
})(typeof window !== 'undefined' ? window : globalThis);
