// This game's achievements (engine/achievements.js, spec/achievements.md). The Rules Lab can make winning as easy as you like (4 coins, say), so a game with changed rules does not count. Why the others: NOTES.md.
(() => {
  const A = TL.achievements, asIs = x => !Object.keys((x.options || {}).rules || {}).length, of = (x, k) => (x.memo[x.seat] || {})[k], won = (s, x, level) => s.g.phase === 'over' && asIs(x) && A.beat(level, x, { winners: s.g.winners || [] });
  A.define('kingslayer', [
    { id: 'hard', tier: 'gold', title: 'The crown is yours', text: `Win a game against the computer on ${TL.rivals.name('master')}, with the rules as they are (nothing changed in the Rules Lab).`, end: true, when: (s, x) => won(s, x, 'master') },
    { id: 'kingslayer', tier: 'platinum', title: 'The Kingslayer', text: 'Take the crown with the Kingslayer card: hold it while the sovereign votes for you. With the rules as they are.', when: (s, x) => asIs(x) && !!of(x, 'slayer') },
    { id: 'no-crown', tier: 'extra', title: 'Power behind the throne', text: `Win on ${TL.rivals.orHarder('skilled')} without ever wearing the crown, with the rules as they are.`, end: true, when: (s, x) => won(s, x, 'skilled') && !x.memo.late && !of(x, 'crown') },
  ], {
    // who has ever been sovereign, and who took the crown with the Kingslayer (the card is gone by the time the votes are counted: everybody's cards are shuffled back in)
    watch: (memo, s, was) => {
      const g = s.g, L = g.last; for (const i of [g.startSov, was.g.sov, g.sov]) (memo[i] || (memo[i] = {})).crown = true;
      if (!L || (was.g.last && was.g.last.round === L.round) || L.kind === 'assassins' || g.sov === L.sovBefore || L.votes[L.sovBefore] !== g.sov) return;
      if (was.g.houses[g.sov].hand.includes('kingslayer')) memo[g.sov].slayer = true;
    },
  });
})();
