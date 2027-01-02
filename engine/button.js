/* =====================================================================
   TL BUTTON: the size and the shape of every button, in every game, the menus and the library (spec/buttons.md). Patrick, January 2, 2027:
   "the engine should have a default button size for iPhone 14 and for the base iPad. … What height is standard? What shape is standard?
   This goes across everything in every game. … every single button in the game should be part of the engine."

                  iPad   iPhone   for
     main          72     56      the one step that carries the game on: Play, Roll, End turn, Next. As tall as the menu button (menubutton.js)
     standard      60     48      every other button
     small         50     44      only where there is no room for the standard one, each with its reason (table.buttons.small)
     card          90     72      not a button but a choice with a picture, or a line that explains it, on it: at least so tall (table.buttons.cards)

   One shape: a rectangle with the menu button's corners, as wide as its words need, at least twice as wide as it is tall (the main one three times), and never a bar across the screen (400 on an iPad, 320 on a phone).
   One look: the system's font at 800, a border of 2, flat like the menu button (no raised edge). On a main menu every button but the main one has the menu button's colours (scene.js).
   A theme gives a button its colours, never a size, a font or an edge: what is here is !important, and tests/buttons.test.js refuses them in a theme.

     TL.button.size                  the sizes, for a page's style: --btn-main, --btn, --btn-small, --btn-wide
     TL.button.css(sel, kind, o)     the size and shape for the buttons `sel` finds; kind: 'main' | 'std' | 'small'; o: { wide: as wide as the panel it lies in, as far as a button goes; sign: only a sign on it; opt: one of a row of answers, which share the row }
     TL.button.kind(part, table)     which of them a part of a table is: 'main' | 'std' | 'small' | 'card' | '' (a piece that is drawn as a button: a card, a tile, a face)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const size = ':root { --btn-main: clamp(56px, 8.8vmin, 76px); --btn: clamp(48px, 7.32vmin, 64px); --btn-small: clamp(44px, 6.1vmin, 54px); --btn-wide: calc(var(--btn) * 6.7); --btn-gap: calc(var(--btn) * .24); }';
  const VAR = { main: '--btn-main', std: '--btn', small: '--btn-small' };
  // (in a table that is drawn bigger or smaller as a whole, the button undoes that: --grow is what scene.js's `whole` did, --in what a game's own scale does)
  const IN = ' / var(--grow, 1) / var(--in, 1)';
  const css = (sel, kind = 'std', o = {}) => `${sel} { --b: calc(var(${VAR[kind]})${IN}); box-sizing: border-box !important; height: var(--b) !important; min-height: var(--b) !important; max-height: none !important; min-width: ${o.opt ? '0' : o.sign ? 'var(--b)' : 'calc(var(--b) * 2)'} !important; max-width: ${o.sign ? 'var(--b)' : o.opt ? 'none' : `calc(var(--btn-wide)${IN})`} !important; padding: 0 ${o.sign ? '0' : o.opt ? 'calc(var(--b) * .08)' : 'calc(var(--b) * .3)'} !important; border-radius: calc(var(--b) * .26) !important; font-size: calc(var(--b) * ${o.sign ? '.48' : o.opt ? '.33' : '.35'}) !important; line-height: 1.1 !important; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif !important; font-weight: 800 !important; font-style: normal !important; letter-spacing: 0 !important; text-transform: none !important; text-shadow: none !important; border-width: calc(2px${IN}) !important; text-align: center;${o.wide ? ` display: flex; align-items: center; justify-content: center; width: 100% !important; margin-left: auto !important; margin-right: auto !important;` : ''} }`;
  // what a part of a table is. table.buttons: { main: ['go'], small: { look: 'why' }, cards: { look: 'what is chosen' }, pieces: { look: 'what it is' } }, by the words of its look; size on a part says it for that one. What closes a pop-up is never the main button
  const OWN = ['t-menu-btn', 't-corner', 't-level', 't-who', 't-more-button', 't-tip', 't-lentback', 't-tab'];
  const words = look => [].concat(look || []).join(' ').split(/[\s,]+/).filter(Boolean);
  function kind(p, table) {
    const B = (table && table.buttons) || {}, w = words([p.look, p.cls]), has = o => w.some(x => (Array.isArray(o) ? o.includes(x) : Object.prototype.hasOwnProperty.call(o || {}, x)));
    return back(p) || has(OWN) || has(B.pieces) ? '' : p.size || (has(B.small) ? 'small' : has(B.cards) ? 'card' : has(B.main) && p.close !== true ? 'main' : 'std');
  }
  const said = p => (typeof p.text === 'string' ? p.text : typeof p.kids === 'string' ? p.kids : ''), back = p => (/^\u2039 \S/.test(said(p)) ? said(p) : '');          // a way back: the menu button's shape, with an arrow (menubutton.js)
  const sign = p => p.sign || (!p.kids && p.note === undefined && !!p.text && !/[\p{L}\p{N}]/u.test(String(p.text)));
  TL.button = { size, css, kind, sign, back, words };
})(typeof window !== 'undefined' ? window : globalThis);
