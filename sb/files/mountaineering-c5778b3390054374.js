/* ==== games/mountaineering/data.js ==== */
/* =====================================================================
   Mountaineering: every number of the rules, from Patrick's "Mountaineering Rulebook" and his "Mountaineering: Kilimanjaro" sheet (its "weathers" tab).
   The maps are in mountains.js.
   ===================================================================== */
const GAME_DATA = {
  title: 'Mountaineering', subtitle: 'The Seven Summits', tagline: 'Read the weather. Push your luck. Reach the summit.',
  players: [1, 8], fatigueLimit: 2,          // the second fatigue sends you back
  crowd: 5,          // from this many climbers on, the computers play faster
  dice: [['green', '#2f9e5b'], ['yellow', '#e8b820'], ['red', '#cf3b34']],          // shaken in the hand, one is pulled out
  // what each die means where you stand, and what it does: for a roll of 1 to 6, [spaces, fatigue]
  zones: {
    rainforest: { name: 'Rainforest', colour: '#2f7d4a', weather: {
      green: { name: 'Overcast', icon: '☁️', rolls: [[1, 1], [1, 0], [1, 0], [2, 0], [2, 0], [3, 0]] },
      yellow: { name: 'Light Rain', icon: '🌦️', rolls: [[1, 1], [1, 1], [1, 0], [1, 0], [2, 0], [2, 0]] },
      red: { name: 'Thunderstorm', icon: '⛈️', rolls: [[0, 1], [1, 1], [1, 1], [1, 0], [1, 0], [2, 0]] } } },
    desert: { name: 'Alpine Desert', colour: '#c08a4a', weather: {
      green: { name: 'Overcast', icon: '☁️', rolls: [[1, 1], [1, 0], [1, 0], [2, 0], [2, 0], [3, 0]] },
      yellow: { name: 'Hot', icon: '☀️', rolls: [[0, 1], [1, 1], [1, 1], [1, 0], [2, 0], [2, 0]] },
      red: { name: 'Excessive Heat', icon: '🔥', rolls: [[0, 1], [0, 1], [1, 1], [1, 1], [1, 0], [2, 0]] } } },
    arctic: { name: 'Arctic', colour: '#a9cfe6', weather: {
      green: { name: 'Fog', icon: '🌫️', rolls: [[1, 1], [1, 1], [1, 0], [1, 0], [2, 0], [2, 0]] },
      yellow: { name: 'Freezing', icon: '❄️', rolls: [[0, 1], [1, 1], [1, 1], [1, 0], [1, 0], [2, 0]] },
      red: { name: 'Blizzard', icon: '🌨️', rolls: [[0, 1], [0, 1], [1, 1], [1, 1], [1, 0], [1, 0]] } } },
  },
  colours: [['Red', '#e8503f'], ['Blue', '#3f82e8'], ['Yellow', '#f4c52e'], ['Purple', '#9257dc'], ['Orange', '#f28a2e'], ['White', '#f4f4f4'], ['Pink', '#f070b0'], ['Teal', '#22b5a6']],
  // how well the computers climb (bots.js), by the library's levels (engine/modules/rivals.js: their names stand there). feel: how often they go by feel and don't work it out
  dials: { casual: { feel: 1 }, capable: { feel: .7 }, skilled: { feel: .4 }, expert: { feel: .2 }, master: { feel: 0 } },
  beginner: { feel: .6 },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js mountaineering --climb)
  // The campaign (Patrick, January 1, 2027, yes to five levels: "a short climb first, then the whole mountain", then more climbers). Who they are is Claude's. An id never changes: it is in people's
  // progress. who: your rivals; to: the camp where this climb ends (left out: the peak); ai: how well these climb
  campaign: [
    { id: 'nap', name: 'Nap', what: 'Stops for a nap in every camp', who: ['Nap'], to: 'Shira Camp', level: 'casual', ai: { feel: 1, naps: .9, shy: .3 } },
    { id: 'clem', name: 'Clem', what: 'Takes the steep way up', who: ['Clem'], to: 'Karanga Camp', level: 'capable', ai: { feel: 1 } },
    { id: 'yuki', name: 'Yuki', what: 'Nobody hears Yuki coming', who: ['Yuki'], level: 'skilled', ai: { feel: .4 } },
    { id: 'rope', name: 'The rope team', what: 'They go up together or not at all', who: ['Otto', 'Tilly', 'Pem'], level: 'expert', ai: { feel: .55 } },
    { id: 'yeti', name: 'The Yeti', what: 'Lives at the top, with friends', who: ['The Yeti', 'Yuki', 'Clem'], level: 'master', ai: { feel: 0 } },
  ],
  // a line about each, what they say, and how they look: fur, hat and what kind of animal (table.js, beast)
  people: {
    Nap: { what: 'Stops for a nap in every camp', kind: 'marmot', fur: '#b98652', hat: '#6f93bd', says: { score: ['A star! Good place to sleep.', 'Five more minutes.'], lose: 'Did I doze off?', yours: 'You’re up early.', win: 'I won in my sleep!', beaten: 'Wake me next time.' } },
    Clem: { what: 'Takes the steep way up', kind: 'goat', fur: '#e9e2d2', hat: '#cf3b34', says: { score: ['Straight up!', 'Told you it was shorter.'], lose: 'The steep way down!', yours: 'You took the path?', win: 'Steep wins.', beaten: 'Too flat for me anyway.' } },
    Yuki: { what: 'Nobody hears Yuki coming', kind: 'leopard', fur: '#dfe6ee', hat: '#7a4fb0', says: { score: ['You didn’t see me.', 'Quiet as snow.'], lose: 'Forget you saw that.', yours: 'I saw that.', win: 'You never looked back.', beaten: 'I heard you coming.' } },
    Otto: { what: 'Carries the cocoa', kind: 'dog', fur: '#c9793b', hat: '#2f9e5b', says: { score: ['Cocoa break!', 'Everybody still here?'], lose: 'I saved the cocoa!', yours: 'Well climbed! Cocoa?', win: 'Cocoa for everybody!', beaten: 'You’ve earned a cocoa.' } },
    Tilly: { what: 'Ties every knot twice', kind: 'ibex', fur: '#a9825a', hat: '#f4c52e', says: { score: ['Double knot. Done.', 'Safe as houses.'], lose: 'That was a single knot.', yours: 'Nice knot.', win: 'Every knot held.', beaten: 'I’ll check my knots.' } },
    Pem: { what: 'Took a wrong turn at the South Pole', kind: 'penguin', fur: '#33475f', hat: '#e8503f', says: { score: ['Is this the pole?', 'Getting colder! Good.'], lose: 'Wheee!', yours: 'Wait for me!', win: 'I found it! What is it?', beaten: 'This isn’t the pole?' } },
    'The Yeti': { what: 'Lives at the top, and likes it quiet', kind: 'yeti', fur: '#f4f8ff', hat: '', says: { score: ['Nearly home.', 'I know every stone.'], lose: 'Who moved that stone?', yours: 'Go back down.', win: 'My mountain.', beaten: 'Fine. Wipe your feet.' } },
  },
};

