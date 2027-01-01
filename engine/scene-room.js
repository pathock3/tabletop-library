/* =====================================================================
   TL SCENE, A ROOM (SPEC 3.5; how to: spec/table.md): a place painted in pixels that fills the screen, whatever its shape, with things in it that can be
   touched. The room is painted for the screen it is on (TL.pixels), so nothing of it is cut off or stretched: upright it is a deep room, sideways a wide one.

     t.room({
       name         what the room looks like now ('lit', 'dark'): a room with the same name on the same screen is painted once
       paint        (p, q) => …      paints it with the engine's pixels. q: { w, h, unit }: how many pixels wide and high the room is, and how big one is on the screen
       across: 132  how many of its pixels the shorter side of the screen has, at least: fewer, and they are bigger
       things       q => [{ at: [x, y, w, h], …a part }, …]      what stands in it, each at its place in the room's own pixels, in front of the one before it. They are parts like any other
                    (run, open, kids, look). plate: the words on a brass plate under it (or a list of parts). One without `is` is a box
       key, look, kids      as for any part; kids come last, above everything (a button, a sign)
     })
     TL.scene.room.size(W, H, across)  -> { w, h, unit }      the same numbers, for a layout that needs them before (a film, a list of places)
     TL.scene.room.picture(name, w, h, paint)  -> the address of a small painted picture (for t.art / src: a flame, a badge), painted once; '' where there is no page to paint on
   The first game with one: Pokémon Roll!'s Hall of Fame.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL, S = TL.scene, done = new Map(), px = n => n + 'px';
  function picture(name, w, h, paint) {
    const k = [name, w, h].join(' '); if (done.has(k)) return done.get(k); if (!TL.pixels.can()) return '';
    const p = TL.pixels(w, h); paint(p); if (done.size > 80) done.clear(); const url = p.url(); done.set(k, url); return url;
  }
  function size(W, H, across = 132) { const unit = Math.max(1, Math.floor(Math.min(W, H) / across)); return { unit, w: Math.ceil(W / unit), h: Math.ceil(H / unit) }; }
  function draw(t, x) {
    const q = size(t.W, t.H, x.across), src = picture(t.game.id + ' room ' + x.name, q.w, q.h, p => x.paint(p, q));
    const thing = n => { const { at: [l, y, w, h], plate, kids, style, look, ...more } = n; return Object.assign({ is: 'box' }, more, { look: 't-thing' + (look ? ' ' + look : ''), style: Object.assign({ left: px(l * q.unit), top: px(y * q.unit), width: px(w * q.unit), height: px(h * q.unit) }, style), kids: [].concat(kids || [], plate === undefined || plate === null ? [] : { is: 'box', look: 't-plate', kids: plate }) }); };
    return { is: 'box', look: 't-room' + (x.look ? ' ' + x.look : ''), key: x.key, style: { '--px': px(q.unit) }, kids: [src ? { is: 'art', src, look: 't-walls', style: { width: px(q.w * q.unit), height: px(q.h * q.unit) } } : null].concat((x.things ? x.things(q) : []).filter(Boolean).map(thing), x.kids || []) };
  }
  S.room = { draw, size, picture, css: `
.t-room { position: absolute; inset: 0; overflow: hidden; } .t-room img { image-rendering: pixelated; } .t-walls { position: absolute; left: 0; top: 0; } .t-walls > img { display: block; width: 100%; height: 100%; }
.t-thing { position: absolute; box-sizing: border-box; } .t-plate { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); width: max-content; padding: 5px 14px; border-radius: 4px; font: 800 18px/1.15 system-ui, sans-serif; text-align: center; color: #3b2500; background: linear-gradient(#ffe9a0, #d0a03c); box-shadow: inset 0 0 0 2px #7a5212, 0 3px 0 #0007; }
` };
})(typeof window !== 'undefined' ? window : globalThis);
