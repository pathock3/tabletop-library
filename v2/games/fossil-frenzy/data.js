/* Torn Treasure: the cards and every number of the rules. It started as version 1's script; this copy is version 2's own now, so change it here. */
const GAME_DATA = {
  // Where the Tabletop Library's front page is (relative to this file). Shown only when hosted over http(s).
  library: { name: 'Tabletop Library', href: '../../index.html' },

  // Pass & Play: 2-4 people on one device.
  players: { min: 2, max: 4 },
  // Pass & Play offers the same five boards as the campaign levels (board, fossils and gems of that level); the setup screen picks one by itself from the number of players
  // (more people, a bigger board, so everyone gets turns) until somebody chooses.
  passBoards: [{ id: 'tiny', name: 'Tiny', level: 'beginner' }, { id: 'small', name: 'Small', level: 'novice' }, { id: 'medium', name: 'Medium', level: 'normal' },
               { id: 'large', name: 'Large', level: 'challenging' }, { id: 'huge', name: 'Huge', level: 'master' }],
  passBoardByPlayers: { 2: 'medium', 3: 'large', 4: 'huge' },
  die: { sides: 6 },            // who goes first (highest roll)

  // ---- BOARD ---------------------------------------------------------
  // One fossil on every space, no pieces, no movement. The shapes are sets of hex spaces in cube coordinates (x + y + z = 0).
  // `radius r` means every space with max(|x|, |y|, |z|) <= r; `remove` / `add` take spaces out of / put spaces into that hexagon;
  // a `triangle` of side n has rows of 1 to n spaces (x >= 0, z >= 0, x + z <= n - 1).
  // Pass & Play plays on the `flower`; each campaign level has a board of its own (see the levels below).
  shapes: {
    donut:    { radius: 2, remove: [[0, 0, 0]] },                                                  // 18: the radius-2 hexagon without its centre
    triangle: { triangle: 6 },                                                                      // 21: rows of 1 to 6
    sun:      { radius: 2, add: [[3, -3, 0], [3, 0, -3], [0, 3, -3], [-3, 3, 0], [-3, 0, 3], [0, -3, 3]] },   // 25: the radius-2 hexagon (19) and the six radius-3 corners as rays
    flower:   { radius: 3, remove: [[3, -3, 0], [3, 0, -3], [0, 3, -3], [-3, 3, 0], [-3, 0, 3], [0, -3, 3]] },     // 31: the radius-3 hexagon without its six corners
    giant:    { radius: 3 },                                                                        // 37: the whole radius-3 hexagon
  },
  board: { shape: 'flower' },

  // ---- FOSSILS (31, for Pass & Play: the same as the Challenging level) ---------------------
  tokens: [
    { value: 2,  count: 6 },
    { value: 3,  count: 6 },
    { value: 5,  count: 4 },
    { value: 6,  count: 4 },
    { value: 7,  count: 4 },
    { value: 9,  count: 2 },
    { value: 10, count: 2 },
    { value: 12, count: 3, gem: true },   // gems: worth 12, matched as a set of three
  ],
  matching: { pairSize: 2, gemSetSize: 3 },

  // ---- RULES -----------------------------------------------------------
  // A turn is "peek and flip" (first tap = private peek, second tap = public flip) or "bank".
  rules: {
    scoring: {
      setPoints: 'tile-number',   // banking ONE held set scores the number on its fossil (a gem scores its own value); a number here = flat points instead
    },
    tiebreaks: ['score', 'sets', 'finalPair'],   // highest score, then most sets popped, then who popped the final pair
  },

  // ---- CAMPAIGN --------------------------------------------------------
  // You against one opponent per level. Beat a level (win outright) to unlock the next; only the first starts open.
  // Each level's opponent is an `ai` profile (abilities scored 0-10; see THE OPPONENTS' BRAINS below). To make a level easier or
  // harder, change its numbers: memory first, then the skills. The ladder has three steps: level 1 is easy, levels 2-4 are all the same normal opponent (only the board gets bigger), level 5 is the master.
  campaign: {
    // Each level has its own board (`shape`, see `shapes` above) and its own fossils (value x copies; a `gem` is matched as a set of three and is worth its value).
    // The number of fossils must equal the number of spaces. Level 2 is the first with gems: the first gem a player sees is explained by a reminder (`coach.gem`), not by a note at the start of the level.
    levels: [
      { id: 'beginner',    name: 'Beginner',    shape: 'donut',    tokens: [{ value: 2, count: 4 }, { value: 3, count: 4 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 9, count: 2 }],
        ai: { memory: 5.2, selfAwareness: 0, valueSense: 0, leadSense: 0, endSense: 0, setsSense: 0, gemSense: 0 } },
      { id: 'novice',      name: 'Novice',      shape: 'triangle', tokens: [{ value: 2, count: 4 }, { value: 3, count: 4 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 9, count: 2 }, { value: 10, count: 3, gem: true }],
        ai: { memory: 8.5, selfAwareness: 5, valueSense: 5, leadSense: 5, endSense: 5, setsSense: 5, gemSense: 5 } },
      { id: 'normal',      name: 'Normal',      shape: 'sun',      tokens: [{ value: 2, count: 6 }, { value: 3, count: 4 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 9, count: 2 }, { value: 10, count: 2 }, { value: 11, count: 3, gem: true }],
        ai: { memory: 8.5, selfAwareness: 5, valueSense: 5, leadSense: 5, endSense: 5, setsSense: 5, gemSense: 5 } },
      { id: 'challenging', name: 'Challenging', shape: 'flower',   tokens: [{ value: 2, count: 6 }, { value: 3, count: 6 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 7, count: 4 }, { value: 9, count: 2 }, { value: 10, count: 2 }, { value: 12, count: 3, gem: true }],
        ai: { memory: 8.5, selfAwareness: 5, valueSense: 5, leadSense: 5, endSense: 5, setsSense: 5, gemSense: 5 } },
      { id: 'master',      name: 'Master',      shape: 'giant',    tokens: [{ value: 2, count: 8 }, { value: 3, count: 8 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 7, count: 4 }, { value: 9, count: 2 }, { value: 10, count: 2 }, { value: 11, count: 2 }, { value: 15, count: 3, gem: true }],
        ai: { memory: 9.85, selfAwareness: 9, valueSense: 10, leadSense: 10, endSense: 10, setsSense: 10, gemSense: 10 } },
    ],
  },

  // ---- RULES REMINDERS -------------------------------------------------------
  // Short notes shown the first time something comes up. In the campaign each appears once on a device (`levels` limits where: the match note is for the easiest level only);
  // in Pass & Play they appear once per game, unless the players switch "Rules reminders" off on the setup screen.
  coach: {
    match: { levels: ['beginner'], title: 'Map found!', body: 'It isn\'t scored yet. On a later turn, tap it up here instead of peeking to dig it. Each turn, choose: hunt for more matches, or dig what you\'ve found.' },
    gem: { title: 'Gem maps', ask: 'What\'s that?', short: 'Peek one, flip one, tap a third. Three gems make a gem map worth {value}; otherwise they flip back.', body: 'Peek one, flip one, tap a third. Three gems make a gem map worth {value}; otherwise they flip back.' },
  },

  // ---- THEME ----------------------------------------------------------------
  // Looks only, never rules. Torn Treasure: each tile is one torn half of a treasure map (face down it is a tile of sand). A face-up tile is coloured by its tier, by the number on it;
  // a gem is its own tier (a special map torn into three pieces). The numbers and the rules are unchanged.
  theme: { title: 'Torn Treasure', tiers: [{ id: 'plain', upTo: 3 }, { id: 'aged', upTo: 7 }, { id: 'gold', upTo: 99 }] },

  // ---- THE OPPONENTS' BRAINS ------------------------------------------------------------------------------------
  // An opponent is a list of SKILLS, each scored 0 (none) to 10 (perfect). The perfect player (`expert`) scores 10 on every skill.
  // A campaign level is just a profile of skill levels: to make a level easier or harder, change its numbers.
  skills: [
    { id: 'memory',        name: 'Memory',         blurb: 'How long it remembers where fossils are. Each turn that passes it forgets a little more, and it sometimes taps the wrong spot — often the one next to the right one.' },
    { id: 'selfAwareness', name: 'Self-awareness', blurb: 'How well it knows its own memory is fading. Low: overconfident — it goes for matches it cannot reliably make, and sometimes gets them wrong.' },
    { id: 'valueSense',    name: 'Value sense',    blurb: 'Understands that high sets are worth far more than low ones. Low: every set looks the same, so it takes a pair of 2s as eagerly as a pair of 9s.' },
    { id: 'leadSense',     name: 'Lead sense',     blurb: 'Plays for the win rather than for points: protects a lead, chases a deficit.' },
    { id: 'endSense',      name: 'Endgame sense',  blurb: 'Knows how close the game is to ending: when to bank, how much time is left. Very low: it banks by rule of thumb instead.' },
    { id: 'setsSense',     name: 'Set tracking',   blurb: 'Keeps track of which sets are still on the board. Below 5 it has no idea what is left.' },
    { id: 'gemSense',      name: 'Gem sense',      blurb: 'Understands that going for the third gem gives two gems\' positions away. Below 5 it always goes for the third.' },
  ],
  ai: {
    slipSays: ['Hm…', 'Oops!', 'Wait — no.'],                  // what an opponent mutters (on its chip) after a turn in which it slipped
    profiles: {
      random: { style: 'random' },                                          // the tutorial opponent: it just taps at random
      expert: { memory: 10, selfAwareness: 10, valueSense: 10, leadSense: 10, endSense: 10, setsSense: 10, gemSense: 10 },
    },
    // How the smart opponent weighs things, and what the 0-10 scores mean in numbers. Calibration numbers (see v2/games/fossil-frenzy/history/AI.md), shared by every level.
    tuning: {
      retentionAtZero: 0.5,                                      // memory skill 0 = a memory survives a turn half the time; skill 10 = always
      freshTurns: 2, freshFade: 0.2,                             // ...but what was seen this very round is almost always still there: for a fact up to `freshTurns` old, memory fades at only `freshFade` of its normal speed (never to certain: even a fresh memory can be off)
      nearMiss: 0.5,                                             // when memory slips: how often it taps a neighbour of the right fossil rather than any fossil
      endHabits: [                                               // an opponent with almost no endgame sense banks by rule of thumb (endSense at or below `upTo`)
        { upTo: 0.5, bankAt: 2, endgameTiles: 0 },               //   bank as soon as it holds 2 sets
        { upTo: 2.5, bankAt: 3, endgameTiles: 4 },               //   bank at 3 sets, or when 4 or fewer fossils are left
      ],
      turnsPerSet: 2.2, minTurnsPerSet: 1.2, knownRelief: 0.8,   // how long it thinks the game has left, from the sets still to be made (fitted to simulated games)
      blindTurns: 14, horizonTurns: 18,                          // what it assumes when it has no sense of the game's length / how far ahead (in its own turns) a perfect sense of it reaches
      sE: 1.0,                                                   // how uncertain it is about that length
      spareValue: 1.3,                                           // what an unused turn is worth to it (points)
      hitRate: 0.5, maxHit: 0.9,                                 // chance a fossil it knows is later matched, per spare turn
      denialSpread: 1.5, replyShare: 0.7,                        // how likely an opponent is to grab a public set
      wpScale: 2.5, sigmaBase: 8,                                // from lead to chance of winning
      endBias: 0, endScale: 6,                                   // extra push to finish the game when ahead / keep it going when behind (0: simulations found no gain)
      defaultBias: 3, defaultDecay: 1, defaultRef: 5,            // early in the game, banking what you hold and taking a set you can make are the default: a nudge that fades as the game goes on, smaller for low sets
      gemLeak: 3, gemEager: 100,                                 // what going for the third gem costs it (information given away); how strongly a bot with no gem sense wants to
      slipShare: 0.4,                                            // when it taps the wrong spot, how much of what exploring would have given it still gets
      recallFloor: 0.05,                                         // even a very old memory is recalled this often (so a forgetful opponent can never be stuck for good)
    },
  },

  // ---- PACING (presentation only, in milliseconds) ---------------------------------------------------------
  // An opponent's turn is shown one move at a time: its peek appears at once, and the next move follows after this
  // long (each move stays on screen that many ms before the next appears). A tap on the board skips ahead.
  pace: { peek: 650, flip: 600, bank: 0 },
  // The two little films (milliseconds): a match (hold so the flip is seen, lift, slide so the torn edges meet, morph into the square map, fly to the player's maps, settle)
  // and digging a map up (the map becomes an open chest, the points count up).
  anim: { match: { hold: 320, lift: 140, slide: 260, morph: 220, pause: 60, fly: 400, settle: 380 }, dig: { open: 220, hold: 100, rain: 340, count: 340, end: 140 } },

  // ---- SOUND ------------------------------------------------------------
  // Every sound is built from a few synthesised voices (no audio files, so the game stays one file and works offline).
  // A voice: w = wave ('sine' | 'triangle' | 'square' | 'sawtooth' | 'noise'), f = pitch in Hz (or [from, to] for a glide),
  // at = start (s), d = length (s), g = loudness (0-1), lp / hp = low-/high-pass filter (Hz), a = attack (s, default 0.006).
  // Kept short, soft and in a pleasant range; the table makes a "tak" for a flip, a chime for a match, a coin for a bank.
  sound: {
    master: 0.5,              // overall level (the device volume still rules)
    maxVoices: 24,            // never more than this many voices sounding at once
    minGapMs: 40,             // the same sound is not retriggered faster than this
    sounds: {
      peek:   [{ w: 'sine', f: [392, 523], at: 0, d: 0.14, g: 0.13 }, { w: 'sine', f: 784, at: 0.04, d: 0.12, g: 0.045 }],
      flip:   [{ w: 'noise', f: 0, at: 0, d: 0.05, g: 0.2, hp: 1800, lp: 7000 }, { w: 'triangle', f: [230, 130], at: 0, d: 0.09, g: 0.2 }],
      miss:   [{ w: 'sine', f: [330, 247], at: 0.02, d: 0.24, g: 0.17 }, { w: 'triangle', f: 165, at: 0.02, d: 0.22, g: 0.1 }],
      match:  [{ w: 'triangle', f: 659, at: 0, d: 0.24, g: 0.22 }, { w: 'triangle', f: 988, at: 0.09, d: 0.36, g: 0.22 }, { w: 'sine', f: 1976, at: 0.09, d: 0.22, g: 0.05 }],
      gem:    [{ w: 'sine', f: 1175, at: 0, d: 0.26, g: 0.14 }, { w: 'sine', f: 1568, at: 0.07, d: 0.26, g: 0.14 }, { w: 'sine', f: 2093, at: 0.14, d: 0.26, g: 0.13 }, { w: 'sine', f: 2637, at: 0.21, d: 0.34, g: 0.11 }, { w: 'triangle', f: 392, at: 0, d: 0.45, g: 0.1 }],
      bank:   [{ w: 'noise', f: 0, at: 0, d: 0.1, g: 0.05, hp: 6000 }, { w: 'sine', f: 988, at: 0, d: 0.1, g: 0.14 }, { w: 'sine', f: 1319, at: 0.07, d: 0.4, g: 0.16 }, { w: 'sine', f: 1760, at: 0.15, d: 0.3, g: 0.08 }],
      slip:   [{ w: 'sine', f: [520, 310], at: 0, d: 0.2, g: 0.13 }, { w: 'sine', f: [430, 250], at: 0.13, d: 0.24, g: 0.12 }],
      win:    [{ w: 'triangle', f: 523, at: 0, d: 0.3, g: 0.2 }, { w: 'triangle', f: 659, at: 0.12, d: 0.3, g: 0.2 }, { w: 'triangle', f: 784, at: 0.24, d: 0.3, g: 0.2 }, { w: 'triangle', f: 1047, at: 0.36, d: 0.7, g: 0.22 }, { w: 'sine', f: 2093, at: 0.36, d: 0.6, g: 0.05 }],
      lose:   [{ w: 'triangle', f: 392, at: 0, d: 0.34, g: 0.15 }, { w: 'triangle', f: 330, at: 0.22, d: 0.34, g: 0.15 }, { w: 'triangle', f: 262, at: 0.44, d: 0.7, g: 0.15 }],
      unlock: [{ w: 'triangle', f: 523, at: 0, d: 0.26, g: 0.2 }, { w: 'triangle', f: 659, at: 0.1, d: 0.26, g: 0.2 }, { w: 'triangle', f: 784, at: 0.2, d: 0.26, g: 0.2 }, { w: 'triangle', f: 1047, at: 0.3, d: 0.5, g: 0.22 }, { w: 'sine', f: 1319, at: 0.5, d: 0.3, g: 0.12 }, { w: 'sine', f: 1568, at: 0.6, d: 0.3, g: 0.12 }, { w: 'sine', f: 2093, at: 0.7, d: 0.7, g: 0.12 }],
      tick:   [{ w: 'sine', f: 880, at: 0, d: 0.04, g: 0.1 }],
    },
  },

};
