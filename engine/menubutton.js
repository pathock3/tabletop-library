/* =====================================================================
   TL MENU BUTTON: the one button that opens a menu, the same in every game and in the library (spec/menu.md): three bars with the
   word Menu under them, on a square with round corners, at the top left. Patrick, January 1, 2027: "it's not the same everywhere.
   … Is it a word, a symbol, both? What is best practice …? … And then update all the menu buttons to be consistent."

     TL.menuButton.size         its size, --menu, for the page's style
     TL.menuButton.css(sel)     its look, for the button that `sel` finds. A game gives it colours only, on .t-root: --menu-fill, --menu-ink, --menu-line
     TL.menuButton.back(word)   the same for a way back: an arrow with one short word under it (Library, Back, All): every ‹ button is one (Patrick, January 2, 2027: "Library is an icon in a word, but that button looks very different from our menu button, which is also an icon in a word")
     TL.menuButton.inside       what is in it, as HTML (scene.js lays out the same two parts: t.menuButton; offline/menu.js is the library's)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const size = ':root { --menu: clamp(56px, 8.8vmin, 76px); }';          // 56 on a phone, 72 on an iPad
  const css = sel => `${sel} { box-sizing: border-box; flex: none; display: flex; flex-flow: column; align-items: center; justify-content: center; gap: calc(var(--menu) * .1); text-align: center; text-decoration: none; width: var(--menu); height: var(--menu); min-width: 0; min-height: 0; max-width: none; margin: 0; padding: 0; border: 2px solid var(--menu-line, rgba(255,255,255,.4)); border-radius: calc(var(--menu) * .26); background: var(--menu-fill, rgba(18,14,26,.84)); color: var(--menu-ink, #fff); box-shadow: none; text-shadow: none; opacity: 1; font: 800 max(11px, calc(var(--menu) * .235))/1 -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif; letter-spacing: 0; text-transform: none; cursor: pointer; touch-action: manipulation; }
${sel}::after { content: ''; position: absolute; inset: -8px; } ${sel}:active { filter: brightness(1.25); transform: none; }          /* (a finger may land a little beside it) */
${sel} > .tl-bars { display: block; flex: none; width: calc(var(--menu) * .44); height: calc(var(--menu) * .27); --b: calc(var(--menu) * .055); background: linear-gradient(currentColor, currentColor) 0 0 / 100% var(--b) no-repeat, linear-gradient(currentColor, currentColor) 0 50% / 100% var(--b) no-repeat, linear-gradient(currentColor, currentColor) 0 100% / 100% var(--b) no-repeat; }
${sel} > .tl-back-sign { display: block; flex: none; box-sizing: border-box; width: calc(var(--menu) * .22); height: calc(var(--menu) * .22); margin: calc(var(--menu) * .025) 0 calc(var(--menu) * .025) calc(var(--menu) * .1); border: solid currentColor; border-width: 0 0 calc(var(--menu) * .06) calc(var(--menu) * .06); transform: rotate(45deg); }
${sel} > .tl-word { display: block; font: inherit; color: inherit; margin: 0; padding: 0; white-space: nowrap; }`;
  // the words of a way back fit under the arrow: a longer one (Main menu, Torn Treasure) is Back, and the whole of it is what a screen reader says
  const short = text => { const w = String(text).replace(/^\u2039\s*/, ''); return w.length > 7 ? 'Back' : w; };
  const back = word => `<span class="tl-back-sign" aria-hidden="true"></span><span class="tl-word" aria-hidden="true">${short(word)}</span>`;
  TL.menuButton = { size, css, short, back, inside: '<span class="tl-bars" aria-hidden="true"></span><span class="tl-word" aria-hidden="true">Menu</span>' };
})(typeof window !== 'undefined' ? window : globalThis);
