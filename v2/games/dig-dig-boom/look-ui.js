/* Dig Dig BOOM!: the v1 screens (games/dig-dig-boom/index.html: its icon drawings, its ui and solo scripts), made by
   look-ui.build.js with the changes in look-ui.patches.json. Do not edit by hand: change the patch list and run the builder. */
window.DigDigBoomLookSVG = "<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\">\n  <defs>\n    <filter id=\"deut\"><feColorMatrix type=\"matrix\" values=\"0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0\"/></filter>\n    <filter id=\"prot\"><feColorMatrix type=\"matrix\" values=\"0.152 1.053 -0.205 0 0  0.115 0.786 0.099 0 0  -0.004 -0.048 1.052 0 0  0 0 0 1 0\"/></filter>\n    <!-- resource icons: each has its own SILHOUETTE as well as its colour -->\n    <symbol id=\"i-heart\" viewBox=\"0 0 24 24\"><path d=\"M12 21.2S3.4 15.9 2.4 9.9C1.8 6.2 4.2 3.6 7.2 3.6c2 0 3.7 1 4.8 2.6 1.1-1.6 2.8-2.6 4.8-2.6 3 0 5.4 2.6 4.8 6.3-1 6-9.6 11.3-9.6 11.3z\" fill=\"#e8344e\" stroke=\"#5c0c1a\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M6.4 8.2c.3-1.3 1.2-2 2.4-2\" fill=\"none\" stroke=\"#ffd0d6\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></symbol>\n    <symbol id=\"i-extraroll\" viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"4.5\" fill=\"#2eaf68\" stroke=\"#0b4727\" stroke-width=\"1.6\"/><g fill=\"#fff\"><circle cx=\"8\" cy=\"8\" r=\"1.7\"/><circle cx=\"16\" cy=\"8\" r=\"1.7\"/><circle cx=\"12\" cy=\"12\" r=\"1.7\"/><circle cx=\"8\" cy=\"16\" r=\"1.7\"/><circle cx=\"16\" cy=\"16\" r=\"1.7\"/></g></symbol>\n    <symbol id=\"i-grit\" viewBox=\"0 0 24 24\"><g fill=\"#e8731a\" stroke=\"#6a2a05\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M4.6 10.4V8.6a2.1 2.1 0 0 1 4.2 0 2.1 2.1 0 0 1 4.2 0 2.1 2.1 0 0 1 4.2 0 2.1 2.1 0 0 1 2.6 2v4.6c0 3.4-2.7 6.2-6.1 6.2h-2.6c-3.4 0-6.5-2.7-6.5-6.2z\"/><path d=\"M8.8 8.6v3.6M13 8.6v3.6M17.2 8.6v3.6\" fill=\"none\"/><path d=\"M4.6 12.4c1.6 1.6 4.1 2.2 6.6 1.6\" fill=\"none\"/></g></symbol>\n    <symbol id=\"i-damage\" viewBox=\"0 0 24 24\"><path d=\"M12 1.5l2.6 5.6 5.7-2.6-1.9 6 5.7 2.4-5.9 1.9 1.8 6-5.4-3.2L12 22.5l-1.5-5.4-5.4 3.2 1.8-6-5.9-1.9 5.7-2.4-1.9-6 5.7 2.6z\" fill=\"#d6141f\" stroke=\"#4a0509\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"12\" cy=\"12\" r=\"3.2\" fill=\"#ffd0a8\"/></symbol>\n    <symbol id=\"i-gem\" viewBox=\"0 0 24 24\"><path d=\"M6 3.5h12l4 5.5-10 12L2 9z\" fill=\"#2fb7e6\" stroke=\"#0a3f66\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M2 9h20M9 3.5L7.5 9 12 21M15 3.5L16.5 9 12 21\" fill=\"none\" stroke=\"#e8fbff\" stroke-width=\"1.2\" stroke-linejoin=\"round\" opacity=\".85\"/></symbol>\n    <!-- card type icons -->\n    <symbol id=\"gem-kite\" viewBox=\"0 0 24 24\"><path d=\"M6 3.5h12l4 5.5-10 12L2 9z\" fill=\"var(--g)\" stroke=\"var(--gd)\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M6 3.5L9 9h6l3-5.5M2 9h20M9 9l3 12 3-12\" fill=\"var(--gl)\" fill-opacity=\".35\" stroke=\"var(--gl)\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M7.4 5.2l1.4 2.6\" stroke=\"#fff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></symbol>\n    <symbol id=\"gem-octagon\" viewBox=\"0 0 24 24\"><path d=\"M8 2.8h8L21.2 8v8L16 21.2H8L2.8 16V8z\" fill=\"var(--g)\" stroke=\"var(--gd)\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M8.6 7h6.8l1.6 1.6v6.8L15.4 17H8.6L7 15.4V8.6z\" fill=\"var(--gl)\" fill-opacity=\".4\" stroke=\"var(--gl)\" stroke-width=\"1\"/><path d=\"M8 2.8L8.6 7M16 2.8l-.6 4.2M21.2 8L17 8.6M21.2 16L17 15.4M16 21.2l-.6-4.2M8 21.2l.6-4.2M2.8 16L7 15.4M2.8 8L7 8.6\" stroke=\"var(--gl)\" stroke-width=\".9\"/><path d=\"M5.6 6.2l1.6-1.6\" stroke=\"#fff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></symbol>\n    <symbol id=\"gem-triangle\" viewBox=\"0 0 24 24\"><path d=\"M12 2.8l9.6 17H2.4z\" fill=\"var(--g)\" stroke=\"var(--gd)\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M12 8.6l4.8 8.4H7.2z\" fill=\"var(--gl)\" fill-opacity=\".45\" stroke=\"var(--gl)\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M12 2.8v5.8M2.4 19.8l4.8-2.8M21.6 19.8L16.8 17\" stroke=\"var(--gl)\" stroke-width=\".9\"/><path d=\"M9.2 9.4l1.2-2\" stroke=\"#fff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></symbol>\n    <symbol id=\"gem-round\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9.6\" fill=\"var(--g)\" stroke=\"var(--gd)\" stroke-width=\"1.7\"/><circle cx=\"12\" cy=\"12\" r=\"5.3\" fill=\"var(--gl)\" fill-opacity=\".4\" stroke=\"var(--gl)\" stroke-width=\"1\"/><path d=\"M12 2.4v4.3M12 17.3v4.3M2.4 12h4.3M17.3 12h4.3M5.2 5.2l3.1 3.1M15.7 15.7l3.1 3.1M18.8 5.2l-3.1 3.1M8.3 15.7l-3.1 3.1\" stroke=\"var(--gl)\" stroke-width=\".9\"/><path d=\"M6.4 8.4a6.4 6.4 0 0 1 3-3\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></symbol>\n    <symbol id=\"gem-hexagon\" viewBox=\"0 0 24 24\"><path d=\"M12 2.2l8.6 5v9.6l-8.6 5-8.6-5V7.2z\" fill=\"var(--g)\" stroke=\"var(--gd)\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M12 7l4.3 2.5v5L12 17l-4.3-2.5v-5z\" fill=\"var(--gl)\" fill-opacity=\".4\" stroke=\"var(--gl)\" stroke-width=\"1\"/><path d=\"M12 2.2V7M20.6 7.2l-4.3 2.3M20.6 16.8l-4.3-2.3M12 21.8V17M3.4 16.8l4.3-2.3M3.4 7.2l4.3 2.3\" stroke=\"var(--gl)\" stroke-width=\".9\"/><path d=\"M6.4 7.8l2-1.2\" stroke=\"#fff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></symbol>\n    <symbol id=\"gem-drop\" viewBox=\"0 0 24 24\"><path d=\"M12 2.2C12.9 5.3 20 10.4 20 15.3a8 8 0 0 1-16 0C4 10.4 11.1 5.3 12 2.2z\" fill=\"var(--g)\" stroke=\"var(--gd)\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M12 8c3 2.5 4.8 4.4 4.8 7.1a4.8 4.8 0 0 1-9.6 0C7.2 12.4 9 10.5 12 8z\" fill=\"var(--gl)\" fill-opacity=\".4\" stroke=\"var(--gl)\" stroke-width=\"1\"/><path d=\"M12 2.2V8M4.6 17.6l3.2-1.8M19.4 17.6l-3.2-1.8\" stroke=\"var(--gl)\" stroke-width=\".9\"/><path d=\"M7.4 14.6a4.8 4.8 0 0 1 1.2-3\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></symbol>\n    <symbol id=\"m-slime\" viewBox=\"0 0 24 24\"><path d=\"M3.5 19.5C2.6 12.8 5.4 6 12 6s9.4 6.8 8.5 13.5c-1.1 1.3-2.2 2-3.4 1.3-1-.6-1.7-.6-2.6 0-1.1.7-1.8.7-2.5 0-.8-.6-1.5-.6-2.3 0-.8.7-1.5.7-2.5 0-.9-.6-1.6-.6-2.6 0-1.2.7-2.3 0-3.5-1.3z\" fill=\"currentColor\"/><path d=\"M12 6V3.2M9.5 3.4h5\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"12\" cy=\"3\" r=\"1.5\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12.6\" r=\"4.4\" fill=\"#fffaf0\"/><circle cx=\"12.8\" cy=\"13.2\" r=\"2.2\" fill=\"#1d1712\"/><circle cx=\"13.5\" cy=\"12.4\" r=\".7\" fill=\"#fff\"/></symbol>\n    <symbol id=\"m-shroom\" viewBox=\"0 0 24 24\"><path d=\"M2.8 12.6C2.8 7 6.9 3 12 3s9.2 4 9.2 9.6c0 .8-.6 1.4-1.4 1.4H4.2c-.8 0-1.4-.6-1.4-1.4z\" fill=\"currentColor\"/><path d=\"M8.2 14h7.6v4.9c0 1.4-1.7 2.5-3.8 2.5s-3.8-1.1-3.8-2.5z\" fill=\"currentColor\"/><circle cx=\"8\" cy=\"8.4\" r=\"1.7\" fill=\"#fffaf0\" opacity=\".9\"/><circle cx=\"14.8\" cy=\"6.6\" r=\"1.3\" fill=\"#fffaf0\" opacity=\".9\"/><circle cx=\"17.6\" cy=\"10.6\" r=\"1.1\" fill=\"#fffaf0\" opacity=\".9\"/><circle cx=\"10.3\" cy=\"17\" r=\"1.1\" fill=\"#fffaf0\"/><circle cx=\"13.7\" cy=\"17\" r=\"1.1\" fill=\"#fffaf0\"/><path d=\"M9.7 18.6c1.4.9 3.2.9 4.6 0\" fill=\"none\" stroke=\"#fffaf0\" stroke-width=\"1\" stroke-linecap=\"round\"/></symbol>\n    <symbol id=\"m-skull\" viewBox=\"0 0 24 24\"><path d=\"M12 2.6c-4.7 0-8.3 3.3-8.3 7.8 0 2.6 1.3 4.6 3.1 5.7V21h2.3v-2.2h1.3V21h2.3v-2.2h1.3V21h2.3v-4.9c1.8-1.1 3.1-3.1 3.1-5.7 0-4.5-3.6-7.8-8.4-7.8z\" fill=\"currentColor\"/><circle cx=\"8.4\" cy=\"10.6\" r=\"2.4\" fill=\"#fffaf0\"/><circle cx=\"15.6\" cy=\"10.6\" r=\"2.4\" fill=\"#fffaf0\"/><path d=\"M12 12.6l-1.3 2.4h2.6z\" fill=\"#fffaf0\"/></symbol>\n    <symbol id=\"t-treasure\" viewBox=\"0 0 24 24\"><path d=\"M3 11V8a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v3z\" fill=\"currentColor\"/><rect x=\"3\" y=\"11\" width=\"18\" height=\"10\" rx=\"1.5\" fill=\"currentColor\" opacity=\".78\"/><rect x=\"10\" y=\"9\" width=\"4\" height=\"6\" rx=\"1\" fill=\"#fffaf0\" stroke=\"#1d1712\" stroke-width=\"1.2\"/></symbol>\n    <symbol id=\"t-immediate\" viewBox=\"0 0 24 24\"><path d=\"M13.5 1.5L4 13.5h6l-1.6 9L20 9.8h-6.4z\" fill=\"currentColor\" stroke=\"#1d1712\" stroke-width=\"1\" stroke-linejoin=\"round\"/></symbol>\n    <symbol id=\"t-power\" viewBox=\"0 0 24 24\"><g fill=\"currentColor\" stroke=\"#1d1712\" stroke-width=\"1.1\" stroke-linejoin=\"round\"><rect x=\"3.2\" y=\"9\" width=\"17.6\" height=\"9.2\" rx=\"3.2\"/><rect x=\"3.8\" y=\"4.6\" width=\"4\" height=\"7\" rx=\"2\"/><rect x=\"8.2\" y=\"3.6\" width=\"4\" height=\"8\" rx=\"2\"/><rect x=\"12.6\" y=\"3.6\" width=\"4\" height=\"8\" rx=\"2\"/><rect x=\"17\" y=\"4.6\" width=\"3.6\" height=\"7\" rx=\"1.8\"/><rect x=\"6\" y=\"12\" width=\"8.6\" height=\"3.8\" rx=\"1.9\"/><rect x=\"6.2\" y=\"18.2\" width=\"11.6\" height=\"3.6\" rx=\"1\"/></g></symbol>\n    <symbol id=\"t-consumable\" viewBox=\"0 0 24 24\"><g fill=\"currentColor\" stroke=\"#1d1712\" stroke-width=\"1.2\" stroke-linejoin=\"round\"><path d=\"M9.3 2h5.4v3.4l4 7.2a4.7 4.7 0 0 1-4.1 7H9.4a4.7 4.7 0 0 1-4.1-7l4-7.2z\"/></g><path d=\"M7.4 12h9.2M10 2h4\" stroke=\"#1d1712\" stroke-width=\"1.3\" fill=\"none\" stroke-linecap=\"round\"/></symbol>\n    <symbol id=\"t-ongoing\" viewBox=\"0 0 24 24\"><path d=\"M12 12c-1.6-2.8-3.2-4.6-5.4-4.6-2.4 0-4.2 1.9-4.2 4.6s1.8 4.6 4.2 4.6c2.2 0 3.8-1.8 5.4-4.6s3.2-4.6 5.4-4.6c2.4 0 4.2 1.9 4.2 4.6s-1.8 4.6-4.2 4.6c-2.2 0-3.8-1.8-5.4-4.6z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linejoin=\"round\"/></symbol>\n    <symbol id=\"t-monster\" viewBox=\"0 0 24 24\"><path d=\"M3 4l4 3.2h10L21 4l-1.2 6.4c.5 1.2.7 2.4.7 3.6 0 4.4-3.8 8-8.5 8S3.5 18.4 3.5 14c0-1.2.2-2.4.7-3.6z\" fill=\"currentColor\"/><circle cx=\"8.6\" cy=\"12\" r=\"1.8\" fill=\"#fffaf0\"/><circle cx=\"15.4\" cy=\"12\" r=\"1.8\" fill=\"#fffaf0\"/><path d=\"M8 17.5l1.4 2.4 1.3-2.4 1.3 2.4 1.3-2.4 1.4 2.4L16 17.5\" fill=\"#fffaf0\" stroke=\"#1d1712\" stroke-width=\".8\" stroke-linejoin=\"round\"/></symbol>\n    <!-- header patterns: a second, non-colour cue for every type -->\n    <pattern id=\"p-treasure\" width=\"10\" height=\"10\" patternUnits=\"userSpaceOnUse\"><circle cx=\"5\" cy=\"5\" r=\"1.6\" fill=\"#fff\" opacity=\".35\"/></pattern>\n    <pattern id=\"p-immediate\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(45)\"><rect width=\"4\" height=\"12\" fill=\"#000\" opacity=\".14\"/></pattern>\n    <pattern id=\"p-power\" width=\"14\" height=\"10\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 8l7-6 7 6\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.6\" opacity=\".3\"/></pattern>\n    <pattern id=\"p-consumable\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\"><circle cx=\"3\" cy=\"3\" r=\"1.5\" fill=\"#fff\" opacity=\".3\"/><circle cx=\"9\" cy=\"8\" r=\"1\" fill=\"#fff\" opacity=\".3\"/></pattern>\n    <pattern id=\"p-ongoing\" width=\"10\" height=\"7\" patternUnits=\"userSpaceOnUse\"><rect y=\"0\" width=\"10\" height=\"2\" fill=\"#000\" opacity=\".12\"/></pattern>\n    <pattern id=\"p-monster\" width=\"12\" height=\"10\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 10l3-8 3 8 3-8 3 8\" fill=\"none\" stroke=\"#000\" stroke-width=\"1.4\" opacity=\".2\"/></pattern>\n  </defs>\n</svg>";
const DDBLookKey = k => 'tl2-dig-dig-boom-look-' + k;          // (v2's own storage keys)
// ---- the ui script ----

(() => {
  'use strict';
  const D = DDB, E = Engine, C = D.card;
  let $app = document.getElementById('app');
  // Which build is this? tools/build.js stamps the commit/branch; an unbuilt file says so.
  const BUILD = (() => { const m = document.querySelector('meta[name=build]'); const v = m ? m.content : ''; return !v || v.startsWith('__') ? 'local file' : v; })();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const u = n => `calc(var(--u) * ${n})`;
  document.body.dataset.mode = location.hash === '#cards' ? 'cards' : 'play';
  const state = { all: [], source: '', status: 'loading', error: '', view: 'color', filter: 'all' };

  // ---------------- the cards ----------------
  // (v2.7.1) The cards are in the game's own file (DDB.cards); nothing is read from a sheet or the network.
  async function load(force) {
    if (!state.all.length || force) { state.all = E.cards(); state.source = 'built-in'; state.status = 'ok'; state.error = ''; }
    render(); document.dispatchEvent(new Event('ddb-cards'));
  }
  const setMode = m => { document.body.dataset.mode = m; if (m === 'cards') render(); else document.dispatchEvent(new Event('ddb-mode')); };
  window.DigDigBoomUI = { state, load, render: () => render(), setMode, build: BUILD, api: {}, fromLibrary: () => fromLibrary() };

  // ---------------- icons ----------------
  const ic = (code, extra = '') => `<svg class="ic" viewBox="0 0 24 24" aria-label="${code}"${extra}><use href="#${D.iconCodes[code] || 'i-' + code}"/></svg>`;
  const textHTML = (text) => E.tokens(text, D.iconCodes).map(t => t.t === 'icon' ? ic(t.v) : esc(t.v)).join('').replace(/ (<svg)/g, '\u00a0$1').replace(/(<svg[^>]*>.*?<\/svg>)([,.;:])/g, '<span class="nw">$1$2</span>');          // an icon stays with the word before it: never a line of its own
  const typeName = t => (D.types[t] && D.types[t].label) || t;          // the word on a card: Consumable cards are called Single-Use
  const typeIcon = (type, size, color) => `<svg viewBox="0 0 24 24" style="width:${size};height:${size};color:${color}" aria-hidden="true"><use href="#${D.types[type].icon}"/></svg>`;

  // ---------------- text fitting (measured in the browser, at 1 px per unit) ----------------
  const meas = document.createElement('div'); meas.className = 'meas'; document.body.appendChild(meas);
  function fitsBox(html, w, h, size) {
    meas.style.width = w + 'px'; meas.style.fontSize = size + 'px'; meas.innerHTML = html;
    return meas.scrollHeight <= h + 0.5;
  }
  const fitFont = (html, w, h, lo = 10, hi = 44) => E.largestFitting(s => fitsBox(html, w, h, s), lo, hi, 0.25);
  function fitWidth(text, weight, maxSize, boxW, minSize = 12) {
    meas.style.width = 'auto'; meas.style.whiteSpace = 'nowrap'; meas.style.fontWeight = weight;
    let s = maxSize;
    for (; s > minSize; s -= 0.5) { meas.style.fontSize = s + 'px'; meas.textContent = text; if (meas.scrollWidth <= boxW) break; }
    meas.style.whiteSpace = ''; meas.style.fontWeight = '';
    return s;
  }

  // A card name in a box: one line when it fits at a good size, otherwise two lines split near the middle.
  function nameBlock(name, x, y, w, h, maxSize, minOne, onBand = true) {
    const cls = onBand ? 'name band' : 'name';
    const one = fitWidth(name, 800, maxSize, w, 11);
    if (one >= minOne || !/ /.test(name)) return box(x, y, w, h, cls, `font-size:${u(one)};display:flex;align-items:center`, `<span>${esc(name)}</span>`);
    const words = name.split(' '); let best = 1, bd = 1e9;
    for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } }
    const l1 = words.slice(0, best).join(' '), l2 = words.slice(best).join(' ');
    const sz = Math.min(fitWidth(l1, 800, maxSize * 0.82, w, 11), fitWidth(l2, 800, maxSize * 0.82, w, 11), h / 2 / 0.98 * 0.9);
    return box(x, y, w, h, cls, `font-size:${u(sz)};display:flex;flex-direction:column;justify-content:center;line-height:.98`, `<span>${esc(l1)}</span><span>${esc(l2)}</span>`);
  }

  // ---------------- the card design: Top Tab ----------------
  // A coloured border and header with the type icon, the name, the type word and (Power) the number. Compact art hands its height to the rules text.
  // Treasure and Monster cards put what matters — gems worth and damage — in very large type: a Geode is stat 3, a Monster stat 1.
  const R2 = {
    textBox: () => ({ w: 197, h: 232 }),                       // no art on Power, Immediate and Ongoing cards: the rules text gets the whole body of the card
  };
  // The gem a Geode shows: by its copy number (the card's uid in play).
  const gemAt = n => D.gems[Math.abs(Math.floor(Number(n) || 0)) % D.gems.length];
  const gemOf = (c, n) => c.type === 'Treasure' ? gemAt(n !== undefined ? n : c.uid) : null;
  const gemSvg = (g, sz, extra = '') => `<svg viewBox="0 0 24 24" style="--g:${g.color};--gl:${g.light};--gd:${g.dark};width:${sz};height:${sz};flex:none;${extra}"><use href="#gem-${g.cut}"/></svg>`;
  function tab(c, W, gem) {
    const t = gem ? { ...typeColors(c), color: gem.color, on: gem.on } : typeColors(c);
    let s = box(0, 0, W, 375, '', 'background:#14110e');          // every card has the same black trim; the type's colour fills the card inside it
    s += box(21, 21, W - 42, 375 - 42, '', `background:${t.color};border-radius:${u(13)}`);
    s += box(28, 28, W - 56, 64, 'band', `background:${t.color};--on:${t.on};border-radius:${u(7)};border:${u(2.5)} solid rgba(20,17,14,.7)`);
    s += box(33, 36, 46, 46, 'disc', '', typeIcon(c.type, '78%', '#1d1712'));
    const loot = c.type === 'Monster' && !c.bonus ? E.lootOf(c.text) : 0, pays = c.type === 'Treasure', nw = c.number === null && !pays && !loot ? W - 56 - 62 : W - 56 - 62 - 50;
    if (c.type === 'Monster') s += nameBlock(c.name, 86, 33, nw, 52, 32, 17.5);          // a Monster's name says what it is: no type line under it
    else {
      s += nameBlock(c.name, 86, 34, nw, 38, 30, 17.5);
      s += box(86, 72, nw, 15, 'typeword band', `font-size:${u(14)}`, esc(typeName(c.type)));
    }
    s += powerBadge(W - 28 - 50, 35, 44, c);
    if (pays) s += gemBadge(W - 28 - 50, 35, 44, c, gem, E.gemWorth(c.text));
    if (loot) s += gemBadge(W - 28 - 46, 36, 40, c, null, loot);          // a Monster's Loot: the same gem, in the same corner as a Geode's, a little smaller
    return s;
  }
  const gemIcon = (sz, extra = '') => `<svg viewBox="0 0 24 24" style="width:${u(sz)};height:${u(sz)};flex:none;${extra}"><use href="#i-gem"/></svg>`;
  const dmgIcon = sz => `<svg viewBox="0 0 24 24" style="width:${u(sz)};height:${u(sz)};flex:none"><use href="#i-damage"/></svg>`;
  function stepTiles(steps, x, y, w, h, fs, cur) {          // cur: which step this Monster is on (1 = the first), or undefined
    const n = steps.length, gap = 8, tw = (w - gap * (n - 1)) / n;
    return steps.map((v, i) => {
      const on = cur === undefined || cur === i + 1, now = cur === i + 1;
      return box(x + i * (tw + gap), y, tw, h, '', `background:${on ? '#cf2f2f' : '#8a6b68'};color:#fff;border-radius:${u(10)};border:${u(3)} solid #1d1712;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:${u(fs)};${now ? `box-shadow:0 0 0 ${u(4)} #fff,0 0 0 ${u(8)} #1d1712;z-index:2` : ''}`, String(v));
    }).join('');
  }
  function buildR2(c, tw, art, stat, step, gemIdx) {
    const W = 275, gem = gemOf(c, gemIdx);
    let s = tab(c, W);
    if (c.type !== 'Treasure') s += box(28, 98, W - 56, 250, 'paper', `border-radius:${u(8)};border:${u(2)} solid rgba(20,17,14,.55)`);          // the white text box
    const steps = c.type === 'Monster' ? E.damageSteps(c.text) : null, worth = c.type === 'Treasure' ? E.gemWorth(c.text) : null;
    const isStat = steps || worth !== null;
    if (!isStat) {
      return s + box(39, 104, 197, 232, 'text', `font-size:${u(tw)};display:flex;align-items:center`, `<div style="width:100%">${textHTML(c.text)}</div>`);
    }
    if (c.type === 'Treasure') {          // a Geode is one giant section: the count and the gem ARE the art, on the gem's own colour (the trim and header stay brown)
      const g = gem || { color: '#2fb7e6', light: '#bfeaff', dark: '#0a3f66', cut: null };
      const sp = (st) => `<span class="sp" style="${st}">✦</span>`;
      return s + box(28, 100, W - 56, 244, 'gemtile', `background:radial-gradient(circle at 70% 36%, #fff 0, ${g.light} 38%, ${g.color} 100%);border:${u(3)} solid ${g.dark};border-radius:${u(10)};display:flex;align-items:center;justify-content:center;gap:${u(4)};font-weight:900;font-size:${u(130)};line-height:1;color:#1d1712;overflow:hidden`,
        `<span style="flex:none">${worth}</span>${gem ? gemSvg(gem, u(108), 'filter:drop-shadow(0 ' + u(4) + ' ' + u(4) + ' rgba(0,0,0,.35))') : gemIcon(108)}${sp(`left:${u(12)};top:${u(10)};font-size:${u(22)}`)}${sp(`right:${u(14)};top:${u(26)};font-size:${u(14)}`)}${sp(`right:${u(22)};bottom:${u(14)};font-size:${u(20)}`)}${sp(`left:${u(20)};bottom:${u(24)};font-size:${u(12)}`)}`);
    }
    const gems = c.type === 'Monster' ? (c.bonus ? D.rules.beyond.gems : D.rules.survivedGems) : worth;                       // what a Monster is worth when survived comes from the rules (a Bonus Monster is worth more)
    const worthTxt = c.type === 'Monster' ? '' : 'each';          // a Monster is simply worth a gem: you can only bank once you have survived it
    if (stat === 1) {          // Monster: art on top, the damage ladder in big tiles, and a strip along the bottom for what it is worth
      s += artBox(28, 100, W - 56, 118, c);
      if (steps) {
        if (c.bonus) s += stepTiles(steps, 31, 232, 213, 108, 84, step);          // a Bonus Monster has one number, no order to speak of, and no gems to talk about: the number fills the card
        else {
          s += box(31, 226, 213, 22, 'typeword', `font-size:${u(13)};color:#7a1d1d;display:flex;align-items:center;gap:${u(6)}`, `${dmgIcon(18)} DAMAGE, IN ORDER`);
          s += stepTiles(steps, 31, 250, 213, 92, steps.length > 3 ? 46 : 62, step);          // the damage is the biggest, reddest thing on the card
        }
      } else s += box(31, 226, 213, 90, 'stat', `font-size:${u(104)};display:flex;align-items:center;justify-content:center;gap:${u(10)};color:#1d1712`, `${gems}${gemIcon(90)}`);
    } else {                   // two big tiles under a slim art strip
      s += artBox(28, 100, W - 56, 84, c);
      if (steps) {
        s += box(28, 192, 62, 152, '', 'background:#2b86d1;color:#fff;border-radius:' + u(10) + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:' + u(4) + ';font-weight:900;font-size:' + u(60), `${gems}${gemIcon(44, 'filter:drop-shadow(0 0 1px #000)')}<span style="font-size:${u(11)};letter-spacing:.1em">WORTH</span>`);
        const rows = steps.length, rh = (152 - 6 * (rows - 1)) / rows;
        s += steps.map((v, i) => box(98, 192 + i * (rh + 6), 146, rh, '', `background:#cf2f2f;color:#fff;border-radius:${u(8)};border:${u(2.5)} solid #1d1712;display:flex;align-items:center;gap:${u(10)};padding:0 ${u(12)};font-weight:900;font-size:${u(Math.min(48, rh * 0.8))}`, `${dmgIcon(Math.min(34, rh * 0.7))}<span style="flex:1;text-align:center">${v}</span><span style="font-size:${u(11)};letter-spacing:.08em;opacity:.85">${['1ST', '2ND', '3RD', '4TH', '5TH'][i]}</span>`)).join('');
      }
    }
    return s;
  }
  // One card, as cut (2.5 x 3.5 in, rounded), at `scale` pixels per 0.01 in. The design is drawn on the card plus a 0.125 in margin, which is trimmed away here.
  function r2Card(c, tw, art, stat, scale, step, gemIdx) {
    const card = `<div class="card" data-id="${esc(c.id)}" data-dir="B2" data-art="${art}" data-stat="${stat}" style="--u:${scale}px;--on:${(c.type === 'Treasure' ? gemAt(gemIdx !== undefined ? gemIdx : c.uid).on : typeColors(c).on)};width:${u(275)};height:${u(375)}" role="img" aria-label="${esc(c.name)}, ${esc(typeName(c.type))}${c.number !== null ? ', ' + c.number : ''}. ${esc(c.text)}">${buildR2(c, tw, art, stat, step, gemIdx)}</div>`;
    return `<div style="position:relative;--u:${scale}px;width:${u(250)};height:${u(350)};overflow:hidden;border-radius:${u(12.5)};flex:none"><div style="position:absolute;left:${u(-12.5)};top:${u(-12.5)}">${card}</div></div>`;
  }
  // ---------------- the chosen design: Top Tab, Geode = stat 3, Monster = stat 1, standard art ----------------
  const statFor = c => c.type === 'Treasure' ? 3 : c.type === 'Monster' ? 1 : 0;
  // For the game screen: one card in the chosen design, as cut, at `scale` pixels per 0.01 in. Text size is the deck's uniform size.
  let twCache = { key: '', tw: 20 };
  function deckTextSize() {
    const key = state.all.length + state.source;
    if (twCache.key === key) return twCache.tw;
    const b = R2.textBox(); let tw = 44;
    for (const c of state.all) if (c.type !== 'Monster' && c.type !== 'Treasure' && Dig.supported(c)) tw = Math.min(tw, fitFont(textHTML(c.text), b.w, b.h));
    twCache = { key, tw }; return tw;
  }
  // In the game there is room: a card's effect text is as large as fits its box, up to D.card.textMax: every card is sized on its own, so one long card never makes the rest small.
  const twOwn = new Map();
  function textSizeFor(c) {
    const base = deckTextSize();
    if (c.type === 'Monster' || c.type === 'Treasure') return base;
    const key = c.id + '|' + c.text; if (twOwn.has(key)) return twOwn.get(key);
    const b = R2.textBox(), html = textHTML(c.text), fit = fitFont(html, b.w, b.h, 10, 64);
    let v = Math.min(fit, DDB.card.textMax);
    // Bigger is better only while lines stay readable: about 2 to 3 words a line at the very least, never a line break every word or two.
    const words = c.text.replace(/\{[a-z]+\}/g, 'x').split(/\s+/).filter(Boolean).length, maxLines = words <= 2 ? 1 : Math.max(2, Math.floor(words / 2)), floor = Math.min(fit, DDB.card.textKeep);
    const lines = z => { meas.style.width = b.w + 'px'; meas.style.fontSize = z + 'px'; meas.innerHTML = html; return Math.round(meas.scrollHeight / (z * 1.13)); };
    while (v > floor && lines(v) > maxLines) v -= 0.5;
    twOwn.set(key, v); return v;
  }
  function playCard(c, scale, opts = {}) { return r2Card(c, textSizeFor(c), 'compact', statFor(c), scale, opts.step, opts.gem); }
  Object.assign(window.DigDigBoomUI.api, { ic, typeName, textHTML, esc, playCard, gemAt, gemOf, gemSvg, monsterLook });
  function deckHTML(scale) {
    const pool = state.all.filter(c => c.type !== 'Monster' && c.type !== 'Treasure' && Dig.supported(c));
    const b = R2.textBox(); let tw = 44;
    for (const c of pool) tw = Math.min(tw, fitFont(textHTML(c.text), b.w, b.h));
    const BY = D.rules.beyond, bonus = Array.from({ length: 4 }, (_, i) => ({ id: 'BONUS-' + (BY.firstDamage + i), name: 'Gauntlet Monster', type: 'Monster', number: null, deck: 'Bonus', count: 1, text: `{damage} ${BY.firstDamage + i}`, bonus: true, damageNow: BY.firstDamage + i, uid: -(BY.firstDamage + i) }));          // the Monsters from beyond the Mine: one card for each damage
    const order = Object.keys(D.types), list = state.all.filter(c => Dig.supported(c) && (state.filter === 'all' || c.type === state.filter)).sort((a, b2) => order.indexOf(a.type) - order.indexOf(b2.type)).concat(state.filter === 'all' || state.filter === 'Monster' ? bonus : []);
    const cells = list.flatMap(c => c.type === 'Treasure' ? D.gems.map((g, i) => `<div class="cell">${r2Card(c, tw, 'compact', statFor(c), scale, undefined, i)}</div>`) : [`<div class="cell">${r2Card(c, tw, 'compact', statFor(c), scale)}</div>`]).join('');
    return `<section class="dir" id="deck" data-round="deck">
      <div class="row" id="deckRow">${cells}</div></section>`;
  }
  // ---------------- small helpers for the card drawing (all numbers are units of 0.01 in) ----------------
  const box = (x, y, w, h, cls, style, inner = '') => `<div class="abs ${cls}" style="left:${u(x)};top:${u(y)};width:${u(w)};height:${u(h)};${style}">${inner}</div>`;
  // Monsters have art (a placeholder until real art arrives): each Monster set is its own creature on its own colour of sunburst, so A and B are different at a glance.
  function monsterLook(c) {
    const looks = D.monsterLooks, mons = state.all.filter(x => x.type === 'Monster' && x.deck === D.rules.startingDeck), i = mons.findIndex(x => x.id === c.id);
    return i >= 0 ? looks[i % (looks.length - 1)] : looks[looks.length - 1];
  }
  function artBox(x, y, w, h, c) {
    const k = monsterLook(c), mons = state.all.filter(x => x.type === 'Monster' && x.deck === D.rules.startingDeck), li = mons.findIndex(x => x.id === c.id), letter = li >= 0 ? 'ABCD'[li] : undefined;
    const style = `font-size:${u(11)};background:radial-gradient(circle at 50% 60%, ${k.hot} 0 20%, rgba(255,255,255,0) 48%), repeating-conic-gradient(from 0deg at 50% 60%, ${k.c1} 0 9deg, ${k.c2} 9deg 18deg);border-color:${k.border}`;
    const badge = letter ? `<span style="position:absolute;left:${u(8)};top:${u(6)};width:${u(30)};height:${u(30)};border-radius:50%;background:#fffaf0;border:${u(2.5)} solid ${k.border};color:${k.ink};font-weight:900;font-size:${u(20)};line-height:${u(25)};text-align:center;letter-spacing:0">${letter}</span>` : '';
    return box(x, y, w, h, 'art vivid', style, `<svg viewBox="0 0 24 24" style="color:${k.ink}"><use href="#${k.sym}"/></svg>${badge}`);
  }
  // The gem in the corner: the same on every card that pays gems (a Geode's own gem, or the blue Loot gem of a Monster), with how many it pays. "Survive a Monster, take its Loot."
  const gemBadge = (x, y, d, c, gem, n) => box(x, y, d, d, 'gembadge', `border-radius:50%;background:#fffaf0;border:${u(3.5)} solid #1d1712;display:flex;align-items:center;justify-content:center`,
    `${gem ? gemSvg(gem, u(26)) : gemIcon(26)}<span style="position:absolute;right:${u(-7)};bottom:${u(-7)};min-width:${u(19)};height:${u(19)};border-radius:${u(10)};background:#1d1712;color:#fff;font:900 ${u(13)}/${u(19)}px system-ui,sans-serif;text-align:center">${n === null || n === undefined ? '' : n}</span>`)
    ;
  // The roll a card needs sits inside the same ten-sided die as everywhere else in the game.
  const powerBadge = (x, y, d, c) => c.number === null ? '' : box(x - 3, y - 3, d + 6, d + 6, 'num', 'background:none;border:0;border-radius:0', `<svg viewBox="0 0 100 100" style="width:100%;height:100%;filter:drop-shadow(0 ${u(2)} 0 rgba(0,0,0,.35))" aria-hidden="true"><path d="M50 4 L91 27 L91 73 L50 96 L9 73 L9 27 Z" fill="#fffaf0" stroke="#14110e" stroke-width="7" stroke-linejoin="round"/><path d="M50 14 L82 33 L82 67 L50 86 L18 67 L18 33 Z" fill="none" stroke="#14110e" stroke-width="2.5" opacity=".3"/><text x="50" y="${c.number > 9 ? 63 : 66}" text-anchor="middle" font-size="${c.number > 9 ? 44 : 58}" font-weight="900" fill="#14110e" font-family="inherit">${c.number}</text></svg>`);
  const typeColors = c => D.types[c.type];
  // ---------------- the page ----------------
  // The way back to the library is only for somebody who came from it: the shelf links here with ?from=library (a reload remembers it; a link typed or pasted in is a fresh visit and does not), a link you share goes straight to this game with nothing of the library in it.
  const fromLibrary = () => { let came = /[?&]from=library\b/.test(location.search); try { if (came) sessionStorage.setItem('tabletop-library-from', '1'); else { const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}; if (nav.type === 'navigate') sessionStorage.removeItem('tabletop-library-from'); else came = sessionStorage.getItem('tabletop-library-from') === '1'; } } catch (e) { /* no storage: only a page opened from the shelf shows it */ } return /^https?:$/.test(location.protocol) && came; };
  function render() {
    if (document.body.dataset.mode !== 'cards') return;
    $app = document.getElementById('app'); if (!$app) return;
    const scale = Math.min(innerWidth - 40, 1000) < 500 ? 0.78 : 1;
    let html = `<div class="cardshead"><button class="chip back" data-act="mode" data-v="play">‹ More</button><h1>The cards</h1></div>
      <div class="bar">${['all', ...Object.keys(D.types)].map(t => `<button class="chip ${state.filter === t ? 'on' : ''}" data-act="filter" data-v="${t}">${t === 'all' ? 'All' : typeName(t)}</button>`).join('')}</div>`;
    if (!state.all.length) { $app.innerHTML = html; return; }
    html += deckHTML(scale);
    $app.className = 'view-' + state.view;
    $app.innerHTML = html;
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act;
    if (a === 'view') state.view = el.dataset.v;
    else if (a === 'filter') state.filter = el.dataset.v;
    else if (a === 'reload') { load(true); return; }
    else if (a === 'mode') { setMode(el.dataset.v); return; }
    render();
  });
  let lastW = innerWidth;
  window.addEventListener('resize', () => { if (Math.abs(innerWidth - lastW) < 2) return; lastW = innerWidth; clearTimeout(window.__rz); window.__rz = setTimeout(render, 150); });     // (width only: a tall screenshot changes the height)
  load();
})();

