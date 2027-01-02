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
   from: what gives the face of the one who speaks, where it stands on the table now: the bubble then comes out of that face (Patrick, January 1,
   2027: "it should just use the face that's already on the screen and have it be some kind of speech bubble coming out of that face"): no second
   picture, no name, right beside it with its tail on it, growing out of it, and it goes where the face goes. It takes the side, width and size of
   letters that cover least: buttons and the looks in clear count most, then pieces and drawings, then words. Beside an edge of the screen it goes to
   the open side of the face instead of being pushed along that edge (Patrick, January 2, 2027, of a face in the top right corner: "It should use that
   space to the left of it that's like wide open"), and it is as wide as its words, every one of them on the screen. No face on the screen (gone, or under a
   pop-up): the bubble with the small picture, as above.
   during: () => is it still the time for it: once that is not true, it goes (the next game has begun).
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
.tl-say.from{display:block;transform:none;padding:8px 14px;border-radius:18px;background:#1b1510;transform-origin:var(--ox) var(--oy);animation:tl-say-from .3s cubic-bezier(.2,.9,.3,1.25) both;text-wrap:balance}
.tl-say.from .v{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.tl-say.from::before,.tl-say.from::after{content:"";position:absolute;inset:auto;left:var(--tx);top:var(--ty);width:30px;height:30px;margin:-15px;border:0;background:var(--say-c,#e8c14a);clip-path:polygon(0 50%,50% 18%,50% 82%);transform:rotate(var(--ta))}
.tl-say.from::after{background:#1b1510;clip-path:polygon(13% 50%,54% 25%,54% 75%)}
.tl-say.from.out{animation:tl-say-back .25s ease-in forwards}
@keyframes tl-say-from{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:none}}
@keyframes tl-say-back{to{opacity:0;transform:scale(.4)}}
.tl-say.out:not(.from){animation:tl-say-out .45s ease-in forwards}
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
    if (getComputedStyleSafe(where) === 'static') where.style.position = 'relative';
    const on = o.from && o.from(), face = seen(on, where); if (on && !face && o.must === false && [...where.querySelectorAll('.t-shade')].some(s => !s.contains(on))) return null;          // (a pop-up lies over the one who speaks)
    if (face) { el.className = 'tl-say from'; el.innerHTML = `${o.who ? `<span class="v">${esc(o.who)}: </span>` : ''}<span>${esc(text)}</span>`; where.appendChild(el); beside(where, el, face, o); return el; }
    if (pic) el.firstChild.appendChild(pic.cloneNode(true));
    where.appendChild(el);
    if (o.clear && !find(where, el, o.clear, pic && pic.getBoundingClientRect()) && o.must === false) { el.remove(); return null; }
    const ms = o.ms || 2600, win = doc.defaultView || root;
    const end = Date.now() + ms; (function keep() { if (!el.isConnected) return; if (Date.now() < end && (!o.during || o.during())) { win.setTimeout(keep, Math.min(120, Math.max(5, end - Date.now()))); return; } el.classList.add('out'); win.setTimeout(() => el.remove(), 480); })();
    return el;
  }
  // a face that is on the screen and not under something else at the table (a notice of the engine's that passes over it does not count: no second face for that)
  function seen(e, where) {
    if (!e || !e.isConnected) return null; const q = e.getBoundingClientRect(), doc = e.ownerDocument; if (!q.width || !q.height) return null;
    const top = doc.elementFromPoint && doc.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !doc.elementFromPoint || (top && !where.contains(top)) || (top && (e.contains(top) || top.contains(e))) ? e : null;
  }
  const TAIL = 11;          // how far the bubble stands from the face: its tail fills that
  function beside(where, el, face, o) {
    const win = where.ownerDocument.defaultView || root, still = !win.matchMedia || win.matchMedia('(prefers-reduced-motion:reduce)').matches;
    const R = where.getBoundingClientRect(), F = face.getBoundingClientRect(), f = { l: F.left - R.left, t: F.top - R.top, r: F.right - R.left, b: F.bottom - R.top }, cx = (f.l + f.r) / 2, cy = (f.t + f.b) / 2, mine = face.closest('.t-who') || face, edge = 8, words = el.lastElementChild;
    let own = mine; while (own.parentElement && own.parentElement !== where) { const q = own.parentElement.getBoundingClientRect(); if (q.width * q.height > R.width * R.height * .16) break; own = own.parentElement; }          // (the speaker's own corner of the table: to lie on that for a moment matters least)
    const clear = (o.clear || []).map(x => '.' + x), strong = ['.t-button', ...clear].join(',');
    const wordy = '.t-text, .t-count, .t-title', range = where.ownerDocument.createRange && where.ownerDocument.createRange(), lies = e => { if (range && range.getBoundingClientRect && e.matches(wordy) && !e.matches(strong)) { range.selectNodeContents(e); const q = range.getBoundingClientRect(); if (q.width) return q; } return e.getBoundingClientRect(); };          // (words: where they really stand, not the whole width of their line)
    const busy = [...where.querySelectorAll([strong, '.t-card, .t-text, .t-count, .t-title, .t-space, .t-art, [data-piece]'].join(','))].filter(e => !mine.contains(e) && !e.contains(mine) && !e.closest('.tl-say, [data-fx]')).map(e => {
      const q = lies(e); return { l: q.left - R.left, t: q.top - R.top, r: q.right - R.left, b: q.bottom - R.top, w: own.contains(e) ? .35 : e.matches(strong) ? 4 : e.matches(wordy) ? 1 : 3 };
    }).filter(q => q.r - q.l > 1 && q.b - q.t > 1 && (q.r - q.l < R.width * .6 || q.b - q.t < R.height * .5));
    let best = null; el.style.animation = 'none';          // (measured as it will lie there, not as it grows)
    for (const [size, wide] of [[16, 300], [16, 230], [15, 190], [14, 240], [14, 170], [13, 200], [13, 150]]) {
      el.style.fontSize = size + 'px'; el.style.maxWidth = wide + 'px'; el.style.left = '0'; el.style.top = '0'; el.style.width = ''; const full = el.offsetWidth; if (!full) break;
      const line = words.getBoundingClientRect().width, w = line ? Math.ceil(line) + 33 : full; el.style.width = w + 'px'; const h = el.offsetHeight;          // (no wider than its longest line: 16 of room and edge on each side, and a hair)
      // along the side of the face the bubble may slide, as long as its tail still meets the middle of the face
      for (const side of ['right', 'left', 'below', 'above']) for (const k of [.5, .3, .7, .15, .85]) {
        const flat = side === 'right' || side === 'left', x = side === 'right' ? f.r + TAIL : side === 'left' ? f.l - TAIL - w : Math.max(edge, Math.min(R.width - edge - w, cx - w * k)), y = side === 'below' ? f.b + TAIL : side === 'above' ? f.t - TAIL - h : Math.max(edge, Math.min(R.height - edge - h, cy - h * k));
        const out = Math.max(0, edge - x) + Math.max(0, x + w + edge - R.width) + Math.max(0, edge - y) + Math.max(0, y + h + edge - R.height), at = flat ? cy - y : cx - x; if (at < 14 || at > (flat ? h : w) - 14) { if (out || !best) continue; }
        let bad = out * 1000 + (16 - size) * 150 + Math.max(0, h / size - 4.9) * 900 + Math.abs(at / (flat ? h : w) - .5) * 900; for (const q of busy) bad += q.w * Math.max(0, Math.min(x + w, q.r) - Math.max(x, q.l)) * Math.max(0, Math.min(y + h, q.b) - Math.max(y, q.t));
        if (!best || bad < best.bad) best = { bad, x, y, w, h, side, size, wide, at: Math.max(14, Math.min((flat ? h : w) - 14, at)) };
      }
    }
    el.style.animation = '';
    if (best) {
      const s = best.side, set = (k, v) => el.style.setProperty(k, v), tx = s === 'right' ? 0 : s === 'left' ? best.w - 4 : best.at - 2, ty = s === 'below' ? 0 : s === 'above' ? best.h - 4 : best.at - 2;
      Object.assign(el.style, { fontSize: best.size + 'px', maxWidth: 'none', width: best.w + 'px', left: best.x + 'px', top: best.y + 'px' }); el.dataset.side = s;
      set('--tx', tx + 'px'); set('--ty', ty + 'px'); set('--ta', { right: 0, left: 180, below: 90, above: 270 }[s] + 'deg'); set('--ox', (s === 'right' ? -TAIL : s === 'left' ? best.w + TAIL : best.at) + 'px'); set('--oy', (s === 'below' ? -TAIL : s === 'above' ? best.h + TAIL : best.at) + 'px');
    }
    if (!still && face.animate) face.animate([{ transform: 'none' }, { transform: 'scale(1.14) rotate(-4deg)' }, { transform: 'scale(1.05) rotate(3deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    // it stays with the face (a table that is drawn again may have moved it), and goes when the face goes
    const end = Date.now() + (o.ms || 2600), gone = () => { el.classList.add('out'); win.setTimeout(() => el.remove(), 280); };
    (function keep() {
      if (!el.isConnected) return; const now = seen(o.from(), where); if (!now || Date.now() >= end || (o.during && !o.during())) return gone();
      const q = now.getBoundingClientRect(), A = where.getBoundingClientRect(), dx = (q.left + q.right) / 2 - A.left - cx, dy = (q.top + q.bottom) / 2 - A.top - cy; if (Math.hypot(dx, dy) > 60) return gone();          // (the table has another shape now)
      el.style.translate = Math.hypot(dx, dy) > 1 ? `${dx}px ${dy}px` : ''; win.setTimeout(keep, Math.min(90, Math.max(10, end - Date.now())));
    })();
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
