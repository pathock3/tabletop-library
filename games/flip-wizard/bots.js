/* Flip Wizard: the computer wizards. All five levels are one player (engine/modules/rivals.js), who remembers a part of their grid, and a little of it
   wrongly (data.js: knows and wrong, in `dials` for a custom game and in the `ai` of each wizard of the campaign), and flips what it thinks is right, in any order; with the variant 'arrows' row by row the way the arrow points. */
const FlipBots = (() => {
  const E = FlipRules, D = GAME_DATA, Rivals = TL.rivals.make({ campaign: D.campaign, dials: D.dials, old: D.oldLevels, beginner: D.beginner,
    // what they react to: how a battle went for each of them, and the health everybody sees. Never a card that is face down
    points: (v, seat) => Math.max(0, v.hp[seat]), standing: (v, seat) => 1.5 * (v.hp[seat] - v.hp[1 - seat]) / E.health(v),
    moment: (a, b, seat) => { if (a.phase !== 'flip' || !b.report || !['battle', 'over'].includes(b.phase)) return null; const c = b.report.change, d = c[seat] - c[1 - seat]; return d >= D.talk.won ? 'score' : -d >= D.talk.lost ? 'lose' : null; },
    // the bars: how many of the 25 cards of a full grid it remembers, and how seldom it remembers one wrongly
    skills: [{ name: 'Memory', of: (d, L, met) => d.knows * (met || D).grid ** 2 / D.grid ** 2 }, { name: 'Accuracy', of: d => 1 - 4 * d.wrong }] });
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
