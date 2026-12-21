/* =====================================================================
   TL DICE: dice and what they show.  No DOM.
   A die is a piece in a zone (usually a tray) plus its state in s.dice[piece] = { sides, labels, value, kept, locked, rolls }.
     TL.dice.add(s, 'd6#1', { sides: 6 }, 'tray')     or TL.dice.fromComponents(s, game, 'tray') for every die in the box
     TL.dice.roll(s, pieces, random)                  rolls those that are not kept or locked; returns their new values
     TL.dice.keep(s, piece, on) / lock(s, piece, on)  keep for later (Yahtzee) / locked by the rules (a skull)
     TL.dice.reset(s, pieces)                         unkeep and unlock, ready for a new turn
     TL.dice.label(s, piece)                          what the face says (its label, or the number)
   Patterns over a list of values: counts, ofAKind(n), straight(len), fullHouse, sum, pairs, matches(pattern).
   A die as a card: TL.dice.effect(map, value) reads a face -> effect table ({ 1: 'gain 1', '2-3': 'draw', 6: 'boom' }).
   Dice drawn from a bag: keep them in a bag zone and TL.zones.pull them into the tray.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const Z = () => TL.zones;
  const no = msg => { throw TL.illegal(msg); };
  const D = s => s.dice || (s.dice = {});

  function add(s, piece, o = {}, zone) {
    D(s)[piece] = { sides: o.sides || (o.labels ? o.labels.length : 6), value: o.value || 1, kept: false, locked: false, rolls: 0 };
    if (o.labels) D(s)[piece].labels = o.labels.slice();
    if (zone) { if (!Z().has(s, zone)) Z().make(s, zone, { kind: 'tray', face: 'up' }); if (!Z().where(s, piece)) Z().add(s, zone, piece); }
    return D(s)[piece];
  }
  function fromComponents(s, game, zone, filter = () => true) {
    const out = [];
    for (const c of TL.components.copies(game.components || [])) if (c.component.kind === 'die' && filter(c.component)) { add(s, c.uid, { sides: c.component.sides, labels: c.component.labels }, zone); out.push(c.uid); }
    return out;
  }
  const get = (s, piece) => D(s)[piece] || no(piece + ' is not a die');
  const value = (s, piece) => get(s, piece).value;
  const label = (s, piece) => { const d = get(s, piece); return d.labels ? d.labels[d.value - 1] : d.value; };
  function roll(s, pieces, random, o = {}) {
    if (!random) no('rolling needs ctx.random');
    const list = (Array.isArray(pieces) ? pieces : [pieces]);
    const out = {};
    for (const p of list) { const d = get(s, p); if ((d.kept || d.locked) && !o.force) continue; d.value = random.die(d.sides); d.rolls++; out[p] = d.value; }
    s.lastRoll = { pieces: Object.keys(out), n: (s.lastRoll ? s.lastRoll.n : 0) + 1 };     // the table animates these
    return out;
  }
  const rollZone = (s, zone, random, o) => roll(s, Z().items(s, zone).filter(p => D(s)[p]), random, o);
  function keep(s, piece, on = true) { const d = get(s, piece); if (d.locked) no('that die is locked'); d.kept = !!on; }
  function lock(s, piece, on = true) { get(s, piece).locked = !!on; }
  function set(s, piece, v) { const d = get(s, piece); if (v < 1 || v > d.sides) no('a ' + d.sides + '-sided die has no ' + v); d.value = v; }
  function reset(s, pieces) { for (const p of pieces || Object.keys(D(s))) { const d = get(s, p); d.kept = false; d.locked = false; } }
  const values = (s, pieces) => pieces.map(p => value(s, p));
  const kept = (s, zone) => Z().items(s, zone).filter(p => D(s)[p] && D(s)[p].kept);
  const free = (s, zone) => Z().items(s, zone).filter(p => D(s)[p] && !D(s)[p].kept && !D(s)[p].locked);

  // ---- patterns over values ----
  const counts = vals => { const c = {}; for (const v of vals) c[v] = (c[v] || 0) + 1; return c; };
  const sum = vals => vals.reduce((a, b) => a + b, 0);
  const most = vals => Math.max(0, ...Object.values(counts(vals)));
  const ofAKind = (vals, n) => most(vals) >= n;
  const pairs = vals => Object.values(counts(vals)).filter(n => n >= 2).length;
  function straight(vals, len) { const u = [...new Set(vals)].sort((a, b) => a - b); let run = 1, best = u.length ? 1 : 0; for (let i = 1; i < u.length; i++) { run = u[i] === u[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); } return best >= len; }
  const fullHouse = vals => { const c = Object.values(counts(vals)).sort((a, b) => b - a); return c[0] >= 3 && c[1] >= 2; };
  // pattern: { kind: 'of-a-kind', n } | { kind: 'straight', n } | { kind: 'full-house' } | { kind: 'sum', atLeast, atMost } | { kind: 'all', value } | { kind: 'count', value, n }
  function matches(vals, p) {
    switch (p.kind) {
      case 'of-a-kind': return ofAKind(vals, p.n);
      case 'straight': return straight(vals, p.n);
      case 'full-house': return fullHouse(vals);
      case 'sum': { const t = sum(vals); return (p.atLeast === undefined || t >= p.atLeast) && (p.atMost === undefined || t <= p.atMost); }
      case 'all': return vals.length > 0 && vals.every(v => v === p.value);
      case 'count': return (counts(vals)[p.value] || 0) >= p.n;
      default: throw new Error('unknown dice pattern ' + p.kind);
    }
  }
  // a die as a card: a face -> effect table; keys can be single faces or ranges "2-4"
  function effect(map, v) {
    if (v in map) return map[v];
    for (const [k, e] of Object.entries(map)) { const m = /^(\d+)-(\d+)$/.exec(k); if (m && v >= +m[1] && v <= +m[2]) return e; }
    return map.default === undefined ? null : map.default;
  }

  TL.dice = { add, fromComponents, get, value, label, roll, rollZone, keep, lock, set, reset, values, kept, free, counts, sum, ofAKind, pairs, straight, fullHouse, matches, effect };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.dice;
})(typeof window !== 'undefined' ? window : globalThis);
