/* =====================================================================
   TL SCENE, CARDS OUT OF A PILE (SPEC 3.5; how to: spec/table-layouts.md): a small pile somewhere on the table that is touched: the card on top of it flies out
   and grows, the others come after it, and they all lie side by side, as big as the screen allows. A touch beside them, and they fly back into the pile.

     sheets: { mine: t => t.fromPile('mine', {
       pile         the key of the card on top of the pile as it lies on the table: they start just there, that small, and end there
       cards        [{ key, draw: (w, touch) => part, tap: t => … }, …], in the order they will lie. draw: the card, w px wide; what is in `touch` goes onto that part. tap: what a touch on it does
       top          the key of the card that is on top of the pile (the first one if left out): the first to leave it, and the last back
       ratio: 1.4   a card's height for its width       gap: 12       between them
       least: 200, most: 420     how wide a card is, at least and at most. They fit on the screen all at once as long as they are not smaller than `least`; more than that, and they scroll up and down,
                     and the place of the pile stays on the screen as a button (Put back), because there is hardly anything left beside the cards to touch
     }) }
     t.lent('mine')  -> { look, style }      for the pile itself, a part whose top card (its child with the look `t-ptop`) is that key: what is under the top card is gone once the last one has left,
                    and back with the first that returns. look is '' while the pile is whole
     TL.scene.pile.room(n, W, H, { ratio, gap, least, most })  -> { cols, w, all }      how n cards lie in so much room; all: no scrolling
   A touch while they still fly out turns them round, each from where it is; one while they fly back puts them there at once. With reduced motion they are simply there, and gone.
   Nothing cuts a card off on its way: the part they lie in is the whole screen. (Until December 31, 2026 they lay in a strip that slides sideways, and a strip like that hides whatever is above it.)
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, OUT = 640, HOME = 440, HEAD = 130, box = (look, kids, o) => Object.assign({ is: 'box', look, kids }, o);
  function room(n, W, H, { ratio = 1.4, gap = 12, least = 200, most = 420 } = {}) {
    let best = null;
    for (let cols = 1; cols <= n; cols++) { const lines = Math.ceil(n / cols), w = Math.floor(Math.min(most, (W - gap * (cols - 1)) / cols, (H - gap * (lines - 1)) / lines / ratio)); if (!best || w > best.w || (w >= best.w * .92 && lines < best.lines)) best = { cols, w, lines }; }          // (nearly as big, and wider than high: that one)
    if (best && best.w >= least) return { cols: best.cols, w: best.w, all: true };
    const cols = Math.max(1, Math.min(n, Math.floor((W + gap) / (least + gap)))); return { cols, w: Math.floor(Math.min(most, (W - gap * (cols - 1)) / cols)), all: false };
  }
  const each = n => (n > 2 ? Math.min(80, 560 / (n - 2)) : 0), back1 = n => (n > 1 ? Math.min(55, 380 / (n - 1)) : 0);
  const known = new WeakMap(), of = (t, name) => { if (!known.has(t)) known.set(t, {}); const all = known.get(t); return all[name] || (all[name] = { start: 0, home: false, n: 0 }); };
  const isOpen = (t, name) => { for (let q = t.sheet; q; q = q.under) if (q.name === name) return true; return false; };
  function fromPile(t, name, x) {
    const me = of(t, name), cards = x.cards, n = cards.length, gap = x.gap === undefined ? 12 : x.gap, top = x.top === undefined ? cards[0] && cards[0].key : x.top, order = cards.filter(c => c.key === top).concat(cards.filter(c => c.key !== top)).map(c => c.key), speed = t.speed();
    if (!n) return null; if (!t.at(order[0])) Object.assign(me, { start: root.performance.now(), home: false, n });          // (it opens now)
    const q = t.at(x.pile), pad = 12, below = q && q.y < t.H * .25 ? Math.max(t.safe.top, q.y + q.h / 2 + 14) : t.safe.top, fit = over => room(n, t.W - 2 * pad, t.H - over - t.safe.bottom - 2 * pad, x), lie = fit(t.H > 600 ? below : t.safe.top), over = t.H > 600 || !lie.all ? below : t.safe.top, side = Math.max(pad, Math.floor((t.W - lie.cols * lie.w - (lie.cols - 1) * gap) / 2) - 1);          // (the place of the pile stays in sight, where there is room for that)
    const leaves = k => (order.indexOf(k) ? HEAD + (order.indexOf(k) - 1) * each(n) : 0), there = k => t.still() || root.performance.now() - me.start >= (leaves(k) + OUT * .8) * speed;
    const back = t => {
      if (t.filming) return; const H = t.H, seen = order.filter(k => { const p = t.at(k); return p && p.y > -p.h / 2 && p.y < H + p.h / 2; }), late = k => Math.max(0, seen.length - 1 - seen.indexOf(k)) * back1(seen.length); me.home = true;          // (the last to leave is the first back; those out of sight go at once)
      if (!t.film('pile-' + name, { ms: HOME + (seen.length - 1) * back1(seen.length) + 20, landed: t => { me.home = false; t.close(); }, make: () => order.map(k => ({ on: k, moves: [{ to: x.pile, ms: HOME, delay: seen.includes(k) ? late(k) : 0, ease: 'cubic-bezier(.45,.05,.35,1)' }] })) })) { me.home = false; t.close(); }
    };
    return { look: 't-spread-out' + (me.home ? ' t-homing' : ''), shade: 't-lentshade' + (me.home ? ' t-homing' : ''), stay: true, kids: [lie.all || !q ? null : box('t-lenthome', { is: 'button', text: 'Put back', look: 't-lentback', key: 'home-' + name, run: back, style: { left: Math.round(q.x) + 'px', top: Math.round(q.y) + 'px', animationDelay: Math.round((HEAD + 560 + OUT) * speed) + 'ms' } }), box('t-lentcards', cards.map(c => box('t-lentcard', c.draw(lie.w, { run: t => (there(c.key) ? c.tap && c.tap(t) : back(t)) }), { key: c.key, style: { zIndex: n - order.indexOf(c.key), width: lie.w + 'px' },
      enter: { ms: OUT, delay: Math.round(leaves(c.key)), ease: 'cubic-bezier(.4,.05,.2,1)', keys: (at, me) => { const p = at(x.pile); return p && [{ transform: `translate(${p.x - me.x}px,${p.y - me.y}px) scale(${p.w / me.w})` }, { transform: 'none' }]; } } })),
    { key: 'pile-' + name, run: back, self: true, label: 'Put them back', style: { gap: gap + 'px', padding: `${over + pad}px ${side}px ${t.safe.bottom + pad}px` } })] };
  }
  function lent(t, name) {
    if (!isOpen(t, name)) return { look: '' }; const me = of(t, name);
    return { look: ' t-lent' + (me.home ? ' t-homing' : ''), style: { '--late': Math.round((me.home ? HOME - 60 : HEAD + Math.max(0, me.n - 2) * each(me.n)) * t.speed()) + 'ms' } };
  }
  S.pile = { fromPile, lent, room, css: `
.t-root .t-shade.t-lentshade { display: block; padding: 0; background: rgba(0,0,0,.5); animation: t-dims .35s ease; } .t-root .t-shade.t-lentshade.t-homing { background: rgba(0,0,0,0); transition: background .4s ease; } @keyframes t-dims { from { background: rgba(0,0,0,0); } }
.t-root .t-sheet.t-spread-out { position: absolute; inset: 0; display: block; width: auto; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; overflow: hidden auto; scrollbar-width: none; } .t-spread-out::-webkit-scrollbar { display: none; } .t-root .t-sheet.t-spread-out.t-homing { overflow: hidden; touch-action: none; }
.t-lentcards { min-height: 100%; display: flex; flex-wrap: wrap; justify-content: center; align-content: center; } .t-lentcard { position: relative; flex: none; }
.t-lenthome { position: sticky; top: 0; height: 0; z-index: 999; } .t-root .t-button.t-lentback { position: absolute; width: 60px; min-height: 78px; margin: -39px 0 0 -30px; padding: 4px; border-radius: 10px; border: 2px dashed #ffffffb0; background: #000c; color: #fff; font: 800 15px/1.1 system-ui, sans-serif; text-align: center; animation: t-dims-in .2s ease backwards; } .t-homing > .t-lenthome { visibility: hidden; } @keyframes t-dims-in { from { opacity: 0; } }
.t-lent > .t-ptop { visibility: hidden; } .t-lent > :not(.t-ptop) { opacity: 0; transition: opacity .15s linear var(--late, 0s); } .t-lent.t-homing > :not(.t-ptop) { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .t-root .t-shade.t-lentshade { animation: none; } .t-lent > :not(.t-ptop) { transition: none; } }
` };
})(typeof window !== 'undefined' ? window : globalThis);
