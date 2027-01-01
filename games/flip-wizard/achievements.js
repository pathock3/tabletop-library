// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; why these platinum ones: NOTES.md.
(() => {
  const A = TL.achievements;
  A.define('flip-wizard', A.ladder([['apprentice', 'Fizzle'], ['student', 'Wanda'], ['duellist', 'Merrick'], ['sage', 'Orla'], ['archmage', 'The Archmage']],
    { last: { id: 'hard', title: 'The better memory', text: 'Beat The Archmage, in the campaign or a custom game.', when: (s, x) => x.over && A.beatHard(x) } }).concat([
    { id: 'photographic', tier: 'platinum', title: 'Photographic memory', text: 'Flip 18 of your 25 cards right in a single round.', when: (s, x) => s.grid[x.seat].length === 25 && Object.keys(s.up[x.seat]).length >= 18 },
    { id: 'arrows', tier: 'platinum', title: 'By the book', text: `Win on ${TL.rivals.orHarder('skilled')} with the Arrows variant on.`, end: true, when: (s, x) => x.over && s.cfg.arrows === true && A.beat('skilled', x) },
  ]));
})();