;
/* ==== games/mountaineering/mountains.js ==== */
/* =====================================================================
   Mountaineering: the mountains.
   Kilimanjaro is one line of spaces (Patrick, December 29, 2026: "it's just a linear, it's just a line, I'm pretty sure"). His rulebook names its two ends and says that some
   camps have a star. The camps between them are those of the real Machame Route; WHICH have a star, HOW MANY spaces lie between them and WHERE each zone begins are a first guess,
   until he says otherwise: change `camps` below.
   Everest has paths that branch and places that knock you back down; its map is still to come (soon: true).

   { id, name, spaces }     spaces: from the start (the first) to the peak (the last): { at: [column, row] on the map (row 0 is the top), zone, camp: 'its name', star: a checkpoint }
   ===================================================================== */
const MOUNTAINS = (() => {
  const STEP = 5;          // spaces from one camp to the next
  const camps = [['Machame Gate', 'rainforest', true], ['Machame Camp', 'rainforest'], ['Shira Camp', 'desert', true], ['Barranco Camp', 'desert'], ['Karanga Camp', 'desert'], ['Barafu Camp', 'arctic', true]], peak = 'Uhuru Peak';
  // the way zigzags up, a camp at every turn, and the mountain gets narrower
  const line = camps.flatMap(([camp, zone, star], row) => Array.from({ length: STEP }, (_, k) => { const x = (row % 2 ? STEP - 1 - k : k) - (STEP - 1) / 2, at = [2 + x * (1.32 - row * .1), camps.length - row]; return k ? { at, zone } : Object.assign({ at, zone, camp }, star ? { star } : {}); }));
  return [
    { id: 'kilimanjaro', name: 'Kilimanjaro', spaces: line.concat({ at: [2, 0], zone: 'arctic', camp: peak }) },
    { id: 'everest', name: 'Everest', soon: true, spaces: [] },
  ];
})();

;
/* ==== games/mountaineering/rules.js ==== */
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

;
/* ==== games/mountaineering/bots.js ==== */
/* =====================================================================
   Mountaineering: the computer players. They know the weather tables and the die that lies there, nothing else (nor does anybody).
   All five levels are one player, the best there is here (`feel` 0): it works out where each choice leaves it. `feel` (data.js) is how often it goes by feel instead: glad to stop in a camp, and
   often climbing on when it is tired. Nap, the first rival, stops in a camp more often still (`naps`), and turns back
   sooner (`shy`).
   ===================================================================== */
const ClimbBots = (() => {
  const D = GAME_DATA, E = Climb, find = (moves, name) => moves.find(m => m.move === name) || moves[0];
  // where the turn ends up on average, from here, with the die that was pulled out (the peak is worth more than its last space)
  function chances(s) {
    const top = E.top(s), memo = {}, WIN = top + 6, sum = list => list.reduce((a, b) => a + b, 0);
    const next = (pos, tired) => { const k = pos + ' ' + tired; if (memo[k] === undefined) memo[k] = sum(D.dice.map(([die]) => Math.max(E.back(s, pos), on(pos, tired, die)))) / D.dice.length; return memo[k]; };
    const on = (pos, tired, die) => sum(E.weather(s, pos, die).rolls.map(([n, f]) => (pos + n >= top ? WIN : tired + f >= D.fatigueLimit ? E.back(s, pos + n, true) : next(pos + n, tired + f)))) / 6;
    return on;
  }
  const byFeel = (v, seat, moves, random, naps = .6, shy = .08) => find(moves, moves.length > 1 && random.next() < (E.map(v)[E.at(v, seat)].camp ? naps : v.fatigue ? .3 : shy) ? 'retreat' : 'climb');
  function choose(v, d, moves, random, ctx, seat) {
    if (d.feel && random.next() < d.feel) return byFeel(v, seat, moves, random, d.naps, d.shy);
    const pos = E.at(v, seat); return find(moves, moves.length > 1 && chances(v)(pos, v.fatigue, v.die) <= E.back(v, pos) ? 'retreat' : 'climb');
  }
  const fresh = (a, b) => { const L = b.last; return L && L.what === 'climb' && (!a.last || a.last.n !== L.n) ? L : null; };
  const Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, beginner: D.beginner, people: D.people,
    // what they react to: a new checkpoint, a fall; and how it goes for them: how far up they are
    moment: (a, b, seat) => { const L = fresh(a, b); return !L || L.seat !== seat ? null : L.fell !== undefined ? (L.fell < L.from ? 'lose' : null) : E.back(b, L.to, true) > E.back(b, L.from, true) && L.to < E.top(b) ? 'score' : null; },
    standing: (v, seat) => { const n = Array.from({ length: v.seats }, (_, i) => E.at(v, i) / E.top(v)); return n[seat] - Math.max(...n.filter((_, i) => i !== seat)); },
    skills: [{ name: 'Judgment', of: d => 1 - d.feel }] });
  return { Rivals, choose };
})();

;
/* ==== games/mountaineering/pieces.js ==== */
/* =====================================================================
   Mountaineering: the physical pieces (spec/tabletop-simulator.md): eight cubes, the three weather dice, the coin, and a weather card for each zone.
   A board for each mountain that has its map in mountains.js.
   ===================================================================== */
const MountaineeringPieces = (() => {
  const D = GAME_DATA, P = TL.parts, ZONES = Object.entries(D.zones), what = ([n, f]) => [n ? n + (n === 1 ? ' space' : ' spaces') : '', f ? 'fatigue' : ''].filter(Boolean).join(' + ');
  const all = P.combine(...[
    P.make('token', { id: 'climber', name: 'Climber', look: 'cube', size: [12, 12], variants: D.colours.map(([name, fill]) => ({ id: 'climber-' + name.toLowerCase(), name: name + ' climber', count: 1, fill })) }),
    P.make('token', { id: 'fatigue', name: 'Fatigue', count: 1, look: 'chip', icon: 'drop', fill: '#d9a92f', size: [24, 24] }),
    P.make('card', { id: 'weather', name: 'Weather', deck: 'weather', back: 'back-weather', look: 'rules', variants: ZONES.flatMap(([z, zone]) => D.dice.map(([die, band]) => ({ id: `weather-${z}-${die}`, name: zone.weather[die].name, count: 1, subtitle: zone.name, band, text: zone.weather[die].rolls.map((r, i) => `**${i + 1}**  ${what(r)}`).reverse().join('\n') }))) }),
    P.back('back-weather', { look: 'striped', title: 'Weather', fill: '#27507f', accent: '#ffd45e', edge: '#0e2036' }),
    ...MOUNTAINS.filter(m => m.spaces.length).map(m => P.make('track', { id: 'board-' + m.id, name: m.name + ' board', look: 'ladder', tracks: [{ id: 'climb', name: m.name, from: 0, to: m.spaces.length - 1 }] })),
  ]);
  const components = all.components.concat(D.dice.map(([id]) => ({ id: 'die-' + id, kind: 'die', sides: 6, count: 1, name: id[0].toUpperCase() + id.slice(1) + ' weather die' })));
  const layout = {
    table: [900, 700],
    zones: { board: { kind: 'area', at: [0, 0], label: 'The mountain' }, climbers: { kind: 'tray', at: [-320, 0], label: 'Climbers' }, dice: { kind: 'tray', at: [320, 0], label: 'Weather dice' }, weather: { kind: 'row', at: [0, 260], label: 'Weather', face: 'up' } },
    setup: all.components.filter(c => c.kind !== 'board').map(c => ({ component: c.id, zone: /^climber/.test(c.id) ? 'climbers' : /^weather/.test(c.id) ? 'weather' : 'dice' })).concat(D.dice.map(([id]) => ({ component: 'die-' + id, zone: 'dice' })), all.components.filter(c => c.kind === 'board').map(c => ({ component: c.id, zone: 'board' }))),
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components, faces: all.faces, layout };
})();

