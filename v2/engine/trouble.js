/* =====================================================================
   TL TROUBLE: when something breaks, the player is told, instead of a tap that does nothing.
   app.js starts it for the running game:
     const T = TL.trouble.watch({ el, report(error) -> text, copy(title, text, why), changed() -> bool, name, onNew, reload })
   It hears every error no code caught (window error and unhandledrejection) and shows one small card at the bottom:
   what happened, the game as it stands is kept, Reload, and Copy a report (the error, the build and the whole game from its
   start, so it can be played again exactly). The same error is shown once; the card never covers the table.
     changed()   is the game in progress from before an update that changed its rules? Then the card says so instead, and
                 offers a new game (Patrick, 2026-12-25: say it only when the change really broke the game).
     T.card({ title, text, buttons: [{ label, go, run }] })   the same card for other news; T.close()
     T.show(error)                                            as if the page had thrown it
   What is not the game's: a browser extension's errors, a lost connection, sound the browser would not play yet.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const CSS = `
.tl-trouble { position: fixed; z-index: 10000; left: 50%; bottom: max(12px, env(safe-area-inset-bottom)); transform: translateX(-50%); width: min(460px, calc(100% - 24px)); box-sizing: border-box; padding: 14px 16px; border-radius: 18px; background: #2a1d1d; color: #fdf3ea; border: 2px solid #e0772a; box-shadow: 0 12px 40px rgba(0,0,0,.6); font: 16px/1.4 -apple-system, BlinkMacSystemFont, system-ui, sans-serif; }
.tl-trouble b { display: block; font-size: 19px; margin-bottom: 2px; }
.tl-trouble div { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.tl-trouble button { flex: 1 1 auto; min-height: 46px; padding: 0 14px; border: 0; border-radius: 12px; background: #4d3838; color: #fff; font: 700 16px -apple-system, system-ui, sans-serif; cursor: pointer; touch-action: manipulation; }
.tl-trouble button.go { background: #e0772a; color: #1b0f08; }`;
  const NOT_OURS = /ResizeObserver loop|^Script error\.?$|Failed to fetch|Load failed|NetworkError|network connection was lost|(chrome|moz|safari(-web)?)-extension:/i;
  const textOf = e => (e && e.message !== undefined ? (e.name && e.name !== 'Error' ? e.name + ': ' : '') + e.message : String(e));
  const ours = e => { const t = textOf(e) + ' ' + ((e && e.stack) || ''); return !(NOT_OURS.test(textOf(e)) || /-extension:/.test(t) || ['AbortError', 'NotAllowedError'].includes(e && e.name)); };
  // the error as a report holds it: its words and where it happened
  const describe = e => textOf(e) + (e && e.stack ? '\n' + String(e.stack).split('\n').filter(l => !l.includes(textOf(e))).slice(0, 8).map(l => l.trim().replace(/https?:\/\/[^/]+/g, '')).join('\n') : '');

  function watch(o) {
    const doc = root.document, seen = {};
    let box = null, last = null;
    if (!doc.getElementById('tl-trouble-css')) { const s = doc.createElement('style'); s.id = 'tl-trouble-css'; s.textContent = CSS; doc.head.appendChild(s); }
    const close = () => { if (box) box.remove(); box = null; };
    function card(c) {
      close();
      box = doc.createElement('section'); box.className = 'tl-trouble'; box.setAttribute('role', 'alert');
      box.innerHTML = `<b>${esc(c.title)}</b>${esc(c.text)}<div>${c.buttons.map((b, i) => `<button data-i="${i}"${b.go ? ' class="go"' : ''}>${esc(b.label)}</button>`).join('')}</div>`;
      // the game under it must not take these taps
      for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend']) box.addEventListener(t, e => e.stopPropagation());
      box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-i]'); if (!b) return; close(); const f = c.buttons[+b.dataset.i].run; if (f) f(); });
      doc.body.appendChild(box);
      return box;
    }
    const copy = { label: 'Copy a report', run: () => o.copy('Report', o.report(last), 'This holds the error and the game from its start, so it can be played again exactly. Copy it and send it with a sentence about what you did.') };
    function show(e) {
      if (!ours(e)) return false;
      const key = textOf(e); last = e; if (seen[key]) return false; seen[key] = true;
      if (root.console && e && e.stack) { /* the browser has written it to its own console already */ }
      let changed = false; try { changed = !!(o.changed && o.changed()); } catch (x) { changed = false; }
      if (changed) card({ title: 'The rules changed', text: (o.name || 'This game') + ' was updated since you started this game, and it can\u2019t go on under the new rules. Start a new game to play on.', buttons: [{ label: 'New game', go: true, run: o.onNew }, copy, { label: 'Not now' }] });
      else card({ title: 'Something went wrong', text: 'Your game is kept as it was before that. If it seems stuck, reload it.', buttons: [{ label: 'Reload', go: true, run: o.reload }, copy, { label: 'Carry on' }] });
      return true;
    }
    root.addEventListener('error', e => { if (e && (e.error || e.message)) show(e.error || e.message); });
    root.addEventListener('unhandledrejection', e => { show(e.reason); });
    return { show, card, close, get last() { return last; } };
  }
  TL.trouble = { watch, describe, ours };
})(typeof window !== 'undefined' ? window : globalThis);