// ---- the solo script ----

/* =====================================================================
   PLAY — the solo Dig on screen. Reads the table from the Dig engine; every tap is one action of the engine.
   The table is the UI: tap the Mine to dig, the die to roll, the Extra Rolls to roll again, the Monster to face it.
   ===================================================================== */
// One game screen. The page makes one for the whole window (the main one); a two-player game makes two, one for each half of the iPad (cfg.host: the box it fills; cfg.duel: { d, id }).
const DUEL_KEY = DDBLookKey('ddb.duel.save.v1');          // (a two-player game in progress, kept in this browser like the solo one)
function DDBSeat(root, cfg) {
  'use strict'; cfg = cfg || {};
  const D = DDB, R = D.rules, UI = window.DigDigBoomUI, A = UI.api, $ = root;
  const offs = [], winOn = (t, f) => { window.addEventListener(t, f); offs.push(() => window.removeEventListener(t, f)); };          // (window listeners, so a seat can be taken down again)
  const HW = () => cfg.host ? cfg.host.clientWidth : innerWidth, HH = () => cfg.host ? cfg.host.clientHeight : innerHeight;
  // A short screen (an iPhone on its side, or half an iPad) gets the layout of a taller one, scaled down: the game is drawn VW x VH "design pixels" and the whole thing is shrunk by K to fit.
  let K = 1;
  const VW = () => HW() / K, VH = () => HH() / K;
  const rr = el => { const r = el.getBoundingClientRect(); return { left: r.left / K, top: r.top / K, width: r.width / K, height: r.height / K }; };          // where something is, in design pixels
  function applyScale() {
    K = Math.min(1, HH() / D.screen.designHeight);
    if (K < 1) { $.style.cssText = `position:absolute;left:0;top:0;width:${HW() / K}px;height:${HH() / K}px;transform:scale(${K});transform-origin:0 0;--k:${K}`; $.classList.add('scaled'); }
    else { $.style.cssText = ''; $.classList.remove('scaled'); }
    $.style.setProperty('--vh', (HH() / K / 100) + 'px'); $.style.setProperty('--vw', (HW() / K / 100) + 'px');          // (1vh and 1vw of this screen, for a screen that is not the whole window)
  }
  applyScale();
  // S.opp: always true in the app (owner: one AI opponent, no option to play without); the solo Run path stays in the engine and tests switch it off.
  const PULSE0 = performance.now();          // the BOOM! pulse is one clock: a redraw (tapping New Game and its confirmation, say) carries on from where the pulse was instead of starting over
  const S = { tip: null, tipQ: [], duel: cfg.duel || null, tally: null, st: null, run: null, rounds: D.run.rounds, kit: [], kitSize: R.soloKit, start: { ...R.start }, tab: 'Ongoing', kitTab: 'Ongoing', fxEsc: null, gmenu: false, zoom: null, help: false, panel: 'menu', back: null, restored: false, confirmNew: null, match: null, opp: true };
  const EM = (move, args, here) => (cfg.eng ? cfg.eng.play(move, args) : (here && here(), true));
  const SAME = (a, b) => a === b || (!!a && !!b && a.__k !== undefined && a.__k === b.__k);
  const cards = () => UI.state.all;
  // Personal bests live in this browser only (best Monsters survived, best gems banked). Never needed for play.
  const BEST_KEY = DDBLookKey('ddb.solo.best');
  const readBest = () => { try { return JSON.parse(localStorage.getItem(BEST_KEY)) || { survived: 0, gems: 0 }; } catch (e) { return { survived: 0, gems: 0 }; } };
  function recordBest(st) {
    const b = readBest(), prev = { ...b }, sc = Dig.score(st);
    if (sc.survived > b.survived) b.survived = sc.survived;
    if (st.over.kind === 'bank' && sc.total > b.gems) b.gems = sc.total;
    try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch (e) { /* private window: fine */ }
    st.best = { now: b, prev, newSurvived: b.survived > prev.survived, newGems: b.gems > prev.gems };
  }
  // The game is saved in this browser after every tap, so a reload (iPad Safari does that) puts you back where you were.
  const SAVE_KEY = DDBLookKey('ddb.solo.save.v1');
  // Your best game: the finished game with the highest final score is kept in this browser, with its whole Leaderboard, so you can look at each round and watch it again.
  const BESTGAME_KEY = DDBLookKey('ddb.bestgame.v1');
  const readBestGame = () => { try { return JSON.parse(localStorage.getItem(BESTGAME_KEY)); } catch (e) { return null; } };
  function keepBestGame() {
    const m = S.match; if (!m || !m.result || m.bestChecked || S.viewBest) return; m.bestChecked = true;
    try {
      const score = m.result.bests.me || 0, old = readBestGame();
      if (!old || score > old.score) localStorage.setItem(BESTGAME_KEY, JSON.stringify({ v: 1, score, won: !!m.result.human, at: Date.now(), match: Match.save(m) }));
    } catch (e) { /* private window or full: fine */ }
  }
  function closeBest() { const t = S.stash; S.viewBest = false; S.stash = null; if (t) { S.match = t.match; S.run = t.run; S.st = t.st; S.back = t.back; S.boardAnim = null; S.doneTab = null; } S.panel = 'more'; }
  function persist() {
    if (cfg.eng) { if (S.panel === 'done' && !cfg.duel) keepBestGame(); return; }
    if (S.viewBest || cfg.duel) return;          // (a two-player game is not saved)          // looking at your best game: your own game in progress stays as it was saved
    if (S.panel === 'done') keepBestGame();
    try {
      const panel = S.panel === 'menu' || S.panel === 'more' ? S.back : S.panel;
      if (!panel || (!S.st && !S.run)) { localStorage.removeItem(SAVE_KEY); return; }
      localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 2, panel, match: S.match ? Match.save(S.match) : null, run: S.run && !S.match ? Run.save(S.run) : null, st: !S.run && S.st ? Dig.save(S.st) : null, opp: S.opp, bests0: S.bests0 || null, kit: S.kit, kitSize: S.kitSize, start: S.start, rounds: S.rounds}));
    } catch (e) { /* private window or full: fine, it just will not resume */ }
  }
  function restore() {
    if (S.restored || !cards().length || UI.state.source === 'sample') return;
    S.restored = true;
    try {
      const raw = localStorage.getItem(SAVE_KEY); if (!raw) return;
      const d = JSON.parse(raw); if (d.v !== 2) return;
      const savedRounds = d.match ? d.match.rounds : d.run ? d.run.rounds : null;
      if (savedRounds !== null && savedRounds !== D.run.rounds) { localStorage.removeItem(SAVE_KEY); return; }          // a game saved when a run was a different length (4 rounds): it is not continued, so the menu never shows the old number of rounds
      const match = d.match ? Match.load(cards(), d.match) : null, run = match ? Match.human(match) : d.run ? Run.load(cards(), d.run) : null, st = run ? run.dig : d.st ? Dig.load(cards(), d.st) : null;
      S.match = match; S.opp = d.opp !== false; S.bests0 = d.bests0 || null; S.run = run; S.st = st; S.fx = fxOf(st); S.kit = d.kit || []; S.kitSize = d.kitSize; S.start = d.start; S.back = d.panel;          // (the length of a run is the rules', never a saved one)
      // Tapping the game on the shelf (a fresh visit) opens the main menu, where Continue waits; a reload (iPad Safari does that to a backgrounded tab) puts you straight back where you were.
      const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
      S.panel = nav.type === 'navigate' ? 'menu' : d.panel;
    } catch (e) { try { localStorage.removeItem(SAVE_KEY); } catch (e2) { /* ignore */ } S.run = null; S.match = null; S.st = null; S.panel = 'menu'; }
  }
  const typeIcon = t => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${D.types[t].icon}"/></svg>`;
  const ic = (c, st = '') => A.ic(c, st);
  const T = text => A.textHTML(text);

  // ----- a card as a table piece: coloured header (icon, name, number) and its effect text -----
  function piece(c, o = {}) {
    const g = c.type === 'Treasure' ? A.gemOf(c) : null, t = g ? { ...D.types[c.type], color: g.color, on: g.on } : D.types[c.type], num = c.number !== null ? `<span class="n">${c.number}</span>` : '';
    const tag = o.tag ? `<span class="tg">${A.esc(o.tag)}</span>` : '';
    const body = `<span class="h">${g ? A.gemSvg(g, '15px') : typeIcon(c.type)}<span>${A.esc(c.name)}</span>${tag}${o.num === false ? '' : num}</span>${o.text === false ? '' : `<span class="t">${T(c.text)}</span>`}${o.extra || ''}`;
    const attrs = `class="piece ${o.cls || ''}" style="--c:${t.color};--on:${t.on}"`;
    return o.act ? `<button ${attrs} data-p="${o.act}" data-uid="${c.uid === undefined ? '' : c.uid}" data-id="${A.esc(c.id)}">${body}</button>` : `<div ${attrs}>${body}</div>`;
  }
  function findCard(uid) {
    const owned = S.run && S.run.owned.find(c => String(c.uid) === String(uid)); if (owned) return owned;          // (the cards you own, from the "Your cards" list)
    const pr = S.run && S.run.prep; if (pr) { const o = [...(pr.offer || []), ...(pr.extra || [])].find(c => String(c.uid) === String(uid)); if (o) return o; }          // (the cards of the pack you are choosing from)
    const st = S.st; if (!st) return null;
    const pool = [...st.line.map(e => e.card), ...st.ongoing, ...st.cons, ...st.discard, ...st.monsterPile, ...st.mine, st.last, st.fight && st.fight.monster, ...st.kit].filter(Boolean);
    return pool.find(c => String(c.uid) === String(uid)) || null;
  }

  // ----- setup: choose a Starter Kit -----
  const boosters = () => cards().filter(c => c.deck === 'Booster' && ['Ongoing', 'Consumable', 'Immediate'].includes(c.type) && !c.cantStart && Dig.supported(c));          // cards the game cannot play yet stay out of every chooser
  function setupHTML() {
    const all = cards(), st = UI.state;
    if (!all.length) return `<div class="panel setup"><h2>Dig Dig BOOM!</h2><p class="note">No cards yet.</p></div>`;
    const list = boosters(), shown = list.filter(c => c.type === S.tab);
    const offline = false;
    const count = n => list.filter(c => c.type === n).length;
    const stepper = (act, v, extra = '') => `<span class="stepper"><button data-p="${act}" data-d="-1" aria-label="less">−</button><span>${v}</span><button data-p="${act}" data-d="1" aria-label="more">+</button></span>${extra}`;
    return `<div class="panel setup"><div class="shead"><button class="chip back" data-p="more">‹ More</button><h2>Playtest: choose your Starter Kit</h2></div><div class="scroll" id="setupScroll">
      <p class="note">Your Mine is the ${all.filter(c => c.deck === R.startingDeck && c.type !== 'Ongoing').reduce((a, c) => a + c.count, 0)} Starting cards. Pick Booster cards to start this Dig with: they are the first cards you dig, in the order you pick them.${offline ? ' <b style="color:#ff9a8a">Your sheet could not be reached, so only the design sample is available — reload when you are online.</b>' : ''}</p>
      <div class="tabs">
        ${['Ongoing', 'Consumable', 'Immediate'].map(t => `<button class="chip ${S.tab === t ? 'on' : ''}" data-p="tab" data-v="${t}">${A.typeName(t)} (${count(t)})${S.kit.filter(id => (list.find(c => c.id === id) || {}).type === t).length ? ' · ' + S.kit.filter(id => (list.find(c => c.id === id) || {}).type === t).length + ' in kit' : ''}</button>`).join('')}
        <span class="note" style="margin-left:auto">Kit size ${stepper('size', S.kitSize)}</span>
        <button class="chip" data-p="random">Random kit</button>
        <button class="chip" data-p="clear">Clear</button>
      </div>
      <div class="grid">${shown.map(c => piece(c, { act: 'kit', cls: (S.kit.includes(c.id) ? 'sel' : '') + (Dig.supported(c) ? '' : ' off'), tag: S.kit.includes(c.id) ? '✓ in kit' : (Dig.supported(c) ? '' : 'not built yet') })).join('') || '<p class="note">No cards of this type in the sheet.</p>'}</div>
      <details style="margin-top:12px"><summary>Testing options — where your tracks start</summary>
        <p class="note">By the rules a Dig starts at Health ${R.start.heart}, Extra Rolls ${R.start.reroll}, Grit ${R.start.grit}. Change them here only to try things out.</p>
        <p>${ic('heart', ' style="width:26px;height:26px;vertical-align:middle"')} Health ${stepper('stat', S.start.heart).replace(/data-p="stat"/g, 'data-p="stat" data-r="heart"')}
        &nbsp; ${ic('extraroll', ' style="width:26px;height:26px;vertical-align:middle"')} Extra Rolls ${stepper('stat', S.start.reroll).replace(/data-p="stat"/g, 'data-p="stat" data-r="reroll"')}
        &nbsp; ${ic('grit', ' style="width:26px;height:26px;vertical-align:middle"')} Grit ${stepper('stat', S.start.grit).replace(/data-p="stat"/g, 'data-p="stat" data-r="grit"')}</p>
        <p class="note">Seed (a number; leave empty for a random Dig; the same seed gives the same Mine and dice): <input id="seedIn" inputmode="numeric" pattern="[0-9]*" value="${S.seed === undefined ? '' : S.seed}" style="width:130px;min-height:40px;border-radius:10px;border:2px solid var(--line);background:var(--panel);color:var(--text);padding:0 10px;font-size:16px"></p>
      </details>
    </div>
    <div class="foot"><button class="btn" data-p="go">Start the Dig${S.kit.length ? ' with ' + S.kit.length + ' kit card' + (S.kit.length === 1 ? '' : 's') : ''}</button>
      <span class="note">${S.kit.length} of ${S.kitSize} chosen</span></div></div>`;
  }


  // ----- the menu, the Leaderboard, Prep and the end of a run -----
  // ----- the main menu: the front of the box -----
  const BOMB = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M20 8c2-3 5-3 7-6" fill="none" stroke="#c79a5a" stroke-width="2.4" stroke-linecap="round"/><circle cx="14" cy="19" r="10" fill="#2a2530" stroke="#0c0a10" stroke-width="2"/><ellipse cx="10.5" cy="15" rx="3" ry="2" fill="#fff" opacity=".35" transform="rotate(-35 10.5 15)"/><path d="M27 1l1.3 2.6 2.7.4-2 1.9.5 2.7L27 7.1l-2.5 1.3.5-2.7-2-1.9 2.7-.4z" fill="#ffd54a" stroke="#e8731a" stroke-width=".8"/></svg>`;
  // The picture: the game in motion, reduced to its bones. A deck flips one card at a time into the same spot: gems go in the Bank, a Monster knocks Health down (it never fights back). One loop ends in a bank, the next in BOOM.
  const HERO_LOOPS = [
    { cards: ['g', 'g', 'g', ['A', 1], 'g', ['B', 1]], end: 'bank' },
    { cards: ['g', ['A', 2], 'g', ['B', 2], ['A', 3]], end: 'boom' },
  ];
  function heroHTML() {
    const all = cards(), geo = all.find(c => c.type === 'Treasure');
    if (!geo) return '<div class="hero-art"></div>';
    const cells = Array.from({ length: R.caps.heart + 1 }, (_, i) => `<i class="hc" data-n="${i}">${i}</i>`).join('');
    return `<div class="hero-art"><div class="hero-stage hero2" data-hero="1">
      <div class="htrack">${cells}</div>
      <div class="hdeck"><span class="hlayers"></span><span class="cardback"></span><span class="hcnt"></span></div>
      <div class="hslot"></div>
      <div class="hbank"><span class="hgems">0</span>${ic('gem')}<small>Bank</small></div>
      <div class="hbanner"></div>
    </div></div>`;
  }
  const HP = () => window.DDB_HERO_PACE || 1;                       // tests speed the picture up
  function heroPlay() {
    const root = $.querySelector('.hero2'); if (!root || root.dataset.run) return;
    root.dataset.run = '1';
    const all = cards(), geo = all.find(c => c.type === 'Treasure');
    const mon = l => all.filter(c => c.type === 'Monster' && c.deck === D.rules.startingDeck)['AB'.indexOf(l)];
    const $$ = sel => root.querySelector(sel), cellsEl = [...root.querySelectorAll('.hc')];
    const card = (c, o) => `<span class="cw hcard" style="--s:.8"><span class="cs">${A.playCard(c, 1, o)}</span></span>`;
    const deckN = all.filter(c => c.deck === D.rules.startingDeck && c.type !== 'Ongoing').reduce((a, c) => a + (c.count || 1), 0) || 30;          // the whole Mine, as in the game
    let li = 0, ci = 0, hp = R.start.heart, gems = 0, met = 0, timer = null;
    const deckView = n => { $$('.hcnt').textContent = n; const k = Math.max(1, Math.ceil(n / 3)); $$('.hlayers').innerHTML = Array.from({ length: k }, (_, i) => `<i style="transform:translate(${((k - 1 - i) * 1.5).toFixed(1)}px,${((k - 1 - i) * 1.7).toFixed(1)}px)"></i>`).join(''); };
    const setHealth = () => cellsEl.forEach(c => { const n = Number(c.dataset.n); c.className = 'hc' + (n === hp ? ' now' : n < hp ? ' lit' : ''); });
    const reset = () => { hp = R.start.heart; gems = 0; met = 0; ci = 0; $$('.hslot').innerHTML = ''; $$('.hbanner').className = 'hbanner'; $$('.hbanner').textContent = ''; root.querySelectorAll('.hdmg').forEach(e => e.remove()); $$('.hgems').textContent = '0'; deckView(deckN); $$('.hdeck').classList.remove('empty'); setHealth(); };
    const banner = (cls, html) => { const b = $$('.hbanner'); b.innerHTML = `<span>${html}</span>`; b.className = 'hbanner show ' + cls; };
    const cellPos = n => ({ x: 23 + n * 47 + 22, y: 31 });            // where a Health cell is, in stage pixels
    // A Monster takes its time: it lands, we look at it, then its damage flies from the card to the Health track and the marker steps down.
    const hit = (dmg, last) => {
      if (!root.isConnected) return;
      const from = { x: 410, y: 240 }, nh = Math.max(0, hp - dmg), to = cellPos(nh);
      const chip = document.createElement('span'); chip.className = 'hdmg'; chip.innerHTML = `${ic('damage')}−${dmg}`; root.appendChild(chip);
      const t = (p, sc, o) => ({ transform: `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${sc})`, opacity: o });
      chip.animate([t(from, .5, 0), { ...t(from, 1.25, 1), offset: .2 }, { ...t(from, 1.1, 1), offset: .35 }, { ...t(to, 1, 1), offset: .88 }, t(to, .6, 0)], { duration: 1000 * HP(), easing: 'ease-in-out', fill: 'forwards' });
      timer = setTimeout(() => {
        chip.remove(); hp = nh; met++; setHealth(); const tr = $$('.htrack'); tr.classList.remove('hurt'); void tr.offsetWidth; tr.classList.add('hurt');
        if (hp === 0) { banner('boom', 'BOOM!'); timer = setTimeout(next, 2800 * HP()); return; }
        timer = setTimeout(step, 1500 * HP());
      }, 900 * HP());
    };
    const step = () => {
      if (!root.isConnected) return;
      const L = HERO_LOOPS[li];
      if (ci < L.cards.length) {
        const c = L.cards[ci++]; deckView(deckN - ci);
        if (c === 'g') {
          gems++; const prevH = $$('.hslot .drface'); const under = prevH ? `<span class="under">${prevH.innerHTML}</span>` : $$('.hslot .under') ? $$('.hslot .under').outerHTML : '';
          $$('.hslot').innerHTML = under + drawn(card(geo, { gem: ci }), `<span class="cw hcard" style="--s:.8"><span class="cs"><span class="cardback"></span></span></span>`); $$('.hgems').textContent = gems;
          const g = $$('.hgems'); g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump');
          timer = setTimeout(step, 1100 * HP());
        } else {
          const m = mon(c[0]); if (!m) return;          // (a sheet without the starting Monsters: no picture, but no crash)
          const dmg = L.end === 'boom' ? [3, 4, 5][met] : ((Engine.damageSteps(m.text) || [])[c[1] - 1] || c[1]);
          const prevM = $$('.hslot .drface'); const underM = prevM ? `<span class="under">${prevM.innerHTML}</span>` : '';
          $$('.hslot').innerHTML = underM + `<span class="landing">${drawn(card(m, { step: c[1] }), `<span class="cw hcard" style="--s:.8"><span class="cs"><span class="cardback"></span></span></span>`)}</span>`;
          timer = setTimeout(() => hit(dmg), 1000 * HP());                      // about three gems' worth of time in all
        }
      } else {
        banner('bank', `Banked! ${gems + met}${ic('gem')}`); $$('.hgems').textContent = gems + met; timer = setTimeout(next, 2800 * HP());
      }
    };
    const next = () => { if (!root.isConnected) return; li = (li + 1) % HERO_LOOPS.length; reset(); timer = setTimeout(step, 700 * HP()); };
    reset(); timer = setTimeout(step, 900 * HP());
  }
  function fitHero() {
    const a = $.querySelector('.hero-art'), st = $.querySelector('.hero-stage'); if (!a || !st) return;
    const r = rr(a); st.style.setProperty('--k', Math.max(.3, Math.min(r.width / 560, r.height / 620)).toFixed(3));
  }
  // Size the cards to the screen: the dig row and the Power / Ongoing row share what is left under the Drill.
  function fitTable() {
    const t = $.querySelector('.ptable'); if (!t) return;
    const kids = [...t.children], mat = t.querySelector('.mat'), tab = t.querySelector('.tableau');
    const gap = 6, W = t.clientWidth, H = t.clientHeight, fixed = kids.filter(k => k !== mat && k !== tab).reduce((a, k) => a + k.offsetHeight + gap, 0);
    const rest = Math.max(200, H - fixed - gap * 2 - 2 - (W < 520 ? 130 : 0));
    const dice = 170;                                                // room for the action zone beside the Mine, the flip spot and the Bank
    const n = Math.max(1, Number(tab && tab.dataset.n) || 1), sepW = tab && tab.querySelector('.tsep') ? 22 : 0, items = n + (sepW ? 1 : 0), Wa = W - 8;
    const lying = tab ? tab.querySelectorAll('.tcard.done').length : 0;          // a card that has fired lies on its side: it takes 30 / 250 more room
    const phone = W < 520, below = phone ? 74 : 12;
    // One size for every card on the table: the Mine, the flip spot and the rows above them. Try one row and two rows of cards; keep the bigger.
    const fit = r => {
      const per = Math.ceil(n / r), lay = Math.ceil(lying / r), over = r === 2 && !phone ? .06 : 0;          // (with two rows the cards may overlap a little sideways)
      const byW = (Wa - gap * (per - 1) - (r === 1 ? sepW : 0)) / (250 * (per - over * (per - 1)) + lay * 30);
      const byH = (rest - below - gap * r) / (350 * (r + 1));
      return Math.min(1.25, byW, byH, phone ? 1 : (W - dice - gap * 4) / 750);
    };
    const rows = !phone && n > 3 && fit(2) > fit(1) * 1.05 ? 2 : 1;
    let cb = Math.max(.4, fit(rows)), ov = 0;
    const per = Math.ceil(n / rows), lay = Math.ceil(lying / rows);
    const need = per * 250 * cb + lay * 30 * cb + gap * (per - 1) + (rows === 1 ? sepW : 0) - Wa;
    if (need > 0) ov = Math.ceil(need / Math.max(1, per - 1));          // too many cards for the width: they overlap, the left edge (name, number) stays visible
    if (tab) {
      const cs = tab.querySelectorAll('.tcard'); cs.forEach(c => { c.style.marginLeft = ''; });
      if (rows === 2 && ov > 0 && cs[per]) cs[per].style.marginLeft = '0px';
      tab.dataset.rows = rows;
    }
    const ca = cb;
    t.style.setProperty('--ca', ca.toFixed(3)); t.style.setProperty('--cb', cb.toFixed(3)); t.style.setProperty('--ov', ov > 0 ? `-${ov}px` : '0px');
  }
  function homeHTML() {
    const st = UI.state, offline = st.source === 'sample' && st.status !== 'loading', ready = cards().length > 0;
    const inProgress = resumable(), run = S.run || (cfg.front && cfg.front.run);
    // one circle per round: filled for the rounds you have finished, ringed for the one you are in
    const pips = run ? `<span class="pips" role="img" aria-label="Round ${Math.min(run.round, run.rounds)} of ${run.rounds}">${Array.from({ length: run.rounds }, (_, i) => `<i class="${i < run.round - 1 ? 'on' : i === run.round - 1 ? 'now' : ''}"></i>`).join('')}</span>` : '';
    const libLink = UI.fromLibrary() ? `<a class="libback" href="${A.esc(D.library.href)}"><span>‹</span> ${A.esc(D.library.name)}</a>` : '';
    const newRun = `<button class="mode ${inProgress ? '' : 'primary'} ${S.confirmNew === 'startrun' ? 'confirm' : ''} ${ready ? '' : 'waiting'}" data-p="startrun" ${ready ? '' : 'disabled'}><b>${S.confirmNew === 'startrun' ? 'Tap again to replace your game' : inProgress ? 'New game' : 'Play'}</b></button>`;
    const note = !ready ? 'No cards yet.' : '';
    const since = performance.now() - (S.logoAt = S.logoAt === undefined ? performance.now() : S.logoAt);          // the title slides in once; a redraw part-way (or later) carries on from where it was
    const logoStyle = since > 900 ? 'animation:none' : `animation-delay:${Math.round(150 - since)}ms`;
    return `<div class="home">${libLink}<div class="homegrid">${heroHTML()}
      <div class="homemenu">
        <h1 class="logo" style="${logoStyle}"><span class="l1">Dig Dig</span><span class="l2" style="animation-delay:-${Math.round((performance.now() - PULSE0) % 4500)}ms">BOOM!<i>✦</i></span></h1>
        <p class="tagline">Strap into a drill and launch yourself toward the center of the earth!</p>
        ${inProgress ? `<button class="mode primary row" data-p="resume"><b>Continue</b>${duelSaved() ? '<span class="cmode">Two players</span>' : run ? pips : ''}</button>` : ''}
        ${newRun}
        <div class="ghostrow"><button class="ghost" data-p="help">How to play</button><button class="ghost" data-p="more">More</button></div>
        <p class="vers homeby">By Patrick Blim-Hockberger · Version ${A.esc(UI.build)}</p>
        ${note ? `<p class="homenote warn">${note}</p>` : ''}
      </div></div></div>`;
  }
  // More: the cards and a controlled playtest. A back button, a title, a list: nothing else.
  // New game: who do you play?
  function modeHTML() {
    return `<div class="panel setup modepick"><div class="shead"><button class="chip back" data-p="menu">‹ Main menu</button><h2>New game</h2></div><div class="scroll"><div class="modelist">
      <button class="modebtn" data-p="startai"><b>Play the AI</b><span>Compete against 3 AI opponents</span></button>
      <button class="modebtn" data-p="startduel"><b>Two players</b><span>One iPad, sitting across from each other</span></button></div>
      <button class="teachbox ${teachChoice() ? 'on' : ''}" data-p="teachtoggle" role="checkbox" aria-checked="${teachChoice()}"><i>${teachChoice() ? '✓' : ''}</i><span>Teach me how to play</span></button></div></div>`;
  }
  // Two players: each types a name (the top half is turned round for the player opposite), then Start in the middle. The names are remembered for next time.
  const NAMES_KEY = DDBLookKey('ddb.duel.names');
  const readNames = () => { try { return JSON.parse(localStorage.getItem(NAMES_KEY)) || {}; } catch (e) { return {}; } };
  function duelNamesHTML() {
    const nm = readNames(), half = (id, i, cls) => `<div class="nhalf ${cls}"><i class="ndot" style="background:${D.table.playerColors[i]}"></i><span class="ncap">Player ${i + 1}: type your name</span><input class="ninput" data-id="${id}" maxlength="12" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Player ${i + 1}" value="${A.esc(nm[id] || '')}"></div>`;
    return `<div class="panel setup namepick">${half('p2', 1, 'top')}<div class="nmid"><button class="chip back" data-p="startrun">‹ Back</button><button class="btn" data-p="duelgo">Start game</button></div>${half('p1', 0, 'bottom')}</div>`;
  }
  // Which player is which: a small label in the corner of each half, in the colour of that player's marker on the Leaderboard.
  const duelTag = () => { if (!cfg.duel || !S.run) return ''; const p = S.run.board.players.find(x => x.id === S.run.me); return p ? `<div class="duelname"><i style="background:${p.color}"></i>${A.esc(p.name)}</div>` : ''; };
  function moreHTML() {
    const b = readBest(), inProgress = resumable();
    const row = (title, note, control) => `<div class="srow"><div class="stext"><b>${title}</b>${note ? `<span>${note}</span>` : ''}</div>${control}</div>`;
    return `<div class="panel setup settings"><div class="shead"><button class="chip back" data-p="menu">‹ Main menu</button><h2>More</h2></div><div class="scroll"><div class="slist">
      ${cfg.front ? row('Settings', 'Tips, animation, and reset game data', `<button class="btn alt" data-p="settings">Open</button>`) : ''}
      ${row('The cards', 'Every card, as designed', `<button class="btn alt" data-p="cards">See the cards</button>`)}
      ${(g => g ? row('Your best game', `Final score ${g.score}${g.won ? ' · a win' : ''} · ${A.esc(new Date(g.at).toLocaleDateString())}`, `<button class="btn alt" data-p="viewbest">See it</button>`) : '')(readBestGame())}
      ${row('Playtest', `Pick any cards and try one Dig${inProgress ? '. Starting one replaces your game in progress' : ''}${b.survived || b.gems ? `. Best: ${b.survived} Monsters survived · ${b.gems} gems banked` : ''}`, `<button class="btn ${S.confirmNew === 'practice' ? 'confirm' : 'alt'}" data-p="practice" ${cards().length ? '' : 'disabled'}>${S.confirmNew === 'practice' ? 'Tap again to replace your game' : 'Playtest'}</button>`)}
    </div><p class="vers">Version ${A.esc(UI.build)}</p></div></div>`;
  }
  const duelSaved = () => { if (cfg.front) return cfg.front.saved === 'duel'; if (cfg.eng) return false; try { return !!localStorage.getItem(DUEL_KEY); } catch (e) { return false; } };
  // Starting a game of one kind lets go of a game of the other kind (the New game button already asked).
  function forget() { S.run = null; S.match = null; S.st = null; S.back = null; S.panel = 'menu'; try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* fine */ } }
  const resumable = () => cfg.front && cfg.front.saved ? true : duelSaved() || !!S.back && ((S.run && S.run.phase !== 'done') || (!S.run && S.st && !S.st.over));
  // The Leaderboard: positions are Monsters survived. The Crown tracker starts at 3; your best locked-in score stays between rounds.
  const nameOf = (run, id) => (run.board.players.find(p => p.id === id) || {}).name || id;
  // A ten-sided die, drawn as one: the kite you see looking down at a d10. n = the number it shows ('' for a blank one waiting to be tapped).
  const d10 = (n, cls = '', final) => `<svg class="d10 ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path class="dbody" d="M50 4 L91 27 L91 73 L50 96 L9 73 L9 27 Z"/><path class="dfacet" d="M50 13 L83 32 L83 68 L50 87 L17 68 L17 32 Z"/>${cls.includes('idle') ? '<text class="dword" x="50" y="60" text-anchor="middle">D10</text>' : ''}<text class="dnum ${String(final !== undefined ? final : n) === '10' ? 'ten' : ''}" x="50" y="66" text-anchor="middle"${final !== undefined ? ` data-final="${final}"` : ''}>${n}</text></svg>`;
  // The roll, played out: numbers flick past on the die and settle on the real result (already decided; this is only for the eye).
  function playDice() {
    $.querySelectorAll('.d10.fx-tumble .dnum[data-final]').forEach(el => {
      const fast = !!el.closest('.deckdie, .action'), steps = fast ? 8 : 11, ms = fast ? 55 : 70;        // the roll in a fight happens a lot: quick; the Escape Bonus is a moment: slower
      let n = 0; const fin = el.dataset.final, iv = setInterval(() => { n++; if (n >= steps || !el.isConnected) { clearInterval(iv); el.textContent = fin; if (el.closest('.deckdie')) $.querySelectorAll('.waitroll').forEach(b => b.classList.remove('waitroll')); return; } el.textContent = 1 + Math.floor(Math.random() * 10); }, ms);
    });
  }
  const tagOf = (run, p) => p.id === run.me ? 'You' : (p.tag || p.name);
  function lbHTML(run, st) {
    const bd = run.board, tr = Board.tracker(bd), holder = Board.holder(bd), me = run.me, players = bd.players;
    const here = st && !st.over ? Math.max(st.monstersDug, st.survived) : -1;
    const marks = players.flatMap(p => ['best', 'pledge'].map(k => ({ p, k, m: Board.marker(bd, p.id, k) }))).filter(x => x.m);
    for (const p of players) {          // a player who is digging but has met no Monster yet stands on 0
      const r = S.match ? S.match.runs[p.id] : p.id === me ? run : null, d = p.id === me ? st : r && r.dig;
      if (d && !d.over && r && r.phase === 'dig' && !Board.marker(bd, p.id, 'pledge')) marks.push({ p, k: 'pledge', m: { n: 0, rank: 1 + players.indexOf(p) } });
    }
    const en = endedNow(run); for (const p of players) { const e = en[p.id]; if (e && e.k === 'boom') marks.push({ p, k: 'boom', m: { n: e.n, rank: 1 } }); }          // (a player who went BOOM this round stays, as a starburst where they stopped)
    const max = Math.max(D.run.boardNumbers, tr + 1, here + 1, ...marks.map(x => x.m.n + 1));
    const crownCol = bd.crownStart + 1;                                // the Crown waits on 3 until somebody locks that in; then it is on their name
    let cells = '';
    for (let n = 0; n <= max; n++) {
      const dots = marks.filter(x => x.m.n === n).map(x => `<i class="mk ${x.k}" style="--pc:${x.p.color}" title="${A.esc(x.p.name)}: ${x.k === 'best' ? 'best Dig' : x.k === 'boom' ? 'went BOOM here' : 'this Dig'}">${x.k === 'boom' ? '✸' : x.m.rank > 1 ? x.m.rank : ''}</i>`).join('');
      cells += `<div class="lbc ${n === here ? 'here' : ''} ${n <= tr ? 'free' : ''}"><span class="ln">${n}</span><span class="lm">${!holder && n === crownCol ? '<b class="crownmk">♛</b>' : ''}${dots}</span></div>`;
    }
    const finalNote = run.round >= run.rounds && st && !st.over && st.board ? (st.board.lead ? ' · <b style="color:var(--accent)">you are in the lead</b>' : '') : '';          // (the final round's number to beat is told on the final-round note and the prompt, not up here)
    const hp = holder && players.find(p => p.id === holder), holdName = hp ? (holder === me ? '<b style="color:var(--accent)">you</b>' : `<b>${A.esc(hp.name)}</b>`) : '';
    const legend = players.length > 1 ? players.map(p => `<span style="color:${p.color}">●</span> ${A.esc(tagOf(run, p))}`).join(' &nbsp; ') : '';
    return `<section class="lb" data-p="lbopen"><div class="lbhead"><span>Round ${Math.min(run.round, run.rounds)} of ${run.rounds}${run.round >= run.rounds ? ' · final' : ''}${legend ? ' · ' + legend : ''}</span><span>♛ ${holdName || crownCol}${holdName ? ' · ' + tr : ''}${finalNote}</span></div>
      <div class="lbcells" style="grid-template-columns:repeat(${max + 1},minmax(0,1fr))">${cells}</div></section>`;
  }
  // ----- Prep: a table, not a form. Dice, a pack, cards; hardly a word. -----
  const fitCards = (n, hi, w, h, gap = 14) => {              // the biggest scale at which n cards fit in w x h, in one row or several
    let best = .3; for (let rows = 1; rows <= 3 && rows <= Math.max(1, n); rows++) { const per = Math.ceil(n / rows); best = Math.max(best, Math.min(hi, (w - (per - 1) * gap) / (per * 250), (h - (rows - 1) * gap) / (rows * 350))); }
    return best;
  };
  const cardScale = (n, hi, lo) => {                        // as big as will fit on the screen without scrolling: one row, or two when that gives bigger cards
    const w = Math.min(VW(), 1180) - 48, h = VH() - 250; let best = lo;
    for (let rows = 1; rows <= 3 && rows <= n; rows++) { const per = Math.ceil(n / rows); best = Math.max(best, Math.min(hi, (w - (per - 1) * 14) / (per * 250), (h - (rows - 1) * 14) / (rows * 350))); }
    return Math.max(.4, best);
  };
  const pcard = (c, scale, o = {}) => `<button class="pcard ${o.sel ? 'sel' : ''} ${o.deal ? 'deal' : ''} ${o.kept ? 'kept' : ''}" data-p="${o.act}" data-uid="${c.uid}" style="width:${250 * scale}px;height:${350 * scale}px;--i:${o.i || 0};--dx:${Math.round(o.dx || 0)}px;--tc:${(D.types[c.type] || {}).color || '#fff'}" aria-label="${A.esc(c.name)}">${o.act === 'pick' || o.act === 'kitpick' ? `<span class="pinfo" data-p="zoom" data-uid="${c.uid}" role="button" aria-label="What does ${A.esc(c.name)} do?">i</span>` : ''}${o.badge ? `<span class="badge">${o.badge}</span>` : ''}${o.tag ? `<span class="ctag ${o.tagCls || ''}">${o.tag}</span>` : ''}${o.deal ? `<span class="dback"><span class="cardback"></span></span><span class="pface">${A.playCard(c, scale)}</span>` : A.playCard(c, scale)}</button>`;
  const dots = (n, on) => `<span class="pips2" role="img" aria-label="${on} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</span>`;
  // The Booster Pack's face: a foil wrapper with crimped ends, the gem medallion its name and what it holds.
  const packName = name => name.replace(/\+$/, ' Plus');          // the ladder says "Silver+"; the pack says "Silver Plus"
  const packColor = name => (D.run.ladder.find(l => l.name === name) || {}).color || '#b8743a';
  const packArt = (name, draw, keep) => `<span class="pkart"><span class="pkc top"></span><span class="pkmedal"><svg class="pkgem" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-gem"/></svg></span><b class="${/\+$/.test(name) ? 'plus' : ''}">${A.esc(packName(name))}</b><span class="pkinfo">Draw ${draw} · Keep ${keep}</span><span class="pkc bot"></span><span class="pksheen"></span></span>`;
  // The pack you tapped in the tally flies to the middle of the row where your cards will be dealt, and tears open there.
  function flyPackHTML(pack) {
    return `<span class="pack flypack" aria-hidden="true" style="--pc:${packColor(pack.name)}">${packArt(pack.name, pack.draw, pack.keep)}</span>`;
  }
  // The pack, torn open: the top strip rips off and the cards come out of it (decoration only: the cards can be tapped at once).
  function tearHTML(pack) {
    const col = packColor(pack.name), art = packArt(pack.name, pack.draw, pack.keep);
    // One jagged tear line across the pack (y by x), shared by the body and the four pieces of the strip, so they fit exactly until they part.
    const W = 190, N = 20, yz = j => 49 + (j % 2 ? 5 : -5) * (j === 0 || j === N ? 0 : 1), xz = j => j * W / N;
    const bodyClip = `polygon(${Array.from({ length: N + 1 }, (_, j) => `${xz(j)}px ${yz(j) - 36}px`).join(',')},${W}px 224px,0 224px)`;
    const segs = Array.from({ length: 4 }, (_, k) => { const j0 = k * N / 4, j1 = (k + 1) * N / 4, w = xz(j1) - xz(j0), pts = []; for (let j = j1; j >= j0; j--) pts.push(`${xz(j) - xz(j0)}px ${yz(j)}px`); return `<div class="pk tseg" style="left:${xz(j0)}px;width:${w}px;--k:${k};clip-path:polygon(0 0,${w}px 0,${pts.join(',')})"><div class="sa" style="left:${-xz(j0)}px">${art}</div></div>`; }).join('');
    const shreds = Array.from({ length: 14 }, (_, i) => { const x = (i / 13 - .5) * 190, a = -1.2 + (i % 5) * .5, d = 90 + (i * 53) % 150; return `<i style="margin-left:${Math.round(x)}px;--w:${10 + (i * 7) % 12}px;--h:${8 + (i * 5) % 12}px;--dx:${Math.round(Math.sin(a) * d + x * .6)}px;--dy:${Math.round(-Math.abs(Math.cos(a)) * d - 40 + (i % 3) * 40)}px;--r:${(i % 2 ? 1 : -1) * (160 + (i * 37) % 260)}deg"></i>`; }).join('');
    const sparks = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283 + .2, d = 170 + (i * 47) % 120; return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d * .8 - 30)}px;--s:${16 + (i * 7) % 14}px">✦</i>`; }).join('');
    return `<div class="tear" style="--pc:${col}" aria-hidden="true"><span class="rays"></span><span class="shock"></span><span class="beam"></span><div class="tpack">${segs}<div class="pk tbody" style="clip-path:${bodyClip}">${art}</div><span class="seam"></span><span class="tflash"></span><span class="shreds">${shreds}</span></div><span class="sparks">${sparks}</span></div>`;
  }
  // The Leaderboard, full screen, between the end of the Dig and the gems being added up. One column for each number. In the top row, each player's poker chip (gold trim, their colour) marks their best Dig so far: it starts stacked on 0 and never goes down.
  // Under it, as many rows as there are players: each player's second marker, their live position, whose order in the column is the tiebreaker (whoever reached the number first is higher up).
  // The Crown waits on 3; the first to lock that in takes it onto their name below, and anyone who does better steals it.
  // The Digs that have ended this round, from the Board's log: a piece whose Dig is over stays on the board (a gem or a starburst), so nobody vanishes.
  const endedNow = run => { const out = {}; for (const e of (run.board.log || [])) if (e.r === run.round && (e.k === 'bank' || e.k === 'boom')) out[e.id] = e; return out; };
  function boardGrid(run, anim) {
    const bd = run.board, players = bd.players, rows = Math.max(1, players.length);
    const rawBest = p => { const m = Board.marker(bd, p.id, 'best'); return m ? m.n : 0; };
    // While a round is played back, where everyone stood after the events shown so far (the real board once all of them have been); until their turn comes a player is where they were.
    const rs = anim && anim.events.length ? replayState(run, anim) : null;
    const bestN = p => rs ? rs.best[p.id] : rawBest(p);
    const tr = rs ? Math.max(bd.crownStart, ...players.map(p => rs.best[p.id])) : Board.tracker(bd);
    const holder = rs ? rs.holder : Board.holder(bd);
    const crownNew = !!anim && anim.crownFor !== undefined && anim.crownFor !== holder; if (anim) anim.crownFor = holder;
    const live = rs ? players.map(p => { const n = rs.pos[p.id] || 0; return { p, m: { n, rank: rs.at[n].indexOf(p.id) + 1 }, going: true }; })
      : players.map(p => { const r = S.match ? S.match.runs[p.id] : p.id === run.me ? run : null; if (!r || r.phase !== 'dig' || !r.dig || r.dig.over) return null; const m = Board.marker(bd, p.id, 'pledge'); return { p, m: { n: m ? m.n : 0, rank: m ? m.rank : 1 + players.indexOf(p) }, going: true }; }).filter(Boolean);          // (a round that is over has no second markers: each Dig ended, and with it the piece; while a Dig goes on, its piece is on its number)
    const ended = rs ? rs.ended : endedNow(run);
    if (!rs) for (const p of players) { const e = ended[p.id]; if (e && !live.some(x => x.p === p)) live.push({ p, m: { n: e.n, rank: 100 + players.indexOf(p) }, going: false }); }          // (a Dig that has ended is still on the board)
    const max = Math.max(D.run.boardNumbers, tr + 1, ...players.map(p => bestN(p) + 1), ...live.map(x => x.m.n + 1));
    const crownCol = bd.crownStart + 1;
    const ord = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
    const rankOf = p => { const m = Board.marker(bd, p.id, 'best'); return m ? m.rank : 0; };
    const stackOrder = players.slice().reverse().sort((a, b) => rankOf(b) - rankOf(a));          // in a stack the better spot lies on top (before anyone has banked, you do)
    const labels = `<div class="bcol blabels"><div class="bhead"><b class="blab">Best</b><small>locked in</small></div><div class="bband"><span>This round · not banked</span></div>${Array.from({ length: rows }, (_, i) => `<div class="bspot lab">${ord[i] || i + 1 + 'th'}</div>`).join('')}</div>`;
    const cols = Array.from({ length: max + 1 }, (_, n) => {
      const chips = stackOrder.filter(p => bestN(p) === n).map((p, k) => `<i class="pchip ${p.id === run.me ? 'me' : ''}" data-p="lbtip" data-t="chip" data-pid="${p.id}" style="--pc:${p.color};--k:${k}" title="${A.esc(p.name)}: best ${n}">${p.id === run.me ? '<b>You</b>' : ''}</i>`).join('');
      const here = live.filter(x => x.m.n === n).sort((x, y) => x.m.rank - y.m.rank);
      return `<div class="bcol ${n <= tr ? 'free' : ''}" data-n="${n}"><div class="bhead"><span class="bn">${n}${!holder && n === crownCol ? '<span class="bcrown" aria-label="Crown">♛</span>' : ''}</span><span class="bchips">${chips}</span></div><div class="bband"></div>${Array.from({ length: rows }, (_, i) => {
        const x = here[i];
        return `<div class="bspot ${i === 0 ? 'top' : ''}">${x ? `<i class="bdisc ${x.p.id === run.me ? 'me' : ''} ${ended[x.p.id] && ended[x.p.id].k === 'boom' ? 'blown' : ''}" data-p="lbtip" data-t="piece" data-pid="${x.p.id}" style="--pc:${x.p.color}" title="${A.esc(x.p.name)}${(rs ? x.going : Board.marker(bd, x.p.id, 'pledge')) ? ': this Dig' : ''}">${x.p.id === run.me ? '<b>You</b>' : ''}</i>${ended[x.p.id] ? (ended[x.p.id].k === 'bank' ? (ended[x.p.id].final ? `<span class="bgem bwin" role="img" aria-label="wins">♛</span>` : `<span class="bgem" aria-label="${ended[x.p.id].gems || 0} gems"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-gem"/></svg><b>${ended[x.p.id].gems || 0}</b></span>`) : `<span class="bboom" aria-label="BOOM"></span>`) : ''}` : ''}</div>`;
      }).join('')}</div>`;
    }).join('');
    const names = players.map(p => `<span class="bpl ${p.id === run.me ? 'me' : ''}" data-p="lbtip" data-t="chip" data-pid="${p.id}" style="--pc:${p.color}"><i class="pchip mini"></i><b>${A.esc(p.name)}${p.id === holder ? '<span class="cjewel' + (crownNew ? ' new' : '') + '" aria-label="holds the Crown">♛</span>' : ''}</b></span>`).join('');
    return `<div class="bbwrap bstack"><div class="bgrid" style="grid-template-columns:70px repeat(${max + 1},minmax(0,1fr))">${labels}${cols}</div></div><div class="bplayers">${names}</div>`;
  }

  // Tapping something on the Leaderboard says what it is. (Worked out when you tap, from what is on the board then.)
  const ordWord = i => ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'][i] || (i + 1) + 'th';
  const mons = n => `${n} Monster${n === 1 ? '' : 's'}`;
  function curAnim(run) {
    if (S.panel === 'board') return S.boardAnim;
    if (S.panel !== 'done') return null;
    const sel = S.doneTab && S.doneTab <= run.rounds ? S.doneTab : run.rounds, tab = sel === run.rounds ? null : sel;
    return tab ? (S.boardAnim && S.boardAnim.round === tab ? S.boardAnim : histAnim(run, tab)) : null;
  }
  function lbExplain(run, an, t, pid, n) {
    const bd = run.board, players = bd.players, rs = an && an.events.length ? replayState(run, an) : null, ended = rs ? rs.ended : endedNow(run);
    const nm = p => p.id === run.me ? 'You' : p.name, is = p => p.id === run.me ? 'are' : 'is', their = p => p.id === run.me ? 'your' : 'their';
    const bestN = p => rs ? rs.best[p.id] : (Board.marker(bd, p.id, 'best') || { n: 0 }).n;
    const rank = p => (Board.marker(bd, p.id, 'best') || { rank: 99 }).rank;
    const posOf = p => { if (rs) return rs.pos[p.id] || 0; const e = ended[p.id]; if (e) return e.n; const r = S.match ? S.match.runs[p.id] : p.id === run.me ? run : null, d = r && r.dig; return d ? Math.max(d.monstersDug, d.survived) : 0; };
    const placeOf = p => {          // where a player stands on their best Dig: tied players share a place, and the one who got there first has the better spot
      const b = bestN(p); if (!b) return `${nm(p)} ${p.id === run.me ? 'have' : 'has'} not banked yet, so ${their(p)} best is 0.`;
      const above = players.filter(q => bestN(q) > b).length, tied = players.filter(q => bestN(q) === b).sort((x, y) => rank(x) - rank(y));
      if (tied.length === 1) return `${nm(p)} ${is(p)} in ${ordWord(above)} place with ${mons(b)} banked.`;
      return `${tied.map(nm).join(' and ')} are tied for ${ordWord(above)} place with ${mons(b)} banked. ${nm(tied[0])} got there first, so ${tied[0].id === run.me ? 'you hold' : 'they hold'} the better spot.`;
    };
    const p = players.find(x => x.id === pid);
    if (t === 'chip') return `<b>${A.esc(nm(p))}'s best Dig</b><br>${A.esc(placeOf(p))}`;
    if (t === 'piece') {
      const e = ended[pid];
      if (e && e.k === 'boom') return `<b>${A.esc(nm(p))} went BOOM</b><br>The Dig ended on Monster ${e.n} and earned nothing.`;
      if (e && e.k === 'bank') return `<b>${A.esc(nm(p))} ${e.final ? 'finished ahead' : 'banked'}</b><br>${A.esc(nm(p))} ${e.final ? 'ended the last round with' : 'banked after surviving'} ${mons(e.n)}${e.final ? '' : `, with ${e.gems || 0} gem${(e.gems || 0) === 1 ? '' : 's'}`}.${e.crown ? ' That took the Crown.' : ''}`;
      return `<b>${A.esc(nm(p))}</b><br>${A.esc(nm(p))} ${is(p)} on Monster ${posOf(p)} this round and ${p.id === run.me ? 'have' : 'has'} not banked yet.`;
    }
    // a column: everyone on that number
    const chips = players.filter(q => bestN(q) === n).sort((x, y) => rank(x) - rank(y)), here = players.filter(q => (ended[q.id] ? ended[q.id].n : posOf(q)) === n && (rs ? (ended[q.id] || rs.pos[q.id] !== undefined) : true));
    const who = [...chips.map(q => `${nm(q)}: best banked Dig`), ...here.map(q => { const e = ended[q.id]; return e ? `${nm(q)} ${e.k === 'boom' ? 'went BOOM here' : 'banked here'}` : `${nm(q)} ${is(q)} here now`; })];
    return `<b>${n === 0 ? 'The start' : mons(n)}</b><br>${who.length ? who.map(A.esc).join('<br>') : 'Nobody here yet.'}`;
  }
  // Three little pictures, one line each: the way every explanation here starts. `pics` are [picture, line] pairs; anything more goes in text underneath.
  const threePics = pics => `<div class="three">${pics.map(([pic, line], i) => `<div class="t3"><span class="n">${i + 1}</span><span class="pic">${pic}</span><p>${line}</p></div>`).join('')}</div>`;
  const vPiece = (c = '#2b86d1', t = '') => `<b class="vpiece" style="--pc:${c}">${t}</b>`;
  const vCells = (n, at, mark) => `<span class="vcells">${Array.from({ length: n }, (_, i) => `<i class="${i === at ? 'on' : ''}">${i === at && mark ? mark : i}</i>`).join('')}</span>`;
  const lbHelpHTML = () => `<div class="mnote-back top" data-p="lbhelpclose"><div class="mnote lbhelp" role="dialog" aria-label="How the Leaderboard works"><h3>The Leaderboard</h3>
    ${threePics([
      [vCells(5, 3, vPiece()), 'Each column is a number of <b>Monsters survived</b>. Further right is better.'],
      [`${vPiece('#2b86d1', '★')}<span class="vsay">best</span>`, 'Your <b>chip</b> is your best banked Dig. It stays between rounds.'],
      [`${vPiece()}<span class="varrow">→</span>${ic('gem')}<span class="vsay">or</span><span class="vboom">${ic('damage')}</span>`, 'Bank: a <b>gem</b>. Go <b>BOOM</b>: a starburst, and that Dig earns nothing.']])}
    <ul>
    <li>A piece moves up each time its player meets a Monster, so the quicker you reach a number, the better your spot. If two players bank the same number, whoever got there first holds the better spot.</li>
    <li>The <b>Crown</b> ♛ goes to the best chip. It waits on ${D.run.crownStart + 1} until someone banks that many. In the last round nobody banks: your piece is your score.</li>
    <li>When a round ends the board <b>plays back what happened</b>. Fast forward runs it four times quicker.</li>
    <li><b>Tap</b> any piece or chip to see what it means.</li></ul><button class="btn" data-p="lbhelpclose">Got it</button></div></div>`;
  const lbTipHTML = () => S.lbTip ? `<div class="mnote-back top" data-p="lbtipclose"><div class="mnote lbtip" role="dialog" aria-label="On the Leaderboard"><p>${S.lbTip}</p></div></div>` : '';
  // Tap-to-explain: any word, symbol or number on a screen can say what it is. The text of a game term is in the glossary (D.glossary); the rest is here.
  const fillG = t => t.replace(/\[\[([\w.]+)\]\]/g, (_, k) => k.split('.').reduce((o, x) => (o || {})[x], R));
  const tipOf = (name, text, icon, now) => `<b>${icon ? ic(icon) + ' ' : ''}${A.esc(name)}</b><br>${text}${now !== undefined ? `<br><span class="dim">You have <b>${now}</b> right now.</span>` : ''}`;
  function termTip(key, arg) {
    const g = D.glossary.find(x => x.key === key), st = S.st, inDig = S.panel === 'dig' && st;
    if (g) return tipOf(g.name, A.esc(fillG(g.text)), g.icon, inDig ? { heart: st.heart, grit: st.grit, extraroll: st.reroll }[key] : undefined);
    if (key === 'monsters') return tipOf('Monsters', `There are always ${cards().filter(c => c.type === 'Monster' && c.deck === R.startingDeck).reduce((n, c) => n + ((Engine.damageSteps(c.text) || []).length), 0)} Monster cards in your deck. They come in three sets, A, B and C. Each time you meet one from a set it hits harder: the numbers are what it deals, in order. The red one is the Monster you are facing, the dim ones you have already met.`, 'damage');
    if (key === 'geode') return tipOf('Geode', `A Geode is a card that gives you a gem. Dig one and the gem goes in your Bank.`, 'gem');
    if (key === 'pack') { const t = D.run.ladder[Number(arg)]; if (!t) return ''; return tipOf(`${t.name} Pack`, `Draw <b>${t.draw}</b> Booster cards and keep <b>${t.keep}</b> of them. You open it by banking <b>${t.at}</b> gems or more.<br>${t.draw}:${t.keep} is just that: cards drawn : cards kept.`, 'gem'); }
    if (key === 'whatprep') { const pk = S.run && S.run.prep && S.run.prep.pack, n = pk ? pk.keep : 1; return tipOf('Your Booster Pack', `First time playing? Just pick ${['none', 'one', 'two', 'three', 'four'][n] || n} and see how the game works.`); }          // (the same words in every round)
    if (key === 'boomthis') return tipOf('BOOM!', `Your Health ran out, so that Dig earned nothing: you lose the gems you were carrying. Your best banked score (the chip on top) stays where it was, so you only lose this round's progress. Next you see the Leaderboard, then you open a smaller Booster Pack.`, 'damage');
    return '';
  }
  // The round, played back: every move of every marker in the order it happened, quickly, until someone's Dig ends (a bank or a BOOM); then it waits for a tap and says what happened.
  const boardEvents = run => (run.board.log || []).filter(e => e.r === (run.phase === 'done' ? run.round : run.round - 1));
  function replayState(run, an) {
    const bd = run.board, ps = bd.players, best = Object.fromEntries(ps.map(p => [p.id, an.from[p.id] || 0])), pos = {}, at = { 0: ps.map(p => p.id) }, ended = {};
    const put = (id, n) => { for (const k of Object.keys(at)) at[k] = at[k].filter(x => x !== id); (at[n] || (at[n] = [])).push(id); };
    let top = bd.crownStart, holder = null; for (const p of ps) if (best[p.id] > top) { top = best[p.id]; holder = p.id; }          // who held the Crown before the round
    for (const e of an.events.slice(0, an.k)) {
      if (e.k === 'move') { pos[e.id] = e.n; put(e.id, e.n); continue; }
      ended[e.id] = e;          // a Dig that is over: its piece stays where it stopped, with a gem (what it earned) or a starburst (BOOM), until the board is done
      if (e.k === 'bank') { if (e.n > best[e.id]) best[e.id] = e.n; if (e.crown) holder = e.id; }
    }
    if (an.k >= an.events.length && !an.hist) { for (const p of ps) { const m = Board.marker(bd, p.id, 'best'); best[p.id] = m ? m.n : 0; } holder = Board.holder(bd); }          // (at the end it is the real board)
    return { best, pos, at, holder, ended };
  }
  function boardText(run, e, from) {
    const you = e.id === run.me, nm = you ? 'You' : run.board.players.find(p => p.id === e.id).name;
    if (e.k === 'move') return `${nm} ${you ? 'reach' : 'reaches'} ${e.n}.`;
    if (e.k === 'boom') return `${nm} went BOOM${e.n ? ` at ${e.n}` : ''}.`;
    if (e.final) return `${nm} ${you ? 'win' : 'wins'}.`;
    const g = e.gems || 0; let t = `${nm} banked at ${e.n} with ${g} gem${g === 1 ? '' : 's'}`;
    if (e.crown) t += ' and took the Crown';
    return t + (you && e.newBest ? '. New Best!' : '.');
  }
  // The pieces that moved slide from where they were (the Leaderboard is drawn again after every event; the old places were noted just before).
  const boardRects = () => Object.fromEntries([...$.querySelectorAll('.bgrid .bdisc[data-pid], .bgrid .pchip[data-pid]')].map(el => [el.className.split(' ')[0] + el.dataset.pid, rr(el)]));
  function boardAnimate() {
    const an = S.boardAnim; if (!an || !an.rects || (S.panel !== 'board' && S.panel !== 'done')) return;
    const old = an.rects, fx = an.fx; an.rects = null; an.fx = null;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const o0 = fx && old['bdisc' + fx.id];
    if (o0) {          // the piece whose Dig just ended: it fades where it stood, with a little BOOM or what it earned
      const host = document.createElement('div'); host.style.cssText = `position:fixed;left:0;top:0;width:0;height:0;transform-origin:0 0;transform:scale(${K});pointer-events:none;z-index:60`; if (an.fast) host.className = 'fastfx'; document.body.appendChild(host); setTimeout(() => host.remove(), 1400);          // (the little effects are drawn in design pixels, like the board they sit on)
      const mk = (cls, html) => { const d = document.createElement('div'); d.className = 'bfx ' + cls; d.style.cssText = `left:${o0.left}px;top:${o0.top}px;width:${o0.width}px;height:${o0.height}px`; d.innerHTML = html; host.appendChild(d); return d; };
      const pl = S.run.board.players.find(p => p.id === fx.id);
      if (fx.k === 'leave') { const g = mk('ghost', ''), c = pl ? pl.color : '#888'; g.style.background = `radial-gradient(circle at 34% 28%, color-mix(in srgb, ${c} 55%, #fff), ${c} 58%, color-mix(in srgb, ${c} 55%, #000))`; g.style.border = `2px solid color-mix(in srgb, ${c} 60%, #000)`; }
      if (fx.k === 'boom') {
        mk('boom', `<i class="flash"></i><i class="ring"></i><i class="core"></i>${Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283 + (i % 2) * .12, d = 50 + (i % 4) * 22; return `<i class="sp" style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;--s:${7 + (i * 5) % 11}px"></i>`; }).join('')}`);
        const g = $.querySelector('.bgrid'); if (g) { g.classList.remove('bshake'); void g.offsetWidth; g.classList.add('bshake'); if (an.fast) g.style.animationDuration = '.12s'; else g.style.animationDuration = ''; }
      }
    }
    for (const el of $.querySelectorAll('.bgrid .bdisc[data-pid], .bgrid .pchip[data-pid]')) {
      const o = old[el.className.split(' ')[0] + el.dataset.pid]; if (!o) continue;
      const r = rr(el), dx = o.left - r.left, dy = o.top - r.top;
      if (Math.abs(dx) + Math.abs(dy) > 2) el.animate([{ translate: `${dx}px ${dy}px`, zIndex: 5 }, { translate: '0 0', zIndex: 5 }], { duration: an.fast ? 75 : 300, easing: 'cubic-bezier(.4,.1,.3,1)' });
    }
  }
  const REPLAY_MS = an => window.DDB_BOARD_PACE !== undefined ? window.DDB_BOARD_PACE : an && an.fast ? 120 : 480;          // Fast forward is the same show, four times quicker
  function boardNext() {          // the next event; the whole round plays on by itself, and a bank or a BOOM lingers a little (its piece stays, with its gem or starburst)
    const an = S.boardAnim; if (!an || an.k >= an.events.length) return;
    an.rects = boardRects(); an.k++; const ev = an.events[an.k - 1]; an.fx = ev.k === 'boom' ? ev : null; render();
    if (an.k < an.events.length) boardPlay(false, ev.k !== 'move');
  }
  function boardPlay(first, linger) {
    const an = S.boardAnim; if (!an || an.timer || an.k >= an.events.length) return;
    const ms = REPLAY_MS(an) * (first ? 2 : linger ? 2.6 : 1);
    const go = () => { an.timer = null; if (S.boardAnim !== an) return; if (S.gmenu || S.help || S.tip || S.lbTip || S.lbHelp) { an.timer = setTimeout(go, 250); return; }          // the menu or How to play is open: the replay waits for you
      if (S.panel === 'board' || S.panel === 'done') boardNext(); };
    an.timer = setTimeout(go, ms);
  }
  const boardScale = () => Math.max(.5, Math.min(1, (VH() - 24) / 860)).toFixed(3);
  // The full-size Leaderboard, opened by tapping the little one while you dig (the opponents keep going behind it).
  function lbFullHTML() {
    if (!S.lbFull || S.panel !== 'dig' || !S.run) return '';
    const run = S.run, names = run.board.players.map(p => `<span class="bpl ${p.id === run.me ? 'me' : ''}" data-pid="${p.id}" style="--pc:${p.color}"><i class="pchip mini"></i><b>${A.esc(p.name)}${p.id === Board.holder(run.board) ? '<span class="cjewel" aria-label="holds the Crown">♛</span>' : ''}</b></span>`).join('');
    return `<div class="lbfull bigboard" data-p="lbclose" style="--bv:${boardScale()}"><h2 class="steptitle">Leaderboard</h2>${boardGrid(run, null).replace(/<div class="bplayers">[\s\S]*$/, `<div class="bplayers">${names}</div>`).replace(/ data-p="lbtip"/g, '')}<button class="btn alt lbhelpbtn" data-p="lbhelp">What is this?</button></div>`;
  }
  function boardHTML() {
    const run = S.run, final = run.phase === 'done', an = S.boardAnim, more = !!an && an.k < an.events.length;          // (a tap goes on after each result; Fast forward runs through them all; the button to go on is there all the time)
    const cap = !an ? '' : `<p class="bcap" role="status">${an.k === 0 ? `Round ${run.round - 1} is over.` : A.esc(boardText(run, an.events[an.k - 1], an.from)).replace('New Best!', '<em class="newbest">New Best!</em>')}</p>`;
    const bv = boardScale();          // everything on this screen is drawn at this size, so it always fits: nothing here scrolls
    return `<div class="panel setup bigboard" style="--bv:${bv}"><button class="btn alt lbhelpbtn" data-p="lbhelp">What is this?</button><div class="scroll"><h2 class="steptitle">Leaderboard</h2>${boardGrid(run, an)}${cap}</div><div class="foot">${more ? (an.fast ? '<button class="btn alt" data-p="boardskip">Skip ⏭</button>' : '<button class="btn alt" data-p="boardfast">Fast forward ⏩</button>') : ''}<button class="btn" data-p="boardgo">${final ? 'See the result' : 'Booster Pack'}</button></div></div>`;
  }
  // The tally after a bank, shown one piece at a time while a thermometer fills up beside it: Treasure, a pause, Monsters, a pause, then you tap the die; and only when the die has landed does the pack appear.
  const TP = () => window.DDB_TALLY_PACE || 1;                         // tests speed this up
  function tallyStage(run, pr) {                                       // 0 nothing yet · 1 Treasure · 2 Monsters · 3 (not used: the die appears already rolling) · 4 the die rolls · 5 it is added: the total and the thermometer rise together · 6 the pack
    if (!S.tally || !SAME(S.tally.run, run) || S.tally.key !== run.round) {
      const masked = !!(cfg.eng && cfg.eng.masked && cfg.eng.masked(run.round));
      const t = S.tally = { run, key: run.round, stage: pr.escape !== null && !masked ? 6 : 0, shown: 0, masked }; S.tallyInfo = null;
      const go = (n, ms) => setTimeout(() => { if (S.tally === t && t.stage < n) { t.stage = n; if (S.panel === 'prep' && SAME(S.run, run)) render(); } }, ms * TP());
      if (t.stage < 3) { go(1, 500); go(2, 1400); setTimeout(() => escapeRoll(t), 2300 * TP()); }          // Treasure, Monsters, the die: one beat apart          // the die appears already rolling
    }
    return S.tally.stage;
  }
  // The Escape Bonus die rolls by itself once the tally has been shown; then it is added, the total and the thermometer rise together, and the pack appears.
  function escapeRoll(t) {
    const run = t.run; if (S.tally !== t || t.stage >= 4 || !run.prep || (run.prep.step !== 'escape' && !t.masked)) return;
    if (t.masked) { t.masked = false; cfg.eng.unmask(); } else if (S.match) Match.rollEscape(S.match); else Run.rollEscape(run);
    t.stage = 4; persist();
    const up = n => ms => setTimeout(() => { if (S.tally === t && t.stage < n) { t.stage = n; if (S.panel === 'prep' && SAME(S.run, run)) render(); } }, ms * TP()); up(5)(1200); up(6)(2500);
    if (S.panel === 'prep' && SAME(S.run, run)) render();
  }
  // The reward ladder as a thermometer: the pack you would get at each number of gems, lit as the fill passes it.
  function gemChart(lvl, final, countFrom) {
    const L = D.run.ladder, max = L[L.length - 1].at + 5, pct = v => Math.min(100, Math.max(0, v / max * 100)), from = S.tally ? S.tally.shown : 0, got = [...L].reverse().find(t => t.at <= lvl) || L[0];
    if (S.tally) S.tally.shown = pct(lvl);
    const rows = L.map(t => `<div class="grow ${t.at <= lvl ? 'reached' : ''} ${final && t === got ? 'got' : ''}" data-p="term" data-k="pack" data-i="${L.indexOf(t)}" style="bottom:${pct(t.at)}%;--pc:${t.color}"><span class="gat">${t.at}</span><i class="gtick"></i><span class="gname"><b>${t.draw}:${t.keep}</b> ${A.esc(t.name)}</span></div>`).join('');
    const next = L.find(t => t.at > lvl);
    return `<aside class="gchart" style="--lv:${from}%" data-to="${pct(lvl)}%" aria-label="${lvl} gems"><div class="gtube"><div class="gfill"></div></div><div class="gbubble"><b class="cnt" ${countFrom !== null && countFrom !== undefined ? `data-cf="${countFrom}" data-ct="${lvl}"` : ''}>${lvl}</b>${ic('gem')}</div>${rows}</aside>`;
  }
  // What each part of the sum is (tap it to see this line).
  const tallySays = pr => ({ geo: `${pr.geodes} gem${pr.geodes === 1 ? '' : 's'} from Geode cards.`, mon: `${pr.monsters} gem${pr.monsters === 1 ? '' : 's'} from Monster cards: ${D.rules.survivedGems} for each Monster you survived.`, die: `The Escape Bonus: when you escape, you get a random bonus from 1 to ${D.rules.die}.`, sum: `Your gems this round. The more you have, the bigger your Booster Pack.` });
  // How much room the cards of the pack and Starter Kit screens have. In a two-player game the screen is only about as tall as half the iPad and nothing else matters, so they get nearly all of it.
  const prepRoom = (extra = 0) => cfg.duel ? { avail: VH() - 120 - extra / 2, ss: .9, ps: 1 } : { avail: VH() - 32 - 150 - 92 - 30 - 20 - extra, ss: .6, ps: .8 };
  function prepHTML() {
    const run = S.run, pr = run.prep, step = pr.step, rolled = pr.escape !== null;
    const key = `${run.round}:${pr.escape}`, tumble = rolled && S.fxEsc !== key; S.fxEsc = key;
    const ico = (t, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${extra}><use href="#${D.types[t].icon}"/></svg>`;
    // what you banked, as tiles: Geodes + Monsters survived + the Escape Bonus die = gems
    let body = '', foot = '';
    if (pr.banked && (step === 'escape' || step === 'pack')) {
      const stage = tallyStage(run, pr), lvl = stage < 1 ? 0 : stage < 2 ? pr.geodes : stage < 5 ? pr.geodes + pr.monsters : pr.gems;
      // Every piece has its place from the start (hidden until it is its turn), so nothing moves when the next one appears.
      const cl = n => stage >= n ? 'pop' : 'unseen';
      const part = (k, cls, title, inner) => `<button class="t ${cls} ${S.tallyInfo === k ? 'asked' : ''}" data-p="tallyinfo" data-k="${k}" title="${title}" aria-label="${title}: what is this?">${inner}</button>`;
      const eq = `<div class="eq">${part('geo', cl(1), 'Geode cards', ico('Treasure') + pr.geodes)}<span class="op ${cl(2)}">+</span>${part('mon', cl(2), 'Monster cards', ico('Monster') + pr.monsters)}<span class="op ${cl(3)}">+</span>${part('die', 'die ' + cl(3), 'Escape Bonus', rolled ? d10(tumble ? '' : pr.escape, tumble ? 'fx-tumble' : '', pr.escape) : d10('', 'idle'))}<span class="op ${cl(5)}">=</span>${part('sum', 'sum ' + cl(5), 'Gems', `<b class="cnt" ${stage === 5 ? `data-cf="${pr.geodes + pr.monsters}" data-ct="${pr.gems}"` : ''}>${stage >= 5 ? pr.gems : pr.geodes + pr.monsters}</b>${ic('gem')}`)}</div>`;
      const tnote = `<p class="tnote" role="status">${S.tallyInfo ? tallySays(pr)[S.tallyInfo] || '' : ''}</p>`;
      const info = rolled ? Run.packInfo(run) : null, col = info ? (D.run.ladder.find(l => l.name === info.name) || {}).color || '#b8743a' : '', plus = info && /\+$/.test(info.name);
      foot = `<button class="btn alt whatprep" data-p="term" data-k="whatprep">What is this?</button>`;
      const packBtn = stage >= 6 ? `<button class="pack pop" data-p="openpack" style="--pc:${col}" aria-label="Open the ${A.esc(packName(info.name))} Pack">${packArt(info.name, info.draw, info.keep)}</button>` : '';
      const packRoom = stage >= 6 ? packBtn : `<span class="pack ghostpack" aria-hidden="true"></span>`;          // the pack's place is kept from the start, so nothing moves when it appears
      body = `<div class="tallyrow" ${stage < 6 ? 'data-p="skiptally"' : ''}><h2 class="steptitle tallytop">Booster Pack</h2><div class="tallymain">${eq}${tnote}${packRoom}</div>${gemChart(lvl, stage >= 6, stage === 5 ? pr.geodes + pr.monsters : null)}</div>`;
    } else if (step === 'escape') body = '';
    else if (step === 'pack') {
      // The same layout the cards will be dealt into: the Keep places on top and, in the middle of the row below, the closed pack. It tears open right there.
      const info = Run.packInfo(run), col = (D.run.ladder.find(l => l.name === info.name) || {}).color || '#b8743a', plus = /\+$/.test(info.name);
      const need = Math.min(info.keep, info.draw), W = Math.min(VW(), 1180) - 48, room = prepRoom(), avail = room.avail;
      const ss = Math.min(room.ss, fitCards(need, room.ss, W, avail * .46)), sh = 350 * ss, ps = Math.min(room.ps, fitCards(info.draw, room.ps, W, avail - sh - 14, 12));
      const slots = Array.from({ length: need }, (_, i) => `<div class="kslot empty" data-i="${i}" style="width:${250 * ss}px;height:${sh}px"><span class="kplus">keep</span></div>`).join('');
      body = `<div class="kitbar"><b>${A.esc(packName(info.name))} Pack</b></div><div class="kslots">${slots}</div><div class="poolhead">Your cards</div><div class="cards pool closedpack" style="height:${350 * ps}px;--pks:${Math.min(1, Math.max(.45, 350 * ps / 270)).toFixed(3)}"><button class="pack" data-p="openpack" style="--pc:${col}" aria-label="Open the ${A.esc(packName(info.name))} Pack">${packArt(info.name, info.draw, info.keep)}</button></div>`;
      foot = `<button class="btn alt whatprep" data-p="term" data-k="whatprep">What is this?</button><button class="btn" data-p="keepgo" disabled>Keep</button>`;          // (already there, so nothing moves when the cards are dealt)
    } else if (step === 'keep') {
      const need = Run.keepCount(run);
      const fxKey = `${run.round}:${pr.offer.map(c => c.uid).join()}`, first = S.fxPack !== fxKey; S.fxPack = fxKey;       // the pack tears open once, the first time these cards are drawn
      // The same layout as the Starter Kit: your places on top, the cards you drew below. Tap a card to move it up (tap it again to put it back), or drag it.
      const W = Math.min(VW(), 1180) - 48, room = prepRoom(), avail = room.avail;
      const ss = Math.min(room.ss, fitCards(need, room.ss, W, avail * .46)), sh = 350 * ss;
      const chosen = pr.picked.map(id => pr.offer.find(c => c.uid === id)).filter(Boolean), hand = pr.offer.filter(c => !pr.picked.includes(c.uid));
      const ps = Math.min(room.ps, fitCards(hand.length, room.ps, W, avail - sh - 14, 12));
      const slots = Array.from({ length: need }, (_, i) => { const c = chosen[i]; return `<div class="kslot ${c ? '' : 'empty'}" data-i="${i}" style="width:${250 * ss}px;height:${sh}px">${c ? pcard(c, ss, { act: 'pick', sel: true, badge: i + 1, kslot: true }) : '<span class="kplus">keep</span>'}</div>`; }).join('');
      body = `<div class="kitbar"><b>${A.esc(packName(pr.pack.name))} Pack</b></div><div class="kslots">${slots}</div><div class="poolhead">Your cards</div><div class="cards pool ${first && S.packFrom ? 'fly' : ''}" style="--pks:${Math.min(1, Math.max(.45, 350 * ps / 270)).toFixed(3)}">${first ? tearHTML(pr.pack) : ''}${first && S.packFrom ? flyPackHTML(pr.pack) : ''}${hand.map((c, i) => pcard(c, ps, { act: 'pick', i: pr.offer.indexOf(c), deal: first, dx: ((pr.offer.length - 1) / 2 - pr.offer.indexOf(c)) * (250 * ps + 14) })).join('')}</div>`;
      foot = `<button class="btn alt whatprep" data-p="term" data-k="whatprep">What is this?</button>${run.owned.length ? `<button class="btn alt ownedbtn" data-p="owned">Your cards (${run.owned.length})</button>` : ''}<button class="btn" data-p="keepgo" ${pr.picked.length === need ? '' : 'disabled'}>Keep</button>`;
    } else if (step === 'reveal') {            // a Mystery Box: the same screen as the pack. The cards you did not keep fly away, then the next card of the deck is dealt face down in the row and turns over; nothing moves on until you say so
      const key = `${run.round}:reveal`, first = S.fxReveal !== key; S.fxReveal = key;
      const kept = pr.offer.filter(c => pr.picked.includes(c.uid)), rest = pr.offer.filter(c => !pr.picked.includes(c.uid)), need = kept.length;
      const W = Math.min(VW(), 1180) - 48, room = prepRoom(), avail = room.avail;
      const ss = Math.min(room.ss, fitCards(need, room.ss, W, avail * .46)), sh = 350 * ss, ps = Math.min(room.ps, fitCards(rest.length, room.ps, W, avail - sh - 14, 12));          // (the same sizes as on the pack screen)
      const slots = kept.map((c, i) => `<div class="kslot" data-i="${i}" style="width:${250 * ss}px;height:${sh}px">${pcard(c, ss, { act: 'noop', sel: true, badge: i + 1, kslot: true })}</div>`).join('');
      const from = first ? S.keepFrom : null;
      const sweep = first && rest.length ? `<div class="sweep" aria-hidden="true">${rest.map((c, i) => {
        const r = from && from[c.uid] ? from[c.uid] : { x: VW() / 2 - 63 + (i - (rest.length - 1) / 2) * 130, y: VH() * .5, w: 125, h: 175 };
        return `<span class="sweepcard" style="--i:${i};left:${Math.round(r.x)}px;top:${Math.round(r.y)}px;width:${Math.round(r.w)}px;height:${Math.round(r.h)}px;--tx:${-Math.round(r.x + r.w + 120)}px;--ty:${-Math.round(r.y + r.h + 100)}px">${A.playCard(c, r.w / 250)}</span>`;
      }).join('')}</div>` : '';
      const flip = (c, i) => `<span class="flipcard ${first ? '' : 'still'}" style="--i:${i};width:${250 * ps}px;height:${350 * ps}px"><span class="fback"><span class="cardback"></span></span><span class="ffront">${A.playCard(c, ps)}</span></span>`;
      body = `${sweep}<div class="kitbar"><b>${A.esc(packName(pr.pack.name))} Pack</b></div><div class="kslots">${slots}</div><div class="poolhead">You also keep the next card of the deck</div><div class="cards pool revealpool" style="height:${350 * ps}px">${pr.extra.map((c, i) => flip(c, i)).join('')}</div>`;
      foot = `<button class="btn" data-p="continuereveal">Choose your Starter Kit</button>`;
    } else {            // the Starter Kit: your places on top (last round's kit is already in them), the rest of your cards below
      const key = `${run.round}:kit`, first = S.fxKit !== key; S.fxKit = key;
      const W = Math.min(VW(), 1180) - 48, room = prepRoom(32), avail = room.avail;
      const ss = Math.min(room.ss, fitCards(pr.kitMax, room.ss, W, avail * .46)), sh = 350 * ss;
      const prev = (run.kit || []).map(c => c.uid), kitCards = pr.kitPick.map(id => run.owned.find(c => c.uid === id)).filter(Boolean);
      const hand = run.owned.filter(c => !pr.kitPick.includes(c.uid)).sort((x, y) => (pr.gained.includes(y.uid) ? 1 : 0) - (pr.gained.includes(x.uid) ? 1 : 0));          // what you just won comes first, top left
      const ps = Math.min(room.ps, fitCards(Math.max(1, hand.length), room.ps, W, avail - sh - 14, 12));          // (an empty hand keeps the size and room of one card, so nothing moves)
      const tagOf = c => (first && S.keepFrom && pr.picked.includes(c.uid) ? { kept: true } : {}) ;
      const tagOf2 = c => ({ ...tagOf(c), ...(c.cantStart ? { tag: "Can't start", tagCls: 'last' } : pr.gained.includes(c.uid) ? { tag: 'NEW', tagCls: 'new' } : prev.includes(c.uid) ? { tag: 'Last round', tagCls: 'last' } : {}) });
      const gemIc = `<svg class="kgem" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-gem"/></svg>`;
      const slots = Array.from({ length: pr.kitMax }, (_, i) => { const c = kitCards[i]; return `<div class="kslot ${c ? '' : 'empty'}" data-i="${i}" style="width:${250 * ss}px;height:${sh}px">${c ? pcard(c, ss, { act: 'kitpick', sel: true, badge: i + 1, i: i, deal: false, ...tagOf2(c) }) : `${gemIc}<span>gem</span>`}</div>`; }).join('');
      const n = kitCards.length, same = prev.length && prev.length === n && prev.every((id, i) => id === pr.kitPick[i]);
      const say = 'You will draw these first.';
      const from = first ? S.keepFrom : null, rest = first && !pr.extra.length ? pr.offer.filter(c => !pr.picked.includes(c.uid)) : [];          // (after a Mystery Box they flew away on the pack screen already: only once)
      const sweep = rest.length ? `<div class="sweep" aria-hidden="true">${rest.map((c, i) => {
        const r = from && from[c.uid] ? from[c.uid] : { x: VW() / 2 - 63 + (i - (rest.length - 1) / 2) * 130, y: VH() * .34, w: 125, h: 175 };
        return `<span class="sweepcard" style="--i:${i};left:${Math.round(r.x)}px;top:${Math.round(r.y)}px;width:${Math.round(r.w)}px;height:${Math.round(r.h)}px;--tx:${-Math.round(r.x + r.w + 120)}px;--ty:${-Math.round(r.y + r.h + 100)}px">${A.playCard(c, r.w / 250)}</span>`;
      }).join('')}</div>` : '';
      body = `${sweep}<div class="kitbar"><b>Starter Kit</b></div><div class="krow"><div class="kslots ${first ? 'kfirst' : ''}">${slots}</div><p class="kdef">${say}<small>Empty spots will be filled with <button class="wordtap" data-p="term" data-k="geode">Geodes</button>.</small></p></div><div class="poolhead">Your cards</div><div class="cards pool ${first ? 'kfirst' : ''}" style="min-height:${Math.round(350 * ps) + 24}px">${hand.map((c, i) => pcard(c, ps, { act: 'kitpick', i, ...tagOf2(c) })).join('')}</div>`;
      const dd = cfg.duel && S.match, rdy = dd && dd.ready[run.me];
      foot = `<button class="btn ${rdy ? 'waiting' : ''}" data-p="startround" ${rdy ? 'disabled' : ''}>${dd ? (rdy ? 'Waiting for the other player…' : `Ready · round ${run.round}/${run.rounds}`) : `Start round ${run.round}/${run.rounds}`}</button>`;
    }
    const stage = step === 'kit' || step === 'keep' || step === 'reveal' || (step === 'pack' && !pr.banked) ? body : `<div class="prepstage">${body}</div>`;
    const tallyOn = pr.banked && (step === 'escape' || step === 'pack') && S.tally && S.tally.stage < 6;          // while the total is being counted up, a tap anywhere (even down by the buttons) speeds it up
    return `<div class="panel setup prep" ${tallyOn ? 'data-p="skiptally"' : ''}><div class="scroll" id="setupScroll">${stage}</div>${foot ? `<div class="foot">${foot}</div>` : ''}</div>`;
  }
  // One round of the run, as the Leaderboard looked when it ended (every piece where its Dig stopped, with its gem or starburst); `from` is where everybody's best stood before it.
  function histAnim(run, r, k) {
    const log = run.board.log || [], events = log.filter(e => e.r === r), from = Object.fromEntries(run.board.players.map(p => [p.id, 0]));
    for (const e of log) if (e.r < r && e.k === 'bank') from[e.id] = Math.max(from[e.id] || 0, e.n);
    return { from, events, k: k === undefined ? events.length : k, hist: true, newBest: false, timer: null, rects: null, fx: null, fast: false };
  }
  // The end of a run: the Leaderboard is the result. A big line says who won; the tabs at the top left look back at any round (its Leaderboard as it ended, and a button to watch it again); buttons look at the cards you built, and start a new game.
  function doneHTML() {
    const run = S.run, r = run.result, m = S.match, mr = m && m.result;
    const won = m ? mr.winner === run.me : r.crown, sel = S.doneTab && S.doneTab <= run.rounds ? S.doneTab : run.rounds, tab = sel === run.rounds ? null : sel;          // one tab for each round, the last one (the end of the game) lit to begin with
    const title = tab ? `Round ${tab}` : m ? (mr.winner === run.me ? 'You win!' : mr.winner ? `${(run.board.players.find(p => p.id === mr.winner) || { name: 'The AI' }).name} wins` : 'Nobody took the Crown') : (r.crown ? 'You hold the Crown!' : 'The Crown stays on the table');
    const tabs = `<div class="dtabs" role="tablist">${Array.from({ length: run.rounds }, (_, i) => `<button class="dtab ${sel === i + 1 ? 'on' : ''}" data-p="donetab" data-k="${i + 1}" role="tab" aria-label="${i + 1 === run.rounds ? 'Round ' + (i + 1) + ', the end of the game' : 'Round ' + (i + 1)}">${i + 1}</button>`).join('')}</div>`;
    const an = tab ? (S.boardAnim && S.boardAnim.round === tab ? S.boardAnim : histAnim(run, tab)) : null, playing = !!an && an.k < an.events.length;
    const cap = tab && an && an.k > 0 ? `<p class="bcap" role="status">${A.esc(boardText(run, an.events[an.k - 1], an.from))}</p>` : '';
    return `<div class="panel setup bigboard enddone" style="--bv:${boardScale()}">${tabs}<button class="btn alt lbhelpbtn" data-p="lbhelp">What is this?</button><div class="scroll"><h2 class="endtitle ${won && !tab ? 'won' : ''}">${A.esc(title)}</h2>${boardGrid(run, an)}${cap}</div><div class="foot"><span class="endbtns">${tab ? (playing ? (an.fast ? '<button class="btn alt" data-p="boardskip">Skip ⏭</button>' : '<button class="btn alt" data-p="boardfast">Fast forward ⏩</button>') : '<button class="btn alt" data-p="donereplay">Watch again</button>') : ''}${run.owned.length ? `<button class="btn alt" data-p="owned">Your cards (${run.owned.length})</button>` : ''}</span>${S.viewBest ? '<button class="btn" data-p="closebest">‹ Back</button>' : '<button class="btn alt" data-p="mainmenu">Main menu</button><button class="btn" data-p="startrun">New game</button>'}</div></div>`;
  }
  // ----- the table -----
  function track(res, max, cur, live, color, plan = 0) {
    let cells = '';
    for (let i = 0; i <= max; i++) cells += `<div class="tc ${i === cur ? 'now' : i < cur ? 'lit' : ''} ${plan > 0 && i <= cur && i > cur - plan ? 'spend' : ''}"><b>${i}</b></div>`;
    return `<button class="track ${live ? 'live' : ''}" data-p="${res}" style="--n:${max + 1};--tc:${color}" aria-label="${res} ${cur}">${cells}</button>`;
  }
  // The Monster pile: every Monster you are done with, by set, against each set's ladder, so you can see how many you have met and what is coming.
  function monsterPileHTML(st) {
    const sets = cards().filter(c => c.type === 'Monster' && c.deck === R.startingDeck);
    return `<div class="mpile" data-p="term" data-k="monsters"><h4>Monster damage</h4>${sets.map((c, si) => {
      const k = A.monsterLook(c), steps = Engine.damageSteps(c.text) || [], met = st.monsterPile.filter(x => x.id === c.id).length + (st.fight && st.fight.monster.id === c.id ? 1 : 0), letter = 'ABCD'[si] || '';
      return `<div class="mset" title="${A.esc(c.name)}"><span class="mb" style="--bd:${k.border};--hot:${k.hot};--c1:${k.c1};--ink:${k.ink}">${letter}</span><span class="lad">${steps.map((v, i) => `<i class="${i < met ? 'met' : i === met ? 'next' : ''}">${v}</i>`).join('')}</span></div>`;
    }).join('')}</div>`;
  }
  function drillHTML(st, can) {
    const f = st.fight, plan = f && f.phase === 'before' ? f.plan : 0;
    return `<section class="drill"><div class="tracks">
      <div class="trow"><button class="tlab" data-p="term" data-k="heart" aria-label="Health: what is this?">${ic('heart')}</button><div class="tbody">${track('heart', R.caps.heart, st.heart, false, '#e8344e')}</div></div>
      <div class="trow"><button class="tlab" data-p="term" data-k="extraroll" aria-label="Extra Rolls: what are these?">${ic('extraroll')}</button><div class="tbody">${track('reroll', R.caps.reroll, st.reroll, can.reroll, '#2eaf68')}</div></div>
      <div class="trow"><button class="tlab" data-p="term" data-k="grit" aria-label="Grit: what is this?">${ic('grit')}</button><div class="tbody">${track('grit', R.caps.grit, st.grit, can.gritBefore || can.gritAfter, '#e8731a', plan)}</div></div>
    </div>${monsterPileHTML(st)}</section>`;
  }
  // Cards are laid out at full size, like on a real table. A card is drawn at 250 x 350 and scaled by --ca (the dig row) or --cb (the Power / Ongoing row); fitTable() sets both after layout.
  const cw = (html, v) => `<span class="cw" style="--s:var(--${v})"><span class="cs">${html}</span></span>`;
  // Cards with a number from the smallest to the biggest (lying on their side once they have fired), then your other Ongoing cards, then your Consumables: you check "what can I do?" left to right.
  function tableauHTML(st, freshUid) {
    const f = st.fight, after = f && f.phase === 'after', total = after ? f.result : null, elig = after ? Dig.eligible(st) : [];
    const usableCons = new Set(Dig.usable(st).map(x => x.card)), acts = new Set(Dig.actions(st).map(x => x.card)), mod = new Set(after ? Dig.mayUse(st) : []);
    const underOf = c => (st.under[c.uid] || []).map((m, i) => `<span class="underc" style="--k:${i}">${cw(A.playCard(m, 1), 'cb')}</span>`).join('');
    const held = st.last && !st.over && !f && (st.last.type === 'Ongoing' || st.last.type === 'Consumable') ? st.last : null;          // still lying in the dug pile: it moves up when you dig the next card
    if (!SAME(S.tabDig, st)) { S.tabDig = st; S.tabSeen = null; }          // a new Dig: nothing arrives, everything is simply there
    const seen = S.tabSeen || null, nowSeen = new Set(), isNew = c => { nowSeen.add(c.uid); return !!seen && !seen.has(c.uid); };
    const power = st.line.filter(e => e.card !== held).map((e, i) => ({ e, i })).sort((a, b) => a.e.at - b.e.at || a.i - b.i).map(x => x.e);
    // the cards that have just fired do it one at a time: each lifts, glows, and lies down in turn (only the first time they are drawn lying down)
    if (!SAME(S.fireDig, st)) { S.fireDig = st; S.fireSeen = new Set(); }
    const fireKey = e => e.card.uid + ':' + st.monstersDug, order = f ? f.fired.filter(e => e.tapped && !S.fireSeen.has(fireKey(e))) : [];          // (each card you use lifts, glows and lies down)
    for (const e of order) S.fireSeen.add(fireKey(e));
    const cards = power.map(e => {
      const cloning = st.pending && st.pending.kind === 'clone';
      const fk = order.indexOf(e), can = elig.includes(e), need = after && !e.tapped ? Dig.unmetFor(st, e) : null;          // reached by the result, but not everything it asks for is true
      const cls = ['tcard', isNew(e.card) ? 'arrive' : '', cloning ? 'pick' : '', can ? 'elig' : '', e.tapped ? 'done' : '', fk >= 0 && !window.DDB_NO_FIRE_FX ? 'firenow' : '', (total !== null && e.at > total && !e.tapped) || need !== null ? 'off' : ''].join(' ');
      const tag = (e.cloned ? '×2' : e.at > e.base ? '↑' + e.at : e.at < e.base ? '↓' + e.at : '') + (f && f.deferred.includes(e) ? ' waits' : '') + (need !== null ? `needs ≤${need} ♥` : '');
      return `<button class="${cls} ${(st.under[e.card.uid] || []).length ? 'hasunder' : ''}" ${fk >= 0 ? `style="--k:${fk}"` : ''} data-p="card" data-uid="${e.card.uid}" data-id="${A.esc(e.card.id)}" aria-label="${A.esc(e.card.name)}, Ongoing ${e.at}${e.tapped ? ', used' : ''}${can ? ', you can use it now' : ''}">${underOf(e.card)}${cw(A.playCard({ ...e.card, number: e.at }, 1), 'cb')}${tag ? `<span class="tg">${A.esc(tag)}</span>` : ''}</button>`;
    });
    const ongoing = st.ongoing.filter(o => o !== held), cons = st.cons.filter(o => o !== held);
    const broke = o => false;
    const ready = new Set(Dig.defeatReady(st).map(x => x.card)), usedD = o => !!f && ((f.defeat && (f.defeatUsed || []).includes(o.uid)) || (f.untapUsed || []).includes(o.uid));
    const ong = ongoing.map(o => `<button class="tcard inplay ${acts.has(o) || mod.has(o) || ready.has(o) ? 'elig' : ''} ${usedD(o) ? 'done' : ''} ${isNew(o) ? 'arrive' : ''} ${(st.under[o.uid] || []).length ? 'hasunder' : ''}" data-p="${ready.has(o) ? 'usedefeat' : mod.has(o) ? 'usemod' : acts.has(o) ? 'action' : 'zoom'}" data-uid="${o.uid}" data-id="${A.esc(o.id)}" aria-label="${A.esc(o.name)}, Ongoing${ready.has(o) ? ', you can use it now' : ''}">${underOf(o)}${cw(A.playCard(o, 1), 'cb')}${usedD(o) ? '<span class="tg">✓</span>' : ''}</button>`);
    const con = cons.map(o => `<button class="tcard inplay cons ${usableCons.has(o) ? 'elig' : ''} ${isNew(o) ? 'arrive' : ''}" data-p="${usableCons.has(o) ? 'usecons' : 'zoom'}" data-uid="${o.uid}" data-id="${A.esc(o.id)}" aria-label="${A.esc(o.name)}, Single-Use${usableCons.has(o) ? ', you can use it now' : ''}">${cw(A.playCard(o, 1), 'cb')}</button>`);
    S.tabSeen = nowSeen;
    const groups = [cards, ong, con].filter(g => g.length);
    return `<section class="tableau" data-n="${cards.length + ong.length + con.length}">${groups.map(g => g.join('')).join('<span class="tsep"></span>')}</section>`;
  }
  // The card you just dug always lands in the same spot, right beside the Mine.
  // Drawing a card: it comes off the Mine (face down), slides into the flip spot and turns over on the way. Used for every card you flip, and by the main menu's picture.
  const backOf = v => `<span class="cw" style="--s:${v}"><span class="cs"><span class="cardback"></span></span></span>`;
  const drawn = (front, back) => `<span class="draw"><span class="drface">${front}</span><span class="drback">${back}</span></span>`;
  function dugHTML(st) {
    const f = st.fight, fx = S.fx, before = S.dugShown;          // the card that was in the flip spot before this render: it stays visible underneath while the new card flips over it
    const under = c => c ? `<span class="under">${cw(A.playCard(c, 1), 'ca')}</span>` : '';
    if (f) S.dugShown = f.monster;
    const marks = f ? f.markers : 0;          // damage markers on the Monster: what you take is its damage minus these
    const markers = marks > 0 ? `<span class="dmarks" role="img" aria-label="${marks} damage markers">${Array.from({ length: Math.min(marks, 7) }, () => '<i><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-damage"/></svg></i>').join('')}${marks > 7 ? `<b>+${marks - 7}</b>` : ''}</span>` : '';
    if (f) return `<button class="mcard" data-p="zoom" data-uid="${f.monster.uid}" aria-label="${A.esc(f.monster.name)}${marks ? ', ' + marks + ' damage markers' : ''}. Tap to see how Monsters work"><span class="flipwrap ${f.monster.uid !== fx.mon ? 'landing' : ''}">${f.monster.uid !== fx.mon ? under(before) + drawn(cw(A.playCard(f.monster, 1, { step: f.step }), 'ca'), backOf('var(--ca)')) : cw(A.playCard(f.monster, 1, { step: f.step }), 'ca')}${f.defeat ? '<span class="stamp defeated">Defeated</span>' : ''}</span>${markers}</button>`;       // tap the Monster for the big card and how Monsters work; you leave the fight by tapping the Mine (dig on) or the Bank (stop)
    // Every card you dig lands here, face up. A Power or Ongoing card stays here until you dig the next card; then it moves up to the others (see tableauHTML).
    const show = st.last;
    S.dugShown = show || null;
    if (!show) return '';
    const fresh = st.last.uid !== fx.last, oc = show === st.last && show.type === 'Monster' && !st.over ? st.flags.lastOutcome : null;
    const useIt = show.type === 'Consumable' && Dig.usable(st).some(x => x.card === show);
    return `<button class="mcard ${useIt ? 'elig' : ''}" data-p="${useIt ? 'usecons' : 'zoom'}" data-uid="${show.uid}" aria-label="${A.esc(show.name)}${oc ? ', ' + oc : ''}"><span class="flipwrap">${fresh ? under(before) + drawn(cw(A.playCard(show, 1), 'ca'), backOf('var(--ca)')) : cw(A.playCard(show, 1), 'ca')}${fresh && show.type === 'Treasure' ? burstHTML(10) : ''}${oc ? `<span class="stamp ${oc}">${oc === 'defeated' ? 'Defeated' : 'Survived'}</span>` : ''}</span></button>`;
  }
  // The action zone, bottom right: the die, the button that takes the damage, and one line saying what the game is waiting for.
  // What the action zone holds, and (once you have rolled) the die itself, which stays where the Roll button was: in the right-hand column above the Bank.
  function diceHTML(st, can) {
    const f = st.fight;
    if (f) {
      const after = f.phase === 'after', left = Dig.gritLeft(st, f);
      if (!after) {          // a Monster is in front of you: Grit goes into the roll (+1 each) if you want; the die to tap is on the Mine
        const plan = f.plan, say = plan ? `+${Dig.planBoost(st)} to your roll` : left ? 'Put Grit in the roll?' : '';
        const planner = st.grit > 0 || plan > 0 ? `<div class="gritplan"><span class="gval">${ic('grit')}<b>${plan}</b></span><span class="gbtns"><button class="gbtn" data-p="gritminus" ${plan > 0 ? '' : 'disabled'} aria-label="Less Grit">−</button><button class="gbtn" data-p="gritplus" ${plan < left ? '' : 'disabled'} aria-label="More Grit">+</button></span></div><div class="gnote">${say}</div>` : '';
        const again = f.again ? `<div class="aprompt">${ic('extraroll')} Rolling again</div>` : '';
        return { html: `<div class="action prea"><div class="gwrap">${again}${planner}</div><button class="rollgo" data-p="roll" aria-label="Roll the die">${d10('', 'idle')}<b>Tap to roll</b></button></div>`, die: '' };          // the die to tap is here, next to where you choose your Grit: you stop, look, decide, then roll
      }
      const rollKey = `${st.digs}:${f.rolls}:${f.die}`, shown = f.fixed !== null ? f.fixed : f.die, fresh = rollKey !== S.fx.roll;
      // the die says the roll; one line adds up the result: 7 + 2 Grit + 1 cards = 10
      const parts = f.parts || [], calc = `<div class="calc">${parts.length > 1 ? parts.map((p, i) => i === 0 ? `${p.v}` : p.set ? `→ ${p.v}` : `${p.v >= 0 ? '+' : '−'} ${Math.abs(p.v)}${p.label === 'Grit' || p.label === 'Grit after' ? ' ' + ic('grit') : ''}`).join(' ') + ' =' : 'Result'} <b>${f.result}</b></div>`;
      const elig = Dig.eligible(st);
      const rdy = Dig.defeatReady(st), names = rdy.map(r => r.card.name).join(' and '), nUse = elig.length + rdy.length;
      const useAll = nUse > 1 ? `<button class="chip useall" data-p="triggerall">Use all ${nUse}</button>` : '';
      const rdyNote = rdy.length ? `<div class="skipnote ${S.confirmSkip === f ? 'ask' : ''}">${S.confirmSkip === f ? `You can still use ${A.esc(names)}.<br>Tap again to go on without ${rdy.length > 1 ? 'them' : 'it'}.` : `The Monster is defeated: tap ${A.esc(names)} to use ${rdy.length > 1 ? 'them' : 'it'}.`}</div>` : '';
      const fired = f.fired.length ? `<div class="fired" role="status" aria-label="${f.fired.length} card${f.fired.length === 1 ? '' : 's'} fired">${f.fired.map(e => `<i>${A.esc(e.card.name)}</i>`).join('')}</div>` : '';
      const gu = can.gritAfter && Dig.gritUseful(st);          // Grit is only suggested when it would power up another card
      const dmg = Dig.previewDamage(st), lethal = dmg >= st.heart && dmg > 0, savers = [elig.length || Dig.mayUse(st).length ? 'use cards' : '', lethal && can.reroll ? (st.reroll > 0 ? 'use an Extra Roll' : 'spend Health on an Extra Roll') : '', lethal && gu ? 'spend Grit' : '', lethal && Dig.usable(st).length ? 'use a Single-Use card' : ''].filter(Boolean), sure = savers.length > 0 && S.confirmFace;          // this would end your Dig and you can still do something: the first tap on "take damage" only asks
      const rr = can.reroll ? `<button class="rerollbtn" data-p="reroll" aria-label="Extra Roll">${ic('extraroll')}<span>Extra Roll</span><small>${st.reroll} left</small></button>` : '';
      const gb = gu ? `<button class="gritbtn" data-p="gritspend" aria-label="Spend ${Dig.gritAfterCost(st)} Grit for +1">${ic('grit')}<span>${Dig.gritAfterCost(st)} → +1</span><small>${st.grit} left</small></button>` : '';
      const die = `<span class="deckdie"><span class="dieb rollbtn still">${d10(fresh ? '' : shown, fresh ? 'fx-tumble' : '', shown)}</span></span>`;
      const take = f.defeat ? '' : `<button class="takedmg ${lethal ? 'lethal' : ''} ${sure ? 'sure' : ''} ${fresh ? 'waitroll' : ''}" data-p="face">${sure ? `You can still ${savers.join(' or ')}.<br>Tap again to take ${dmg} ${ic('damage')}` : dmg ? `Take ${dmg} ${ic('damage')}` : `Take 0 ${ic('damage')}`}</button>`;          // (a defeated Monster needs no tap: dig on, or bank)
      return { die, html: `<div class="action">${calc}${rdyNote}<div class="astack">${useAll}${take}<div class="abtns">${rr}${gb}</div></div></div>` };
    }
    if (st.pending && st.pending.kind === 'dug') {
      const p = st.pending;
      return { html: `<div class="action"><div class="aprompt">${A.esc(p.card.name)}</div><div class="abtns">${p.options.map(o => `<button class="chip dugopt" data-p="dugchoose" data-v="${o.card.uid}">${o.kind === 'shoo' ? `Put it on the bottom` : 'Shuffle it back'} <small>(${A.esc(o.name)})</small></button>`).join('')}<button class="chip dugopt" data-p="dugchoose" data-v="resolve">Use it</button></div></div>`, die: '' };
    }
    if (st.pending) return { html: `<div class="action"><div class="aprompt">${A.esc(st.pending.card.name)}: tap a card with a number</div></div>`, die: '' };
    if (st.over) return { html: '', die: '' };
    // The last round is a race: nobody banks. Say so, and say what to do: keep digging until you lead; once you lead, wait (digging on only risks the lead).
    const lastRound = !!(S.run && st.board && st.board.final);
    const myBest = S.run ? (Board.marker(S.run.board, S.run.me, 'best') || { n: 0 }).n : 0, past = lastRound && st.board.lead && Math.max(st.monstersDug, st.survived) > myBest;          // in the last round your job is to get one past your best; only then may you wait and speed the others up
    const say = lastRound ? (st.board.allOut ? 'You are winning. Keep digging to push your score higher, but a BOOM now costs you this score: only your best from earlier rounds would count. Or see the result.' : st.board.lead ? (past ? `You are in the lead with ${(leaderLine() || {}).n}. Keep digging to push it higher, or wait to see if everyone else goes BOOM.` : `You are in the lead with ${(leaderLine() || {}).n}. Try to get one past it.`) : leaderLine() ? `${leaderLine().name} ${leaderLine().is} in the lead with ${leaderLine().n}. Try to beat that score.` : 'The last round: nobody banks. Dig until you are in the lead.') : can.bank ? 'Tap your Mine deck to dig, or Bank to keep your gems' : 'Tap the Mine to dig';
    const holdBtn = lastRound && st.board.allOut ? `<button class="btn" data-p="hold">See the result</button>` : '';
    const ffBtn = past && aiDigging() ? `<button class="btn alt ffbtn" data-p="ff" ${S.ff ? 'disabled' : ''}>${S.ff ? 'Fast-forwarding…' : 'Fast-forward your opponents'}</button>` : '';          // you wait; this speeds the opponent up until they pass you or go BOOM
    return { html: `<div class="action"><div class="aprompt">${say}</div>${ffBtn}${holdBtn}</div>`, die: '' };
  }
  // ----- little things that pop. What is new since the last drawing is remembered, so each flourish plays once, on the thing that just happened. -----
  const fxOf = st => st ? { last: st.last ? st.last.uid : null, mon: st.fight ? st.fight.monster.uid : null, roll: st.fight && st.fight.phase === 'after' ? `${st.digs}:${st.fight.rolls}:${st.fight.die}` : null, gems: st.geodeGems + st.monsterGems, over: st.over && JSON.stringify(st.over) } : { last: null, mon: null, roll: null, gems: 0, over: null };
  S.fx = fxOf(null);
  const burstHTML = n => `<span class="burst">${Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + .35, d = 90 + (i * 37) % 55; return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;animation-delay:${(i % 3) * 35}ms">${A.gemSvg(D.gems[i % D.gems.length], '22px')}</i>`; }).join('')}</span>`;
  const confettiHTML = n => `<span class="confetti">${Array.from({ length: n }, (_, i) => `<i style="left:${4 + (i * 53) % 92}%;animation-delay:${(i * 97) % 900}ms">${A.gemSvg(D.gems[(i * 5) % D.gems.length], '22px')}</i>`).join('')}</span>`;
  // BOOM!: a real explosion: a flash, a fireball with shock rings, sparks, debris and smoke flying out, the whole table shaking, and a starburst that slams in.
  const boomFxHTML = () => {
    const r = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };          // (the same bits every time)
    const sparks = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.283 + r(i) * .4, d = 260 + r(i + 40) * 340; return `<i class="bspark" style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d * .8)}px;--s:${6 + Math.round(r(i + 9) * 12)}px;--d:${(r(i + 3) * .25).toFixed(2)}s;--r:${Math.round(a * 57.3)}deg"></i>`; }).join('');
    const debris = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283 + r(i + 5), d = 220 + r(i + 20) * 300; return `<i class="bdeb" style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d * .7 + 120)}px;--s:${14 + Math.round(r(i + 2) * 20)}px;--r:${Math.round((r(i + 7) - .5) * 900)}deg;--d:${(r(i + 1) * .12).toFixed(2)}s"></i>`; }).join('');
    const smoke = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283 + r(i + 11), d = 90 + r(i + 30) * 230; return `<i class="bsmoke" style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d * .6 - 60)}px;--s:${150 + Math.round(r(i + 6) * 150)}px;--d:${(.15 + r(i + 8) * .35).toFixed(2)}s"></i>`; }).join('');
    return `<span class="bx" aria-hidden="true"><i class="bflash"></i><i class="bray"></i><i class="bcore"></i><i class="bring r1"></i><i class="bring r2"></i><i class="bring r3"></i>${smoke}${debris}${sparks}<i class="bstar2"></i><i class="bstar"></i></span>`;
  };
  function tableHTML() {
    const st = S.st, can = Dig.can(st), f = st.fight, fx = S.fx;
    const freshUid = st.last && st.last.uid !== fx.last ? st.last.uid : null;
    const won = !!f && f.defeat && f.phase === 'after' && !st.over && !st.pending, finalR = !!(st.board && st.board.final);          // a Monster you have defeated needs no "continue": tapping the Mine to dig on, or the Bank, is how you go on
    const gems = st.geodeGems + st.monsterGems, live = can.dig || won, bankLive = can.bank || (won && !finalR);
    const kn = st.mine.slice(0, st.known), up = kn[0];
    const nextUp = kn.length > 1 ? `<span class="nextup" aria-label="Face up in your Mine">${kn.slice(1, 6).map((c, i) => `<i style="--c:${D.types[c.type].color}">${i + 2} · ${A.esc(c.name)}</i>`).join('')}</span>` : '';
    // the Mine: a deck of cards, the same size as the cards you dig. Cards you can see coming are on top, face up.
    const preRollNow = !!f && f.phase === 'before' && !st.over;          // a Monster is in front of you: the Mine is where you tap to roll (the die sits on it)
    const dz = diceHTML(st, can), deckDie = won ? '' : dz.die;          // the die sits on the Mine: you tap the Mine to roll, and the result lands in the same place
    const deck = `<div class="stack"><button class="deck ${live ? 'live' : ''} ${preRollNow ? 'rolling' : ''}" data-p="dig" ${live ? '' : 'disabled'} aria-label="${`Mine, ${st.mine.length} cards`}">${st.mine.length ? `<span class="cw" style="--s:var(--ca)"><span class="cs">${up ? A.playCard(up, 1) : '<span class="cardback"></span>'}</span></span>` : `<span class="cw" style="--s:var(--ca)"><span class="cs">${A.playCard(Dig.peekBonus(st), 1)}</span></span>`}${nextUp}</button><button class="pilestrip" data-p="pilecount" aria-label="${st.mine.length} cards left in the Mine. Tap to see what is left">${st.mine.length} left</button>${deckDie}</div>`;
    // There is no separate discard pile: the cards you flip land in one spot beside the Mine, and the ones before it are stacked underneath. (Monsters move on to the Monster pile above.)
    const piles = `<div class="piles"><button class="pile bankp ${bankLive ? 'live' : ''}" data-p="bank" ${bankLive ? '' : 'disabled'}><span class="bword">Bank</span><span class="gemline ${gems > fx.gems ? 'fx-bump' : ''}">${gems}${ic('gem')}</span></button></div>`;
    const finalRound = !!(S.run && st.board && st.board.final);          // the last round: nobody banks, so there is no Bank and no gem count
    const rollCol = finalRound ? '' : piles;
    const dug = `<div class="dugz"><div class="slot ${st.discard.length ? 'stacked' : ''}">${dugHTML(st)}</div></div>`;
    const action = `<div class="dicez">${dz.html}</div>`;          // (the Take button is in it, beside the die and never on the Mine, so a quick tap on the Mine cannot take the damage)
    const s = st.over ? Dig.score(st) : null;
    let over = '';
    const ovFx = st.over && JSON.stringify(st.over) !== fx.over ? 'fx' : '';
    if (st.over && S.run) {
      const fin = S.run.round === S.run.rounds;
      const dd = cfg.duel && S.match, both = dd && Duel.bothOver(dd), mv = dd && dd.moved[S.run.me], wait = dd && (mv || !both);
      const next = `<div class="row2"><button class="btn ${wait ? 'waiting' : ''}" data-p="prep" ${wait ? 'disabled' : ''}>${dd ? (mv ? 'Waiting for the other player…' : !both ? 'Waiting for the other player to finish…' : fin ? 'See the result' : 'Continue') : fin ? 'See the result' : 'To Leaderboard'}</button></div>`;          // (the opponents finish their Digs behind the scenes when you tap)
      over = st.over.kind === 'boom'
        ? `<div class="over boom ${ovFx}">${boomFxHTML()}<h2>BOOM!</h2><div class="obody"><button class="whatbtn boomwhat" data-p="term" data-k="boomthis">What is this?</button>${next}</div></div>`
        : `<div class="over ${ovFx}">${ovFx ? confettiHTML(16) : ''}<h2>${fin ? 'In the lead!' : 'Banked!'}</h2><div class="obody"><div class="big">${fin ? '' : `<b>${s.total}</b> ${ic('gem', ' style="width:54px;height:54px;vertical-align:-12px"')}<br>`}<b>${st.survived}</b> Monster${st.survived === 1 ? '' : 's'} survived${fin ? '<br>Everyone else is out' : ''}</div>${next}</div></div>`;
    } else if (st.over) {
      over = (st.over.kind === 'boom'
      ? `<div class="over boom ${ovFx}">${boomFxHTML()}<h2>BOOM!</h2><div class="obody"><button class="whatbtn boomwhat" data-p="term" data-k="boomthis">What is this?</button>`
      : `<div class="over ${ovFx}">${ovFx ? confettiHTML(16) : ''}<h2>Banked!</h2><div class="obody"><div class="big"><b>${s.total}</b> ${ic('gem', ' style="width:30px;height:30px;vertical-align:-6px"')} (${s.geodes} from Geodes, ${s.monsters} from Monsters)<br><b>${s.survived}</b> Monster${s.survived === 1 ? '' : 's'} survived</div>`) + (st.best && st.over.kind === 'bank' ? `<div class="note">Best so far: ${st.best.now.survived} Monsters survived${st.best.newSurvived ? ' (new!)' : ''} · ${st.best.now.gems} gems banked${st.best.newGems ? ' (new!)' : ''}</div>` : '') + `<div class="row2"><button class="btn" data-p="again">New Dig, same kit</button><button class="btn alt" data-p="setup">Choose a kit</button></div></div></div>`;
    }
    S.fx = fxOf(st);
    return `${drillHTML(st, can)}${tableauHTML(st, freshUid)}<div class="mat">${deck}${dug}${action}${rollCol}${over}</div>`;
  }
  // The in-game menu: quiet, small. Your game is saved after every tap, so "Main menu" leaves nothing to lose; there you can Continue it or start a new one.
  function gmenuHTML() {
    return `<div class="gmenu-back" data-p="gmenuclose"></div><div class="gmenu" role="menu"><button data-p="gmenuclose">Back to the game</button>${S.panel === 'dig' ? `<button data-p="undo" ${undoReady() ? '' : 'disabled'}>Undo</button>` : ''}${cfg.eng ? '<button data-p="enginemenu">Online play and more</button>' : ''}<button data-p="help">How to play</button>${cfg.eng ? '<button data-p="settings">Settings</button>' : ''}<button data-p="mainmenu">Main menu</button></div>`;
  }
  // How to play: three little pictures and a line each. The game walks you through the rest; the judgment calls are folded away underneath.
  function helpHTML() {
    const all = cards(), geo = all.find(c => c.type === 'Treasure'), monA = all.find(c => c.type === 'Monster' && c.deck === R.startingDeck), pet = all.find(c => c.type === 'Ongoing' && c.number !== null && c.deck === R.startingDeck);
    const mini = (c, o = {}) => c ? `<span class="cw hmini ${o.cls || ''}" style="--s:.36"><span class="cs">${A.playCard(c, 1, o)}</span></span>` : '';
    const arrow = '<span class="harrow" aria-hidden="true">→</span>';
    const card = (title, pic, line) => `<div class="hcard"><div class="hpic">${pic}</div><b>${title}</b><p>${line}</p></div>`;
    return `<div class="panel helppanel"><div class="shead"><button class="chip back" data-p="closehelp">‹ Back</button><h2>How to play</h2></div><div class="scroll">
      <div class="how">
        ${card('1 · Dig', `<span class="cw hmini" style="--s:.36"><span class="cs"><span class="cardback"></span></span></span>${arrow}${mini(geo, { gem: 2 })}`, 'Tap the Mine to flip a card. Gems go in your Bank.')}
        ${card('2 · Face the Monster', `${mini(monA, { step: 1 })}<span class="hdie">${d10(6, '')}</span>${mini(pet, { cls: 'glow' })}`, 'Tap the die. Every upright numbered card at or below your result glows: tap the ones you want, and each lies down. Survive, and take the Loot.')}
        ${card('3 · Bank or push on', `<span class="hbankpic">5 ${ic('gem')}</span>${arrow}<span class="hsafe">Safe</span>`, 'Bank to keep your gems. Health at 0 is BOOM: you lose everything.')}
      </div>
      <p class="hline">${ic('heart')} <b>Win rounds</b> to open Booster Packs and build a better Mine. Be in the lead when the last round ends.</p>
    </div></div>`;
  }
  // When the next card you dig could be a Monster that would put you out (its damage is at least your Health), a "Careful" note comes up in the middle of the screen and has to be dismissed before you go on:
  // once each time you come into that danger (not again for each card while it lasts, but again if you get out of it and back in).
  // Who leads the final round and with what (their best, or the Dig they are in), for the lines that tell you.
  function leaderLine() {
    const st = S.st, ld = st && st.board && st.board.leader, run = S.run; if (!ld || !run) return null;
    const me = ld.pid === run.me, p = run.board.players.find(x => x.id === ld.pid);
    return { me, name: me ? 'You' : A.esc(p ? p.name : '?'), is: me ? 'are' : 'is', n: ld.n };
  }
  // ----- first-time tips: one short pop-up the first time each thing comes up (and the game waits while it is open) -----
  const TIPS_KEY = DDBLookKey('ddb.tips.seen'), TEACH_KEY = DDBLookKey('ddb.teach'), PLAYED_KEY = DDBLookKey('ddb.played');
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* fine */ } };
  const tipsSeen = () => { try { return JSON.parse(lsGet(TIPS_KEY)) || {}; } catch (e) { return {}; } };
  const firstEver = () => lsGet(PLAYED_KEY) === null;          // as far as this device knows, nobody has played yet
  const teachOn = () => { const v = lsGet(TEACH_KEY); return v === null ? firstEver() : v === '1'; };
  const tipsOn = () => !window.DDB_NO_TIPS && !cfg.duel && teachOn();
  const teachChoice = () => S.teachChoice === undefined ? firstEver() : S.teachChoice;
  const tipText = (tp, extra) => tp.body.replace(/\[\[([\w.]+)\]\]/g, (_, k) => k.split('.').reduce((o, x) => (o || {})[x], D)).replace(/\{(\w+)\}/g, (m, k) => (extra && extra[k] !== undefined ? extra[k] : m));
  function tipScan() {
    if (S.tip || !tipsOn() || S.dangerNote || S.ffNote || S.help || S.gmenu || S.zoom) { if (!S.tip && S.tipQ.length && !tipsOn()) S.tipQ = []; return; }
    const P = S.panel, st = S.st, run = S.run, pr = run && run.prep, seen = tipsSeen(), want = [];
    const add = id => { if (!seen[id] && !want.includes(id) && !S.tipQ.includes(id)) want.push(id); };
    if (P === 'prep' && pr) {
      if (pr.first && pr.step === 'pack') add('welcome');          // the first thing a new game with the box ticked says
      if ((pr.step === 'pack' || pr.step === 'keep') && pr.banked && !pr.first && run.round > 1) add('packgems');
      if (pr.step === 'keep') {
        if (pr.first) add('pack');
        const ty = new Set(pr.offer.map(c => c.type === 'Ongoing' ? (c.number === null ? 'ong' : 'pow') : c.type === 'Consumable' ? 'one' : c.type === 'Immediate' ? 'imm' : ''));
        for (const k of ['imm', 'pow', 'ong', 'one']) if (ty.has(k)) add(k + '-pack');
      }
      if (pr.step === 'kit') { if (run.round > 1 && (R.kitSizes[run.round - 1] || 0) > (R.kitSizes[run.round - 2] || 0)) add('kitgrew'); }
    }
    if (P === 'dig' && st) {
      if (!st.over && !st.fight && !st.pending && !st.last) add('dig');          // the start of the dig, before the first card you flip
      const l = st.last;
      if (l && !st.over) {
        if (l.type === 'Immediate') add('imm-dug'); else if (l.type === 'Consumable') add('one-dug');
        else if (l.type === 'Ongoing') add(l.number === null ? 'ong-dug' : 'pow-dug');
      }
      if (st.cons && st.cons.length) add('one-dug');
      if (st.fight && !st.over) {
        add('monster'); if (st.grit > 0) add('grit'); if (st.reroll > 0) add('extra');
        if (st.fight.phase === 'after' && Dig.eligible(st).length) add('lit');
      }
      if (st.over) add(st.over.kind === 'bank' ? 'bank' : 'boom');
    }
    if (P === 'board') add('board');
    S.tipQ.push(...want);
    if (S.tipQ.length) { S.tip = S.tipQ.shift(); const s = tipsSeen(); s[S.tip] = 1; lsSet(TIPS_KEY, JSON.stringify(s)); }
  }
  // What a card that looked at your Mine saw (tap to carry on; a Dig you are resuming does not show the old one again).
  function peekHTML() {
    const st = S.st, pk = st && st.peek; if (!pk || S.panel !== 'dig' || S.peekSeen === pk.n || S.tip || st.over && !pk) return '';
    const all = cards(), list = pk.cards.map(r => { const c = all.find(x => x.id === r.id); return c ? { ...c, uid: r.uid, tag: r.tag } : null; }).filter(Boolean);
    const sc = Math.min(.5, 760 / Math.max(1, list.length) / 250, 330 / 350);
    return `<div class="mnote-back peekback" data-p="peekok"><div class="mnote peeknote" role="alertdialog" aria-label="${A.esc(pk.src)}"><h3>${A.esc(pk.src)}</h3><div class="peekrow">${list.map(c => `<span class="peekc"><span class="cw ${c.type === 'Monster' ? 'peekmon' : ''}" style="--s:${sc}"><span class="cs">${A.playCard(c, 1)}</span></span>${c.tag ? `<b>${A.esc(c.tag)}</b>` : ''}</span>`).join('')}</div><p>${T(pk.note)}</p><button class="btn bigok" data-p="peekok">Got it</button></div></div>`;
  }
  // Card-type tips point at a card of that type instead of covering the screen.
  function tipTarget(id) {
    const st = S.st, pr = S.run && S.run.prep;
    const typeOf = k => c => k === 'imm' ? c.type === 'Immediate' : k === 'pow' ? c.type === 'Ongoing' && c.number !== null : k === 'ong' ? c.type === 'Ongoing' && c.number === null : c.type === 'Consumable';
    const m = /^(imm|pow|ong|one)-(pack|dug)$/.exec(id);
    if (m && m[2] === 'pack' && pr) { const c = pr.offer.find(typeOf(m[1])); return c ? `.pcard[data-uid="${c.uid}"]` : null; }
    if (m && m[2] === 'dug') return st && st.last && typeOf(m[1])(st.last) ? '.dugz .slot' : (m[1] === 'one' ? '.tcard.cons, .dugz .slot' : '.dugz .slot');
    if (id === 'dig') return '.deck';
    if (id === 'pack' && pr) { const c = pr.offer[0]; return c ? `.pcard[data-uid="${c.uid}"]` : null; }
    if (id === 'monster') return '.dugz .mcard';
    return null;
  }
  function placeTip() {
    const el = $.querySelector('.tipfloat'); if (!el) return;
    const tg = $.querySelector(el.dataset.target); if (!tg) { el.classList.add('mid'); return; }
    const r = rr(tg), w = rr(el), vw = VW(), vh = VH(), gap = 22;
    const below = r.top + r.height / 2 < vh / 2 && r.top + r.height + gap + w.height < vh - 6, top = below ? r.top + r.height + gap : Math.max(6, r.top - gap - w.height);
    const left = Math.max(8, Math.min(vw - w.width - 8, r.left + r.width / 2 - w.width / 2)), ax = Math.max(24, Math.min(w.width - 24, r.left + r.width / 2 - left));
    el.style.left = left + 'px'; el.style.top = top + 'px'; el.style.setProperty('--ax', ax + 'px'); el.classList.add(below ? 'below' : 'above');
    tg.classList.add('tipglow');
  }
  function tipHTML() {
    const tp = S.tip && D.tips.find(x => x.id === S.tip); if (!tp) return '';
    const pr = S.run && S.run.prep, ex = { kit: pr ? pr.kitMax : '', draw: pr && pr.pack ? pr.pack.draw : '', keep: pr && pr.pack ? pr.pack.keep : '' };
    const tg = tipTarget(tp.id);
    if (tg) return `<div class="tipcatch"></div><div class="tipfloat" data-target="${A.esc(tg)}" role="alertdialog" aria-label="${A.esc(tp.title)}"><b class="tipt">${A.esc(tp.title)}</b><p>${A.esc(tipText(tp, ex))}</p><button class="btn bigok" data-p="tipok">Got it</button><i class="tiparrow"></i></div>`;
    return `<div class="mnote-back tipback"><div class="mnote tipnote" role="alertdialog" aria-label="${A.esc(tp.title)}"><h3>${A.esc(tp.title)}</h3><p>${A.esc(tipText(tp, ex))}</p><button class="btn bigok" data-p="tipok">Got it</button></div></div>`;
  }
  function dangerCheck() {
    const st = S.st;
    if (window.DDB_NO_DANGER || S.panel !== 'dig' || !st || st.over || st.fight || st.pending || S.help || S.zoom || finalNote()) return;          // (DDB_NO_DANGER: the tests that script a low Health turn the note off)
    if (!Dig.can(st).dig) return;
    const danger = Dig.maxNextDamage(st) >= st.heart;
    if (!danger || (S.danger && SAME(S.danger.st, st))) return;          // once in the whole Dig: healing back up and being in danger again does not bring it back
    S.danger = { st }; if (tipsOn() && !tipsSeen().danger) S.tipQ.push('danger'); else S.dangerNote = true;
  }
  const ffNoteHTML = () => S.ffNote && S.panel === 'dig' ? `<div class="mnote-back"><div class="mnote" role="alertdialog" aria-label="Fast-forward stopped"><h3>${S.ffNote.name} took the lead!</h3><p>Fast-forward has stopped. ${S.ffNote.name} ${S.ffNote.name === 'You' ? 'are' : 'is'} in the lead with <b>${S.ffNote.n}</b>. Keep digging to beat that.</p><button class="btn bigok" data-p="ffok">Got it</button></div></div>` : '';
  const dangerHTML = () => { const st = S.st; if (!S.dangerNote || S.panel !== 'dig' || !st) return ''; return `<div class="mnote-back"><div class="mnote" role="alertdialog" aria-label="Careful"><h3>Careful!</h3><p>The next Monster could make you go <b>BOOM!</b></p><button class="btn bigok" data-p="dangerok">Got it</button></div></div>`; };
  // A choice that needs more than a tap: which card to take from the discard pile, what number to set the die to, which cards to discard, which way to trade.
  function pickHTML() {
    const pk = S.pick, st = S.st; if (!pk || !st || S.panel !== 'dig') return '';
    const c = findCard(pk.uid); if (!c) return '';
    const mini = (x, act, extra = '') => `<button class="pickcard ${extra}" data-p="${act}" data-uid="${x.uid}" data-v="${x.uid}" aria-label="${A.esc(x.name)}"><span class="cw" style="--s:.4"><span class="cs">${A.playCard(x, 1)}</span></span></button>`;
    let body = '';
    if (pk.kind === 'cons' && (pk.op === 'ductTape' || pk.op === 'generator')) {
      const ab = Dig.compile(c).cons.abilities.find(a => a.op === pk.op), pool = st.discard.filter(x => pk.op === 'generator' ? x.type === 'Consumable' : (x.type === 'Consumable' || x.type === 'Ongoing'));
      body = `<h3>${A.esc(c.name)}</h3><p>Take a card from your discard pile, or take Grit.</p><div class="pickrow">${pool.map(x => mini(x, 'pickgo')).join('') || '<span class="note">Nothing in your discard pile yet.</span>'}</div><div class="pickbtns"><button class="btn" data-p="pickgo" data-v="grit">+${ab.a} ${ic('grit')}</button><button class="btn alt" data-p="pickcancel">Not now</button></div>`;
    } else if (pk.kind === 'cons' && pk.op === 'luck') {
      body = `<h3>${A.esc(c.name)}</h3><p>Set the die to:</p><div class="pickbtns nums">${Array.from({ length: R.die }, (_, i) => `<button class="btn" data-p="pickgo" data-v="${i + 1}">${i + 1}</button>`).join('')}</div><div class="pickbtns"><button class="btn alt" data-p="pickcancel">Not now</button></div>`;
    } else if (pk.op === 'workbench') {
      const ab = Dig.actions(st).filter(x => x.card === c);
      body = `<h3>${A.esc(c.name)}</h3><div class="pickbtns col">${ab.map(x => x.dir === 'g2e' ? `<button class="btn" data-p="pickgo" data-v="g2e">${x.ab.g} ${ic('grit')} → ${x.ab.e} ${ic('extraroll')}</button>` : `<button class="btn" data-p="pickgo" data-v="e2g">${x.ab.e2} ${ic('extraroll')} → ${x.ab.g2} ${ic('grit')}</button>`).join('')}<button class="btn alt" data-p="pickcancel">Not now</button></div>`;
    } else if (pk.op === 'discardSelf') {
      const ab = Dig.actions(st).find(x => x.card === c);
      body = `<h3>${A.esc(c.name)}</h3><p>Discard it for +${ab.ab.n} ${ic(ab.ab.res === 'reroll' ? 'extraroll' : ab.ab.res)}?</p><div class="pickbtns"><button class="btn" data-p="pickgo" data-v="go">Discard it</button><button class="btn alt" data-p="pickcancel">Not now</button></div>`;
    } else if (pk.op === 'tapFor' || pk.op === 'untapTwo') {
      const ab = Dig.actions(st).find(x => x.card === c).ab, tapFor = pk.op === 'tapFor', ents = st.line.filter(e => tapFor ? !e.tapped : e.tapped), room = tapFor ? Math.max(0, Math.ceil((R.caps[ab.res] - st[ab.res]) / ab.n)) : ab.n;
      const res = tapFor ? ic(ab.res === 'reroll' ? 'extraroll' : ab.res) : '';
      body = `<h3>${A.esc(c.name)}</h3><p>${tapFor ? `Tap the cards to tap: +${ab.n} ${res} for each (room for ${room}). A tapped card cannot be used this battle.` : `Tap up to ${ab.n} cards to stand up again.`}</p><div class="pickrow">${ents.map(e => mini({ ...e.card, number: e.at }, 'picktoggle', pk.sel.includes(e.card.uid) ? 'sel' : '')).join('')}</div><div class="pickbtns"><button class="btn" data-p="pickgo" data-v="go" ${pk.sel.length ? '' : 'disabled'}>${tapFor ? 'Tap' : 'Untap'} ${pk.sel.length || ''}</button><button class="btn alt" data-p="pickcancel">Not now</button></div>`;
    } else if (pk.op === 'scrap' || pk.op === 'compactor') {
      const ab = Dig.actions(st).find(x => x.card === c).ab, pool = pk.op === 'scrap' ? [...st.line.map(e => e.card), ...st.ongoing] : st.cons;
      const per = pk.op === 'scrap' ? `+${ab.n} ${ic(ab.res === 'reroll' ? 'extraroll' : ab.res)}` : `+${ab.n} ${ic('heart')}`;
      body = `<h3>${A.esc(c.name)}</h3><p>Tap the cards to discard, ${per} each.</p><div class="pickrow">${pool.map(x => mini(x, 'picktoggle', pk.sel.includes(x.uid) ? 'sel' : '')).join('')}</div><div class="pickbtns"><button class="btn" data-p="pickgo" data-v="go" ${pk.sel.length ? '' : 'disabled'}>Discard ${pk.sel.length || ''}</button><button class="btn alt" data-p="pickcancel">Not now</button></div>`;
    }
    return `<div class="mnote-back"><div class="mnote pick" role="dialog" aria-label="Choose">${body}</div></div>`;
  }
  // What happened, card by card: the Dig's log.
  function logHTML() {
    if (!S.showLog || !S.st || S.panel !== 'dig') return '';
    const lines = S.st.log.slice(-70);
    return `<div class="mnote-back" data-p="showlog"><div class="mnote logp" role="dialog" aria-label="What happened"><h3>What happened</h3><div class="logl">${lines.map(l => `<p class="lg ${l.kind}">${T(l.text)}</p>`).join('')}</div><button class="btn" data-p="showlog">Close</button></div></div>`;
  }
  function render() {
    if (document.body.dataset.mode !== 'play') return;
    if (cfg.cam) cfg.cam.before(S);
    const keep = $.querySelector('#setupScroll'), ks = keep ? keep.scrollTop : 0;
    // The header is only for the table: the Leaderboard and Menu. Everywhere else (Prep, the end of a run) there is just a small Menu in the corner.
    const bar = cfg.duel ? (S.panel === 'dig' && S.st && !S.st.over ? `<div class="pbar slim"><button class="chip seatundo" data-p="undo" ${undoReady() ? '' : 'disabled'}>Undo</button></div>` : '') : S.panel === 'dig'
      ? `<div class="pbar">${S.run ? lbHTML(S.run, S.st) : '<span class="pgrow"></span>'}<button class="chip" data-p="gmenu">Pause</button></div>`
      : `<div class="pbar slim"><button class="chip" data-p="gmenu">Pause</button></div>`;
    dangerCheck();
    tipScan();
    let body;
    if (S.panel === 'menu') body = homeHTML();
    else if (S.panel === 'more') body = moreHTML();
    else if (S.panel === 'mode') body = modeHTML();
    else if (S.panel === 'duelnames') body = duelNamesHTML();
    else if (S.panel === 'board' && S.run) body = boardHTML();
    else if (S.panel === 'prep' && S.run) body = prepHTML();
    else if (S.panel === 'done' && S.run) body = doneHTML();
    else if (S.panel === 'setup' || !S.st) body = setupHTML();
    else body = `<div class="pmain"><div class="ptable ${S.st.fight && S.st.fight.phase === 'before' && !S.st.over ? 'await-roll' : ''}" data-step="${S.st.over ? 'over' : S.st.fight ? (S.st.fight.phase === 'before' ? 'roll' : 'damage') : 'dig'}">${tableHTML()}</div></div>`;       // a Monster is in front of you and nothing else matters until you roll: the rest of the table dims
    const zdyn = S.zoom && S.st && S.panel === 'dig' ? Dig.dynamic(S.st, S.zoom) : null;          // a card whose power depends on the game says what it is worth right now
    const monNote = m => {
      const steps = Engine.damageSteps(m.text), loot = m.bonus ? R.beyond.gems : Engine.lootOf(m.text);
      return `<div class="monhow"><h3>How Monsters work</h3><ol><li>Roll the die. Your roll, plus any Grit and card bonuses, powers up your cards.</li><li>Some cards defeat a Monster or put damage markers on it.</li><li>Then you face it: you take its damage, minus its markers. A defeated Monster deals none.</li><li>${loot ? `Survive it and take its Loot: ${loot} ${ic('gem')}.` : 'Monsters from beyond the Mine have no Loot.'}</li>${steps && steps.length > 1 ? `<li>The next Monster in its set hits harder: ${steps.join(' → ')}.</li>` : ''}</ol></div>`;
    };
    const gTerms = c => {          // the symbols and keywords on a card, with what they mean
      if (c.type === 'Monster' || c.type === 'Treasure') return [];
      const fill = t => t.replace(/\[\[([\w.]+)\]\]/g, (_, k) => k.split('.').reduce((o, x) => (o || {})[x], R));
      const out = [{ key: 't:' + c.type, name: A.typeName(c.type), text: D.types[c.type].role }];
      if (c.number !== null) out.push({ key: 'number', name: 'Number ' + c.number, text: c.type === 'Ongoing' ? `When you roll ${c.number} or more against a Monster (any bonuses count too), this card is powered up and glows. Tap it to use it; it lies down until the battle ends.` : `You can only use this card when you roll ${c.number} or more (any bonuses count too).` });
      for (const g of D.glossary) if (g.re.test(c.text)) out.push({ key: g.key, name: g.name, icon: g.icon, text: fill(g.text) });
      return out;
    };
    const zterms = S.zoom ? gTerms(S.zoom) : [], zsel = zterms.find(g => g.key === S.gloss);
    const zcard = S.zoom ? A.playCard(S.zoom, Math.min(1.35, (VH() - (S.zoom.type === 'Monster' ? 330 : zterms.length ? 290 : 110)) / 350)).replace(/<svg class="ic" viewBox="0 0 24 24" aria-label="(\w+)"/g, (m, k) => `<svg class="ic gtap" data-p="gloss" data-k="${k}" viewBox="0 0 24 24" aria-label="${k}"`) : '';
    const z = S.zoom ? `<div class="zoom" data-p="unzoom">${zcard}${S.zoom.type === 'Monster' ? monNote(S.zoom) : ''}${zterms.length ? `<div class="gchips">${zterms.map(g => `<button class="gchip ${zsel === g ? 'on' : ''}" data-p="gloss" data-k="${A.esc(g.key)}">${g.icon ? ic(g.icon) : ''}${A.esc(g.name)}</button>`).join('')}</div>${zsel ? `<div class="gtext"><b>${A.esc(zsel.name)}</b> ${A.esc(zsel.text)}</div>` : '<div class="gtext dim">Tap a word or symbol to see what it means.</div>'}` : ''}${zdyn ? `<div class="zdyn">Right now: <b>${T(zdyn)}</b></div>` : ''}${Dig.supported(S.zoom) ? '' : '<div class="warn">This card\'s effect is not built yet.</div>'}</div>` : '';
    const pileDlg = S.pileInfo && S.panel === 'dig' && S.st ? (() => { const m = S.st.mine, n = t => m.filter(c => c.type === t).length, mon = n('Monster'), geo = n('Treasure'), boo = m.length - mon - geo; return `<div class="mnote-back" data-p="pilecount"><div class="mnote pilebox" role="dialog" aria-label="What is left in your Mine"><h3>Left in your Mine</h3><div class="prow"><span>Monsters</span><b>${mon}</b></div><div class="prow"><span>Geodes ${ic('gem')}</span><b>${geo}</b></div><div class="prow"><span>Booster cards</span><b>${boo}</b></div><p class="sub">${m.length ? `${m.length} cards in all.` : 'Nothing: the gauntlet is next.'}</p></div></div>`; })() : '';
    const bottom = S.panel === 'dig' && S.st && !S.st.mine.length && !S.st.over && !S.st.fight && !S.st.pending && !SAME(S.emptySeen, S.st) && !S.help;          // you dug the last card of your Mine: say what happens next, once
    const B = D.rules.beyond, note = bottom ? `<div class="mnote-back"><div class="mnote" role="dialog" aria-label="The bottom of your Mine"><h3>You've reached the bottom of your Mine</h3><p>Keep digging to face the <b>gauntlet</b>: Monsters with no Loot, face up, starting at <b>${B.firstDamage}</b> damage and going up by <b>1</b> each time. You can still bank at any time.</p><button class="btn" data-p="emptyok">Got it</button></div></div>` : '';
    let fin = '';
    if (finalNote() && !S.help) {
      const stt = S.st, need = stt.board ? stt.board.leadN : null, who = leaderLine();
      const where = who ? `<b>${who.name}</b> ${who.is} in the lead with <b>${who.n}</b>. ${who.me ? 'Try to beat your own score.' : 'Try to beat that score.'}` : need ? `Nobody leads yet. To take the lead, survive ${need} Monster${need === 1 ? '' : 's'}.` : '';
      fin = `<div class="fnote-back"><div class="fnote" role="dialog" aria-label="The final round"><div class="fbig">FINAL ROUND</div>${where ? `<p class="fwhere">${where}</p>` : ''}<div class="frules ${S.finalHow ? 'open' : ''}">${threePics([
        [`<span class="vbank">Bank</span><span class="vx" aria-hidden="true"></span>`, '<b>Nobody banks.</b> You dig until you are in the lead, or you go BOOM.'],
        [vCells(5, 3, vPiece()), 'The <b>leader</b> has survived the most Monsters. Level: the first there leads.'],
        [`<span class="vboom">${ic('damage')}</span><span class="varrow">→</span><span class="vcrown">♛</span>`, 'The round ends when everyone else is BOOM. The one left in the lead gets the <b>Crown</b>.']])}<ul><li>Your best score from earlier rounds counts.</li><li>Once you lead you may <b>keep going</b> to push your score higher, or <b>wait</b> and see if everyone else goes BOOM. If someone passes you, dig again.</li></ul></div><div class="fbtns"><button class="btn alt" data-p="finalhow">${S.finalHow ? 'Hide the rules' : 'How the final round works'}</button><button class="btn" data-p="finalok">Start digging</button></div></div></div>`;
    }
    let ownedP = '';
    if (S.showOwned && S.run && (S.panel === 'prep' || S.panel === 'done')) {          // a look at the cards you already own, while you choose (tap anywhere to close)
      const list = S.run.owned, fitAll = (n, hi, w, h, gap) => { let b = .2; for (let rows = 1; rows <= 8 && rows <= Math.max(1, n); rows++) { const per = Math.ceil(n / rows); b = Math.max(b, Math.min(hi, (w - (per - 1) * gap) / (per * 250), (h - (rows - 1) * gap) / (rows * 350))); } return b; }, sc = fitAll(list.length, .7, Math.min(VW(), 1180) - 72, VH() - 150, 10), inKit = new Set((S.run.kit || []).map(c => c.uid));
      ownedP = `<div class="ownedback" data-p="ownedclose"><div class="ownedpanel" role="dialog" aria-label="Your cards"><h3>Your cards</h3><div class="cards">${list.map(c => `<span class="ocard" data-p="zoom" data-uid="${c.uid}" style="width:${250 * sc}px;height:${350 * sc}px">${A.playCard(c, sc)}${inKit.has(c.uid) ? '<span class="ctag last">In your kit</span>' : ''}</span>`).join('') || '<span class="note">You do not own any cards yet.</span>'}</div></div></div>`;
    }
    $.innerHTML = (S.panel === 'menu' || S.panel === 'more' || S.panel === 'mode' || S.panel === 'duelnames' || S.viewBest || S.panel === 'done' || (S.panel === 'setup' && !S.run) ? '' : bar) + body + (S.gmenu ? gmenuHTML() : '') + (S.help ? helpHTML() : '') + z + note + pileDlg + (S.lbHelp ? lbHelpHTML() : '') + lbTipHTML() + fin + dangerHTML() + tipHTML() + peekHTML() + ffNoteHTML() + lbFullHTML() + ownedP + pickHTML() + logHTML() + duelTag();
    const sc = $.querySelector('#setupScroll'); if (sc) sc.scrollTop = ks;
    fitHero(); heroPlay(); fitTable(); placeTip(); playDice(); boardAnimate();
    if (S.packFrom) { const fp = $.querySelector('.flypack'); if (fp) { const r = rr(fp); fp.style.setProperty('--fx', Math.round(S.packFrom.x - (r.left + r.width / 2)) + 'px'); fp.style.setProperty('--fy', Math.round(S.packFrom.y - (r.top + r.height / 2)) + 'px'); } S.packFrom = null; }
    if (S.keepFrom && $.querySelector('.pcard.kept')) {          // the cards you kept slide from where they were to their places; the others are dealt in after them
      $.querySelectorAll('.pcard.kept').forEach(el => {
        const o = S.keepFrom[el.dataset.uid], n = rr(el); if (!o || !n.width) return;
        el.style.transformOrigin = '0 0'; el.style.zIndex = 20;
        const an = el.animate([{ transform: `translate(${o.x - n.left}px, ${o.y - n.top}px) scale(${o.w / n.width})` }, { transform: 'none' }], { duration: 750, delay: 250, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'backwards' });
        an.onfinish = () => { el.style.zIndex = ''; };
      });
      S.keepFrom = null;
    }
    $.querySelectorAll('.cnt[data-cf]').forEach(el => { const a = Number(el.dataset.cf), z = Number(el.dataset.ct), t0 = performance.now(), dur = 1300 * TP(); el.textContent = a; const tick = now => { const k = Math.min(1, (now - t0) / Math.max(1, dur)); el.textContent = Math.round(a + (z - a) * (1 - Math.pow(1 - k, 3))); if (k < 1 && el.isConnected) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    $.querySelectorAll('.gchart[data-to]').forEach(el => requestAnimationFrame(() => requestAnimationFrame(() => el.style.setProperty('--lv', el.dataset.to))));
    if (cfg.cam) cfg.cam.after(S);
    scheduleAI();
  }

  // ----- the opponents' clocks -----
  // Each opponent digs on its own clock, at a person's pace (D.ai.pace) scaled by its speed (Hard is quickest), whether or not you tap: the quicker one reaches a number first, which is the Leaderboard's tiebreaker.
  // Once you are done, Fast forward makes them all D.ai.fastMs. While you are still playing only the Leaderboard is redrawn, so a tick never swallows a tap on the table.
  const aiTimers = {};
  // The final round is announced before anyone digs (and they wait for you to read it).
  const finalPending = () => !!(S.run && S.st && S.run.round === S.run.rounds && S.st.digs === 0 && !S.st.over && !SAME(S.finalSeen, S.st));          // not read yet: they wait, wherever you are (the menu too)
  const finalNote = () => S.panel === 'dig' && finalPending();
  const botsDigging = () => S.match && S.run && S.run.phase === 'dig' ? Match.botIds(S.match).filter(id => { const r = S.match.runs[id]; return r.dig && !r.dig.over; }) : [];
  const aiDigging = () => botsDigging().length > 0;
  const speedOf = id => ((S.match && S.match.board.players.find(p => p.id === id)) || {}).speed || 1;
  // How long a person would take over what an opponent just did: a card, a Monster (roll, look at the line, trigger cards, take the damage), a decision to bank; never the same twice.
  const humanWait = (last, id) => {
    const P = D.ai.pace; let ms = P.cardMs * Math.max(1, last ? last.cards : 1);
    if (last && last.monsters) ms += P.monsterMs + P.actionMs * Math.max(0, last.acts - 2);
    if (last && last.banked) ms += P.bankMs;
    return Math.round(ms * speedOf(id) * (1 + (Math.random() * 2 - 1) * P.jitter));
  };
  const startDelays = () => { S.aiDelay = S.match ? Object.fromEntries(Match.botIds(S.match).map(id => [id, Math.round(D.ai.pace.startMs * speedOf(id))])) : {}; };
  const pace = id => S.ff ? D.ai.fastMs : (window.DDB_AI_PACE || (S.aiDelay && S.aiDelay[id]) || Math.round(D.ai.pace.cardMs * speedOf(id)));
  // The game stands still while you are away from the table: the in-game menu, How to play, the main menu, and a note that waits for you (the opponents' clocks stop; they start again from the table).
  const peekOpen = () => { const pk = S.st && S.st.peek; return !!pk && S.panel === 'dig' && S.peekSeen !== pk.n; };
  const paused = () => !!(S.gmenu || S.help || S.ffNote || S.tip || peekOpen() || S.panel === 'menu' || S.panel === 'more');
  const stopClocks = () => { for (const k of Object.keys(aiTimers)) { clearTimeout(aiTimers[k]); delete aiTimers[k]; } };
  function scheduleAI() {
    if (cfg.eng) return;
    const ids = botsDigging(); if (!ids.length) { S.ff = false; return; }
    if (finalPending() || paused()) return;
    for (const id of ids) if (!aiTimers[id]) aiTimers[id] = setTimeout(() => aiTick(id), pace(id));
  }
  // One opponent moves (or, with no id, every opponent still digging moves once: the tests' tick).
  function aiTick(id) {
    if (paused()) { stopClocks(); return; }
    for (const k of id === undefined ? botsDigging() : [id]) {
      clearTimeout(aiTimers[k]); delete aiTimers[k];
      if (!botsDigging().includes(k)) continue;
      Match.aiStep(S.match, k); (S.aiDelay || (S.aiDelay = {}))[k] = humanWait(S.match.last[k], k);
    }
    if (S.run.dig && !S.run.dig.over) Run.refresh(S.run); persist();
    let ffStopped = false;
    if (S.ff && S.run.round === S.run.rounds && S.run.dig && !S.run.dig.over && S.run.dig.board && !S.run.dig.board.lead) { S.ff = false; ffStopped = true; const ll = leaderLine(); if (ll) S.ffNote = { name: ll.name, n: ll.n }; }          // an opponent has taken the lead from you: the fast-forward stops, and a note says who and how far
    const lb = $.querySelector('section.lb');
    if (S.lbFull || ffStopped) render();
    else if (S.panel === 'dig' && !S.help && !S.zoom && lb && aiDigging()) { lb.outerHTML = lbHTML(S.run, S.st); scheduleAI(); }
    else if (S.panel === 'dig' && !S.help && !S.zoom) render();
    else scheduleAI();
  }

  // ----- taps -----
  function newDig() {
    const by = id => cards().find(c => c.id === id);
    const inp = $.querySelector('#seedIn'); if (inp) S.seed = inp.value.trim() === '' ? undefined : Number(inp.value) >>> 0;
    S.st = Dig.start(cards(), S.kit.map(by).filter(Boolean), { start: S.start, seed: S.seed }); S.panel = 'dig'; S.zoom = null;
  }
  // Everyone's best Dig so far (0 until they bank): where the chips were when the round began, so the Leaderboard can slide them to where they are now.
  const bestsNow = () => S.run ? Object.fromEntries(S.run.board.players.map(p => { const m = Board.marker(S.run.board, p.id, 'best'); return [p.id, m ? m.n : 0]; })) : {};
  function enterDig() { S.st = S.run.dig; S.panel = 'dig'; S.ff = false; S.lbFull = false; S.bests0 = bestsNow(); S.boardAnim = null; S.undo = null; S.fx = fxOf(S.st); S.tally = null; }          // (a two-player game: the other seat begins the Dig too)
  function startGame() { lsSet(TEACH_KEY, teachChoice() ? '1' : '0'); lsSet(PLAYED_KEY, '1'); S.tip = null; S.tipQ = []; if (cfg.front) { cfg.front.go({ action: 'new', players: [{ kind: 'human', name: 'You' }] }); return; } try { localStorage.removeItem(DUEL_KEY); } catch (e) { /* fine */ } if (S.opp) { S.match = Match.start(cards(), { rounds: S.rounds, bots: D.ai.opponents }); S.run = Match.human(S.match); } else { S.match = null; S.run = Run.start(cards(), { rounds: S.rounds }); } S.st = null; S.panel = 'prep'; S.back = null; S.zoom = null; }
  function startRound() { if (cfg.eng) { if (EM('prep', { t: 'start' }) && S.run.phase === 'dig' && S.run.dig && !SAME(S.st, S.run.dig)) enterDig(); return; } if (cfg.duel) { Duel.ready(S.match, S.run.me); if (S.run.phase === 'dig' && S.run.dig && S.st !== S.run.dig) enterDig(); return; } if (S.match ? Match.beginRound(S.match) : Run.beginDig(S.run)) { S.st = S.run.dig; S.panel = 'dig'; S.ff = false; S.lbFull = false; startDelays(); S.bests0 = bestsNow(); S.boardAnim = null; } }
  // Undo: before each action in a Dig the state is kept (a copy), so the last action can be taken back. One step, and not after the Dig is over.
  const UNDOABLE = ['dig', 'roll', 'face', 'triggerall', 'card', 'usecons', 'usedefeat', 'action', 'pickgo', 'dugchoose', 'usemod', 'reroll', 'gritspend'];
  const undoReady = () => cfg.eng ? S.panel === 'dig' && cfg.eng.undoReady() : !!S.undo && S.panel === 'dig' && !!S.st && !S.st.over && S.undo.owner === (S.run || null) && S.undo.round === (S.run ? S.run.round : 0) && S.undo.tok === S.st.tok;          // (tok: it belongs to this Dig, not an earlier one)
  let undoTok = 0;
  function undoNow() {
    if (!undoReady()) return false;
    const old = S.undo, st = Dig.load(cards(), JSON.parse(JSON.stringify(old.snap))); st.tok = old.tok; S.undo = null;
    S.st = st; if (S.run) { S.run.dig = st; const n = Math.max(st.monstersDug, st.survived), m = Board.marker(S.run.board, S.run.me, 'pledge'); if (m && m.n > n) { Board.setLive(S.run.board, S.run.me, n); S.run.board.log = (S.run.board.log || []).filter(e => !(e.r === S.run.round && e.id === S.run.me && e.k === 'move' && e.n > n)); } }
    S.fx = fxOf(st); S.confirmFace = false; S.confirmSkip = null; S.pick = null; S.zoom = null; S.gloss = null;
    return true;
  }
  // After a round: first a look at where everyone stands (the Leaderboard plays back what happened); the last round goes on to the end.
  function goBoard() {
    if (!S.bests0 && S.match) {          // a game picked up again after a reload has lost the note of where everyone stood when this Dig began: work it out from the Leaderboard's own log, so the replay still plays
      const last = S.run.phase === 'done' ? S.run.round : S.run.round - 1, from = Object.fromEntries(S.run.board.players.map(p => [p.id, 0]));
      for (const e of S.run.board.log || []) if (e.k === 'bank' && e.r < last && e.n > (from[e.id] || 0)) from[e.id] = e.n;
      S.bests0 = from;
    }
    S.panel = S.run.phase === 'done' && !(S.bests0 && S.match) ? 'done' : 'board'; S.tally = null;
    if (S.bests0 && S.match) { const now = bestsNow(); S.boardAnim = { from: S.bests0, newBest: now[S.run.me] > (S.bests0[S.run.me] || 0), events: boardEvents(S.run), k: 0, stop: false, timer: null, rects: null, fx: null }; boardPlay(true); }
  }
  // A tip opening or closing on a pack screen: just that, with the thing you tapped lit. The screen is not drawn again (it would play all its little animations again).
  function softTip(mode, el) {
    $.querySelectorAll('.mnote-back:has(.lbtip)').forEach(x => x.remove());
    $.querySelectorAll('.asked').forEach(x => { if (!x.classList.contains('t')) x.classList.remove('asked'); });
    if (mode === 'open' && S.lbTip) { $.insertAdjacentHTML('beforeend', lbTipHTML()); if (el && el.classList) el.classList.add('asked'); }
  }
  function act(a, el) {
    const st = S.st, f = st && st.fight, ds = el.dataset;
    if (cfg.eng && !cfg.duel && (a === 'startrun' || a === 'mainmenu' || a === 'menu')) { cfg.eng.exit(a); return; }
    if (cfg.duel && (a === 'startrun' || a === 'mainmenu' || a === 'menu')) { if (cfg.onExit) cfg.onExit(a); return; }          // (leaving a two-player game is the middle's business)
    const undoSnap = !cfg.eng && S.panel === 'dig' && st && !st.over && UNDOABLE.includes(a) ? JSON.parse(JSON.stringify(Dig.save(st))) : null, undoLog = st ? st.log.length : 0; 
    if (a !== 'startrun' && a !== 'practice') S.confirmNew = null;
    if (a !== 'face') S.confirmFace = false;
    if (a !== 'dig' && a !== 'bank') S.confirmSkip = null;
    switch (a) {
      case 'menu': if (S.panel !== 'menu' && S.panel !== 'more') S.back = S.panel; S.panel = 'menu'; S.help = false; S.gmenu = false; break;
      case 'more': S.panel = 'more'; break;
      case 'viewbest': { const g = readBestGame(); if (!g) break; try { const match = Match.load(cards(), g.match); S.stash = { match: S.match, run: S.run, st: S.st, back: S.back }; S.match = match; S.run = Match.human(match); S.st = S.run.dig; S.boardAnim = null; S.doneTab = null; S.viewBest = true; S.panel = 'done'; } catch (e) { /* a card has changed since: it cannot be shown */ } break; }
      case 'closebest': closeBest(); break;
      case 'gmenu': S.gmenu = true; break;
      case 'gmenuclose': S.gmenu = false; break;
      case 'settings': if (typeof TL !== 'undefined' && TL.settings) TL.settings.open(() => render()); return;
      case 'enginemenu': S.gmenu = false; if (cfg.eng) cfg.eng.menu(); break;
      case 'dangerok': S.dangerNote = false; break;
      case 'peekok': if (S.st && S.st.peek) S.peekSeen = S.st.peek.n; break;
      case 'tipok': S.tip = S.tipQ.length ? S.tipQ.shift() : null; if (S.tip) { const sn = tipsSeen(); sn[S.tip] = 1; lsSet(TIPS_KEY, JSON.stringify(sn)); } break;
      case 'teachtoggle': S.teachChoice = !teachChoice(); break;
      case 'ffok': S.ffNote = null; break;
      case 'mainmenu': if (S.panel !== 'menu' && S.panel !== 'more') S.back = S.panel; S.panel = 'menu'; S.gmenu = false; S.help = false; break;
      case 'resume': if (cfg.front && cfg.front.saved) { cfg.front.go({ action: 'continue' }); return; } if (duelSaved()) { if (!DuelHost.resume()) S.panel = 'menu'; break; } S.panel = S.back || 'menu'; break;
      case 'practice': if (resumable() && S.confirmNew !== 'practice') { S.confirmNew = 'practice'; break; } S.confirmNew = null; if (cfg.front && cfg.front.saved) cfg.front.drop(); S.run = null; S.match = null; S.st = null; S.panel = 'setup'; S.back = null; break;
      case 'startrun': { if (resumable() && S.confirmNew !== 'startrun') { S.confirmNew = 'startrun'; break; } S.confirmNew = null; if (window.DDB_NO_MODE_PICKER) { startGame(); break; } S.panel = 'mode'; S.back = null; break; }
      case 'startai': startGame(); break;
      case 'startduel': S.panel = 'duelnames'; break;
      case 'duelgo': { const names = {}; $.querySelectorAll('.ninput').forEach(i => { names[i.dataset.id] = i.value; }); try { localStorage.setItem(NAMES_KEY, JSON.stringify(names)); } catch (e) { /* fine */ } forget(); if (cfg.front) { cfg.front.go({ action: 'new', players: [{ kind: 'human', name: (names.p1 || '').trim() || 'Player 1' }, { kind: 'human', name: (names.p2 || '').trim() || 'Player 2' }] }); return; } DuelHost.start({ names }); break; }
      case 'openpack': {          // the pack answers at once (it swells), and the opening itself, which takes a moment to draw, follows on the next frame; more taps meanwhile do nothing
        if (S.opening) return; S.opening = true;
        const pk0 = $.querySelector('[data-p=openpack]'); if (pk0) pk0.classList.add('pressed');
        requestAnimationFrame(() => setTimeout(() => { S.opening = false; act('openpackgo', el); }, 0));
        return;
      }
      case 'openpackgo': { const pk = $.querySelector('[data-p=openpack]'); if (pk && pk.closest('.tallymain')) { const r = rr(pk); S.packFrom = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } } if (cfg.eng) EM('prep', { t: 'open' }); else if (S.match && !cfg.duel) { Match.openPack(S.match, { defer: true }); setTimeout(() => { if (S.match) Match.prepAIAsync(S.match, persist); }, 400); } else if (cfg.duel) Duel.openPack(S.match, S.run.me); else Run.openPack(S.run); break;
      case 'pick': {                       // tap a card to choose it, tap it again to put it back; once you have chosen all you may, you must put one back before choosing another
        const uid = Number(ds.uid), pr = S.run.prep;
        EM('prep', { t: 'pick', uid }, () => Run.toggleKeep(S.run, uid)); break;                  // (the engine refuses a card beyond the limit)
      }
      case 'keepgo': {                     // remember where each card is, so the next screen can slide the kept ones to their places and fly the others away from where they were
        S.keepFrom = {}; $.querySelectorAll('.pcard[data-p=pick]').forEach(el => { const r = rr(el); S.keepFrom[el.dataset.uid] = { x: r.left, y: r.top, w: r.width, h: r.height }; });
        EM('prep', { t: 'keep' }, () => Run.confirmKeep(S.run)); break;
      }
      case 'continuereveal': S.keepFrom = null;  S.keepFrom = null; EM('prep', { t: 'reveal' }, () => Run.continueReveal(S.run)); break;
      case 'lbopen': if (S.panel === 'dig') S.lbFull = true; break;
      case 'lbclose': S.lbFull = false; break;
      case 'tallyinfo': {          // only the part you tapped moves (it grows and settles); nothing else on the screen is redrawn or animated
        S.tallyInfo = S.tallyInfo === ds.k ? null : ds.k;
        const note = $.querySelector('.tnote'); if (note) note.textContent = S.tallyInfo && S.run && S.run.prep ? tallySays(S.run.prep)[S.tallyInfo] || '' : '';
        $.querySelectorAll('.eq button.t').forEach(b => b.classList.toggle('asked', b.dataset.k === S.tallyInfo));
        if (el && el.animate) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { duration: 280, easing: 'ease-out' });
        return;
      }
      case 'skiptally': if (S.tally) { if (S.tally.stage >= 4) S.tally.stage = 6; else { S.tally.stage = 3; escapeRoll(S.tally); } } break;          // the tally plays out on its own; a tap anywhere on it skips ahead
      case 'kitpick': {                    // tap to choose, in the order you want them on top; tap a chosen one to take it back; a full Kit takes no more
        const uid = Number(ds.uid), pr = S.run.prep;
        EM('prep', { t: 'kit', uid }, () => Run.toggleKit(S.run, uid)); break;                      // (the engine refuses a card beyond the limit: take one out first, or drag a card onto a place to swap)
      }
      case 'startround': startRound(); break;
      case 'ff': S.ff = true; stopClocks(); EM('dig', { t: 'ff' }); break;
      case 'prep': S.lbFull = false; if (cfg.eng) { if (EM('dig', { t: 'next' })) { S.tallyFresh = S.run.round; if (!cfg.duel) goBoard(); } break; } if (cfg.duel) { Duel.proceed(S.match, S.run.me); break; } if (S.match) Match.finishRound(S.match); else Run.finishDig(S.run); goBoard(); break;          // a round: first a look at where everyone stands; the last round: straight to the end, which is the Leaderboard          // first, a look at where everyone stands
      case 'boardgo': if (S.boardAnim) { clearTimeout(S.boardAnim.timer); S.boardAnim.timer = null; S.boardAnim.k = S.boardAnim.events.length; S.boardAnim.stop = false; } S.panel = S.run.phase === 'done' ? 'done' : 'prep'; break;
            case 'tab': S.tab = ds.v; break;
      case 'kit': { const c = cards().find(x => x.id === ds.id); if (!c || !Dig.supported(c)) break; const i = S.kit.indexOf(c.id); if (i >= 0) S.kit.splice(i, 1); else if (S.kit.length < S.kitSize) S.kit.push(c.id); break; }
      case 'size': S.kitSize = Math.max(0, Math.min(8, S.kitSize + Number(ds.d))); S.kit = S.kit.slice(0, S.kitSize); break;
      case 'stat': { const r = ds.r, v = S.start[r] + Number(ds.d); S.start[r] = Math.max(r === 'heart' ? 1 : 0, Math.min(R.caps[r], v)); break; }
      case 'random': { const pool = boosters().filter(Dig.supported); S.kit = []; const rr = Dig.makeRng(); while (S.kit.length < Math.min(S.kitSize, pool.length)) { const c = pool[Math.floor(rr() * pool.length)]; if (!S.kit.includes(c.id)) S.kit.push(c.id); } break; }
      case 'clear': S.kit = []; break;
      case 'go': S.run = null; S.match = null; newDig(); break;
      case 'again': S.seed = undefined; newDig(); break;
      case 'setup': S.run = null; S.match = null; S.panel = 'setup'; S.help = false; break;
      case 'help': S.help = true; S.gmenu = false; break;
      case 'closehelp': S.help = false; break;
      case 'cards': S.help = false; UI.setMode('cards'); return;
      case 'unzoom': S.zoom = null; S.gloss = null; break;
      case 'gloss': { const k = ds.k; if (S.zoom) S.gloss = S.gloss === k ? null : k; break; }
      case 'emptyok': S.emptySeen = S.st; break;
      case 'owned': S.showOwned = true; break;
      case 'boardskip': { const an = S.boardAnim; if (an) { clearTimeout(an.timer); an.timer = null; an.k = an.events.length; an.fast = false; an.fx = null; an.rects = null; } break; }
      case 'boardfast': { const an = S.boardAnim; if (an) { an.fast = true; an.stop = false; clearTimeout(an.timer); an.timer = null; boardPlay(); } break; }
      case 'donetab': { const an = S.boardAnim; if (an) { clearTimeout(an.timer); } S.boardAnim = null; S.doneTab = Number(ds.k); break; }
      case 'donereplay': { if (S.boardAnim) clearTimeout(S.boardAnim.timer); const an = S.boardAnim = { ...histAnim(S.run, S.doneTab, 0), round: S.doneTab }; boardPlay(true); break; }
      case 'ownedclose': S.showOwned = false; break;
      case 'finalok': EM('dig', { t: 'finalok' }); S.finalSeen = S.st; S.finalHow = false; startDelays(); break;
      case 'finalhow': S.finalHow = !S.finalHow; break;
      case 'zoom': S.zoom = findCard(ds.uid); break;
      case 'card': { const c = findCard(ds.uid), e = st && st.line.find(x => x.card === c); if (st && st.pending && st.pending.kind === 'clone' && e) EM('dig', { t: 'clone', uid: c.uid }, () => Dig.chooseClone(st, c)); else if (e && f && f.phase === 'after' && Dig.eligible(st).includes(e)) EM('dig', { t: 'trig', uid: c.uid }, () => Dig.trigger(st, e)); else S.zoom = c; break; }
      case 'triggerall': S.confirmSkip = null; if (st) EM('dig', { t: 'all' }, () => Dig.triggerAll(st)); break;
      case 'usedefeat': { S.confirmSkip = null; const c = findCard(ds.uid); if (st && c) EM('dig', { t: 'defeat', uid: c.uid }, () => Dig.useDefeat(st, c)); break; }
      case 'usemod': { const o = findCard(ds.uid); if (st && o) EM('dig', { t: 'mod', uid: o.uid }, () => Dig.useMod(st, o)); break; }
      case 'usecons': {
        const c = findCard(ds.uid), found = st ? Dig.usable(st).filter(x => x.card === c) : []; if (!found.length) { S.zoom = c; break; }
        const ab = found[0].ab;
        if (ab.op === 'ductTape' || ab.op === 'generator' || (ab.op === 'luck' && st.fight && st.fight.result >= ab.min)) { S.pick = { kind: 'cons', uid: c.uid, op: ab.op, sel: [] }; break; }
        EM('dig', { t: 'cons', uid: c.uid, op: ab.op }, () => Dig.useConsumable(st, c, { op: ab.op })); break;
      }
      case 'action': {
        const c = findCard(ds.uid), a = st ? Dig.actions(st).filter(x => x.card === c) : []; if (!a.length) { S.zoom = c; break; }
        S.pick = { kind: 'action', uid: c.uid, op: a[0].ab.op, sel: [] }; break;
      }
      case 'picktoggle': if (S.pick) { const u = Number(ds.uid), i = S.pick.sel.indexOf(u); if (i >= 0) S.pick.sel.splice(i, 1); else { S.pick.sel.push(u); if (S.pick.op === 'untapTwo') { const ab = Dig.actions(st).find(x => x.card.uid === S.pick.uid); if (ab && S.pick.sel.length > ab.ab.n) S.pick.sel.shift(); } } } break;
      case 'pickcancel': S.pick = null; break;
      case 'pickgo': {
        const pk = S.pick, c = pk && findCard(pk.uid); S.pick = null; if (!pk || !c || !st) break;
        if (pk.kind === 'cons') { if (pk.op === 'luck') EM('dig', { t: 'cons', uid: c.uid, op: 'luck', die: Number(ds.v) }, () => Dig.useConsumable(st, c, { op: 'luck', die: Number(ds.v) })); else EM('dig', { t: 'cons', uid: c.uid, op: pk.op, pick: ds.v === 'grit' ? 'grit' : Number(ds.v) }, () => Dig.useConsumable(st, c, { op: pk.op, pick: ds.v === 'grit' ? null : Number(ds.v) })); }
        else if (pk.op === 'workbench') EM('dig', { t: 'act', uid: c.uid, dir: ds.v }, () => Dig.useAction(st, c, { dir: ds.v }));
        else EM('dig', { t: 'act', uid: c.uid, pick: pk.sel }, () => Dig.useAction(st, c, { pick: pk.sel }));
        break;
      }
      case 'dugchoose': if (st) EM('dig', { t: 'choose', v: ds.v }, () => Dig.chooseDug(st, ds.v)); break;
      case 'gritplus': if (f && f.phase === 'before') { const left = Dig.gritLeft(st, f), n = f.plan >= left ? 0 : f.plan + 1; EM('dig', { t: 'gset', n }, () => Dig.planGrit(st, n)); } break;
      case 'gritminus': if (f && f.phase === 'before') EM('dig', { t: 'gminus' }, () => Dig.planGrit(st, f.plan - 1)); break;
      case 'gritspend': if (f) EM('dig', { t: 'gspend' }, () => Dig.spendGrit(st, 1)); break;
      case 'grit': if (f && f.phase === 'before' && Dig.gritLeft(st, f) > 0) { const left = Dig.gritLeft(st, f), n = f.plan >= left ? 0 : f.plan + 1; EM('dig', { t: 'gset', n }, () => Dig.planGrit(st, n)); } else if (f && f.phase === 'after' && Dig.can(st).gritAfter) EM('dig', { t: 'gspend' }, () => Dig.spendGrit(st, 1)); else S.lbTip = termTip('grit'); break;
      case 'showlog': S.showLog = !S.showLog; break;
      case 'pilecount': S.pileInfo = !S.pileInfo; break;
      case 'undo': if (cfg.eng) { if (cfg.eng.undo()) { S.fx = fxOf(S.st); S.confirmFace = false; S.confirmSkip = null; S.pick = null; S.zoom = null; S.gloss = null; } } else undoNow(); S.gmenu = false; break;
      case 'term': S.lbTip = termTip(ds.k, ds.i); if (S.panel === 'prep' || S.panel === 'board') S.skipRender = 'open'; break;          // (on the pack screens only the tip appears: nothing else is drawn again, so nothing else moves)
      case 'lbtip': if (S.run) { S.lbTip = lbExplain(S.run, curAnim(S.run), ds.t, ds.pid, Number(ds.n)); } break;
      case 'lbtipclose': S.lbTip = null; if (S.panel === 'prep' || S.panel === 'board') S.skipRender = 'close'; break;
      case 'lbhelp': S.lbHelp = true; break;
      case 'lbhelpclose': S.lbHelp = false; break;
      case 'log': S.showLog = true; S.gmenu = false; break;
      case 'dig': if (st) { if (st.fight && st.fight.defeat && Dig.defeatReady(st).length && !SAME(S.confirmSkip, st.fight)) { S.confirmSkip = st.fight; break; } S.confirmSkip = null; if (st.fight && st.fight.defeat) S.confirmFace = false; EM('dig', { t: 'dig' }, () => { if (st.fight && st.fight.defeat) Dig.face(st); Dig.dig(st); }); } break;
      case 'roll': EM('dig', { t: 'roll' }, () => Dig.roll(st)); break;
      case 'reroll': if (f && f.phase === 'after' && Dig.can(st).reroll) EM('dig', { t: 'reroll' }, () => Dig.reroll(st)); else S.lbTip = termTip('extraroll'); break;          // (you then put Grit into the roll if you like, and tap the die)
      case 'face': { const dmg = Dig.previewDamage(st), cn = Dig.can(st), lethal = dmg > 0 && dmg >= st.heart; if (st && (Dig.eligible(st).length || Dig.mayUse(st).length || (lethal && (cn.reroll || cn.gritAfter || Dig.usable(st).length))) && !S.confirmFace) { S.confirmFace = true; break; } S.confirmFace = false; EM('dig', { t: 'face' }, () => Dig.face(st)); break; }
      case 'bank': if (st && st.fight && st.fight.defeat && Dig.defeatReady(st).length && !SAME(S.confirmSkip, st.fight)) { S.confirmSkip = st.fight; break; } S.confirmSkip = null; if (st && st.fight && st.fight.defeat) S.confirmFace = false; EM('dig', { t: 'bank' }, () => { if (st && st.fight && st.fight.defeat) Dig.face(st); if (S.run) Run.bank(S.run); else Dig.bank(st); }); break;
      case 'hold': if (cfg.eng) { if (EM('dig', { t: 'hold' })) { S.tallyFresh = S.run.round; if (!cfg.duel) goBoard(); } break; } Dig.hold(st); if (S.run) Run.checkOver(S.run); return act('prep', el);          // you won: no little message first, straight to the Leaderboard and then the full-screen result
      case 'heart': S.lbTip = termTip('heart'); break;
    }
    if (undoSnap && S.st === st && st.log.length !== undoLog) S.undo = { snap: undoSnap, owner: S.run || null, round: S.run ? S.run.round : 0, tok: st.tok || (st.tok = ++undoTok) };
    if (S.run && !cfg.eng) { Run.checkOver(S.run); if (S.run.phase === 'dig') Run.refresh(S.run); if (cfg.duel) Duel.finalCheck(S.match); else if (S.match) Match.finalCheck(S.match); else Run.finalCheck([S.run]); }
    if (S.st && S.st.over && !S.st.best && !S.run) recordBest(S.st);
    persist();
    if (S.skipRender) { const m = S.skipRender; S.skipRender = false; softTip(m, el); } else render();
    if (cfg.onAct) cfg.onAct(api);          // (a two-player game: the other seat and the middle may need to follow)
  }
  // Dragging in the Starter Kit: pick a card up and drop it on a place to put it there, swap with the card in it, or reorder.
  let drag = null;
  // A pack opens the instant a finger lands on it (not when it lifts): a tap that the iPad turns into a long press or a slide, or that a redraw interrupts, never gets lost. The click that follows is swallowed.
  $.addEventListener('pointerdown', e => { const pk = e.target.closest('[data-p=openpack]'); if (pk && !pk.disabled && !(e.pointerType === 'mouse' && e.button > 0)) { S.noClickUntil = performance.now() + 700; act('openpack', pk); } });
  $.addEventListener('pointerdown', e => { const el = e.target.closest('.pcard[data-p=kitpick], .pcard[data-p=pick]'); if (!el || (e.pointerType === 'mouse' && e.button > 0)) return; drag = { el, uid: Number(el.dataset.uid), x0: e.clientX, y0: e.clientY, moved: false, ghost: null }; });
  winOn('pointermove', e => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 12) {
      drag.moved = true; const r = drag.el.getBoundingClientRect(), g = drag.el.cloneNode(true); g.removeAttribute('data-p'); g.classList.remove('deal'); g.querySelectorAll('.dback').forEach(x => x.remove()); g.style.animation = 'none'; g.querySelectorAll('*').forEach(x => { x.style.animation = 'none'; }); g.classList.add('dragghost');          // (a copy of a card that was just dealt must not replay the deal: its turn-over made the drag flicker between the card's back and its face; it is placed under the finger before it is shown and has no transition, or it would glide in from the top-left corner and lag behind the finger)
      g.style.cssText += `;position:fixed;left:0;top:0;width:${r.width / K}px;height:${r.height / K}px;z-index:40;pointer-events:none;margin:0;transition:none;will-change:transform;transform-origin:0 0;transform:translate(${e.clientX - r.width / 2}px, ${e.clientY - r.height * .6}px) rotate(-3deg) scale(${1.05 * K})`; document.body.appendChild(g); drag.ghost = g; drag.w = r.width; drag.h = r.height; drag.el.classList.add('dragging');
    }
    if (drag.moved) {
      drag.ghost.style.transform = `translate(${e.clientX - drag.w / 2}px, ${e.clientY - drag.h * .6}px) rotate(-3deg) scale(${1.05 * K})`;
      const t = document.elementFromPoint(e.clientX, e.clientY), slot = t && t.closest('.kslot');
      $.querySelectorAll('.kslot.drophere').forEach(x => { if (x !== slot) x.classList.remove('drophere'); }); if (slot) slot.classList.add('drophere');
    }
  });
  const endDrag = (e, drop) => {
    if (!drag) return; const d = drag; drag = null;
    if (!d.moved) return;
    d.ghost.remove(); d.el.classList.remove('dragging'); $.querySelectorAll('.kslot.drophere').forEach(x => x.classList.remove('drophere'));
    S.noClick = true; setTimeout(() => { S.noClick = false; }, 60);
    const t = drop ? document.elementFromPoint(e.clientX, e.clientY) : null, slot = t && t.closest('.kslot');
    const pr = S.run && S.run.prep;
    if (pr && (pr.step === 'kit' || pr.step === 'keep')) {          // the Starter Kit and the pack work the same way: drop on a place to put the card there or swap, drop anywhere else to take it out
      const kit = pr.step === 'kit', list = kit ? pr.kitPick : pr.picked;
      if (slot) { EM('prep', { t: kit ? 'movekit' : 'movekeep', uid: d.uid, i: Number(slot.dataset.i) }, () => (kit ? Run.moveKit : Run.moveKeep)(S.run, d.uid, Number(slot.dataset.i))); persist(); }
      else if (drop && list.includes(d.uid)) { EM('prep', { t: kit ? 'kit' : 'pick', uid: d.uid }, () => (kit ? Run.toggleKit : Run.toggleKeep)(S.run, d.uid)); persist(); }
    }
    render();
  };
  winOn('pointerup', e => endDrag(e, true)); winOn('pointercancel', e => endDrag(e, false));
  $.addEventListener('click', e => { if (S.noClickUntil) { const swallow = performance.now() < S.noClickUntil; S.noClickUntil = 0; if (swallow) { e.preventDefault(); return; } } if (S.noClick) { e.preventDefault(); return; } const el = e.target.closest('[data-p]'); if (!el || el.disabled) return; e.preventDefault(); act(el.dataset.p, el); });
  if (cfg.eng || cfg.front) { const onMode = () => render(); document.addEventListener('ddb-mode', onMode); offs.push(() => document.removeEventListener('ddb-mode', onMode)); }
  if (cfg.main) { document.addEventListener('ddb-cards', () => { restore(); render(); if (window.DigDigBoomDuel) window.DigDigBoomDuel.autoResume(); }); document.addEventListener('ddb-mode', render); }
  let sized = HW() + 'x' + HH(), sizeTimer = null;
  winOn('resize', () => {
    applyScale();
    if (document.body.dataset.mode !== 'play') return;
    fitHero();
    clearTimeout(sizeTimer);          // turning the iPad changes the size the table and the cards are drawn for: draw them again
    sizeTimer = setTimeout(() => { const now = HW() + 'x' + HH(); if (now !== sized) { sized = now; if (!drag) render(); } }, 150);
  });
  function engTick() {          // (the old aiTick, after the engine's opponents have moved)
    if (!botsDigging().length) S.ff = false;
    let ffStopped = false;
    if (S.ff && S.run && S.run.round === S.run.rounds && S.run.dig && !S.run.dig.over && S.run.dig.board && !S.run.dig.board.lead) { S.ff = false; ffStopped = true; const ll = leaderLine(); if (ll) S.ffNote = { name: ll.name, n: ll.n }; }
    const lb = $.querySelector('section.lb');
    if (S.lbFull || ffStopped) render();
    else if (S.panel === 'dig' && !S.help && !S.zoom && lb && aiDigging()) lb.outerHTML = lbHTML(S.run, S.st);
    else if (S.panel === 'dig' && !S.help && !S.zoom) render();
  }
  const api = { S, engTick, restore, paused: () => paused() || finalNote(), same: SAME, fxOf, forget, render, d10, bandHTML: () => lbHTML({ ...S.match.runs.p1, me: '' }, null), enterDig, enterBoard: goBoard, act: (a, d) => act(a, { dataset: d || {} }), tick: aiTick, applyScale, dispose: () => { for (const f of offs) f(); stopClocks(); }, root: $ };
  if (cfg.main) { window.DigDigBoomPlay = api; restore(); render(); }          // the saved copy of your cards is already in: the real menu (Continue and all) shows on the first frame
  return api;
}

