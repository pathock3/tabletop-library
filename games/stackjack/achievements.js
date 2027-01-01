// This game's achievements (engine/achievements.js, spec/achievements.md). New game always seats you with one computer of each level; Pass & Play has the best one at the table with two people. The game ends in its
// own rules (isOver: false). Why the platinum ones: NOTES.md.
(() => {
  const A = TL.achievements, row = (s, x) => ((s.g.result || {}).rows || []).find(r => r.p === x.seat) || {};
  A.define('stackjack', [
    { id: 'hard', tier: 'gold', title: 'Beat the table', text: `Win a game with ${TL.rivals.name('master')} at the table.`, end: true, when: (s, x) => s.g.phase === 'over' && A.beatHard(x, { winners: [s.g.winner] }) },
    { id: 'getaway', tier: 'platinum', title: 'Smooth getaway', text: 'Escape a bust with Getaway Car, Holdout or Fall Guy, and still win the round against the computer.',
      when: (s, x) => A.against(x) && s.g.phase === 'results' && row(s, x).place === 1 && (x.memo[x.seat] || {}).escaped === s.g.round },
    { id: 'blackjack', tier: 'platinum', title: 'Blackjack', text: 'Win the game against the computer with a line of exactly 21 in the last round.', end: true, when: (s, x) => A.against(x) && s.g.phase === 'over' && s.g.winner === x.seat && row(s, x).total === GAME_DATA.rules.target },
  ], {
    // the last round in which each player used one of those three to get out of a bust
    watch: (memo, s, was, x) => { const q = was.g.pending; if (x.move === 'answer' && q && q.kind === 'window' && ['getaway-car', 'holdout', 'fall-guy'].includes(x.args.id)) memo[q.who] = { escaped: was.g.round }; },
  });
})();
