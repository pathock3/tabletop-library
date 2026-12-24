/* =====================================================================
   TL SAY: a character's short reaction (SPEC 3.5). Patrick, 2026-12-24: when someone scores, the opponent reacts with
   "just an unobtrusive short reaction message that pops up and doesn't even need to be dismissed."
     TL.say(root, 'Har! Mine, all mine!', { who: 'Captain Barnaby Gull', face: '🐦', colour: '#e8c14a' })
   A small speech bubble pops in at the top of root (or o.at: 'bottom'), stays a moment (o.ms, about 2.6 seconds) and
   fades away by itself. It never takes a tap (taps go through to the game), and a newer line replaces the one showing.
   It is read out to screen readers once. Reduced motion: it simply shows and goes. Any game's look can use it.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const CSS = `.tl-say{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:60;pointer-events:none;display:flex;align-items:center;gap:10px;max-width:min(86%,520px);padding:9px 16px 9px 10px;border-radius:22px;background:rgba(18,14,10,.86);color:#fff7e6;font:600 16px/1.25 -apple-system,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);border:2px solid var(--say-c,#e8c14a);animation:tl-say-in .28s cubic-bezier(.2,.9,.3,1.3) both}
.tl-say.bottom{top:auto;bottom:max(14px,env(safe-area-inset-bottom))}
.tl-say .f{font-size:26px;line-height:1;flex:none}.tl-say .w{display:block;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.75}
.tl-say::after{content:"";position:absolute;left:30px;bottom:-9px;border:8px solid transparent;border-top-color:var(--say-c,#e8c14a);border-bottom:0}
.tl-say.bottom::after{bottom:auto;top:-9px;border-top:0;border-bottom:8px solid var(--say-c,#e8c14a)}
.tl-say.out{animation:tl-say-out .45s ease-in forwards}
@keyframes tl-say-in{from{opacity:0;transform:translate(-50%,-8px) scale(.85)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
@keyframes tl-say-out{to{opacity:0;transform:translate(-50%,-6px)}}
@media (prefers-reduced-motion:reduce){.tl-say,.tl-say.out{animation:none}}`;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function say(where, text, o) {
    o = o || {}; if (!where || !where.ownerDocument || !text) return null;
    const doc = where.ownerDocument;
    if (!doc.getElementById('tl-say-css')) { const s = doc.createElement('style'); s.id = 'tl-say-css'; s.textContent = CSS; (doc.head || doc.documentElement).appendChild(s); }
    for (const old of where.querySelectorAll(':scope > .tl-say')) old.remove();          // (a newer line replaces the one showing)
    const el = doc.createElement('div');
    el.className = 'tl-say' + (o.at === 'bottom' ? ' bottom' : ''); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    if (o.colour) el.style.setProperty('--say-c', o.colour);
    el.innerHTML = (o.face ? `<span class="f" aria-hidden="true">${esc(o.face)}</span>` : '') + `<span>${o.who ? `<span class="w">${esc(o.who)}</span>` : ''}${esc(text)}</span>`;
    if (getComputedStyleSafe(where) === 'static') where.style.position = 'relative';
    where.appendChild(el);
    const ms = o.ms || 2600, win = doc.defaultView || root;
    win.setTimeout(() => { el.classList.add('out'); win.setTimeout(() => el.remove(), 480); }, ms);
    return el;
  }
  function getComputedStyleSafe(el) { try { return (el.ownerDocument.defaultView.getComputedStyle(el) || {}).position || ''; } catch (e) { return ''; } }
  TL.say = say;
  if (typeof module !== 'undefined' && module.exports) module.exports = say;
})(typeof window !== 'undefined' ? window : globalThis);
