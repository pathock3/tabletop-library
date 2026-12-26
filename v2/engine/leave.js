/* =====================================================================
   TL LEAVE: the way back to the library, quick and never silent. Every game's library links are found by where they go.
   - Published, a link to …/index.html answers with a redirect first; the link goes straight to the folder instead.
     (The shelf itself then opens from the copy on the device: offline/sw.js.)
   - Until the library is there, the screen says it is opening. It shows after a moment, so a quick one does not flicker.
   ===================================================================== */
(function (root) {
  'use strict';
  const d = root.document; if (!d || !d.addEventListener) return;
  const WAIT = 150;
  let sign = null;
  const gone = () => { if (sign) sign.remove(); sign = null; };
  const isLibrary = a => { try { const u = new URL(a.href, root.location.href), up = new URL('../../', root.location.href); return u.origin === up.origin && u.pathname.replace(/index\.html$/, '') === up.pathname; } catch (e) { return false; } };
  function show() {
    if (sign || !d.body) return;
    sign = d.createElement('div'); sign.setAttribute('role', 'status'); sign.dataset.fx = '1';
    sign.innerHTML = '<style>@keyframes tl-leave-in{from{opacity:0}}@keyframes tl-leave-turn{to{transform:rotate(1turn)}}</style>'
      + '<span style="display:flex;align-items:center;gap:14px;padding:16px 24px;border-radius:18px;background:#271a12;border:1px solid #6a4a30;box-shadow:0 14px 40px rgba(0,0,0,.6)"><i style="width:24px;height:24px;border-radius:50%;border:4px solid #6a4a30;border-top-color:#f5a524;box-sizing:border-box;animation:tl-leave-turn .8s linear infinite"></i><span>Opening the library\u2026</span></span>';
    sign.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(8,5,3,.55);color:#f1e6d2;font:700 20px -apple-system,system-ui,sans-serif;animation:tl-leave-in .15s ' + WAIT + 'ms backwards';
    d.body.appendChild(sign);
    if (root.TL && root.TL.lang && root.TL.lang.t) { const s = sign.querySelector('span > span'); s.textContent = root.TL.lang.t(s.textContent) || s.textContent; }
  }
  d.addEventListener('click', e => {
    const a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !isLibrary(a)) return;
    if (/^https?:$/.test(root.location.protocol)) a.href = a.href.replace(/index\.html(?=$|[?#])/, '');
    show();
  });
  root.addEventListener('pageshow', e => { if (e.persisted) gone(); });          // (come back to with the Back button)
})(typeof window !== 'undefined' ? window : globalThis);
