/* Flip Wizard: the computer wizards. They remember a part of their grid, and a little of it wrongly (data.js, minds), and flip what they think
   is right, in any order; with the variant 'arrows' row by row the way the arrow points. */
const FlipBots = (() => {
  const E = FlipRules;
  const jump = (v, seat, i) => (v.mind[seat][i] * 997) % 1;          // (here and there, as cards come to mind)
  const level = id => (v, seat, moves) => {
    const say = m => moves.find(x => x.move === m); if (v.phase !== 'flip') return say('ready') || moves[0];
    const { symbol, arrow } = v.pairs[v.k], mind = E.belief(v, seat, id), N = E.size(v), can = new Set(moves.filter(m => m.move === 'flip').map(m => m.args.i));
    const next = Object.keys(mind).map(Number).filter(i => mind[i] === symbol && can.has(i)).sort((a, b) => (arrow ? E.lineOf(a, arrow, N) - E.lineOf(b, arrow, N) || a - b : jump(v, seat, a) - jump(v, seat, b)))[0];
    return next === undefined ? say('done') : { move: 'flip', args: { i: next } };
  };
  return { easy: level('easy'), medium: level('medium'), hard: level('hard') };
})();
