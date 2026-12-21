/* =====================================================================
   TL PRINT: print-and-play (SPEC 3.8).  Every card, token, tile and board at its real size, laid out on pages with
   cut marks, from the same drawings the table uses.
     TL.print.pages(Game, { paper: 'letter' | 'a4', backs: true, gap: 0 }) -> [{ svg, title }]   no DOM
       backs: after each page of faces, a page of the backs in mirror order, so a two-sided print lines up
       (flip on the long edge). A piece bigger than the paper is shrunk to fit and its page says so.
       The last page lists the dice and anything else that is not printed (a parts list).
     TL.print.open(Game, o) opens the pages in a new window ready to print (Save as PDF works from there)  (browser)
   TL.print.rulebook(Game) -> the HTML of a printable rules book made from the game itself: its box art, players,
     what is in the box (a picture of each kind of piece with its count), the setup (from layout.setup), How to play
     (game.help) and the tips. TL.print.openRules(Game) opens it ready to print (browser).
   Every engine game's menu has "Print and play" and "Rules book".
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const PAPER = { letter: [215.9, 279.4], a4: [210, 297] };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const href = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  function pages(def, o = {}) {
    const C = TL.components, [PW, PH] = PAPER[o.paper] || PAPER.letter, M = 6, gap = o.gap !== undefined ? o.gap : 0;
    const items = [], skipped = {};
    for (const x of C.copies(def.components || [])) {
      const c = x.component;
      if (c.kind === 'die' || !c.face || !(def.faces || {})[c.face]) { skipped[c.name || c.id] = (skipped[c.name || c.id] || 0) + 1; continue; }
      const per = c.part && c.part.byCopy ? x.copy : 1;
      items.push({ c, copy: per, uid: x.uid, size: C.sizeOf(c) });
    }
    // group by size, so a sheet of cards is all one size and cuts in straight lines
    const bySize = {}; for (const it of items) { const k = it.size.join('x'); (bySize[k] = bySize[k] || []).push(it); }
    const out = [];
    for (const list of Object.values(bySize)) {
      let [w, h] = list[0].size, k = 1;
      const aw = PW - 2 * M, ah = PH - 2 * M;
      if (w > aw || h > ah) k = Math.min(aw / w, ah / h);
      w *= k; h *= k;
      const cols = Math.max(1, Math.floor((aw + gap) / (w + gap))), rows = Math.max(1, Math.floor((ah + gap) / (h + gap))), per = cols * rows;
      const ox = (PW - (cols * w + (cols - 1) * gap)) / 2, oy = M + (ah - (rows * h + (rows - 1) * gap)) / 2;
      for (let i = 0; i < list.length; i += per) {
        const part = list.slice(i, i + per), n = out.length + 1;
        const at = (j, mirror) => { const col = j % cols, row = Math.floor(j / cols), cc = mirror ? cols - 1 - col : col; return [ox + cc * (w + gap), oy + row * (h + gap)]; };
        const marks = () => { let m = ''; const xs = new Set(), ys = new Set(); part.forEach((_, j) => { const [x, y] = at(j); xs.add(x); xs.add(x + w); ys.add(y); ys.add(y + h); });
          const top = Math.min(...ys), bot = Math.max(...ys), lft = Math.min(...xs), rgt = Math.max(...xs);
          for (const x of xs) m += `<line x1="${x}" y1="${Math.max(0, top - 5)}" x2="${x}" y2="${top - 0.8}"/><line x1="${x}" y1="${bot + 0.8}" x2="${x}" y2="${Math.min(PH, bot + 5)}"/>`;
          for (const y of ys) m += `<line x1="${Math.max(0, lft - 5)}" y1="${y}" x2="${lft - 0.8}" y2="${y}"/><line x1="${rgt + 0.8}" y1="${y}" x2="${Math.min(PW, rgt + 5)}" y2="${y}"/>`;
          return `<g stroke="#000" stroke-width="0.2">${m}</g>`; };
        const page = (title, cells) => `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}mm" height="${PH}mm" viewBox="0 0 ${PW} ${PH}"><rect width="${PW}" height="${PH}" fill="#fff"/>`
          + `<text x="${PW / 2}" y="${PH - 1.5}" text-anchor="middle" font-family="sans-serif" font-size="2.6" fill="#777">${esc((def.title || def.id) + ' · ' + title + (k < 1 ? ' · shrunk to ' + Math.round(k * 100) + '% to fit the paper' : ''))}</text>${cells}${marks()}</svg>`;
        const faces = part.map((it, j) => { const [x, y] = at(j); let svg; try { svg = C.render(def, it.c.id, it.copy, 'face'); } catch (e) { return ''; } return `<image href="${esc(href(svg))}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`; }).join('');
        out.push({ title: 'Page ' + n + ': ' + part.length + ' × ' + (part[0].c.kind || 'piece'), svg: page('faces', faces) });
        if (o.backs !== false && part.some(it => it.c.back && def.faces[it.c.back])) {
          const backs = part.map((it, j) => { if (!it.c.back) return ''; const [x, y] = at(j, true); let svg; try { svg = C.render(def, it.c.id, it.copy, 'back'); } catch (e) { return ''; } return `<image href="${esc(href(svg))}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`; }).join('');
          out.push({ title: 'Page ' + (n + 1) + ': the backs of page ' + n + ' (print on the other side, flipped on the long edge)', svg: page('backs of the page before', backs) });
        }
      }
    }
    // a parts list: what to print, and what to find elsewhere (dice)
    const lines = [], counts = {};
    for (const c of def.components || []) counts[(c.kind === 'die' ? 'd' + c.sides + ' die' : c.kind) + ': ' + (c.name || c.id)] = (counts[(c.kind === 'die' ? 'd' + c.sides + ' die' : c.kind) + ': ' + (c.name || c.id)] || 0) + (c.count || 1);
    for (const [k, n] of Object.entries(counts)) lines.push(n + ' × ' + k);
    const li = lines.slice(0, 60).map((t, i) => `<text x="${M}" y="${M + 18 + i * 4.2}" font-family="sans-serif" font-size="3.4">${esc(t)}</text>`).join('');
    out.push({ title: 'Parts list', svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}mm" height="${PH}mm" viewBox="0 0 ${PW} ${PH}"><rect width="${PW}" height="${PH}" fill="#fff"/><text x="${M}" y="${M + 6}" font-family="sans-serif" font-size="6" font-weight="700">${esc(def.title || def.id)}: parts</text>${li}${Object.keys(skipped).length ? `<text x="${M}" y="${PH - M}" font-family="sans-serif" font-size="3.4" fill="#555">Not printed: ${esc(Object.keys(skipped).join(', '))} (use real dice, or pieces from another game).</text>` : ''}</svg>` });
    return out;
  }
  function open(def, o = {}) {
    const P = pages(def, o), w = root.open('', '_blank');
    if (!w) return false;
    const size = o.paper === 'a4' ? 'A4' : 'letter';
    w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc((def.title || def.id) + ' print and play')}</title><style>@page { size: ${size}; margin: 0; } body { margin: 0; background: #888; } .pg { display: block; margin: 0 auto 8px; background: #fff; page-break-after: always; break-after: page; } .pg svg { display: block; width: ${size === 'A4' ? '210mm' : '215.9mm'}; height: auto; } @media print { body { background: none; } .pg { margin: 0; } .bar { display: none; } } .bar { position: sticky; top: 0; padding: 10px; background: #222; color: #fff; font: 16px sans-serif; text-align: center; } .bar button { font-size: 16px; padding: 8px 14px; margin-left: 10px; }</style>`
      + `<div class="bar">${P.length} pages. Print at 100% (actual size).<button onclick="print()">Print or save as PDF</button></div>${P.map(p => `<div class="pg" title="${esc(p.title)}">${p.svg}</div>`).join('')}`);
    w.document.close();
    return true;
  }
  function rulebook(def) {
    const C = TL.components, L = def.layout || {}, zones = L.zones || {};
    const zname = z => ((zones[z] || {}).label || z.replace(/-/g, ' '));
    const kinds = (def.components || []).filter(c => c.kind !== 'die' || true);
    const box = kinds.map(c => { let img = ''; try { if (c.face && def.faces[c.face]) img = `<img alt="" src="${href(C.render(def, c.id, 1, 'face'))}">`; } catch (e) { img = ''; }
      return `<figure>${img || `<div class="ph">${esc(c.kind === 'die' ? 'd' + c.sides : c.kind)}</div>`}<figcaption>${esc((c.count || 1) + ' × ' + (c.name || c.id))}</figcaption></figure>`; }).join('');
    const setup = (L.setup || []).map(r => {
      const n = (def.components || []).filter(c => (r.deck !== undefined ? c.deck === r.deck : c.id === r.component)).reduce((t, c) => t + (c.count || 1), 0), z = zones[r.zone] || {};
      const one = r.deck !== undefined ? r.deck.replace(/-/g, ' ') + ' card' : String(((def.components || []).find(c => c.id === r.component) || {}).name || r.component).toLowerCase();
      const what = n === 1 ? one : one.replace(/^(.*?)(ie|y|s)?$/, (m, a, e) => (e === 'ie' ? a + 'ice' : e === 'y' ? a + 'ies' : e === 's' ? m : m + 's'));
      const name = zname(r.zone), kind = z.kind === 'pile' ? 'pile' : z.kind === 'bag' ? 'bag' : 'area', place = new RegExp('\\b' + kind + '\\b', 'i').test(name) ? name : name + ' ' + kind;
      const it = n === 1 ? 'it' : 'them', where = z.owner === 'seat' ? 'deal ' + it + ' out round the players' : z.kind === 'pile' ? 'stack ' + it + ' as the ' + place : 'put ' + it + ' in the ' + place;
      return `<li>${esc(n + ' ' + what)}: ${esc(where)}${z.kind === 'pile' || r.faceDown ? ', face down' : r.faceUp ? ', face up' : ''}${z.kind === 'pile' && r.shuffle !== false ? ', shuffled' : ''}.</li>`; }).join('');
    const help = String(def.help || '').split(/\n\s*\n/).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
    const tips = Object.values(def.tips || {}).map(t => `<li>${esc(t)}</li>`).join('');
    const seats = def.seats ? (def.seats.min === def.seats.max ? def.seats.min : def.seats.min + '–' + def.seats.max) + (def.seats.max === 1 ? ' player' : ' players') : '';
    const art = TL.parts && TL.parts.boxArt ? TL.parts.boxArt(def, { width: 600 }) : '';
    return `<!doctype html><meta charset="utf-8"><title>${esc((def.title || def.id) + ' rules')}</title><style>body { font: 16px/1.5 Georgia, serif; max-width: 720px; margin: 24px auto; padding: 0 18px; color: #222; } h1 { font-size: 34px; margin: 8px 0 0; } .sub { color: #666; } .art svg { width: 100%; height: auto; } .box { display: flex; flex-wrap: wrap; gap: 12px; } figure { margin: 0; width: 110px; text-align: center; font: 13px sans-serif; } figure img { max-width: 100%; max-height: 120px; } .ph { height: 80px; border: 1px dashed #999; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #666; } h2 { margin-top: 28px; border-bottom: 2px solid #ddd; } .bar { position: sticky; top: 0; background: #222; color: #fff; padding: 8px; text-align: center; font: 15px sans-serif; } @media print { .bar { display: none; } h2 { break-after: avoid; } figure { break-inside: avoid; } }</style>`
      + `<div class="bar"><button onclick="print()">Print or save as PDF</button></div><div class="art">${art}</div><h1>${esc(def.title || def.id)}</h1><p class="sub">${esc([def.tagline, seats].filter(Boolean).join(' · '))}</p>`
      + `<h2>What is in the box</h2><div class="box">${box}</div>${setup ? `<h2>Setting up</h2><ol>${setup}</ol>` : ''}${help ? `<h2>How to play</h2>${help}` : ''}${tips ? `<h2>Tips</h2><ul>${tips}</ul>` : ''}${def.credits ? `<p class="sub">${esc(def.credits)}</p>` : ''}`;
  }
  function openRules(def) { const w = root.open('', '_blank'); if (!w) return false; w.document.write(rulebook(def)); w.document.close(); return true; }
  TL.print = { pages, open, rulebook, openRules, PAPER };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.print;
})(typeof window !== 'undefined' ? window : globalThis);
