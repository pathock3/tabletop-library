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
  // The campaign (Patrick, December 31, 2026): five monsters, each on its own board, one game each; beat one outright to open the next. The board and its size are two of
  // the ones above. `level`: which of the library's five it is (engine/modules/rivals.js: their names stand there). `ai`: how well it plays, explained in bots.js: how many endings it
  // imagines (`times`), how often it only minds its own block (`own`) or puts a piece just anywhere (`wander`). In a custom game they play the same way. `face`: how it is drawn (pieces.js); `colour`: a number in `colours`. An id never changes: it is in people's progress.
  // Blockzilla itself is not the best there is: with 900 endings a piece hardly anybody would ever beat it (Patrick, January 1, 2027: "the master difficulty level should still be worse than perfect")
  campaign: [
    { id: 'mini-square', name: 'Nibbles', what: 'New in town', board: 'square', size: 'mini', colour: 3, face: 4, level: 'casual', ai: { times: 1, wander: .7 },
      says: { score: ['Look! I made a big one!', 'They fit together!'], yours: ['Wow, how did you do that?', 'That is a lot of blocks.'], win: 'I won? I only just moved here!', beaten: 'You won! Can we be neighbors?', open: 'Hello! I’m new in town.' } },
    { id: 'basic-square', name: 'Chomper', what: 'Always hungry', board: 'square', size: 'basic', colour: 1, face: 1, level: 'capable', ai: { times: 3, own: .5 },
      says: { score: ['Gulp! One big bite.', 'Mmm. More blocks.'], yours: ['Hey, I wanted to eat that!', 'Save some for me.'], win: 'Burp. All gone.', beaten: 'I think I lost my appetite.', open: 'Is it lunchtime yet?' } },
    { id: 'basic-hex', name: 'Stompy', what: 'Knows every corner', board: 'hex', size: 'basic', colour: 2, face: 2, level: 'skilled', ai: { times: 5, own: .3 },
      says: { score: ['Stomp! That corner is mine.', 'I know a shortcut.'], yours: ['Hm. I forgot about that corner.', 'Mind my toes!'], win: 'Every corner, just as I planned.', beaten: 'You found a corner I didn’t know.', open: 'I know this town block by block.' } },
    { id: 'advanced-square', name: 'Rumbles', what: 'Has four eyes on you', board: 'square', size: 'advanced', colour: 5, face: 3, level: 'expert', ai: { times: 10, own: .15 },
      says: { score: ['Grrrumble!', 'Saw it coming. Twice.'], yours: ['All four eyes saw that.', 'I am watching you.'], win: 'Four eyes are better than two.', beaten: 'How did I miss that? With four eyes!', open: 'I have been watching you play.' } },
    { id: 'advanced-hex', name: 'Blockzilla', what: 'The biggest of them all', board: 'hex', size: 'advanced', colour: 4, face: 5, level: 'master', ai: { times: 16, own: .1 },
      says: { score: ['ROAR!', 'The town shakes.'], yours: ['Tiny blocks. Nice try.', 'You dare build here?'], win: 'This town is mine!', beaten: 'ROAR? Nobody has ever beaten me.', open: 'Who is making all that noise?' } },
  ],
  talk: 2,          // a monster says something when a block grows by at least this much at once (what they say: `says` above, drafts of January 1, 2027, for Patrick to change)
  few: 3,          // with this many spaces left, every computer thinks properly: nobody misses a win that is plain to see
  beginner: { times: 3, own: .5 },          // somebody's first games, for `node tools/balance.js blockzilla --climb`: every other piece only makes their own block bigger
  // the three levels there were until January 1, 2027, in people's saves: each became the one about as strong (Hard was Blockzilla as it was then, with 900 endings a piece)
  oldLevels: { easy: 'skilled', medium: 'expert' },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;
