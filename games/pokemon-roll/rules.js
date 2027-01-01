/* Pokémon Roll!: the rules. It started as the original game's script and is this game's own file now, so change it here. */
/* Pokémon Roll! engine: pure rules, no DOM. State is plain JSON so saves and the bots' views are easy. */
const Engine = (() => {
  'use strict';
  const D = GAME_DATA, R = D.rules;
  const lc = x => String(x || '').toLowerCase();
  if (D.trainerArt && !D.trainerArt.DOJO && D.art && D.art[106]) D.trainerArt.DOJO = D.art[106].n;          // the Fighting Dojo is shown by Hitmonlee
  const other = x => 1 - x;

  // ---------------------------------------------------------------- the cards
  const CARDS = {};
  D.cardsPsv.trim().split('\n').forEach(line => {
    const f = line.split('|');
    const c = { id: f[1], name: f[0], dex: Math.floor(parseFloat(f[1])), type: f[2], weak: f[3], level: +f[4], loc: parseInt(f[5], 10) || 0, hp: +f[6], role: f[7], ability: f[8].trim(), sheet: f.slice(9, 15).map(x => x.trim()), moves: [], special: (f[15] || '').trim(), tags: (f[17] || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean), els: (f[16] || '').split(',').map(x => x.trim().toLowerCase()) };
    c.trainerLegend = c.tags.indexOf('legendary') >= 0;          // may be the signature of Lance, Blue or Red (Tyranitar's last form is one too)
    c.legend = c.trainerLegend && c.loc !== 0;          // can also turn up in the wild
    c.names = (f[18] || '').trim();          // sheet column T: "6–5 Vine Whip · 4 Synthesis · 1 recoil" (a design note shown in the zoomed card; moves are never read from it)
    CARDS[c.id] = c;
  });
  const typeOf = u => lc(u.elem || CARDS[u.id].type);
  // the element of the move a card is making: each move has its own (the colour in the sheet; none = a plain normal move), whatever the card's own type is
  const atkEl = (b, u) => u.elem ? lc(u.elem) : b.hypo && b.hypo.uid === u.uid && b.hypo.el != null ? b.hypo.el : (b.moveEl && b.moveEl[u.uid]) || 'normal';

  // ---------------------------------------------------------------- reading a move
  // arrows: < the column to the left, ^ the opposing card (an attack's matchup), v yourself, > the column to the right; "<<" reaches two columns.
  const runs = s => { const out = new Set(); const re = /(<+)|(>+)|([\^v])/g; let m; while ((m = re.exec(s))) { if (m[1]) for (let i = 1; i <= Math.min(2, m[1].length); i++) out.add(-i); else if (m[2]) for (let i = 1; i <= Math.min(2, m[2].length); i++) out.add(i); else out.add(0); } return [...out].sort((a, b) => a - b); };
  function parseSpec(sp) {
    sp = (sp || '').trim(); let spread = false;
    { const pk = /^pick\s+(\d+)$/.exec(sp); if (pk) return { opts: [[0]], spread: false, all: false, pick: +pk[1] }; }          // "4h pick 2": any 2 cards on that side, wherever they are (allies for heals, enemies for attacks and statuses)
    if (/^over\b/.test(sp)) { spread = true; sp = sp.replace(/^over\s*/, ''); }
    if (!sp) return { opts: [[0]], spread, all: true };
    if (/ and\/or | and /.test(sp)) return { opts: [runs(sp.replace(/ and\/or | and /g, ' '))], spread, all: true };
    if (/ or /.test(sp)) {
      const parts = sp.split(/ or /);
      if (parts.every(p => /[\^v]/.test(p))) return { opts: parts.map(runs), spread, all: false };       // "<<<<^ or ^>>>>": one side or the other
      return { opts: runs(sp).map(o => [o]), spread, all: false };                                    // "<^ or >": one of them
    }
    return { opts: [runs(sp)], spread, all: true };
  }
  const MV = {};
  const SPEC0 = () => ({ opts: [[0]], spread: false, all: true });
  function parseEffect(txt) {
    txt = txt.trim(); let m;
    if ((m = /^recoil (\d+)$/i.exec(txt))) return { k: 'd', n: +m[1], recoil: true, spec: SPEC0() };                        // damage to yourself, never blockable
    if (/^dodge$/i.test(txt)) return { k: 'o', n: 0, spec: SPEC0() };                                                             // dodge: the first attack against this card this round misses
    if ((m = /^(poison|stun|sleep|freeze)\s*(.*)$/i.exec(txt))) return { k: 's', st: lc(m[1]), n: 0, spec: parseSpec(m[2]) };      // a status; on an attack it rides along with it
    if ((m = /^charge\s*(.*)$/i.exec(txt))) return { k: 'g', n: 0, spec: parseSpec(m[1]) };                                  // next round every number on the card goes up by 1 per charge
    if ((m = /^\+(poison|pierce|stun|sleep|freeze)\s*(.*)$/i.exec(txt))) return { k: 'x', st: lc(m[1]), bonus: true, n: 0, spec: parseSpec(m[2]) };      // "+poison <>": neighbours' attacks get the keyword this round
    m = /^(\+)?(\d+)([abchp])(\s+drain)?\s*(.*)$/.exec(txt); if (!m) return null;
    return { k: m[3] === 'c' ? 'b' : m[3] === 'p' ? 'a' : m[3], counter: m[3] === 'c', pierce: m[3] === 'p', drain: !!m[4], n: +m[2], bonus: !!m[1], spec: parseSpec(m[5]) };
  }
  function parseMove(str) {
    if (!str) return null; if (MV[str] !== undefined) return MV[str];
    const clauses = str.split(/ or (?=\+?\d)/).map(cl => {
      const parts = cl.split(/\s*(?:,|&)\s*/), effs = parts.map(parseEffect).filter(Boolean);
      if (parts.some(x => /^drain$/i.test(x))) { const at0 = effs.find(x => x.k === 'a' && !x.bonus); if (at0) at0.drain = true; }          // "3a <>, drain": the attack heals its user for the damage it really dealt
      const atk = effs.find(x => x.k === 'a' && !x.bonus);
      if (atk) { const sts = effs.filter(x => x.k === 's'); if (sts.length) { atk.sts = sts.map(x => x.st); return effs.filter(x => x.k !== 's'); } }          // a status on an attack hits every card the attack hits
      if (effs.some(x => x.k === 'h')) effs.forEach(x => { if (x.k === 's') x.self = true; });          // "10h, sleep" (Snorlax's Rest): the status is for itself
      return effs;
    }).filter(c => c.length);
    clauses.forEach(cl => { const f = cl.find(x => !x.bonus && x.k !== 'd' && x.k !== 's' && x.k !== 'g' && x.k !== 'o'); if (f) f.main = true; });         // the move's main effect is what a matching die colour adds to
    return (MV[str] = clauses.length ? { raw: str, clauses } : null);
  }
  const SP = {};
  function parseSpecial(str) {
    if (SP[str] !== undefined) return SP[str];
    const m = /^(\d+):\s*(.*)$/.exec(str || ''); if (!m || !m[2].trim()) return (SP[str] = null);
    const txt = m[2].replace(/, both teams/, ' on both teams');
    const effs = txt.split(/\s*,\s*/).map(part => {
      const mm = /^(\+)?(\d+)([abhd])\s*(.*)$/.exec(part.trim()); if (!mm) return null;
      const rest = mm[4]; let scope = null, elem = null;
      if (/all allies/.test(rest)) scope = 'allies'; else if (/all opponents/.test(rest)) scope = 'foes'; else if (/all non-(\w+)/.test(rest)) { scope = 'non'; elem = RegExp.$1; } else if (/up to three/.test(rest)) scope = 'three';
      return { k: mm[3], n: +mm[2], bonus: !!mm[1], scope, elem, spec: scope ? null : parseSpec(rest) };
    }).filter(Boolean);
    return (SP[str] = effs.length ? { face: +m[1][0], count: m[1].length, effs, raw: str } : null);
  }


  // which die rolls which move: the sheet lists a card's moves 1..6 with its best first; on the card, move 1 is the 6, move 2 the 5 ... and a move that only hurts the card itself is at the bottom (worst on a 1)
  function layMoves(order) {
    Object.values(CARDS).forEach(c => {
      if (order === 'roll') { c.moves = c.sheet.slice().reverse(); c.movEls = c.els.slice().reverse(); return; }          // V4: the sheet columns are Roll of 6 ... Roll of 1
      if (order === 'sheet') { c.moves = c.sheet.slice(); c.movEls = c.els.slice(); return; }
      const regular = [], hurt = [];
      c.sheet.forEach((m, si) => { if (!m) return; const pm = parseMove(m); (pm && pm.clauses.every(cl => cl.every(x => x.k === 'd')) ? hurt : regular).push({ m, el: c.els[si] || '', n: pm ? Math.max(...pm.clauses.map(cl => cl.reduce((t, x) => t + x.n, 0))) : 0 }); });
      hurt.sort((p, q) => q.n - p.n);                                  // the worst hurt goes on the 1
      const out = ['', '', '', '', '', ''], oe = ['', '', '', '', '', '']; regular.forEach((x, i) => { out[5 - i] = x.m; oe[5 - i] = x.el; }); hurt.forEach((x, i) => { out[i] = x.m; oe[i] = x.el; }); c.moves = out; c.movEls = oe;
    });
  }
  layMoves(R.moveOrder);

  // ---------------------------------------------------------------- reading an ability
  const AB = D.abilities.map(([re, tag]) => [new RegExp(re, 'i'), tag]);
  const TG = {};
  function tagsOf(card) {
    if (TG[card.id]) return TG[card.id];
    const out = [];
    card.ability.split(/;\s*/).forEach(part => {
      part = part.trim(); if (!part) return;
      for (const [re, tag] of AB) {
        const m = re.exec(part); if (!m) continue;
        const t = {}; for (const k in tag) { let v = tag[k]; if (typeof v === 'string' && /\$\d/.test(v)) { v = v.replace(/\$(\d)/g, (_, i) => m[+i] || ''); if (/^\d+$/.test(v)) v = +v; } t[k] = v; }
        if (t.t === 'immune' || t.t === 'typeShield') t.types = String(t.types).toLowerCase().split(/,| and | or /).map(x => x.trim()).filter(Boolean);
        if (t.t === 'aura' && (t.side === 'left' || t.side === 'right')) { t.reach = t.side === 'left' ? -1 : 1; delete t.side; }          // Doduo / Dodrio: the moves of the neighbours reach one more column
        if (t.t === 'aura' && typeof t.range === 'string') t.range = (t.range.match(/</g) || []).length || 1;
        if (t.t === 'nido' && t.k === 'c') t.k = 'b'; if (t.t === 'aura' && !t.kind) t.kind = 'any'; if (t.t === 'aura' && t.el) t.el = lc(t.el);
        if (t.t === 'noHeal') t.offs = runs(t.spec); if (t.t === 'alone' && t.spec) t.sp = parseSpec(t.spec);
        if (t.t === 'grant') t.el = lc(t.el), t.team = !!t.scope;
        if (t.t === 'absorb') t.el = lc(t.el);
        out.push(t); break;
      }
    });
    return (TG[card.id] = out);
  }
  // the name column T gives a face: "6–5 Vine Whip · 4–3 Synthesis · 1 recoil" -> the name of the move on a roll of 5, or ''
  function moveName(c, face) {
    for (const part of String(c.names || '').split(/\s*·\s*/)) { const m = /^(\d)(?:[–-](\d))?\s+(.+)$/.exec(part.trim()); if (!m) continue; const hi = +m[1], lo = m[2] ? +m[2] : hi; if (face <= hi && face >= lo) return m[3]; }
    return '';
  }
  const tags = u => u.ghost ? tagsOf(CARDS[u.id]).concat(tagsOf({ id: 'g:' + u.ghost, ability: u.ghost })) : tagsOf(CARDS[u.id]);   // Haunter may carry a fallen friend's ability
  const has = (u, t) => tags(u).some(x => x.t === t);
  const tag = (u, t) => tags(u).find(x => x.t === t);

  // ---------------------------------------------------------------- random numbers (the seed lives in the state)
  function rnd(s) { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const ri = (s, n) => Math.floor(rnd(s) * n);
  const die = s => 1 + ri(s, 6);
  function shuffle(s, a) { for (let i = a.length - 1; i > 0; i--) { const j = ri(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const shiny = s => rnd(s) < R.shinyChance ? 1 : 0;

  // ---------------------------------------------------------------- the campaign
  // ---------------------------------------------------------------- special events: after a battle there is a chance of an event (data: GAME_DATA.specials). Each kind has one small handler below; to add a kind of event, add its entry to the data and a handler here.
  const SPEC = D.specials, spDef = id => SPEC.defs[id];
  const visitorNode = id => { const d = spDef(id); return d ? { id: 'V_' + id, kind: 'visitor', special: id, name: d.name, art: d.art, say: d.say, stage: d.stage, lane: d.lane, needs: [] } : null; };
  const visitorCards = (id, s) => (s && s.vcards && s.vcards[id]) || (spDef(id).cards || []).map(nm => Object.values(CARDS).find(c => c.name === nm)).filter(Boolean).map(c => c.id);
  const anew = (s, loc) => { if (!s.decks[loc].length) { s.decks[loc] = s.discard[loc]; s.discard[loc] = []; } };          // a legendary comes to a place with no draw pile left: the discard pile is the new one, and it is shuffled in
  // a legendary that was nowhere yet comes out at its place. You are told, so the Pokédex learns it (legendsHiding)
  const hide = (s, id) => { const loc = CARDS[id].loc; s.legendSeen = true; (s.legendsHiding = s.legendsHiding || []).push(id); anew(s, loc); s.decks[loc] = shuffle(s, s.decks[loc].concat([id])); };
  // what there is to keep playing for (Patrick, January 1, 2027: "Maybe this should just happen when you beat the... secret final boss. It gives you something you can keep playing for"). Once the secret last opponent is
  // beaten, every legendary that nobody has seen yet appears, all at once, each at its own place; nobody lets them out, it happens (`news` in table.js). And later, with nothing left in the wild and all eight gym leaders
  // beaten, the new Pokédex is complete. Each once a game; asked whenever you are back on the map, after Keep playing, and when a saved game is opened
  function afterGame(s) {
    if (s.phase !== 'map' || !D.nodes.some(n => n.final && s.done[n.id])) return false; const say = l => { (s.notes = s.notes || []).push('dexdone:' + l.join()); return true; };
    if (!s.dexDone) { const out = (s.legend || []).slice().sort((a, b) => CARDS[a].loc - CARDS[b].loc); s.legend = []; s.legendDue = false; s.dexDone = true; out.forEach(id => hide(s, id)); if (out.length) return say(out); }
    if (s.dexFull || !D.nodes.every(n => !n.gym || s.done[n.id]) || D.locations.some(l => (s.decks[l.id] || []).length + (s.discard[l.id] || []).length)) return false;
    s.dexFull = true; return say([]);
  }
  const SPECIAL = {
    visitor(s, id, d) { if (eventActive(s)) return false; if (d && d.pick) { const pool = Object.values(CARDS).filter(c => c.type === d.pick.type && c.loc !== 0 && !c.legend).map(c => c.id); (s.vcards = s.vcards || {})[id] = shuffle(s, pool).slice(0, d.pick.n); }          // an event that draws its own cards (the Fighting Dojo: three random Fighting cards)
      s.visitors.push(id); s.notes.push('visitor:' + id); return true; },                       // someone turns up on the map: tap them to meet them
    legendary(s) {                                                                                           // a random legendary: shuffled into what is left of its place's draw pile, so you meet it sooner; the discard pile stays (Patrick, December 31, 2026). With no draw pile left, it and the discard pile become the new one (`anew`; January 1, 2027)
      if (!s.legend.length) return false; const id = s.legend.shift(); s.legendMarker = id; hide(s, id); s.notes.push('legend:' + id); return true;
    },
  };
  // one special event at a time, in its fixed place on the map: nothing new comes until the one that is there is finished (a visitor met, a legendary caught)
  const eventActive = s => !!(s.visitors && s.visitors.length);          // a visitor (Bill, the Dojo) on the map; a legendary hiding in a deck is only a card in a pile and blocks nothing
  // the legendaries in the wild now: a spotted one, or one a beaten trainer let go, lies in the draw or discard pile of its place until you catch it. In the order of the places
  const wildLegends = s => Object.keys(s.decks).reduce((l, loc) => l.concat(s.decks[loc], s.discard[loc] || []), []).filter(id => CARDS[id].legend).sort((a, b) => CARDS[a].loc - CARDS[b].loc || CARDS[a].level - CARDS[b].level);
  function maybeSpecial(s) {
    s.visitors = s.visitors || []; s.specialsSeen = s.specialsSeen || 0;
    if (s.legendDue) { if (SPECIAL.legendary(s) !== false) s.legendDue = false; return; }
    if (rnd(s) >= SPEC.chance) return;
    // a random one of the events that can happen now: the visitors you have not met yet (Bill, the Dojo; from the first battle after Brock) and a legendary (once you hold any four badges)
    const met = s.seenSpecials = s.seenSpecials || [], pool = [];
    if (!eventActive(s) && s.beatFrom) SPEC.order.forEach(x => { if (met.indexOf(x) < 0) pool.push(x); });
    if (badges(s) >= SPEC.legendBadges) pool.push(SPEC.then);
    if (!pool.length) return; const id = pool[ri(s, pool.length)];
    const d = spDef(id); if (d && SPECIAL[d.kind](s, id, d) !== false && id !== SPEC.then) { met.push(id); s.specialsSeen++; }
  }
  const node = id => D.nodes.find(n => n.id === id) || (/^V_/.test(id) ? visitorNode(id.slice(2)) : null);
  const starterOf = key => D.starters.find(x => x.key === key);
  const rivalFor = key => { const mine = CARDS[starterOf(key).levels[0]].weak; return D.starters.find(x => CARDS[x.levels[0]].type === mine) || D.starters[0]; };
  const bossesBeaten = s => D.nodes.filter(n => n.kind === 'boss' && s.done[n.id]).length;
  const badges = s => D.nodes.filter(n => n.gym && s.done[n.id]).length;          // a badge for every gym leader beaten
  // dice: you start with two, the first badge gives a third, then Misty or Surge a fourth and Giovanni a fifth
  const wildMax = s => R.wildStart + R.wildMore.filter(g => g.some(id => s.done[id])).length;          // how many wild Pokémon you may face at once
  const unlocked = (s, n) => (!n.elite || s.elite === n.id) && (!n.final || s.final === n.id) && (!n.badges || badges(s) >= n.badges) && (n.any ? n.needs.some(id => s.done[id]) : n.needs.every(id => s.done[id]));       // `badges`: this many gym badges; `any`: either of two paths opens it
  const inst = (s, id, sh) => ({ id, sh: sh ? 1 : 0 });
  // ---------------------------------------------------------------- a trainer's team: built at random when the battle starts, from the trainer's row in D.trainers
  // Signature first (it plays last), then one card at a time, only cards after which the quotas and the level points can still be met. Bosses use copies: nobody's catch pile is touched.
  function buildTeam(s, tid) {
    const T = D.trainers[tid], tag = lc(T.name), all = Object.values(CARDS);
    let relax = false;
    const taggedMe = c => c.tags.indexOf(tag) >= 0, hasEl = (c, els) => els.some(x => lc(c.type) === lc(x)), anyTag = (c, ts) => ts.some(t => c.tags.indexOf(t) >= 0);
    // teams are drawn from the places' piles (and a legendary from the ones not found yet): a card a trainer holds is out of the wild until the fight is over. Starter cards they carry are copies.
    const avail = new Set(); Object.keys(s.decks).forEach(l => s.decks[l].concat(s.discard[l]).forEach(id => avail.add(id))); (s.legend || []).forEach(id => avail.add(id));
    const real = c => c.loc === 0 ? taggedMe(c) : (relax || avail.has(c.id));
    const sigOk = c => {
      const g = T.sig; if (g.legendary) { const lf = s.legFor || {}, mine = lf[tid]; return c.trainerLegend && (c.loc === 0 || relax || avail.has(c.id)) && (mine ? c.id === mine : Object.values(lf).indexOf(c.id) < 0); }
      if (!real(c)) return false; if (c.legend) return false;          // Lance, Blue and Red each keep one legendary all game, never the same one
      
      if (c.loc === 0 && !taggedMe(c)) return false;
      if (g.lv && (c.level < g.lv[0] || c.level > g.lv[1])) return false;
      if (g.el && !hasEl(c, g.el)) return false; if (g.tags && !anyTag(c, g.tags)) return false;
      return g.anyLoc || (g.locs || []).indexOf(c.loc) >= 0 || (g.tagged && taggedMe(c));
    };
    const poolOk = c => {
      const g = T.pool, ol = T.other || [1, 6]; if (c.trainerLegend || !real(c)) return false;
      if (c.level < ol[0] || c.level > ol[1]) return false; if ((T.never || []).indexOf(c.name) >= 0) return false;
      return g.anyLoc || (g.locs || []).indexOf(c.loc) >= 0 || (g.tagged && taggedMe(c)) || (g.tags && anyTag(c, g.tags));
    };
    const quotaHas = (c, q) => q.el ? lc(c.type) === lc(q.el) : anyTag(c, q.tags);
    const take = team => {          // the real cards leave their piles while the trainer holds them
      s.held = s.held || {}; s.held[tid] = [];
      team.forEach(c => { if (c.loc === 0) return; let k = (s.legend || []).indexOf(c.id); if (k >= 0) { s.legend.splice(k, 1); s.held[tid].push(c.id); return; }
        const L = [s.decks[c.loc], s.discard[c.loc]]; for (const arr of L) { k = arr.indexOf(c.id); if (k >= 0) { arr.splice(k, 1); s.held[tid].push(c.id); return; } } });
    };
    if (T.fixed != null) {          // Professor Oak: every starter line at one fixed level, then a random legendary last
      for (const rx of [false, true]) { relax = rx; const fx = D.starters.map(st => CARDS[st.levels[T.fixed]].name), sigs = all.filter(c => sigOk(c) && fx.indexOf(c.name) < 0); const sig = sigs[ri(s, sigs.length)]; if (!sig) continue;
        (s.legFor = s.legFor || {})[tid] = sig.id; if (!rx) take(D.starters.map(st => CARDS[st.levels[T.fixed]]).concat([sig])); else s.held = Object.assign(s.held || {}, { [tid]: [] });
        return D.starters.map(st => st.levels[T.fixed]).concat([sig.id]).map(id => inst(s, id, s.sh[id])); }
    }
    for (const rx of [false, true]) {
      relax = rx; const sigs = all.filter(sigOk), pool = all.filter(poolOk); if (!pool.length) continue;
      const lo = Math.min(...pool.map(c => c.level)), hi = Math.max(...pool.map(c => c.level));
      for (let tries = 0; tries < 300; tries++) {
        const sig = sigs[ri(s, sigs.length)]; if (!sig) break;
        const poolS = pool.filter(c => c.level <= sig.level); if (!poolS.length) continue; const hiS = Math.max(...poolS.map(c => c.level));          // the signature is the highest level on the team (a tie is fine)
        const team = [sig], names = new Set([sig.name]); let pts = sig.level; const have = T.quotas.map(q => quotaHas(sig, q) ? 1 : 0);
        while (team.length < T.n) {
          const rem = T.n - team.length - 1;                                  // slots left after this card
          const ok = poolS.filter(c => !names.has(c.name) && !(s.banned && s.banned[c.id]) && pts + c.level + rem * lo <= T.pts[1] && pts + c.level + rem * hiS >= T.pts[0]
            && T.quotas.every((q, i) => Math.max(0, q.n - have[i] - (quotaHas(c, q) ? 1 : 0)) <= rem));
          if (!ok.length) break;
          const c = ok[ri(s, ok.length)]; team.push(c); names.add(c.name); pts += c.level; T.quotas.forEach((q, i) => { if (quotaHas(c, q)) have[i]++; });
        }
        if (team.length === T.n && pts >= T.pts[0] && pts <= T.pts[1] && T.quotas.every((q, i) => have[i] >= q.n)) {
          if (T.sig.legendary) (s.legFor = s.legFor || {})[tid] = sig.id;
          if (!rx) take(team); else s.held = Object.assign(s.held || {}, { [tid]: [] });          // (when the piles ran short, the team is copies)
          const rest = shuffle(s, team.slice(1)); return rest.concat([sig]).map(c => inst(s, c.id, s.sh[c.id]));
        }
      }
    }
    // nothing fits (a sheet edit made the rules impossible): fill the team without the level points
    relax = true; const pool = all.filter(poolOk), sigs = all.filter(sigOk);
    const rest = shuffle(s, pool.filter(c => !(s.banned && s.banned[c.id]))).slice(0, T.n - 1), sg = sigs[0] || pool[0];
    s.held = Object.assign(s.held || {}, { [tid]: [] });
    return rest.concat([sg]).map(c => inst(s, c.id, s.sh[c.id]));
  }
  // every trainer's team, picked as the game begins. Each picks from what is still in the wild, and who finds too little there gets a team of copies, of Pokémon you could have caught yourself.
  // Agatha, who picked after Sabrina, did in three games out of four (Patrick, January 1, 2027: "Agatha seemed to have Pokemon I already had caught, while all other trainers do not").
  // So whoever comes up short picks first, and everybody picks again, until nobody does
  // is this trainer in this game? One Elite Four member and one secret last opponent are; the others hold nothing (Patrick, January 1, 2027: "Trainers that are not in a game are not supposed to get cards")
  const inGame = (s, n) => (!n.elite || !s.elite || s.elite === n.id) && (!n.final || !s.final || s.final === n.id);
  // a saved game from before that: the cards of those who are not in it go back to their places, anywhere in the draw pile, and a legendary to the ones not spotted yet; and Blue or Red, who had seven Pokémon, sends the weakest home that
  // their row does not ask for. Where a card lands is worked out from the seed, so the game's own dice are not disturbed
  function mend(s) {
    if (!s || !s.elite || !s.final || !s.bosses) return s;
    const free = id => {
      const c = CARDS[id]; if (!c || !c.loc || !s.decks[c.loc] || (s.banned && s.banned[id]) || s.coll.some(x => x.id === id)) return;
      const l = c.legend ? (s.legend = s.legend || []) : s.decks[c.loc]; if (l.includes(id) || s.decks[c.loc].includes(id) || (s.discard[c.loc] || []).includes(id)) return;
      let h = s.seed | 0; for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761) ^ (h >>> 15); l.splice((h >>> 0) % (l.length + 1), 0, id);
      if (!c.legend && s.deck0 && s.deck0[c.loc]) s.deck0[c.loc][c.type] = (s.deck0[c.loc][c.type] || 0) + 1;
    };
    for (const n of D.nodes) {
      if (n.kind !== 'boss' || inGame(s, n) || !(s.bosses[n.id] || (s.held || {})[n.id])) continue;
      const ids = (s.held || {})[n.id] || []; delete s.bosses[n.id]; if (s.held) delete s.held[n.id]; if (s.legFor) delete s.legFor[n.id]; ids.forEach(free);
    }
    if (s.notes) s.notes = s.notes.filter(n => !/^freed:/.test(n));          // (Lance's legendary had a page of its own; the victory page says it now)
    const f = s.final, T = D.trainers[f], team = s.bosses[f] || [], held = (s.held || {})[f] || [];
    while (T && team.length > T.n && !(s.done || {})[f] && !(s.battle && s.battle.node === f)) {
      const meets = l => T.quotas.every(q => l.filter(c => (q.el ? lc(CARDS[c.id].type) === lc(q.el) : CARDS[c.id].tags.some(x => q.tags.includes(x)))).length >= q.n), may = team.slice(0, -1).filter(c => meets(team.filter(x => x !== c)));
      const out = (may.length ? may : team.slice(0, -1)).reduce((a, c) => (CARDS[c.id].level < CARDS[a.id].level ? c : a)); team.splice(team.indexOf(out), 1); const k = held.indexOf(out.id); if (k >= 0) { held.splice(k, 1); free(out.id); }
    }
    return s;
  }
  function pickTeams(s) {
    let order = D.nodes.filter(n => n.kind === 'boss' && inGame(s, n)).map(n => n.id); if (s.final === 'F3') order.unshift(order.pop());          // (Professor Oak's are fixed: he takes them before anyone else can)
    const was = JSON.stringify([s.decks, s.discard, s.legend]);
    for (let k = 0; k < 60; k++) {
      [s.decks, s.discard, s.legend] = JSON.parse(was); s.legFor = {}; s.held = {}; let short = null;
      for (const id of order) { const t = buildTeam(s, id); t[t.length - 1].sig = 1; s.bosses[id] = t; if (id !== 'F3' && !s.held[id].length) { short = id; if (k < 59) break; } }
      if (!short) return; order = [short].concat(order.filter(x => x !== short)); if (s.final === 'F3') order = ['F3'].concat(order.filter(x => x !== 'F3'));
    }
  }
  // the order a team comes out in: the weakest first, by level, then the shiny ones after the others; the signature (never a lower level than the rest) stays last
  const byStrength = team => team.map((c, i) => ({ c, i })).sort((p, q) => (p.c.sig || 0) - (q.c.sig || 0) || CARDS[p.c.id].level - CARDS[q.c.id].level || (p.c.sh || 0) - (q.c.sh || 0) || p.i - q.i).map(x => x.c);
  const inOrder = held => byStrength(held.map((c, i) => Object.assign({}, c, { sig: i === held.length - 1 ? 1 : 0 })));          // a trainer's team as it is kept, the signature last
  // when the fight is over the team goes back: won, they join the wild (the places' piles; a legendary is now hiding in its place); lost, they simply return
  function releaseTeam(s, tid, win) {
    const ids = (s.held && s.held[tid]) || []; if (s.held) delete s.held[tid]; const out = [], gone = id => !s.decks[CARDS[id].loc] || (s.banned && s.banned[id]);          // (gone: one you got from Bill or the Dojo stays yours alone)
    if (win) ids.forEach(id => { if (CARDS[id].legend && !gone(id)) anew(s, CARDS[id].loc); });          // (before the others go home, for they would be a draw pile again)
    ids.forEach(id => { const loc = CARDS[id].loc; if (CARDS[id].legend && !win) { (s.legend = s.legend || []).unshift(id); return; } if (gone(id)) return; s.decks[loc].push(id); out.push(id); });
    [...new Set(out.map(id => CARDS[id].loc))].forEach(l => { s.decks[l] = shuffle(s, s.decks[l]); });
    return out;
  }

  // saves from older builds: a trainer without a team gets one, and a fight that never started (phase 'battle' with no battle) goes back to the map
  const finalFor = seed => ['F1', 'F2', 'F3'][Math.floor((Math.imul(seed | 0, 2654435761) >>> 0) / 4294967296 * 3)];          // from the seed, so the dealing of the cards is not disturbed
  function repair(s) {
    if (!s.final) s.final = (s.done || {}).F1 ? 'F1' : (s.done || {}).F2 ? 'F2' : (s.done || {}).F3 ? 'F3' : finalFor(s.seed);          // the secret last opponent: Blue, Red or Professor Oak, picked at random
    if (!s.elite) s.elite = ['E1', 'E2', 'E3'][ri(s, 3)];          // one Elite Four member, picked at random, stands before Lance
    s.bosses = s.bosses || {}; s.held = s.held || {}; s.legFor = s.legFor || {}; s.notes = s.notes || []; s.visitors = s.visitors || []; s.done = s.done || {};
    if (s.visitors.length > 1) s.visitors = s.visitors.slice(0, 1);          // only one visitor at a time (an older save may have had two)
    mend(s); D.nodes.filter(n => n.kind === 'boss' && inGame(s, n)).forEach(n => { if (!s.bosses[n.id] || !s.bosses[n.id].length) { if (s.done[n.id]) { s.bosses[n.id] = s.bosses[n.id] || []; return; } const t = buildTeam(s, n.id); t[t.length - 1].sig = 1; s.bosses[n.id] = t; } });
    if (s.phase === 'battle' && !s.battle) s.phase = 'map';
    return s;
  }
  function newGame(o) {
    o = o || {};
    const s = { v: D.version, seed: o.seed != null ? o.seed : (Date.now() % 2147483647), size: o.size === 'long' ? 'long' : 'short', ai: ({ hard: 'master', medium: 'normal' })[o.ai] || o.ai || 'normal', cdice: [], phase: 'start', starter: null, rival: null, lv: 1, coll: [], decks: {}, discard: {}, bosses: {}, done: {}, bossTurns: {}, legend: [], nextUid: 1, turn: 0, pend: null, battle: null, res: null, notes: [] };
    s.rng = s.seed | 0;
    if (o.starter) chooseStarter(s, o.starter);
    return s;
  }
  // which starter (if any) is shiny in a game with this seed: a 10% chance that exactly one of them, picked at random, is shiny, and then so are all its levels and evolutions.
  // It does not use the game's own dice, so the screen can show the starters before the game exists.
  function starterShiny(seed) {
    let t = (seed | 0) ^ 0x5bd1e995; const r = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    r(); return r() < R.starterShinyChance ? D.starters[Math.floor(r() * D.starters.length)].key : null;
  }
  function chooseStarter(s, key) {
    const st = starterOf(key); if (!st) return false;
    s.starter = key; s.rival = rivalFor(key).key; s.lv = R.startLevel; s.elite = ['E1', 'E2', 'E3'][ri(s, 3)]; s.final = finalFor(s.seed);          // random per game, from the seed so the dealing is not disturbed
    s.sh = {}; Object.keys(CARDS).forEach(id => { s.sh[id] = shiny(s); });                       // shiny or not, for the whole game, decided before anything is dealt
    const lineSh = starterShiny(s.seed) === key ? 1 : 0; st.levels.concat(st.evolve ? Object.values(st.evolve) : []).forEach(id => { s.sh[id] = lineSh; });      // a partner keeps its form as it levels up and evolves
    s.coll = [{ uid: s.nextUid++, id: st.levels[R.startLevel - 1], sh: lineSh, starter: 1 }];
    const mine = new Set(st.levels.concat(st.evolve ? Object.values(st.evolve) : [])), startersAll = new Set(D.starters.flatMap(x => x.levels));
    D.locations.forEach(l => { s.decks[l.id] = []; s.discard[l.id] = []; });
    Object.values(CARDS).forEach(c => { if (c.legend || c.loc === 0 || mine.has(c.id)) return; s.decks[c.loc].push(c.id); });
    D.locations.forEach(l => shuffle(s, s.decks[l.id]));
    // the legendaries wait outside the game until spotted; Lance holds one
    const leg = shuffle(s, Object.values(CARDS).filter(c => c.legend).map(c => c.id));
    s.legFor = {};          // the legendary each of Lance, Blue and Red uses (none is shared)
    s.legend = leg; s.held = {}; pickTeams(s);          // every trainer's team is picked now and is the same every time; the signature (last) is tagged
    s.deck0 = {}; Object.keys(s.decks).forEach(l => { const m = {}; s.decks[l].forEach(id => { const t = CARDS[id].type; m[t] = (m[t] || 0) + 1; }); s.deck0[l] = m; });          // what each place held when the game began (the owner's "elemental breakdown at the start")
    s.visitors = []; s.specialsSeen = 0; s.beatFrom = false; s.phase = 'map';
    return true;
  }
  // you meet every card of a place once before any is met twice: cards come off the draw pile one at a time, and only when the whole draw pile is gone is the discard pile shuffled into a new one
  // a wild fight draws from the place's pile, except Bill's: his three cards come one at a time from his own hand
  const wildLeft = (s, b) => b.bill ? b.bill.length : deckSize(s, b.loc);
  const wildDraw = (s, b, n) => b.bill ? b.bill.splice(0, n).map(id => inst(s, id, s.sh[id])) : drawWild(s, b.loc, n);
  // Bill's cards leave the game for good: out of every pile now, and (for a gym leader who holds one) not shuffled back in when that leader is beaten
  function banPool(s, ids) {
    s.banned = s.banned || {}; ids.forEach(id => { s.banned[id] = true; }); Object.keys(s.decks).forEach(l => { s.decks[l] = s.decks[l].filter(x => !s.banned[x]); s.discard[l] = s.discard[l].filter(x => !s.banned[x]); });
  }
  function drawWild(s, loc, n) {
    const out = [];
    while (out.length < n) {
      if (!s.decks[loc].length) { if (!s.discard[loc].length) break; s.decks[loc] = shuffle(s, s.discard[loc].slice()); s.discard[loc] = []; }
      const id = s.decks[loc].shift(); out.push(inst(s, id, s.sh[id]));
    }
    return out;
  }
  const deckSize = (s, loc) => s.decks[loc].length + s.discard[loc].length;
  const gmCount = (s, nd, n) => nd.kind === 'loc' ? n : nd.kind === 'boss' ? D.trainers[nd.id].n : 1;
  const heroCount = (s, nd, n) => Math.min(s.coll.length, gmCount(s, nd, n));

  // ---------------------------------------------------------------- units and columns
  const U = (b, uid) => b.units.find(u => u.uid === uid);
  const colIdx = (b, uid) => b.cols.findIndex(c => c[0] === uid || c[1] === uid);
  const living = (b, side) => b.units.filter(u => u.side === side && !u.ko);
  const ev = (b, e) => { b.events.push(e); return e; };
  // an ability that did something, for the screen: k: which (its tag), u: whose, and what it did (n, to: which card, by: whose attack). Every ability that acts in a round says so here, where it acts
  const abil = (b, u, k, more) => ev(b, Object.assign({ t: 'ab', u: u.uid, k }, more));
  function mkUnit(b, i, side) {
    const c = CARDS[i.id];
    const u = { uid: b.nextUid++, id: i.id, sh: i.sh ? 1 : 0, side, hp: c.hp + (i.sh ? R.shinyHp : 0), max: c.hp + (i.sh ? R.shinyHp : 0), ko: false, skip: false, skipNext: false, hurt: 0, lastHurt: 0, blk: 0, lastBlk: 0, hits: 0, dodgeUsed: false, survUsed: false, onceUsed: false, hold: 0, lastTweak: -9 };
    b.units.push(u); return u;
  }
  // max health: +1 per living Nido ally (Nidoqueen, Nidoking) and +N from a neighbour that gives it (Vileplume). It follows the cards as they come and go: when it rises the card gains the same health, when it falls health drops to the new max.
  const maxBonus = (b, u) => {
    let n = 0; const t = tag(u, 'nido'); if (t && t.k === 'hp') n += b.units.filter(x => !x.ko && x.side === u.side && x !== u && /^Nido/.test(CARDS[x.id].name)).length;
    const ci = colIdx(b, u.uid); if (ci >= 0) b.units.forEach(v => { if (v.ko || v.side !== u.side || v === u) return; const vi = colIdx(b, v.uid); if (vi < 0 || Math.abs(vi - ci) !== 1) return; tags(v).forEach(g => { if (g.t === 'auraMax') n += +g.n; }); });
    return n;
  };
  const nidoMax = (b, gone) => b.units.forEach(u => { if (u.ko) return; const nb = maxBonus(b, u), d = nb - (u.mb || 0); if (!d) return; u.mb = nb; u.max += d; if (d > 0) { if (u.hp > 0) u.hp += d; } else { const n = u.hp - u.max; u.hp = Math.min(u.hp, u.max); if (n > 0 && gone != null) ev(b, { t: 'dmg', u: u.uid, n, hp: u.hp, by: gone }); } });          // (gone: the card that fell in this round and took that health with it, for the screen)
  function addHand(b, side, i) { const hid = b.nextH++; b.hcards[hid] = { hid, id: i.id, sh: i.sh ? 1 : 0 }; b.hand[side].push(hid); return hid; }
  // the cards in a side's hand (a hand card has a `hid`; in the old, eager form a hand card is a unit with a `uid`)
  const handOf = (b, side) => b.hand[side].map(h => b.hcards ? Object.assign({ hp: CARDS[b.hcards[h].id].hp, max: CARDS[b.hcards[h].id].hp }, b.hcards[h]) : U(b, h));
  // opt.lazy: your hand is your whole collection and a card becomes a unit when it is put down. opt.wild: { loc, cap }: the wild cards come up one at a time.
  function startBattle(s, kind, nodeId, heroI, gmI, opt) {
    opt = opt || {};
    const b = s.battle = { fresh: [], seq: 0, colMode: !!R.columns, kind, node: nodeId, units: [], cols: [], hand: [[], []], pl: null, stage: 'place', round: 0, nextUid: 1, limit: opt.need ? Math.max(opt.need[0], opt.need[1]) : Math.max(heroI.length, gmI.length), dice: [[], []], asg: [{}, {}], gmReady: false, events: [], before: {}, out: null, stall: 0, dealt: [0, 0], dealtRound: [0, 0], sudden: false, tries: 0, rr: [0, 0], rrFace: [[], []], rrUsed: [{}, {}], pools: [], firstChosen: false, hold: null, placed: [0, 0], need: opt.need || [heroI.length, gmI.length], mode: opt.wild ? 'wild' : 'fixed', cap: opt.wild ? opt.wild.cap : 0, loc: opt.wild ? opt.wild.loc : 0 };
    if (opt.lazy) {
      b.hcards = {}; b.nextH = 1; heroI.forEach(i => addHand(b, 0, i));
      if (opt.nOut != null) { b.nOut = opt.nOut; b.rsv = [[], gmI.slice(opt.nOut).map(i => ({ id: i.id, sh: i.sh }))]; gmI.slice(0, opt.nOut).forEach(i => addHand(b, 1, i)); }          // only as many cards as the player has dice are out; the rest of the team waits (the signature last)
      else gmI.forEach(i => addHand(b, 1, i));
    }
    else { heroI.forEach(i => b.hand[0].push(mkUnit(b, i, 0).uid)); gmI.forEach(i => b.hand[1].push(mkUnit(b, i, 1).uid)); nidoMax(b); }
    b.pl = { side: 1, left: R.firstPlaceCount };
    if (opt.cap0 != null) { b.cap0 = opt.cap0; b.sendLeft = Math.max(0, opt.cap0 - (b.nOut || 0)); }          // you may use as many Pokémon in all as the leader has; the ones past those on the field are the replacements you may still send
    if (opt.fixed) { b.fcols = true; b.grow = opt.fixed; }          // the table starts empty: every card goes across from another or starts a column at either end, up to this many (Patrick, December 30, 2026); once the fight starts they are fixed
    if (opt.bill) { b.bill = opt.bill.slice(); b.isBill = true; }
    if (opt.wild) { b.starts = whoStarts(s); if (b.starts) wildDraw(s, b, 1).forEach(i => addHand(b, 1, i)); else b.pl.side = 0; }            // the first wild card comes up, or you put one down first
    return b;
  }

  // ---------------------------------------------------------------- placing the cards
  // it is luck who puts down the first card, against a trainer and against wild Pokémon (b.starts: 0 you, 1 they; kept with the fight). Whoever does puts down one, the other two, and so on: the two sides change places completely
  const whoStarted = b => (b.starts === 0 ? 0 : 1);          // (a fight from before that day: they did)
  const whoStarts = s => (R.starts === 'random' ? ri(s, 2) : R.starts === 'you' ? 0 : 1);
  // a new column may be started while there are fewer columns than cards in play (each side's next card counts)
  const colLimit = (b, side) => b.mode === 'wild' ? Math.max(b.placed[0] + (side === 0 ? 1 : 0), b.placed[1] + (side === 1 ? 1 : 0)) : b.limit;
  // may this card of yours still be moved: sent out since they last put one down, or (at a place) while someone has no opponent across from it
  const canPickUp = (b, u) => !!u && u.side === 0 && !u.ko && !!(b.pl && b.pl.side === 0) && ((b.fresh || []).indexOf(u.uid) >= 0 || !!b.pl.fix);          // (may it go back to your hand)
  const movable = (b, u) => !u.ko && ((b.fresh || []).indexOf(u.uid) >= 0 || !!(b.pl && b.pl.fix) || (b.mode === 'wild' && !!b.fcols && unmatched(b)));
  // what a trainer says as their signature Pokémon comes out: held back until now, or out from the start with the rest
  const sigLine = (b, id) => { const n = b.node, ls = D.sigLines; return (b.allOut ? D.sigFirst : ls[(n.charCodeAt(0) + n.charCodeAt(n.length - 1)) % ls.length]).replace('{mon}', CARDS[id].name); };
  function slotsFor(b, side) {
    if (side === 0 && b.pl && b.pl.canDraw) return [];          // the next one is theirs
    const out = []; b.cols.forEach((c, i) => { if (c[side] == null) out.push({ join: i }); });
    if (b.grow) { if (b.cols.length < b.grow) out.push(...(b.cols.length ? [{ at: 0 }, { at: b.cols.length }] : [{ at: 0 }])); }          // a new column goes at either end, never between two
    else if (!b.fcols && b.cols.length < colLimit(b, side)) for (let j = 0; j <= b.cols.length; j++) out.push({ at: j });
    return out;
  }
  // the new columns a card of yours that is already down could start instead (a card alone at an end is already there)
  function moveOut(b, u) {
    if (!b.grow || (b.pl && b.pl.fix) || !movable(b, u)) return []; const ci = colIdx(b, u.uid), alone = b.cols[ci][other(u.side)] == null, n = b.cols.length;
    return (n === 1 ? (alone ? [] : [0, n]) : [0, n].filter(at => !(alone && ci === (at ? n - 1 : 0)))).filter(() => n - (alone ? 1 : 0) < b.grow).map(at => ({ at }));
  }
  function enterHit(s, b, u, ci) {
    const foe = b.cols[ci][other(u.side)]; if (foe == null) return;
    const f = U(b, foe), t = tag(f, 'enter'); if (t && !f.ko) { abil(b, f, 'enter', { to: u.uid, n: t.n }); dealDamage(s, b, u, t.n, f, true); (b.entered = b.entered || []).push({ u: u.uid, by: f.uid, n: t.n }); }
  }
  // a card put down (or sliding over between rounds) has arrived; what that sets off (Charizard's burn) waits until every card is in place, and happens just before the dice (Patrick, December 30, 2026). Of two that face each other, the one that came later arrived opposite the other
  const arrive = (b, u) => { u.arr = b.arrs = (b.arrs || 0) + 1; };
  function arrivals(s, b) {
    b.entered = []; const came = [];
    b.cols.forEach((c, i) => { if (c[0] == null || c[1] == null) return; const x = U(b, c[0]), y = U(b, c[1]), late = (x.arr || 0) > (y.arr || 0) ? x : y; if (late.arr) came.push([late, i]); });
    b.units.forEach(u => { delete u.arr; }); came.forEach(([u, i]) => enterHit(s, b, u, i));
  }
  const canExpand = s => { const b = s.battle; return b.mode === 'wild' && b.placed[0] < b.cap && b.hand[0].length > 0 && wildLeft(s, b) > 0; };
  const unmatched = b => b.cols.some(c => (c[0] == null) !== (c[1] == null));
  // a wild fight starts only when every card faces another; if someone does not, you move a card
  function startOrFix(s) { const b = s.battle; if (b.fcols && unmatched(b)) { b.pl = { side: 0, left: 1, optional: false, fix: true }; return; } beginFight(s); }
  // once everything is down they wait for your OK: you may still take your last card back (or, in the wild, bring another) before the fight starts
  function confirmPlace(s) { const b = s.battle; if (b.mode === 'wild' && b.fcols && unmatched(b)) { b.pl = { side: 0, left: 1, optional: false, fix: true }; return; } b.pl = { side: 0, left: 1, optional: true, confirm: true }; }
  function beginFight(s) {
    const b = s.battle, wasRefill = !!b.refill;
    if (b.nOut != null && b.hcards) { const rest = b.hand[0].map(h => ({ id: b.hcards[h].id, sh: b.hcards[h].sh })); b.rsv[0] = b.rsv[0].concat(rest); b.refill = false; if (wasRefill && b.sendLeft != null) b.sendLeft = Math.max(0, b.sendLeft - (b.refillSent || 0)); b.refillSent = 0; }          // everyone you caught who is not out waits (you may send in ANYONE of them), and goes on waiting when only they sent somebody in; how many replacements you may still send is `sendLeft` (the leader's team size is the most you can use in all)          // in a trainer fight you can use as many as they have: the rest stay home (the strongest of the ones you did not put out come along)          // the cards you did not put out wait in reserve
    b.hand = [[], []]; if (b.hcards) b.hcards = {}; b.fresh = []; delete b.grow;
    if (b.fcols && b.mode === 'wild') b.cols = b.cols.filter(c => c[0] != null || c[1] != null);
    nidoMax(b); if (wasRefill) enterMatch(s); else startRound(s);
  }
  const rsvN = (b, side) => (b.rsv && b.rsv[side] ? (side === 0 && b.sendLeft != null ? Math.min(b.rsv[side].length, b.sendLeft) : b.rsv[side].length) : 0);          // only as many as you may still send in
  // after a round, a card knocked out is replaced from the reserve: they bring theirs (the signature last), then you pick yours; it drops into any empty column
  function needRefill(b) { return !!(b.fcols && b.nOut != null && [0, 1].some(sd => living(b, sd).length < b.nOut && rsvN(b, sd) > 0 && (sd === 1 || b.sendLeft == null || b.sendLeft > 0))); }
  function startRefill(s) {
    const b = s.battle; b.refill = true; b.lastMine = null; b.fresh = []; b.stage = 'place'; b.events = []; b.hand = [[], []]; b.hcards = {}; b.nextH = 1;
    const miss = sd => Math.min(b.nOut - living(b, sd).length, rsvN(b, sd), sd === 0 && b.sendLeft != null ? b.sendLeft : 99), m0 = miss(0), m1 = miss(1); b.refillSent = m0;
    for (let k = 0; k < m1; k++) { const i = b.rsv[1].shift(); addHand(b, 1, i); }
    if (m0 > 0) { b.rsv[0].forEach(i => addHand(b, 0, i)); b.rsv[0] = []; }
    b.need = [b.placed[0] + m0, b.placed[1] + m1];
    const one = whoStarted(b), two = other(one), miss1 = [m0, m1];          // the same order as at the start: whoever started one, the other two, and so on
    b.pl = miss1[one] > 0 ? { side: one, left: R.firstPlaceCount } : { side: two, left: R.placeCount };
  }
  function afterPlace(s, side) {
    const b = s.battle;
    if (b.mode === 'wild') {
      // the order is the same as against a trainer: whoever starts puts one down, the other side two, then two and two ... and whoever is left puts down the last one. You may stop whenever the two sides are equal, which cuts a pair in half:
      // when they started, after an odd number each it is your card or Fight! (never the deck), after an even number each it is theirs (tap the deck) or Fight! (never another of yours); when you started, the other way round
      if (b.placed[0] < b.placed[1] && b.hand[0].length) { b.pl = { side: 0, left: 1, optional: false }; return; }          // you answer theirs
      if (b.placed[1] < b.placed[0]) { const w = wildLeft(s, b) > 0 ? wildDraw(s, b, 1) : []; if (w.length) { addHand(b, 1, w[0]); b.pl = { side: 1, left: 1 }; } else confirmPlace(s); return; }        // they answer yours
      if (!canExpand(s)) { confirmPlace(s); return; }
      b.pl = { side: 0, left: 1, optional: true }; if (b.placed[0] % 2 !== whoStarted(b)) b.pl.canDraw = true;
      return;
    }
    if (b.placed[0] >= b.need[0] && b.placed[1] >= b.need[1]) { confirmPlace(s); return; }
    const done = sd => b.placed[sd] >= b.need[sd];
    if (b.pl.left <= 0 || done(side)) { const o = other(side); b.pl = done(o) ? { side, left: R.placeCount } : { side: o, left: R.placeCount }; }
  }
  // a trainer sends out one that was waiting instead of the card that was next (never the signature, the last of them): the two change places, and the others stay in order, the weakest first
  function callUp(b, hid, from) {
    const wait = b.rsv && b.rsv[1], c = wait && wait[from], h = b.hcards && b.hcards[hid], of = x => ({ id: x.id, sh: x.sh }); if (!c || !h || from >= wait.length - 1) return 'that one still waits';
    const was = of(h); Object.assign(h, of(c)); wait[from] = was; const others = b.hand[1].filter(k => k !== hid), l = byStrength(others.map(k => of(b.hcards[k])).concat(wait.slice(0, -1)));
    others.forEach((k, i) => Object.assign(b.hcards[k], l[i])); b.rsv[1] = l.slice(others.length).concat(wait.slice(-1)); return null;
  }
  function doPlace(s, a) {
    const b = s.battle; if (b.stage !== 'place') return 'not placing now';
    if (!b.pl || b.pl.side !== a.side) return 'not your turn to place';
    if (b.mode === 'wild' && b.pl.optional && !canExpand(s)) return 'no room for another card';
    if (b.pl.canDraw) return 'they go next: tap the deck, or Fight!';
    if (b.hand[a.side].indexOf(a.uid) < 0) return 'that card is not in the tray';
    if (a.join != null) { const c = b.cols[a.join]; if (!c || c[a.side] != null) return 'that space is taken'; }
    else if (a.at != null) { if (b.grow ? !slotsFor(b, a.side).some(x => x.at === a.at) : b.cols.length >= colLimit(b, a.side) || a.at < 0 || a.at > b.cols.length) return 'no room for another column'; }
    else return 'choose a space';
    if (a.side === 1 && a.from != null) { const no = callUp(b, a.uid, a.from); if (no) return no; }
    let uid = a.uid; if (b.hcards) { uid = mkUnit(b, b.hcards[a.uid], a.side).uid; delete b.hcards[a.uid]; }
    if (a.side === 1) { b.lastMine = null; b.fresh = []; }          // what they put down locks in the matchups: from now on you can only move what you send out after it
    if (a.side === 1) { const nd0 = node(b.node); if (nd0 && nd0.kind === 'boss') { const u1 = U(b, uid), seen = (s.seenCards = s.seenCards || {}); (seen[nd0.id] = seen[nd0.id] || []).push({ id: u1.id, sh: u1.sh }); } }          // a gym leader's card is only known once it has been put down in front of you
    let ci;
    if (a.join != null) { b.cols[a.join][a.side] = uid; ci = a.join; } else { const c = [null, null]; c[a.side] = uid; b.cols.splice(a.at, 0, c); ci = a.at; }
    b.hand[a.side].splice(b.hand[a.side].indexOf(a.uid), 1); b.pl.left--; b.firstChosen = true; b.placed[a.side]++; b.lastMine = a.side === 0 ? uid : null; if (a.side === 0) (b.fresh = b.fresh || []).push(uid); U(b, uid).pseq = b.seq = (b.seq || 0) + 1;          // your latest card is not locked in until someone else moves
    arrive(b, U(b, uid));
    afterPlace(s, a.side); return null;
  }

  // ---------------------------------------------------------------- a round: roll, assign, resolve
  function startRound(s) {
    const b = s.battle;
    arrivals(s, b); settle(s, b);
    const h0 = living(b, 0).length, g0 = living(b, 1).length;
    if (!h0 || !g0) { const h = h0 + rsvN(b, 0), g = g0 + rsvN(b, 1); b.stage = 'resolved'; b.events = []; b.out = h && g ? null : h && !g ? 'hero' : 'gm'; return; }     // a burn on entry can end it before a die is thrown (unless others are waiting: they come in first)
    b.round++; b.stage = 'assign'; b.events = []; b.asg = [{}, {}]; b.gmReady = false; b.pools = []; b.out = null; b.again = [{}, {}];
    if (b.round === 1) b.units.forEach(u => { if (u.ko || !has(u, 'ditto') || u.copied) return; if (u.side === 0) { if (dittoPick(b, u)) (b.copyAsk = b.copyAsk || []).push(u.uid); } else { const t = dittoPick(b, u); if (t) dittoCopy(b, u, t); } });
    nidoMax(b); b.units.forEach(u => { if (!u.ko) u.shield = shieldMax(b, u); });
    b.units.forEach(u => { if (u.ko) return; u.skip = u.skipNext; u.skipNext = false; u.lastHurt = u.hurt; u.hurt = 0; u.lastBlk = u.blk; u.blk = 0; u.lastCnt = u.cnt || 0; u.cnt = 0; u.dodging = false; u.dodgeSpent = false;
      if (u.asleep) { if (u.sleepFresh) { u.sleepFresh = false; u.skip = true; } else { const rl = die(s); if (rl >= 4) { u.asleep = false; ev(b, { t: 'text', msg: CARDS[u.id].name + ' wakes up (rolled ' + rl + ')' }); } else { u.skip = true; ev(b, { t: 'text', msg: CARDS[u.id].name + ' sleeps on (rolled ' + rl + ')' }); } } } u.hits = 0; });
    if (b.colMode) {                                             // one die per card, one column at a time, left to right: nothing is rolled until the column's turn
      b.dice = [[], []]; b.dcol = [[], []]; b.locked = [{}, {}]; b.fixed = [{}, {}]; b.rr = [0, 0]; b.rrFace = [[], []]; b.rrUsed = [{}, {}]; b.bonus = [0, 0];
      b.acted = {}; b.rolled = false; b.cur = -1; b.more = false; b.res = null; b.dealtRound = [0, 0]; b.healedRound = 0; b.before = {}; b.units.forEach(u => { b.before[u.uid] = u.hp; });
      [0, 1].forEach(sd => living(b, sd).forEach(u => tags(u).forEach(t => { if (t.t === 'reroll') b.bonus[sd] += +t.n; })));
      b.units.forEach(u => { u.elem = null; }); b.hold = null; return;
    }
    [0, 1].forEach(sd => {
      const n = living(b, sd).filter(u => !u.skip).length;
      b.dice[sd] = Array.from({ length: n }, () => die(s));
      b.dcol = b.dcol || [[], []]; b.dcol[sd] = diceColors(s, b, sd).slice(0, n);
      b.rr[sd] = sd === 0 ? R.baseRerolls : ((D.ai[s.ai] || {}).startRerolls || 0); b.rrFace[sd] = []; b.rrUsed[sd] = {}; (b.locked = b.locked || [{}, {}])[sd] = {}; (b.fixed = b.fixed || [{}, {}])[sd] = {};
      living(b, sd).forEach(u => tags(u).forEach(t => { if (t.t === 'reroll') b.rr[sd] += t.n; if (t.t === 'rerollFace' && b.rrFace[sd].indexOf(t.face) < 0) b.rrFace[sd].push(t.face); }));
    });
    [0, 1].forEach(sd => {                                           // a frozen die: the card keeps last round's number, already given to it, and it cannot be moved or rerolled
      const fx = b.fixed[sd]; let k = b.dice[sd].length - 1;
      living(b, sd).forEach(u => { if (u.frozen == null) return; if (!u.skip && k >= 0) { b.dice[sd][k] = u.frozen; b.asg[sd][u.uid] = { dice: [k], tgt: null }; fx[k] = 'ice'; b.locked[sd][k] = 1; ev(b, { t: 'text', msg: CARDS[u.id].name + "'s die is frozen at " + u.frozen }); k--; } u.frozen = null; });
    });
    living(b, 0).concat(living(b, 1)).forEach(u => { if (has(u, 'dampReroll') && b.cols[colIdx(b, u.uid)] && b.cols[colIdx(b, u.uid)][other(u.side)] != null) b.rr[other(u.side)] = Math.max(0, b.rr[other(u.side)] - 1); });
    b.units.forEach(u => { u.elem = null; });
    b.hold = null;
  }
  // ---- column mode: the next column (left to right) that still has a card to act; its dice are rolled when the player taps
  const pickColumn = b => b.cols.findIndex(c => [0, 1].some(sd => c[sd] != null && !b.acted[c[sd]] && !U(b, c[sd]).ko));
  function doRoll(s) {
    const b = s.battle; if (!b.colMode || b.stage !== 'assign' || b.rolled) return 'not now';
    const ci = pickColumn(b); if (ci < 0) return 'nothing left to roll'; b.cur = ci; const c = b.cols[ci];
    b.dice = [[], []]; b.asg = [{}, {}]; b.locked = [{}, {}]; b.fixed = [{}, {}]; b.dcol = [[], []]; b.rrUsed = [{}, {}]; b.rrFace = [[], []]; b.rr = [0, 0]; b.gmReady = false;
    [0, 1].forEach(sd => {
      const uid = c[sd]; if (uid == null) return; const u = U(b, uid); if (u.ko || u.skip) return;
      const fz = u.frozen != null; b.dice[sd] = [fz ? u.frozen : die(s)]; b.asg[sd][uid] = { dice: [0], tgt: null }; b.rr[sd] = fz ? 0 : R.baseRerolls; if (fz) { (b.frozenNow = b.frozenNow || [false, false])[sd] = true; u.frozen = null; } else if (b.frozenNow) b.frozenNow[sd] = false;
      living(b, sd).forEach(x => tags(x).forEach(t => { if (t.t === 'rerollFace' && b.rrFace[sd].indexOf(+t.face) < 0) b.rrFace[sd].push(+t.face); }));
      const foe = c[other(sd)] != null ? U(b, c[other(sd)]) : null; if (foe && !foe.ko && has(foe, 'dampReroll')) b.rr[sd] = Math.max(0, b.rr[sd] - 1);
    });
    b.rolled = true; return null;
  }
  function assignedDice(b, side) { const used = new Set(); Object.values(b.asg[side]).forEach(a => a.dice.forEach(i => used.add(i))); return used; }
  function doAssign(s, a) {
    const b = s.battle; if (b.stage !== 'assign') return 'not assigning now';
    const side = a.side, u = U(b, a.uid), d = b.dice[side][a.die];
    if (!u || u.side !== side || u.ko) return 'not your card'; if (u.skip) return CARDS[u.id].name + ' loses this round'; if (d == null) return 'no such die';
    const fx = (b.fixed && b.fixed[side]) || {}; if (fx[a.die]) return 'that die is locked in after the reroll'; const had = b.asg[side][u.uid]; if (had && had.dice.some(i => fx[i])) return CARDS[u.id].name + ' already has its die: locked in after the reroll';
    Object.keys(b.asg[side]).forEach(k => { const x = b.asg[side][k]; x.dice = x.dice.filter(i => i !== a.die); if (!x.dice.length) delete b.asg[side][k]; });
    const cur = b.asg[side][u.uid], sp = parseSpecial(CARDS[u.id].special);
    if (cur && sp && d === sp.face && b.dice[side][cur.dice[0]] === d && cur.dice.length < sp.count) cur.dice.push(a.die);
    else b.asg[side][u.uid] = { dice: [a.die], tgt: null };
    return null;
  }
  const iced = (b, u) => { const x = b.asg && b.asg[u.side] && b.asg[u.side][u.uid], fx = (b.fixed && b.fixed[u.side]) || {}; return !!x && x.dice.some(i => fx[i] === 'ice'); };          // is its die of this round a frozen one?
  function doUnassign(s, a) { const b = s.battle; if (b.stage !== 'assign') return 'not assigning now'; const x = b.asg[a.side][a.uid], fx = (b.fixed && b.fixed[a.side]) || {}; if (x && x.dice.some(i => fx[i])) return 'that die is locked in after the reroll'; delete b.asg[a.side][a.uid]; return null; }
  // a reroll: throw the dice you have not given out again, together. With no reroll left they are locked in after that.
  // `all` = every die not on a card yet; `dice` = a chosen set (the computer decides before it gives any out); `die` = one die (a card that lets you reroll a face for free)
  function doReroll(s, a) {
    const b = s.battle; if (b.stage !== 'assign') return 'not assigning now';
    if (b.colMode) {                                             // this card's die: one reroll of its own, then any the team's abilities add; a face a card lets you always reroll is free, once per die
      if (!b.rolled || !b.dice[a.side].length) return 'roll first'; if (b.frozenNow && b.frozenNow[a.side]) return 'this die is frozen: it cannot be rerolled'; const side = a.side, v = b.dice[side][0];
      if (b.rrFace[side].indexOf(v) >= 0 && !b.rrUsed[side][0]) b.rrUsed[side][0] = 1; else if (b.rr[side] > 0) b.rr[side]--; else if (b.bonus[side] > 0) b.bonus[side]--; else return 'no rerolls left';
      b.dice[side][0] = die(s); return null;
    }
    const side = a.side, locked = (b.locked = b.locked || [{}, {}])[side], used = assignedDice(b, side), n = b.dice[side].length;
    if (a.die != null) {
      const v = b.dice[side][a.die]; if (v == null) return 'no such die'; const free = b.rrFace[side].indexOf(v) >= 0; if (locked[a.die] && !free) return 'that die is locked in'; if (b.fixed && b.fixed[side] && b.fixed[side][a.die]) return 'that die is locked in after the reroll';
      if (!free) { if (b.rr[side] > 0) { b.rr[side]--; spent(b, side, [a.die]); } else return 'no rerolls left'; }          // (a free one never runs out: every time that number comes up)
      b.dice[side][a.die] = die(s); return null;
    }
    const set = (a.all ? Array.from({ length: n }, (_, i) => i) : (a.dice || [])).filter(i => b.dice[side][i] != null && !locked[i] && !used.has(i));
    if (!set.length) return 'nothing to reroll: dice you have given out, or already rerolled, stay as they are';
    if (b.rr[side] <= 0) return 'no rerolls left';
    b.rr[side]--; set.forEach(i => { b.dice[side][i] = die(s); }); spent(b, side, set);
    const fx = (b.fixed = b.fixed || [{}, {}])[side]; used.forEach(i => { fx[i] = 1; });              // the dice you had already given out stay where they are: no shuffling them once you have seen the new roll
    return null;
  }
  // dice thrown again are locked in once the last reroll of the round is used (with a card that gives an extra one they may all be thrown once more)
  function spent(b, side, dice) { const a = (b.again = b.again || [{}, {}])[side]; dice.forEach(i => { a[i] = 1; }); if (b.rr[side] <= 0) Object.keys(a).forEach(i => { b.locked[side][i] = 1; }); }
  // (the computer's own: said when the round is played, because its dice are not seen before)
  const usedOne = (b, side, e) => { if (side === 1) (b.used = b.used || []).push(Object.assign({ t: 'ab' }, e)); };
  function doTweak(s, a) {
    const b = s.battle, u = U(b, a.uid), was = u && b.dice[u.side] ? b.dice[u.side].slice() : [], no = tweak(s, a); if (!no && u) { const i = was.findIndex((v, j) => b.dice[u.side][j] !== v); if (i >= 0) usedOne(b, u.side, { u: u.uid, k: 'dieUp', was: was[i], n: b.dice[u.side][i] }); } return no;
  }
  function tweak(s, a) {
    const b = s.battle; if (b.stage !== 'assign') return 'not assigning now';
    const u = U(b, a.uid), t = u && (tag(u, 'incDie') || tag(u, 'setDie') || tag(u, 'turnDie') || tag(u, 'addDie')); if (!t || u.ko) return 'no such power';
    if (t.t === 'turnDie' || t.t === 'addDie') {                   // change any one of your dice: a 3 into a 4, a 1 into a 6 (once per battle), or add 2 (every other round)
      const i = a.die; if (i == null || b.dice[u.side][i] == null) return 'pick a die';
      if (b.fixed && b.fixed[u.side] && b.fixed[u.side][i]) return 'that die is locked in';
      const v = b.dice[u.side][i];
      if (t.t === 'turnDie') { if (v !== +t.from) return 'it must be a ' + t.from; if (t.once && u.onceTurn) return 'once per battle'; if (t.once) u.onceTurn = true; b.dice[u.side][i] = +t.to; return null; }
      if (b.round - u.lastTweak < t.every) return 'not this round'; if (v >= 6) return 'already a 6'; b.dice[u.side][i] = Math.min(6, v + t.n); u.lastTweak = b.round; return null;
    }
    if (b.round - u.lastTweak < t.every) return 'not this round';
    if (b.colMode) {
      if (!b.rolled) return 'roll first'; if (b.frozenNow && b.frozenNow[u.side]) return 'this die is frozen';
      if (t.t === 'setDie') { if (!b.dice[u.side].length) return 'no die to change'; b.dice[u.side][0] = t.v; u.lastTweak = b.round; return null; }
      if (!b.asg[u.side][u.uid]) return 'only on its own turn'; b.dice[u.side][0] = b.dice[u.side][0] % 6 + 1; u.lastTweak = b.round; return null;
    }
    if (t.t === 'setDie') {                                   // change ANY of your dice (not just the one on this card)
      const i = a.die; if (i == null || b.dice[u.side][i] == null) return 'pick a die';
      if (b.fixed && b.fixed[u.side] && b.fixed[u.side][i]) return 'that die is locked in after the reroll';
      b.dice[u.side][i] = t.v; u.lastTweak = b.round; return null;
    }
    const x = b.asg[u.side][u.uid]; if (!x) return 'give it a die first';
    const i = x.dice[0], v = b.dice[u.side][i]; b.dice[u.side][i] = v % 6 + 1; u.lastTweak = b.round; x.dice = [i]; return null;
  }
  function doAim(s, a) { const b = s.battle, x = b.asg[a.side][a.uid]; if (!x) return 'give it a die first'; x.tgt = a.tgt; return null; }
  function readyToGo(b, side) {
    if (b.colMode) return !!b.rolled;
    const free = b.dice[side].length - assignedDice(b, side).size;
    const bare = living(b, side).filter(u => !u.skip && !b.asg[side][u.uid]).length;
    return !(bare > 0 && free > 0);
  }

  // what a card does with a die: the move text, the best way to read it right now, and what it is worth (the bots and the screen both ask)
  function chosenMove(b, u, dice) {
    if (!dice || !dice.length || u.skip) return null;
    const face = dice[0], card = CARDS[u.id], sp = parseSpecial(card.special);
    if (sp && R.specials && dice.length === sp.count && face === sp.face) return { face, sp, str: card.special };
    let str = card.moves[face - 1], mel = null;
    if (/^Use the 6 move/i.test(str || '')) { const ci0 = colIdx(b, u.uid), f0 = ci0 >= 0 ? b.cols[ci0][other(u.side)] : null, o0 = f0 != null ? U(b, f0) : null; if (o0 && !o0.ko) { str = CARDS[o0.id].moves[5] || ''; mel = (CARDS[o0.id].movEls || [])[5] || ''; } else { str = ''; mel = ''; } }          // Mew's Metronome: the 6 move of the card opposite (nothing opposite: nothing happens) move of the card across, or 5a
    if (has(u, 'ditto')) {                                   // Ditto uses the move printed on one of the cards facing it: the one across, or a neighbour of that one (chosen when its turn comes)
      const src = b.dittoSrc && b.dittoSrc[u.uid], ci = colIdx(b, u.uid); let f = null;
      if (src != null) f = src >= 0 ? src : null; else f = ci >= 0 ? b.cols[ci][other(u.side)] : null;
      str = f != null ? CARDS[U(b, f).id].moves[face - 1] : '';
    }
    const el = has(u, 'ditto') ? '' : mel != null ? mel : (card.movEls || [])[face - 1] || '';
    return { face, mv: parseMove(str), str: str || '', el: el || 'normal' };
  }

  // coloured dice: you own the colours you have won from gym leaders; in a gym fight both sides also use the leader's colour (Lance: one of each)
  function diceColors(s, b, side) {
    const nd = node(b.node), boss = nd && nd.kind === 'boss' ? (nd.die || []) : [], own = (s.cdice || []).concat(boss.filter(c => (s.cdice || []).indexOf(c) < 0));
    return side === 0 ? own : boss.slice();
  }
  // a die the colour of the move's element adds to it (not to specials: they are not doubled)
  function colorBonus(b, u) {
    if (b.hypo && b.hypo.uid === u.uid) return b.hypo.bonus;
    const a = b.asg && b.asg[u.side] && b.asg[u.side][u.uid]; if (!a || a.dice.length !== 1) return 0;
    const col = b.dcol && b.dcol[u.side] && b.dcol[u.side][a.dice[0]]; return col && col === typeOf(u) ? R.colorBonus : 0;
  }
  const weakMult = (a, t) => (lc(CARDS[t.id].weak) === typeOf(a) && !(typeOf(t) === 'fire' && noWeakOn(a.side === t.side ? a : t, t))) ? 2 : 1;
  const noWeakOn = (a, t) => (t && false) || false;
  const noFireBonus = b => b.units.some(u => !u.ko && has(u, 'noWeak'));
  const wm = (b, a, t) => ((has(a, 'ancestor') || lc(CARDS[t.id].weak) === atkEl(b, a)) && !(noFireBonus(b) && (typeOf(t) === 'fire' || atkEl(b, a) === 'fire'))) ? 2 : 1;
  const eachLiving = b => b.units.filter(u => !u.ko);
  function unitsAt(b, u, offs, enemy) {
    const ci = colIdx(b, u.uid); if (ci < 0) return [];
    const side = enemy ? other(u.side) : u.side, out = [];
    offs.forEach(o => { const c = b.cols[ci + o]; if (!c || c[side] == null) return; const t = U(b, c[side]); if (!t.ko) out.push({ u: t, off: o }); });
    return out;
  }
  function auraBonus(b, u, k) {
    let add = 0; const ci = colIdx(b, u.uid);
    b.units.forEach(v => {
      if (v.ko || v.side !== u.side || v === u) return; const vi = colIdx(b, v.uid); if (vi < 0) return;
      tags(v).forEach(t => {
        if (t.t !== 'aura' || t.reach || (t.kind !== 'any' && t.kind !== k) || (t.el && t.el !== atkEl(b, u))) return;
        const d = ci - vi; if (t.side) { if ((t.side === '<' && d !== -1) || (t.side === '>' && d !== 1)) return; } else if (d === 0 || Math.abs(d) > t.range) return;
        add += t.n;
      });
    });
    return add;
  }
  // "you may" is the player's to say, every time (Patrick, January 1, 2027): your side's abilities of that kind wait for you, the computer's do what helps it most (bots.js, and below for each)
  // Victreebel's +3: yours once you have switched it on for this round; the computer's goes on its first attack
  const onceOn = (b, u) => !u.onceUsed && (u.side === 1 || u.boostR === b.round);
  function doOnce(s, a) { const b = s.battle, u = U(b, a.uid); if (b.stage !== 'assign') return 'not now'; if (!u || u.ko || u.skip || u.side !== 0 || !has(u, 'onceA')) return 'no such power'; if (u.onceUsed) return 'already used'; u.boostR = u.boostR === b.round ? null : b.round; return null; }
  // Porygon: which teammate's move, and which element; without a teammate it is taken back
  const canRetype = (b, u) => { const t = tag(u, 'retype'); return !!t && !u.ko && !u.skip && b.round - u.lastTweak >= t.every; };
  function doRetype(s, a) {
    const b = s.battle, u = U(b, a.uid), z = a.tgt == null ? null : U(b, a.tgt); if (b.stage !== 'assign') return 'not now'; if (!u || u.side !== 0 || !canRetype(b, u)) return 'not this round';
    if (a.tgt == null) { u.retype = null; return null; } if (!z || z === u || z.side !== 0 || z.ko || z.skip) return 'pick a teammate'; if (!Object.keys(D.elements).some(k => lc(k) === a.el)) return 'no such element'; u.retype = { r: b.round, tgt: z.uid, el: a.el }; return null;
  }
  // Jynx: whose die it may freeze as it falls
  function iceAsk(b) {
    if (b.stage !== 'resolved' || b.out || b.more) return null;
    for (const uid of b.ice || []) { const opts = living(b, 0).filter(x => x.lastDie != null && x.frozen == null).map(x => x.uid); if (opts.length) return { uid, opts }; } return null;
  }
  function doIce(s, a) { const b = s.battle, k = iceAsk(b); if (!k || (b.fzAsk && b.fzAsk.length)) return 'nothing to freeze'; if (a.uid != null && !k.opts.includes(a.uid)) return 'pick one of your Pokémon'; b.ice = b.ice.slice(1); if (a.uid != null) { abil(b, U(b, k.uid), 'koFreeze', { to: a.uid }); freezeDie(b, U(b, a.uid)); } return null; }
  function soloElectric(b, u) { return !b.units.some(x => !x.ko && x !== u && typeOf(x) === 'electric'); }
  function amountOf(b, u, e) {
    let n = e.n; if (u.chargeNow && e.n > 0) n += u.chargeNow;          // every number on the card goes up by 1 per charge
    if (e.main && !e.bonus) n += colorBonus(b, u);
    if (e.k === 'a') {
      n += auraBonus(b, u, 'a');
      tags(u).forEach(t => {
        if (t.t === 'dieBonus') { const a = b.asg[u.side][u.uid], col = a && a.dice.length === 1 && b.dcol && b.dcol[u.side][a.dice[0]]; if (col === t.color) n += t.n; }
        if (t.t === 'perBlocked') n += u.lastCnt || 0; else if (t.t === 'perHurt') n += u.lastHurt;
        else if (t.t === 'nido' && t.k === 'a') n += b.units.filter(x => !x.ko && x.side === u.side && x !== u && /^Nido/.test(CARDS[x.id].name)).length;
        else if (t.t === 'onceA' && onceOn(b, u) && !e.bonus) n += t.n; else if (t.t === 'lowA' && u.hp < t.hp) n += t.n; else if (t.t === 'soloEl' && typeOf(u) === 'electric' && soloElectric(b, u)) n += t.n;
      });
    } else if (e.k === 'b') {
      n += auraBonus(b, u, e.counter ? 'c' : 'b'); tags(u).forEach(t => { if (t.t === 'nido' && t.k === 'b') n += b.units.filter(x => !x.ko && x.side === u.side && x !== u && /^Nido/.test(CARDS[x.id].name)).length; });
    } else if (e.k === 'h') n += auraBonus(b, u, 'h');
    return n;
  }
  // when a card is alone, some cards turn their healing into attacks
  function effectsOf(b, u, clause) {
    const t = tag(u, 'alone');
    if (t && living(b, u.side).length === 1) return clause.map(e => e.k === 'h' ? { k: 'a', alone: 1, n: e.n, bonus: e.bonus, main: e.main, spec: t.sp || { opts: [[0]], spread: false, all: true } } : e);
    return clause;
  }
  function hitValue(b, a, t, n) { if (t.hp <= 0) return 0; const m = n * wm(b, a, t); return Math.min(m, t.hp) + (m >= t.hp ? 3 : (t.asleep ? -3 : 0)); }          // hitting a sleeper wakes it: not worth it unless the hit knocks it out
  // the neighbours' abilities that make a move reach one more column to the left or the right (Doduo, Dodrio)
  function reachOpts(b, u, opts) {
    const ci = colIdx(b, u.uid); if (ci < 0) return opts; let out = opts;
    b.units.forEach(v => { if (v.ko || v.side !== u.side || v === u) return; if (Math.abs(colIdx(b, v.uid) - ci) !== 1) return; tags(v).forEach(g => { if (g.t === 'aura' && g.reach) out = out.map(o => o.length ? o.concat([g.reach < 0 ? Math.min(...o) - 1 : Math.max(...o) + 1]) : o); }); });
    return out;
  }
  function candidates(b, u, e) {
    const enemy = e.k === 'a' || e.k === 's';
    if (e.spec.pick) {          // any N cards on that side: every way of choosing them is one option
      const pool = living(b, enemy ? other(u.side) : u.side).filter(x => enemy || e.k !== 'h' || x.hp > 0), n = Math.min(e.spec.pick, pool.length), out = [], ci = colIdx(b, u.uid);
      const go = (start, acc) => { if (acc.length === n) { out.push(acc.map(x => ({ u: x, off: Math.abs(colIdx(b, x.uid) - ci) }))); return; } for (let i = start; i < pool.length; i++) go(i + 1, acc.concat([pool[i]])); };
      if (n > 0) go(0, []); return out;
    }
    let opts = reachOpts(b, u, e.spec.opts);
    if (roams(b, u, e)) { const ci = colIdx(b, u.uid); opts = living(b, other(u.side)).map(x => [colIdx(b, x.uid) - ci]); }
    if (enemy && spreadsDragon(b, u, e)) opts = [[-1, 0], [0, 1]];          // Dratini: the target and one neighbour of it
    const out = opts.map(o => unitsAt(b, u, o, enemy)).filter(c => c.length);
    { const seenG = new Set(); const uniq = out.filter(g => { const k = g.map(t => t.u.uid).sort().join(','); if (seenG.has(k)) return false; seenG.add(k); return true; }); out.splice(0, out.length, ...uniq); }          // two options that hit exactly the same cards are one option: nothing to choose
    const sub = (x, y) => x !== y && x.every(t => y.some(z => z.u === t.u));
    if (!e.spec.spread && out.length > 1) { const keep = out.filter(g => !out.some(h => sub(g, h))); if (keep.length) out.splice(0, out.length, ...keep); }          // an option that is only part of another one ("<^ or ^>" at the edge) is never worth choosing
    if (e.k === 'h' && !e.spec.spread) {          // ghosts are weak to healing: the heal may go to a ghost across from any card it could heal (neighbours too), for double damage
      const gs = []; out.slice().forEach(g => g.forEach(t => { const c = b.cols[colIdx(b, t.u.uid)], gh = c && c[other(t.u.side)] != null ? U(b, c[other(t.u.side)]) : null; if (gh && !gh.ko && typeOf(gh) === 'dark' && gh.hp > 0 && gs.indexOf(gh) < 0) gs.push(gh); }));
      gs.forEach(gh => out.push([{ u: gh, off: 0, ghost: true }]));
    }
    return out;
  }
  const roams = (b, u, e) => (e.k === 'a' || e.k === 's') && has(u, 'anyTarget') && atkEl(b, u) === 'psychic';          // Mewtwo: any enemy, so which one is a choice
  const spreadsDragon = (b, u, e) => e.k === 'a' && atkEl(b, u) === 'dragon' && e.spec.opts.length === 1 && e.spec.opts[0].length === 1 && e.spec.opts[0][0] === 0 && b.units.some(x => !x.ko && x !== u && x.side === u.side && has(x, 'dragonSpread'));
  function pickTargets(b, u, e, amt, hint) {
    const cand = candidates(b, u, e); if (!cand.length) return [];
    if ((e.spec.all && !spreadsDragon(b, u, e) && !roams(b, u, e) && !cand.some(c => c[0] && c[0].ghost)) || cand.length === 1) return cand[0];
    if (hint != null) { const h = Array.isArray(hint) ? cand.find(c => c.length === hint.length && c.every(t => hint.indexOf(t.u.uid) >= 0)) : cand.find(c => c.some(t => t.u.uid === hint)); if (h) return h; }
    const score = c => c.reduce((sum, t) => sum + (e.k === 'a' ? hitValue(b, u, t.u, amt) : t.ghost ? hitValue(b, u, t.u, amt * 2) : Math.min(amt, t.u.max - t.u.hp)), 0);
    return cand.reduce((best, c) => score(c) > score(best) ? c : best);
  }
  // what a status is worth to the one who gives it (rough, for the computer)
  const stV = (b, T, st) => T.ko || T.hp <= 0 ? 0 : st === 'stun' ? (T.skip || T.skipNext ? 0.3 : 2.6) : st === 'sleep' ? (T.asleep ? 0 : 3.4) : st === 'poison' ? (T.poison || T.poisonNew ? 0 : 1.6) : st === 'freeze' ? 1.1 : 0;
  function clauseValue(b, u, clause, hint) {
    let v = 0;
    effectsOf(b, u, clause).forEach(e => {
      const amt = amountOf(b, u, e);
      if (e.k === 'a') { const T = pickTargets(b, u, e, amt, hint); if (e.spec.spread) { let r = amt; T.forEach(t => { const x = Math.min(r, Math.ceil(t.u.hp / wm(b, u, t.u))); r -= x; v += hitValue(b, u, t.u, x); }); } else T.forEach(t => { v += hitValue(b, u, t.u, amt); }); if (!T.length) v -= 0.5; else { if (e.pierce) v += 0.4 * T.length; if (e.drain) v += 0.5 * Math.min(amt, u.max - u.hp + 1); (e.sts || []).forEach(st => T.forEach(t => { v += stV(b, t.u, st); })); } }
      else if (e.k === 'h') { const T = pickTargets(b, u, e, amt, hint); let r = amt; T.forEach(t => { if (t.ghost) { v += hitValue(b, u, t.u, amt * 2); return; } const x = t.u.hp <= 0 ? 0 : Math.min(e.spec.spread ? r : amt, t.u.max - t.u.hp); r -= x; v += x * 0.9; }); }
      else if (e.k === 'b') v += amt * (living(b, other(u.side)).some(x => !x.skip) ? 0.55 : 0.1);
      else if (e.k === 'o') v += 1.2 * (living(b, other(u.side)).some(x => !x.skip) ? 1 : 0.2);
      else if (e.k === 's' && e.self) v -= stV(b, u, e.st);
      else if (e.k === 's') { const T = pickTargets(b, u, e, 0, hint); T.forEach(t => { v += stV(b, t.u, e.st); }); }
      else if (e.k === 'g') v += 0.9 * pickTargets(b, u, e, 0, hint).length;
      else if (e.k === 'd') v -= e.n * 1.3 + (u.hp <= e.n ? 6 : 0);
    });
    return v;
  }
  function bestClause(b, u, mv, hint) {
    if (!mv) return null;
    let best = null, bv = -1e9; mv.clauses.forEach(cl => { const v = clauseValue(b, u, cl, hint); if (v > bv) { bv = v; best = cl; } });
    return { clause: best, value: bv };
  }
  // a short reading of what a die does for a card (the board shows it)
  function preview(b, u, face, dice, di) {
    if (di != null) { const col = b.dcol && b.dcol[u.side] && b.dcol[u.side][di]; const hm = chosenMove(b, u, dice || [face]); b.hypo = { uid: u.uid, bonus: col && col === typeOf(u) ? R.colorBonus : 0, el: hm ? hm.el : null }; try { return preview(b, u, face, dice); } finally { b.hypo = null; } }
    const m = chosenMove(b, u, dice || [face]); if (!m) return { txt: u.skip ? 'loses a round' : '—', value: 0 };
    if (m.sp) { const v = m.sp.effs.reduce((t, e) => t + (e.k === 'a' ? e.n * (e.scope ? 2.2 : 1.4) : e.k === 'h' ? e.n * 0.8 : e.n * 0.5), 0); return { txt: 'Special ' + m.sp.raw.replace(/^\d+:\s*/, ''), value: v, special: true }; }
    const c = bestClause(b, u, m.mv); return { txt: m.str || '—', value: c ? c.value : 0, clause: c && c.clause };
  }

  // ---------------------------------------------------------------- damage, healing, knock-outs
  function healUnit(b, t, n, src, mv) {
    if (t.ko || n <= 0 || t.hp <= 0) return 0;                   // a card at 0 cannot be healed: it falls at the end of the round
    const foe = b.units.find(x => !x.ko && x.side !== t.side && tags(x).some(g => { if (g.t !== 'noHeal') return false; const xi = colIdx(b, x.uid), ti = colIdx(b, t.uid); return g.offs.indexOf(ti - xi) >= 0; }));
    if (foe) { abil(b, foe, 'noHeal', { to: t.uid }); return 0; }
    if (t.poison || t.poisonNew || t.skipNext || t.asleep || t.fzBy != null) { t.poison = t.poisonNew = false; t.skipNext = false; t.asleep = false; t.sleepFresh = false; t.fzBy = null; ev(b, { t: 'status', u: t.uid, st: 'cured' }); }          // a heal removes every status
    const twice = has(t, 'doubleHeal'); if (twice) n *= 2;
    const x2 = !!(mv && src && elemX2(b, atkEl(b, src), typeOf(t))); if (x2) n *= 2;                 // a heal of the element of the card it heals is twice as good
    const got = Math.min(n, t.max - t.hp); if (got <= 0) return 0;
    t.hp += got; ev(b, { t: 'heal', u: t.uid, n: got, hp: t.hp, by: src ? src.uid : null, x2 }); if (twice) abil(b, t, 'doubleHeal'); return got;
  }

  // ---- moving cards between columns (Kadabra, Celebi, Abra, the Machop line, Rhyhorn and Rhydon); Golbat and Tangela forbid it for the other side
  const blocksMove = (b, side) => b.units.some(x => !x.ko && x.side !== side && (has(x, 'noMove') || has(x, 'noMoveAb')));
  // after a card is called back, which of your living neighbours could slide over to face its opponent (only when there is an opponent there)
  function slideOpts(b, uid) {
    const ci = colIdx(b, uid); if (ci < 0 || b.cols[ci][1] == null || U(b, b.cols[ci][1]).ko) return [];
    return [ci - 1, ci + 1].map(j => b.cols[j] && b.cols[j][0] != null ? U(b, b.cols[j][0]) : null).filter(z => z && !z.ko).map(z => z.uid);
  }
  function dropEmpty(b) { b.cols = b.cols.filter(c => c[0] != null || c[1] != null); }
  function shiftUnit(b, u, dir) {
    const ci = colIdx(b, u.uid), ni = ci + dir; if (ci < 0 || ni < 0 || ni >= b.cols.length) return false;
    const sd = u.side, o = b.cols[ni][sd]; b.cols[ni][sd] = u.uid; b.cols[ci][sd] = o == null ? null : o;
    dropEmpty(b); return true;
  }
  function pushSide(b, side, dir) {
    const n = b.cols.length, idx = Array.from({ length: n }, (_, i) => i); if (dir > 0) idx.reverse();
    idx.forEach(i => { const src = i - dir; if (src < 0 || src >= n) return; if (b.cols[i][side] == null && b.cols[src][side] != null) { b.cols[i][side] = b.cols[src][side]; b.cols[src][side] = null; } });
    dropEmpty(b);
  }
  function hauntAsk(b) {
    if (!b.haunt) return null;
    const h = U(b, b.haunt.hid); if (!h || h.ko || h.hauntUsed) return null;
    return { hid: h.uid, opts: b.haunt.opts.slice() };
  }
  function doMove(s, a) {
    const b = s.battle; if (b.stage !== 'assign') return 'not now';
    const u = U(b, a.uid); if (!u || u.ko || u.side !== a.side || !has(u, 'mover')) return 'that card cannot move';
    if (u.movedR === b.round) return 'once a round'; if (blocksMove(b, u.side)) return 'something stops it moving';
    if (!shiftUnit(b, u, a.dir < 0 ? -1 : 1)) return 'no column that way';
    u.movedR = b.round; ev(b, { t: 'text', msg: CARDS[u.id].name + ' changes column' }); enterHit(s, b, u, colIdx(b, u.uid)); nidoMax(b); return null;
  }
  // swapping this card with an ally: Gyarados once a battle, Kadabra once a round, Celebi once a round (before the dice are given out). Between rounds, so before anything has been assigned.
  function doGSwap(s, a) {
    const b = s.battle; if (b.stage !== 'assign') return 'only between rounds';
    const u = U(b, a.uid), z = U(b, a.with); if (!u || !z || u.side !== z.side || u === z || u.ko || z.ko || !(has(u, 'swapOnce') || has(u, 'swapSelf') || has(u, 'mover'))) return 'cannot swap';
    if (Object.keys(b.asg[u.side]).length) return 'before the dice are given out';
    const once = has(u, 'swapOnce'); if (once ? u.onceUsed : u.swapR === b.round) return once ? 'already used' : 'once a round'; if (blocksMove(b, u.side)) return 'a card here stops cards moving';
    const ci = colIdx(b, u.uid), cj = colIdx(b, z.uid); b.cols[ci][u.side] = z.uid; b.cols[cj][u.side] = u.uid; if (once) u.onceUsed = true; else u.swapR = b.round;
    ev(b, { t: 'text', msg: CARDS[u.id].name + ' swaps places with ' + CARDS[z.id].name }); usedOne(b, u.side, { u: u.uid, k: 'swapped', with: z.uid }); enterHit(s, b, u, cj); enterHit(s, b, z, ci); nidoMax(b); return null;
  }
  function doSwap(s, a) {
    const b = s.battle; if (b.stage !== 'assign') return 'not now';
    const z = U(b, a.uid), p = U(b, a.a), q = U(b, a.b);
    if (!z || z.ko || z.side !== a.side || !has(z, 'swapper') || z.skip) return 'that card cannot swap'; if (z.swapR === b.round) return 'once a round';
    if (!p || !q || p === q || p.ko || q.ko || p.side === z.side || q.side === z.side) return 'swap two opponents'; if (blocksMove(b, z.side)) return 'something stops it';
    const ci = colIdx(b, p.uid), cj = colIdx(b, q.uid), sd = p.side; b.cols[ci][sd] = q.uid; b.cols[cj][sd] = p.uid;
    z.swapR = b.round; ev(b, { t: 'text', msg: CARDS[z.id].name + ' swaps ' + CARDS[p.id].name + ' and ' + CARDS[q.id].name }); usedOne(b, z.side, { u: z.uid, k: 'swapper', to: p.uid, with: q.uid }); enterHit(s, b, p, cj); enterHit(s, b, q, ci); nidoMax(b); return null;
  }
  function doHaunt(s, a) {
    const b = s.battle, k = hauntAsk(b); if (!k) return 'nothing to keep';
    if (a.uid == null) { b.haunt = null; return null; }
    if (k.opts.indexOf(a.uid) < 0) return 'pick one of the fallen'; const h = U(b, k.hid), f = U(b, a.uid);
    h.ghost = CARDS[f.id].ability; h.hauntUsed = true; b.haunt = null; ev(b, { t: 'text', msg: CARDS[h.id].name + ' keeps ' + CARDS[f.id].name + '\'s ability' }); return null;
  }
  // a frozen die: the card's next roll is the number it last had, and it cannot be rerolled or changed (it is repeated, for one round)
  // the computer's freeze choice: lock a poor roll, let a good one go
  // Easy locks a roll of 3 or less. The others weigh the roll against what the card would be expected to roll next round, counting the reroll its owner may have (a frozen die cannot be rerolled): lock it only if it is worse than that
  function fzKeep(b, u, level) {
    if (u.lastDie == null) return false;
    const lv = (D.ai || {})[level] || {}; if (lv.random >= 1) return u.lastDie <= 3;
    const v = f => { const m = chosenMove(b, u, [f]); if (!m || !m.mv) return 0; const c = bestClause(b, u, m.mv, null); return c ? c.value : 0; };
    const vs = [1, 2, 3, 4, 5, 6].map(v), mean = vs.reduce((t, x) => t + x, 0) / 6;
    let best2 = 0; vs.forEach(x => vs.forEach(y => { best2 += Math.max(x, y); })); best2 /= 36;                  // a reroll: the better of two throws
    const owner = u.side, rr = owner === 0 ? Math.max(1, (b.rr && b.rr[0]) || 0) : 0, share = Math.min(1, rr / Math.max(1, living(b, owner).length));
    return v(u.lastDie) < mean + share * (best2 - mean);
  }
  function doFreeze(s, a) { const b = s.battle, u = U(b, a.uid); if (!b.fzAsk || b.fzAsk.indexOf(a.uid) < 0 || !u) return 'nothing to decide'; b.fzAsk = b.fzAsk.filter(x => x !== a.uid); if (a.keep && !u.ko) { u.frozen = u.lastDie; ev(b, { t: 'text', msg: CARDS[u.id].name + "'s die is frozen" }); } return null; }
  function freezeDie(b, u) { if (u.ko || u.lastDie == null || u.frozen != null) return; u.frozen = u.lastDie; ev(b, { t: 'text', msg: CARDS[u.id].name + "'s die is frozen" }); }
  function knockOut(s, b, T, src) {
    T.ko = true; T.hp = Math.min(T.hp, 0); ev(b, { t: 'ko', u: T.uid, hp: 0 }); nidoMax(b, T.uid);
    b.pools.forEach(p => { if (p.uid === T.uid) p.n = 0; });
    const hn = b.units.find(x => !x.ko && x.side === T.side && x !== T && has(x, 'haunt') && !x.hauntUsed);
    if (hn && tagsOf(CARDS[T.id]).length && !tagsOf(CARDS[T.id]).some(g => g.t === 'haunt')) {
      if (T.side === 1) { hn.ghost = CARDS[T.id].ability; hn.hauntUsed = true; abil(b, hn, 'haunt', { to: T.uid }); }
      else { b.haunt = b.haunt && b.haunt.hid === hn.uid ? b.haunt : { hid: hn.uid, opts: [] }; b.haunt.opts.push(T.uid); }
    }
    const ci = colIdx(b, T.uid);
    tags(T).forEach(g => {
      if (g.t === 'koSkip' && src && !src.ko) { src.skipNext = true; abil(b, T, 'koSkip', { to: src.uid }); ev(b, { t: 'skip', u: src.uid }); }
      if (g.t === 'koFreeze' && T.side === 0) (b.ice = b.ice || []).push(T.uid);          // (yours: asked once the round is over)
      else if (g.t === 'koFreeze') { const al = living(b, T.side).filter(x => x !== T && x.lastDie != null && x.frozen == null), best = al.sort((p, q) => preview(b, q, q.lastDie, [q.lastDie]).value - preview(b, p, p.lastDie, [p.lastDie]).value)[0]; if (best) { abil(b, T, 'koFreeze', { to: best.uid }); freezeDie(b, best); } }
      if (g.t === 'koThorn' && src && !src.ko) { abil(b, T, 'koThorn', { to: src.uid, n: g.n }); dealDamage(s, b, src, g.n, T, true); }
      if (g.t === 'koHeal') { const got = [-1, 1].reduce((n, o) => { const c = b.cols[ci + o]; return n + (c && c[T.side] != null ? healUnit(b, U(b, c[T.side]), g.n, T) : 0); }, 0); if (got) abil(b, T, 'koHeal', { n: g.n }); }
    });
    b.units.forEach(x => { if (!x.ko && x !== T) tags(x).forEach(g => { if (g.t === 'koAnyHeal') { const got = healUnit(b, x, g.n, x); if (got) abil(b, x, 'koAnyHeal', { n: got }); } }); });
  }
  // the end of a round: every card at 0 falls (it has made its move, and nobody could heal it)
  function settle(s, b) {
    const fell = () => b.units.filter(u => !u.ko && u.hp <= 0).sort((p, q) => colIdx(b, p.uid) - colIdx(b, q.uid) || p.side - q.side);          // (left to right, like everything else)
    for (let l = fell(); l.length; l = fell()) l.forEach(u => { const src = u.zeroBy != null ? U(b, u.zeroBy) : null; u.zero = false; knockOut(s, b, u, src && !src.ko ? src : null); });          // (until nobody is left at 0: a card that falls can take the one that beat it along)
  }
  const shieldMax = (b, T) => tags(T).reduce((t, g) => t + (g.t === 'shield' ? g.n : g.t === 'nido' && g.k === 'd' ? b.units.filter(x => !x.ko && x.side === T.side && x !== T && /^Nido/.test(CARDS[x.id].name)).length : 0), 0);
  function dealDamage(s, b, T, n, src, raw, weak, pierced) {
    if (T.ko || n <= 0) return 0;
    { const red = (pierced || raw) ? 0 : shieldMax(b, T); if (red > 0) { const cut = Math.min(red, n); n -= cut; abil(b, T, has(T, 'shield') ? 'shield' : 'nido', { n: cut, d: 1 }); if (n <= 0) { ev(b, { t: 'blocked', u: T.uid, n: cut }); return 0; } } }          // "takes N less damage": every time it takes damage, from anything     // a shield soaks damage of any kind (a card's own hurt included) until it is used up, once a round
    if (!raw && T.asleep) { T.asleep = false; T.sleepFresh = false; ev(b, { t: 'text', msg: CARDS[T.id].name + ' wakes up' }); }          // any attack that hurts it wakes it (pierce too)
    const stood = T.hp > 0; T.hp -= n; T.hurt += n; if (src) b.dealt[src.side] += n; b.dealtRound[src ? src.side : other(T.side)] += n;
    if (T.hold === b.round && T.hp < 1) T.hp = 1; const on = T.hp <= 0 && !T.ko && has(T, 'survive') && !T.survUsed;
    ev(b, { t: 'dmg', u: T.uid, n, hp: on ? 1 : Math.max(0, T.hp), by: src ? src.uid : null, weak: !!weak });
    if (!raw && src) tags(T).forEach(g => {
      if (g.t === 'hitSkip') { src.skipNext = true; abil(b, T, 'hitSkip', { to: src.uid }); ev(b, { t: 'skip', u: src.uid }); }
      if (g.t === 'bigHit' && n >= g.min) { abil(b, T, 'bigHit', { to: src.uid, n: g.n }); dealDamage(s, b, src, g.n, T, true); }
    });
    if (T.hp <= 0 && !T.ko) {
      if (on) { T.survUsed = true; T.hp = 1; abil(b, T, 'survive'); }
      else { if (stood) T.zeroBy = src ? src.uid : null; T.zero = true; }                 // out at 0, but it still gets to make its move: it falls when the round ends. The hit that brought it to 0 knocked it out: nothing that hits it afterwards changes that (Patrick, December 31, 2026)
    }
    return n;
  }

  // dodging: which of a card's dodge abilities could be used right now (`inHit` = the hit has already been counted against it)
  function dodgeAvail(b, T, inHit) {
    const ta = tags(T); if (T.ko) return false;
    if (ta.some(g => g.t === 'dodgeMatch') && !T.dodgeUsed) return true;
    return ta.some(g => g.t === 'dodgeAfterFirst') && T.hits > (inHit ? 1 : 0);
  }
  function dodgeSpend(b, T) {          // (which of them it was)
    const ta = tags(T); if (ta.some(g => g.t === 'dodgeMatch') && !T.dodgeUsed) { T.dodgeUsed = true; return 'dodgeMatch'; }
    return 'dodgeAfterFirst';
  }
  // one attack of n damage from A on T (off = how many columns across it came from)
  // every attack on a card that has thorns costs the attacker, even when it was blocked or countered
  function hit(s, b, A, T, n, off, opt) {
    b.thornFlag = false; hit0(s, b, A, T, n, off, opt);
    if (b.thornFlag) { b.thornFlag = false; tags(T).forEach(g => { if (g.t === 'thorns' && !A.ko && A.side !== T.side) { abil(b, T, 'thorns', { to: A.uid, n: g.n }); dealDamage(s, b, A, g.n, T, true); } }); }
  }
  function hit0(s, b, A, T, n, off, opt) {
    if (T.ko || A.ko) return;
    opt = opt || {};
    if (b.planning && !has(A, 'first')) { (b.pend = b.pend || []).push({ k: 'hit', A: A.uid, T: T.uid, n, off, dec: b.curDec, opt }); return; }          // attacks are declared first; the damage lands after the blocks
    if (!b.redirecting && T.side !== A.side) {                    // Alakazam: the attack of the card opposite it can be turned onto that card's own team (even itself), but not two rounds in a row
      const say = T.side === 0 && b.curDec && b.curDec.turn, mine = say && U(b, say.by), to = say && U(b, say.to);          // (yours: where you said, or not at all)
      if (mine && to && !mine.ko && !to.ko && mine.redirR !== b.round) { mine.redirR = b.round; abil(b, mine, 'redirect', { to: to.uid, by: A.uid }); b.redirecting = true; hit(s, b, A, to, n, Math.abs(colIdx(b, to.uid) - colIdx(b, A.uid)), opt); b.redirecting = false; return; }
      const ai = colIdx(b, A.uid), z = T.side === 0 ? null : b.units.find(x => !x.ko && x.side === T.side && has(x, 'redirect') && colIdx(b, x.uid) === ai && !(x.redirR >= b.round - 1));
      if (z) {
        let best = null, bv = 0;          // (to where it does its own team the most harm)
        living(b, A.side).forEach(x => { if (x === T) return; const v = hitValue(b, A, x, n); if (v > bv) { bv = v; best = x; } });
        if (best) { z.redirR = b.round; abil(b, z, 'redirect', { to: best.uid, by: A.uid }); b.redirecting = true; hit(s, b, A, best, n, Math.abs(colIdx(b, best.uid) - colIdx(b, A.uid)), opt); b.redirecting = false; return; }
      }
    }
    ev(b, { t: 'hit', u: T.uid, by: A.uid, n });          // (for the screen: which attack the next events belong to, and its number before anything changes it)
    if (T.dodging && !T.dodgeSpent) { T.dodgeSpent = true; ev(b, { t: 'dodge', u: T.uid }); return; }          // the first attack against a card that used dodge misses completely (pierce too), and triggers nothing
    const ta = tags(T), at = has(A, 'ancestor') ? lc(CARDS[T.id].weak) : atkEl(b, A);
    if (off !== 0 && ta.some(g => g.t === 'onlyOpp')) { ev(b, { t: 'immune', u: T.uid }); abil(b, T, 'onlyOpp', { by: A.uid }); return; }
    if (ta.some(g => g.t === 'nullLevels' && R.levelLabels[CARDS[A.id].level - 1] >= +g.min)) { ev(b, { t: 'immune', u: T.uid }); abil(b, T, 'nullLevels', { by: A.uid }); (opt.sts || []).forEach(st => applyStatus(b, A, T, st)); return; }          // no damage, but a status still takes
    const ab = ta.find(g => g.t === 'absorb' && g.el === at); if (ab) { abil(b, T, 'absorb', { el: at, n: healUnit(b, T, n, T), by: A.uid }); return; }
    if (has(A, 'distFall') && off) { const less = Math.min(n, Math.abs(off)); n -= less; if (less) abil(b, A, 'distFall', { n: less, to: T.uid }); }
    if (n <= 0) return;
    T.hits++;
    if (dodgeAvail(b, T, true)) {                                  // a card that may dodge: the player has been asked about their own cards (the computer always dodges)
      const want = b.curDec && b.curDec[T.uid] != null ? b.curDec[T.uid] : true;
      if (want) { ev(b, { t: 'dodge', u: T.uid }); abil(b, T, dodgeSpend(b, T), { by: A.uid }); return; }
    }
    ((b.landed = b.landed || {})[A.uid] = b.landed[A.uid] || {})[T.uid] = b.landed[A.uid][T.uid] || 0;          // it hit (not dodged); below: the damage it did
    b.thornFlag = true; const pr = !!(opt.pierce || has(A, 'pierce'));
    const raw = n, m = wm(b, A, T); n *= m; const weak = m === 2;
    if (weak && has(A, 'ancestor') && lc(CARDS[T.id].weak) !== atkEl(b, A)) abil(b, A, 'ancestor', { to: T.uid, el: lc(CARDS[T.id].weak) });
    if (!weak && noFireBonus(b) && (has(A, 'ancestor') || lc(CARDS[T.id].weak) === atkEl(b, A))) b.units.forEach(x => { if (!x.ko && has(x, 'noWeak')) abil(b, x, 'noWeak', { to: T.uid, by: A.uid }); });
    const sh = ta.find(g => g.t === 'typeShield' && g.types.indexOf(at) >= 0); if (sh && !pr) { const cut = Math.min(n, sh.n != null ? sh.n : R.typeShield); n -= cut; if (cut) abil(b, T, 'typeShield', { n: cut, el: at, by: A.uid }); }          // "Immune to ground": three less from that type
    const ms = ta.find(g => g.t === 'matchShield');
    if (ms && !pr && living(b, T.side).length > 1 && colIdx(b, A.uid) === colIdx(b, T.uid)) { const cut = Math.min(n, ms.n); n -= cut; if (cut) abil(b, T, 'matchShield', { n: cut, by: A.uid }); }
    if (n <= 0) { ev(b, { t: 'blocked', u: T.uid, n: 0 }); return; }
    if (!opt.pierce && !has(A, 'pierce')) {          // a pierce is damage that blocks and counters cannot stop
      const ti = colIdx(b, T.uid);
      const own = b.pools.filter(p => p.uid === T.uid && p.n > 0 && p.cover.indexOf(0) >= 0);
      own.forEach(p => { if (n <= 0) return; const mu = blkMult(b, p, A), take = Math.min(p.n * mu, n); p.n -= Math.ceil(take / mu); n -= take; T.blk += take; ev(b, { t: 'blocked', u: T.uid, n: take, x2: mu > 1 }); if (p.free && take > 0) (p.from || []).forEach(q => abil(b, U(b, q), q === T.uid ? 'nidoCounter' : 'giveCounter', { to: T.uid, n: take })); if (p.counter && take > 0) reflect(s, b, A, T, take, mu > 1); });
      if (n > 0) {
        let best = null;
        b.pools.forEach(p => {
          if (p.n <= 0 || p.uid === T.uid) return; const B = U(b, p.uid); if (B.ko || B.side !== T.side) return;
          if (p.cover.indexOf(ti - colIdx(b, B.uid)) < 0) return;
          const nb = raw * (weakOnly(b, A, B)), mu = blkMult(b, p, A); const take = Math.min(p.n * mu, nb), left = nb - take;
          if (left < n && B.hp > left && (!best || take > best.take)) best = { p, B, take, left };
        });
        if (best) { best.p.n -= Math.ceil(best.take / blkMult(b, best.p, A)); best.B.blk += best.take; const x2b = blkMult(b, best.p, A) > 1; ev(b, { t: 'blocked', u: best.B.uid, n: best.take, for: T.uid, x2: x2b }); n = 0; if (best.left > 0) dealDamage(s, b, best.B, best.left, A, true); if (best.p.counter && best.take > 0) reflect(s, b, A, best.B, best.take, x2b); }
      }
    }
    if (n > 0) {
      const dealt = dealDamage(s, b, T, n, A, false, weak, pr);
      b.landed[A.uid][T.uid] += dealt;
      if (dealt > 0) {                                                   // a fully blocked, countered or soaked attack applies nothing
        if (opt.drain) healUnit(b, A, dealt, A);                       // drain: the attacker heals for the damage it really dealt
        (opt.sts || []).forEach(st => applyStatus(b, A, T, st));
      }
    }
  }
  // a counter sends the damage it soaked up straight back to the attacker
  function reflect(s, b, A, T, n, x2) { if (A.ko || n <= 0) return; T.cnt = (T.cnt || 0) + n; ev(b, { t: 'counter', u: T.uid, to: A.uid, n, x2: !!x2 }); dealDamage(s, b, A, n, T, true); }
  // statuses: poison (1 damage at the end of every round from the next one on, no stacking), stun (loses its next turn), freeze (the one who froze it decides at the end of the round whether its die is locked)
  function applyStatus(b, A, T, st) {
    if (T.ko) return;
    if (st === 'poison') { if (!T.poison && !T.poisonNew) { T.poisonNew = true; ev(b, { t: 'status', u: T.uid, st: 'poison', by: A ? A.uid : null }); } }
    else if (st === 'stun') { T.skipNext = true; ev(b, { t: 'skip', u: T.uid, by: A ? A.uid : null }); ev(b, { t: 'status', u: T.uid, st: 'stun', by: A ? A.uid : null }); }
    else if (st === 'sleep') { if (!T.asleep) { T.asleep = true; T.sleepFresh = true; ev(b, { t: 'status', u: T.uid, st: 'sleep', by: A ? A.uid : null }); } }          // a sleeping card cannot be put to sleep again
    else if (st === 'freeze') { T.fzBy = A ? A.side : other(T.side); ev(b, { t: 'status', u: T.uid, st: 'freeze', by: A ? A.uid : null }); }
  }
  // the elemental bonus (always x2): the same element on both sides; unfilled faces are normal and never get one; with Lapras out, fire gets none of it
  const elemX2 = (b, a, t) => !!a && a !== 'normal' && a === t && !(noFireBonus(b) && a === 'fire');
  const blkMult = (b, p, A) => elemX2(b, p.el, atkEl(b, A)) ? 2 : 1;       // a block is twice as good against an attack of its own element
  const weakOnly = (b, A, B) => wm(b, A, B);

  // spread points one at a time to wherever they do the most good
  function spreadOut(total, list, needOf) {
    const got = list.map(() => 0), need = list.map(t => needOf(t));
    for (let i = 0; i < total; i++) {
      let bi = -1, bg = -1; list.forEach((t, j) => { const g = need[j] > 0 ? (need[j] === 1 ? 3 : 1) : 0.01; if (g > bg) { bg = g; bi = j; } });
      got[bi]++; need[bi]--;
    }
    return got;
  }

  // ---------------------------------------------------------------- resolving a round
  // the abilities (and charges) that make a move more than what is printed, or let it reach further
  function sayWhy(b, u, e, T) {
    const ci = colIdx(b, u.uid), far = T && T.some(t => !t.ghost && !e.spec.opts.some(o => o.indexOf(t.off) >= 0)), kind = e.k === 'b' ? (e.counter ? 'c' : 'b') : e.k; if (!e.n) return;
    if (u.chargeNow) ev(b, { t: 'charged', u: u.uid, n: u.chargeNow });
    b.units.forEach(v => { if (v.ko || v.side !== u.side || v === u) return; const d = ci - colIdx(b, v.uid); tags(v).forEach(g => {
      if (g.t === 'dragonSpread' && T && spreadsDragon(b, u, e) && T.length > 1) abil(b, v, 'dragonSpread', { to: u.uid }); if (g.t !== 'aura') return;
      if (g.reach) { if (far && Math.abs(d) === 1 && !roams(b, u, e) && !spreadsDragon(b, u, e)) abil(b, v, 'reach', { to: u.uid, n: g.reach }); return; }
      if ((g.kind === 'any' || g.kind === kind) && (!g.el || g.el === atkEl(b, u)) && d !== 0 && (g.side ? d === (g.side === '<' ? -1 : 1) : Math.abs(d) <= g.range)) abil(b, v, 'aura', { to: u.uid, n: g.n, for: kind }); }); });
    if (e.k !== 'a') return; if (e.alone) abil(b, u, 'alone'); if (far && roams(b, u, e)) abil(b, u, 'anyTarget');
    tags(u).forEach(g => { const n = g.t === 'perBlocked' ? u.lastCnt || 0 : g.t === 'perHurt' ? u.lastHurt : g.t === 'nido' && g.k === 'a' ? b.units.filter(x => !x.ko && x.side === u.side && x !== u && /^Nido/.test(CARDS[x.id].name)).length : (g.t === 'onceA' && onceOn(b, u) && !e.bonus) || (g.t === 'lowA' && u.hp < g.hp) || (g.t === 'soloEl' && typeOf(u) === 'electric' && soloElectric(b, u)) ? g.n : 0; if (n > 0) abil(b, u, g.t, { n }); });
  }
  function execEffect(s, b, u, e, hint) {
    if (e.k === 'h') {
      const amt = amountOf(b, u, e), T = pickTargets(b, u, e, amt, hint); if (T.length) sayWhy(b, u, e, T);
      if (e.spec.spread) { const g = b.curAlloc ? T.map(t => b.curAlloc[t.u.uid] || 0) : spreadOut(amt, T, t => t.u.hp <= 0 ? 0 : t.u.max - t.u.hp); T.forEach((t, j) => healUnit(b, t.u, g[j], u, true)); }
      else T.forEach(t => { if (t.ghost) { ev(b, { t: 'strike', u: u.uid, to: [t.u.uid] }); const pl = b.planning; b.planning = true; hit(s, b, u, t.u, amt * 2, 0); b.planning = pl; } else healUnit(b, t.u, amt, u, true); });          // a heal aimed at a ghost is an attack for double: blocks and counters work on it, and it cures nothing
    } else if (e.k === 'b') {
      const all = blockGroups(b, u, e), pick = (hint != null && (all.find(g => ownOf(g, all) === hint) || all.find(g => g.some(x => x.u.uid === hint)))) || bestBlock(b, u, e, all);
      if (!pick) return;                                                         // nobody there to protect
      sayWhy(b, u, e, pick);
      pick.forEach(x => b.pools.push({ uid: u.uid, n: amountOf(b, u, e), cover: [x.off], el: atkEl(b, u), counter: !!e.counter })); ev(b, { t: 'guard', u: u.uid, n: amountOf(b, u, e), back: e.counter ? 1 : 0, for: pick[pick.length - 1].u.uid });
    } else if (e.k === 'a') {
      const amt = amountOf(b, u, e), T = pickTargets(b, u, e, amt, hint); if (T.length) sayWhy(b, u, e, T);
      if (!e.bonus && has(u, 'onceA') && onceOn(b, u)) u.onceUsed = true;
      if (!T.length) { ev(b, { t: 'miss', u: u.uid }); if (has(u, 'missSelf')) { if (b.planning && !has(u, 'first')) b.pend.push({ k: 'raw', T: u.uid, n: amt, src: u.uid }); else dealDamage(s, b, u, amt, u, true); } return; }
      ev(b, { t: 'strike', u: u.uid, to: T.map(t => t.u.uid) });
      if (has(u, 'edgeRecoil')) { const ci = colIdx(b, u.uid), sides = e.spec.opts.length === 1 ? e.spec.opts[0].filter(o => o !== 0) : []; let miss = 0; sides.forEach(o => { const c = b.cols[ci + o]; if (!c || c[other(u.side)] == null || U(b, c[other(u.side)]).ko) miss++; }); if (miss) { abil(b, u, 'edgeRecoil', { n: miss }); if (b.planning && !has(u, 'first')) b.pend.push({ k: 'raw', T: u.uid, n: miss, src: u.uid }); else dealDamage(s, b, u, miss, u, true); } }
      const opt = { pierce: !!e.pierce, sts: e.sts, drain: !!e.drain };
      if (e.spec.spread) { const g = b.curAlloc ? T.map(t => b.curAlloc[t.u.uid] || 0) : spreadOut(amt, T, t => Math.ceil(t.u.hp / wm(b, u, t.u))); T.forEach((t, j) => { if (g[j] > 0) hit(s, b, u, t.u, g[j], t.off, opt); }); }
      else T.forEach(t => hit(s, b, u, t.u, amt, t.off, opt));
      if (b.planning && !has(u, 'first')) b.pend.push({ k: 'after', A: u.uid, T: T.map(t => ({ u: t.u.uid, off: t.off })), amt, opt, dec: b.curDec }); else after(s, b, u, T, amt, opt);
    } else if (e.k === 'd') { const rn = amountOf(b, u, e); ev(b, { t: 'strike', u: u.uid, to: [u.uid] }); if (b.planning && !has(u, 'first')) b.pend.push({ k: 'raw', T: u.uid, n: rn, src: u.uid }); else dealDamage(s, b, u, rn, u, true); }
    else if (e.k === 'o') { u.dodging = true; ev(b, { t: 'status', u: u.uid, st: 'dodge', by: u.uid }); }          // dodge protects only the card that used it, for the whole round
    else if (e.k === 's') { if (e.self) applyStatus(b, u, u, e.st); else pickTargets(b, u, e, 0, hint).forEach(t => applyStatus(b, u, t.u, e.st)); }
    else if (e.k === 'g') { pickTargets(b, u, e, 0, hint).forEach(t => { t.u.chargeNext = (t.u.chargeNext || 0) + (has(t.u, 'chargeDouble') ? 2 : 1); ev(b, { t: 'status', u: t.u.uid, st: 'charge', by: u.uid }); if (has(t.u, 'chargeDouble')) abil(b, t.u, 'chargeDouble'); }); }
  }
  // the effects a card has this round (read again each time, so it plays out one card at a time)
  const effsFor = (b, u, act) => { const m = chosenMove(b, u, act.dice); if (!m || m.sp || !m.mv) return []; return effectsOf(b, u, m.mv.clauses[act.ci] || m.mv.clauses[0]); };
  // an "or" for the player to settle when this card's turn comes: the groups of cards it could reach
  // who a block protects: "< or v or >" is one card, "<v or v>" the blocker and one neighbour, "<v>" all three; each of them gets the full number. Where there is a choice it is the player's, when the blocker's turn comes.
  function blockGroups(b, u, e) {
    const ci = colIdx(b, u.uid), has = (g, x) => g.some(y => y.u.uid === x.u.uid);
    const l = reachOpts(b, u, e.spec.opts).map(o => o.map(off => { const c = b.cols[ci + off], t = c && c[u.side] != null ? U(b, c[u.side]) : null; return t && !t.ko ? { u: t, off } : null; }).filter(Boolean)).filter(g => g.length);
    return l.filter((g, i) => !l.some((q, j) => j !== i && g.every(x => has(q, x)) && (q.length > g.length || j < i)));          // (a side with nobody on it is no choice)
  }
  const ownOf = (g, all) => { const x = g.find(x => all.every(q => q === g || !q.some(y => y.u.uid === x.u.uid))) || g[0]; return x.u.uid; };          // the card that names a choice: the one only it has
  // the computer's pick (and the best guess for the player's auto-play): whoever faces the biggest hit, itself on a tie
  function bestBlock(b, u, e, all) {
    const r = b.res; let best = null, bv = -1e9;
    all.forEach(g => { let sum = 0; g.forEach(c => {
      const ci = colIdx(b, c.u.uid), fid = b.cols[ci] && b.cols[ci][other(c.u.side)], foe = fid != null ? U(b, fid) : null; let threat = 0;
      const pend = (b.pend || []).filter(x => x.k === 'hit' && x.T === c.u.uid);
      if (pend.length) pend.forEach(x => { threat += x.n * wm(b, U(b, x.A), c.u); });
      else if (foe && !foe.ko) { const act = r && r.acts.find(a => a.uid === foe.uid); if (act && !act.sp) effsFor(b, foe, act).forEach(f => { if (f.k === 'a') threat += amountOf(b, foe, f) * wm(b, foe, c.u); }); }
      sum += Math.min(threat, Math.max(c.u.hp, 0) + e.n) + (threat >= c.u.hp ? 2 : 0) + (c.off === 0 ? .01 : 0); });
      if (sum > bv) { bv = sum; best = g; }
    });
    return best;
  }
  function choiceOf(b, u, e) {
    if (u.side !== 0) return null;
    if (e.k === 'b') { const c = blockGroups(b, u, e); return c.length < 2 ? null : c.map(g => g.map(x => x.u.uid)); }
    if (e.k !== 'a' && e.k !== 'h') return null;
    let cand = candidates(b, u, e); if (e.k === 'h') cand = cand.filter(c => c.some(t => t.ghost || (t.u.hp > 0 && t.u.hp < t.u.max)));         // only cards that are hurt can be healed: if one choice is left, there is nothing to ask
    if (cand.length < 2 || (e.spec.all && !spreadsDragon(b, u, e) && !roams(b, u, e) && !cand.some(c => c[0].ghost))) return null;
    return cand.map(c => c.map(t => t.u.uid));
  }
  function setDitto(b, act, src) {
    (b.dittoSrc = b.dittoSrc || {})[act.uid] = src; const u = U(b, act.uid), m = chosenMove(b, u, act.dice);
    if (m && m.mv && !m.sp) { const c = bestClause(b, u, m.mv, null); act.ci = Math.max(0, m.mv.clauses.indexOf(c && c.clause)); }
    ev(b, { t: 'move', u: u.uid, f: act.face, txt: m ? (m.str || '—') : '—', sp: false });
  }
  function dittoFoes(b, u) { const ci = colIdx(b, u.uid); return [-1, 0, 1].map(o => b.cols[ci + o] && b.cols[ci + o][other(u.side)]).filter(x => x != null).map(x => U(b, x)).filter(x => !x.ko); }
  function dittoBest(b, u, act) {
    let best = null, bv = -1e9; dittoFoes(b, u).forEach(f => { const mv = parseMove(CARDS[f.id].moves[act.face - 1]), cl = mv && bestClause(b, u, mv, null), v = cl ? cl.value : -1; if (v > bv) { bv = v; best = f; } }); return best;
  }
  // the last step of a round: every declared attack lands, in the order it was declared, against whatever blocks are up
  function applyPending(s, b) {
    b.planning = false; const list = b.pend || []; b.pend = [];
    list.forEach(x => {
      if (x.k === 'hit') { const A = U(b, x.A), T = U(b, x.T); b.curDec = x.dec || null; hit(s, b, A, T, x.n, x.off, x.opt); b.curDec = null; }
      else if (x.k === 'raw') { const T = U(b, x.T); if (!T.ko) { ev(b, { t: 'recoil', u: x.T, by: x.src, n: x.n }); dealDamage(s, b, T, x.n, U(b, x.src), true); } }
      else if (x.k === 'after') { ev(b, { t: 'after', by: x.A }); b.curDec = x.dec || null; after(s, b, U(b, x.A), x.T.map(t => ({ u: U(b, t.u), off: t.off })), x.amt, x.opt); b.curDec = null; }
    });
  }
  function advance(s) {
    const b = s.battle, r = b.res;
    if (!r.dittoDone) {                                                   // Ditto: whose move does it copy this round?
      for (const act of r.acts) {
        const u = U(b, act.uid); if (u.ko || act.sp || !has(u, 'ditto') || !act.dice.length || (b.dittoSrc && b.dittoSrc[u.uid] != null)) continue;
        const foes = dittoFoes(b, u); if (!foes.length) { setDitto(b, act, -1); continue; }
        if (u.side === 0 && foes.length > 1) { b.ask = { what: 'ditto', k: 'd', uid: u.uid, opts: foes.map(f => [f.uid]) }; b.stage = 'resolving'; return; }
        setDitto(b, act, dittoBest(b, u, act).uid);
      }
      r.dittoDone = true;
    }
    const quick = x => has(U(b, x.uid), 'first');          // Rapidash makes its whole move before anyone else does anything, healing included
    if (!r.started && !r.firstDone) { r.firstDone = true; if (r.acts.some(x => quick(x) && !x.sp && effsFor(b, U(b, x.uid), x).length)) { r.phase = 'first'; ev(b, { t: 'phase', p: 'first' }); } }
    const begin = () => { r.started = true; r.phase = 'heal'; if (r.acts.some(x => { const q = U(b, x.uid); return !q.ko && !x.sp && !quick(x) && effsFor(b, q, x).some(f => f.k === 'h' || f.k === 'o'); })) ev(b, { t: 'phase', p: 'heal' }); else { r.phase = 'attack'; ev(b, { t: 'phase', p: 'attack' }); } };          // no one is healing this round: the heal step is skipped                  // the screen plays the round in four steps: heals, attacks, blocks, damage
    if (!r.started && r.phase !== 'first') begin();
    while (r.phase !== 'done') {
      b.planning = r.phase === 'attack';                                            // attacks are only declared; the damage lands in the last step, after the blocks
      if (r.phase === 'damage') { applyPending(s, b); r.phase = 'done'; continue; }
      if (r.i >= r.acts.length && r.phase === 'first') { r.i = 0; r.ei = 0; r.main = false; begin(); continue; }
      if (r.i >= r.acts.length) { r.i = 0; r.ei = 0; r.main = false; r.phase = r.phase === 'heal' ? 'attack' : r.phase === 'attack' ? 'block' : r.phase === 'block' ? 'damage' : 'done'; if (r.phase !== 'done') ev(b, { t: 'phase', p: r.phase }); continue; }
      const act = r.acts[r.i], u = U(b, act.uid);
      if (!u.ko && r.phase !== 'first' && u.zero && u.zeroBy != null && has(U(b, u.zeroBy), 'first') && !(r.held = r.held || {})[u.uid]) { r.held[u.uid] = 1; abil(b, U(b, u.zeroBy), 'first', { to: u.uid }); }
      if (u.ko || (u.zero && u.zeroBy != null && has(U(b, u.zeroBy), 'first')) || (!act.sp && (r.phase === 'first') !== quick(act))) { r.i++; r.ei = 0; r.main = false; continue; }          // Rapidash acts first, and a card it knocks out does not get to act
      if (r.phase === 'attack' && act.sp) { doSpecial(s, b, u, parseSpecial(CARDS[u.id].special), null); r.i++; r.ei = 0; r.main = false; continue; }
      const effs = act.sp ? [] : effsFor(b, u, act);
      if (r.ei >= effs.length) { r.i++; r.ei = 0; r.main = false; continue; }
      const e = effs[r.ei], mine = r.phase === 'first' ? true : r.phase === 'heal' ? (e.k === 'h' || e.k === 'o') : r.phase === 'block' ? e.k === 'b' : (e.k === 'a' || e.k === 'd' || e.k === 's' || e.k === 'g');
      if (!mine || (e.bonus && !r.main)) { r.ei++; continue; }
      const key = act.uid + ':' + r.ei, chosen = r.ch[key];
      if (chosen == null) { const opts = choiceOf(b, u, e); if (opts) { b.ask = { uid: u.uid, ei: r.ei, k: e.k, opts, pickN: e.spec.pick || 0 }; b.stage = 'resolving'; return; } }
      if ((e.k === 'a' || e.k === 'h') && e.spec.spread && u.side === 0) {         // "split": you decide how many points each possible target gets
        const ak = act.uid + ':' + r.ei;
        if (r.alloc[ak] === undefined) {
          const amt = amountOf(b, u, e), T = pickTargets(b, u, e, amt, chosen == null ? null : chosen).filter(t => e.k === 'a' ? t.u.hp > 0 : (t.u.hp > 0 && t.u.hp < t.u.max));
          if (T.length >= 2 && amt > 0) { b.ask = { kind: 'alloc', k: e.k, uid: u.uid, key: ak, n: amt, opts: T.map(t => [t.u.uid]), given: {} }; b.stage = 'resolving'; return; }
          r.alloc[ak] = null;                                                         // only one card could take any: nothing to ask
        }
      }
      if (e.k === 'a') {                                                          // does one of the player's cards get to decide something about this attack?
        const dk = act.uid + ':' + r.ei, dm = (r.dec[dk] = r.dec[dk] || {}), amt = amountOf(b, u, e);
        const T = pickTargets(b, u, e, amt, chosen == null ? null : chosen);
        const hitsMe = T.find(t => t.u.side === 0), c = b.cols[colIdx(b, u.uid)], turner = u.side === 1 && hitsMe && amt > 0 && c && c[0] != null ? U(b, c[0]) : null;
        if (turner && dm.turn === undefined && !turner.ko && has(turner, 'redirect') && !(turner.redirR >= b.round - 1) && !Object.values(r.dec).some(q => q.turn && q.turn.by === turner.uid)) { b.ask = { kind: 'may', what: 'redirect', uid: turner.uid, by: u.uid, at: hitsMe.u.uid, key: dk, n: amt, opts: living(b, 1).map(x => [x.uid]) }; b.stage = 'resolving'; return; }
        const across = u.side === 0 && has(u, 'rhySwap') && !blocksMove(b, 0) && c && c[1] != null && T.some(t => t.u.uid === c[1]) ? living(b, 1).filter(x => x.uid !== c[1]) : [];
        if (across.length && dm.swap === undefined) { b.ask = { kind: 'may', what: 'rhySwap', uid: u.uid, at: c[1], key: dk, n: amt, opts: across.map(x => [x.uid]) }; b.stage = 'resolving'; return; }
        for (const t of T) { const x = t.u; if (dm.turn && t === hitsMe) continue; if (amt > 0 && x.side === 0 && dm[x.uid] == null && has(x, 'dodgeMatch') && dodgeAvail(b, x, false)) { b.ask = { kind: 'yn', what: 'dodge', uid: x.uid, by: u.uid, key: dk, n: amt }; b.stage = 'resolving'; return; } }
      }
      b.curDec = r.dec[act.uid + ':' + r.ei] || null; b.curAlloc = r.alloc[act.uid + ':' + r.ei] || null; execEffect(s, b, u, e, chosen == null ? null : chosen); b.curDec = null; b.curAlloc = null; r.main = true; r.ei++;
    }
    finishRound(s);
  }
  // a choice between groups of cards ("<^ or ^>"): each with the one card only it has, which names it; null when every choice is a single card
  function sidesOf(b) { const k = b.ask; if (!k || k.kind || k.pickN || k.what === 'ditto' || !k.opts.some(o => o.length > 1)) return null; const own = o => o.find(id => k.opts.every(q => q === o || !q.includes(id))); return k.opts.every(o => own(o) !== undefined) ? k.opts.map(o => ({ all: o, tgt: own(o) })) : null; }
  // for the computer playing the player's side: the choice the game would make
  function autoChoice(b) {
    if (b.ask && (b.ask.kind === 'yn' || b.ask.kind === 'alloc')) return null;
    if (b.ask.kind === 'may') {          // (what the computer's own would do: where the attack does the most harm; the one it likes facing best, if that is better than who is there)
      const k = b.ask, turn = k.what === 'redirect', A = U(b, turn ? k.by : k.uid), v = x => hitValue(b, A, x, turn ? k.n : 2), top = k.opts.map(o => U(b, o[0])).sort((p, q) => v(q) - v(p))[0]; return v(top) > (turn ? 0 : v(U(b, k.at)) + .5) ? top.uid : null;
    }
    if (b.ask.what === 'ditto') { const act = b.res.acts.find(x => x.uid === b.ask.uid); return dittoBest(b, U(b, act.uid), act).uid; }
    const r = b.res, act = r.acts[r.i], u = U(b, act.uid), e = effsFor(b, u, act)[r.ei];
    if (e.k === 'b') { const all = blockGroups(b, u, e); return ownOf(bestBlock(b, u, e, all), all); }
    if (b.ask.pickN) return pickTargets(b, u, e, amountOf(b, u, e), null).map(t => t.u.uid);
    const T = pickTargets(b, u, e, amountOf(b, u, e), null), cnt = id => b.ask.opts.filter(o => o.indexOf(id) >= 0).length, ok = T.filter(t => cnt(t.u.uid) > 0).sort((p, q) => cnt(p.u.uid) - cnt(q.u.uid))[0]; return ok ? ok.u.uid : b.ask.opts[0][0];          // name the card that belongs to that group alone, when there is one
  }
  // an ability that asks whether, and on whom: a card, or null for no
  function may(s, uid) { const b = s.battle, k = b.ask, dm = b.res.dec[k.key] = b.res.dec[k.key] || {}; if (k.what === 'redirect') dm.turn = uid == null ? null : { by: k.uid, to: uid }; else dm.swap = uid; b.ask = null; b.stage = 'resolving'; advance(s); return null; }
  function doDecide(s, a) {
    const b = s.battle; if (b.stage !== 'resolving' || !b.ask || (b.ask.kind !== 'yn' && !(b.ask.kind === 'may' && !a.yes))) return 'nothing to decide'; if (b.ask.kind === 'may') return may(s, null);
    (b.res.dec[b.ask.key] = b.res.dec[b.ask.key] || {})[b.ask.uid] = !!a.yes; b.ask = null; b.stage = 'resolving'; advance(s); return null;
  }
  function doAlloc(s, a) {
    const b = s.battle, k = b.ask; if (b.stage !== 'resolving' || !k || k.kind !== 'alloc') return 'nothing to share out';
    const tg = k.opts.map(o => U(b, o[0])), need = x => k.k === 'h' ? x.max - x.hp : 1e9;
    if (a.auto) { const g = spreadOut(k.n, tg.map(x => ({ u: x })), t => k.k === 'h' ? t.u.max - t.u.hp : Math.ceil(t.u.hp / 2)); tg.forEach((x, j) => { k.given[x.uid] = g[j]; }); }
    else {
      if (!k.opts.some(o => o[0] === a.tgt)) return 'tap one of the highlighted cards'; const x = U(b, a.tgt);
      if ((k.given[x.uid] || 0) >= need(x)) return CARDS[x.id].name + ' is already full'; k.given[x.uid] = (k.given[x.uid] || 0) + 1;
    }
    const total = Object.values(k.given).reduce((t, v) => t + v, 0), room = tg.reduce((t, x) => t + Math.max(0, need(x) - (k.given[x.uid] || 0)), 0);
    if (total >= k.n || room <= 0) { b.res.alloc[k.key] = k.given; b.ask = null; b.stage = 'resolving'; advance(s); }
    return null;
  }
  function doChoose(s, a) {
    const b = s.battle; if (b.stage !== 'resolving' || !b.ask || b.ask.kind === 'yn' || b.ask.kind === 'alloc') return 'nothing to choose';
    if (b.ask.pickN) {          // "pick N": the cards you tapped, all together
      const set = (a.tgts || []).slice(), grp = b.ask.opts.find(o => o.length === set.length && o.every(x => set.indexOf(x) >= 0)); if (!grp) return 'choose ' + b.ask.pickN + ' of the highlighted cards';
      b.res.ch[b.ask.uid + ':' + b.ask.ei] = grp.slice(); b.ask = null; b.stage = 'resolving'; advance(s); return null;
    }
    if (!b.ask.opts.some(o => o.indexOf(a.tgt) >= 0)) return 'choose one of the highlighted cards'; if (b.ask.kind === 'may') return may(s, a.tgt);
    if (b.ask.what === 'ditto') { const act = b.res.acts.find(x => x.uid === b.ask.uid); setDitto(b, act, a.tgt); b.ask = null; b.stage = 'resolving'; advance(s); return null; }
    b.res.ch[b.ask.uid + ':' + b.ask.ei] = a.tgt; b.ask = null; b.stage = 'resolving'; advance(s); return null;
  }
  // what happens after an attack lands: ability side effects
  function after(s, b, A, T, amt, opt) {
    const at = atkEl(b, A), did = (b.landed || {})[A.uid] || {};          // did: the cards it really hit this round, and for how much
    tags(A).forEach(g => {
      if (g.t === 'recoil') dealDamage(s, b, A, g.n, A, true);
      if (g.t === 'splash' && at === 'fighting') { const l = [-1, 1].map(o => unitsAt(b, A, [o], false)[0]).filter(Boolean); if (l.length) abil(b, A, 'splash', { n: g.n }); l.forEach(t => dealDamage(s, b, t.u, g.n, A, true)); }
      if (g.t === 'tire' && Object.keys(did).length) { A.skipNext = true; abil(b, A, 'tire'); ev(b, { t: 'skip', u: A.uid, by: A.uid }); }
      if (g.t === 'pushFight' && at === 'fighting') T.forEach(t => { if (!t.u.ko && t.off !== 0 && !blocksMove(b, A.side) && shiftUnit(b, t.u, Math.sign(t.off))) ev(b, { t: 'text', msg: CARDS[t.u.id].name + ' is pushed' }); });
      if (g.t === 'pushAll' && at === g.el && !blocksMove(b, A.side)) { pushSide(b, other(A.side), g.dir); ev(b, { t: 'text', msg: CARDS[A.id].name + ' pushes the whole line' }); }
      if (g.t === 'freeze' && at === 'ice') T.forEach(t => freezeDie(b, t.u));
      if (g.t === 'chain' && at === 'electric' && T[0] && !b.chaining) {
        b.chaining = true; const el = typeOf(T[0].u);
        const more = living(b, other(A.side)).filter(x => !T.some(t => t.u === x) && typeOf(x) === el); if (more.length) abil(b, A, 'chain', { el });
        more.forEach(x => { hit(s, b, A, x, amt, Math.abs(colIdx(b, x.uid) - colIdx(b, A.uid)), opt); });
        b.chaining = false;
      }
    });
    { const gs = []; living(b, A.side).forEach(G => tags(G).forEach(g => { if (g.t === 'grant' && g.el === at && (G === A || g.team)) gs.push([g.n, G]); })); if (gs.length && !A.ko) { const [n, G] = gs.sort((p, q) => q[0] - p[0])[0], got = healUnit(b, A, n, A); if (got) abil(b, G, 'grant', { to: A.uid, n: got, el: at }); } }          // several heals of this kind do not add: the biggest
    if (has(A, 'rhySwap') && !A.ko && !blocksMove(b, A.side)) {          // Rhyhorn / Rhydon: after attacking the card opposite, swap it with another enemy card (to whichever one it likes facing most)
      const ci = colIdx(b, A.uid), fid = b.cols[ci] && b.cols[ci][other(A.side)], foe = fid != null ? U(b, fid) : null;
      if (foe && !foe.ko && T.some(t => t.u === foe)) {
        let best = null, bv = hitValue(b, A, foe, 2) + 0.5; if (A.side === 0) { const to = b.curDec && b.curDec.swap != null ? U(b, b.curDec.swap) : null; if (to && !to.ko && to !== foe) best = to; } else living(b, other(A.side)).forEach(x => { if (x === foe) return; const v = hitValue(b, A, x, 2); if (v > bv) { bv = v; best = x; } });
        if (best) { const cj = colIdx(b, best.uid), sd = other(A.side); b.cols[ci][sd] = best.uid; b.cols[cj][sd] = foe.uid; abil(b, A, 'rhySwap', { to: foe.uid, with: best.uid }); enterHit(s, b, best, ci); enterHit(s, b, foe, cj); nidoMax(b); }
      }
    }
    A.attacked = true;
  }
  function doSpecial(s, b, u, sp, hint) {
    ev(b, { t: 'special', u: u.uid });
    let main = false;
    sp.effs.forEach(e => {
      if (u.ko) return; if (e.bonus && !main) return; main = true;
      if (e.k === 'b') { const cover = []; (e.spec ? e.spec.opts : [[0]]).forEach(o => o.forEach(x => { if (cover.indexOf(x) < 0) cover.push(x); })); b.pools.push({ uid: u.uid, n: e.n, cover }); ev(b, { t: 'guard', u: u.uid, n: e.n }); return; }
      let T = [];
      if (e.scope === 'allies') T = living(b, u.side).map(x => ({ u: x, off: 0 }));
      else if (e.scope === 'foes') T = living(b, other(u.side)).map(x => ({ u: x, off: 0 }));
      else if (e.scope === 'non') T = eachLiving(b).filter(x => typeOf(x) !== lc(e.elem)).map(x => ({ u: x, off: 0 }));
      else if (e.scope === 'three') T = living(b, other(u.side)).sort((p, q) => hitValue(b, u, q, e.n) - hitValue(b, u, p, e.n)).slice(0, 3).map(x => ({ u: x, off: 0 }));
      else T = pickTargets(b, u, { k: e.k, n: e.n, spec: e.spec }, e.n, hint);
      if (e.k === 'a') {
        if (!T.length) { ev(b, { t: 'miss', u: u.uid }); return; }
        ev(b, { t: 'strike', u: u.uid, to: T.map(t => t.u.uid) });
        if (e.spec && e.spec.spread) { const g = spreadOut(e.n, T, t => Math.ceil(t.u.hp / wm(b, u, t.u))); T.forEach((t, j) => { if (g[j] > 0) hit(s, b, u, t.u, g[j], t.off); }); }
        else T.slice().forEach(t => hit(s, b, u, t.u, e.n, t.off));
        after(s, b, u, T, e.n);
      } else if (e.k === 'h') {
        if (e.spec && e.spec.spread) { const g = spreadOut(e.n, T, t => t.u.hp <= 0 ? 0 : t.u.max - t.u.hp); T.forEach((t, j) => healUnit(b, t.u, g[j], u)); }
        else T.forEach(t => healUnit(b, t.u, e.n, u));
      }
    });
  }
  function orderOf(b, all) {
    const list = []; (b.colMode && !all && b.cur >= 0 ? [b.cols[b.cur] || []] : b.cols).forEach(c => [0, 1].forEach(sd => { if (c[sd] != null) { const u = U(b, c[sd]); if (!u.ko) list.push(u); } }));
    return list.filter(u => has(u, 'first')).concat(list.filter(u => !has(u, 'first')));
  }
  function resolveRound(s) {
    const b = s.battle; b.events = b.used || []; delete b.used; b.pools = []; b.moveEl = {}; b.landed = {}; b.pend = []; b.planning = false;
    living(b, 0).concat(living(b, 1)).forEach(u => {              // free counters for the round: a neighbour's Krabby / Larvitar ability, or a Nidorino's own
      let n = 0; const ci = colIdx(b, u.uid), from = [];
      b.units.forEach(v => { if (!v.ko && v.side === u.side && v !== u && Math.abs(colIdx(b, v.uid) - ci) === 1 && has(v, 'giveCounter')) { n += 1; from.push(v.uid); } });
      if (has(u, 'nidoCounter')) { const k = b.units.filter(x => !x.ko && x.side === u.side && x !== u && /^Nido/.test(CARDS[x.id].name)).length; n += k; if (k) from.push(u.uid); }
      if (n > 0 && !u.skip) { b.pools.push({ uid: u.uid, n, cover: [0], counter: true, free: true, from }); ev(b, { t: 'guard', u: u.uid, n, back: 1 }); }
    });
    if (!b.colMode) { b.before = {}; b.dealtRound = [0, 0]; b.units.forEach(u => { b.before[u.uid] = u.hp; }); }
    b.units.forEach(u => { u.attacked = false; });
    if (b.colMode) orderOf(b).forEach(u => { b.acted[u.uid] = 1; });
    orderOf(b).forEach(u => {                                    // Slowpoke and Slowbro: on rounds 1, 3, 5 ... the die of the card facing them drops by 3 (down to 1)
      const t = tag(u, 'slow'); if (!t || u.skip || b.round % 2 === 0) return;
      const ci = colIdx(b, u.uid), fid = b.cols[ci] && b.cols[ci][other(u.side)]; if (fid == null) return;
      const foe = U(b, fid), a = b.asg[foe.side][foe.uid]; if (!a || !a.dice.length || foe.ko) return;
      const v = b.dice[foe.side][a.dice[0]]; if (v <= 1) return; b.dice[foe.side][a.dice[0]] = Math.max(1, v - t.n); abil(b, u, 'slow', { to: foe.uid, was: v, n: Math.max(1, v - t.n) });
    });
    orderOf(b).forEach(u => {                                    // (the older rule) the card facing them rolls one lower (1 becomes 6)
      const t = tag(u, 'decEnemy'); if (!t || u.skip || b.round - u.lastTweak < t.every) return;
      const ci = colIdx(b, u.uid), fid = b.cols[ci] && b.cols[ci][other(u.side)]; if (fid == null) return;
      const foe = U(b, fid), a = b.asg[foe.side][foe.uid]; if (!a || !a.dice.length || foe.ko) return;
      const v = b.dice[foe.side][a.dice[0]]; b.dice[foe.side][a.dice[0]] = v === 1 ? 6 : v - 1; u.lastTweak = b.round; ev(b, { t: 'text', msg: CARDS[u.id].name + ' slows ' + CARDS[foe.id].name });
    });
    const acts = orderOf(b).map(u => {
      const m = chosenMove(b, u, (b.asg[u.side][u.uid] || {}).dice && b.asg[u.side][u.uid].dice.map(i => b.dice[u.side][i]));
      if (m && m.el) b.moveEl[u.uid] = m.el;
      const a = { u, m, hint: b.asg[u.side][u.uid] ? b.asg[u.side][u.uid].tgt : null, face: m ? m.face : 0 };
      if (m && m.mv && !m.sp) { const c = bestClause(b, u, m.mv, a.hint); a.effs = c ? effectsOf(b, u, c.clause) : []; } else a.effs = [];
      return a;
    });
    acts.forEach(a => {                                          // Porygon: once in a while a teammate's attack takes the element its target is weak to
      const own = a.u.side === 0 && canRetype(b, a.u) && a.u.retype && a.u.retype.r === b.round ? acts.find(x => x.u.uid === a.u.retype.tgt) : null;          // (yours: the one you chose)
      if (own) { own.u.elem = a.u.retype.el; b.moveEl[own.u.uid] = a.u.retype.el; a.u.lastTweak = b.round; abil(b, a.u, 'retype', { to: own.u.uid, el: a.u.retype.el }); } if (a.u.side === 0) return;
      const t = tag(a.u, 'retype'); if (!t || a.u.skip || b.round - a.u.lastTweak < t.every) return;
      const pick = acts.find(x => x.u.side === a.u.side && x !== a && x.effs.some(f => f.k === 'a'));
      const foe = pick && b.cols[colIdx(b, pick.u.uid)] && b.cols[colIdx(b, pick.u.uid)][other(pick.u.side)]; if (foe == null) return;
      const w = lc(CARDS[U(b, foe).id].weak); if (!D.elements[w[0].toUpperCase() + w.slice(1)]) return;
      pick.u.elem = w; a.u.lastTweak = b.round; abil(b, a.u, 'retype', { to: pick.u.uid, el: w });
    });
    acts.forEach(a => ev(b, { t: 'move', u: a.u.uid, f: a.face, txt: a.m ? (a.m.sp ? 'Special' : a.m.str) : (a.u.skip ? 'loses a round' : '—'), sp: !!(a.m && a.m.sp) }));
    acts.forEach(a => { const t = tag(a.u, 'tireOn'); if (t && a.m && a.face && (a.face === t.a || a.face === t.b)) { a.u.skipNext = true; abil(b, a.u, 'tireOn', { n: a.face }); } });
    acts.forEach(a => { const x = b.asg[a.u.side][a.u.uid]; if (x && x.dice.length) a.u.lastDie = b.dice[a.u.side][x.dice[0]]; });
    b.ask = null; b.dittoSrc = {};
    b.res = { phase: 'heal', i: 0, ei: 0, main: false, ch: {}, dec: {}, alloc: {}, acts: acts.map(a => {
      const dice = (b.asg[a.u.side][a.u.uid] || { dice: [] }).dice.map(i => b.dice[a.u.side][i]);
      let ci = 0; if (a.m && a.m.mv && !a.m.sp) { const c = bestClause(b, a.u, a.m.mv, null); ci = Math.max(0, a.m.mv.clauses.indexOf(c && c.clause)); }
      return { uid: a.u.uid, dice, ci, sp: !!(a.m && a.m.sp), face: a.face };
    }) };
    advance(s);
  }
  function finishRound(s) {
    const b = s.battle;
    if (b.colMode) {
      b.healedRound += b.events.filter(e => e.t === 'heal').length; b.more = pickColumn(b) >= 0;
      if (b.more) { b.stage = 'resolved'; b.out = null; return; }                 // another column still to play
    }
    ev(b, { t: 'phase', p: 'end' });          // (for the screen: what happens after everyone has moved)
    orderOf(b, true).forEach(w => {                                    // Weezing: hands one of its damage to a healthier card facing it
      if (!has(w, 'giveDamage') || w.ko || w.hp <= 0) return;
      const fid = b.cols[colIdx(b, w.uid)] && b.cols[colIdx(b, w.uid)][other(w.side)]; if (fid == null) return;
      const foe = U(b, fid); if (foe.ko || foe.hp <= w.hp) return;
      abil(b, w, 'giveDamage', { to: foe.uid }); healUnit(b, w, 1, w); dealDamage(s, b, foe, 1, w, true);
    });
    b.units.forEach(u => {                                              // poison hurts at the end of every round after the one it was given in
      if (!u.ko && u.poison) { ev(b, { t: 'text', msg: CARDS[u.id].name + ' is hurt by poison' }); dealDamage(s, b, u, 1, null, true); }
      if (u.poisonNew) { u.poison = true; u.poisonNew = false; }
    });
    settle(s, b);
    b.units.forEach(u => { u.chargeNow = u.chargeNext || 0; u.chargeNext = 0; });          // charges arrive at the end of the round and are all used in the next
    b.fzAsk = [];                                                      // freeze: whoever froze a card decides whether its die is locked for next round
    b.units.forEach(u => {
      if (u.fzBy == null) return; const by = u.fzBy; u.fzBy = null; if (u.ko || u.lastDie == null) return;
      if (by === 0) b.fzAsk.push(u.uid); else if (fzKeep(b, u, s.ai)) { u.frozen = u.lastDie; ev(b, { t: 'text', msg: CARDS[u.id].name + "'s die is frozen" }); }
    });
    const h = living(b, 0).length + rsvN(b, 0), g = living(b, 1).length + rsvN(b, 1);
    const moved = b.dealtRound[0] + b.dealtRound[1] + (b.colMode ? b.healedRound : b.events.filter(e => e.t === 'heal').length);
    b.stall = moved ? 0 : b.stall + 1;
    b.stage = 'resolved';
    if (b.sudden) b.out = b.dealtRound[0] > b.dealtRound[1] ? 'hero' : b.dealtRound[1] > b.dealtRound[0] ? 'gm' : (b.tries >= R.suddenDeathTries ? 'gm' : 'sudden');
    else if (!h && !g) b.out = 'sudden'; else if (!g) b.out = 'hero'; else if (!h) b.out = 'gm';
    else if (b.round >= R.maxRounds || b.stall >= R.stallRounds) b.out = 'gm';
    else b.out = null;
  }
  // ---------------------------------------------------------------- the matchup phase
  // After knocked-out cards are replaced, a card whose opponent fell is "matchless". Only matchless cards move: one slides to a neighbouring column (vacant columns do not count; a column where a battle is going on is never crossed) whose opposing card is matchless too. The side with fewer cards on the field goes first (equal: the hero), then they alternate; a lone option is taken by itself.
  const matchless = (b, sd, c) => c[sd] != null && c[other(sd)] == null && !U(b, c[sd]).ko;
  function matchMoves(b, sd) {
    const out = [], live = b.cols.map((c, i) => ({ c, i })).filter(x => x.c[0] != null || x.c[1] != null);
    live.forEach((x, k) => {
      if (!matchless(b, sd, x.c)) return;
      [-1, 1].forEach(dir => {                                  // the next column, or the one after it when the first holds a lone enemy too (passing one matchless opponent); a column with a fight in it stops the way
        for (let step = 1; step <= 2; step++) { const y = live[k + dir * step]; if (!y || y.c[sd] != null || y.c[other(sd)] == null || U(b, y.c[other(sd)]).ko) break; out.push({ uid: x.c[sd], from: x.i, to: y.i }); }
      });
    });
    return out;
  }
  function closeVacant(b) { b.cols = b.cols.filter(c => c[0] != null || c[1] != null); }
  function enterMatch(s) {
    const b = s.battle; closeVacant(b);
    if (!matchMoves(b, 0).length && !matchMoves(b, 1).length) { startRound(s); return; }
    const h = living(b, 0).length, g = living(b, 1).length;
    b.stage = 'match'; b.events = []; b.mt = { side: h <= g ? 0 : 1, passed: [false, false] }; autoMatch(s);
  }
  function applyMatch(s, mv) {
    const b = s.battle, u = U(b, mv.uid), sd = u.side;
    b.cols[mv.from][sd] = null; b.cols[mv.to][sd] = u.uid;
    ev(b, { t: 'text', msg: CARDS[u.id].name + ' slides over to ' + CARDS[U(b, b.cols[mv.to][other(sd)]).id].name });
    arrive(b, u); closeVacant(b);
  }
  // runs the turns that need no decision: a side with no move passes, a lone move is taken; stops when the hero (or the computer's own thinking) has to choose
  function autoMatch(s) {
    const b = s.battle;
    for (let g = 0; g < 30; g++) {
      const sd = b.mt.side, mv = matchMoves(b, sd);
      if (!mv.length) { b.mt.passed[sd] = true; }
      else if (mv.length === 1) { applyMatch(s, mv[0]); b.mt.passed = [false, false]; }
      else return;                                            // a choice
      if (b.mt.passed[0] && b.mt.passed[1] || (!matchMoves(b, 0).length && !matchMoves(b, 1).length)) { closeVacant(b); b.mt = null; startRound(s); return; }
      b.mt.side = other(sd);
    }
    closeVacant(b); b.mt = null; startRound(s);
  }
  // after a round: knocked-out cards leave, and cards left without a matchup find one
  function cleanUp(s) {
    const b = s.battle;
    b.cols.forEach(c => [0, 1].forEach(sd => { if (c[sd] != null && U(b, c[sd]).ko) c[sd] = null; }));
    if (b.fcols) return;          // fixed columns: a knocked-out card leaves its column empty, and a replacement may drop in
    b.cols = b.cols.filter(c => c[0] != null || c[1] != null);
    let moved = true;
    while (moved) {
      moved = false;
      for (let i = 0; i + 1 < b.cols.length; i++) {
        const a = b.cols[i], c = b.cols[i + 1];
        const aone = (a[0] == null) !== (a[1] == null), cone = (c[0] == null) !== (c[1] == null);
        if (aone && cone && ((a[0] != null && c[1] != null) || (a[1] != null && c[0] != null))) {
          const side = a[0] != null ? 0 : 1;                     // the side with fewer cards moves; the other holds
          const mover = living(b, side).length <= living(b, other(side)).length ? side : other(side);
          const joined = [a[0] != null ? a[0] : c[0], a[1] != null ? a[1] : c[1]];
          b.cols.splice(i, 2, joined);
          const mu = U(b, joined[mover]); enterHit(s, b, mu, i); moved = true; break;
        }
      }
    }
  }
  function suddenDeath(s) {
    const b = s.battle; b.tries++; b.sudden = true;
    const pick = sd => b.units.filter(u => u.side === sd && !u.gone && !u.recalled && b.before[u.uid] > 0).sort((p, q) => CARDS[q.id].level - CARDS[p.id].level || b.before[q.uid] - b.before[p.uid])[0];
    const hp = pick(0), gp = pick(1);
    b.units.forEach(u => { if (u !== hp && u !== gp) { u.ko = true; } });
    [hp, gp].forEach(u => { u.ko = false; u.hp = Math.max(1, b.before[u.uid]); u.skipNext = false; });
    b.cols = [[hp.uid, gp.uid]]; b.limit = 1; startRound(s);
  }
  function endBattle(s, win) {
    const b = s.battle, nd = node(b.node), gm = b.units.filter(u => u.side === 1).map(u => ({ id: u.was || u.id, sh: u.sh })).concat(b.hcards ? b.hand[1].map(h => ({ id: b.hcards[h].id, sh: b.hcards[h].sh })) : []).concat(b.rsv ? b.rsv[1] : []);
    const nd0 = node(b.node); let wildBack = null; if (nd0 && nd0.kind === 'boss' && win) wildBack = releaseTeam(s, nd0.id, true);          // a beaten team goes back into the wild; a team that beat you keeps its cards and is the same next time
    s.res = { win, node: b.node, kind: b.kind, gm, rounds: b.round, team: b.units.filter(u => u.side === 0).map(u => ({ id: u.was || u.id, sh: u.sh })) }; s.battle = null; s.phase = 'result';
    if (nd.kind === 'loc' || nd.kind === 'visitor') {
      if (b.isBill) {                                                                       // Bill's cards never go to a discard pile
        s.res.bill = true; s.res.visitor = nd.special;
        if (win) {                                                                          // you may only keep one you do not have yet: if you have all three, he gives you his fallback (Eevee); if you have that too, he just says so
          const own = id => s.coll.some(c => c.id === id), d = spDef(nd.special), fb = d.fallback && Object.values(CARDS).find(c => c.name === d.fallback);
          s.res.have = gm.filter(i => own(i.id)).map(i => i.id);
          if (gm.every(i => own(i.id))) { if (fb && !own(fb.id)) { s.res.pick = [{ id: fb.id, sh: s.sh[fb.id] ? 1 : 0 }]; s.res.fallback = true; } else { s.res.allHave = true; s.visitors = (s.visitors || []).filter(v => v !== nd.special); } }
          else s.res.pick = gm;
        }
      }
      else if (win) s.res.pick = gm; else gm.forEach(i => s.discard[CARDS[i.id].loc].push(i.id));      // what you dug goes to the discard pile; the draw pile is worked through once before it is shuffled again
      if (win && !gm.length) s.res.pick = [];
    } else if (win) {
      const most = wildMax(s); s.done[nd.id] = true; s.bossTurns[nd.id] = s.turn; if (wildMax(s) > most) s.res.wildMax = wildMax(s);          // the victory screen says how many wild Pokémon you may face now
      if (nd.kind === 'boss') { s.res.cleared = s.bosses[nd.id]; s.res.wild = (wildBack || []).map(id => ({ id, sh: s.sh[id] ? 1 : 0 })); }          // the team goes back into the wild: the result screen says so
      if (nd.id === 'E4') { s.notes.push('rivals'); if (!s.legendSeen) s.legendDue = true; }          // Blue and Red turn up; a legendary is promised if none has shown yet
      if (nd.final) { s.phase = 'won'; }
      const nl = Math.min(R.maxLevel, (nd.lvl || 1) + 1);
      if (!nd.finale) if (nl > s.lv) { s.lv = nl; const st = s.coll.find(c => c.starter), sd = starterOf(s.starter); st.id = s.evolved && sd.evolve[nl] ? sd.evolve[nl] : sd.levels[nl - 1]; s.res.levelUp = nl; if (sd.evolve && sd.evolve[nl] && !s.evolved && !s.evoAsked) { s.evoAsked = true; s.res.evolve = nl; } }
    }
  }
  const TEAM = 6;          // a whole team, as the Hall of Fame shows it
  function fameMore(s) { const t = s.phase === 'won' && s.res && s.res.team; if (!t) return { n: 0, from: [] }; const from = s.coll.filter(c => !t.some(x => x.id === c.id)); return { n: Math.max(0, Math.min(TEAM - t.length, from.length)), from }; }
  function finish(s) {                      // the result is read: back to the map (a captured legendary joins the team)
    const r = s.res; if (!r) return;
    const wasEvent = (() => { const nd = node(r.node); return !!(nd && nd.kind === 'visitor') || !!r.legend; })();          // an event battle just ended: the next event waits for at least one ordinary battle
    if (r.legend && r.win) { s.coll.push({ uid: s.nextUid++, id: r.legend.id, sh: r.legend.sh }); r.legend = null; }
    s.res = null; if (s.phase !== 'won') s.phase = 'map';
    if (!afterGame(s) && !wasEvent) maybeSpecial(s);                                          // a battle is over: maybe something special happens
  }

  // ---------------------------------------------------------------- apply: the one entry point
  function apply(s, a) {
    try { const err = run(s, a); return err ? { ok: false, error: err } : { ok: true }; } catch (e) { return { ok: false, error: String(e && e.message || e), stack: e && e.stack }; }
  }
  // Ditto: at the start of the battle it picks any card in play and becomes a copy of its moves and ability for the whole battle, keeping its own health
  function dittoCopy(b, u, tgt) { u.was = u.was || u.id; u.id = tgt.id; u.sh = u.sh; u.copied = true; if (b.copyAsk) b.copyAsk = b.copyAsk.filter(x => x !== u.uid); ev(b, { t: 'text', msg: CARDS[u.was].name + ' copies ' + CARDS[tgt.id].name }); nidoMax(b); }
  const dittoPick = (b, u) => b.units.filter(x => !x.ko && x !== u && !has(x, 'ditto') && x.id !== u.was).sort((p, q) => CARDS[q.id].level * 10 + q.hp - (CARDS[p.id].level * 10 + p.hp))[0] || null;
  function doCopy(s, a) {
    const b = s.battle, u = U(b, a.uid), t = U(b, a.tgt);
    if (!b.copyAsk || b.copyAsk.indexOf(a.uid) < 0 || !u || !t || t.ko || t === u || has(t, 'ditto')) return 'pick a card for Ditto to copy';
    dittoCopy(b, u, t); if (!b.colMode && b.rr) tags(u).forEach(g => { if (g.t === 'reroll') b.rr[u.side] += +g.n; if (g.t === 'rerollFace' && b.rrFace[u.side].indexOf(g.face) < 0) b.rrFace[u.side].push(g.face); });          // (this round's rerolls were counted before it became that card)
    return null;
  }
  function run(s, a) {
    const b = s.battle;
    if (b && b.copyAsk && b.copyAsk.length && ['assign', 'unassign', 'roll', 'reroll', 'tweak', 'go2', 'gswap', 'swap', 'move'].indexOf(a.t) >= 0) return 'choose what Ditto copies first';
    switch (a.t) {
      case 'copy': return doCopy(s, a);
      case 'start': if (s.phase !== 'start') return 'already started'; return chooseStarter(s, a.starter) ? null : 'unknown starter';
      case 'go': {
        repair(s);
        if (s.phase !== 'map') return 'not on the map'; const nd = node(a.node); if (!nd || !unlocked(s, nd)) return 'that is not open yet';
        if (nd.kind === 'visitor' && (s.visitors || []).indexOf(nd.special) < 0) return 'nobody is there';
        if (nd.kind === 'boss' && s.done[nd.id]) return 'already beaten';
        if (nd.kind === 'loc' && deckSize(s, nd.loc) < 1) return 'nothing is hiding here';
        s.turn++; if (nd.kind === 'boss') (s.seen = s.seen || {})[nd.id] = true;                  // once you have faced a gym leader their team is no longer a secret
        s.beatFrom = !!s.done[SPEC.from];          // special events count from the first battle you start with Brock beaten
        const hero = s.coll.map(c => ({ id: c.id, sh: c.sh })); s.phase = 'battle';
        if (nd.kind === 'visitor') {          // three against three (Patrick, December 30, 2026): all of theirs come out at once, you put down as many, and that is the whole fight. Bill's in any order, the Dojo's the weakest first
          const all = shuffle(s, visitorCards(nd.special, s).slice()).map(id => inst(s, id, s.sh[id])), gm = (spDef(nd.special).cards ? all : byStrength(all)).map(i => ({ id: i.id, sh: i.sh })), k = gm.length, n = Math.min(k, s.coll.length);
          const b0 = startBattle(s, 'loc', nd.id, hero, gm, { lazy: true, nOut: k, fixed: k, need: [n, k], cap0: n }); b0.isBill = true; b0.starts = whoStarts(s); b0.pl = { side: b0.starts, left: b0.starts ? k : n };          // (all of whoever starts, then all of the other's)
        }
        else if (nd.kind === 'loc') startBattle(s, 'loc', nd.id, hero, [], { lazy: true, wild: { loc: nd.loc, cap: Math.min(wildMax(s), s.coll.length, deckSize(s, nd.loc)) }, need: [0, 0], fixed: Math.max(1, Math.min(wildMax(s), s.coll.length, deckSize(s, nd.loc))) });
        else {
          const T = D.trainers[nd.id], held = s.bosses[nd.id], team = inOrder(held);               // the same team every time, the weakest first and the signature last
          const gm = team.slice(-Math.max(1, Math.min(team.length, s.coll.length))).map(i => ({ id: i.id, sh: i.sh })), want = Math.min(T.out || gm.length, gm.length), n = Math.max(1, Math.min(want, s.coll.length));
          const b0 = startBattle(s, nd.kind, nd.id, hero, gm, { lazy: true, nOut: n, fixed: n, need: [n, n], cap0: Math.min(s.coll.length, gm.length) }); b0.sigId = team.length ? team[team.length - 1].id : null; b0.allOut = n >= gm.length; b0.pl.side = b0.starts = whoStarts(s);
        }
        return null;
      }
      case 'take': {
        if (s.phase !== 'result' || !s.res || !s.res.pick) return 'nothing to take';
        const i = s.res.pick[a.i]; if (!i) return 'choose one of them';
        if (s.res.have && s.res.have.indexOf(i.id) >= 0) return 'you already have ' + CARDS[i.id].name;
        s.coll.push({ uid: s.nextUid++, id: i.id, sh: i.sh });
        if (s.res.bill) { banPool(s, [i.id]); s.visitors = (s.visitors || []).filter(v => v !== s.res.visitor); }       // the one you keep is yours now: it is out of the wild (a gym leader holding it does not give it back); the visitor leaves; the other two stay where they were
        else { s.res.pick.forEach((x, j) => { if (j !== a.i) s.discard[CARDS[x.id].loc].push(x.id); }); const vn = node(s.res.node); if (vn && vn.kind === 'visitor') s.visitors = (s.visitors || []).filter(v => v !== vn.special); }          // the Dojo's fighters leave with the one you keep
        s.res.took = i; s.res.pick = null; return null;
      }
      case 'evolve': {
        if (!s.res || !s.res.evolve) return 'nothing to choose'; const sd = starterOf(s.starter);
        if (a.yes) { s.evolved = true; s.coll.find(c => c.starter).id = sd.evolve[s.res.evolve]; s.res.evolved = true; } s.res.evolve = 0; return null;
      }
      // Champion with fewer than a whole team: you choose who else of yours stands in the Hall of Fame with them (Patrick, January 1, 2027)
      case 'fame': { const more = fameMore(s), ids = [...new Set(a.ids || [])]; if (!more.n) return 'the team is full'; if (!ids.length || ids.length > more.n || ids.some(id => !more.from.some(c => c.id === id))) return 'choose from your own Pokémon'; s.res.team = s.res.team.concat(ids.map(id => { const c = more.from.find(c => c.id === id); return { id, sh: c.sh }; })); return null; }
      case 'done': if (s.phase !== 'result' && s.phase !== 'won') return 'nothing to finish'; if (s.res && s.res.pick) return 'take a card first'; if (s.res && s.res.evolve) return 'choose how your starter grows'; finish(s); return null;
    }
    if (!b) return 'no battle';
    switch (a.t) {
      case 'drawwild': {                                              // tap the deck: the next wild card comes up, the computer puts it down, and you must answer it
        if (b.stage !== 'place' || b.mode !== 'wild' || !b.pl || !b.pl.optional || !b.pl.canDraw || b.pl.side !== 0 || !canExpand(s)) return 'it is not their turn to bring one'; if (b.placed[0] < 1 || b.placed[0] !== b.placed[1]) return 'put your own card down first';
        const w = wildDraw(s, b, 1); if (!w.length) return 'the deck is empty'; addHand(b, 1, w[0]); b.pl = { side: 1, left: 1 }; return null;
      }
      case 'ready': if (b.stage !== 'place' || !b.pl || !b.pl.optional || b.pl.side !== 0) return 'not now'; if (b.mode === 'wild') { if (unmatched(b)) return 'every Pokémon needs an opponent across from it'; startOrFix(s); } else beginFight(s); return null;
      case 'place': return doPlace(s, a);
      case 'pickup': {                                                // take your latest card back (not locked in yet), or, while replacing a fallen card, retreat any card of yours to the reserve
        if (b.stage !== 'place' || !b.pl || b.pl.side !== 0 || !b.hcards) return 'not now'; const u = U(b, a.uid);
        if (!u || u.side !== 0 || u.ko || ((b.fresh || []).indexOf(u.uid) < 0 && !(b.pl && b.pl.fix))) return 'that card is locked in'; b.fresh = (b.fresh || []).filter(x => x !== u.uid); const ci = colIdx(b, u.uid);
        if (ci >= 0) { b.cols[ci][0] = null; if (b.grow && b.cols[ci][1] == null) b.cols.splice(ci, 1); } u.ko = true; u.gone = true; const hid = addHand(b, 0, { id: u.id, sh: u.sh }); b.placed[0]--; b.pl.left++; if (b.pl.optional) b.pl = { side: 0, left: 1, optional: false }; if (b.lastMine === u.uid) b.lastMine = null; return null;
      }
      case 'exchange': {                                               // a card from your hand onto one of yours that is not locked in yet: they change places, and nothing else changes
        if (b.stage !== 'place' || !b.pl || b.pl.side !== 0 || !b.hcards) return 'not now'; const u = U(b, a.uid), ci = u ? colIdx(b, u.uid) : -1, at = b.hand[0].indexOf(a.with);
        if (!canPickUp(b, u) || ci < 0) return 'that card is locked in'; if (at < 0) return 'that card is not in your hand';
        const w = mkUnit(b, b.hcards[a.with], 0); delete b.hcards[a.with]; b.hand[0].splice(at, 1); addHand(b, 0, { id: u.id, sh: u.sh }); u.ko = true; u.gone = true; b.cols[ci][0] = w.uid;
        b.fresh = (b.fresh || []).filter(x => x !== u.uid).concat(w.uid); if (b.lastMine === u.uid) b.lastMine = w.uid; w.pseq = b.seq = (b.seq || 0) + 1; arrive(b, w); return null;
      }
      case 'rearrange': {                                              // a card you sent out since they last put one down can be moved to another spot (or swapped with another such card)
        if (b.stage !== 'place' || !b.pl || b.pl.side !== 0) return 'not now'; const u = U(b, a.uid);
        if (!u || u.side !== 0 || !movable(b, u)) return 'that card is locked in';
        if (a.at != null) { if (!moveOut(b, u).some(x => x.at === a.at)) return 'no room for another column'; const c0 = b.cols[colIdx(b, u.uid)]; c0[0] = null; if (a.at) b.cols.push([u.uid, null]); else b.cols.unshift([u.uid, null]); if (c0[1] == null) b.cols.splice(b.cols.indexOf(c0), 1); arrive(b, u); u.pseq = b.seq = (b.seq || 0) + 1; return null; }
        const t = b.cols[a.join], ci = colIdx(b, u.uid); if (!t || ci < 0) return 'choose a space'; if (ci === a.join) return 'it is already there';
        if (t[0] == null) { b.cols[ci][0] = null; t[0] = u.uid; if ((b.grow || !b.fcols) && b.cols[ci][0] == null && b.cols[ci][1] == null) b.cols.splice(ci, 1); }
        else { const w = U(b, t[0]); if (!w || !movable(b, w)) return 'that space is taken'; b.cols[ci][0] = w.uid; t[0] = u.uid; arrive(b, w); w.pseq = b.seq = (b.seq || 0) + 1; }
        arrive(b, u); u.pseq = b.seq = (b.seq || 0) + 1; return null;
      }
      case 'roll': return doRoll(s);
      case 'assign': if (b.colMode) return 'each card has its own die'; return doAssign(s, a);
      case 'unassign': if (b.colMode) return 'each card has its own die'; return doUnassign(s, a);
      case 'reroll': return doReroll(s, a);
      case 'tweak': return doTweak(s, a);
      case 'aim': return doAim(s, a);
      case 'gm': {                                    // the computer's side: its dice go on its cards
        if (b.stage !== 'assign') return 'not assigning now'; if (b.colMode) { if (!b.rolled) return 'not rolled'; b.gmReady = true; return null; }
        const kept = {}, usedD = new Set(); Object.keys(b.asg[1]).forEach(k => { const x = b.asg[1][k]; if (x.dice.some(i => b.fixed[1][i])) { kept[k] = x; x.dice.forEach(i => usedD.add(i)); } }); b.asg[1] = kept;       // frozen dice stay where they are
        (a.asg || []).forEach(x => { if (x.uid != null && !kept[x.uid] && x.dice && x.dice.every(i => b.dice[1][i] != null && !usedD.has(i))) { b.asg[1][x.uid] = { dice: x.dice.slice(), tgt: x.tgt == null ? null : x.tgt }; x.dice.forEach(i => usedD.add(i)); } });
        if (Object.keys(kept).length) { const free = b.dice[1].map((_, i) => i).filter(i => !usedD.has(i)); living(b, 1).filter(u => !u.skip && !b.asg[1][u.uid]).forEach(u => { const i = free.shift(); if (i != null) b.asg[1][u.uid] = { dice: [i], tgt: null }; }); }
        (a.asg || []).forEach(x => { if (x.inc && b.asg[1][x.uid] && !b.asg[1][x.uid].dice.some(i => b.fixed[1][i])) doTweak(s, { uid: x.uid }); });          // (a card that adds 1 to its own die)
        b.gmReady = true; return null;
      }
      case 'go2': {
        if (b.stage !== 'assign') return 'not assigning now'; if (!b.gmReady) return 'the other side is not ready'; if (!readyToGo(b, 0)) return b.colMode ? 'roll first' : 'give every card a die';
        resolveRound(s); return null;
      }
      case 'choose': return doChoose(s, a);
      case 'decide': return doDecide(s, a);
      case 'alloc': return doAlloc(s, a);
      case 'gswap': return doGSwap(s, a);
      case 'move': if (b.colMode && (b.rolled || Object.keys(b.acted).length)) return 'only before the first roll of a round'; return doMove(s, a);
      case 'swap': if (b.colMode && (b.rolled || Object.keys(b.acted).length)) return 'only before the first roll of a round'; return doSwap(s, a);
      case 'haunt': return doHaunt(s, a);
      case 'ice': return doIce(s, a);
      case 'once': return doOnce(s, a);
      case 'retype': return doRetype(s, a);
      case 'freeze': return doFreeze(s, a);
      case 'next': {
        if (b.stage !== 'resolved') return 'not yet'; if (b.fzAsk && b.fzAsk.length) return 'decide the freeze first';
        if (b.colMode && b.more) { b.stage = 'assign'; b.rolled = false; b.cur = -1; b.more = false; b.dice = [[], []]; b.asg = [{}, {}]; b.gmReady = false; b.events = []; b.res = null; return null; }
        if (hauntAsk(b)) return 'Haunter may keep an ability first'; if (iceAsk(b)) return 'Jynx may freeze a die first'; b.haunt = null; b.ice = null;
        if (b.out === 'hero' || b.out === 'gm') { cleanUp(s); endBattle(s, b.out === 'hero'); return null; }
        if (b.out === 'sudden') { suddenDeath(s); return null; }
        cleanUp(s); if (needRefill(b)) { startRefill(s); return null; } if (b.fcols) enterMatch(s); else startRound(s); return null;
      }
      case 'recall': {                                                // take one of your cards out of the fight (it goes back to your collection unharmed): a way out of tricky spots
        if (b.stage !== 'assign' || b.rolled) return 'only before the dice are rolled'; const u = U(b, a.uid);          // after the roll a returned card would leave a spare die

        if (!u || u.side !== 0 || u.ko) return 'not your card'; if (living(b, 0).length < 2) return 'that is your last card: flee instead';
        const ci = colIdx(b, u.uid), opts = slideOpts(b, u.uid);
        if (a.slide != null && opts.indexOf(a.slide) < 0) return 'that card cannot slide over';
        if (ci >= 0) b.cols[ci][0] = null; u.ko = true; u.recalled = true; delete b.asg[0][u.uid];
        if (a.slide != null) { const z = U(b, a.slide), cj = colIdx(b, z.uid); b.cols[ci][0] = z.uid; b.cols[cj][0] = null; delete b.asg[0][z.uid]; ev(b, { t: 'text', msg: CARDS[z.id].name + ' slides over to ' + CARDS[U(b, b.cols[ci][1]).id].name }); enterHit(s, b, z, ci); }       // a neighbour takes the empty spot facing the opponent
        dropEmpty(b); nidoMax(b);
        if (!b.colMode) { const need = living(b, 0).filter(x => !x.skip).length; while (b.dice[0].length > need) { let k = b.dice[0].length - 1; while (k > 0 && b.fixed[0][k]) k--; b.dice[0].splice(k, 1); if (b.dcol && b.dcol[0]) b.dcol[0].splice(k, 1); [b.fixed[0], b.locked[0]].forEach(m => { const o = {}; Object.keys(m).forEach(i => { const j = +i; if (j !== k) o[j > k ? j - 1 : j] = m[i]; }); Object.keys(m).forEach(i => delete m[i]); Object.assign(m, o); }); Object.keys(b.asg[0]).forEach(id => { const a2 = b.asg[0][id]; if (a2 && a2.dice) a2.dice = a2.dice.filter(i => i !== k).map(i => i > k ? i - 1 : i); }); } }          // the card's die goes with it
        ev(b, { t: 'text', msg: CARDS[u.id].name + ' is called back' }); return null;
      }
      case 'matchslide': case 'matchpass': {
        if (b.stage !== 'match' || !b.mt || b.mt.side !== a.side) return 'not your turn to slide';
        if (a.t === 'matchpass') { b.mt.passed[a.side] = true; b.mt.side = other(a.side); if (b.mt.passed[0] && b.mt.passed[1]) { closeVacant(b); b.mt = null; startRound(s); } else autoMatch(s); return null; }
        const mv = matchMoves(b, a.side).find(m => m.uid === a.uid && m.to === a.to); if (!mv) return 'that card cannot slide there';
        b.events = []; applyMatch(s, mv); b.mt.passed = [false, false]; b.mt.side = other(a.side); autoMatch(s); return null;
      }
      case 'rollseen': if (b && b.stage === 'assign') b.rolled = true; return null;
      case 'forfeit': endBattle(s, false); return null;
    }
    return 'unknown action';
  }
  // what a player (or a bot) is allowed to see: the other side's dice and plans stay hidden until the round is revealed
  function viewFor(s, side) {
    const v = JSON.parse(JSON.stringify(s)); delete v.decks; delete v.discard; delete v.legend; delete v.bosses;
    if (v.battle && v.battle.stage === 'assign') { const o = other(side); v.battle.dice[o] = v.battle.dice[o].map(() => 0); v.battle.asg[o] = {}; }
    return v;
  }
  return { whoStarted, inOrder, sidesOf, visitorCards, sigLine, canPickUp, movable, moveOut, wildLegends, fzKeep, unmatched, matchMoves, starterShiny, repair, mend, afterGame, endBattle, visitorNode, slideOpts, autoChoice, hauntAsk, iceAsk, iced, fameMore, onceOn, canRetype, dittoPick, moveName, blocksMove, colorBonus, faceOrder: layMoves, _t: { dealDamage, blkMult, buildTeam, badges, repair, maybeSpecial, eventActive, releaseTeam, startBattle, startRound, resolveRound, cleanUp, drawWild }, handOf, canExpand, apply, newGame, chooseStarter, viewFor, CARDS, parseMove, parseSpecial, tagsOf, tags, preview, bestClause, chosenMove, candidates, pickTargets, amountOf, slotsFor, readyToGo, assignedDice, living, colIdx, U, rnd, ri, shuffle, node, starterOf, rivalFor, wildMax, unlocked, deckSize, heroCount, gmCount, typeOf, wm, hitValue, parseSpec, clauseValue, effectsOf, D, R };
})();