// ---- Two players, one iPad: one seat on each side, the Leaderboard and Pause in the middle ----
const DuelHost = (() => {
  let host = null, d = null, seats = null, rolling = false, sig = {}, menu = false, ask = false, mode = '', tried = false, timers = [];
  const IDS = ['p2', 'p1'];          // top to bottom: Player 2 sits across from Player 1, and the top seat is turned the other way round
  const mainRoot = () => document.getElementById('play');
  const band = () => host.querySelector('.duelband');
  const cardsIn = () => window.DigDigBoomUI.state.all;
  // The Leaderboard is only in the middle while you dig (everything else is the seats' own business); the rest of the time the middle is just the Pause button, and the cards get the room.
  const bandMode = () => (d.stage === 'dig' ? 'full' : 'slim');
  function bandHTML() {
    return bandMode() === 'full' ? `<div class="pbar">${seats.p1.bandHTML()}<button class="chip" data-p="gmenu">Pause</button></div>` : `<div class="pbar mid"><button class="chip" data-p="gmenu">Pause</button></div>`;
  }
  // The signature of what a seat needs to know about the other: when it changes the seat is drawn again.
  const sigOf = id => [d.stage, d.ready.p1, d.ready.p2, d.moved.p1, d.moved.p2, Duel.bothOver(d), d.runs[id].phase].join('|');
  // Measure the seats again (the middle changed, or the iPad was turned) and draw them.
  function layout() {
    if (!host) return;
    host.classList.toggle('turn', innerWidth > innerHeight);          // two people can't sit across from each other on a sideways iPad: ask for it upright
    if (innerWidth > innerHeight) return;
    for (const id of IDS) { seats[id].applyScale(); sig[id] = null; }
    sync();
  }
  function save() {
    try {
      if (!d || d.result) localStorage.removeItem(DUEL_KEY);
      else localStorage.setItem(DUEL_KEY, JSON.stringify({ v: 1, duel: Duel.save(d), panels: { p1: seats.p1.S.panel, p2: seats.p2.S.panel } }));
    } catch (e) { /* private window or full: it just will not resume */ }
  }
  function sync() {
    if (!host) return;
    for (const id of IDS) { const sd = seats[id], S = sd.S, run = d.runs[id];
      if (d.stage === 'dig' && S.st !== run.dig) sd.enterDig();                                  // both are Ready: the Dig begins for both
      if (!rolling && d.stage !== 'roll' && S.panel === 'dig' && S.st && S.st.over && Duel.IDS.every(x => d.moved[x])) sd.enterBoard();          // the round is over for both (no roll to wait for): each goes to their own Leaderboard
    }
    if (d.stage === 'roll' && !rolling) roll();
    const m = bandMode(), changed = m !== mode;
    mode = m; band().className = 'duelband ' + m; band().innerHTML = bandHTML();
    if (changed) for (const id of IDS) { seats[id].applyScale(); sig[id] = null; }
    for (const id of IDS) { const k = sigOf(id) + '|' + seats[id].S.panel; if (sig[id] !== k) { sig[id] = k; seats[id].render(); } }
    save();
  }
  // The Escape Bonus: ONE roll of the die in the middle of the iPad, the same number for both.
  function roll() {
    rolling = true;
    const el = document.createElement('div'); el.id = 'play'; el.className = 'duelroll';
    el.innerHTML = `${seats.p1.d10('', 'fx-tumble', d.escape)}<div class="rolltxt">Escape Bonus: <b>${d.escape}</b> gems for everyone who banked</div>`;
    host.appendChild(el);
    const num = el.querySelector('.dnum'); let n = 0;
    const iv = setInterval(() => { n++; if (n >= 12 || !el.isConnected) { clearInterval(iv); if (num) num.textContent = d.escape; return; } if (num) num.textContent = 1 + Math.floor(Math.random() * 10); }, 70);
    setTimeout(() => { if (!host || d.stage !== 'roll') return; el.remove(); rolling = false; Duel.afterRoll(d); for (const id of IDS) if (seats[id].S.panel === 'dig') seats[id].enterBoard(); sync(); }, window.DDB_DUEL_ROLL_MS !== undefined ? window.DDB_DUEL_ROLL_MS : 2600);
  }
  function menuHTML() {
    return `<div class="duelmenuback" data-p="menuclose"></div><div class="duelmenu" role="menu"><button data-p="menuclose">Back to the game</button><button data-p="leave" class="${ask ? 'confirm' : ''}">${ask ? 'Tap again to leave the game' : 'Main menu'}</button><small>Your game is kept: Continue brings you back.</small></div>`;
  }
  function drawMenu() { let m = host.querySelector('.duelmenuwrap'); if (!m) { m = document.createElement('div'); m.id = 'play'; m.className = 'duelmenuwrap'; host.appendChild(m); } m.innerHTML = menu ? menuHTML() : ''; m.style.display = menu ? '' : 'none'; }
  // Put the two seats on the table for the game `game` (new, or one that was saved); `panels` says what each seat was looking at.
  function build(game, panels) {
    stop();
    d = game; rolling = false; sig = {}; menu = false; ask = false; mode = '';
    host = document.createElement('div'); host.className = 'duel';
    host.innerHTML = `<div class="seatbox top"><div id="play" class="duelseat"></div></div><div class="duelband" id="play"></div><div class="seatbox bottom"><div id="play" class="duelseat"></div></div><div class="duelturn"><b>Turn the iPad upright</b><span>Two players sit across from each other with the iPad in portrait. Your game is waiting.</span></div>`;
    document.body.appendChild(host); mainRoot().style.display = 'none';
    try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {}); } catch (e) { /* Safari on iPad can't lock it: the "turn it upright" note does the job */ }
    if (d.stage === 'roll') Duel.afterRoll(d);          // (it was saved while the die was showing: the number is already in both of them)
    seats = {}; const boxes = host.querySelectorAll('.seatbox');
    IDS.forEach((id, i) => { const box = boxes[i]; seats[id] = DDBSeat(box.querySelector('.duelseat'), { host: box, duel: { d, id }, onAct: () => sync(), onExit: a => { if (a === 'startrun') leave('startrun'); else { menu = true; drawMenu(); } } });
      const sd = seats[id], S = sd.S; S.match = d; S.run = d.runs[id]; S.st = null; S.panel = 'prep'; S.opp = true;
      const pn = panels && panels[id];
      if (pn === 'dig' && S.run.dig) sd.enterDig(); else if (pn === 'board' || pn === 'done') S.panel = pn; });
    band().addEventListener('click', e => { const b = e.target.closest('[data-p=gmenu]'); if (b) { menu = true; ask = false; drawMenu(); } });
    host.addEventListener('click', e => { const b = e.target.closest('.duelmenuwrap [data-p]'); if (!b) return; if (b.dataset.p === 'menuclose') { menu = false; ask = false; drawMenu(); } else if (b.dataset.p === 'leave') { if (!ask) { ask = true; drawMenu(); } else leave('menu'); } });
    band().innerHTML = bandHTML(); mode = bandMode(); band().className = 'duelband ' + mode;          // (the middle first, so the seats measure the room they really have)
    for (const id of IDS) { seats[id].applyScale(); seats[id].render(); }
    host.classList.toggle('turn', innerWidth > innerHeight);
    sync();
  }
  function start(opts = {}) {
    build(Duel.start(cardsIn(), { rounds: DDB.run.rounds, names: opts.names }), null);
    try { localStorage.removeItem('ddb.solo.save.v1'); } catch (e) { /* fine */ }
  }
  // Continue from the main menu (or after a reload): the saved game, each seat where it was.
  function resume() {
    let x = null; try { x = JSON.parse(localStorage.getItem(DUEL_KEY)); } catch (e) { x = null; }
    try { if (!x || x.v !== 1) throw new Error('nothing to continue'); build(Duel.load(cardsIn(), x.duel), x.panels); return true; }
    catch (e) { try { localStorage.removeItem(DUEL_KEY); } catch (e2) { /* fine */ } stop(); return false; }
  }
  // A reload (iPad Safari does that to a backgrounded tab) puts you straight back, like the solo game; a fresh visit shows the main menu with Continue.
  function autoResume() {
    if (tried || host || !cardsIn().length) return;
    tried = true;
    const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    if (nav.type !== 'navigate' && !window.DDB_NO_AUTORESUME) { let has = false; try { has = !!localStorage.getItem(DUEL_KEY); } catch (e) { has = false; } if (has) resume(); }
  }
  function leave(to) {
    stop();
    const m = window.DigDigBoomPlay; if (m) m.act(to === 'startrun' ? 'startrun' : 'menu');
  }
  function stop() {
    if (!host) return;
    for (const id of IDS) seats[id].dispose();
    host.remove(); host = null; d = null; seats = null; rolling = false;
    const r = mainRoot(); if (r) r.style.display = '';
  }
  const relayout = () => { if (!host) return; for (const t of timers) clearTimeout(t); timers = [60, 350, 900].map(t => setTimeout(layout, t)); };          // (turning the iPad: the size settles a moment after the turn)
  window.addEventListener('resize', relayout); window.addEventListener('orientationchange', relayout);
  return { start, resume, autoResume, stop, get active() { return !!host; }, get d() { return d; }, get seats() { return seats; } };
})();
window.DigDigBoomDuel = DuelHost;          // (tests look at the two-player game through this)
DuelHost.autoResume();


