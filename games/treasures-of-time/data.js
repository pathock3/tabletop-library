/* =====================================================================
   Treasures of Time: the numbers of its rules, from the rulebook ("Treasures of Time Rulebook") and the card sheet ("Treasures of Time cards",
   Google Drive). Change a number only here. The pictures are ours: the sheet has none for the treasures yet.
   ===================================================================== */
const GAME_DATA = {
  title: 'Treasures of Time',
  players: [2, 6],
  eras: {
    egypt: { name: 'Ancient Egypt', colour: '#c8402a', dark: '#6e1a10', pictures: ['🏺', '🪶', '🐈', '🐍', '🐪', '🪲', '🐊', '⚱️', '👁️', '🌞', '🗿', '👑'] },
    greece: { name: 'Ancient Greece', colour: '#1f86c0', dark: '#0d3f66', pictures: ['🫒', '🍇', '🐚', '🪙', '🎭', '🏹', '🦉', '🐎', '🎺', '🏛️', '🔱', '⚡'] },
    viking: { name: 'Viking Age', colour: '#6d7f8d', dark: '#2c3942', pictures: ['🐟', '🍖', '🪵', '🐺', '🍺', '🛶', '🐻', '🪓', '🛡️', '⚔️', '🔨', '🐉'] },
    modern: { name: '21st Century', colour: '#8a4cc9', dark: '#43206e', pictures: ['🧦', '🎧', '🛹', '📷', '🎮', '⌚', '📱', '💻', '🎸', '🚁', '🛰️', '🤖'] },
  },
  // treasures 1 to this many of each era, by the number of players; and the wild card
  highest: { 2: 4, 3: 6, 4: 8, 5: 10, 6: 12 },
  rounds: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2 },
  bids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  bidPictures: ['🥉', '🥈', '🪙', '💚', '❤️', '💎', '💍', '📿', '👑', '🧰'],          // Bronze Coin, Silver Coin, Gold Coin, Emerald, Ruby, Diamond, Gold Ring, Gold Bracelet, Crown, Treasure Chest
  hand: 3, limit: 5, pay: 2, queue: 2, max: 19,
  best: 2,          // how many of each era count
  drop: { 2: 0, 3: 1, 4: 1, 5: 1, 6: 1 },          // how many eras are dropped, the lowest first
  sharp: { easy: .45, medium: .75, hard: .95 },          // how well each level judges what a treasure is worth to it
  bold: { easy: .75, medium: 1, hard: 1.7 }, boldTwo: { easy: .75, medium: 1, hard: .85 },          // how freely each level spends; with two players saving pays (measured: NOTES.md)
  // The campaign (Patrick, December 31, 2026): five sales, one after another; beat one outright to meet the next.
  // An id never changes: it is in people's progress. level: which of the three it counts as; ai: how well it plays.
  // who: your rivals. The most rivals come in the middle; the last one is a duel of one round, so losing it does not cost a long evening
  campaign: [
    { id: 'garage', name: 'Pixel', what: 'New to collecting', who: ['Pixel'], icon: '🎮', level: 'easy', ai: { sharp: .15, bold: .55 } },
    { id: 'pair', name: 'Homer and Freya', what: 'Two sharp pairs of eyes', who: ['Homer', 'Freya'], icon: '🦉', level: 'easy', ai: { sharp: .25, bold: .65 } },
    { id: 'full-house', name: 'The full house', what: 'Every chair is taken', who: ['Pixel', 'Homer', 'Freya'], icon: '🏛️', level: 'easy', ai: { sharp: .3, bold: .7 } },
    { id: 'royals', name: 'Cleo and Ramses', what: 'Money is no object', who: ['Cleo', 'Ramses'], icon: '👑', level: 'medium', ai: { sharp: .6, bold: .9 } },
    { id: 'curator', name: 'The Curator', what: 'Knows what everything is worth', who: ['The Curator'], icon: '🧐', level: 'hard', ai: { sharp: .95, bold: .85 } },
  ],
  names: ['Cleo', 'Homer', 'Freya', 'Pixel', 'Ramses'],
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;
