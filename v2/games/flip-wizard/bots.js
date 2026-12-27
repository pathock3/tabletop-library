/* Flip Wizard: the computer wizards. They remember a part of their grid, and a little of it wrongly (data.js, minds), and flip what they think
   is right, row by row the way the arrow points. */
const FlipBots = (() => {
  const E = FlipRules;
  const level = id => (v, seat, moves) => {
    const say = m => moves.find(x => x.move === m); if (v.phase !== 'flip') return say('ready') || moves[0];
    const { symbol, arrow } = v.pairs[v.k], mind = E.belief(v, seat, id), can = new Set(moves.filter(m => m.move === 'flip').map(m => m.args.i));
    const next = Object.keys(mind).map(Number).filter(i => mind[i] === symbol && can.has(i)).sort((a, b) => E.lineOf(a, arrow) - E.lineOf(b, arrow) || a - b)[0];
    return next === undefined ? say('done') : { move: 'flip', args: { i: next } };
  };
  return { easy: level('easy'), medium: level('medium'), hard: level('hard') };
})();
