/* =====================================================================
   TL SCENE, ONCE DRAWN (SPEC 3.5; how to: spec/table-layouts.md): what the table does to its parts once they lie on the page. Any part may have:

     enter: { keys, ms, delay, ease }     it comes in when it was not there before: a card out of its deck, a trainer who steps in. keys: the keyframes, or
                                          (at, me) => keyframes: at(key) is where another part stands ({ x, y, w, h }: middle and size), me where this one does; null: it is simply there
     enter: { …, back: part }             it has two sides, and turns over on its way in: back is what is on its other side (it fills it). The keys turn the front: rotateY(180deg) is the
                                          back towards you, rotateY(0deg) the front. Nothing of the front shows before it faces you, nor of the back after that
     grows: { key, size }                 its size in the game's own measure: when that changes (for this key), the part zooms from the old size to the new one
     shrink: { key, of: '.look', least }  small writing: --k (1, down to least) is lowered until everything in that part of it fits; key: the same key, the same answer
     side: { at: px }                     a row that slides sideways: where it stands at first. A mouse can pull it too, and it is .more-l and .more-r while there is more that way
     t.sprite(picture, { strip, size, frames, box: [x, y, w, h], play: [[frame, ms], …], once, start, phase })      a picture that moves like an old video game's
                                          strip: its frames under each other in one picture, size: the side of one, box: the part of a frame that `picture` shows;
                                          once: then the picture stays. Otherwise it rests as long as it played, and plays again; phase: where in that it starts, in ms.
                                          start: when this is something else, it starts again from the first frame; anew: true: also whenever it comes onto the page
                                          another strip with the same start: the same film in other colours. It runs on from where it was
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, sizes = new Map(), EASE = 'cubic-bezier(.2,.8,.3,1)';
  S.part('sprite', p => ({ tag: 'span', inner: `<img alt="${S.esc(p.label || '')}" src="${S.esc(p.src)}">` }), (src, o) => Object.assign({ src }, o));
  const wants = n => n.is === 'sprite' || n.enter || n.grows || n.shrink || n.side;

  // small writing: found out once for each key
  function shrink(e, f) {
    const box = e.querySelector(f.of); if (!box || !box.clientHeight) return;
    const low = x => x.offsetTop + x.offsetHeight, inside = e.clientHeight, over = () => (box.offsetParent === e && low(box) > inside + 1) || box.scrollHeight > box.clientHeight + 1 || [...box.children].some(x => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1);
    let k = 1; e.style.setProperty('--k', k); while (k > (f.least || .5) && over()) { k = Math.round((k - .05) * 100) / 100; e.style.setProperty('--k', k); }
    if (sizes.size > 4000) sizes.clear(); sizes.set(f.key, k);
  }
  // the same film from another strip: only the picture changes, under a film that runs on. The one before stays behind it until the new one is there, so there is never nothing
  function recolour(e, i, strip) {
    const one = `url("${strip}")`, two = `${one}, url("${e._strip}")`, im = e.ownerDocument.createElement('img'), done = () => { if (e._strip === strip) i.style.backgroundImage = one; };
    e._strip = strip; i.style.backgroundImage = two; im.src = strip; if (im.decode) im.decode().then(done, done); else done();
  }
  function sprite(e, n, M, now) {
    const img = e.firstElementChild, W = img.offsetWidth, H = img.offsetHeight, list = n.play || [], ms = list.reduce((a, x) => a + x[1], 0) || 1, all = n.once ? ms : ms * 2;
    if (!img.animate || W < (n.least || 40) || !n.strip) return;
    if (!M.has(n.start)) M.set(n.start, now - (n.once ? 0 : (n.phase || 0) % all));
    const at = now - M.get(n.start), old = e.querySelector('i'), was = [n.start, W, H, n.size, n.frames, list].join();
    if (n.once && at >= ms) { if (old) old.remove(); img.style.visibility = ''; e._was = was; return; }
    if (old && e._was === was) { img.style.visibility = 'hidden'; if (e._strip !== n.strip) recolour(e, old, n.strip); return; }
    if (old) old.remove(); e._was = was; e._strip = n.strip;
    const [x, y, w, h] = n.box, k = Math.min(W / w, H / h), s = n.size * k, d = e.ownerDocument.createElement('i'); d.dataset.fx = '1';
    d.style.cssText = `position:absolute;left:${img.offsetLeft + (W - w * k) / 2 - x * k}px;top:${img.offsetTop + (H - h * k) - y * k}px;width:${s}px;height:${s}px;background:url(${n.strip}) 0 0/${s}px ${s * n.frames}px no-repeat;image-rendering:pixelated;pointer-events:none`;
    e.appendChild(d); img.style.visibility = 'hidden';
    let t = 0; const key = (f, o) => ({ offset: o, backgroundPositionY: -f * s + 'px', easing: 'steps(1, jump-end)' }), keys = list.map(([f, len]) => { const q = key(f, t / all); t += len; return q; });
    if (t < all) keys.push(key(0, t / all)); keys.push(key(0, 1));
    const a = d.animate(keys, { duration: all, iterations: n.once ? 1 : Infinity }); a.currentTime = n.once ? at : at % all;
    if (n.once) a.onfinish = () => { d.remove(); img.style.visibility = ''; };
  }
  function edges(e) { e.classList.toggle('more-l', e.scrollLeft > 4); e.classList.toggle('more-r', e.scrollLeft < e.scrollWidth - e.clientWidth - 4); }

  // the other side of a part that turns over: a thing of exactly its size beside it, moved by the same keys, half a turn further
  function otherSide(e, f, keys, time, draw) {
    const d = e.ownerDocument.createElement('div'), hide = { backfaceVisibility: 'hidden', webkitBackfaceVisibility: 'hidden' }, half = k => (k.transform === undefined ? k : Object.assign({}, k, { transform: (k.transform === 'none' ? '' : k.transform + ' ') + 'rotateY(180deg)' }));
    d.className = 't-otherside'; d.dataset.fx = '1'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = draw(f.back); d._of = e;
    Object.assign(d.style, { left: e.offsetLeft + 'px', top: e.offsetTop + 'px', width: e.offsetWidth + 'px', height: e.offsetHeight + 'px', borderRadius: root.getComputedStyle(e).borderRadius }, hide);
    e._hold = Object.assign(e._hold || {}, hide); Object.assign(e.style, hide); e.parentNode.insertBefore(d, e.nextSibling);          // (_hold: a drawing in between leaves it)
    const a = d.animate(keys.map(half), time); a.onfinish = a.oncancel = () => d.remove();
  }

  /* after every drawing. parts: those on the table that have something of the above (never a copy or a film's actor); was: the ones there were before it; M: what the table remembers of its sprites; at(key): where a part stands */
  function run(R, parts, nodes, was, M, { at, still, speed, draw }) {
    const now = root.performance.now(), box = e => { const r = e.getBoundingClientRect(), o = R.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width, h: r.height }; }, come = [];
    for (const d of R.querySelectorAll('.t-otherside')) if (!d._of || !d._of.isConnected) d.remove();
    for (const e of parts) {
      const n = nodes[+e.dataset.drawn].n, fresh = !was.has(e);
      if (n.shrink && !sizes.has(n.shrink.key)) shrink(e, n.shrink);
      if (n.side) { if (fresh) { e.scrollLeft = n.side.at || 0; e.addEventListener('scroll', () => edges(e)); } edges(e); }
      if (n.grows) { const k = 'size ' + n.grows.key, g = M.get(k), s = n.grows.size; M.set(k, s); if (g && g !== s && e.animate && !still) e.animate([{ transform: `scale(${g / s})` }, { transform: 'scale(1)' }], { duration: 500 * speed, easing: 'ease-out' }); }
      if (n.enter && fresh && !still && e.animate) come.push([e, n.enter]);
      if (n.is === 'sprite') { if (still) { const i = e.querySelector('i'); if (i) i.remove(); e.firstElementChild.style.visibility = ''; } else { if (n.anew && fresh) M.delete(n.start); sprite(e, n, M, now); } }
    }
    const real = e => (root.getComputedStyle(e).display === 'contents' && e.firstElementChild) || e;
    for (const [e, f, keys] of come.map(([x, f]) => [real(x), f]).map(([e, f]) => [e, f, typeof f.keys === 'function' ? f.keys(at, box(e)) : f.keys])) if (keys) { const time = { duration: (f.ms || 400) * speed, delay: (f.delay || 0) * speed, easing: f.ease || EASE, fill: 'backwards' }; e.animate(keys, time); if (f.back) otherSide(e, f, keys, time, draw); }
  }
  S.drawn = { run, wants, size: key => sizes.get(key), css: `
.t-otherside { position: absolute; overflow: hidden; pointer-events: none; } .t-otherside > *, .t-otherside > * > svg { display: block; width: 100%; height: 100%; }
.t-sprite { position: relative; display: block; } .t-sprite > img { display: block; } [data-drawn].t-scroll { scrollbar-width: none; } [data-drawn].t-scroll::-webkit-scrollbar { display: none; }
` };
})(typeof window !== 'undefined' ? window : globalThis);
