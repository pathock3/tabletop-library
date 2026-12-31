/* =====================================================================
   The whole screen (TL.full): opened from the Home Screen, iOS can lay a page out shorter than the screen by the height of the status bar
   (WebKit bugs 237961, 254868), which leaves a bare strip along the bottom and cuts off what stood there. The page is then made as tall as the screen.
     TL.full.height({ w, h, sw, sh, top, on })   how tall the page should be, or 0 when it is right as it is. on: it was made taller already, the same way up: it
                                             stays so, whatever iOS says now (a page made taller can be reported as tall as the screen, and giving the height back made it short again: it went to and fro)
     TL.full.watch(el)                       keeps el that tall, also after a turn of the device (app.js)
   Only when it is as wide as the screen, begins under the status bar and is short by no more than a status bar: a window beside another app stays as it is.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const MOST = 90;          // the tallest status bar there is, and some
  function height({ w, h, sw, sh, top, on }) {
    const tall = w > h ? Math.min(sw, sh) : Math.max(sw, sh), wide = w > h ? Math.max(sw, sh) : Math.min(sw, sh), short = tall - h;          // (iOS gives the screen's sizes upright, whichever way it is held)
    return (on || top > 0) && Math.abs(w - wide) < 2 && short > (on ? -2 : 1) && short <= MOST ? tall : 0;
  }
  function watch(el) {
    const doc = root.document; if (!root.navigator || root.navigator.standalone !== true || !root.screen) return;
    let was = 0;
    const look = () => {
      const e = doc.createElement('div'); e.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top)'; doc.body.appendChild(e); const top = parseFloat(root.getComputedStyle(e).paddingTop) || 0; e.remove();
      const to = height({ w: root.innerWidth, h: root.innerHeight, sw: root.screen.width, sh: root.screen.height, top, on: was > 0 }); if (to === was) return false;
      was = to; doc.documentElement.style.height = to ? to + 'px' : ''; el.style.bottom = to ? 'auto' : '0'; el.style.height = to ? to + 'px' : ''; return true;
    };
    look(); let late = 0;
    root.addEventListener('resize', () => { look(); clearTimeout(late); late = setTimeout(() => { if (look()) root.dispatchEvent(new root.Event('resize')); }, 400); });          // (iOS says the new size late after a turn)
  }
  TL.full = { height, watch };
})(typeof globalThis !== 'undefined' ? globalThis : this);
