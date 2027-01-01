// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones: NOTES.md.
(() => {
  const A = TL.achievements;
  A.define('treasures-of-time', A.ladder([['garage', 'Pixel'], ['pair', 'Homer and Freya'], ['full-house', 'the full house'], ['royals', 'Cleo and Ramses'], ['curator', 'The Curator']],
    { last: { id: 'hard', title: 'The finest collection', text: 'Beat The Curator, in the campaign or a custom game.', when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'crowns', tier: 'platinum', title: 'Three crowns', text: 'Own the highest treasure of three different eras, in a game against the computer.', when: (s, x) => A.against(x) && TreasureRules.ERAS.filter(e => s.won[x.seat].includes(e + '-' + TreasureRules.top(s))).length >= 3 },
    { id: 'wild', tier: 'platinum', title: 'Wild at heart', text: `Win on ${TL.rivals.orHarder('skilled')} with the wild treasure in your collection.`, end: true, when: (s, x) => x.over && s.won[x.seat].includes('wild') && A.beat('skilled', x) },
  ]));
})();
