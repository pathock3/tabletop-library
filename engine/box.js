/* =====================================================================
   TL BOX: a game's box in 3D, as it stands on the library's shelf: its art on the front with a border in the game's own colour, its
   name on the spine. Every box has the same size, depth and angle (Patrick, December 31, 2026). The library's page draws its shelf
   with it, and a game shows its own box when that turns gold or Midnight (medals.js).
     TL.box.html({ title, art: an SVG, colour, look })     look: '' its own colour | 'dust' never played: faded | 'gold' | 'platinum'
                                                      (platinum is called Midnight on the screen: a black box with a thin gold line round the picture, tiny gold stars and gold letters: Patrick, January 2, 2027)
     TL.box.css        for the page; --z on the box or around it: how big (1: 400 x 496)
     TL.box.fit(el)    once they are on the page: every name as big as its spine lets it be
     TL.box.art(id, page) -> Promise of { title, art, colour } or null: a game's box out of the library's page (its LIBRARY and BOX_ART
                       blocks, and covers/<id>.js), for a page that has only its own game
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = `.tlb { position: absolute; left: 0; bottom: 0; width: 400px; height: 496px; transform-origin: 0 100%; transform: scale(var(--z, 1)); perspective: 2300px; perspective-origin: 50% -6%; pointer-events: none; }
.tlb-b { position: absolute; inset: 0; transform-style: preserve-3d; transform: rotateY(31deg); --D: 118px;
  --front: linear-gradient(150deg, color-mix(in srgb, var(--c) 80%, #fff), var(--c) 35%, color-mix(in srgb, var(--c) 74%, #000)); --side: linear-gradient(90deg, color-mix(in srgb, var(--c) 58%, #000), color-mix(in srgb, var(--c) 82%, #000)); --top: linear-gradient(90deg, color-mix(in srgb, var(--c) 78%, #fff), color-mix(in srgb, var(--c) 90%, #fff)); --ink: #fff; --inksh: 0 2px 3px rgba(0,0,0,.55); }
.tlb-b > * { position: absolute; -webkit-backface-visibility: hidden; backface-visibility: hidden; }
.tlb-f { inset: 0; padding: 18px; border-radius: 0 5px 5px 0; background: var(--front); box-shadow: inset 0 0 0 2px rgba(255,255,255,.25), inset 0 -4px 5px rgba(0,0,0,.3); }
.tlb-a { position: relative; width: 100%; height: 100%; border-radius: 3px; overflow: hidden; box-shadow: 0 0 0 2.5px rgba(0,0,0,.45), 0 1px 0 4px rgba(255,255,255,.18); } .tlb-a svg { display: block; width: 100%; height: 100%; }
.tlb-a::after { content: ""; position: absolute; inset: 0; background: linear-gradient(118deg, rgba(255,255,255,.15), rgba(255,255,255,.03) 30%, transparent 31%); box-shadow: inset 0 0 18px rgba(0,0,0,.35); }
.tlb-l { top: 0; right: 100%; width: var(--D); height: 100%; transform-origin: 100% 50%; transform: rotateY(-90deg); background: var(--side); box-shadow: inset 0 0 0 2px rgba(255,255,255,.12); }
.tlb-l::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 17px; background: rgba(0,0,0,.32); border-right: 2px solid rgba(0,0,0,.55); }
.tlb-n { position: absolute; inset: 0 0 0 17px; display: flex; align-items: center; justify-content: center; writing-mode: vertical-rl; transform: rotate(180deg); font: 900 50px/1 -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif; color: var(--ink); text-shadow: var(--inksh); white-space: nowrap; }
.tlb-n span { display: block; transform: scaleX(var(--w, 1)); text-transform: uppercase; letter-spacing: .02em; }
.tlb-t { left: 0; bottom: 100%; width: 100%; height: var(--D); transform-origin: 50% 100%; transform: rotateX(90deg); background: var(--top); } .tlb-t::after { content: ""; position: absolute; inset: 0 0 auto; height: 17px; background: rgba(0,0,0,.3); }
.tlb-b > .tlb-s { left: -20px; top: 100%; width: calc(100% + 50px); height: calc(var(--D) + 40px); transform-origin: 50% 0; transform: translateZ(22px) rotateX(-90deg); background: rgba(0,0,0,.62); filter: blur(12px); -webkit-backface-visibility: visible; backface-visibility: visible; }
.tlb.dust .tlb-b > :not(.tlb-s) { filter: saturate(.28) brightness(.72) contrast(.88); }
.tlb.gold .tlb-b { --front: linear-gradient(125deg, #8a5a0c 0, #f7d774 13%, #fff6c9 20%, #d99f27 32%, #a66e12 46%, #ffe58f 60%, #fffbe0 66%, #d89b22 78%, #8d5c0e 100%); --side: linear-gradient(175deg, #d9a336, #f6d779 22%, #c08720 50%, #e5b548 75%, #96640f); --top: linear-gradient(100deg, #ffe99b, #fff8d6 45%, #e9b941); --ink: #4a2b00; --inksh: 0 2px 0 rgba(255,245,200,.7); }
.tlb.platinum .tlb-b { --front: linear-gradient(125deg, #050507 0, #15141a 11%, #55535f 18%, #16151b 26%, #060608 46%, #383643 59%, #121117 67%, #040405 100%); --side: linear-gradient(175deg, #0b0b0e, #2b2a33 18%, #08080a 42%, #1d1c23 72%, #050506); --top: linear-gradient(100deg, #2b2a32, #56545f 45%, #1b1a20); --ink: #f6cd5c; --inksh: 0 2px 2px #000; }
.tlb-m { position: absolute; inset: 0; width: 100%; height: 100%; } .tlb-l .tlb-m { fill: #ffe08a; }`;
  // Midnight's trim: one thin gold line round the picture, on the border, and tiny gold stars outside it and at both ends of the spine. It stands still and never touches the picture
  const star = ([x, y, r]) => { const q = r * .12; return `M${x} ${y - r}Q${x + q} ${y - q} ${x + r} ${y}Q${x + q} ${y + q} ${x} ${y + r}Q${x - q} ${y + q} ${x - r} ${y}Q${x - q} ${y - q} ${x} ${y - r}Z`; };
  const stars = list => `<path d="${list.map(star).join('').replace(/\d+\.\d+/g, v => String(+(+v).toFixed(1)))}"/>`;
  const AROUND = [[38, 7, 6], [120, 7, 3.6], [204, 7, 5], [290, 7, 3.6], [366, 7, 6], [7, 74, 3.6], [7, 158, 6], [7, 246, 3.6], [7, 330, 5], [7, 420, 3.6], [393, 92, 5], [393, 176, 3.6], [393, 262, 6], [393, 346, 3.6], [393, 432, 5], [46, 489, 5], [130, 489, 3.6], [222, 489, 6], [306, 489, 3.6], [374, 489, 5]];
  const TRIM = `<svg class="tlb-m" viewBox="0 0 400 496" fill="#ffe08a" aria-hidden="true"><rect x="16" y="16" width="368" height="464" rx="4" fill="none" stroke="#f6cf62" stroke-width="4"/>${stars(AROUND)}</svg>`, ENDS = `<svg class="tlb-m" viewBox="0 0 118 496" aria-hidden="true">${stars([[67, 15, 9], [67, 481, 9]])}</svg>`;
  const spine = title => String(title).replace(/\s*\([^)]*\)\s*$/, '');          // (what stands in brackets behind a name has no room there)
  const html = b => { const look = b.look || '', night = look === 'platinum'; return `<div class="tlb ${look}" style="--c:${esc(b.colour || '#d9953a')}"><div class="tlb-b"><div class="tlb-s"></div><div class="tlb-t"></div><div class="tlb-l">${night ? ENDS : ''}<div class="tlb-n"><span>${esc(spine(b.title))}</span></div></div><div class="tlb-f"><div class="tlb-a">${b.art.replace(/<svg /, '<svg preserveAspectRatio="xMidYMid slice" ')}</div>${night ? TRIM : ''}</div></div></div>`; };
  function fit(el) {
    for (const n of el.querySelectorAll('.tlb-n')) {
      const e = n.firstElementChild; let z = 62; n.style.fontSize = z + 'px';
      const long = e.offsetHeight; if (long > 440) { z = Math.max(26, Math.floor(z * 440 / long)); n.style.fontSize = z + 'px'; while (z > 26 && e.offsetHeight > 440) n.style.fontSize = --z + 'px'; }
      n.style.setProperty('--w', Math.min(1.75, 82 / (z * .74)).toFixed(2));
    }
  }
  function art(id, page) {
    if (!root.fetch || !root.DOMParser) return Promise.resolve(null);
    const text = url => root.fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.text(); });
    return text(page).then(html => {
      const d = new root.DOMParser().parseFromString(html, 'text/html'), of = q => d.getElementById(q).textContent;
      const x = new Function(of('data') + '\n' + of('box-art') + '\nreturn { LIBRARY, BOX_ART };')(), g = x.LIBRARY.games.find(q => q.id === id), box = { title: g.title, colour: g.accent };
      if (x.BOX_ART[g.art]) return Object.assign(box, { art: x.BOX_ART[g.art]() });
      const from = [...d.querySelectorAll('script[src]')].map(e => e.getAttribute('src')).find(s => s === 'covers/' + id + '.js' || /^files\/shelf-/.test(s));          // (published, every cover is in one file)
      return text(new URL(from, new URL(page, root.location.href)).href).then(js => Object.assign(box, { art: new Function('const COVERS = {};\n' + js + '\nreturn COVERS;')()[id] })).then(b => (b.art ? b : null));
    }).catch(() => null);
  }
  TL.box = { html, css, fit, art };
})(typeof window !== 'undefined' ? window : globalThis);
