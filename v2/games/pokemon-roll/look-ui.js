/* Pokémon Roll!: the v1 screens (games/pokemon-roll/index.html, its ui script), made by look-ui.build.js with the changes in
   look-ui.patches.json. Do not edit by hand: change the patch list and run the builder. */

/* Pokémon Roll! screens. Everything is a tap on the table; the computer's side plays itself and you watch. One card design everywhere, always shown whole. */
const PokemonRollV1UI = (HOST) => {
  'use strict';
  const E = Engine, B = Bots, D = GAME_DATA, C = E.CARDS;
  let $app = HOST.app();
  const KEY = HOST.ns + 'save', TIPS = HOST.ns + 'tips', SET = HOST.ns + 'set';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const buildStamp = () => { const m = document.querySelector('meta[name=build]'); const t = m ? m.content : ''; return !t || /^__/.test(t) ? 'local file' : t; };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window: carry on without saving */ } };

  let G = null;
  const set = Object.assign({ ai: 'normal', size: 'short', tips: true, avatar: 'M' }, (() => { const st = lsGet(SET) || {}; if (!st.v4) { st.ai = 'normal'; st.v4 = 1; } return st; })());          // a new game starts on Normal (older saved settings are reset to it once) set.size = 'short';
  set.ai = ({ medium: 'normal', hard: 'master' })[set.ai] || (D.ai[set.ai] ? set.ai : 'normal');
  const ui = { screen: 'menu', sel: null, die: null, aim: null, menu: false, play: null, pick: [], chooser: null, tip: null, burst: null, busy: false, toast: '', help: false, coll: false, rolling: 0, rolledFor: 0, rollTap: null, flash: {}, lastCw: 0, lastTurn: 0, zoomFrom: null, mapX: null, zoom: null, helpPage: 0, newAsk: false, settings: false, eye: null, records: false, recSize: null };
  // up to five games at once (slot 0 keeps the old single-save key); the Pokédex is shared by all of them
  const SLOTS = 5, slotKey = i => i ? KEY + '-' + (i + 1) : KEY;
  const saves = () => HOST.saves();
  const freeSlot = () => HOST.freeSlot();
  const saved = () => saves()[0] || null;
  const save = () => {};
  const ago = t => { if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };
  const tipsSeen = lsGet(TIPS) || {};
  // personal bests: the fewest turns to beat each gym leader, and the whole game, for each game length
  const SCORES = HOST.ns + 'scores', HOF = HOST.ns + 'hof', DEX = HOST.ns + 'dex', TSEEN = HOST.ns + 'trainers-seen', DEXF = HOST.ns + 'dexfound2', DEXC = HOST.ns + 'dexcards', DEXS = HOST.ns + 'dexshiny', DEXG = HOST.ns + 'dexcaught';          // kept between games: which cards you have met or owned, and where each was met in the wild
  // the trainers you have met on this device (in any game): a slot that holds one of several trainers lists the ones you know
  const TRSLOTS = { E: { name: 'Elite Four member', ids: ['E1', 'E2', 'E3'] }, F: { name: 'Secret last opponent', ids: ['F1', 'F2', 'F3'] } };
  const slotOf = n => n.final ? 'F' : n.elite ? 'E' : null;
  const seenTr = () => lsGet(TSEEN) || {}, markSeen = id => { const t = seenTr(); if (!t[id]) { t[id] = 1; lsSet(TSEEN, t); } };
  const slotHidden = n => n.final ? !G.done.E4 : n.elite ? !(E.unlocked(G, n) || G.done[n.id]) : false;          // the slot does not say who it holds until it opens
  const hofList = () => lsGet(HOF) || [], dexSeen = () => lsGet(DEX) || {};
  // the Pokédex fills in as you meet each Pokémon, in any game: your own cards and everything that stands across from you
  function markDex() {
    if (!G) return; const b0 = G.battle, seen = dexSeen(), cards = lsGet(DEXC) || {}; let add = 0, addC = 0;
    const ids = G.coll.map(c => c.id).concat(b0 && b0.units ? b0.units.map(x => x.id) : []);
    { const cg = lsGet(DEXG) || {}; let ch = 0; G.coll.forEach(x => { if (C[x.id] && !cg[x.id]) { cg[x.id] = 1; ch = 1; } }); if (ch) lsSet(DEXG, cg); }          // caught: a card that has been in your collection (an ordinary Pokémon you beat in a fight is only seen)
    { const sh = lsGet(DEXS) || {}; let ch = 0; G.coll.concat(b0 && b0.units ? b0.units : []).forEach(x => { if (x.sh && C[x.id] && !sh[x.id]) { sh[x.id] = 1; ch = 1; } }); if (ch) lsSet(DEXS, sh); }          // a shiny you have had or met is kept in the Pokédex
    ids.forEach(id => { const d = C[id] && C[id].dex; if (d && !seen[d]) { seen[d] = 1; add++; } if (C[id] && !cards[id]) { cards[id] = 1; addC++; } });
    if (add) lsSet(DEX, seen); if (addC) lsSet(DEXC, cards);
    if (b0 && b0.mode === 'wild' && b0.units && E.node(b0.node).kind === 'loc') {          // where a card turns up: only what came out of a place in the wild, never a gym team
      const f = lsGet(DEXF) || {}; let ch = 0, l = E.node(b0.node).loc;
      b0.units.filter(x => x.side === 1).forEach(x => { if (l) { f[x.id] = f[x.id] || []; if (f[x.id].indexOf(l) < 0) { f[x.id].push(l); ch = 1; } } }); if (ch) lsSet(DEXF, f);
    }
  }
  const scores = () => lsGet(SCORES) || {};
  function recordResult() {
    const r = G && G.res; if (!r || r.rec || !r.win) return; const nd = E.node(r.node); r.rec = true; const rk = HOST.recKey(G), seenR = lsGet(HOST.ns + 'recorded') || {}; if (seenR[rk]) { Object.assign(r, seenR[rk]); return; }
    const keys = [nd.kind === 'boss' ? nd.id : null, gameEnd(nd) ? 'game' : null].filter(Boolean); if (!keys.length) return;      // beating Lance also finishes the whole game
    const turns = G.bossTurns[nd.id]; if (turns == null) return;
    if (gameEnd(nd)) { const h = hofList(); h.push({ t: Date.now(), turns, size: G.size, ai: G.ai, starter: G.starter, team: (r.team || G.coll.map(c => ({ id: c.id, sh: c.sh }))) }); lsSet(HOF, h); }
    const all = scores(), rec = all[G.size] = all[G.size] || {};
    keys.forEach(key => { const prev = rec[key]; if (key === (gameEnd(nd) ? 'game' : nd.id)) { r.turns = turns; r.best = prev; r.newBest = prev == null || turns < prev; } if (prev == null || turns < prev) rec[key] = turns; });
    lsSet(SCORES, all); seenR[rk] = { turns: r.turns, best: r.best, newBest: r.newBest }; lsSet(HOST.ns + 'recorded', seenR);
  }

  // ---------------------------------------------------------------- pictures
  const uriC = {};
  // how big a sprite really is (the width in its PNG header, out of the 56 pixel frame): small Pokémon are drawn small on a card, not blown up to fill it
  const sprW = {}; const artPct = id => { const d = C[id].dex; if (sprW[d] == null) { try { const b = (D.art[d] || D.art[1]).n, bin = atob(b.slice(0, 32)); sprW[d] = (bin.charCodeAt(18) << 8) | bin.charCodeAt(19); } catch (e) { sprW[d] = 56; } } return Math.max(34, Math.min(100, Math.round(sprW[d] / 56 * 100))); };
  const art = (id, sh) => { const dex = C[id].dex, k = dex + (sh ? 's' : 'n'); return uriC[k] || (uriC[k] = 'data:image/png;base64,' + (D.art[dex] || D.art[1])[sh ? 's' : 'n']); };
  const el = t => D.elements[t] || D.elements.Normal;
  const WORD = { a: 'Attack', p: 'Pierce', b: 'Block', c: 'Counter', h: 'Heal', d: 'Recoil' }, ARROWD = '', KLS = { a: 'mA', p: 'mA', b: 'mB', c: 'mB', h: 'mH', d: 'mD' };
  // the V4 keywords, in plain words (tap one in a zoomed card to read it)
  const KW = {
    attack: ['⚔ Attack (a)', 'Damage to the target. A block or counter can reduce it.'],
    pierce: ['🗡 Pierce (p)', 'Damage to the target that blocks and counters cannot stop.'],
    block: ['🛡 Block (b)', 'Prevents that much damage to the target this round. Leftover block is wasted.'],
    counter: ['↩ Counter (c)', 'Prevents that much damage and sends it back to the attacker. If the hit is bigger, the rest gets through. Leftover counter is wasted. Damage sent back never carries a status.'],
    heal: ['❤ Heal (h)', 'Restores health and removes every status (poison, stun, sleep, freeze). A heal aimed at an enemy Dark (ghost) card instead hits it for double the heal, as an attack that blocks and counters can stop; it cures nothing.'],
    drain: ['🩸 Drain', 'It attacks, then heals itself for the damage it really dealt.'],
    boost: ['⬆ Boost', 'This round, its neighbours\' attacks deal +1 (or the amount shown) to each target they hit, but only if those neighbours attack.'],
    charge: ['⚡ Charge', 'Next round every number on this card\'s move goes up by 1 per charge: attacks, pierce, heals, blocks, counters and recoil. Charges stack, arrive at the end of the round and are all used next round. A blank roll wastes them. "charge ◀▶" charges its neighbours instead.'],
    recoil: ['▼ Recoil', 'Damage to the card itself. It can never be blocked.'],
    poison: ['☠ Poison', 'No damage right away. The card takes 1 damage at the end of the next round and every round after, until it is healed. It cannot stack.'],
    stun: ['💫 Stun', 'The card loses its next turn. Stunning a stunned card just refreshes it. A heal removes it.'],
    sleep: ['💤 Sleep', 'The card always loses its next turn. At the start of each round after that, a die is rolled for it: on 4-6 it wakes up and acts normally that round, on 1-3 it stays asleep and loses that turn too. It wakes at once if an attack hurts it (pierce too) or if it is healed. A sleeping card cannot be put to sleep again.'],
    dodge: ['💨 Dodge', 'Only for the card that used it. The first attack against it this round misses completely: no damage (pierce too) and no status, and nothing it would trigger happens. Later attacks that round hit normally. It protects the card for the whole round, whenever its own move happens.'],
    freeze: ['❄ Freeze', 'At the end of the round, whoever froze the card chooses whether it keeps the same die number next round (no reroll). Lock in a bad roll, or let a good one go.']
  };
  // what is wrong with (or stored on) a card: little icons on its art; tap one to read it
  const stsHtml = u => {
    if (!u || u.ko) return ''; const out = [], ch = (u.chargeNow || 0) + (u.chargeNext || 0);
    if (u.poison || u.poisonNew) out.push(['poison', '☠']); if (u.asleep) out.push(['sleep', '💤']); else if (u.skip || u.skipNext) out.push(['stun', '💫']); if (u.dodging) out.push(['dodge', '💨']); if (u.frozen != null || u.fzBy != null) out.push(['freeze', '❄']); if (ch > 0) out.push(['charge', '⚡' + (ch > 1 ? '×' + ch : '')]);
    return out.length ? `<div class="sts">${out.map(([k, t]) => `<span class="st st-${k}" data-st="${k}">${t}</span>`).join('')}</div>` : '';
  };
  const kwSpan = (k, html) => `<span class="kw kw-${k}" data-kw="${k}">${html}</span>`;
  // "3a <^ or >" -> ⚔3 ◀▲ or ▶   (a short, readable move)
  // the arrows, explicit: with an "or" you pick ONE of them (◀ or ▲ or ▶); without it the move reaches ALL of them (◀ and ▲ and ▶); "split" means you share the points out between them
  const GL = { '<': '◀', '>': '▶', '^': '▲', v: '▼' };
  const arrows = s => {                                       // shown exactly the way the engine reads it (Engine.parseSpec): "<^ or >" is one of three targets; "<<<<^ or ^>>>>" is one whole side or the other
    const t = s.trim(), sp = E.parseSpec(t), pre = sp.spread ? 'split ' : '', self = /v/.test(t.replace(/\bover\b/g, '')) && !/\^/.test(t) ? '▼' : '▲';
    if (/and\/or/.test(t)) return pre + (t.replace(/\bover\b/g, '').match(/<+|>+|\^|v/g) || []).map(g => GL[g[0]].repeat(g.length)).join(' and/or ');
    const show = o => { const l = Math.max(0, ...o.map(x => -x)), r = Math.max(0, ...o.map(x => x)), p = []; if (l) p.push('◀'.repeat(l)); if (o.indexOf(0) >= 0) p.push(self); if (r) p.push('▶'.repeat(r)); return p; };
    const opts = sp.opts.map(show);
    return pre + opts.map(p => p.join('')).join(' or ');          // glanceable: arrows side by side are all hit, "or" between the alternatives, no parentheses
  };
  const short = str => {
    if (!str) return '';
    return str.replace(/(\+?)(\d+)([abchdp])(\s+drain)?(\s+(?:over\s+)?[<>^v][<>^v ]*(?:(?:or|and\/or|and)\s*[<>^v][<>^v ]*)*)?/g, (m, plus, n, k, drain, sp) => {
      const arr = k === 'd' ? '' : (sp ? ' ' + arrows(sp) : '');
      const kn = { a: 'attack', p: 'pierce', b: 'block', c: 'counter', h: 'heal', d: 'recoil' }[k];
      return kwSpan(kn, `<span class="${KLS[k]}">${k === 'd' ? ARROWD : ''}${plus}${n} ${WORD[k]}</span>`) + (drain ? kwSpan('drain', '<small class="kwd"> drain</small>') : '') + `<small>${arr}</small>` + (sp && /\s$/.test(sp) ? ' ' : '');
    }).replace(/recoil\s*(\d+)/gi, (m, n) => kwSpan('recoil', `<span class="mD">${n} Recoil</span>`))
      .replace(/\bcharge\b(\s*<>)?/gi, (m, nb) => kwSpan('charge', `<span class="mK">⚡ Charge</span>`) + (nb ? '<small> ◀▶</small>' : ''))
      .replace(/\b(poison|stun|sleep|freeze)\b/gi, (m, w) => { w = w.toLowerCase(); return kwSpan(w, `<span class="mS mS-${w}">${{ poison: '☠', stun: '💫', sleep: '💤', freeze: '❄' }[w]} ${w[0].toUpperCase() + w.slice(1)}</span>`); })
      .replace(/\bdodge\b/gi, () => kwSpan('dodge', '<span class="mS mS-dodge">💨 Dodge</span>'))
      .replace(/\bpick (\d+)/g, '<small>any $1</small>')
      .replace(/,\s*/g, ' · ');
  };
  // an ability in plain words: "-1d" is "-1 damage", "2h" is "2 heal", the arrows become ◀ ▲ ▶
  const abText = t => esc(String(t)
    .replace(/^Immune to (.+)$/, (m, x) => 'Takes ' + D.rules.typeShield + ' less damage from ' + x + ' attacks')
    .replace(/When enemies enter this column, (\d+)d/g, 'When enemies enter this column: ➜ them $1 💥')
    .replace(/-(\d+)d from matchup/g, 'takes $1 less damage from the card across').replace(/-(\d+)d\b/g, '$1 counter')
    .replace(/(\d+)c\b/g, '$1 counter').replace(/max h\b/g, 'max health').replace(/\b(at|below) (\d+)h\b/g, '$1 $2 health')
    .replace(/(\d+)a\b/g, '$1 attack').replace(/(\d+)b\b/g, '$1 block').replace(/(\d+)h\b/g, '$1 heal').replace(/(\d+)d\b/g, '$1 💥')
    .replace(/[<>^]+/g, m => m.replace(/</g, '◀').replace(/>/g, '▶').replace(/\^/g, '▲')).replace(/\bv\b/g, '▼'));
  // health as pips: solid = health now; hatched = health lost since the round began (blocks can only win back up to where the round began); green = healed above it; empty = room up to max
  const hpPips = (cur, start, mx) => { let h = ''; for (let i = 1; i <= mx; i++) h += `<i class="${i <= Math.min(cur, start) ? 'k' : i <= cur ? 'g' : i <= start ? 'l' : ''}"></i>`; return `<div class="pips" title="${cur} now, ${start} at the start of the round, ${mx} at most">${h}</div>`; };
  const CH = 1.4;          // a card is this many card-widths tall
  const lvName = n => (D.rules.levelLabels || [])[n - 1] || n;
  const lvRange = loc => { const ls = Object.values(C).filter(c => c.loc === loc && !c.legend).map(c => c.level); if (!ls.length) return ''; const a = lvName(Math.min(...ls)), b = lvName(Math.max(...ls)); return a === b ? 'Level ' + a : 'Levels ' + a + '–' + b; };
  const stars = lv => '★'.repeat(lv) + '☆'.repeat(Math.max(0, 6 - lv));
  const sparkles = () => [[8, 12], [86, 16], [14, 76], [82, 70], [50, 40]].map(([x, y], i) => `<span class="star" style="left:${x}%;top:${y}%;font-size:${12 + (i % 3) * 4}px;animation-delay:calc(var(--td,0s) + ${i * 0.3}s)">✦</span>`).join('');

  // LAB: a move written with icons: a small picture for every keyword, arrows as glyphs, numbers stay numbers
  const IC = { a: ['⚔', 'a'], h: ['♥', 'h'], b: ['🛡', 'b'], c: ['↩', 'c'], p: ['🗡', 'p'] }, LGL = { '<': '◀', '>': '▶', '^': '▲', v: '▼' };
  const glyphs = sp => sp.trim().replace(/^over\s+/, '÷ ').split(/\s*(?:or|and\/or|and)\s*/).map(g => g.replace(/\s+/g, '').split('').map(ch => LGL[ch] || ch).join('')).join('<i class="orw">/</i>');
  // LAB (light icons): a number with a symbol for attack, heart for heal, shield for block; everything else stays in words; arrows as glyphs
  const iconMove = str => {
    if (/^Use the 6 move/i.test(str)) return 'Copies the 6 across';
    return String(str).replace(/(\+?)(\d+)([abchp])(\s+drain)?(\s+(?:over\s+)?[<>^v][<>^v ]*(?:(?:or|and\/or|and)\s*[<>^v][<>^v ]*)*)?/g, (m, plus, n, k, drain, sp) => {
      const sym = IC[k], word = { c: 'Counter', p: 'Pierce' }[k];
      return `<span class="gm gm-${k}">${plus ? '<small>+</small>' : ''}<b>${n}</b>${sym ? `<i class="ic">${sym[0]}</i>` : ` ${word}`}${drain ? ' <small>drain</small>' : ''}${sp ? `<span class="ag">${glyphs(sp)}</span>` : ''}</span>`;
    }).replace(/recoil\s*(\d+)/gi, (m, n) => `<span class="gm"><b>${n}</b> Recoil</span>`).replace(/\bcharge\b(\s*<>)?/gi, (m, nb) => `⚡ Charge${nb ? ' <span class="ag">◀▶</span>' : ''}`)
      .replace(/\bpoison\b/gi, '☠ Poison').replace(/\bstun\b/gi, '💫 Stun').replace(/\bsleep\b/gi, '💤 Sleep').replace(/\bfreeze\b/gi, '❄ Freeze').replace(/\bdodge\b/gi, '💨 Dodge')
      .replace(/\bpick (\d+)/g, ' <small>any $1</small>').replace(/,\s*/g, '<br>').replace(/(>|\s)or\s+(?=<span)/g, '$1<br><i class="orw">or</i> ');          // the main effect on the first line, riders (recoil, poison, a boost, the other half of an "or") on the second
  };
  // THE card: one design at every size, a standard portrait card. o: cw, face (the number lit), pf (a number on offer), sp (special in use), die (the die shown as a badge), dieAttr, heroDie, mark (a cover: out / loses a round), extra, pop, hp, ko, foe, sel, cls, attr
  function card(u, o) {
    o = o || {}; const grid = o.grid === undefined ? 'icon' : o.grid;          // the card is the 2x3 grid by default; null is the old six rows (nothing uses it now)
    const c = C[u.id], e = el(c.type), cw = o.cw || 180, mx = u.max || c.hp + (u.sh ? D.rules.shinyHp : 0), hp = o.hp != null ? o.hp : (u.hp != null ? u.hp : mx);
    const pct = Math.max(0, Math.min(100, hp / mx * 100)), lvl = pct <= 33 ? ' lo' : pct <= 66 ? ' mid' : '';
    const sp = E.parseSpecial(c.special);
    const DIE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    const gridRows = grid ? [5, 2, 4, 1, 3, 0].map(i => { const m = c.moves[i], me = m && c.movEls && c.movEls[i] ? el(c.movEls[i][0].toUpperCase() + c.movEls[i].slice(1)) : null; return `<div class="f${m ? '' : ' blank'}${me ? ' elm' : ''}${o.face === i + 1 && !o.sp ? ' hot' : ''}${o.pf === i + 1 && o.face !== i + 1 ? ' pick' : ''}${grid === 'icon' && m ? (/^\d+[abh]$/.test(m) ? ' sz1' : /^\d+[abhp]\s+[<>^v][<>^v ]*$/.test(m) ? ' sz2' : (m.split(',').length > 2 || /\+\d/.test(m) ? ' sz3' : '')) : ''}" data-p="mv" data-i="${i + 1}" ${me ? `style="--mc:${me.color};--mb:${me.bg}"` : ''}><span class="n">${i + 1}</span><span class="mt">${m ? (grid === 'icon' ? iconMove(m) : short(m)) : ''}</span>${me && m ? `<i class="eic" aria-hidden="true">${(D.elements[c.movEls[i][0].toUpperCase() + c.movEls[i].slice(1)] || {}).icon || ''}</i>` : ''}</div>`; }).join('') : '';
    const rows = grid ? gridRows : c.moves.map((m, i) => [m, i]).reverse().map(([m, i]) => { const me = m && c.movEls && c.movEls[i] ? el(c.movEls[i][0].toUpperCase() + c.movEls[i].slice(1)) : null; return `<div class="f${m ? '' : ' blank'}${me ? ' elm' : ''}" data-p="mv" data-i="${i + 1}" ${me ? `style="--mc:${me.color};--mb:${me.bg}"` : ''}${o.face === i + 1 && !o.sp ? ' hot' : ''}${o.pf === i + 1 && o.face !== i + 1 ? ' pick' : ''}"><span class="pip">${i + 1}</span><span class="mt">${m ? short(m) : '—'}</span>${me ? `<span class="me">${me.icon}</span>` : ''}</div>`; }).join('');
    return `<div class="card${grid ? ' grid gx-' + grid : ' rows'}${u.sh ? ' shiny' : ''}${o.foe ? ' foe' : ''}${o.ko ? ' ko' : ''}${o.sel ? ' sel' : ''}${o.die != null ? ' has-die' : ''}${o.cls ? ' ' + o.cls : ''}" style="--cw:${cw}px;--bg:${e.bg};--c:${e.color}" data-cid="${u.id}" data-csh="${u.sh ? 1 : 0}" ${o.attr || ''}>
      ${grid ? `<div class="wkt2"><div class="wt" data-p="el" style="background:${e.bg}">${e.icon} ${esc(c.type)}</div>${D.elements[c.weak] ? `<div class="ww" data-p="wk" style="background:${el(c.weak).color}">weak: ${el(c.weak).icon} ${esc(c.weak)} ×2</div>` : c.weak === 'Enemy Heals' ? `<div class="ww" data-p="wk" style="background:#d81b60">weak: ❤️ Enemy heals ×2</div>` : '<div class="ww"></div>'}</div>` : ''}${grid ? '' : D.elements[c.weak] ? `<div class="wkt" data-p="wk" style="--wc:${el(c.weak).color}">weak: ${el(c.weak).icon} ${esc(c.weak)} ×2</div>` : c.weak === 'Enemy Heals' ? `<div class="wkt" data-p="wk" style="--wc:#d81b60">weak: ❤️ Enemy heals ×2</div>` : ''}
      <div class="cbox">
        <div class="art"><img style="width:${artPct(u.id)}%" src="${art(u.id, u.sh)}" alt="${esc(c.name)}">${u.sh ? sparkles() : ''}${o.mark ? `<div class="mark">${o.mark}</div>` : ''}${o.sts || ''}${o.die != null ? `<div class="dbadge${o.heroDie ? ' hero' : ''}${o.land ? ' land' : ''}${o.dieCol ? ' colored' : ''}" ${o.dieAttr || ''}${o.dieCol ? ` style="background:${o.dieCol}"` : ''}>${o.die}${o.dieBonus ? '<small>+1</small>' : ''}</div>` : ''}</div>
        <div class="nm"${grid ? ` style="font-size:calc(var(--cw)*${c.name.length > 10 ? .095 : c.name.length > 8 ? .108 : .125})"` : ''}>${esc(c.name)}${u.sh ? ' ✨' : ''}</div>${o.recall ? `<div class="rcl${o.recall === 'sure' ? ' sure' : ''}" data-act="recall" data-uid="${u.uid}">${o.recall === 'sure' ? 'Return it? Tap again' : '↩ Return'}</div>` : ''}
        <div class="side"><div class="hprow"><div class="hpc${lvl}" data-p="hp">♥ <span class="hpn">${Math.max(0, hp)}</span><small>/${mx}</small></div>${o.chg ? `<span class="hpchg${o.chg.heal ? ' up' : ''}">${o.chg.heal ? '+' : '−'}${o.chg.n}${o.chg.weak ? ' <b>×2</b>' : ''}</span>` : ''}</div>${o.shield ? `<div class="shd">🛡 ${o.shield}</div>` : ''}${o.start != null && mx <= 14 ? hpPips(hp, o.start, mx) : ''}${grid ? '' : `<div class="tagl" data-p="el">${e.icon} ${esc(c.type)}</div>`}<div class="lv">Lv ${lvName(c.level)}</div></div>
      </div>
      <div class="ab${o.ab ? ' ' + o.ab.state + (o.ab.on ? ' on' : '') : ''}" data-p="ab"${grid && c.ability ? ` style="font-size:calc(var(--cw)*${c.ability.length > 80 ? .04 : c.ability.length > 60 ? .044 : .05}) !important"` : ''} ${o.ab && o.ab.state === 'ready' && o.ab.attr ? o.ab.attr : ''}>${c.ability ? abText(c.ability) : 'No ability'}${o.ab && o.ab.html ? o.ab.html : ''}</div>
      <div class="faces">${rows}</div>
      ${sp && D.rules.specials ? `<div class="sp${o.sp ? ' hot' : ''}"><i>${String(sp.face).repeat(sp.count).split('').join(' ')}</i><span>${short(c.special.replace(/^\d+:\s*/, ''))}</span></div>` : ''}
      ${o.extra || ''}
      ${o.pop ? `<div class="pop ${o.pop.cls || ''}">${o.pop.txt}</div>` : ''}
    </div>`;
  }

  // cards with a long ability or special: shrink the writing (never the rows) until every move fits
  function fitCards() {
    document.querySelectorAll('.card').forEach(c => {
      const fa = c.querySelector('.faces'); if (!fa || !fa.clientHeight) return;
      const bad = () => fa.getBoundingClientRect().bottom > c.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(c).borderBottomWidth) || 0) + 1 || fa.scrollHeight > fa.clientHeight + 1 || [...fa.children].some(f => f.scrollHeight > f.clientHeight + 1 || f.scrollWidth > f.clientWidth + 1);
      let k = 1; c.style.removeProperty('--k');
      while (bad() && k > .5) { k = Math.round((k - .05) * 100) / 100; c.style.setProperty('--k', k); }
    });
  }
  let fitQ = 0; new MutationObserver(() => { if (!fitQ) fitQ = requestAnimationFrame(() => { fitQ = 0; fitCards(); }); }).observe(document.body, { childList: true, subtree: true });
  const back = cw => `<div class="back" style="--cw:${cw}px">❓</div>`;
  const dieCol = t => { const e = t && D.elements[t[0].toUpperCase() + t.slice(1)]; return e ? e.color : null; };
  const dieHtml = (v, o) => `<div class="die${o && o.sel ? ' sel' : ''}${o && o.used ? ' used' : ''}${o && o.foe ? ' foe' : ''}${o && o.tumble ? ' tumble' : ''}${o && o.color ? ' colored' : ''}" ${o && o.attr || ''}${o && o.color ? ` style="background:${o.color}"` : ''}>${v}${o && o.badge ? `<small>${o.badge}</small>` : ''}</div>`;

  // ---------------------------------------------------------------- the places, drawn as little scenes (160 x 120)
  const tree = (x, y, s) => `<rect x="${x - 3 * s}" y="${y}" width="${6 * s}" height="${22 * s}" fill="#6d4c41"/><circle cx="${x}" cy="${y - 4 * s}" r="${20 * s}" fill="#2e7d32"/><circle cx="${x - 11 * s}" cy="${y + 4 * s}" r="${14 * s}" fill="#388e3c"/><circle cx="${x + 12 * s}" cy="${y + 2 * s}" r="${13 * s}" fill="#1b5e20"/>`;
  const spark = (x, y, r, f) => `<path d="M${x} ${y - r}L${x + r * .3} ${y - r * .3} ${x + r} ${y} ${x + r * .3} ${y + r * .3} ${x} ${y + r} ${x - r * .3} ${y + r * .3} ${x - r} ${y} ${x - r * .3} ${y - r * .3}Z" fill="${f || '#fff'}"/>`;
  const SCENE = {
    1: () => `<rect width="160" height="120" fill="#a5d6a7"/><circle cx="132" cy="22" r="13" fill="#fff59d" opacity=".9"/><rect y="80" width="160" height="40" fill="#43a047"/><path d="M70 120C74 104 90 98 86 84L98 84C104 100 96 108 112 120Z" fill="#c5e1a5"/>${tree(30, 62, 1)}${tree(92, 50, 1.2)}${tree(140, 68, .9)}${tree(58, 78, .7)}`,
    2: () => `<rect width="160" height="120" fill="#1a237e"/>${spark(20, 20, 4)}${spark(52, 12, 3)}${spark(96, 24, 3)}${spark(146, 56, 3)}<circle cx="124" cy="30" r="15" fill="#fff59d"/><circle cx="131" cy="26" r="13" fill="#1a237e"/><path d="M0 120V84l34-34 26 26 36-40 34 40 30-18v62Z" fill="#546e7a"/><path d="M84 50l12-14 12 14-8-3-4 6-4-6Z" fill="#eceff1"/><path d="M26 58l8-8 8 8-5-2-3 4-3-4Z" fill="#eceff1"/><path d="M52 120V104a16 16 0 0 1 32 0V120Z" fill="#0d1b2a"/>`,
    3: () => `<rect width="160" height="120" fill="#fff59d"/><rect y="92" width="160" height="28" fill="#9e9e9e"/><rect x="26" y="44" width="76" height="52" fill="#cfd8dc" stroke="#455a64" stroke-width="3"/><rect x="34" y="22" width="14" height="26" fill="#90a4ae" stroke="#455a64" stroke-width="3"/><rect x="78" y="26" width="14" height="22" fill="#90a4ae" stroke="#455a64" stroke-width="3"/><circle cx="42" cy="14" r="8" fill="#fff" opacity=".8"/><circle cx="52" cy="8" r="6" fill="#fff" opacity=".7"/>${[0, 1, 2].map(i => `<rect x="${36 + i * 22}" y="58" width="14" height="14" fill="#fff59d" stroke="#455a64" stroke-width="2"/>`).join('')}<rect x="54" y="76" width="20" height="20" fill="#455a64"/><path d="M128 14l-18 40h14l-10 42 34-50h-16l12-32Z" fill="#ffd600" stroke="#5d4037" stroke-width="3" stroke-linejoin="round"/>`,
    4: () => `<rect width="160" height="120" fill="#81d4fa"/><circle cx="130" cy="24" r="12" fill="#fff59d"/><rect y="74" width="160" height="46" fill="#0277bd"/><path d="M0 84q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#4fc3f7" stroke-width="3"/><path d="M24 70h112l-14 24H40Z" fill="#fff" stroke="#14110f" stroke-width="3" stroke-linejoin="round"/><path d="M30 80h100" stroke="#1565c0" stroke-width="5"/><rect x="52" y="48" width="56" height="22" fill="#eceff1" stroke="#14110f" stroke-width="3"/><rect x="68" y="26" width="16" height="24" fill="#e53935" stroke="#14110f" stroke-width="3"/><rect x="68" y="26" width="16" height="6" fill="#14110f"/>${[0, 1, 2, 3].map(i => `<circle cx="${60 + i * 14}" cy="59" r="3.5" fill="#29b6f6" stroke="#14110f" stroke-width="1.5"/>`).join('')}<circle cx="82" cy="14" r="7" fill="#fff" opacity=".8"/><circle cx="94" cy="8" r="5" fill="#fff" opacity=".7"/>`,
    5: () => `<rect width="160" height="120" fill="#4a148c"/>${spark(24, 22, 4)}${spark(140, 18, 3)}${spark(120, 60, 2)}<circle cx="34" cy="34" r="13" fill="#e1bee7"/><path d="M58 120V54l22-26 22 26v66Z" fill="#9575cd" stroke="#1a0033" stroke-width="3" stroke-linejoin="round"/><path d="M58 70h44M58 90h44" stroke="#1a0033" stroke-width="2"/><path d="M72 46a8 8 0 0 1 16 0v10H72Zm0 30a8 8 0 0 1 16 0v10H72Z" fill="#311b92"/><rect x="70" y="100" width="20" height="20" rx="10" fill="#1a0033"/><path d="M118 108c-6-8-4-26 10-26s16 18 10 26l-5-5-5 5-5-5Z" fill="#fff" opacity=".95"/><circle cx="123" cy="92" r="2.4" fill="#4a148c"/><circle cx="132" cy="92" r="2.4" fill="#4a148c"/>`,
    6: () => `<rect width="160" height="120" fill="#ffe082"/><circle cx="118" cy="38" r="20" fill="#ff9800"/><rect y="82" width="160" height="38" fill="#c8a45a"/><path d="M40 90V60M40 66q-14-6-18-14M40 62q10-8 20-8" stroke="#6d4c41" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="40" cy="48" rx="30" ry="9" fill="#558b2f"/><ellipse cx="36" cy="44" rx="20" ry="6" fill="#7cb342"/>${[0, 1, 2, 3].map(i => `<rect x="${86 + i * 18}" y="${72 - i % 2 * 3}" width="6" height="26" fill="#6d4c41"/>`).join('')}<path d="M86 82h60M86 92h60" stroke="#8d6e63" stroke-width="3"/><path d="M118 112q4-6 8 0" stroke="#8d6e63" stroke-width="2.5" fill="none"/>`,
    7: () => `<rect width="160" height="120" fill="#e1f5fe"/><rect y="62" width="160" height="58" fill="#4fc3f7"/><path d="M0 76q10-7 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#b3e5fc" stroke-width="3"/><path d="M14 96l16-22 18 22Z" fill="#fff" stroke="#81d4fa" stroke-width="2"/><path d="M70 108l22-34 24 34Z" fill="#fff" stroke="#81d4fa" stroke-width="2"/><path d="M104 68L88 30l-22 40Z" fill="#78909c" stroke="#455a64" stroke-width="3" stroke-linejoin="round"/><path d="M76 52l12-22 11 22-6-4-5 8-5-8Z" fill="#fff"/><path d="M120 84l14-18 14 18Z" fill="#e1f5fe" stroke="#81d4fa" stroke-width="2"/>${spark(30, 24, 4, '#81d4fa')}${spark(130, 30, 3, '#81d4fa')}`,
    8: () => `<rect width="160" height="120" fill="#ffab91"/><circle cx="26" cy="26" r="12" fill="#fff59d"/><rect y="88" width="160" height="32" fill="#1565c0"/><path d="M0 98q10-7 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#42a5f5" stroke-width="3"/><path d="M30 94l12-12h80l10 12Z" fill="#8d6e63"/><path d="M52 86l24-52h22l24 52Z" fill="#5d4037" stroke="#3e2723" stroke-width="3" stroke-linejoin="round"/><path d="M76 34h22l-3 8H79Z" fill="#ff5722"/><path d="M80 42l-4 14M92 42l5 16" stroke="#ff7043" stroke-width="3"/><circle cx="90" cy="22" r="9" fill="#b0bec5" opacity=".85"/><circle cx="102" cy="12" r="7" fill="#cfd8dc" opacity=".8"/><rect x="34" y="72" width="22" height="14" fill="#fff" stroke="#14110f" stroke-width="2"/><path d="M32 72l13-9 13 9Z" fill="#e53935"/>`,
    9: () => `<rect width="160" height="120" fill="#ffb74d"/><circle cx="80" cy="34" r="22" fill="#ffe0b2" opacity=".8"/><path d="M0 120V74l26-30 22 24 32-44 34 44 20-16 26 28v40Z" fill="#8d6e63"/><path d="M0 120V92l30-18 32 20 30-26 38 30v22Z" fill="#6d4c41"/><path d="M58 120V84h44v36Z" fill="#bcaaa4" stroke="#3e2723" stroke-width="3"/><path d="M66 120V92a14 14 0 0 1 28 0v28Z" fill="#3e2723"/><path d="M72 120l-8 0 12-16h8l12 16Z" fill="#d7ccc8"/><path d="M80 84V62" stroke="#3e2723" stroke-width="3"/><path d="M80 62l18 6-18 7Z" fill="#e53935"/>`,
  };
  // the gym leader, in Crystal art, standing in front of their gym
  const trainerImg = id => D.trainerArt && D.trainerArt[id] ? `<ellipse cx="80" cy="112" rx="34" ry="6" fill="#000" opacity=".28"/><image href="data:image/png;base64,${D.trainerArt[id]}" x="22" y="0" width="116" height="116" style="image-rendering:pixelated"/>` : '';
