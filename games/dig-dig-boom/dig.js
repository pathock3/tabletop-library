/* Dig Dig BOOM!: one Dig. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   DIG — the rules of one Dig (v2.7.1). No DOM. All numbers come from DDB.rules; card text is read through DDB.phrases.
   state = one player's Dig. Actions mutate it and write to state.log. Cards are plain objects from Engine.cards().

   A battle: a Monster is dug (phase "before") -> you may spend Grit before the roll (plan it, 1 Grit = +1) and use "before any roll" Consumables ->
   you roll (phase "after"): the result is the die plus Grit plus the cards' bonuses, never the bare die -> every upright Power card at or below the result (your power, on the screen)
   is powered up: you tap the ones you want (its effect, then it lies down; a card that lies down cannot be used again in this battle) -> you may spend Grit (3 = +1 to the result),
   take an Extra Roll (the new roll is your result; tapped cards stay tapped, and the roll powers up the cards that are still upright), or use Consumables -> you face the Monster:
   damage minus damage markers. After the battle every card is untapped and the markers go away.
   ===================================================================== */
const Dig = (() => {
  const R = DDB.rules, P = DDB.phrases, RL = R.rulings, G = R.grit;
  const rx = list => list.map(([op, re]) => [op, new RegExp(re)]);
  const PH = { kept: rx(P.kept), whole: rx(P.whole), sentence: rx(P.sentence), per: rx(P.per), ongoing: rx(P.ongoing), events: rx(P.events), reactions: rx(P.reactions), consumable: rx(P.consumable) };
  const match = (list, s) => { for (const [op, re] of list) { const m = re.exec(s); if (m) return { op, m }; } return null; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const RESNAME = { heart: 'heart', grit: 'grit', extraroll: 'reroll', reroll: 'reroll' };       // the icon code in a card's text -> the track in the state
  const isNumbered = c => c.type === 'Power';

  // ---------------- random numbers ----------------
  // Real play uses the device's secure random source (crypto.getRandomValues): fair dice and shuffles, nothing to predict or replay.
  // Giving a seed (tests, or one typed into a Practice Dig) makes a replayable stream instead.
  function secureRng() {
    const c = globalThis.crypto, two = new Uint32Array(2), one = new Uint32Array(1);
    const f = () => { c.getRandomValues(two); return ((two[0] >>> 5) * 67108864 + (two[1] >>> 6)) / 9007199254740992; };       // 53 random bits in [0, 1)
    f.int = n => { const limit = Math.floor(4294967296 / n) * n; let v; do { c.getRandomValues(one); v = one[0]; } while (v >= limit); return v % n; };     // 0..n-1, no modulo bias
    f.state = () => null; f.restore = () => {};
    return f;
  }
  function makeRng(seed) {
    if (seed === undefined || seed === null) return secureRng();
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.int = n => Math.floor(f() * n);
    f.state = () => a; f.restore = v => { a = v >>> 0; };      // so a saved seeded Dig carries on with the same dice and shuffles
    return f;
  }
  // Fisher–Yates with an unbiased integer for every swap.
  function shuffle(state, arr) { for (let i = arr.length - 1; i > 0; i--) { const j = state.rng.int(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

  // ---------------- card text -> behaviour ----------------
  function listItems(text) { const out = []; const re = /([Ll]ose |\+)(\d+) \{(heart|grit|extraroll)\}/g; let m; while ((m = re.exec(text))) out.push({ lose: m[1] !== '+', n: Number(m[2]), res: RESNAME[m[3]] }); return out; }
  function parseSentence(s) {
    const h = match(PH.sentence, s); if (!h) return null; const m = h.m;
    switch (h.op) {
      case 'list': return { op: 'list', items: listItems(s) };
      case 'whenKept': { const k = match(PH.kept, s); return k ? { op: 'whenKept', kept: k.op } : null; }
      case 'gainHalf': case 'gainDmg': case 'survive1': case 'halve': case 'defeat': case 'noDamage': case 'echo': case 'slide': case 'fill': case 'rewind': case 'shoo':
        return { op: h.op, n: m[1] ? Number(m[1]) : undefined };
      case 'mark': return { op: 'mark', n: Number(m[1]) };
      case 'nextRoll': return { op: 'nextRoll', n: Number(m[1]) };
      case 'petTreat': return { op: 'petTreat', n: Number(m[1]) };
      case 'gainPer': { const per = match(PH.per, m[3]); return per ? { op: 'gainPer', n: Number(m[1]), res: RESNAME[m[2]], per: per.op } : null; }
      case 'markPer': { const per = match(PH.per, m[2]); return per ? { op: 'markPer', n: Number(m[1]), per: per.op } : null; }
      case 'ifNoOther': { const t = parseSentence(m[1]); return t ? { op: 'if', cond: { noOther: true }, then: t } : null; }
      case 'ifHeart': { const t = parseSentence(m[2]); return t ? { op: 'if', cond: { heartAtMost: Number(m[1]) }, then: t } : null; }
      case 'ifDmg': { const t = parseSentence(m[2]); return t ? { op: 'if', cond: { dmgAtMost: Number(m[1]) }, then: t } : null; }
      case 'burnout': { const t = parseSentence(m[1]); return t ? { op: 'seq', list: [t, { op: 'burnout', n: Number(m[2]), max: Math.min(R.line.max, Number(m[3])) }] } : null; }
      case 'look': return { op: 'look', n: Number(m[1]) };
      case 'setHeart': return { op: 'setHeart', n: Number(m[1]) };
      case 'wishing': return { op: 'wishing', n: m[1] ? Number(m[1]) : 1 };
    }
    return null;
  }
  const splitSentences = text => text.replace(/\.\s*$/, '').split(/\.\s+(?=[A-Z+])/);
  function parseEffects(text) {
    const w = match(PH.whole, text);
    if (w) { const m = w.m; return { effects: [{ op: w.op, a: m[1] === undefined ? undefined : (isNaN(Number(m[1])) ? m[1] : Number(m[1])), b: m[2] === undefined ? undefined : Number(m[2]) }], dug: [], unsupported: [] }; }
    const effects = [], dug = [], unsupported = [];
    for (const s of splitSentences(text)) {
      const wd = /^When dug, (.+)$/.exec(s);
      const e = parseSentence(wd ? wd[1] : s);
      if (!e) unsupported.push(s); else (wd ? dug : effects).push(e);
    }
    return { effects, dug, unsupported };
  }
  // An Ongoing card: one sentence of its text at a time.
  function parseOngoing(text) {
    const o = { watchers: [], mods: [], transforms: [], flags: {}, startDig: [], dug: [], actions: [], unsupported: [] };
    const w = match(PH.whole, text); if (w && w.op === 'clone') { o.flags.clone = true; return o; }
    if (w && w.op === 'risk') { o.actions.push({ op: 'risk', vs: Number(w.m[1]), n: Number(w.m[2]), low: Number(w.m[3]) }); return o; }
    for (const s of splitSentences(text)) {
      const h = match(PH.ongoing, s); if (!h) { o.unsupported.push(s); continue; }
      const m = h.m, n = i => Number(m[i]);
      switch (h.op) {
        case 'whenever': {
          const ev = match(PH.events, m[1]), re = match(PH.reactions, m[2]);
          if (!ev || !re) { o.unsupported.push(s); break; }
          const min = ev.m[1] === undefined ? 0 : Number(ev.m[1]);
          if (re.op === 'gainMore') { const res = { gainHeart: 'heart', gainGrit: 'grit', gainReroll: 'reroll' }[ev.op]; if (!res) o.unsupported.push(s); else o.flags['amp_' + res] = (o.flags['amp_' + res] || 0) + Number(re.m[1]); }
          else if (re.op === 'getBack') o.watchers.push({ ev: ev.op, min, react: { op: 'list', items: [{ lose: false, n: Number(re.m[1]), res: 'grit' }] } });
          else if (re.op === 'mark') o.watchers.push({ ev: ev.op, min, react: { op: 'mark', n: Number(re.m[1]) } });
          else o.watchers.push({ ev: ev.op, min, react: { op: 'list', items: listItems(m[2]) } });
          break;
        }
        case 'whenDug': { const e = parseSentence(m[1]); if (!e) o.unsupported.push(s); else o.dug.push(e); break; }
        case 'startDig': { const e = parseSentence(m[1]); if (!e) o.unsupported.push(s); else o.startDig.push(e); break; }
        case 'modPlain': o.mods.push({ plus: n(1) }); break;
        case 'modPer': o.mods.push({ plus: n(1), perSurvived: n(2), cap: m[3] === undefined ? Infinity : n(3) }); break;
        case 'modImm': o.mods.push({ plus: n(1), perImmediate: true, cap: n(2) }); break;
        case 'modVs': o.mods.push({ plus: n(1), vsDamage: n(2) }); break;
        case 'modLow': o.mods.push({ plus: n(2), heartAtMost: n(1) }); break;
        case 'becomes': o.transforms.push({ kind: 'becomes', from: n(1), to: n(2) }); break;
        case 'becomesMay': o.transforms.push({ kind: 'becomes', from: n(1), to: n(2), may: true }); break;
        case 'floor': o.transforms.push({ kind: 'floor', below: n(1), to: n(2) }); break;
        case 'sparkLow': o.flags.sparkLow = n(1); break;
        case 'double': o.transforms.push({ kind: 'double' }); break;
        case 'bounty': o.flags.bounty = n(1); break;
        case 'cowcatcher': o.flags.cowcatcher = true; break;
        case 'panic': o.flags.panic = true; break;
        case 'thorned': o.flags.thorned = n(1); break;
        case 'petWhistle': o.flags.petAt = n(1); break;
        case 'drone': o.flags.drone = n(1); break;
        case 'workbench': o.actions.push({ op: 'workbench', g: n(1), e: n(2), e2: n(3), g2: n(4) }); break;
        case 'scrapDealer': o.actions.push({ op: 'scrap', n: n(1), res: RESNAME[m[2]] }); break;
        case 'compactor': o.actions.push({ op: 'compactor', n: n(1) }); break;
        case 'timeWizard': o.flags.timeWizard = true; break;
        case 'afterRate': o.flags.afterRate = n(1); break;
        case 'untapAll': o.actions.push({ op: 'untapAll' }); break;
        case 'tapFor': o.actions.push({ op: 'tapFor', n: n(1), res: RESNAME[m[2]] }); break;
        case 'untapTwo': o.actions.push({ op: 'untapTwo', n: n(1) }); break;
        case 'discardSelf': o.actions.push({ op: 'discardSelf', n: n(1), res: RESNAME[m[2]] }); break;
      }
    }
    return o;
  }
  // A Consumable: what it does when dug, and each way you can use it.
  function parseConsumable(text, number) {          // number: the roll a card with a number in its corner needs (the same rule as a Power card's number)
    const c = { dug: [], abilities: [], unsupported: [] }, min = number === null || number === undefined ? 0 : number;
    const whole = match(PH.consumable, text.replace(/\.\s*$/, '')), sentences = whole && whole.op !== 'dug' ? [text.replace(/\.\s*$/, '')] : splitSentences(text);          // (a few cards are one idea over two sentences)
    for (const s of sentences) {
      const h = match(PH.consumable, s); if (!h) { c.unsupported.push(s); continue; }
      const m = h.m;
      if (h.op === 'dug') { const e = parseSentence(m[1]); if (!e) c.unsupported.push(s); else c.dug.push(e); continue; }
      const ab = { op: h.op, a: m[1] === undefined ? undefined : isNaN(Number(m[1])) ? m[1] : Number(m[1]), b: m[2] === undefined ? undefined : isNaN(Number(m[2])) ? m[2] : Number(m[2]), c: m[3], min };
      if (['gain', 'digMonsterGain', 'damageGain', 'rollGain', 'petDefeatGain', 'defeatGain'].includes(h.op)) ab.items = listItems(m[h.op === 'digMonsterGain' ? 2 : 1]);
      if (h.op === 'gainBottom') ab.items = listItems(m[1]);
      if (h.op === 'coin' || h.op === 'confidence') ab.items = [{ lose: false, n: Number(m[1]), res: 'reroll' }];
      if (h.op === 'scanner') ab.items = [{ lose: false, n: Number(m[1]), res: 'grit' }];
      if (h.op === 'generator') { ab.not = m[1]; ab.a = ab.b; }
      if (h.op === 'luck') { ab.min = Number(m[1]); ab.items = [{ lose: false, n: Number(m[2]), res: 'grit' }]; }
      c.abilities.push(ab);
    }
    return c;
  }
  // What Duct Tape (Single-Use and Ongoing) and Generator (Single-Use, but not Duct Tape) can take from your discard pile
  const fetchable = (st, ab) => st.discard.filter(x => (x.type === 'Consumable' || (ab.op === 'ductTape' && x.type === 'Ongoing')) && x.name !== ab.not);
  const cache = new Map();                                  // by card id; the text is checked too
  function compile(card) {
    const hit = cache.get(card.id); if (hit && hit.text === card.text) return hit.b;
    const b = { kind: card.type, effects: [], dug: [], unsupported: [] };
    if (card.type === 'Treasure') b.worth = Engine.gemWorth(card.text);
    else if (card.type === 'Monster') { b.ladder = Engine.damageSteps(card.text); b.loot = Engine.lootOf(card.text); if (!b.ladder) b.unsupported.push(card.text); }
    else if (isNumbered(card)) { const e = parseEffects(card.text); b.effects = e.effects; b.dug = e.dug; b.unsupported = e.unsupported; }
    else if (card.type === 'Ongoing') { b.ongoing = parseOngoing(card.text); b.dug = b.ongoing.dug; b.unsupported = b.ongoing.unsupported; }
    else if (card.type === 'Consumable') { b.cons = parseConsumable(card.text, card.number); b.dug = b.cons.dug; b.unsupported = b.cons.unsupported; }
    else { const e = parseEffects(card.text); b.effects = e.effects; b.dug = e.dug; b.unsupported = e.unsupported; }
    if (card.type === 'Treasure' && b.worth === null) b.unsupported.push(card.text);
    cache.set(card.id, { text: card.text, b }); return b;
  }
  const supported = card => compile(card).unsupported.length === 0;

  // ---------------- a Dig ----------------
  let uid = 1;
  const copy = card => ({ ...card, uid: uid++ });
  const copies = card => Array.from({ length: card.count || 1 }, () => copy(card));
  // allCards: every card. kit: Booster cards chosen for the Starter Kit.
  // opts: { seed, dice, start, extra: cards shuffled into the Mine (your acquired cards), gems: empty Kit places (Geodes face up on top), board: { crown, final } for a run }
  function start(allCards, kit = [], opts = {}) {
    const seed = opts.seed === undefined || opts.seed === null ? null : opts.seed >>> 0;                  // no seed: the secure random source
    const st = { seed, rng: makeRng(seed), dice: opts.dice ? opts.dice.slice() : null, log: [], over: null, fight: null, pending: null, flags: {}, known: 0,
      mine: [], discard: [], monsterPile: [], line: [], ongoing: [], cons: [], cloned: [], under: {}, setCount: {}, beyond: 0,
      digs: 0, monstersDug: 0, survived: 0, defeated: 0, geodeGems: 0, monsterGems: 0, panicUsed: false,
      heart: 0, reroll: 0, grit: 0, rules: { ...R.start, ...(opts.start || {}) }, kit: [], board: opts.board || null, pledge: null, hit: null };
    st.heart = st.rules.heart; st.reroll = st.rules.reroll; st.grit = st.rules.grit;
    const starting = allCards.filter(c => c.deck === R.startingDeck);
    const pet = starting.find(c => isNumbered(c));
    const mine = []; for (const c of starting) if (c !== pet) mine.push(...copies(c));
    if (pet) { st.pet = copy(pet); st.line.push({ card: st.pet, at: pet.number, base: pet.number, pet: true, tapped: false }); }
    const kitTop = [];
    for (const c of kit) { const k = copy(c); k.fromKit = true; st.kit.push(k); kitTop.push(k); }
    st.mine = shuffle(st, [...mine, ...(opts.extra || []).map(copy)]);                // everything else you own is shuffled into the Mine with the Starting cards
    // Kit places you left empty are gems: Geode cards, face up on top of the Mine right after your Kit cards (you dig them first)
    const gemBase = starting.find(c => c.type === 'Treasure'), gemCards = gemBase ? Array.from({ length: opts.gems || 0 }, () => { const g = copy(gemBase); g.fromKit = true; g.kitGem = true; return g; }) : [];
    if (!gemBase && opts.gems) st.geodeGems += opts.gems;
    st.mine.unshift(...kitTop, ...gemCards); st.known = kitTop.length + gemCards.length;   // the Starter Kit goes on top, face up, in the order you chose
    refreshPet(st);
    log(st, 'sys', `New Dig${seed === null ? "" : ` (seed ${seed})`}. Mine: ${st.mine.length} cards. ${st.pet ? st.pet.name + ' is in play.' : ''}`);
    if (st.kit.length) log(st, 'sys', `Starter Kit: ${st.kit.map(k => k.name).join(', ')}.`);
    if (gemCards.length) log(st, 'sys', `${gemCards.length} {gem} face up on top of your Mine.`);
    return st;
  }
  function log(st, kind, text, extra) { if (st.quiet) return; st.log.push({ kind, text, ...(extra || {}) }); }
  // An Ongoing card with a Cloning Machine under it does everything it does twice.
  const times = (st, o) => (st.cloned.includes(o.uid) ? 2 : 1);
  const entryOf = (st, card) => st.line.find(e => e.card === card);
  const timesE = e => (e && e.cloned ? 2 : 1);
  const flag = (st, name) => { let v; for (const o of st.ongoing) { const f = compile(o).ongoing.flags[name]; if (f !== undefined && (v === undefined || f > v || f === true)) v = f; } return v; };
  const anyFlag = (st, name) => st.ongoing.some(o => compile(o).ongoing.flags[name] !== undefined);
  const flagCard = (st, name) => st.ongoing.find(o => compile(o).ongoing.flags[name] !== undefined);
  // The Pet's number: 9, or what Pet Whistle says, or what Pet Treat says for the next Monster.
  function refreshPet(st) {
    const e = st.line.find(x => x.pet); if (!e) return;
    let at = e.base; const w = flag(st, 'petAt'); if (w !== undefined) at = Math.min(at, w); if (st.flags.petTreat) at = Math.min(at, st.flags.petTreat);
    e.at = clamp(at, R.line.min, R.line.max);
  }
  const over = st => !!st.over;

  // ---------------- resources ----------------
  function amplifier(st, res) { let n = 0; for (const o of st.ongoing) n += (compile(o).ongoing.flags['amp_' + res] || 0); return n; }
  function gain(st, res, n, src, depth = 0) {
    if (over(st) || n <= 0) return;
    const bonus = depth >= R.maxChain ? 0 : amplifier(st, res); const want = n + bonus;
    const before = st[res], cap = R.caps[res]; st[res] = Math.min(cap, before + want); const got = st[res] - before;
    log(st, 'effect', `${src}: +${n}${bonus ? ' (+' + bonus + ' more)' : ''} {${res === 'reroll' ? 'extraroll' : res}}${got < want ? ' (the track is full at ' + cap + ')' : ''}`); if (!got) why(st, FULL[res]);
    if ((got > 0 || RL.gainAtCapFires) && depth < R.maxChain) fire(st, res === 'heart' ? 'gainHeart' : res === 'grit' ? 'gainGrit' : 'gainReroll', { n: got }, depth + 1);
  }
  function lose(st, n, src) {
    if (over(st) || n <= 0) return;
    st.heart = Math.max(0, st.heart - n); log(st, 'effect', `${src}: lose ${n} {heart}`);
    if (st.heart === 0) boom(st, `${src} cost your last {heart}`);
  }
  let overSeq = 0;                                              // the order in which Digs end, across all players (for telling the results of a round in the order they happened)
  function boom(st, why) { if (st.over) return; st.over = { kind: 'boom', why, seq: ++overSeq }; st.fight = null; st.pledge = null; log(st, 'boom', `BOOM! ${why}.`); }

  // ---------------- watchers: "Whenever ..." Ongoing cards ----------------
  function fire(st, ev, data, depth) {
    if (over(st)) return;
    for (const o of st.ongoing.slice()) {
      for (const w of compile(o).ongoing.watchers) {
        if (w.ev !== ev) continue;
        const v = ev === 'takeDamage' ? data.n : ev === 'digMonster' ? data.damage : ev === 'triggers' ? data.n : ev === 'rollExact' ? data.die : ev === 'spendGrit' ? data.n : 1;
        if (ev === 'triggers' || ev === 'rollExact' ? v !== w.min : v < w.min) continue;
        run(st, [w.react], { src: o, depth });
      }
    }
  }

  // ---------------- effects ----------------
  const per = (st, key, ctx) => {
    switch (key) {
      case 'otherTriggers': return Math.max(0, (st.fight ? st.fight.rollFired.length : 1) - 1);
      case 'ongoing': return st.ongoing.length;          // (a Power card is no Ongoing card)
      case 'immediateInDiscard': return st.discard.filter(c => c.type === 'Immediate').length;
      case 'immediateInDiscardThis': return st.discard.filter(c => c.type === 'Immediate').length + ((ctx.by || ctx.src || {}).type === 'Power' ? 0 : 1);          // (Magpie doing it is no Immediate card itself)
      case 'consumableInDiscard': return st.discard.filter(c => c.type === 'Consumable').length;
      case 'survivedDig': return st.survived;
    }
    return 0;
  };
  // A card that had nothing to do says so where it lies: st.idle, by card, holds the reason (the table shows it; it is empty again at the next card you dig).
  // Whatever finds nothing to do names its reason with `why`; it counts only if nothing at all changed while the card did its thing (`doing`).
  const FULL = { heart: 'Health is already full', grit: 'Grit is already full', reroll: 'Extra Rolls are already full' };
  const NONE = { otherTriggers: 'No other card was used', immediateInDiscard: 'No Immediate cards discarded yet', immediateInDiscardThis: 'No Immediate cards discarded yet', consumableInDiscard: 'No Single-Use cards discarded yet', survivedDig: 'No Monsters survived yet' };
  const why = (st, text) => { if (!st.quiet) st.why = st.why && st.why !== text ? 'Already full' : text; };
  const sofar = st => { const f = st.fight; return JSON.stringify([st.heart, st.grit, st.reroll, st.mine.length, st.discard.length, st.line.map(e => [e.at, e.tapped]), st.ongoing.length, st.cons.length, st.flags, st.peekN, st.over, st.pending && st.pending.kind, f && [f.monster.uid, f.markers, f.result, f.rolls, f.halve, f.noDamage, f.defeat, f.surviveAt]]); };
  function doing(st, card, go) {
    if (st.quiet) return go();          // (the computer players trying things out)
    const outer = st.why, was = sofar(st); st.why = null; go();
    if (st.why && !over(st) && sofar(st) === was) { (st.idle = st.idle || {})[card.uid] = st.why; log(st, 'effect', `${card.name}: no effect. ${st.why}`); }
    st.why = outer; if (!st.why) delete st.why;
  }
  function run(st, effs, ctx) {
    for (const e of effs) { if (over(st)) return; apply(st, e, ctx); }
  }
  function putMarkers(st, n, src) { const f = st.fight; if (!f || n <= 0) return; f.markers += n; log(st, 'effect', `${src}: ${n} damage marker${n === 1 ? '' : 's'} on the Monster (${f.markers})`); markDefeat(st); }
  // Damage on the Monster that is as much as the damage it deals defeats it: it says so, and there is nothing left to defeat or to take.
  function markDefeat(st) {
    const f = st.fight; if (!f || f.defeat || f.phase !== 'after' || f.noDamage || !f.markers) return;
    const d = RL.damageOrder !== 'markersThenHalve' && f.halve ? Math.floor(f.damage / 2) : f.damage;
    if (f.markers >= d) { f.defeat = true; log(st, 'effect', `The Monster has ${f.markers} damage on it, as much as it deals (${d}): it is defeated`); }
  }
  function apply(st, e, ctx) {
    const src = ctx.src ? ctx.src.name : 'Rules', depth = ctx.depth || 0, f = st.fight;
    switch (e.op) {
      case 'list': for (const it of e.items) { if (over(st)) return; if (it.lose) lose(st, it.n, src); else gain(st, it.res, it.n, src, depth); } break;
      case 'gainHalf': gain(st, 'heart', Math.floor((f ? f.result : 0) / 2), src, depth); break;
      case 'gainDmg': gain(st, 'heart', f ? f.damage : 0, src, depth); break;
      case 'gainPer': if (!per(st, e.per, ctx)) why(st, NONE[e.per]); gain(st, e.res, e.n * per(st, e.per, ctx), src, depth); break;
      case 'markPer': if (!per(st, e.per, ctx)) why(st, NONE[e.per]); putMarkers(st, e.n * per(st, e.per, ctx), src); break;
      case 'if': {
        const ok = e.cond.noOther ? (st.fight ? st.fight.rollFired.length : 1) <= 1 : e.cond.heartAtMost !== undefined ? st.heart <= e.cond.heartAtMost : e.cond.dmgAtMost !== undefined ? !!f && f.damage <= e.cond.dmgAtMost : true;
        if (ok) apply(st, e.then, ctx); else { log(st, 'effect', `${src}: its condition is not met`); why(st, e.cond.noOther ? 'Another card was used too' : e.cond.heartAtMost !== undefined ? `You have more than ${e.cond.heartAtMost} Health` : `This Monster deals more than ${e.cond.dmgAtMost}`); }
        break;
      }
      case 'seq': for (const x of e.list) apply(st, x, ctx); break;
      case 'mark': putMarkers(st, e.n, src); break;
      case 'survive1': if (f) { f.surviveAt = e.n; log(st, 'effect', `${src}: if this Monster would BOOM you, you survive with ${e.n} {heart}`); } break;
      case 'halve': if (f) { f.halve = true; log(st, 'effect', `${src}: this Monster deals half {damage}`); markDefeat(st); } break;
      case 'defeat': if (f) { f.defeat = true; if (ctx.pet) f.byPet = true; log(st, 'effect', `${src}: the Monster is defeated`); } break;
      case 'noDamage': if (f) { f.noDamage = true; log(st, 'effect', `${src}: you take no damage`); } break;
      case 'falcon': {                                         // "Roll again": a roll like an Extra Roll (a card rolls it, so no Grit goes into it): it is your result now, and it powers up the cards that are still upright
        if (!f) break;
        const d = rollDie(st), rv = rollValue(st, f, d, 0, {}, false), v = rv.total;
        log(st, 'roll', `${src}: rolls again — ${d} → ${v}`);
        runDeferred(st); f.rollFired = []; f.die = d; f.lastDie = d; f.rolls++; f.result = v; f.parts = rv.parts;
        if (v >= e.a) { f.defeat = true; log(st, 'effect', `${src}: ${v} is ${e.a} or more — the Monster is defeated`); } else log(st, 'effect', `${src}: ${v} is not enough`);
        break;
      }
      case 'burnout': {                                       // right after it fires (never otherwise, never down): up, and no further than its max
        const en = entryOf(st, ctx.src);
        if (en && !en.pet) { const to = Math.min(e.max, en.at + e.n); if (to !== en.at) { en.at = to; log(st, 'effect', `${src} burns up to ${en.at}`); } else log(st, 'effect', `${src} is at its top, ${en.at}`); }
        break;
      }
      case 'echo': {
        const top = [...st.discard].reverse().find(c => c.type === 'Immediate');
        const b = top && compile(top);
        if (!top) { log(st, 'effect', `${src}: no Immediate card in your discard pile`); why(st, 'No Immediate card to copy yet'); }
        else if (b.effects.some(x => x.op === 'echo') || (ctx.depth || 0) >= R.maxChain) { log(st, 'effect', `${src}: the top Immediate is ${top.name} — nothing to copy`); why(st, 'Nothing to copy'); }
        else { log(st, 'effect', `${src}: does ${top.name}`); run(st, b.effects, { ...ctx, by: ctx.by || ctx.src, src: top, depth: (ctx.depth || 0) + 1 }); }
        break;
      }
      case 'slide': {
        const at = Math.floor(st.mine.length / 2); st.mine.splice(at, 0, ctx.src); ctx.moved = true; st.known = Math.min(st.known, at);
        log(st, 'effect', `${src} slides into the middle of your Mine`); break;
      }
      case 'look': { st.known = Math.max(st.known, Math.min(e.n, st.mine.length)); peek(st, src, st.mine.slice(0, e.n), 'They stay on top of your Mine, face up. 1 is dug next.'); log(st, 'effect', `${src}: look at the top ${e.n}: ${peekNames(st, e.n)}`); break; }
      case 'setHeart': st.heart = clamp(e.n, 0, R.caps.heart); log(st, 'effect', `${src}: {heart} set to ${st.heart}`); break;
      case 'fill': st.reroll = R.caps.reroll; log(st, 'effect', `${src}: {extraroll} filled to ${st.reroll}`); break;
      case 'rewind': {
        const i = lastIndex(st.discard, c => c.type === 'Immediate');
        if (i < 0) { log(st, 'effect', `${src}: no Immediate card in your discard pile`); why(st, 'No Immediate card to bring back yet'); }
        else { const [c] = st.discard.splice(i, 1); st.mine.unshift(c); st.known = Math.min(st.mine.length, st.known + 1); log(st, 'effect', `${src}: ${c.name} goes on top of your Mine`); }
        break;
      }
      case 'shoo': if (st.mine.length) { st.mine.push(st.mine.shift()); st.known = Math.max(0, st.known - 1); log(st, 'effect', `${src}: the top card of your Mine goes to the bottom, unseen`); } break;
      case 'wishing': {
        const moved = []; for (let k = 0; k < e.n; k++) { const i = lastIndex(st.discard, c => c.type === 'Immediate'); if (i < 0) break; moved.push(st.discard.splice(i, 1)[0]); }
        if (!moved.length) why(st, 'No Immediate cards to bring back yet');
        st.mine.push(...moved); shuffle(st, st.mine); st.known = 0; log(st, 'effect', `${src}: ${moved.length ? moved.map(c => c.name).join(', ') + ' shuffled back into your Mine' : 'no Immediate cards in your discard pile'}`); break;
      }
      case 'clover': st.flags.clover = e.a; log(st, 'effect', `${src}: your next Monster is a ${e.a} without rolling`); break;
      case 'nextRoll': st.flags.nextRoll = (st.flags.nextRoll || 0) + e.n; log(st, 'effect', `${src}: +${e.n} to your next roll`); break;
      case 'petTreat': if (f) st.flags.petTreatNext = e.n; else st.flags.petTreat = e.n; refreshPet(st);          // (done by Magpie in a battle, it waits for the next one)
        log(st, 'effect', `${src}: for your next Monster, your Pet triggers on ${e.n}`); break;
      case 'oldmap': {
        const top = st.mine[0];
        if (!top) break;
        peek(st, src, [top], top.type === 'Monster' ? 'A Monster: it goes to the bottom of your Mine.' : 'Not a Monster: it stays on top of your Mine, face up.');
        if (top.type === 'Monster') { st.mine.push(st.mine.shift()); st.known = Math.max(0, st.known - 1); log(st, 'effect', `${src}: top card is ${top.name} — moved to the bottom`); } else { st.known = Math.max(st.known, 1); log(st, 'effect', `${src}: top card is ${top.name} — it stays`); }
        break;
      }
      case 'stink': {
        const n = Math.min(e.a, st.mine.length), top = st.mine.splice(0, n), keep = top.filter(c => c.type !== 'Monster'), gone = top.filter(c => c.type === 'Monster');
        peek(st, src, top, (gone.length ? `${gone.length} Monster${gone.length === 1 ? '' : 's'} moved to the bottom of your Mine.` : 'No Monsters here.') + (keep.length ? ' The rest stay on top, face up.' : ''), top.map(c => (c.type === 'Monster' ? 'bottom' : String(keep.indexOf(c) + 1))));
        st.mine = [...keep, ...st.mine, ...gone]; st.known = Math.max(st.known, n) - gone.length; log(st, 'effect', `${src}: top ${n}: ${top.map(c => c.name).join(', ')} — ${gone.length} Monster(s) to the bottom`); break;
      }
      case 'radar': {
        const n = Math.min(e.a, st.mine.length), top = st.mine.splice(0, n), mons = top.filter(c => c.type === 'Monster').length;
        shuffle(st, top); st.mine.unshift(...top); st.known = Math.max(st.known, n);          // they go back on top, shuffled, and face up: nobody has to remember them
        peek(st, src, top, (mons ? `${mons} Monster${mons === 1 ? '' : 's'}: +${e.b * mons} {heart}.` : 'No Monsters, so no {heart}.') + ' They go back on top, shuffled and face up. 1 is dug next.');
        log(st, 'effect', `${src}: top ${n} had ${mons} Monster(s); shuffled back on top`); gain(st, 'heart', e.b * mons, src, depth); break;
      }
      case 'crystal': {
        const n = Math.min(e.a, st.mine.length), top = st.mine.splice(0, n);
        const play = top.filter(c => c.type === 'Ongoing'), back = top.filter(c => c.type !== 'Ongoing');
        st.mine.unshift(...back); st.known = Math.max(st.known, n) - play.length; log(st, 'effect', `${src}: top ${n}: ${top.map(c => c.name).join(', ')}`);
        peek(st, src, top, (play.length ? `${play.length} Ongoing card${play.length === 1 ? '' : 's'} put into play.` : 'No Ongoing cards.') + ' The rest go back on top, face up. 1 is dug next.', top.map(c => (c.type === 'Ongoing' ? 'played' : String(back.indexOf(c) + 1))));
        for (const c of play) { if (over(st)) break; place(st, c, depth + 1); }
        break;
      }
      case 'reveal': {
        const want = e.a === 'Immediate' ? ['Immediate'] : ['Ongoing'], seen = [];
        let hit = null;
        while (st.mine.length) { const c = st.mine.shift(); if (want.includes(c.type)) { hit = c; break; } seen.push(c); }
        st.mine.push(...seen); shuffle(st, st.mine); st.known = 0;
        if (!hit) { log(st, 'effect', `${src}: no ${e.a} card in your Mine`); why(st, `No ${e.a} card left in your Mine`); }
        else { peek(st, src, [hit], `Found it, after looking at ${seen.length} other card${seen.length === 1 ? '' : 's'}. The rest are shuffled back.`); log(st, 'effect', `${src}: found ${hit.name} (revealed ${seen.length} others, shuffled back)`); if (hit.type === 'Immediate') playImmediate(st, hit, depth + 1, true); else place(st, hit, depth + 1); }
        break;
      }
      case 'cave': {
        let n = 0, guard = st.mine.length + R.maxChain;           // cards that slide back into the Mine (Boomerang) must not make this loop forever
        while (st.mine.length && !over(st) && guard-- > 0) {
          const c = st.mine.shift(); st.known = Math.max(0, st.known - 1);
          if (c.type === 'Monster') { st.mine.unshift(c); st.known = 1; peek(st, src, [c], `A Monster, after ${n} card${n === 1 ? '' : 's'} dug. It goes back on top of your Mine, face up.`); log(st, 'effect', `${src}: found ${c.name} — it goes back on top, face up`); return; }
          n++; log(st, 'dig', `${src}: digs ${c.name}`); resolveDug(st, c, depth + 1);
        }
        log(st, 'effect', `${src}: dug ${n} cards and found no Monster`); break;
      }
      case 'sneak': {
        for (let k = 0; k < (e.a || 1) && !over(st); k++) {          // (a Cloning Machine among them waits for its place until both are dug)
          const c = st.mine.shift(); st.known = Math.max(0, st.known - 1);
          if (!c) { log(st, 'effect', `${src}: your Mine is empty`); break; }
          log(st, 'dig', `${src}: digs ${c.name}`); resolveDug(st, c, depth + 1, { autoDefeat: true });
        }
        break;
      }
      case 'clone': break;                                // an Ongoing card; handled when placed
      case 'whenKept': break;                             // only matters in Prep (Booster Pack)
    }
  }
  const immediates = st => st.discard.filter(c => c.type === 'Immediate');          // (the last one is on top)
  const lastIndex = (arr, fn) => { for (let i = arr.length - 1; i >= 0; i--) if (fn(arr[i])) return i; return -1; };
  // A card that looks at your Mine shows you what it saw: a pop-up with those cards and what came of it (the Mine itself may be shuffled again straight after).
  const peek = (st, src, cards, note, tags) => { st.peekN = (st.peekN || 0) + 1; st.peek = { n: st.peekN, src: String(src), cards: cards.map((c, i) => ({ id: c.id, uid: c.uid, tag: tags ? tags[i] : (cards.length > 1 ? String(i + 1) : '') })), note }; };
  const peekNames = (st, n) => st.mine.slice(0, n).map(c => c.name).join(', ') || 'nothing';

  // ---------------- digging ----------------
  function place(st, c, depth) {                           // a Power or an Ongoing card comes into play
    const b = compile(c);
    if (isNumbered(c)) { st.line.push({ card: c, at: c.number, base: c.number, tapped: false }); log(st, 'dig', `${c.name} is in play at ${c.number}`); }
    else { st.ongoing.push(c); log(st, 'dig', `${c.name} is in play`); if (b.ongoing.flags.clone) st.pending = { kind: 'clone', card: c }; }
    doing(st, c, () => {
      if (b.dug.length) run(st, b.dug, { src: c, depth });
      refreshPet(st);
      if (isNumbered(c) || over(st)) return;
      if (c.fromKit && st.monstersDug === 0) for (const e of b.ongoing.startDig) run(st, [e], { src: c, depth });     // "at the start of each Dig": your kit is how a Dig starts
      else if (b.ongoing.startDig.length) why(st, 'It only works from your Starter Kit');
      if (st.monstersDug > 0 && !st.fight && b.ongoing.transforms.some(t => t.kind === 'double')) why(st, 'You have already met your first Monster');
      if (b.ongoing.flags.bounty !== undefined && st.board && st.board.final) why(st, 'Gems do not count in the last round');
    });
  }
  function placeConsumable(st, c, depth) {                 // a Consumable goes to your play area; you use it when you choose (see useConsumable)
    st.cons.push(c); log(st, 'dig', `${c.name} is in your play area`);
    const b = compile(c); if (b.dug.length) doing(st, c, () => run(st, b.dug, { src: c, depth }));
  }
  function playImmediate(st, c, depth, revealed = false) {
    const ctx = { src: c, depth };
    log(st, 'dig', `${c.name} (Immediate)`);
    doing(st, c, () => run(st, compile(c).effects, ctx));
    if (!ctx.moved) st.discard.push(c);
    if (!revealed) fire(st, 'digImmediate', {}, depth + 1);
  }
  // The gauntlet: after all 9 Monsters of the Mine, the Mine gives out Monsters with no card, only a number: 8, then 1 more each time. They are known before you dig them (face up on the empty Mine); they pay no Loot.
  const bonusCard = dmg => ({ id: 'BONUS', name: 'Gauntlet Monster', type: 'Monster', number: null, deck: '', count: 1, text: `{damage} ${dmg}`, bonus: true, uid: uid++, damageNow: dmg });
  const bonusDamage = st => Math.min(R.beyond.maxDamage, R.beyond.firstDamage + st.beyond);
  function peekBonus(st) { const dmg = bonusDamage(st); if (!st.bonusNext || st.bonusNext.damageNow !== dmg) st.bonusNext = bonusCard(dmg); return st.bonusNext; }
  function resolveDug(st, c, depth = 0, opt = {}) {
    if (over(st)) return;
    const b = compile(c);
    if (c.type === 'Treasure') { st.discard.push(c); st.geodeGems += b.worth || 0; log(st, 'dig', `${c.name}: +${b.worth} {gem}`); }
    else if (c.type === 'Immediate') playImmediate(st, c, depth);
    else if (isNumbered(c) || c.type === 'Ongoing') place(st, c, depth);
    else if (c.type === 'Consumable') placeConsumable(st, c, depth);
    else if (c.type === 'Monster') startFight(st, c, opt);
    refreshPet(st);
  }
  function dig(st) {
    if (!can(st).dig) return false;
    // (a fix: in the last round nobody can bank, so a Mine that only goes round in a loop, such as a lone Boomerang or Echo with Rewind Tape,
    //  would never reach a Monster and the round could never end. After R.endless.cards cards in a row with no Monster, the Dig ends and keeps its number.
    //  A Mine that beats everything ends at R.mostMonsters: see finishFight.)
    if (st.board && st.board.final) {
      const fl = st.flags;
      if (fl.loopMon !== st.monstersDug || fl.loopAt === undefined) { fl.loopMon = st.monstersDug; fl.loopAt = st.digs; }
      if (st.digs - fl.loopAt >= R.endless.cards) { const s = score(st); st.over = { kind: 'bank', looped: true, ...s, seq: ++overSeq }; log(st, 'sys', `Your Mine only goes round in a loop, so your Dig ends here: you keep ${s.survived} Monster${s.survived === 1 ? '' : 's'} survived.`); return true; }
    }
    st.digs++; st.hit = null; delete st.idle;
    st.flags.lastOutcome = undefined; let c = st.mine.shift(); st.known = Math.max(0, st.known - 1);
    if (!c) { c = peekBonus(st); st.bonusNext = null; st.beyond++; log(st, 'dig', `Your Mine is empty — a ${c.name} appears`); }
    else log(st, 'dig', `You dig ${c.name}`);
    st.last = c;
    const opts = digOptions(st, c);
    if (opts.length) { st.pending = { kind: 'dug', card: c, options: opts }; log(st, 'dig', `${c.name}: you may use ${opts.map(o => o.name).join(' or ')} instead of resolving it`); return true; }
    resolveDug(st, c);
    return true;
  }
  // Cards that let you do something else with a card you have just dug (Shoo Spray: put it on the bottom of the Mine; Time Wizard: shuffle an Immediate card back).
  function digOptions(st, c) {
    const out = [];
    if (c.id === 'BONUS') return out;
    for (const k of st.cons) if (compile(k).cons.abilities.some(a => a.op === 'shoo')) out.push({ kind: 'shoo', card: k, name: k.name });
    if (c.type === 'Immediate') { const w = flagCard(st, 'timeWizard'); if (w) out.push({ kind: 'wizard', card: w, name: w.name }); }
    return out;
  }
  // The choice for a dug card: 'resolve' (the usual), or the uid of the card you use on it.
  function chooseDug(st, how) {
    const p = st.pending; if (!p || p.kind !== 'dug') return false;
    const c = p.card; st.pending = null;
    const o = how === 'resolve' || how === undefined ? null : p.options.find(x => String(x.card.uid) === String(how));
    if (!o) { resolveDug(st, c); return true; }
    if (o.kind === 'shoo') { discardCons(st, o.card); st.mine.push(c); st.last = c; log(st, 'effect', `${o.card.name}: ${c.name} goes to the bottom of your Mine instead`); }
    else { st.mine.push(c); shuffle(st, st.mine); st.known = 0; log(st, 'effect', `${o.card.name}: ${c.name} is shuffled back into your Mine`); }
    refreshPet(st);
    return true;
  }

  // ---------------- the Monster roll ----------------
  function rollDie(st) { if (st.dice && st.dice.length) return st.dice.shift(); return 1 + st.rng.int(R.die); }
  function startFight(st, m, opt = {}) {
    st.monstersDug++;
    const set = m.id, n = st.setCount[set] = (st.setCount[set] || 0) + 1, b = compile(m), lad = b.ladder || [0];          // (a Monster whose text is no damage ladder deals nothing rather than crash)
    const dmg = m.bonus ? m.damageNow : lad[Math.min(n, lad.length) - 1];
    const prev = st.fight;                                    // a Monster dug by Sneak Attack while another is being faced must not replace it
    const f = st.fight = { monster: m, damage: dmg, step: m.bonus ? undefined : Math.min(n, lad.length), phase: 'before', die: null, result: 0, lastDie: null, first: st.monstersDug === 1, fixed: null,
      markers: 0, halve: false, noDamage: false, defeat: false, byPet: false, surviveAt: null, rolls: 0, again: false, plan: 0, spent: 0, rollSpent: 0, pre: {}, parts: [],
      fired: [], rollFired: [], deferred: [], used: [], n: st.monstersDug, finisher: null, finisherUsed: false, faced: false };
    log(st, 'dig', `${m.name}${m.bonus ? '' : ' #' + n} — deals ${dmg} {damage}`);
    if (!prev && st.flags.petTreatNext) { st.flags.petTreat = st.flags.petTreatNext; delete st.flags.petTreatNext; }
    refreshPet(st);
    const cow = st.ongoing.find(o => compile(o).ongoing.flags.cowcatcher);
    if (cow) { f.noDamage = true; log(st, 'effect', `${cow.name}: this Monster deals no {damage}`); st.ongoing.splice(st.ongoing.indexOf(cow), 1); st.discard.push(cow); log(st, 'effect', `${cow.name} is discarded`); }
    if (opt.autoDefeat) { fire(st, 'digMonster', { damage: dmg }, 1); f.defeat = true; log(st, 'effect', `The Monster is defeated without a roll`); if (!over(st)) finishFight(st, true, 0, !!prev); st.fight = over(st) ? null : prev; return; }
    fire(st, 'digMonster', { damage: dmg }, 1);
    if (over(st)) return;
    if (st.flags.clover !== undefined) { f.fixed = st.flags.clover; delete st.flags.clover; f.phase = 'after'; f.result = f.fixed; f.parts = [{ label: 'Fixed', v: f.fixed }]; log(st, 'roll', `No roll: your power is ${f.fixed}`); }
  }
  // What a roll adds up to: the die (or dice), the Grit you spent, the cards' bonuses, then what cards change the result into. Never the bare die.
  function modsTotal(st, f) {
    let t = 0;
    for (const o of st.ongoing) for (const m of compile(o).ongoing.mods) {
      if (m.vsDamage !== undefined && !(f.damage >= m.vsDamage)) continue;
      if (m.heartAtMost !== undefined && !(st.heart <= m.heartAtMost)) continue;
      let v = m.plus;
      if (m.perSurvived) v = Math.min(m.cap, m.plus * Math.floor(st.survived / m.perSurvived));
      if (m.perImmediate) v = Math.min(m.cap, m.plus * st.discard.filter(c => c.type === 'Immediate').length);
      t += v;
    }
    return t;
  }
  function transform(st, f, r, pre) {
    const ts = []; for (const o of st.ongoing) for (const t of compile(o).ongoing.transforms) { if (t.may) continue; ts.push({ ...t, n: 1 }); }          // (a "you may" card only does something when you use it: see useMod)
    for (const kind of RL.transformOrder) {
      if (kind === 'double') { if (f.first) for (const t of ts) if (t.kind === 'double') r *= 2; if (pre && pre.double) r *= 2 ** pre.double; continue; }
      for (const t of ts) {
        if (t.kind !== kind) continue;
        if (kind === 'becomes' && r === t.from) r = t.to;
        else if (kind === 'floor' && r < t.below) r = t.to;
      }
    }
    return r;
  }
  // The result of one roll with this die: { total, parts }. `pre` holds the "before any roll" Consumables you used; `grit` is the roll boost from Grit.
  function rollValue(st, f, die, grit, pre, next) {          // next: a roll that uses up "+2 to your next roll"
    const parts = []; let d = die; pre = pre || {};
    if (pre.set) { d = pre.set; parts.push({ label: 'Die made', v: d }); } else parts.push({ label: 'Die', v: d });
    if (pre.second) { d += pre.second; parts.push({ label: 'Second die', v: pre.second }); }
    let r = d;
    if (grit) { parts.push({ label: 'Grit', v: grit }); r += grit; }
    let mt = modsTotal(st, f) + (pre.plus || 0) + (next ? (st.flags.nextRoll || 0) : 0); if (mt) { parts.push({ label: 'Cards', v: mt }); r += mt; }
    const t = transform(st, f, r, pre); if (t !== r) parts.push({ label: 'Cards change it to', v: t, set: true });
    return { total: t, parts, raw: r };
  }
  function result(st) {
    const f = st.fight; if (!f) return null;
    return { total: f.result, parts: f.parts || [], die: f.die };
  }
  const resultTotal = st => (st.fight ? st.fight.result : 0);
  // ---- Grit ----
  const gritLeft = (st, f) => Math.max(0, st.grit);          // what you may spend: all you have (the only limit is what the track can hold)
  function planGrit(st, n) {                                  // before a roll: how much Grit goes into it (+1 each). Nothing is spent until you roll.
    const f = st.fight; if (!f || f.phase !== 'before' || over(st)) return false;
    f.plan = clamp(Math.floor(n), 0, gritLeft(st, f)); return true;
  }
  const planBoost = (st, f) => { const d = flag(st, 'drone'); return f.plan * G.before + (f.plan > 0 && d !== undefined ? d - G.before : 0); };
  function spentOnRoll(st, f) {                                // "Whenever you spend 3+ Grit on one roll": once a roll's Grit reaches the number, the watchers hear of it
    for (const o of st.ongoing) for (const w of compile(o).ongoing.watchers) if (w.ev === 'spendGrit' && f.rollSpent >= w.min && !(f.caddy || (f.caddy = {}))[o.uid + ':' + f.rolls]) { f.caddy[o.uid + ':' + f.rolls] = true; run(st, [w.react], { src: o, depth: 0 }); }
  }
  // After the roll: 3 Grit is +1 to the result (the cards it now reaches are powered up); a card can make it 2.
  const gritAfterCost = st => { const r = flag(st, 'afterRate'); return r === undefined ? G.after : Math.min(G.after, r); };
  function spendGrit(st, steps = 1) {
    const f = st.fight; if (!f || f.phase !== 'after' || over(st)) return false;
    const cost = steps * gritAfterCost(st); if (steps < 1 || cost > gritLeft(st, f)) return false;
    st.grit -= cost; f.spent += cost; f.rollSpent += cost;
    f.result += steps; f.parts = [...f.parts, { label: 'Grit after', v: steps }];
    log(st, 'effect', `You spend ${cost} {grit}: +${steps} to your power → ${f.result}`);
    spentOnRoll(st, f); return true;
  }
  // Would one more spend of Grit after the roll power up a card you cannot use now? (Otherwise the game does not suggest it.)
  function gritUseful(st) {
    const f = st.fight; if (!f || over(st) || f.phase !== 'after' || !canSpendGrit(st)) return false;
    const c = clone(st), g = c.fight; if (!g || !spendGrit(c)) return false;
    return eligible(c).length + usable(c).length + mayUse(c).length > eligible(st).length + usable(st).length + mayUse(st).length;
  }
  function canSpendGrit(st) { const f = st.fight; return !!f && !over(st) && f.phase === 'after' && gritLeft(st, f) >= gritAfterCost(st); }
  // ---- rolling ----
  function roll(st) {
    if (!can(st).roll) return false;
    const f = st.fight;
    if (f.deferred.length) runDeferred(st);          // what was waiting for the other cards of the last roll happens now
    f.rollSpent = 0;
    const boost = planBoost(st, f);
    if (f.plan > 0) { st.grit -= f.plan; f.spent += f.plan; f.rollSpent = f.plan; log(st, 'effect', `You spend ${f.plan} {grit} before the roll: +${boost}`); }
    const pre = f.pre; f.pre = {}; const grit = f.plan; f.plan = 0;
    const d = pre.set ? rollDie(st) && pre.set : rollDie(st), d2 = pre.twice ? rollDie(st) : 0;
    const rv = rollValue(st, f, d, boost, { ...pre, second: d2 || undefined }, true);
    f.die = d; f.lastDie = d; f.rolls++; f.phase = 'after'; f.again = false; f.rollFired = [];          // (damage already on the Monster may be enough: see markDefeat, after the result is added up)
    delete st.flags.nextRoll; delete f.risked; delete f.risk;
    log(st, 'roll', `You roll ${pre.set ? `a 6 (made by a card)` : d}${d2 ? ` and ${d2}` : ''} → ${rv.total}`);
    if (grit) spentOnRoll(st, f);
    fire(st, 'rollExact', { die: d }, 1);
    applyRoll(st, f, rv);
    return true;
  }
  // A roll has a value: that is your result now (an Extra Roll does not keep the best one), and the cards that are still upright and at or below it are powered up.
  function applyRoll(st, f, rv) {
    f.result = rv.total; f.parts = rv.parts; f.lastTotal = rv.total;
    markDefeat(st);          // damage already on the Monster may be as much as it deals
    afterRoll(st, f);
  }
  function afterRoll(st, f) {                                // free Extra Rolls from Ongoing cards that look at the result
    if (over(st) || st.fight !== f) return;
    const lim = flag(st, 'sparkLow');
    if (lim !== undefined && !f.sparkUsed && f.result <= lim && f.fixed === null) { f.sparkUsed = true; const o = flagCard(st, 'sparkLow'); log(st, 'roll', `${o.name}: your power is ${lim} or less — a free Extra Roll`); f.phase = 'before'; f.again = true; }
  }
  const freeSpin = st => false;
  function reroll(st, opt = {}) {
    const c = can(st); if (!c.reroll) return false;
    const f = st.fight, th = flag(st, 'thorned'), useHealth = !!th && (opt.withHealth || st.reroll <= 0);
    if (useHealth) { lose(st, th, 'Thorned Gadget'); if (over(st)) return true; } else { st.reroll -= 1; fire(st, 'spendReroll', {}, 1); }
    log(st, 'roll', `You take an Extra Roll${useHealth ? ' (paid with {heart})' : ''}`);
    f.phase = 'before'; f.again = true; return true;          // you may put Grit and Consumables into this roll too; then you roll
  }
  // For the AI and tests: an Extra Roll and the roll at once, with `grit` Grit put into it.
  function rerollNow(st, grit = 0, opt = {}) { if (!reroll(st, opt)) return false; if (st.fight && st.fight.phase === 'before') { planGrit(st, grit); roll(st); } return true; }

  // ---------------- using the cards the result reaches ----------------
  // A card is powered up when it is upright and its number is at or below your result. It is OFFERED when everything it asks for is true right now:
  // "If you have 4 {heart} or less, ..." does nothing at 7 {heart}, so it waits (still upright) for a time when it does.
  const needHeart = (st, effs) => {                                   // the most {heart} you may have for this card to do anything, or null when it asks nothing of the kind (or is met)
    let need = null;
    for (const e of effs) {
      if (e.op === 'seq') { const n = needHeart(st, e.list); if (n === null) return null; need = n; continue; }
      if (e.op === 'if' && e.cond && e.cond.heartAtMost !== undefined && st.heart > e.cond.heartAtMost) { need = e.cond.heartAtMost; continue; }
      return null;                                                    // some effect has no such condition: the card does something
    }
    return need;
  };
  const unmetFor = (st, entry) => needHeart(st, compile(entry.card).effects);
  // A card with nothing left to do is not offered: one that only softens the damage once there is no damage left to take, one that only defeats the Monster once it is defeated,
  // one that only heals you at full Health, one that only gives what the track is already full of.
  const flatOps = effs => effs.flatMap(e => e.op === 'seq' ? flatOps(e.list) : [e]);
  const heals = e => (e.op === 'list' && e.items.every(it => !it.lose && it.res === 'heart')) || e.op === 'gainHalf' || e.op === 'gainDmg' || (e.op === 'gainPer' && e.res === 'heart');
  function pointless(st, entry) {
    const f = st.fight, effs = flatOps(compile(entry.card).effects), ops = effs.map(e => e.op);
    if (!ops.length) return false;
    if (effs.every(e => e.op === 'if' && e.cond.dmgAtMost !== undefined && f.damage > e.cond.dmgAtMost)) return true;          // "If this Monster's damage is 3 or less": it is not
    if (st.heart >= R.caps.heart && effs.every(heals)) return true;
    if (effs.every(e => e.op === 'list' && e.items.every(it => !it.lose && st[it.res] >= R.caps[it.res]))) return true;
    if (effs.every(e => e.op === 'if' && e.cond && e.cond.noOther && (f.rollFired.some(x => x !== entry) || (e.then && e.then.op === 'list' && e.then.items.every(it => !it.lose && st[it.res] >= R.caps[it.res]))))) return true;          // "If no other card triggers": not once another has, and not when there is no room for what it gives
    const soften = ['mark', 'markPer', 'halve', 'noDamage', 'survive1'];
    if (f.defeat) return ops.every(o => soften.includes(o) || o === 'defeat');
    return previewDamage(st) === 0 && ops.every(o => soften.includes(o));
  }
  // A card that only saves you from BOOM (Lucky Cricket) is never tapped by you: it works by itself, at the moment the damage would knock you out.
  const autoOnly = e => { const ops = flatOps(compile(e.card).effects).map(x => x.op); return ops.length > 0 && ops.every(o => o === 'survive1'); };
  function eligible(st, withAuto) {
    const f = st.fight; if (!f || f.phase !== 'after' || over(st)) return [];
    return st.line.filter(e => !e.tapped && e.at <= f.result && unmetFor(st, e) === null && !pointless(st, e) && (withAuto || !autoOnly(e))).sort((a, b) => a.at - b.at || st.line.indexOf(a) - st.line.indexOf(b));
  }
  // Effects that need to know which OTHER cards were used ("for each other card that triggers", "if no other card triggers") wait until you have chosen.
  const needsFinal = effs => effs.some(e => (e.op === 'gainPer' && e.per === 'otherTriggers') || (e.op === 'if' && e.cond && e.cond.noOther) || (e.op === 'seq' && needsFinal(e.list)));
  // Use a card: it does its thing (twice with a Cloning Machine under it) and lies down until the battle is over.
  function trigger(st, entry, hold) {
    const f = st.fight; if (!f || over(st) || !eligible(st, true).includes(entry)) return false;
    const effs = compile(entry.card).effects;
    entry.tapped = true; f.fired.push(entry); f.rollFired.push(entry);
    log(st, 'roll', `You use ${entry.card.name} (${entry.at})${needsFinal(effs) ? ' — it counts the other cards once you have chosen' : ''}`, { card: entry.card.uid });
    if (needsFinal(effs)) f.deferred.push(entry);
    else doing(st, entry.card, () => { for (let k = 0; k < timesE(entry) && !over(st) && st.fight === f; k++) run(st, effs, { src: entry.card, depth: 0, pet: !!entry.pet }); });
    if (!over(st) && st.fight === f) fire(st, 'triggers', { n: f.rollFired.length }, 1);
    if (!hold && st.fight === f && !over(st) && f.deferred.length && !eligible(st).length) runDeferred(st);          // no other card can be used any more: "if no other card triggers" is settled
    if (st.fight === f && !over(st) && f.finisher && f.defeat) { discardCons(st, f.finisher); f.finisher = null; }
    return true;
  }
  const triggerFully = trigger;
  function triggerAll(st) {                                // the order a hurried player would use: your Pet first, then lowest number first, again and again while a card raises the result
    const f = st.fight;
    const pet0 = eligible(st).find(e => e.pet); if (pet0) trigger(st, pet0, true);
    for (let n = 0; n < 6 && st.fight && !over(st); n++) { const m = mayUse(st); if (!m.length) break; useMod(st, m[0]); }          // (what you may change comes first: a changed result can reach more cards)
    for (let n = 0; n < 60 && st.fight === f && !over(st); n++) { const el = eligible(st); if (!el.length) break; trigger(st, el.find(e => e.pet) || el[0], true); }
    if (st.fight === f && f && f.deferred.length && !over(st)) runDeferred(st);
    if (st.fight === f && f && f.defeat) useAllDefeat(st);          // a defeated Monster: the cards that react to it are used too
  }
  // "Whenever you defeat a Monster, ...": these Ongoing cards glow once the Monster is defeated and you tap them (or Use all), so you can follow what happens. Unused ones are skipped when you dig on.
  function defeatReady(st) {
    const f = st.fight; if (!f || !f.defeat || f.phase !== 'after' || over(st)) return [];
    const used = f.defeatUsed || [], out = [];
    for (const o of st.ongoing) for (const w of compile(o).ongoing.watchers) if (w.ev === 'defeat' && !used.includes(o.uid)) out.push({ card: o, w });
    return out;
  }
  function useDefeat(st, card) {
    const r = defeatReady(st).find(x => x.card === card); if (!r) return false;
    const f = st.fight; (f.defeatUsed = f.defeatUsed || []).push(card.uid);
    log(st, 'effect', `${card.name}: you defeated the Monster`); run(st, [r.w.react], { src: card, depth: 1 }); return true;
  }
  function useAllDefeat(st) { let n = 0; for (const r of defeatReady(st)) if (useDefeat(st, r.card)) n++; return n; }
  function runDeferred(st) {
    const f = st.fight; const list = f.deferred.splice(0);
    for (const e of list) { if (over(st)) return; doing(st, e.card, () => { for (let k = 0; k < timesE(e); k++) run(st, compile(e.card).effects, { src: e.card, depth: 0 }); }); }
  }

  // ---------------- Consumables ----------------
  function discardCons(st, c) {
    const i = st.cons.indexOf(c); if (i >= 0) st.cons.splice(i, 1);
    st.discard.push(c); log(st, 'effect', `${c.name} is discarded`);
    fire(st, 'discardConsumable', {}, 1);
  }
  const dmgNow = st => previewDamage(st);
  const inFight = st => !!st.fight && !over(st);
  const after = st => inFight(st) && st.fight.phase === 'after';
  const before = st => inFight(st) && st.fight.phase === 'before';
  const idleOK = st => !over(st) && !st.pending;
  // Can this ability be used right now? Returns true, or false. (`ab`: one entry of the card's abilities)
  function abilityOK(st, c, ab) {
    const f = st.fight;
    if (over(st) || st.pending) return false;
    switch (ab.op) {
      case 'shoo': return false;                                  // it works when you dig a card (see chooseDug)
      case 'gain': case 'gainBottom': case 'gainPerCard': case 'scanner': case 'refresh': return true;
      case 'ifHeartIs': return st.heart === ab.a;
      case 'gainHalfRoll': return after(st);
      case 'preSet': return before(st) && !f.pre.set && !f.pre.twice;
      case 'preDouble': return before(st);
      case 'preTwice': return before(st) && !f.pre.set && !f.pre.twice;
      case 'prePlusVs': return before(st) && f.damage >= ab.a;
      case 'prePlusBooster': case 'confidence': return before(st);
      case 'dire': return after(st) && f.result <= st.heart && f.fixed === null;
      case 'beating': return after(st) && f.result >= ab.min && dmgNow(st) >= st.heart && f.surviveAt === null;
      case 'blast': return after(st) && dmgNow(st) > 0;
      case 'digMonsterGain': return inFight(st) && f.damage >= ab.a;
      case 'ductTape': return true;
      case 'generator': return true;
      case 'finisher': return after(st) && !f.defeat && !f.finisherUsed && !f.byPet && f.fixed === null;
      case 'damageGain': return !!st.hit && !st.fight && st.hit.result >= ab.min;          // after the damage is taken, until you dig on
      case 'goodFortune': return st.discard.some(x => x.type === 'Immediate');
      case 'luck': return after(st) && f.fixed === null;
      case 'coin': return after(st) && f.lastDie !== null && f.lastDie <= 2;
      case 'inverter': return after(st);
      case 'putDamage': return inFight(st);
      case 'vial': return after(st);
      case 'rollGain': return after(st) && f.result >= ab.min;
      case 'timeTurner': return st.discard.some(x => x.type === 'Immediate');
      case 'unstable': return after(st) && f.fixed === null && f.result <= 2;
      case 'petDefeatGain': return inFight(st) && st.fight.defeat && st.fight.byPet;
      case 'defeatGain': return inFight(st) && st.fight.defeat;
      case 'untapAll': return inFight(st) && st.line.some(e => e.tapped);
      case 'refresh': return inFight(st) && (st.line.some(e => e.tapped) || st.heart < R.caps.heart);
    }
    return false;
  }
  // The Consumables you could use now: [{ card, ab }]
  function usable(st) {
    const out = [];
    for (const c of st.cons) for (const ab of compile(c).cons.abilities) if (abilityOK(st, c, ab)) out.push({ card: c, ab });
    return out;
  }
  function useConsumable(st, c, opt = {}) {
    const found = usable(st).find(x => x.card === c && (opt.op === undefined || x.ab.op === opt.op)); if (!found) return false;
    const ab = found.ab, f = st.fight, src = c.name, ctx = { src: c, depth: 0 };
    let keep = false, discard = true;
    switch (ab.op) {
      case 'gain': case 'digMonsterGain': case 'damageGain': case 'rollGain': case 'petDefeatGain': case 'defeatGain': case 'ifHeartIs':
        if (ab.op === 'ifHeartIs') gain(st, 'heart', ab.b, src); else run(st, [{ op: 'list', items: ab.items }], ctx); break;
      case 'gainBottom': run(st, [{ op: 'list', items: ab.items }], ctx); st.cons.splice(st.cons.indexOf(c), 1); st.mine.push(c); st.known = Math.max(0, Math.min(st.known, st.mine.length - 1)); log(st, 'effect', `${src} goes on the bottom of your Mine`); discard = false; fire(st, 'discardConsumable', {}, 1); break;
      case 'gainHalfRoll': gain(st, 'heart', Math.ceil(f.result / 2), src); break;
      case 'gainPerCard': gain(st, 'heart', ab.a * (ab.b === 'Single-Use card' ? st.discard.filter(x => x.type === 'Consumable').length + (ab.c ? 1 : 0) : st.discard.filter(x => x.deck === DDB.run.boosterDeck).length), src); break;
      case 'preSet': f.pre.set = ab.a; log(st, 'effect', `${src}: your next roll's die will be a ${ab.a}`); break;
      case 'preDouble': f.pre.double = (f.pre.double || 0) + 1; log(st, 'effect', `${src}: your next roll will be doubled`); break;
      case 'preTwice': f.pre.twice = true; log(st, 'effect', `${src}: you will roll twice and add the dice`); break;
      case 'prePlusVs': f.pre.plus = (f.pre.plus || 0) + ab.b; log(st, 'effect', `${src}: +${ab.b} to your next roll`); break;
      case 'prePlusBooster': { const n = st.discard.filter(x => x.deck === DDB.run.boosterDeck).length; f.pre.plus = (f.pre.plus || 0) + n; log(st, 'effect', `${src}: +${n} to your next roll`); break; }
      case 'confidence': f.confidenceGain = (f.confidenceGain || 0) + ab.a; log(st, 'effect', `${src}: if your Pet defeats this Monster, +${ab.a} {extraroll}`); break;
      case 'dire': f.pre.plus = (f.pre.plus || 0) + ab.a; f.phase = 'before'; f.again = true; log(st, 'effect', `${src}: roll again with +${ab.a}`); break;
      case 'beating': f.surviveAt = ab.a; log(st, 'effect', `${src}: if this would BOOM you, you survive with ${ab.a} {heart}`); break;
      case 'blast': putMarkers(st, ab.a, src); break;
      case 'ductTape': case 'generator': {
        const pick = opt.pick !== undefined && opt.pick !== null ? fetchable(st, ab).find(x => x.uid === opt.pick) : null;
        if (pick) { st.discard.splice(st.discard.indexOf(pick), 1); log(st, 'effect', `${src}: takes ${pick.name} from your discard pile`); st.cons.splice(st.cons.indexOf(c), 1); st.discard.push(c); fire(st, 'discardConsumable', {}, 1); log(st, 'effect', `${c.name} is discarded`); discard = false; if (pick.type === 'Consumable') st.cons.push(pick); else place(st, pick, 0); }
        else gain(st, 'grit', ab.a, src);
        break;
      }
      case 'finisher': { f.finisherUsed = true; f.finisher = c; f.phase = 'before'; f.again = true; discard = false; keep = true; log(st, 'effect', `${src}: you roll once more`); break; }
      case 'goodFortune': { const moved = [], take = opt.pick && opt.pick.length ? opt.pick.slice(0, ab.a) : null; for (let k = 0; k < (take ? take.length : ab.a); k++) { const i = take ? st.discard.findIndex(x => x.uid === take[k] && x.type === 'Immediate') : lastIndex(st.discard, x => x.type === 'Immediate'); if (i < 0) break; moved.push(st.discard.splice(i, 1)[0]); } st.mine.push(...moved); shuffle(st, st.mine); st.known = 0; log(st, 'effect', `${src}: ${moved.map(x => x.name).join(', ')} shuffled into your Mine`); break; }
      case 'luck': {
        if (f.result >= ab.min) {
          const want = opt.die === undefined ? R.die : clamp(Math.round(opt.die), 1, R.die), rv = rollValue(st, f, want, 0, {}, false);
          log(st, 'effect', `${src}: you set the die to ${want} → ${rv.total}`); f.die = want; f.lastDie = want;
          f.result = rv.total; f.parts = rv.parts;
        } else gain(st, 'grit', ab.items[0].n, src);
        break;
      }
      case 'coin': run(st, [{ op: 'list', items: ab.items }], ctx); break;
      case 'inverter': { st.heart = clamp(f.result, 0, R.caps.heart); log(st, 'effect', `${src}: {heart} set to ${st.heart}`); if (f.result >= 1 && f.result <= 4) gain(st, 'heart', ab.a, src); if (st.heart === 0) boom(st, `${src} set your {heart} to 0`); break; }
      case 'putDamage': putMarkers(st, ab.a, src); break;
      case 'vial': putMarkers(st, Math.ceil(f.result / 2), src); break;
      case 'scanner': gain(st, 'grit', ab.a, src); apply(st, { op: 'look', n: ab.b }, ctx); break;
      case 'timeTurner': { const i = opt.pick !== undefined ? st.discard.findIndex(x => x.uid === opt.pick && x.type === 'Immediate') : lastIndex(st.discard, x => x.type === 'Immediate'); if (i >= 0) { const [x] = st.discard.splice(i, 1); st.mine.unshift(x); st.known = Math.min(st.mine.length, st.known + 1); log(st, 'effect', `${src}: ${x.name} goes on top of your Mine`); } break; }
      case 'untapAll': untapAll(st, src); break;
      case 'refresh': untapAll(st, src); gain(st, 'heart', ab.a, src); break;
      case 'unstable': f.result = ab.a; f.parts = [...f.parts, { label: 'Made a', v: ab.a, set: true }]; log(st, 'effect', `${src}: your power becomes ${ab.a}`); break;
    }
    if (discard && st.cons.includes(c)) discardCons(st, c);
    refreshPet(st);
    return true;
  }
  function untapAll(st, src) { let n = 0; for (const e of st.line) if (e.tapped) { e.tapped = false; n++; } log(st, 'effect', `${src}: ${n} card${n === 1 ? '' : 's'} stand${n === 1 ? 's' : ''} up again`); }
  // ---- Ongoing cards with an "any time" ability ----
  function actions(st) {
    const out = [];
    if (over(st) || st.pending) return out;
    for (const o of st.ongoing) for (const ab of compile(o).ongoing.actions) {
      if (ab.op === 'workbench') { if (st.grit >= ab.g && st.reroll < R.caps.reroll) out.push({ card: o, ab, dir: 'g2e' }); if (st.reroll >= ab.e2 && st.grit < R.caps.grit) out.push({ card: o, ab, dir: 'e2g' }); }
      else if (ab.op === 'scrap') out.push({ card: o, ab });
      else if (ab.op === 'compactor') { if (st.cons.length) out.push({ card: o, ab }); }
      else if (ab.op === 'discardSelf') out.push({ card: o, ab });
      else if (ab.op === 'risk') { const f = st.fight; if (f && f.phase === 'before' && f.damage >= ab.vs && !(f.risked || []).includes(o.uid)) out.push({ card: o, ab }); }          // (once for each roll)
      else if (ab.op === 'untapAll') { const f = st.fight; if (f && st.line.some(e => e.tapped) && !(f.untapUsed || []).includes(o.uid)) out.push({ card: o, ab }); }
      else if (ab.op === 'tapFor') { if (st.fight && st.line.some(e => !e.tapped) && st[ab.res] < R.caps[ab.res]) out.push({ card: o, ab }); }          // (only while there is room on the track for what it gives)
      else if (ab.op === 'untapTwo') { const f = st.fight; if (f && st.line.some(e => e.tapped) && !(f.untapUsed || []).includes(o.uid)) out.push({ card: o, ab }); }
    }
    return out;
  }
  // opt: { dir } for the Workbench; { pick: [uids] } for the cards a Scrap Dealer / Last Stand / Trash Compactor discards.
  function useAction(st, c, opt = {}) {
    const found = actions(st).filter(x => x.card === c && (opt.dir === undefined || x.dir === opt.dir)); if (!found.length) return false;
    const a = found[0], ab = a.ab, src = c.name;
    if (ab.op === 'workbench') { if (a.dir === 'g2e') { st.grit -= ab.g; gain(st, 'reroll', ab.e, src); } else { st.reroll -= ab.e2; gain(st, 'grit', ab.g2, src); } return true; }
    if (ab.op === 'discardSelf') { removeOngoing(st, c); gain(st, ab.res, ab.n, src); return true; }
    if (ab.op === 'risk') {          // +n to the roll you are about to make; a die of its own says whether the card stays. f.risk is that throw, for the table
      const f = st.fight, d = rollDie(st), gone = d <= ab.low;
      f.pre.plus = (f.pre.plus || 0) + ab.n; (f.risked || (f.risked = [])).push(c.uid); f.riskN = (f.riskN || 0) + 1; f.risk = { uid: c.uid, at: st.ongoing.indexOf(c), name: src, die: d, low: ab.low, gone, plus: ab.n };
      log(st, 'effect', `${src}: +${ab.n} to your next roll. Its die is a ${d}${gone ? '' : ', so it stays'}`); if (gone) removeOngoing(st, c);
      return true;
    }
    if (ab.op === 'untapAll') { (st.fight.untapUsed || (st.fight.untapUsed = [])).push(c.uid); untapAll(st, src); return true; }
    if (ab.op === 'tapFor') {          // tap Power cards you choose (they lie down: they cannot be used this battle), +n for each
      const room = R.caps[ab.res] - st[ab.res], mine = (opt.pick || []).map(u => st.line.find(e => e.card.uid === u && !e.tapped)).filter(Boolean).slice(0, Math.max(0, Math.ceil(room / ab.n)));
      if (!mine.length) return false;
      for (const e of mine) { e.tapped = true; gain(st, ab.res, ab.n, src); }
      log(st, 'effect', `${src}: ${mine.length} card${mine.length === 1 ? '' : 's'} tapped`); return true;
    }
    if (ab.op === 'untapTwo') {          // the card lies down for the rest of the battle; up to n tapped cards you choose stand up
      const mine = (opt.pick || []).map(u => st.line.find(e => e.card.uid === u && e.tapped)).filter(Boolean).slice(0, ab.n);
      if (!mine.length) return false;
      (st.fight.untapUsed || (st.fight.untapUsed = [])).push(c.uid);
      for (const e of mine) e.tapped = false;
      log(st, 'effect', `${src}: ${mine.map(e => e.card.name).join(' and ')} stand${mine.length === 1 ? 's' : ''} up again`); return true;
    }
    if (ab.op === 'scrap') {
      const mine = (opt.pick || []).map(u => st.ongoing.find(x => x.uid === u)).filter(Boolean);          // (Ongoing cards only, so never the Pet)
      if (!mine.length) return false;
      for (const x of mine) { removeOngoing(st, x); gain(st, ab.res, ab.n, src); }
      return true;
    }
    if (ab.op === 'compactor') {
      const mine = (opt.pick || []).map(u => st.cons.find(x => x.uid === u)).filter(Boolean);
      if (!mine.length) return false;
      for (const x of mine) { discardCons(st, x); gain(st, 'heart', ab.n, src); }
      return true;
    }
    return false;
  }
  function removeOngoing(st, c) {
    const e = entryOf(st, c); if (e) st.line.splice(st.line.indexOf(e), 1);
    const i = st.ongoing.indexOf(c); if (i >= 0) st.ongoing.splice(i, 1);
    st.discard.push(c); log(st, 'effect', `${c.name} is discarded`);
    for (const k of Object.keys(st.under)) st.under[k] = st.under[k].filter(x => x !== c);
    st.cloned = st.cloned.filter(u => u !== c.uid);
  }

  // ---------------- facing the Monster: damage, the last thing that happens ----------------
  // Ongoing cards that change your result only if you choose to ("If your result is 1, you may make it a 10"): the ones that could be used right now.
  function mayUse(st) {
    const f = st.fight; if (!f || f.phase !== 'after' || over(st) || f.fixed !== null) return [];
    return st.ongoing.filter(o => !(f.used || []).includes(o.uid) && compile(o).ongoing.transforms.some(t => t.may && f.result === t.from));
  }
  function useMod(st, o) {
    const f = st.fight; if (!f || !mayUse(st).includes(o)) return false;
    const t = compile(o).ongoing.transforms.find(x => x.may); f.used.push(o.uid);
    f.result = t.to; f.parts = [...f.parts, { label: o.name, v: t.to, set: true }];
    log(st, 'roll', `You use ${o.name}: your power is now ${f.result}`); return true;
  }
  // The most the next card you dig could do to you: the next Monster of each set you still have in the Mine; with the Mine known on top, only that card; at the bottom, the gauntlet.
  function maxNextDamage(st) {
    if (!st.mine.length) return peekBonus(st).damageNow;
    let d = 0;
    for (const c of (st.known > 0 ? [st.mine[0]] : st.mine)) {
      if (c.type !== 'Monster') continue;
      const lad = compile(c).ladder; if (!lad) continue;
      d = Math.max(d, lad[Math.min((st.setCount[c.id] || 0) + 1, lad.length) - 1]);
    }
    return d;
  }
  function previewDamage(st) {
    const f = st.fight; if (!f || f.defeat || f.noDamage) return 0;
    let d = f.damage;
    if (RL.damageOrder !== 'markersThenHalve') { if (f.halve) d = Math.floor(d / 2); d = Math.max(0, d - f.markers); }
    else { d = Math.max(0, d - f.markers); if (f.halve) d = Math.floor(d / 2); }
    return d;
  }
  // Take the damage: whatever you chose not to do does not happen.
  function face(st) {
    if (!can(st).face) return false;
    const f = st.fight;
    runDeferred(st); if (over(st)) return true;
    if (!f.faced && !f.defeat) f.faced = true;
    let dmg = previewDamage(st);
    if (!f.defeat && dmg >= st.heart && f.surviveAt === null && anyFlag(st, 'panic') && !st.panicUsed && f.fixed === null) {
      const o = flagCard(st, 'panic'); st.panicUsed = true;
      log(st, 'effect', `${o.name}: this would BOOM you — a free Extra Roll, and the card is discarded`);
      removeOngoing(st, o); f.phase = 'before'; f.again = true; return true;          // roll it: the new result may reach upright cards; then face it again
    }
    finishFight(st, false, dmg); return true;
  }
  // The most Monsters a Dig can have: it ends there with its number kept, in any round. Nobody should get that far, so the table says that something is busted.
  function finishFight(st, auto, dmg, within) {
    endFight(st, auto, dmg, within); if (over(st) || st.survived < R.mostMonsters) return;
    const s = score(st); st.pending = null; st.over = { kind: 'bank', capped: true, ...s, seq: ++overSeq }; log(st, 'sys', `${s.survived} Monsters is as far as a Dig goes: you keep your number. Something in this build is busted.`);
  }
  function endFight(st, auto, dmg = 0, within = false) {          // within: a Monster that Sneak Attack defeats in the middle of another battle (Magpie does Sneak Attack): that battle goes on, so the cards used in it stay down
    const f = st.fight, m = f.monster;
    st.flags.lastOutcome = f.defeat ? 'defeated' : 'survived';        // for the table: the Monster card says how it ended
    st.monsterPile.push(m);                                  // a Monster you are done with, defeated or not, goes in the Monster pile: you can count how many of each you have met
    const loot = m.bonus ? R.beyond.gems : Engine.lootOf(m.text);
    const endBattle = () => { if (within) { st.fight = null; return; } for (const e of st.line) e.tapped = false; delete st.flags.petTreat; refreshPet(st); st.fight = null; };
    if (f.defeat) {
      st.defeated++; st.survived++;
      const bounty = flag(st, 'bounty') || 0, g = m.bonus ? 0 : Math.max(bounty, loot);
      st.monsterGems += g; log(st, 'effect', `${m.name} is defeated${g ? ` — Loot: ${g} {gem}` : ''}`);
      if (f.confidenceGain && f.byPet) gain(st, 'reroll', f.confidenceGain, 'Confidence Booster');
      const left = auto ? [] : defeatReady(st);
      endBattle();
      if (auto) fire(st, 'defeat', {}, 1); else for (const r of left) log(st, 'sys', `${r.card.name} was not used`);
      return;
    }
    let take = 0;
    if (dmg >= st.heart && dmg > 0 && f.surviveAt === null) { const lc = eligible(st, true).find(autoOnly); if (lc) trigger(st, lc, true); }          // Lucky Cricket: it would have been BOOM, so it works (no tap from you)
    if (dmg > 0) {
      take = dmg;
      if (take >= st.heart && f.surviveAt !== null) { take = st.heart - f.surviveAt; log(st, 'effect', `Lucky save: you survive with ${f.surviveAt} {heart}`); }
      st.hit = { n: take, result: f.result };          // "When you take damage" cards can be used now (see abilityOK)
    st.heart -= take; log(st, 'damage', `You take ${take} {damage} (${f.damage}${f.halve ? ', halved' : ''}${f.markers ? ', minus ' + f.markers + ' marker' + (f.markers === 1 ? '' : 's') : ''})`);
      if (st.heart <= 0) { st.heart = 0; endBattle(); boom(st, `${m.name} took your last {heart}`); return; }
    } else log(st, 'damage', `You take no damage`);
    st.survived++; st.monsterGems += m.bonus ? 0 : loot;
    log(st, 'effect', `You survive ${m.name}${!m.bonus && loot ? ` — Loot: ${loot} {gem}` : ''}. Monsters survived: ${st.survived}`);
    endBattle();
    if (take > 0) fire(st, 'takeDamage', { n: take }, 1);
  }

  // ---------------- other actions ----------------
  // The Cloning Machine goes under one of your cards with a number: it fires twice.
  function chooseClone(st, target) {
    if (!st.pending || st.pending.kind !== 'clone') return false;
    const e = st.line.find(x => x === target || x.card === target); if (!e) return false;
    e.cloned = true; st.under[e.card.uid] = [...(st.under[e.card.uid] || []), st.pending.card];
    log(st, 'effect', `${st.pending.card.name} is placed under ${e.card.name}: it triggers twice`); st.pending = null; return true;
  }
  const cloneTargets = st => st.line.slice();
  // ---------------- saving and resuming (iPad Safari may reload the page; a Dig must survive that) ----------------
  const refOf = c => (c ? (c.id === 'BONUS' ? { ...c } : { id: c.id, uid: c.uid }) : c);
  function save(st) {
    const f = st.fight, eu = es => (es || []).map(e => e.card.uid);
    return { v: 2, seed: st.seed, rng: st.rng.state(), dice: st.dice, log: st.log, over: st.over, flags: st.flags, known: st.known, peek: st.peek || null, peekN: st.peekN || 0,
      mine: st.mine.map(refOf), discard: st.discard.map(refOf), monsterPile: st.monsterPile.map(refOf), ongoing: st.ongoing.map(refOf), cons: st.cons.map(refOf), cloned: st.cloned, under: Object.fromEntries(Object.entries(st.under).map(([k, cs]) => [k, cs.map(refOf)])), kit: st.kit.map(refOf), pet: refOf(st.pet), last: refOf(st.last),
      line: st.line.map(e => ({ card: refOf(e.card), at: e.at, base: e.base, pet: !!e.pet, cloned: !!e.cloned, tapped: !!e.tapped })),
      pending: st.pending && { kind: st.pending.kind, card: refOf(st.pending.card), options: (st.pending.options || []).map(o => ({ kind: o.kind, name: o.name, card: refOf(o.card) })) },
      fight: f && { ...f, monster: refOf(f.monster), finisher: refOf(f.finisher), fired: eu(f.fired), rollFired: eu(f.rollFired), deferred: eu(f.deferred) },
      setCount: st.setCount, beyond: st.beyond, digs: st.digs, monstersDug: st.monstersDug, survived: st.survived, defeated: st.defeated,
      geodeGems: st.geodeGems, monsterGems: st.monsterGems, panicUsed: st.panicUsed, heart: st.heart, reroll: st.reroll, grit: st.grit, rules: st.rules, board: st.board, pledge: st.pledge, best: st.best, hit: st.hit, boardApplied: !!st.boardApplied, ...(st.idle ? { idle: st.idle } : {}) };
  }
  // Rebuild a Dig from save(). Cards are looked up in `all` by id, so one card is one object everywhere it appears.
  function load(all, d) {
    if (d.v !== 2) throw new Error('an older save');
    const memo = new Map();
    const deref = r => {
      if (!r) return r;
      if (memo.has(r.uid)) return memo.get(r.uid);
      let c; if (r.id === 'BONUS') c = { ...r }; else { const base = all.find(x => x.id === r.id); if (!base) throw new Error('the game no longer has card ' + r.id); c = { ...base, uid: r.uid }; }
      memo.set(r.uid, c); return c;
    };
    const rng = makeRng(d.seed); rng.restore(d.rng);
    const st = { seed: d.seed, rng, dice: d.dice, log: d.log, over: d.over, flags: d.flags, known: d.known, peek: d.peek || null, peekN: d.peekN || 0,
      mine: d.mine.map(deref), discard: d.discard.map(deref), monsterPile: (d.monsterPile || []).map(deref), ongoing: d.ongoing.map(deref), cons: (d.cons || []).map(deref), cloned: d.cloned || [], under: Object.fromEntries(Object.entries(d.under || {}).map(([k, cs]) => [k, cs.map(deref)])), kit: d.kit.map(deref), pet: deref(d.pet), last: deref(d.last),
      line: d.line.map(e => ({ card: deref(e.card), at: e.at, base: e.base, tapped: !!e.tapped, ...(e.pet ? { pet: true } : {}), ...(e.cloned ? { cloned: true } : {}) })),
      pending: d.pending && { kind: d.pending.kind, card: deref(d.pending.card), ...(d.pending.options ? { options: d.pending.options.map(o => ({ kind: o.kind, name: o.name, card: deref(o.card) })) } : {}) },
      fight: null,
      setCount: d.setCount, beyond: d.beyond, digs: d.digs, monstersDug: d.monstersDug, survived: d.survived, defeated: d.defeated,
      geodeGems: d.geodeGems, monsterGems: d.monsterGems, panicUsed: d.panicUsed, heart: d.heart, reroll: d.reroll, grit: d.grit, rules: d.rules, board: d.board, pledge: d.pledge, best: d.best, hit: d.hit || null, boardApplied: !!d.boardApplied, ...(d.idle ? { idle: { ...d.idle } } : {}) };
    if (d.fight) { const byUid = u => st.line.find(e => e.card.uid === u); const f = d.fight; st.fight = { ...f, monster: deref(f.monster), finisher: deref(f.finisher), fired: (f.fired || []).map(byUid).filter(Boolean), rollFired: (f.rollFired || []).map(byUid).filter(Boolean), deferred: (f.deferred || []).map(byUid).filter(Boolean) }; }
    for (const k of memo.keys()) uid = Math.max(uid, k + 1);
    return st;
  }
  // A copy of a Dig to try things on (the AI thinks ahead on copies). Cards never change, so they are shared; everything that does change is copied. Its own random numbers (a seed), and no log.
  function clone(st, seed) {
    const lineMap = new Map(), line = st.line.map(e => { const n = { ...e }; lineMap.set(e, n); return n; }), remap = list => (list || []).map(e => lineMap.get(e) || e);
    return { ...st, seed: null, rng: makeRng(seed === undefined ? 1 : seed), dice: null, log: [], quiet: true, over: st.over && { ...st.over }, flags: { ...st.flags },
      mine: st.mine.slice(), discard: st.discard.slice(), monsterPile: st.monsterPile.slice(), ongoing: st.ongoing.slice(), cons: st.cons.slice(), cloned: st.cloned.slice(), under: Object.fromEntries(Object.entries(st.under).map(([k, cs]) => [k, cs.slice()])), kit: st.kit, line,
      pending: st.pending && { ...st.pending }, fight: st.fight && { ...st.fight, fired: remap(st.fight.fired), rollFired: remap(st.fight.rollFired), deferred: remap(st.fight.deferred), used: (st.fight.used || []).slice(), defeatUsed: (st.fight.defeatUsed || []).slice(), pre: { ...st.fight.pre }, risked: st.fight.risked && st.fight.risked.slice(), parts: st.fight.parts.slice(), caddy: st.fight.caddy && { ...st.fight.caddy } },
      setCount: { ...st.setCount }, board: st.board && { ...st.board }, rules: st.rules };
  }
  // What a card is worth RIGHT NOW, for the cards whose number depends on the game: a short line for the zoomed card, or null when the card does not depend on anything.
  function dynamic(st, card) {
    const b = compile(card), imm = st.discard.filter(c => c.type === 'Immediate').length;
    const count = key => key === 'ongoing' ? st.ongoing.length : key === 'immediateInDiscard' ? imm : key === 'immediateInDiscardThis' ? imm + 1 : key === 'consumableInDiscard' ? st.discard.filter(c => c.type === 'Consumable').length : key === 'survivedDig' ? st.survived : null;
    const find = effs => { for (const e of effs || []) { if (e.op === 'gainPer') { const c = count(e.per); if (c !== null) return `+${e.n * c + (effs.length > 1 ? flatOps(effs) : []).reduce((n, x) => n + (x.op === 'list' ? x.items.reduce((m, it) => m + (it.res === e.res && !it.lose ? it.n : 0), 0) : 0), 0)} {${e.res === 'reroll' ? 'extraroll' : e.res}}`; } if (e.op === 'markPer') { const c = count(e.per); if (c !== null) return `${e.n * c} damage`; } if (e.op === 'seq') { const r = find(e.list); if (r) return r; } if (e.op === 'if') { const r = find([e.then]); if (r) return r; } } return null; };
    const fromEffects = find(b.effects) || find(b.dug);
    if (fromEffects) return fromEffects;
    for (const m of (b.ongoing ? b.ongoing.mods : [])) {
      if (m.perSurvived) return `+${Math.min(m.cap, m.plus * Math.floor(st.survived / m.perSurvived))} to your rolls`;
      if (m.perImmediate) return `+${Math.min(m.cap, m.plus * imm)} to your rolls`;
    }
    return null;
  }
  function score(st) { return { geodes: st.geodeGems, monsters: st.monsterGems, total: st.geodeGems + st.monsterGems, survived: st.survived }; }
  // The Leaderboard (v2.7): once you have survived as many Monsters as the Crown tracker, you may pledge your current number or 1 more.
  function canPledge(st, n) {
    const b = st.board; if (!b || !R.pledges || st.over || st.fight || st.pending) return false;
    return st.survived >= b.crown && (n === st.survived || n === st.survived + 1) && (st.pledge === null || n > st.pledge);
  }
  function pledge(st, n) { if (!canPledge(st, n)) return false; st.pledge = n; log(st, 'sys', `You pledge ${n}.`); return true; }
  function bank(st) {
    if (!can(st).bank) return false;
    const s = score(st); st.over = { kind: 'bank', ...s, seq: ++overSeq }; log(st, 'sys', `You bank: ${s.total} {gem}, ${s.survived} Monster${s.survived === 1 ? '' : 's'} survived.`); return true;
  }
  // The final round: whoever is in the lead when everyone else has gone BOOM stands (nothing to bank; the Dig simply ends with their score).
  function hold(st) {
    if (st.over || st.pending || !(st.board && st.board.final)) return false;
    if (st.fight && st.fight.defeat && st.fight.phase === 'after') face(st);          // a Monster you have defeated is done with: standing here finishes it
    if (st.fight || st.over) return false;
    const s = score(st); st.over = { kind: 'bank', held: true, ...s, seq: ++overSeq }; log(st, 'sys', `You won: you stand with ${s.survived} Monster${s.survived === 1 ? '' : 's'} survived.`); return true;
  }
  function can(st) {
    const f = st.fight, idle = !st.over && !f && !st.pending;
    return {
      dig: idle,
      bank: idle && !(st.board && st.board.final) && (RL.bankWhen === 'anytime' || st.survived >= 1) && (st.pledge === null || st.survived >= st.pledge),       // the final round is a race: nobody banks
      roll: !!f && !st.over && f.phase === 'before',
      reroll: !!f && !st.over && f.phase === 'after' && f.fixed === null && !st.pending && (st.reroll >= 1 || (!!flag(st, 'thorned') && st.heart > flag(st, 'thorned'))),
      face: !!f && !st.over && f.phase === 'after',
      gritBefore: !!f && !st.over && f.phase === 'before' && gritLeft(st, f) > 0,
      gritAfter: canSpendGrit(st),
      choose: !!st.pending && !st.over,
    };
  }
  // For the AI and tests: carry a battle through with a plain, sensible policy. It spends Grit before the roll when the Monster could be bad, takes Extra Rolls when the damage would hurt,
  // uses a Consumable that saves you, then faces the Monster. `o`: { grit: 'smart'|'none'|N, rolls: max Extra Rolls, risk: 'smart'|true|false }
  // risk: the cards that may be lost for a bonus (Giant Slayer, Monster Scope). Smart: only against a Monster that could put you out or nearly, and never when the roll cannot fail anyway.
  const sureOf = (st, f) => planBoost(st, f) + modsTotal(st, f) + (f.pre.plus || 0) + (st.flags.nextRoll || 0);          // what the next roll gets on top of its die
  function autoBattle(st, o = {}) { for (let guard = 0; guard < 80 && st.fight && !over(st); guard++) battleStep(st, o); return true; }
  // One step of it.
  function battleStep(st, o = {}) {
    const g = o.grit === undefined ? 'smart' : o.grit, f = st.fight;
    if (f.phase === 'before') {
      const want = typeof g === 'number' ? g : g === 'none' ? 0 : (f.damage >= st.heart - 2 || f.damage >= 4 ? gritLeft(st, f) : 0);
      planGrit(st, want);
      if (o.risk !== false && !f.noDamage && (o.risk === true || f.damage >= st.heart - 2)) for (const a of actions(st).filter(a => a.ab.op === 'risk')) { if (1 + sureOf(st, f) >= R.die) break; useAction(st, a.card); }
      roll(st); return;
    }
    if (eligible(st).length || mayUse(st).length) { triggerAll(st); return; }          // the cards the roll powers up are used
    const dmg = previewDamage(st);
    if (dmg > 0 && dmg >= st.heart && can(st).gritAfter) { const need = Math.min(Math.floor(gritLeft(st, f) / gritAfterCost(st)), 3); if (need > 0 && spendGrit(st, need)) return; }
    if (dmg > 0 && (dmg >= 4 || st.heart - dmg <= 3) && can(st).reroll && (o.rolls === undefined || f.rolls <= o.rolls)) { if (reroll(st)) return; }          // the damage would hurt: another roll
    const heal = st.heart <= 4 && usable(st).find(x => ['gain', 'gainPerCard', 'gainHalfRoll', 'ifHeartIs'].includes(x.ab.op) && (x.ab.op !== 'gain' || x.ab.items.every(i => i.res === 'heart')));
    if (heal && useConsumable(st, heal.card)) return;
    if (f.defeat && useAllDefeat(st)) return;
    face(st);
  }
  // ---- the computer players' Single-Use cards, and their Ongoing cards that work when you say so ----
  // They try every card they could use now on copies of the Dig, play the battle out with the plain policy, and use the best one if it leaves them better off than keeping it.
  // `tries`: how many copies for each choice (the better the player, the more). They judge only by what they can see: the dice of a copy are its own, and a card is only dug in a copy when it lies face up.
  const AC = DDB.ai.cards;
  const keepOf = ab => AC.keep[ab.op] !== undefined ? AC.keep[ab.op] : ab.items ? Math.min(AC.keep.other, .6 * ab.items.reduce((n, i) => n + i.n * AC.gain[i.res], 0)) : AC.keep.other;
  function standing(st) {          // how well off a player is between two battles
    if (st.over && st.over.kind === 'boom') return AC.boom;
    const h = Math.max(0, st.heart), low = Math.min(h, AC.low), few = (n, k) => Math.min(n, k) + .6 * Math.max(0, n - k);
    return low * AC.lowHeart + (h - low) * AC.gain.heart + few(st.grit, 3) * AC.gain.grit + few(st.reroll, 3) * AC.gain.reroll + st.ongoing.length * AC.ongoing
      + st.cons.reduce((n, c) => n + Math.max(0, ...compile(c).cons.abilities.map(keepOf)), 0) + st.mine.reduce((n, c) => n + (c.type === 'Immediate' ? AC.immediate : 0), 0);
  }
  function choices(st) {
    const out = [], f = st.fight, cons = (c, opt) => out.push(x => useConsumable(x, c, opt)), act = (c, opt) => out.push(x => useAction(x, c, opt));
    for (const { card: c, ab } of usable(st)) {
      if (ab.op === 'ductTape' || ab.op === 'generator') { cons(c, { op: ab.op, pick: null }); for (const x of fetchable(st, ab).slice(-AC.look)) cons(c, { op: ab.op, pick: x.uid }); }
      else if (ab.op === 'luck' && f.result >= ab.min) cons(c, { op: ab.op, die: R.die });
      else if (ab.op === 'timeTurner') for (const x of immediates(st).slice(-AC.look)) cons(c, { op: ab.op, pick: x.uid });
      else cons(c, { op: ab.op });
    }
    for (const { card: c, ab, dir } of actions(st)) {
      if (ab.op === 'risk') continue;          // (the battle policy decides about these)
      if (ab.op === 'workbench') act(c, { dir });
      else if (ab.op === 'untapTwo') for (const e of st.line.filter(e => e.tapped)) act(c, { pick: [e.card.uid] });
      else if (ab.op === 'tapFor') act(c, { pick: st.line.filter(e => !e.tapped && !(f.phase === 'before' && e.pet)).map(e => e.card.uid) });
      else if (ab.op === 'compactor') for (const x of st.cons) act(c, { pick: [x.uid] });
      else if (ab.op === 'scrap') for (const x of st.ongoing) act(c, { pick: [x.uid] });
      else act(c, { pick: [] });
    }
    return out;
  }
  function outlook(st, tries, o, use) {
    let sum = 0;
    for (let k = 0; k < tries; k++) {
      const x = clone(st, 7 + st.digs * 131 + k * 977); if (use && !use(x)) return -Infinity;
      if (x.fight && !over(x)) autoBattle(x, o);
      else if (!x.fight && !x.pending && x.known > 0 && x.mine.length && x.mine[0].type === 'Immediate') dig(x);          // (a card face up on top is as good as done)
      sum += standing(x);
    }
    return sum / tries;
  }
  // Uses one card if that is better than going on without; says whether it did.
  function useBest(st, tries, o = {}) {
    if (over(st) || st.pending) return false;
    const all = choices(st); if (!all.length) return false;
    let best = null, bv = outlook(st, st.fight ? tries : 1, o) + AC.margin;
    for (const use of all) { const v = outlook(st, st.fight ? tries : 1, o, use); if (v > bv) { bv = v; best = use; } }
    return !!best && !!best(st);
  }
  // Between two battles: every card worth using now.
  function useIdle(st) { let n = 0; while (n < 20 && useBest(st, 1)) n++; return n; }
  // A whole battle, with the cards.
  function cardBattle(st, o = {}, tries = 1) { for (let guard = 0; guard < 120 && st.fight && !over(st); guard++) if (guard > 60 || !useBest(st, tries, o)) battleStep(st, o); return true; }
  // You dug a card and may put it on the bottom of your Mine (Shoo Spray): worth it for a Monster that would cost too much.
  function chooseDugBest(st, tries) {
    const p = st.pending, shoo = p && p.kind === 'dug' && p.card.type === 'Monster' && p.options.find(x => x.kind === 'shoo'); if (!shoo) return chooseDug(st, 'resolve');
    let sum = 0; for (let k = 0; k < tries; k++) { const x = clone(st, 7 + st.digs * 131 + k * 977); chooseDug(x, 'resolve'); if (x.fight && !over(x)) autoBattle(x); sum += standing(x); }
    return chooseDug(st, sum / tries < standing(st) - AC.shoo ? shoo.card.uid : 'resolve');
  }
  const autoFace = autoBattle;
  return { autoStep: battleStep, useIdle, cardBattle, chooseDugBest, standing, immediates, fetchable, save, load, compile, supported, parseEffects, parseOngoing, parseConsumable, start, clone, can, pledge, canPledge, dig, chooseDug, roll, reroll, rerollNow, planGrit, spendGrit, gritUseful, defeatReady, useDefeat, useAllDefeat, gritLeft, gritAfterCost, eligible, trigger, triggerFully, triggerAll, unmetFor, face, autoFace, autoBattle, usable, useConsumable, actions, useAction, mayUse, planBoost: st => (st.fight ? planBoost(st, st.fight) : 0), useMod, bank, chooseClone, cloneTargets, peekBonus, maxNextDamage, dynamic, hold, score, result, makeRng, shuffle, flag, previewDamage, isNumbered, refreshPet };
})();
