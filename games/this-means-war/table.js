/* =====================================================================
   This Means WAR!: its table, laid out from the engine's parts (engine/scene.js; the board of spaces: engine/scene-map.js): the main menu,
   choosing a side, the board with its castles, units and tunnels, your hand, the battles, the reveals and the clashes, and the
   pop-ups. The computer's moves are played from here, each at its own pace. The sizes and colours are in theme.js.
   What the screen keeps (t.v): sel, what is picked on the board ({ cards } or { unit }); seen, whose turn at a shared device the cover was
   tapped away for; revN and outN, the last reveal and clash that were looked at; announced, the battle that was started; and the choices
   of a battle not yet made (bsel, idol, bpow), of a question (psel) and of a discard (dsel).
   ===================================================================== */
const ThisMeansWarTable = (() => {
  const D = GAME_DATA, E = Engine, CT = E.CT, R = D.rules, { Rivals, sideOf } = Bots;
  const col = p => D.sides[p].color, nm = p => D.sides[p].name, short = n => n.replace(/ \(.*\)$/, ''), cls = (...x) => x.filter(Boolean).join(' ');
  const act = (a, seat) => ({ move: { move: 'act', args: { a } }, seat }), big = (t, text, o, look) => t.button(text, Object.assign({}, o, { look: cls('big', look) }));
  const strong = (v, fac) => (x, y) => E.powerOf(y, fac || v.fac) - E.powerOf(x, fac || v.fac);

  // ---------------- who is looking, and what they see ----------------
  const pending = (list, n) => (list || []).find(x => x.n > n) || null;
  const battleKey = s => (s.battle ? s.battle.hex + '#' + (s.outcomes || []).length + '#' + s.turns : null);
  const seeing = (t, s) => (t.own >= 0 ? sideOf(t.view, t.own) : t.view.mode === 'ai' ? t.view.human : t.v.seen !== null ? t.v.seen : E.actor(s) || 0);
  const covered = (t, s) => { const a = E.actor(s); return t.view.mode === 'pass' && t.own < 0 && a != null && t.v.seen !== a && !(s.step === 'battle' && s.battle.stage === 'result' && t.v.seen !== null); };
  const views = new WeakMap();
  function look(t) {
    const s = t.view.g; E.use(s); const me = seeing(t, s), was = views.get(s); if (was && was.me === me) return was;
    const v = E.viewFor(s, me), x = { s, v, me, name: c => short(E.nameOf(c, s.fac)), pw: c => E.powerOf(c, s.fac) }; views.set(s, x); return x;
  }
  const placeName = k => { const cn = E.hexCastle[k]; return cn ? E.castleName(cn) : 'the field'; };

  // ---------------- a card: its strength, its name, who it beats and who beats it, and its ability written out ----------------
  function card(t, c, fac, o = {}) {
    const T = CT[c.type], f = E.FAC[fac[c.owner]] || E.FAC.basic, beats = D.cards.find(x => x.weakness === T.id), power = E.powerOf(c, fac), name = short(E.nameOf(c, fac)), copied = c.copy && D.abilities[c.copy], ab = copied ? [copied.name, copied.short] : (f.abilities || {})[c.type] || ['', ''], len = ab[0].length + ab[1].length;
    const side = (word, who, look) => t.box([t.text(word, 'small'), t.text(who, 'n')], 'cside ' + look);
    return t.card(null, Object.assign({}, o, { look: cls(o.look, c.stun && 'stunned', c.flip && 'flipped'), style: { '--cc': col(c.owner) }, kids: [
      t.box([side('Weak', T.weakness ? CT[T.weakness].name : '', 'weak'), t.text(String(power), cls('cpow', power % 1 && 'half')), side('Strong', beats ? beats.name : '', 'strong')], 'ctop'),
      t.text(name, cls('cname', name.length > 16 ? 'x2' : name.length > 11 && 'x1')), t.text(name === T.name ? '\u00a0' : T.name, 'crole'), t.box([ab[0] ? t.text(ab[0], 'n') : null, ab[1] ? t.text(ab[1]) : null], cls('cab', len > 200 ? 'a2' : len > 110 && 'a1'))] }));
  }
  const back = (t, look) => t.card(null, { look: cls('back', look) });
  // a hand in the order you left it (this screen's own: drag a card along it), the strongest first until then, new cards at its end
  const held = (t, list, v) => { const o = t.v.order, at = c => (i => (i < 0 ? 999 : i))(o.indexOf(c.id)); return list.slice().sort(strong(v)).sort((a, b) => at(a) - at(b)); };
  const reorder = (t, list) => (from, to) => { if (from < 0 || to < 0) return; const ids = list.map(c => c.id); ids.splice(to, 0, ids.splice(from, 1)[0]); t.v.order = ids; t.v.sel = t.v.was; };
  const pieceOf = c => 'card:' + c.id;
  const small = (t, list, fac, look) => t.row(list.map(c => card(t, c, fac, { look: 'small' })), look);

  // ---------------- drawings ----------------
  const INK = '#2f2418', SWORD = r => `<g transform="rotate(${r})"><path d="M0-56 7-44V14H-7V-44Z" fill="#eef2f6" stroke="#1c120a" stroke-width="3" stroke-linejoin="round"/><rect x="-22" y="14" width="44" height="9" rx="3" fill="#f2c14e" stroke="#1c120a" stroke-width="3"/><rect x="-5" y="23" width="10" height="24" rx="2" fill="#6b3a1b" stroke="#1c120a" stroke-width="3"/></g>`;
  const SHIELD = (x, c) => `<g transform="translate(${x} 62)"><path d="M0-48 40-24V16Q40 40 0 54-40 40-40 16V-24Z" fill="${c}" stroke="#f2c14e" stroke-width="5"/><path d="M-18 10v-22h8v8h8v-8h8v8h8v-8h8v22z" fill="#f4e6c3"/></g>`;
  const castle = (flag, size) => `<g transform="translate(0 -.1) scale(${size || 1})"><rect x="-.52" y="-.12" width="1.04" height=".62" fill="#d8cfb8" stroke="${INK}" stroke-width=".07"/><path d="M-.52-.12v-.24h.2v.12h.15v-.12h.34v.12h.15v-.12h.2v.24z" fill="#d8cfb8" stroke="${INK}" stroke-width=".07" stroke-linejoin="round"/><path d="M-.52.18H.52" stroke="${INK}" stroke-width=".03" opacity=".5"/><path d="M-.13.5v-.26a.13.13 0 0 1 .26 0v.26z" fill="${INK}"/>${flag ? `<path d="M0-.36V-.88" stroke="${INK}" stroke-width=".07"/><path d="M0-.88l.5.17-.5.17z" fill="#e0301e" stroke="${INK}" stroke-width=".05" stroke-linejoin="round"/>` : ''}</g>`;
  const letter = f => f.name.replace(/^The /, '').slice(0, 1);          // (on a faction's shield)
  const art = {
    hero: () => `<svg viewBox="0 0 320 120">${SHIELD(60, '#c4372a')}${SHIELD(260, '#2f6fd6')}<g transform="translate(160 60)">${SWORD(40)}${SWORD(-40)}</g></svg>`,
    castle, crest: id => { const f = E.FAC[id] || E.FAC.basic; return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 92 20V52Q92 82 50 97 8 82 8 52V20Z" fill="${f.color}" stroke="#f2c14e" stroke-width="5" stroke-linejoin="round"/><text x="50" y="66" text-anchor="middle" font-size="46" font-weight="900" fill="#fff6dc" stroke="#2f2418" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${letter(f)}</text></svg>`; }, gate: () => `<svg viewBox="-1 -1.3 2 2.2"><g transform="translate(0 .1)">${castle(false, 1.5)}</g></svg>`,
    clash: (mine, theirs, a, b) => `<circle r="1.05" class="clashring"/><text y=".12" class="clashx">⚔</text>` + [[-.62, mine, a], [.62, theirs, b]].map(([x, c, n]) => `<circle cx="${x}" cy=".72" r=".36" fill="${c}" stroke="#fff" stroke-width=".06"/><text x="${x}" y=".83" class="clashn">${n}</text>`).join(''),
  };

  // ---------------- the board ----------------
  const GRASS = ['#a9c26d', '#9bb85f', '#b6cc7c', '#8fae58'], flat = m => m.orientation === 'flat';
  // you always sit at the bottom: the board is turned when your starting castles would be at the top of it
  const turned = (m, p) => m.starts[p].reduce((n, id) => n + TL.scene.hexAt(E.parse(m.castleHex[id]), flat(m))[1], 0) < 0;
  function board(t, x, o) {
    const { v, name, pw } = x, m = E.map, supply = v.supply || [], hex = k => E.parse(k);
    const spaces = E.allHexes.map(k => {
      const [q, r] = hex(k), cn = E.hexCastle[k], c = cn && v.castles[cn], mine = c && c.owner === v.me, fed = supply.includes(cn), cut = mine && !fed && v.step !== 'flag', tun = o.tunnels.includes(k);
      return t.space([q, r], { key: k, target: 'hex-' + k, fill: !c ? GRASS[(((q * 7 + r * 13) % 4) + 4) % 4] : c.owner == null ? '#b7ad94' : c.owner === 0 ? '#e58a74' : '#7fa9e6', shine: true, look: cls(o.reach.includes(k) && 'reach', tun && 'reach tun', o.deploying && mine && fed && 'dep', cut && 'cut', c && 'cas'), label: c ? E.castleName(cn) : 'space ' + k, run: t => tapped(t, k), kids: [c ? t.art('castle', [c.flag]) : null, cut ? t.label('cut off', { y: -.55, look: 'cutx' }) : c && c.owner != null && v.step === 'play' && E.safe(v, k, 1 - c.owner) ? t.label('safe', { y: -.55, look: 'cutx safe' }) : null] });
    });
    // tunnels: a dotted line between castles close to each other; gold where you hold both ends
    const ways = m.tunnels.map(([a, b]) => t.way(hex(m.castleHex[a]), hex(m.castleHex[b]), cls('tunl', v.castles[a].owner === v.me && v.castles[b].owner === v.me && 'mine')));
    const units = Object.entries(v.units.reduce((all, u) => { (all[u.at] = all[u.at] || []).push(u); return all; }, {})).flatMap(([k, list]) => list.map((u, i) => {
      const mine = u.owner === v.me, top = u.shack ? '🛖' : u.cards && u.cards.length ? CT[u.cards.slice().sort(strong(v))[0].type].mark : '?';
      return t.counter(hex(k), { key: 'unit-' + u.id, piece: unitId(u), colour: col(u.owner), text: top, badge: u.n, shift: [(i - (list.length - 1) / 2) * .82, .46], look: cls(o.unit === u.id && 'selu', u.acted && mine && 'done', o.canMove && mine && !u.acted && 'movable'), label: `${nm(u.owner)} unit, ${u.n}`, run: t => tapped(t, k, u.id) });
    }));
    return t.map([ways, spaces, units, o.clash ? t.spot(hex(o.clash.hex), t.art('clash', [col(v.me), col(v.opp), o.clash.counts[v.me], o.clash.counts[v.opp]])) : null], { hex: flat(m) ? 'flat' : 'pointy', turned: turned(m, v.me), rim: '#6a431f', look: 'board' });
  }
  const unitId = u => `unit-${D.sides[u.owner].id}#${u.id}`;
  // a question that is answered on the board: a space, or one of the units standing there
  function askedHere(v) {
    const q = v.prompt; if (!q || q.waiting) return null; if (q.kind === 'hex') return q;
    return q.options.length && q.options.every(o => o.unit && o.hex) ? { title: q.title, cancel: q.cancel, hexes: q.options.map(o => o.hex), choice: (k, unit) => (q.options.find(o => o.unit === unit) || q.options.find(o => o.hex === k) || {}).id } : null;
  }
  // a touch on a space, or on a unit standing there
  function tapped(t, k, unit) {
    const { s, v, me } = look(t), sel = t.v.sel, mine = E.actor(s) === me, u = unit && v.units.find(x => x.id === unit), own = u && u.owner === me, pick = () => t.set({ sel: own ? { unit: u.id } : null }), play = a => t.play({ move: 'act', args: { a } });
    if (s.step === 'flag') { const cn = E.hexCastle[k]; if (mine && cn) play({ type: 'flag', castle: cn }); else if (!mine) pick(); return; }
    const here = askedHere(v); if (here) { if (here.hexes.includes(k)) play({ type: 'answer', choice: here.choice ? here.choice(k, unit) : k }); return; }
    if (s.step === 'battle') { if (t.v.retreating && mine && v.battle.retreat.includes(k)) play({ type: 'retreat', to: k }); return; }
    if (own && sel && sel.unit === u.id) { t.set({ sel: null }); return; }          // (the same unit again: never mind)
    if (s.step !== 'play' || !mine) { if (!own) t.urge(); pick(); return; }          // look inside any of your units, any time
    if (sel && sel.cards) { const cn = E.hexCastle[k]; if (cn && s.castles[cn].owner === me && v.supply.includes(cn) && sel.cards.length) play({ type: 'deploy', cards: sel.cards, castle: cn }); else t.set({ sel: null }); return; }
    const from = sel && sel.unit && v.units.find(x => x.id === sel.unit);
    if (from && !from.acted && [E.reachable, E.tunnelTo, E.flyTo].some(f => f(v, from).includes(k))) { play({ type: 'move', unit: from.id, to: k }); return; }
    pick();
  }

  // ---------------- the table ----------------
  function table(t) {
    const x = look(t), { s, v, me } = x, a = v.actor, sel = t.v.sel || {}, mine = a === me, fac = s.fac, turn = v.step === 'play' && mine, over = v.hand.length - R.handMax;
    const unit = sel.unit && v.units.find(u => u.id === sel.unit && u.owner === me), picked = (sel.cards || []).filter(id => v.hand.some(c => c.id === id)), going = unit && !unit.acted && turn;
    const ask = askedHere(v), flee = t.v.retreating && v.step === 'battle' && v.battle.retreat.length ? v.battle.retreat : null;
    const clash = v.step === 'battle' && (t.v.announced !== battleKey(s) || flee) ? { hex: v.battle.hex, counts: v.battle.counts } : null, canMove = turn && v.units.some(u => u.owner === me && !u.acted);
    const cards = n => `${n} card${n === 1 ? '' : 's'}`, waits = what => `${nm(a)} is ${what}…`;
    const status = v.step === 'over' ? (v.winner === -1 ? 'Nobody wins. Draw.' : `${nm(v.winner)} wins!`) : v.step === 'flag' ? (mine ? 'Hide your flag: tap a castle' : waits('hiding their flag'))
      : v.step === 'discard' ? (mine ? `Your hand is over ${R.handMax}: choose ${cards(over)} to lose.` : waits('choosing cards to lose')) : ask ? '▶ ' + ask.title : flee ? '🏃 Tap a glowing space' : v.step === 'battle' ? (clash ? `⚔ ${nm(v.battle.att)} attacks${E.hexCastle[v.battle.hex] ? ' ' + E.castleName(E.hexCastle[v.battle.hex]) : ''}` : '…')
        : !turn ? `${nm(a)}…` : picked.length ? (picked.length > 1 ? `${picked.length} cards: tap a castle` : 'Tap a castle') : unit ? (unit.acted ? 'Moved. Tap it again to close' : 'Tap a glowing space (tap the unit again to cancel)')
          : v.hand.length ? 'Tap cards, then a castle' : canMove ? 'Tap a unit, then where it goes' : 'Tap Resolve!';
    const toggle = id => ({ sel: (l => (l.length ? { cards: l } : null))(picked.includes(id) ? picked.filter(y => y !== id) : picked.concat(id)) }), hand = held(t, v.hand, v), ready = v.powers.filter(p => (picked.length ? picked.includes(p.card) : unit && p.unit === unit.id));
    const low = v.step === 'battle' ? null : unit ? t.box([t.text(`Cards in this unit (${unit.cards.length})`, 'small'), small(t, unit.cards.slice().sort(strong(v)), fac, 'hand')], 'unitinfo')
      : hand.length ? t.row(hand.map(c => card(t, c, fac, Object.assign({ key: pieceOf(c), piece: pieceOf(c), look: cls(picked.includes(c.id) && 'sel', v.powers.some(p => p.card === c.id) && 'hasab') }, turn ? { set: toggle(c.id) } : null))), { look: 'hand', order: reorder(t, hand), style: { '--n': hand.length } }) : t.row(t.text('No cards in hand', 'small hint'), 'hand');
    // Resolve asks once more when something could still be done
    const idle = turn && v.units.some(u => u.owner === me && !u.acted && E.reachable(v, u).length), left = [idle ? 'units that can move' : '', v.hand.length ? 'cards in your hand (they stay there)' : ''].filter(Boolean);
    // what the other side's abilities just did (theirs is over before you can see it)
    const did = (s.did || []).filter(d => d.p !== me && d.turn >= s.turns - 1 && v.step !== 'over').slice(-3);
    const phase = v.step === 'battle' ? 2 : 1, fallen = p => t.button(`Fallen ${v.fallen[p].length}`, { look: 'fallenbtn tool', style: { borderColor: col(p) }, open: 'fallen', arg: p });
    return t.screen([
      t.bar([t.menuButton(), foe(t, x)], 'topbar'),
      t.box([
        v.step === 'play' || v.step === 'flag' ? t.row(Array.from({ length: Math.min(v.oppHand, 9) }, (_, i) => t.box(null, { look: 'obk', key: i ? undefined : 'their-hand' })), { look: 'oppstrip', style: { '--fc': col(v.opp) }, label: `${nm(v.opp)}'s hand` }) : null,
        t.box(board(t, x, { unit: unit && unit.id, reach: ask ? ask.hexes : flee || (going ? E.reachable(v, unit) : []), tunnels: going && !ask ? E.tunnelTo(v, unit).concat(E.flyTo(v, unit)) : [], deploying: (turn && picked.length) || (v.step === 'flag' && mine), canMove, clash }), 'boardwrap'),
        t.col([
          t.row([t.text(`${nm(v.cur)}'s turn · ${E.FAC[fac[v.cur]].name}`, { look: 'who', style: { background: col(v.cur) } }), t.text('1 · Deploy & Move', cls('ph', phase === 1 && 'on')), t.text('2 · Resolve', cls('ph', phase === 2 && 'on'))], 'phases'),
          t.text(status, 'status'), did.length ? t.box(did.map(d => t.text(`✨ **${short(d.who)}** · ${d.ab}${d.text ? ': ' + d.text : ''}`)), { look: 'did', style: { color: col(v.opp) } }) : null,
          ask && ask.cancel ? big(t, '✕', act({ type: 'cancel' }), 'ghost') : flee ? big(t, 'Cancel: stay and play the card', { set: { retreating: false } }) : clash ? big(t, 'Start battle', { set: { announced: battleKey(s) } }, 'go') : low,
          turn && !clash && !ask && ready.length ? t.row(ready.map(p => t.button(`✨ ${p.name}`, Object.assign({ look: 'chip pw tool', key: 'use-' + p.ability + p.card }, act({ type: 'power', ability: p.ability, card: p.card })))), 'tools') : null,
          turn && !clash && !ask ? big(t, 'Resolve!', Object.assign({ key: 'resolve' }, left.length ? { confirm: 'You still have ' + left.join(' and ') + '. Tap again to Resolve' } : null, act({ type: 'endMove' })), 'go', { mid: true }) : null,
          turn && !clash && !ask ? t.row([v.powers.length ? t.button(`✨ Powers ${v.powers.length}`, { look: 'chip pw tool', open: 'powers' }) : null, v.hand.length > 1 ? t.button(picked.length === v.hand.length ? 'None' : 'All cards', { look: 'chip tool', set: { sel: picked.length === v.hand.length ? null : { cards: v.hand.map(c => c.id) } } }) : null], 'tools') : null,
          v.step !== 'battle' && v.step !== 'over' ? t.row([t.button('Your units', { look: 'chip tool', open: 'units' }), t.button('Your cards', { look: 'chip tool', open: 'faction', arg: { id: fac[me], other: fac[1 - me] } })], 'tools') : null,
          t.row([t.text(`You: deck ${v.deck[me]} · hand ${v.hand.length}`), fallen(me), t.text(`${nm(v.opp)}: deck ${v.deck[v.opp]} · hand ${v.oppHand}`), fallen(v.opp)], 'deckline')], 'side')], 'main'),
      v.step === 'battle' && !clash && !ask ? battle(t, x) : null, v.step === 'discard' && mine && !v.prompt ? discard(t, x) : null, clash && !flee ? null : question(t, x),          // (Mewtwo's question waits until the battle is on the screen)
     
      v.step === 'over' && !pending(s.outcomes, t.v.outN) && !pending(s.reveals, t.v.revN) ? t.full(t.box([t.title(v.winner === -1 ? 'Draw' : !t.view.rival || me !== t.view.human ? nm(v.winner) + ' wins!' : v.winner !== me ? `${named(s.fac[1 - me])} wins!` : t.view.camp === 'finale' && done(t) ? 'You won the whole campaign!' : beaten(t.view), v.winner >= 0 ? { style: { color: col(v.winner) } } : { look: 'plain' }), t.text(ending(s), 'p why')].concat(onwards(t, x)), 'sheetin'), { look: 'warend', key: 'asked' }) : null,
    ], { look: 'game', style: { '--me': col(me) } });
  }
  // who you are playing against: their faction's shield, beside the menu button, and a touch tells more (engine/scene-rivals.js)
  function foe(t, { me }) {
    const who = t.view.rival && me === t.view.human && t.opponent(1); if (!who) return null;
    return t.row([t.face(1), t.col([t.text(who.name, 'n'), t.text(who.label, 'small')])], 'foebox');
  }
  // ---------------- the campaign's levels (Bots.campaign): what starts one, and what comes after it ----------------
  const levelOf = id => Bots.campaign.find(l => l.id === id), finale = l => l.id === 'finale', named = id => E.FAC[id].name, the = name => name.replace(/^The /, 'the ');
  const start = (level, factions, camp) => ({ players: [{ kind: 'human', name: 'You' }, { kind: 'bot', level, name: 'Computer' }], options: { mode: 'ai', factions }, level: camp });
  const enter = (l, mine) => (finale(l) && !mine ? { set: { page: 'campaign', pick: { mode: 'ai', camp: l.id, first: null }, back: false } } : { go: () => start(l.level, [null, mine || l.you], l.id) });
  // after a win: the same faction's harder step, the first time the last battle, or the campaign's page to choose a faction
  function after1(t, L, won) {
    const all = t.levels(), state = id => all.find(l => l.id === id).state, step = won && Bots.campaign.find(l => (l.needs || []).includes(L.id) && l.you === L.you && l.you !== 'basic'), last = all[all.length - 1];
    if (step && state(step.id) !== 'beaten') return step;
    return won && !finale(L) && last.state === 'open' && all.filter(l => (levelOf('finale').any || []).includes(l.id) && l.state === 'beaten').length === 1 ? levelOf('finale') : null;
  }
  const again = t => ({ do: 'home', at: { page: t.view.camp === undefined ? 'home' : 'campaign', pick: t.view.camp && t.view.camp !== 'finale' ? null : { mode: t.view.net ? 'net' : t.view.mode, camp: t.view.camp, first: null }, back: true } });
  // the end of a war: in the campaign the way on, else another one
  function onwards(t, { s, me }) {
    const L = levelOf(t.view.camp), won = s.winner === me, page = look => big(t, 'Campaign', { do: 'home', at: { page: 'campaign' } }, look); if (!L) return [big(t, 'Play again', again(t), 'gold'), big(t, 'Main menu', { do: 'home' }, 'ghost')];
    const next = after1(t, L, won), same = { go: () => start(L.level, [null, s.fac[me]], L.id) };
    const on = next && (finale(next) ? big(t, 'Next: the last battle', { do: 'home', at: { page: 'campaign', pick: { mode: 'ai', camp: next.id, first: null }, back: false } }, 'gold') : big(t, `Next: ${the(next.name)} on ${TL.rivals.name(next.level)}`, { go: () => start(next.level, [null, next.you], next.id) }, 'gold'));
    return won ? [on, next ? null : page('gold'), big(t, 'Play again', same, 'ghost'), next ? page('ghost') : null] : [big(t, 'Try again', same, 'gold'), page('ghost')];
  }
  const beaten = v => (v.camp === 'basics' ? 'You know the basics!' : `You beat ${the(named(v.g.fac[1 - v.human]))}!`);
  const done = t => t.levels().every(l => l.state === 'beaten');
  // how the war ended, and where the flag nobody found was
  function ending(s) {
    const at = p => Object.keys(s.castles).find(id => s.castles[id].flagOf === p), found = p => s.castles[at(p)].revealed, w = s.winner; if (w < 0) return s.turns > R.maxTurns ? 'Nobody could end this war.' : 'Both sides ran out of cards.';
    return (found(1 - w) ? `${nm(w)} found the flag at ${E.castleName(at(1 - w))}.` : `${nm(1 - w)} ran out of cards.`) + (found(w) ? '' : ` ${nm(w)}’s flag was at ${E.castleName(at(w))}.`);
  }
  // something the game asks, over the table (it stays until it is answered)
  const asked = (t, kids, wide) => t.box(t.box(kids, cls('sheetin', wide && 'wide')), { look: 'sheet', key: 'asked' });
  function discard(t, { v, s }) {
    const need = v.hand.length - R.handMax, chosen = t.v.dsel.filter(id => v.hand.some(c => c.id === id)), cards = `${need} card${need === 1 ? '' : 's'}`;
    return asked(t, [t.title('Too many cards'), t.text(`You may keep ${R.handMax}. Tap ${cards} to lose to your Fallen pile (${chosen.length} of ${need} chosen).`, 'p'),
      t.row(v.hand.slice().sort(strong(v)).map(c => card(t, c, s.fac, { look: cls('small', chosen.includes(c.id) && 'sel'), set: { dsel: chosen.includes(c.id) ? chosen.filter(y => y !== c.id) : chosen.concat(c.id) } })), 'hand mini larger'),
      big(t, `Lose these ${need}`, chosen.length === need ? act({ type: 'discard', cards: chosen }) : null, cls('go', chosen.length !== need && 'dull'))], true);
  }
  // a question from an ability: pick one or several, or look (a space on the board is asked for on the board)
  function question(t, { v, s }) {
    const q = v.prompt; if (!q || q.waiting || askedHere(v)) return null;
    const ab = D.abilities[q.ab === 'rq' ? q.step : q.ab], title = [t.title(q.title, 'pt'), ab ? t.text(`**${ab.name}** · ${ab.short}`, 'p why') : null], strip = q.cards.length ? small(t, q.cards, s.fac, 'hand mini larger') : null, answer = choice => act({ type: 'answer', choice }), sel = t.v.psel, many = q.max > 1;
    if (q.kind === 'look') return asked(t, [title, strip, big(t, '▶', answer('ok'), 'gold')], true);
    return asked(t, [title, strip, t.grid(q.options.map(o => { const id = String(o.id), on = sel.includes(id); return t.button('', Object.assign({ look: cls('popt', on && 'sel'), kids: [o.card ? card(t, o.card, s.fac, { look: 'small' }) : o.hidden ? back(t, 'small') : null, t.text(o.label)] }, many ? { set: { psel: on ? sel.filter(y => y !== id) : sel.concat(id) } } : answer(id))); }), 'popts'),
      many ? big(t, `▶ ${sel.length}`, answer(sel), cls('go', sel.length < q.min && 'dull')) : null, q.cancel ? big(t, '✕', act({ type: 'cancel' }), 'ghost') : null], true);
  }

  // ---------------- a battle ----------------
  const FX = { idol: '🗿', rest: '💤', troll: '🛡', gandalf: '✨', frodo: '🕊', protector: '🛡', capture: '🪤', fury: '🔥' }, MIGHT = { hyper: '＋2', mega: '＋4' };
  function battle(t, x) {
    const { v, s, me, name, pw } = x, b = v.battle, opp = v.opp, mine = v.actor === me, stage = b.stage, pl = b.played, fac = s.fac, mod = c => (c && s.battle.mod[c.id]) || 0, sum = c => (mod(c) ? `${pw(c)} ${mod(c) > 0 ? '+' : '−'} ${Math.abs(mod(c))} = ${pw(c) + mod(c)}` : String(pw(c))), told = c => `${name(c)} (${sum(c)})`, line = n => ({ look: 'hand', style: { '--n': n } }), hand = held(t, b.mine.hand, v), stuck = c => c.stun && hand.some(y => !y.stun);
    const fate = p => (stage !== 'result' ? '' : b.dies[p] ? 'lose' : b.saved[p] ? 'saved' : b.result === 'both' ? '' : 'win'), idol = k => (k ? t.text(k === 'down' ? 'idol card (face down)' : k === 'idol' ? 'IDOL' : 'NO IDOL', cls('idolchip', k === 'idol' && 'good')) : null);
    const choosing = mine && (stage === 'first' || stage === 'second'), swapping = mine && stage === 'swap' && b.swapKind !== 'arya';
    const slot = (p, c, hidden) => { const f = fate(p), mark = { lose: '✕', win: '✔', saved: (b.fx && b.fx[p] || []).map(k => FX[k] || '').join('') || '🛡' }[f];
      return t.col([t.text(`${p === me ? 'You' : nm(p)}${p === b.first ? ' · played first' : ''}`, { look: 'small', style: { color: col(p) } }), t.box([c ? card(t, c, fac) : back(t, hidden ? '' : 'empty'), mark ? t.text(mark, 'stamp ' + f) : null], 'slotcard'), mod(c) ? t.text(sum(c), 'idolchip good') : null, idol(p === me ? b.idol.mine : b.idol.theirs)], { look: cls('slot', f), target: p === me ? 'battle-slot' : undefined }); };
    let msg = '', why = '', panel = null;
    if (stage === 'result') {
      // who was the stronger, with the sums, and in words why (Gandalf fought as the Grey: he turns over afterwards)
      const wins = b.result === 'both' ? null : b.result === 'a' ? b.att : b.def, fought = p => { const c = p === me ? pl.mine : pl.theirs; return b.fx[p].includes('gandalf') ? Object.assign({}, c, { flip: false }) : c; }, w = fought(wins === null ? me : wins), l = fought(wins === null ? opp : 1 - wins), might = c => pw(c) + mod(c);
      msg = wins === null ? `💥 ${told(w)}  =  ${told(l)}` : `${told(w)}  ▶  ${told(l)}`;
      why = (wins === null ? ['Equal: each defeats the other'] : might(w) < might(l) ? [`${CT[l.type].name}’s weakness is the ${CT[w.type].name}`] : []).concat([me, opp].flatMap(p => { const c = p === me ? pl.mine : pl.theirs, o = p === me ? pl.theirs : pl.mine, hand = q => (q === me ? 'your' : nm(q) + '’s') + ' hand', fx = b.fx[p]; return fx.map(k => (k === 'capture' ? `${name(o)} joins ${hand(p)} (${D.abilities.capture.name})` : k === 'frodo' ? `${name(c)} slips back into ${hand(p)}` : k === 'fury' ? `${name(c)} stays out` : k === 'gandalf' ? `He returns as ${name(c)}` : k === 'protector' ? '' : `${name(c)} survives (${k === 'idol' ? 'the Idol' : D.abilities[k].name})`)); })).filter(Boolean).join('\n');
      panel = big(t, 'Continue', act({ type: 'continue' }), 'go');
    } else if (stage === 'start') {
      const use = (a, o) => act(Object.assign({ type: 'ability', ability: a.ability }, o));
      msg = mine ? 'Abilities?' : `${nm(v.actor)} is getting ready…`;
      if (mine) panel = [t.col(b.abil.map(a => { const c = a.card && hand.find(y => y.id === a.card); return t.row([c ? card(t, c, fac, { look: 'small' }) : null, t.col([t.text(a.name, 'n'), t.text(a.short, 'p')].concat(a.units ? a.units.map(id => { const u = v.units.find(y => y.id === id); return big(t, `Use it: from ${u ? placeName(u.at) : 'a unit'}`, use(a, { unit: id })); }) : big(t, `Use ${a.name}`, use(a, { card: a.card }))), 'abtxt')], 'abrow'); }), 'abilpanel'), big(t, b.abil.length ? 'No more abilities: start fighting' : 'Start fighting', act({ type: 'ready' }), 'go')];
    } else if (stage === 'guess') {
      msg = mine ? `${nm(opp)} played a card face down. Which role is it?` : `${nm(v.actor)} is guessing the role of your face-down card…`;
      if (mine) panel = t.grid(D.cards.map(c => { const k = { type: c.id, owner: opp }; return big(t, name(k), Object.assign({ opt: true, note: `${c.name} · ${pw(k)}` }, act({ type: 'guess', role: c.id })), 'guess'); }), 'guessgrid');
    } else if (stage === 'swap' && b.swapKind === 'arya') {
      const c = b.mine.hand.find(c => E.abOf(v, c) === 'arya'); msg = mine ? '' : '…';
      if (mine) panel = t.row([c ? card(t, c, fac, Object.assign({ look: 'small' }, act({ type: 'swap', card: c.id }))) : null, big(t, '✔', act({ type: 'swap', card: null }), 'gold')], 'playrow');
    } else if (stage === 'swap') {
      msg = mine ? `${nm(opp)} played ${pl.theirs ? told(pl.theirs) : 'a card'}. Anyone But Me: swap your exposed card for one in your hand, or keep it.` : `${nm(v.actor)} may swap their exposed card…`;
      if (mine) panel = [t.text('Tap a card in your hand to swap, or:', 'hint'), big(t, `Keep ${name(pl.mine)}`, act({ type: 'swap', card: null }), 'gold')];
    } else if (mine) {
      const c = t.v.bsel && hand.find(y => y.id === t.v.bsel), flags = c ? b.flags.filter(f => f.card === c.id) : [], power = flags.find(f => f.ability === t.v.bpow), chip = (k, on, title, note, o) => t.button('', Object.assign({ look: cls('idolcard', on && 'sel'), kids: [t.text(title, 'n'), t.text(note, 'small')] }, o)), might = k => MIGHT[k] || '🛡';
      const idolCard = k => chip(k, t.v.idol === k, k === 'idol' ? 'IDOL' : 'NO IDOL', k !== 'idol' ? 'a bluff' : b.idol.spent ? 'already used' : 'your card is safe', { set: { idol: t.v.idol === k ? null : k }, off: k === 'idol' && !!b.idol.spent });
      msg = stage === 'first' ? 'You lead' : 'Your card';
      panel = [flags.length ? t.row(flags.map(f => chip(f.ability, t.v.bpow === f.ability, might(f.ability), D.abilities[f.ability].name, { set: { bpow: t.v.bpow === f.ability ? null : f.ability } })), 'idolrow') : null,
        b.idol.ok ? t.col([t.text('Idol Play (Parvati): put an idol card down with your card. Optional.', 'small'), t.row([idolCard('idol'), idolCard('noidol')], 'idolrow')], 'idols') : null,
        t.row([c ? big(t, `Play ${name(c)}${t.v.bpow ? ' ' + might(t.v.bpow) : ''}${t.v.idol ? ' with ' + (t.v.idol === 'idol' ? 'the Idol' : 'No Idol') : ''}`, act({ type: 'play', card: c.id, idol: t.v.idol || undefined, power: power ? power.ability : undefined }), 'go') : t.text('Tap a card, then Play. Or drag it here.', 'hint'), b.retreat.length ? big(t, 'Retreat', { set: { retreating: true } }, 'retreat') : null], 'playrow')];
    } else msg = `${nm(v.actor)} is choosing a card…`;
    const able = c => (stage === 'start' && b.abil.some(a => a.card === c.id)) || (b.idol.ok && c.type === 'sorcerer') || b.flags.some(f => f.card === c.id);
    // the whole battle is on the screen at once: the two cards and what is asked, the cards that are out of it for now, and your hand as big as it fits
    const upright = t.H > t.W, lines = upright && hand.length > 4 ? 2 : 1, cols = Math.max(Math.ceil(hand.length / lines), upright ? 3 : 5), aside = b.mine.aside.slice().sort(strong(v)), pile = (label, list, look) => (list && list.length ? t.col([t.text(label, 'small'), small(t, list, fac, 'brow')], cls('bpile', look)) : null);
    return t.box([t.box([t.title(`Battle at ${placeName(b.hex)}`), t.text(`${nm(opp)}: ${b.oppReady} ready · ${b.oppAside} waiting`, { look: 'foe', style: { color: col(opp) } })], 'bhead'),
      t.box([stage === 'start' ? null : t.row([slot(me, pl.mine, false), slot(opp, pl.theirs, pl.theirsHidden)], 'slots'),
        t.col([t.text(msg, { look: cls('msg', stage === 'result' && 'verdict'), key: 'msg-' + stage }), why ? t.text(why, 'whyline') : null, b.notes.length ? t.box(b.notes.slice(-3).map(n => t.text(n.text)), 'bnotes') : null, panel], 'btalk')], cls('bmid', stage)),
      (b.known && b.known.length) || aside.length ? t.row([pile(`Seen in ${nm(opp)}'s hand`, b.known, 'known'), pile('Waiting: back when your hand is empty', aside, 'waits')], 'bpiles') : null,
      t.text(`Your cards (${hand.length})`, { look: 'foe', style: { color: col(me) } }),
      t.row(hand.map(c => card(t, c, fac, Object.assign({ key: pieceOf(c), piece: pieceOf(c), look: cls(c.id === t.v.bsel && 'sel', able(c) && 'hasab') }, choosing && !stuck(c) ? { set: { bsel: t.v.bsel === c.id ? null : c.id } } : swapping ? act({ type: 'swap', card: c.id }) : null))), { look: 'bhand', order: reorder(t, hand), fit: { cols, lines, gap: 8, pad: [12, 26] } })], { look: 'battle', whole: .4, key: 'battle' });
  }

  // ---------------- dragging: a card (or all the cards you picked) onto a castle, a unit to where it goes, a card into the battle ----------------
  const play = a => ({ move: 'act', args: { a } }), onto = (m, drag, to) => Object.assign(m, { ui: { drag, to } });
  const loadOf = (t, id) => { const l = (t.v.sel && t.v.sel.cards) || []; return l.includes(id) ? l : [id]; };
  function moves(t) {
    if (t.front || !t.view || !t.view.g || t.view.picking || covered(t, t.view.g)) return []; const { s, v, me } = look(t), b = v.battle; if (E.actor(s) !== me || v.prompt) return [];
    if (v.step === 'battle') return b.stage !== 'first' && b.stage !== 'second' ? [] : b.mine.hand.filter(c => !c.stun || b.mine.hand.every(x => x.stun)).map(c => onto(play({ type: 'play', card: c.id, idol: t.v.idol || undefined, power: t.v.bsel === c.id && t.v.bpow || undefined }), pieceOf(c), 'battle-slot'));
    if (v.step !== 'play') return [];
    return v.hand.flatMap(c => v.supply.map(cn => onto(play({ type: 'deploy', cards: loadOf(t, c.id), castle: cn }), pieceOf(c), 'hex-' + E.castleHex[cn])))
      .concat(v.units.filter(u => u.owner === me && !u.acted).flatMap(u => [...new Set([E.reachable, E.tunnelTo, E.flyTo].flatMap(f => f(v, u)))].map(k => onto(play({ type: 'move', unit: u.id, to: k }), unitId(u), 'hex-' + k))));
  }
  const drag = {
    ghost(t, piece) {
      const { v, s, me } = look(t), id = piece.slice(5), c = v.hand.concat(v.battle ? v.battle.mine.hand : []).find(c => pieceOf(c) === piece), u = v.units.find(u => unitId(u) === piece), n = v.battle ? 1 : loadOf(t, id).length;
      return c ? t.box([card(t, c, s.fac), n > 1 ? t.text(String(n), 'many') : null], 'dragcard') : u ? t.box([t.text(CT[(u.cards || []).slice().sort(strong(v))[0].type].mark), t.text(String(u.n), 'many')], { look: 'dragunit', style: { '--c': col(me) } }) : null;
    },
    // where it may go lights up, as when it is tapped
    lift(t, piece) { const { v } = look(t), u = v.units.find(u => unitId(u) === piece); t.v.was = t.v.sel; if (v.step === 'play') t.v.sel = u ? { unit: u.id } : { cards: loadOf(t, piece.slice(5)) }; },
    drop(t, piece, move) {
      const { v } = look(t), b = v.battle, id = piece.slice(5); if (!move) { t.v.sel = t.v.was; return false; }
      // a card that may do something more as it is played (Mega Evolve, the Idol): it is chosen, and what it can do is asked first
      if (b && ((b.flags.some(f => f.card === id) && !(t.v.bsel === id && t.v.bpow)) || (b.idol.ok && !t.v.idol))) { t.v.bsel = id; return false; }
    },
  };

  // ---------------- what a move brought, over everything: is the flag here? and how a clash ended ----------------
  function reveal(t, r) {
    const who = nm(r.by);
    return t.full([t.text(`${who} took ${E.castleName(r.castle)}. Is the flag here?`, 'revtxt top'),
      t.sides(t.box([t.text(r.flag ? '🚩' : '🏳️', 'flagbig'), t.text(r.flag ? 'THE FLAG!' : 'No flag', 'n')], 'face found'), t.box([t.art('gate'), t.text('?', 'q')], 'face shut'), { key: 'castle-' + r.n, up: true, turns: { delay: 1200, ms: 1100, ease: 'cubic-bezier(.3,1.4,.5,1)' }, look: 'flipper ' + (r.flag ? 'yes' : 'no') }),
      t.box([t.text(r.flag ? who + ' wins!' : 'Nothing here. The hunt goes on.', 'res'), t.text('Tap to continue', 'small')], 'revtxt bot')], { look: 'reveal', key: 'reveal-' + r.n, set: { revN: r.n } });
  }
  function outcome(t, o) {
    const w = o.winner, colour = w == null ? '#e0b052' : col(w), castle = !!E.hexCastle[o.hex], left = w == null ? 0 : o.left, c = { style: { '--c': colour } };
    const shield = p => t.box([t.text(o.sizes ? String(o.sizes[p]) : '', 'n'), o.retreat && o.retreat.by === p ? t.text('🏃', 'run') : null], { look: cls('shield', p === 0 ? 'l' : 'r', w == null ? 'draw' : w === p ? 'win' : 'lose'), style: { '--c': col(p) } });
    return t.full(t.col([t.row([shield(0), t.text('⚔', 'ocx'), shield(1)], 'ocbattle'), t.text(w == null ? '💥' : '👑', 'ocwho'), t.text((o.retreat ? `${nm(o.retreat.by)} retreats. ` : '') + (w == null ? 'Both armies fell' : castle ? `${nm(w)} ${w === o.att ? 'takes' : 'holds'} ${E.castleName(E.hexCastle[o.hex])}` : `${nm(w)} wins the battle`), 'ocsub'),
      t.row(Array.from({ length: Math.min(left, 7) }, () => t.box(null, Object.assign({ look: 'mb' }, c))).concat(castle && w != null ? t.box(['🏰', w === o.att ? t.text('＋', 'em') : null], Object.assign({ look: 'ocastle' }, c)) : null), 'ocrest'), big(t, '▶', { set: { outN: o.n } }, 'gold')], { look: 'oc', style: { '--oc': colour } }), { look: 'outcome', key: 'outcome-' + o.n, set: { outN: o.n } });
  }
  function screen(t) {
    if (t.view.picking) return choosing(t);
    const s = t.view.g; E.use(s); const cover = covered(t, s), o = pending(s.outcomes, t.v.outN), r = !o && pending(s.reveals, t.v.revN), a = E.actor(s);
    return [cover ? t.screen([t.box([t.title(`${nm(a)}'s turn`, { look: 'h1', style: { color: col(a) } }), t.text(`Pass the device to ${nm(a)}.`, 'tag')], 'hero'), big(t, `I'm ${nm(a)}. Tap to start`, { set: { seen: a } }, 'gold')], 'cover') : table(t), r ? reveal(t, r) : null, o && !cover ? outcome(t, o) : null];
  }

  // ---------------- the main menu, and choosing a side ----------------
  // the level of a custom game, as it was chosen last
  function chosen(t) { const k = t.keep('choices', {}) || {}; return { level: Rivals.level(k.level) }; }
  const choose = (t, x) => ({ run: () => t.save('choices', Object.assign(chosen(t), x)) });
  function saved(t) { const x = t.savedGame(); return !!(x && x.state && x.state.g && x.state.g.step !== 'over'); }
  function home(t) {
    const on = saved(t), g = on && t.savedGame().state, mode = ([mode, name, note]) => big(t, name, Object.assign({ note: note || undefined }, mode === 'net' ? { do: 'versus', confirm: on ? 'Tap again to erase your current game' : undefined } : { set: { pick: { mode, first: null }, back: false } }));
    return t.screen([t.library('libback'), t.box([t.art('hero', [], 'herosvg'), t.text('THIS MEANS', 'kicker'), t.title('WAR!', 'h1'), t.text(D.texts.tagline, 'tag')], 'hero'),
      t.stack([on ? big(t, 'Continue', { do: 'continue', note: g && g.rival ? `${named(g.g.fac[g.human])} against ${the(named(g.g.fac[1 - g.human]))}` : undefined }, 'gold') : null, big(t, 'Campaign', { set: { page: 'campaign' }, note: `${t.levels().filter(l => l.state === 'beaten').length} of ${t.levels().length} won` }, on ? '' : 'gold')].concat(D.texts.modes.map(mode), [[big(t, 'How to play', { open: 'help' }, 'ghost half'), big(t, 'Settings', { do: 'settings' }, 'ghost half')]], t.achievements('big ghost half')), 'choices'),
      t.credits()], { look: 'home', whole: true, grow: 1.5 });
  }
  // the campaign: the basics, two steps for each faction, and the last battle, in any order that is open
  function campaign(t) {
    const all = t.levels(), at = id => all.find(l => l.id === id), last = at('finale'), F = Bots.campaign.filter(l => l.needs && l.needs.includes('basics')), word = l => (l.state === 'beaten' ? '✓' : l.state === 'open' ? '▶' : '🔒');
    const step = (l, text, note, look) => t.button('', Object.assign({ look: cls('t-level', look, l.state === 'beaten' ? 'done' : l.state === 'open' ? 'next' : 'locked'), key: 'level-' + l.id, label: `${text}${l.state === 'beaten' ? ', won' : l.state === 'open' ? '' : ', locked'}`, kids: [t.col([t.text(text, 't-level-name'), note ? t.text(note, 't-level-blurb') : null], 't-level-text'), t.text(word(l), 't-level-state')] },
      l.state === 'locked' ? { off: true, why: finale(l) ? `Win as any faction on ${TL.rivals.name('skilled')} first.` : levelOf(l.id).needs[0] === 'basics' ? 'Win the basics first.' : `Win on ${TL.rivals.name(levelOf(levelOf(l.id).needs[0]).level)} first.` } : Object.assign({ confirm: finale(l) ? undefined : t.again() }, enter(levelOf(l.id)))));
    return t.paged([t.head('Campaign'), t.text(done(t) ? 'You won as every faction. The war is over!' : at('basics').state !== 'beaten' ? 'Learn the basics, then win as every faction.' : 'Win as every faction.', 'tagline'),
      step(at('basics'), 'The basics', `${TL.rivals.name(levelOf('basics').level)} · the small map · no factions, no abilities`, 'wideone'),
      t.grid(F.map(l => t.box([t.row([t.art('crest', [l.you], 'crest'), t.col([t.text(l.name, 'n'), t.text(l.they ? `against ${the(named(l.they))}` : 'against a faction at random', 'small')]), t.button('Cards', { look: 'fview mini', label: `See every card of ${l.name}`, open: 'faction', arg: { id: l.you } })], 'chead'),
        t.row(Bots.campaign.filter(x => x.you === l.you).map(x => step(at(x.id), TL.rivals.name(x.level))), 'csteps')], { look: 'cfac', key: 'cfac-' + l.you, style: { '--fc': E.FAC[l.you].color } })), 'cgrid'),
      step(last, 'The last battle', `${TL.rivals.name(levelOf('finale').level)} · you pick, a random faction answers`, 'wideone')], 'campaign');
  }
  // how it is played, in pictures; every rule in words (data.js, texts.help) is folded under it
  function how(t) {
    const C = id => D.cards.find(c => c.id === id), red = '#c4372a', blue = '#2f6fd6', c = (id, side, o) => t.chit(C(id).power, Object.assign({ c: side, ink: '#fff', note: C(id).name }, o)), castle = (side, o) => t.chit('🏰', Object.assign({ shape: 'tile', c: side }, o));
    return t.howTo({ goal: 'Find the other side’s hidden flag and take the castle that hides it.', steps: [
      { pic: [castle(blue), castle(blue), t.bunch([castle(blue, { ring: true })], '🚩 here')], title: 'Hide your flag', text: 'In one of your starting castles. The other side does the same.' },
      { pic: [c('general', blue), '→', castle(blue), '→', t.chit('', { shape: 'round', c: blue })], title: 'Deploy and move', text: 'Put cards on your castles. Each unit then moves once, up to 2 spaces.' },
      { pic: [c('general', blue, { ring: true }), '>', c('ranger', red, { off: true })], title: 'Resolve: fight', text: 'Cards meet one by one, and the bigger number wins. Equal cards both fall.' },
      { pic: D.cards.filter(x => x.weakness).map(x => t.bunch([c(x.weakness, red, { shape: 'tile', ring: true, note: '' }), c(x.id, blue, { shape: 'tile', off: true, note: '' })])), title: 'Small beats big', text: 'The Assassin beats the Leader, the Spy the General, the Sorcerer the Warrior.' },
      { pic: [t.chit('+2', { c: '#3a2a1c', ink: '#ffe3a0' }), '→', t.bunch([c('ranger', blue), c('spy', blue)], 'keep up to 7')], title: 'Draw 2 cards', text: 'Your deck is never shuffled again, and fallen cards are gone for good.' },
      { pic: [t.chit('', { shape: 'round', c: blue }), '→', castle(red, { ring: true }), '→', '🚩'], title: 'Take the right castle', text: 'Lose all your cards and units, and you lose too.' },
    ], more: D.texts.help.map(x => '- ' + x).join('\n') });
  }
  const whole = set => set.sides.every(id => E.isComplete(E.FAC[id]));
  const fside = (t, f, does) => t.col([t.button('', Object.assign({ look: 'ftile', style: { '--fc': f.color }, kids: [t.text(f.name, 'n'), t.text(f.universe, 'small'), t.text(['leader', 'general', 'warrior'].map(r => short(f.names[r])).join(' · ') + '…', 'who')] }, does)), t.button('See all 7 cards', { look: 'fview', mid: true, opt: true, label: `See every card of ${f.name}`, open: 'faction', arg: { id: f.id } })], 'fwrap');
  // online: the link is out, and each side now chooses its faction on its own device
  function choosing(t) {
    const me = t.own >= 0 ? t.own : 0, plays = t.viewer >= 0, mine = t.view.picking[me], f = typeof mine === 'string' && E.FAC[mine], word = !plays ? 'They are choosing their factions' : mine ? (f ? f.name : 'Your faction is chosen') : 'Choose your faction';
    return t.screen([t.bar(t.menuButton(), 'topbar'), t.title(word, { look: 'picktitle', style: { color: col(me) } }),
      mine || !plays ? t.text(plays ? `Waiting for ${nm(1 - me)} to choose…` : 'The war begins when both have chosen.', 'tag') : t.scroll([t.text('The other side sees it when you have both chosen.', 'tag'), t.grid(E.offered.map(f => fside(t, f, { move: { move: 'faction', args: { id: f.id } }, seat: me })), 'fgrid')], 'pickscroll')], 'pick');
  }
  function pick(t) {
    const p = t.v.pick, ai = p.mode === 'ai', camp = ai && levelOf(p.camp), side = p.first === null ? 0 : 1, { level } = chosen(t), again1 = camp ? t.again() : undefined;
    // against the computer you are Blue. In the campaign's last battle their faction is drawn once yours is chosen; in a custom game you choose theirs too, or let it be drawn
    const go = factions => (camp ? start(camp.level, [null, factions[1]], camp.id) : ai ? start(level, factions) : { players: D.sides.map(x => ({ kind: 'human', name: x.name })), options: { mode: p.mode, factions } }), other = id => D.sets.find(x => x.sides.includes(id) && whole(x)).sides.find(x => x !== id);
    const tile = (f, paired) => fside(t, f, camp ? { go: () => go([null, f.id]), confirm: again1 } : ai && paired ? { go: () => go([other(f.id), f.id]) } : ai && p.first !== null ? { go: () => go([f.id, p.first]) } : p.first === null ? { set: { pick: Object.assign({}, p, { first: f.id }) } } : { go: () => go([p.first, f.id]) });
    const h = (text, look) => t.title(text, 'h3 ' + (look || ''));
    return t.screen([t.bar(t.button('‹ Back', Object.assign({ look: 'chip' }, t.v.back && saved(t) ? { do: 'continue' } : { set: { pick: p.first === null ? null : Object.assign({}, p, { first: null }) } })), 'topbar'), t.title(!ai ? `${nm(side)}, choose your side` : p.first === null ? 'Choose your side' : 'Choose the other side', { look: 'picktitle', style: { color: col(ai ? 1 - side : side) } }),
      t.scroll([camp ? t.text(`The last battle, on ${TL.rivals.name(camp.level)}. A random faction answers.`, 'tag') : ai && !side ? t.row(Rivals.levels.map(l => t.button(l.name, Object.assign({ opt: true, look: cls('rival', l.id === level && 'on'), key: 'level-' + l.id }, choose(t, { level: l.id })))), 'rivals t-many') : null,
        camp ? null : ai && side ? big(t, 'Surprise me', { mid: true, go: () => go([null, p.first]) }, 'gold') : ai ? [h('Pick a side. The computer plays the other.'), D.sets.filter(whole).map(set => t.box([t.text(set.name, 'fsetname'), t.row([tile(E.FAC[set.sides[0]], true), t.text('vs', 'vs'), tile(E.FAC[set.sides[1]], true)], 'fpair')], 'fset')), h('Or pick any faction, then theirs')] : h('Pick a faction'),
        t.grid(E.offered.map(f => tile(f, false)), 'fgrid')], 'pickscroll')], ai ? 'pick levelled' : 'pick');          // (levelled: with the levels on top)
  }

  // ---------------- the pop-ups (each stays until it is closed) ----------------
  const close = (t, text) => big(t, text, { close: true }, 'gold');
  const wide = (t, kids) => ({ stay: true, look: 'wide', shade: 'wide', kids: kids.concat(close(t, 'Close')) });
  const sheets = {
    help: t => ({ stay: true, kids: [how(t)].concat(big(t, 'Got it', { close: true }, 'gold')) }),
    faction(t, { id, other }) {
      const f = E.FAC[id], g = t.view.g, owner = g && g.fac.includes(id) ? g.fac.indexOf(id) : 1;
      return wide(t, [t.title(f.name, { style: { color: f.color } }), t.text(`${f.universe} · every card in the faction (each side's deck has these 17 cards)`, 'p'),
        t.grid(D.cards.map(c => t.col([card(t, { type: c.id, owner }, [id, id]), t.text(`${c.copies} in the deck${(f.play || {})[c.id] ? ' · ability playable' : ''}`, 'small')], 'refcard')), 'refgrid'), other ? big(t, `Show ${E.FAC[other].name} instead`, { open: 'faction', arg: { id: other, other: id } }) : null]);
    },
    units(t) {
      const { v, me, s } = look(t), mine = v.units.filter(u => u.owner === me);
      return wide(t, [t.title('Your units')].concat(mine.length ? mine.map(u => t.box([t.text(`**${placeName(u.at)}** · ${u.cards.length} card${u.cards.length === 1 ? '' : 's'}${u.acted ? ' · moved' : ''}`), small(t, u.cards.slice().sort(strong(v)), s.fac, 'hand mini')], 'urow')) : t.text('You have no units on the board yet.', 'p')));
    },
    powers(t) {
      const { v, me, s } = look(t), mine = v.hand.concat(...v.units.filter(u => u.owner === me).map(u => u.cards || []));
      return wide(t, [t.title('✨ Powers')].concat(v.powers.length ? v.powers.map(x => { const c = mine.find(k => k.id === x.card); return t.row([c ? card(t, c, s.fac, { look: 'small' }) : null, t.col([t.text(x.name, 'n'), t.text(x.short, 'p'), big(t, '✨ Use', Object.assign({ shut: true }, act({ type: 'power', ability: x.ability, card: x.card })))], 'abtxt')], 'abrow'); }) : t.text('None right now.', 'p')));
    },
    fallen(t, p) {
      const { v, s } = look(t), list = v.fallen[p];
      return wide(t, [t.title(`${p === v.me ? 'Your' : nm(p) + "'s"} Fallen pile (${list.length})`, { style: { color: col(p) } }), t.text('Cards defeated or lost for good, face up for both players.', 'p'), list.length ? small(t, list, s.fac, 'hand mini') : t.row(t.text('Nothing has fallen yet.', 'small hint'), 'hand mini')]);
    },
    menu(t) {
      if (t.view.picking) return { stay: true, kids: [t.title('Menu'), close(t, 'Back to the game')].concat(t.menu([big(t, 'Settings', { do: 'settings' }), 'engine', big(t, 'Main menu', { do: 'home' }, 'ghost')], 'big')) };
      const { s, me } = look(t);
      return { stay: true, kids: [t.title('Menu'), close(t, 'Back to the game')].concat(t.menu([big(t, "Your faction's cards", { open: 'faction', arg: { id: s.fac[me], other: s.fac[1 - me] } }), big(t, 'Your units', { open: 'units' }), big(t, 'Settings', { do: 'settings' }), 'engine', big(t, 'Main menu', { do: 'home' }, 'ghost')], 'big')) };
    },
  };

  // ---------------- the computer ----------------
  // a rival waits while there is something you have to look at first: a castle turned over, how a clash ended, a battle that is about to begin
  const waits = t => { const s = t.view.g; if (!t.view.rival) return false; E.use(s); return !!(pending(s.reveals, t.v.revN) || pending(s.outcomes, t.v.outN) || (s.step === 'battle' && t.v.announced !== battleKey(s))); };
  // in a war from before the rivals: the computer's next move, after a beat to look at the board
  const plans = new WeakMap(); let made = 0;
  function cue(t) {
    if (t.view.rival) return null;          // (the engine plays the rivals: waits)
    const s = t.view.g; E.use(s); const bot = 1 - t.view.human;
    if (t.view.mode !== 'ai' || !t.drives || s.step === 'over' || pending(s.reveals, t.v.revN) || pending(s.outcomes, t.v.outN) || (s.step === 'battle' && (t.v.announced !== battleKey(s) || s.battle.stage === 'result')) || E.actor(s) !== bot) return null;
    if (!plans.has(s)) plans.set(s, { key: 'bot' + (++made), a: Bots.nextAction(E.viewFor(s, bot), undefined, Rivals.dials(t.view.level)) });
    const { key, a } = plans.get(s), B = D.bot;
    return { key, ms: a.type === 'endMove' ? B.endMs : s.step !== 'play' ? B.thinkMs : s.hands[bot].length ? B.deployMs : B.moveMs, move: { move: 'act', args: { a } } };
  }
  const CLEAR = () => ({ sel: null, bsel: null, idol: null, bpow: null, psel: [], dsel: [], retreating: false });
  function after(t, m, before) {
    if (m.move === 'faction') { Object.assign(t.v, CLEAR()); return; }
    const s = t.view.g, was = before.g; E.use(was); const who = E.actor(was); E.use(s);
    if (t.view.mode !== 'ai' || who === t.view.human || t.own >= 0) Object.assign(t.v, CLEAR());
    seen(t, was);
  }
  function seen(t, was) {
    const s = t.view.g; E.use(s);
    // see it happen: a card dealt onto the board flies there from the other side's hand, its unit pops, and a castle that changes hands lights up
    const me = seeing(t, s), had = new Map(was.units.map(u => [u.id, u]));
    for (const u of s.units) { const w = had.get(u.id); if (w && (w.at !== u.at || w.cards.length >= u.cards.length)) continue;
      if (u.owner !== me) t.fx({ kind: 'fly', from: 'their-hand', to: unitId(u), look: 'flycard', style: { '--fc': col(u.owner) } });
      t.fx({ kind: 'hop', of: unitId(u), size: 1.45, at: .6, ms: 420, delay: u.owner !== me ? 440 : 0, appear: !w }); }
    for (const cn of Object.keys(s.castles)) if (was.castles[cn] && was.castles[cn].owner !== s.castles[cn].owner) t.fx({ kind: 'light', of: E.castleHex[cn] });
  }
  return {
    buttons: { main: ['gold', 'go'], small: { tool: 'in the rows between the map and your hand, where a taller button would make the map smaller', mini: 'at the end of a line in the Campaign, beside the faction’s name' }, pieces: { popt: 'a card or a choice the rules ask for', idolcard: 'the Idol, or no Idol', ftile: 'a faction to pick' } },
    css: typeof ThisMeansWarTheme === 'string' ? ThisMeansWarTheme : '', art, screen, sheets, cue, moves, drag, after, waits, rivals: { art: (t, who) => t.art('crest', [t.view.g.fac[sideOf(t.view, who.seat)]]), moods: true }, front: t => (t.v.pick ? pick : t.v.page === 'campaign' ? campaign : home)(t),
    vars: () => Object.assign({ page: 'home', pick: null, back: false, seen: null, revN: 0, outN: 0, announced: null, order: [], was: null }, CLEAR()),
    // against each other, each on their own device; the factions come next, each side its own
    versus: { start(t) { return { players: D.sides.map(x => ({ kind: 'human', name: x.name })), options: { mode: 'pass', net: true } }; } },
    // the game as it is now, from a save, Undo or another device: what happened before is not shown again
    fresh(t, before, on) { const s = t.view.g; if (on && t.view.rival) { if (t.own >= 0) Object.assign(t.v, CLEAR()); seen(t, before.g); return; } Object.assign(t.v, CLEAR(), { seen: null, revN: s.revealN || 0, outN: (s.outcomes || []).length, announced: battleKey(s) }); },
    won: t => { const s = t.view.g, w = s.winner, me = t.own >= 0 ? sideOf(t.view, t.own) : t.view.mode === 'ai' ? t.view.human : -1; return s.step !== 'over' || w == null || pending(s.outcomes, t.v.outN) || pending(s.reveals, t.v.revN) ? null : { key: 'over', lost: w < 0 || (me >= 0 && w !== me), words: t.view.rival && me === t.view.human && w === me ? beaten(t.view) : me >= 0 ? 'You win the war!' : nm(w) + ' wins the war!', colours: [col(w < 0 ? 0 : w), '#ffd45e', '#ffffff'] }; },
    errors: () => '', motion: { ms: 650, easing: 'cubic-bezier(.3,.7,.3,1)' },
    tips: false, settings: [], resets: [{ id: 'campaign', note: 'What you have won in it' }, { id: 'game', keys: ['look-save'] }, { id: 'choices', note: 'The level you chose last', keys: ['look-choices'] }],
  };
})();
