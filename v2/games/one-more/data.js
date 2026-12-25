/* One More…: the cards and every number of the rules. It started as version 1's script; this copy is version 2's own now, so change it here. */
const GAME_DATA = {
  // Where the Tabletop Library's front page is (relative to this file). Shown only when hosted over http(s).
  library: { name: 'Tabletop Library', href: '../../index.html' },
  title: 'One More…',

  // 2-6 people on one device; each seat is a person or a computer.
  players: { min: 2, max: 6 },

  // ---- THE DECK ---------------------------------------------------------
  // 38 gem cards (one gem each) and 6 boom cards, shuffled together face down. A card is just a number:
  // 0 .. gems-1 are gems, the rest are booms. 'colours' only picks how a gem is drawn - every gem is worth 1.
  deck: { gems: 38, booms: 6, colours: 4 },

  // ---- RULES ------------------------------------------------------------
  // With exactly 'race.players' players the first to SAVE 'race.target' gems wins (all gems saved with neither there = a tie).
  // With more players the game ends when every gem is saved; most gems wins. The refresh needs no number: it happens when
  // the last boom is drawn (every boom is out), or when only booms are left in the draw pile. Each refresh also takes boom cards out of the game for good.
  rules: {
    race: { players: 2, target: 20 },
    minBooms: 1,                            // ...but there are never fewer than this many boom cards: the game needs one
    boomsRemovedPerRefresh: 1,              // each time the draw pile is used up and everything unsaved is shuffled back in, this many boom cards are taken out of the game for good
  },

  // The "Booby Prizes" expansion (16 prize cards) is not built: the rulebook does not say what the cards do.
  // This is where a prize deck would be described if it ever is.
  expansions: { boobyPrizes: { available: false, cards: 0 } },

  // ---- COMPUTER OPPONENTS -----------------------------------------------
  // A computer keeps digging while the odds beat the risk: with G gems and B booms left in the draw pile and g gems at
  // risk this turn, it draws again if G/(G+B) > g'/(g'+1), where g' = g / risk. A higher 'risk' number = bolder.
  styles: [
    { id: 'careful', name: 'Careful', risk: 0.75, blurb: 'Saves early' },
    { id: 'steady',  name: 'Steady',  risk: 1,    blurb: 'Plays the odds' },
    { id: 'daring',  name: 'Daring',  risk: 1.3,  blurb: 'Digs for one more' },
  ],
  bots: {
    defaultStyle: 'steady',
    // In a two-player race: bolder when the opponent is within 'near' gems of the target, calmer when it is 'far' or more away.
    race: { near: 4, nearRisk: 1.35, far: 12, farRisk: 0.85 },
  },

  // ---- SEATS & PACE -----------------------------------------------------
  // Each person keeps their colour for the whole evening.
  seatColours: ['#3df2d0', '#ff5cc4', '#ffc24a', '#5eaaff', '#b79bff', '#b7f24a'],
  defaultNames: ['You', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],
  setup: { defaultSeats: [{ kind: 'human' }, { kind: 'computer', style: 'steady' }], maxName: 12 },

  // Milliseconds. Only animations and a computer's moves use these; nothing else moves on its own.
  pace: {
    botStart: 350,        // a computer starts its turn this long after the turn reaches it
    botDraw: 480,         // between a computer's draws
    botSave: 450,         // from its last draw to saving
    afterSave: 450,       // after a person saves, before a computer next to them starts
    botTension: 2.5,      // a computer slows down as it nears the moment it stops or goes boom: each draw waits up to this many times longer (1 + this) ...
    botTensionBy: 3,      // ... by (cards at risk x the chance the next card is a boom x this), at most 1
    boomAutoMs: 1100,     // after a boom shows (yours or a computer's), the table clears itself this long afterwards: nobody has to tap
    boomGuardMs: 450,     // taps this soon after a boom are ignored, so a fast digger does not skip the boom by accident
    overDelay: 1100,      // from the last save to the game-over screen
    countStep: 85,        // between gems landing in a pile (the score counts up with them)
  },

  // ---- TEXT -------------------------------------------------------------
  texts: {
    hintDig: 'Tap the pile to dig.',
    hintMore: 'Dig again, or tap Bank to save.',
    judgments: [
      'Who starts: the seat order is shuffled at random when a game begins (the rulebook says "randomly determine a turn order"). A rematch uses the rulebook’s order instead: fewest gems first, then second fewest, and so on; in a two-player game the loser goes first (after a tie, the one who went second).',
      'Refresh when only booms remain: the rulebook lets you refresh when you notice every card left is a boom. Here it happens by itself at that moment, because declining is never better. The gems you have at risk stay on the table and are not shuffled in; it only happens if the shuffle brings at least one gem back.',
      'Every refresh shuffles all cards nobody has saved (the boom pile, lost gems, the draw pile) but never the cards on the table in the current turn.',
      'When the 6th (final) boom is drawn it stays on the table until you tap; the refresh happens as the turn passes.',
      'A boom stays on the table until you tap, so everyone sees it. Taps in the first moment after a boom are ignored so a quick digger cannot skip it by accident.',
      'The game end is checked after every save: in a two-player game when someone has saved 20 gems (or all 38 are saved at 19–19, a tie); with 3–6 players when all 38 gems are saved.',
      'Ties: a tie for the most gems with 3–6 players is a shared win. In a two-player game 19–19 is a tie.',
      'You may draw as many cards in a turn as you like; there is no limit. Saving with nothing drawn is not possible.',
      'Computers see only what players at a table can: how many cards are in the draw pile, how many booms are out, their own gems at risk and everyone’s saved gems. Careful saves earlier, Daring digs longer, Steady plays the odds; in a two-player race they take more risk when the other side is close to 20 and less when it is far away.',
      'Not included: the drinking variant, and the Booby Prizes expansion (the rulebook does not list what its 16 cards do).',
    ],
  },

  // ---- SOUND ------------------------------------------------------------
  // Every sound is built from a few synthesised voices (no audio files, so the game stays one file and works offline).
  // A voice: w = wave ('sine' | 'triangle' | 'square' | 'sawtooth' | 'noise'), f = pitch in Hz (or [from, to] for a glide),
  // at = start (s), d = length (s), g = loudness (0-1), lp / hp = low-/high-pass filter (Hz), a = attack (s, default 0.006).
  // 'rate' on a play call multiplies pitch: 'clink' climbs through run.scale (semitones) with each gem of a run.
  sound: {
    master: 0.5,              // overall level (the device volume still rules)
    maxVoices: 28,            // never more than this many voices sounding at once
    minGapMs: 40,             // the same sound is not retriggered faster than this
    run: { scale: [0, 2, 4, 7, 9, 12, 14, 16] },     // pentatonic steps, in semitones, for a run of gems (the top step repeats)
    sounds: {
      draw:   [{ w: 'noise', f: 0, at: 0, d: 0.06, g: 0.16, hp: 1500, lp: 6000 }, { w: 'triangle', f: [260, 150], at: 0, d: 0.09, g: 0.16 }],
      glint:  [{ w: 'sine', f: 523, at: 0, d: 0.3, g: 0.15 }, { w: 'sine', f: 785, at: 0.025, d: 0.24, g: 0.07 }, { w: 'triangle', f: 262, at: 0, d: 0.12, g: 0.05 }],
      clink:  [{ w: 'sine', f: 659, at: 0, d: 0.22, g: 0.1 }, { w: 'sine', f: 988, at: 0.02, d: 0.18, g: 0.05 }],
      save:   [{ w: 'noise', f: 0, at: 0, d: 0.16, g: 0.05, hp: 6500 }, { w: 'triangle', f: 784, at: 0, d: 0.3, g: 0.14 }, { w: 'triangle', f: 1047, at: 0.07, d: 0.34, g: 0.14 }, { w: 'sine', f: 1568, at: 0.14, d: 0.5, g: 0.1 }, { w: 'sine', f: 2093, at: 0.2, d: 0.5, g: 0.05 }],
      boom:   [{ w: 'noise', f: 0, at: 0, d: 0.12, g: 0.14, hp: 2500 }, { w: 'noise', f: 0, at: 0, d: 0.9, g: 0.26, lp: 1400 }, { w: 'sine', f: [170, 45], at: 0, d: 0.7, g: 0.26 }, { w: 'sawtooth', f: [220, 60], at: 0, d: 0.35, g: 0.08, lp: 700 }],
      rumble: [{ w: 'noise', f: 0, at: 0.05, d: 1.3, g: 0.2, lp: 220, a: 0.15 }, { w: 'triangle', f: [62, 40], at: 0.05, d: 1.2, g: 0.2, a: 0.1 }],
      refresh: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ w: 'noise', f: 0, at: i * 0.045, d: 0.05, g: 0.09, hp: 2200, lp: 6500 })).concat([{ w: 'triangle', f: [200, 420], at: 0, d: 0.42, g: 0.06 }]),
      win:    [{ w: 'triangle', f: 523, at: 0, d: 0.3, g: 0.2 }, { w: 'triangle', f: 659, at: 0.13, d: 0.3, g: 0.2 }, { w: 'triangle', f: 784, at: 0.26, d: 0.3, g: 0.2 }, { w: 'triangle', f: 1047, at: 0.4, d: 0.9, g: 0.2 }, { w: 'sine', f: 1319, at: 0.4, d: 0.9, g: 0.1 }, { w: 'sine', f: 1568, at: 0.4, d: 0.9, g: 0.08 }, { w: 'sine', f: 2093, at: 0.55, d: 0.7, g: 0.05 }],
      tie:    [{ w: 'triangle', f: 392, at: 0, d: 0.3, g: 0.16 }, { w: 'triangle', f: 392, at: 0.2, d: 0.3, g: 0.16 }, { w: 'triangle', f: 523, at: 0.4, d: 0.7, g: 0.18 }],
      lose:   [{ w: 'triangle', f: 392, at: 0, d: 0.34, g: 0.15 }, { w: 'triangle', f: 330, at: 0.22, d: 0.34, g: 0.15 }, { w: 'triangle', f: 262, at: 0.44, d: 0.7, g: 0.15 }],
      tick:   [{ w: 'sine', f: 880, at: 0, d: 0.04, g: 0.1 }],
    },
  },
};
