/* =====================================================================
   TL SAY: a character's short reaction (SPEC 3.5). Patrick, 2026-12-24: when someone scores, the opponent reacts with
   "just an unobtrusive short reaction message that pops up and doesn't even need to be dismissed."
     TL.say(root, 'Har! Mine, all mine!', { who: 'Captain Barnaby Gull', face: '🐦', colour: '#e8c14a' })
   A small speech bubble pops in at the top of root (or o.at: 'bottom'), stays a moment (o.ms, about 2.6 seconds) and
   fades away by itself. It never takes a tap (taps go through to the game), and a newer line replaces the one showing.
   pic: an element (or what gives one) to show in place of the face (a copy of it goes in the bubble: a drawn rival's picture).
   clear: [looks]: it covers nothing: it goes to the highest place where it lies on no words, button, piece or drawing of the table, nor on
   a part with one of those looks (where words will come), narrower if that helps. No such place: the top, as without it;
   must: false: then it is not said at all. Near the one who speaks, where pic stands on the table.
   It is read out to screen readers once. Reduced motion: it simply shows and goes. Any game's look can use it.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const CSS = `.tl-say{width:max-content;box-sizing:border-box;position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:60;pointer-events:none;display:flex;align-items:center;gap:10px;max-width:min(86%,520px);padding:9px 16px 9px 10px;border-radius:22px;background:rgba(18,14,10,.86);color:#fff7e6;font:600 16px/1.25 -apple-system,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);border:2px solid var(--say-c,#e8c14a);animation:tl-say-in .28s cubic-bezier(.2,.9,.3,1.3) both}
.tl-say.bottom{top:auto;bottom:max(14px,env(safe-area-inset-bottom))}
.tl-say .f{font-size:26px;line-height:1;flex:none}.tl-say .f.p{--face:40px}.tl-say .w{display:block;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.75}
.tl-say::after{content:"";position:absolute;bottom:-9px;left:var(--tail,30px);border:8px solid transparent;border-top-color:var(--say-c,#e8c14a);border-bottom:0}
.tl-say.bottom::after{bottom:auto;top:-9px;border-top:0;border-bottom:8px solid var(--say-c,#e8c14a)}
.tl-say.far::after{content:none}
.tl-say.out{animation:tl-say-out .45s ease-in forwards}
@keyframes tl-say-in{from{opacity:0;transform:translate(-50%,-8px) scale(.85)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
@keyframes tl-say-out{to{opacity:0;transform:translate(-50%,-6px)}}
@media (prefers-reduced-motion:reduce){.tl-say,.tl-say.out{animation:none}}`;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function say(where, text, o) {
    o = o || {}; const pic = typeof o.pic === 'function' ? o.pic() : o.pic; if (!where || !where.ownerDocument || !text) return null;
    const doc = where.ownerDocument;
    if (!doc.getElementById('tl-say-css')) { const s = doc.createElement('style'); s.id = 'tl-say-css'; s.textContent = CSS; (doc.head || doc.documentElement).appendChild(s); }
    for (const old of where.querySelectorAll(':scope > .tl-say')) old.remove();          // (a newer line replaces the one showing)
    const el = doc.createElement('div');
    el.className = 'tl-say' + (o.at === 'bottom' ? ' bottom' : ''); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    if (o.colour) el.style.setProperty('--say-c', o.colour);
    el.innerHTML = (pic ? '<span class="f p" aria-hidden="true"></span>' : o.face ? `<span class="f" aria-hidden="true">${esc(o.face)}</span>` : '') + `<span>${o.who ? `<span class="w">${esc(o.who)}</span>` : ''}${esc(text)}</span>`;
    if (pic) el.firstChild.appendChild(pic.cloneNode(true));
    if (getComputedStyleSafe(where) === 'static') where.style.position = 'relative';
    where.appendChild(el);
    if (o.clear && !find(where, el, o.clear, pic && pic.getBoundingClientRect()) && o.must === false) { el.remove(); return null; }
    const ms = o.ms || 2600, win = doc.defaultView || root;
    win.setTimeout(() => { el.classList.add('out'); win.setTimeout(() => el.remove(), 480); }, ms);
    return el;
  }
  // by: where the one who speaks is on the table, if that is known: then it is the free place nearest to them, with its tail towards them (none when somebody else may be in between); else the highest
  function find(where, el, looks, by) {
    const R = where.getBoundingClientRect(), safe = el.offsetTop, gap = 6; if (!R.width || !R.height) return true;
    const busy = [...where.querySelectorAll('.t-card, .t-text, .t-count, .t-button, .t-title, .t-space, .t-art, [data-piece], [data-n]' + looks.map(x => ', .' + x).join(''))]
      .filter(e => !e.contains(el) && !e.closest('[data-fx]')).map(e => e.getBoundingClientRect()).filter(r => r.width > 1 && r.height > 1 && (r.width < R.width * .98 || r.height < R.height * .5)).map(r => [r.left - R.left - gap, r.top - R.top - gap, r.right - R.left + gap, r.bottom - R.top + gap]);
    for (const wide of [520, 340, 260, 200]) {
      el.style.maxWidth = `min(86%, ${wide}px)`; const w = el.offsetWidth, h = el.offsetHeight + 10, half = w / 2; if (!w) return true;
      if (by && by.width) {
        const px = by.left + by.width / 2 - R.left, py = by.top + by.height / 2 - R.top; let best = null;
        for (let y = safe; y + h <= R.height - safe; y += 6) for (let x = half + 8; x <= R.width - half - 8; x += 12) {
          const far = Math.hypot(Math.max(0, Math.abs(x - px) - half * .6), y + h / 2 - py); if ((!best || far < best.far) && !busy.some(b => b[0] < x + half && b[2] > x - half && b[1] < y + h && b[3] > y)) best = { x, y, far };
        }
        if (best && best.far < Math.max(260, R.height * .4)) { const up = best.y + h / 2 > py; el.classList.toggle('bottom', up); el.classList.toggle('far', best.far > h / 2 + by.height / 2 + 30); el.style.left = best.x + 'px'; el.style.top = best.y + (up ? 10 : 0) + 'px'; el.style.bottom = 'auto'; el.style.setProperty('--tail', Math.max(18, Math.min(w - 34, px - best.x + half - 8)) + 'px'); return true; }
        continue;
      }
      for (let y = safe; y + h <= R.height - safe; y += 6) for (let d = 0; d <= R.width / 2 - half - 8; d += 12) for (const x of d ? [R.width / 2 - d, R.width / 2 + d] : [R.width / 2]) {
        if (!busy.some(b => b[0] < x + half && b[2] > x - half && b[1] < y + h && b[3] > y)) { el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.bottom = 'auto'; return true; }
      }
    }
    el.style.maxWidth = ''; return false;
  }
  function getComputedStyleSafe(el) { try { return (el.ownerDocument.defaultView.getComputedStyle(el) || {}).position || ''; } catch (e) { return ''; } }
  TL.say = say;
  if (typeof module !== 'undefined' && module.exports) module.exports = say;
})(typeof window !== 'undefined' ? window : globalThis);
