/* Advanced Counting: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
const GAME_DATA = {
  title: 'Advanced Counting',

  // ---- LEVELS: A to M, the grid grows by one row or column at a time, square whenever possible. Cards are numbered 1..rows x cols. ----
  levels: [
    { id: 'A', rows: 2, cols: 2 }, { id: 'B', rows: 2, cols: 3 }, { id: 'C', rows: 3, cols: 3 }, { id: 'D', rows: 3, cols: 4 },
    { id: 'E', rows: 4, cols: 4 }, { id: 'F', rows: 4, cols: 5 }, { id: 'G', rows: 5, cols: 5 }, { id: 'H', rows: 5, cols: 6 },
    { id: 'I', rows: 6, cols: 6 }, { id: 'J', rows: 6, cols: 7 }, { id: 'K', rows: 7, cols: 7 }, { id: 'L', rows: 7, cols: 8 },
    { id: 'M', rows: 8, cols: 8 },
  ],

  // ---- RECORDS ----
  time: { resolutionMs: 100 }, // times are kept to a tenth of a second, so a record is always visibly better

  // ---- SIZES FROM THE BUILD SPEC (px) AND TIMINGS (ms) ----
  ui: {
    menuButtonHeight: 58,      // the main menu's buttons, all alike
    smallPhoneMaxWidth: 430,   // "small phone": a screen this narrow ...
    smallPhoneMaxHeight: 520,  // ... or this short (landscape phones)
    flipMs: 440,               // one card turning over
    staggerStepMs: 55,         // delay between neighbouring cards in a wave of flips
    staggerMaxMs: 650,         // ... but a whole wave never takes longer than this
    shakeMs: 380,              // the table shudders on a wrong tap
    resultsDelayMs: 480,       // the results sheet fades in after the last card has turned (in theme.js); its button answers as soon as it shows, not before
    boardPadding: 4,           // space kept free around the cards
  },

  // ---- CARD GEOMETRY: the cards fill the space they are given ----
  layout: {
    aspectTall: 0.64,          // card width / height when the space is narrow (cards are as tall as they can be)
    aspectWide: 0.8,           // ... and no wider than this when the space is short
    maxCardWidth: 180,         // even level A does not get silly big
    bigCardWidth: 56,          // cards this wide also show a small index in two corners
    gaps: [[3, 14], [5, 10], [6, 8], [7, 6], [8, 4]],   // [largest side of the grid, gap in px]
  },

  // ---- TEXTS ----
  texts: {
    tagline: 'How high can you count?',
    flip: 'Flip', start: 'Start', play: 'Play', pickLevel: 'Choose a level', inProgress: 'In progress',
    settings: 'Settings', soundLabel: 'Sound', highScores: 'High scores', howToPlay: 'How to play',
    menu: 'Menu', menuItems: ['How to play', 'Main menu'],
    best: 'Best', nextLevel: 'Next level', again: 'Again', mainMenu: 'Main menu', newRecord: 'NEW RECORD!',
    columns: ['LEVEL', 'MISTAKES', 'TIME'],
    scoreColumns: ['LEVEL', 'GRID', 'BEST TIME', 'MISTAKES'],
    practice: 'Practice', highScoresTitle: 'High scores', noRecord: '—',
    done: 'Done',
    rulesTitle: 'How to play',
    steps: [
      { cards: [3, 1, 4, 2], down: [], title: 'Look', note: 'Study the cards.' },
      { cards: [3, 1, 4, 2], down: [0, 1, 2, 3], title: 'Flip', note: 'Turn them face down.' },
      { cards: [3, 1, 4, 2], down: [0, 2], title: 'Count', note: 'Tap 1, 2, 3 … in order.' },
    ],
    rulesLines: [
      'Wrong tap? The same cards come back face up, in the same places. Look again and retry.',
      'Finish a level to climb to the next, from A up to M. How high can you count?',
    ],
    finePrintTitle: 'Fine print',
    finePrint: [
      'Levels: A 2×2 (cards 1–4), B 2×3, C 3×3, D 3×4, E 4×4, F 4×5, G 5×5, H 5×6, I 6×6, J 6×7, K 7×7, L 7×8, M 8×8 (cards 1–64). Each level is a fresh shuffle.',
      'The Flip button turns every card face down. There is no attempt switch: whenever every card is face down, your next tap begins counting — tap 1, 2, 3… in order. A correct tap leaves the card face up. A wrong tap counts one mistake and turns every card face up again, on the identical layout. Only finishing a level deals a new layout. Turning every card down by hand and then counting them in order counts too.',
      'The clock starts when a level is dealt (your tap on Play, a level, Next level or Again) and stops on the last correct tap, so it includes studying and every retry. It is not shown during play, and it never runs while a results sheet is up.',
      'The climb: Play lists the levels, and you start at any you have unlocked. After each level the results wait for your tap on Next level; the next level’s clock starts on that tap. After M the button reads Main menu. Again deals the level you just finished once more, in a new order, to beat your best; it counts for your records like any other round (practice stays practice). Menu → Main menu leaves the round without asking; finished levels are already saved.',
      'Level A is always open, and completing a level unlocks the one after it. The first time, Play goes straight to level A.',
      'Practising: when some cards are face up, tap any card to turn it face down or face up again — for example turn just 10, 11 and 12 down and test yourself; this costs nothing and works in every round. Practice rounds (tap a level in High scores) are the same, but never change your records or show NEW RECORD!; their button reads Start, and their clock starts with the first counting tap.',
      'Records: highest level completed in the climb, and for each level the best time and the fewest mistakes (kept separately). NEW RECORD! under LEVEL when you complete a level above your previous highest; under MISTAKES or TIME when you beat your earlier best for that level. The first time you complete a level only sets the mark to beat. Times are kept to a tenth of a second and a tie is not a record.',
      'High scores lists all 13 levels with — for levels not yet completed, and a star on your highest level.',
      'The clock also pauses while this Rules panel is open or the page is hidden.',
      'While counting, the Flip button stays out of sight (it has nothing to do); in practice it reads Start whenever the cards are face up. Cards you have turned correctly keep a soft gold edge, and the card you got wrong glows red for a moment; neither says what comes next.',
      'Undo, in the Menu, takes back cards you turned while looking. The Flip button, a tap while counting and a mistake stand.',
      'The results appear as soon as the last card is turned. Times are shown as 7.3s, 1:05.3 or 1:02:05.',
      'A round you leave is kept: it is marked In progress under Play (a practice round goes on from its row in High scores), and its clock waits for you. Starting another round replaces it.',
      'Tapping a card while the Menu is open only closes the Menu. While counting, tapping a card that is already face up does nothing.',
      'Sound is synthesised (no files). Sound can be switched off under Settings on the main menu; it is remembered on this device.',
    ],
  },

  // ---- SOUND ----
  // The chime climbs with the card number: semitones above its lowest note, the whole level spread over them (no thirds: neither glad nor sad)
  chime: { scale: [0, 2, 5, 7, 10, 12, 14, 17, 19, 22] },
};
