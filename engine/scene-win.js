/* =====================================================================
   TL SCENE, A WIN (how to: spec/table-layouts.md): the party every game has when somebody wins (Patrick, December 27, 2026: "ensure all
   games properly celebrate your victory"): rays, a cup that drops in, who won in dancing letters, fireworks and confetti, on a
   background of its own in the game's colours, solid from its first moment to its last: nothing of the table or the end screen shows through or beside it (Patrick, January 1, 2027: "you can still see
   the game behind it, and that makes that screen look worse. So don't make it transparent"). When it is over (by itself, or at a tap) the words go first and the background rolls up, off the game's own end screen.

     table.won(t) -> { key, words, … } or null       what has been won, at every drawing; the party is held once, when the key is new
       words: 'You win!'      who won, short         note: 'a line under it'
       lost: true             the computer (or somebody else) won: no party, the game's own end screen says it
       small: true            something on the way was won (a level, a gym): confetti only
       colours, ms            the confetti's colours; how long the words stay (3600)
   A game that was over already when it was opened is not celebrated again. With "reduce motion" on, the game's end screen says it alone.
   Its sound comes with it: 'fanfare' for the whole game, 'win' for something small, 'lose' when it is lost. sound in what won() says: another one, or false for none.

     t.podium(rows, { wait })                         what everybody has at the end, on the game's own end screen: the last one's row comes up first, the winner's at the end, and what it holds drops in piece by piece
       rows: best first, each { name, note, value, colour, win, kids: [cards, tokens …], none: 'words when there are no kids' }; wait: ms before the first (so that the last move is seen)

   EVERY OTHER MOMENT THAT FILLS THE SCREEN (a loss, a draw, the end of a round, a battle, a finale) is t.full(kids, { look, key, back, … }): a box over the whole table on the same solid background
   (Patrick, January 1, 2027: "the same problem exists in another game. Update it in the engine, and ensure any game with a similar screen uses the engine"). Its look is the game's for everything but the
   background, which shows nothing of the table and cannot be changed but by back: '#7a1808', a colour of its own for this moment. table.back: the colour for the whole game, where the one found on the
   table does not suit. Fade its content in, never the screen. Pop-ups (sheets, notes, questions) are not such moments: they lie over the table. tests/full-screens.test.js finds a game that brings its own.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {}), S = TL.scene, esc = S.esc;
  const COLOURS = ['#ffd45e', '#ff6b6b', '#5ee0c1', '#6aa8ff', '#ffffff', '#c792ff'];
  const CUP = `<svg viewBox="0 0 240 210" aria-hidden="true"><path d="M58 22h124c2 74-16 112-48 120v18h30v22H76v-22h30v-18C74 134 56 96 58 22z" fill="#f2c14e" stroke="#8a5f12" stroke-width="6" stroke-linejoin="round"/><path d="M60 40C6 32 10 104 78 104M180 40c54-8 50 64-18 64" fill="none" stroke="#8a5f12" stroke-width="17" stroke-linecap="round"/><path d="M60 40C6 32 10 104 78 104M180 40c54-8 50 64-18 64" fill="none" stroke="#f2c14e" stroke-width="9" stroke-linecap="round"/><path d="M78 36c0 44 8 68 24 84" fill="none" stroke="#fff3c4" stroke-width="9" stroke-linecap="round"/><path d="M122 44l10 20 22 3-16 15 4 22-20-10-20 10 4-22-16-15 22-3z" fill="#fff6d8" stroke="#c78f1e" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const CSS = `.t-win { position: absolute; inset: 0; z-index: 94; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2vmin; overflow: hidden; text-align: center; padding: 24px; }
.t-win > .t-win-back { position: absolute; inset: -1px; overflow: hidden; background: radial-gradient(circle at 50% 42%, var(--w1), var(--w2) 78%); }
.t-win-back::before { content: ''; position: absolute; left: 50%; top: 38%; width: 240vmax; height: 240vmax; margin: -120vmax 0 0 -120vmax; background: repeating-conic-gradient(rgba(255,230,153,.17) 0 9deg, transparent 9deg 18deg); -webkit-mask: radial-gradient(circle, #000 0, transparent 45%); mask: radial-gradient(circle, #000 0, transparent 45%); animation: t-win-in .5s both, t-win-turn 40s linear infinite; }
.t-win > * { position: relative; } .t-win svg { width: min(300px, 46vw, 34vh); animation: t-win-drop .7s cubic-bezier(.2,1.6,.4,1) both, t-win-bob 1.6s .7s ease-in-out infinite; filter: drop-shadow(0 10px 18px rgba(0,0,0,.6)); }
.t-win b { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 .3em; font: 900 clamp(44px, 11vmin, 104px)/1.05 -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, sans-serif; color: #ffe07a; text-shadow: 0 .05em 0 #8a5f12, 0 .1em .25em rgba(0,0,0,.6); }
.t-win b span { white-space: nowrap; } .t-win i { display: inline-block; font-style: normal; animation: t-win-letter .5s cubic-bezier(.2,1.7,.4,1) backwards, t-win-wave 1.6s ease-in-out infinite; animation-delay: calc(.3s + var(--i) * .05s), calc(1.3s + var(--i) * .08s); }
.t-win small { font: 700 clamp(18px, 3vmin, 28px)/1.3 -apple-system, BlinkMacSystemFont, system-ui, sans-serif; color: #fff; max-width: 32em; } .t-win.t-leaving > * { opacity: 0; transition: opacity .18s; } .t-win.t-leaving > .t-win-back { opacity: 1; transform: translateY(-102%); transition: transform .42s .12s cubic-bezier(.6,0,.8,.4); }
.t-before { position: absolute !important; inset: 0; z-index: 93; overflow: hidden; pointer-events: none; } .t-before * { animation: none !important; transition: none !important; }
@keyframes t-win-in { from { opacity: 0; } } @keyframes t-win-turn { to { transform: rotate(360deg); } } @keyframes t-win-drop { from { transform: translateY(-70vh) rotate(-20deg); } } @keyframes t-win-bob { 50% { transform: translateY(-3%) rotate(2deg); } }
@keyframes t-win-letter { from { transform: scale(0) rotate(-30deg); opacity: 0; } } @keyframes t-win-wave { 50% { transform: translateY(-9%); } }`;
  // the table as it looks now, to stand in front of it while it is drawn anew
  function before(R) {
    const B = R.cloneNode(false); B.className += ' t-before'; B.dataset.fx = '1'; B.setAttribute('aria-hidden', 'true'); for (const k of ['id', 'role', 'tabindex', 'aria-label']) B.removeAttribute(k);
    for (const e of R.children) if (!e.dataset.fx) B.appendChild(e.cloneNode(true));
    for (const e of B.querySelectorAll('[data-n]')) e.removeAttribute('data-n');          // (nothing in it can be touched)
    return B;
  }
  // a colour made deep enough for light words to stand on: [the middle, the edge] of a solid background
  const hsl = (r, g, b) => { const hi = Math.max(r, g, b), lo = Math.min(r, g, b), c = hi - lo; return { c, h: c ? ((hi === r ? (g - b) / c : hi === g ? 2 + (b - r) / c : 4 + (r - g) / c) * 60 + 360) % 360 : 255, s: c / (1 - Math.abs(hi + lo - 1) || 1) }; };
  const deep = ({ h, s }) => { const q = Math.round(Math.max(38, Math.min(72, s * 100))); return [`hsl(${Math.round(h)} ${q}% 31%)`, `hsl(${Math.round(h)} ${q}% 9%)`]; };
  const shade = hex => { const m = /^#(..)(..)(..)$/.exec(hex); if (!m) throw new Error('a background is #rrggbb: ' + hex); return deep(hsl(...m.slice(1).map(x => parseInt(x, 16) / 255))); };
  // the colour of the game: the strongest one among the backgrounds that fill the table; violet where there is none
  function shades(R, back) {
    if (back) return shade(back);
    const win = R.ownerDocument.defaultView, all = [], full = R.getBoundingClientRect(), add = (s, w) => { for (const m of String(s).matchAll(/rgba?\(([\d.]+),? ([\d.]+),? ([\d.]+)(?:,? ?\/? ?([\d.]+))?\)/g)) { const q = hsl(m[1] / 255, m[2] / 255, m[3] / 255); if ((m[4] === undefined ? 1 : +m[4]) >= .5 && q.c >= .06) all.push(Object.assign(q, { w: w * q.c })); } };
    let n = 0; const look = (e, down) => { if (n++ > 60 || /\bt-full\b/.test(e.className)) return; const q = e.getBoundingClientRect(); if (q.width < full.width * .8 || q.height < full.height * .8) return; const s = win.getComputedStyle(e); add(s.backgroundColor, 1); add(s.backgroundImage, .8); if (down < 5) for (const k of e.children) if (!(k.dataset || {}).fx) look(k, down + 1); };
    for (let e = R.parentElement, k = 0; e && k < 4; e = e.parentElement, k++) { const s = win.getComputedStyle(e); add(s.backgroundColor, .5); add(s.backgroundImage, .4); } look(R, 0);
    all.sort((a, b) => b.w - a.w); return deep(all[0] || { h: 255, s: .6 });
  }
  // the background of every moment that fills the screen (t.full): a theme cannot make it see-through
  const FULL = `.t-root .t-full { position: absolute; inset: 0; opacity: 1 !important; background: radial-gradient(circle at 50% 42%, var(--w1, #3b2a86), var(--w2, #0c0822) 78%) !important; }`;
  // its colours, once for a table
  function colours(R, back) { if (R.style.getPropertyValue('--w1') || !R.querySelector('.t-full')) return; let c; try { c = shades(R, back); } catch (e) { return; } R.style.setProperty('--w1', c[0]); R.style.setProperty('--w2', c[1]); }
  // the words over the table R; it takes itself away, and what stood in front of the end screen until now (veil) is not needed once it is there. A touch in its last moments still touches nothing behind it
  function show(R, w, veil, back) {
    const doc = R.ownerDocument, E = doc.createElement('div'); let n = 0; E.className = 't-win'; E.dataset.fx = '1'; E.setAttribute('role', 'status'); let c; try { c = shades(R, back); } catch (e) { c = ['#3b2a86', '#0c0822']; } E.style.setProperty('--w1', c[0]); E.style.setProperty('--w2', c[1]);
    E.innerHTML = `<style>${CSS}</style><div class="t-win-back"></div>${CUP}<b aria-label="${esc(w.words)}">${String(w.words).split(' ').map(x => `<span aria-hidden="true">${[...x].map(ch => `<i style="--i:${n++}">${esc(ch)}</i>`).join('')}</span>`).join('')}</b>${w.note ? `<small>${esc(w.note)}</small>` : ''}`;
    let out = false; const leave = () => { if (out) return; out = true; E.classList.add('t-leaving'); setTimeout(() => E.remove(), 560); };
    for (const k of ['pointerdown', 'pointerup', 'click']) E.addEventListener(k, e => { e.stopPropagation(); if (k === 'click') leave(); });          // (a tap ends the party, and touches nothing behind it)
    R.appendChild(E); if (veil) veil.remove(); setTimeout(leave, w.ms || 3600); return E;
  }
  const party = (w, colours = w.colours || COLOURS) => (w.small ? [{ kind: 'confetti', high: true, n: 60, ms: 2600, colours }] : [{ kind: 'confetti', high: true, n: 130, ms: 5000, colours }, { kind: 'fireworks', high: true, n: 12, ms: 5200, colours }]);
  // what everybody has at the end
  const HELD = `.t-podium { display: flex; flex-direction: column; gap: 12px; justify-content: center; } .t-podium > * { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 4px 14px; padding: 12px 16px; border-radius: 18px; background: #1d2430; border: 3px solid var(--c, #ffffff55); color: #fff; animation: t-pod-in .45s var(--t) cubic-bezier(.2,1.3,.4,1) backwards; }
.t-podium b { font-size: 24px; } .t-podium em { font-size: 34px; line-height: 1; font-weight: 900; font-style: normal; grid-column: 3; } .t-podium p { margin: 0; font-size: 16px; opacity: .85; } .t-podium .t-held { grid-column: 2; grid-row: 1; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; } .t-podium .t-held > * { animation: t-pod-drop .5s calc(var(--t) + .35s + var(--j) * .28s) cubic-bezier(.2,1.4,.4,1) backwards; } .t-podium p.t-none { grid-column: 2; grid-row: 1; }
.t-podium > .win { background: linear-gradient(120deg, #7a5410, #d79f2c 50%, #7a5410); border-color: #ffe48f; box-shadow: 0 0 34px #ffd45e88; } .t-podium > .win b { font-size: 34px; } .t-podium > .win em { font-size: 46px; }
@keyframes t-pod-in { from { opacity: 0; transform: translateY(40px) scale(.9); } } @keyframes t-pod-drop { from { opacity: 0; transform: translateY(-60px) rotate(-14deg) scale(1.5); } }
@media (prefers-reduced-motion: reduce) { .t-podium > *, .t-podium .t-held > * { animation: none; } }`;
  S.part('podium', (p, c) => {
    const n = p.rows.length, at = i => Math.round((p.wait || 0) + (n - 1 - i) * 700 + (i ? 0 : 350)); return { inner: p.rows.map((r, i) => { const held = (r.kids || []).filter(Boolean);
      return `<div class="${r.win ? 'win' : ''}" style="--t:${at(i)}ms${r.colour ? ';--c:' + esc(r.colour) : ''}"><div><b>${S.rich(r.name)}</b>${r.note ? `<p>${S.rich(r.note)}</p>` : ''}</div>${r.value === undefined ? '' : `<em>${S.rich(String(r.value))}</em>`}${held.length ? `<div class="t-held">${held.map((k, j) => `<div style="--j:${j}">${c.draw(k)}</div>`).join('')}</div>` : r.none ? `<p class="t-none">${S.rich(r.none)}</p>` : ''}</div>`; }).join('') };
  }, (rows, o) => Object.assign({ rows }, o));
  S.win = { show, before, party, shade, colours, CUP, css: HELD + FULL };
})(typeof window !== 'undefined' ? window : globalThis);
