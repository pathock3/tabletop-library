/* =====================================================================
   Mountaineering: the rules, on the engine's modules (TL.turns for whose turn it is, TL.track for the way up).
   State: { rng, mountain, goal (the space where the climb ends, only where it isn't the peak), tracks.climb, turn, die: the die pulled out, fatigue, steps: rolls this turn, turns: [finished, by seat], last: what the last roll or retreat brought, winner }
   A turn: a die is pulled out blind and you climb by it. Then the next die is pulled out: seeing it, climb on or go back to camp.
   ===================================================================== */
const Climb = (() => {
  const TL = globalThis.TL, D = GAME_DATA, K = () => TL.track, NAME = 'climb';
  const open = () => MOUNTAINS.filter(m => m.spaces.length);
  const mountain = id => open().find(m => m.id === id) || open()[0];
  const map = s => mountain(s.mountain).spaces, at = (s, seat) => K().get(s, NAME, seat), top = s => s.goal || map(s).length - 1;          // (where the climb ends: the peak, or a camp on the way in the first levels of the campaign)
  const back = (s, pos, star) => { const m = map(s); let i = pos; while (i > 0 && !(star ? m[i].star : m[i].camp)) i--; return i; };          // the camp (or the checkpoint) you reached last
  const zone = (s, pos) => D.zones[map(s)[pos].zone], weather = (s, pos = at(s, s.turn), die = s.die) => zone(s, pos).weather[die];
  const pull = (s, random) => { s.die = random.pick(D.dice)[0]; };
  function setup(o) {
    const s = { rng: o.seed, mountain: mountain((o.options || {}).mountain).id, seats: o.seats, fatigue: 0, steps: 0, turns: Array(o.seats).fill(0), last: null, winner: null }, random = TL.random(s), goal = o.to ? map(s).findIndex(p => p.camp === o.to) : 0; if (goal > 0) s.goal = goal;
    TL.turns.start(s, o.seats, { first: random.int(0, o.seats - 1) });
    K().create(s, NAME, { length: top(s), checkpoints: map(s).map((p, i) => (p.star && i < top(s) ? i : 0)).filter(Boolean) });
    for (let i = 0; i < o.seats; i++) K().set(s, NAME, i, 0);
    pull(s, random); return s;
  }
  function endTurn(s, random) { s.turns[s.turn]++; TL.turns.next(s); s.fatigue = 0; s.steps = 0; pull(s, random); }
  function climb(s, random) {
    const seat = s.turn, from = at(s, seat), w = weather(s), value = random.die(6), [spaces, tired] = w.rolls[value - 1], L = { what: 'climb', n: (s.last ? s.last.n : 0) + 1, seat, from, die: s.die, weather: w.name, value, spaces, tired };
    const ev = K().move(s, NAME, seat, spaces); L.to = ev.to; s.steps++; s.last = L;
    if (ev.finished) { s.winner = seat; s.turns[seat]++; return; }          // (there first: that is it)
    s.fatigue += tired; L.fatigue = s.fatigue;          // (you move first, so this move may still bring you to a checkpoint)
    if (s.fatigue >= D.fatigueLimit) { L.fell = back(s, ev.to, true); K().set(s, NAME, seat, L.fell); endTurn(s, random); } else pull(s, random);
  }
  function retreat(s, random) {
    if (!s.steps) return 'climb first'; const from = at(s, s.turn), to = back(s, from);
    s.last = { what: 'retreat', n: s.last.n + 1, seat: s.turn, from, to }; K().set(s, NAME, s.turn, to); endTurn(s, random);
  }
  const goal = s => (top(s) < map(s).length - 1 ? map(s)[top(s)].camp : '');          // (its name, where the climb ends at a camp)
  return { open, mountain, map, at, top, goal, back, zone, weather, setup, climb, retreat };
})();
