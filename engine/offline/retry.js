/* TL FILES: what a published page does when its engine, its game file or the shelf's covers do not arrive (the connection dropped, or
   the page was opened in the seconds while a new version was going live). tools/build.js pastes this before those
   scripts, whose tags call tlFileMissing() when they fail. It opens the page again by itself, twice at most, then says
   what happened with a button. The page's other scripts can do nothing without the file, so nothing else is running. */
function tlFileMissing() {
  if (tlFileMissing.on) return; tlFileMissing.on = true;
  var KEY = 'tl-file-retry', now = Date.now(), s = null;
  try { s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { /* none */ }
  if (!s || now - s.at > 60000) s = { n: 0, at: now };
  var again = function () { location.reload(); };
  if (navigator.onLine !== false && s.n < 2) {
    var kept = false; s.n++; try { sessionStorage.setItem(KEY, JSON.stringify(s)); kept = true; } catch (e) { /* cannot count the tries: ask instead */ }
    if (kept) { setTimeout(again, 1500 * s.n); return; }
  }
  var box = document.createElement('div');
  box.setAttribute('role', 'alert');
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;background:#1b130e;color:#f4ecd6;font:20px/1.45 -apple-system,system-ui,sans-serif;text-align:center';
  box.innerHTML = '<b style="font-size:26px">This didn\u2019t finish loading</b><span style="max-width:26em">Your saved games are safe. Check the internet connection and try again.</span><button style="height:clamp(48px,7.32vmin,64px);padding:0 28px;border:0;border-radius:clamp(12px,1.9vmin,17px);background:#e0772a;color:#1b130e;font:700 20px -apple-system,system-ui,sans-serif">Try again</button>';
  box.querySelector('button').addEventListener('click', function () { try { sessionStorage.removeItem(KEY); } catch (e) { /* fine */ } again(); });
  document.body.appendChild(box);
}
