/* =====================================================================
   GLADIATORS (but monsters): the numbers of its rules, from the rulebook ("GLADIATORS (but monsters)", Google Drive). Change a number only here.
   ===================================================================== */
const GAME_DATA = {
  title: 'GLADIATORS',
  players: [2, 6],
  // each element is strong against the next one: its power counts double
  elements: {
    water: { name: 'Water', beats: 'magma', colour: '#1f8fd1', dark: '#0b3f66', light: '#a9e4f5' },
    magma: { name: 'Magma', beats: 'gears', colour: '#d8401f', dark: '#4d0f08', light: '#ffb04a' },
    gears: { name: 'Gears', beats: 'electricity', colour: '#8d8078', dark: '#3d2f26', light: '#dfd6cc' },
    electricity: { name: 'Electricity', beats: 'water', colour: '#6a3fc0', dark: '#1e1138', light: '#ffe14d' },
  },
  // monsters of power 1 to this in each element, by the number of players; and how many of them are taken out, face up
  highest: { 2: 6, 3: 7, 4: 8, 5: 9, 6: 10 },
  removed: { 2: 6, 3: 7, 4: 8, 5: 9, 6: 10 },
  bids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  hand: 3, limit: 5, pay: 2, queue: 2, max: 19,
  reveals: 3,          // so many times a tie for the first turn is fought out; then lots are drawn
  // How well the computers play (bots.js). The levels are the library's (engine/modules/rivals.js: their names stand there), all the same player: sharp: how well it judges what a
  // monster is worth, bold: how freely it spends; in battle rollouts: games played on in its head for each monster, slips: how often it just plays any, eager: it always wants to go first itself
  dials: {
    casual: { sharp: .15, bold: .6, rollouts: 0, slips: .6, eager: true }, capable: { sharp: .4, bold: .8, rollouts: 0, slips: .35, eager: true }, skilled: { sharp: .7, bold: 1, rollouts: 0, slips: .12 },
    expert: { sharp: .8, bold: 1.1, rollouts: 1, slips: .1 }, master: { sharp: .95, bold: 1.2, rollouts: 40, slips: 0 },
  },
  // the three levels there were until January 1, 2027, in people's saves, and the same players now
  oldLevels: { easy: 'capable', medium: 'expert' },
  beginner: { sharp: .4, bold: .8, rollouts: 0, slips: .35, eager: true },          // somebody's first games, for `node tools/balance.js gladiators --climb`
  // The campaign (Patrick, December 31, 2026): five shows in the arena, one after another; beat one outright to meet the next.
  // An id never changes: it is in people's progress. level: which of the five it is; ai: how well these rivals play (the more of them,
  // the weaker each one may be for the same step up).
  // who: your rivals; card: the monster on its poster (people: on the picture of each rival, and a line about them). The most rivals come in the middle; the last one is a duel, so losing it does not cost a long evening
  campaign: [
    { id: 'rookie', name: 'Spike', what: 'First day in the arena', who: ['Spike'], card: 'gears-2', level: 'casual', ai: { sharp: .15, bold: .6, rollouts: 0, slips: .6, eager: true }, says: { open: 'Is this the way in?' } },
    { id: 'pair', name: 'Flamma and Maximus', what: 'Two at once', who: ['Flamma', 'Maximus'], card: 'magma-5', level: 'capable', ai: { sharp: .15, bold: .6, rollouts: 0, slips: .5, eager: true }, says: { open: 'Two of us. One of you.' } },
    { id: 'crowd', name: 'The crowd', what: 'Everybody wants to fight', who: ['Spike', 'Flamma', 'Maximus', 'Titus'], card: 'electricity-7', level: 'skilled', ai: { sharp: .2, bold: .7, rollouts: 0, slips: .5, eager: true }, says: { open: 'Room for one more?' } },
    { id: 'champions', name: 'Xena and Titus', what: 'They have done this before', who: ['Xena', 'Titus'], card: 'water-8', level: 'expert', ai: { sharp: .5, bold: .9, rollouts: 0, slips: .2 }, says: { open: 'We have done this before.' } },
    { id: 'emperor', name: 'The Emperor', what: 'Has never lost a duel', who: ['The Emperor'], card: 'magma-10', level: 'master', ai: { sharp: .95, bold: 1.2, rollouts: 40, slips: 0 }, says: { open: 'Kneel, or fight.' } },
  ],
  people: {
    Spike: { what: 'First day in the arena', card: 'gears-2',
      says: { score: ['I won one! Did you see?', 'Is this what winning is like?'], yours: 'Ow. Is it always like this?', win: 'Best first day ever!', beaten: 'Same time tomorrow?' } },
    Flamma: { what: 'Loves to hear the crowd', card: 'magma-5',
      says: { score: ['Listen to them cheer!', 'Louder! I can’t hear you!'], yours: 'They cheer for you? Fine.', win: 'The crowd goes wild!', beaten: 'Hear that? That is for you.' } },
    Maximus: { what: 'Waves to everybody', card: 'gears-9',
      says: { score: ['Thank you, thank you!', 'Hello, everybody!'], yours: 'They like you. Wave!', win: 'I’d like to thank everybody!', beaten: 'Well fought. Now wave!' } },
    Xena: { what: 'Seldom surprised', card: 'water-8',
      says: { score: ['As expected.', 'Next.'], yours: 'Hm. Not bad.', win: 'I saw it coming.', beaten: 'Now that was a surprise.' } },
    Titus: { what: 'Has the scars to show for it', card: 'electricity-7',
      says: { score: ['That’ll leave a mark.', 'I’ve had worse.'], yours: 'One more scar.', win: 'Worth every scar.', beaten: 'I’ll remember this one.' } },
    'The Emperor': { what: 'Has never lost a duel', card: 'magma-10',
      says: { score: ['Naturally.', 'Was there ever any doubt?'], yours: 'Enjoy it while it lasts.', win: 'I have never lost a duel.', beaten: 'Impossible! Guards!' } },
  },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;
