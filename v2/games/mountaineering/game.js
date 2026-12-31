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
    setup: o => E.setup(o),
    moves: { climb: (s, m, c) => E.climb(s, c.random), retreat: (s, m, c) => E.retreat(s, c.random) },
    legalMoves: (s, seat) => (s.winner !== null || seat !== s.turn ? [] : [{ move: 'climb', ui: { tap: 'climb' } }].concat(s.steps ? [{ move: 'retreat', ui: { tap: 'retreat' } }] : [])),
    active: s => (s.winner === null ? [s.turn] : []),
    isOver: s => s.winner !== null,
    result: s => (s.winner === null ? null : { winners: [s.winner] }),
    resultText: (s, names) => ({ title: names[s.winner] + ' reached the summit', lines: names.map((n, i) => `${n}: ${s.turns[i]} turns`) }),
    bots: ClimbBots, botWait: s => (s.seats >= D.crowd ? 550 : 900),          // (with many climbers the computers are quicker, or you wait half a minute for your turn)
    score: (s, seat) => E.at(s, seat),          // (only for the fairness tool)
    undoStops: () => true,          // (every move rolls a die or pulls out the next one)
    sounds: { climb: 'dice', retreat: 'place' },
    banner: v => (v.winner === null ? E.weather(v).name : 'The summit'),
    check(s) { for (let i = 0; i < s.seats; i++) { const p = E.at(s, i); if (!(p >= 0 && p <= E.top(s))) return 'a climber is off the mountain'; if (i !== s.turn && s.winner === null && !E.map(s)[p].camp) return 'a climber who is not climbing is not in a camp'; } return null; },
  });
})();