// little scenes behind the trainers: 160 x 160, the person stands in x 14-146, y 6-138
const trainerScenes = {
  B1: `<defs><linearGradient id="brk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0b2"/><stop offset="1" stop-color="#ffcc80"/></linearGradient></defs><rect width="160" height="160" fill="url(#brk)"/><circle cx="130" cy="26" r="12" fill="#fff8e1"/><path d="M0 30L30 18 60 34 90 12 124 30 160 16V110H0Z" fill="#a1887f"/><path d="M0 62L30 50 60 66 90 44 124 62 160 48V110H0Z" fill="#8d6e63"/><path d="M0 92L30 82 60 98 90 76 124 94 160 80V120H0Z" fill="#6d4c41"/><g stroke="#4e342e" stroke-width="2" opacity=".6"><path d="M0 40l28-10M0 72l28-10M96 24l28 12M96 56l28 12"/></g><path d="M64 120q-4-36 16-36t16 36Z" fill="#3e2723"/><path d="M12 124L24 96l14 28ZM124 124l12-30 14 30Z" fill="#bcaaa4" stroke="#5d4037" stroke-width="2"/><rect y="120" width="160" height="40" fill="#a1887f"/><g fill="#8d6e63" stroke="#5d4037" stroke-width="2"><path d="M6 146q4-14 18-12 12 2 10 12Z"/><path d="M120 150q6-16 22-12 12 4 8 12Z"/></g><g fill="#d7ccc8"><circle cx="46" cy="144" r="3"/><circle cx="100" cy="150" r="2.5"/></g>`,
  B2: `<rect width="160" height="160" fill="#81d4fa"/><circle cx="128" cy="26" r="14" fill="#fff59d"/><g fill="#fff"><ellipse cx="34" cy="26" rx="20" ry="7"/><ellipse cx="62" cy="36" rx="14" ry="5"/></g><rect y="86" width="160" height="40" fill="#0288d1"/><path d="M0 96q10-7 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0M0 110q10-7 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#e1f5fe" stroke-width="3"/><path d="M0 124q20-10 40-2t40 0 40-2 40 2V160H0Z" fill="#ffe0b2"/><path d="M0 138q20-8 40-2t40 0 40-2 40 2" fill="none" stroke="#ffcc80" stroke-width="3"/><path d="M142 120v-34" stroke="#6d4c41" stroke-width="4"/><path d="M142 88q-16-10-28-2M142 88q16-12 28-4M142 88q-8-16-20-18M142 88q10-16 22-16" fill="none" stroke="#2e7d32" stroke-width="5" stroke-linecap="round"/><g fill="#f48fb1"><path d="M22 146l4-9 4 9-9-5h10Z"/></g><ellipse cx="116" cy="148" rx="7" ry="4" fill="#fff" stroke="#f48fb1" stroke-width="2"/>`,
  B3: `<rect width="160" height="160" fill="#1a237e"/><rect width="160" height="160" fill="#283593"/><g fill="#ffeb3b" opacity=".18"><circle cx="80" cy="70" r="62"/><circle cx="80" cy="70" r="42"/></g><g fill="#37474f" stroke="#0d1450" stroke-width="3"><rect x="10" y="44" width="16" height="92"/><rect x="134" y="44" width="16" height="92"/></g><g fill="#546e7a" stroke="#0d1450" stroke-width="3"><circle cx="18" cy="38" r="14"/><circle cx="142" cy="38" r="14"/></g><g fill="#fff59d"><circle cx="18" cy="38" r="6"/><circle cx="142" cy="38" r="6"/></g><g stroke="#ffeb3b" stroke-width="3" fill="none" stroke-linejoin="round"><path d="M30 34l14 8-10 10 16 8-8 10"/><path d="M130 34l-14 8 10 10-16 8 8 10"/></g><path d="M88 0L58 56h22L62 104l44-62H84l18-42Z" fill="#fff176" stroke="#f9a825" stroke-width="3" stroke-linejoin="round"/><g fill="#455a64"><path d="M0 112h160v48H0Z"/></g><g fill="#ffd600"><path d="M0 120h22l-10 10H0ZM44 120h22l-10 10H34ZM88 120h22l-10 10H78ZM132 120h22l-10 10h-22Z" opacity=".9"/></g><path d="M0 112h160" stroke="#ffeb3b" stroke-width="3"/><g fill="#fff59d"><path d="M30 148l5-8 3 5 5-8"/></g><g stroke="#ffeb3b" stroke-width="2" fill="none"><path d="M30 148l5-8 3 5 5-8M112 152l5-8 3 5 5-8"/></g>`,
  B4: `<rect width="160" height="160" fill="#e8f5e9"/><circle cx="130" cy="22" r="12" fill="#fff9c4"/><rect y="34" width="160" height="50" rx="0" fill="#2e7d32"/><path d="M0 34q10-10 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="#2e7d32"/><g fill="#388e3c"><circle cx="14" cy="56" r="9"/><circle cx="40" cy="64" r="8"/><circle cx="120" cy="60" r="9"/><circle cx="148" cy="54" r="8"/></g><g fill="#f8bbd0"><circle cx="10" cy="48" r="3"/><circle cx="30" cy="70" r="3"/><circle cx="132" cy="48" r="3"/><circle cx="150" cy="70" r="3"/></g><rect x="62" y="40" width="36" height="46" rx="18" fill="none" stroke="#fff" stroke-width="4"/><path d="M62 86V58M98 86V58" stroke="#fff" stroke-width="4"/><g fill="#f06292"><circle cx="64" cy="52" r="4"/><circle cx="96" cy="52" r="4"/><circle cx="70" cy="44" r="4"/><circle cx="90" cy="44" r="4"/></g><rect y="84" width="160" height="76" fill="#81c784"/><path d="M60 160L72 90h16l12 70Z" fill="#d7ccc8" opacity=".9"/><g><path d="M0 128h56M104 128h56" stroke="#5d4037" stroke-width="6"/><path d="M0 146h50M110 146h50" stroke="#5d4037" stroke-width="6"/></g><g fill="#f06292"><circle cx="8" cy="122" r="5"/><circle cx="24" cy="122" r="5"/><circle cx="40" cy="122" r="5"/><circle cx="120" cy="122" r="5"/><circle cx="136" cy="122" r="5"/><circle cx="152" cy="122" r="5"/></g><g fill="#ffd54f"><circle cx="16" cy="140" r="5"/><circle cx="32" cy="140" r="5"/><circle cx="128" cy="140" r="5"/><circle cx="144" cy="140" r="5"/></g><g fill="#ba68c8"><circle cx="8" cy="154" r="5"/><circle cx="24" cy="154" r="5"/><circle cx="136" cy="154" r="5"/><circle cx="152" cy="154" r="5"/></g><g stroke="#2e7d32" stroke-width="3"><path d="M8 127v-5M24 127v-5M40 127v-5M120 127v-5M136 127v-5M152 127v-5"/></g><g fill="#ff8a65"><circle cx="8" cy="100" r="6"/><circle cx="152" cy="102" r="6"/></g><path d="M8 106v20M152 108v20" stroke="#2e7d32" stroke-width="3"/>`,
  B5: `<rect width="160" height="160" fill="#311b92"/><circle cx="124" cy="30" r="14" fill="#d1c4e9"/><g fill="#4527a0"><rect x="0" y="62" width="30" height="98"/><rect x="130" y="62" width="30" height="98"/></g><g stroke="#7e57c2" stroke-width="2"><path d="M0 80h30M0 100h30M130 80h30M130 100h30M15 62v98M145 62v98"/></g><rect y="132" width="160" height="28" fill="#1b0f4d"/><g fill="#ce93d8" opacity=".75"><circle cx="40" cy="120" r="8"/><circle cx="52" cy="104" r="5"/><circle cx="112" cy="116" r="7"/><circle cx="100" cy="96" r="4"/></g><g fill="#b2ff59" opacity=".55"><circle cx="44" cy="52" r="3"/><circle cx="108" cy="64" r="2.5"/></g><path d="M64 24l5 11 11 5-11 5-5 11-5-11-11-5 11-5Z" fill="#e1bee7"/>`,
  B6: `<rect width="160" height="160" fill="#4a148c"/><g fill="#e1bee7" opacity=".9"><circle cx="24" cy="26" r="2"/><circle cx="136" cy="20" r="2.5"/><circle cx="118" cy="62" r="1.5"/><circle cx="40" cy="70" r="1.5"/></g><g fill="#311b92"><rect x="8" y="64" width="26" height="96"/><rect x="40" y="86" width="22" height="74"/><rect x="108" y="56" width="22" height="104"/><rect x="134" y="82" width="22" height="78"/></g><g fill="#ffeb3b" opacity=".8"><rect x="14" y="76" width="4" height="4"/><rect x="22" y="92" width="4" height="4"/><rect x="114" y="70" width="4" height="4"/><rect x="140" y="96" width="4" height="4"/></g>`,
  B7: `<rect width="160" height="160" fill="#d84315"/><rect width="160" height="80" fill="#ff7043"/><circle cx="22" cy="30" r="12" fill="#ffe082"/><path d="M0 160V104L30 90 52 56H108L130 90 160 104V160Z" fill="#3e2723"/><path d="M0 160V122L36 104 60 66H100L124 104 160 122V160Z" fill="#5d4037"/><path d="M52 56q28 12 56 0l-6-10H58Z" fill="#ffb300"/><path d="M60 54q20 8 40 0" fill="none" stroke="#fff176" stroke-width="3"/><path d="M62 58q-8 26-22 52M98 58q8 26 22 52M80 60v30" fill="none" stroke="#ff5722" stroke-width="6" stroke-linecap="round"/><path d="M62 58q-8 26-22 52M98 58q8 26 22 52" fill="none" stroke="#ffeb3b" stroke-width="2" stroke-linecap="round"/><g fill="#8d6e63" stroke="#4e342e" stroke-width="2"><circle cx="70" cy="36" r="9"/><circle cx="86" cy="24" r="11"/><circle cx="104" cy="14" r="12"/></g><g fill="#ffeb3b"><circle cx="40" cy="60" r="2.5"/><circle cx="126" cy="64" r="2.5"/><circle cx="30" cy="84" r="2"/><circle cx="138" cy="44" r="2"/></g><rect y="136" width="160" height="24" fill="#bf360c"/><path d="M0 142q20-6 40 0t40 0 40 0 40 0" fill="none" stroke="#ffb300" stroke-width="4"/>`,
  B8: `<rect width="160" height="160" fill="#6d4c41"/><g stroke="#5d4037" stroke-width="2"><path d="M0 30h160M0 62h160M0 94h160"/></g><rect x="46" y="14" width="68" height="64" fill="#ffcc80" stroke="#3e2723" stroke-width="4"/><path d="M80 14v64M46 46h68" stroke="#3e2723" stroke-width="3"/><g fill="#ffe0b2" opacity=".85"><path d="M52 70V54h10v16Z"/><path d="M64 70V44h10v26Z"/><path d="M96 70V50h10v20Z"/></g><rect x="4" y="12" width="34" height="86" fill="#3e2723"/><g stroke="#6d4c41" stroke-width="3"><path d="M4 36h34M4 60h34M4 84h34"/></g><g fill="#c62828"><rect x="8" y="22" width="5" height="12"/><rect x="16" y="24" width="5" height="10"/><rect x="10" y="46" width="6" height="12"/></g><g fill="#1565c0"><rect x="22" y="48" width="5" height="10"/><rect x="26" y="70" width="5" height="12"/></g><rect x="124" y="26" width="30" height="40" fill="#ffd54f" stroke="#3e2723" stroke-width="3"/><rect x="130" y="32" width="18" height="28" fill="#8d6e63"/><rect y="120" width="160" height="40" fill="#3e2723"/><rect y="116" width="160" height="8" fill="#5d4037"/><path d="M128 116v-14q0-8 10-8h6l-4 14Z" fill="#2e7d32"/><rect x="132" y="112" width="12" height="4" fill="#ffd54f"/>`,
  E1: `<rect width="160" height="160" fill="#b2ebf2"/><path d="M0 0H160V20L148 50 136 18 124 54 110 20 96 48 82 16 68 52 54 18 40 56 26 20 12 50 0 24Z" fill="#e0f7fa" stroke="#4dd0e1" stroke-width="2"/><rect y="120" width="160" height="40" fill="#e1f5fe"/><path d="M0 128q40-8 80 0t80-4" fill="none" stroke="#81d4fa" stroke-width="3"/><g fill="#fff"><path d="M24 150l8-16 8 16Z"/><path d="M122 154l10-20 10 20Z"/></g><g fill="#fff" opacity=".9"><circle cx="20" cy="70" r="3"/><circle cx="140" cy="84" r="3"/><circle cx="34" cy="104" r="2"/><circle cx="128" cy="62" r="2"/><circle cx="148" cy="108" r="2"/></g>`,
  E2: `<rect width="160" height="160" fill="#ff7043"/><rect width="160" height="70" fill="#ffab40"/><circle cx="118" cy="40" r="22" fill="#fff3e0" opacity=".85"/><path d="M0 100L18 56 36 78 50 40 70 82 90 60 112 86 132 52 160 90V160H0Z" fill="#8d6e63"/><path d="M0 100L18 56 36 78 50 40" fill="none" stroke="#5d4037" stroke-width="3"/><rect y="128" width="160" height="32" fill="#6d4c41"/><path d="M14 136C10 112 30 104 60 104H100C132 104 150 114 146 136Z" fill="#78909c" stroke="#37474f" stroke-width="3"/><path d="M30 122q12-10 30-8M104 112q16 0 28 10" fill="none" stroke="#b0bec5" stroke-width="3"/><path d="M60 106h40" stroke="#b0bec5" stroke-width="3"/><g fill="#546e7a"><circle cx="30" cy="148" r="8"/><circle cx="132" cy="150" r="10"/></g>`,
  E3: `<defs><linearGradient id="agt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0716"/><stop offset="1" stop-color="#2d1b4e"/></linearGradient></defs><rect width="160" height="160" fill="url(#agt)"/><g fill="#fff" opacity=".7"><circle cx="16" cy="14" r="1.5"/><circle cx="58" cy="26" r="1.2"/><circle cx="96" cy="10" r="1.5"/><circle cx="30" cy="48" r="1.2"/></g><circle cx="126" cy="36" r="22" fill="#fff9c4"/><g fill="#f0e68c" opacity=".6"><circle cx="118" cy="30" r="4"/><circle cx="132" cy="44" r="5"/><circle cx="124" cy="24" r="2.5"/></g><path d="M0 110q40-14 80-4t80-8V160H0Z" fill="#1a1230"/><path d="M14 126C16 100 6 86 22 70M18 100q-10-8-12-18M18 92q10-4 16-14M146 126c-2-22 8-34-6-50M142 98q10-6 12-16" fill="none" stroke="#0b0716" stroke-width="4" stroke-linecap="round"/><rect y="128" width="160" height="32" fill="#241a3a"/><g fill="#6a5a8f" stroke="#0b0716" stroke-width="2"><path d="M30 134V108q9-14 18 0v26Z"/><path d="M112 134V112q9-14 18 0v22Z"/><path d="M4 140v-14h13v14Z"/><path d="M142 142v-18h13v18Z"/><path d="M66 140V126h14v14Z" opacity=".8"/></g><g stroke="#0b0716" stroke-width="2"><path d="M39 112v12M35 117h8M121 116v10M117 121h8"/></g><g fill="#ce93d8" opacity=".3"><ellipse cx="34" cy="136" rx="40" ry="7"/><ellipse cx="124" cy="146" rx="44" ry="7"/><ellipse cx="80" cy="152" rx="50" ry="6"/></g><g fill="#b2ff59" opacity=".75"><path d="M10 64q6-14 12 0q-2 9-6 13q-4-4-6-13Z"/><path d="M134 90q6-14 12 0q-2 9-6 13q-4-4-6-13Z"/></g>`,
  E4: `<defs><linearGradient id="lnc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0b4d"/><stop offset=".7" stop-color="#3f2c9e"/><stop offset="1" stop-color="#5c6bc0"/></linearGradient></defs><rect width="160" height="160" fill="url(#lnc)"/><g fill="#fff" opacity=".9"><circle cx="14" cy="14" r="1.5"/><circle cx="104" cy="8" r="2"/><circle cx="146" cy="40" r="1.5"/><circle cx="60" cy="6" r="1.5"/></g><circle cx="80" cy="62" r="28" fill="#e1bee7" opacity=".55"/><path d="M-6 120L14 18 34 52 54 6 74 46 90 12 110 50 128 8 148 48 166 20V120Z" fill="#7986cb"/><path d="M-6 120L14 18 24 60 -6 72Z" fill="#5c6bc0"/><path d="M54 6l-12 26 12-6 8 10 8-12 4 18Z" fill="#fff"/><path d="M128 8l-12 28 10-5 8 9 8-10 8 12Z" fill="#fff"/><path d="M14 18l-8 18 8-4 6 8Z" fill="#fff"/><path d="M90 12l-8 16 8-4 6 8Z" fill="#fff"/><path d="M0 136L34 108 64 128 100 102 132 126 160 108V160H0Z" fill="#303f9f"/><rect y="144" width="160" height="16" fill="#1a237e"/><g fill="#0d1450"><path d="M30 12q10-10 22 0-10-2-11 6-4-6-11-6Z"/><path d="M30 12l-8-3M52 12l8-6" stroke="#0d1450" stroke-width="2.5"/></g>`,
  F1: `<rect width="160" height="160" fill="#0d1b4c"/><g fill="#ffd54f" opacity=".5"><path d="M80 70L-10 0H40ZM80 70L60-10H100ZM80 70L120 0H170ZM80 70L170 40V80ZM80 70L-10 40V80Z"/></g><circle cx="80" cy="70" r="42" fill="#fff59d" opacity=".4"/><circle cx="80" cy="70" r="22" fill="#fff9c4" opacity=".6"/><path d="M0 104L30 76 52 92 80 64 108 92 130 76 160 104V160H0Z" fill="#1a2a6c"/><g fill="#eceff1" stroke="#90a4ae" stroke-width="2"><rect x="4" y="38" width="24" height="98"/><rect x="132" y="38" width="24" height="98"/></g><g fill="#cfd8dc" stroke="#90a4ae" stroke-width="2"><rect x="0" y="30" width="32" height="12"/><rect x="128" y="30" width="32" height="12"/><rect x="0" y="130" width="32" height="10"/><rect x="128" y="130" width="32" height="10"/></g><g fill="#c62828"><path d="M8 44h16v44l-8-8-8 8Z"/><path d="M136 44h16v44l-8-8-8 8Z"/></g><g fill="#ffd54f"><circle cx="16" cy="58" r="4"/><circle cx="144" cy="58" r="4"/></g><rect y="140" width="160" height="20" fill="#263238"/><path d="M48 160l14-22h36l14 22Z" fill="#c62828"/><path d="M62 138h36" stroke="#ffd54f" stroke-width="3"/>`,
  F2: `<defs><linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a237e"/><stop offset=".55" stop-color="#7e57c2"/><stop offset="1" stop-color="#ffab91"/></linearGradient></defs><rect width="160" height="160" fill="url(#red)"/><g fill="#fff" opacity=".9"><circle cx="20" cy="16" r="1.5"/><circle cx="66" cy="8" r="2"/><circle cx="120" cy="14" r="1.5"/></g><circle cx="80" cy="96" r="34" fill="#fff3e0" opacity=".85"/><path d="M-6 128L30 70 50 90 80 22 112 86 130 66 166 128V160H-6Z" fill="#cfd8dc"/><path d="M80 22l-16 34 10-6 6 10 8-10 10 8Z" fill="#fff"/><path d="M80 22L112 86 80 128Z" fill="#90a4ae" opacity=".55"/><path d="M30 70l-10 22 8-4 6 8 4-8Z" fill="#fff"/><rect y="124" width="160" height="36" fill="#fafafa"/><g fill="#b0bec5"><path d="M10 148q8-12 18-4 6 4 4 8Z"/><path d="M126 152q8-12 20-6 8 4 4 10Z"/></g><g fill="#fff"><circle cx="28" cy="50" r="2"/><circle cx="140" cy="44" r="2"/><circle cx="12" cy="94" r="2"/><circle cx="150" cy="100" r="2"/></g>`
};

