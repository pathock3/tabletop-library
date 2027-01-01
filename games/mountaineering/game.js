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
