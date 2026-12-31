/* =====================================================================
   TL SCENE, TWO SIDES: a thing with a front and a back that really turns over (scene.js; spec/table-layouts.md): a card, a tile, a gate. Patrick: things
   on the table are physical objects. The side that was towards you is seen to turn away, and only then the other one comes.

     t.sides(front, back, { up, key, ms, look, turns, … })     front, back: any parts, of the same size (the front says how big it is; the back fills it)
        up       which side is towards you. When that changes, it turns over (it needs a key)
        front    may be null while it lies face down (a secret this screen does not know): the side that was seen last stays on it while it turns away
        ms       how long one turn takes (420)
        turns    a new one lies face down first, then turns up: true, or { delay, ms, ease, from: ['-250px', '0px'] } (delay: ms or a length of time in CSS;
                 from: where it comes from, a card off its deck, say)
        spin     true: you turn it yourself, like a card in your hand (Patrick, December 30, 2026): it follows the finger, has a thickness and catches the light, and comes to rest on
                 the nearer side; a touch turns it over. (With a key; up: true. label: what it is, for a screen reader. A finger that goes up or down scrolls the page as usual)
     Inside a t.map it is drawn in the map's own coordinates and turns the same way (a picture has no depth there: each side narrows to its edge, or widens from it).

   A piece that comes into a zone from a face-down deck: `enter: { back }` (scene-drawn.js). A card made of slots: t.card(null, { front, back, up }) (scene.js).
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, MS = 420, time = x => (typeof x === 'number' ? x + 'ms' : x);
  // what was last seen on a front this screen no longer knows, until it has turned away (without the numbers its touches had: it is only a picture now)
  function front(p, c) {
    const html = p.front ? c.draw(p.front) : '', M = c.fronts || (c.fronts = new Map()), k = p.key === undefined ? null : String(p.key), now = Date.now(); if (k === null) return html;
    if (html) { M.set(k, { html, until: 0 }); return html; }
    const q = M.get(k); if (!q) return ''; if (!q.until) { q.until = now + (p.ms || MS) + 80; q.html = q.html.replace(/ data-(?!key)[\w-]+="\d+"/g, ''); } if (now < q.until) return q.html; M.delete(k); return '';
  }
  // turned by hand: y is how far round it is, x how far it leans. The angles stay with the element for as long as it is on the page
  const held = new WeakMap();
  function lay(e, q, ms) {
    const L = e.firstElementChild, a = q.y * Math.PI / 180; if (!L) return; L.style.transition = ms ? `transform ${ms}ms cubic-bezier(.2,.9,.3,1.12)` : 'none'; L.style.transform = `rotateX(${q.x.toFixed(1)}deg) rotateY(${q.y.toFixed(1)}deg)`;
    L.style.setProperty('--shine', (50 + Math.sin(a) * 90 + q.x).toFixed(0) + '%'); L.style.setProperty('--lit', Math.min(1, Math.abs(Math.sin(a)) * 1.6 + Math.abs(q.x) / 40).toFixed(2));
  }
  function spin(e, still) {
    let q = held.get(e); if (q) { q.still = still; if (!q.on) lay(e, q, 0); return; }
    q = { y: 0, x: 0, still, on: null }; held.set(e, q); lay(e, q, 0);
    const rest = y => { q.y = Math.round(y / 180) * 180; q.x = 0; lay(e, q, q.still ? 0 : 520); };
    e.addEventListener('pointerdown', o => { if (q.on || (o.button && o.pointerType === 'mouse')) return; q.on = { id: o.pointerId, x: o.clientX, y: o.clientY, y0: q.y, at: Date.now(), v: 0, px: o.clientX, pt: o.timeStamp, far: false, own: !!(o.target.closest('[data-n]') && e.contains(o.target.closest('[data-n]')) && o.target.closest('[data-n]') !== e) }; });
    e.addEventListener('pointermove', o => { const d = q.on; if (!d || o.pointerId !== d.id) return; const dx = o.clientX - d.x, dy = o.clientY - d.y; if (!d.far && Math.hypot(dx, dy) < 7) return;
      if (!d.far) { d.far = true; try { e.setPointerCapture(d.id); } catch (x) { /* it left the page */ } } const dt = Math.max(1, o.timeStamp - d.pt); d.v = d.v * .6 + (o.clientX - d.px) / dt * .4; d.px = o.clientX; d.pt = o.timeStamp;
      const k = 180 / (e.offsetWidth || 200); q.y = d.y0 + dx * k; q.x = Math.max(-28, Math.min(28, -dy * k * .35)); lay(e, q, 0); });
    const end = o => { const d = q.on; if (!d || o.pointerId !== d.id) return; q.on = null; if (d.far) return rest(q.y + (o.type === 'pointerup' && o.timeStamp - d.pt < 80 ? d.v * 120 * 180 / (e.offsetWidth || 200) : 0)); if (o.type === 'pointerup' && !d.own && Date.now() - d.at < 450) rest(q.y + 180); };
    e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
    e.addEventListener('keydown', o => { if (o.target !== e || !['Enter', ' ', 'ArrowLeft', 'ArrowRight'].includes(o.key)) return; o.preventDefault(); rest(q.y + (o.key === 'ArrowLeft' ? -180 : 180)); });
  }
  S.part('sides', (p, c) => {
    const T = p.turns === true ? {} : p.turns, style = { '--turn': time((T && T.ms) || p.ms || MS), '--after': T && T.delay !== undefined ? time(T.delay) : undefined, '--from': T && T.from ? T.from.join(',') : undefined, '--ease': T && T.ease };
    const cls = (p.up ? 't-up' : '') + (T && p.up ? ' t-turns' : ''), own = Object.entries(style).filter(([, v]) => v !== undefined).map(([k, v]) => k + ':' + v).join(';'), tag = c.map ? 'g' : 'div', side = (n, inner) => `<${tag} class="t-side ${n}">${inner}</${tag}>`;
    const F = front(p, c), both = (p.spin ? [-1.5, -.5, .5, 1.5].map(z => `<div class="t-slab" style="transform:translateZ(${z}px)"></div>`).join('') : '') + side('front', F) + side('back', c.draw(p.back));
    return c.map ? { tag: 'g', cls, inner: `<g class="t-leaves" style="${own}">${both}</g>` } : { cls: cls + (p.spin ? ' t-spin' : ''), attr: p.spin ? ' data-spin="1" tabindex="0" role="button"' : '', inner: `<div class="t-leaves" style="${own}">${both}</div>` };
  }, (f, b, o) => Object.assign({ front: f, back: b }, typeof o === 'string' ? { look: o } : o));
  S.sides = { spin, css: `
.t-sides { position: relative; perspective: 1000px; } .t-leaves { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; transform: rotateY(180deg); transition: transform var(--turn) cubic-bezier(.45,.05,.35,1); }
.t-up > .t-leaves { transform: none; } .t-side { backface-visibility: hidden; -webkit-backface-visibility: hidden; } .t-side.front { height: 100%; } .t-side.back { position: absolute; inset: 0; transform: rotateY(180deg); } .t-side.back > * { width: 100%; height: 100%; margin: 0; box-sizing: border-box; }
.t-spin { cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; perspective: 1400px; border-radius: var(--round, 12px); } .t-spin:active { cursor: grabbing; } .t-spin img { -webkit-user-drag: none; pointer-events: none; }
.t-leaves > .t-side { background: none; border: 0; }   /* a game's own .back or .front is not for the sides themselves */
.t-slab { position: absolute; inset: 0; border-radius: var(--round, 12px); background: var(--slab, #e9e4d6); } .t-spin .t-side.front { transform: translateZ(2px); } .t-spin .t-side.back { transform: rotateY(180deg) translateZ(2px); }
.t-spin .t-side::after { content: ''; position: absolute; inset: 0; z-index: 9; pointer-events: none; border-radius: var(--round, 12px); opacity: var(--lit, 0); background: linear-gradient(105deg, #0003, #fff0 calc(var(--shine, 50%) - 22%), #ffffffa6 var(--shine, 50%), #fff0 calc(var(--shine, 50%) + 22%), #0003); }
.t-turns > .t-leaves { animation: t-turnup var(--turn) var(--ease, cubic-bezier(.45,.05,.35,1)) var(--after, 0s) backwards; } @keyframes t-turnup { from { transform: translate(var(--from, 0, 0)) rotateY(180deg); } }
g.t-sides, g.t-sides > .t-leaves { perspective: none; transform: none; transition: none; animation: none; } g.t-sides > .t-leaves > .t-side { transform-box: fill-box; transform-origin: center; backface-visibility: visible; -webkit-backface-visibility: visible; }
g.t-sides > .t-leaves > .t-side.front, g.t-sides.t-up > .t-leaves > .t-side.back { transform: scaleX(0); transition: transform calc(var(--turn) / 2) ease-in, visibility 0s calc(var(--turn) / 2); visibility: hidden; }
g.t-sides.t-up > .t-leaves > .t-side.front, g.t-sides > .t-leaves > .t-side.back { transform: scaleX(1); transition: transform calc(var(--turn) / 2) ease-out calc(var(--turn) / 2), visibility 0s; visibility: visible; }
g.t-sides.t-up > .t-leaves > .t-side.back { transform: scaleX(0); transition: transform calc(var(--turn) / 2) ease-in, visibility 0s calc(var(--turn) / 2); visibility: hidden; }
@media (prefers-reduced-motion: reduce) { .t-leaves, g.t-sides > .t-leaves > .t-side { transition: none !important; animation: none !important; } }
` };
})(typeof window !== 'undefined' ? window : globalThis);