// drawn in FRONT of the trainer (he stands behind it)
const trainerFg = {
  B8: `<g><rect x="0" y="108" width="160" height="52" fill="#4e342e"/><rect x="0" y="108" width="160" height="10" fill="#8d6e63" stroke="#251713" stroke-width="2"/><rect x="14" y="122" width="48" height="38" fill="#3e2723" stroke="#251713" stroke-width="2"/><rect x="98" y="122" width="48" height="38" fill="#3e2723" stroke="#251713" stroke-width="2"/><circle cx="38" cy="136" r="3" fill="#ffd54f"/><circle cx="122" cy="136" r="3" fill="#ffd54f"/><rect x="64" y="124" width="32" height="12" rx="2" fill="#ffd54f" stroke="#251713" stroke-width="2"/><path d="M132 108v-12q0-8 10-8h6l-4 14Z" fill="#2e7d32"/><rect x="136" y="104" width="12" height="4" fill="#ffd54f"/><path d="M14 108q4-14 18-14 8 0 10 6l8-4v12Z" fill="#fff3e0" stroke="#8d6e63" stroke-width="2"/><path d="M20 98l-2-8 6 4M34 96l2-8 4 6" fill="#fff3e0" stroke="#8d6e63" stroke-width="2"/></g>`
};

  // a trainer standing in front of a little scene of their own (160 x 160; the sprite is the original game art)
  const trainerScene = id => D.trainerArt && D.trainerArt[id] && trainerScenes[id] ? `${trainerScenes[id]}<ellipse cx="80" cy="130" rx="32" ry="6" fill="#000" opacity=".3"/><image href="data:image/png;base64,${D.trainerArt[id]}" x="14" y="6" width="132" height="132" style="image-rendering:pixelated"/>${trainerFg[id] || ''}` : '';
  function gymScene(n) {
    if (trainerScene(n.id)) return `<svg x="0" y="-12" width="160" height="160" viewBox="0 0 160 160">${trainerScene(n.id)}</svg>`;
    const col = n.color || '#78909c';
    return `<defs><linearGradient id="gs${n.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs>
      <rect width="160" height="120" fill="${col}"/><rect width="160" height="120" fill="url(#gs${n.id})"/><rect y="100" width="160" height="20" fill="#455a64"/>
      <g opacity=".85"><path d="M26 50L80 22l54 28Z" fill="#14110f" fill-opacity=".55" stroke="#14110f" stroke-width="3" stroke-linejoin="round"/><rect x="34" y="50" width="92" height="50" fill="#fff" fill-opacity=".35" stroke="#14110f" stroke-width="3"/></g>
      ${trainerImg(n.id)}`;
  }
  const finaleScene = () => `<rect width="160" height="120" fill="#4527a0"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M80 62L${(80 + 90 * Math.cos(a - .1)).toFixed(0)} ${(62 + 90 * Math.sin(a - .1)).toFixed(0)} ${(80 + 90 * Math.cos(a + .1)).toFixed(0)} ${(62 + 90 * Math.sin(a + .1)).toFixed(0)}Z" fill="#7e57c2" opacity=".6"/>`; }).join('')}<text x="80" y="82" text-anchor="middle" font-size="66">🏆</text>`;
  const gameEnd = nd => !!nd.final;          // the game is won when the secret last opponent (Blue or Red) is beaten
  const sceneOf = n => n.kind === 'loc' ? SCENE[n.loc]() : n.finale ? finaleScene() + trainerImg(n.id) : gymScene(n);

  // ---------------------------------------------------------------- a location is a deck of cards: this is its back
  const DECKC = { green: ['#0c4a26', '#2f9d55', '#c4f3cf'], brown: ['#46291a', '#a9693a', '#f4d9b4'], yellow: ['#6e4f00', '#eeb11a', '#fff2ae'], blue: ['#0a2c66', '#2d7de0', '#c6e4ff'], purple: ['#38106b', '#8a4fd0', '#e6d2ff'], red: ['#650d0d', '#df452d', '#ffd0c0'] };
  const backFrame = (k, nm, scene, [dk, md, lt]) => {
    const gold = '#ffd96a';
    const dia = [[24, 26], [176, 26], [24, 254], [176, 254]].map(([x, y]) => `<path d="M${x} ${y - 9}L${x + 7} ${y} ${x} ${y + 9} ${x - 7} ${y}Z" fill="${gold}" stroke="#6b4a00" stroke-width="1.5"/>`).join('');
    const tl = Math.min(122, nm.length * 9.4);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280" preserveAspectRatio="none" role="img" aria-label="${esc(nm)}"><defs>
      <linearGradient id="${k}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${md}"/><stop offset="1" stop-color="${dk}"/></linearGradient>
      <pattern id="${k}p" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 9H18M9 0V18" stroke="${lt}" stroke-opacity=".16" stroke-width="1.2"/><circle cx="9" cy="9" r="1.7" fill="${lt}" fill-opacity=".34"/></pattern>
      <clipPath id="${k}c"><path d="M30 192V96a70 70 0 0 1 140 0V192Z"/></clipPath><clipPath id="${k}r"><rect x="2" y="2" width="196" height="276" rx="16"/></clipPath>
      <radialGradient id="${k}v" cx=".5" cy=".4" r=".7"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>
      <rect x="2" y="2" width="196" height="276" rx="16" fill="#14110f"/>
      <rect x="6" y="6" width="188" height="268" rx="13" fill="url(#${k}g)"/><rect x="6" y="6" width="188" height="268" rx="13" fill="url(#${k}p)"/>
      <rect x="6" y="6" width="188" height="268" rx="13" fill="none" stroke="${gold}" stroke-width="3"/><rect x="14" y="14" width="172" height="252" rx="9" fill="none" stroke="${gold}" stroke-opacity=".85" stroke-width="1.5"/>
      ${dia}
      <path d="M25 196V96a75 75 0 0 1 150 0V196Z" fill="#14110f"/><path d="M30 192V96a70 70 0 0 1 140 0V192Z" fill="${lt}"/>
      <g clip-path="url(#${k}c)"><svg x="30" y="26" width="140" height="166" viewBox="12 0 136 120" preserveAspectRatio="xMidYMid slice">${scene}</svg><rect x="30" y="26" width="140" height="166" fill="url(#${k}v)"/></g>
      <path d="M30 192V96a70 70 0 0 1 140 0V192Z" fill="none" stroke="${gold}" stroke-width="3"/>
      <path d="M18 208h164l-10 16 10 16H18l10-16Z" fill="#14110f"/><path d="M22 210h156l-9 14 9 14H22l9-14Z" fill="${dk}" stroke="${gold}" stroke-width="2.5"/>
      <text x="100" y="230" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="900" font-size="15" fill="#fff6d6" textLength="${tl}" lengthAdjust="spacingAndGlyphs">${esc(nm)}</text>
      <g fill="${gold}" stroke="#6b4a00" stroke-width="1">${[80, 100, 120].map((x, i) => `<path d="M${x} ${i === 1 ? 247 : 250}l2.4 5 5.6.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4 5.6-.8z"/>`).join('')}</g>
      <path d="M-30 0L90 0 -10 280-130 280Z" transform="translate(50 0)" fill="#fff" fill-opacity=".09" clip-path="url(#${k}r)"/></svg>`;
  };
  // the back of a starter card: Professor Oak on a lab-green back
  const oakBack = () => backFrame('dbOak', 'Starter', `<rect width="160" height="120" fill="#d9efe2"/><rect y="96" width="160" height="24" fill="#9ccfb0"/>${trainerImg('OAK')}`, DECKC.green);
  const deckBack = loc => { const L = D.locations.find(x => x.id === loc); return backFrame('db' + loc, L.name, SCENE[loc](), DECKC[L.color] || DECKC.blue); };
  const mixHex = (h, t, k) => { const a = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), b = [1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16)); return '#' + a.map((x, i) => Math.round(x + (b[i] - x) * k).toString(16).padStart(2, '0')).join(''); };
  // the back of a legendary: a gold-and-violet burst with a crowned star, and the word LEGENDARY
  const legendBack = pw => deckPile(null, { pw, count: 1, nobadge: true, dk: '#2a1160', svg: backFrame('gbLeg', 'LEGENDARY', `<rect width="160" height="120" fill="#1b0b4a"/><g opacity=".55">${Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7; return `<path d="M80 60L${(80 + 120 * Math.cos(a - .12)).toFixed(0)} ${(60 + 120 * Math.sin(a - .12)).toFixed(0)} ${(80 + 120 * Math.cos(a + .12)).toFixed(0)} ${(60 + 120 * Math.sin(a + .12)).toFixed(0)}Z" fill="#ffd96a"/>`; }).join('')}</g><circle cx="80" cy="60" r="34" fill="#7e57c2" stroke="#ffd96a" stroke-width="5"/><path d="M80 30l8 20 22 2-17 14 6 22-19-12-19 12 6-22-17-14 22-2z" fill="#fff6a8" stroke="#8a6a00" stroke-width="3" stroke-linejoin="round"/><path d="M52 36l8-14 10 12 10-16 10 16 10-12 8 14" fill="none" stroke="#ffd96a" stroke-width="4" stroke-linejoin="round"/>`, ['#2a1160', '#8a4fd0', '#ffe9a0']) });
  const gymPal = n => { const c = n.color || '#78909c'; return [mixHex(c, '#000000', .55), c, mixHex(c, '#ffffff', .78)]; };
  const gymBack = n => backFrame('gb' + n.id, n.name, gymScene(n), gymPal(n));
  const uriOf = svg => 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg).replace(/"/g, '%22') + '")';
  const deckUri = loc => 'url("data:image/svg+xml;utf8,' + encodeURIComponent(deckBack(loc)).replace(/"/g, '%22') + '")';
  // the deck as a pile: a few cards stacked under the top one, and how many are left
  const deckPile = (loc, o) => {
    o = o || {}; const n = o.count, layers = n == null ? 3 : Math.max(0, Math.min(3, n - 1)), L = loc != null ? D.locations.find(x => x.id === loc) : null, dk = o.dk || (L ? (DECKC[L.color] || DECKC.blue)[0] : '#222');
    return `<div class="pile${o.cls ? ' ' + o.cls : ''}" style="--pw:${o.pw}px">${[3, 2, 1].filter(i => i <= layers).map(i => `<i class="pl${i}" style="background:${dk}"></i>`).join('')}<div class="ptop">${o.svg || deckBack(loc)}</div>${n != null && !o.nobadge ? `<span class="pcount">${n}</span>` : ''}</div>`;
  };


  // you picked a place: everything else on the map is swept away, and the one you chose rises
  function sweepAway(el, go) {
    const pr = el.getBoundingClientRect(), pcx = pr.left + pr.width / 2, pcy = pr.top + pr.height / 2; ui.sweeping = true; ui.pileFrom = el.classList.contains('deck') ? pr : null;
    if (!el.animate) { go(); return; }
    document.querySelectorAll('.place').forEach(t => {
      if (t === el) return; const r = t.getBoundingClientRect(), dx = r.left + r.width / 2 - pcx, dy = r.top + r.height / 2 - pcy, d = Math.hypot(dx, dy) || 1, k = 1500 / d;
      t.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * k * .5}px,${dy * k * .5}px) rotate(${dx >= 0 ? 24 : -24}deg) scale(.55)`, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.55,0,.9,.55)', fill: 'forwards' });
    });
    document.querySelectorAll('.mapsvg,.top > *,.mypile').forEach(t => t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }));
    el.animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.12)' }], { duration: 320, easing: 'ease-out', fill: 'forwards' });
    setTimeout(go, 600);
  }

  // arriving on the map: the piles are dealt out from the left, quickly, one stage after another
  function mapIntro() {
    const tiles = [...document.querySelectorAll('.mapin .place')]; if (!tiles.length || !tiles[0].animate) return;
    const xs = tiles.map(t => parseFloat(t.style.left) || 0), lo = Math.min(...xs), hi = Math.max(...xs, lo + 1), span = 1500;
    tiles.forEach((t, i) => t.animate([{ transform: 'translate(-90px,-26px) rotate(-16deg) scale(.45)', opacity: 0 }, { transform: 'translate(0,4px) rotate(2deg) scale(1.04)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 850, delay: 150 + (xs[i] - lo) / (hi - lo) * span + (parseFloat(t.style.top) || 0) % 120, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }));
    const sv = document.querySelector('.mapsvg'); if (sv) sv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: span, fill: 'backwards' });
    const mp = document.querySelector('.mypile'); if (mp) mp.animate([{ transform: 'translate(40px,-30px) scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 800, delay: 40, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
  }
  // leaving the menu: the map grows from its small place under the title to fill the screen, and what you have done lights up
  function mapZoomIn() {
    const mw = document.querySelector('.mapwrap'); if (mw && mw.animate) mw.animate([{ transform: 'scale(.8)', transformOrigin: '50% 100%' }, { transform: 'none', transformOrigin: '50% 100%' }], { duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)' });
    const top = document.querySelector('.top'); if (top && top.animate) top.animate([{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 250, fill: 'backwards' });
    [...document.querySelectorAll('.mapin .place.done')].forEach((t, i) => t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18) rotate(-3deg)', offset: .4 }, { transform: 'none' }], { duration: 650, delay: 500 + i * 140, easing: 'ease-out' }));
    [...document.querySelectorAll('.mapsvg path[stroke="#ffd23f"]')].forEach((p, i) => { if (p.getTotalLength) { const L = p.getTotalLength(); p.animate([{ strokeDasharray: L + ' ' + L, strokeDashoffset: L }, { strokeDasharray: L + ' ' + L, strokeDashoffset: 0 }], { duration: 700, delay: 450 + i * 120, fill: 'backwards', easing: 'ease-out' }); } });
  }
  // a card is drawn from the pile: it flies from the pile to its place, turning face up on the way
  function drawFly(uid) {
    const c = document.querySelector('.board .card[data-uid="' + uid + '"]'), pl = document.querySelector('.pilebay .pile'); if (!c || !pl || !c.animate) return;
    const cr = c.getBoundingClientRect(), pr = pl.getBoundingClientRect(), dx = pr.left + pr.width / 2 - (cr.left + cr.width / 2), dy = pr.top + pr.height / 2 - (cr.top + cr.height / 2), s = pr.width / cr.width;
    const dur = 2400; ui.flyUntil = Date.now() + dur; c.style.zIndex = 40;          // 0-.2 the card slides to its spot face down; .2-.6 it waits a second; .6-.9 it turns over (up, edge-on, down again); then settles
    const T = (x, y, sc, rot, ry) => `perspective(1000px) translate(${x}px,${y}px) scale(${sc}) rotate(${rot}deg) rotateY(${ry}deg)`;          // the same list of functions in every step, so the browser turns it smoothly instead of blending matrices
    c.animate([{ transform: T(dx, dy, s, -8, 0), offset: 0, easing: 'ease-out' }, { transform: T(0, 0, 1.03, 0, 0), offset: .2 }, { transform: T(0, 0, 1.03, 0, 0), offset: .6, easing: 'ease-in' }, { transform: T(0, 0, 1.2, 0, 90), offset: .75 }, { transform: T(0, 0, 1.2, 0, 0), offset: .9, easing: 'ease-out' }, { transform: T(0, 0, 1, 0, 0), offset: 1 }], { duration: dur }).onfinish = () => { c.style.zIndex = ''; };
    const bk = document.createElement('div'); bk.className = 'dbackov'; const nd0 = E.node(G.battle.node); bk.style.backgroundImage = nd0.kind === 'loc' ? deckUri(nd0.loc) : uriOf(gymBack(nd0)); c.appendChild(bk);
    bk.animate([{ opacity: 1 }, { opacity: 1, offset: .749 }, { opacity: 0, offset: .75 }, { opacity: 0 }], { duration: dur, fill: 'forwards' }).onfinish = () => bk.remove(); setTimeout(() => bk.remove(), dur + 200);
    pl.animate([{ transform: 'none' }, { transform: 'translate(-3px,-5px) rotate(-2deg)', offset: .1 }, { transform: 'none' }], { duration: 500 });
  }

  // ---------------------------------------------------------------- the game loop
  function toast(t) { ui.toast = t; render(); setTimeout(() => { if (ui.toast === t) { ui.toast = ''; const x = document.querySelector('.toast'); if (x) x.remove(); } }, 2400); }
  function act(a) {
    if (a.t === 'place') ui.noAuto = false; if (a.t === 'pickup') ui.noAuto = true;
    const r = HOST.act(a); if (!r.ok) { toast(r.error); return false; }
    recordResult(); save(); showEntered(); drive(); return true;
  }
  // damage from an ability when a card enters a column (Charmander's line) shows on the card straight away
  function showEntered() {
    const b = G.battle; if (!b || !b.entered || !b.entered.length) return; const ek = G.turn + ':' + b.round + ':' + JSON.stringify(b.entered); if (ui.enteredKey === ek) return; ui.enteredKey = ek; const es = b.entered; b.entered = [];
    es.forEach(x => { ui.flash[x.u] = { txt: '-' + x.n + ' 💥', cls: '' }; }); setTimeout(() => { ui.flash = {}; render(); }, 1500);
  }
  // the computer's turn to place: one card at a time so you can watch it happen
  function drive() {
    const b = G.battle;
    if (b && b.stage === 'place' && b.pl && b.pl.side === 1) {
      if (ui.driveT) return; ui.busy = true; render();
      ui.driveT = setTimeout(() => {
        ui.driveT = null; const sig0 = !!(G && G.battle && G.battle.sigShown), g = HOST.their(); if (!g) { ui.busy = false; render(); return; }
        const u = G.battle && G.battle.units.filter(x => x.side === 1 && !x.ko).pop(); if (u && u.sh) burst(u.uid); if (u) { ui.drawFly = u.uid; ui.flyUntil = Date.now() + 2500; const bb = G.battle; if (bb && bb.kind === 'boss' && bb.sigId != null && u.id === bb.sigId && !sig0 && bb.sigShown) { const nd = E.node(bb.node), ls = D.sigLines, ln = ls[(nd.id.charCodeAt(0) + nd.id.charCodeAt(nd.id.length - 1)) % ls.length].replace('{mon}', C[u.id].name); ui.sigWait = setTimeout(() => { ui.sigWait = null; if (G && G.battle) { ui.sigSay = { name: nd.name, art: nd.art || nd.id, line: ln }; render(); } }, 2700); } }          // the signature Pokémon comes out last: once its card has turned over the trainer says something about it
        save(); ui.busy = false; drive();
      }, 650);
      return;
    }
    ui.busy = false; if (!autoPlace()) maybeTips(); render();
  }
  // only ask for a choice when there is one: a lone card with a lone spot goes down by itself; a lone card with several spots is already picked
  // would this card (in the tray) be put against a card whose element it is weak to?
  const weakVs = (uid, col) => { const b0 = G.battle, foe = b0 && b0.cols[col] && b0.cols[col][1] != null ? E.U(b0, b0.cols[col][1]) : null, hid = b0 && b0.hcards && b0.hcards[uid] ? b0.hcards[uid].id : (E.U(b0, uid) || {}).id; return foe && hid && String(C[hid].weak).toLowerCase() === C[foe.id].type.toLowerCase() ? { foe, hid } : null; };
  function autoPlace() {
    const b = G.battle; if (!b || b.stage !== 'place' || !b.pl || b.pl.side !== 0 || b.pl.optional) return false;
    if (ui.noAuto) return false;          // you took a card back on purpose: it does not jump back by itself
    const hand = E.handOf(b, 0); if (hand.length !== 1) return false;
    const k = hand[0].hid != null ? hand[0].hid : hand[0].uid, slots = E.slotsFor(b, 0);
    if (slots.length !== 1 || (slots[0].join != null && weakVs(k, slots[0].join))) { ui.sel = k; return false; }          // a lone card with a lone spot goes down by itself, unless it is weak to what it would face
    setTimeout(() => {
      const c = G && G.battle; if (ui.noAuto || !c || c.stage !== 'place' || !c.pl || c.pl.side !== 0 || c.hand[0].indexOf(k) < 0) return;
      const u0 = c.hcards && c.hcards[k]; if (act(Object.assign({ t: 'place', side: 0, uid: k }, E.slotsFor(c, 0)[0]))) { const b2 = G.battle; if (u0 && u0.sh && b2) { const pu = b2.units.find(x => x.side === 0 && x.sh && x.id === u0.id && !x.ko); if (pu) burst(pu.uid); } }
    }, 450);
    return true;
  }
  function burst(uid) { ui.burst = uid; render(); setTimeout(() => { ui.burst = null; document.querySelectorAll('.burst').forEach(x => x.classList.remove('burst')); }, 1000); }

  // ---------------------------------------------------------------- playing a round back, one card at a time
  // The engine has already worked the round out; here it is shown card by card: who acts, on whom, how much, and HP going from this to that. Tap to see the next card.
  const nameOf = uid => C[E.U(G.battle, uid).id].name;
  const faceOf = uid => { const x = E.U(G.battle, uid); return `<img class="cap-sp pix" src="${art(x.id, x.sh)}" alt="${esc(C[x.id].name)}">`; };
  function buildBeats(evs, p) {
    const beats = []; let cur = null, ph = p.ph || 'heal';
    const open = (kind, actor) => { cur = { kind, actor, evs: [], auto: false, ph }; beats.push(cur); return cur; };
    evs.forEach(e => {
      if (e.t === 'phase') { ph = p.ph = e.p; cur = null; return; }
      if (e.t === 'move') { p.moves[e.u] = e.txt; return; }          // what a card rolled stays hidden until its turn comes (nextBeat)
      if (e.t === 'strike') { if (!(cur && cur.kind === 'special' && cur.actor === e.u && !cur.struck)) open('strike', e.u); cur.struck = true; cur.to = e.to; }
      else if (e.t === 'special') open('special', e.u);
      else if (e.t === 'guard') { open('guard', e.u).auto = true; }
      else if (e.t === 'miss') open('miss', e.u);
      else if (e.t === 'heal' && e.by != null && !(cur && cur.actor === e.by && cur.kind === 'heal')) open('heal', e.by);
      else if (e.t === 'ko') { if (!(cur && cur.kind === 'misc' && cur.evs.every(x => x.t === 'ko'))) open('misc', null); }      // the cards at 0 fall together, once everyone has moved
      else if (!cur) open('misc', null);
      cur.evs.push(e);
    });
    // everyone does the same step together: all heals at once, then all attacks, then all blocks, then all the damage
    const out = []; beats.forEach(bt => { const last = out[out.length - 1]; if (last && last.ph === bt.ph && last.group) { last.subs.push(bt); last.evs = last.evs.concat(bt.evs); last.to = (last.to || []).concat(bt.to || []); last.actors.push(bt.actor); } else out.push({ group: true, kind: 'group', ph: bt.ph, actor: bt.actor, actors: [bt.actor], subs: [bt], evs: bt.evs.slice(), to: (bt.to || []).slice(), auto: true }); });
    return out;
  }
  // the one-line picture of a card's turn
  function capOf(beat, hpNow) {
    const hpv = Object.assign({}, hpNow), parts = [], actor = beat.actor;
    const seen = {};
    beat.evs.forEach(e => {
      if (e.t === 'dmg') { const from = hpv[e.u], key = 'd' + e.u; hpv[e.u] = e.hp; seen[key] = (seen[key] || { u: e.u, n: 0, from, weak: false }); seen[key].n += e.n; seen[key].to = e.hp; seen[key].weak = seen[key].weak || e.weak; }
      else if (e.t === 'heal') { const from = hpv[e.u], key = 'h' + e.u; hpv[e.u] = e.hp; seen[key] = (seen[key] || { u: e.u, n: 0, from, heal: true }); seen[key].n += e.n; seen[key].to = e.hp; if (e.x2) seen[key].x2 = true; }
    });
    const bits = [];
    if (beat.kind === 'special') bits.push('<b class="capx">SPECIAL!</b>');
    if (beat.kind === 'guard') { const g = beat.evs.find(e => e.t === 'guard'); return `${faceOf(actor)} <b class="capx">🛡 guards ${g ? g.n : ''}</b>`; }
    if (beat.kind === 'miss') return `${faceOf(actor)} <b class="capx">misses</b>`;
    const tgtIds = Object.keys(seen);
    if (actor != null) bits.push(faceOf(actor));
    tgtIds.forEach(k => {
      const s = seen[k];
      if (s.heal) bits.push(`<b class="caph">✚</b> ${faceOf(s.u)} <b class="caph">+${s.n}</b>${s.x2 ? ' <b class="capw">×2</b>' : ''} <span class="caphp">${s.from}➜${s.to}</span>`);
      else bits.push(`<span class="arrowc">➜</span> ${faceOf(s.u)} <b class="capd">−${s.n}</b> 💥${s.weak ? ' <b class="capw">×2 weak!</b>' : ''} <span class="caphp">${s.from}➜${s.to}</span>`);
    });
    beat.evs.forEach(e => {
      if (e.t === 'blocked' && e.n) bits.push(`<b class="capb">🛡 −${e.n}${e.x2 ? ' ×2' : ''}</b>`);
      else if (e.t === 'blocked') bits.push('<b class="capb">🛡 no damage</b>');
      else if (e.t === 'dodge') bits.push('<b class="capx">dodged!</b>');
      else if (e.t === 'immune') bits.push('<b class="capx">no effect</b>');
      else if (e.t === 'skip') bits.push('<b class="capx">💫 stunned</b>');
      else if (e.t === 'ko') bits.push(`<b class="capk">${faceOf(e.u)} knocked out!</b>`);
      else if (e.t === 'text') bits.push(`<span class="capt">${esc(e.msg)}</span>`);
    });
    return bits.join(' ');
  }
  function absorbEvents() {
    const p = ui.play, evs = G.battle.events; p.beats = p.beats.concat(buildBeats(evs.slice(p.eidx), p)); p.eidx = evs.length;
  }
  function startPlay() {
    const b = G.battle, hp = {}; b.units.forEach(u => { hp[u.uid] = b.before[u.uid]; });
    ui.play = { hp, ko: {}, revealed: {}, moves: {}, beats: [], bi: -1, eidx: 0, wait: false, cur: null, pop: {}, waiting: false, cap: '', running: false };
    absorbEvents(); render();
    ui.pt = setTimeout(nextBeat, 700);                                        // everyone's dice are shown first, then the first card acts
  }
  const cardEl = uid => document.querySelector('.card[data-uid="' + uid + '"]');
  const ctr = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
  function clearFx() { document.querySelectorAll('.fx,.orb,.mvbub').forEach(x => x.remove()); document.querySelectorAll('.fx-actor,.fx-target,.fx-heal').forEach(x => x.classList.remove('fx-actor', 'fx-target', 'fx-heal')); document.querySelectorAll('.lunge2').forEach(x => x.classList.remove('lunge2')); }
  const iconOf = uid => { const x = E.U(G.battle, uid); const t = E.typeOf(x); return (D.elements[t[0].toUpperCase() + t.slice(1)] || D.elements.Normal).icon; };
  const PHASE = { heal: '✚ Healing', attack: '⚔️ Attacks', block: '🛡 Blocks', damage: '💥 Damage' };
  function drawFx(beat, lite) {
    const p = ui.play, grp = p.cur;
    if (beat.group) {
      const bd0 = document.querySelector('.board'), br0 = bd0 ? bd0.getBoundingClientRect() : { left: 0, width: innerWidth, top: 0, height: innerHeight }, pb = document.createElement('div'); pb.className = 'mvbub phase'; pb.innerHTML = `<span class="mvt">${PHASE[beat.ph] || ''}</span>`;
      pb.style.left = (br0.left + br0.width / 2) + 'px'; pb.style.top = (br0.top + br0.height / 2) + 'px'; document.body.appendChild(pb);
      beat.subs.forEach(sb => drawFx(sb, true)); setTimeout(() => impact(beat), beat.ph === 'damage' ? 450 : 700); return;
    }
    const a = beat.actor != null && cardEl(beat.actor); if (!a) return;
    const [ax, ay, ar] = ctr(a);
    const tids = (beat.to || []).filter(t => t !== beat.actor).concat(beat.kind === 'heal' ? beat.evs.filter(e => e.t === 'heal' && e.u !== beat.actor).map(e => e.u) : []).filter((t, i, arr) => arr.indexOf(t) === i);
    // the move being used, in a solid panel across the middle of the table (never over a card's own text); the user of the move is outlined in gold, the cards it reaches in red (green for healing)
    const mv = p.moves[beat.actor], au = E.U(G.battle, beat.actor), heal = beat.kind === 'heal', kind = beat.kind === 'special' ? 'special' : beat.kind === 'guard' ? 'guard' : heal ? 'heal' : 'attack';
    a.classList.add('fx-actor'); tids.forEach(t => { const e2 = cardEl(t); if (e2) e2.classList.add(heal ? 'fx-heal' : 'fx-target'); });
    const bd = document.querySelector('.board'), br = bd ? bd.getBoundingClientRect() : { left: 0, width: innerWidth, top: 0, height: innerHeight };
    const tn = tids.length ? tids.map(t => C[E.U(G.battle, t).id].name).join(', ') : '';
    const bub = document.createElement('div'); bub.className = 'mvbub ' + kind; if (lite) bub.style.display = 'none';
    bub.innerHTML = `<img class="pix" src="${art(au.id, au.sh)}" alt=""><span class="who">${esc(C[au.id].name)}</span><span class="mvt">${beat.kind === 'special' ? '<b>SPECIAL!</b> ' : ''}${mv ? short(mv) : (beat.kind === 'guard' ? '🛡 Guard' : '')}</span>${tn ? `<span class="arr">${heal ? '✚' : '➜'}</span><span class="who">${esc(tn)}</span>` : ''}`;
    bub.style.left = Math.max(br.left + 150, Math.min(br.left + br.width - 150, br.left + br.width / 2)) + 'px'; bub.style.top = (br.top + br.height / 2) + 'px'; document.body.appendChild(bub);
    if (tids.length) {
      const te = cardEl(tids[0]), [tx, ty] = ctr(te), dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || 1;
      a.style.setProperty('--dx', (dx / d * 40) + 'px'); a.style.setProperty('--dy', (dy / d * 40) + 'px'); a.classList.add('lunge2');
      const edge = (r, x0, y0, ux, uy) => { const tx2 = ux ? Math.min((r.right - x0) / ux, (r.left - x0) / ux) : 1e9, ty2 = uy ? Math.max(Math.min((r.bottom - y0) / uy, (r.top - y0) / uy), -1e9) : 1e9; return Math.max(0, Math.min(Math.abs(tx2) , Math.abs(ty2))); };
      let svg = '<defs>' + [['ah', '#ffd23f'], ['ahg', '#4cd964']].map(([id, c]) => `<marker id="${id}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${c}" stroke="#14110f" stroke-width="1.4"/></marker>`).join('') + '</defs>';
      tids.forEach(t => {
        const e2 = cardEl(t); if (!e2) return; const [x2, y2, r2] = ctr(e2), vx = (x2 - ax) / (Math.hypot(x2 - ax, y2 - ay) || 1), vy = (y2 - ay) / (Math.hypot(x2 - ax, y2 - ay) || 1);
        const s1 = edge(ar, ax, ay, vx, vy), s2 = edge(r2, x2, y2, -vx, -vy), len = Math.hypot(x2 - ax, y2 - ay) - s1 - s2;
        if (len < 28) return;                                                                 // the cards are side by side: the outlines say it, and a line would only cross their text
        const sx = ax + vx * s1, sy = ay + vy * s1, ex = x2 - vx * s2, ey = y2 - vy * s2;
        svg += `<path d="M${sx} ${sy} L${ex} ${ey}" stroke="#14110f" stroke-width="13" stroke-linecap="round" fill="none"/><path class="fxl" d="M${sx} ${sy} L${ex} ${ey}" stroke="${heal ? '#4cd964' : '#ffd23f'}" stroke-width="7" stroke-linecap="round" fill="none" marker-end="url(#${heal ? 'ahg' : 'ah'})"/>`;
      });
      const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'fx'); sv.innerHTML = svg; document.body.appendChild(sv);
      setTimeout(() => {                                                                   // a projectile of the attacker's element flies across
        if (ui.play !== p || p.cur !== grp) return;
        tids.forEach(t => { const e2 = cardEl(t); if (!e2) return; const [x2, y2] = ctr(e2), o = document.createElement('div'); o.className = 'orb'; o.textContent = heal ? '✚' : iconOf(beat.actor); o.style.color = heal ? '#4cd964' : '#fff'; document.body.appendChild(o);
          o.animate([{ transform: `translate(${ax - 24}px,${ay - 24}px) scale(.6)`, opacity: 1 }, { transform: `translate(${x2 - 24}px,${y2 - 24}px) scale(1.5)`, opacity: 1 }], { duration: 380, easing: 'ease-in', fill: 'forwards' }).onfinish = () => o.remove(); });
      }, 280);
    }
    if (!lite) setTimeout(() => impact(beat), tids.length ? 700 : 450);
  }
  // the hit lands: a ring and a shake and the number on the card that was hit, HP counting down, a card knocked out falling away
  function impact(beat) {
    const p = ui.play; if (!p || p.cur !== beat || beat.hit) return; beat.hit = true;
    const add = (el, cls, txt, style) => el.insertAdjacentHTML('beforeend', `<div class="${cls}" ${style ? 'style="' + style + '"' : ''}>${txt}</div>`);
    const to = {};
    beat.evs.forEach(e => {
      const el = e.u != null && cardEl(e.u); if (!el) return;
      if (e.t === 'dmg') { el.classList.add('hurt2'); add(el, 'pop', '−' + e.n); if (e.weak) add(el, 'weakb', 'WEAK ×2'); to[e.u] = e.hp; }
      else if (e.t === 'heal') { el.classList.add('heal2'); add(el, 'pop heal', '+' + e.n); if (e.x2) add(el, 'weakb', '×2 element'); for (let i = 0; i < 6; i++) add(el, 'plus', '✚', `left:${10 + i * 15}%;animation-delay:${i * 0.07}s`); to[e.u] = e.hp; }
      else if (e.t === 'blocked') { add(el, 'pop txt', e.n ? '🛡 −' + e.n : '🛡 Blocked'); if (e.x2) add(el, 'weakb', '×2 element'); }
      else if (e.t === 'dodge') add(el, 'pop txt', 'Dodged!');
      else if (e.t === 'immune') add(el, 'pop txt', 'No effect');
      else if (e.t === 'skip') add(el, 'pop txt', 'Loses a round');
      else if (e.t === 'ko') setTimeout(() => { const x = cardEl(e.u); if (x) x.classList.add('kofall'); }, 500);
    });
    Object.keys(to).forEach(k => tweenHp(+k, p.hp[k], to[k]));
  }
  // HP counts down (or up) on the card
  function tweenHp(uid, from, to) {
    const el = cardEl(uid), n = el && el.querySelector('.hpn'); if (!n) return; const steps = Math.abs(to - from); if (!steps) return;
    let cur = from; const iv = setInterval(() => { cur += to > from ? 1 : -1; n.textContent = Math.max(0, cur); if (cur === to || !document.contains(n)) clearInterval(iv); }, Math.min(260, 700 / steps));
  }
  function nextBeat() {
    clearTimeout(ui.pt); const p = ui.play; if (!p) return; clearFx();
    if (p.bi + 1 >= p.beats.length) { if (G.battle.ask) { p.waiting = true; p.cur = null; p.wait = false; render(); return; } finishPlay(); return; }
    p.bi++; const beat = p.beats[p.bi]; p.cur = beat; p.wait = false; p.pop = {}; (beat.actors || [beat.actor]).forEach(a => { if (a != null) p.revealed[a] = true; });
    const actor = beat.actor != null ? E.U(G.battle, beat.actor) : null; if (actor && actor.sh) ui.burst = actor.uid;
    render(); drawFx(beat);
    ui.pt = setTimeout(() => endBeat(beat), beat.ph === 'damage' ? 1050 : beat.ph === 'block' ? 650 : 900);
  }
  function endBeat(beat) {
    const p = ui.play; if (!p || p.cur !== beat || p.wait) return; clearTimeout(ui.pt); if (!beat.hit) impact(beat);
    beat.evs.forEach(e => { if (e.t === 'dmg' || e.t === 'heal') p.hp[e.u] = e.hp; if (e.t === 'ko') p.ko[e.u] = true; });
    ui.burst = null; p.wait = true; p.pop = {};
    if (beat.auto) { ui.pt = setTimeout(nextBeat, 160); p.cur = null; render(); return; }
    render();
  }
  // a tap: finish the card that is playing, or go on to the next one
  function advancePlay() { const p = ui.play; if (!p || p.waiting) return; if (!p.cur && p.bi === -1) { nextBeat(); return; } if (p.cur && !p.wait) { endBeat(p.cur); return; } nextBeat(); }
  function finishPlay() { clearFx(); ui.play = null; render(); afterRound(); }
  function skipPlay() {
    const p = ui.play; if (!p || p.waiting) return; clearTimeout(ui.pt); clearFx(); absorbEvents();
    G.battle.events.forEach(e => { if (e.t === 'dmg' || e.t === 'heal') p.hp[e.u] = e.hp; if (e.t === 'ko') p.ko[e.u] = true; if (e.t === 'move') p.revealed[e.u] = true; });
    p.bi = p.beats.length - 1; p.cur = null; p.pop = {}; p.wait = true;
    if (G.battle.ask) { p.waiting = true; render(); return; }
    finishPlay();
  }
  function afterRound() {
    const b = G.battle; if (!b) return;
    if (b.out === 'hero' || b.out === 'gm') tipOnce('end'); else tipOnce('roll');
    scheduleNext();
  }
  // a battle plays like a cut scene: when a round has played out, the next one starts by itself (it waits only where you have something to decide)
  function scheduleNext() {
    clearTimeout(ui.nt);
    ui.nt = setTimeout(() => { const b = G && G.battle; if (!b || b.stage !== 'resolved' || ui.play || ui.tip || ui.menu || ui.help || ui.coll || ui.settings || E.hauntAsk(b) || (b.fzAsk && b.fzAsk.length)) return; A.next(); }, 1300);
  }
  // nothing to decide: every die shows the same number, there are enough dice for every card, and there are no rerolls or abilities to use: then it does not matter who gets which die
  function noDecision(b) {
    if (!b || b.colMode || b.stage !== 'assign') return false; const hd = b.dice[0], us = E.living(b, 0).filter(x => !x.skip);
    if (!hd.length || !us.length || hd.some(v => v !== hd[0]) || hd.length < us.length) return false;
    if (b.rr[0] > 0 || (b.bonus && b.bonus[0] > 0) || ((b.rrFace || [])[0] || []).indexOf(hd[0]) >= 0) return false;
    if (us.some(x => E.tags(x).some(g => ['mover', 'swapper', 'setDie', 'incDie', 'turnDie', 'addDie', 'swapOnce', 'ditto'].indexOf(g.t) >= 0))) return false;
    return true;
  }
  // the dice not on a card yet and the cards still without one
  function remaining(b) { const used = E.assignedDice(b, 0), free = b.dice[0].map((v, i) => i).filter(i => !used.has(i)), us = E.living(b, 0).filter(x => !x.skip && !b.asg[0][x.uid]); return { free, us }; }
  // every die still to give out shows the same number and there are enough of them: it does not matter who gets which, so one tap can hand them all out (it does not lock the round in)
  // (with rerolls left the player may want to use one first, so no button then)
  function canAutoAssign(b) { if (!b || b.colMode || b.stage !== 'assign' || !b.gmReady) return false; const { free, us } = remaining(b), lk = (b.locked && b.locked[0]) || {}; if (b.rr[0] > 0 && free.some(i => !lk[i])) return false; /* a reroll is only in the way while a die could still be thrown again */ return us.length > 0 && free.length >= us.length && free.every(i => b.dice[0][i] === b.dice[0][free[0]]); }
  function autoAssign() { HOST.act({ t: '_autoassign' }); }

  // ---------------------------------------------------------------- tips (once per device)
  const TIPTEXT = {
    placeGym: 'They put a card down. Pick one of your Pokémon, then tap the column it goes in. The rest of your Pokémon wait in reserve and step in when one is knocked out.',
    place: 'They put a card down. Pick one of your Pokémon, then tap where it goes. If you have dice to spare you can bring more cards (they draw one more each time), or press Fight!',
    dice: 'Everyone rolls one die per card. Tap a die, then tap the card that should use it (or drag it). Give out the dice you like, then 🔄 throws the rest again together, once a round: those stay as they land. Each card does something different on each number: the rows on the card show what.',
    shiny: 'A shiny! Shinies have +1 heart more than usual.',
    bill: 'Bill is here! He brought three evolutions. Beat them all and you may keep one you do not have yet.',
    roll: 'Now tap anywhere to roll the dice for the next round.',
    end: 'Win by knocking out every card on their side. A card that reaches 0 health is out right away.',
  };
  function tipOnce(k, text) { if (!set.tips || tipsSeen[k] || ui.tip) return; if (ui.flyUntil && Date.now() < ui.flyUntil) { if (!ui.tipWait) ui.tipWait = setTimeout(() => { ui.tipWait = null; maybeTips(); }, ui.flyUntil - Date.now() + 100); return; }          // a tip waits until the card has finished coming out of the deck
    tipsSeen[k] = 1; lsSet(TIPS, tipsSeen); ui.tip = { k, text: text || TIPTEXT[k] }; render(); }
  function maybeTips() {
    const b = G && G.battle; if (!b) return;
    if (b.isBill) tipOnce('bill');
    if (b.units.some(u => u.sh)) tipOnce('shiny');
    if (b.stage === 'place' && b.pl && b.pl.side === 0) tipOnce(b.mode === 'wild' ? 'place' : 'placeGym');
    if (b.stage === 'assign' && (b.colMode ? b.rolled : ui.rollTap === G.turn + ':' + b.round)) tipOnce('dice');
  }

  // ---------------------------------------------------------------- screens
  const startersRow = () => D.starters.map(st => `<img class="pix" width="112" height="112" src="${art(st.levels[0], 0)}" alt="${st.name}">`).join('');
  // Professor Oak, drawn small: white coat, grey hair
  const oakImg = (cls) => `<img class="oak pix ${cls || ''}" src="data:image/png;base64,${D.trainerArt.OAK}" alt="Professor Oak">`;
  const oakCard = () => `<div class="oakov"><div class="oakbox" data-stop="1">
      <div class="oaktalk">${oakImg()}<div class="bubble"><b class="who">Professor Oak</b><p>This is the only Pokémon you will get that will <b>level up and evolve</b>. All the rest are static cards.</p><p>Choose a starter you want to evolve with you as you progress through the game.</p></div></div>
      <div class="oakst">${(() => { const shk = E.starterShiny(ui.seed || 0), per = 3, cw = Math.max(100, Math.min(225, Math.floor((Math.min(innerWidth, 760) - 40 - (per - 1) * 10) / per), Math.floor((viewH() - 440) / 2 / CH))); return D.starters.map(st => card({ id: st.levels[D.rules.startLevel - 1], sh: shk === st.key ? 1 : 0 }, { cw, sel: ui.pickSt === st.key, attr: `data-act="pickst" data-k="${st.key}"` })).join(''); })()}</div>
      <div class="oakopts"><span>You:</span>${[['M', 'Boy'], ['F', 'Girl']].map(([k, l]) => `<button class="chip avc${set.avatar === k ? ' on' : ''}" data-act="avatar" data-v="${k}" style="min-height:50px;font-size:17px;display:flex;align-items:center;gap:6px"><img class="pix" style="width:44px;height:44px" src="data:image/png;base64,${D.trainerArt['PLAYER_' + k]}" alt="">${l}</button>`).join('')}</div>
      <div class="oakopts"><span>Computer:</span>${['easy', 'normal', 'master'].map(x => `<button class="chip${set.ai === x ? ' on' : ''}" data-act="ai" data-v="${x}">${D.ai[x].label}</button>`).join('')}</div><div class="aiblurb">${esc(D.ai[set.ai].blurb)}</div>
      <div class="oakgo"><button class="btn ghost" data-act="menu0">Back</button><button class="btn big" data-act="starter" data-k="${ui.pickSt || ''}" id="startbtn" ${ui.pickSt ? '' : 'disabled'}>Start</button></div></div></div>`;
  // the main menu: the map itself, dealt out on the table, with the title and the buttons above it

  function menuScreen() {
    const sv = saved(), keep = G; G = ui.prevG || (ui.prevG = E.newGame({ seed: 1, starter: 'bulbasaur' }));
    let map; try { map = mapScreen(true); } finally { G = keep; }
    return `${/[?&]from=library/.test(location.search) ? `<a class="libback" href="${esc(D.library.href)}"><span aria-hidden="true">‹</span> ${esc(D.library.name)}</a>` : ''}<div class="mm2">
      <div class="mhead"><div class="logo"><small>Pokémon</small><span class="rl">Roll!</span></div>
      <div class="mmenu">
        ${sv ? `<button class="tbtn go" data-act="continue">Continue</button>` : ''}
        <button class="tbtn ${sv ? 'alt' : 'go'}" data-act="new">New Game</button>
        <button class="tbtn more" data-act="more">More</button>
      </div></div>
      ${map}
      <div class="foot">A game by Patrick Blim-Hockberger · Sprites © Nintendo / Game Freak / The Pokémon Company, for private play<br>build: ${esc(buildStamp())}</div>
    </div>${ui.screen === 'new' ? oakCard() : ''}`;
  }
  // the saved games: tap one to carry on; the red cross deletes it (tap twice)
  function slotsSheet() {
    const l = saves(), full = ui.full && freeSlot() < 0; if (!full) ui.full = false;
    return `<div class="sheet" data-act="closeslots"><div class="box" data-stop="1" style="max-width:460px;display:flex;flex-direction:column;gap:10px"><h2>Saved games</h2>${full ? `<p style="margin:0;font-weight:700">All ${SLOTS} slots are full. Delete one to start a new game.</p>` : ''}
      ${l.map((s, gi) => { const sd = D.starters.find(x => x.key === s.starter), st = s.coll.find(c => c.starter) || s.coll[0], cid = (st || {}).id, bg = D.nodes.filter(n => n.gym && s.done && s.done[n.id]).length, dice = Math.min(D.rules.maxDice, D.rules.startSlots + D.rules.diceRewards.filter(g => g.some(id => s.done && s.done[id])).length); return `<div class="slot"><button class="slotb" data-act="load" data-slot="${s.slot}">${cid ? `<img src="${art(cid, !!(st && st.sh))}" alt="">` : ''}<span><b>${esc(sd ? sd.name || sd.key : 'Game')} · 🏅 ${bg}/8</b><small>${dice} ${dice === 1 ? 'die' : 'dice'} · ${s.coll.length} cards · ${esc(ago(s.at))}</small></span></button><button class="slotx" style="background:#fff;color:#14110f;border-color:#14110f" data-act="slotteam" data-slot="${s.slot}" aria-label="See the cards">🃏 ${s.coll.length}</button><button class="slotx${ui.delAsk === s.slot ? ' ask' : ''}" data-act="delslot" data-slot="${s.slot}" aria-label="Delete">${ui.delAsk === s.slot ? 'Delete?' : '✕'}</button></div>`; }).join('')}
      <button class="btn ghost" data-act="closeslots">Close</button></div></div>`;
  }
  const moreSheet = () => `<div class="sheet" data-act="closemore"><div class="box" data-stop="1" style="max-width:420px;display:flex;flex-direction:column;gap:12px"><h2>More</h2>
    <button class="btn alt" data-act="help">How to Play</button><button class="btn alt" data-act="records">Hall of Fame</button><button class="btn alt" data-act="dex">Pokédex</button><button class="btn alt" data-act="settings">Settings</button><button class="btn ghost" data-act="closemore">Close</button></div></div>`;

  // ---------------------------------------------------------------- the toy table on the main menu: dice, letter blocks and starters you can pick up, throw and knock about
  const TOY = { bodies: null, raf: 0, last: 0, W: 0, H: 0, drag: null };
  const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] };
  const toyFace = (el, n) => { el.dataset.f = n; el.querySelector('.pp').innerHTML = PIPS[n].map(([x, y]) => `<i style="left:${x}%;top:${y}%"></i>`).join(''); };
  function toyMake(W, H) {
    const S = Math.max(58, Math.min(104, Math.floor(W / 7.6))), bodies = [], rnd = (a, b) => a + Math.random() * (b - a);
    const colors = ['#ef5350', '#29b6f6', '#fdd835', '#66bb6a', '#ab47bc'], word = ['R', 'O', 'L', 'L', '!'], gap = 6, rowW = word.length * S + (word.length - 1) * gap, x0 = (W - rowW) / 2 + S / 2;
    word.forEach((ch, k) => bodies.push({ kind: 'cube', ch, c: colors[k], s: S, r: S * .5, x: x0 + k * (S + gap), y: S * .62 + 6, vx: 0, vy: 0, a: (k % 2 ? 1 : -1) * 3, va: 0 }));
    for (let k = 0; k < 3; k++) bodies.push({ kind: 'die', f: [3, 6, 1][k], s: S * .78, r: S * .39, x: rnd(S, W - S), y: rnd(H * .45, H - S), vx: 0, vy: 0, a: rnd(-20, 20), va: 0 });
    D.starters.forEach((st, k) => bodies.push({ kind: 'stand', key: st.key, img: art(st.levels[0], 0), s: S * 1.0, r: S * .46, x: (W / (D.starters.length + 1)) * (k + 1), y: H - S * .6, vx: 0, vy: 0, a: 0, va: 0 }));
    return bodies;
  }
  function toySpark(x, y, col) {
    const ar = document.getElementById('arena'); if (!ar) return;
    for (let k = 0; k < 7; k++) { const s = document.createElement('span'); s.className = 'spk'; const ang = Math.random() * 6.28, d = 30 + Math.random() * 40; s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d}px;background:${col || '#ffe46b'}`; ar.appendChild(s); setTimeout(() => s.remove(), 650); }
  }
  function toyMount() {
    const ar = document.getElementById('arena'); if (!ar) { if (TOY.raf) { cancelAnimationFrame(TOY.raf); TOY.raf = 0; } return; }
    const W = ar.clientWidth, H = ar.clientHeight; if (!W || !H) { requestAnimationFrame(toyMount); return; }
    if (!TOY.bodies || Math.abs(TOY.W - W) > 40 || Math.abs(TOY.H - H) > 40) TOY.bodies = toyMake(W, H);
    TOY.W = W; TOY.H = H;
    TOY.bodies.forEach((bd, i) => {
      const el = document.createElement('div'); el.className = 'toy ' + bd.kind; el.dataset.i = i; el.style.cssText = `width:${bd.s}px;height:${bd.s}px;`;
      if (bd.kind === 'cube') { el.style.setProperty('--c', bd.c); el.innerHTML = `<b style="font-size:${bd.s * .62}px">${bd.ch}</b>`; }
      else if (bd.kind === 'die') { el.innerHTML = '<div class="pp"></div>'; toyFace(el, bd.f); }
      else el.innerHTML = `<img class="pix" src="${bd.img}" alt="" draggable="false"><i class="base"></i>`;
      ar.appendChild(el); bd.el = el;
    });
    ar.onpointerdown = toyDown; ar.onpointermove = toyMove; ar.onpointerup = ar.onpointercancel = toyUp;
    if (!TOY.raf) { TOY.last = 0; TOY.raf = requestAnimationFrame(toyLoop); }
  }
  function toyDown(ev) {
    const t = ev.target.closest('.toy'); if (!t) return; const bd = TOY.bodies[+t.dataset.i], r = document.getElementById('arena').getBoundingClientRect();
    TOY.drag = { bd, ox: ev.clientX - r.left - bd.x, oy: ev.clientY - r.top - bd.y, t0: performance.now(), x0: ev.clientX, y0: ev.clientY, moved: false, pts: [] };
    bd.held = true; bd.vx = bd.vy = 0; bd.el.classList.add('held'); try { document.getElementById('arena').setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
  }
  function toyMove(ev) {
    const d = TOY.drag; if (!d) return; const r = document.getElementById('arena').getBoundingClientRect();
    if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) > 6) d.moved = true;
    d.bd.x = Math.max(d.bd.r, Math.min(TOY.W - d.bd.r, ev.clientX - r.left - d.ox)); d.bd.y = Math.max(d.bd.r, Math.min(TOY.H - d.bd.r, ev.clientY - r.top - d.oy));
    d.pts.push([performance.now(), d.bd.x, d.bd.y]); if (d.pts.length > 5) d.pts.shift();
  }
  function toyUp() {
    const d = TOY.drag; if (!d) return; TOY.drag = null; const bd = d.bd; bd.held = false; bd.el.classList.remove('held');
    if (!d.moved && performance.now() - d.t0 < 400) {                          // a tap: it hops, a die shows a new face, a block spins
      bd.vy = -(8 + Math.random() * 3); bd.vx = (Math.random() - .5) * 3; bd.va = (Math.random() - .5) * 28;
      if (bd.kind === 'die') { bd.f = 1 + Math.floor(Math.random() * 6); toyFace(bd.el, bd.f); }
      toySpark(bd.x, bd.y, bd.c || '#ffe46b'); return;
    }
    const p = d.pts; if (p.length >= 2) { const a = p[0], b = p[p.length - 1], dt = Math.max(16, b[0] - a[0]); bd.vx = (b[1] - a[1]) / dt * 16; bd.vy = (b[2] - a[2]) / dt * 16; bd.va = bd.vx * 1.6; const sp = Math.hypot(bd.vx, bd.vy); if (sp > 22) { const k = 22 / sp; bd.vx *= k; bd.vy *= k; } }
  }
  function toyLoop(ts) {
    const ar = document.getElementById('arena'); if (!ar) { TOY.raf = 0; return; }
    const B = TOY.bodies, W = TOY.W, H = TOY.H, step = TOY.last ? Math.min(2.5, (ts - TOY.last) / 16.67) : 1; TOY.last = ts;
    B.forEach(bd => {
      if (bd.held) { bd.rest = false; return; }
      bd.x += bd.vx * step; bd.y += bd.vy * step; bd.a += bd.va * step;
      bd.vy += .32 * step * (bd.kind === 'stand' ? .4 : .2);                                                                // a little gravity toward the bottom edge of the table
      const f = Math.pow(.985, step); bd.vx *= f; bd.vy *= f; bd.va *= Math.pow(.97, step);
      if (bd.x < bd.r) { bd.x = bd.r; bd.vx = Math.abs(bd.vx) * .6; bd.va *= -.6; } if (bd.x > W - bd.r) { bd.x = W - bd.r; bd.vx = -Math.abs(bd.vx) * .6; bd.va *= -.6; }
      if (bd.y < bd.r) { bd.y = bd.r; bd.vy = Math.abs(bd.vy) * .6; } if (bd.y > H - bd.r) { bd.y = H - bd.r; bd.vy = -Math.abs(bd.vy) * .5; if (Math.abs(bd.vy) < .6) bd.vy = 0; }
      if (bd.kind === 'die') { const sp = Math.hypot(bd.vx, bd.vy); if (sp > 3.5 && (bd.tick = (bd.tick || 0) + 1) % 5 === 0) { bd.f = 1 + Math.floor(Math.random() * 6); toyFace(bd.el, bd.f); } }
    });
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {                                                // bumping into each other
      const p = B[i], q = B[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), m = (p.r + q.r) * .92; if (!d || d >= m) continue;
      const nx = dx / d, ny = dy / d, ov = m - d; if (!p.held) { p.x -= nx * ov * (q.held ? 1 : .5); p.y -= ny * ov * (q.held ? 1 : .5); } if (!q.held) { q.x += nx * ov * (p.held ? 1 : .5); q.y += ny * ov * (p.held ? 1 : .5); }
      const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (rv < 0) { const jx = -rv * .85; if (!p.held) { p.vx -= nx * jx; p.vy -= ny * jx; p.va += (Math.random() - .5) * 6; } if (!q.held) { q.vx += nx * jx; q.vy += ny * jx; q.va += (Math.random() - .5) * 6; } }
    }
    B.forEach(bd => {
      if (!bd.el) return;
      const tilt = bd.kind === 'stand' ? Math.max(-18, Math.min(18, bd.vx * 2)) : bd.a, sq = bd.kind === 'stand' && Math.abs(bd.vy) > 1 ? 1 + Math.min(.12, Math.abs(bd.vy) * .01) : 1;
      bd.el.style.transform = `translate(${bd.x - bd.s / 2}px,${bd.y - bd.s / 2}px) rotate(${tilt}deg) scale(${bd.held ? 1.12 : sq})`;
    });
    if (!TOY.idle || ts - TOY.idle > 4200) { TOY.idle = ts; const st = B.filter(b => b.kind === 'stand' && !b.held && Math.abs(b.vy) < .5); if (st.length) { const b = st[Math.floor(Math.random() * st.length)]; b.vy = -7; toySpark(b.x, b.y - b.r, '#fff'); } }
    TOY.raf = requestAnimationFrame(toyLoop);
  }
  function newScreen() {
    return `<div class="top"><button class="ib" data-act="menu0">←</button><div class="t">Choose your starter</div><div style="width:52px"></div></div>
      <div class="scr"><div class="center" style="padding-top:12px">
        <div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center">${D.starters.map(st => { const c = C[st.levels[0]], e = el(c.type); return `<button data-act="starter" data-k="${st.key}" style="background:${e.bg};color:#14110f;border:4px solid #14110f;border-radius:18px;padding:10px 14px 12px;width:150px;box-shadow:0 6px 0 #0008"><img class="pix" width="112" height="112" src="${art(st.levels[0], 0)}" alt=""><div style="font:900 20px system-ui">${st.name}</div><div style="font:800 14px system-ui;opacity:.75">${e.icon} ${c.type}</div></button>`; }).join('')}</div>
      </div></div>`;
  }

  // ---- the map: left to right, only what is open and one step beyond it; scaled to fill the screen, never scrolled
  const TILE_W = 160, PADX = 20, PADY = 16;
  const shown = n => (!n.elite || !G || !G.elite || G.elite === n.id) && (!n.final || !G || !G.final || G.final === n.id);          // the whole road is on show from the start; places you cannot reach yet are shown locked
  // "Your cards" is a pile with your starter on top; tap it to turn them all face up
  function myPile() {
    const st = G.coll.find(c => c.starter) || G.coll[0], n = G.coll.length;
    return `<i class="m3"></i><i class="m2"></i><div class="mtop">${card(st, { cw: 46 })}</div><span class="pcount">${n}</span>`;
  }
  // the height the game really has: the screen less the strip the status bar and home indicator take
  const viewH = () => { const cs = getComputedStyle($app); return $app.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0); };
  // a home-screen app can report a window a little shorter than the real screen (the strip under it stays bare): in that case the app is sized to the whole screen
  const fitScreen = () => {
    const st = navigator.standalone || (matchMedia && matchMedia('(display-mode: standalone)').matches), land = innerWidth > innerHeight, sh = land ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
    document.documentElement.style.setProperty('--appH', (st && sh > innerHeight && sh - innerHeight < 120 ? sh : innerHeight) + 'px');
  };
  fitScreen(); addEventListener('resize', () => { fitScreen(); }); addEventListener('orientationchange', () => setTimeout(fitScreen, 120));
  // what a place needs before it opens, in words (shown when you tap a locked one)
  const reqMsg = n => n.badges ? 'Win ' + n.badges + ' gym badges first' : n.needs.length ? 'Beat ' + n.needs.filter(id => shown(E.node(id))).map(id => E.node(id).name).join(n.any ? ' or ' : ' and ') + ' first' : 'Open from the start';
  const CHK = '<div class="ck"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 54L40 76 84 24" fill="none" stroke="#0a3d1f" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 54L40 76 84 24" fill="none" stroke="#2fd16b" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
  // the whole road, gyms and places, then the Elite Four and the last two, in one long strip you slide with a finger: the four rows fill the height
  function mapScreen(menu) {
    D.nodes.filter(n => slotOf(n) && shown(n) && !slotHidden(n)).forEach(n => markSeen(n.id));          // revealed: you know them now
    const vis = D.nodes.filter(shown), LANES = 5, stages = Math.max(...vis.map(n => n.stage)) + 1, TOPH = 0;
    // the columns are spaced by hand: a wide gap after the first column and between the routes, so what leads to what is clear
    const GAPS = [300, 260, 260, 260, 260, 210, 210, 210, 210], cxs = [PADX + 100]; for (let i = 1; i < stages; i++) cxs.push(cxs[i - 1] + (GAPS[i - 1] || 210));
    const availW = innerWidth, availH = viewH() - TOPH - (menu ? 60 : 0);
    const k = Math.max(0.72, Math.min(1.7, (availH - 12) / (LANES * 200)));          // everything scales so four rows fill the height
    const H0 = availH / k, W0 = cxs[stages - 1] + 100 + PADX, rowH = (H0 - 16) / LANES;
    const xy = n => [cxs[n.stage], 8 + (n.lane + 0.5) * rowH];
    const visitors = (G.visitors || []).map(id => E.visitorNode(id)).filter(Boolean);
    const [sx, sy] = xy({ stage: 0, lane: 4 }), [lx, ly] = xy({ stage: 1, lane: 4 }), mk = E.hidingLegend(G);          // the one fixed place for a special event
    const slot = mk ? `<button class="place visitor next" style="left:${lx - TILE_W / 2}px;top:${ly - 92}px" data-act="legmark"><div class="vsc"><img class="pix" src="${art(mk, 0)}" alt="" style="filter:brightness(0)"></div><div class="vbang">!</div><div class="pl"><b>Legendary!</b></div></button>` : '';          // the event space only exists while there is an event
    const tiles = vis.concat(visitors).map(n => {
      if (n.kind === 'visitor') return `<button class="place visitor next" style="left:${sx - TILE_W / 2}px;top:${sy - 92}px" data-act="node" data-id="${n.id}"><div class="vsc"><img class="pix" src="data:image/png;base64,${D.trainerArt[n.art]}" alt="${esc(n.name)}"></div><div class="vbang">!</div><div class="pl"><b>${esc(n.name)}</b></div></button>`;
      const open = E.unlocked(G, n), done = n.kind !== 'loc' && G.done[n.id], [cx, cy] = xy(n), next = open && !done && n.kind === 'boss';
      if (n.kind === 'loc') {
        const left = E.deckSize(G, n.loc);
        return `<button class="place deck${open ? '' : ' lock'}" style="left:${cx - 62}px;top:${cy - 87}px" data-act="node" data-id="${n.id}" aria-label="${esc(n.name)}, ${left} cards">${deckPile(n.loc, { pw: 124 })}${open ? '' : '<div class="lk">🔒</div>'}<div class="eye" data-act="eye" data-id="${n.id}" aria-label="What is left in this deck">i</div></button>`;
      }
      // a trainer is a square, so it cannot be mistaken for a place (a pile of cards)
      const hid = !!slotOf(n) && slotHidden(n), S = 150, col = hid ? '#546e7a' : (n.color || '#78909c');
      const scene = hid ? `<rect width="160" height="160" fill="#37474f"/><text x="80" y="118" text-anchor="middle" font-size="110" font-weight="900" fill="#cfd8dc">?</text>` : (trainerScene(n.id) || `<defs><linearGradient id="sq${n.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs><rect width="160" height="160" fill="${col}"/><rect width="160" height="160" fill="url(#sq${n.id})"/>${D.trainerArt && D.trainerArt[n.id] ? `<ellipse cx="80" cy="128" rx="34" ry="6" fill="#000" opacity=".28"/><image href="data:image/png;base64,${D.trainerArt[n.id]}" x="14" y="6" width="132" height="132" style="image-rendering:pixelated"/>` : ''}`);
      return `<button class="place sq${open ? '' : ' lock'}${done ? ' done' : ''}${next ? ' next' : ''}" style="left:${cx - S / 2}px;top:${cy - S / 2}px" data-act="node" data-id="${n.id}" aria-label="${esc(hid ? 'A mystery opponent' : n.name)}"><svg viewBox="0 0 160 160" role="img">${scene}</svg>${open || hid ? '' : '<div class="lk">🔒</div>'}${hid ? '<div class="lk">🔒</div>' : ''}${done ? CHK : ''}<div class="pl"><b>${esc(hid ? '???' : n.name)}</b></div><div class="eye" data-act="eye" data-id="${n.id}" aria-label="${hid ? 'Who could this be?' : 'Their team'}">i</div></button>`;
    }).join('');
    // what a leader unlocks is grouped on a tinted panel in the leader's colour, with a solid arrow from the leader to it
    const pos = {}; vis.forEach(n => { pos[n.id] = xy(n); });
    const unlocks = {}; vis.forEach(n => { if (n.needs.length === 1 && pos[n.needs[0]]) (unlocks[n.needs[0]] = unlocks[n.needs[0]] || []).push(n); });
    let lines = '', panels = '';
    const arrow = (a, b, col, on) => { const x0 = a[0] + 82, y0 = a[1], x1 = b[0], y1 = b[1], dx = Math.max(30, (x1 - x0) / 2); return `<g opacity="${on}"><path d="M${x0} ${y0}C${x0 + dx} ${y0} ${x1 - dx} ${y1} ${x1 - 10} ${y1}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/><path d="M${x1} ${y1}l-16 -10v20Z" fill="${col}"/></g>`; };
    const stateOf = id => G.done[id] ? .95 : E.unlocked(G, D.nodes.find(q => q.id === id)) ? .85 : .35;
    Object.keys(unlocks).forEach(id => {
      const L = D.nodes.find(q => q.id === id), mem = unlocks[id], col = L.color || '#cfd8dc', on = stateOf(id);
      if (L.gym && mem.length > 1) {
        const xs0 = pos[mem[0].id][0], ys = mem.map(m => pos[m.id][1]), top = Math.min(...ys) - 104, bot = Math.max(...ys) + 104;
        panels += `<rect x="${xs0 - 96}" y="${top}" width="192" height="${bot - top}" rx="26" fill="${col}" fill-opacity="${on > .5 ? .2 : .1}" stroke="${col}" stroke-opacity="${on}" stroke-width="4"/>`;
        lines += arrow(pos[id], [xs0 - 96, Math.max(top + 40, Math.min(bot - 40, pos[id][1]))], col, on);
      } else mem.forEach(m => { lines += arrow(pos[id], [pos[m.id][0] - 84, pos[m.id][1]], col, on); });
    });
    vis.filter(n => n.any && n.needs.length > 1).forEach(n => n.needs.filter(id => pos[id]).forEach(id => { const L = D.nodes.find(q => q.id === id); lines += arrow(pos[id], [pos[n.id][0] - 84, pos[n.id][1]], L.color || '#cfd8dc', stateOf(id)); }));
    const links = `<svg class="mapsvg" width="${W0}" height="${H0}" viewBox="0 0 ${W0} ${H0}">${panels}${lines}</svg>`;
    return `${menu ? '' : `<div class="top maptop"><div class="topl"></div><div class="t mapt"></div><div class="topr"><button class="chip" data-act="chipinfo" aria-label="Your dice">🎲 ×${E.slots(G)}</button><button class="mypile${ui.coll ? ' away' : ''}" data-act="coll" aria-label="Your cards">${myPile()}</button><button class="ib mbtn" data-act="menu" aria-label="Menu">☰</button></div></div>`}
      <div class="mapwrap${menu ? ' mmapbox' : ''}" data-k="${k}" style="${menu ? `height:${availH}px;left:8px;right:auto;width:${Math.round(W0 * k)}px;transform:scale(${Math.min(0.8, (innerWidth - 16) / ((W0 - PADX - 10) * k)).toFixed(3)});transform-origin:0 100%` : ''}"><div class="mapsp" style="width:${Math.round(W0 * k)}px;height:${Math.round(H0 * k)}px"></div><div class="mapin" style="width:${W0}px;height:${H0}px;transform:scale(${k})">${links}${slot}${tiles}</div></div>`;
  }

  // a wrapping grid of whole cards, as big as the screen allows
  function cardGrid(list, o) {
    o = o || {}; const W = Math.min(innerWidth, 860), per = innerWidth >= 700 ? 4 : 2, cw = Math.min(o.max || 210, Math.floor((W - 24 - 12 * (per - 1)) / per));
    return `<div class="cgrid">${list.map(c => card(c, { cw, sel: o.sel && o.sel(c), attr: o.attr ? o.attr(c) : '' })).join('')}</div>`;
  }
  // ---- the battle table
  function unitMove(b, u) {
    const a = b.asg[u.side][u.uid]; if (!a) return null;
    const vals = a.dice.map(i => b.dice[u.side][i]); return { vals, m: E.chosenMove(b, u, vals), die: a.dice };
  }
  // how many Pokémon each side has left, the traditional way: a ball for each, and a different ball for each one that has fallen
  const ballSvg = dead => dead ? '<svg viewBox="0 0 20 20" aria-label="defeated"><circle cx="10" cy="10" r="9" fill="#8a8f98" stroke="#14110f" stroke-width="2"/><path d="M5 5l10 10M15 5L5 15" stroke="#14110f" stroke-width="2.6" stroke-linecap="round"/></svg>' : '<svg viewBox="0 0 20 20" aria-label="ready"><circle cx="10" cy="10" r="9" fill="#fff" stroke="#14110f" stroke-width="2"/><path d="M1 10a9 9 0 0 1 18 0Z" fill="#e53935" stroke="#14110f" stroke-width="2"/><path d="M1 10h18" stroke="#14110f" stroke-width="2"/><circle cx="10" cy="10" r="3" fill="#fff" stroke="#14110f" stroke-width="2"/></svg>';
  const ballsOf = (b, sd) => { const fallen = b.units.filter(u => u.side === sd && u.ko && !u.recalled && !u.gone).length, raw = E.living(b, sd).length + (b.rsv && b.rsv[sd] ? b.rsv[sd].length : 0) + (b.stage === 'place' ? b.hand[sd].length : 0), alive = b.cap0 != null && sd === 0 ? Math.max(0, Math.min(raw + fallen, b.cap0) - fallen) : raw;          // what you can use in this fight, not everything you have caught
    const ball = (n, x) => Array.from({ length: Math.max(0, n) }, () => ballSvg(x)).join('');
    const sig = sd === 1 && b.sigId != null ? b.units.find(u => u.side === 1 && u.id === b.sigId) : null;          // a trainer's signature Pokémon is always the last ball: the ones that fall are crossed out from the left, and its ball is crossed out only when it falls
    if (sig && (alive + fallen) > 0) { const sigDead = !!sig.ko, otherFallen = fallen - (sigDead ? 1 : 0), otherAlive = alive - (sigDead ? 0 : 1); return `<div class="balls">${ball(otherFallen, true)}${ball(otherAlive, false)}${ball(1, sigDead)}</div>`; }
    return `<div class="balls">${ball(fallen, true)}${ball(alive, false)}</div>`; };
  function battleScreen() {
    const b = G.battle, p = ui.play, placing = b.stage === 'place', assign = b.stage === 'assign', done = b.stage === 'resolved' && !p;
    // one screen: the cards fill it top to bottom, and everything else (your hand, the dice, the buttons) lives in a column down the right
    const nodeP = E.node(b.node), railP = placing && innerWidth >= 700, H = viewH(), RW = placing ? (railP ? (nodeP.kind === 'loc' ? 120 : 160) : 0) : innerWidth >= 1000 ? 212 : innerWidth >= 700 ? 160 : innerWidth >= 500 ? 150 : 118, W = Math.min(innerWidth, 1000 + RW) - RW, NARROW = innerWidth < 700, HEAD = NARROW ? 52 : 6, STAT = placing && NARROW ? 78 : 0; let FCW = 0, HH = 0, HB = H;       // while you place, the board is smaller with your hand fanned out under it
    const selected = ui.sel != null && b.hand[0].indexOf(ui.sel) >= 0 ? ui.sel : null;
    const yourPlace = placing && b.pl.side === 0;
    const matching = b.stage === 'match' && !!b.mt, yourMatch = matching && b.mt.side === 0, mvs = yourMatch ? E.matchMoves(b, 0) : [], movers = new Set(mvs.map(m => m.uid)), msel = ui.msel != null && movers.has(ui.msel) ? ui.msel : null;
    const insAts = yourPlace && selected != null ? E.slotsFor(b, 0).filter(sl => sl.at != null).map(sl => sl.at) : [];       // where a new column could go: each one is shown as a spot the size of a card
    const m = placing ? Math.max(1, b.cols.length + insAts.length, b.mode === 'wild' ? b.cap : Math.max(b.need[0], b.need[1])) : Math.max(1, b.cols.length);          // while you place, room is kept for every spot that may be used; once the fight is on, the cards use the whole screen
    const dk = railP && (nodeP.kind === 'loc' || nodeP.kind === 'visitor') ? 1 : 0, mD = m + dk, cwW = Math.floor((W - 8 - (mD + 1) * 4 - mD * 11) / mD), mBase = Math.max(1, b.cols.length, b.mode === 'wild' ? b.cap : Math.max(b.need[0], b.need[1])) + dk;          // a wild deck sits beside the columns, the size of a card          // the hand keeps its size while a spot is being picked
    if (placing) {          // your hand is fanned under the board, its cards the very same size as the board's
      const nH = E.handOf(b, 0).length + (b.placed ? b.placed[0] : 0), nV = Math.min(nH, 6), hfit = nV > 1 ? Math.floor((innerWidth - 20) / (1 + (nV - 1) * .62)) : 999;
      FCW = Math.max(64, Math.min(320, Math.floor((W - 8 - (mBase + 1) * 4 - mBase * 6) / mBase), hfit, Math.floor(H * 0.27 / CH), Math.floor((H - HEAD - STAT - (NARROW ? 64 : 44)) / 3 / CH))); HH = Math.ceil(FCW * CH) + (NARROW ? 36 : 30) + (nH > 6 ? 14 : 0); HB = H - HEAD - STAT - HH;          // on a wide screen the hand's lower part runs off the screen edge, so the cards can be as big as can be
    }
    const cwH = Math.floor((HB - 10 - 2) / 2 / CH);
    let cw = Math.max(placing ? 50 : insAts.length ? 90 : 120, Math.min(640, cwW, cwH)); const hcw = placing ? 0 : Math.max(80, Math.min(180, RW - 30)); if (placing) FCW = Math.min(FCW, cw);          // the hand is never bigger than the board's cards, but the board's cards are no longer held down by the hand
    if (ui.lastTurn === G.turn && ui.lastCw && ui.lastCw !== cw) ui.zoomFrom = ui.lastCw / cw; ui.lastCw = cw; ui.lastTurn = G.turn;       // if the board changes size, it zooms rather than jumps
    const colM = !!b.colMode, waitRoll = assign && (colM ? !b.rolled : ui.rollTap !== G.turn + ':' + b.round);                       // every card's roll is a tap
    const rollKey = colM ? b.round + ':' + b.cur : b.round;
    const curCol = colM ? (assign && !b.rolled ? b.cols.findIndex(c => [0, 1].some(sd => c[sd] != null && !b.acted[c[sd]] && !E.U(b, c[sd]).ko)) : b.cur) : -1;
    if (assign && !waitRoll && ui.rolledFor !== rollKey) { ui.rolledFor = rollKey; ui.rerolled = null; ui.rolling = Date.now() + 680; setTimeout(() => { ui.rolling = 0; render(); }, 730); }
    const rolling = ui.rolling && Date.now() < ui.rolling;
    const asking = b.stage === 'resolving' && b.ask && (!p || p.waiting);
    const hpOf = u => p ? (p.hp[u.uid] != null ? p.hp[u.uid] : u.hp) : u.hp;
    const koOf = u => p ? !!p.ko[u.uid] : u.ko;
    const popOf = u => (p && p.pop[u.uid]) || ui.flash[u.uid];
    const clsOf = u => {
      let c = ''; const cur = p && p.cur;
      if (cur && cur.kind !== 'misc' && cur.ph !== 'damage') { const inv = u.uid === cur.actor || (cur.actors || []).indexOf(u.uid) >= 0 || (cur.to || []).indexOf(u.uid) >= 0 || cur.evs.some(e => e.u === u.uid); if (!inv) c += ' dim'; }      // spotlight
      if (ui.burst === u.uid) c += ' burst'; if (hpOf(u) <= 0 && !koOf(u)) c += ' zero';
      if (asking && b.ask.kind !== 'yn' && b.ask.opts) c += b.ask.opts.some(o => o.indexOf(u.uid) >= 0) ? ' tgt' : ' notgt'; if (asking && b.ask.uid === u.uid) c += ' act'; return c;          // a card you must choose: unmistakable (a bright pulsing frame and a TAP flag), the others dimmed
    };
    // what happened to a card in the beat on show: shown on the card itself (−3, ×2 for a weakness), next to its HP
    const chgOf = u => {
      const cur = p && p.cur; if (!cur) return null; let n = 0, heal = false, weak = false;
      cur.evs.forEach(e => { if (e.u === u.uid && e.t === 'dmg') { n += e.n; weak = weak || e.weak; } else if (e.u === u.uid && e.t === 'heal') { n += e.n; heal = true; } });
      return n ? { n, heal, weak } : null;
    };
    const unitCard = u => {
      const info = unitMove(b, u), ko = p ? koOf(u) : u.ko, reveal = u.side === 0 || done || (p && p.revealed[u.uid]);
      let face = 0, spOn = false, die = null;
      if (info && reveal && info.m) { face = info.vals[0]; spOn = !!info.m.sp; die = info.vals.join('+'); }
      const mark = ko ? '✕' : (u.skip && (assign || p || done)) ? (u.asleep ? '💤' : '💫') : '';
      const tw = E.tags(u).find(g => ['incDie', 'setDie', 'turnDie', 'addDie'].indexOf(g.t) >= 0);
      const twOk = tw && u.side === 0 && assign && !ko && !waitRoll && !rolling && (tw.t === 'turnDie' ? !(tw.once && u.onceTurn) && b.dice[0].some((v, i) => v === +tw.from && !(b.fixed && b.fixed[0] && b.fixed[0][i])) : b.round - u.lastTweak >= tw.every && (tw.t === 'setDie' ? b.dice[0].length > 0 : tw.t === 'addDie' ? b.dice[0].some(v => v < 6) : info));
      const canMv = assign && (colM ? !b.rolled && !Object.keys(b.acted).length : !waitRoll && !rolling) && u.side === 0 && !ko && !u.skip && !E.blocksMove(b, 0);
      // an ability you can use is the ability box itself: lit when you can use it now, greyed when you cannot
      const tg = E.tags(u); let abil = null;
      if (assign && u.side === 0 && !ko) {
        if (tw) abil = { state: twOk ? 'ready' : 'off', on: ui.tweak === u.uid, attr: `data-act="tweak" data-uid="${u.uid}"` };
        else if (tg.some(g => g.t === 'swapOnce' || g.t === 'swapSelf' || g.t === 'mover')) { const once = tg.some(g => g.t === 'swapOnce'), ok = canMv && (once ? !u.onceUsed : u.swapR !== b.round) && b.cols.length > 1 && !Object.keys(b.asg[0]).length; abil = { state: ok ? 'ready' : 'off', on: ui.gsw === u.uid, attr: `data-act="gswstart" data-uid="${u.uid}"` }; }
        else if (tg.some(g => g.t === 'swapper')) abil = { state: canMv && u.swapR !== b.round && E.living(b, 1).length > 1 ? 'ready' : 'off', on: !!(ui.swap && ui.swap.uid === u.uid), attr: `data-act="swapstart" data-uid="${u.uid}"` };
      }
      const pf = assign && !waitRoll && u.side === 0 && !ko && ui.die != null ? b.dice[0][ui.die] : 0;
      const dcol1 = null, dbonus = false;
      return card(u, { cw, dieCol: dcol1, dieBonus: dbonus, foe: u.side === 1, ko: koOf(u), hp: hpOf(u), start: (b.stage === 'assign' || b.stage === 'place') ? hpOf(u) : (b.before && b.before[u.uid] != null ? b.before[u.uid] : hpOf(u)), shield: u.shield || 0, sts: stsHtml(u), face, sp: spOn, pf, die, chg: chgOf(u), land: ui.landed === u.uid, heroDie: u.side === 0, dieAttr: !colM && u.side === 0 && assign && !(info && b.fixed && b.fixed[0] && info.die.some(i => b.fixed[0][i])) ? `data-act="unmv" data-uid="${u.uid}"${info && info.die.length === 1 ? ` data-i="${info.die[0]}"` : ''}` : '', mark, ab: abil, recall: '', cls: clsOf(u) + (ui.returning && u.side === 0 && !ko ? ' sel act' : '') + (ui.slide && ui.slide.opts.indexOf(u.uid) >= 0 ? ' sel act' : '') + (movers.has(u.uid) ? (msel === u.uid ? ' sel act' : ' sel') : '') + (yourPlace && ui.psel === u.uid ? ' sel act' : '') + (yourPlace && u.side === 0 && (b.fresh || []).indexOf(u.uid) >= 0 ? ' mov' : '') + (ui.swap && u.side === 1 && !ko ? (ui.swap.picks.indexOf(u.uid) >= 0 ? ' sel act' : ' sel') : ''), pop: popOf(u), attr: ui.returning && u.side === 0 && !ko ? `data-act="recallpick" data-uid="${u.uid}"` : ui.slide && ui.slide.opts.indexOf(u.uid) >= 0 ? `data-act="slide" data-uid="${u.uid}"` : `data-act="unit" data-uid="${u.uid}"` });
    };
    const slotHtml = (ci, side) => {
      const uid = b.cols[ci][side];
      if (uid != null) return unitCard(E.U(b, uid));
      const mok = msel != null && side === 0 && mvs.some(m => m.uid === msel && m.to === ci);
      const ok = yourPlace && selected != null && side === 0 && E.slotsFor(b, 0).some(s => s.join === ci);
      return `<div class="slot${ok || mok ? ' ok' : ''}" style="--cw:${cw}px" ${mok ? `data-act="mslide" data-to="${ci}"` : ok ? `data-act="join" data-col="${ci}"` : ''}>${ok || mok ? '＋' : ''}</div>`;
    };
    const canIns = insAts.length > 0;
    const ins = at => canIns && insAts.indexOf(at) >= 0 ? `<div class="col insc" style="--cw:${cw}px"><div class="slot ghost"></div><div class="slot ok" data-act="ins" data-at="${at}">＋</div></div>` : '';
    let cols = ins(0);
    b.cols.forEach((c, i) => { cols += `<div class="col${i === curCol ? ' cur' : ''}${colM && !placing && [0, 1].every(sd => c[sd] == null || b.acted[c[sd]]) && b.round ? ' acted' : ''}" style="--cw:${cw}px">${slotHtml(i, 1)}${slotHtml(i, 0)}</div>` + ins(i + 1); });
    if (!b.cols.length && !canIns) cols = `<div class="vsl">${placing ? 'Cards go here' : ''}</div>`;
    const heroTray = teamSort(E.handOf(b, 0), hc => hc.hid != null ? hc.hid : hc.uid).map(hc => { const k = hc.hid != null ? hc.hid : hc.uid; return card(hc, { cw: hcw, sel: k === selected, attr: `data-act="tray" data-uid="${k}"` }); }).join('');
    // the bay: your hand while you set the matchups, then the dice
    const hd = b.dice[0], used = E.assignedDice(b, 0);
    // dice that were thrown again come after the others (each group highest first), so they never trade places with the dice you kept
    const diceHtml = !waitRoll && (assign || done || p) && hd.length ? hd.map((v, i) => [v, i]).sort((x, y) => { const lk = (b.locked && b.locked[0]) || {}; return rolling ? x[1] - y[1] : (lk[x[1]] ? 1 : 0) - (lk[y[1]] ? 1 : 0) || y[0] - x[0] || x[1] - y[1]; }).map(([v, i]) => { const tum = rolling && (!ui.rerolled || ui.rerolled.indexOf(i) >= 0); return dieHtml(tum ? '' : v, { sel: ui.die === i, used: !colM && used.has(i), tumble: tum, attr: !colM && assign && !rolling && !(b.fixed && b.fixed[0] && b.fixed[0][i]) ? `data-act="die" data-i="${i}"` : '' }); }).join('') : '';
    let status = '', btns = '';
    const opt = yourPlace && b.pl.optional, canDraw = opt && b.pl.canDraw;
    if (placing) status = (b.sudden ? 'SUDDEN DEATH · ' : '') + (yourPlace && b.mode === 'wild' && b.fcols && E.unmatched(b) && (b.pl.fix || opt) ? 'Everyone needs an opponent' : yourPlace ? (ui.psel != null && !selected ? 'Tap a spot or another card of yours to move it, or drag it back to your hand' : selected != null ? 'Tap a spot' : opt ? (canDraw ? 'Tap the deck, add a card, or Fight!' : (b.mode === 'wild' && E.canExpand(G) ? 'Another card, or Fight!' : 'Drag your cards to rearrange · Fight! when you are happy')) : 'Pick a Pokémon from your hand to put down') : 'Their turn…');
    else if (matching) { status = yourMatch ? (msel != null ? 'Tap the empty spot to slide there' : 'Cards with no opponent may slide next to a lone enemy. Tap one.') : 'They are choosing where to slide…'; btns = yourMatch ? `<button class="btn alt" data-act="mpass">Stay put</button>` : ''; }
    else if (assign && ui.returning) { status = 'Tap the Pokémon to return'; btns = `<button class="btn alt" data-act="retmode">Cancel</button>`; }
    else if (assign && ui.slide) { status = 'Slide a neighbour over to face the opponent? Tap it.'; btns = `<button class="btn alt" data-act="slideno">Leave it empty</button>`; }
    else if (assign && b.copyAsk && b.copyAsk.length) status = `Tap a card for <b>${C[E.U(b, b.copyAsk[0]).id].name}</b> to copy`;
    else if (waitRoll) status = '<span class="rollhint">🎲 Tap anywhere to roll</span>';
    else if (assign && colM) { status = (b.sudden ? 'SUDDEN DEATH · ' : '') + (rolling ? 'Rolling…' : b.dice[0].length ? 'Keep it, or reroll?' : 'Nothing to roll for you here'); }
    else if (assign && ui.returning) { status = 'Tap the Pokémon to return'; btns = `<button class="btn alt" data-act="retmode">Cancel</button>`; }
    else if (assign && ui.slide) { status = 'Slide a neighbour over to face the opponent? Tap it.'; btns = `<button class="btn alt" data-act="slideno">Leave it empty</button>`; }
    else if (assign) { const need = E.living(b, 0).filter(u => !u.skip && !b.asg[0][u.uid]).length; status = (b.sudden ? 'SUDDEN DEATH · ' : '') + (rolling ? 'Rolling…' : ui.tweak != null ? (() => { const g = E.tags(E.U(b, ui.tweak)).find(x => x.t === 'setDie' || x.t === 'turnDie' || x.t === 'addDie') || {}; return g.t === 'turnDie' ? 'Tap a ' + g.from + ' to turn it into a ' + g.to : g.t === 'addDie' ? 'Tap a die to add ' + g.n + ' to it' : 'Tap the die to change to ' + g.v; })() : ui.die != null ? 'Tap a card to give it that ' + b.dice[0][ui.die] : (E.readyToGo(b, 0) ? '✅ All set!<br>Tap here to play the round' : noDecision(b) ? '✅ Nothing to decide!<br>Tap here to play the round' : 'Drag a die onto a card')); }
    else if (asking && b.ask.kind === 'yn') { status = `<b>${C[E.U(b, b.ask.uid).id].name}</b> is attacked by ${C[E.U(b, b.ask.by).id].name} for ${b.ask.n}. Dodge?`; btns = `<button class="btn big" data-act="decide" data-yes="1">Dodge!</button><button class="btn alt" data-act="decide" data-yes="0">Take it</button>`; }
    else if (asking && b.ask.opts && b.ask.kind !== 'alloc' && b.ask.kind !== 'yn') { status = b.ask.pickN ? `Tap <b>${b.ask.pickN}</b> cards (${(ui.pickSet || []).length} chosen)` : 'Choose a target: <b>tap the glowing card</b>'; }
    else if (asking && b.ask.kind === 'alloc') { const left = b.ask.n - Object.values(b.ask.given).reduce((t, v) => t + v, 0); status = `Share ${left} ${b.ask.k === 'a' ? 'attack' : 'heal'} point${left === 1 ? '' : 's'} from <b>${C[E.U(b, b.ask.uid).id].name}</b>: tap a card for each` + (Object.keys(b.ask.given).length ? '<br>' + Object.keys(b.ask.given).map(k => `${C[E.U(b, +k).id].name} ${b.ask.given[k]}`).join(' · ') : ''); }
    else if (asking) status = b.ask.what === 'ditto' ? `Tap whose move ${C[E.U(b, b.ask.uid).id].name} copies` : `Tap who ${C[E.U(b, b.ask.uid).id].name} ${b.ask.k === 'a' ? 'attacks' : b.ask.k === 'b' ? 'blocks for' : 'heals'}`;
    else if (p) status = p.bi < 0 ? 'Here is what everyone rolled…' : (p.cur ? `<b class="phl">${PHASE[p.cur.ph] || ''}</b>` : '');
    else if (done && b.fzAsk && b.fzAsk.length) { const fu = E.U(b, b.fzAsk[0]); status = `❄ <b>${C[fu.id].name}</b> is frozen. It rolled a <b>${fu.lastDie}</b>. Lock that number for next round (no reroll), or let it go?`; btns = `<button class="btn big" data-act="fzkeep" data-uid="${fu.uid}">Lock the ${fu.lastDie}</button><button class="btn alt" data-act="fzlet" data-uid="${fu.uid}">Let it go</button>`; }
    else if (done && E.hauntAsk(b)) { const k = E.hauntAsk(b); status = `<b>${C[E.U(b, k.hid).id].name}</b> can keep an ability — tap one`; btns = k.opts.map(id => `<button class="btn alt" data-act="haunt" data-uid="${id}">Keep ${C[E.U(b, id).id].name}</button>`).join('') + `<button class="btn ghost" data-act="haunt">No thanks</button>`; }
    else if (done) status = `<span class="rollhint">${b.out === 'hero' ? '🏆 You win! Tap anywhere to continue' : b.out === 'gm' ? 'You lose this one. Tap anywhere to continue' : b.out === 'sudden' ? 'Everyone fell! Tap anywhere for sudden death' : '🎲 Tap anywhere to roll'}</span>`;
    if (assign && colM && !waitRoll) {
      const v0 = b.dice[0][0], canRe = !rolling && v0 != null && (b.rr[0] > 0 || b.bonus[0] > 0 || (b.rrFace[0].indexOf(v0) >= 0 && !b.rrUsed[0][0]));
      btns = `${v0 != null && (b.rr[0] > 0 || b.bonus[0] > 0 || b.rrFace[0].length) ? `<button class="btn alt" data-act="reroll" ${canRe ? '' : 'disabled'}>🔄 Reroll</button>` : ''}`;
    } else if (assign && !waitRoll) {
      const lk = (b.locked && b.locked[0]) || {}, freeDice = hd.map((_, i) => i).filter(i => !used.has(i) && !lk[i]);
      const canRe = !rolling && b.rr[0] > 0 && freeDice.length > 0, canFree = !rolling && ui.die != null && !lk[ui.die] && b.rrFace[0].indexOf(hd[ui.die]) >= 0 && !b.rrUsed[0][ui.die];
      btns = `${canAutoAssign(b) && !rolling ? '<button class="btn big" data-act="autoassign">Auto-assign</button>' : ''}${b.rr[0] > 0 ? `<button class="btn alt" data-act="reroll" ${canRe ? '' : 'disabled'}>🔄 Reroll</button>` : ''}${canFree ? '<button class="btn alt" data-act="rerollfree">🔄 Free reroll</button>' : ''}`;
    }
    const nodeB = E.node(b.node), pw = placing ? (NARROW ? 54 : cw) : Math.max(64, Math.min(96, RW - 70));
    const pileHtml = placing && nodeB.kind === 'visitor' ? `<div class="pilebay${canDraw ? ' tappable' : ''}" style="--pw:${pw}px" ${canDraw ? 'data-act="drawdeck"' : ''}>${deckPile(null, { pw, count: b.bill ? b.bill.length : 0, svg: `<svg viewBox="0 0 100 140" width="100%" height="100%"><rect width="100" height="140" fill="#3949ab"/><image href="data:image/png;base64,${D.trainerArt[nodeB.art]}" x="8" y="30" width="84" height="84" style="image-rendering:pixelated"/></svg>`, dk: '#283593' })}</div>` : placing && nodeB.kind === 'loc' ? `<div class="pilebay${canDraw ? ' tappable' : ''}" style="--pw:${pw}px" ${canDraw ? 'data-act="drawdeck"' : ''}>${deckPile(nodeB.loc, { pw, count: E.deckSize(G, nodeB.loc) })}<div class="eye" data-act="eye" data-id="${nodeB.id}" aria-label="What this holds">i</div></div>` : placing && nodeB.kind === 'boss' ? '' : '';
    const autoOk = assign && !colM && b.gmReady && !E.readyToGo(b, 0) && noDecision(b), goReady = assign && !waitRoll && !rolling && !ui.slide && !asking && (colM ? b.gmReady : (E.readyToGo(b, 0) || autoOk) && b.gmReady);
    const canReturn = assign && !colM && !b.rolled && E.living(b, 0).length > 1;
    if (ui.returning && !canReturn) ui.returning = false;
    const fight = opt && !(b.mode === 'wild' && b.fcols && E.unmatched(b)) ? '<button class="btn big" data-act="ready">Fight!</button>' : '';
    const trainerHtml = nodeB.kind !== 'loc' && D.trainerArt && D.trainerArt[nodeB.art || nodeB.id] ? `<div class="trainer"><img class="pix tsp" src="data:image/png;base64,${D.trainerArt[nodeB.art || nodeB.id]}" alt="${esc(nodeB.name)}"><b>${esc(nodeB.name)}</b>${ballsOf(b, 1)}</div>` : '';
    // your hand, fanned out under the board while you place (the same fan as "Your cards"); it flies off when the fight starts
    let fanHtml = '';
    if (placing) {
      const hand = teamSort(E.handOf(b, 0), hc => hc.hid != null ? hc.hid : hc.uid), n = hand.length, Hh = HH, fcw = FCW, step = Math.round(fcw * .62);
      const scr = (n - 1) * step + fcw > innerWidth - 8;          // more cards than fit: a flat row that starts at the left (your strongest first) and slides sideways
      fanHtml = `<div class="pfan${scr ? ' pslide' : ''}" style="height:${Hh}px">${hand.map((hc, i) => { const k = hc.hid != null ? hc.hid : hc.uid, a = scr ? 0 : Math.max(-9, Math.min(9, (i - (n - 1) / 2) * 2.6)), y = Math.round(Math.abs(a) * 1.8) + (k === selected ? -16 : 0);
        return `<div class="pc${k === selected ? ' on' : ''}" style="margin-left:${i ? step - fcw : 0}px;transform:rotate(${a.toFixed(1)}deg) translateY(${y}px);z-index:${k === selected ? 20 : i}">${card(hc, { cw: fcw, sel: k === selected, attr: `data-act="tray" data-uid="${k}"` })}</div>`; }).join('')}</div>`;
      ui.fan = { html: fanHtml, h: Hh };
    }
    const fanAway = !placing && ui.fan ? `<div class="fanaway" style="height:${ui.fan.h}px">${ui.fan.html}</div>` : ''; if (!placing) ui.fan = null;
    if (placing) {
      const tr = nodeB.kind !== 'loc' && D.trainerArt && D.trainerArt[nodeB.art || nodeB.id] ? `<img class="pix" src="data:image/png;base64,${D.trainerArt[nodeB.art || nodeB.id]}" alt=""><b>${esc(nodeB.name)}</b>` : nodeB.kind === 'loc' ? '' : `<b>${esc(nodeB.name)}</b>`;
      const bar = `<button class="ib" data-act="leave" style="${ui.leaveAsk ? 'width:auto;padding:0 12px;font-size:16px;font-weight:800' : ''}" aria-label="Leave">${ui.leaveAsk ? 'Flee?' : '🏃'}</button><button class="ib" data-act="menu" aria-label="Menu">☰</button>`;
      const meHtml = nodeB.kind !== 'loc' ? `<div class="me"><img class="pix" src="data:image/png;base64,${D.trainerArt['PLAYER_B' + (set.avatar || 'M')]}" alt="You">${ballsOf(b, 0)}</div>` : '';
      if (!NARROW) { const stat = /^Pick a Pokémon/.test(status) ? '' : status; return `<div class="bt pl"><div class="board" style="height:${HB}px;width:calc(100% - ${RW}px)">${pileHtml ? `<div class="deckcol">${pileHtml}</div>` : ''}<div class="fieldw">${cols}</div></div><div class="prail" style="top:0;width:${RW}px"><div class="rbar">${bar}</div>${nodeB.kind !== 'loc' ? `${trainerHtml}${meHtml}` : ''}${stat ? `<div class="status small">${stat}</div>` : ''}${fight}</div>${fanHtml}</div>`; }
      return `<div class="bt pl"><div class="phead"><div class="ptr">${tr}</div>${bar}</div><div class="board" style="height:${HB}px">${cols}</div><div class="pstat">${pileHtml}<div class="status">${status}</div>${fight}</div>${fanHtml}</div>`;
    }
    const railIn = placing ? `<div class="status">${status}</div>${fight}<div class="hrow handrow hcol">${heroTray}</div>${pileHtml}` : `<div class="rmid"><div class="status">${status}</div><div class="dice">${diceHtml}</div></div><div class="acts">${btns}</div>`;
    const dw = RW >= 200 ? 78 : RW >= 150 ? 62 : 46;
    return `<div class="bt"><div class="board">${cols}</div><div class="rail${goReady ? ' rgo' : ''}" ${goReady ? 'data-act="go"' : ''} style="width:${RW}px;--dw:${dw}px"><div class="rtop">${canReturn ? `<button class="ib pball${ui.returning ? ' on' : ''}" data-act="retmode" aria-label="Return a Pokémon"><i></i></button>` : ''}<button class="ib" data-act="leave" style="${ui.leaveAsk ? 'width:auto;padding:0 12px;font-size:16px;font-weight:800' : ''}" aria-label="Leave">${ui.leaveAsk ? 'Flee?' : '🏃'}</button><button class="ib" data-act="menu" aria-label="Menu">☰</button></div>${trainerHtml}${railIn}${nodeB.kind !== 'loc' ? `<div class="me"><img class="pix" src="data:image/png;base64,${D.trainerArt['PLAYER_B' + (set.avatar || 'M')]}" alt="You">${ballsOf(b, 0)}</div>` : ''}</div>${fanAway}</div>`;
  }
  // a card is picked in two steps so a quick tap can never choose one by accident: tap it, then OK in the middle of the screen (and a card that is not the strongest asks again)
  // choosing a card to keep: tap a card, then OK (tap it again to let go). Under the cards, never over them.
  function pickBar(r) {
    const k = ui.pickSel, ok = k != null && r.pick && r.pick[k], top = Math.max(...r.pick.map(i => C[i.id].level)), weak = ok && C[r.pick[k].id].level < top;
    return `<div class="pickbar"><button class="btn big" data-act="pickok" ${ok ? '' : 'disabled'}>⚾ Throw a Poké Ball</button>${weak ? `<span class="pwarn">⚠ ${esc(C[r.pick[k].id].name)} is not the highest level here</span>` : ''}</div>`;
  }
  function resultScreen() {
    const r = G.res, nd = E.node(r.node), sdv = E.starterOf(G.starter);
    // the cards you choose between are as big as they can be while ALL of them fit on the screen at once (no scrolling, nothing cut off)
    const fitCw = (n, w, h) => { let best = 120; for (let rows = 1; rows <= 3; rows++) { const per = Math.ceil(n / rows), c = Math.min(Math.floor((w - (per - 1) * 12) / per), Math.floor((h - (rows - 1) * 12) / rows / CH)); if (c > best * (rows > 1 ? 1.12 : 1)) best = c; } return Math.min(best, 420); };          // more rows only when that makes the cards clearly bigger
    const pickN = r.pick ? r.pick.length : r.evolve ? 2 : 0, cw = pickN ? fitCw(pickN, innerWidth - 84, viewH() - (r.pick ? (nd.kind === 'visitor' ? 470 : 360) : 230)) : 230;          // the banner, the leader's speech bubble and the OK bar all share the screen with the cards
    const take = r.pick ? `<div class="hrow" data-seqkey="pick:${G.turn}:${r.node}" style="flex-wrap:wrap;justify-content:center;overflow:visible;gap:12px">${r.pick.map((i, k) => card(i, { cw, sel: ui.pickSel === k, mark: r.have && r.have.indexOf(i.id) >= 0 ? 'You have it' : '', cls: r.have && r.have.indexOf(i.id) >= 0 ? 'owned' : '', attr: r.have && r.have.indexOf(i.id) >= 0 ? '' : `data-act="pickcard" data-i="${k}"` })).join('')}</div>${pickBar(r)}` : (r.took ? `<div class="status">You caught ${esc(C[r.took.id].name)}${r.took.sh ? ' ✨' : ''}!</div><div class="hrow">${card(r.took, { cw })}</div>` : '');
    const evo = r.evolve ? `<div class="status">${esc(C[sdv.levels[r.evolve - 1]].name)} is ready to evolve! Which will it be?</div><div class="hrow" data-seqkey="evo:${G.turn}:${r.node}">${[[sdv.levels[r.evolve - 1], 0], [sdv.evolve[r.evolve], 1]].map(([id, y]) => card({ id, sh: 0 }, { cw, attr: `data-act="evolve" data-yes="${y}"` })).join('')}</div>` : '';
    const lead = r.win && nd.kind === 'visitor' ? `<div class="leadtalk"><img class="pix leadimg" src="data:image/png;base64,${D.trainerArt[nd.art]}" alt="${esc(nd.name)}"><div class="bubble"><b class="who">${esc(nd.name)}</b><p>${r.allHave ? '“Wow, you already have all the evolutions!”' : r.fallback ? '“You have all three already! Here, take an Eevee.”' : '“Take your pick!”'}</p></div></div>` : r.win && nd.kind === 'boss' ? `<div class="leadtalk">${D.trainerArt && D.trainerArt[nd.id] ? `<img class="pix leadimg" src="data:image/png;base64,${D.trainerArt[nd.id]}" alt="${esc(nd.name)}">` : ''}<div class="bubble"><b class="who">${esc(nd.name)}</b><p>“${esc(nd.say || 'Well fought!')}”</p>${r.newDie || r.keepDie ? `<div class="gift">${dieHtml(6, {})}<span>${esc(nd.name)} ${r.newDie ? 'hands you a die' : 'lets you keep the die'}. <i>“${esc(D.dieLine)}”</i></span></div>` : ''}</div></div>` : '';
    if (!r.win) { const st = G.coll.find(c => c.starter) || G.coll[0]; return `<div class="scr kos" data-act="done"><div class="kobox"><div class="kopic"><img class="pix" src="${art(st.id, st.sh)}" alt=""><i>✦</i><i>✦</i><i>✦</i></div><div class="kotxt">You are KO'd!</div><div class="kotap">Tap anywhere to continue</div></div></div>`; }
    const turnsLine = r.turns != null ? `${gameEnd(nd) ? 'You beat the game' : 'You beat ' + esc(nd.name)} in <b>${r.turns} turn${r.turns === 1 ? '' : 's'}</b>${r.newBest ? ' <span class="nb">New best!</span>' : (r.best != null ? ` <span class="pb">(best ${r.best})</span>` : '')}` : '';
    // two screens: first the leader's thanks (what they hand you, how long you took); then what it did for your team (the starter, a new card, a legendary)
    const hasTeam = !!(r.win && (r.levelUp || r.evolve || r.legend || r.pick || r.took));
    const placeOf = id => (D.locations.find(l => l.id === C[id].loc) || {}).name || '';
    const leadFirst = r.win && nd.kind === 'boss';
    if (ui.resFor !== G.turn + ':' + r.node) { ui.resFor = G.turn + ':' + r.node; ui.resStep = leadFirst ? 0 : 1; }
    const dest = G.phase === 'won' ? 'Hall of Fame' : 'Continue';
    if (ui.resStep === 0 && leadFirst) return `<div class="scr" style="overflow:auto"><div class="center" style="justify-content:center;min-height:100%;padding-top:20px"><div class="banner">${gameEnd(nd) ? 'CHAMPION!' : 'Victory!'}</div>${lead}${turnsLine ? `<div class="turnsline">${turnsLine}</div>` : ''}<button class="btn big" data-act="${hasTeam ? 'resnext' : 'done'}">${hasTeam ? 'Continue' : dest}</button></div></div>`;
    const st = G.coll.find(c => c.starter), room = viewH() - 360;          // the banner, the line of text and the button all share the screen with the card
    const one = (c, txt, attr) => `<div class="status">${txt}</div><div class="hrow" style="justify-content:center">${card(c, { cw: Math.max(140, Math.min(360, Math.floor(room / CH), innerWidth - 60)), attr: attr || '' })}</div>`;
    const prevId = (() => { const sd = E.starterOf(G.starter), pl = r.levelUp - 1; return pl >= 1 ? (G.evolved && sd.evolve && sd.evolve[pl] ? sd.evolve[pl] : sd.levels[pl - 1]) : st.id; })();
    const lcw = Math.max(110, Math.min(330, Math.floor(room / CH), Math.floor((innerWidth - 150) / 2)));          // old card, an arrow, the new card
    const lvTxt = r.win && r.levelUp && !r.evolve ? `<div class="status">Your starter grew to level ${lvName(r.levelUp)}!</div><div class="hrow lvrow" style="justify-content:center;align-items:center;gap:16px;flex-wrap:nowrap">${card({ id: prevId, sh: st.sh }, { cw: lcw })}<span class="lvarrow">➜</span>${card({ id: st.id, sh: st.sh }, { cw: lcw, attr: `data-act="zoom" data-only="1" data-uid="${st.uid}"` })}</div>` : '';
    const legTxt = r.win && r.legend ? one(r.legend, `${esc(C[r.legend.id].name)}${r.legend.sh ? ' ✨' : ''} joins your team!`) : '';
    const handBtn = r.pick || r.evolve ? `<button class="mypile respile${ui.coll ? ' away' : ''}" data-act="coll" aria-label="Your cards">${myPile()}</button>` : '';          // while you choose, you can look at the cards you already have
    return `${handBtn}<div class="scr" style="overflow:auto"><div class="center" style="justify-content:center;min-height:100%;padding-top:20px"><div class="banner">${r.pick ? 'Catch one!' : r.evolve ? 'Evolution!' : r.levelUp ? 'Level up!' : gameEnd(nd) ? 'CHAMPION!' : 'Victory!'}</div>
      ${nd.kind === 'visitor' ? lead : ''}${lvTxt}${legTxt}${evo}${take}
      ${r.pick || r.evolve ? '' : `<button class="btn big" data-act="done">${dest}</button>`}</div></div>`;
  }
  function wonScreen() {
    const champTeam = ((G.res && G.res.team && G.res.team.length) ? G.res.team : G.coll.slice(0, 5)).map(i => ({ id: i.id, sh: i.sh })), champCw = Math.max(110, Math.min(300, Math.floor((innerWidth - 24 - (Math.min(champTeam.length, 5) - 1) * 12) / Math.min(champTeam.length, 5)), Math.floor((viewH() - 250) / 1.4 / Math.ceil(champTeam.length / 5))));          // only the cards of the final battle, big
    return `<div class="scr"><div class="center" style="flex:none;padding-top:56px"><div class="banner" style="font-size:54px">CHAMPION!</div><div style="font:800 22px system-ui">You beat the Elite Four and the secret champion in <b>${G.turn} turns</b>.${(scores()[G.size] || {}).game != null ? ` <span class="pb">Best: ${(scores()[G.size] || {}).game}</span>` : ''}</div></div>
      <div class="hrow" data-seqkey="won:${G.turn}" style="flex-wrap:wrap;justify-content:center;overflow:visible;gap:12px;padding:10px 12px">${champTeam.map(i => card(i, { cw: champCw })).join('')}</div><div class="dock" style="flex-direction:row;justify-content:center;gap:12px"><button class="btn big" data-act="keepgoing">Keep playing</button>${HOST.canReplay && HOST.canReplay() ? '<button class="btn big alt" data-act="replay">Watch it again</button>' : ''}<button class="btn big alt" data-act="menu0">Main menu</button></div></div>`;
  }

  // ---- overlays
  // How to Play: a few pictures, one line each (swipe or tap through)
  const spr = (id, sh, px) => `<img class="pix" style="width:${px || 96}px;height:${px || 96}px" src="${art(id, sh)}" alt="">`;
  // How to Play: one screen, three steps (it does not explain everything)
  const helpSheet = () => `<div class="sheet" data-act="closehelp"><div class="box hbox howto" data-stop="1"><h2>How to Play</h2>
    <div class="hstep"><div class="hn">1</div><div class="hvis"><div class="hv">${spr('10', 0, 64)}<div class="vs">VS</div>${spr('4.2', 0, 64)}</div></div><div class="ht"><b>Put your Pokémon down</b><span>Take turns with the wild Pokémon. Each of your cards faces one of theirs.</span></div></div>
    <div class="hstep"><div class="hn">2</div><div class="hvis"><div class="hv">${[3, 6, 1].map(n => dieHtml(n, {})).join('')}<span class="arrow">➜</span><div class="hs hsd">${spr('4.2', 0, 64)}<div class="die small">6</div></div></div></div><div class="ht"><b>Roll the dice and give them out</b><span>Each number is a different move on the card. Then tap the side bar to play the round.</span></div></div>
    <div class="hstep"><div class="hn">3</div><div class="hvis"><div class="hv">${['L1', 'B1', 'B2'].map((id, k) => `${k ? '<span class="arrow">➜</span>' : ''}<div class="hmap"><svg viewBox="0 0 160 120">${sceneOf(E.node(id))}</svg></div>`).join('')}</div></div><div class="ht"><b>Win cards and beat the gym leaders</b><span>Collect Pokémon, earn more dice, and beat Lance to become Champion.</span></div></div>
    <button class="btn" data-act="closehelp">Done</button></div></div>`;
  function menuSheet() {
    const inB = !!G.battle;
    return `<div class="sheet" data-act="closemenu"><div class="box" data-stop="1" style="max-width:420px;display:flex;flex-direction:column;gap:12px"><h2>Menu</h2>
      <button class="btn alt" data-act="help">How to Play</button><button class="btn alt" data-act="settings">Settings</button><button class="btn alt" data-act="dex">Pokédex</button>${inB ? '' : '<button class="btn alt" data-act="records">Hall of Fame</button>'}
      <button class="btn alt" data-act="enginemenu">Undo, online play and more</button><button class="btn" data-act="menu0">Save &amp; main menu</button><button class="btn ghost" data-act="closemenu">Close</button></div></div>`;
  }
  const settingsSheet = () => `<div class="sheet" data-act="closesettings"><div class="box" data-stop="1" style="max-width:460px;display:flex;flex-direction:column;gap:16px"><h2>Settings</h2>
      <div><b style="font-size:19px">Tips</b><div style="display:flex;gap:8px;margin-top:8px">${[[true, 'On'], [false, 'Off']].map(([v, l]) => `<button class="chip${set.tips === v ? ' on' : ''}" data-act="tips" data-v="${v}" style="min-height:48px;font-size:19px">${l}</button>`).join('')}</div></div>
      <div><b style="font-size:19px">You</b><div style="display:flex;gap:8px;margin-top:8px">${[['M', 'Boy'], ['F', 'Girl']].map(([k, l]) => `<button class="chip avc${set.avatar === k ? ' on' : ''}" data-act="avatar" data-v="${k}" style="min-height:60px;font-size:19px;display:flex;align-items:center;gap:6px"><img class="pix" style="width:44px;height:44px" src="data:image/png;base64,${D.trainerArt['PLAYER_' + k]}" alt="">${l}</button>`).join('')}</div></div>
      <div><b style="font-size:19px">Computer</b><div style="display:flex;gap:8px;margin-top:8px">${['easy', 'normal', 'master'].map(x => `<button class="chip${set.ai === x ? ' on' : ''}" data-act="ai" data-v="${x}" style="min-height:48px;font-size:19px">${D.ai[x].label}</button>`).join('')}</div><div class="aiblurb">${esc(D.ai[set.ai].blurb)}</div></div>
      ${ui.resetAsk ? `<div class="status" style="font-size:19px">This deletes ALL your saved games, the Hall of Fame and the Pokédex. It cannot be undone.</div><button class="btn" style="background:#e5383b;color:#fff" data-act="resetgo">Yes, delete everything</button><button class="btn alt" data-act="resetno">No, keep it all</button>` : `<button class="btn alt" data-act="resetask">Reset everything…</button>`}
      <button class="btn" data-act="closesettings">Done</button></div></div>`;
  // your team, left to right: highest level first, then the order you got them (oldest on the left)
  const teamSort = (arr, ord) => arr.slice().sort((a, b) => C[b.id].level - C[a.id].level || ord(a) - ord(b));
  function dexSheet() {
    const by = {}; Object.values(C).forEach(c => { if (c.dex && (!by[c.dex] || c.level < by[c.dex].level)) by[c.dex] = c; });
    const nums = Object.keys(by).map(Number).sort((a, b) => a - b), seen = dexSeen(), cg = lsGet(DEXG) || {};
    const caught = d => Object.values(C).some(c => c.dex === d && cg[c.id]);          // any version of it counts
    const nSeen = nums.filter(d => seen[d]).length, nCaught = nums.filter(caught).length, f = ui.dexFilter || '';
    const shown = nums;          // every Pokémon is always there: a toggle only dims the ones that do not match it
    const cell = d => { const k = !!seen[d], cg1 = caught(d), p = String(d).padStart(3, '0'), dim = f === 'seen' ? !k : f === 'caught' ? !cg1 : false, grey = f === 'caught' && k && !cg1; return `<div class="dxc${k ? ' got' : ''}${dim ? ' dim' : ''}${grey ? ' grey' : ''}"${k ? ` data-act="dexcard" data-dex="${d}"` : ''}>${k && D.art[d] ? `<img class="pix" src="data:image/png;base64,${D.art[d].n}" alt="">` : '<div class="dxq">?</div>'}<small>No. ${p}</small><b>${k ? esc(by[d].name) : '???'}</b></div>`; };
    return `<div class="sheet" data-act="closedex"><div class="box hbox dexbox" data-stop="1" style="max-width:760px;max-height:92vh;overflow:auto"><h2>Pokédex</h2>
      <div class="dxcount"><span>${nSeen} of ${nums.length} seen</span><span><i class="pbi"></i>${nCaught} of ${nums.length} caught</span></div>
      <div class="dxfilter">${[['seen', 'Seen'], ['caught', 'Caught']].map(([k, l]) => `<button class="chip${f === k ? ' on' : ''}" data-act="dexfilter" data-v="${k}">${k === 'caught' ? '<i class="pbi"></i> ' : ''}${l}</button>`).join('')}</div>
      <div class="dxgrid">${shown.map(cell).join('') || '<div class="hcap">Nothing here yet.</div>'}</div><button class="btn" data-act="closedex">Done</button></div></div>`;
  }
  function hofRuns() {
    const runs = hofList().slice().reverse(); if (!runs.length) return '<p class="hcap" style="font-size:18px">Beat Lance to put your team here.</p>';
    return runs.map(r => `<div class="hofr"><div class="hofh"><b>${new Date(r.t).toLocaleDateString()}</b> · <b>${r.turns}</b> turns · ${r.size === 'long' ? 'Extra Long' : 'Regular'}${r.ai ? ' · ' + esc(({ easy: 'Easy', normal: 'Normal', master: 'Hard' })[r.ai] || r.ai) : ''}</div><div class="hofteam">${(r.team || []).map(m => C[m.id] ? `<img class="pix" src="${art(m.id, m.sh)}" alt="${esc(C[m.id].name)}" title="${esc(C[m.id].name)}">` : '').join('')}</div></div>`).join('');
  }
  // tapping a Pokémon: every version of its card side by side. The ordinary one is found in a place; the starter versions only come if you pick that Pokémon as your starter (or grow it). A version you have never had is a silhouette.
  // the arrows in the Pokédex go through the Pokémon you have met, in order
  function dexStep(dir) { const seen = dexSeen(), nums = [...new Set(Object.values(C).map(c => c.dex).filter(Boolean))].sort((a, b) => a - b).filter(d => seen[d]); const i = nums.indexOf(ui.dexCard); if (i < 0 || nums.length < 2) return; ui.dexCard = nums[(i + dir + nums.length) % nums.length]; render(); }
  function dexCardSheet() {
    const cs = Object.values(C).filter(c => c.dex === ui.dexCard).sort((a, b) => (a.loc === 0) - (b.loc === 0) || a.level - b.level); if (!cs.length) return '';
    const own = lsGet(DEXC) || {}, fnd = lsGet(DEXF) || {}, shs = lsGet(DEXS) || {}, cg = lsGet(DEXG) || {}, n = cs.length;
    // every version of the Pokémon: its card, and right beside it (the very same size) the back of the card, i.e. where it is found; a "?" while that is not known
    const W = Math.min(innerWidth, 1100) - 24, Hh = viewH() - 150; let cw = 70;
    for (let r = 1; r <= n; r++) { const per = Math.ceil(n / r), rr = Math.ceil(n / per), c = Math.floor(Math.min(300, (W - (per - 1) * 18 - per * 10) / (2 * per), (Hh - (rr - 1) * 14 - rr * 74) / rr / CH)); if (c > cw) cw = c; }
    if (cw < 120) { const per = W >= 520 ? 2 : 1; cw = Math.floor(Math.min(190, (W - (per - 1) * 18 - per * 10) / (2 * per))); }          // too many to fit on one screen: they scroll
    const legacy = !!dexSeen()[ui.dexCard] && !cs.some(c => own[c.id]);              // an older record without versions: show the ordinary card
    ui.dexShiny = ui.dexShiny || {};
    const box = (inner, bg, act, id) => `<div class="dxback" style="width:${cw}px;height:${Math.round(cw * CH)}px;background:${bg}"${act ? ` data-act="${act}" data-t="loc" data-id="${id}"` : ''}>${inner}</div>`;
    const backOf = l => deckBack(l).replace('<svg ', '<svg style="width:100%;height:100%;display:block" preserveAspectRatio="xMidYMid meet" ');
    const one = c => {
      const have = !!own[c.id] || (legacy && c.loc !== 0 && c === cs.find(x => x.loc !== 0)), sh = !!ui.dexShiny[c.id] && !!shs[c.id], fl = fnd[c.id] || [], got = !!cg[c.id];
      let where;
      if (c.loc === 0) where = box(oakBack().replace('<svg ', '<svg style="width:100%;height:100%;display:block" preserveAspectRatio="xMidYMid meet" '), 'transparent', 'dextip', c.id);
      else if (fl.length) where = `<div class="dxstack" style="width:${cw + (fl.length - 1) * 16}px;height:${Math.round(cw * CH) + (fl.length - 1) * 8}px">${fl.map((l, i) => `<div style="position:absolute;left:${i * 16}px;top:${(fl.length - 1 - i) * 8}px">${box(backOf(l), (DECKC[(D.locations.find(x => x.id === l) || {}).color] || DECKC.blue)[0], 'dextip', c.id)}</div>`).join('')}</div>`;
      else where = box('<div class="dxq2">?</div><div class="dxlab">Location unknown</div>', 'linear-gradient(#37474f,#1c262b)', 'dextip', c.id);
      const chip = (k, ic, name, st, on, act) => `<button class="dxchip${on ? ' on' : ''}" data-act="${act || 'dextip'}" data-t="${k}" data-id="${c.id}"><span class="si">${ic}</span><b>${name}</b><small>${st}</small></button>`;
      const catC = chip('cat', '<i class="pbi"></i>', 'Caught', got ? 'Yes' : 'Not yet', got), shC = chip('shy', '✨', 'Shiny', shs[c.id] ? (sh ? 'Showing' : 'Tap to view') : 'Not yet', !!shs[c.id], shs[c.id] ? 'dexshiny' : 'dextip');
      return `<div class="dxv2"><div class="dxpair">${card({ id: c.id, sh: sh ? 1 : 0 }, { cw, cls: have ? '' : 'sil' })}${where}</div><div class="dxchips">${catC}${shC}</div></div>`;
    };
    return `<div class="sheet" style="z-index:70;flex-direction:column;gap:10px" data-act="closedexcard"><div class="dxvs2" style="max-height:${viewH() - 96}px">${cs.map(one).join('')}</div><div class="hnav"><button class="ib" data-act="dexprev" aria-label="Previous">◀</button><button class="ib" data-act="dexnext" aria-label="Next">▶</button></div>${ui.dexTip ? `<div class="sheet" style="z-index:80" data-act="dextipx"><div class="box" data-stop="1" style="max-width:420px;display:flex;flex-direction:column;gap:12px"><h2>${ui.dexTip.h}</h2><p class="hcap" style="font-size:20px">${ui.dexTip.p}</p><button class="btn" data-act="dextipx">OK</button></div></div>` : ''}</div>`;
  }
  function recordsSheet() {
    const sz = ui.recSize || set.size, rec = scores()[sz] || {}, bosses = D.nodes.filter(n => n.kind === 'boss' && ((!n.elite && !n.final) || rec[n.id] != null || shown(n)));
    const tile = (n, key, label) => `<div class="rectile${rec[key] != null ? ' got' : ''}"><div class="hmap" style="width:100%"><svg viewBox="0 0 160 120">${n ? sceneOf(n) : finaleScene()}</svg></div><b>${esc(label)}</b><div class="recn">${rec[key] != null ? rec[key] + '<small> turns</small>' : '—'}</div></div>`;
    return `<div class="sheet" data-act="closerec"><div class="box hbox" data-stop="1" style="max-width:640px"><h2>Hall of Fame</h2>
      <div class="hofl">${hofRuns()}</div>
      <p class="hcap" style="font-size:18px">Your fewest turns. A turn is one challenge, won or lost.</p>
      <div class="recgrid">${tile(null, 'game', 'Beat the game')}${bosses.map(n => tile(n, n.id, n.name)).join('')}</div>
      <button class="btn" data-act="closerec">Done</button></div></div>`;
  }
  const collSorted = () => teamSort(G.coll, c => c.uid);
  // tapping a card in your collection fills the screen with it (the same card, as big as the screen allows)
  function zoomSheet() {
    const list = collSorted(), c = list.find(x => x.uid === ui.zoom); if (!c) return '';
    const cw = Math.max(200, Math.min(760, innerWidth - 24, Math.floor((innerHeight - 130) / CH)));
    return `<div class="sheet" style="z-index:60" data-act="closezoom"><div data-stop="1" data-zc="${c.id}">${card(c, { cw })}</div>${ui.zoomOnly ? '' : `<div class="hnav"><button class="ib" data-act="zprev">◀</button><button class="btn" data-act="closezoom">Close</button><button class="ib" data-act="znext">▶</button></div>`}</div>`;
  }
  // your cards: picked up from the pile and splayed across the table like a hand; tap one to see it big, tap the table to put them back
  function collSheet() {
    const list = collSorted(), n = list.length, cw = Math.max(170, Math.min(230, Math.floor(innerHeight * .6 / CH), Math.floor(innerWidth * .5)));
    const step = cw * .66;
    const cards = list.map((c, i) => { const a = Math.max(-11, Math.min(11, (i - (n - 1) / 2) * 2.4)), y = Math.round(Math.abs(a) * 2.2);
      return `<div class="hc" data-rot="${a.toFixed(1)}" data-y="${y}" style="margin-left:${i ? Math.round(step - cw) : 0}px;transform:rotate(${a.toFixed(1)}deg) translateY(${y}px)"><div class="hci">${card(c, { cw, attr: `data-act="zoom" data-uid="${c.uid}"` })}</div></div>`; }).join('');
    return `<div class="handov" data-act="handclose"><div class="handf" style="--cw:${cw}px">${cards}</div></div>`;
  }
  // the cards are picked up from the pile in the corner and dealt out; each one starts exactly where the pile is (upright, pile-sized) and settles into its place in the fan
  function handFly(cs, back) {
    const pile = document.querySelector('.mypile'); if (!pile) return false;
    const hf = document.querySelector('.handf'); if (hf) { const sl = hf.scrollLeft; hf.classList.add('fly'); hf.style.transform = sl ? `translateX(${-sl}px)` : ''; }      // let the cards fly over the whole screen, the top bar included (not clipped to the row)
    const pr = pile.getBoundingClientRect(), pcx = pr.left + pr.width / 2, pcy = pr.top + pr.height / 2, n = cs.length;
    cs.forEach((c, i) => {
      const inner = c.firstElementChild, r = inner.getBoundingClientRect(), rot = +c.dataset.rot, th = rot * Math.PI / 180, sx = pcx - (r.left + r.width / 2), sy = pcy - (r.top + r.height / 2);
      const lx = sx * Math.cos(th) + sy * Math.sin(th), ly = -sx * Math.sin(th) + sy * Math.cos(th), s = pr.width / r.width;       // the pile's offset, in the rotated frame of the card's slot in the fan
      const away = `translate(${lx}px,${ly}px) rotate(${-rot}deg) scale(${s})`;
      const an = inner.animate(back ? [{ transform: 'none' }, { transform: away }] : [{ transform: away }, { transform: 'none' }], back
        ? { duration: 380, delay: (n - 1 - i) * 30, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }
        : { duration: 760, delay: i * 90, easing: 'cubic-bezier(.2,.85,.3,1.05)', fill: 'backwards' });
      if (!back && i === n - 1) an.onfinish = () => { const hf = document.querySelector('.handf'); if (hf) { hf.classList.remove('fly'); hf.style.transform = ''; } };      // the last card has landed: the row scrolls again
    });
    return true;
  }
  function handOpen() {
    const cs = [...document.querySelectorAll('.handf .hc')]; if (!cs.length || !cs[0].firstElementChild.animate) return;
    const ov = document.querySelector('.handov'); if (ov) ov.animate([{ background: 'rgba(0,0,0,0)' }, { background: 'rgba(0,0,0,.42)' }], { duration: 300, fill: 'backwards' });
    handFly(cs, false);
  }
  function handClose(done) {
    const cs = [...document.querySelectorAll('.handf .hc')]; if (!cs.length || !cs[0].firstElementChild.animate || !handFly(cs, true)) { done(); return; }
    const ov = document.querySelector('.handov'); if (ov) ov.animate([{ background: 'rgba(0,0,0,.42)' }, { background: 'rgba(0,0,0,0)' }], { duration: 240, fill: 'forwards' });
    setTimeout(() => { const p = document.querySelector('.mypile'); if (p) p.classList.remove('away'); }, 200);      // the pile is back as soon as the first card lands on it
    setTimeout(done, 230 + cs.length * 14 + 30);
  }
  // the eye on a gym leader: how their team came about
  // the info on a location: what is still in its deck, by type
  // the full info on a place (tapped on the map): its piles and everything still in it, by type. Inside a gym leader's info (ui.eyeBack) it is shorter: just the elements the place started with, and how many.
  function deckInfoSheet(n) {
    const draw = G.decks[n.loc] || [], disc = G.discard[n.loc] || [], by = {}; draw.concat(disc).forEach(id => { const t = C[id].type; by[t] = (by[t] || 0) + 1; });
    const tyRows = m => Object.keys(m).sort((a, b) => m[b] - m[a] || (a < b ? -1 : 1)).map(t => { const e = el(t); return `<div class="eyerow" style="--c:${e.color}"><div class="tyb" style="background:${e.color}">${e.icon}</div><div><b>${esc(t)}</b></div><div class="tycount">${m[t]}</div></div>`; }).join('');
    if (ui.eyeBack) {
      const m0 = (G.deck0 && G.deck0[n.loc]) || by;
      return `<div class="sheet" data-act="closeeye"><div class="box hbox" data-stop="1" style="height:auto;max-height:92vh;overflow:auto"><h2>${esc(n.name)}</h2>
        <div class="bigpile">${deckPile(n.loc, { pw: 120, count: 1, nobadge: true })}</div>
        <div class="eyelist">${tyRows(m0) || '<div class="hcap">Nothing here.</div>'}</div><button class="btn alt" data-act="eyeback">‹ Back</button></div></div>`;
    }
    return `<div class="sheet" data-act="closeeye"><div class="box hbox locinfo" data-stop="1"><div class="infoi">i</div><h2>${esc(n.name)}</h2>
      <div class="locrow"><div class="loccol"><div class="bigpile">${deckPile(n.loc, { pw: 200, count: draw.length + disc.length })}</div>
      <div class="piles"><div class="pbox"><b>${draw.length}</b><span>in the draw pile</span></div><div class="pbox"><b>${disc.length}</b><span>in the discard pile</span></div></div>
      <p class="hcap" style="font-size:17px">When the draw pile runs out, the discard pile is shuffled back in.</p></div>
      <div class="loccol"><div class="hcap" style="font-size:19px"><b>${lvRange(n.loc)}</b> · every card here, by type</div><div class="eyelist locgrid">${tyRows(by) || '<div class="hcap">Nothing left here.</div>'}</div></div></div></div></div>`;
  }
  // a slot that holds one of several trainers: how many there could be, and the ones you have met (tap one for its info)
  function slotSheet(k) {
    const sl = TRSLOTS[k], seen = seenTr(), art = id => D.trainerArt && D.trainerArt[id];
    const cells = sl.ids.map(id => { const n = E.node(id); return seen[id] ? `<button class="slotc" data-act="slotinfo" data-id="${id}"><img class="pix" src="data:image/png;base64,${art(id)}" alt=""><b>${esc(n.name)}</b></button>` : `<div class="slotc unk"><div class="q">?</div><b>?</b></div>`; }).join('');
    return `<div class="sheet" data-act="closeeye"><div class="box hbox" data-stop="1" style="height:auto;max-width:560px"><div class="infoi">i</div><h2>${esc(sl.name)}</h2><p style="font:700 20px system-ui;margin:4px 0 12px">One of <b>${sl.ids.length}</b> possible trainers. You will find out who when it opens.</p><div class="slotrow">${cells}</div><p class="hcap" style="font-size:16px;margin-top:10px">${sl.ids.filter(id => seen[id]).length ? 'Tap one you have met to see their team.' : 'You have not met any of them yet.'}</p><button class="btn" data-act="closeeye">OK</button></div></div>`;
  }
  function eyeSheet() {
    const n = E.node(ui.eye); if (n.kind === 'loc') return deckInfoSheet(n);
    if (!ui.slotBack && slotOf(n) && slotHidden(n)) return slotSheet(slotOf(n));
    if (n.kind === 'visitor') { const d = D.specials.defs[n.special] || {}; return `<div class="sheet" data-act="closeeye"><div class="box hbox" data-stop="1" style="height:auto;max-width:520px"><div class="infoi">i</div>${D.trainerArt && D.trainerArt[n.art] ? `<img class="pix infospr" src="data:image/png;base64,${D.trainerArt[n.art]}" alt="">` : ''}<h2>${esc(n.name)}</h2><p class="hcap" style="font-size:21px">${esc(d.info || d.say || '')}</p></div></div>`; }
    // a trainer: just the backs of their cards, in the order they play (a card you have seen them put down is face up)
    const team = (G.bosses[n.id] || []).slice(), pool = ((G.seenCards || {})[n.id] || []).slice(), seenIdx = ui.gseen = [];
    const slotsT = team.map(i => { const k = pool.findIndex(c => c.id === i.id && !!c.sh === !!i.sh); if (k >= 0) { pool.splice(k, 1); return { i, seen: true }; } return { i, seen: false }; });
    // everything as big as the screen allows, in proportion: the picture about a third of the height, the name a fifth of the picture, then the cards in as few rows as keep them biggest
    const nT = Math.max(1, slotsT.length), Wa = Math.min(innerWidth * .96, 1000) - 72, Hs = viewH() * .92, gap = 12;
    const S = Math.round(Math.max(150, Math.min(320, innerWidth * .42, Hs * .3))), nameH = Math.round(Math.max(34, Math.min(54, S / 5.2))), budget = Hs - S - nameH * 1.5 - 70;
    let cellW = 40; for (let r = 1; r <= 3; r++) { const per = Math.ceil(nT / r), w = Math.floor(Math.min(250, (Wa - (per - 1) * gap) / per, (budget - (r - 1) * gap) / r / 1.42)); if (w > cellW) cellW = w; }
    const cw = Math.floor(cellW / 1.128);
    const cells = slotsT.map(({ i, seen }) => {
      const c = C[i.id];
      if (seen) return `<div class="gcell" style="width:${cellW}px">${card({ id: i.id, sh: i.sh }, { cw, attr: `data-act="gzoom" data-k="${seenIdx.push({ id: i.id, sh: i.sh }) - 1}"` })}</div>`;
      if (c.trainerLegend) return `<div class="gcell" style="width:${cellW}px"><div class="gback"><div class="pilebay" style="--pw:${cellW}px">${legendBack(cellW)}</div></div></div>`;
      const ln = D.nodes.find(q => q.loc === c.loc); return `<div class="gcell" style="width:${cellW}px">${ln ? `<div class="gback tap" style="--pw:${cellW}px" data-act="eyeloc" data-id="${ln.id}" aria-label="${esc(ln.name)}">${deckPile(c.loc, { pw: cellW, count: 1, nobadge: true })}</div>` : `<div class="gback"><div class="pilebay" style="--pw:${cellW}px">${deckPile(null, { pw: cellW, count: 1, nobadge: true, dk: '#4527a0', svg: '<svg viewBox="0 0 100 140" width="100%" height="100%"><rect width="100" height="140" fill="#4527a0"/><text x="50" y="86" text-anchor="middle" font-size="56">⭐</text></svg>' })}</div></div>`}</div>`;
    }).join('');
    return `<div class="sheet" data-act="closeeye"><div class="box hbox" data-stop="1" style="height:auto;max-height:92vh;overflow:hidden;max-width:96vw;padding-left:14px;padding-right:14px">${ui.slotBack ? '<button class="btn alt" data-act="slotback" style="align-self:flex-start;min-height:44px">‹ Back</button>' : ''}${trainerScene(n.id) ? `<svg class="tscene" style="width:${S}px;height:${S}px;border-radius:${Math.round(S / 9)}px" viewBox="0 0 160 160" role="img" aria-label="${esc(n.name)}">${trainerScene(n.id)}</svg>` : D.trainerArt && D.trainerArt[n.id] ? `<img class="pix infospr" src="data:image/png;base64,${D.trainerArt[n.id]}" alt="${esc(n.name)}">` : ''}<h2 style="font-size:${nameH}px;line-height:1.1;margin:6px 0 4px">${esc(n.name)}</h2>
      <div class="gline" style="gap:${gap}px!important;flex-wrap:wrap!important">${cells}</div></div></div>`;
  }
  // any card, big (a long press anywhere, or a tap that would do nothing else); tap a part to have it explained, tap outside to close
  function bigSheet() {
    if (!ui.big || !C[ui.big.id]) return '';
    const cw = Math.max(200, Math.min(700, innerWidth - 24, Math.floor((innerHeight - 90) / CH)));
    return `<div class="sheet" style="z-index:85" data-act="bigclose"><div data-stop="1" data-zc="${ui.big.id}">${card({ id: ui.big.id, sh: ui.big.sh }, { cw })}</div></div>`;
  }
  // tapping a part of a big card says what it is and does
  const offWord = (o, k) => o === 0 ? (k === 'a' ? 'the card across' : 'itself') : Math.abs(o) === 1 ? (k === 'a' ? 'the opposing card in the column to the ' : 'the ally in the column to the ') + (o < 0 ? 'left' : 'right') : (k === 'a' ? 'the opposing card ' : 'the ally ') + Math.abs(o) + ' columns to the ' + (o < 0 ? 'left' : 'right');
  const spW = (sp, k) => { if (!sp) return ''; if (sp.pick) return k === 'a' || k === 's' ? ` any ${sp.pick} enemy cards` : ` any ${sp.pick} of your cards`; const grp = g => g.map(o => offWord(o, k)).join(' and '); return sp.spread ? ' split among ' + grp(sp.opts.flat().filter((x, i, a) => a.indexOf(x) === i)) : sp.all ? ' ' + grp(sp.opts[0]) : ' ' + sp.opts.map(grp).join(', or ') + ' (your choice)'; };
  function moveWords(str) {
    if (/^Use the 6 move/i.test(str)) return 'Metronome: use the 6 move of the card across from it. If no card is across, nothing happens.';
    const mv = E.parseMove(str); if (!mv) return '';
    const words = f => {
      const n = f.n, pre = f.bonus ? 'Also ' : '';
      if (f.k === 'a') return pre + `${f.pierce ? 'pierces' : 'deals'} ${n} damage to` + spW(f.spec, 'a') + (f.pierce ? ' (blocks and counters cannot stop it)' : '') + (f.drain ? ', then heals itself for the damage it really dealt' : '') + ((f.sts || []).length ? '; every card it hits is also ' + f.sts.map(x => ({ poison: 'poisoned', stun: 'stunned', freeze: 'frozen' }[x])).join(' and ') : '');
      if (f.k === 'h') return pre + `heals ${n} on` + spW(f.spec, 'h') + ' (and removes every status)';
      if (f.k === 'b') return (f.counter ? `counters ${n}: soaks up to ${n} damage aimed at` : `blocks ${n} damage aimed at`) + spW(f.spec, 'b') + (f.counter ? ' and sends it back to the attacker' : '');
      if (f.k === 'd') return `takes ${n} recoil damage itself (it cannot be blocked)`;
      if (f.k === 's') return f.self ? { poison: 'poisons itself', stun: 'stuns itself', sleep: 'falls asleep (Rest)', freeze: 'freezes itself' }[f.st] : { poison: 'poisons', stun: 'stuns', sleep: 'puts to sleep', freeze: 'freezes' }[f.st] + spW(f.spec, 'a');
      if (f.k === 'o') return 'dodges: the first attack against it this round misses completely';
      if (f.k === 'g') return 'charges' + (f.spec.opts[0].length > 1 || f.spec.opts[0][0] !== 0 ? ' its neighbours' : ' itself') + ': next round every number goes up by 1';
      return '';
    };
    return mv.clauses.map(cl => 'This card ' + cl.map(words).filter(Boolean).join(', and ')).join('<br>— or —<br>');
  }
  function explain(id, p, i) {
    const c = C[id], e = el(c.type);
    if (p === 'mv') { const str = c.moves[+i - 1], nm = E.moveName(c, +i); return { h: `Move on a ${i}${nm ? ': ' + esc(nm) : ''}`, p: str ? `${moveWords(str)}<br><br>It is used when this card's die shows <b>${i}</b>.${c.movEls && c.movEls[+i - 1] ? '<br>Its colour: ' + el(c.movEls[+i - 1][0].toUpperCase() + c.movEls[+i - 1].slice(1)).icon + ' ' + c.movEls[+i - 1] + ' (a move of the element it hits is twice as good against a card weak to it).' : ''}` : 'No move on this number: the card does nothing.' }; }
    if (p === 'ab') { const dt = c.ability && D.abilityDetails && D.abilityDetails[String(c.ability).trim()]; return { h: 'Ability', p: c.ability ? `<b>${abText(c.ability)}</b>${dt ? `<br><br>${abText(dt)}` : ''}` : 'This card has no ability.' }; }
    if (p === 'hp') return { h: '♥ Health', p: `${c.hp} health. At 0 the card is knocked out when the round ends. Everyone is back at full health for the next battle.` };
    if (p === 'el') return { h: `${e.icon} ${esc(c.type)}`, p: `This card is ${esc(c.type)}. A heal move the same element as the card it heals is twice as good, and so is a counter against an attack of its own element.` };
    if (p === 'wk') return { h: `Weak to ${esc(c.weak)}`, p: D.elements[c.weak] ? `Attacks of the ${esc(c.weak)} element do double damage to this card.` : (c.weak === 'Enemy Heals' ? 'This card is weak to healing: an enemy heal can be aimed at it and hurts it for double.' : '') };
    return null;
  }
  const expSheet = () => ui.exp ? `<div class="sheet" style="z-index:95" data-act="expx"><div class="box" data-stop="1" style="max-width:440px;display:flex;flex-direction:column;gap:12px"><h2>${ui.exp.h}</h2><p class="hcap" style="font-size:20px">${ui.exp.p}</p><button class="btn" data-act="expx">OK</button></div></div>` : '';
  // a leader's card you have seen, big, with arrows to the other cards seen
  function gzoomSheet() {
    const l = ui.gseen || [], c = l[ui.gz]; if (!c) return '';
    const cw = Math.max(200, Math.min(760, innerWidth - 24, Math.floor((innerHeight - 130) / CH)));
    return `<div class="sheet" style="z-index:70" data-act="gzclose"><div data-stop="1" data-zc="${c.id}">${card({ id: c.id, sh: c.sh }, { cw })}</div><div class="hnav">${l.length > 1 ? '<button class="ib" data-act="gzprev">◀</button>' : ''}<button class="btn" data-act="gzclose">Close</button>${l.length > 1 ? '<button class="ib" data-act="gznext">▶</button>' : ''}</div></div>`;
  }
  function chipSheet() {
    const n = E.slots(G);
    return `<div class="sheet" data-act="closechip"><div class="box hbox" style="height:auto;max-width:520px"><div class="infoi">i</div><h2>🎲 ×${n}</h2>
      <p class="hcap" style="font-size:22px">This is how many dice you have, which is how many Pokémon you may use at once. Defeat gym leaders to earn more.</p></div></div>`;
  }
  function legendSheet() {
    const n = G.notes[0]; if (!n) return '';
    if (n.indexOf('visitor:') === 0) { const d = D.specials.defs[n.slice(8)]; if (!d) return ''; return `<div class="sheet" data-act="clearnote"><div class="banner">${esc(d.name)} is here!</div><img class="pix" style="width:224px;height:224px" src="data:image/png;base64,${D.trainerArt[d.art]}" alt=""><div style="font:800 24px system-ui;max-width:520px;text-align:center">${esc(d.say || '')}</div><button class="btn big" data-act="clearnote">Go see ${esc(d.name)}!</button></div>`; }
    if (n === 'rivals') { const f = G.final || 'F2', nm = E.node(f).name; return `<div class="sheet" data-act="clearnote"><div class="banner">${esc(nm)} is here!</div><div style="display:flex;gap:18px"><img class="pix" style="width:150px;height:150px" src="data:image/png;base64,${D.trainerArt[f]}" alt=""></div><div style="font:800 24px system-ui;max-width:520px;text-align:center">You beat the Elite Four! ${esc(nm)} heard and came to challenge you. ${nm} is waiting on the Indigo Plateau.</div><button class="btn big" data-act="clearnote">Go see ${esc(nm)}!</button></div>`; }
    if (n.indexOf('legend:') !== 0) return '';
    const id = n.slice(7), c = C[id];
    return `<div class="sheet" data-act="clearnote"><div class="banner">A legendary was spotted!</div><img class="pix" style="width:224px;height:224px" src="${art(id, 0)}" alt=""><div style="font:800 24px system-ui">${esc(c.name)} is hiding at ${esc(D.locations.find(l => l.id === c.loc).name)}</div><button class="btn big" data-act="clearnote">Go find it!</button></div>`;
  }
  // ---------------------------------------------------------------- render
  function flicker() {                                    // the dice tumble, their faces flickering until they settle
    return;          // a rolling die shows no number at all: only the final result
    const els = [...document.querySelectorAll('.die.tumble')]; if (!els.length) return;
    const iv = setInterval(() => { if (!ui.rolling || Date.now() > ui.rolling) { clearInterval(iv); return; } els.forEach(x => { if (x.firstChild) x.firstChild.textContent = 1 + Math.floor(Math.random() * 6); }); }, 70);
  }
  function render() {
    if (!$app) return;
    const camAt = HOST.place ? HOST.place(ui, G) : null; if (camAt !== null) HOST.camBefore($app, camAt);
    let h = '';
    if (ui.screen === 'new' || ui.screen === 'menu' || !G) h = menuScreen();
    else if (G.phase === 'map') h = mapScreen();
    else if (G.phase === 'battle') h = battleScreen();
    else if (G.phase === 'result') h = resultScreen();
    else if (G.phase === 'won') h = wonScreen();
    if (G && G.notes.length && ui.screen === 'play' && G.phase === 'map') h += legendSheet();
    if (ui.coll) h += collSheet();
    if (ui.zoom != null) h += zoomSheet();
    if (ui.eye) h += eyeSheet();
    if (ui.chip && ui.screen === 'play' && G && G.phase === 'map') h += chipSheet();
    if (ui.records) h += recordsSheet();
    if (ui.dex) h += dexSheet();
    if (ui.dex && ui.dexCard) h += dexCardSheet();
    if (ui.more) h += moreSheet();
    if (ui.slots) h += slotsSheet();
    if (ui.slotView != null) { const sv = saves().find(q => q.slot === ui.slotView); if (sv) { const cw = Math.max(110, Math.min(170, Math.floor((Math.min(innerWidth, 760) - 60) / 4))); h += `<div class="sheet" style="z-index:75" data-act="closeslotteam"><div class="box hbox" data-stop="1" style="height:auto;max-height:92vh;overflow:auto;max-width:96vw"><h2>${esc((D.starters.find(x => x.key === sv.starter) || {}).name || 'Game')}'s cards</h2><div class="cgrid">${teamSort(sv.coll, c => c.uid).map(c => card(c, { cw })).join('')}</div><button class="btn" data-act="closeslotteam">Close</button></div></div>`; } }
    if (ui.gz != null && ui.eye) h += gzoomSheet();
    if (G && G.battle && G.battle.lend && ui.lendSeen !== G.turn && !ui.help && !ui.menu) { const nd1 = E.node(G.battle.node), art1 = D.trainerArt && D.trainerArt[nd1.id]; h += `<div class="sheet" style="z-index:65" data-act="lendok">${art1 ? `<img class="pix" style="width:140px;height:140px" src="data:image/png;base64,${art1}" alt="">` : ''}<div class="box" data-stop="1" style="max-width:440px;text-align:center"><h2>${esc(nd1.name)}</h2><p class="hcap" style="font-size:21px">You only have ${E.slots(G)} ${E.slots(G) === 1 ? 'die' : 'dice'} here. You can use ${G.battle.lend === 1 ? 'this one' : 'these'} for this battle.${D.rules.diceRewards.some(g => g.indexOf(nd1.id) >= 0) ? ' If you win, just keep it!' : ''}</p><button class="btn big" data-act="lendok">🎲 Thanks!</button></div></div>`; }
    h += bigSheet();
    h += expSheet();
    if (ui.menu) h += menuSheet();
    if (ui.settings) h += settingsSheet();
    if (ui.help) h += helpSheet();
    if (ui.sigSay) h += `<div class="tip tipoak sigsay"><img class="oak pix tipimg" src="data:image/png;base64,${D.trainerArt[ui.sigSay.art]}" alt="${esc(ui.sigSay.name)}"><div class="tipt"><b>${esc(ui.sigSay.name)}</b><span>“${esc(ui.sigSay.line)}”</span><button class="btn" data-act="sigok">OK</button></div></div>`;
    if (ui.tip) h += `<div class="tip tipoak">${oakImg('tipimg')}<div class="tipt"><b>Professor Oak</b><span>${esc(ui.tip.text)}</span><button class="btn" data-act="tipok">OK</button></div></div>`;
    if (ui.toast) h += `<div class="toast">${esc(ui.toast)}</div>`;
    const oldHand = document.querySelector('.handrow'), oldRect = oldHand && oldHand.getBoundingClientRect(), oldHtml = oldHand && oldHand.innerHTML;
    const oldPileEl = document.querySelector('.pilebay'), oldPileRect = oldPileEl && oldPileEl.getBoundingClientRect(), oldPileHtml = oldPileEl && oldPileEl.outerHTML;
    const dxTop = (document.querySelector('.dexbox') || {}).scrollTop;
    markDex(); $app.innerHTML = h; animateAfterRender(); if (dxTop) { const nb = document.querySelector('.dexbox'); if (nb) nb.scrollTop = dxTop; }
    { const ms = Date.now(), gd = -(ms % 2600) / 1000 + 's', td = -(ms % 1600) / 1000 + 's'; document.querySelectorAll('.card.shiny .art, .shw').forEach(e => { e.style.setProperty('--gd', gd); e.style.setProperty('--td', td); }); }      // a redraw must not restart the shine flicker(); toyMount();
    if (oldPileEl && !document.querySelector('.pilebay') && G && G.battle && G.battle.stage !== 'place') {        // done drawing: the pile flies away with the rest of your hand
      const pg = document.createElement('div'); pg.innerHTML = oldPileHtml; const pe = pg.firstChild; pe.style.cssText += `;position:fixed;left:${oldPileRect.left}px;top:${oldPileRect.top}px;width:${oldPileRect.width}px;z-index:36;pointer-events:none;right:auto;bottom:auto`; document.body.appendChild(pe);
      pe.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(60vw,40vh) rotate(24deg) scale(.5)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).onfinish = () => pe.remove(); setTimeout(() => pe.remove(), 1000);
    }
    if (oldHand && !document.querySelector('.handrow') && G && G.battle && G.battle.stage !== 'place') {        // the rest of your hand flies away
      const gh = document.createElement('div'); gh.className = 'handghost hrow'; gh.style.cssText = `position:fixed;left:${oldRect.left}px;top:${oldRect.top}px;width:${oldRect.width}px;height:${oldRect.height}px;z-index:35;pointer-events:none`; gh.innerHTML = oldHtml; document.body.appendChild(gh);
      gh.animate([{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(70%)', opacity: 0 }], { duration: 550, easing: 'ease-in', fill: 'forwards' }).onfinish = () => gh.remove(); setTimeout(() => gh.remove(), 900);
    }
    if (ui.handOpen) { ui.handOpen = false; handOpen(); }
    const onMenu = ui.screen === 'new' || ui.screen === 'menu' || !G, mapNow = !!(document.querySelector('.mapin') && (onMenu || (ui.screen === 'play' && G.phase === 'map')));
    if (mapNow && !ui.wasMap) mapIntro(); else if (mapNow && ui.wasMenu && !onMenu) mapZoomIn(); ui.wasMap = mapNow; ui.wasMenu = onMenu;
    const oldPile = document.querySelector('.pilebay');
    if (ui.pileFrom && document.querySelector('.pilebay .pile')) {                      // the deck you picked glides from the map to its place on the table
      const pl = document.querySelector('.pilebay .pile'), r = pl.getBoundingClientRect(), f = ui.pileFrom; ui.pileFrom = null;
      pl.animate([{ transform: `translate(${f.left + f.width / 2 - (r.left + r.width / 2)}px,${f.top + f.height / 2 - (r.top + r.height / 2)}px) scale(${f.width / r.width})` }, { transform: 'none' }], { duration: 950, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    { const pf = document.querySelector('.pfan.pslide'); if (pf) { pf.scrollLeft = ui.fanX || 0; const edges = () => { pf.classList.toggle('fl', pf.scrollLeft > 4); pf.classList.toggle('fr', pf.scrollLeft < pf.scrollWidth - pf.clientWidth - 4); }; edges(); pf.onscroll = () => { ui.fanX = pf.scrollLeft; edges(); }; } else ui.fanX = 0; }
    if (ui.drawFly != null) { const k = ui.drawFly; ui.drawFly = null; drawFly(k); }
    { const mw = document.querySelector('.mapwrap'); if (mw && !mw.classList.contains('mmapbox')) { const k = +mw.dataset.k || 1; if (ui.mapX == null) { const f = D.nodes.find(q => q.kind === 'boss' && !G.done[q.id] && E.unlocked(G, q)); ui.mapX = f ? Math.max(0, (20 + f.stage * 190 + 95) * k - innerWidth / 2) : 0; } mw.scrollLeft = ui.mapX; mw.onscroll = () => { ui.mapX = mw.scrollLeft; }; mw.onpointerdown = ev => { if (ev.pointerType !== 'mouse') return; const x0 = ev.clientX, s0 = mw.scrollLeft; let moved = false; const mv = e2 => { if (Math.abs(e2.clientX - x0) > 5) moved = true; if (moved) mw.scrollLeft = s0 - (e2.clientX - x0); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (moved) ui.dragged = Date.now(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); }; } }
    if (ui.zoomFrom) { const bd = document.querySelector('.board'); if (bd) bd.animate([{ transform: 'scale(' + ui.zoomFrom + ')' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' }); ui.zoomFrom = null; }
    if (camAt !== null) HOST.camAfter($app, camAt);
  }

  // ---------------------------------------------------------------- taps
  const A = {
    continue() { const l = saves(); if (l.length > 1) { ui.slots = true; ui.delAsk = null; render(); return; } HOST.load(l[0].slot); },
    load(el) { const g = saves().find(s => s.slot === +el.dataset.slot); if (!g) return; ui.slots = false; HOST.load(g.slot); },
    slotteam(el) { ui.slotView = +el.dataset.slot; render(); }, closeslotteam() { ui.slotView = null; render(); },
    dextip(el) { const c = C[el.dataset.id], k = el.dataset.t, own = lsGet(DEXG) || {}, fnd = (lsGet(DEXF) || {})[c.id] || [], shs = lsGet(DEXS) || {};
      ui.dexTip = k === 'loc' ? { h: '📍 Location', p: c.loc === 0 ? 'This version is a starter. It only comes to you if you choose it (or grow it) as your starter.' : fnd.length ? 'You have met this card in the wild at the places shown underneath.' : 'You have not met this card in the wild yet, so its place is still unknown.' }
        : k === 'cat' ? { h: 'Caught', p: own[c.id] ? 'This card has been in your collection.' : 'You have not had this card in your collection yet. Beating one in a fight only counts as seeing it.' }
        : { h: '✨ Shiny', p: shs[c.id] ? 'You have had a shiny one of these.' : 'You have never had a shiny version of this card. When you do, this tile lets you view it.' }; render(); },
    dextipx() { ui.dexTip = null; render(); },
    lendok() { ui.lendSeen = G.turn; render(); },
    expx() { ui.exp = null; render(); },
    resetask() { ui.resetAsk = true; render(); }, resetno() { ui.resetAsk = false; render(); },
    resetgo() { try { Object.keys(localStorage).filter(k => k.indexOf(HOST.store) === 0).forEach(k => localStorage.removeItem(k)); } catch (e) { /* nothing to clear */ } location.reload(); },
    legmark() { const id = E.hidingLegend(G); if (!id) return; ui.exp = { h: '✨ A legendary is hiding', p: esc(C[id].name) + ' was spotted at ' + esc(D.locations.find(l => l.id === C[id].loc).name) + '. Find it there and it can be yours.' }; render(); },
    gzoom(el) { ui.gz = +el.dataset.k; render(); }, gzclose() { ui.gz = null; render(); },
    gzprev() { const n = (ui.gseen || []).length; ui.gz = (ui.gz + n - 1) % n; render(); }, gznext() { const n = (ui.gseen || []).length; ui.gz = (ui.gz + 1) % n; render(); },
    closeslots() { ui.slots = false; ui.delAsk = null; render(); },
    delslot(el) { const i = +el.dataset.slot; if (ui.delAsk !== i) { ui.delAsk = i; render(); return; } HOST.del(i); ui.delAsk = null; if (!saves().length) ui.slots = false; render(); },
    new() {
      if (freeSlot() < 0) { ui.slots = true; ui.full = true; ui.delAsk = null; render(); return; }
      ui.seed = ui.seed || (Date.now() % 2147483647); ui.pickSt = null; ui.screen = 'new'; render();
    },
    pickst(el) { ui.pickSt = el.dataset.k; document.querySelectorAll('.oakst .card').forEach(c => c.classList.toggle('sel', c === el)); const b = document.getElementById('startbtn'); if (b) { b.dataset.k = ui.pickSt; b.disabled = false; } },          // the choice is only marked; Start begins
    menu0() { ui.menu = false; ui.newAsk = false; ui.slots = false; ui.seed = null; if (ui.screen === 'play') { HOST.home(); return; } ui.screen = 'menu'; render(); },
    more() { ui.more = true; render(); }, closemore() { ui.more = false; render(); },
    help() { ui.help = true; ui.more = false; ui.helpPage = 0; ui.menu = false; render(); }, closehelp() { ui.help = false; render(); },
    hnext() { ui.helpPage = Math.min(HELP.length - 1, (ui.helpPage || 0) + 1); render(); }, hprev() { ui.helpPage = Math.max(0, (ui.helpPage || 0) - 1); render(); },
    avatar(el) { set.avatar = el.dataset.v; lsSet(SET, set); document.querySelectorAll('.avc').forEach(x => x.classList.toggle('on', x.dataset.v === set.avatar)); },
    ai(el) { set.ai = el.dataset.v; lsSet(SET, set); if (G && ui.screen === 'play') HOST.move('ai', { level: set.ai }); document.querySelectorAll('.chip[data-act=ai]').forEach(x => x.classList.toggle('on', x.dataset.v === set.ai)); document.querySelectorAll('.aiblurb').forEach(x => { x.textContent = D.ai[set.ai].blurb; }); },
    size(el) { set.size = el.dataset.v; lsSet(SET, set); render(); },
    tips(el) { set.tips = el && el.dataset.v ? el.dataset.v === 'true' : !set.tips; lsSet(SET, set); render(); },
    settings() { ui.settings = true; ui.menu = false; ui.more = false; render(); }, closesettings() { ui.settings = false; ui.resetAsk = false; render(); },
    starter(el) { const seed = ui.seed; ui.seed = null; HOST.start({ starter: el.dataset.k, ai: set.ai, seed }); },
    dex() { ui.dex = true; ui.more = false; ui.menu = false; render(); }, closedex() { ui.dex = false; ui.dexCard = null; render(); }, dexcard(el) { ui.dexCard = +el.dataset.dex; render(); }, dexfilter(el) { ui.dexFilter = ui.dexFilter === el.dataset.v ? '' : el.dataset.v; render(); }, dexshiny(el) { ui.dexShiny = ui.dexShiny || {}; ui.dexShiny[el.dataset.id] = !ui.dexShiny[el.dataset.id]; render(); },
    dexprev() { dexStep(-1); }, dexnext() { dexStep(1); }, closedexcard() { ui.dexCard = null; render(); },
    records() { ui.records = true; ui.more = false; ui.menu = false; render(); }, closerec() { ui.records = false; render(); }, recsize(el) { ui.recSize = el.dataset.v; render(); },
    eye(el) { ui.eye = el.dataset.id; ui.slotBack = null; render(); }, slotinfo(el) { ui.slotBack = ui.eye; ui.eye = el.dataset.id; render(); }, slotback() { ui.eye = ui.slotBack; ui.slotBack = null; render(); }, closeeye() { ui.eye = null; ui.eyeBack = null; ui.gz = null; render(); }, chipinfo() { ui.chip = true; render(); }, closechip() { ui.chip = false; render(); },
    zoom(el) { ui.zoom = +el.dataset.uid; ui.zoomOnly = !!el.dataset.only; render(); }, closezoom() { ui.zoom = null; ui.zoomOnly = false; render(); },
    zprev() { const l = collSorted(), i = l.findIndex(c => c.uid === ui.zoom); ui.zoom = l[(i + l.length - 1) % l.length].uid; render(); },
    znext() { const l = collSorted(), i = l.findIndex(c => c.uid === ui.zoom); ui.zoom = l[(i + 1) % l.length].uid; render(); },
    menu() { ui.menu = true; render(); }, closemenu() { ui.menu = false; render(); }, enginemenu() { ui.menu = false; render(); HOST.engineMenu(); },
    coll() { ui.coll = true; ui.menu = false; ui.handOpen = true; render(); }, closecoll() { ui.coll = false; render(); },
    handclose() { if (ui.handClosing) return; ui.handClosing = true; handClose(() => { ui.handClosing = false; ui.coll = false; render(); }); },
    grp(el) { toast(el.dataset.req); },
    eyeloc(el) { ui.eyeBack = ui.eye; ui.eye = el.dataset.id; render(); }, eyeback() { ui.eye = ui.eyeBack; ui.eyeBack = null; render(); },
    node(el) {
      const n = E.node(el.dataset.id);
      if (slotOf(n) && slotHidden(n)) return toast(n.final ? 'A mystery opponent: beat Lance first' : 'A mystery opponent: beat Giovanni first');
      if (!E.unlocked(G, n)) return toast(reqMsg(n));
      if (n.kind !== 'loc' && n.kind !== 'visitor' && G.done[n.id]) return toast('You already beat them!');
      if (ui.sweeping) return;
      if (n.kind === 'loc' && !E.deckSize(G, n.loc)) return toast('That deck is empty');
      sweepAway(el, () => { ui.sweeping = false; try { if (act({ t: 'go', node: n.id })) resetSel(); } finally { render(); } });
    },
    ready() { act({ t: 'ready' }); },
    leave() { if (!ui.leaveAsk) { ui.leaveAsk = true; render(); setTimeout(() => { if (ui.leaveAsk) { ui.leaveAsk = false; render(); } }, 3000); return; } ui.leaveAsk = false; act({ t: 'forfeit' }); },
    drawdeck() { act({ t: 'drawwild' }); },
    recall(el) { const k = +el.dataset.uid; if (ui.recall === k) { ui.recall = null; const so = E.slideOpts(G.battle, k); if (so.length) { ui.slide = { uid: k, opts: so }; render(); } else act({ t: 'recall', uid: k }); } else { ui.recall = k; render(); } },
    retmode() { ui.returning = !ui.returning; ui.slide = null; render(); },
    recallpick(el) { const k = +el.dataset.uid; ui.returning = false; const so = E.slideOpts(G.battle, k); if (so.length) { ui.slide = { uid: k, opts: so }; render(); } else act({ t: 'recall', uid: k }); },
    slide(el) { const sl = ui.slide; ui.slide = null; if (sl) act({ t: 'recall', uid: sl.uid, slide: +el.dataset.uid }); }, slideno() { const sl = ui.slide; ui.slide = null; if (sl) act({ t: 'recall', uid: sl.uid }); },
    tray(el) {
      if (!(G.battle && G.battle.pl && G.battle.pl.side === 0)) return;                 // not your turn yet
      const k = +el.dataset.uid; ui.sel = ui.sel === k ? null : k;
      if (ui.sel != null) { const sl = E.slotsFor(G.battle, 0); if (sl.length === 1 && !(sl[0].join != null && weakVs(k, sl[0].join))) { ui.sel = null; act(Object.assign({ t: 'place', side: 0, uid: k }, sl[0])); return; } }     // one spot: no need to tap it
      render();
    },
    join(el) {
      if (ui.psel != null && ui.sel == null) { const u0 = ui.psel; ui.psel = null; act({ t: 'rearrange', side: 0, uid: u0, join: +el.dataset.col }); return; }          // a card of yours that is already down: tap it, then tap another spot
      const uid = ui.sel, b0 = G.battle, col = +el.dataset.col, foeU = b0 && b0.cols[col] && b0.cols[col][1] != null ? E.U(b0, b0.cols[col][1]) : null, hid = b0 && b0.hcards && b0.hcards[uid] ? b0.hcards[uid].id : (E.U(b0, uid) || {}).id;
      if (foeU && hid && !(ui.weakAsk && ui.weakAsk.uid === uid && ui.weakAsk.col === col) && String(C[hid].weak).toLowerCase() === C[foeU.id].type.toLowerCase()) {          // a card that is weak to the element of the card it would face: are you sure?
        ui.weakAsk = { uid, col }; toast(`${C[hid].name} is weak to ${C[foeU.id].type} (${C[foeU.id].name} is ${C[foeU.id].type}). Are you sure? Tap the spot again, or pick another card.`); return;
      }
      ui.weakAsk = null; ui.sel = null; if (act({ t: 'place', side: 0, uid, join: col })) { const u = E.U(G.battle, uid); if (u && u.sh) burst(uid); } },
    ins(el) { const uid = ui.sel; ui.sel = null; if (act({ t: 'place', side: 0, uid, at: +el.dataset.at })) { const u = E.U(G.battle, uid); if (u && u.sh) burst(uid); } },
    die(el) { const i = +el.dataset.i; if (ui.tweak != null) { const uid = ui.tweak; ui.tweak = null; act({ t: 'tweak', side: 0, uid, die: i }); return; } ui.die = ui.die === i ? null : i; render(); },
    unit(el) {
      const b = G.battle, u = E.U(b, +el.dataset.uid); if (!u) return;
      if (b.copyAsk && b.copyAsk.length && !u.ko) { act({ t: 'copy', uid: b.copyAsk[0], tgt: u.uid }); return; }          // Ditto: tap the card to copy
      if (b.stage === 'place' && u.side === 0 && b.pl && b.pl.side === 0 && ui.psel != null && ui.psel !== u.uid && (b.fresh || []).indexOf(u.uid) >= 0) { const u0 = ui.psel; ui.psel = null; act({ t: 'rearrange', side: 0, uid: u0, join: E.colIdx(b, u.uid) }); return; }          // tap one placed card, then another: they swap
      if (b.stage === 'place' && u.side === 0 && b.pl && b.pl.side === 0 && ((b.fresh || []).indexOf(u.uid) >= 0 || b.pl.fix)) { ui.psel = ui.psel === u.uid ? null : u.uid; render(); return; }          // a card you may still take back: a tap only lights it up; drag it to your hand to take it back, or to another spot to move it
      if (b.stage === 'match' && b.mt && b.mt.side === 0) { const mv = E.matchMoves(b, 0).filter(m => m.uid === u.uid); if (mv.length) { ui.msel = ui.msel === u.uid ? null : u.uid; render(); return; } }
      if (b.ask && b.ask.kind === 'yn') return;
      if (b.ask && b.ask.kind === 'alloc') { if (b.ask.opts.some(o => o[0] === u.uid) && act({ t: 'alloc', tgt: u.uid })) { const p = ui.play; if (p && !b.ask) { absorbEvents(); p.waiting = false; nextBeat(); } else if (!p && !b.ask) startPlay(); } return; }
      if (b.ask && (!ui.play || ui.play.waiting)) {                                 // an "or": settled on this card's turn
        if (b.ask.pickN) {          // "pick N": tap the cards one by one; the Nth tap sends them all
          if (!b.ask.opts.some(o => o.indexOf(u.uid) >= 0)) return;
          const sel = ui.pickSet = ui.pickSet || [], k = sel.indexOf(u.uid); if (k >= 0) sel.splice(k, 1); else sel.push(u.uid);
          if (sel.length >= b.ask.pickN) { const tg = sel.slice(); ui.pickSet = null; if (act({ t: 'choose', tgts: tg })) { const p = ui.play; if (p) { absorbEvents(); p.waiting = false; nextBeat(); } else startPlay(); } else render(); } else render();
          return;
        }
        if (b.ask.opts.some(o => o.indexOf(u.uid) >= 0) && act({ t: 'choose', tgt: u.uid })) { const p = ui.play; if (p) { absorbEvents(); p.waiting = false; nextBeat(); } else startPlay(); }
        return;
      }
      if (ui.gsw != null && b.stage === 'assign' && u.side === 0 && u.uid !== ui.gsw && !u.ko) { const g0 = ui.gsw; ui.gsw = null; act({ t: 'gswap', uid: g0, with: u.uid }); return; }
      if (ui.swap && b.stage === 'assign' && u.side === 1 && !u.ko) {                  // Abra: tap two of theirs
        const sw = ui.swap, i = sw.picks.indexOf(u.uid); if (i >= 0) sw.picks.splice(i, 1); else sw.picks.push(u.uid);
        if (sw.picks.length === 2) { ui.swap = null; act({ t: 'swap', side: 0, uid: sw.uid, a: sw.picks[0], b: sw.picks[1] }); } else render();
        return;
      }
      if (b.stage === 'assign' && u.side === 0 && ui.die != null && !u.ko) {
        if (act({ t: 'assign', side: 0, uid: u.uid, die: ui.die })) { ui.die = null; ui.landed = u.uid; setTimeout(() => { ui.landed = null; }, 700); }
      } else { ui.big = { id: u.id, sh: u.sh }; render(); }          // nothing else to do with this card: show it big
    },
    bigclose() { ui.big = null; render(); },
    fzkeep(el) { act({ t: 'freeze', uid: +el.dataset.uid, keep: true }); if (!(G.battle.fzAsk && G.battle.fzAsk.length)) scheduleNext(); }, fzlet(el) { act({ t: 'freeze', uid: +el.dataset.uid, keep: false }); if (!(G.battle.fzAsk && G.battle.fzAsk.length)) scheduleNext(); },
    mslide(el) { const uid = ui.msel; ui.msel = null; act({ t: 'matchslide', side: 0, uid, to: +el.dataset.to }); render(); }, mpass() { ui.msel = null; act({ t: 'matchpass', side: 0 }); },
    unmv(el) { const b = G.battle; if (b.stage === 'assign') act({ t: 'unassign', side: 0, uid: +el.dataset.uid }); },
    decide(el) { if (act({ t: 'decide', yes: el.dataset.yes === '1' })) { const p = ui.play; if (p) { absorbEvents(); p.waiting = false; nextBeat(); } else startPlay(); } },
    mv(el) { act({ t: 'move', side: 0, uid: +el.dataset.uid, dir: +el.dataset.dir }); },
    swapstart(el) { const k = +el.dataset.uid; ui.swap = ui.swap && ui.swap.uid === k ? null : { uid: k, picks: [] }; render(); },
    haunt(el) { act({ t: 'haunt', uid: el.dataset.uid == null ? null : +el.dataset.uid }); },
    gswstart(el) { const k = +el.dataset.uid; ui.gsw = ui.gsw === k ? null : k; render(); },
    autoassign() { if (canAutoAssign(G.battle)) { ui.die = null; autoAssign(); save(); render(); } },
    reroll() {
      const b0 = G.battle; if (b0.colMode) { ui.rerolled = [0]; ui.rolling = Date.now() + 680; if (act({ t: 'reroll', side: 0 })) { setTimeout(() => { ui.rolling = 0; render(); }, 730); } else ui.rolling = 0; return; }
      // every die not on a card yet is thrown again, together; they are locked in after that
      const b = G.battle, used = E.assignedDice(b, 0), lk = (b.locked && b.locked[0]) || {}, set = b.dice[0].map((_, i) => i).filter(i => !used.has(i) && !lk[i]);
      ui.rerolled = set; ui.die = null; ui.rolling = Date.now() + 680;          // the dice must already be tumbling when the new numbers first appear on screen
      if (act({ t: 'reroll', side: 0, all: true })) setTimeout(() => { ui.rolling = 0; render(); }, 730); else ui.rolling = 0;
    },
    rerollfree() { if (ui.die == null) return; const rd = ui.die; ui.rerolled = [rd]; ui.die = null; ui.rolling = Date.now() + 680; if (act({ t: "reroll", side: 0, die: rd })) setTimeout(() => { ui.rolling = 0; render(); }, 730); else ui.rolling = 0; },
    tweak(el) { const uid = +el.dataset.uid, u = E.U(G.battle, uid), g = u && E.tags(u).find(x => x.t === 'setDie' || x.t === 'turnDie' || x.t === 'addDie'); if (g && !G.battle.colMode) { ui.tweak = ui.tweak === uid ? null : uid; render(); return; } act({ t: 'tweak', side: 0, uid }); },
    go() { if (ui.die != null || ui.tweak != null) { ui.die = null; ui.tweak = null; render(); return; } if (act({ t: '_go' })) startPlay(); },
    skip() { skipPlay(); },
    next() { ui.die = null; act({ t: 'next' }); },
    pickcard(el) { const k = +el.dataset.i; ui.pickSel = ui.pickSel === k ? null : k; render(); }, pickok() { const k = ui.pickSel; if (k == null) return; catchThrow(k); },
    take(el) { act({ t: 'take', i: +el.dataset.i }); },
    evolve(el) { act({ t: 'evolve', yes: el.dataset.yes === '1' }); },
    replay() { HOST.replay(); },
    keepgoing() { ui.mapX = null; HOST.keepgoing(); },
    resnext() { ui.resStep = 1; render(); },
    done() { ui.mapX = null; if (act({ t: 'done' })) render(); },
    forfeit() { ui.menu = false; act({ t: 'forfeit' }); },
    sigok() { ui.sigSay = null; render(); },
    tipok() { ui.tip = null; render(); if (G && G.battle && G.battle.stage === 'resolved') scheduleNext(); },
    clearnote() { HOST.move('clearnote'); },
  };
  // dragging a die: it follows your finger, and drops into the art area of the card it lands on
  let drag = null;
  const dropTarget = (x, y) => { const t = document.elementFromPoint(x, y), c = t && t.closest('.card[data-act=unit]'); if (!c || !G || !G.battle) return null; const u = E.U(G.battle, +c.dataset.uid); return u && u.side === 0 && !u.ko && G.battle.stage === 'assign' ? { c, u } : null; };
  const endDrag = () => { if (drag && drag.ghost) drag.ghost.remove(); if (drag && drag.el) drag.el.classList.remove('lifted'); document.querySelectorAll('.dropok').forEach(x => x.classList.remove('dropok')); drag = null; };
  document.addEventListener('pointerdown', ev => { if (!HOST.owns(ev.target)) return;
    const d = ev.target.closest('.die[data-act=die], .dbadge[data-act=unmv][data-i]'); if (!d || (ui.rolling && Date.now() < ui.rolling)) return;
    drag = { i: +d.dataset.i, x: ev.clientX, y: ev.clientY, moved: false, el: d, ghost: null, from: d.classList.contains('dbadge') ? +d.dataset.uid : null };      // a die in the tray, or the die on a card (lift it to move it or put it back)
  });
  document.addEventListener('pointermove', ev => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 8) {
      drag.moved = true; let g;
      if (drag.from != null) { g = document.createElement('div'); g.className = 'die'; g.textContent = G.battle.dice[0][drag.i]; } else { g = drag.el.cloneNode(true); g.classList.remove('sel'); g.removeAttribute('data-act'); }
      g.classList.add('ghost'); document.body.appendChild(g); drag.ghost = g; drag.el.classList.add('lifted');
    }
    if (!drag.moved) return;
    drag.ghost.style.left = (ev.clientX - 33) + 'px'; drag.ghost.style.top = (ev.clientY - 33) + 'px';
    document.querySelectorAll('.dropok').forEach(x => x.classList.remove('dropok')); const t = dropTarget(ev.clientX, ev.clientY); if (t) t.c.classList.add('dropok');
  });
  document.addEventListener('pointerup', ev => {
    if (!drag) return; const d = drag; const t = d.moved ? dropTarget(ev.clientX, ev.clientY) : null; endDrag();
    if (!d.moved) return;
    ui.dragged = Date.now();
    if (t && t.u.uid === d.from) { render(); return; }                                       // put back where it was
    if (t && act({ t: 'assign', side: 0, uid: t.u.uid, die: d.i })) { ui.die = null; ui.landed = t.u.uid; setTimeout(() => { ui.landed = null; }, 700); }
    else if (!t && d.from != null) act({ t: 'unassign', side: 0, uid: d.from });            // dropped anywhere but on a card: the die goes back to the tray
    else render();
  });
  document.addEventListener('pointercancel', endDrag);
  // placing: drag a card from your hand onto a spot; drag one you have just put down back to your hand (takes it back) or onto another spot (moves it)
  let pd = null;
  document.addEventListener('pointerdown', ev => { if (!HOST.owns(ev.target)) return;
    const b = G && G.battle; if (!b || b.stage !== 'place' || !b.pl || b.pl.side !== 0 || ui.big) return;
    const c = ev.target.closest && ev.target.closest('.card[data-act=tray], .card[data-act=unit]'); if (!c) return;
    let key = +c.dataset.uid, from = null;
    if (c.dataset.act === 'unit') { const u = E.U(b, key); if (!u || u.side !== 0 || u.ko || !((b.fresh || []).indexOf(u.uid) >= 0 || b.pl.fix)) return; from = u.uid; }
    pd = { key, from, x: ev.clientX, y: ev.clientY, moved: false, ghost: null, origin: null, slide: !!c.closest('.pfan.pslide') };
  });
  document.addEventListener('pointermove', ev => {
    if (!pd) return;
    if (!pd.moved) {
      if (Math.hypot(ev.clientX - pd.x, ev.clientY - pd.y) < 10) return;
      if (pd.slide && Math.abs(ev.clientX - pd.x) > Math.abs(ev.clientY - pd.y) * 0.8) { pd = null; return; }          // a sideways swipe in a long hand slides the hand; lifting a card out is an upward/downward drag
      pd.moved = true; const b = G.battle;
      let src;
      if (pd.from != null) { pd.origin = b.cols.findIndex(c => c[0] === pd.from); ui.psel = null; src = document.querySelector('.card[data-act=unit][data-uid="' + pd.from + '"]'); if (src) src.style.opacity = '.35'; }          // a card already down is dragged where it is: it only moves when you let go (a spot, another of your cards, or your hand)
      else { ui.sel = pd.key; ui.psel = null; render(); src = document.querySelector('.card[data-act=tray][data-uid="' + pd.key + '"]'); }
      if (!src) { pd = null; return; }
      const g = src.cloneNode(true); g.removeAttribute('data-act'); g.classList.add('cghost'); const r = src.getBoundingClientRect(); g.style.width = r.width + 'px'; g.style.height = r.height + 'px'; pd.w = r.width; pd.h = r.height; document.body.appendChild(g); pd.ghost = g;
    }
    if (!pd || !pd.ghost) return;
    pd.ghost.style.left = (ev.clientX - pd.w / 2) + 'px'; pd.ghost.style.top = (ev.clientY - pd.h / 2) + 'px';
    document.querySelectorAll('.dropok').forEach(x => x.classList.remove('dropok')); const t = document.elementFromPoint(ev.clientX, ev.clientY), sl = t && (t.closest('[data-act=join], [data-act=ins]') || (pd.from != null ? swapTarget(t) : null)); if (sl) sl.classList.add('dropok');
  });
  // dropping a placed card on another of your cards from this phase swaps them
  const swapTarget = t => { const c = t && t.closest && t.closest('.card[data-act=unit]'); if (!c || !G.battle) return null; const b = G.battle, u = E.U(b, +c.dataset.uid); return u && u.side === 0 && !u.ko && (b.fresh || []).indexOf(u.uid) >= 0 && (!pd || u.uid !== pd.from) ? c : null; };
  const endPd = () => { if (pd && pd.ghost) pd.ghost.remove(); document.querySelectorAll('.dropok').forEach(x => x.classList.remove('dropok')); pd = null; };
  document.addEventListener('pointerup', ev => {
    if (!pd) return; const d = pd; const t = d.moved ? document.elementFromPoint(ev.clientX, ev.clientY) : null; endPd(); if (!d.moved) return;
    ui.dragged = Date.now(); const sl = t && t.closest('[data-act=join], [data-act=ins]');
    if (d.from != null) {          // moving a card that is already down
      const b = G.battle; ui.sel = null; ui.noAuto = false;
      if (sl && sl.dataset.act === 'join') { act({ t: 'rearrange', side: 0, uid: d.from, join: +sl.dataset.col }); return; }
      const sw = (pd = d, swapTarget(t)); pd = null;
      if (sw) { act({ t: 'rearrange', side: 0, uid: d.from, join: E.colIdx(b, +sw.dataset.uid) }); return; }
      if (sl && sl.dataset.act === 'ins') { const before = new Set(b.hand[0]); if (act({ t: 'pickup', uid: d.from })) { const nb = G.battle.hand[0].find(h => !before.has(h)); ui.sel = nb; A.ins(sl); } return; }
      if (t && t.closest('.pfan, .handrow')) { act({ t: 'pickup', uid: d.from }); return; }
      render(); return;
    }
    ui.sel = d.key;
    if (sl) { A[sl.dataset.act](sl); return; }
    if (t && t.closest('.pfan, .handrow')) { ui.sel = null; render(); return; }          // back in your hand
    if (d.from != null && d.origin != null && d.origin >= 0 && G.battle.cols[d.origin] && E.slotsFor(G.battle, 0).some(x => x.join === d.origin)) { A.join({ dataset: { col: d.origin } }); return; }          // dropped nowhere: it goes back where it was
    ui.sel = null; render();
  });
  document.addEventListener('pointercancel', endPd);
  // ---- the Crystal-style entrance: only the Pokémon inside the card moves (one shared squash-and-hop, about 0.4 s)
  const POPKF = [{ transform: 'translateY(45%) scale(.15,.05)', opacity: 0, offset: 0 }, { transform: 'translateY(-16%) scale(1.14,.88)', opacity: 1, offset: .5 }, { transform: 'translateY(0) scale(.94,1.08)', opacity: 1, offset: .76 }, { transform: 'none', opacity: 1, offset: 1 }];
  const bounceSprite = img => { if (!img || !img.animate) return Promise.resolve(); img.style.transformOrigin = '50% 100%'; return img.animate(POPKF, { duration: 420, easing: 'ease-out' }).finished.catch(() => {}); };          // fallback for a Pokémon without Crystal frames
  // the real Crystal animation of the Pokémon in every card (frames cut from the original sprite sheet, original timings): its entrance followed by its idle loop, repeated for as long as the card is on screen. One animation everywhere.
  const hashOf = k => { let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return h; };
  const loopOf = A => A.enter.concat(A.idle), cycleOf = A => loopOf(A).reduce((a, x) => a + x[1], 0) || 1;
  const animOf = el => { const c = C[el.dataset.cid], A = c && D.anim && D.anim[c.dex]; return A && A[+el.dataset.csh ? 's' : 'n'] ? A : null; };
  // `once`: the short battle-entrance animation, played a single time (a card on the battlefield, from the moment it is placed); otherwise the full animation (entrance + idle) is played, then the Pokémon rests for as long as it played, and again. `restart` = start from the first frame.
  function attachLoop(card, restart, key, now, once) {
    const img = card && card.querySelector && card.querySelector('.art img'); if (!img || card.classList.contains('ko') || card.classList.contains('cghost')) return false;
    const A = animOf(card); if (!A) { if (restart) bounceSprite(img); return false; }
    if (!img.animate || img.offsetWidth < 40) return false;
    ui.sprT = ui.sprT || {}; const seq = once ? A.enter : loopOf(A), len = seq.reduce((a, x) => a + x[1], 0) || 1, tot = once ? len : len * 2;
    if (restart || ui.sprT[key] == null) ui.sprT[key] = now - (restart || once ? 0 : (hashOf(key) % tot));
    const elapsed = now - ui.sprT[key]; if (once && elapsed >= len) return false;          // already done: the still picture stays
    const art = img.parentElement, old = art.querySelector('.canim'); if (old) old.remove();
    const bw = A.box[2], bh = A.box[3], W = img.offsetWidth, H = img.offsetHeight, k = Math.min(W / bw, H / bh), fs = A.w * k;          // the still picture is the first frame's visible part at the bottom centre of the square: the frames sit exactly over it
    const d = document.createElement('div'); d.className = 'canim';
    d.style.cssText = `position:absolute;left:${img.offsetLeft + (W - bw * k) / 2 - A.box[0] * k}px;top:${img.offsetTop + (H - bh * k) - A.box[1] * k}px;width:${fs}px;height:${fs}px;background:url(data:image/png;base64,${A[+card.dataset.csh ? 's' : 'n']}) 0 0/${fs}px ${fs * A.f}px no-repeat;image-rendering:pixelated;pointer-events:none`;
    art.appendChild(d); img.style.visibility = 'hidden';
    let t = 0; const kf = seq.map(([f, ms]) => { const o = { offset: t / tot, backgroundPositionY: -f * fs + 'px', easing: 'steps(1, jump-end)' }; t += ms; return o; });
    if (t < tot) kf.push({ offset: t / tot, backgroundPositionY: '0px', easing: 'steps(1, jump-end)' }); kf.push({ offset: 1, backgroundPositionY: '0px' });
    const an = d.animate(kf, { duration: tot, iterations: once ? 1 : Infinity }); an.currentTime = once ? elapsed : elapsed % tot;
    if (once) an.onfinish = () => { d.remove(); img.style.visibility = ''; };
    return true;
  }
  // cards that come in one at a time: each one starts its loop when it appears and the next comes in after one whole cycle (half a cycle for the catch choices); a tap shows them all
  function runSeq() {
    const box = document.querySelector('[data-seqkey]'); if (!box) { ui.seq = null; return; }
    const key = box.dataset.seqkey; if (!ui.seq || ui.seq.key !== key) ui.seq = { key, shown: 0, running: false }; const S = ui.seq;
    [...box.querySelectorAll('.card')].forEach((c, i) => { if (i >= S.shown) c.style.visibility = 'hidden'; });
    if (S.running || S.shown >= box.querySelectorAll('.card').length) return; S.running = true;
    const step = () => { const bx = document.querySelector('[data-seqkey="' + key + '"]'); if (!bx || ui.seq !== S) { S.running = false; return; } const cs = [...bx.querySelectorAll('.card')]; if (S.shown >= cs.length) { S.running = false; return; }
      const c = cs[S.shown++]; c.style.visibility = ''; const A = animOf(c); attachLoop(c, true, cardKey(c, S.shown - 1), performance.now());
      setTimeout(step, A ? Math.round(cycleOf(A) * (/^pick:/.test(key) ? .5 : 1)) : 500); };
    step();
  }
  function skipSeq() { const S = ui.seq; if (!S || !S.running) return false; const box = document.querySelector('[data-seqkey]'); S.running = false; if (box) { const cs = [...box.querySelectorAll('.card')]; S.shown = cs.length; cs.forEach(c => { c.style.visibility = ''; }); } return true; }
  const cardKey = (el, n) => el.dataset.act === 'unit' && el.dataset.uid ? 'u' + G.turn + ':' + el.dataset.uid : el.closest('[data-seqkey]') ? 'q' + el.closest('[data-seqkey]').dataset.seqkey + ':' + n : el.closest('[data-zc]') ? 'z:' + el.dataset.cid + ':' + el.dataset.csh : 'c' + el.dataset.cid + ':' + el.dataset.csh + ':' + n;
  // after every draw: every card on screen plays its loop; a card placed (or moved) on the table, or one that has just become the big one, starts from its first frame; a plain redraw carries on seamlessly
  function animateAfterRender() {
    ui.animBoot = true; ui.animSeq = ui.animSeq || {}; const now = performance.now(), fresh = new Set();
    const b = G && G.battle; if (b) document.querySelectorAll('.card[data-act=unit][data-uid]').forEach(el => { const u = E.U(b, +el.dataset.uid), k = G.turn + ':' + el.dataset.uid; if (u && u.pseq && ui.animSeq[k] !== u.pseq) { ui.animSeq[k] = u.pseq; fresh.add(el); } });
    const zc = document.querySelector('[data-zc]'); const zk = zc ? zc.dataset.zc + ':' + (zc.querySelector('.card') || {}).className : ''; if (!zc) ui.zcKey = ''; else if (ui.zcKey !== zk) { ui.zcKey = zk; fresh.add(zc.querySelector('.card')); }
    // on the battlefield (and in your hand) a card plays its short entrance ONCE, the moment it is placed (taken back and put down again: it starts over); otherwise it stays still. Everywhere else (Pokédex, big view, choices, results) the full animation plays, rests as long, and repeats.
    const seen = {}; let layers = 0;
    document.querySelectorAll('.card[data-cid]').forEach(el => {
      const ck = el.dataset.cid + ':' + el.dataset.csh, n = seen[ck] = (seen[ck] || 0) + 1, inSeq = el.closest('[data-seqkey]');
      if (el.closest('.bt') && !el.closest('.sheet') && !el.closest('[data-zc]')) { if (el.dataset.act === 'unit' && el.closest('.board')) { if (attachLoop(el, fresh.has(el), cardKey(el, n), now, true)) layers++; } return; }
      if (inSeq && ui.seq && ui.seq.key === inSeq.dataset.seqkey && [...inSeq.querySelectorAll('.card')].indexOf(el) >= ui.seq.shown) return;          // not revealed yet: it starts when it appears
      const img = el.querySelector('.art img'); if (layers > 30 && img && img.offsetWidth < 90) return;
      if (attachLoop(el, fresh.has(el), cardKey(el, inSeq ? [...inSeq.querySelectorAll('.card')].indexOf(el) : n), now)) layers++;
    });
    // trainers slide in the way they do in Crystal (a few steps, not a smooth glide): the other trainer from the right and you from the left when a fight starts, the leader from the right when they come to talk
    const slideIn = (el, key, dir) => { if (!el || !el.animate) return; ui.slideT = ui.slideT || {}; if (ui.slideT[key] == null) ui.slideT[key] = now; const el0 = now - ui.slideT[key], dur = 520; if (el0 >= dur) return;
      const a = el.animate([{ transform: `translateX(${dir * 135}%)` }, { transform: 'none' }], { duration: dur, easing: 'steps(7, end)' }); a.currentTime = el0; };
    if (G && G.phase === 'battle' && G.battle) { const k = 'b' + G.turn + ':' + G.battle.node; slideIn(document.querySelector('.trainer img, .ptr img'), k + 'f', 1); slideIn(document.querySelector('.me img'), k + 'm', -1); }
    if (G && G.phase === 'result' && G.res) slideIn(document.querySelector('.leadtalk .leadimg, .lead img'), 'r' + G.turn + ':' + G.res.node, 1);
    runSeq();
  }
  // catching a new card: a Poké Ball is thrown at the one you picked, it wobbles, clicks, and the card is yours (about two seconds; a tap skips it)
  function catchThrow(k) {
    if (ui.catching) return;
    const el = document.querySelector('.card[data-act=pickcard][data-i="' + k + '"]');
    const finish = () => { const c = ui.catching; if (c) { ui.catching = null; clearTimeout(c.t); c.ov.remove(); } ui.pickSel = null; if (act({ t: 'take', i: k }) && G.phase === 'result' && G.res && !G.res.evolve && !G.res.pick) { ui.mapX = null; act({ t: 'done' }); } render(); };
    if (!el || !el.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { finish(); return; }
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, S = Math.max(46, Math.min(86, r.width * .4));
    const ov = document.createElement('div'); ov.className = 'catchfx'; ov.innerHTML = '<div class="cball"><i></i></div><div class="cring"></div><div class="ctxt">Gotcha!</div>'; document.body.appendChild(ov);
    const ball = ov.querySelector('.cball'), ring = ov.querySelector('.cring'), txt = ov.querySelector('.ctxt');
    ball.style.cssText = `width:${S}px;height:${S}px;left:${cx - S / 2}px;top:${cy - S / 2}px`; ring.style.cssText = `left:${cx - S / 2}px;top:${cy - S / 2}px;width:${S}px;height:${S}px`; txt.style.cssText = `left:${cx}px;top:${r.bottom - 10}px`;
    ui.catching = { ov, t: setTimeout(finish, 2600) }; ov.addEventListener('pointerdown', e => { e.stopPropagation(); finish(); }, true);
    const start = innerHeight - cy + S;
    ball.animate([{ transform: `translate(0,${start}px) rotate(0)`, opacity: 1 }, { transform: `translate(0,${start * .35}px) rotate(260deg)`, opacity: 1, offset: .6 }, { transform: 'translate(0,0) rotate(540deg)', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).finished.then(() => {
      if (!ui.catching) return;
      el.animate([{ filter: 'brightness(1)', transform: 'scale(1)', opacity: 1 }, { filter: 'brightness(4)', transform: 'scale(.9)', opacity: 1, offset: .35 }, { filter: 'brightness(4)', transform: 'scale(.05)', opacity: 0 }], { duration: 340, easing: 'ease-in', fill: 'forwards' });
      return new Promise(res => setTimeout(res, 360));
    }).then(() => { if (!ui.catching) return; return ball.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-28deg)' }, { transform: 'rotate(26deg)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(0)' }], { duration: 950, easing: 'ease-in-out', fill: 'forwards' }).finished; })
      .then(() => { if (!ui.catching) return; ball.classList.add('on'); ring.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(3.2)', opacity: 0 }], { duration: 380, easing: 'ease-out' }); txt.animate([{ opacity: 0, transform: 'translate(-50%,6px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 260, fill: 'forwards' }); return new Promise(res => setTimeout(res, 420)); })
      .then(() => { if (ui.catching) finish(); }).catch(() => { if (ui.catching) finish(); });
  }
  function resetSel() { ui.noAuto = false; ui.returning = false; ui.recall = null; ui.slide = null; ui.pickSel = null; ui.more = false; ui.gsw = null; ui.chip = false; ui.tweak = null; ui.sel = null; ui.die = null; ui.aim = null; ui.pick = []; ui.chooser = null; ui.play = null; ui.rolledFor = 0; ui.rollTap = null; ui.rolling = 0; ui.mapX = null; }
  // a long press on any card, anywhere, shows it big
  { let lp = null; document.addEventListener('pointerdown', ev => { if (!HOST.owns(ev.target)) return; const c = ev.target.closest && ev.target.closest('.card[data-cid]'); if (!c || ui.big) return; const x0 = ev.clientX, y0 = ev.clientY; clearTimeout(lp); lp = setTimeout(() => { ui.big = { id: c.dataset.cid, sh: +c.dataset.csh }; ui.longp = Date.now(); render(); }, 480); const cancel = e2 => { if (e2.type === 'pointermove' && Math.hypot(e2.clientX - x0, e2.clientY - y0) < 10) return; clearTimeout(lp); removeEventListener('pointermove', cancel); removeEventListener('pointerup', cancel); removeEventListener('pointercancel', cancel); }; addEventListener('pointermove', cancel); addEventListener('pointerup', cancel); addEventListener('pointercancel', cancel); }); }
  document.addEventListener('click', ev => {
    if (!HOST.owns(ev.target)) return;
    { const inBox = !!(ev.target.closest && ev.target.closest('[data-seqkey]')); if (skipSeq() && inBox) return; }          // a tap while cards are coming in shows them all (a tap on the cards only does that; a button still works)
    if (ui.longp && Date.now() - ui.longp < 700) return;                    // that was the end of a long press
    if (ui.dragged && Date.now() - ui.dragged < 400) return;                 // that was the end of a drag, not a tap
    if (ui.rolling && Date.now() < ui.rolling) return;                       // the dice are still tumbling
    { const kw = ev.target.closest('[data-zc] [data-kw]'); if (kw && KW[kw.dataset.kw]) { ui.exp = { h: KW[kw.dataset.kw][0], p: KW[kw.dataset.kw][1] }; render(); return; } }          // a keyword in a move: say what it is
    { const st = ev.target.closest('[data-st]'); if (st && KW[st.dataset.st]) { ui.exp = { h: KW[st.dataset.st][0], p: KW[st.dataset.st][1] }; render(); return; } }          // a status icon on a card
    { const pp = ev.target.closest('[data-zc] [data-p]'); if (pp && !ev.target.closest('[data-act=expx]')) { const x = explain(pp.closest('[data-zc]').dataset.zc, pp.dataset.p, pp.dataset.i); if (x) { ui.exp = x; render(); return; } } }          // a part of a big card: say what it is
    const t = ev.target.closest('[data-act]');
    if (ui.recall != null && !(t && t.dataset.act === 'recall')) { ui.recall = null; render(); }          // tapping anywhere else cancels "Return it?"
    { const st = ev.target.closest('[data-stop]'); if (t && st && t !== st && !st.contains(t)) return; }          // a tap inside a sheet's frame (not on one of its buttons) does not close it; a tap outside does
    if (ui.play && !ui.play.waiting) { const ac = t && t.dataset.act; if (ac === 'skip') { skipPlay(); return; } if (!(ac === 'menu' || ac === 'tipok' || ac === 'leave')) { advancePlay(); return; } }      // a tap shows the next card
    if (G && G.phase === 'battle' && G.battle && G.battle.colMode && G.battle.stage === 'assign' && !G.battle.rolled && !ui.play && !ui.menu && !ui.help && !ui.coll && !ui.tip && !ui.settings && ui.gsw == null && !ui.swap && !(t && t.dataset.act === 'unit' && (ui.gsw != null || ui.swap) || t && ['menu', 'tipok', 'leave', 'mv', 'swapstart', 'gswstart', 'tweak'].indexOf(t.dataset.act) >= 0)) { act({ t: 'roll' }); setTimeout(maybeTips, 1100); return; }      // tap anywhere to roll this column's dice
    if (G && G.phase === 'battle' && G.battle && !G.battle.colMode && G.battle.stage === 'assign' && ui.rollTap !== G.turn + ':' + G.battle.round && !ui.play && !ui.menu && !ui.help && !ui.coll && !ui.tip && !ui.settings && !(t && ['menu', 'tipok', 'leave', 'retmode', 'recallpick', 'slide', 'slideno'].indexOf(t.dataset.act) >= 0)) { ui.rollTap = G.turn + ':' + G.battle.round; HOST.act({ t: 'rollseen' }); render(); setTimeout(maybeTips, 1100); return; }      // tap anywhere to roll the first dice
    // after a round: tap anywhere to roll the next one (the menu button and open sheets still work)
    if (G && G.phase === 'battle' && G.battle && G.battle.stage === 'resolved' && !E.hauntAsk(G.battle) && !(G.battle.fzAsk && G.battle.fzAsk.length) && !ui.play && !ui.menu && !ui.help && !ui.coll && !ui.tip && !(t && (t.dataset.act === 'menu' || t.dataset.act === 'tipok'))) { A.next(); return; }
    if (!t) return;
    const f = A[t.dataset.act]; if (f) { ev.stopPropagation(); f(t); }
  });
  // swipe between your cards when one is big
  let sw0 = null;
  document.addEventListener('pointerdown', ev => { if (!HOST.owns(ev.target)) return; sw0 = ui.zoom != null ? { x: ev.clientX, y: ev.clientY } : null; });
  document.addEventListener('pointerup', ev => {
    if (!sw0 || ui.zoom == null) { sw0 = null; return; } const dx = ev.clientX - sw0.x, dy = ev.clientY - sw0.y; sw0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { ui.dragged = Date.now(); dx < 0 ? A.znext() : A.zprev(); }
  });
  document.addEventListener('contextmenu', e => e.preventDefault());
  let rz = null; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (G && ui.screen === 'play' && G.phase === 'map') render(); }, 120); });
  // the engine hands the screen a fresh copy of the game after every move (a move from elsewhere, Undo or loading, starts the screen's own choices afresh)
  function setGame(g, o) { G = g; if (g) ui.screen = 'play'; if (o && o.fresh) resetSel(); if (g) recordResult(); }
  const API = { popSprite: (c, r) => attachLoop(c, true, 'test:' + Math.random(), performance.now()), card, noDecision, setSeed(x) { ui.seed = x; render(); }, fitCards, short, abText, recordResult, get G() { return G; }, setG(x) { G = x; ui.screen = 'play'; resetSel(); save(); drive(); }, ui, A, render, act, get set() { return set; }, setApp(el) { $app = el; }, setGame, drive, resetSel, get screen() { return ui.screen; }, set screen(v) { ui.screen = v; } };
  return API;
};
if (typeof window !== 'undefined') window.PokemonRollV1UI = PokemonRollV1UI;

