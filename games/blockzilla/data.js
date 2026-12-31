/* =====================================================================
   Blockzilla: the numbers of its rules. Patrick's rulebook ("Blockzilla Rulebook") and his sheet of boards ("Blockzilla boards",
   Google Drive): the size of every board, the pieces each player has, and how many are placed on a turn. Change a number only here.
   ===================================================================== */
const GAME_DATA = {
  title: 'Blockzilla',
  players: [2, 4],
  sizes: [['mini', 'Mini'], ['basic', 'Basic'], ['advanced', 'Advanced']],
  boards: {
    // side: how many squares along a side
    square: { name: 'Square', side: { 2: { mini: 4, basic: 6, advanced: 8 }, 3: { mini: 6, basic: 8, advanced: 10 }, 4: { mini: 6, basic: 8, advanced: 10 } },
      opening: { 2: [1, 2], 3: [1, 2, 3], 4: [1, 2, 3, 4] }, turn: { 2: 2, 3: 3, 4: 4 } },
    // side: how many hexes along a side; the one in the middle is never played on
    hex: { name: 'Hex', side: { 2: { mini: 3, basic: 4, advanced: 5 }, 3: { mini: 4, basic: 5, advanced: 6 }, 4: { mini: 5, basic: 6, advanced: 7 } },
      opening: { 2: [2, 4], 3: [1, 2, 3], 4: [1, 2, 3, 4] }, turn: { 2: 4, 3: 3, 4: 4 } },
  },
  chips: 33,          // of each colour in the box (his count: "33 for each of four colors?"), enough for every board here
  wins: [1, 2, 3],          // one game, best of 3, best of 5: the wins it takes
  colours: [['green', '#4fc26b'], ['orange', '#ff8a3c'], ['blue', '#4b9bff'], ['pink', '#f56fb5'], ['yellow', '#f7cf3d'], ['purple', '#a074f0']],
  names: ['Chomper', 'Stompy', 'Rumbles'],          // the computer players
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;