;
/* ==== games/mountaineering/theme.js ==== */
/* Mountaineering: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const MountaineeringTheme = String.raw`
.t-root { --gold: #ffd45e; --line: #6f93bd; --ink: #0e2036; color: #f2f7ff; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", system-ui, "Segoe UI", Roboto, sans-serif; background: linear-gradient(#1c3c66, #0e2036 70%); }
.t-screen { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); }
.t-button { min-height: 54px; padding: 6px 20px; border-radius: 14px; font-size: 19px; font-weight: 800; color: #f2f7ff; background: #27507f; border: 2px solid var(--line); display: inline-flex; align-items: center; justify-content: center; text-align: center; line-height: 1.15; }
.t-button:active { transform: translateY(2px); } .t-button.go { background: linear-gradient(#ffe48f, #f7be3a); color: var(--ink); border-color: #fff0b8; } .t-button.armed { background: linear-gradient(#ffb199, #ef6a4c); color: #200a06; border-color: #ffd9cc; } .t-button.off { opacity: .45; }
.t-button.chip { min-height: 52px; font-size: 18px; } .t-button.chip.on { background: var(--gold); color: var(--ink); border-color: #fff0b8; }
.t-row { display: flex; gap: 10px; align-items: center; justify-content: center; } .t-col { display: flex; flex-direction: column; } .t-choice { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.t-stepper { display: flex; gap: 14px; align-items: center; font-size: 20px; } .t-stepper b { min-width: 130px; text-align: center; } .t-stepper .t-button { width: 54px; padding: 0; }
/* the pop-ups */
.t-sheet { box-sizing: border-box; width: min(720px, 94vw); background: #14304f; border: 3px solid var(--line); border-radius: 22px; padding: 18px; gap: 12px; box-shadow: 0 12px 40px #000a; } .t-page { font-size: 18px; line-height: 1.4; } .t-page ul { padding-left: 22px; } .t-button:disabled { opacity: .45; } .t-button.hill:disabled { opacity: .75; }
/* the main menu */
.t-screen.front { padding-top: 0; justify-content: flex-start; } .t-link.back { background: #0e2036; border-color: var(--line); }
.t-box.scene { position: relative; align-self: stretch; margin: 0 -12px; flex: 1 1 240px; min-height: 170px; overflow: hidden; } .t-art.peak { position: absolute; inset: 0; } .t-art.peak > svg { width: 100%; height: 100%; }
.t-title.logo { position: absolute; left: 0; right: 0; top: max(9%, calc(max(10px, env(safe-area-inset-top)) + 40px)); text-align: center; font-size: clamp(34px, 9vw, 74px); font-weight: 900; line-height: 1; color: #fff; -webkit-text-stroke: 8px #0e2036; paint-order: stroke fill; } .t-title.logo small { display: block; margin-top: 6px; font-size: .4em; color: var(--gold); -webkit-text-stroke-width: 6px; }
.t-text.tagline { font-size: 20px; font-weight: 700; text-align: center; } .t-col.stack { width: min(560px, 94vw); gap: 12px; align-items: center; } .t-text.best { font-size: 18px; } .t-row.hills { width: min(420px, 100%); } .t-button.hill { flex: 1; min-height: 66px; font-size: 21px; flex-direction: column; } .t-button.hill small { font-size: 14px; color: var(--gold); } .t-button.hill.off { opacity: .75; }
.t-button.big { width: min(380px, 100%); min-height: 60px; font-size: 22px; } .t-row.two { width: min(380px, 100%); } .t-row.two .t-button { flex: 1; padding: 6px 8px; }
/* the campaign */ .t-button.t-level { font-size: 21px; background: #1f4268; } .t-button.t-level.next { border-color: var(--gold); background: #2f5f94; box-shadow: 0 0 0 3px #ffd45e44; } .t-head .t-button { white-space: nowrap; } .t-button.big { flex-direction: column; } .t-button.big.t-camp { flex-direction: row; }
/* the table */ .t-space.beyond { opacity: .38; } .t-button.t-who.who-is { --face: 34px; min-width: 0; min-height: 0; margin: -4px -2px; padding: 0; background: none; border: 0; }
.t-bar { position: relative; z-index: 2; text-shadow: 0 1px 3px #0e2036, 0 0 6px #0e2036; width: 100%; display: flex; align-items: center; gap: 10px; flex: none; } .t-box.gap { width: var(--menu); } .t-row.acts .t-button { flex-direction: column; } .acts small { font-size: 14px; font-weight: 600; opacity: .9; }
.t-box.roll.e-down { background: #a3262f; border-color: #ff9a8f; } .t-box.roll.e-star, .t-box.roll.e-peak { background: #7a5a12; border-color: var(--gold); }
.t-title.say { flex: 1; text-align: center; font-size: clamp(22px, 4vw, 32px); font-weight: 900; line-height: 1.1; } .t-title.say small { display: block; font-size: 16px; font-weight: 700; color: #b9d2ee; min-height: 1.2em; text-shadow: 0 0 2px #0e2036, 0 0 3px #0e2036, 0 0 5px #0e2036, 0 0 8px #0e2036, 0 0 8px #0e2036; }
.t-box.halves { flex: 1 1 0; min-height: 0; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.t-map.mountain { flex: 1 1 0; min-height: 0; width: 100%; overflow: visible; } .t-way.route { stroke: #fff; stroke-opacity: .55; stroke-width: 6; stroke-dasharray: 2 10; stroke-linecap: round; }
.t-space .hex { stroke: #0e2036; stroke-width: 2.5; } .t-space.star .hex { stroke: var(--gold); stroke-width: 4; } .t-label.mark { font-size: 24px; text-anchor: middle; dominant-baseline: central; } .t-label.camp-name { font-size: 11px; font-weight: 800; fill: #fff; stroke: #0e2036; stroke-width: 3; paint-order: stroke; text-anchor: middle; }
.t-counter .body { stroke: #0e2036; stroke-width: 2.5; } .t-counter .mark { font-size: 17px; font-weight: 900; fill: #0e2036; text-anchor: middle; dominant-baseline: central; } .t-counter.turn .body { stroke: #fff; stroke-width: 4; }
.t-box.weather { flex: none; width: min(620px, 100%); display: flex; flex-direction: column; gap: 10px; align-items: center; background: #0b1a2dcc; border-radius: 20px; padding: 12px; }
.t-row.dice { width: 100%; justify-content: space-between; } .t-box.slot { width: 96px; height: 96px; display: grid; place-items: center; } .t-die { width: 88px; height: 88px; } .t-die.was { opacity: .8; } .t-col.sky { align-items: center; } .t-text.name { text-align: center; font-size: clamp(24px, 4vw, 32px); } .t-text.zone { font-size: 17px; color: #b9d2ee; font-weight: 700; }
.t-grid.rolls { width: 100%; display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; } .t-box.roll { background: #27507f; border-radius: 12px; padding: 6px 2px; text-align: center; } .t-box.roll.on { background: var(--gold); color: var(--ink); } .t-token.pip { display: block; font-size: 14px; font-weight: 700; opacity: .75; } .t-row.does { gap: 2px; font-size: 22px; font-weight: 900; } .t-token.f { min-width: 0; }
.t-text.told { font-size: 19px; font-weight: 700; min-height: 1.3em; text-align: center; } .t-row.acts .t-button { min-width: 170px; } .t-row.acts.wait { visibility: hidden; }
.t-row.seats { flex-wrap: wrap; gap: 6px; flex: none; } .t-row.seat { gap: 8px; background: #0b1a2dcc; border: 2px solid transparent; border-radius: 14px; padding: 5px 12px 5px 6px; } .t-row.seat.turn { border-color: #fff; } .t-token.dot { width: 28px; height: 28px; border-radius: 50%; background: var(--c); color: #0e2036; font-weight: 900; display: grid; place-items: center; } .t-text.who { font-size: 17px; font-weight: 700; }
@media (orientation: landscape) { .t-screen.front:not(.t-paged) { display: grid; grid-template-columns: 1fr 1fr; column-gap: 24px; align-content: stretch; justify-items: center; align-items: center; } .front .t-box.scene { grid-column: 1; grid-row: 1 / span 4; align-self: stretch; justify-self: stretch; margin: 0 0 -12px -12px; min-height: 560px; } .front .t-text.tagline { padding-top: 14px; } .front .t-title.logo { font-size: 5vw; } .t-box.halves { flex-direction: row; } .t-map.mountain { height: 100%; width: auto; min-width: 0; } .t-box.weather { flex: 0 0 43%; box-sizing: border-box; } .t-row.acts .t-button { min-width: 0; flex: 1; } .t-row.acts { width: 100%; } }
@media (orientation: landscape) { .front .t-title.logo { font-size: min(74px, 5.5vw); } }
/* many climbers on a phone: two rows of four, so the mountain keeps its size */
/* (a phone: the name stands under ‹ Library, and on its side it fits its half) */
@media (max-width: 560px), (max-height: 500px) { .t-title.logo { top: max(9%, calc(max(10px, env(safe-area-inset-top)) + 54px)); } } @media (orientation: landscape) and (max-height: 500px) { .front .t-title.logo { font-size: 3.1vw; } }
@media (max-width: 560px) { .t-row.seat { padding: 3px 8px 3px 4px; gap: 5px; } .t-button.t-who.who-is { --face: 28px; } .many .t-button.t-who.who-is { display: none; } .t-row.seats.many { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; width: 100%; } .many .t-row.seat { gap: 4px; padding: 3px; border-radius: 11px; } .many .t-token.dot { width: 21px; height: 21px; font-size: 13px; flex: none; } .many .t-text.who { font-size: 13px; } .t-text.told { font-size: 15.5px; } .t-title.say small { font-size: 14.5px; white-space: nowrap; } }
`;

;
/* ==== games/mountaineering/table.js ==== */
/* =====================================================================
   Mountaineering: its table, laid out from the engine's parts (engine/scene.js), the mountain with engine/scene-map.js. Sizes and colours: theme.js.
   ===================================================================== */
const MountaineeringTable = (() => {
  const D = GAME_DATA, E = Climb;
  const { Rivals } = ClimbBots, cls = (...a) => a.filter(Boolean).join(' '), colour = i => D.colours[i][1], dieColour = id => D.dice.find(d => d[0] === id)[1];
  const you = n => n === 'You', what = ([n, f], ends) => t => t.row(ends ? t.token(ends === 'peak' ? '🚩' : ends === 'star' ? '⭐' : 'fall', ends) : [t.token(n ? '+' + n : '–', 'n'), t.token(f ? '😓' : ' ', 'f')], 'does');

  // the fewest turns to the peak alone, on this device: { <mountain>: { turns, before: the best until then, game: whose end it knows } }
  const bests = t => t.keep('best', {}) || {}, ending = v => [v.turns[0], v.last && v.last.n, v.rng].join('-'), alone = v => v.seats === 1;
  const best = t => { const v = t.view, b = bests(t)[v.mountain]; return !b ? null : v.winner !== null && b.game === ending(v) ? b.before : b.turns; };          // the best to beat (null: none yet)
  // ---------------- the main menu ----------------
  const maps = () => E.open().map(m => [m.id, m.name]);
  function choices(t) { const k = t.keep('choices', {}) || {}, has = (list, v, d) => (list.some(([x]) => x === v) ? v : d); return { who: t.who, n: Math.max(2, Math.min(D.players[1], Number(k.n) || 3)), level: Rivals.level(k.level), mountain: has(maps(), k.mountain, maps()[0][0]) }; }
  const put = (t, x) => ({ run: () => t.save('choices', Object.assign({}, choices(t), x)) });
  function custom(t, online) {
    const c = choices(t), n = c.who === 'solo' && !online ? 1 : c.n, here = c.who === 'here' && !online, names = Rivals.names(c.level, n - 1);
    return { players: Array.from({ length: n }, (_, i) => (here ? { kind: 'human', name: 'Player ' + (i + 1) } : i ? { kind: 'bot', level: c.level, name: names[i - 1] } : { kind: 'human', name: 'You' })), options: { mountain: c.mountain } };
  }
  const against = L => TL.campaign.start(L), length = L => (L.to ? MOUNTAINS[0].spaces.findIndex(p => p.camp === L.to) : MOUNTAINS[0].spaces.length - 1);
  function front(t) {
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ start: l => against(D.campaign[l.index]),
      art: l => t.art('beast', [D.campaign[l.index].who[0]]), note: l => { const L = D.campaign[l.index], n = L.who.length; return `${n} rival${n > 1 ? 's' : ''} · ${L.to ? 'to ' + L.to : 'to the peak'}`; } }), 'campaign');
    if (t.v.page === 'custom') return setUp(t);
    const c = choices(t);
    return t.screen([
      t.library('back'), t.box([t.art('peak', [], 'peak'), t.title(D.title.toUpperCase(), { look: 'logo', note: D.subtitle })], 'scene'), t.text(D.tagline, 'tagline'),
      t.col([
        t.row(MOUNTAINS.map(m => t.button(m.name, m.soon ? { look: 'chip hill', off: true, note: 'Coming soon' } : Object.assign({ look: 'chip hill', on: c.mountain === m.id }, put(t, { mountain: m.id })))), 'hills'),
      ].concat(t.openers({ note: 'Alone, up to 8 climbers, online' }), t.row([t.button('How to play', { open: 'how' }), t.button('Settings', { do: 'settings' }), t.achievements()], 'two')), 'stack'), t.credits(),
    ], { look: 'front', key: 'home', whole: true, grow: 1.4 });
  }
  function setUp(t) {
    const c = choices(t);
    const level = t.levelPick(c.level, level => put(t, { level }));
    return t.paged([t.head('Custom game'), t.setUp({
      who: { ask: 'Who do you climb with?', kids: { bot: level, online: c.n > 2 ? level : null }, note: { solo: bests(t)[c.mountain] ? `Your best: **${bests(t)[c.mountain].turns} turns**` : null, online: c.n > 2 ? 'You send a link, and friends take the computer’s places.' : 'You send a link.' } },
      asks: [
        c.who === 'solo' ? null : { ask: 'How many climbers?', kids: t.pick(c.n, Array.from({ length: D.players[1] - 1 }, (_, i) => [i + 2, String(i + 2)]), n => put(t, { n })) },
      ],
      play: custom(t), word: 'Climb',
    })], 'custom');
  }

  // ---------------- the mountain ----------------
  // (until the die lies still, nobody has moved)
  const landed = (t, L) => !L || L.what !== 'climb' || t.rolled('climb-' + L.n);
  const place = (t, i) => { const v = t.view, L = v.last; return L && L.seat === i && !landed(t, L) ? L.from : E.at(v, i); };
  function mountain(t) {
    const v = t.view, m = E.map(v), here = {}, now = v.last && !landed(t, v.last) ? v.last.seat : v.turn; for (let i = 0; i < v.seats; i++) { const p = place(t, i); (here[p] = here[p] || []).push(i); }
    const lie = (i, p) => { const all = here[p], k = all.indexOf(i), n = all.length; return n < 2 ? [0, 0] : [Math.cos(k / n * 2 * Math.PI) * .42, Math.sin(k / n * 2 * Math.PI) * .42]; };
    return t.map([
      t.art('slope'), m.slice(1).map((p, i) => t.way(m[i].at, p.at, 'route')),
      m.map((p, i) => t.space(p.at, { size: p.camp || i === E.top(v) ? .8 : .56, fill: D.zones[p.zone].colour, look: cls(p.camp ? 'camp' : '', p.star && i < E.top(v) ? 'star' : '', i > E.top(v) ? 'beyond' : ''), kids: i === E.top(v) ? [t.label('🚩', { look: 'mark' }), t.label(p.camp, { y: 36, look: 'camp-name' })] : p.camp ? [t.label(i > E.top(v) && i === m.length - 1 ? '🏔️' : p.star && i < E.top(v) ? '⭐' : '⛺', { look: 'mark' }), t.label(p.camp, { y: 34, look: 'camp-name' })] : null })),
      Array.from({ length: v.seats }, (_, i) => { const p = place(t, i); return t.counter(m[p].at, { colour: colour(i), text: String(i + 1), shift: lie(i, p), piece: 'climber-' + D.colours[i][0].toLowerCase() + '#1', key: 'climber-' + i, look: i === now ? 'turn' : '' }); }),
    ], { hex: 'square', unit: 34, look: 'mountain' });
  }

  // ---------------- the weather: the die that was pulled out, what it means here, and what the last roll brought ----------------
  function told(t) {
    const L = t.view.last; if (!L || !landed(t, L)) return ' '; const n = t.names[L.seat], y = you(n), camp = E.map(t.view)[L.what === 'climb' ? L.fell || 0 : L.to].camp;
    if (L.what === 'retreat') return L.from === L.to ? `${n} ${y ? 'stay' : 'stays'} at ${camp}` : `${n} ${y ? 'go' : 'goes'} back to ${camp}`;
    return L.fell !== undefined ? `Exhausted! ${n} ${y ? 'fall' : 'falls'} back to ${camp}` : `${n} rolled ${L.value}: ${L.spaces ? '+' + L.spaces : 'no way up'}${L.tired ? ', and tired' : ''}${starred(t.view, L) ? ' ⭐ Checkpoint!' : ''}`;
  }
  // what a roll would end the turn with: the peak, a checkpoint reached just in time, or a fall (null: the climb goes on)
  const ends = (v, pos, tired, [n, f]) => { const to = Math.min(pos + n, E.top(v)); return to === E.top(v) ? 'peak' : !(f && tired) ? null : E.map(v)[to].star ? 'star' : 'down'; };
  const worn = t => { const v = t.view, L = v.last; return L && L.what === 'climb' && (v.winner !== null || !landed(t, L)) ? (L.fatigue || 0) - L.tired > 0 : v.fatigue > 0; };          // was the climber tired before this roll?
  const starred = (v, L) => L.what === 'climb' && L.fell === undefined && L.to < E.top(v) && E.back(v, L.to, true) > E.back(v, L.from, true);          // a new checkpoint: from here nobody falls below it
  function weather(t) {
    const v = t.view, L = v.last, flying = !landed(t, L), over = v.winner !== null && !flying, mine = !over && !flying && t.can('climb'), pos = E.at(v, v.turn);
    const show = flying || over ? { seat: L.seat, die: L.die, pos: L.from } : { seat: v.turn, die: v.die, pos }, w = E.weather(v, show.pos, show.die), n = L && L.what === 'climb' ? L.n : 0;
    // (each die has a key of its own, so the one you fling is the one that lands)
    const next = flying || over ? null : t.die(Object.assign({ key: 'die-' + ((L ? L.n : 0) + 1), solid: true, sides: 6, value: null, colour: dieColour(v.die), ink: v.die === 'yellow' ? '#2a2005' : '#fff', look: 'next' }, mine ? { tap: 'climb', fling: true } : {}));
    const was = n ? t.die({ key: 'die-' + n, solid: true, sides: 6, value: L.value, colour: dieColour(L.die), ink: L.die === 'yellow' ? '#2a2005' : '#fff', look: 'was', rolls: { id: 'climb-' + n, from: t.mine.includes(L.seat) ? undefined : 'top', quick: v.seats >= D.crowd && !t.mine.includes(L.seat) } }) : null;
    return t.box([
      t.row([t.box(was, 'slot'), t.col([t.text(`${w.icon} **${w.name}**`, 'name'), t.text(E.zone(v, show.pos).name, 'zone')], 'sky'), t.box(next, 'slot')], 'dice'),
      t.grid(w.rolls.map((r, i) => { const e = ends(v, show.pos, worn(t), r); return t.box([t.token(String(i + 1), 'pip'), what(r, e)(t)], cls('roll', e ? 'e-' + e : '', !flying && !over ? '' : L.value === i + 1 && !flying ? 'on' : '')); }), 'rolls'),
      t.text(told(t), 'told'),
      over ? t.row(D.campaign[v.camp] ? t.onward(D.campaign, v.camp, { won: v.winner === t.me, go: against }).buttons : [t.button('Play again', { look: 'go', go: custom(t) }), t.button('Main menu', { do: 'home' })], 'acts')
        : t.row([t.button('Climb', { look: 'go', tap: 'climb' }), t.button(E.map(v)[pos].camp ? 'Stay at camp' : 'Back to camp', Object.assign({ note: E.map(v)[E.back(v, pos)].camp }, mine && !v.steps ? { off: true } : { tap: 'retreat' }))], cls('acts', mine ? '' : 'wait')),
    ], 'weather');
  }
  function screen(t) {
    const v = t.view, who = v.last && !landed(t, v.last) ? v.last.seat : v.turn, tired = worn(t), down = E.map(v)[E.back(v, place(t, who), true)].camp;
    return t.screen([
      t.bar([t.menuButton('menu'), t.title(v.winner !== null && landed(t, v.last) ? E.goal(v) ? E.goal(v) + '!' : 'The summit!' : alone(v) ? `Turn ${v.turns[0] + (v.winner === null && !(v.last && v.last.fell !== undefined && !landed(t, v.last)) ? 1 : 0)}${best(t) ? ' · best ' + best(t) : ''}` : you(t.names[who]) ? 'Your turn' : t.names[who], { look: 'say', note: tired ? `😓 Once more: fall to ${down}` : 'Rested' }), t.box(null, 'gap')]),
      t.box([mountain(t), weather(t)], 'halves'),
      v.seats > 1 ? t.row(t.names.slice(0, v.seats).map((n, i) => t.row([t.token(String(i + 1), { look: 'dot', style: { '--c': colour(i) } }), t.face(i, 'who-is'), t.text(n, 'who')], Object.assign({ look: cls('seat', i === who ? 'turn' : '') }, t.opponent(i) ? { open: 'rival', arg: i } : {}))), cls('seats', v.seats >= D.crowd ? 'many' : '')) : null,
    ], { look: 'play' });
  }

  // ---------------- the pop-ups ----------------
  const how = t => {
    const W = D.zones.rainforest.weather, die = (id, v) => t.chit(v === undefined ? '' : v, { shape: 'die', c: dieColour(id), ink: id === 'yellow' ? '#2a2005' : '#fff' }), up = n => t.chit('+' + n, { shape: 'pill', c: '#ffd76a' });
    return t.howTo({ goal: 'Be the first to reach the peak.', steps: [
      { pic: D.dice.map(([id]) => t.bunch([die(id)], `${W[id].icon} ${W[id].name}`)), title: 'See the weather', text: 'One of three dice is pulled out blind. Its colour is the weather where you stand.' },
      { pic: [die('green', 4), '→', up(W.green.rolls[3][0]), 'or', die('green', 1), '→', t.bunch([up(W.green.rolls[0][0]), '😓'])], title: 'Climb', text: 'Roll it. It says how far up you go, and whether you get tired.' },
      { pic: [t.bunch([die('red')], 'climb on?'), 'or', t.bunch(['⛺'], 'stay')], title: 'Go on, or stop', text: 'You see the next die first. Stop, and you go back to the last camp you passed.' },
      { pic: ['😓', '😓', '→', t.bunch(['⭐'], 'last checkpoint')], title: 'Tired twice: you fall', text: 'Back to the last camp with a star, and your turn is over.' },
    ], more: `- **The weather**: at the start of your turn one of three dice is pulled out blind: green, yellow or red. Where you stand, each one is another kind of weather.
- **Climb**: roll it. The weather says how many spaces you go up, and whether you get tired.
- **Then** the next die is pulled out. Climb again, or go back to the last camp you passed and end your turn. In a camp you simply stay there.
- **Tired twice** in one turn: you fall back to the last checkpoint, a camp with a star, and your turn ends. You move first, so that move may still bring you to a checkpoint.
- **Every turn** starts in a camp, rested.
- **In the campaign** the first climbs end at a camp on the way: whoever reaches its flag first wins.
# The weather
` + Object.values(D.zones).map(z => `## ${z.name}\n` + D.dice.map(([id]) => `- **${z.weather[id].name}** (${id}): ` + z.weather[id].rolls.map(([n, f], i) => `${i + 1}: ${[n ? '+' + n : '', f ? 'tired' : ''].filter(Boolean).join(' ')}`).join(', ')).join('\n')).join('\n') });
  };
  const sheets = { how: t => ({ kids: [how(t), t.button('Got it', { look: 'go', close: true })] }) };
  const menu = t => t.menu(['settings', 'engine', t.button('Main menu', { do: 'home' }), t.button('Back to the mountain', { look: 'go', close: true })]);

  // a mountain at dawn above the clouds, with a flag on it and a rope of climbers
  const peak = () => `<svg viewBox="0 0 620 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="mtSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17335e"/><stop offset=".6" stop-color="#e98a5b"/><stop offset="1" stop-color="#ffd98f"/></linearGradient><linearGradient id="mtRock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b7391"/><stop offset="1" stop-color="#22334d"/></linearGradient></defs>
    <rect width="620" height="330" fill="url(#mtSky)"/><circle cx="478" cy="190" r="40" fill="#fff0bd"/><path d="M-10 330L110 190L200 260L270 210L360 330ZM330 330L470 200L560 250L640 190V330Z" fill="#48628a" opacity=".75"/>
    <path d="M70 330L318 104L560 330Z" fill="url(#mtRock)"/><path d="M318 104L230 184L262 178L284 198L312 174L340 204L362 178L404 184Z" fill="#fff"/><path d="M318 104V72" stroke="#3a2413" stroke-width="4"/><path d="M320 72L350 80L320 90Z" fill="#cf3b34"/>
    <path d="M160 300Q210 262 236 250T286 206" fill="none" stroke="#f4c52e" stroke-width="3" stroke-dasharray="7 6"/>${[[168, 294, '#e8503f'], [226, 254, '#3f82e8'], [280, 210, '#f4c52e']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle cy="-21" r="6" fill="#f2c19a"/><path d="M-7 0L-5 -14H5L7 0Z" fill="${c}"/><path d="M8 2L12 -18" stroke="#3a2413" stroke-width="2.5"/></g>`).join('')}
    <g fill="#fff" opacity=".85"><ellipse cx="90" cy="318" rx="130" ry="24"/><ellipse cx="330" cy="330" rx="180" ry="22"/><ellipse cx="560" cy="316" rx="120" ry="24"/></g></svg>`;

  // a rival's head: one drawing (data.js, people); mood: how it goes for them
  function beast(name, mood = '') {
    const p = D.people[name] || D.people.Nap, k = p.kind, O = '#0e2036', L = `stroke="${O}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`, hat = `<path d="M22 32Q24 6 50 6Q76 6 78 32Z" fill="${p.hat}"/><path d="M18 30Q50 22 82 30V39Q50 31 18 39Z" fill="#fff"/><circle cx="50" cy="6" r="6" fill="#fff"/>`;
    const back = { marmot: `<circle cx="17" cy="42" r="9" fill="${p.fur}"/><circle cx="83" cy="42" r="9" fill="${p.fur}"/>`, goat: `<path d="M20 50L2 44L8 58ZM80 50L98 44L92 58Z" fill="${p.fur}"/><path d="M28 24Q18 8 6 8Q12 22 20 34ZM72 24Q82 8 94 8Q88 22 80 34Z" fill="#8d7f6a"/>`, leopard: `<path d="M16 48L10 20L34 32ZM84 48L90 20L66 32Z" fill="${p.fur}"/>`,
      dog: `<path d="M18 36Q2 44 6 74Q18 76 22 58ZM82 36Q98 44 94 74Q82 76 78 58Z" fill="#8a4a1f"/>`, ibex: `<path d="M30 24Q16 -2 -2 16Q12 14 20 34ZM70 24Q84 -2 102 16Q88 14 80 34Z" fill="#6b4f35"/><path d="M20 52L4 50L12 62ZM80 52L96 50L88 62Z" fill="${p.fur}"/>`, penguin: '', yeti: `<path d="M26 20L16 2L38 12ZM74 20L84 2L62 12Z" fill="#9fb4cc"/><path d="M14 40L2 50L14 56L4 68L18 72M86 40L98 50L86 56L96 68L82 72" fill="${p.fur}"/>` }[k];
    const face = { marmot: '<ellipse cx="50" cy="68" rx="20" ry="15" fill="#e9cfa8"/><rect x="44" y="76" width="12" height="11" fill="#fff"/>', goat: '<ellipse cx="50" cy="70" rx="16" ry="18" fill="#fff8ea"/><path d="M42 90L50 104L58 90Z" fill="#fff8ea"/>', leopard: '<ellipse cx="50" cy="70" rx="17" ry="13" fill="#fff"/>', dog: '<ellipse cx="50" cy="72" rx="22" ry="17" fill="#fff4e4"/>', ibex: '<ellipse cx="50" cy="71" rx="17" ry="17" fill="#e5cfae"/>',
      penguin: '<path d="M22 58Q24 40 40 42Q50 46 60 42Q76 40 78 58Q76 90 50 92Q24 90 22 58Z" fill="#fff"/>', yeti: '<path d="M26 54Q28 36 50 42Q72 36 74 54Q74 88 50 88Q26 88 26 54Z" fill="#a9c8ea"/>' }[k];
    const spots = k === 'leopard' ? `<g fill="#8d99a8" stroke="none"><circle cx="24" cy="60" r="4"/><circle cx="76" cy="60" r="4"/><circle cx="30" cy="74" r="3.5"/><circle cx="70" cy="74" r="3.5"/></g>` : '', nose = k === 'penguin' ? '<path d="M40 60H60L50 72Z" fill="#f4a52e"/>' : `<ellipse cx="50" cy="62" rx="7" ry="5" fill="${O}"/>`, y = k === 'penguin' ? 79 : 75, up = mood === 'worried' ? -2 : 0;
    const mouth = { happy: `<path d="M38 ${y - 3}Q50 ${y + 14} 62 ${y - 3}Z" fill="#8a2a30"/>`, smug: `<path d="M40 ${y}Q54 ${y + 6} 62 ${y - 5}" fill="none"/>`, worried: `<path d="M39 ${y + 4}Q45 ${y - 4} 50 ${y + 1}T61 ${y + 1}" fill="none"/>` }[mood] || `<path d="M41 ${y}Q50 ${y + 6} 59 ${y}" fill="none"/>`;
    const eyes = mood === 'smug' ? `<path d="M29 50H43M57 50H71" fill="none"/>` : '', brows = mood === 'worried' ? '<path d="M28 43L40 39M72 43L60 39" fill="none"/>' : '', dots = mood === 'smug' ? `<circle cx="38" cy="53" r="3.5"/><circle cx="66" cy="53" r="3.5"/>` : `<circle cx="36" cy="${51 + up}" r="5"/><circle cx="64" cy="${51 + up}" r="5"/>`;
    return `<svg viewBox="0 0 100 106" aria-hidden="true"><g ${L}>${back}<path d="M16 52Q16 20 50 20T84 52Q84 92 50 92T16 52Z" fill="${p.fur}"/>${face}${spots}${p.hat ? hat : ''}${nose}${mouth}${eyes}${brows}</g><g fill="${O}">${dots}</g></svg>`;
  }

  // the mountain itself, behind the way up (in the map's own sizes)
  const slope = () => '<path d="M118 -46Q30 60 -112 392H348Q206 60 118 -46Z" fill="#33506f"/><path d="M118 -46Q206 60 348 392H150Z" fill="#263f5c"/><path d="M118 -46Q84 -8 44 58L74 50L96 72L122 52L148 72L168 50L192 58Q152 -8 118 -46Z" fill="#dbe9f5" opacity=".9"/>';

  return {
    versus: { now: true, start: t => custom(t, true) }, who: { solo: 'Alone', bot: true, here: true, online: true, was: t => (k => (k === 'bots' ? 'bot' : k))((t.keep('choices', {}) || {}).who) }, vars: { page: 'home' },          // (Play online: a friend takes one of the other places)
    css: typeof MountaineeringTheme === 'string' ? MountaineeringTheme : '', art: { peak, slope, beast }, front, screen, sheets, menu, motion: { ms: 650 },
    rivals: { art: (t, who) => t.art('beast', [who.name, who.mood]), moods: true },          // (an animal's face, which shows how they feel)
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page : null) },
    // once the die lies still: the steps up, the wind of a red die, a fall (felt too), a new checkpoint, the flag at the top
    cue(t) {
      const v = t.view, L = v.last; if (!L || L.what !== 'climb' || !landed(t, L)) return null; const far = !t.mine.includes(L.seat), fell = L.fell !== undefined, n = Math.min(6, L.spaces);
      return { key: 'climbed-' + L.n, fx: fell && !far ? ['shake'] : [], ms: 0, run: t => {
        if (t.v.heard === L.n) return; t.v.heard = L.n; for (let i = 0; i < n; i++) t.sound('step', { after: i * 110, far }); if (L.tired) t.sound('wind', { far, after: 60 });
        const end = 120 + n * 110; if (fell) t.sound('rope', { after: end, far }); else if (v.winner !== null) t.sound('plant', { after: end, far }); else if (starred(v, L)) t.sound('zip', { after: end, far });
      } };
    },
    cover: () => false,          // (nothing here is secret)
    won(t) { const v = t.view; return v.winner === null || (t.rolled && !landed(t, v.last)) ? null : { key: 'over', lost: !t.mine.includes(v.winner), words: D.campaign[v.camp] && you(t.names[v.winner]) ? `You beat ${TL.campaign.said(D.campaign[v.camp].name)}!` : you(t.names[v.winner]) ? 'You made it!' : t.names[v.winner] + ' made it!', note: `${E.goal(v) || 'The summit'} in ${v.turns[v.winner]} ${v.turns[v.winner] === 1 ? 'turn' : 'turns'}${!alone(v) || !best(t) ? '' : v.turns[0] < best(t) ? ': a new best!' : ` · your best is ${best(t)}`}` }; },
    drawn(t) { const v = t.view, b = bests(t); if (t.front || !v || !alone(v) || v.winner === null || !t.mine.includes(0)) return; const old = b[v.mountain], game = ending(v); if (old && old.game === game) return; t.save('best', Object.assign({}, b, { [v.mountain]: { turns: Math.min(v.turns[0], old ? old.turns : Infinity), before: old ? old.turns : null, game } })); },
    settings: [], resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'choices', note: 'The mountain, and the players of a custom game', keys: ['look-choices'] }, { id: 'best', label: 'Your best climb', note: 'The fewest turns to the peak alone', keys: ['look-best'] }],
  };
})();

;
/* ==== games/mountaineering/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones and the extra one: NOTES.md. The first two levels of the campaign end at a camp, so "the whole mountain" leaves them out.
(() => {
  const A = TL.achievements, orHarder = TL.rivals.orHarder('skilled'), of = (x, k) => (x.memo[x.seat] || {})[k], won = (s, x) => x.over && !Climb.goal(s) && A.beat('skilled', x);
  const campAt = (s, name) => Climb.map(s).findIndex(p => p.camp === name);
  A.define('mountaineering', A.ladder([['nap', 'Nap'], ['clem', 'Clem'], ['yuki', 'Yuki'], ['rope', 'the rope team'], ['yeti', 'The Yeti']],
    { last: { id: 'hard', title: 'First to the peak', text: `Reach the peak before a climber on ${TL.rivals.name('master')}.`, when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'speed', tier: 'platinum', title: 'Speed record', text: `Climb the whole mountain in 8 turns or fewer and win on ${orHarder}.`, end: true, when: (s, x) => won(s, x) && s.turns[x.seat] <= 8 },
    { id: 'one-breath', tier: 'platinum', title: 'In one breath', text: 'Climb from Shira Camp, or from below it, to Barafu Camp in a single turn.', when: (s, x) => !!of(x, 'breath') },
    { id: 'sure-footed', tier: 'extra', title: 'Sure-footed', text: `Win on ${orHarder} on the whole mountain without falling once.`, end: true, when: (s, x) => won(s, x) && !x.memo.late && !of(x, 'fell') },
  ]), {
    // where each climber's turn began, whether one turn took them from Shira Camp to Barafu Camp, and their falls
    watch: (memo, s, was, x) => {
      const L = s.last, m = memo[x.seat] || (memo[x.seat] = {}); if (!L || L.what !== 'climb' || L === was.last) return;
      if (!was.steps) m.from = L.from; if (L.fell !== undefined) m.fell = true;
      if (m.from !== undefined && m.from <= campAt(s, 'Shira Camp') && L.to >= campAt(s, 'Barafu Camp') && campAt(s, 'Barafu Camp') > 0) m.breath = true;
    },
  });
})();

;
/* ==== games/mountaineering/game.js ==== */
/* =====================================================================
   Mountaineering on the engine (TL.defineGame). The rules are rules.js, the maps mountains.js, the computer players bots.js, the screens table.js and theme.js.
   ===================================================================== */
const MountaineeringGame = (() => {
  const D = GAME_DATA, E = Climb, P = MountaineeringPieces;
  return TL.defineGame({
    id: 'mountaineering', version: 1, title: D.title, tagline: D.tagline, credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players[0], max: D.players[1], colours: D.colours.map(c => c[0]) },
    components: P.components, faces: P.faces, layout: P.layout, theme: 'night', reload: 'table', hidden: false,
    table: MountaineeringTable,
    help: 'The first climber to reach the peak wins.\n\nOn your turn, one of the three weather dice is pulled out blind. Roll it: the weather where you stand says how many spaces you climb and whether you get tired.\n\nThen the next die is pulled out. Climb on, or go back to the last camp you passed and end your turn.\n\nIf you get tired a second time in a turn, you fall back to the last checkpoint (a camp with a star) and your turn ends. You move before you get tired, so that move may still reach a checkpoint. You start every turn rested.',
    setup: o => { const L = D.campaign.find(l => l.id === o.level); return ClimbBots.Rivals.setup(E.setup(Object.assign({}, o, { to: L && L.to })), o); },
    ...TL.campaign.ladder(D.campaign, s => (s.winner === null ? [] : [s.winner])),
    moves: { climb: (s, m, c) => E.climb(s, c.random), retreat: (s, m, c) => E.retreat(s, c.random) },
    legalMoves: (s, seat) => (s.winner !== null || seat !== s.turn ? [] : [{ move: 'climb', ui: { tap: 'climb' } }].concat(s.steps ? [{ move: 'retreat', ui: { tap: 'retreat' } }] : [])),
    active: s => (s.winner === null ? [s.turn] : []),
    isOver: s => s.winner !== null,
    result: s => (s.winner === null ? null : { winners: [s.winner] }),
    resultText: (s, names) => ({ title: names[s.winner] + ' reached ' + (E.goal(s) || 'the summit'), lines: names.map((n, i) => `${n}: ${s.turns[i]} turns`) }),
    ...ClimbBots.Rivals.game, bots: ClimbBots.Rivals.bots(ClimbBots.choose), botWait: s => (s.seats >= D.crowd ? 550 : 900),          // (with many climbers the computers are quicker, or you wait half a minute for your turn)
    score: (s, seat) => E.at(s, seat),          // (only for the fairness tool)
    undoStops: () => true,          // (every move rolls a die or pulls out the next one)
    // snow, rope and wind; a climb is heard once its die lies still (table.js, cue)
    soundBook: ({ noise, wood, metal, at }) => ({
      step: { level: 1.59, v: [0, .018, .034, .052, .072].flatMap((t, i) => at(t, [noise(.026, .7 - i * .1, { bp: 1500 + (i * 3 % 5) * 420, q: 1.3, a: .004 })])).concat({ w: 'sine', f: [150, 90], d: .06, g: .2, a: .003 }), cents: 200, db: 2 },
      wind: { level: 1.73, v: [noise(1.1, .5, { bp: [420, 980], q: 2.2, a: .4 }), noise(.8, .22, { bp: [1500, 2600], q: 2.5, a: .35, at: .12 })], cents: 150, db: 1 },
      zip: { level: 2.03, v: [noise(.24, .42, { bp: [2100, 4300], q: 2, a: .03 }), { w: 'sawtooth', f: [190, 430], d: .22, g: .12, a: .02, lp: 3200 }].concat(at(.25, wood(700, .06, .4))), cents: 80, db: 1, room: 'cue' },
      rope: { level: 1, v: [noise(.42, .55, { bp: [3400, 900], q: 1.2, a: .02 })].concat(at(.4, [{ w: 'sine', f: [150, 60], d: .22, g: .6, a: .002 }, noise(.07, .8, { bp: 700, q: .9 })]), at(.44, metal(980, .3, .18))), cents: 60, db: 1, room: 'cue' },
      plant: { level: 1.55, v: at(0, [noise(.05, .8, { bp: 1500, q: .9 })]).concat(wood(260, .22, .5), at(.12, [noise(.3, .4, { bp: [700, 1500], q: .9, a: .06 })]), at(.3, [noise(.2, .3, { bp: [900, 1700], q: 1, a: .04 })])), cents: 40, db: 1, room: 'cue' },
    }),
    soundFor: (before, after, mv) => (mv.move === 'retreat' ? 'zip' : null),
    banner: v => (v.winner === null ? E.weather(v).name : E.goal(v) || 'The summit'),
    check(s) { for (let i = 0; i < s.seats; i++) { const p = E.at(s, i); if (!(p >= 0 && p <= E.top(s))) return 'a climber is off the mountain'; if (i !== s.turn && s.winner === null && !E.map(s)[p].camp) return 'a climber who is not climbing is not in a camp'; } return null; },
  });
})();

;
