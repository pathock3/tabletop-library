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
  // How well the computers play (bots.js). The levels are the library's (engine/modules/rivals.js: their names stand there), all the same player: sharp: how well it judges what a
  // treasure is worth to it; bold: how freely it spends; boldTwo: the same with two players, where saving pays (measured: NOTES.md)
  dials: { casual: { sharp: .15, bold: .55 }, capable: { sharp: .45, bold: .75 }, skilled: { sharp: .6, bold: .9 }, expert: { sharp: .75, bold: 1 }, master: { sharp: .95, bold: 1.7, boldTwo: .85 } },
  // the three levels there were until January 1, 2027, in people's saves, and the same players now
  oldLevels: { easy: 'capable', medium: 'expert' },
  beginner: { sharp: .45, bold: .75 },          // somebody's first games, for `node tools/balance.js treasures-of-time --climb`
  // The campaign (Patrick, December 31, 2026): five sales, one after another; beat one outright to meet the next.
  // An id never changes: it is in people's progress. level: which of the five it is; ai: how well these rivals play (the more of them,
  // the weaker each one may be for the same step up). who: your rivals (people: a line about each, and their picture). The most rivals come in the middle; the last one is a duel of one round, so losing it does not cost a long evening
  campaign: [
    { id: 'garage', name: 'Pixel', what: 'New to collecting', who: ['Pixel'], icon: '🎮', level: 'casual', ai: { sharp: .15, bold: .55 }, says: { open: 'Is this where the games are?' } },
    { id: 'pair', name: 'Homer and Freya', what: 'Two sharp pairs of eyes', who: ['Homer', 'Freya'], icon: '🦉', level: 'capable', ai: { sharp: .1, bold: .45 }, says: { open: 'We’ve read the catalog. Both of us.' } },
    { id: 'full-house', name: 'The full house', what: 'Every chair is taken', who: ['Pixel', 'Homer', 'Freya'], icon: '🏛️', level: 'skilled', ai: { sharp: .15, bold: .55 }, says: { open: 'Find a chair, if you can.' } },
    { id: 'royals', name: 'Cleo and Ramses', what: 'Money is no object', who: ['Cleo', 'Ramses'], icon: '👑', level: 'expert', ai: { sharp: .35, bold: .75 }, says: { open: 'We’ll start the bidding high.' } },
    { id: 'curator', name: 'The Curator', what: 'Knows what everything is worth', who: ['The Curator'], icon: '🧐', level: 'master', ai: { sharp: .95, bold: .85 }, says: { open: 'I know what everything is worth.' } },
  ],
  talk: .6,          // a treasure worth at least this part of the highest one is worth a word (what they say: `says`, drafts of January 1, 2027, for Patrick to change)
  people: {
    Pixel: { what: 'New to collecting', icon: '🎮',
      says: { score: ['Ooh! Does it come in a box?', 'One for my shelf!'], yours: 'Nice find!', win: 'High score!', beaten: 'Good game!' } },
    Homer: { what: 'Has a story about every piece', icon: '🦉',
      says: { score: ['There’s a story behind this one.', 'Let me tell you about this one.'], yours: 'That one has a story too.', win: 'And that is how I won.', beaten: 'Now you have a story to tell.' } },
    Freya: { what: 'Came a long way for this', icon: '🪓',
      says: { score: ['Worth the voyage!', 'Into the boat with it!'], yours: 'I rowed all this way for that!', win: 'My ship is full!', beaten: 'A long row home, then.' } },
    Cleo: { what: 'Money is no object', icon: '👑',
      says: { score: ['Wrap it up.', 'Put it with the others.'], yours: 'I have two of those.', win: 'I simply took it all.', beaten: 'Keep it. I’ll buy another.' } },
    Ramses: { what: 'Has a pyramid to fill', icon: '🐪',
      says: { score: ['Another for the pyramid.', 'This goes in the big chamber.'], yours: 'My pyramid has a gap now.', win: 'The pyramid is full.', beaten: 'I’ll need a smaller pyramid.' } },
    'The Curator': { what: 'Knows what everything is worth', icon: '🧐',
      says: { score: ['A fine addition.', 'Exactly what was missing.'], yours: 'You have an eye for this.', win: 'The museum thanks you.', beaten: 'Your collection beats my museum.' } },
  },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;
