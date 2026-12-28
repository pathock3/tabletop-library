/* =====================================================================
   TL SCENE, TWO SIDES: a thing with a front and a back that really turns over (scene.js; spec/table-layouts.md): a card, a tile, a gate. Patrick: things
   on the table are physical objects. The side that was towards you is seen to turn away, and only then the other one comes.

     t.sides(front, back, { up, key, ms, look, turns, … })     front, back: any parts, of the same size (the front says how big it is; the back fills it)
        up       which side is towards you. When that changes, it turns over (it needs a key)
        front    may be null while it lies face down (a secret this screen does not know): the side that was seen last stays on it while it turns away
        ms       how long one turn takes (420)
        turns    a new one lies face down first, then turns up: true, or { delay, ms, ease, from: ['-250px', '0px'] } (delay: ms or a length of time in CSS;
                 from: where it comes from, a card off its deck, say)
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
  S.part('sides', (p, c) => {
    const T = p.turns === true ? {} : p.turns, style = { '--turn': time((T && T.ms) || p.ms || MS), '--after': T && T.delay !== undefined ? time(T.delay) : undefined, '--from': T && T.from ? T.from.join(',') : undefined, '--ease': T && T.ease };
    const cls = (p.up ? 't-up' : '') + (T && p.up ? ' t-turns' : ''), own = Object.entries(style).filter(([, v]) => v !== undefined).map(([k, v]) => k + ':' + v).join(';'), tag = c.map ? 'g' : 'div', side = (n, inner) => `<${tag} class="t-side ${n}">${inner}</${tag}>`;
    const F = front(p, c), both = side('front', F) + side('back', c.draw(p.back));
    return c.map ? { tag: 'g', cls, inner: `<g class="t-leaves" style="${own}">${both}</g>` } : { cls, inner: `<div class="t-leaves" style="${own}">${both}</div>` };
  }, (f, b, o) => Object.assign({ front: f, back: b }, typeof o === 'string' ? { look: o } : o));
  S.sides = { css: `
.t-sides { position: relative; perspective: 1000px; } .t-leaves { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; transform: rotateY(180deg); transition: transform var(--turn) cubic-bezier(.45,.05,.35,1); }
.t-up > .t-leaves { transform: none; } .t-side { backface-visibility: hidden; -webkit-backface-visibility: hidden; } .t-side.front { height: 100%; } .t-side.back { position: absolute; inset: 0; transform: rotateY(180deg); } .t-side.back > * { width: 100%; height: 100%; margin: 0; box-sizing: border-box; }
.t-turns > .t-leaves { animation: t-turnup var(--turn) var(--ease, cubic-bezier(.45,.05,.35,1)) var(--after, 0s) backwards; } @keyframes t-turnup { from { transform: translate(var(--from, 0, 0)) rotateY(180deg); } }
g.t-sides, g.t-sides > .t-leaves { perspective: none; transform: none; transition: none; animation: none; } g.t-sides > .t-leaves > .t-side { transform-box: fill-box; transform-origin: center; backface-visibility: visible; -webkit-backface-visibility: visible; }
g.t-sides > .t-leaves > .t-side.front, g.t-sides.t-up > .t-leaves > .t-side.back { transform: scaleX(0); transition: transform calc(var(--turn) / 2) ease-in, visibility 0s calc(var(--turn) / 2); visibility: hidden; }
g.t-sides.t-up > .t-leaves > .t-side.front, g.t-sides > .t-leaves > .t-side.back { transform: scaleX(1); transition: transform calc(var(--turn) / 2) ease-out calc(var(--turn) / 2), visibility 0s; visibility: visible; }
g.t-sides.t-up > .t-leaves > .t-side.back { transform: scaleX(0); transition: transform calc(var(--turn) / 2) ease-in, visibility 0s calc(var(--turn) / 2); visibility: hidden; }
@media (prefers-reduced-motion: reduce) { .t-leaves, g.t-sides > .t-leaves > .t-side { transition: none !important; animation: none !important; } }
` };
})(typeof window !== 'undefined' ? window : globalThis);
