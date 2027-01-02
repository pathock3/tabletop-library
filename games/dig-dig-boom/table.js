/* =====================================================================
   Dig Dig BOOM! on the engine's table (engine/scene.js; how to: spec/table-layouts.md): which parts stand where. The main menu with the
   drill digging beside the title, New game, More (the cards, your best game, Practice), the tally after a bank with the Escape Bonus die and
   the thermometer, the Booster Pack torn open, the cards to keep and the Starter Kit (tap or drag), the Dig (Drill, cards in play, the Mine,
   the card you dug, the die, the Bank), the little Leaderboard and the big one that plays each round back, the end with a tab for each round,
   and two players across from each other. art.js draws, show.js tells the Leaderboard, theme.js is sizes and colours, game.js the rules.
   A seat is drawn from what its player's run says (view.old, read back into the rules' own objects) and from its own values (t.v.s[seat]).
   ===================================================================== */
const DigDigBoomTable = (() => {
  'use strict';
  const D = DDB, R = D.rules, RN = D.run, A = DigDigBoomArt, W = DigDigBoomShow, { box, pic, ic, words, card, sized, back } = A, { mons } = W;
  const btn = (look, kids, more) => Object.assign({ is: 'button', look, kids }, more), inl = (look, kids, more) => box('in ' + look, kids, more), b = (kids, look = '') => box('b ' + look, kids), small = kids => box('sm', kids);
  const px = n => n + 'px', round = Math.round, clamp = (v, a, z) => Math.max(a, Math.min(z, v)), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const fill = (text, from, more) => String(text).replace(/\[\[([\w.]+)\]\]/g, (_, k) => k.split('.').reduce((o, x) => (o || {})[x], from)).replace(/\{(\w+)\}/g, (m, k) => (more && more[k] !== undefined ? more[k] : m));
  const d10 = (n, look = '', more) => Object.assign({ is: 'die', solid: true, sides: 10, value: n === '' ? null : n, colour: '#fffaf0', ink: '#1d1712', look: 'd10 ' + look }, more);
  // a die that has just been rolled: it is thrown the first time it is drawn with this id (engine/scene-dice.js)
  const rolls = (key, id, n) => d10(n, '', { key, rolls: { id } });

  // ---------------- a seat: whose run it is, how much room it has ----------------
  const blank = () => ({ fx: null, is: null, board: false, anim: null, held: null, tally: null, tipQ: [] });
  const vars = () => ({ s: [blank(), blank()], at: null, play: null, menu: false, ask: false, roll: null, sure: null });
  const read = new WeakMap();          // (a view's game, read back into the rules' objects once)
  function gameOf(view) { const old = view && view.old; if (!old) return null; if (!read.has(old)) read.set(old, old.mode === 'duel' ? Duel.load(A.ALL, old.m) : Match.load(A.ALL, old.m)); return read.get(old); }
  const isDuel = view => !!(view && view.old && view.old.mode === 'duel');
  const idOf = (view, i) => (isDuel(view) ? Duel.IDS[i] : Match.HUMAN);
  // the seats shown on this device: both, across from each other, or the one that is yours
  function here(t) { if (t.front) return [0]; if (!isDuel(t.view)) return [0]; const mine = (t.mine || []).filter(i => i === 0 || i === 1); return mine.length >= 2 ? [0, 1] : [mine.length ? mine[0] : t.viewer === 1 ? 1 : 0]; }
  const aside = t => t.W > t.H;          // (a sideways iPad: two seats side by side, each turned to its own short end)
  const digOf = st => (st ? st.seed : null), fightOf = st => (st && st.fight ? st.seed + ':' + st.digs : null);
  function seat(t, i) {
    const S = t.v.s[i], x = { t, i, S, front: !!t.front, key: k => k + ':' + i };
    if (t.front) { x.play = t.v.play; x.st = x.play && x.play.st; x.run = null; x.m = null; if (t.v.best) { x.m = t.v.best; x.run = Match.human(x.m); x.st = x.run.dig; } }
    else { x.m = gameOf(t.view); x.duel = isDuel(t.view); x.both = x.duel && here(t).length > 1; x.id = idOf(t.view, i); x.run = x.m.runs[x.id]; x.old = t.view.old.x || {}; x.st = S.held || x.run.dig; }
    const room = x.both ? t.measure('room' + i) || { w: t.W, h: t.H / 2 - 30 } : { w: t.W, h: t.H }, turned = x.both && aside(t);
    x.w = turned ? room.h : room.w; x.h = turned ? room.w : room.h;
    x.K = Math.min(1, x.h / D.screen.designHeight); x.vw = x.w / x.K; x.vh = x.h / x.K;          // (a short screen gets the layout of a taller one, drawn smaller)
    x.panel = t.front ? t.v.at : S.board ? 'board' : S.held || x.run.phase === 'dig' ? 'dig' : x.run.phase === 'done' ? 'done' : 'prep';
    return x;
  }
  const at = (x, key) => { const q = x.t.measure(x.key(key), x.key('seat')); return q && { x: q.x - q.w / 2, y: q.y - q.h / 2, w: q.w, h: q.h }; };          // (a part's top left corner and size, in its seat)

  // ---------------- what is new: each flourish plays once, on the thing that just happened ----------------
  const rollOf = st => (st.fight && st.fight.phase === 'after' ? `${st.digs}:${st.fight.rolls}:${st.fight.die}` : null);
  const dieId = (x, st) => x.key('roll' + digOf(st) + ':' + rollOf(st)), isFresh = ({ S }, st) => !!rollOf(st) && !!S.fx && S.fx.dig === digOf(st) && S.fx.roll !== rollOf(st), inAir = (x, st) => isFresh(x, st) && !x.t.still() && !x.t.rolled(dieId(x, st));          // (the die is still rolling)
  // a card that may be lost for a bonus (Giant Slayer): the throw that says whether it stays, and whether that die still rolls
  const riskOf = st => (st.fight && st.fight.risk ? `${st.digs}:${st.fight.riskN}:${st.fight.risk.die}` : null), riskId = (x, st) => x.key('risk' + digOf(st) + ':' + riskOf(st));
  const riskFresh = ({ S }, st) => !!riskOf(st) && !!S.fx && S.fx.dig === digOf(st) && S.fx.risk !== riskOf(st), riskAir = (x, st) => riskFresh(x, st) && !x.t.still() && !x.t.rolled(riskId(x, st));
  const firedOf = st => (st.fight ? st.fight.fired.filter(e => e.tapped).map(e => e.card.uid + ':' + st.monstersDug) : []);
  const heldOf = st => (st.last && !st.over && !st.fight && (st.last.type === 'Power' || st.last.type === 'Ongoing' || st.last.type === 'Consumable') ? st.last : null);          // (still lying where it was dug: it moves up when you dig the next card)
  const rowOf = st => { const h = heldOf(st); return [...st.line.map(e => e.card), ...st.ongoing, ...st.cons].filter(c => c !== h).map(c => c.uid); };
  const seen = st => (st ? { dig: digOf(st), last: st.last ? st.last.uid : null, mon: st.fight ? st.fight.monster.uid : null, dug: st.fight ? st.fight.monster : st.last || null, roll: rollOf(st), risk: riskOf(st), gems: st.geodeGems + st.monsterGems, over: !!st.over, row: rowOf(st), fired: firedOf(st) } : null);
  const sign = (view, id) => JSON.stringify(view.old.m.runs[id], (k, v) => (k === 'board' ? undefined : v));          // (an opponent's step moves the Board, not your own run)
  // the game went on: what a seat was in the middle of, what is new on its screen, and where a round that ended goes next
  function follow(t, before) {
    if (t.front || !t.view || !t.view.old) return;
    const m = gameOf(t.view), was = before && before.old && before.old.m.seed === t.view.old.m.seed && before.old.mode === t.view.old.mode ? gameOf(before) : null;
    for (const i of here(t)) {
      const S = t.v.s[i], id = idOf(t.view, i), now = m.runs[id], old = was && was.runs[id];
      if (!old) { const n = t.v.s[i] = blank(); n.is = null; continue; }          // (picked up: at the step its run is at)
      if (S.fast && !t.view.old.x.ff && before.old.x.ff && now.round === now.rounds && now.dig && !now.dig.over && now.dig.board && !now.dig.board.lead) { const l = leader(now, now.dig); if (l) S.ffNote = l; }          // (an opponent took the lead from you: Fast forward stopped)
      S.fast = !!t.view.old.x.ff;
      if (sign(before, id) === sign(t.view, id)) continue;
      S.confirm = null; S.pick = null; S.fx = seen(old.dig); S.is = null; S.go = null;
      if (old.phase === 'prep' && now.phase === 'prep') { if (old.prep.step !== now.prep.step) S.is = now.prep.step; continue; }
      if (now.phase === 'dig') { if (old.phase !== 'dig') { t.v.s[i] = Object.assign(blank(), { fx: seen(now.dig), say: S.say, help: S.help }); } continue; }
      if (old.phase !== 'dig') continue;
      // the round is over: a look at the Leaderboard; two players first see the Escape Bonus rolled between them
      S.lbFull = S.pile = false; S.tally = { round: now.round, stage: isDuel(t.view) ? 6 : 0 };
      if (isDuel(t.view) && m.escape !== null && m.escape !== undefined) { S.held = old.dig; t.v.roll = { n: m.escape, key: now.round }; } else showBoard(S, now);
    }
  }
  // whoever got to the most Monsters a Dig can have, in the Dig just ended: nobody should, so everybody is told, with the cards (not while the Leaderboard still plays it back)
  const busted = x => (x.panel === 'board' ? [] : (x.m ? x.m.board.players.map(p => x.m.runs[p.id] && { id: p.id, name: p.id === x.run.me ? 'You' : p.name, st: x.m.runs[p.id].dig, own: x.m.runs[p.id].owned }) : [{ id: 'me', name: 'You', st: x.st, own: x.st ? x.st.kit : [] }])
    .filter(q => q && q.st && q.st.over && q.st.over.capped && !(x.S.bustSeen || []).includes(q.id + ':' + q.st.seed)));
  const lastRound = run => (run.phase === 'done' ? run.round : run.round - 1);
  function showBoard(S, run) { S.held = null; S.board = true; S.anim = { round: lastRound(run), k: 0, first: true }; }
  const animOf = (x, a) => a && W.round(x.run, a.round, a.k, a.hist);

  // ---------------- what is told: tips, notes that wait for you ----------------
  const seenTips = t => t.keep('ddb.tips.seen', null) || {}, firstEver = t => t.keep('ddb.played', null) === null, teaches = t => { const v = t.keep('ddb.teach', null); return v === null ? firstEver(t) : +v === 1; };
  const wants = x => !x.duel && !x.t.v.best && teaches(x.t);
  const finalUnread = x => !!(x.run && x.panel === 'dig' && !x.S.held && x.st && x.run.round === x.run.rounds && x.st.digs === 0 && !x.st.over && x.S.finalSeen !== digOf(x.st));
  const peekOpen = x => !!(x.panel === 'dig' && x.st && x.st.peek && x.S.peekSeen !== x.st.peek.n);
  const deaf = x => x.S.zoom || x.S.help || x.S.menu;
  function tell(x) {
    const { S, st, run, t } = x;
    // the next card could put you out: said once in the whole Dig
    if (x.panel === 'dig' && st && !st.over && !st.fight && !st.pending && !S.help && !S.zoom && !finalUnread(x) && Dig.can(st).dig && Dig.maxNextDamage(st) >= st.heart && S.danger !== digOf(st)) { S.danger = digOf(st); if (wants(x) && !seenTips(t).danger) S.tipQ.push('danger'); else S.dangerNote = true; }
    if (!wants(x)) { if (!S.tip) S.tipQ = []; return; } if (S.tip || S.dangerNote || S.ffNote || deaf(x)) return;
    const pr = run && run.prep, had = seenTips(t), want = [], add = id => { if (!had[id] && !want.includes(id) && !S.tipQ.includes(id)) want.push(id); };
    if (x.panel === 'prep' && pr) {
      if (pr.first && pr.step === 'pack') add('welcome');
      if ((pr.step === 'pack' || pr.step === 'keep') && prepNow(x).step === pr.step && pr.banked && !pr.first && run.round > 1) add('packgems');
      if (pr.step === 'keep') { if (pr.first) add('pack'); const ty = new Set(pr.offer.map(kindOf)); for (const k of ['imm', 'pow', 'ong', 'one']) if (ty.has(k)) add(k + '-pack'); }
      if (pr.step === 'kit' && kitNext(x)) add('kit');
      if (pr.step === 'kit' && run.round > 1 && (R.kitSizes[run.round - 1] || 0) > (R.kitSizes[run.round - 2] || 0)) add('kitgrew');
    }
    if (x.panel === 'dig' && st) {
      const l = st.last; if (!st.over && !st.fight && !st.pending && !l) add('dig');
      if (l && !st.over && kindOf(l) && !idle(st, l)) add(kindOf(l) + '-dug'); if (st.cons && st.cons.length) add('one-dug');
      if (st.fight && !st.over) { add('monster'); if (st.grit > 0) add('grit'); if (st.reroll > 0) add('extra'); if (st.fight.phase === 'after' && Dig.eligible(st).length) add('lit'); }
      if (st.over) add(st.over.kind === 'bank' ? 'bank' : 'boom');
    }
    if (x.panel === 'board') add('board');
    S.tipQ.push(...want); nextTip(x);
  }
  function nextTip(x) { const id = x.S.tip = x.S.tipQ.shift() || null; if (id) x.t.save('ddb.tips.seen', Object.assign({}, seenTips(x.t), { [id]: 1 })); }
  const kitNext = x => x.run.owned.find(c => !c.cantStart && !x.run.prep.kitPick.includes(c.uid));          // a card you could still put in your Starter Kit
  const kindOf = c => (c.type === 'Immediate' ? 'imm' : c.type === 'Power' ? 'pow' : c.type === 'Ongoing' ? 'ong' : c.type === 'Consumable' ? 'one' : '');
  // a tip about a kind of card points at one of that kind instead of covering the screen
  function pointsAt(x, id) {
    const st = x.st, pr = x.run && x.run.prep, m = /^(imm|pow|ong|one)-(pack|dug)$/.exec(id);
    if (m && m[2] === 'pack' && pr) { const c = pr.offer.find(c => kindOf(c) === m[1]); return c ? 'offer' + c.uid : null; }
    if (m && m[2] === 'dug') { if (m[1] === 'one' && !(st && st.last && kindOf(st.last) === 'one') && st && st.cons.length) return 'c' + st.cons[0].uid; return 'slot'; }
    if (id === 'dig') return 'deck'; if (id === 'kit' && pr) { const c = kitNext(x); return c ? 'offer' + c.uid : null; } if (id === 'pack' && pr) return pr.offer[0] ? 'offer' + pr.offer[0].uid : null; if (id === 'monster') return 'slot'; return null;
  }
  const glows = (x, key) => (x.S.tip && pointsAt(x, x.S.tip) === key ? ' tipglow' : '');
  // who leads the final round and with what
  function leader(run, st) { const l = st && st.board && st.board.leader; if (!l || !run) return null; const me = l.pid === run.me, p = run.board.players.find(p => p.id === l.pid); return { me, name: me ? 'You' : p ? p.name : '?', is: me ? 'are' : 'is', n: l.n }; }

  // ---------------- what a tap does ----------------
  const tap = (x, name, d) => ({ run: t => act(t, x.i, name, d || {}) });
  const UNDOABLE = ['dig', 'roll', 'face', 'triggerall', 'card', 'usecons', 'usedefeat', 'pickgo', 'dugchoose', 'usemod', 'reroll', 'gritspend'];
  // one step of the game: a move of the engine's, or (Practice, which stays on this device) straight on the Dig there
  function step(x, move, args, own) { if (x.play) { own(); return true; } const r = x.t.play({ move, args }, x.both ? x.i : undefined); return !!(r && r.ok); }
  function findCard(x, uid) {
    const same = c => c && String(c.uid) === String(uid), run = x.run, st = x.st, pr = run && run.prep, own = run && run.owned.find(same); if (own) return own;
    const o = pr && [...(pr.offer || []), ...(pr.extra || [])].find(same); if (o) return o;
    return st ? [...st.line.map(e => e.card), ...st.ongoing, ...st.cons, ...st.discard, ...st.monsterPile, ...st.mine, st.last, st.fight && st.fight.monster, ...st.kit].find(same) || null : null;
  }
  function act(t, i, name, d) {
    const x = seat(t, i), { S, st } = x, f = st && st.fight, P = x.play, log = st ? st.log.length : 0;
    const snap = P && t.v.at === 'dig' && st && !st.over && UNDOABLE.includes(name) ? JSON.parse(JSON.stringify(Dig.save(st))) : null, fxWas = P && seen(st);
    if (name !== 'face' && S.confirm && S.confirm.face) S.confirm = null; if (name !== 'dig' && name !== 'bank' && S.confirm && S.confirm.skip) S.confirm = null;
    if (ACT[name]) ACT[name](x, d, t);
    if (P && t.v.play) afterPlay(t, snap, log, fxWas);
  }
  const dig = (x, args, own) => step(x, 'dig', args, own), prep = (x, args) => step(x, 'prep', args);
  // a defeated Monster with cards that react to it, not yet used: a second tap goes on without them
  const skips = x => { const st = x.st, f = st.fight; if (!f || !f.defeat || !Dig.defeatReady(st).length || (x.S.confirm && x.S.confirm.skip === fightOf(st))) return false; x.S.confirm = { skip: fightOf(st) }; return true; };
  const ACT = {
    zoom: (x, d) => { x.S.zoom = findCard(x, d.uid); x.S.gloss = null; }, unzoom: x => { x.S.zoom = null; x.S.gloss = null; }, gloss: (x, d) => { x.S.gloss = x.S.gloss === d.k ? null : d.k; },
    menu: x => { x.S.menu = true; }, shut: x => { x.S.menu = false; }, help: x => { x.S.help = true; x.S.menu = false; }, nohelp: x => { x.S.help = false; },
    danger: x => { x.S.dangerNote = false; }, peek: x => { x.S.peekSeen = x.st.peek.n; }, tip: x => nextTip(x), ff: x => { x.S.ffNote = null; }, bust: x => { x.S.bustSeen = (x.S.bustSeen || []).concat(busted(x).map(q => q.id + ':' + q.st.seed)); }, empty: x => { x.S.emptySeen = digOf(x.st); }, pile: x => { x.S.pile = !x.S.pile; },
    owned: x => { x.S.owned = true; }, notowned: x => { x.S.owned = false; }, lbopen: x => { if (x.panel === 'dig') x.S.lbFull = true; }, lbclose: x => { x.S.lbFull = false; }, lbhelp: x => { x.S.lbHelp = true; }, nolbhelp: x => { x.S.lbHelp = false; },
    term: (x, d) => { x.S.say = term(x, d.k, d.i); x.S.asked = d.k === 'pack' ? 'pack' + d.i : null; }, lbtip: (x, d) => { x.S.say = W.explain(x.run, x.m, shownAnim(x), d.what, d.pid); }, unsay: x => { x.S.say = null; x.S.asked = null; },
    finalhow: x => { x.S.finalHow = !howOpen(x); }, finalok: x => { x.S.finalSeen = digOf(x.st); x.S.finalHow = undefined; dig(x, { t: 'finalok' }); },
    undo: (x, d, t) => { if (x.play) undoPlay(t); else step(x, 'undo', { seat: x.i }); x.S.menu = false; x.S.zoom = null; },
    // the tally, the pack, the cards to keep, the Starter Kit
    info: (x, d) => { x.S.info = x.S.info === d.k ? null : d.k; }, skip: x => { const q = x.S.tally; if (q && !q.fast) q.fast = true; else if (q) q.stage = q.stage >= 4 ? 6 : 4; },          // (the sums go faster first; another tap skips them)
   
    openpack: x => { const q = at(x, 'pack'); if (x.S.opening) return; x.S.opening = true; const from = q && prepNow(x).banked ? { x: q.x + q.w / 2, y: q.y + q.h / 2 } : null; prep(x, { t: 'open' }); x.t.v.s[x.i].opening = false; x.t.v.s[x.i].packFrom = from; },
    pick: (x, d) => prep(x, { t: 'pick', uid: d.uid }), kit: (x, d) => prep(x, { t: 'kit', uid: d.uid }), reveal: x => { x.S.from = null; prep(x, { t: 'reveal' }); },
    keep: x => { const from = {}; for (const c of x.run.prep.offer) from[c.uid] = at(x, 'offer' + c.uid); x.S.from = from; prep(x, { t: 'keep' }); },          // (where each card is, so the others fly away from there)
    start: x => prep(x, { t: 'start' }),
    // the Leaderboard played back, and the end
    next: x => dig(x, { t: 'next' }), hurry: x => dig(x, { t: 'ff' }), hold: x => dig(x, { t: 'hold' }, () => Dig.hold(x.st)),
    boardskip: x => { x.S.anim = Object.assign({}, x.S.anim, { k: 1e6, fast: false }); }, boardfast: x => { x.S.anim = Object.assign({}, x.S.anim, { fast: true, first: false, linger: false }); }, boardgo: x => { x.S.board = false; x.S.anim = null; },
    tab: (x, d) => { x.S.anim = null; x.S.tab = d.k; }, again: x => { x.S.anim = { round: x.S.tab, k: 0, hist: true, first: true }; },
    // the Dig
    dig: x => { if (skips(x)) return; dig(x, { t: 'dig' }, () => { if (x.st.fight && x.st.fight.defeat) Dig.face(x.st); Dig.dig(x.st); }); },
    bank: x => { if (skips(x)) return; dig(x, { t: 'bank' }, () => { if (x.st.fight && x.st.fight.defeat) Dig.face(x.st); Dig.bank(x.st); }); },
    roll: x => dig(x, { t: 'roll' }, () => Dig.roll(x.st)), triggerall: x => dig(x, { t: 'all' }, () => Dig.triggerAll(x.st)),
    reroll: x => { if (x.st.fight && x.st.fight.phase === 'after' && Dig.can(x.st).reroll) dig(x, { t: 'reroll' }, () => Dig.reroll(x.st)); else x.S.say = term(x, 'extraroll'); },
    face: x => { const st = x.st, dmg = Dig.previewDamage(st), c = Dig.can(st), lethal = dmg > 0 && dmg >= st.heart; if ((Dig.eligible(st).length || Dig.mayUse(st).length || (lethal && (c.reroll || c.gritAfter || Dig.usable(st).length))) && !x.S.confirm) { x.S.confirm = { face: true }; return; } x.S.confirm = null; dig(x, { t: 'face' }, () => Dig.face(st)); },
    gritplus: x => { const f = x.st.fight; if (!f || f.phase !== 'before') return; const n = f.plan >= Dig.gritLeft(x.st, f) ? 0 : f.plan + 1; dig(x, { t: 'gset', n }, () => Dig.planGrit(x.st, n)); }, gritminus: x => { const f = x.st.fight; if (f && f.phase === 'before') dig(x, { t: 'gminus' }, () => Dig.planGrit(x.st, f.plan - 1)); },
    gritspend: x => { if (x.st.fight) dig(x, { t: 'gspend' }, () => Dig.spendGrit(x.st, 1)); }, heart: x => { x.S.say = term(x, 'heart'); },
    grit: x => { const st = x.st, f = st.fight; if (f && f.phase === 'before' && Dig.gritLeft(st, f) > 0) ACT.gritplus(x); else if (f && f.phase === 'after' && Dig.can(st).gritAfter) ACT.gritspend(x); else x.S.say = term(x, 'grit'); },
    card: (x, d) => { const st = x.st, c = findCard(x, d.uid), e = st.line.find(e => e.card === c), f = st.fight; if (st.pending && st.pending.kind === 'clone' && e) dig(x, { t: 'clone', uid: c.uid }, () => Dig.chooseClone(st, c)); else if (e && f && f.phase === 'after' && Dig.eligible(st).includes(e)) dig(x, { t: 'trig', uid: c.uid }, () => Dig.trigger(st, e)); else x.S.zoom = c; },
    usedefeat: (x, d) => { const c = findCard(x, d.uid); dig(x, { t: 'defeat', uid: d.uid }, () => Dig.useDefeat(x.st, c)); }, usemod: (x, d) => { const c = findCard(x, d.uid); dig(x, { t: 'mod', uid: d.uid }, () => Dig.useMod(x.st, c)); }, dugchoose: (x, d) => dig(x, { t: 'choose', v: d.v }, () => Dig.chooseDug(x.st, d.v)),
    usecons: (x, d) => {
      const st = x.st, c = findCard(x, d.uid), can = Dig.usable(st).find(u => u.card === c); if (!can) { x.S.zoom = c; return; } const ab = can.ab;
      if (ab.op === 'ductTape' || ab.op === 'generator' || (ab.op === 'luck' && st.fight && st.fight.result >= ab.min) || (ab.op === 'timeTurner' && Dig.immediates(st).length > 1) || (ab.op === 'goodFortune' && Dig.immediates(st).length > ab.a)) x.S.pick = { kind: 'cons', uid: c.uid, op: ab.op, sel: [] }; else dig(x, { t: 'cons', uid: c.uid, op: ab.op }, () => Dig.useConsumable(st, c, { op: ab.op }));
    },
    action: (x, d) => { const c = findCard(x, d.uid), a = Dig.actions(x.st).find(a => a.card === c); if (a && (a.ab.op === 'risk' || a.ab.op === 'untapAll')) dig(x, { t: 'act', uid: c.uid, pick: [] }, () => Dig.useAction(x.st, c)); else if (a) x.S.pick = { kind: 'action', uid: c.uid, op: a.ab.op, sel: [] }; else x.S.zoom = c; },
    toggle: (x, d) => { const q = x.S.pick, i = q.sel.indexOf(d.uid); if (i >= 0) q.sel.splice(i, 1); else { q.sel.push(d.uid); const a = q.op === 'untapTwo' && Dig.actions(x.st).find(a => a.card.uid === q.uid), u = q.op === 'goodFortune' && Dig.usable(x.st).find(u => u.card.uid === q.uid), most = a ? a.ab.n : u ? u.ab.a : 99; if (q.sel.length > most) q.sel.shift(); } }, nopick: x => { x.S.pick = null; },
    pickgo: (x, d) => {
      const q = x.S.pick, c = q && findCard(x, q.uid), st = x.st; x.S.pick = null; if (!c) return;
      if (q.kind === 'cons' && q.op === 'luck') dig(x, { t: 'cons', uid: c.uid, op: 'luck', die: d.v }, () => Dig.useConsumable(st, c, { op: 'luck', die: d.v }));
      else if (q.kind === 'cons' && q.op === 'goodFortune') dig(x, { t: 'cons', uid: c.uid, op: q.op, pick: q.sel }, () => Dig.useConsumable(st, c, { op: q.op, pick: q.sel }));
      else if (q.kind === 'cons') dig(x, { t: 'cons', uid: c.uid, op: q.op, pick: d.v }, () => Dig.useConsumable(st, c, { op: q.op, pick: d.v === 'grit' ? null : d.v }));
      else if (q.op === 'workbench') dig(x, { t: 'act', uid: c.uid, dir: d.v }, () => Dig.useAction(st, c, { dir: d.v })); else dig(x, { t: 'act', uid: c.uid, pick: q.sel }, () => Dig.useAction(st, c, { pick: q.sel }));
    },
  };
  // ---------------- words behind a tap ----------------
  const about = (name, text, icon, now) => [icon && [ic(icon), ' '], `**${name}**\n`, text, now !== undefined && ['\n', inl('dim', `You have **${now}** right now.`)]];
  function term(x, key, arg) {
    const g = D.glossary.find(g => g.key === key), st = x.st, now = x.panel === 'dig' && st ? { heart: st.heart, grit: st.grit, extraroll: st.reroll }[key] : undefined;
    if (g) return about(g.name, fill(g.text, R), g.icon, now);
    if (key === 'monsters') return about('Monsters', `There are always ${A.STARTERS.reduce((n, c) => n + (Engine.damageSteps(c.text) || []).length, 0)} Monster cards in your deck. They come in three sets, A, B and C. Each time you meet one from a set it hits harder: the numbers are what it deals, in order. The red one is the Monster you are facing, the dim ones you have already met.`, 'damage');
    if (key === 'geode') return about('Geode', 'A Geode is a card that gives you a gem. Dig one and the gem goes in your Bank.', 'gem');
    if (key === 'pack') { const p = RN.ladder[arg]; return about(`${p.name} Pack`, `Draw **${p.draw}** Booster cards and keep **${p.keep}** of them. You open it by banking **${p.at}** gems or more.\n${p.draw}:${p.keep} is just that: cards drawn : cards kept.`, 'gem'); }
    if (key === 'whatprep') { const p = x.run && x.run.prep && x.run.prep.pack, n = p ? p.keep : 1; return about('Your Booster Pack', `First time playing? Just pick ${['none', 'one', 'two', 'three', 'four'][n] || n} and see how the game works.`); }
    return about('BOOM!', "Your Health ran out, so that Dig earned nothing: you lose the gems you were carrying. Your best banked score (the chip on top) stays where it was, so you only lose this round's progress." + (!x.run ? '' : x.run.round < x.run.rounds ? ' Next you see the Leaderboard, then you open a Bronze Booster Pack.' : ' It was the last round: the best score wins the game.'), 'damage');
  }
  // three little pictures, one line each: the way every explanation here starts
  const three = list => box('three', list.map(([p, line], i) => box('t3', [box('n', String(i + 1)), box('pic', p), box('para', line)])));
  const vPiece = (text = '') => box('b vpiece', text || null, { style: { '--pc': '#2b86d1' } }), vCells = (n, on, mark) => box('vcells', Array.from({ length: n }, (_, i) => box('vc' + (i === on ? ' on' : ''), i === on && mark ? mark : String(i))));
  const list = (...lines) => box('ul', lines.map(l => box('li', l)));

  // ---------------- notes and pop-ups of one seat ----------------
  const note = (look, kids, o = {}) => box('mnote-back ' + (o.back || ''), box('mnote ' + look, kids, { label: o.label }), Object.assign({ key: o.key }, o.shut));
  const ok = (x, name, text = 'Got it') => btn('btn bigok', text, tap(x, name));
  function menuPart(x) {
    if (!x.S.menu) return null; const t = x.t, on = !t.front;
    return [box('gmenu-back', null, Object.assign({ key: x.key('menuback') }, tap(x, 'shut'))), box('gmenu', [btn('', 'Back to the game', Object.assign({ mid: true }, tap(x, 'shut'))), t.menu([].concat( x.panel === 'dig' && btn('', 'Undo', Object.assign({ off: !undoReady(x) }, tap(x, 'undo'))),
      on && t.menuRows(['engine'], '').map(m => Object.assign(m, { also: () => { x.S.menu = false; } })), on && btn('', 'Settings', { do: 'settings' }), btn('', 'Main menu', t.front ? { run: t => leavePlay(t) } : { do: 'home', also: () => { x.S.menu = false; } })).filter(Boolean))], { key: x.key('menu') })];
  }
  const undoReady = x => (x.play ? !!(x.play.undo && x.play.undo.dig === digOf(x.st) && !x.st.over) : !!(x.old.undo && x.old.undo[x.i]));
  function helpPart(x) {
    if (!x.S.help) return null; const all = A.ALL, geo = all.find(c => c.type === 'Treasure'), mon = A.STARTERS[0], pet = all.find(c => c.type === 'Power' && c.deck === R.startingDeck);
    const mini = (c, o = {}) => sized(card(x.t, c, 1, o), .36, 'hmini ' + (o.look || '')), arrow = box('harrow', '→'), one = (title, p, line) => box('hcard', [box('hpic', p), b(title), box('para', line)]);
    return box('panel helppanel', [box('shead', [btn('chip back', '‹ Back', tap(x, 'nohelp')), box('h2', 'How to play')]), box('scroll', [box('how', [
      one('1 · Dig', [sized(back(), .36, 'hmini'), arrow, mini(geo, { gem: 2 })], 'Tap the Mine to flip a card. Gems go in your Bank.'),
      one('2 · Face the Monster', [mini(mon, { step: 1 }), box('hdie', d10(6)), mini(pet, { look: 'glow' })], 'Tap the die. Your roll plus bonuses is your power. Every upright Power card with that number or less glows: tap the ones you want, and each lies down. Survive, and take the Loot.'),
      one('3 · Bank or push on', [box('hbankpic', ['5 ', ic('gem')]), arrow, box('hsafe', 'Safe')], 'Bank to keep your gems. Health at 0 is BOOM: you lose everything.')]),
      box('hline', [ic('heart'), ' **Win rounds** to open Booster Packs and build a better Mine. Be in the lead when the last round ends.'])])], { key: x.key('help') });
  }
  // a card, large: the symbols and keywords on it with what they mean, how Monsters work, and what it is worth right now
  function zoomPart(x) {
    const c = x.S.zoom; if (!c) return null; const terms = [];
    if (c.type !== 'Monster' && c.type !== 'Treasure') {
      terms.push({ key: 't:' + c.type, name: A.typeName(c.type), text: D.types[c.type].role });
      if (c.number !== null) terms.push({ key: 'number', name: 'Number ' + c.number, text: c.type === 'Power' ? `When your power is ${c.number} or more against a Monster (your roll plus any bonuses), this card glows. Tap it to use it; it lies down until the battle ends.` : `You can only use this card when your power is ${c.number} or more (your roll plus any bonuses).` });
      for (const g of D.glossary) if (g.re.test(c.text)) terms.push({ key: g.key, name: g.name, icon: g.icon, text: fill(g.text, R) });
    }
    const on = terms.find(g => g.key === x.S.gloss), now = x.st && x.panel === 'dig' ? Dig.dynamic(x.st, c) : null, scale = Math.min(1.35, (x.vh - (c.type === 'Monster' ? 330 : terms.length ? 290 : 110)) / 350);
    const steps = c.type === 'Monster' ? Engine.damageSteps(c.text) : null, loot = c.bonus ? R.beyond.gems : Engine.lootOf(c.text);
    return box('zoom', [glossed(x, card(x.t, c, scale)),
      c.type === 'Monster' && box('monhow', [box('h3', 'How Monsters work'), box('ol', ['Roll the die. Your roll, plus any Grit and card bonuses, powers up your cards.', 'Some cards defeat a Monster or put damage markers on it.', 'Then you face it: you take its damage, minus its markers. A defeated Monster deals none.',
        loot ? [`Survive it and take its Loot: ${loot} `, ic('gem'), '.'] : 'Monsters from beyond the Mine have no Loot.', steps && steps.length > 1 && `The next Monster in its set hits harder: ${steps.join(' → ')}.`].filter(Boolean).map(l => box('li', l)))]),
      terms.length > 0 && [box('gchips', terms.map(g => btn('gchip' + (on === g ? ' on' : ''), [g.icon && ic(g.icon), g.name], tap(x, 'gloss', { k: g.key })))), on ? box('gtext', `**${on.name}** ${on.text}`) : box('gtext dim', 'Tap a word or symbol to see what it means.')],
      now && box('zdyn', ['Right now: ', b(words(now), 'in')]), !Dig.supported(c) && box('warn', "This card does nothing here.")], Object.assign({ key: x.key('zoom') }, tap(x, 'unzoom')));
  }
  // (the symbols on the large card can be tapped too)
  const glossed = (x, p) => (Array.isArray(p) ? p.map(q => glossed(x, q)) : !p || typeof p !== 'object' ? p : p.is === 'art' && p.name === 'ic' ? Object.assign({}, p, { look: 'gtap' }, tap(x, 'gloss', { k: p.args[0] })) : p.kids ? Object.assign({}, p, { kids: glossed(x, p.kids) }) : p);
  function tipPart(x) {
    const q = x.S.tip && D.tips.find(q => q.id === x.S.tip); if (!q) return null;
    const pr = x.run && x.run.prep, last = !!x.run && x.run.round === x.run.rounds, text = fill((last && q.last) || q.body, D, { kit: pr ? pr.kitMax : '', draw: pr && pr.pack ? pr.pack.draw : '', keep: pr && pr.pack ? pr.pack.keep : '' }), key = pointsAt(x, q.id), to = key && at(x, key); if (to && pr && pr.picked && pr.picked.includes(+key.slice(5))) to.y -= 6;          // (a card you have picked stands up a little)
    if (!key) return note('tipnote', [box('h3', q.title), box('para', text), ok(x, 'tip')], { back: 'tipback', label: q.title, key: x.key('tip') });
    const me = at(x, 'tipbox') || { w: 440, h: 180 }, gap = 22, below = !!to && to.y + to.h / 2 < x.vh / 2 && to.y + to.h + gap + me.h < x.vh - 6;
    const place = !to ? { look: 'mid' } : (left => ({ look: below ? 'below' : 'above', style: { left: px(left), top: px(below ? to.y + to.h + gap : Math.max(6, to.y - gap - me.h)), '--ax': px(clamp(to.x + to.w / 2 - left, 24, me.w - 24)) } }))(Math.max(8, Math.min(x.vw - me.w - 8, to.x + to.w / 2 - me.w / 2)));
    return [box('tipcatch', null, { key: x.key('tipcatch') }), box('tipfloat ' + place.look, [b(q.title, 'tipt'), box('para', text), ok(x, 'tip'), box('tiparrow')], { key: x.key('tipbox'), style: place.style, label: q.title })];
  }
  function peekPart(x) {
    if (!peekOpen(x) || x.S.tip) return null; const q = x.st.peek, cards = q.cards.map(r => { const c = A.ALL.find(c => c.id === r.id); return c && Object.assign({}, c, { uid: r.uid, tag: r.tag }); }).filter(Boolean), s = Math.min(.5, 760 / Math.max(1, cards.length) / 250, 330 / 350);
    return note('peeknote', [box('h3', q.src), box('peekrow', cards.map(c => box('peekc', [sized(card(x.t, c, 1), s, c.type === 'Monster' ? 'peekmon' : ''), c.tag && b(String(c.tag))]))), box('para', words(q.note)), ok(x, 'peek')], { back: 'peekback', label: q.src, key: x.key('peek'), shut: tap(x, 'peek') });
  }
  // a choice that needs more than a tap: a card from the discard pile, a number for the die, which cards to discard, which way to trade
  function pickPart(x) {
    const q = x.S.pick, st = x.st, c = q && x.panel === 'dig' && findCard(x, q.uid); if (!c) return null;
    const mini = (c, name) => btn('pickcard' + (q.sel.includes(c.uid) ? ' sel' : ''), sized(card(x.t, c, 1), .4), Object.assign({ label: c.name, key: x.key('pick' + c.uid) }, tap(x, name, { uid: c.uid, v: c.uid }))), go = (text, v, more) => btn('btn go', text, Object.assign(tap(x, 'pickgo', { v }), more)), no = btn('btn alt', 'Not now', tap(x, 'nopick')), icon = k => ic(k === 'reroll' ? 'extraroll' : k);
    const acts = q.kind === 'action' ? Dig.actions(st).filter(a => a.card === c) : [], ab = acts[0] && acts[0].ab, n = q.sel.length || '', some = text => box('pickbtns', [go(text, 'go', { off: !q.sel.length }), no]); let body;
    if (q.op === 'ductTape' || q.op === 'generator') { const a = Dig.compile(c).cons.abilities.find(a => a.op === q.op), pool = Dig.fetchable(st, a); body = [box('para', 'Take a card from your discard pile, or take Grit.'), box('pickrow', pool.length ? pool.map(c => mini(c, 'pickgo')) : box('note', 'Nothing in your discard pile yet.')), box('pickbtns', [go([`+${a.a} `, ic('grit')], 'grit'), no])]; }
    else if (q.op === 'timeTurner') body = [box('para', 'Which card goes on top of your Mine?'), box('pickrow', Dig.immediates(st).reverse().map(c => mini(c, 'pickgo'))), box('pickbtns', no)];
    else if (q.op === 'goodFortune') body = [box('para', `Tap up to ${Dig.compile(c).cons.abilities.find(a => a.op === q.op).a} to shuffle back into your Mine.`), box('pickrow', Dig.immediates(st).reverse().map(c => mini(c, 'toggle'))), some(`Shuffle ${n} back`)];
    else if (q.op === 'luck') body = [box('para', 'Set the die to:'), box('pickbtns nums', Array.from({ length: R.die }, (_, i) => go(String(i + 1), i + 1))), box('pickbtns', no)];
    else if (q.op === 'workbench') body = box('pickbtns col', [acts.map(a => (a.dir === 'g2e' ? go([`${a.ab.g} `, ic('grit'), ` → ${a.ab.e} `, ic('extraroll')], 'g2e') : go([`${a.ab.e2} `, ic('extraroll'), ` → ${a.ab.g2} `, ic('grit')], 'e2g'))), no]);
    else if (q.op === 'discardSelf') body = [box('para', [`Discard it for +${ab.n} `, icon(ab.res), '?']), box('pickbtns', [go('Discard it', 'go'), no])];
    else if (q.op === 'tapFor' || q.op === 'untapTwo') { const put = q.op === 'tapFor', ents = st.line.filter(e => (put ? !e.tapped : e.tapped)), left = put ? Math.max(0, Math.ceil((R.caps[ab.res] - st[ab.res]) / ab.n)) : ab.n; body = [box('para', put ? [`Tap the cards to tap: +${ab.n} `, icon(ab.res), ` for each (room for ${left}). A tapped card cannot be used this battle.`] : `Tap up to ${ab.n} cards to stand up again.`), box('pickrow', ents.map(e => mini(Object.assign({}, e.card, { number: e.at }), 'toggle'))), some(`${put ? 'Tap' : 'Untap'} ${n}`)]; }
    else { const pool = q.op === 'compactor' ? st.cons : st.ongoing; body = [box('para', [`Tap the cards to discard, +${ab ? ab.n : ''} `, ab && icon(q.op === 'compactor' ? 'heart' : ab.res), ' each.']), box('pickrow', pool.map(c => mini(c, 'toggle'))), some(`Discard ${n}`)]; }
    return note('pick', [box('h3', c.name), body], { label: 'Choose', key: x.key('pick') });
  }
  const howOpen = x => (x.S.finalHow === undefined ? wants(x) : !!x.S.finalHow);          // (someone who is learning sees the last round's rules straight away)
  function finalPart(x) {
    if (!finalUnread(x) || x.S.help) return null; const st = x.st, l = leader(x.run, st), need = st.board ? st.board.leadN : null;
    return x.t.full(box('fnote', [box('fbig', 'FINAL ROUND'), (l || need) && box('fwhere', l ? `**${l.name}** ${l.is} in the lead with **${l.n}**. ${l.me ? 'Try to beat your own score.' : 'Try to beat that score.'}` : `Nobody leads yet. To take the lead, survive ${mons(need)}.`),
      box('frules' + (howOpen(x) ? ' open' : ''), [three([[[box('vbank', 'Bank'), box('vx')], '**Nobody banks.** You dig until you are in the lead, or you go BOOM.'], [vCells(5, 3, vPiece()), 'The **leader** has survived the most Monsters. Level: the first there leads.'], [[box('vboom', ic('damage')), box('varrow', '→'), box('vcrown', '♛')], 'The round ends when everyone else is BOOM. The one left in the lead gets the **Crown**.']]),
        list('Your best score from earlier rounds counts.', 'Once you lead you may **keep going** to push your score higher, or **wait** and see if everyone else goes BOOM. If someone passes you, dig again.')]),
      box('fbtns', [btn('btn alt', howOpen(x) ? 'Hide the rules' : 'How the final round works', tap(x, 'finalhow')), btn('btn go', 'Start digging', tap(x, 'finalok'))])], { label: 'The final round' }), { look: 'fnote-back', key: x.key('final') });
  }
  function lbHelpPart(x) {
    return x.S.lbHelp && note('lbhelp', [box('h3', 'The Leaderboard'), three([[vCells(5, 3, vPiece()), 'Each column is a number of **Monsters survived**. Further right is better.'], [[vPiece('★'), box('vsay', 'best')], 'Your **chip** is your best banked Dig. It stays between rounds.'],
      [[vPiece(), box('varrow', '→'), ic('gem'), box('vsay', 'or'), box('vboom', ic('damage'))], 'Bank: a **gem**. Go **BOOM**: a starburst, and that Dig earns nothing.']]),
      list('A piece moves up each time its player meets a Monster, so the quicker you reach a number, the better your spot. If two players bank the same number, whoever got there first holds the better spot.', `The **Crown** ♛ goes to the best chip. It waits on ${RN.crownStart + 1} until someone banks that many. In the last round nobody banks: your piece is your score.`,
        'When a round ends the board **plays back what happened**. Fast forward runs it four times quicker.', '**Tap** any piece or chip to see what it means.'), btn('btn', 'Got it', tap(x, 'nolbhelp'))], { back: 'top', label: 'How the Leaderboard works', key: x.key('lbhelp'), shut: tap(x, 'nolbhelp') });
  }
  function ownedPart(x) {
    if (!x.S.owned || !x.run || !(x.panel === 'prep' || x.panel === 'done')) return null; const own = x.run.owned, n = own.length, w = Math.min(x.vw, 1180) - 72, h = x.vh - 150, kit = new Set((x.run.kit || []).map(c => c.uid));
    let s = .2; for (let rows = 1; rows <= 8 && rows <= Math.max(1, n); rows++) { const per = Math.ceil(n / rows); s = Math.max(s, Math.min(.7, (w - (per - 1) * 10) / (per * 250), (h - (rows - 1) * 10) / (rows * 350))); }
    return box('ownedback', box('ownedpanel', [box('h3', 'Your cards'), box('cards', n ? own.map(c => box('ocard', [card(x.t, c, s), kit.has(c.uid) && box('ctag last', 'In your kit')], Object.assign({ style: { width: px(250 * s), height: px(350 * s) } }, tap(x, 'zoom', { uid: c.uid })))) : box('note', 'You do not own any cards yet.'))], { label: 'Your cards' }), Object.assign({ key: x.key('owned') }, tap(x, 'notowned')));
  }
  function popups(x) {
    const { S, st } = x, dig = x.panel === 'dig' && st, mine = dig ? st.mine : [], left = k => mine.filter(c => c.type === k).length, B = R.beyond;
    return [menuPart(x), helpPart(x), zoomPart(x),
      dig && !mine.length && !st.over && !st.fight && !st.pending && S.emptySeen !== digOf(st) && !S.help && note('', [box('h3', "You've reached the bottom of your Mine"), box('para', `Keep digging to face the **gauntlet**: Monsters with no Loot, face up, starting at **${B.firstDamage}** damage and going up by **1** each time.${x.run && st.board && st.board.final ? '' : ' You can still bank at any time.'}`), btn('btn', 'Got it', tap(x, 'empty'))], { label: 'The bottom of your Mine', key: x.key('empty') }),
      dig && S.pile && note('pilebox', [box('h3', 'Left in your Mine'), box('prow', [box('', 'Monsters'), b(String(left('Monster')))]), box('prow', [box('', ['Geodes ', ic('gem')]), b(String(left('Treasure')))]), box('prow', [box('', 'Booster cards'), b(String(mine.length - left('Monster') - left('Treasure')))]), box('para sub', mine.length ? `${mine.length} cards in all.` : 'Nothing: the gauntlet is next.')], { label: 'What is left in your Mine', key: x.key('pile'), shut: tap(x, 'pile') }),
      lbHelpPart(x), S.say && note('lbtip', box('para', S.say), { back: 'top', label: 'What this is', key: x.key('say'), shut: tap(x, 'unsay') }), finalPart(x),
      dig && S.dangerNote && note('', [box('h3', 'Careful!'), box('para', 'The next Monster could make you go **BOOM!**'), ok(x, 'danger')], { label: 'Careful', key: x.key('danger') }), tipPart(x), peekPart(x),
      dig && S.ffNote && note('', [box('h3', `${S.ffNote.name} took the lead!`), box('para', `Fast-forward has stopped. ${S.ffNote.name} ${S.ffNote.is} in the lead with **${S.ffNote.n}**. Keep digging to beat that.`), ok(x, 'ff')], { label: 'Fast-forward stopped', key: x.key('ffnote') }),
      (who => who.length > 0 && note('', [box('h3', `${R.mostMonsters} Monsters!`), who.map(q => box('para', `**${q.name}** reached ${q.st.survived} Monsters, as far as a Dig goes. That should not be possible. Please tell the designer: Menu, then Report a problem. ${q.id === (x.run ? x.run.me : 'me') ? 'Your' : 'Their'} cards: ${q.own.map(c => c.name).join(', ') || 'none'}.`)), ok(x, 'bust')], { label: 'As far as a Dig goes', key: x.key('bust') }))(busted(x)),
      lbFullPart(x), ownedPart(x), pickPart(x)];
  }

  // ---------------- the Leaderboard ----------------
  const crown = look => box(look, '♛');
  // the little one, at the top while you dig; who: whose view it is ('' for the one in the middle of two players)
  function strip(x, run, st) {
    const bd = run.board, ps = bd.players, m = x.m, free = Board.tracker(bd), holder = Board.holder(bd), spot = st && !st.over ? Math.max(st.monstersDug, st.survived) : -1, over = W.ended(run), marks = [];
    for (const p of ps) for (const k of ['best', 'pledge']) { const q = Board.marker(bd, p.id, k); if (q) marks.push({ p, k, n: q.n, rank: q.rank }); }
    for (const p of ps) { const r = m ? m.runs[p.id] : null, d = p.id === run.me ? st : r && r.dig; if (d && !d.over && r && r.phase === 'dig' && !Board.marker(bd, p.id, 'pledge')) marks.push({ p, k: 'pledge', n: 0, rank: 1 + ps.indexOf(p) }); }          // (digging, and no Monster met yet: on 0)
    for (const p of ps) if (over[p.id] && over[p.id].k === 'boom') marks.push({ p, k: 'boom', n: over[p.id].n, rank: 1 });
    const max = Math.max(RN.boardNumbers, free + 1, spot + 1, ...marks.map(q => q.n + 1)), waits = bd.crownStart + 1, who = holder && ps.find(p => p.id === holder), last = run.round >= run.rounds;
    return [box('lbhead', [box('lbl', [`Round ${Math.min(run.round, run.rounds)} of ${run.rounds}${last ? ' · final' : ''}`, ps.length > 1 && [' · ', ps.map((p, i) => [i ? ' \u00a0 ' : '', inl('', '●', { style: { color: p.color } }), ' ' + (p.id === run.me ? 'You' : p.tag || p.name)])]]),
      box('lbr', ['♛ ', who ? [b(who.id === run.me ? 'you' : who.name, 'in' + (who.id === run.me ? ' hot' : '')), ' · ' + free] : String(waits), last && st && !st.over && st.board && st.board.lead && [' · ', b('you are in the lead', 'in hot')]])]),
      box('lbcells', Array.from({ length: max + 1 }, (_, n) => box('lbc' + (n === spot ? ' here' : '') + (n <= free ? ' free' : ''), [box('ln', String(n)), box('lm', [!holder && n === waits && crown('crownmk'), marks.filter(q => q.n === n).map(q => box('mk ' + q.k, q.k === 'boom' ? '✸' : q.rank > 1 ? String(q.rank) : '', { style: { '--pc': q.p.color } }))])])), { style: { gridTemplateColumns: `repeat(${max + 1},minmax(0,1fr))` } })];
  }
  // the big one: a column for each number. On top each player's chip on their best Dig (their colour, gold trim); under it a place for each player, whose order is the tiebreaker
  function grid(x, run, an, taps, names = true) {
    const q = W.board(run, x.m, an), { players, over } = q, rows = Math.max(1, players.length), me = p => p.id === run.me, bump = an && an.events[an.k - 1], boom = bump && bump.k === 'boom' && !(an.hist && !x.S.anim) && x.S.anim, prior = an && an.k > 0 && x.S.anim ? W.board(run, x.m, Object.assign({}, an, { k: an.k - 1 })) : null, what = (w, p) => (taps ? tap(x, 'lbtip', { what: w, pid: p.id }) : {});
    const chips = n => q.stack.filter(p => q.top(p) === n).map((p, k) => box('pchip' + (me(p) ? ' me' : ''), me(p) && b('You'), Object.assign({ style: { '--pc': p.color, '--k': k }, key: x.key('chip' + p.id), piece: x.key('chip' + p.id) }, what('chip', p))));
    const mark = (p, e) => (!e ? null : e.k === 'boom' ? [box('bboom'), boom && bump === e && blast(x, an)] : e.final ? p.id === q.holder && box('bgem bwin', '♛') : box('bgem', [pic('sym', 'i-gem'), b(String(e.gems || 0))]));
    const col = n => { const on = q.live.filter(l => l.n === n).sort((a, c) => a.rank - c.rank); return box('bcol' + (n <= q.free ? ' free' : ''), [box('bhead', [box('bn', [String(n), !q.holder && n === q.crownAt && crown('bcrown')]), box('bchips', chips(n))]), box('bband'),
      Array.from({ length: rows }, (_, i) => { const l = on[i], e = l && over[l.p.id]; return box('bspot' + (i ? '' : ' top'), l && [box('bdisc' + (me(l.p) ? ' me' : '') + (e && e.k === 'boom' ? ' blown' : ''), me(l.p) && b('You'), Object.assign({ style: { '--pc': l.p.color }, key: x.key('disc' + l.p.id), piece: x.key('disc' + l.p.id) }, what('piece', l.p))), mark(l.p, e)]); })]); };
    const fresh = p => (prior && q.holder === p.id && prior.holder !== p.id ? ' new' : '');
    return [box('bbwrap bstack', box('bgrid' + (boom ? ' bshake' + an.k % 2 : ''), [box('bcol blabels', [box('bhead', [b('Best', 'blab'), small('locked in')]), box('bband', box('bandtext', 'This round · not banked')), Array.from({ length: rows }, (_, i) => box('bspot lab', W.nth(i)))]), Array.from({ length: q.max + 1 }, (_, n) => col(n))], { style: { gridTemplateColumns: `70px repeat(${q.max + 1},minmax(0,1fr))` } })),
      names && box('bplayers', players.map(p => box('bpl' + (me(p) ? ' me' : ''), [box('pchip mini'), b([p.name, p.id === q.holder && box('cjewel' + fresh(p), '♛', { key: x.key('jewel' + p.id + fresh(p)) })])], Object.assign({ style: { '--pc': p.color } }, what('chip', p)))))];
  }
  const blast = (x, an) => box('bfx boom' + (an.fast || (x.S.anim && x.S.anim.fast) ? ' quick' : ''), [box('flash'), box('ring'), box('core'), Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283 + (i % 2) * .12, d = 50 + (i % 4) * 22; return box('sp', null, { style: { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d)), '--s': px(7 + (i * 5) % 11) } }); })], { key: x.key('blast' + an.k) });
  const boardSize = x => Math.max(.5, Math.min(1, (x.vh - 24) / 860)).toFixed(3), lbHelp = (x, more) => btn('btn alt lbhelpbtn', 'What is this?', Object.assign({}, more, tap(x, 'lbhelp')));
  const lbFullPart = x => x.S.lbFull && x.panel === 'dig' && x.run && box('lbfull bigboard', [box('h2 steptitle', 'Leaderboard'), grid(x, x.run, null, false), lbHelp(x)], Object.assign({ key: x.key('lbfull'), style: { '--bv': boardSize(x) } }, tap(x, 'lbclose')));
  const caption = (x, an, text) => { const [head, best] = text.split('New Best!'); return box('bcap', [head, best !== undefined && [box('newbest', 'New Best!'), best]], { key: x.key('cap' + an.k) }); };
  const speedBtn = (x, an) => (an && an.k < an.events.length ? (x.S.anim.fast ? btn('btn alt', 'Skip ⏭', Object.assign({ fill: x.vw < 520 }, tap(x, 'boardskip'))) : btn('btn alt', x.vw < 520 ? 'Fast forward' : 'Fast forward ⏩', Object.assign({ fill: x.vw < 520 }, tap(x, 'boardfast')))) : null);
  function boardPanel(x) {
    const run = x.run, an = animOf(x, x.S.anim);
    return box('panel setup bigboard playback', [box('scroll', [box('h2 steptitle', 'Leaderboard'), grid(x, run, an, true), an && caption(x, an, an.k === 0 ? `Round ${run.round - 1} is over.` : W.says(run, an.events[an.k - 1]))]), box('foot', [lbHelp(x, { fill: x.vw < 520 }), speedBtn(x, an), btn('btn go', run.phase === 'done' ? 'See the result' : 'Booster Pack', tap(x, 'boardgo'))])], { style: { '--bv': boardSize(x) } });
  }
  // the end: the Leaderboard is the result. The tabs look back at any round, and it can be watched again
  // the round the Leaderboard on the screen shows: the replay, or at the end the round whose tab is open
  function shownAnim(x) {
    const S = x.S, run = x.run; if (x.panel !== 'done') return animOf(x, S.anim);
    const tab = S.tab && S.tab < run.rounds ? S.tab : null; return tab ? (S.anim && S.anim.round === tab ? animOf(x, S.anim) : W.round(run, tab, undefined, true)) : null;
  }
  function donePanel(x) {
    const run = x.run, m = x.m, w = m && m.result ? m.result.winner : null, sel = x.S.tab && x.S.tab <= run.rounds ? x.S.tab : run.rounds, tab = sel === run.rounds ? null : sel, an = shownAnim(x), won = w === run.me && !tab;
    const title = tab ? `Round ${tab}` : w === run.me ? 'You win!' : w ? `${(run.board.players.find(p => p.id === w) || { name: 'The AI' }).name} wins` : 'Nobody took the Crown', playing = an && an.k < an.events.length, best = x.t.v.best;
    return box('panel setup bigboard enddone', [box('dtabs t-choice', Array.from({ length: run.rounds }, (_, i) => btn('dtab' + (sel === i + 1 ? ' on' : ''), String(i + 1), Object.assign({ opt: true, label: `Round ${i + 1}${i + 1 === run.rounds ? ', the end of the game' : ''}` }, tap(x, 'tab', { k: i + 1 }))))), lbHelp(x),
      box('scroll', [box('h2 endtitle' + (won ? ' won' : ''), title), grid(x, run, an, true), an && an.k > 0 && caption(x, an, W.says(run, an.events[an.k - 1]).replace('New Best!', 'New Best!\u200b'))]),
      box('foot', [box('endbtns', [tab && (playing ? speedBtn(x, an) : btn('btn alt', 'Watch again', tap(x, 'again'))), run.owned.length > 0 && btn('btn alt', `Your cards (${run.owned.length})`, tap(x, 'owned'))]), best ? btn('btn', '‹ Back', { run: t => { t.v.best = null; t.v.s[0] = blank(); t.v.at = 'menu'; } }) : [btn('btn alt', 'Main menu', { do: 'home' }), btn('btn go', 'New game', { do: 'home', at: { at: 'mode' } })]])], { style: { '--bv': boardSize(x) } });
  }

  // ---------------- between Digs: the tally, the pack, the cards to keep, the Starter Kit ----------------
  const packTitle = name => name.replace(/\+$/, ' Plus'), packColour = name => (RN.ladder.find(l => l.name === name) || {}).color || '#b8743a';
  const packArt = p => box('pkart', [box('pkc top'), box('pkmedal', pic('sym', 'i-gem')), b(packTitle(p.name), /\+$/.test(p.name) ? 'plus' : ''), box('pkinfo', `Draw ${p.draw} · Keep ${p.keep}`), box('pkc bot'), box('pksheen')]);
  const packBtn = (x, p, look = '') => btn('pack ' + look, packArt(p), Object.assign({ quick: true, key: x.key('pack'), style: { '--pc': packColour(p.name) }, label: `Open the ${packTitle(p.name)} Pack` }, tap(x, 'openpack')));
  // while the total is being counted up, the die has not been shown yet (the engine rolled it as the round ended)
  const tallyOf = x => { const q = x.S.tally; return q && q.round === x.run.round ? q.stage : 6; };
  function prepNow(x) { const pr = x.run.prep; return pr && pr.banked && tallyOf(x) < 4 && (pr.step === 'escape' || pr.step === 'pack') ? Object.assign({}, pr, { step: 'escape', escape: null, gems: null, pack: null }) : pr; }
  const tallying = x => !!(x.panel === 'prep' && x.run.prep && x.run.prep.banked && x.run.prep.step === 'pack' && tallyOf(x) < 6);
  // the biggest scale at which n cards fit in w x h, in one row or several
  function fitCards(n, most, w, h, gap = 14) { let s = .3; for (let rows = 1; rows <= 3 && rows <= Math.max(1, n); rows++) { const per = Math.ceil(n / rows); s = Math.max(s, Math.min(most, (w - (per - 1) * gap) / (per * 250), (h - (rows - 1) * gap) / (rows * 350))); } return s; }
  // a card on these screens: a tap moves it (or a finger drags it), the i says what it does. o: { act, sel, badge, tag, tagLook, deal: it is dealt out of the pack, i, dx, more }
  function pcard(x, c, s, o = {}) {
    const front = card(x.t, c, s);
    return btn('pcard' + (o.act === 'kit' ? ' tokit' : o.act ? ' topick' : '') + (o.sel ? ' sel' : '') + (o.deal ? ' deal' : '') + (o.look ? ' ' + o.look : ''), [
      o.act && box('pinfo', 'i', Object.assign({ label: `What does ${c.name} do?` }, tap(x, 'zoom', { uid: c.uid }))), o.badge && box('badge', String(o.badge)), o.tag && box('ctag ' + (o.tagLook || ''), o.tag),
      o.deal ? turned(front, back(), 'dealt', { delay: 'calc(var(--deal, .98s) + .2s + var(--i) * .2s)', ms: 420 }) : front],
    Object.assign({ key: x.key('offer' + c.uid), piece: o.act ? x.key('hand' + c.uid) : undefined, label: c.name, style: { width: px(250 * s), height: px(350 * s), '--i': o.i || 0, '--dx': px(round(o.dx || 0)), '--tc': (D.types[c.type] || {}).color || '#fff' } }, o.act ? tap(x, o.act, { uid: c.uid }) : {}, o.more));
  }
  // the pack, torn open: the top strip rips off and the cards come out of it (decoration only: the cards can be tapped at once)
  function tear(x, p) {
    const art = packArt(p), W0 = 190, N = 20, yz = j => 49 + (j % 2 ? 5 : -5) * (j === 0 || j === N ? 0 : 1), xz = j => j * W0 / N;          // (one jagged line across the pack, shared by the body and the four pieces of the strip, so they fit exactly until they part)
    const body = `polygon(${Array.from({ length: N + 1 }, (_, j) => `${xz(j)}px ${yz(j) - 36}px`).join(',')},${W0}px 224px,0 224px)`;
    const strips = Array.from({ length: 4 }, (_, k) => { const j0 = k * N / 4, j1 = (k + 1) * N / 4, w = xz(j1) - xz(j0), pts = []; for (let j = j1; j >= j0; j--) pts.push(`${xz(j) - xz(j0)}px ${yz(j)}px`); return box('pk tseg', box('sa', art, { style: { left: px(-xz(j0)) } }), { style: { left: px(xz(j0)), width: px(w), '--k': k, clipPath: `polygon(0 0,${w}px 0,${pts.join(',')})` } }); });
    const shreds = Array.from({ length: 14 }, (_, i) => { const a = -1.2 + (i % 5) * .5, d = 90 + (i * 53) % 150, at = (i / 13 - .5) * 190; return box('', null, { style: { marginLeft: px(round(at)), '--w': px(10 + (i * 7) % 12), '--h': px(8 + (i * 5) % 12), '--dx': px(round(Math.sin(a) * d + at * .6)), '--dy': px(round(-Math.abs(Math.cos(a)) * d - 40 + (i % 3) * 40)), '--r': (i % 2 ? 1 : -1) * (160 + (i * 37) % 260) + 'deg' } }); });
    const sparks = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283 + .2, d = 170 + (i * 47) % 120; return box('', '✦', { style: { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d * .8 - 30)), '--s': px(16 + (i * 7) % 14) } }); });
    return box('tear', [box('rays'), box('shock'), box('beam'), box('tpack', [strips, box('pk tbody', art, { style: { clipPath: body } }), box('seam'), box('tflash'), box('shreds', shreds)]), box('sparks', sparks)], { key: x.key('tear'), style: { '--pc': packColour(p.name) } });
  }
  // the reward ladder as a thermometer: the pack you would get at each number of gems, lit as the fill passes it
  function chart(x, n, final, counts) {
    const L = RN.ladder, max = L[L.length - 1].at + 5, pct = v => Math.min(100, Math.max(0, v / max * 100)), got = [...L].reverse().find(p => p.at <= n) || L[0];
    return box('gchart', [box('gtube', box('gfill')), box('gbubble', [x.t.count(n, { key: x.key('bubble'), over: 1300, now: !counts, look: 'b' }), ic('gem')]),
      L.map((p, i) => box('grow' + (p.at <= n ? ' reached' : '') + (final && p === got ? ' got' : ''), [box('gat', String(p.at)), box('gtick'), box('gname', `**${p.draw}:${p.keep}** ${p.name}`)], Object.assign({ style: { bottom: pct(p.at) + '%', '--pc': p.color } }, tap(x, 'term', { k: 'pack', i }))))], { key: x.key('chart'), label: `${n} gems`, style: { '--lv': pct(n) + '%' } });
  }
  function tally(x, pr) {
    const stage = tallyOf(x), n = stage < 1 ? 0 : stage < 2 ? pr.geodes : stage < 5 ? pr.geodes + pr.monsters : pr.gems, rolled = pr.escape !== null, up = k => (stage >= k ? 'pop' : 'unseen'), info = rolled ? Run.packInfo(x.run) : null, key = x.key('esc' + x.run.round);
    // every piece has its place from the start (hidden until it is its turn), so nothing moves when the next one appears
    const part = (k, look, label, kids) => btn('t ' + look + (x.S.info === k ? ' asked' : ''), kids, Object.assign({ key: x.key('part-' + k), label: `${label}: what is this?` }, tap(x, 'info', { k }))), op = (k, s) => box('op ' + up(k), s), sym = k => pic('sym', D.types[k].icon);
    const says = { geo: `${plural(pr.geodes, 'gem')} from Geode cards.`, mon: `${plural(pr.monsters, 'gem')} from Monster cards: ${R.survivedGems} for each Monster you survived.`, die: `The Escape Bonus: when you escape, you get a random bonus from 1 to ${R.die}.`, sum: 'Your gems this round. The more you have, the bigger your Booster Pack.' };
    return box('tallyrow', [box('h2 steptitle tallytop', 'Booster Pack'), box('tallymain', [
      box('eq', [part('geo', up(1), 'Geode cards', [sym('Treasure'), String(pr.geodes)]), op(2, '+'), part('mon', up(2), 'Monster cards', [sym('Monster'), String(pr.monsters)]), op(4, '+'),
        part('die', 'die ' + up(4), 'Escape Bonus', rolled && stage >= 4 ? (stage < 6 && x.S.tally ? rolls(x.key('esc'), key, pr.escape) : d10(pr.escape, '', { key: x.key('esc') })) : d10('', 'idle')), op(5, '='),
        part('sum', 'sum ' + up(5), 'Gems', [x.t.count(stage >= 5 ? pr.gems : pr.geodes + pr.monsters, { key: x.key('sum'), over: 1300, now: stage !== 5, look: 'b cnt' }), ic('gem')])]),
      box('tnote', says[x.S.info] || ''), stage >= 6 ? packBtn(x, info, 'pop') : box('pack ghostpack')]), chart(x, n, stage >= 6, stage === 5)], stage < 6 ? tap(x, 'skip') : {});
  }
  // before a Mystery Box's card is dealt, the cards that you did not keep fly away
  function sweep(x, cards, down) {
    return cards.length ? box('sweep', cards.map((c, i) => { const q = (x.S.from || {})[c.uid] || { x: x.vw / 2 - 63 + (i - (cards.length - 1) / 2) * 130, y: x.vh * down, w: 125, h: 175 }; return box('sweepcard', card(x.t, c, q.w / 250), { style: { '--i': i, left: px(round(q.x)), top: px(round(q.y)), width: px(round(q.w)), height: px(round(q.h)), '--tx': px(-round(q.x + q.w + 120)), '--ty': px(-round(q.y + q.h + 100)) } }); }), { key: x.key('sweep') }) : null;
  }
  function prepPanel(x) {
    const { run, S, t } = x, real = run.prep, pr = prepNow(x), step = pr.step, w = Math.min(x.vw, 1180) - 48, fresh = S.is === step, duo = x.both ? ' duo' : '';          // (duo: two players on one screen, half of it each)
    // how much room the cards have: with two seats on one screen there is nothing else, so they get nearly all of it
    const room = extra => (x.both ? { h: x.vh - 120 - extra / 2, up: .9, down: 1 } : { h: x.vh - 324 - extra, up: .6, down: .8 }), sizes = (places, hand, extra = 0) => { const q = room(extra), up = Math.min(q.up, fitCards(places, q.up, w, q.h * .46)); return { up, down: Math.min(q.down, fitCards(hand, q.down, w, q.h - 350 * up - 14, 12)) }; };
    const place = (i, s, c, empty) => box('kslot' + (c ? '' : ' empty'), c || empty, { target: x.key('place' + i), key: x.key('place' + i), style: { width: px(250 * s), height: px(350 * s) } }), bar = text => box('kitbar', b(text)), what = btn('btn alt whatprep' + duo, 'What is this?', tap(x, 'term', { k: 'whatprep' })), pks = s => clamp(350 * s / 270, .45, 1).toFixed(3);
    let body, foot;
    if (pr.banked && (step === 'escape' || step === 'pack')) { body = box('prepstage', tally(x, pr)); foot = [what]; }
    else if (step === 'pack') {          // the same layout the cards will be dealt into: the places on top and, in the middle of the row below, the closed pack. It tears open right there
      const p = Run.packInfo(run), need = Math.min(p.keep, p.draw), s = sizes(need, p.draw);
      body = [bar(packTitle(p.name) + ' Pack'), box('kslots', Array.from({ length: need }, (_, i) => place(i, s.up, null, box('kplus', 'keep')))), box('poolhead', 'Your cards'), box('cards pool closedpack', packBtn(x, p), { style: { height: px(350 * s.down), '--pks': pks(s.down) } })];
      foot = [what, btn('btn go' + duo, 'Keep', Object.assign({ off: true }, tap(x, 'keep')))];
    } else if (step === 'keep') {          // your places on top, the cards you drew below: tap one to move it up (again to put it back), or drag it
      const need = Run.keepCount(run), up = pr.picked.map(id => pr.offer.find(c => c.uid === id)).filter(Boolean), hand = pr.offer.filter(c => !pr.picked.includes(c.uid)), s = sizes(need, hand.length), from = S.packFrom, mid = fresh && from && at(x, 'fly');
      body = [bar(packTitle(pr.pack.name) + ' Pack'), box('kslots', Array.from({ length: need }, (_, i) => place(i, s.up, up[i] && pcard(x, up[i], s.up, { act: 'pick', sel: true, badge: i + 1, look: glows(x, 'offer' + up[i].uid) }), box('kplus', 'keep')))), box('poolhead', 'Your cards'),
        box('cards pool' + (fresh && from ? ' fly' : ''), [fresh && tear(x, pr.pack), fresh && from && box('pack flypack', packArt(pr.pack), { key: x.key('fly'), style: { '--pc': packColour(pr.pack.name), '--fx': px(mid ? round(from.x - (mid.x + mid.w / 2)) : 0), '--fy': px(mid ? round(from.y - (mid.y + mid.h / 2)) : 0) } }),
          hand.map(c => { const i = pr.offer.indexOf(c); return pcard(x, c, s.down, { act: 'pick', i, deal: fresh, look: glows(x, 'offer' + c.uid), dx: ((pr.offer.length - 1) / 2 - i) * (250 * s.down + 14) }); })], { key: x.key('pool'), style: { '--pks': pks(s.down) } })];
      foot = [what, !x.both && run.owned.length > 0 && btn('btn alt ownedbtn', `Your cards (${run.owned.length})`, tap(x, 'owned')), btn('btn go' + duo, 'Keep', Object.assign({ off: pr.picked.length !== need }, tap(x, 'keep')))];
    } else if (step === 'reveal') {          // a Mystery Box: the cards you did not keep fly away, then the next card of the deck is dealt face down in the row and turns over; nothing moves on until you say so
      const kept = pr.offer.filter(c => pr.picked.includes(c.uid)), rest = pr.offer.filter(c => !pr.picked.includes(c.uid)), s = sizes(kept.length, rest.length);
      if (fresh) x.over.push(sweep(x, rest, .5));
      body = [bar(packTitle(pr.pack.name) + ' Pack'), box('kslots', kept.map((c, i) => place(i, s.up, pcard(x, c, s.up, { sel: true, badge: i + 1 })))), box('poolhead', 'You also keep the next card of the deck'),
        box('cards pool revealpool', pr.extra.map((c, i) => turned(card(t, c, s.down), back(), 'flipcard' + (fresh ? '' : ' still'), fresh && { delay: 990, ms: 450, ease: 'ease-in-out' }, { key: x.key('flip' + c.uid), style: { '--i': i, width: px(250 * s.down), height: px(350 * s.down) } })), { style: { height: px(350 * s.down) } })];
      foot = [btn('btn go' + duo, 'Choose your Starter Kit', tap(x, 'reveal'))];
    } else {          // the Starter Kit: your places on top (last round's kit is already in them), the rest of your cards below, what you just won first
      const was = (run.kit || []).map(c => c.uid), kit = pr.kitPick.map(id => run.owned.find(c => c.uid === id)).filter(Boolean), won = c => pr.gained.includes(c.uid), hand = run.owned.filter(c => !pr.kitPick.includes(c.uid)).sort((p, q) => won(q) - won(p)), s = sizes(pr.kitMax, Math.max(1, hand.length), 32);
      const about = c => Object.assign(c.cantStart ? { tag: "Can't start", tagLook: 'last' } : won(c) ? { tag: 'NEW', tagLook: 'new' } : was.includes(c.uid) ? { tag: 'Last round', tagLook: 'last' } : {});
      const ready = x.duel && x.m.ready[run.me];
      body = [bar('Starter Kit'),
        box('krow', [box('kslots', Array.from({ length: pr.kitMax }, (_, i) => place(i, s.up, kit[i] && pcard(x, kit[i], s.up, Object.assign({ act: 'kit', sel: true, badge: i + 1, i }, about(kit[i]))), [pic('sym', 'i-gem', ''), box('', 'gem')]))),
          box('kdef', ['You will draw these first.', small(['Empty spots will be filled with ', btn('wordtap', 'Geodes', tap(x, 'term', { k: 'geode' })), '.'])])]), box('poolhead', 'Your cards'),
        box('cards pool', hand.map((c, i) => pcard(x, c, s.down, Object.assign({ act: 'kit', i, look: glows(x, 'offer' + c.uid) }, about(c)))), { style: { minHeight: px(round(350 * s.down) + 24) } })];
      foot = [btn('btn go' + duo + (ready ? ' waiting' : ''), x.duel ? (ready ? 'Waiting for the other player…' : `Ready · round ${run.round}/${run.rounds}`) : `Start round ${run.round}/${run.rounds}`, Object.assign({ off: !!ready }, tap(x, 'start')))];
    }
    return box('panel setup prep', [box('scroll', body), box('foot', foot)], tallying(x) ? tap(x, 'skip') : {});
  }

  // ---------------- the Dig: the Drill, the cards in play, the Mine, the card you dug, the die, the Bank ----------------
  const label = (x, key, say) => btn('tlab', ic(key), Object.assign({ label: say }, tap(x, 'term', { k: key })));
  const track = (x, res, max, n, live, colour, name, plan = 0) => btn('track' + (live ? ' live' : ''), Array.from({ length: max + 1 }, (_, i) => box('tc' + (i === n ? ' now' : i < n ? ' lit' : '') + (plan > 0 && i <= n && i > n - plan ? ' spend' : ''), b(String(i)))), Object.assign({ label: `${name} ${n}`, style: { '--n': max + 1, '--tc': colour } }, tap(x, res)));
  // every Monster you are done with, by set, against each set's ladder: how many you have met and what is coming
  const monsterPile = (x, st) => box('mpile', [box('h4', 'Monster damage'), A.STARTERS.map((c, si) => {
    const k = A.monsterLook(c), met = st.monsterPile.filter(q => q.id === c.id).length + (st.fight && st.fight.monster.id === c.id ? 1 : 0);
    return box('mset', [box('mb', 'ABCD'[si] || '', { style: { '--bd': k.border, '--hot': k.hot, '--c1': k.c1, '--ink': k.ink } }), box('lad', (Engine.damageSteps(c.text) || []).map((v, i) => box(i < met ? 'met' : i === met ? 'next' : '', String(v))))]);
  })], Object.assign({}, tap(x, 'term', { k: 'monsters' })));
  const drill = (x, st, can) => box('drill', [box('tracks', [
    box('trow', [label(x, 'heart', 'Health: what is this?'), box('tbody', track(x, 'heart', R.caps.heart, st.heart, false, '#e8344e', 'Health'))]),
    box('trow', [label(x, 'extraroll', 'Extra Rolls: what are these?'), box('tbody', track(x, 'reroll', R.caps.reroll, st.reroll, can.reroll, '#2eaf68', 'Extra Rolls'))]),
    box('trow', [label(x, 'grit', 'Grit: what is this?'), box('tbody', track(x, 'grit', R.caps.grit, st.grit, can.gritBefore || can.gritAfter, '#e8731a', 'Grit', st.fight && st.fight.phase === 'before' ? st.fight.plan : 0))])]), monsterPile(x, st)], { key: x.key('drill') });
  // the cards you have in play. Power cards from the smallest number to the biggest (on their side once they have fired); then your Ongoing cards, then your Consumables: you check "what can I do?" from left to right
  const idle = (st, c) => (st.idle || {})[c.uid];          // why a card did nothing, if it just did nothing (dig.js, `doing`)
  function groups(x, st) {
    const f = st.fight, after = !!f && f.phase === 'after' && !inAir(x, st), total = after ? f.result : null, held = heldOf(st), fx = x.S.fx, isNew = c => !!fx && fx.dig === digOf(st) && !fx.row.includes(c.uid);
    const has = (list, c) => list.some(q => q === c || q.card === c), elig = after ? Dig.eligible(st) : [], ready = inAir(x, st) ? [] : Dig.defeatReady(st), acts = Dig.actions(st), use = Dig.usable(st), mod = after ? Dig.mayUse(st) : [];
    const under = c => (st.under[c.uid] || []).map((m, i) => box('underc', sized(card(x.t, m, 1), 'var(--cb)'), { style: { '--k': i } })), look = (c, more) => 'tcard ' + more + (isNew(c) ? ' arrive' : '') + ((st.under[c.uid] || []).length ? ' hasunder' : '') + glows(x, 'c' + c.uid);
    const one = (c, more, kids, how, say, q = {}) => btn(look(c, more), [under(c), sized(card(x.t, q.at === undefined ? c : Object.assign({}, c, { number: q.at }), 1), 'var(--cb)'), kids], Object.assign({ key: x.key('c' + c.uid), label: say, style: q.style }, tap(x, how, { uid: c.uid })));
    // the cards that have just fired do it one at a time: each lifts, glows, and lies down in turn
    const firing = f && fx && fx.dig === digOf(st) ? f.fired.filter(e => e.tapped && !fx.fired.includes(e.card.uid + ':' + st.monstersDug)) : [];
    const cloning = !!st.pending && st.pending.kind === 'clone';
    const power = st.line.filter(e => e.card !== held).map((e, i) => ({ e, i })).sort((p, q) => p.e.at - q.e.at || p.i - q.i).map(({ e }) => {
      const k = firing.indexOf(e), can = elig.includes(e), need = after && !e.tapped ? Dig.unmetFor(st, e) : null;          // (reached by the result, but not everything it asks for is true)
      const tag = (e.cloned ? '×2' : e.at > e.base ? '↑' + e.at : e.at < e.base ? '↓' + e.at : '') + (f && f.deferred.includes(e) ? ' waits' : '') + (need !== null ? `needs ≤${need} ♥` : '') + (idle(st, e.card) ? ' no effect' : '');
      return one(e.card, (cloning ? 'pick ' : '') + (can ? 'elig ' : '') + (e.tapped ? 'done ' : '') + (k >= 0 ? 'firenow ' : '') + ((total !== null && e.at > total && !e.tapped) || need !== null ? 'off' : ''), tag && box('tg', tag), 'card', `${e.card.name}, Power ${e.at}${e.tapped ? ', used' : ''}${can ? ', you can use it now' : ''}`, { at: e.at, style: k >= 0 ? { '--k': k } : undefined });
    });
    const used = c => !!f && ((f.defeat && (f.defeatUsed || []).includes(c.uid)) || (f.untapUsed || []).includes(c.uid));
    const risk = f && f.risk, inPlay = st.ongoing.slice(), bonus = c => f && f.phase === 'before' && (f.risked || []).includes(c.uid);
    if (risk && risk.gone && riskAir(x, st)) inPlay.splice(risk.at, 0, ...st.discard.filter(c => c.uid === risk.uid));          // (a card keeps its place until its die lies still)
    const ongoing = inPlay.filter(c => c !== held).map(c => one(c, 'inplay ' + (has(acts, c) || has(mod, c) || has(ready, c) ? 'elig ' : '') + (used(c) ? 'done' : ''), used(c) ? box('tg', '✓') : bonus(c) && box('tg', `+${Dig.compile(c).ongoing.actions[0].n}`), has(ready, c) ? 'usedefeat' : has(mod, c) ? 'usemod' : has(acts, c) ? 'action' : 'zoom', `${c.name}, Ongoing${has(ready, c) ? ', you can use it now' : ''}`));
    const cons = st.cons.filter(c => c !== held).map(c => one(c, 'inplay cons ' + (has(use, c) ? 'elig' : ''), null, has(use, c) ? 'usecons' : 'zoom', `${c.name}, Single-Use${has(use, c) ? ', you can use it now' : ''}`));
    return { list: [power, ongoing, cons].filter(g => g.length), lying: st.line.filter(e => e.card !== held && e.tapped).length + st.ongoing.filter(c => c !== held && used(c)).length };
  }
  // one size for every card on the table: the Mine, the flip spot and the rows above them share what is left under the Drill.
  // One row or two rows of cards in play, whichever is bigger; too many for the width: they overlap, and the left edge (name, number) stays visible
  function fit(x, n, seps, lying) {
    const room = x.t.measure(x.key('ptable'), x.key('seat')) || { w: x.vw - 40, h: x.vh - 90 }, top = x.t.measure(x.key('drill'), x.key('seat')) || { h: 150 }, gap = 6, w = round(room.w), phone = w < 520;
    const rest = Math.max(200, round(room.h) - round(top.h) - gap - gap * 2 - 2 - (phone ? 170 : 0)), sep = seps ? 22 : 0, wide = w - 8, below = phone ? 74 : 12; n = Math.max(1, n);
    const size = r => { const per = Math.ceil(n / r), lay = Math.ceil(lying / r), over = r === 2 && !phone ? .06 : 0; return Math.min(1.25, (wide - gap * (per - 1) - (r === 1 ? sep : 0)) / (250 * (per - over * (per - 1)) + lay * 30), (rest - below - gap * r) / (350 * (r + 1)), phone ? 1 : (w - 170 - gap * 4) / 750); };          // (170: room for the action zone beside the Mine, the flip spot and the Bank; with two rows the cards may overlap a little sideways)
    const rows = !phone && n > 3 && size(2) > size(1) * 1.05 ? 2 : 1, s = Math.max(.4, size(rows)), per = Math.ceil(n / rows), need = per * 250 * s + Math.ceil(lying / rows) * 30 * s + gap * (per - 1) + (rows === 1 ? sep : 0) - wide;
    return { s: s.toFixed(3), rows, per, over: need > 0 ? `-${Math.ceil(need / Math.max(1, per - 1))}px` : '0px', lap: need > 0 };
  }
  // drawing a card: it comes off the Mine (face down), slides into the flip spot and turns over on the way; the one that was there stays under it meanwhile
  const turned = (front, hidden, look, turns, more) => Object.assign({ is: 'sides', front, back: hidden, up: true, turns, look }, more);          // (the engine's two-sided card: scene-sides.js)
  const drawn = (front, hidden) => turned(front, hidden, 'draw', { ms: 550, ease: 'cubic-bezier(.3,.7,.3,1)', from: ['var(--mine)', '0px'] });
  const burst = n => box('burst', Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + .35, d = 90 + (i * 37) % 55; return pic2('gem', i % D.gems.length, '22px', { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d)), animationDelay: (i % 3) * 35 + 'ms' }); }));
  const pic2 = (name, a, c, style) => box('bit', pic(name, a, c), { style });
  const confetti = n => box('confetti', Array.from({ length: n }, (_, i) => pic2('gem', (i * 5) % D.gems.length, '22px', { left: 4 + (i * 53) % 92 + '%', animationDelay: (i * 97) % 900 + 'ms' })));
  // BOOM!: a flash, a fireball with shock rings, sparks, debris and smoke flying out, the whole screen shaking, and a starburst that slams in
  function explosion() {
    const r = i => { const q = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return q - Math.floor(q); }, bit = (look, style) => box(look, null, { style });          // (the same bits every time)
    const spark = i => { const a = i / 30 * 6.283 + r(i) * .4, d = 260 + r(i + 40) * 340; return bit('bspark', { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d * .8)), '--s': px(6 + round(r(i + 9) * 12)), '--d': (r(i + 3) * .25).toFixed(2) + 's', '--r': round(a * 57.3) + 'deg' }); };
    const rock = i => { const a = i / 12 * 6.283 + r(i + 5), d = 220 + r(i + 20) * 300; return bit('bdeb', { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d * .7 + 120)), '--s': px(14 + round(r(i + 2) * 20)), '--r': round((r(i + 7) - .5) * 900) + 'deg', '--d': (r(i + 1) * .12).toFixed(2) + 's' }); };
    const smoke = i => { const a = i / 10 * 6.283 + r(i + 11), d = 90 + r(i + 30) * 230; return bit('bsmoke', { '--dx': px(round(Math.cos(a) * d)), '--dy': px(round(Math.sin(a) * d * .6 - 60)), '--s': px(150 + round(r(i + 6) * 150)), '--d': (.15 + r(i + 8) * .35).toFixed(2) + 's' }); };
    const of = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    return box('bx', [box('bflash'), box('bray'), box('bcore'), box('bring r1'), box('bring r2'), box('bring r3'), of(10, smoke), of(12, rock), of(30, spark), box('bstar2'), box('bstar')]);
  }
  // the card you just dug always lands in the same spot, right beside the Mine. A Power or Ongoing card stays there until you dig the next one; then it moves up to the others
  function dugCard(x, st) {
    const f = st.fight, c = f ? f.monster : st.last, fx = x.S.fx; if (!c) return null;
    const same = !!fx && fx.dig === digOf(st), fresh = same && (f ? fx.mon !== c.uid && !(fx.dug && fx.dug.uid === c.uid) : fx.last !== c.uid && !(fx.dug && fx.dug.uid === c.uid)), was = fresh && fx.dug, face = q => sized(card(x.t, q, 1, q === c && f ? { step: f.step } : {}), 'var(--ca)'), hidden = sized(back(), 'var(--ca)');
    const shows = fresh ? [was && box('under', face(was)), drawn(face(c), hidden)] : face(c), key = { key: x.key('slot') };
    if (f) {          // tap the Monster for the big card and how Monsters work; you leave the fight by tapping the Mine (dig on) or the Bank (stop)
      const n = f.markers;          // damage markers on the Monster: what you take is its damage minus these
      return btn('mcard' + glows(x, 'slot'), [box('flipwrap' + (fresh ? ' landing' : ''), [shows, f.defeat && box('stamp defeated', 'Defeated')], { key: x.key('dug' + c.uid) }), n > 0 && box('dmarks', [Array.from({ length: Math.min(n, 7) }, () => box('mark', pic('sym', 'i-damage'))), n > 7 && b('+' + (n - 7))], { label: `${n} damage markers` })], Object.assign(key, { label: `${c.name}${n ? `, ${n} damage markers` : ''}. Tap to see how Monsters work` }, tap(x, 'zoom', { uid: c.uid })));
    }
    const end = c.type === 'Monster' && !st.over ? st.flags.lastOutcome : null, use = c.type === 'Consumable' && Dig.usable(st).some(q => q.card === c);
    return btn('mcard' + (use ? ' elig' : '') + glows(x, 'slot'), box('flipwrap', [shows, fresh && c.type === 'Treasure' && burst(10), idle(st, c) && box('noeffect', 'No effect'), end && box('stamp ' + end, end === 'defeated' ? 'Defeated' : 'Survived')], { key: x.key('dug' + c.uid) }), Object.assign(key, { label: c.name + (end ? ', ' + end : '') + (idle(st, c) ? ', no effect: ' + idle(st, c) : '') }, tap(x, use ? 'usecons' : 'zoom', { uid: c.uid })));
  }
  // the action zone, bottom right: the die, the button that takes the damage, and one line saying what the game is waiting for. die: the rolled die, which lies on the Mine
  function action(x, st, can) {
    const f = st.fight, { S } = x, says = kids => box('aprompt', kids);
    if (f && st.pending && st.pending.kind === 'clone') return { kids: box('action', says(`${st.pending.card.name}: tap a card with a number`)) };          // (Magpie can turn one up in the middle of a battle: it is placed first)
    if (f && f.phase !== 'after') {          // a Monster is in front of you: Grit goes into the roll (+1 each) if you want, right beside the die to tap: you stop, look, decide, then roll
      const plan = f.plan, left = Dig.gritLeft(st, f), risk = f.risk, air = riskAir(x, st), key = x.key('riskdie'), offers = Dig.actions(st).filter(a => a.ab.op === 'risk');
      const die = risk && box('deckdie', box('dieb rollbtn still', riskFresh(x, st) ? rolls(key, riskId(x, st), risk.die) : d10(risk.die, '', { key })));
      if (air) return { die, kids: box('action', says(`${risk.name}: ${risk.low} or less discards it…`)) };
      const told = [risk && `${risk.name} ${risk.gone ? 'is discarded' : 'stays'}.`, f.pre.plus > 0 && `+${f.pre.plus} to this roll.`, offers.length > 0 && `Tap ${offers.map(a => `${a.card.name} for +${a.ab.n}`).join(' or ')}.`].filter(Boolean);
      return { die, kids: box('action prea', [box('gwrap', [f.again && says([ic('extraroll'), ' Rolling again']), told.length > 0 && box('gnote risknote', told.join('\n')), (st.grit > 0 || plan > 0) && [box('gritplan', [box('gval', [ic('grit'), b(String(plan))]), box('gbtns', [btn('gbtn', '−', Object.assign({ off: !(plan > 0), label: 'Less Grit' }, tap(x, 'gritminus'))), btn('gbtn', '+', Object.assign({ off: !(plan < left), label: 'More Grit' }, tap(x, 'gritplus')))])]), box('gnote', plan ? `+${Dig.planBoost(st)} to your roll` : left ? 'Put Grit in the roll?' : '')]]),
        btn('rollgo', [d10('', 'idle', { key: x.key('die'), hand: x.key('die'), fling: tap(x, 'roll') }), b('Tap to roll')], Object.assign({ label: 'Roll the die' }, tap(x, 'roll')))]) };
    }
    if (f) {
      const shown = f.fixed !== null ? f.fixed : f.die, key = x.key('die'), fresh = isFresh(x, st), waits = inAir(x, st), lies = box('deckdie', box('dieb rollbtn still', fresh ? rolls(key, dieId(x, st), shown) : d10(shown, '', { key })));
      if (waits) return { die: lies, kids: box('action', says('Rolling…')) };          // (what it brings is told once it lies still)
      // the die says the roll; one line adds up the result: 7 + 2 Grit + 1 cards = 10
      const parts = f.parts || [], sum = parts.length > 1 ? [parts.map((p, i) => [i ? ' ' : '', i === 0 ? String(p.v) : p.set ? `→ ${p.v}` : [`${p.v >= 0 ? '+' : '−'} ${Math.abs(p.v)}`, (p.label === 'Grit' || p.label === 'Grit after') && [' ', ic('grit')]]]), ' ='] : 'Power';
      const elig = Dig.eligible(st), ready = Dig.defeatReady(st), names = ready.map(r => r.card.name).join(' and '), them = ready.length > 1 ? 'them' : 'it', all = elig.length + ready.length, asks = S.confirm && S.confirm.skip === fightOf(st);
      const grit = can.gritAfter && Dig.gritUseful(st), dmg = Dig.previewDamage(st), lethal = dmg >= st.heart && dmg > 0;          // (Grit is only suggested when it would power up another card)
      const could = [(elig.length || Dig.mayUse(st).length) && 'use cards', lethal && can.reroll && (st.reroll > 0 ? 'use an Extra Roll' : 'spend Health on an Extra Roll'), lethal && grit && 'spend Grit', lethal && Dig.usable(st).length && 'use a Single-Use card'].filter(Boolean), sure = could.length > 0 && S.confirm && S.confirm.face;          // this would end your Dig and you can still do something: the first tap only asks
      return { die: lies, kids: box('action', [box('calc', [sum, ' ', b(String(f.result), 'in')]),
        ready.length > 0 && box('skipnote' + (asks ? ' ask' : ''), asks ? `You can still use ${names}.\nTap again to go on without ${them}.` : `The Monster is defeated: tap ${names} to use ${them}.`),
        box('astack', [all > 1 && btn('chip useall', `Use all ${all}`, tap(x, 'triggerall')),
          !f.defeat && btn('takedmg' + (lethal ? ' lethal' : '') + (sure ? ' sure t-noted' : ''), sure ? [box('', [`Tap again to take ${dmg} `, ic('damage')]), small(`You can still ${could.join(' or ')}.`)] : [`Take ${dmg || 0} `, ic('damage')], tap(x, 'face')),          // (a defeated Monster needs no tap: dig on, or bank)
          box('abtns', [can.reroll && btn('rerollbtn', [ic('extraroll'), box('', 'Extra Roll'), small(`${st.reroll} left`)], Object.assign({ label: 'Extra Roll' }, tap(x, 'reroll'))), grit && btn('gritbtn', [ic('grit'), box('', `${Dig.gritAfterCost(st)} → +1`), small(`${st.grit} left`)], Object.assign({ label: `Spend ${Dig.gritAfterCost(st)} Grit for +1` }, tap(x, 'gritspend')))])])]) };
    }
    if (st.pending && st.pending.kind === 'dug') return { kids: box('action', [says(st.pending.card.name), box('abtns', [st.pending.options.map(o => btn('chip dugopt', [o.kind === 'shoo' ? 'Put it on the bottom ' : 'Shuffle it back ', inl('sm', `(${o.name})`)], tap(x, 'dugchoose', { v: o.card.uid }))), btn('chip dugopt', 'Use it', tap(x, 'dugchoose', { v: 'resolve' }))])]) };
    if (st.pending) return { kids: box('action', says(`${st.pending.card.name}: tap a card with a number`)) };
    if (st.over) return { kids: null };
    // the last round is a race: nobody banks. Keep digging until you lead; once you lead, wait (digging on only risks the lead)
    const last = !!(x.run && st.board && st.board.final), best = x.run ? (Board.marker(x.run.board, x.run.me, 'best') || { n: 0 }).n : 0, past = last && st.board.lead && Math.max(st.monstersDug, st.survived) > best, l = last && leader(x.run, st), ff = !!x.old && !!x.old.ff, others = !!(x.m && !x.duel && Match.botIds(x.m).some(id => { const r = x.m.runs[id]; return r.dig && !r.dig.over; }));
    const say = !last ? (can.bank ? 'Tap your Mine deck to dig, or Bank to keep your gems' : 'Tap the Mine to dig') : st.board.allOut ? 'You are winning. Keep digging to push your score higher, but a BOOM now costs you this score: only your best from earlier rounds would count. Or see the result.'
      : st.board.lead ? (past ? `You are in the lead with ${(l || {}).n}. Keep digging to push it higher, or wait to see if everyone else goes BOOM.` : `You are in the lead with ${(l || {}).n}. Try to get one past it.`) : l ? `${l.name} ${l.is} in the lead with ${l.n}. Try to beat that score.` : 'The last round: nobody banks. Dig until you are in the lead.';
    const nil = st.last && idle(st, st.last);          // (the card just dug did nothing: why, right beside it)
    return { kids: box('action', [says(nil ? nil + (last ? '.\n' + say : '') : say), past && others && btn('btn alt ffbtn', ff ? 'Fast-forwarding…' : 'Fast-forward your opponents', Object.assign({ off: ff }, tap(x, 'hurry'))), last && st.board.allOut && btn('btn go', 'See the result', tap(x, 'hold'))]) };
  }
  // the Dig is over: BOOM! or Banked!
  function overPart(x, st) {
    if (!st.over) return null; const boom = st.over.kind === 'boom', s = Dig.score(st), fx = !!x.S.fx && x.S.fx.dig === digOf(st) && !x.S.fx.over, run = x.run, last = !!run && !!(st.board && st.board.final), big = n => inl('', ic('gem'), { style: {} });
    const what = btn('whatbtn boomwhat', 'What is this?', tap(x, 'term', { k: 'boomthis' })); let next, words;
    if (run) {
      const moved = x.duel && x.m.moved[run.me], both = x.duel && Duel.bothOver(x.m), wait = x.duel && (moved || !both) || !!x.S.held;
      next = box('row2', btn('btn go' + (wait ? ' waiting' : ''), x.duel ? (moved || x.S.held ? 'Waiting for the other player…' : !both ? 'Waiting for the other player to finish…' : last ? 'See the result' : 'Continue') : last ? 'See the result' : 'To Leaderboard', Object.assign({ off: wait }, tap(x, 'next'))));
      words = box('big gemsbig', [!last && [inl('b', String(s.total)), ' ', ic('gem'), '\n'], inl('b', String(st.survived)), ` Monster${st.survived === 1 ? '' : 's'} survived`, st.over.capped ? box('para', 'As far as a Dig goes.') : last && (st.over.looped ? box('para', 'Your Mine only goes round in a loop, so your Dig ends here.') : '\nEveryone else is out')]);
    } else {
      const best = x.play && x.play.best;
      next = [!boom && best && box('note', `Best so far: ${best.now.survived} Monsters survived${best.newSurvived ? ' (new!)' : ''} · ${best.now.gems} gems banked${best.newGems ? ' (new!)' : ''}`), box('row2', [btn('btn go', 'New Dig, same kit', tap(x, 'redig')), btn('btn alt', 'Choose a kit', tap(x, 'rekit'))])];
      words = box('big gemsmid', [inl('b', String(s.total)), ' ', ic('gem'), ` (${s.geodes} from Geodes, ${s.monsters} from Monsters)\n`, inl('b', String(s.survived)), ` Monster${s.survived === 1 ? '' : 's'} survived`]);
    }
    return boom ? x.t.full([explosion(), box('h2', 'BOOM!'), box('obody', [what, next])], { look: 'over boom' + (fx ? ' fx' : ''), back: '#7a180a', key: x.key('over') }) : x.t.full([fx && confetti(16), box('h2', run && last ? (st.over.looped || st.over.capped ? 'Dig over' : 'In the lead!') : 'Banked!'), box('obody', [words, next])], { look: 'over' + (fx ? ' fx' : ''), key: x.key('over') });
  }
  function digPanel(x) {
    const { st, S } = x, can = Dig.can(st), f = st.fight, final = !!(st.board && st.board.final), won = !!f && f.defeat && f.phase === 'after' && !st.over && !st.pending && !inAir(x, st);          // (a Monster you have defeated needs no "continue": tapping the Mine to dig on, or the Bank, is how you go on)
    const live = can.dig || won, bank = can.bank || (won && !final), gems = st.geodeGems + st.monsterGems, known = st.mine.slice(0, st.known), a = action(x, st, can), waits = !!f && f.phase === 'before' && !st.over;
    const g = groups(x, st), n = g.list.reduce((k, q) => k + q.length, 0), z = fit(x, n, g.list.length > 1, g.lying), row = [];
    g.list.forEach((q, i) => { if (i) row.push(box('tsep')); row.push(...q); }); if (z.rows === 2 && z.lap) { const c = row.filter(q => q.is === 'button')[z.per]; if (c) c.style = Object.assign({ marginLeft: '0px' }, c.style); }
    // the Mine: a deck of cards, the same size as the cards you dig. Cards you can see coming are on top, face up; past the bottom, the gauntlet's next Monster
    const top = st.mine.length ? (known[0] ? card(x.t, known[0], 1) : back()) : card(x.t, Dig.peekBonus(st), 1);
    const mine = box('stack', [btn('deck' + (live ? ' live' : '') + (waits ? ' rolling' : '') + glows(x, 'deck'), [sized(top, 'var(--ca)'), known.length > 1 && box('nextup', known.slice(1, 6).map((c, i) => box('', `${i + 2} · ${c.name}`, { style: { '--c': D.types[c.type].color } })))], Object.assign({ key: x.key('deck'), off: !live, label: `Mine, ${st.mine.length} cards` }, tap(x, 'dig'))),
      btn('pilestrip', `${st.mine.length} left`, Object.assign({ label: `${st.mine.length} cards left in the Mine. Tap to see what is left` }, tap(x, 'pile'))), !won && a.die]);
    const bankPile = x.run && final ? null : box('piles', btn('pile bankp' + (bank ? ' live' : ''), [box('bword', 'Bank'), box('gemline' + (S.fx && S.fx.dig === digOf(st) && gems > S.fx.gems ? ' fx-bump' : ''), [String(gems), ic('gem')], { key: x.key('gems' + gems) })], Object.assign({ off: !bank }, tap(x, 'bank'))));
    x.over.push(overPart(x, st));          // (a BOOM! that just happened shakes: theme.js)
    return box('pmain', box('ptable' + (waits ? ' await-roll' : ''), [drill(x, st, can), box('tableau' + (z.rows === 2 ? ' two' : ''), row),
      box('mat', [mine, box('dugz', box('slot' + (st.discard.length ? ' stacked' : ''), dugCard(x, st))), box('dicez', a.kids), bankPile])], { key: x.key('ptable'), style: { '--ca': z.s, '--cb': z.s, '--ov': z.over } }));
  }

  // ---------------- the main menu, New game, More, the cards, Practice ----------------
  const field = (t, value, input, o) => t.field(value, input, Object.assign({ plain: true }, o));
  const playOf = t => { const p = t.v.play; return p && p.st ? p : null; }, going = t => (t.saved && !t.v.dropped) || !!playOf(t);          // (a game in progress, or a practice Dig you left)
  const REPLACE = '**Tap again to replace your game**';
  const goTo = (t, at) => { t.v.at = at; Object.assign(t.v.s[0], { zoom: null, help: false, menu: false, say: null }); };
  // the picture: the game in motion, reduced to its bones. A deck flips one card at a time into the same spot: gems go in the Bank, a Monster knocks Health down. One loop ends in a bank, the next in BOOM
  const LOOPS = [{ cards: ['g', 'g', 'g', ['A', 1], 'g', ['B', 1]] }, { cards: ['g', ['A', 2], 'g', ['B', 2], ['A', 3]], boom: true }], DECK = A.ALL.filter(c => c.deck === R.startingDeck && c.type !== 'Power').reduce((n, c) => n + (c.count || 1), 0) || 30;
  const heroStart = loop => ({ loop, i: 0, hp: R.start.heart, gems: 0, met: 0, n: 0, card: null, was: null, wait: loop.first ? 900 : 700 });
  function heroStep(h) {          // -> the next moment of it, and how long that one lasts
    const L = LOOPS[h.loop], next = Object.assign({}, h, { n: h.n + 1, hit: null, hurt: false });
    if (h.banner) return Object.assign(heroStart((h.loop + 1) % 2), { n: h.n + 1, wait: 700 });
    if (h.hit) { const hp = h.hit.hp; return Object.assign(next, { hp, met: h.met + 1, hurt: true, banner: hp ? null : 'boom', wait: hp ? 1500 : 2800 }); }
    if (h.lands) return Object.assign(next, { lands: 0, hit: { by: h.lands, hp: Math.max(0, h.hp - h.lands) }, wait: 900 });
    if (h.i >= L.cards.length) return Object.assign(next, { banner: 'bank', gems: h.gems + h.met, met: 0, total: h.gems + h.met, wait: 2800 });
    const c = L.cards[h.i], gem = c === 'g', m = gem ? null : A.STARTERS['AB'.indexOf(c[0])];
    return Object.assign(next, { i: h.i + 1, was: h.card, card: gem ? { gem: h.i + 1 } : { set: c[0], step: c[1] } }, gem ? { gems: h.gems + 1, wait: 1100 } : { lands: L.boom ? [3, 4, 5][h.met] : (Engine.damageSteps(m.text) || [])[c[1] - 1] || c[1], wait: 1000 });          // (a Monster takes its time: it lands, we look at it, then its damage flies from the card to the Health track and the marker steps down)
  }
  function hero(t) {
    const h = t.v.hero || heroStart(0), geode = A.ALL.find(c => c.type === 'Treasure'), room = t.measure('heroart') || { w: 560, h: 620 }, K = seatScale(t).K, left = DECK - h.i, k = Math.max(1, Math.ceil(left / 3));
    const face = q => sized(q.set ? card(t, A.STARTERS['AB'.indexOf(q.set)], 1, { step: q.step }) : card(t, geode, 1, { gem: q.gem }), .8, 'hcard'), at = n => [23 + n * 47 + 22, 31], move = ([a, z], s, o) => ({ transform: `translate(${a}px, ${z}px) translate(-50%, -50%) scale(${s})`, opacity: o });
    return box('hero-art', box('hero-stage hero2', [
      box('htrack' + (h.hurt ? ' hurt' : ''), Array.from({ length: R.caps.heart + 1 }, (_, i) => box('hc' + (i === h.hp ? ' now' : i < h.hp ? ' lit' : ''), String(i)))),
      box('hdeck', [box('hlayers', Array.from({ length: k }, (_, i) => box('', null, { style: { transform: `translate(${((k - 1 - i) * 1.5).toFixed(1)}px,${((k - 1 - i) * 1.7).toFixed(1)}px)` } }))), back(), box('hcnt', String(left))]),
      box('hslot', h.card && [h.was && box('under', face(h.was)), (d => (h.card.set ? box('landing', d) : d))(Object.assign(drawn(face(h.card), sized(back(), .8, 'hcard')), { key: 'hero' + h.loop + '-' + h.i }))]),
      box('hbank', [box('hgems' + (h.card && h.card.gem && !h.hit ? ' bump' : ''), String(h.gems), { key: 'herogems' + h.gems }), ic('gem'), small('Bank')]),
      box('hbanner' + (h.banner ? ' show ' + h.banner : ''), h.banner && box('', h.banner === 'boom' ? 'BOOM!' : ['Banked! ' + h.total, ic('gem')])),
      h.hit && box('hdmg', [ic('damage'), '−' + h.hit.by], { key: 'herohit' + h.n, enter: { ms: 1000, ease: 'ease-in-out', keys: [move([410, 240], .5, 0), Object.assign(move([410, 240], 1.25, 1), { offset: .2 }), Object.assign(move([410, 240], 1.1, 1), { offset: .35 }), Object.assign(move(at(h.hit.hp), 1, 1), { offset: .88 }), move(at(h.hit.hp), .6, 0)] } })],
    { style: { '--k': Math.max(.3, Math.min(room.w / 560, room.h / 620)).toFixed(3) } }), { key: 'heroart' });
  }
  const seatScale = t => { const K = Math.min(1, t.H / D.screen.designHeight); return { K }; };
  function menuPanel(t) {
    const on = going(t), mine = playOf(t), g = on && !mine && t.savedGame(), two = !!(g && g.state && g.state.mode === 'duel'), run = g && !two && g.state && g.state.m && Match.human(g.state.m);
    const best = t.keep('ddb.bestgame.v1', null);
    // one circle per round: filled for the rounds you have finished, ringed for the one you are in
    const pips = run && box('pips', Array.from({ length: run.rounds }, (_, i) => box('pip' + (i < run.round - 1 ? ' on' : i === run.round - 1 ? ' now' : ''))), { label: `Round ${Math.min(run.round, run.rounds)} of ${run.rounds}` });
    return box('home', [t.library('libback'), box('homegrid', [hero(t), box('homemenu', [
      box('h1 logo', [box('l1', 'Dig Dig'), box('l2', ['BOOM!', box('', '✦')], { style: { animationDelay: t.v.pulse } })], { style: t.v.logo ? { animation: 'none' } : {} }), box('para tagline', 'Strap into a drill and launch yourself toward the center of the earth!'),
      t.stack([on && btn('mode primary t-camp', [b('Continue'), two ? box('cmode', 'Two players') : pips], mine ? { run: t => goTo(t, mine.at || 'dig') } : { do: 'continue' }),
        { is: 'button', look: 'mode' + (on ? '' : ' primary'), text: on ? '**New game**' : '**Play**', key: 'newgame', confirm: on ? REPLACE : undefined, run: t => goTo(t, 'mode') },
        [btn('ghost', 'How to play', { run: t => { t.v.s[0].help = true; } }), btn('ghost', 'Settings', { do: 'settings' })],
        [t.achievements('ghost', { inline: true }), btn('ghost', 'The cards', { run: t => goTo(t, 'cards') })],
        [best && btn('ghost', 'Best game', { run: t => { try { t.v.best = Match.load(A.ALL, best.match); t.v.s[0] = blank(); t.v.at = 'done'; } catch (e) { t.v.best = null; } } }),          // (a card has changed since: it cannot be shown)
          { is: 'button', look: 'ghost', key: 'practice', text: 'Practice', confirm: on ? REPLACE : undefined, run: t => { if (t.saved && !t.v.dropped) { t.store.del('game'); t.v.dropped = true; } t.v.play = Object.assign(newPlay(), t.v.play, { st: null, at: 'setup' }); savePlay(t); goTo(t, 'setup'); } }].filter(Boolean)]),
    ])]), t.credits()]);
  }
  const headed = (title, look, words) => box('shead', [btn('chip back', words, { run: t => goTo(t, look) }), box('h2', title)]);
  function modePanel(t) {
    const teach = t.v.teach === undefined || t.v.teach === null ? firstEver(t) : t.v.teach;
    return box('panel setup modepick', [headed('New game', 'menu', '‹ Main menu'), box('scroll', [box('modelist', [
      btn('modebtn', [b('Play the AI'), box('', `Compete against ${D.ai.opponents.length} AI opponents`)], { go: t => { t.save('ddb.teach', teach ? 1 : 0); t.save('ddb.played', 1); t.save('ddb.solo.save.v1', null); return { players: [{ kind: 'human', name: 'You' }] }; } }),
      btn('modebtn', [b('Two players'), box('', 'One iPad, sitting across from each other')], { run: t => goTo(t, 'duelnames') }),
      btn('modebtn', [b('Play online'), box('', 'Two players, each on your own device')], { do: 'versus' })]),
      btn('teachbox', [box('tick', teach ? '✓' : ''), box('', 'Teach me how to play')], { mid: true, on: teach, run: t => { t.v.teach = !teach; } })])]);
  }
  // two players: each types a name (the top half is turned round for the player opposite); the names are remembered for next time
  function namesPanel(t) {
    const names = t.v.names || (t.v.names = Object.assign({}, t.keep('ddb.duel.names', null))), half = (id, i, look) => box('nhalf ' + look, [box('ndot', null, { style: { background: D.table.playerColors[i] } }), box('ncap', `Player ${i + 1}: type your name`), field(t, names[id] || '', (t, w) => { names[id] = w; }, { look: 'ninput', max: 12, hint: `Player ${i + 1}`, key: 'name-' + id })]);
    return box('panel setup namepick', [half('p2', 1, 'top'), box('nmid', [btn('chip back', '‹ Back', { run: t => goTo(t, 'mode') }), btn('btn go', 'Start game', { go: t => { t.save('ddb.duel.names', names); t.save('ddb.solo.save.v1', null); return { players: ['p1', 'p2'].map((id, i) => ({ kind: 'human', name: (names[id] || '').trim() || `Player ${i + 1}` })) }; } })]), half('p1', 0, 'bottom')]);
  }
  function cardsPanel(t) {
    const only = t.v.only || 'all', types = Object.keys(D.types), wide = t.W - 64, usual = wide < 460 ? 195 : 250, many = Math.max(1, Math.round((wide + 16) / (usual + 16))), s = Math.floor(((wide + 16) / many - 16) / 2.5) / 100, first = R.beyond.firstDamage, cell = (c, o) => box('cell', card(t, c, s, Object.assign({ even: true }, o)));
    const list = A.ALL.filter(c => Dig.supported(c) && (only === 'all' || c.type === only)).sort((p, q) => types.indexOf(p.type) - types.indexOf(q.type)), more = only === 'all' || only === 'Monster' ? Array.from({ length: 4 }, (_, i) => ({ id: 'BONUS-' + (first + i), name: 'Gauntlet Monster', type: 'Monster', number: null, deck: 'Bonus', count: 1, text: `{damage} ${first + i}`, bonus: true, damageNow: first + i, uid: -(first + i) })) : [];          // (and the Monsters from beyond the Mine: one card for each damage)
    return box('allcards', [box('cardshead', [btn('chip back', '‹ Main menu', { run: t => goTo(t, 'menu') }), box('h1', 'The cards')]), box('filters t-choice', ['all', ...types].map(k => btn('chip', k === 'all' ? 'All' : A.typeName(k), { opt: true, on: only === k, run: t => { t.v.only = k; } }))),
      box('dir', box('cells', [...list, ...more].map(c => (c.type === 'Treasure' ? D.gems.map((g, i) => cell(c, { gem: i })) : cell(c)))))], { key: 'allcards' });
  }

  // Practice: one Dig with any cards, on this device only (it is not a game the engine keeps)
  const newPlay = () => ({ st: null, kit: [], kitSize: R.soloKit, start: Object.assign({}, R.start), seed: undefined, tab: 'Power', at: 'setup' }), KINDS = ['Power', 'Ongoing', 'Consumable', 'Immediate'], boosters = A.ALL.filter(c => c.deck === 'Booster' && KINDS.includes(c.type) && !c.cantStart && Dig.supported(c));
  const savePlay = t => { const p = t.v.play; t.save('ddb.solo.save.v1', p && p.st ? { v: 2, panel: p.at, match: null, run: null, st: Dig.save(p.st), opp: true, bests0: null, kit: p.kit, kitSize: p.kitSize, start: p.start, rounds: RN.rounds } : null); };
  function startPlay(t) { const p = t.v.play; p.st = Dig.start(A.ALL, p.kit.map(id => A.ALL.find(c => c.id === id)).filter(Boolean), { start: p.start, seed: p.seed }); p.undo = null; p.best = null; p.at = 'dig'; t.v.s[0] = Object.assign(blank(), { fx: seen(p.st) }); t.v.at = 'dig'; savePlay(t); }
  const leavePlay = t => goTo(t, 'menu');
  function undoPlay(t) { const p = t.v.play; if (!undoReady(seat(t, 0))) return; p.st = Dig.load(A.ALL, JSON.parse(JSON.stringify(p.undo.snap))); p.undo = null; Object.assign(t.v.s[0], { fx: null, confirm: null, pick: null, zoom: null, gloss: null }); savePlay(t); }
  // after a tap in it: what is new on the table, a step to take back, your best so far
  function afterPlay(t, snap, log, was) {
    const p = t.v.play, st = p.st, S = t.v.s[0]; if (!st || t.v.at !== 'dig') return; if (was && was.dig === digOf(st) && JSON.stringify(was) !== JSON.stringify(seen(st))) S.fx = was;
    if (snap && st.log.length !== log) p.undo = { snap, dig: digOf(st) };
    if (st.over && !p.best) {
      const old = t.keep('ddb.solo.best', null) || { survived: 0, gems: 0 }, s = Dig.score(st), now = { survived: Math.max(old.survived, s.survived), gems: st.over.kind === 'bank' ? Math.max(old.gems, s.total) : old.gems };
      t.save('ddb.solo.best', now); p.best = { now, newSurvived: now.survived > old.survived, newGems: now.gems > old.gems };
    }
    savePlay(t);
  }
  ACT.redig = (x, d, t) => { x.play.seed = undefined; startPlay(t); }; ACT.rekit = (x, d, t) => { x.play.at = 'setup'; savePlay(t); goTo(t, 'setup'); };
  function setupPanel(t) {
    const p = t.v.play || (t.v.play = newPlay()), shown = boosters.filter(c => c.type === p.tab), inKit = k => p.kit.filter(id => (boosters.find(c => c.id === id) || {}).type === k).length, set = f => ({ run: f });
    const step = (v, f) => t.stepper(v, { run: () => f(-1) }, { run: () => f(1) }, 'steps'), stat = (k, name) => [ic(k === 'reroll' ? 'extraroll' : k), ` ${name} `, step(p.start[k], d => { p.start = Object.assign({}, p.start, { [k]: clamp(p.start[k] + d, k === 'heart' ? 1 : 0, R.caps[k]) }); })];
    const piece = c => { const ty = D.types[c.type], on = p.kit.includes(c.id); return btn('piece' + (on ? ' sel' : ''), [box('h', [pic('sym', ty.icon), box('', c.name), on && box('tg', '✓ in kit'), c.number !== null && box('n', String(c.number))]), box('tx', words(c.text))], { key: 'kit-' + c.id, style: { '--c': ty.color, '--on': ty.on }, run: () => { p.kit = on ? p.kit.filter(id => id !== c.id) : p.kit.length < p.kitSize ? [...p.kit, c.id] : p.kit; } }); };
    return box('panel setup', [headed('Practice: choose your Starter Kit', 'menu', '‹ Main menu'), box('scroll', [
      box('para note', `Your Mine is the ${DECK} Starting cards. Pick Booster cards to start this Dig with: they are the first cards you dig, in the order you pick them.`),
      box('tabs', [KINDS.map(k => btn('chip', `${A.typeName(k)} (${boosters.filter(c => c.type === k).length})${inKit(k) ? ` · ${inKit(k)} in kit` : ''}`, Object.assign({ on: p.tab === k }, set(() => { p.tab = k; })))), box('note kitsize', ['Kit size ', step(p.kitSize, d => { p.kitSize = clamp(p.kitSize + d, 0, 8); p.kit = p.kit.slice(0, p.kitSize); })]),
        btn('chip', 'Random kit', set(() => { const pool = boosters, r = Dig.makeRng(); p.kit = []; while (p.kit.length < Math.min(p.kitSize, pool.length)) { const c = pool[Math.floor(r() * pool.length)]; if (!p.kit.includes(c.id)) p.kit.push(c.id); } })), btn('chip', 'Clear', set(() => { p.kit = []; }))]),
      box('grid', shown.map(piece)),
      t.fold('Where your tracks start', [box('para note', `A Dig starts at Health ${R.start.heart}, Extra Rolls ${R.start.reroll}, Grit ${R.start.grit}. Change them here for your practice Dig.`), box('para bigicons', [stat('heart', 'Health'), ' \u00a0 ', stat('reroll', 'Extra Rolls'), ' \u00a0 ', stat('grit', 'Grit')]),
        box('para note', ['Seed: a number you choose. The same number gives the same Mine and dice. Leave it empty for a random Dig: ', field(t, p.seed === undefined ? '' : String(p.seed), (t, w) => { p.seed = w.trim() === '' ? undefined : Number(w) >>> 0; }, { look: 'seed', digits: true, key: 'seed' })])], { look: 'testing', key: 'testing' })]),
      box('foot', [btn('btn go', `Start the Dig${p.kit.length ? ` with ${plural(p.kit.length, 'kit card')}` : ''}`, set(t => startPlay(t))), box('note', `${p.kit.length} of ${p.kitSize} chosen`)])]);
  }
  // the first drawing of the front: where you were. A practice Dig you left comes back (a reload puts you straight back in it; a fresh visit shows Continue)
  function arrive(t) {
    const old = t.saved ? null : t.keep('ddb.solo.save.v1', null), way = typeof performance !== 'undefined' && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; let back = null;
    if (old && old.v === 2 && !old.match && !old.run && old.st) try { back = Object.assign(newPlay(), { st: Dig.load(A.ALL, old.st), kit: old.kit || [], kitSize: old.kitSize, start: old.start, at: old.panel === 'setup' ? 'setup' : 'dig' }); } catch (e) { back = null; }
    t.v.play = back; t.v.at = t.v.at || (back && (!way || way.type !== 'navigate') ? back.at : 'menu');
  }
  const FRONT = { menu: menuPanel, mode: modePanel, duelnames: namesPanel, setup: setupPanel, cards: cardsPanel };
  const PULSE = Date.now();
  function front(t) {
    const v = t.v; if (!v.at) arrive(t);
    if (v.at !== 'menu') { v.hero = null; if (v.shown) v.logo = true; v.shown = false; } else if (!v.shown) { v.shown = true; v.pulse = `-${(Date.now() - PULSE) % 4500}ms`; }          // (the title slides in once; its pulse is one clock, wherever you have been)
    if (v.at === 'cards') return cardsPanel(t);
    return seatView(t, 0);
  }

  // ---------------- one seat's screen, and the table ----------------
  const colourOf = x => x.run.board.players.find(p => p.id === x.run.me) || {};
  function seatView(t, i) {
    const x = seat(t, i), { S, run } = x; x.over = []; if ((run || (x.play && x.panel === 'dig')) && !t.v.best) tell(x);
    const body = t.front && FRONT[x.panel] ? FRONT[x.panel](t) : x.panel === 'board' ? boardPanel(x) : x.panel === 'done' ? donePanel(x) : x.panel === 'prep' ? prepPanel(x) : digPanel(x);
    const pause = t.menuButton(tap(x, 'menu')), bare = t.front ? x.panel !== 'dig' : x.panel === 'done';
    const bar = bare ? null : x.both ? null : x.panel === 'dig' ? box('pbar', [pause, run ? box('lb', strip(x, run, x.st), Object.assign({ label: 'Leaderboard' }, tap(x, 'lbopen'))) : box('pgrow')]) : box('pbar slim', pause);
    const play = box('play' + (x.K < 1 ? ' scaled' : '') + (x.panel === 'dig' ? ' digging' : ''), [bar, body, x.over, popups(x), x.both && box('duelname', [box('dot', null, { style: { background: colourOf(x).color } }), colourOf(x).name])],
      { key: x.key('seat'), style: { width: px(x.w / x.K), height: px(x.h / x.K), transform: x.K < 1 ? `scale(${x.K})` : undefined, '--k': x.K, '--in': x.K, '--vh': px(x.vh / 100), '--vw': px(x.vw / 100) } });
    return box('camera', play, { key: x.key('view') });
  }
  function screen(t) {
    const list = here(t); if (!gameOf(t.view)) return null; if (list.length < 2) return seatView(t, list[0]);
    const m = gameOf(t.view), side = aside(t), full = m.stage === 'dig', pause = t.menuButton({ run: t => { t.v.menu = true; t.v.sure = false; } }), room = (i, look) => { const q = t.measure('room' + i) || { w: t.W, h: t.H / 2 - 30 }; return box('seatbox ' + look, box('duelseat', seatView(t, i), side ? { style: { width: px(q.h), height: px(q.w) } } : {}), { key: 'room' + i }); };
    const shows = m.runs.p1, close = { run: t => { t.v.menu = false; } };
    return box('duel' + (side ? ' side' : ''), [room(1, 'top'), box('duelband ' + (full ? 'full' : 'slim'), box('pbar' + (full ? '' : ' mid'), [pause, full && box('lb', strip({ t, m }, Object.assign({}, shows, { me: '' }), null), { label: 'Leaderboard' })], side ? { style: { width: px(t.H - 16) } } : {})), room(0, 'bottom'),
      t.v.roll && box('duelroll', [rolls('escape', 'escape' + t.v.roll.key, t.v.roll.n), box('rolltxt', ['Escape Bonus: ', b(t.still() || t.rolled('escape' + t.v.roll.key) ? String(t.v.roll.n) : '…', 'in'), (t.v.roll.n === 1 ? ' gem' : ' gems') + ' for everyone who banked'])], { key: 'duelroll' }),
      t.v.menu && [box('duelmenuback', null, Object.assign({ key: 'duelmenuback' }, close)), box('duelmenu', [btn('', 'Back to the game', Object.assign({ mid: true }, close)), t.menu([].concat(full && here(t).map(i => seat(t, i)).map(x => btn('', `Undo: ${colourOf(x).name}`, { key: x.key('undo'), off: !undoReady(x), run: t => { t.v.menu = false; act(t, x.i, 'undo', {}); } })), btn('', 'Settings', { do: 'settings' }), t.menuRows(['engine'], '').map(q => Object.assign(q, { also: t => { t.v.menu = false; } })), { is: 'button', text: 'Main menu', key: 'leave', confirm: 'Tap again to leave the game', do: 'home', also: t => { t.v.menu = false; } }).filter(Boolean)), small('Your game is kept: Continue brings you back.')], { key: 'duelmenu' })]]);
  }

  // ---------------- what goes on by itself ----------------
  const waiting = x => { const { S } = x; return !!(S.menu || S.help || S.ffNote || busted(x).length || S.tip || peekOpen(x) || finalUnread(x)); };
  function cueFor(x) {
    const { S, t } = x, a = S.anim, busy = S.menu || S.help || S.say || S.lbHelp || (S.tip && x.panel === 'board') || t.v.menu;
    if (x.panel === 'prep' && tallying(x)) { const n = tallyOf(x), after = { 0: [1, 1100], 1: [2, 900], 2: [4, 900], 4: [5, 1900], 5: [6, 1300] }[n]; const quick = x.t.v.s[x.i].tally.fast; return { key: x.key('tally' + x.run.round + '-' + n + (quick ? 'f' : '')), waits: true, ms: after[1] * (quick ? .4 : 1), run: () => { const q = x.t.v.s[x.i].tally; if (q && q.stage === n) q.stage = after[0]; } }; }
    if (!a || busy || (x.panel !== 'board' && x.panel !== 'done')) return null;
    const an = animOf(x, a), last = an.events[an.k - 1]; if (an.k >= an.events.length) return null;
    const beat = a.fast ? 120 : 480, ms = an.k === 0 ? (a.first ? beat * 2 : beat) : last && last.k !== 'move' ? beat * 2.6 : beat;          // (a bank or a BOOM! stays for a moment)
    return { key: x.key('replay' + a.round + '-' + an.k + (a.fast ? 'f' : '')), waits: true, ms, run: t => { const S = t.v.s[x.i], a = S.anim; if (!a) return; const e = an.events[an.k]; if (e && e.id !== x.run.me && !a.fast) t.sound({ boom: 'boom', bank: 'bank' }[e.k] || 'piece', { far: true }); S.anim = Object.assign({}, a, { k: Math.min(a.k, an.events.length) + 1 }); } };          // (the others' Digs, from across the table)
  }
  const placeOf = x => ({ dig: 'dig', prep: x.panel === 'prep' && prepNow(x).step === 'kit' ? 'kit' : 'pack', board: 'board', done: 'done', menu: 'menu', mode: 'mode', duelnames: 'duelnames', setup: 'setup' }[x.panel] || null);
  const NS = 'look-ddb.', best = t => {          // the finished game with the highest final score is kept, with its whole Leaderboard, so you can look at each round and watch it again
    if (t.front || !t.view || !t.view.old || isDuel(t.view)) return; const m = gameOf(t.view); if (!m.result || t.v.kept === m.seed) return; t.v.kept = m.seed;
    const score = m.result.bests.me || 0, old = t.keep('ddb.bestgame.v1', null); if (!old || score > old.score) t.save('ddb.bestgame.v1', { v: 1, score, won: !!m.result.human, at: Date.now(), match: Match.save(m) });
  };

  return {
    buttons: { main: ['go', 'primary', 'takedmg', 'bankp'], small: { duo: 'two players share the screen, half of it each, and the title stands beside these' }, cards: { modebtn: 'a way to play, with a line that explains it' },
      pieces: { pcard: 'a card you hold', pack: 'a Booster Pack to open', piece: 'a card to put in the kit', pickcard: 'a card to pick', tcard: 'a card on the table', mcard: 'a card dug up', deck: 'the Mine, to dig from', pilestrip: 'how many cards are left, on the Mine', tlab: 'the sign of a track', track: 'a track on your board', wordtap: 'a word in a sentence', t: 'a part of the sum on the Booster Pack page', rollgo: 'the die, to roll' } },
    art: A.art, css: typeof DigDigBoomTheme === 'undefined' ? '' : DigDigBoomTheme, vars, front, screen,
    frontCue: t => (t.v.at === 'menu' && !t.v.s[0].help ? (h => ({ key: 'hero' + h.loop + '-' + h.n, ms: h.wait, run: t => { t.v.hero = heroStep(h); } }))(t.v.hero || Object.assign(heroStart(0), { wait: 900 })) : null),
    cue: t => (!t.view.old ? null : [t.v.roll && { key: 'roll' + t.v.roll.key, ms: 3400, run: t => { t.v.roll = null; const m = gameOf(t.view); for (const i of here(t)) if (t.v.s[i].held) showBoard(t.v.s[i], m.runs[idOf(t.view, i)]); } }, ...here(t).map(i => cueFor(seat(t, i)))].filter(Boolean)),
    won(t) { if (!t.view || !t.view.old) return null; const m = gameOf(t.view), list = here(t); if (!m.result || !list.some(i => seat(t, i).panel === 'done')) return null;
      const w = m.result.winner, mine = list.some(i => idOf(t.view, i) === w), x = seat(t, list[0]); return { key: 'end' + m.seed, lost: !w || !mine, words: list.length > 1 ? (x.run.board.players.find(p => p.id === w) || { name: 'You' }).name + ' wins!' : 'You win!', note: 'The Crown is yours!' }; },
    after: (t, mv, before) => follow(t, before), fresh: (t, before) => follow(t, before), drawn: best, errors: () => '',
    paused: t => !!t.view && !!t.view.old && (t.v.menu || here(t).some(i => waiting(seat(t, i)))),
    motion: { ms: t => (t.v.s.some(S => S.anim && S.anim.fast) ? 75 : 300), easing: 'cubic-bezier(.4,.1,.3,1)', above: 5, only: (piece, t) => t.v.s.some(S => S.anim) && /^(disc|chip)/.test(piece) },
    // a tap skips what still moves, a pack that is torn open too; not with two at one iPad, where the other one may be watching it. The sums after a Dig and the Leaderboard have their own way to skip (waits)
    rush: { when: t => here(t).length < 2, also: '.flypack, .tpack, .tpack *, .tear *, .pcard.deal, .flipcard, .tcard.arrive, .pop, .landing, .sweepcard' },
    // one table, everything in its own spot (Patrick, 2026-12-27): left to right the Booster Packs, your Starter Kit, your Mine, the Leaderboard; the next round sweeps all the way back left.
    // The main menu and the end are the table from above; on the main menu New game is to the right, More to the left, Practice beyond it
    camera: { places: { pack: { x: 0, y: 0, name: 'Booster Packs' }, kit: { x: 1, y: 0, name: 'Starter Kit' }, dig: { x: 2, y: 0, name: 'Mine' }, board: { x: 3, y: 0, name: 'Leaderboard' }, done: { x: 0, y: -1 }, menu: { x: 0, y: -2 }, mode: { x: 1, y: -2 }, duelnames: { x: 2, y: -2 }, setup: { x: -2, y: -2 } }, above: true,
      moves: { 'board>done': 'rise', 'dig>done': 'rise', 'pack>done': 'rise', 'kit>done': 'rise', 'done>pack': 'land', 'done>kit': 'land', 'done>dig': 'land', 'done>board': 'land', 'setup>dig': 'zoom', 'dig>setup': 'zoom', 'dig>menu': 'zoom', 'menu>dig': 'zoom', 'more>done': 'zoom', 'done>more': 'zoom' },
      surface: () => 'radial-gradient(130% 75% at 50% -10%, #74401e 0%, #3a2211 36%, #1b120c 80%)', at: t => (t.front ? { 'view:0': t.v.at === 'cards' ? null : placeOf(seat(t, 0)) } : t.view.old ? Object.fromEntries(here(t).map(i => ['view:' + i, placeOf(seat(t, i))])) : null) },
    // the pack and the Starter Kit work the same way: drop a card on a place to put it there or swap, drop it anywhere else to take it out
    drag: {
      ghost: (t, piece) => { const q = /^hand(-?\d+):(\d)$/.exec(piece), x = q && seat(t, +q[2]), c = x && x.run && findCard(x, +q[1]), at = c && t.measure('offer' + q[1] + ':' + q[2]); return c ? pcard(x, c, (at ? at.w : 150) / 250, {}) : null; },
      drop(t, piece, move, target) {
        const q = /^hand(-?\d+):(\d)$/.exec(piece); if (!q) return false; const x = seat(t, +q[2]), pr = x.run.prep, uid = +q[1], kit = pr.step === 'kit', to = /^place(\d+):(\d)$/.exec(target || '');
        if (pr.step !== 'kit' && pr.step !== 'keep') return false; if (to && to[2] === q[2]) prep(x, { t: kit ? 'movekit' : 'movekeep', uid, i: +to[1] }); else if ((kit ? pr.kitPick : pr.picked).includes(uid)) prep(x, { t: kit ? 'kit' : 'pick', uid }); return false;
      },
    },
    anytime: true,
    moves: t => (!t.view.old ? [] : here(t).flatMap(i => { const x = seat(t, i), pr = x.panel === 'prep' && x.run.prep, kit = pr && pr.step === 'kit'; if (!pr || (!kit && pr.step !== 'keep')) return []; const places = kit ? pr.kitMax : Run.keepCount(x.run); return (kit ? x.run.owned : pr.offer).flatMap(c => Array.from({ length: places }, (_, k) => ({ move: 'prep', args: { t: kit ? 'movekit' : 'movekeep', uid: c.uid, i: k }, ui: { drag: x.key('hand' + c.uid), to: x.key('place' + k) } }))); })),
    // what this device kept for the game before it was on the engine: your best game, your personal bests, the names, the tips you have seen, Teach me how to play
    // against each other, each on their own iPad (Patrick, December 27, 2026)
    versus: { names: true, start(t, names) { t.save('ddb.solo.save.v1', null); return { players: names.map((n, i) => ({ kind: 'human', name: (n || '').slice(0, 12) || `Player ${i + 1}` })) }; } },
    carry: ['ddb.solo.best', 'ddb.bestgame.v1', 'ddb.duel.names', 'ddb.tips.seen', 'ddb.teach', 'ddb.played'].map(k => ['look-' + k, k]),
    tips: false, autoMoves: false, split: false,
    settings: ctx => [{ use: 'again', note: 'And Teach me how to play is ticked for the next game', run: () => { const s = ctx.store || TL.store('dig-dig-boom'); s.setJSON(NS + 'tips.seen', {}); s.setJSON(NS + 'teach', 1); s.del(NS + 'played'); } }],
    resets: [
      { id: 'game', note: 'And a practice Dig you left', keys: [NS + 'solo.save.v1', NS + 'duel.save.v1'] }, { id: 'best', label: 'Your best game', note: 'And your best practice Dig', keys: [NS + 'solo.best', NS + 'bestgame.v1'] },
      { id: 'tips', keys: [NS + 'tips.seen', NS + 'teach', NS + 'played'] }, { id: 'choices', label: 'Player names', note: 'For the two-player game', keys: [NS + 'duel.names'] }],
  };
})();
if (typeof module !== 'undefined') module.exports = DigDigBoomTable;
