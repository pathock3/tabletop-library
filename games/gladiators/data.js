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
  sharp: { easy: .4, medium: .8, hard: .95 }, bold: { easy: .8, medium: 1.1, hard: 1.2 },          // how well each level judges what a monster is worth, and how freely it spends
  rollouts: { easy: 0, medium: 1, hard: 40 }, slips: { easy: .35, medium: .1, hard: 0 },          // in battle: games played on in its head for each monster; how often it just plays any
  // The campaign (Patrick, December 31, 2026): five shows in the arena, one after another; beat one outright to meet the next.
  // An id never changes: it is in people's progress. level: which of the three it counts as; ai: how well it plays.
  // who: your rivals; card: the monster on its poster. The most rivals come in the middle; the last one is a duel, so losing it does not cost a long evening
  campaign: [
    { id: 'rookie', name: 'Spike', what: 'First day in the arena', who: ['Spike'], card: 'gears-2', level: 'easy', ai: { sharp: .15, bold: .6, rollouts: 0, slips: .6 } },
    { id: 'pair', name: 'Flamma and Maximus', what: 'Two at once', who: ['Flamma', 'Maximus'], card: 'magma-5', level: 'easy', ai: { sharp: .4, bold: .8, rollouts: 0, slips: .35 } },
    { id: 'crowd', name: 'The crowd', what: 'Everybody wants to fight', who: ['Spike', 'Flamma', 'Maximus', 'Titus'], card: 'electricity-7', level: 'easy', ai: { sharp: .3, bold: .8, rollouts: 0, slips: .45 } },
    { id: 'champions', name: 'Xena and Titus', what: 'They have done this before', who: ['Xena', 'Titus'], card: 'water-8', level: 'medium', ai: { sharp: .7, bold: 1, rollouts: 0, slips: .15 } },
    { id: 'emperor', name: 'The Emperor', what: 'Has never lost a duel', who: ['The Emperor'], card: 'magma-10', level: 'hard', ai: { sharp: .95, bold: 1.2, rollouts: 40, slips: 0 } },
  ],
  names: ['Maximus', 'Flamma', 'Spike', 'Xena', 'Titus'],
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;
