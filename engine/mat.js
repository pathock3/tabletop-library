/* =====================================================================
   TL MAT: a map, a playmat, a scroll that rolls out over the table from the left, and rolls up again (Patrick, December 31, 2026: "it'd be
   cool if the map like rolled out, and then the stuff gets animated on top"). It only works out the parts and how they move; nothing is clipped
   or painted again on the way, so a big picture stays smooth.

     const m = TL.mat({ w, h, key, from, to, roll })      w, h: the mat in its own units; from, to: the stretch of it that is on screen; roll: how thick
       m.parts(kids, { ms, delay })     the mat with its kids on it and the roll at its edge, for a table's list; ms: rolls out on its way in (without: it just lies there)
       m.up(ms, delay)                  what a t.film needs to roll it up again: a list of actors ({ on, moves })
       m.at(x, ms, delay)               when the roll has passed x: put a piece down there from then on
     Its look: `.mat-roll` (the roll) and `.mat` (the sheet) in the game's theme.
   ===================================================================== */
(function (root) {
  'use strict';
  const EASE = 'cubic-bezier(.45,.05,.4,1)';
  root.TL.mat = function ({ w, h, key = 'mat', from = 0, to = w, roll = 90 }) {
    const a = Math.max(0, Math.min(w, from)), b = Math.max(a, Math.min(w, to)), px = n => `translateX(${Math.round(n)}px)`;
    // the window slides over while what is in it slides back as fast: the picture stands still and more and more of it shows
    const sheet = (x, y) => [{ transform: px(x - w) }, { transform: px(y - w) }], inner = (x, y) => [{ transform: px(w - x) }, { transform: px(w - y) }];
    const tube = (x, y, p, q) => [{ transform: `${px(x - roll / 2)} scaleX(${p})`, opacity: 1 }, { transform: `${px(y - roll / 2)} scaleX(${q})`, opacity: 1, offset: .98 }, { transform: `${px(y - roll / 2)} scaleX(${q})`, opacity: 0 }];
    const box = (look, kids, o) => ({ is: 'box', look, kids, ...o }), size = { position: 'absolute', left: '0', top: '0', width: w + 'px', height: h + 'px' };
    return {
      parts(kids, { ms, delay = 0 } = {}) {
        const enter = keys => (ms ? { keys, ms, delay, ease: EASE } : undefined);
        return [box('mat', [box('mat-in', kids, { key: key + '-in', style: size, enter: enter(inner(a, b)) })], { key, style: Object.assign({ overflow: 'hidden' }, size), enter: enter(sheet(a, b)) }),
          box('mat-roll', null, { key: key + '-roll', style: { position: 'absolute', left: '0', top: '0', width: roll + 'px', height: h + 'px', opacity: '0', pointerEvents: 'none' }, enter: enter(tube(a, b, 1, .45)) })];
      },
      up: (ms, delay = 0) => [[key, sheet(b, a - roll)], [key + '-in', inner(b, a - roll)], [key + '-roll', tube(b, a - roll, .45, 1)]].map(([on, keys]) => ({ on, moves: [{ ms, delay, ease: EASE, keys }] })),
      at: (x, ms, delay = 0) => Math.round(delay + ms * (.12 + .8 * Math.max(0, Math.min(1, (x - a) / (b - a || 1))))),
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
