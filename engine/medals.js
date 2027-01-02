/* =====================================================================
   TL MEDALS: an achievement reached in a game, shown (which there are, and what is kept: achievements.js). app.js asks after every
   move and hands on what was reached; no game does anything for it. Patrick, December 31, 2026:
   - An alert at the top that goes away by itself after a few seconds, in the middle of a game and at its end alike (January 1, 2027, of the strip that used to lie under the end screen until it was closed: "there's a whole
     bar at the bottom of the screen for the achievement, and it's not going away … it should just have … the alert for it at the top, and then it should just disappear on its own after a few seconds").
     It waits until the dice lie, the film is over and the party has had its time. Several at once stand under each other, each for as long; the fifth and what comes after it are one: "3 more achievements".
   - It lies where it covers least: at the very top, or just under a row of scores, cards or buttons that is there (`place`). No game says where, and it never lies on ☰.
   - A tap on it opens the game's achievements at that one (Patrick, January 1, 2027: "right to that achievement in that game. Not just the achievements
     page generally"). The game waits under it and goes on where it was.
   - All of a tier reached: the game's box comes up and turns to gold or Midnight. Never in the middle of a game: at its end, or on the main menu.

     const M = TL.medals.create(el, { game, home, where: () => 'table' | 'end' | 'front', busy: () => bool, open: ids => Promise })
       busy    something is going on that the note must not talk over (a film, a throw, the party, an open screen)
       open    show the achievements at these ones; the Promise is for when they are closed again
     M.add([what TL.achievements.earn answers, …])      M.look()   the screen may have changed
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const NOTE = 4000, BEAT = 500, NEXT = 500, PARTY = 2000, MANY = 4;          // how long an alert stays; how long nothing else must have happened before the first; from one to the next; how long an end screen may take to begin its party; how many get their own before the rest are one
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
  const CSS = `.tl-notes { position: absolute; z-index: 130; left: 0; right: 0; top: max(10px, env(safe-area-inset-top)); display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 0 12px; pointer-events: none; }
.tl-note { max-width: 100%; animation: tl-note .45s cubic-bezier(.2,1.2,.4,1) both; } .tl-note.off { animation: tl-off .3s ease-in both; }
.tl-medal { display: flex; align-items: center; gap: 12px; box-sizing: border-box; padding: 9px 20px 9px 10px; border-radius: 20px; color: #17161d; background: linear-gradient(100deg, #d9a032, #f6d47a); border: 2px solid #17161d; box-shadow: 0 0 0 2px #f0bd45, 0 8px 24px rgba(0,0,0,.5); font: 700 16px/1.25 ${FONT}; text-align: left; }
.tl-note button { cursor: pointer; touch-action: manipulation; } .tl-note.on button { pointer-events: auto; } .tl-medal:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.tl-medal.platinum { background: linear-gradient(100deg, #08080b, #25232d); border-color: #f3c64f; color: #ffeebd; } .tl-medal:is(.platinum, .extra) { box-shadow: 0 8px 24px rgba(0,0,0,.5); } .tl-medal.extra { background: linear-gradient(100deg, #0f4a33, #1f7a55); border-color: #9be8be; color: #fff; } .tl-medal svg { flex: none; width: 48px; height: 48px; } .tl-medal b { display: block; font-size: 19px; font-weight: 800; } .tl-medal small { display: block; font-size: 15px; font-weight: 600; opacity: .9; }
.tl-boxed { position: absolute; inset: 0; z-index: 140; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px; padding: 20px; border: 0; background: radial-gradient(circle at 50% 42%, rgba(52,42,74,.96), rgba(6,5,14,.98)); color: #fff; font: 600 19px/1.35 ${FONT}; text-align: center; cursor: pointer; animation: tl-fade .35s both; } .tl-boxed.platinum { background: radial-gradient(circle at 50% 42%, #7d6a9c, #2c2244 48%, #0a0814); }
.tl-boxed b { display: block; font-size: clamp(30px, 6vmin, 48px); font-weight: 900; } .tl-boxed .words { animation: tl-fade .5s 2.1s both; } .tl-boxed .go { display: block; margin-top: 14px; font-size: 16px; opacity: .75; }
.tl-boxed .stand { position: relative; width: calc(500px * var(--z)); height: calc(600px * var(--z)); } .tl-boxed .stand > span { position: absolute; left: calc(76px * var(--z)); bottom: calc(24px * var(--z)); }
.tl-boxed .tlb-b { animation: tl-sway 2.6s ease-in-out both; } .tl-boxed .metal .tlb { clip-path: inset(120% -60% -40% -60%); animation: tl-pour 1.1s .9s ease-in-out forwards; }
@keyframes tl-note { from { transform: translateY(-60px); opacity: 0; } } @keyframes tl-off { to { transform: translateY(-40px); opacity: 0; } } @keyframes tl-fade { from { opacity: 0; } }
@keyframes tl-sway { 45% { transform: rotateY(12deg); } } @keyframes tl-pour { to { clip-path: inset(-40% -60% -40% -60%); } }
@media (prefers-reduced-motion: reduce) { .tl-note, .tl-note.off { animation: none; } .tl-boxed .tlb-b, .tl-boxed .words { animation: none; } .tl-boxed .metal .tlb { animation: none; clip-path: none; } }`;
  const words = g => `${TL.achievements.medal(g.tier, true)}<div><small>${TL.achievements.NAMES[g.tier]} achievement</small><b>${esc(g.title)}</b>`;

  function create(el, o) {
    const doc = el.ownerDocument, waiting = [], boxes = [], live = []; let timer = null, quiet = 0, over = 0, partied = false, shown = null, stack = null, row = 0;
    const sound = n => { try { if (TL.sound) TL.sound.play(n); } catch (e) { /* sound never stops the game */ } };
    const make = (cls, html, tag) => { if (!doc.getElementById('tl-medal-css')) { const s = doc.createElement('style'); s.id = 'tl-medal-css'; s.textContent = CSS + TL.box.css; doc.head.appendChild(s); } const e = doc.createElement(tag || 'div'); e.className = cls; e.innerHTML = html; el.appendChild(e); return e; };
    function add(list) { if (!(list || []).length) return; for (const r of list) { waiting.push(r.goal); if (r.tier) boxes.push(r.tier); } if (!live.length) quiet = Date.now(); if ((waiting.length || boxes.length) && !timer) timer = setInterval(step, 100); }
    const freed = new Set();          // (what comes with the end of the game says nothing before the table does; once it has, it may be said anywhere)
    function look() { const at = o.where(); if (at !== 'end') { over = 0; partied = false; } if (at !== 'table') for (const g of waiting) freed.add(g); }
    const slots = () => ((el.clientHeight || 800) < 500 ? 2 : 3);
    function step() {
      look(); const now = Date.now(), at = o.where(), end = at === 'end'; if (shown || live.length >= slots()) return; if (end && !over) over = now;
      if (o.busy()) { quiet = now; if (end) partied = true; return; }
      if (now - quiet < BEAT || (end && !partied && now - over < PARTY)) return;
      const may = waiting.filter(g => !g.end || freed.has(g));
      if (may.length) { const some = row >= MANY && may.length > 1 ? may : [may[0]]; for (const g of some) { waiting.splice(waiting.indexOf(g), 1); freed.delete(g); } row++; say(some, Math.min(slots(), may.length)); quiet = now + NEXT - BEAT; return; }
      if (live.length) return; row = 0;
      if (boxes.length && !waiting.length) { if (at !== 'table') turn(boxes.shift()); return; }          // (in the middle of a game it waits)
      if (!waiting.length) { clearInterval(timer); timer = null; }
    }
    // where it lies: as high as it can without covering what is to be read or touched. What is there: words, and what can be touched (twice as bad); ☰ never
    function place(h) {
      const E = el.getBoundingClientRect(), H = E.height, W = Math.min(E.width - 24, 460), x0 = E.left + (E.width - W) / 2, x1 = x0 + W, things = []; if (!H) return;
      const seen = r => { const x = Math.max(E.left + 1, Math.min(E.right - 2, r.left + r.width / 2)), y = Math.max(E.top + 1, r.top + r.height / 2), e = doc.elementFromPoint && doc.elementFromPoint(x, y); return !e || at.contains(e) || e.contains(at); };          // (not what lies under an open sheet)
      let at = null; const put = (r, by) => { if (r.width > 3 && r.height > 3 && r.top - E.top < H * .55 && r.bottom > E.top && r.right > x0 && r.left < x1 && !(r.width > E.width * .8 && r.height > H * .4) && seen(r)) things.push([r.top - E.top, r.bottom - E.top, Math.min(r.right, x1) - Math.max(r.left, x0), by]); };
      for (const e of el.querySelectorAll('*')) {
        if (stack.contains(e) || e.closest('svg, [aria-hidden=true]')) continue; const touch = e.matches('button, a, input, [role=button], [data-piece]'), text = !touch && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()); if (!touch && !text) continue;
        const c = root.getComputedStyle(e); if (c.visibility === 'hidden' || +c.opacity < .1) continue; at = e; if (touch) { put(e.getBoundingClientRect(), e.getAttribute('aria-label') === 'Menu' ? 50 : 2); continue; }
        const q = doc.createRange(); q.selectNodeContents(e); if (q.getBoundingClientRect) put(q.getBoundingClientRect(), 1);
      }
      let best = null; for (let y = 10; y <= Math.max(10, H * .34); y += 6) { let bad = y * W * .02; for (const [a, b, w, by] of things) bad += Math.max(0, Math.min(b, y + h) - Math.max(a, y)) * w * by; if (!best || bad < best[0]) best = [bad, y]; }
      stack.style.top = best[1] <= 10 ? '' : Math.round(best[1]) + 'px';
    }
    function say(some, room) {
      const g = some[0], first = !stack; if (first) { stack = make('tl-notes', ''); stack.setAttribute('role', 'status'); }
      const e = doc.createElement('div'); e.className = 'tl-note'; e.innerHTML = `<button type="button" class="tl-medal ${g.tier}">${some.length > 1 ? `${TL.achievements.medal(g.tier, true)}<div><small>And</small><b>${some.length} more achievements</b>` : words(g)}</div></button>`; if (first) place(room * 74 + (room - 1) * 8); stack.appendChild(e);
      const mine = { some, gone(now) { const i = live.indexOf(mine); if (i < 0) return; live.splice(i, 1); const off = () => { e.remove(); if (stack && !live.length && !stack.firstChild) { stack.remove(); stack = null; } }; e.classList.add('off'); e.classList.remove('on'); if (now) off(); else setTimeout(off, 300); } };
      live.push(mine); sound('medal'); setTimeout(() => mine.gone(), NOTE); setTimeout(() => { if (live.includes(mine)) e.classList.add('on'); }, 450);          // (a tap that was on its way to the game when it came still goes there)
      for (const k of ['pointerdown', 'pointerup', 'click']) e.firstChild.addEventListener(k, q => { q.stopPropagation(); if (k === 'click') list(mine); });          // (the table under it hears nothing)
    }
    // the achievements, at this one; the others that are up are marked there too
    function list(mine) {
      if (!o.open || shown) return; shown = 'list'; const ids = [mine].concat(live.filter(q => q !== mine)).flatMap(q => q.some).map(g => g.id); for (const q of live.slice()) q.gone(true);
      o.open(ids).then(() => { shown = null; quiet = Date.now(); look(); });
    }
    // the box, first as it was, then the new one rising up it
    function turn(tier) {
      shown = tier; const G = o.game, title = G.title || G.id;
      TL.box.art(G.id, o.home).then(b => {
        b = b || { title, colour: '#8a5a2b', art: `<svg viewBox="0 0 300 380"><rect width="300" height="380" fill="#8a5a2b"/><text x="150" y="215" text-anchor="middle" font-size="90">🎲</text></svg>` };
        const E = make('tl-boxed ' + tier, `<div class="stand"><span>${TL.box.html(Object.assign({}, b, { look: tier === 'platinum' ? 'gold' : '' }))}</span><span class="metal">${TL.box.html(Object.assign({}, b, { look: tier }))}</span></div><div class="words"><b>A ${TL.achievements.WORDS[tier]} box!</b>You have every ${TL.achievements.WORDS[tier]} achievement in ${esc(title)}${/[.!?…]$/.test(title) ? '' : '.'}<span class="go">Tap to go on</span></div>`, 'button');
        E.type = 'button'; E.style.setProperty('--z', Math.min(.95, (el.clientHeight || 800) * .55 / 600, (el.clientWidth || 400) * .8 / 500).toFixed(3)); TL.box.fit(E);
        setTimeout(() => sound('metal'), 900);
        const since = Date.now(); for (const k of ['pointerdown', 'pointerup', 'click']) E.addEventListener(k, e => { e.stopPropagation(); if (k === 'click' && Date.now() - since > 1200) { E.remove(); shown = null; quiet = Date.now(); } });
      });
    }
    return { add, look };
  }
  TL.medals = { create };
})(typeof window !== 'undefined' ? window : globalThis);
