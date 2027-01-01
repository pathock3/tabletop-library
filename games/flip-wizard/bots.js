/* Flip Wizard: the computer wizards. All five levels are one player (engine/modules/rivals.js), who remembers a part of their grid, and a little of it
   wrongly (data.js: the `ai` of each wizard, knows and wrong), and flips what it thinks is right, in any order; with the variant 'arrows' row by row the way the arrow points. */
const FlipBots = (() => {
  const E = FlipRules, D = GAME_DATA, Rivals = TL.rivals.make({ campaign: D.campaign, old: D.oldLevels, beginner: D.beginner });
  const jump = (v, seat, i) => (v.mind[seat][i] * 997) % 1;          // (here and there, as cards come to mind)
  function choose(v, dials, moves, random, ctx, seat) {
    const say = m => moves.find(x => x.move === m); if (v.phase !== 'flip') return say('ready') || moves[0];
    const mind = E.belief(v, seat, dials), N = E.size(v), can = new Set(moves.filter(m => m.move === 'flip').map(m => m.args.i)), known = k => Object.keys(mind).map(Number).filter(i => mind[i] === k && can.has(i));
    // without the arrows: all it knows of the symbol it is matching, then the one it knows most of that is not over yet
    const open = () => E.SYMBOLS.filter(k => !v.shut[seat].includes(k) && known(k).length).sort((a, b) => (b === v.type[seat]) - (a === v.type[seat]) || known(b).length - known(a).length)[0];
    const { symbol, arrow } = E.ordered(v) ? v.pairs[v.k] : { symbol: open() };
    const next = known(symbol).sort((a, b) => (arrow ? E.lineOf(a, arrow, N) - E.lineOf(b, arrow, N) || a - b : jump(v, seat, a) - jump(v, seat, b)))[0];
    return next === undefined ? say('done') : { move: 'flip', args: { i: next } };
  }
  return { Rivals, choose };
})();
