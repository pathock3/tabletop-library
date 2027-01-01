/* =====================================================================
   TL MEDALS: an achievement reached in a game, shown (which there are, and what is kept: achievements.js). app.js asks after every
   move and hands on what was reached; no game does anything for it. Patrick, December 31, 2026:
   - In the middle of a game: a small note at the top for about three seconds. It waits until the dice lie and the film is over.
   - At the end of a game, "additive to the victory screen rather than … covering up the parts that are important": the party has
     its time alone, then the game's end screen, and half a second later the achievements land in a strip of their own under it, one
     after the other. The end screen gets smaller by as much as the strip takes, so it covers nothing.
   - A tap on the note, or on one in the strip, opens the game's achievements at that one (Patrick, January 1, 2027: "right to that achievement in that game. Not just the achievements
     page generally"). The game waits under it and goes on where it was.
   - All of a tier reached: the game's box comes up and turns to gold or platinum. Never in the middle of a game: at its end, or on the main menu.

     const M = TL.medals.create(el, { game, home, where: () => 'table' | 'end' | 'front', busy: () => bool, room: px => …, open: ids => Promise })
       busy    something is going on that the note must not talk over (a film, a throw, the party, an open screen)
       open    show the achievements at these ones; the Promise is for when they are closed again
       room    leave this much free at the bottom of the screen (0: all of it is yours again)
     M.add([what TL.achievements.earn answers, …])      M.look()   the screen may have changed: the strip goes when the end screen does
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const NOTE = 3400, BEAT = 500, NEXT = 1000, PARTY = 2000;          // how long the note stays; how long nothing else must have happened; from one to the next in the strip; how long an end screen may take to begin its party
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
  const CSS = `.tl-note { position: absolute; z-index: 130; left: 50%; top: max(10px, env(safe-area-inset-top)); transform: translateX(-50%); pointer-events: none; max-width: calc(100% - 24px); animation: tl-note ${NOTE}ms both; }
.tl-medal { display: flex; align-items: center; gap: 12px; box-sizing: border-box; padding: 9px 20px 9px 10px; border-radius: 20px; color: #fff8e0; background: linear-gradient(100deg, #5c3d05, #9a6a12); border: 2px solid #f3cf6b; box-shadow: 0 8px 24px rgba(0,0,0,.5); font: 700 16px/1.25 ${FONT}; text-align: left; }
.tl-note button, .tl-strip button { pointer-events: auto; cursor: pointer; touch-action: manipulation; } .tl-medal:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.tl-medal.platinum { background: linear-gradient(100deg, #3e4c70, #6b66a3); border-color: #d6ecff; color: #fff; } .tl-medal.extra { background: linear-gradient(100deg, #0f4a33, #1f7a55); border-color: #9be8be; color: #fff; } .tl-medal svg { flex: none; width: 48px; height: 48px; } .tl-medal b { display: block; font-size: 19px; font-weight: 800; } .tl-medal small { display: block; font-size: 15px; font-weight: 600; opacity: .9; }
.tl-strip { position: absolute; z-index: 90; left: 0; right: 0; bottom: 0; box-sizing: border-box; display: flex; justify-content: safe center; gap: 10px; overflow-x: auto; padding: 10px max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); background: #17131f; border-top: 1px solid rgba(255,255,255,.14); animation: tl-strip .35s ease-out both; }
.tl-strip .tl-medal { flex: 0 0 auto; max-width: min(460px, 100%); box-shadow: none; animation: tl-land .6s cubic-bezier(.2,1.5,.4,1) both; } .tl-strip .tl-medal svg { animation: tl-spin .9s ease-out both; }
.tl-boxed { position: absolute; inset: 0; z-index: 140; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px; padding: 20px; border: 0; background: radial-gradient(circle at 50% 42%, rgba(52,42,74,.96), rgba(6,5,14,.98)); color: #fff; font: 600 19px/1.35 ${FONT}; text-align: center; cursor: pointer; animation: tl-fade .35s both; }
.tl-boxed b { display: block; font-size: clamp(30px, 6vmin, 48px); font-weight: 900; } .tl-boxed .words { animation: tl-fade .5s 2.1s both; } .tl-boxed .go { display: block; margin-top: 14px; font-size: 16px; opacity: .75; }
.tl-boxed .stand { position: relative; width: calc(500px * var(--z)); height: calc(600px * var(--z)); } .tl-boxed .stand > span { position: absolute; left: calc(76px * var(--z)); bottom: calc(24px * var(--z)); }
.tl-boxed .tlb-b { animation: tl-sway 2.6s ease-in-out both; } .tl-boxed .metal .tlb { clip-path: inset(120% -60% -40% -60%); animation: tl-pour 1.1s .9s ease-in-out forwards; }
@keyframes tl-note { 0% { transform: translate(-50%, -130%); } 9% { transform: translate(-50%, 6%); } 13%, 91% { transform: translate(-50%, 0); opacity: 1; } 100% { transform: translate(-50%, -130%); opacity: 0; } }
@keyframes tl-strip { from { transform: translateY(100%); } } @keyframes tl-land { from { transform: translateY(70px) scale(.7); opacity: 0; } } @keyframes tl-spin { from { transform: rotateY(540deg); } } @keyframes tl-fade { from { opacity: 0; } }
@keyframes tl-sway { 45% { transform: rotateY(12deg); } } @keyframes tl-pour { to { clip-path: inset(-40% -60% -40% -60%); } }
@media (prefers-reduced-motion: reduce) { .tl-note { animation: tl-fade .2s both; } .tl-strip, .tl-strip .tl-medal, .tl-strip .tl-medal svg, .tl-boxed .tlb-b, .tl-boxed .words { animation: none; } .tl-boxed .metal .tlb { animation: none; clip-path: none; } }`;
  const words = g => `${TL.achievements.medal(g.tier, true)}<div><small>${TL.achievements.NAMES[g.tier]} achievement</small><b>${esc(g.title)}</b>`;

  function create(el, o) {
    const doc = el.ownerDocument, waiting = [], boxes = []; let timer = null, quiet = 0, over = 0, partied = false, note = null, strip = null, shown = null;
    const sound = n => { try { if (TL.sound) TL.sound.play(n); } catch (e) { /* sound never stops the game */ } };
    const make = (cls, html, tag) => { if (!doc.getElementById('tl-medal-css')) { const s = doc.createElement('style'); s.id = 'tl-medal-css'; s.textContent = CSS + TL.box.css; doc.head.appendChild(s); } const e = doc.createElement(tag || 'div'); e.className = cls; e.innerHTML = html; el.appendChild(e); return e; };
    function add(list) { if (!(list || []).length) return; for (const r of list) { waiting.push(r.goal); if (r.tier) boxes.push(r.tier); } quiet = Date.now(); if ((waiting.length || boxes.length) && !timer) timer = setInterval(step, 100); }
    function look() { if (strip && o.where() !== 'end') { strip.remove(); strip = null; o.room(0); } if (o.where() !== 'end') { over = 0; partied = false; } }
    function step() {
      look(); const now = Date.now();
      if (note || shown) return;
      const at = o.where(), end = at === 'end'; if (end && !over) over = now;
      if (o.busy()) { quiet = now; if (end) partied = true; return; }
      if (now - quiet < BEAT || (end && !partied && now - over < PARTY)) return;
      const i = waiting.findIndex(g => !g.end || at !== 'table');          // (what comes with the end of the game says nothing before the table does)
      if (i >= 0) { const g = waiting.splice(i, 1)[0]; if (at === 'end') { land(g); quiet = now + NEXT - BEAT; } else say(g); return; }
      if (boxes.length && !waiting.length) { if (at !== 'table') turn(boxes.shift()); return; }          // (in the middle of a game it waits)
      if (!waiting.length) { clearInterval(timer); timer = null; }
    }
    function say(g) {
      sound('medal'); note = make('tl-note', `<button type="button" class="tl-medal ${g.tier}">${words(g)}</div></button>`); note.setAttribute('role', 'status'); const mine = note, gone = () => { if (note !== mine) return; note.remove(); note = null; quiet = Date.now(); };
      setTimeout(gone, NOTE); tapped(note.firstChild, () => { gone(); list(g); });
    }
    function land(g) {
      if (!strip) { strip = make('tl-strip', ''); strip.setAttribute('role', 'status'); }
      const e = doc.createElement('button'); e.type = 'button'; e.className = 'tl-medal ' + g.tier; e.innerHTML = words(g) + `<small>${esc(g.text)}</small></div>`; strip.appendChild(e); tapped(e, () => list(g));
      if (strip.scrollWidth > strip.clientWidth) strip.scrollLeft = strip.scrollWidth;
      sound('medal'); o.room(strip.offsetHeight);
    }
    const tapped = (b, go) => { for (const k of ['pointerdown', 'pointerup', 'click']) b.addEventListener(k, e => { e.stopPropagation(); if (k === 'click') go(); }); };          // (the table under it hears nothing)
    // the achievements, at this one. The strip gives its room back for as long
    function list(g) {
      if (!o.open || shown) return; shown = 'list'; if (strip) { strip.style.display = 'none'; o.room(0); }
      o.open([g.id]).then(() => { shown = null; quiet = Date.now(); if (strip) { strip.style.display = ''; o.room(strip.offsetHeight); } look(); });
    }
    // the box, first as it was, then metal rising up it
    function turn(tier) {
      shown = tier; const G = o.game, title = G.title || G.id;
      TL.box.art(G.id, o.home).then(b => {
        b = b || { title, colour: '#8a5a2b', art: `<svg viewBox="0 0 300 380"><rect width="300" height="380" fill="#8a5a2b"/><text x="150" y="215" text-anchor="middle" font-size="90">🎲</text></svg>` };
        const E = make('tl-boxed', `<div class="stand"><span>${TL.box.html(Object.assign({}, b, { look: tier === 'platinum' ? 'gold' : '' }))}</span><span class="metal">${TL.box.html(Object.assign({}, b, { look: tier }))}</span></div><div class="words"><b>${tier === 'gold' ? 'A gold box!' : 'A platinum box!'}</b>You have every ${tier} achievement in ${esc(title)}${/[.!?…]$/.test(title) ? '' : '.'}<span class="go">Tap to go on</span></div>`, 'button');
        E.type = 'button'; E.style.setProperty('--z', Math.min(.95, (el.clientHeight || 800) * .55 / 600, (el.clientWidth || 400) * .8 / 500).toFixed(3)); TL.box.fit(E);
        setTimeout(() => sound('metal'), 900);
        const since = Date.now(); for (const k of ['pointerdown', 'pointerup', 'click']) E.addEventListener(k, e => { e.stopPropagation(); if (k === 'click' && Date.now() - since > 1200) { E.remove(); shown = null; quiet = Date.now(); } });
      });
    }
    return { add, look };
  }
  TL.medals = { create };
})(typeof window !== 'undefined' ? window : globalThis);
