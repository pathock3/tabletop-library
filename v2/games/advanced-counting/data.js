/* Advanced Counting: the cards and every number of the rules. It started as version 1's script; this copy is version 2's own now, so change it here. */
const GAME_DATA = {
  title: 'Advanced Counting',
  library: { name: 'Tabletop Library', href: '../../index.html' },     // the way back to the shelf (shown only when served from a web address)

  // ---- LEVELS: A to M, the grid grows by one row or column at a time, square whenever possible. Cards are numbered 1..rows x cols. ----
  levels: [
    { id: 'A', rows: 2, cols: 2 }, { id: 'B', rows: 2, cols: 3 }, { id: 'C', rows: 3, cols: 3 }, { id: 'D', rows: 3, cols: 4 },
    { id: 'E', rows: 4, cols: 4 }, { id: 'F', rows: 4, cols: 5 }, { id: 'G', rows: 5, cols: 5 }, { id: 'H', rows: 5, cols: 6 },
    { id: 'I', rows: 6, cols: 6 }, { id: 'J', rows: 6, cols: 7 }, { id: 'K', rows: 7, cols: 7 }, { id: 'L', rows: 7, cols: 8 },
    { id: 'M', rows: 8, cols: 8 },
  ],

  // ---- PROFILES AND RECORDS ----
  profiles: {
    defaultName: 'Player 1',   // the profile everyone starts with
    prefix: 'Player ',         // a new profile is "Player N" (the lowest free number)
    maxNameLength: 16,
    max: 6,                    // profiles per device
  },
  time: { resolutionMs: 100 }, // times are kept to a tenth of a second, so a record is always visibly better

  // ---- SIZES FROM THE BUILD SPEC (px) AND TIMINGS (ms) ----
  ui: {
    menuButtonHeight: 58,      // High scores / How to play
    continueHeight: 58,        // Continue button (under Start, once a level has been beaten)
    startHeight: 124,          // Start button
    startHeightSmall: 112,     // ... on small phones
    startWidthPct: 72,         // ... as a percentage of the screen width
    smallPhoneMaxWidth: 430,   // "small phone": a screen this narrow ...
    smallPhoneMaxHeight: 520,  // ... or this short (landscape phones)
    flipMs: 440,               // one card turning over
    staggerStepMs: 55,         // delay between neighbouring cards in a wave of flips
    staggerMaxMs: 650,         // ... but a whole wave never takes longer than this
    shakeMs: 380,              // the table shudders on a wrong tap
    resultsDelayMs: 480,       // the results sheet fades in after the last card has turned
    resultsLockMs: 0,          // ... and its Next level button ignores taps for this long once the sheet is showing (0: it answers at once)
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
    flip: 'Flip', start: 'Start', continueAt: 'Continue · Level {L}',
    settings: 'Settings', soundLabel: 'Sound', highScores: 'High scores ▸', howToPlay: 'How to play',
    menu: 'Menu', menuItems: ['Rules', 'Main Menu'],
    best: 'Best', nextLevel: 'Next level', mainMenu: 'Main menu', newRecord: 'NEW RECORD!',
    columns: ['LEVEL', 'MISTAKES', 'TIME'],
    scoreColumns: ['LEVEL', 'GRID', 'BEST TIME', 'MISTAKES'],
    practice: 'Practice', highScoresTitle: 'High scores', noRecord: '—',
    newProfile: '+ New profile', rename: 'Rename profile…', done: 'Done',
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
      'The clock starts when a level is dealt (your tap on Start, Continue or Next level) and stops on the last correct tap, so it includes studying and every retry. It is not shown during play, and it never runs while a results sheet is up.',
      'The climb: Start begins at A. After each level the results wait for your tap on Next level; the next level’s clock starts on that tap. After M the button reads Main menu. Menu → Main Menu leaves the round without asking; finished levels are already saved.',
      'Start always begins a fresh climb at level A. Once you have beaten a level, a Continue button appears under Start and picks up at the first level you have not yet beaten (whatever your last run was; if you have beaten them all, the top level).',
      'Practising: when some cards are face up, tap any card to turn it face down or face up again — for example turn just 10, 11 and 12 down and test yourself; this costs nothing and works in every round. Practice rounds (tap a level in High scores) are the same, but never change your records or show NEW RECORD!; their button reads Start, and their clock starts with the first counting tap.',
      'Records, per profile: highest level completed in the climb, and for each level the best time and the fewest mistakes (kept separately). NEW RECORD! under LEVEL when you complete a level above your previous highest; under MISTAKES or TIME when you beat your earlier best for that level. The first time you complete a level only sets the mark to beat. Times are kept to a tenth of a second and a tie is not a record.',
      'Profiles: you start as Player 1. A new profile is named Player N (the lowest free number). Rename profile… keeps your records; a blank name is refused. Up to 6 profiles; names up to 16 letters.',
      'High scores lists all 13 levels with — for levels not yet completed, and a star on your highest level.',
      'The clock also pauses while this Rules panel is open or the page is hidden.',
      'While counting, the Flip button stays out of sight (it has nothing to do); in practice it reads Start whenever the cards are face up. Cards you have turned correctly keep a soft gold edge, and the card you got wrong glows red for a moment; neither says what comes next.',
      'The results appear as soon as the last card is turned. Times are shown as 7.3s, 1:05.3 or 1:02:05.',
      'There is no mid-round save: closing the page returns you to the main menu.',
      'Tapping a card while the Menu is open only closes the Menu. While counting, tapping a card that is already face up does nothing.',
      'Sound is synthesised (no files). Sound can be switched off under Settings on the main menu; it is remembered on this device.',
    ],
  },

  // ---- SOUND ----
  // A voice: w = wave ('sine' | 'triangle' | 'square' | 'sawtooth' | 'noise'), f = pitch in Hz (or [from, to] for a glide),
  // at = start (s), d = length (s), g = loudness (0-1), lp / hp = low-/high-pass filter (Hz), a = attack (s, default 0.006).
  // 'chime' is played at a pitch multiplier that climbs with the card number (see chime below).
  chime: { scale: [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], note: 'pentatonic' },   // semitones above the base note; the whole level is spread over them
  sound: {
    master: 0.5,
    maxVoices: 24,
    minGapMs: 30,
    sounds: {
      tick:    [{ w: 'sine', f: 880, at: 0, d: 0.04, g: 0.08 }],
      flip:    [{ w: 'noise', f: 0, at: 0, d: 0.05, g: 0.2, hp: 1800, lp: 7000 }, { w: 'triangle', f: [230, 130], at: 0, d: 0.09, g: 0.18 }],
      riffle:  [0, 0.045, 0.09, 0.135, 0.18, 0.225, 0.27].map(at => ({ w: 'noise', f: 0, at, d: 0.04, g: 0.11, hp: 2200, lp: 7500 })),
      chime:   [{ w: 'noise', f: 0, at: 0, d: 0.03, g: 0.08, hp: 3000 }, { w: 'triangle', f: 440, at: 0, d: 0.34, g: 0.2 }, { w: 'sine', f: 880, at: 0.01, d: 0.22, g: 0.07 }],
      miss:    [{ w: 'sine', f: [196, 150], at: 0.01, d: 0.3, g: 0.2 }, { w: 'triangle', f: 98, at: 0.01, d: 0.26, g: 0.1 }],
      fanfare: [{ w: 'triangle', f: 523, at: 0, d: 0.22, g: 0.2 }, { w: 'triangle', f: 659, at: 0.13, d: 0.22, g: 0.2 }, { w: 'triangle', f: 784, at: 0.26, d: 0.22, g: 0.2 }, { w: 'triangle', f: 1047, at: 0.39, d: 0.7, g: 0.22 }, { w: 'sine', f: 2093, at: 0.39, d: 0.6, g: 0.05 }, { w: 'triangle', f: 659, at: 0.39, d: 0.7, g: 0.1 }],
      sparkle: [1568, 2093, 1760, 2637, 2349, 3136, 2794].map((f, i) => ({ w: 'sine', f, at: i * 0.07, d: 0.2, g: 0.07 })),
    },
  },
};
