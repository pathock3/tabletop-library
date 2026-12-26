/* =====================================================================
   Dig Dig BOOM!: what its table shows. The drawings (icons, gems, creatures, the ten-sided die, the pack's gem) for the engine's t.art,
   and a card of the game as the engine's parts: the Top Tab design, laid out in hundredths of an inch (--u is one of them on the screen).
   ===================================================================== */
const DigDigBoomArt = (() => {
  'use strict';
  const D = DDB, E = Engine, R = D.rules, ALL = E.cards();
  // ---------------- drawings, each 24 x 24 ----------------
  const SYM = {
    'i-heart': '<path d="M12 21.2S3.4 15.9 2.4 9.9C1.8 6.2 4.2 3.6 7.2 3.6c2 0 3.7 1 4.8 2.6 1.1-1.6 2.8-2.6 4.8-2.6 3 0 5.4 2.6 4.8 6.3-1 6-9.6 11.3-9.6 11.3z" fill="#e8344e" stroke="#5c0c1a" stroke-width="1.6" stroke-linejoin="round"/><path d="M6.4 8.2c.3-1.3 1.2-2 2.4-2" fill="none" stroke="#ffd0d6" stroke-width="1.6" stroke-linecap="round"/>',
    'i-extraroll': '<rect x="3" y="3" width="18" height="18" rx="4.5" fill="#2eaf68" stroke="#0b4727" stroke-width="1.6"/><g fill="#fff"><circle cx="8" cy="8" r="1.7"/><circle cx="16" cy="8" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="8" cy="16" r="1.7"/><circle cx="16" cy="16" r="1.7"/></g>',
    'i-grit': '<g fill="#e8731a" stroke="#6a2a05" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"><path d="M4.6 10.4V8.6a2.1 2.1 0 0 1 4.2 0 2.1 2.1 0 0 1 4.2 0 2.1 2.1 0 0 1 4.2 0 2.1 2.1 0 0 1 2.6 2v4.6c0 3.4-2.7 6.2-6.1 6.2h-2.6c-3.4 0-6.5-2.7-6.5-6.2z"/><path d="M8.8 8.6v3.6M13 8.6v3.6M17.2 8.6v3.6" fill="none"/><path d="M4.6 12.4c1.6 1.6 4.1 2.2 6.6 1.6" fill="none"/></g>',
    'i-damage': '<path d="M12 1.5l2.6 5.6 5.7-2.6-1.9 6 5.7 2.4-5.9 1.9 1.8 6-5.4-3.2L12 22.5l-1.5-5.4-5.4 3.2 1.8-6-5.9-1.9 5.7-2.4-1.9-6 5.7 2.6z" fill="#d6141f" stroke="#4a0509" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="#ffd0a8"/>',
    'i-gem': '<path d="M6 3.5h12l4 5.5-10 12L2 9z" fill="#2fb7e6" stroke="#0a3f66" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 9h20M9 3.5L7.5 9 12 21M15 3.5L16.5 9 12 21" fill="none" stroke="#e8fbff" stroke-width="1.2" stroke-linejoin="round" opacity=".85"/>',
    'gem-kite': '<path d="M6 3.5h12l4 5.5-10 12L2 9z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 3.5L9 9h6l3-5.5M2 9h20M9 9l3 12 3-12" fill="var(--gl)" fill-opacity=".35" stroke="var(--gl)" stroke-width="1" stroke-linejoin="round"/><path d="M7.4 5.2l1.4 2.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-octagon': '<path d="M8 2.8h8L21.2 8v8L16 21.2H8L2.8 16V8z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.6 7h6.8l1.6 1.6v6.8L15.4 17H8.6L7 15.4V8.6z" fill="var(--gl)" fill-opacity=".4" stroke="var(--gl)" stroke-width="1"/><path d="M8 2.8L8.6 7M16 2.8l-.6 4.2M21.2 8L17 8.6M21.2 16L17 15.4M16 21.2l-.6-4.2M8 21.2l.6-4.2M2.8 16L7 15.4M2.8 8L7 8.6" stroke="var(--gl)" stroke-width=".9"/><path d="M5.6 6.2l1.6-1.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-triangle': '<path d="M12 2.8l9.6 17H2.4z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 8.6l4.8 8.4H7.2z" fill="var(--gl)" fill-opacity=".45" stroke="var(--gl)" stroke-width="1" stroke-linejoin="round"/><path d="M12 2.8v5.8M2.4 19.8l4.8-2.8M21.6 19.8L16.8 17" stroke="var(--gl)" stroke-width=".9"/><path d="M9.2 9.4l1.2-2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-round': '<circle cx="12" cy="12" r="9.6" fill="var(--g)" stroke="var(--gd)" stroke-width="1.7"/><circle cx="12" cy="12" r="5.3" fill="var(--gl)" fill-opacity=".4" stroke="var(--gl)" stroke-width="1"/><path d="M12 2.4v4.3M12 17.3v4.3M2.4 12h4.3M17.3 12h4.3M5.2 5.2l3.1 3.1M15.7 15.7l3.1 3.1M18.8 5.2l-3.1 3.1M8.3 15.7l-3.1 3.1" stroke="var(--gl)" stroke-width=".9"/><path d="M6.4 8.4a6.4 6.4 0 0 1 3-3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-hexagon': '<path d="M12 2.2l8.6 5v9.6l-8.6 5-8.6-5V7.2z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 7l4.3 2.5v5L12 17l-4.3-2.5v-5z" fill="var(--gl)" fill-opacity=".4" stroke="var(--gl)" stroke-width="1"/><path d="M12 2.2V7M20.6 7.2l-4.3 2.3M20.6 16.8l-4.3-2.3M12 21.8V17M3.4 16.8l4.3-2.3M3.4 7.2l4.3 2.3" stroke="var(--gl)" stroke-width=".9"/><path d="M6.4 7.8l2-1.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'gem-drop': '<path d="M12 2.2C12.9 5.3 20 10.4 20 15.3a8 8 0 0 1-16 0C4 10.4 11.1 5.3 12 2.2z" fill="var(--g)" stroke="var(--gd)" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 8c3 2.5 4.8 4.4 4.8 7.1a4.8 4.8 0 0 1-9.6 0C7.2 12.4 9 10.5 12 8z" fill="var(--gl)" fill-opacity=".4" stroke="var(--gl)" stroke-width="1"/><path d="M12 2.2V8M4.6 17.6l3.2-1.8M19.4 17.6l-3.2-1.8" stroke="var(--gl)" stroke-width=".9"/><path d="M7.4 14.6a4.8 4.8 0 0 1 1.2-3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
    'm-slime': '<path d="M3.5 19.5C2.6 12.8 5.4 6 12 6s9.4 6.8 8.5 13.5c-1.1 1.3-2.2 2-3.4 1.3-1-.6-1.7-.6-2.6 0-1.1.7-1.8.7-2.5 0-.8-.6-1.5-.6-2.3 0-.8.7-1.5.7-2.5 0-.9-.6-1.6-.6-2.6 0-1.2.7-2.3 0-3.5-1.3z" fill="currentColor"/><path d="M12 6V3.2M9.5 3.4h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="3" r="1.5" fill="currentColor"/><circle cx="12" cy="12.6" r="4.4" fill="#fffaf0"/><circle cx="12.8" cy="13.2" r="2.2" fill="#1d1712"/><circle cx="13.5" cy="12.4" r=".7" fill="#fff"/>',
    'm-shroom': '<path d="M2.8 12.6C2.8 7 6.9 3 12 3s9.2 4 9.2 9.6c0 .8-.6 1.4-1.4 1.4H4.2c-.8 0-1.4-.6-1.4-1.4z" fill="currentColor"/><path d="M8.2 14h7.6v4.9c0 1.4-1.7 2.5-3.8 2.5s-3.8-1.1-3.8-2.5z" fill="currentColor"/><circle cx="8" cy="8.4" r="1.7" fill="#fffaf0" opacity=".9"/><circle cx="14.8" cy="6.6" r="1.3" fill="#fffaf0" opacity=".9"/><circle cx="17.6" cy="10.6" r="1.1" fill="#fffaf0" opacity=".9"/><circle cx="10.3" cy="17" r="1.1" fill="#fffaf0"/><circle cx="13.7" cy="17" r="1.1" fill="#fffaf0"/><path d="M9.7 18.6c1.4.9 3.2.9 4.6 0" fill="none" stroke="#fffaf0" stroke-width="1" stroke-linecap="round"/>',
    'm-skull': '<path d="M12 2.6c-4.7 0-8.3 3.3-8.3 7.8 0 2.6 1.3 4.6 3.1 5.7V21h2.3v-2.2h1.3V21h2.3v-2.2h1.3V21h2.3v-4.9c1.8-1.1 3.1-3.1 3.1-5.7 0-4.5-3.6-7.8-8.4-7.8z" fill="currentColor"/><circle cx="8.4" cy="10.6" r="2.4" fill="#fffaf0"/><circle cx="15.6" cy="10.6" r="2.4" fill="#fffaf0"/><path d="M12 12.6l-1.3 2.4h2.6z" fill="#fffaf0"/>',
    't-treasure': '<path d="M3 11V8a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v3z" fill="currentColor"/><rect x="3" y="11" width="18" height="10" rx="1.5" fill="currentColor" opacity=".78"/><rect x="10" y="9" width="4" height="6" rx="1" fill="#fffaf0" stroke="#1d1712" stroke-width="1.2"/>',
    't-immediate': '<path d="M13.5 1.5L4 13.5h6l-1.6 9L20 9.8h-6.4z" fill="currentColor" stroke="#1d1712" stroke-width="1" stroke-linejoin="round"/>',
    't-power': '<g fill="currentColor" stroke="#1d1712" stroke-width="1.1" stroke-linejoin="round"><rect x="3.2" y="9" width="17.6" height="9.2" rx="3.2"/><rect x="3.8" y="4.6" width="4" height="7" rx="2"/><rect x="8.2" y="3.6" width="4" height="8" rx="2"/><rect x="12.6" y="3.6" width="4" height="8" rx="2"/><rect x="17" y="4.6" width="3.6" height="7" rx="1.8"/><rect x="6" y="12" width="8.6" height="3.8" rx="1.9"/><rect x="6.2" y="18.2" width="11.6" height="3.6" rx="1"/></g>',
    't-consumable': '<g fill="currentColor" stroke="#1d1712" stroke-width="1.2" stroke-linejoin="round"><path d="M9.3 2h5.4v3.4l4 7.2a4.7 4.7 0 0 1-4.1 7H9.4a4.7 4.7 0 0 1-4.1-7l4-7.2z"/></g><path d="M7.4 12h9.2M10 2h4" stroke="#1d1712" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
    't-ongoing': '<path d="M12 12c-1.6-2.8-3.2-4.6-5.4-4.6-2.4 0-4.2 1.9-4.2 4.6s1.8 4.6 4.2 4.6c2.2 0 3.8-1.8 5.4-4.6s3.2-4.6 5.4-4.6c2.4 0 4.2 1.9 4.2 4.6s-1.8 4.6-4.2 4.6c-2.2 0-3.8-1.8-5.4-4.6z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>',
    't-monster': '<path d="M3 4l4 3.2h10L21 4l-1.2 6.4c.5 1.2.7 2.4.7 3.6 0 4.4-3.8 8-8.5 8S3.5 18.4 3.5 14c0-1.2.2-2.4.7-3.6z" fill="currentColor"/><circle cx="8.6" cy="12" r="1.8" fill="#fffaf0"/><circle cx="15.4" cy="12" r="1.8" fill="#fffaf0"/><path d="M8 17.5l1.4 2.4 1.3-2.4 1.3 2.4 1.3-2.4 1.4 2.4L16 17.5" fill="#fffaf0" stroke="#1d1712" stroke-width=".8" stroke-linejoin="round"/>',
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const u = n => `calc(var(--u) * ${n})`;
  const sym = (id, style = '', cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24"${style ? ` style="${style}"` : ''} aria-hidden="true">${SYM[id]}</svg>`;
  const art = {
    ic: (code, style) => `<svg class="ic" viewBox="0 0 24 24" aria-label="${esc(code)}"${style ? ` style="${style}"` : ''}>${SYM[D.iconCodes[code] || 'i-' + code]}</svg>`,
    sym,
    gem: (i, size, style = '') => { const g = D.gems[i % D.gems.length]; return `<svg viewBox="0 0 24 24" style="--g:${g.color};--gl:${g.light};--gd:${g.dark};width:${size};height:${size};flex:none;${style}">${SYM['gem-' + g.cut]}</svg>`; },
    // a ten-sided die, as you see it looking down at one: n, the number it shows ('' for a blank one); word: D10 on a blank one that waits
    d10: (n, word) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="dbody" d="M50 4 L91 27 L91 73 L50 96 L9 73 L9 27 Z"/><path class="dfacet" d="M50 13 L83 32 L83 68 L50 87 L17 68 L17 32 Z"/>${word ? `<text class="dword" x="50" y="60" text-anchor="middle">${esc(word)}</text>` : ''}<text class="dnum${String(n) === '10' ? ' ten' : ''}" x="50" y="66" text-anchor="middle">${esc(n)}</text></svg>`,
    // the roll a card needs, in the same die
    power: n => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;filter:drop-shadow(0 ${u(2)} 0 rgba(0,0,0,.35))" aria-hidden="true"><path d="M50 4 L91 27 L91 73 L50 96 L9 73 L9 27 Z" fill="#fffaf0" stroke="#14110e" stroke-width="7" stroke-linejoin="round"/><path d="M50 14 L82 33 L82 67 L50 86 L18 67 L18 33 Z" fill="none" stroke="#14110e" stroke-width="2.5" opacity=".3"/><text x="50" y="${n > 9 ? 63 : 66}" text-anchor="middle" font-size="${n > 9 ? 44 : 58}" font-weight="900" fill="#14110e" font-family="inherit">${n}</text></svg>`,
  };

  // ---------------- parts ----------------
  const box = (look, kids, more) => Object.assign({ is: 'box', look, kids }, more);
  const pic = (name, ...args) => ({ is: 'art', name, args });
  const ic = (code, style) => pic('ic', code, style);
  // the words of a card, {codes} as their icons: an icon stays with the word before it, and what stands right after it stays with the icon
  function words(text) {
    const list = E.tokens(text, D.iconCodes), out = [];
    list.forEach((x, i) => {
      const next = list[i + 1], last = list[i - 1];
      if (x.t !== 'icon') { let v = x.v; if (last && last.t === 'icon' && /^[,.;:]/.test(v)) v = v.slice(1); if (next && next.t === 'icon') v = v.replace(/ $/, '\u00a0'); if (v) out.push(v); return; }
      const after = next && next.t === 'text' && /^[,.;:]/.exec(next.v); out.push(after ? box('nw', [ic(x.v), after[0]]) : ic(x.v));
    });
    return out;
  }
  const typeName = t => (D.types[t] && D.types[t].label) || t;          // the word on a card: Consumable cards are called Single-Use

  // ---------------- a card (every number here is in hundredths of an inch) ----------------
  const at = (x, y, w, h, look, style, kids) => box('abs ' + look, kids, { style: Object.assign({ left: u(x), top: u(y), width: u(w), height: u(h) }, style) });
  const gemAt = n => Math.abs(Math.floor(Number(n) || 0)) % D.gems.length;          // the gem a Geode shows: by its copy number
  const STARTERS = ALL.filter(c => c.type === 'Monster' && c.deck === R.startingDeck);
  // each Monster set is its own creature on its own colour of sunburst, so A and B are different at a glance
  const monsterLook = c => { const L = D.monsterLooks, i = STARTERS.findIndex(x => x.id === c.id); return i >= 0 ? L[i % (L.length - 1)] : L[L.length - 1]; };
  const TEXT = { w: 197, h: 232 }, own = new Map(); let all = null;          // (the size of a card's text, and the one size that fits them all)
  function sizes(t) {
    const r = t.ruler('meas'), bold = t.ruler('meas heavy');
    const fits = (text, to) => r.largest(words(text), { w: TEXT.w, h: TEXT.h, from: 10, to });
    // a name on one line: the largest size at which it is no wider than its box
    const line = (text, most, w, least = 11) => { let s = most; while (s > least && bold.width(text, s) > w) s -= .5; return s; };
    const deck = () => { if (all === null) { all = 44; for (const c of ALL) if (c.type !== 'Monster' && c.type !== 'Treasure' && Dig.supported(c)) all = Math.min(all, fits(c.text, 44)); } return all; };
    // a card's effect is as large as fits its box, up to card.textMax; bigger is better only while lines stay readable: about 2 to 3 words a line at the very least
    function text(c) {
      if (c.type === 'Monster' || c.type === 'Treasure') return 0;
      if (own.has(c.text)) return own.get(c.text);
      const fit = fits(c.text, 64), n = c.text.replace(/\{[a-z]+\}/g, 'x').split(/\s+/).filter(Boolean).length, most = n <= 2 ? 1 : Math.max(2, Math.floor(n / 2)), least = Math.min(fit, D.card.textKeep);
      let v = Math.min(fit, D.card.textMax); while (v > least && Math.round(r.height(words(c.text), TEXT.w, v) / (v * 1.13)) > most) v -= .5;
      own.set(c.text, v); return v;
    }
    return { deck, line, text };
  }
  let S = null;
  // a name in its box: one line when it fits at a good size, otherwise two lines split near the middle
  function name(text, x, y, w, h, most, one) {
    const s1 = S.line(text, most, w);
    if (s1 >= one || !/ /.test(text)) return at(x, y, w, h, 'name band', { fontSize: u(s1), display: 'flex', alignItems: 'center' }, box('', text));
    const ws = text.split(' '); let best = 1, d0 = 1e9;
    for (let i = 1; i < ws.length; i++) { const d = Math.abs(ws.slice(0, i).join(' ').length - ws.slice(i).join(' ').length); if (d < d0) { d0 = d; best = i; } }
    const a = ws.slice(0, best).join(' '), b = ws.slice(best).join(' '), size = Math.min(S.line(a, most * .82, w), S.line(b, most * .82, w), h / 2 / .98 * .9);
    return at(x, y, w, h, 'name band', { fontSize: u(size), display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: '.98' }, [box('', a), box('', b)]);
  }
  // the gem in the corner of a card that pays gems (a Geode, or the Loot of a Monster), with how many
  const gemBadge = (x, y, d, n) => at(x, y, d, d, 'gembadge', { borderRadius: '50%', background: '#fffaf0', border: u(3.5) + ' solid #1d1712', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    [pic('sym', 'i-gem', `width:${u(26)};height:${u(26)};flex:none`), box('', String(n), { style: { position: 'absolute', right: u(-7), bottom: u(-7), minWidth: u(19), height: u(19), borderRadius: u(10), background: '#1d1712', color: '#fff', textAlign: 'center', font: `900 ${u(13)}/${u(19)} sans-serif` } })]);
  function head(c) {
    const t = D.types[c.type], W = 275, loot = c.type === 'Monster' && !c.bonus ? E.lootOf(c.text) : 0, pays = c.type === 'Treasure', nw = c.number === null && !pays && !loot ? W - 118 : W - 168;
    return [
      at(0, 0, W, 375, '', { background: '#14110e' }), at(21, 21, W - 42, 333, '', { background: t.color, borderRadius: u(13) }),          // the same black trim on every card, the type's colour inside it
      at(28, 28, W - 56, 64, 'band', { background: t.color, '--on': t.on, borderRadius: u(7), border: u(2.5) + ' solid rgba(20,17,14,.7)' }),
      at(33, 36, 46, 46, 'disc', {}, pic('sym', t.icon, 'width:78%;height:78%;color:#1d1712')),
      c.type === 'Monster' ? name(c.name, 86, 33, nw, 52, 32, 17.5) : [name(c.name, 86, 34, nw, 38, 30, 17.5), at(86, 72, nw, 15, 'typeword band', { fontSize: u(14) }, typeName(c.type))],
      c.number !== null && at(W - 81, 32, 50, 50, 'num', { background: 'none', border: '0', borderRadius: '0' }, pic('power', c.number)),
      pays && gemBadge(W - 78, 35, 44, E.gemWorth(c.text)), loot ? gemBadge(W - 74, 36, 40, loot) : null,
    ];
  }
  // the damage of a Monster, in order, in big tiles; cur: the step this one is on
  function tiles(steps, x, y, w, h, fs, cur) {
    const n = steps.length, gap = 8, tw = (w - gap * (n - 1)) / n;
    return steps.map((v, i) => at(x + i * (tw + gap), y, tw, h, '', Object.assign({ background: cur === undefined || cur === i + 1 ? '#cf2f2f' : '#8a6b68', color: '#fff', borderRadius: u(10), border: u(3) + ' solid #1d1712', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: u(fs) },
      cur === i + 1 && { boxShadow: `0 0 0 ${u(4)} #fff,0 0 0 ${u(8)} #1d1712`, zIndex: 2 }), String(v)));
  }
  function creature(c) {
    const k = monsterLook(c), li = STARTERS.findIndex(x => x.id === c.id);
    return at(28, 100, 219, 118, 'art vivid', { fontSize: u(11), background: `radial-gradient(circle at 50% 60%, ${k.hot} 0 20%, rgba(255,255,255,0) 48%), repeating-conic-gradient(from 0deg at 50% 60%, ${k.c1} 0 9deg, ${k.c2} 9deg 18deg)`, borderColor: k.border },
      [pic('sym', k.sym, 'color:' + k.ink), li >= 0 && box('', 'ABCD'[li], { style: { position: 'absolute', left: u(8), top: u(6), width: u(30), height: u(30), borderRadius: '50%', background: '#fffaf0', border: `${u(2.5)} solid ${k.border}`, color: k.ink, fontWeight: 900, fontSize: u(20), lineHeight: u(25), textAlign: 'center', letterSpacing: 0 } })]);
  }
  function face(c, tw, step, gem) {
    const out = [head(c)], paper = () => at(28, 98, 219, 250, 'paper', { borderRadius: u(8), border: u(2) + ' solid rgba(20,17,14,.55)' });
    if (c.type === 'Treasure') {          // a Geode is one giant section: the count and the gem are the picture, on the gem's own colour
      const g = D.gems[gem], star = (style, size) => box('sp', '✦', { style: Object.assign({ fontSize: u(size) }, style) });
      return out.concat(at(28, 100, 219, 244, 'gemtile', { background: `radial-gradient(circle at 70% 36%, #fff 0, ${g.light} 38%, ${g.color} 100%)`, border: `${u(3)} solid ${g.dark}`, borderRadius: u(10), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: u(4), fontWeight: 900, fontSize: u(130), lineHeight: 1, color: '#1d1712', overflow: 'hidden' },
        [box('', String(E.gemWorth(c.text)), { style: { flex: 'none' } }), pic('gem', gem, u(108), `filter:drop-shadow(0 ${u(4)} ${u(4)} rgba(0,0,0,.35))`), star({ left: u(12), top: u(10) }, 22), star({ right: u(14), top: u(26) }, 14), star({ right: u(22), bottom: u(14) }, 20), star({ left: u(20), bottom: u(24) }, 12)]));
    }
    const steps = c.type === 'Monster' ? E.damageSteps(c.text) : null; out.push(paper());
    if (!steps) return out.concat(at(39, 104, TEXT.w, TEXT.h, 'text', { fontSize: u(tw), display: 'flex', alignItems: 'center' }, box('', words(c.text), { style: { width: '100%' } })));
    out.push(creature(c));
    if (c.bonus) return out.concat(tiles(steps, 31, 232, 213, 108, 84, step));          // one number, no order to speak of and no gems to talk about: the number fills the card
    return out.concat(at(31, 226, 213, 22, 'typeword', { fontSize: u(13), color: '#7a1d1d', display: 'flex', alignItems: 'center', gap: u(6) }, [pic('sym', 'i-damage', `width:${u(18)};height:${u(18)};flex:none`), ' DAMAGE, IN ORDER']),
      tiles(steps, 31, 250, 213, 92, steps.length > 3 ? 46 : 62, step));
  }
  // One card as cut (2.5 x 3.5 in, rounded), `scale` px for each hundredth of an inch. The design has an eighth of an inch around it that is trimmed away here.
  // o: { step: which of its damages a Monster is on, gem: which gem a Geode shows, even: every card's text at one size (the cards page) }
  const made = new Map();
  function card(t, c, scale, o = {}) {
    if (!S || S.of !== t) S = Object.assign(sizes(t), { of: t });          // (each table has its own ruler; what was measured stays known)
    const gem = c.type === 'Treasure' ? (o.gem !== undefined ? o.gem % D.gems.length : gemAt(c.uid)) : null, tw = o.even ? S.deck() : S.text(c), key = [c.id, c.text, c.number, scale, o.step, gem, tw].join('|');
    if (made.has(key)) return made.get(key);
    const p = box('', box('', box('card', face(c, tw, o.step, gem), { style: { '--u': scale + 'px', '--on': c.type === 'Treasure' ? D.gems[gem].on : D.types[c.type].on, width: u(275), height: u(375) }, label: `${c.name}, ${typeName(c.type)}${c.number !== null ? ', ' + c.number : ''}. ${c.text}` }),
      { style: { position: 'absolute', left: u(-12.5), top: u(-12.5) } }), { style: { position: 'relative', '--u': scale + 'px', width: u(250), height: u(350), overflow: 'hidden', borderRadius: u(12.5), flex: 'none' } });
    if (made.size > 3000) made.clear(); made.set(key, p); return p;
  }
  // a card laid out at full size and drawn at the size the table has worked out: size, a number or one of the theme's (var(--ca))
  const sized = (kids, size, look, more) => box('cw ' + (look || ''), box('cs', kids), Object.assign({ style: { '--s': String(size) } }, more));
  const back = () => box('cardback');
  return { art, box, pic, ic, words, typeName, card, sized, back, monsterLook, STARTERS, ALL, gemAt };
})();
if (typeof window !== 'undefined') window.DigDigBoomArt = DigDigBoomArt;
