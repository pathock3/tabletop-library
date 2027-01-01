/* This Means WAR!: the rules. It started as the original game's script and is this game's own file now, so change it here. */
// ---- THE RULES ENGINE: pure, no DOM. State is plain JSON (save/restore is JSON.stringify). Hidden information leaves only through viewFor. ----
const Engine = (() => {
  const D = GAME_DATA, R = D.rules;
  const CT = {}; D.cards.forEach(c => { CT[c.id] = c; });
  D.allies.forEach(a => { CT[a.id] = { id: a.id, name: a.name, power: a.power, weakness: null, copies: 0, mark: a.mark, ally: true }; });
  const hk = (q, r) => q + ',' + r;
  const parse = k => k.split(',').map(Number);
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const far = {}, dist = (a, b) => { const m = far[a] || (far[a] = {}); if (m[b] !== undefined) return m[b]; const [aq, ar] = parse(a), [bq, br] = parse(b); return (m[b] = Math.max(Math.abs(aq - bq), Math.abs(ar - br), Math.abs(aq + ar - bq - br))); };          // (worked out once: the computer asks it all the time)
  /* every map in the data becomes a lookup table once; the map of the game in hand is `M` (set by `use(s)`, which every call that takes a game does first) */
  const MAPS = {};
  D.maps.forEach(m => {
    const hexSet = {}, allHexes = m.hexes.map(([q, r]) => { hexSet[hk(q, r)] = true; return hk(q, r); });
    const castleHex = {}, hexCastle = {}, starts = [[], []];
    m.castles.forEach(c => { castleHex[c.id] = hk(c.hex[0], c.hex[1]); hexCastle[hk(c.hex[0], c.hex[1])] = c.id; if (c.startingOwner) starts[c.startingOwner === 'red' ? 0 : 1].push(c.id); });
    // tunnels: computed from the castle positions, never stored
    const tunnels = []; for (let i = 0; i < m.castles.length; i++) for (let j = i + 1; j < m.castles.length; j++) if (dist(castleHex[m.castles[i].id], castleHex[m.castles[j].id]) <= R.tunnelRange) tunnels.push([m.castles[i].id, m.castles[j].id]);
    const near = {}; m.castles.forEach(c => { near[c.id] = []; }); tunnels.forEach(([a, b]) => { near[a].push(b); near[b].push(a); });
    MAPS[m.id] = { id: m.id, orientation: m.orientation || 'pointy', hexSet, allHexes, castles: m.castles, castleHex, hexCastle, starts, tunnels, near, safeTurns: m.safeTurns || 0 };
  });
  let M = MAPS[D.defaultMap];
  const use = s => { if (s && s.map && MAPS[s.map]) M = MAPS[s.map]; return M; };
  const onBoard = (q, r) => !!M.hexSet[hk(q, r)];
  const castleName = id => { const c = M.castles.find(x => x.id === id); return c ? c.name : id; };
  const rnd = s => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = s.rng; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const other = p => 1 - p;
  const sideName = p => D.sides[p].name;

  // 'a' when card a wins, 'b' when card b wins, 'both' when both are defeated. The stronger card wins unless the weaker one is its weakness.
  const FAC = {}; D.factions.forEach(f => { FAC[f.id] = f; });
  const ROLES = D.cards.map(c => c.id);
  const missingRoles = f => ROLES.filter(r => !((f.abilities || {})[r] || (f.power || {})[r]));
  const isComplete = f => !!f.basic || (missingRoles(f).length === 0 && ROLES.every(r => (f.names[r] || '').trim()));
  const offered = D.factions.filter(isComplete);
  // a card's power: its role's, plus the faction's "+1 P" / "-1 P" for that character
  const facOf = (fac, c) => FAC[(fac || [])[c.owner]] || FAC.basic;
  // a card's power: its role's, plus the faction's "+1 P" / "-1 P", plus the flip side if it has been flipped (Gandalf the White)
  const powerOf = (c, fac) => { const f = facOf(fac, c); return CT[c.type].power + ((f.power || {})[c.type] || 0) + (c.flip && f.flip && f.flip[c.type] ? f.flip[c.type].power : 0); };
  const nameOf = (c, fac) => { const f = facOf(fac, c); if (CT[c.type].ally) return CT[c.type].name; if (c.flip && f.flip && f.flip[c.type]) return f.flip[c.type].name; return (f.names || {})[c.type] || CT[c.type].name; };
  /* the ability a card has: its own faction's for its role, or the one Ditto copied */
  const abOf = (s, c) => (c.copy !== undefined ? c.copy : ((facOf(s.fac, c).play || {})[c.type] || null));
  function duel(a, b, fac, xa, xb) {
    const ca = CT[a.type], cb = CT[b.type], pa = xa != null ? xa : powerOf(a, fac), pb = xb != null ? xb : powerOf(b, fac);
    if (pa === pb) return 'both';
    const hi = pa > pb ? ca : cb, lo = hi === ca ? cb : ca;
    const hiWins = hi.weakness !== lo.id;
    return (hi === ca) === hiWins ? 'a' : 'b';
  }

  function draw(s, p, n) {
    for (; n > 0; n--) {
      if (!s.decks[p].length) return;          // the deck is never reshuffled: when it is empty you stop drawing
      s.hands[p].push(s.decks[p].pop());
    }
  }

  function createGame(opts) {
    opts = opts || {};
    const first = opts.first === 1 ? 1 : 0;
    const mid = MAPS[opts.map] ? opts.map : D.defaultMap; M = MAPS[mid];
    const s = { v: 2, map: mid, fac: (opts.factions || ['basic', 'basic']).slice(), rng: (opts.seed == null ? Date.now() : opts.seed) | 0, first, cur: first, step: 'flag', flagQueue: [first, other(first)], castles: {}, decks: [[], []], fallen: [[], []], hands: [[], []], units: [], uid: 1, reveals: [], revealN: 0, outcomes: [], undo: [], prompt: null, usedAt: {}, frodo: [false, false], dragons: [[], []], winner: null, battle: null, pending: [], notice: '', turns: 1 };
    M.castles.forEach(c => { s.castles[c.id] = { owner: null, flagOf: null, revealed: false }; });
    M.starts.forEach((ids, p) => ids.forEach(id => { s.castles[id].owner = p; }));
    for (let p = 0; p < 2; p++) {
      D.cards.forEach(c => { for (let i = 0; i < c.copies; i++) s.decks[p].push({ id: p + '-' + c.id + '-' + i, type: c.id, owner: p }); });
      shuffle(s, s.decks[p]);
    }
    draw(s, first, R.firstDraw[0]); draw(s, other(first), R.firstDraw[1]);
    return s;
  }

  function actor(s) {
    use(s);
    if (s.prompt) return s.prompt.p;
    if (s.step === 'flag') return s.flagQueue[0];
    if (s.step === 'play' || s.step === 'discard') return s.cur;
    if (s.step === 'battle') {
      const b = s.battle;
      if (b.stage === 'start') return !b.ready[b.att] ? b.att : b.def;
      if (b.stage === 'guess') return b.outwit.by;
      if (b.stage === 'swap') return b.swapBy;
      return b.stage === 'first' ? b.first : b.stage === 'second' ? other(b.first) : b.att;
    }
    return null;
  }

  const unitsAt = (s, k) => s.units.filter(u => u.at === k);
  const enemyAt = (s, k, p) => s.units.some(u => u.at === k && u.owner !== p);

  // every space the unit can reach with its action: up to `speed` spaces, through allied units but never past an enemy unit
  /* on the Small board a starting castle cannot be taken until both sides have had their first turn (data: safeTurns). `by`: who would take it. A turn still to come (the computer asks what the
     other side could do next) is counted as what it will be */
  const safe = (s, k, by) => { const n = M.safeTurns, id = n && M.hexCastle[k]; return !!id && M.starts[other(by)].includes(id) && s.castles[id].owner !== by && s.turns + (by === s.cur ? 0 : 1) <= 2 * n; };
  function reachable(s, unit) {
    use(s); if (unit.shack) return []; const seen = {}, out = [];
    seen[unit.at] = 0;
    let frontier = [unit.at];
    for (let step = 1; step <= R.speed; step++) {
      const next = [];
      frontier.forEach(k => {
        const [q, r] = parse(k);
        DIRS.forEach(d => {
          const nq = q + d[0], nr = r + d[1], nk = hk(nq, nr);
          if (!onBoard(nq, nr) || seen[nk] != null) return;
          if (safe(s, nk, unit.owner)) return;
          seen[nk] = step; out.push(nk);
          if (!enemyAt(s, nk, unit.owner)) next.push(nk);
        });
      });
      frontier = next;
    }
    return out;
  }

  /* ---- tunnels and supply ---- */
  // the allied chain a castle belongs to: the castles player p holds that can be reached from it by tunnels through other castles p holds
  function chainOf(s, p, id) {
    use(s); if (!s.castles[id] || s.castles[id].owner !== p) return [];
    const seen = { [id]: true }, out = [id], todo = [id];
    while (todo.length) { const c = todo.pop(); M.near[c].forEach(n => { if (!seen[n] && s.castles[n].owner === p) { seen[n] = true; out.push(n); todo.push(n); } }); }
    return out;
  }
  // the castles where p may deploy: their starting castles they still hold, and every castle in a chain with one of those
  function supplied(s, p) {
    use(s); const out = {};
    M.starts[p].forEach(id => { if (s.castles[id].owner === p) chainOf(s, p, id).forEach(c => { out[c] = true; }); });
    return Object.keys(out);
  }
  // where a unit standing on a castle its side holds may go by tunnel with its one action
  function tunnelTo(s, unit) {
    use(s); const id = M.hexCastle[unit.at]; if (!id || s.castles[id].owner !== unit.owner) return [];
    return chainOf(s, unit.owner, id).filter(c => c !== id).map(c => M.castleHex[c]);
  }

  function mergeAll(s) {
    const groups = {};
    s.units.forEach(u => { (groups[u.owner + '|' + u.at] = groups[u.owner + '|' + u.at] || []).push(u); });
    Object.keys(groups).forEach(g => {
      const list = groups[g]; if (list.length < 2) return;
      const keep = list[0], have = {}; if (list.some(u => u.shack)) keep.shack = true;
      keep.cards.forEach(c => { have[c.type] = true; });
      list.slice(1).forEach(u => {
        u.cards.forEach(c => { if (have[c.type] || keep.cards.length >= R.unitMax) s.decks[u.owner].unshift(c); else { have[c.type] = true; keep.cards.push(c); } });          // a duplicate goes to the bottom of its owner's draw pile, not the Fallen pile
        s.units.splice(s.units.indexOf(u), 1);
      });
    });
  }

  function capture(s, k, p) {
    const id = M.hexCastle[k]; if (!id) return;
    const c = s.castles[id]; if (c.owner === p || safe(s, k, p)) return;
    const flip = !c.revealed && M.starts[other(p)].indexOf(id) >= 0;          // one of their two first castles, not yet turned over: it may hide the flag
    c.owner = p; c.revealed = true;
    if (flip) s.reveals.push({ n: ++s.revealN, castle: id, by: p, flag: c.flagOf === other(p) });
    s.notice += sideName(p) + ' captured ' + castleName(id) + '. ';
    if (c.flagOf === other(p)) { s.step = 'over'; s.winner = p; s.notice += sideName(p) + ' found the flag! '; }
  }

  /* a player with no units, no cards in hand and an empty draw pile has run out of cards and loses */
  function checkExhausted(s) {
    if (s.step === 'over') return;
    const out = [0, 1].filter(p => !s.units.some(u => u.owner === p) && !s.hands[p].length && !s.decks[p].length && !(s.battle && s.battle.side[p].hand.concat(s.battle.side[p].aside).length));
    if (out.length === 2) { s.step = 'over'; s.winner = -1; s.notice += 'Both sides ran out of cards. '; }
    else if (out.length === 1) { s.step = 'over'; s.winner = other(out[0]); s.notice += sideName(out[0]) + ' ran out of cards. '; }
  }
  function passTurn(s) {
    s.cur = other(s.cur); s.turns++; s.step = 'play'; s.battle = null;
    s.units.forEach(u => { u.acted = false; }); s.undo = [];
    if (s.turns > R.maxTurns) { s.step = 'over'; s.winner = -1; return; }
    checkExhausted(s);
  }
  function endTurn(s) {
    if (s.step === 'over') return;
    draw(s, s.cur, R.drawPerTurn);
    if (s.hands[s.cur].length > R.handMax) { s.step = 'discard'; s.battle = null; return; }          // too many cards: choose which to lose
    checkExhausted(s); if (s.step === 'over') return;
    passTurn(s);
  }

  function nextBattle(s) {
    if (s.step === 'over') return;
    while (s.pending.length) {
      const k = s.pending.shift(), mine = s.units.filter(u => u.at === k && u.owner === s.cur), theirs = s.units.filter(u => u.at === k && u.owner !== s.cur);
      if (!mine.length || !theirs.length) continue;
      const side = [[], []];
      s.units.filter(u => u.at === k).forEach(u => side[u.owner].push.apply(side[u.owner], u.cards));
      s.units = s.units.filter(u => u.at !== k);
      s.battle = { hex: k, att: s.cur, def: other(s.cur), stage: 'start', first: other(s.cur), played: [null, null], result: null, rounds: 0, side: [{ hand: side[0], aside: [] }, { hand: side[1], aside: [] }],
        mod: {}, hyperDebt: [false, false], lastType: [null, null], known: [[], []], rq: [], swapQ: [], keep: [null, null], restPlayed: [false, false], fx: [[], []], back: [false, false], outwit: null, guessFrom: null, swapKind: null, swapOut: [],
        sizes: [side[0].length, side[1].length], ready: [false, false], used: [{}, {}], notes: [], idolPlayed: [null, null], idolSpent: [false, false], saved: [false, false], dies: [false, false], outwit: false, outwitDone: false, blind: false, swapBy: null, seq: 0 };
      s.step = 'battle'; skipStart(s);
      return;
    }
    endTurn(s);
  }

  function battlePhase(s) {
    s.notice = ''; s.reveals = [];
    mergeAll(s);
    s.units.filter(u => u.owner === s.cur).forEach(u => { if (s.step !== 'over' && M.hexCastle[u.at] && !enemyAt(s, u.at, s.cur)) capture(s, u.at, s.cur); });
    if (s.step === 'over') return;
    const spots = [];
    s.units.forEach(u => { if (u.owner === s.cur && enemyAt(s, u.at, s.cur) && spots.indexOf(u.at) < 0) spots.push(u.at); });
    s.pending = spots; s.battle = null;
    nextBattle(s);
  }

  // ---------- abilities: a card's ability is used on purpose (never by tapping the card to play it) ----------
  const note = (s, text) => { s.battle.notes.push({ n: ++s.battle.seq, text }); };
  const cardName = (s, c) => nameOf(c, s.fac);
  const inArmy = (b, p) => b.side[p].hand.concat(b.side[p].aside);
  const hasAb = (s, c, id) => abOf(s, c) === id;
  const armyAb = (s, b, p, id) => inArmy(b, p).some(c => hasAb(s, c, id));
  const place = k => (M.hexCastle[k] ? castleName(M.hexCastle[k]) : 'the field');
  /* a question the game puts to a player: plain data, so a saved game keeps it. kind: pick (one or several of `options`), hex (a space on the board), look (just look, then OK). */
  const ask = (s, p, ab, step, o) => { s.prompt = Object.assign({ p, ab, step, kind: 'pick', title: '', options: [], hexes: [], cards: [], min: 1, max: 1, data: {}, cancel: false }, o || {}); };
  const faceOpt = (s, c, label) => ({ id: c.id, label: label || cardName(s, c), card: c });
  const hiddenOpts = (cards, label) => cards.map((c, i) => ({ id: i, label: (label || '#') + (i + 1), hidden: true }));
  const usedThisTurn = (s, key) => (s.usedAt || {})[key] === s.turns;
  const markUsed = (s, key) => { (s.usedAt = s.usedAt || {})[key] = s.turns; };
  const unitOfCard = (s, id) => s.units.find(u => u.cards.some(c => c.id === id));
  const takeFromUnit = (s, u, id) => { const i = u.cards.findIndex(c => c.id === id), c = u.cards.splice(i, 1)[0]; if (!u.cards.length) s.units.splice(s.units.indexOf(u), 1); return c; };
  const enemyUnits = (s, p) => s.units.filter(u => u.owner !== p);
  const unitLabel = u => place(u.at) + ' · ' + u.cards.length;
  const unitOpts = list => list.map(u => ({ id: u.id, label: unitLabel(u), unit: u.id, hex: u.at }));
  const spotsFor = (s, p, hex) => {          // the neighbouring spaces a card of p's could escape to from a battle at `hex` (no enemy unit, never a castle p does not hold)
    const [q, r] = parse(hex), out = [];
    DIRS.forEach(d => { const nq = q + d[0], nr = r + d[1], k = hk(nq, nr); if (!onBoard(nq, nr) || enemyAt(s, k, p)) return; const cn = M.hexCastle[k]; if (cn && s.castles[cn].owner !== p) return; if ((s.pending || []).indexOf(k) >= 0) return; out.push(k); });
    return out;
  };
  function dropOff(s, p, card, hex) { s.units.push({ id: s.uid++, owner: p, at: hex, cards: [card], acted: true }); mergeAll(s); }

  /* what each ability did, in a few words, for the other side to read (this turn's and the last one's). Only what both may know. */
  const told = (s, text) => { const d = (s.did || [])[(s.did || []).length - 1]; if (d) d.text = text; };
  const cards = n => n + ' card' + (n === 1 ? '' : 's');

  /* ---- abilities used from the hand or from a unit on the board (before you Resolve) ---- */
  const PW = {};
  PW.rally = { loc: 'hand', can: (s, p) => { const n = q => Object.keys(s.castles).filter(id => s.castles[id].owner === q).length; return n(p) < n(other(p)); }, go: (s, p, c) => { draw(s, p, 1); told(s, 'draws a card'); s.notice = (s.notice || '') + sideName(p) + ' rallies and draws a card. '; } };
  PW.darklord = { loc: 'hand', can: (s, p) => s.fallen[p].length > 0, go: (s, p, c) => ask(s, p, 'darklord', 'pick', { title: 'Which cards go back into your deck?', options: s.fallen[p].map(x => faceOpt(s, x)), min: 1, max: s.fallen[p].length, cancel: true }),
    steps: { pick: (s, pr, ch) => { ch.forEach(id => { const i = s.fallen[pr.p].findIndex(x => x.id === id); if (i >= 0) s.decks[pr.p].push(s.fallen[pr.p].splice(i, 1)[0]); }); shuffle(s, s.decks[pr.p]); told(s, cards(ch.length) + ' back into the deck'); } } };
  PW.precious = { loc: 'hand', can: (s, p) => s.fallen[p].some(c => c.type === 'assassin'), go: (s, p) => { const i = s.fallen[p].findIndex(c => c.type === 'assassin'); s.hands[p].push(s.fallen[p].splice(i, 1)[0]); told(s, 'an Assassin back in hand'); } };
  PW.resurrect = { loc: 'hand', can: (s, p) => s.fallen[p].length > 0, go: (s, p) => ask(s, p, 'resurrect', 'pick', { title: 'Which card goes on top of your deck?', options: s.fallen[p].map(x => faceOpt(s, x)), cancel: true }),
    steps: { pick: (s, pr, ch) => { const i = s.fallen[pr.p].findIndex(x => x.id === ch[0]); told(s, cardName(s, s.fallen[pr.p][i]) + ' back on top of the deck'); s.decks[pr.p].push(s.fallen[pr.p].splice(i, 1)[0]); } } };
  PW.dragons = { loc: 'hand', can: (s, p) => (s.dragons[p] || []).length < D.allies.length, go: (s, p) => { const left = D.allies.filter(a => (s.dragons[p] || []).indexOf(a.id) < 0), a = left[Math.floor(rnd(s) * left.length)]; (s.dragons[p] = s.dragons[p] || []).push(a.id); s.hands[p].push({ id: p + '-dragon-' + a.id, type: a.id, owner: p }); told(s, 'draws a dragon'); } };
  PW.glimpse = { loc: 'hand', can: (s, p) => s.decks[0].length + s.decks[1].length > 0, go: (s, p) => ask(s, p, 'glimpse', 'deck', { title: 'Look at whose deck?', options: [0, 1].filter(q => s.decks[q].length).map(q => ({ id: q, label: q === p ? 'yours' : sideName(q) + "'s" })), cancel: true }),
    steps: {
      deck: (s, pr, ch) => { const q = Number(ch[0]), top = s.decks[q].slice(-2).reverse(); ask(s, pr.p, 'glimpse', 'keep', { title: 'Which one stays on top? The other falls.', options: top.map(c => faceOpt(s, c)), data: { q } }); },
      keep: (s, pr, ch) => { const q = pr.data.q, d = s.decks[q], top = d.slice(-2).reverse(), keep = top.find(c => c.id === ch[0]); top.forEach(c => { if (c !== keep) { d.splice(d.indexOf(c), 1); s.fallen[c.owner].push(c); told(s, cardName(s, c) + ' falls from ' + sideName(q) + '’s deck'); } }); } } };
  PW.chaos = { loc: 'hand', can: () => true, go: (s, p, c) => { const roll = 1 + Math.floor(rnd(s) * 6); const n = enemyUnits(s, p), some = (ok, yes, no) => (ok ? yes : 'nothing, ' + no);
    const what = ['', 'Betrayal: he joins the other hand', 'Sabotage: nothing happens', 'Confusion: ' + some(n.length > 1, 'two units swap places', 'there are no two units to swap'), 'Hidden advantage: draw a card', 'Division: ' + some(n.some(u => u.cards.length > 1), 'a unit is halved', 'no unit has two cards'), 'Bury it: ' + some(n.length, 'a card goes under its deck', 'there are no units')][roll];
    told(s, '🎲 ' + roll + ' · ' + what);
    ask(s, p, 'chaos', 'roll', { kind: 'look', title: '🎲 ' + roll + ' · ' + what, data: { roll, cid: c.id } }); },
    steps: {
      roll: (s, pr) => {
        const p = pr.p, roll = pr.data.roll, foes = enemyUnits(s, p);
        if (roll === 6 && foes.length) ask(s, p, 'chaos', 'bury1', { title: 'You rolled 6: bury a card of which unit?', options: unitOpts(foes), cancel: true });
        else if (roll === 5 && foes.some(u => u.cards.length > 1)) ask(s, p, 'chaos', 'half1', { title: 'You rolled 5: halve which unit?', options: unitOpts(foes.filter(u => u.cards.length > 1)) });
        else if (roll === 4) draw(s, p, 1);
        else if (roll === 3 && foes.length > 1) ask(s, p, 'chaos', 'swap1', { title: 'You rolled 3: swap which unit…', options: unitOpts(foes) });
        else if (roll === 1) { const i = s.hands[p].findIndex(x => x.id === pr.data.cid); if (i >= 0) s.hands[other(p)].push(s.hands[p].splice(i, 1)[0]); }
      },
      bury1: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); ask(s, pr.p, 'chaos', 'bury2', { title: 'Which card goes to the bottom of their deck?', options: u.cards.map(c => faceOpt(s, c)), data: { unit: u.id } }); },
      bury2: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.unit), c = takeFromUnit(s, u, ch[0]); s.decks[c.owner].unshift(c); },
      half1: (s, pr, ch) => { ask(s, pr.p, 'chaos', 'half2', { kind: 'hex', title: 'Tap where the other half goes', hexes: M.allHexes.filter(k => k !== s.units.find(x => x.id === Number(ch[0])).at), data: { unit: Number(ch[0]) } }); },
      half2: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.unit), n = Math.floor(u.cards.length / 2), moved = []; for (let i = 0; i < n; i++) moved.push(u.cards.splice(Math.floor(rnd(s) * u.cards.length), 1)[0]); s.units.push({ id: s.uid++, owner: u.owner, at: ch, cards: moved, acted: false }); mergeAll(s); },
      swap1: (s, pr, ch) => { ask(s, pr.p, 'chaos', 'swap2', { title: '…with which unit?', options: unitOpts(enemyUnits(s, pr.p).filter(u => u.id !== Number(ch[0]))), data: { unit: Number(ch[0]) } }); },
      swap2: (s, pr, ch) => { const a = s.units.find(x => x.id === pr.data.unit), b = s.units.find(x => x.id === Number(ch[0])), t = a.at; a.at = b.at; b.at = t; } } };
  PW.transform = { loc: 'hand', can: (s, p, c) => true, go: (s, p, c) => ask(s, p, 'transform', 'role', { title: 'Which card does Ditto copy?', options: D.cards.map(t => ({ id: t.id, label: nameOf({ type: t.id, owner: other(p) }, s.fac) + ' · ' + t.name })), data: { cid: c.id }, cancel: true }),
    steps: { role: (s, pr, ch) => { const c = s.hands[pr.p].find(x => x.id === pr.data.cid), ab = ((facOf(s.fac, { owner: other(pr.p) }).play) || {})[ch[0]]; if (c) { c.copy = ab || null; c.copyRole = ch[0]; if (ab) told(s, 'copies ' + D.abilities[ab].name); } } } };
  PW.eye = { loc: 'unit', can: (s, p, c) => c.dep === s.turns && enemyUnits(s, p).length > 0,          // ("when deployed": the turn it is placed)
    go: (s, p) => ask(s, p, 'eye', 'unit', { title: 'Look at which unit?', options: unitOpts(enemyUnits(s, p)), cancel: true }),
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); told(s, 'looks at a unit'); ask(s, pr.p, 'eye', 'look', { kind: 'look', title: place(u.at), cards: u.cards.map(c => c) }); }, look: () => {} } };
  PW.counter = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && enemyUnits(s, p).some(x => dist(x.at, u.at) <= 1); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'counter', 'unit', { title: 'A card of which unit?', options: unitOpts(enemyUnits(s, p).filter(x => dist(x.at, u.at) <= 1)), cancel: true }); },
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); ask(s, pr.p, 'counter', 'card', { title: 'Which card falls?', options: u.cards.map(c => faceOpt(s, c)), data: { unit: u.id } }); }, card: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.unit), c = takeFromUnit(s, u, ch[0]); s.fallen[c.owner].push(c); told(s, cardName(s, c) + ' falls'); } } };
  const blastDest = (s, p, u, x) => { const [q, r] = parse(u.at), [xq, xr] = parse(x.at), dq = xq - q, dr = xr - r; if (!DIRS.some(d => d[0] === dq && d[1] === dr)) return null; const nq = xq + dq, nr = xr + dr; return onBoard(nq, nr) ? hk(nq, nr) : null; };
  PW.blast = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && enemyUnits(s, p).some(x => blastDest(s, p, u, x)); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'blast', 'unit', { title: 'Push which unit away?', options: unitOpts(enemyUnits(s, p).filter(x => blastDest(s, p, u, x))), data: { from: u.id }, cancel: true }); },
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.from), x = s.units.find(y => y.id === Number(ch[0])); x.at = blastDest(s, pr.p, u, x); told(s, 'pushes a unit away'); mergeAll(s); } } };
  PW.stun = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && enemyUnits(s, p).some(x => dist(x.at, u.at) <= 2); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'stun', 'unit', { title: 'Stun a card of which unit?', options: unitOpts(enemyUnits(s, p).filter(x => dist(x.at, u.at) <= 2)), cancel: true }); },
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); ask(s, pr.p, 'stun', 'card', { title: 'Stun which card?', options: hiddenOpts(u.cards), data: { unit: u.id } }); }, card: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.unit); u.cards[Number(ch[0])].stun = true; told(s, 'stuns a card' + (M.hexCastle[u.at] ? ' at ' + place(u.at) : '')); } } };
  PW.telepathy = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && u.cards.length > 1 && enemyUnits(s, p).some(x => dist(x.at, u.at) <= 1); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'telepathy', 'who', { title: 'Which of your cards attacks?', options: u.cards.filter(x => x.id !== c.id).map(x => faceOpt(s, x)), data: { from: u.id }, cancel: true }); },
    steps: {
      who: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.from); ask(s, pr.p, 'telepathy', 'unit', { title: 'Attack which unit?', options: unitOpts(enemyUnits(s, pr.p).filter(x => dist(x.at, u.at) <= 1)), data: { who: ch[0] } }); },
      unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); ask(s, pr.p, 'telepathy', 'card', { title: 'Attack which card?', options: hiddenOpts(u.cards), data: { who: pr.data.who, unit: u.id } }); },
      card: (s, pr, ch) => { const att = s.units.flatMap(u => u.cards).find(c => c.id === pr.data.who), u = s.units.find(x => x.id === pr.data.unit), t = u.cards[Number(ch[0])], out = duel(att, t, s.fac); if (out === 'a' || out === 'both') { takeFromUnit(s, u, t.id); s.fallen[t.owner].push(t); } told(s, cardName(s, att) + ' attacks: ' + cardName(s, t) + (out === 'b' ? ' stands' : ' falls')); ask(s, pr.p, 'telepathy', 'seen', { kind: 'look', title: cardName(s, t) + (out === 'b' ? ' stands' : ' falls'), cards: [t] }); }, seen: () => {} } };
  PW.shack = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && !u.shack; }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'shack', 'yes', { title: 'Build the Spy Shack?', options: [{ id: 'yes', label: '🛖 Build (the other ' + (u.cards.length - 1) + ' cards are lost)' }, { id: 'no', label: 'No' }], data: { unit: u.id }, cancel: true }); },
    steps: { yes: (s, pr, ch) => { if (ch[0] !== 'yes') return; const u = s.units.find(x => x.id === pr.data.unit); u.cards.filter(c => abOf(s, c) !== 'shack').forEach(c => { u.cards.splice(u.cards.indexOf(c), 1); s.fallen[c.owner].push(c); }); u.shack = true; u.acted = true; told(s, 'is built'); } } };
  PW.shacklook = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && !!u.shack && enemyUnits(s, p).some(x => dist(x.at, u.at) <= 1); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'shacklook', 'unit', { title: 'Look at which unit?', options: unitOpts(enemyUnits(s, p).filter(x => dist(x.at, u.at) <= 1)), cancel: true }); },
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); told(s, 'looks at a unit'); ask(s, pr.p, 'shacklook', 'look', { kind: 'look', title: place(u.at), cards: u.cards.map(c => c) }); }, look: () => {} } };
  const flyTo = (s, u) => { use(s); if (u.shack || u.acted || !u.cards.some(c => abOf(s, c) === 'fly')) return []; return M.allHexes.filter(k => !M.hexCastle[k] && !s.units.some(x => x.at === k)); };
  // which hand and unit abilities player p can use right now (what the screen offers as Powers)
  function powersFor(s, p) {
    const out = [];
    if (s.step !== 'play' || s.cur !== p || s.prompt) return out;
    const add = (c, loc, u) => { const ab = abOf(s, c), h = ab && PW[ab]; if (h && h.loc === loc && !usedThisTurn(s, c.id) && h.can(s, p, c)) out.push({ ability: ab, name: D.abilities[ab].name, short: D.abilities[ab].short, card: c.id, loc, unit: u ? u.id : null }); };
    s.hands[p].forEach(c => add(c, 'hand'));
    s.units.filter(u => u.owner === p).forEach(u => u.cards.forEach(c => { add(c, 'unit', u); if (abOf(s, c) === 'shack' && u.shack && !usedThisTurn(s, c.id + '-look') && PW.shacklook.can(s, p, c)) out.push({ ability: 'shacklook', name: 'Spy Shack: look', short: D.abilities.shack.short, card: c.id, loc: 'unit', unit: u.id }); }));
    return out;
  }
  function usePower(s, p, a) {
    const c = s.hands[p].find(x => x.id === a.card) || s.units.filter(u => u.owner === p).flatMap(u => u.cards).find(x => x.id === a.card);
    if (!c) return bad('no such card');
    const ab = a.ability, h = PW[ab], listed = powersFor(s, p).find(x => x.card === c.id && x.ability === ab);
    if (!h || !listed) return bad('that ability cannot be used now');
    markUsed(s, ab === 'shacklook' ? c.id + '-look' : c.id);
    s.notice = (s.notice || '') + sideName(p) + ' reveals ' + nameOf(c, s.fac) + '. ';
    s.did = (s.did || []).filter(x => x.turn >= s.turns - 1).concat({ p, turn: s.turns, who: nameOf(c, s.fac), ab: D.abilities[ab === 'shacklook' ? 'shack' : ab].name, text: '' });
    h.go(s, p, c); return { ok: true };
  }

  /* ---- abilities in a battle ---- */
  /* the start-of-battle abilities player p can use right now */
  function startAbilities(s, p) {
    const b = s.battle, o = other(p), out = [], foe = b.side[o].hand;
    for (const c of b.side[p].hand) {
      const ab = abOf(s, c), spec = ab && D.abilities[ab]; if (!spec || spec.when !== 'start' || b.used[p][ab] || ab === 'blindsided' || ab === 'psychic') continue;
      if (spec.who === 'attacker' && b.att !== p) continue;
      if (spec.who === 'defender' && b.def !== p) continue;
      if (['allegiances', 'outwit', 'foresight', 'whisper', 'outsmart', 'guardian', 'network'].indexOf(ab) >= 0 && !foe.length) continue;
      if (ab === 'outsmart' && !M.hexCastle[b.hex]) continue;
      if (ab === 'guardian' && !spotsFor(s, p, b.hex).length) continue;
      out.push({ ability: ab, card: c.id });
    }
    if (((facOf(s.fac, { owner: p }).play) || {}).leader === 'blindsided' && !b.used[p].blindsided && !b.side[p].hand.some(c => c.type === 'leader')) {
      const units = s.units.filter(u => u.owner === p && u.cards.some(c => c.type === 'leader'));
      if (units.length) out.push({ ability: 'blindsided', card: null, units: units.map(u => u.id) });
    }
    return out;
  }
  // players with nothing to use at the start of the battle skip it
  function skipStart(s) {
    const b = s.battle;
    while (b.stage === 'start') {
      const a = !b.ready[b.att] ? b.att : !b.ready[b.def] ? b.def : null;
      if (a == null) { b.stage = 'first'; beginRound(s); return; }
      if (startAbilities(s, a).length) return;
      b.ready[a] = true;
    }
  }
  const idolOK = (s, p) => { const b = s.battle; return b.stage === 'first' && b.first === p && armyAb(s, b, p, 'idol'); };
  const swapOK = (s, p) => { const b = s.battle, c = b.played[p]; return b.first === p && !!c && hasAb(s, c, 'anyone') && b.side[p].hand.length > 0; };
  const aryaOK = (s, p) => { const b = s.battle, c = b.played[p], t = b.played[other(p)]; return !!c && !!t && t.type === 'leader' && !hasAb(s, c, 'arya') && b.side[p].hand.some(x => hasAb(s, x, 'arya')); };
  // powers that go with the card you play: Hyper Beam, Mega Evolve, Rest
  const playFlags = (s, p) => {
    const b = s.battle, out = [];
    b.side[p].hand.forEach(c => { const ab = abOf(s, c); if (ab === 'hyper' && !b.used[p].hyper) out.push({ ability: 'hyper', card: c.id }); if (ab === 'mega' && !b.used[p].mega) out.push({ ability: 'mega', card: c.id }); if (ab === 'rest' && !b.used[p].rest && b.stage === 'first' && b.first === p) out.push({ ability: 'rest', card: c.id }); });
    return out;
  };
  const psychicOK = (s, p) => { const b = s.battle; return !!b && b.stage === 'first' && b.first !== p && !b.played[0] && !b.played[1] && !b.used[p].psychic && b.side[p].hand.some(c => hasAb(s, c, 'psychic')); };
  const modOf = (b, c) => b.mod[c.id] || 0;

  // a new round begins: Aragorn alone gets his Last Stand bonus; a card Charizard kept out is already on the table
  function beginRound(s) {
    const b = s.battle; b.mod = {};
    [0, 1].forEach(p => { const army = inArmy(b, p), a = army[0]; if (army.length === 1 && a && hasAb(s, a, 'laststand') && !b.used[p].laststand) { b.used[p].laststand = true; b.mod[a.id] = 2; note(s, sideName(p) + ': ' + cardName(s, a) + ' stands alone: +2'); } });
    [0, 1].forEach(p => { if (b.keep[p]) { b.played[p] = b.keep[p]; b.keep[p] = null; b.first = other(p); note(s, sideName(p) + ' keeps ' + cardName(s, b.played[p]) + ' out'); } });
    // Mewtwo's Psychic can only be used now, before the other side leads: so the side that has it is asked
    const q = other(b.first); if (psychicOK(s, q)) ask(s, q, 'rq', 'psychic', { title: 'Go first this round?', options: [{ id: 'yes', label: '🔮 Yes, go first' }, { id: 'no', label: 'Not now' }], cards: b.side[q].hand.filter(c => hasAb(s, c, 'psychic')).slice(0, 1) });
  }
  // both cards are down: first the swaps (Sandra, Arya), then the result
  function afterBoth(s) {
    const b = s.battle; b.swapQ = [];
    if (swapOK(s, b.first)) b.swapQ.push({ p: b.first, kind: 'sandra' });
    [0, 1].forEach(p => { if (aryaOK(s, p)) b.swapQ.push({ p, kind: 'arya' }); });
    nextSwap(s);
  }
  function nextSwap(s) {
    const b = s.battle, q = b.swapQ.shift();
    if (!q) { computeRound(s); return; }
    b.stage = 'swap'; b.swapBy = q.p; b.swapKind = q.kind;
  }
  function computeRound(s) {
    const b = s.battle; b.blind = false; b.stage = 'calc';
    [0, 1].forEach(p => { const c = b.played[p]; if (hasAb(s, c, 'memory')) b.rq.push({ p, kind: 'memory' }); });
    const A = b.played[b.att], Dd = b.played[b.def];
    const out = duel(A, Dd, s.fac, powerOf(A, s.fac) + modOf(b, A), powerOf(Dd, s.fac) + modOf(b, Dd));          // the players take turns playing first; who is attacking only decides who captures
    const dies = [0, 1].map(p => p === b.att ? out !== 'a' : out !== 'b'), saved = [false, false], back = [false, false];
    b.result = out; b.rounds++; b.fx = [[], []];
    [0, 1].forEach(p => {
      if (!dies[p]) return; const c = b.played[p];
      if (b.idolPlayed[p] === 'idol') { dies[p] = false; saved[p] = true; b.fx[p].push('idol'); }
      else if (b.restPlayed[p]) { dies[p] = false; saved[p] = true; b.fx[p].push('rest'); }
      else if (hasAb(s, c, 'troll') && !b.used[p].troll) { b.used[p].troll = true; dies[p] = false; saved[p] = true; b.fx[p].push('troll'); }
      else if (hasAb(s, c, 'gandalf') && !c.flip) { c.flip = true; dies[p] = false; saved[p] = true; b.fx[p].push('gandalf'); }
      else if (hasAb(s, c, 'frodo') && !s.frodo[p]) { s.frodo[p] = true; dies[p] = false; saved[p] = true; back[p] = true; b.fx[p].push('frodo'); }
    });
    b.dies = dies; b.saved = saved; b.back = back;
    [0, 1].forEach(p => {
      const c = b.played[p], o = other(p);
      if (dies[p] && b.side[p].hand.some(x => hasAb(s, x, 'protector') && x !== c)) b.rq.push({ p, kind: 'protector' });
      if (!dies[p] && hasAb(s, c, 'ring') && dies[o] && b.played[o].type === 'leader') b.rq.push({ p, kind: 'ring' });
      if (!dies[p] && hasAb(s, c, 'fury') && dies[o]) b.rq.push({ p, kind: 'fury' });
    });
    runRQ(s);
  }
  // the reactions that ask a question, one at a time; then the round is settled
  function runRQ(s) {
    const b = s.battle;
    while (b.rq.length) {
      const r = b.rq.shift(), o = other(r.p);
      if (r.kind === 'memory') { const top = s.decks[o][s.decks[o].length - 1]; if (!top) continue; ask(s, r.p, 'rq', 'memory', { title: 'Their top card', options: [{ id: 'fallen', label: '✕ Fallen pile' }, { id: 'back', label: '↩ Put it back' }], cards: [top] }); return; }
      if (r.kind === 'protector') { if (!b.dies[r.p]) continue; ask(s, r.p, 'rq', 'protector', { title: 'Brienne takes its place?', options: [{ id: 'yes', label: '🛡 Yes' }, { id: 'no', label: 'No' }], cards: [b.played[r.p]] }); return; }
      if (r.kind === 'ring') { if (!s.decks[r.p].some(c => c.type === 'leader')) continue; ask(s, r.p, 'rq', 'ring', { title: 'Put your Leader on top of your deck?', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }] }); return; }
      if (r.kind === 'fury') { ask(s, r.p, 'rq', 'fury', { title: 'Stay out for the next round?', options: [{ id: 'yes', label: '🔥 Stay out' }, { id: 'no', label: 'Rest' }], cards: [b.played[r.p]] }); return; }
    }
    settleRound(s);
  }
  const RQ = { steps: {
    psychic: (s, pr, ch) => { const b = s.battle; if (ch[0] !== 'yes') return; b.used[pr.p].psychic = true; b.first = pr.p; note(s, sideName(pr.p) + ' goes first (Psychic).'); },
    memory: (s, pr, ch) => { const o = other(pr.p), top = s.decks[o][s.decks[o].length - 1]; if (ch[0] === 'fallen' && top) { s.decks[o].pop(); s.fallen[top.owner].push(top); note(s, sideName(pr.p) + ' sends their top card to the Fallen pile'); } },
    protector: (s, pr, ch) => { const b = s.battle, p = pr.p; if (ch[0] !== 'yes') return; const i = b.side[p].hand.findIndex(x => hasAb(s, x, 'protector') && x !== b.played[p]), br = b.side[p].hand.splice(i, 1)[0]; b.dies[p] = false; b.saved[p] = true; b.fx[p].push('protector'); b.swapOut = b.swapOut || []; b.swapOut.push(br); note(s, cardName(s, br) + ' takes the blow'); },
    ring: (s, pr, ch) => { if (ch[0] !== 'yes') return; const d = s.decks[pr.p], i = d.findIndex(c => c.type === 'leader'); d.push(d.splice(i, 1)[0]); },
    fury: (s, pr, ch) => { if (ch[0] === 'yes') s.battle.keep[pr.p] = 'pending'; } } };
  // the round is over: defeated cards go to the Fallen pile (or are captured, or come back), the rest wait aside
  function settleRound(s) {
    const b = s.battle;
    [0, 1].forEach(p => {
      const c = b.played[p], o = other(p);
      if (b.dies[p]) {
        if (hasAb(s, b.played[o], 'capture') && !b.dies[o] && !b.used[o].capture) { b.used[o].capture = true; s.hands[o].push(c); b.fx[o].push('capture'); }
        else s.fallen[c.owner].push(c);
      } else if (b.back[p]) s.hands[c.owner].push(c);
      else if (b.keep[p] === 'pending') { b.keep[p] = c; b.fx[p].push('fury'); }
      else b.side[p].aside.push(c);          // (a stolen card stays with the side that stole it)
    });
    (b.swapOut || []).forEach(c => { s.fallen[c.owner].push(c); }); b.swapOut = [];
    [0, 1].forEach(p => { b.lastType[p] = b.played[p].type; });
    b.stage = 'result';
  }
  // after a round (or after Outwit defeated the first card): the next round, or the end of the battle
  const nextRound = s => {
    const b = s.battle;
    b.played = [null, null]; b.result = null; b.idolPlayed = [null, null]; b.restPlayed = [false, false]; b.saved = [false, false]; b.rq = []; b.swapQ = [];
    b.side.forEach(sd => { if (!sd.hand.length) { sd.hand = sd.aside; sd.aside = []; } });
    const left = b.side.map((sd, p) => sd.hand.length > 0 || !!b.keep[p]);
    if (left[0] && left[1]) { b.stage = 'first'; beginRound(s); if (b.played[0] && b.played[1]) afterBoth(s); } else finishBattle(s, left[0] ? 0 : left[1] ? 1 : null);
  };

  /* the start-of-battle abilities that ask questions */
  const BA = {};
  BA.foresight = { steps: { pick: (s, pr, ch) => { const b = s.battle, c = b.side[other(pr.p)].hand[Number(ch[0])]; b.used[pr.p].foresight = true; if (c) { b.known[pr.p].push(c.id); ask(s, pr.p, 'foresight', 'seen', { kind: 'look', title: '👁', cards: [c] }); } }, seen: () => {} } };
  BA.whisper = { steps: { pick: (s, pr, ch) => { const b = s.battle, sd = b.side[other(pr.p)], c = sd.hand.splice(Number(ch[0]), 1)[0]; b.used[pr.p].whisper = true; if (c) { sd.aside.push(c); note(s, sideName(pr.p) + ' sends a card of ' + sideName(other(pr.p)) + ' aside'); } if (!sd.hand.length) { sd.hand = sd.aside; sd.aside = []; } } } };
  BA.guardian = { steps: {
    pick: (s, pr, ch) => {
      const b = s.battle, p = pr.p, o = other(p), jon = b.side[p].hand.find(c => c.id === pr.data.jon), t = b.side[o].hand[Number(ch[0])]; b.used[p].guardian = true;
      const out = duel(jon, t, s.fac); if (out === 'a' || out === 'both') { b.side[o].hand.splice(b.side[o].hand.indexOf(t), 1); s.fallen[t.owner].push(t); }
      if (!b.side[o].hand.length) { const sd = b.side[o]; sd.hand = sd.aside; sd.aside = []; }
      ask(s, p, 'guardian', 'seen', { kind: 'look', title: cardName(s, t) + (out === 'b' ? ' stands' : ' falls'), cards: [t], data: pr.data });
    },
    seen: (s, pr) => { const b = s.battle; ask(s, pr.p, 'guardian', 'escape', { kind: 'hex', title: 'Tap where Jon escapes to', hexes: spotsFor(s, pr.p, b.hex), data: pr.data }); },
    escape: (s, pr, ch) => { const b = s.battle, p = pr.p, i = b.side[p].hand.findIndex(c => c.id === pr.data.jon), jon = b.side[p].hand.splice(i, 1)[0]; dropOff(s, p, jon, ch); note(s, cardName(s, jon) + ' escapes'); } } };
  BA.network = { steps: { role: (s, pr, ch) => { const b = s.battle, o = other(pr.p), has = b.side[o].hand.some(c => c.type === ch[0]); note(s, 'Varys: ' + CT[ch[0]].name + '? ' + (has ? '✔' : '✘')); if (has && (pr.data.n || 0) < 12) ask(s, pr.p, 'network', 'role', { title: 'Yes! Ask again: do they hold a…', options: D.cards.map(t => ({ id: t.id, label: t.name })), data: { n: (pr.data.n || 0) + 1 } }); else b.used[pr.p].network = true; } } };
  // an army with no cards left (Jon escaped, Flip Allegiances took its last card) has lost the battle
  const armyCheck = s => {
    const b = s.battle; if (!b || b.stage === 'result') return;
    b.side.forEach(sd => { if (!sd.hand.length && sd.aside.length) { sd.hand = sd.aside; sd.aside = []; } });
    const gone = [0, 1].filter(p => !b.side[p].hand.length && !b.side[p].aside.length && !b.keep[p] && !b.played[p]);
    if (gone.length === 2) finishBattle(s, null); else if (gone.length === 1) finishBattle(s, other(gone[0]));
  };
  const resume = s => {
    if (s.prompt || s.step !== 'battle' || !s.battle) return;
    const b = s.battle; armyCheck(s);
    if (s.step !== 'battle' || s.battle !== b) return;
    if (b.stage === 'calc') runRQ(s); else if (b.stage === 'start') skipStart(s);
  };
  function answerPrompt(s, a) {
    const pr = s.prompt; let ch = a.choice;
    if (pr.kind === 'look') ch = ['ok'];
    else if (pr.kind === 'hex') { if (pr.hexes.indexOf(ch) < 0) return bad('not there'); }
    else { ch = Array.isArray(ch) ? ch : [ch]; const ok = ch.length >= pr.min && ch.length <= pr.max && new Set(ch.map(String)).size === ch.length && ch.every(id => pr.options.some(o => String(o.id) === String(id))); if (!ok) return bad('choose from the list'); ch = ch.map(x => (typeof x === 'number' || /^\d+$/.test(String(x)) ? (pr.options.find(o => String(o.id) === String(x)) || {}).id : x)); }
    s.prompt = null;
    const h = pr.ab === 'rq' ? RQ : (PW[pr.ab] || BA[pr.ab]), fn = h && h.steps && h.steps[pr.step]; if (fn) fn(s, pr, ch);
    if (!s.prompt) resume(s);
    return { ok: true };
  }

  /* Retreat: when it is your turn to play and you have exactly one card left in the battle, you may take it out to a neighbouring space with no enemy unit, never onto a castle you do not hold. You lose the battle. */
  function retreatSpots(s, p) {
    use(s); const b = s.battle; if (s.step !== 'battle' || !b || (b.stage !== 'first' && b.stage !== 'second') || actor(s) !== p) return [];
    const sd = b.side[p]; if (sd.hand.length !== 1 || sd.aside.length) return [];
    const here = M.hexCastle[b.hex]; if (here && s.castles[here].flagOf === p) return [];          // never abandon the castle that hides your flag
    const [q, r] = parse(b.hex), out = [];
    DIRS.forEach(d => {
      const nq = q + d[0], nr = r + d[1], k = hk(nq, nr); if (!onBoard(nq, nr) || enemyAt(s, k, p)) return;
      const cn = M.hexCastle[k]; if (cn && s.castles[cn].owner !== p) return;
      if ((s.pending || []).indexOf(k) >= 0) return;          // another fight is waiting there
      out.push(k);
    });
    return out;
  }
  function finishBattle(s, winner) {
    const b = s.battle;
    if (winner != null) {
      const cards = b.side[winner].hand.concat(b.side[winner].aside); if (b.played[winner]) cards.push(b.played[winner]); if (b.keep[winner] && typeof b.keep[winner] === 'object') cards.push(b.keep[winner]);          /* (a card already put forward, or one Charizard kept out, comes home too) */
      s.units.push({ id: s.uid++, owner: winner, at: b.hex, cards, acted: true });
      s.notice += sideName(winner) + ' won the battle. ';
      if (winner === b.att) capture(s, b.hex, winner);
    } else s.notice += 'Both armies were wiped out. ';
    const loserLeft = winner == null ? 0 : b.side[other(winner)].hand.length + b.side[other(winner)].aside.length;          // (a battle only ends when one side has no cards left, or a side retreats)
    s.outcomes.push({ n: s.outcomes.length + 1, hex: b.hex, att: b.att, winner, rounds: b.rounds, sizes: b.sizes.slice(), loserLeft, retreat: b.retreated ? { by: b.retreated.p, to: b.retreated.to } : null, left: winner == null ? 0 : b.side[winner].hand.length + b.side[winner].aside.length });
    b.side.forEach((sd, p) => { if (p !== winner) sd.hand.concat(sd.aside).forEach(c => s.fallen[c.owner].push(c)); });          // (the winner's cards, stolen ones too, are in its unit)
    s.battle = null;
    checkExhausted(s);
    if (s.step === 'over') return;
    nextBattle(s);
  }

  const bad = msg => ({ ok: false, error: msg });
  /* Undo: before each deploy or move the whole game is saved; Undo puts the last one back. Resolving (or a new turn) clears them. */
  const snapOf = s => { const c = Object.assign({}, s); delete c.undo; return JSON.stringify(c); };
  function apply(s, a) {
    use(s);
    if (a.type === 'undo') {
      if (s.step !== 'play' || !s.undo || !s.undo.length) return bad('nothing to undo');
      const prev = JSON.parse(s.undo.pop()), keep = s.undo; Object.keys(s).forEach(k => { delete s[k]; }); Object.assign(s, prev); s.undo = keep; return { ok: true };
    }
    const rec = s.step === 'play' && (a.type === 'deploy' || a.type === 'move' || a.type === 'power'), snap = rec ? snapOf(s) : null;
    const r = applyRaw(s, a);
    if (r.ok && snap) (s.undo = s.undo || []).push(snap);
    if (r.ok && a.type === 'endMove') s.undo = [];
    return r;
  }
  function applyRaw(s, a) {
    use(s); const p = actor(s);
    if (p == null) return bad('game over');
    if (s.prompt) {
      if (a.type === 'answer') return answerPrompt(s, a);
      if (a.type === 'cancel' && s.prompt.cancel) { if (s.step === 'play') return apply(s, { type: 'undo' }); s.prompt = null; return { ok: true }; }
      return bad('answer the question first');
    }
    if (a.type === 'flag') {
      if (s.step !== 'flag') return bad('not now');
      const c = s.castles[a.castle];
      if (!c || c.owner !== p) return bad('hide the flag in one of your castles');
      c.flagOf = p; s.flagQueue.shift();
      if (!s.flagQueue.length) s.step = 'play';
      return { ok: true };
    }
    if (s.step === 'discard') {
      if (a.type !== 'discard') return bad('choose cards to lose');
      const ids = a.cards || [], need = s.hands[p].length - R.handMax;
      if (new Set(ids).size !== need || ids.length !== need) return bad('choose exactly ' + need);
      if (!ids.every(id => s.hands[p].some(c => c.id === id))) return bad('no such card');
      ids.forEach(id => { const i = s.hands[p].findIndex(c => c.id === id); s.fallen[p].push(s.hands[p].splice(i, 1)[0]); });
      s.notice += sideName(p) + ' lost ' + need + ' card' + (need === 1 ? '' : 's') + ' over the hand limit. ';
      checkExhausted(s); if (s.step !== 'over') passTurn(s);
      return { ok: true };
    }
    if (s.step === 'play') {
      if (a.type === 'deploy') {
        const ids = a.cards || [a.card], cs = s.castles[a.castle];          // one card, or several onto the same castle at once
        if (!ids.length || new Set(ids).size !== ids.length || !ids.every(id => s.hands[p].some(c => c.id === id))) return bad('no such card');
        if (!cs || cs.owner !== p) return bad('place cards on your own castles');
        if (supplied(s, p).indexOf(a.castle) < 0) return bad('that castle is cut off: you can only deploy at a castle in supply');
        const k = M.castleHex[a.castle];
        ids.forEach(id => {
          const i = s.hands[p].findIndex(c => c.id === id), c = s.hands[p].splice(i, 1)[0]; c.dep = s.turns;
          const u = s.units.find(x => x.owner === p && x.at === k && x.cards.length < R.unitMax && !x.cards.some(y => y.type === c.type));
          if (u) u.cards.push(c); else s.units.push({ id: s.uid++, owner: p, at: k, cards: [c], acted: false });
        });
        return { ok: true };
      }
      if (a.type === 'move') {
        const u = s.units.find(x => x.id === a.unit);
        if (!u || u.owner !== p) return bad('no such unit');
        if (u.acted) return bad('that unit has already acted');
        if (u.shack) return bad('a Spy Shack never moves');
        if (reachable(s, u).indexOf(a.to) < 0 && tunnelTo(s, u).indexOf(a.to) < 0 && flyTo(s, u).indexOf(a.to) < 0) return bad('too far, and not in a tunnel chain');
        u.at = a.to; u.acted = true;
        return { ok: true };
      }
      if (a.type === 'discard') return bad('not now');
      if (a.type === 'power') return usePower(s, p, a);
      if (a.type === 'endMove') {
        battlePhase(s);          // cards you did not place stay in your hand for later turns
        return { ok: true };
      }
      return bad('unknown action');
    }
    if (s.step === 'battle') {
      const b = s.battle;
      if (a.type === 'ability' && b.stage === 'start') {
        const av = startAbilities(s, p).find(x => x.ability === a.ability && (x.card == null || x.card === a.card));
        if (!av) return bad('that ability cannot be used now');
        const spec = D.abilities[a.ability], o = other(p), ab = a.ability, card = av.card ? b.side[p].hand.find(c => c.id === av.card) : null, foe = b.side[o].hand;
        if (ab === 'blindsided') {
          const u = s.units.find(x => x.id === a.unit && x.owner === p && x.cards.some(c => c.type === 'leader'));
          if (!u) return bad('choose a unit holding that card');
          const i = u.cards.findIndex(c => c.type === 'leader'), c = u.cards.splice(i, 1)[0];
          if (!u.cards.length) s.units.splice(s.units.indexOf(u), 1);
          b.side[p].hand.push(c); note(s, sideName(p) + ' reveals ' + cardName(s, c) + ' (' + spec.name + ').');
        } else if (ab === 'outwit' || ab === 'outsmart') {
          b.outwit = { by: p, on: o, spent: false }; note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + '): their next card is played face down.');
        } else if (ab === 'allegiances') {
          const took = foe.splice(Math.floor(rnd(s) * foe.length), 1)[0];
          if (b.side[p].hand.some(c => c.type === took.type)) { s.fallen[took.owner].push(took); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' and steals a ' + CT[took.type].name + ', a duplicate: it is lost.'); }
          else { b.side[p].hand.push(took); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' and steals a ' + CT[took.type].name + '.'); }
          if (!foe.length) { const sd = b.side[o]; if (sd.aside.length) { sd.hand = sd.aside; sd.aside = []; } }
        } else if (ab === 'foresight') { ask(s, p, 'foresight', 'pick', { title: 'Peek at which card?', options: hiddenOpts(foe), cancel: true }); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + ').'); return { ok: true }; }
        else if (ab === 'whisper') { ask(s, p, 'whisper', 'pick', { title: 'Send which card to their survivors?', options: hiddenOpts(foe), cancel: true }); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + ').'); return { ok: true }; }
        else if (ab === 'guardian') { ask(s, p, 'guardian', 'pick', { title: 'Which card does Jon attack?', options: hiddenOpts(foe), data: { jon: card.id }, cancel: true }); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + ').'); return { ok: true }; }
        else if (ab === 'network') { ask(s, p, 'network', 'role', { title: 'Do they hold a…', options: D.cards.map(t => ({ id: t.id, label: t.name })), data: { n: 0 }, cancel: true }); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + ').'); return { ok: true }; }
        b.used[p][ab] = true; armyCheck(s);
        return { ok: true };
      }
      if (a.type === 'ready') {
        if (b.stage !== 'start') return bad('not now');
        b.ready[p] = true; skipStart(s); return { ok: true };
      }
      if (a.type === 'guess') {
        if (b.stage !== 'guess') return bad('not now');
        if (!CT[a.role]) return bad('no such role');
        const ow = b.outwit, card = b.played[ow.on]; ow.spent = true;
        if (card.type === a.role) {
          s.fallen[card.owner].push(card); b.played[ow.on] = null; note(s, sideName(p) + ' guessed ' + CT[a.role].name + ': right! That card is defeated and ' + sideName(ow.on) + ' plays another.');
          b.stage = b.guessFrom;
          const sd = b.side[ow.on]; if (!sd.hand.length) { sd.hand = sd.aside; sd.aside = []; if (!sd.hand.length) finishBattle(s, ow.by); }
        } else { note(s, sideName(p) + ' guessed ' + CT[a.role].name + ': wrong. The card stays down until both have played.'); b.blind = true; if (b.played[0] && b.played[1]) afterBoth(s); else b.stage = b.guessFrom === 'first' ? 'second' : 'first'; }
        return { ok: true };
      }
      if (a.type === 'swap') {
        if (b.stage !== 'swap') return bad('not now');
        if (b.swapKind === 'arya') {
          if (a.card) { const i = b.side[p].hand.findIndex(c => c.id === a.card && hasAb(s, c, 'arya')); if (i < 0) return bad('no such card'); const old = b.played[p], arya = b.side[p].hand.splice(i, 1)[0]; b.played[p] = arya; b.side[p].hand.push(old); note(s, sideName(p) + ' swaps in ' + cardName(s, arya) + ' (Unstoppable Assassin).'); }
        } else if (a.card) {
          const i = b.side[p].hand.findIndex(c => c.id === a.card); if (i < 0) return bad('no such card');
          const sandra = b.played[p], card = b.side[p].hand.splice(i, 1)[0];
          b.side[p].hand.push(sandra); b.played[p] = card; note(s, sideName(p) + ' swaps ' + cardName(s, sandra) + ' (Anyone But Me) for another card.');
        } else note(s, sideName(p) + ' keeps ' + cardName(s, b.played[p]) + '.');
        nextSwap(s); return { ok: true };
      }
      if (a.type === 'play') {
        if (b.stage !== 'first' && b.stage !== 'second') return bad('not now');
        const hand = b.side[p].hand, i = hand.findIndex(c => c.id === a.card);
        if (i < 0) return bad('no such card');
        if (hand[i].stun && hand.some(c => !c.stun && c !== hand[i])) return bad('that card is stunned');
        if (a.idol) {
          if (!idolOK(s, p)) return bad('no idol to play now');
          if (a.idol !== 'idol' && a.idol !== 'noidol') return bad('idol or no idol');
          if (a.idol === 'idol' && b.idolSpent[p]) return bad('the Idol was already used in this battle');
        }
        if (a.power && !playFlags(s, p).some(x => x.ability === a.power && x.card === a.card)) return bad('that power cannot be used with this card');
        const card = hand.splice(i, 1)[0], ab = abOf(s, card); b.played[p] = card; card.stun = false;
        if (a.idol) { b.idolPlayed[p] = a.idol; if (a.idol === 'idol') b.idolSpent[p] = true; note(s, sideName(p) + ' puts an idol card face down.'); }
        if (a.power === 'hyper') { b.used[p].hyper = true; b.hyperDebt[p] = true; b.mod[card.id] = (b.mod[card.id] || 0) + 2; note(s, sideName(p) + ': Hyper Beam!'); }
        else if (ab === 'hyper' && b.hyperDebt[p]) { b.hyperDebt[p] = false; b.mod[card.id] = (b.mod[card.id] || 0) - 2; note(s, sideName(p) + ': Hyper Beam wears off (-2)'); }
        if (a.power === 'mega') { b.used[p].mega = true; b.mod[card.id] = (b.mod[card.id] || 0) + 4; note(s, sideName(p) + ': Mega Evolve!'); }
        if (a.power === 'rest') { b.used[p].rest = true; b.restPlayed[p] = true; note(s, sideName(p) + ': Rest.'); }
        if (ab === 'friendly2' && b.lastType[p] === 'ranger') { b.mod[card.id] = (b.mod[card.id] || 0) + 1; note(s, 'Friendly Competition: +1'); }
        if (ab === 'friendly3' && b.lastType[p] === 'warrior') { b.mod[card.id] = (b.mod[card.id] || 0) + 1.5; note(s, 'Friendly Competition: +1.5'); }
        if (ab === 'horde') { draw(s, p, 1); note(s, 'There are too many! ' + sideName(p) + ' draws a card.'); }
        if (b.outwit && !b.outwit.spent && p === b.outwit.on) { b.guessFrom = b.stage; b.stage = 'guess'; return { ok: true }; }
        if (b.played[0] && b.played[1]) afterBoth(s); else b.stage = b.stage === 'first' ? 'second' : 'first';
        return { ok: true };
      }
      if (a.type === 'retreat') {
        const spots = retreatSpots(s, p); if (spots.indexOf(a.to) < 0) return bad('you cannot retreat there');
        const o = other(p), card = b.side[p].hand.pop();
        if (b.played[o]) { b.side[o].aside.push(b.played[o]); b.played[o] = null; }          // the card they already put forward survives
        s.units.push({ id: s.uid++, owner: p, at: a.to, cards: [card], acted: true }); mergeAll(s);
        b.retreated = { p, to: a.to };
        s.notice += sideName(p) + ' retreated 1 card to ' + (M.hexCastle[a.to] ? castleName(M.hexCastle[a.to]) : 'a space nearby') + '. ';
        finishBattle(s, o);
        return { ok: true };
      }
      if (a.type === 'continue') {
        if (b.stage !== 'result') return bad('not now');
        b.first = other(b.first); nextRound(s);
        return { ok: true };
      }
    }
    return bad('unknown action');
  }

  // what player p may see: own cards, counts for everything else, the flag only where it is theirs or has been found
  function viewFor(s, p) {
    use(s);
    const o = other(p), copy = c => ({ id: c.id, type: c.type, owner: c.owner, flip: c.flip, stun: c.stun, copy: c.copy, copyRole: c.copyRole });
    const v = { me: p, opp: o, dragons: s.dragons.map(l => l.length), frodo: s.frodo.slice(), powers: powersFor(s, p), prompt: s.prompt ? (s.prompt.p === p ? { kind: s.prompt.kind, title: s.prompt.title, ab: s.prompt.ab, step: s.prompt.step, cancel: s.prompt.cancel, min: s.prompt.min, max: s.prompt.max, hexes: s.prompt.hexes, options: s.prompt.options.map(x => ({ id: x.id, label: x.label, hidden: !!x.hidden, card: x.card ? copy(x.card) : null, unit: x.unit, hex: x.hex })), cards: (s.prompt.cards || []).map(copy) } : { waiting: true, who: s.prompt.p }) : null, fac: (s.fac || ['basic', 'basic']).slice(), step: s.step, cur: s.cur, first: s.first, winner: s.winner, notice: s.notice, turns: s.turns, actor: actor(s),
      hand: s.hands[p].map(copy), oppHand: s.hands[o].length, deck: [s.decks[0].length, s.decks[1].length], fallen: [s.fallen[0].map(copy), s.fallen[1].map(copy)], map: s.map, supply: supplied(s, p),
      canUndo: s.step === 'play' && s.cur === p && (s.undo || []).length > 0, castles: {}, units: s.units.map(u => ({ id: u.id, owner: u.owner, at: u.at, acted: u.acted, shack: !!u.shack, n: u.cards.length, cards: u.owner === p ? u.cards.map(copy) : null })), battle: null, reveals: s.reveals.map(r => ({ n: r.n, castle: r.castle, by: r.by, flag: r.flag })) };
    Object.keys(s.castles).forEach(id => { const c = s.castles[id]; v.castles[id] = { owner: c.owner, mine: c.flagOf === p, flag: c.revealed ? c.flagOf != null : c.flagOf === p, revealed: c.revealed }; });
    if (s.battle) {
      const b = s.battle, hideFrom = (b.blind || b.stage === 'guess') && b.outwit ? b.outwit.by : null;          // Outwit / Outsmart: the card played face down stays down for the guesser
      const visible = x => !!b.played[x] && (x === p || b.stage === 'result' || (b.stage === 'swap' && p === b.swapBy) || (!(p === hideFrom && b.outwit && x === b.outwit.on) && (x === b.first ? b.stage !== 'first' : b.stage === 'first')));
      const abil = [];
      if (b.stage === 'start' && actor(s) === p) startAbilities(s, p).forEach(x => abil.push({ ability: x.ability, name: D.abilities[x.ability].name, short: D.abilities[x.ability].short, card: x.card, units: x.units || null }));
      v.battle = { hex: b.hex, att: b.att, def: b.def, stage: b.stage, first: b.first, result: b.result, rounds: b.rounds, dies: b.stage === 'result' ? b.dies.slice() : null, saved: b.stage === 'result' ? b.saved.slice() : null,
        played: { mine: b.played[p] ? copy(b.played[p]) : null, theirs: b.played[o] && visible(o) ? copy(b.played[o]) : null, theirsHidden: !!b.played[o] && !visible(o) },
        idol: { mine: b.idolPlayed[p], theirs: b.stage === 'result' ? b.idolPlayed[o] : (b.idolPlayed[o] ? 'down' : null), spent: b.idolSpent[p], ok: idolOK(s, p) && actor(s) === p },
        retreat: retreatSpots(s, p), swapOK: b.stage === 'swap' && b.swapBy === p, swapKind: b.swapKind, flags: actor(s) === p && (b.stage === 'first' || b.stage === 'second') ? playFlags(s, p) : [], known: b.side[o].hand.filter(c => b.known[p].indexOf(c.id) >= 0).map(copy), fx: b.stage === 'result' ? b.fx : null, back: b.stage === 'result' ? b.back : null, keep: b.keep.map(c => !!c), blind: b.blind, ready: b.ready.slice(), abil, notes: b.notes.slice(-8), counts: b.side.map((d, i) => d.hand.length + d.aside.length + (b.played[i] && b.stage !== 'result' ? 1 : 0)),
        mod: Object.assign({}, b.mod), lastType: b.lastType.slice(), used: b.used.map(u => Object.assign({}, u)), hyperDebt: b.hyperDebt.slice(),
        mine: { hand: b.side[p].hand.map(copy), aside: b.side[p].aside.map(copy) }, oppReady: b.side[o].hand.length, oppAside: b.side[o].aside.length };
    }
    v.outcomes = s.outcomes.map(x => Object.assign({}, x));
    return v;
  }

  const serialize = s => JSON.stringify(s);
  const restore = t => JSON.parse(t);

  return { powersFor, startAbilities, idolOK, swapOK, flyTo, abOf,  CT, FAC, ROLES, missingRoles, isComplete, offered, powerOf, nameOf, hk, parse, onBoard, dist, duel, createGame, actor, safe, reachable, tunnelTo, chainOf, supplied, retreatSpots, use, MAPS, get map() { return M; }, get allHexes() { return M.allHexes; }, get castleHex() { return M.castleHex; }, get hexCastle() { return M.hexCastle; }, apply, viewFor, serialize, restore, castleName, sideName, playFlags, think: applyRaw };
})();
