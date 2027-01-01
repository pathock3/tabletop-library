// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones: NOTES.md.
(() => {
  const A = TL.achievements, of = (x, k) => (x.memo[x.seat] || {})[k];
  A.define('gladiators', A.ladder([['rookie', 'Spike'], ['pair', 'Flamma and Maximus'], ['crowd', 'the crowd'], ['champions', 'Xena and Titus'], ['emperor', 'The Emperor']],
    { last: { id: 'hard', title: 'Last one standing', text: 'Beat The Emperor, in the campaign or a custom game.', when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'giant', tier: 'platinum', title: 'David and Goliath', text: 'Beat the highest monster there is with a 1, in a battle against the computer.', when: (s, x) => A.against(x) && !!of(x, 'giant') },
    { id: 'elements', tier: 'platinum', title: 'Elementary', text: 'Win a fight with double power in each of the four elements, against the computer.', of: 4, each: (s, x) => (A.against(x) ? of(x, 'double') : null) },
  ]), {
    // every monster that is sent in fights the one that lies there: who won with a 1 against the highest, and with which elements each player has won a fight at double power
    watch: (memo, s, was, x) => {
      const E = ArenaRules, top = was.ring && was.ring.top; if (x.move !== 'play' || !top) return;
      const a = { seat: x.seat, card: x.args.card }, up = E.beats(a.card, top.card, E.top(s)), [w, l] = up ? [a, top] : [top, a], m = Object.assign({}, memo[w.seat]);
      if (E.power(w.card) === 1 && E.power(l.card) === E.top(s)) m.giant = true;
      else if (E.strong(w.card, l.card)) m.double = [...new Set((m.double || []).concat(E.el(w.card)))];
      else return;
      memo[w.seat] = m;
    },
  });
})();
