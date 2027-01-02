/* ==== games/fossil-frenzy/data.js ==== */
/* Torn Treasure: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
const GAME_DATA = {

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

  // ---- FOSSILS (31, for Pass & Play: the same as the fourth level) ---------------------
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
  // `level` is which of the library's five it is (engine/modules/rivals.js: their names stand there and nowhere else); `id` is this opponent's own, in people's progress. Names and lines: characters.js.
  // Each level's opponent is an `ai` profile (abilities scored 0-10; see THE OPPONENTS' BRAINS below). To make a level easier or
  // harder, change its numbers: memory first, then the skills. The first is for somebody's very first game: they should win it. The second is what the first was until then (Patrick, December 31, 2026). No level remembers less or judges worse than the one before it (until December 31, 2026 levels 2 to 4 were one and the same opponent).
  campaign: {
    // Each level has its own board (`shape`, see `shapes` above) and its own fossils (value x copies; a `gem` is matched as a set of three and is worth its value).
    // The number of fossils must equal the number of spaces. Level 2 is the first with gems: the first gem a player sees is explained by a reminder (`coach.gem`), not by a note at the start of the level.
    levels: [
      { id: 'beginner',    level: 'casual',  shape: 'donut',    tokens: [{ value: 2, count: 4 }, { value: 3, count: 4 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 9, count: 2 }],
        ai: { memory: 1.5, wander: .6, selfAwareness: 0, valueSense: 0, leadSense: 0, endSense: 0, setsSense: 0, gemSense: 0 } },
      { id: 'novice',      level: 'capable', shape: 'triangle', tokens: [{ value: 2, count: 4 }, { value: 3, count: 4 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 9, count: 2 }, { value: 10, count: 3, gem: true }],
        ai: { memory: 5.2, selfAwareness: 0, valueSense: 0, leadSense: 0, endSense: 0, setsSense: 0, gemSense: 0 } },
      { id: 'normal',      level: 'skilled', shape: 'sun',      tokens: [{ value: 2, count: 6 }, { value: 3, count: 4 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 9, count: 2 }, { value: 10, count: 2 }, { value: 11, count: 3, gem: true }],
        ai: { memory: 7.8, selfAwareness: 4, valueSense: 4, leadSense: 4, endSense: 4, setsSense: 4, gemSense: 4 } },
      { id: 'challenging', level: 'expert',  shape: 'flower',   tokens: [{ value: 2, count: 6 }, { value: 3, count: 6 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 7, count: 4 }, { value: 9, count: 2 }, { value: 10, count: 2 }, { value: 12, count: 3, gem: true }],
        ai: { memory: 9.1, selfAwareness: 6, valueSense: 6, leadSense: 6, endSense: 6, setsSense: 6, gemSense: 6 } },
      { id: 'master',      level: 'master',  shape: 'giant',    tokens: [{ value: 2, count: 8 }, { value: 3, count: 8 }, { value: 5, count: 4 }, { value: 6, count: 4 }, { value: 7, count: 4 }, { value: 9, count: 2 }, { value: 10, count: 2 }, { value: 11, count: 2 }, { value: 15, count: 3, gem: true }],
        ai: { memory: 9.2, selfAwareness: 9, valueSense: 10, leadSense: 10, endSense: 10, setsSense: 10, gemSense: 10 } },
    ],
  },

  // Somebody's very first game, for `node tools/balance.js fossil-frenzy --climb`: a short memory and no judgment.
  beginner: { memory: 2, selfAwareness: 0, valueSense: 0, leadSense: 0, endSense: 0, setsSense: 0, gemSense: 0 },

  // An opponent looks happy, smug or worried by how far ahead it is: two fifths of this many points is smug (engine/modules/rivals.js).
  talk: { goal: 30 },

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
  // A campaign level is just a profile of skill levels: to make a level easier or harder, change its numbers. `wander` (0 to 1, none if left out) is no skill: how often it taps any tile,
  // whatever it remembers. Without it even memory 0 is no pushover, since what was seen this very round is hardly ever forgotten.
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
    // How the smart opponent weighs things, and what the 0-10 scores mean in numbers. Calibration numbers (see games/fossil-frenzy/history/AI.md), shared by every level.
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
};

;
/* ==== games/fossil-frenzy/characters.js ==== */
/* =====================================================================
   Torn Treasure's five campaign opponents as characters (Patrick, Dec 24: "Levels should be personified as a person (or
   animal, creature, being) with a name and personality. Whenever someone scores, they react."). Which of the library's five
   levels each one is, and the board: data.js; the character is who you play against there. says: what they say (engine/modules/rivals.js):
   score when they dig a map themselves, yours when you dig one, both as they were from the start; win, beaten and open, drafts of January 1, 2027. It is a file of this game's own.
   ===================================================================== */
const TornTreasureCharacters = {
  beginner:    { name: 'Pip', what: 'a cheerful, forgetful sea-turtle hatchling', face: '🐢', colour: '#6fcf97', says: { score: 'I found one! I think?', yours: 'Ooh, shiny!', win: 'I won? I forgot we were counting!', beaten: 'You won! Wait, what were we playing?' } },
  novice:      { name: 'Captain Barnaby Gull', what: 'a seagull who thinks he is a pirate', face: '🐦', colour: '#f2c94c', says: { score: 'Har! Mine, all mine!', yours: 'Lucky dig, matey.', win: 'The beach is mine, matey!', beaten: 'Blast! I want a rematch, matey.' } },
  normal:      { name: 'Rosa', what: 'a friendly, competitive beachcomber with a metal detector', face: '🧭', colour: '#f2994a', says: { score: 'Beep beep beep!', yours: 'Nice one. My turn now.', win: 'Good game! The detector never lies.', beaten: 'Well dug! I owe you an ice cream.' } },
  challenging: { name: 'Professor Odessa Finch', what: 'a precise collector of maps', face: '🧐', colour: '#56ccf2', says: { score: 'Exactly where I expected.', yours: 'Hm. A tolerable guess.', win: 'Precisely as I predicted.', beaten: 'Remarkable. I shall have to take notes.' } },
  master:      { name: 'the Sand Sphinx', what: 'ancient, and remembers everything', face: '🦁', colour: '#bb6bd9', says: { score: 'I have known that tile for a thousand years.', yours: 'You remember well, little digger.', win: 'The sand remembers. So do I.', beaten: 'In a thousand years, nobody has done that.' } },
};

;
/* ==== games/fossil-frenzy/bots.js ==== */
/* Torn Treasure: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
/* =====================================================================
   BOTS — a configurable opponent, from "plays at random" up to the perfect player.

   What a bot may know: the public view of the game (Engine.publicView), the public events (every flip, every match,
   every set popped) and its OWN peeks.  Never a hidden fossil value.

   Every skill is scored 0 (none) to 10 (perfect); the perfect bot scores 10 on all of them (see GAME_DATA.ai.skills):
     memory         every fact it learns fades — each turn that passes, the chance it still recalls a fact exactly is its retention
                    (a skill of 10 never forgets). Acting on a fact, it gets the spot right with probability retention^age, otherwise
                    it taps a nearby or random other spot
     selfAwareness  how well it knows its own memory is fading (low = overconfident: it goes for matches it cannot reliably make)
     valueSense     understands that high sets are worth more than low ones (0 = every set looks the same)
     leadSense      plays for the win (protect a lead / chase a deficit) rather than for raw points
     endSense       knows how close the game is to ending (when to bank); a very low score banks by rule of thumb instead
     setsSense      keeps track of which sets are still on the board
     gemSense       understands that going for the third gem gives two gems' positions away (low = it always goes for the third)
   ===================================================================== */
const Bots = (() => {
  const AI = () => GAME_DATA.ai;

  // ---------- small math ----------
  const erf = x => {
    const s = x < 0 ? -1 : 1; x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
  };
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));                       // normal CDF
  const softplus = x => (x > 20 ? x : Math.log1p(Math.exp(x)));
  const keyOf = (value, gem) => (gem ? 'g' : 'n') + value;

  const DEFAULTS = { style: 'smart', memory: 10, selfAwareness: 10, valueSense: 10, leadSense: 10, endSense: 10, setsSense: 10, gemSense: 10, wander: 0 };
  function profileOf(spec) {
    if (typeof spec === 'string') { if (!AI().profiles[spec]) throw new Error('unknown bot profile ' + spec); return { ...DEFAULTS, ...AI().profiles[spec] }; }
    const base = spec && spec.profile ? AI().profiles[spec.profile] : null;
    return { ...DEFAULTS, ...(base || {}), ...(spec || {}) };
  }

  function create(opts) {
    const P = profileOf(opts.profile !== undefined ? opts.profile : opts.spec);
    const T = { ...AI().tuning, ...(P.tuning || {}) };
    const bot = { seat: opts.seat, profile: P, rng: opts.rng || Math.random, facts: new Map(), gone: {}, turnIx: 0, slips: 0, lost: new Set() };
    const rnd = () => bot.rng();
    const pick = arr => arr[Math.floor(rnd() * arr.length)];

    // ---------- the fossil kinds and scoring (they arrive with the public view, so a bot works with any data block) ----------
    let KINDS = [], TOTAL = 0, MEAN_VALUE = 0, SIZES = { pair: 2, gem: 3 }, seenKinds = null;
    function learnRules(v) {
      if (seenKinds === v.kinds) return;
      seenKinds = v.kinds;
      SIZES = { pair: v.setPair, gem: v.setGem };
      KINDS = v.kinds.map(t => ({ key: keyOf(t.value, t.gem), value: t.value, gem: !!t.gem, count: t.count, size: t.gem ? v.setGem : v.setPair }));
      TOTAL = KINDS.reduce((n, k) => n + k.count, 0);
      const setsTotal = KINDS.reduce((n, k) => n + k.count / k.size, 0);
      MEAN_VALUE = KINDS.reduce((n, k) => n + k.value * k.count / k.size, 0) / setsTotal;
      const sc = v.rules.scoring;
    }
    // abilities are scored 0-10 in the profile; the engine works with 0-1
    const sk = name => P[name] / 10;
    const retention = () => T.retentionAtZero + (1 - T.retentionAtZero) * sk('memory');          // memory skill -> chance a memory survives a turn
    const overconfidence = () => 1 - sk('selfAwareness');
    // a bot with almost no feel for the end of the game banks by rule of thumb (its habits come from GAME_DATA.ai.tuning.endHabits)
    const habit = () => T.endHabits.find(h => P.endSense <= h.upTo) || null;
    const ve = value => (1 - sk('valueSense')) * MEAN_VALUE + sk('valueSense') * value;                                     // the value this bot sees in a set

    // ---------- what it learns ----------
    bot.onEvent = ev => {
      switch (ev.type) {
        case 'turn': bot.turnIx++; bot.lost.forEach(t => bot.facts.delete(t)); bot.lost.clear(); break;
        case 'reveal': bot.facts.set(ev.tid, { value: ev.value, gem: ev.gem, pub: true, t: bot.turnIx }); break;          // a public flip: everyone saw it
        case 'peek': {
          if (ev.actor !== bot.seat) break;                                                                                // other players' peeks are private
          const old = bot.facts.get(ev.tid);
          bot.facts.set(ev.tid, { value: ev.value, gem: ev.gem, pub: !!(old && old.pub), t: bot.turnIx });
          break;
        }
        case 'match': {
          for (const t of ev.tids) bot.facts.delete(t);
          const k = keyOf(ev.value, ev.gem); bot.gone[k] = (bot.gone[k] || 0) + ev.tids.length;
          break;
        }
        default: break;
      }
    };

    // does it recall a fact exactly right now?  (memory^age)
    const fadedAge = age => (age <= T.freshTurns ? age * T.freshFade : T.freshTurns * T.freshFade + (age - T.freshTurns));          // (a fresh memory fades slowly at first, then at the normal speed)
    const trueRecall = f => (retention() >= 1 ? 1 : Math.max(T.recallFloor, Math.pow(retention(), fadedAge(bot.turnIx - f.t))));      // (a small floor, so a forgetful bot can never be stuck for good)
    const recalls = f => retention() >= 1 || rnd() < trueRecall(f);
    // how reliable the bot THINKS a memory is: the truth, or — if it is overconfident — closer to certain
    const believedRecall = f => { const p = trueRecall(f); return p + overconfidence() * (1 - p); };

    // ---------- the picture of the game from where it sits ----------
    function look(v) {
      learnRules(v);
      const L = v.tokensLeft, n = v.n, me = v.players[v.me];
      const known = [];
      for (const [tid, f] of bot.facts) {
        if (v.tokens[tid].matched) { bot.facts.delete(tid); continue; }
        known.push({ tid, key: keyOf(f.value, f.gem), value: f.value, gem: f.gem, pub: f.pub, t: f.t, pr: believedRecall(f) });
      }
      const byKey = {};
      for (const k of known) (byKey[k.key] = byKey[k.key] || []).push(k);
      // what is still on the board, by kind (if it tracks the sets; else a proportional guess)
      const R = {};
      for (const k of KINDS) R[k.key] = sk('setsSense') >= 0.5 ? Math.max(0, k.count - (bot.gone[k.key] || 0)) : k.count * L / TOTAL;
      const unknownN = Math.max(0, L - known.length);
      const c = {};
      let cs = 0;
      for (const k of KINDS) { c[k.key] = Math.max(0, R[k.key] - (byKey[k.key] ? byKey[k.key].length : 0)); cs += c[k.key]; }
      if (cs > 0) for (const k in c) c[k] *= unknownN / cs;
      const sets = [];                                       // the sets still to be made, by value
      for (const k of KINDS) { const m = sk('setsSense') >= 0.5 ? Math.floor(R[k.key] / k.size + 1e-9) : Math.round(R[k.key] / k.size); for (let i = 0; i < m; i++) sets.push(k.value); }
      // sure sets: kinds I know enough tiles of to complete right now
      const sure = [];                                       // {key, value, gem, tiles:[known], pub}
      for (const k of KINDS) {
        const have = byKey[k.key] || [];
        for (let i = 0; i + k.size <= have.length; i += k.size) {
          const tiles = have.slice().sort((a, b) => (b.pub ? 1 : 0) - (a.pub ? 1 : 0)).slice(i, i + k.size);   // use up public knowledge first
          sure.push({ key: k.key, value: k.value, gem: k.gem, tiles, pub: tiles.every(t => t.pub), pr: tiles.reduce((a, t) => a * t.pr, 1) });
        }
      }
      const singles = [];                                    // private knowledge that is not yet a sure set
      for (const k of KINDS) {
        const have = (byKey[k.key] || []);
        const left = have.length % k.size;
        if (!left) continue;
        const rest = have.slice().sort((a, b) => (b.pub ? 1 : 0) - (a.pub ? 1 : 0)).slice(have.length - left);
        for (const t of rest) if (!t.pub) singles.push({ x: k.value, c: c[k.key], key: k.key });
      }
      // how long is left (my turns, this one included)
      const Sn = sets.length;
      const Eall = Math.max(Sn * T.minTurnsPerSet, T.turnsPerSet * Sn - T.knownRelief * sure.length);
      const Eme = Eall / n;
      // it only notices the end approaching once it is within `endSense` x horizonTurns of it; before that it assumes there is plenty of time
      const E = Eme <= sk('endSense') * T.horizonTurns ? Eme : Math.max(Eme, T.blindTurns);
      return { v, L, n, me, known, byKey, c, unknownN, sets, sure, singles, E, C: Math.max(0, E - 1),
               publicKnown: known.filter(k => k.pub), privateKnown: known.filter(k => !k.pub) };
    }

    // ---------- equity: how good is a position for me, in points ----------
    function worthOf(items, C) {                            // items: [{v, need}] — work to do (turns needed each); the time left limits how much gets done
      const arr = items.slice().sort((a, b) => ve(b.v) / b.need - ve(a.v) / a.need);
      let cum = 0, w = 0;
      for (const it of arr) { w += ve(it.v) * Phi((C - cum - it.need + 0.5) / T.sE); cum += it.need; }
      return { worth: w, need: cum };
    }
    function eqMine(s, U) {                                  // s: {pts, held:[v], priv:[v], singles:[{x,c}], C}
      const items = s.held.map(v => ({ v, need: 1 })).concat(s.priv.map(v => ({ v, need: 2 })));
      const { worth, need } = worthOf(items, s.C);
      const free = Math.max(0, s.C - need);
      const g = Phi((s.C - need - 2) / T.sE);
      let pot = 0;
      for (const sg of s.singles) pot += g * Math.min(T.maxHit, T.hitRate * free * sg.c / Math.max(1, U)) * ve(sg.x);
      return s.pts + worth + T.spareValue * softplus(s.C - need) + pot;
    }
    // how uncertain the final margin still is: mostly the sets still to be won
    const sigmaOf = sets => Math.sqrt(T.sigmaBase + sets.reduce((a, v) => a + ve(v) * ve(v), 0));

    // ---------- choosing what to do with the turn ----------
    function oppBest(X) {
      let best = null;
      for (const p of X.v.players) {
        if (p.idx === X.v.me) continue;
        const e = p.points + worthOf(p.sets.map(s => ({ v: s.value, need: 1 })), X.C).worth + T.spareValue * softplus(X.C - p.sets.length);
        if (!best || e > best.e) best = { e, pts: p.points };
      }
      return best || { e: 0, pts: 0 };
    }
    const denial = (X, value) => Phi((ve(value) - T.spareValue) / T.denialSpread) * T.replyShare * ve(value);   // what they take if I leave a public set

    function baseState(X) {
      return { pts: X.me.points, held: X.me.sets.map(s => s.value), priv: X.sure.filter(s => !s.pub).map(s => s.value), singles: X.singles.slice(), C: X.C };
    }
    function utility(X, st, setsAfter, pubLeft, oppE, sigRef) {
      let D = eqMine(st, X.unknownN) - oppE;
      if (pubLeft.length) D -= denial(X, Math.max(...pubLeft));
      if (sk('leadSense') <= 0) return D;
      const wp = Phi(D / sigmaOf(setsAfter));
      // ahead: finishing the game sooner protects the lead; behind: keeping fossils on the board buys time to catch up
      const removed = X.sets.length - setsAfter.length;
      const hurry = T.endBias * sk('endSense') * Math.tanh(D / T.endScale) * removed;
      return (1 - sk('leadSense')) * D + sk('leadSense') * (sigRef * T.wpScale * (wp - 0.5) + hurry);
    }
    const without = (arr, val) => { const a = arr.slice(), i = a.indexOf(val); if (i >= 0) a.splice(i, 1); return a; };

    // The turn's candidates: bank, take a sure set, explore (peek something new), gamble on a gem set.
    function plans(X) {
      const out = [];
      const oppE = oppBest(X).e, sigRef = sigmaOf(X.sets);
      const pubPairs = X.sure.filter(s => s.pub).map(s => s.value);
      const base = baseState(X);
      const U = (st, setsAfter, pubLeft) => utility(X, st, setsAfter, pubLeft, oppE, sigRef);
      // The default moves — bank what you hold, take a set you can make — are worth a nudge early in the game, fading as the game goes on
      // (later the score and the time left matter more); a low set earns less of it.
      const phase = Math.pow(X.L / TOTAL, T.defaultDecay);
      const nudge = value => T.defaultBias * phase * Math.min(1, ve(value) / T.defaultRef);
      // bank
      if (X.v.status && X.v.status.canBank && X.me.sets.length) {
        let bi = 0; X.me.sets.forEach((s, i) => { if (s.value > X.me.sets[bi].value) bi = i; });
        const val = X.me.sets[bi].value;
        out.push({ kind: 'bank', set: bi, u: U({ ...base, pts: base.pts + val, held: without(base.held, val) }, X.sets, pubPairs) + nudge(val) });
      }
      // take a sure set (it only works if it recalls where the fossils are)
      const matchPlans = [];
      for (const s of X.sure) {
        const st = { ...base, held: base.held.concat([s.value]), priv: s.pub ? base.priv : without(base.priv, s.value) };
        const plan = { kind: 'match', sure: s, u: U(st, without(X.sets, s.value), s.pub ? without(pubPairs, s.value) : pubPairs) + nudge(s.value) };
        matchPlans.push(plan); out.push(plan);
      }
      // explore: peek a tile I know nothing about, then flip another I know nothing about (two new fossils learned at once)
      if (X.unknownN > 0) {
        let eu = 0;
        const Un = X.unknownN;
        const knownN = k => (X.byKey[k.key] || []).length;
        for (const k of KINDS) {
          const ck = X.c[k.key]; if (ck <= 0) continue;
          const pi = ck / Un;
          if (knownN(k) >= k.size - 1) {                                                    // my peek completes a set with what I already know: flip the partner
            const singlesAfter = base.singles.slice(), si = singlesAfter.findIndex(z => z.key === k.key);
            if (si >= 0) singlesAfter.splice(si, 1);
            const hit = U({ ...base, held: base.held.concat([k.value]), singles: singlesAfter }, without(X.sets, k.value), pubPairs);
            // ...if it recalls where the partner is (otherwise it taps the wrong spot and just learns what it peeked)
            const partner = (X.byKey[k.key] || []).slice().sort((a, b) => b.pr - a.pr).slice(0, k.size - 1).reduce((a, t) => a * t.pr, 1);
            const miss = partner < 1 ? U({ ...base, singles: base.singles.concat([{ x: k.value, c: Math.max(0, ck - 1), key: k.key }]) }, X.sets, pubPairs) : 0;
            eu += pi * (partner * hit + (1 - partner) * miss);
            continue;
          }
          // otherwise I learn it privately, and flip some other unknown fossil publicly
          const learned = base.singles.concat([{ x: k.value, c: Math.max(0, ck - 1), key: k.key }]);
          if (Un < 2) { eu += pi * U({ ...base, singles: learned }, X.sets, pubPairs); continue; }
          for (const k2 of KINDS) {
            const c2 = X.c[k2.key] - (k2.key === k.key ? 1 : 0);
            if (c2 <= 0) continue;
            const pj = c2 / (Un - 1);
            let st = { ...base, singles: learned }, setsAfter = X.sets, pubLeft = pubPairs;
            if (k2.key === k.key && k.size === 2) {                                         // the flip matches my peek
              st = { ...base, held: base.held.concat([k.value]) }; setsAfter = without(X.sets, k.value);
            } else if (knownN(k2) >= k2.size - 1 && k2.key !== k.key) {                      // the flip completes a set I knew about: it becomes public, and the next player can take it
              pubLeft = pubPairs.concat([k2.value]);
            }
            eu += pi * pj * (U(st, setsAfter, pubLeft));
          }
        }
        out.push({ kind: 'explore', u: eu });
      }
      // a set it believes it can make is only as good as its recall of it: otherwise the turn is mostly wasted (about what exploring would give)
      const idle = U(base, X.sets, pubPairs), ex = out.find(p => p.kind === 'explore');
      const failU = ex ? idle + T.slipShare * (ex.u - idle) : idle;            // a slip taps a random spot: some of the value of exploring, not all
      for (const p of matchPlans) if (p.sure.pr < 1) p.u = p.sure.pr * p.u + (1 - p.sure.pr) * failU;
      // gem gamble: two gems known, the third is out there
      for (const k of KINDS) {
        if (!k.gem) continue;
        const have = X.byKey[k.key] || [];
        if (have.length === k.size - 1 && X.c[k.key] > 0 && X.unknownN > 0) {
          const p = X.c[k.key] / X.unknownN;
          const hit = U({ ...base, held: base.held.concat([k.value]) }, without(X.sets, k.value), pubPairs);
          const miss = U(base, X.sets, pubPairs) - T.gemLeak;
          // a bot with no feel for what going for the third gem gives away simply always goes for it
          out.push({ kind: 'gamble', tiles: have, u: p * hit + (1 - p) * miss + (sk('gemSense') < 0.5 ? T.gemEager : 0) });
        }
      }
      return out;
    }

    const unmatchedIds = v => v.tokens.filter(t => !t.matched).map(t => t.id);
    const unknownIds = (X, except = []) => X.v.tokens.filter(t => !t.matched && !bot.facts.has(t.id) && !except.includes(t.id)).map(t => t.id);
    // tap where I believe a fossil is — unless my memory slips, then another spot. A person who has lost track of a fossil taps
    // somewhere they do NOT already know holds something else, and (a slip is often a near miss: the fossil next to the one it meant).
    // Having tapped wrong, it knows it has lost that fossil: the belief is dropped, so it does not try the same thing again next turn.
    function aim(X, fact, except = []) {
      if (recalls(fact)) return fact.tid;
      bot.slips++;
      let others = X.v.tokens.filter(t => !t.matched && t.id !== fact.tid && !except.includes(t.id)).map(t => t.id);
      if (!others.length) return fact.tid;
      const notKnownElse = others.filter(id => { const f = bot.facts.get(id); return !f || f.value === fact.value; });   // not a spot it knows holds a different fossil
      if (notKnownElse.length) others = notKnownElse;
      bot.lost.add(fact.tid);                                  // (dropped when the turn ends, so deciding stays free of side effects)
      const here = X.v.cells[X.v.tokens[fact.tid].cell];
      const near = others.filter(id => { const c = X.v.cells[X.v.tokens[id].cell], dq = c.q - here.q, dr = c.r - here.r; return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr)) === 1; });
      return near.length && rnd() < T.nearMiss ? pick(near) : pick(others);
    }

    function chooseAction(v) {
      const X = look(v);
      const me = X.me;
      const hb = habit();
      if (v.status.canBank && me.sets.length && hb && ((hb.bankAt > 0 && me.sets.length >= hb.bankAt) || (hb.endgameTiles > 0 && v.tokensLeft <= hb.endgameTiles))) { let bi = 0; me.sets.forEach((s, i) => { if (s.value > me.sets[bi].value) bi = i; }); return { type: 'bank', set: bi }; }
      const ps = plans(X);
      let best = null;
      for (const p of ps) if (!best || p.u > best.u + 1e-9 || (Math.abs(p.u - best.u) <= 1e-9 && rnd() < 0.5)) best = p;
      if (best) {
        if (best.kind === 'bank') return { type: 'bank', set: best.set };
        if (best.kind === 'match') { const first = best.sure.tiles[0]; return { type: 'peek', tid: aim(X, first) }; }
        if (best.kind === 'gamble') return { type: 'peek', tid: aim(X, best.tiles[0]) };
        const unk = unknownIds(X);
        if (unk.length) return { type: 'peek', tid: pick(unk) };
      }
      const any = unmatchedIds(v);                            // nothing better: look at something
      return any.length ? { type: 'peek', tid: pick(any) } : { type: 'endTurn' };
    }

    function chooseFlip(v) {
      const X = look(v), T0 = v.peeked;
      const k = keyOf(T0.value, T0.gem);
      const twins = (X.byKey[k] || []).filter(t => t.tid !== T0.tid);
      if (twins.length) {
        const wantTwins = T0.gem ? SIZES.gem - 1 : SIZES.pair - 1;
        // is it worth taking?  (a low set may be worth leaving, depending on the game)
        if (twins.length >= wantTwins && takeIt(X, T0)) return { type: 'flipOther', tid: aim(X, twins[0], [T0.tid]) };
        if (T0.gem && twins.length >= 1 && (sk('gemSense') < 0.5 || gambleIt(X, T0, twins))) return { type: 'flipOther', tid: aim(X, twins[0], [T0.tid]) };
      }
      // no set to take: flip something I have not seen (a second new fossil learned, and a chance it matches my peek)
      const unk = unknownIds(X, [T0.tid]);
      const pool = unk.length ? unk : unmatchedIds(v).filter(t => t !== T0.tid);
      return { type: 'flipOther', tid: pick(pool) };
    }

    // Is taking this sure set better than leaving it?
    function takeIt(X, T0) {
      if (X.unknownN === 0) return true;                       // nothing left to explore: the game can only go on by taking sets
      const oppE = oppBest(X).e, sigRef = sigmaOf(X.sets), base = baseState(X);
      const take = utility(X, { ...base, held: base.held.concat([T0.value]) }, without(X.sets, T0.value), [], oppE, sigRef);
      const leave = utility(X, { ...base, priv: base.priv.concat([T0.value]) }, X.sets, [], oppE, sigRef);
      return take >= leave - 1e-9;
    }
    function gambleIt(X, T0, twins) {
      const kind = KINDS.find(z => z.key === keyOf(T0.value, T0.gem));
      const c = X.c[kind.key];
      if (!(c > 0) || X.unknownN <= 0) return false;
      const p = c / X.unknownN;
      const oppE = oppBest(X).e, sigRef = sigmaOf(X.sets), base = baseState(X);
      const hit = utility(X, { ...base, held: base.held.concat([T0.value]) }, without(X.sets, T0.value), [], oppE, sigRef);
      const miss = utility(X, base, X.sets, [], oppE, sigRef) - T.gemLeak;
      const skip = utility(X, base, X.sets, [], oppE, sigRef);
      return p * hit + (1 - p) * miss > skip;
    }

    const revealedOf = (v, tid) => v.revealed.find(r => r.tid === tid);
    function afterFlip(v) {
      const T0 = v.peeked, F = revealedOf(v, v.F);
      if (!T0.gem && !F.gem && T0.value === F.value) return { type: 'flipOwn' };
      if (T0.gem && F.gem) {
        const X = look(v);
        const third = (X.byKey[keyOf(T0.value, true)] || []).filter(t => t.tid !== T0.tid && t.tid !== v.F);
        if (third.length) return { type: 'flipOwn' };
        if (sk('gemSense') < 0.5) return { type: 'flipOwn' };                           // found two gems: it goes for the third, whatever that gives away
        if (gambleIt(X, T0, third)) return { type: 'flipOwn' };
        if (v.tokensLeft <= SIZES.gem) return { type: 'flipOwn' };
      }
      return { type: 'endTurn' };
    }

    function chooseThird(v) {
      const X = look(v), T0 = v.peeked;
      const seen = new Set(v.revealed.map(r => r.tid)); seen.add(T0.tid);
      const third = (X.byKey[keyOf(T0.value, true)] || []).filter(t => !seen.has(t.tid));
      if (third.length) return { type: 'flipSecond', tid: aim(X, third[0], [...seen]) };
      const pool = v.tokens.filter(t => !t.matched && !seen.has(t.id) && !bot.facts.has(t.id)).map(t => t.id);
      const any = pool.length ? pool : v.tokens.filter(t => !t.matched && !seen.has(t.id)).map(t => t.id);
      return any.length ? { type: 'flipSecond', tid: pick(any) } : { type: 'endTurn' };
    }

    // ---------- the tutorial opponent: plays at random ----------
    function randomDecide(v) {
      const un = unmatchedIds(v);
      switch (v.phase) {
        case 'action': {
          const me = v.players[v.me];
          if (v.status.canBank && me.sets.length && rnd() < 0.35) return { type: 'bank', set: Math.floor(rnd() * me.sets.length) };
          return { type: 'peek', tid: pick(un) };
        }
        case 'peeked': return { type: 'flipOther', tid: pick(un.filter(t => t !== v.peeked.tid)) };
        case 'flipped': {
          const T0 = v.peeked, F = revealedOf(v, v.F);
          if (!T0.gem && !F.gem && T0.value === F.value) return { type: 'flipOwn' };
          if (T0.gem && F.gem && rnd() < 0.5) return { type: 'flipOwn' };
          return { type: 'endTurn' };
        }
        case 'gemThird': {
          const seen = new Set(v.revealed.map(r => r.tid)); seen.add(v.peeked.tid);
          const pool = un.filter(t => !seen.has(t));
          return pool.length ? { type: 'flipSecond', tid: pick(pool) } : { type: 'endTurn' };
        }
        default: return { type: 'endTurn' };
      }
    }

    // For tests and the design notes: what the bot is weighing at an action-phase view, best first.
    bot.weigh = v => { const X = look(v); return { E: X.E, sets: X.sets, sure: X.sure.length, known: X.known.length, unknown: X.unknownN, plans: plans(X).map(p => ({ kind: p.kind, u: +p.u.toFixed(3), value: p.sure ? p.sure.value : p.set !== undefined ? X.me.sets[p.set].value : undefined })).sort((a, b) => b.u - a.u) }; };

    bot.save = () => ({ v: 3, seat: bot.seat, profile: P, facts: [...bot.facts], gone: bot.gone, lost: [...bot.lost], turnIx: bot.turnIx, rngState: bot.rng.getState ? bot.rng.getState() : null });

    bot.decide = v => {
      if (P.style === 'random') return randomDecide(v);
      if (P.wander && (v.phase === 'action' ? !v.players[v.me].sets.length : v.phase === 'peeked') && rnd() < P.wander) return randomDecide(v);          // its mind wanders: it taps any tile, whatever it remembers (it never forgets to dig)
      switch (v.phase) {
        case 'action': return chooseAction(v);
        case 'peeked': return chooseFlip(v);
        case 'flipped': return afterFlip(v);
        case 'gemThird': return chooseThird(v);
        case 'resolved': return { type: 'endTurn' };
        default: return null;
      }
    };
    return bot;
  }

  // One bot per seat spec (a profile name, a profile object, or null for a human seat); subscribes them to the game.
  function attach(state, specs, seed) {
    const rng0 = Engine.mulberry32((seed || 1) * 7919 + 13);
    return specs.map((sp, seat) => {
      if (!sp) return null;
      const b = create({ seat, profile: sp, rng: Engine.mulberry32(Math.floor(rng0() * 4294967296)) });
      state.observers.push(b);
      return b;
    });
  }

  // Rebuild the bots from their saved form and subscribe them to a restored game (null = human seat).
  function restore(state, saved) {
    return saved.map(sv => {
      if (!sv) return null;
      if (sv.v !== 3) throw new Error('unknown bot save format');
      const b = create({ seat: sv.seat, profile: sv.profile, rng: Engine.mulberry32(1) });
      b.facts = new Map(sv.facts); b.gone = sv.gone || {}; b.lost = new Set(sv.lost || []); b.turnIx = sv.turnIx | 0;
      if (sv.rngState !== null) b.rng.setState(sv.rngState);
      state.observers.push(b);
      return b;
    });
  }

  function step(state, bot) {
    const a = bot.decide(Engine.publicView(state, bot.seat));
    if (a) Engine.apply(state, a);
    return a;
  }

  // Play a bot-only game to the end; false if the safety cap was hit.
  function playGame(state, bots, maxActions = 200000) {
    for (let n = 0; !state.over; n++) {
      if (n > maxActions) return false;
      step(state, bots[state.current]);
    }
    return true;
  }

  return { create, attach, restore, step, playGame, profileOf };
})();

;
/* ==== games/fossil-frenzy/pieces.js ==== */
/* =====================================================================
   Torn Treasure: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8).
   Made from the game's own data, so the pieces always match the rules. Nothing here changes play.
   The box holds enough map tiles for every level: for each number (and each gem map) as many as the level that uses
   the most of them. Each level (and Pass & Play) sets out only its own tiles: setupFor(level) says which.
   pieces.csv is the same list as a sheet (id, deck, count, name, back + value, gem, tier); a test fails if they ever differ.
   ===================================================================== */
const FossilFrenzyPieces = (() => {
  const D = GAME_DATA, C = TL.components;
  const LEVELS = D.campaign.levels;
  const kindId = t => (t.gem ? 'gem-map-' : 'map-') + t.value;
  const tierOf = t => (t.gem ? 'gem' : D.theme.tiers.find(x => t.value <= x.upTo).id);

  // every kind of tile any level uses, with the most copies any one level needs
  const most = new Map();
  for (const list of LEVELS.map(l => l.tokens).concat([D.tokens])) for (const t of list) {
    const k = kindId(t), had = most.get(k);
    if (!had || had.count < t.count) most.set(k, { value: t.value, gem: !!t.gem, count: t.count });
  }
  const kinds = [...most.entries()].sort((a, b) => (a[1].gem - b[1].gem) || (a[1].value - b[1].value));

  // ---- the sheet (CSV, the required columns first) ----
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'value', 'gem', 'tier']]
    .concat(kinds.map(([id, t]) => [id, 'maps', t.count, (t.gem ? 'Gem map ' : 'Map ') + t.value, 'sand', t.value, t.gem ? 'yes' : 'no', tierOf(t)])));
  // A map tile is a hexagon, point up, 40 mm from point to point (34.6 mm across the flats).
  const R = 20, W = 34.6, SIZE = [W, 2 * R];
  const components = C.fromRows(TL.csv.components(csv, { name: 'fossil-frenzy/pieces.csv', columns: { value: 'int', gem: 'yesno', tier: 'text' } }), {
    kind: 'tile', size: SIZE, face: 'map',
    extra: r => ({ shape: 'hex', value: r.value, gem: r.gem, tier: r.tier }),
  }).concat([{ id: 'die', kind: 'die', sides: D.die.sides, count: 1, name: 'Die (who goes first)' }]);

  // ---- the drawings (the screen's own colours: sand face down, a treasure map face up, coloured by tier) ----
  const hex = (r = R) => Array.from({ length: 6 }, (_, k) => { const a = (60 * k - 30) * Math.PI / 180; return (r * Math.cos(a)).toFixed(2) + ',' + (r * Math.sin(a)).toFixed(2); }).join(' ');
  const TIER = {
    plain: { from: '#e9d7a8', to: '#cdb27a', edge: '#a58a58', ink: '#3b2410', det: '#5a3d1c' },
    aged: { from: '#f1dfb0', to: '#d5ba80', edge: '#a8895a', ink: '#12306b', det: '#1d3f86' },
    gold: { from: '#fae9b0', to: '#e3be64', edge: '#c8962a', ink: '#a3151b', det: '#8a1a14' },
    gem: { from: '#55435f', to: '#271f31', edge: '#8e7bb0', ink: '#f6e7b8', det: '#b9a4d8' },
  };
  const box = (c, inner) => C.svg(c, inner, `${-W / 2} ${-R} ${W} ${2 * R}`);
  const font = 'font-family="Arial, Helvetica, sans-serif" font-weight="900" text-anchor="middle"';
  const faces = {
    map: c => {
      const t = TIER[c.tier];
      let g = `<defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.from}"/><stop offset="1" stop-color="${t.to}"/></linearGradient></defs>` +
        `<polygon points="${hex(R - .6)}" fill="url(#p)" stroke="${t.edge}" stroke-width="1.2" stroke-linejoin="round"/>` +
        `<g opacity="${c.gem ? .8 : .42}" fill="none" stroke="${t.det}" stroke-linecap="round"><path stroke-width=".9" d="M-12,6 Q-6,1.5 0,5.5 T12,3"/><path stroke-width="1.2" stroke-dasharray=".1 2.2" d="M-11.5,-8 Q-2,-4 6.5,-8.8"/><path stroke="#b3261e" stroke-width="1.5" d="M5.5,9.5 L9.5,13.5 M9.5,9.5 L7,12"/></g>`;
      if (c.tier === 'gold') g += `<polygon points="${hex(R * .84)}" fill="none" stroke="#c8962a" stroke-width=".7"/><polygon points="${hex(R * .74)}" fill="none" stroke="#c8962a" stroke-width=".7" opacity=".5"/>`;
      if (c.gem) g += `<polygon points="-7,-5.5 -4.2,-10 4.2,-10 7,-5.5 0,5" fill="#4fd3cf" stroke="#e9fffb" stroke-width=".7" stroke-linejoin="round"/>` +
        `<text x="0" y="14" ${font} font-size="7" fill="${t.ink}">${c.value}</text>`;
      else g += `<text x="0" y="5" ${font} font-size="14" fill="${t.ink}" stroke="#f3e6c0" stroke-opacity=".75" stroke-width="1.2" paint-order="stroke">${c.value}</text>`;
      return box(c, g);
    },
    sand: c => box(c, `<defs><radialGradient id="s" cx="40%" cy="35%" r="80%"><stop offset="0" stop-color="#c49d64"/><stop offset="1" stop-color="#8a6738"/></radialGradient></defs>` +
      `<polygon points="${hex(R - .6)}" fill="url(#s)" stroke="#5e4527" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<g fill="none" stroke="#ffebb4" stroke-opacity=".3" stroke-width=".9" stroke-linecap="round"><path d="M-8,3.5 q3.2,-2.2 6.4,0 t6.4,0"/><path d="M-4,-7.5 q2.9,-1.9 5.8,0 t5.8,0"/></g>` +
      `<ellipse cx="7" cy="10.5" rx="1.8" ry="1.2" fill="#3a240e" fill-opacity=".55"/><circle cx="-9" cy="-2" r=".5" fill="#3a240e" fill-opacity=".5"/><circle cx="3" cy="-13" r=".6" fill="#3a240e" fill-opacity=".45"/>`),
  };

  // ---- the table ----
  // The dig site is the hex board itself: the tiles are laid face down in the level's shape, one on every space.
  const GAP = 1.5, STEP = R + GAP / Math.sqrt(3);
  const placeOf = cell => [Math.round(STEP * Math.sqrt(3) * (cell.q + cell.r / 2) * 10) / 10, Math.round(STEP * 1.5 * cell.r * 10) / 10];
  const setupFor = tokens => tokens.map(t => ({ component: kindId(t), zone: 'dig-site', count: t.count, faceDown: true })).concat([{ component: 'die', zone: 'die' }]);
  const layout = {
    table: [800, 600],
    zones: {
      'dig-site': { kind: 'grid', at: [0, 0], grid: { type: 'hex', cell: STEP } },   // every space of the level's board (placeOf a cell)
      die: { kind: 'area', at: [260, 0] },
      maps: { kind: 'area', owner: 'seat', at: [0, 70] },                            // the sets a player has matched and not yet dug up
      dug: { kind: 'pile', owner: 'seat', at: [110, 70] },                           // the sets a player has dug up (scored)
    },
    setup: setupFor(D.tokens),                                                       // Pass & Play's own fossils (the Challenging level's)
  };
  const setupFor_ = level => setupFor(level === undefined ? D.tokens : LEVELS[level].tokens);

  // Which physical tile a fossil in the game's state is: its kind, and its place among the fossils of that kind.
  function uidOf(s, tid) {
    const t = s.tokens[tid], k = kindId(t);
    return C.uid(k, s.tokens.filter(x => kindId(x) === k && x.id <= tid).length);
  }
  return { csv, components, faces, layout, placeOf, setupFor: setupFor_, uidOf };
})();

;
/* ==== games/fossil-frenzy/theme.js ==== */
/* Torn Treasure: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const TornTreasureTheme = String.raw`
.t-root { color: var(--text); background: var(--bg); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; }
.is-table > .t-screen { padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); } .view { position: absolute; inset: 0; } .defs { position: absolute; }
.h1, .h2, .n, .lv-name { font-weight: 700; }
.t-root { --bg: #1b130e; --panel: #271a12; --panel2: #32231a; --line: #4a3524; --bone: #f6e7b8; --ink: #2b1b10; --text: #f1e6d2; --dim: #a8957a; --accent: #f5a524; --good: #3ecf8e; }
.game { --set: 58px; height: 100%; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto 1fr; gap: 6px; padding: 8px 10px 10px; }
.bar { display: flex; gap: 8px; align-items: stretch; }
.chips { display: flex; gap: 6px; flex: 1; min-width: 0; }
.chip { flex: 1 1 0; min-width: 0; border-radius: 14px; padding: 6px 10px 7px; display: flex; flex-direction: column; gap: 0; position: relative; }
.chip.cur { box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 30%, transparent); }
.chip .nm { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 19px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.chip .dot { width: 12px; height: 12px; border-radius: 50%; background: var(--c); flex: none; }
.chip .pts { font-size: clamp(46px, 9.5vw, 76px); font-weight: 800; line-height: 1.02; letter-spacing: -1px; font-variant-numeric: tabular-nums; transform-origin: 0 60%; }
.chip.cur .pts { color: #fff; }
.chip .pts.bump { animation: bump .55s ease-out; }
@keyframes bump { 0% { transform: scale(1); } 35% { transform: scale(1.35); color: var(--accent); } 100% { transform: scale(1); } }
.chip .say { position: absolute; right: 8px; top: 6px; padding: 3px 10px; border-radius: 99px; background: var(--accent); color: #2b1b10; font-weight: 800; font-size: 14px; animation: bankin2 .35s ease-out; }
@keyframes bankin2 { 0% { transform: scale(.5); opacity: 0; } 100% { transform: none; opacity: 1; } }
.chip .sets { display: flex; flex-wrap: nowrap; align-items: center; height: calc(var(--set) + 6px); margin-top: 6px; }
.sets > * + * { margin-left: min(8px, calc((100% - var(--n) * var(--set)) / (var(--n) - 1))); }
.chips.n3, .chips.n4 { --set: 46px; }
.chips.n4 .nm { font-size: 15px; gap: 4px; }
.setbtn { position: relative; width: var(--set); height: var(--set); padding: 0; flex: none; border-radius: 9px; color: var(--ink); display: block; border: 0; opacity: .92; filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)); }
.setbtn svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.setbtn .v { position: absolute; inset: 0; display: grid; place-items: center; font-weight: 900; font-size: calc(var(--set) * .5); line-height: 1; pointer-events: none; text-shadow: 0 1px 0 rgba(255,246,214,.6); }
.setbtn.plain .v { color: #3b2410; }
.setbtn.aged .v { color: #12306b; }
.setbtn.gold .v { color: #a3151b; }
.setbtn.gem .v { color: #f6e7b8; text-shadow: 0 1px 0 rgba(0,0,0,.6); font-size: calc(var(--set) * .4); }
.setbtn.act { opacity: 1; cursor: pointer; animation: ready 1.8s ease-in-out infinite; }
.setbtn.act:active { transform: translateY(3px); animation: none; }
.setbtn.landing { visibility: hidden; }
.setbtn.spot { animation: spot 1s ease-in-out infinite; }
.slot { width: var(--set); height: var(--set); border-radius: 9px; border: 2px dashed var(--line); flex: none; }
@keyframes ready { 0%, 100% { box-shadow: 0 0 0 3px var(--good), 0 0 8px rgba(62,207,142,.25); } 50% { box-shadow: 0 0 0 3px var(--good), 0 0 20px rgba(62,207,142,.7); } }
@keyframes spot { 0%, 100% { box-shadow: 0 0 0 3px var(--accent), 0 0 6px rgba(245,165,36,.3); } 50% { box-shadow: 0 0 0 3px var(--accent), 0 0 20px rgba(245,165,36,.85); } }
.bankcap { position: absolute; right: 10px; top: 9px; font-size: 12px; font-weight: 800; letter-spacing: .6px; text-transform: uppercase; color: var(--good); line-height: 1.1; pointer-events: none; }
.q { --menu: 68px/* (☰ is bigger than elsewhere, like Tiles beside it) */; position: absolute; left: 6px; bottom: 6px; z-index: 3; width: 68px; height: 68px; border-radius: 18px; border: 2px solid var(--line); font-weight: 700; font-size: 38px; line-height: 1; opacity: .95; }
.legend { display: flex; gap: 14px; align-items: center; justify-content: center; font-size: 12px; color: var(--dim); padding: 0 6px; height: 56px; overflow: hidden; }
.legend .hint { margin: 0 auto; font-size: 15px; line-height: 1.25; text-align: center; }
.main { min-height: 0; display: flex; position: relative; }
.boardwrap { min-height: 0; min-width: 0; display: flex; flex: 1; }
.legend .event { color: var(--accent); font-size: 16px; font-weight: 700; }
svg.board { width: 100%; height: 100%; touch-action: manipulation; }
.turncard { position: absolute; inset: 0; z-index: 3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; text-align: center; padding: 20px; border-radius: 16px; border: 4px solid var(--c); }
.turncard .tc-who { font-size: clamp(34px, 8vw, 60px); font-weight: 800; color: var(--c); line-height: 1.05; }
.turncard .tc-last { font-size: 19px; color: var(--accent); max-width: 30em; }
.turncard .tc-tap { margin-top: 14px; padding: 22px 54px; min-height: 76px; border-radius: 18px; background: var(--c); color: #14100c; font-weight: 800; font-size: 28px; box-shadow: 0 6px 0 rgba(0,0,0,.35); }
@media (min-width: 700px) { .game { --set: 78px; gap: 10px; padding: 12px 16px 14px; } .chip .nm { font-size: 22px; } .legend { height: 62px; } .legend .hint, .legend .event { font-size: 20px; } .q { --menu: 80px; width: 80px; height: 80px; font-size: 44px; border-radius: 20px; } .end { padding: 24px 46px; min-height: 80px; font-size: 28px; } .turncard .tc-tap { padding: 26px 70px; min-height: 90px; font-size: 32px; } }
.t-film .flyer { filter: drop-shadow(0 7px 5px rgba(0,0,0,.45)); }
.t-film .flyer svg { position: absolute; inset: 0; }
.t-film .flysq { display: block; filter: drop-shadow(0 8px 6px rgba(0,0,0,.5)); opacity: 0; }
.t-film .shock { border-radius: 50%; border: 6px solid #fff; opacity: 0; }
.t-film .coin { border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff3a8, #f5c542 55%, #a67513); box-shadow: 0 1px 0 rgba(0,0,0,.4); opacity: 0; }
.t-film .chest { filter: drop-shadow(0 8px 8px rgba(0,0,0,.5)); }
.t-film .chest svg { overflow: visible; }
.t-film .lid { transform-box: fill-box; transform-origin: 100% 100%; }
.t-film .plus { display: grid; place-items: center; font-weight: 900; font-size: 44px; color: #ffe27a; text-shadow: 0 3px 0 #7a4a08, 0 0 14px rgba(255,200,60,.9); }
.backdrop { position: absolute; inset: 0; z-index: 4; background: rgba(0,0,0,.45); }
.menu { position: absolute; z-index: 5; bottom: calc(env(safe-area-inset-bottom) + 100px); left: max(12px, env(safe-area-inset-left)); width: min(300px, calc(100% - 24px)); background: var(--panel); border: 2px solid var(--line); border-radius: 16px; padding: 10px; display: flex; flex-direction: column; gap: 6px; box-shadow: 0 12px 30px rgba(0,0,0,.55); }
.menu .t-button { padding: 14px 16px; border-radius: 12px; text-align: left; font-weight: 700; font-size: 17px; }
.menu .mq { margin: 4px 6px 6px; line-height: 1.4; }
.cell > .hex { stroke-width: 1.5; }
.sand { fill: url(#gSand); stroke: #5e4527; stroke-width: 2.5; }
.speck { fill: url(#pSpeck); pointer-events: none; }
.ripple { fill: none; stroke: rgba(255,235,180,.2); stroke-width: 2; stroke-linecap: round; pointer-events: none; }
.parch { stroke-width: 2.5; stroke-linejoin: round; }
.parch.plain { fill: url(#gPlain); stroke: #a58a58; }
.parch.aged { fill: url(#gAged); stroke: #a8895a; }
.parch.gold { fill: url(#gGold); stroke: #c8962a; stroke-width: 3.5; }
.parch.gem { fill: url(#gGem); stroke: #8e7bb0; }
.det { fill: none; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
.det.plain { stroke: #5a3d1c; }
.det.aged { stroke: #1d3f86; }
.det.gold { stroke: #8a1a14; }
.det.gem { stroke: #b9a4d8; }
.det.dot { stroke-dasharray: 0.1 5; stroke-width: 3; }
.det.xmark { stroke: #b3261e; stroke-width: 3.5; opacity: .75; }
.det.border { stroke: #c8962a; stroke-width: 1.6; opacity: .95; }
.tile.peek .parch { filter: none; stroke-dasharray: none; }
.tile .num { font-weight: 900; font-size: 29px; text-anchor: middle; dominant-baseline: central; pointer-events: none; paint-order: stroke; stroke-width: 3.5px; stroke-linejoin: round; }
.tile .num.plain { fill: #3b2410; stroke: rgba(238,222,178,.75); }
.tile .num.aged { fill: #12306b; stroke: rgba(240,226,184,.75); }
.tile .num.gold { fill: #a3151b; stroke: rgba(250,232,170,.8); }
.gone { fill: none; stroke-width: 2.5; stroke-dasharray: 6 7; opacity: .55; pointer-events: none; }
.tile .num.gem { fill: #f6e7b8; font-size: 15px; stroke: none; }
.ring { fill: none; stroke-width: 4.5; pointer-events: none; }
.tile.lift { animation: lift .6s ease-in-out; transform-box: fill-box; transform-origin: center; }
@keyframes lift { 0% { transform: none; } 20% { transform: translateY(-5px) rotate(-7deg) scale(1.12); } 45% { transform: translateY(-5px) rotate(7deg) scale(1.12); } 70% { transform: translateY(-5px) rotate(-4deg) scale(1.12); } 100% { transform: none; } }
.lift > .ring { animation: pulse .6s ease-in-out; }
@keyframes pulse { 0%, 100% { opacity: 1; } 30%, 70% { opacity: .25; } }
.eye { font-size: 20px; text-anchor: middle; dominant-baseline: central; pointer-events: none; animation: eye .65s ease-in-out forwards; }
@keyframes eye { 0% { opacity: 0; } 20%, 70% { opacity: 1; } 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .tile.lift, .lift > .ring, .eye, .chip .pts.bump, .setbtn.act, .setbtn.spot { animation: none; } }
.pop { animation: pop .4s ease-out; }
@keyframes pop { 0% { transform: scale(.4); opacity: 0; } 70% { transform: scale(1.12); } 100% { transform: scale(1); opacity: 1; } }
.mini { min-width: 30px; height: 30px; border-radius: 7px; background: var(--bone); color: var(--ink); font-weight: 800; display: grid; place-items: center; font-size: 15px; padding: 0 3px; }
.end { position: absolute; right: 6px; bottom: 6px; z-index: 2; border: 2px solid var(--line); border-radius: 18px; padding: 20px 36px; min-height: 68px; font-weight: 800; font-size: 24px; opacity: .85; }
.end.go { opacity: 1; }
.resultsbtn { position: absolute; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 18px); transform: translateX(-50%); z-index: 4; padding: 22px 46px; min-height: 72px; border-radius: 18px; color: #2b1b10; font-weight: 800; font-size: 24px; box-shadow: 0 6px 0 rgba(0,0,0,.4), 0 12px 30px rgba(0,0,0,.5); white-space: nowrap; }
.page.home { background: radial-gradient(ellipse at 30% 25%, #5b3518 0%, #2d1a0d 42%, var(--bg) 78%); overflow: hidden; touch-action: manipulation; padding: max(14px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); }
.sheet.hero { max-width: 1040px; height: 100%; display: grid; gap: 10px; align-items: center; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
@media (min-aspect-ratio: 5/4) { .sheet.hero { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 28px; } }
.hero-art { position: relative; min-height: 0; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.hero-art::before { content: ""; position: absolute; inset: 8% 6%; background: radial-gradient(circle, rgba(245,165,36,.42), rgba(245,165,36,0) 68%); filter: blur(24px); }
.hero-board { position: relative; flex: 1 1 0; min-height: 0; width: 100%; max-width: 620px; filter: drop-shadow(0 18px 24px rgba(0,0,0,.55)); }
.h-cell { transform-box: fill-box; transform-origin: center; animation: hin .55s ease-out backwards; animation-delay: calc(var(--i) * 22ms); }
@keyframes hin { 0% { transform: scale(.2) rotate(-25deg); opacity: 0; } 100% { transform: none; opacity: 1; } }
.h-cell .bg { fill: #2a1d14; stroke: #3d2b1d; stroke-width: 1.5; }
.h-back, .h-front { transform-box: fill-box; transform-origin: center; }
.h-front { transform: scaleX(0); }
.h-flipper { animation: hback 7s ease-in-out infinite; animation-delay: var(--d); }
.h-front { animation: hfront 7s ease-in-out infinite; animation-delay: var(--d); }
@keyframes hback { 0%, 54% { transform: scaleX(1); } 58%, 74% { transform: scaleX(0); } 78%, 100% { transform: scaleX(1); } }
@keyframes hfront { 0%, 54% { transform: scaleX(0); } 58%, 74% { transform: scaleX(1); } 78%, 100% { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) { .h-cell, .h-flipper, .h-front { animation: none; } }
.hero-menu { position: relative; display: flex; flex-direction: column; align-items: stretch; min-height: 0; }
.logo { margin: 0 0 6px; font-size: clamp(40px, min(11vw, 10.5vh), 96px); line-height: .9; font-weight: 900; text-align: left; background: linear-gradient(180deg, #ffe3a0 10%, #f5a524 55%, #c8650f 100%); -webkit-background-clip: text; background-clip: text; color: transparent; animation: logoin .7s ease-out .2s backwards; }
@keyframes logoin { 0% { transform: translateY(14px); opacity: 0; } 100% { transform: none; opacity: 1; } }
.hero-menu .sub { font-size: clamp(14px, 2.2vh, 17px); margin-bottom: 0; }
.hero-menu .mode { margin-top: clamp(8px, 1.6vh, 14px); padding: clamp(10px, 2vh, 18px) 20px; }
.hero-menu .ghostrow { display: flex; gap: 10px; margin-top: clamp(6px, 1.2vh, 10px); }
.hero-menu .ghostrow .ghost { flex: 1; margin-top: 0; }

.libback { background: var(--panel2); border-color: var(--accent); color: var(--text); }
.libback:active { transform: translateY(2px); box-shadow: 0 2px 0 rgba(0,0,0,.35); }
.mode.primary small { color: #4a2a10; }
.mode.primary:active { box-shadow: 0 2px 0 #8a4a0e; }
.mode.row { flex-direction: row; align-items: center; justify-content: space-between; gap: 16px; }
.mode .pips { display: flex; gap: 7px; }
.mode .pip { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(43,27,16,.55); }
.mode .pip.on { background: #2b1b10; border-color: #2b1b10; }
@media (max-height: 520px) { .hero-menu .sub, .hero-menu .mode small { display: none; } .hero-menu .mode { margin-top: 6px; padding: 5px 20px; } }
@media (prefers-reduced-motion: reduce) { .h-cell, .logo { animation: none; } .h-back, .h-front { transition: none; } }
.page { position: absolute; inset: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; padding: 22px 18px 30px; background: radial-gradient(ellipse at 50% 0%, #3a2616, var(--bg) 70%); }
.sheet { max-width: 640px; margin: 0 auto; }
.page:not(.home) { display: flex; padding-top: 22px; padding-bottom: 22px; }
.page:not(.home) > .sheet { margin: auto; width: 100%; }
.h1 { margin: 0 0 4px; font-size: 38px; letter-spacing: .5px; }
.h2 { margin: 18px 0 8px; font-size: 14px; text-transform: uppercase; letter-spacing: 1.2px; color: var(--dim); }
.sub { color: var(--dim); margin: 0 0 14px; }
.back { display: inline-flex; align-items: center; margin: -6px 0 10px; padding: 0 20px 0 14px; min-height: 48px; border-radius: 99px; font-size: 17px; font-weight: 700; text-decoration: none; }
.seg { display: inline-flex; border-radius: 12px; padding: 3px; gap: 3px; flex-wrap: wrap; }
.seg > .t-button { padding: 10px 16px; border-radius: 9px; font-weight: 700; color: var(--dim); }
.seg.sizes { display: flex; flex-wrap: nowrap; width: 100%; max-width: 560px; }
.seg.sizes > .t-button { display: flex; flex: 1 1 0; min-width: 0; flex-direction: column; align-items: center; gap: 1px; padding: 8px 4px; }
.seg.sizes small { font-size: 12px; font-weight: 600; opacity: .8; }
.seatrow { display: flex; gap: 10px; align-items: center; margin: 8px 0; flex-wrap: wrap; }
.seatrow .dot { width: 18px; height: 18px; border-radius: 50%; flex: none; }
.seatrow input { flex: 1 1 130px; min-width: 0; font-size: 16px; padding: 10px 12px; border-radius: 10px; user-select: text; -webkit-user-select: text; }
.big { display: block; width: 100%; margin-top: 22px; padding: 16px; border-radius: 14px; font-weight: 800; font-size: 20px; }
.big.alt { margin-top: 12px; }
.ghost { margin-top: 10px; padding: 12px 16px; border-radius: 12px; font-weight: 700; }
.mode { display: flex; flex-direction: column; gap: 4px; width: 100%; margin-top: 14px; padding: 18px 20px; text-align: left; border-radius: 16px; background: var(--panel); border: 2px solid var(--line); box-shadow: 0 5px 0 rgba(0,0,0,.35); }
.mode:active { transform: translateY(3px); box-shadow: 0 2px 0 rgba(0,0,0,.35); }
.mode b { font-size: 22px; }
.mode small { color: var(--dim); font-size: 15px; }
.levels { display: flex; flex-direction: column; gap: 12px; margin-top: 4px; }
.lvl { display: flex; align-items: center; gap: 16px; width: 100%; min-height: 96px; padding: 12px 18px 12px 14px; text-align: left; border-radius: 18px; background: var(--panel); border: 2px solid var(--line); box-shadow: 0 5px 0 rgba(0,0,0,.35); }
.lvl:active { transform: translateY(3px); box-shadow: 0 2px 0 rgba(0,0,0,.35); }
.lvl .mini-board { width: 76px; height: 76px; flex: none; }
.lvl .mini-board polygon { stroke-width: 1.2; }
.lvl .lv-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.lv-name { font-size: 26px; line-height: 1.1; }
.lv-rank { color: var(--dim); }
.lvl .state { margin-left: auto; text-align: right; flex: none; }
.pill { display: inline-block; padding: 10px 16px; border-radius: 99px; font-weight: 800; font-size: 17px; white-space: nowrap; background: var(--panel2); color: var(--text); border: 2px solid var(--line); }
.lvl.locked { cursor: default; }
.lvl.locked:active { transform: none; }
.lockmsg { display: inline-block; font-size: 26px; line-height: 1; }
.sheet.wide { max-width: 720px; }
.page.over { display: flex; padding-top: 14px; padding-bottom: 14px; }
.over-sheet { margin: auto; width: 100%; max-width: 720px; text-align: center; }
.over-sheet .h1 { font-size: clamp(34px, 7vw, 52px); margin-bottom: 14px; }
.over-sheet .results { text-align: left; justify-content: center; }
.over-sheet .place { align-items: stretch; }
.over-buttons { display: flex; flex-direction: column; gap: 0; width: min(480px, 100%); margin: 0 auto; }
.camp-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
.camp-head .h1 { margin: 0; }
.camp-head .pips { gap: 10px; }
.camp-head .pip { width: 18px; height: 18px; }
.pips { display: inline-flex; gap: 7px; }
.pip { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--dim); }
.pip.on { background: var(--good); border-color: var(--good); }
.mode.resume { margin-top: 8px; }
.tipback { position: absolute; inset: 0; z-index: 8; display: flex; align-items: flex-end; justify-content: center; padding: 0 16px calc(env(safe-area-inset-bottom) + 18px); background: rgba(10,6,3,.4); }
.t-arrow { position: absolute; transform: translateX(-50%); font-size: 40px; line-height: 1; color: var(--accent); text-shadow: 0 2px 6px rgba(0,0,0,.6); animation: tipbob 1s ease-in-out infinite; pointer-events: none; }
@keyframes tipbob { 50% { transform: translateX(-50%) translateY(-7px); } }
.whatbtn { position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%); z-index: 4; padding: 14px 26px; min-height: 52px; border-radius: 99px; background: linear-gradient(180deg, #f6e8be, #dcc48c); border: 2px solid var(--parch-line); color: var(--inkb); font-family: var(--serif); font-weight: 800; font-size: 19px; box-shadow: 0 4px 0 rgba(0,0,0,.4), 0 8px 18px rgba(0,0,0,.4); animation: bankin2 .3s ease-out; white-space: nowrap; }
.whatbtn.top { bottom: auto; top: 10px; }
.gempic { width: 100%; max-width: 420px; display: block; margin: 4px auto 6px; }
.gempic .cap { font-family: var(--serif); font-weight: 800; font-size: 13px; fill: var(--inkb); }
.gempic .sym { font-size: 30px; font-weight: 800; fill: var(--inkb2); }
.gempic .val { font-family: var(--serif); font-weight: 900; font-size: 22px; fill: #f6e7b8; stroke: rgba(0,0,0,.45); stroke-width: 3px; paint-order: stroke; }
.tip { width: min(560px, 100%); padding: 20px 22px 18px; border-radius: 20px; background: var(--panel2); border: 3px solid var(--accent); box-shadow: 0 18px 50px rgba(0,0,0,.6); animation: bankin2 .3s ease-out; }
.tip .h2 { margin: 0 0 8px; font-size: 26px; text-transform: none; letter-spacing: 0; }
.tip .para { margin: 0 0 4px; font-size: 19px; line-height: 1.4; }
.tip .big { margin-top: 14px; padding: 18px; }
.help li { line-height: 1.45; font-size: 15px; }
.help li { margin: 4px 0; }
.how { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 12px; margin: 10px 0 8px; }
.hcard { background: var(--panel); border: 2px solid var(--line); border-radius: 16px; padding: 10px 14px 12px; display: flex; flex-direction: column; gap: 4px; }
.hcard svg { width: 100%; height: auto; max-height: 96px; }
.hcard .n { font-size: 20px; }
.hcard .line { margin: 0; font-size: 16px; line-height: 1.35; }
.help .hline { font-size: 17px; margin: 8px 0; }
.help .ghost { width: 100%; margin-top: 6px; }
.fine { margin-top: 14px; color: var(--dim); }
.fine summary { cursor: pointer; padding: 10px 0; font-weight: 700; }
.results { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin: 6px 0 4px; }
.place { background: var(--panel); border: 2px solid var(--line); border-radius: 14px; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
.place .pn { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 20px; }
.place .pn .dot { width: 14px; height: 14px; border-radius: 50%; background: var(--c); }
.place .total { font-size: clamp(72px, 15vw, 112px); font-weight: 900; line-height: .95; letter-spacing: -2px; font-variant-numeric: tabular-nums; }
.place .tiles { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.gw { font-size: .62em; font-weight: 800; margin-left: 2px; }
.fossils .frow { display: flex; align-items: center; gap: 14px; padding: 8px 0; border-bottom: 1px solid var(--line); }
.fossils .frow .mini { min-width: 46px; height: 46px; font-size: 24px; border-radius: 10px; }
.frow .n { font-size: 24px; font-variant-numeric: tabular-nums; }
.fossils .shutter { width: min(280px, 72%); margin-left: auto; margin-right: auto; padding: 22px 16px; font-size: 28px; }
.fossils .total { margin: 10px 0 0; font-weight: 700; }
.rowlab { font-size: 12px; font-weight: 800; letter-spacing: .6px; text-transform: uppercase; color: var(--dim); margin-top: 2px; }
.place .tiles { min-height: 30px; }
.unlock { margin: 2px 0 14px; font-size: 20px; font-weight: 800; animation: unlockin .6s cubic-bezier(.2,1.4,.4,1); }
@keyframes unlockin { 0% { transform: scale(.7); opacity: 0; } 100% { transform: none; opacity: 1; } }
.confetti { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 6; }
.bit { position: absolute; top: -16px; width: 10px; height: 16px; border-radius: 2px; opacity: 0; animation: fall linear forwards; }
@keyframes fall { 0% { transform: translateY(0) translateX(0) rotate(0); opacity: 1; } 100% { transform: translateY(105vh) translateX(var(--dx)) rotate(540deg); opacity: .9; } }
@media (prefers-reduced-motion: reduce) { .unlock { animation: none; } .confetti { display: none; } }
.dim { color: var(--dim); font-size: 13px; }
.t-root { --parch: #ecd9a8; --parch2: #d6bd86; --parch-line: #a98b55; --inkb: #3b2410; --inkb2: #6b4a24; --wax: #b3261e; --leaf: #f5c04a; --serif: ui-serif, "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif; }
.page:not(.home), .page.home { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cg fill='none' stroke-linecap='round'%3E%3Cpath d='M-10 230 Q60 140 130 200 T310 110' stroke='%23d6bd86' stroke-opacity='.10' stroke-width='3' stroke-dasharray='1 10'/%3E%3Cpath d='M-10 60 Q80 20 140 70 T310 40' stroke='%23d6bd86' stroke-opacity='.07' stroke-width='2' stroke-dasharray='1 8'/%3E%3Cpath d='M214 236 l20 20 m0 -20 l-20 20' stroke='%23b3261e' stroke-opacity='.12' stroke-width='5'/%3E%3C/g%3E%3C/svg%3E"), radial-gradient(ellipse at 50% -5%, rgba(214,189,134,.20), transparent 62%), radial-gradient(ellipse at 50% 120%, rgba(0,0,0,.45), transparent 60%), var(--bg); }
.h1, .logo, .tip .h2, .over-sheet .h1, .lv-name, .mode b, .big, .pill, .turncard .tc-who, .h1 { letter-spacing: .3px; }
.sub, .h2 { color: #bfa77a; }
.mode, .lvl, .hcard, .place, .menu, .tip, .who { background: linear-gradient(172deg, #f2e2b6 0%, var(--parch) 45%, var(--parch2) 100%); border: 2px solid var(--parch-line); color: var(--inkb); box-shadow: 0 5px 0 rgba(0,0,0,.42), 0 12px 22px rgba(0,0,0,.30), inset 0 0 0 3px rgba(255,248,222,.38), inset 0 0 22px rgba(120,84,32,.22); }
.mode b, .lv-name, .place .pn, .place .total { color: var(--inkb); }
.mode small, .lv-rank, .rowlab { color: var(--inkb2); }
.mode:active, .lvl:active { transform: translateY(3px); box-shadow: 0 2px 0 rgba(0,0,0,.42), inset 0 0 0 3px rgba(255,248,222,.38), inset 0 0 22px rgba(120,84,32,.22); }
.mode.primary { background: linear-gradient(180deg, #ffd978, #e8a02c 55%, #c9791a); border-color: #ffe3a0; color: #2b1b10; box-shadow: 0 6px 0 #7a4a0e, 0 14px 26px rgba(0,0,0,.45), inset 0 0 0 3px rgba(255,248,222,.30); }
.mode.primary b { color: #2b1b10; }
.mode.resume { background: linear-gradient(172deg, #f6e8be, #e4cf98); border-color: #7ccf9f; box-shadow: 0 5px 0 rgba(0,0,0,.42), 0 0 0 3px rgba(62,207,142,.35), inset 0 0 0 3px rgba(255,248,222,.38), inset 0 0 22px rgba(120,84,32,.2); }
.mode.resume b { color: #1d6b43; }
.lvl.next { background: linear-gradient(172deg, #f8ebc2, #ecd7a0 50%, #dfc283); border-color: var(--leaf); box-shadow: 0 5px 0 rgba(0,0,0,.42), 0 0 0 3px rgba(245,192,74,.45), 0 0 22px rgba(245,192,74,.28), inset 0 0 0 3px rgba(255,248,222,.38), inset 0 0 22px rgba(120,84,32,.2); }
.lvl.locked { background: linear-gradient(172deg, #3a2c20, #2b2018); border-color: #4a3524; color: #a8957a; box-shadow: none; filter: none; opacity: .7; }
.locked .lv-name { color: #d8c69c; } .locked .lv-rank { color: #c4b08a; }
.lvl.locked .mini-board polygon { fill: #5a4630; stroke: #3a2c20; }
.lvl .mini-board polygon { fill: #a47c46; stroke: #5e4527; }
.lvl.done .mini-board polygon { fill: #f6e7b8; stroke: #a58a58; }
.pill { border-width: 2px; }
.pill.go { background: linear-gradient(180deg, #ffd978, #e8a02c); color: #2b1b10; border-color: #b9791c; box-shadow: 0 3px 0 rgba(0,0,0,.3); }
.pill.ok { background: #1f7a4d; color: #fff6dc; border-color: #145a37; }
.lockmsg { filter: drop-shadow(0 2px 0 rgba(0,0,0,.4)); }
.camp-head .pip { border-color: #d6bd86; background: rgba(0,0,0,.25); }
.camp-head .pip.on { background: var(--leaf); border-color: #fff0c0; box-shadow: 0 0 10px rgba(245,192,74,.6); }
.back { background: rgba(236,217,168,.12); border: 2px solid rgba(214,189,134,.55); color: #ecd9a8; font-family: var(--serif); }
.big { background: linear-gradient(180deg, #ffd978, #e8a02c 60%, #d1851f); border: 2px solid #ffe3a0; color: #2b1b10; box-shadow: 0 5px 0 #7a4a0e, 0 10px 22px rgba(0,0,0,.4); }
.big:active { transform: translateY(3px); box-shadow: 0 2px 0 #7a4a0e; }
.big.alt { background: linear-gradient(172deg, #3a2a1c, #2b2018); border: 2px solid rgba(214,189,134,.5); color: #ecd9a8; box-shadow: 0 5px 0 rgba(0,0,0,.4); }
.ghost { background: rgba(236,217,168,.10); border: 2px solid rgba(214,189,134,.35); color: #ecd9a8; }
.sheet .t-setup { width: 100%; } .t-pick > .t-button { font-weight: 700; color: #ecd9a8; background: rgba(0,0,0,.32); border: 1px solid rgba(214,189,134,.34); box-shadow: none; } .t-pick > .t-button.on { background: linear-gradient(180deg, #ffd978, #e8a02c); color: #2b1b10; border-color: #ffe3a0; } .t-set-play .big { margin: 0; } .t-setup .seatrow { margin: 0; }
.seg { background: rgba(0,0,0,.32); border: 1px solid rgba(214,189,134,.28); }
.seg > .on { background: linear-gradient(180deg, #ffd978, #e8a02c); color: #2b1b10; box-shadow: 0 2px 0 rgba(0,0,0,.3); }
.seatrow input { background: #f3e5bd; color: var(--inkb); border: 2px solid var(--parch-line); font-family: var(--serif); font-weight: 600; box-shadow: inset 0 2px 6px rgba(90,60,20,.25); }
.tip .h2 { color: var(--wax); }
.hcard .n { color: var(--wax); font-family: var(--serif); }
.hcard .line { color: var(--inkb); }
.hcard svg { background: rgba(60,36,16,.10); border-radius: 10px; }
.fossils .frow { border-color: rgba(214,189,134,.22); }
.fossils .frow .mini { background: linear-gradient(172deg, #f2e2b6, #d6bd86); border: 2px solid var(--parch-line); }
.place { box-shadow: 0 5px 0 rgba(0,0,0,.42), inset 0 0 0 3px rgba(255,248,222,.38), inset 0 0 22px rgba(120,84,32,.22); }
.place.win { border-color: var(--c); box-shadow: 0 5px 0 rgba(0,0,0,.42), 0 0 0 4px color-mix(in srgb, var(--c) 45%, transparent), inset 0 0 0 3px rgba(255,248,222,.38), inset 0 0 22px rgba(120,84,32,.22); }
.place .mini { background: #fff6d8; border: 1.5px solid var(--parch-line); color: var(--inkb); }
.mini.lost { opacity: .55; }
.place .pn .dot { box-shadow: 0 0 0 2px rgba(59,36,16,.4); }
.unlock { font-family: var(--serif); color: var(--leaf); }
.place .total { font-family: var(--serif); }
.chip { background: linear-gradient(172deg, #33241a, #251a12); border: 3px solid rgba(214,189,134,.18); box-shadow: inset 0 0 0 2px rgba(0,0,0,.25), 0 3px 0 rgba(0,0,0,.35); }
.chip.cur { background: linear-gradient(172deg, #433022, #2f2217); border-color: var(--c); }
.chip .nm { font-family: var(--serif); }
.chip .pts { font-family: var(--serif); }
.slot { border-color: rgba(214,189,134,.35); background: rgba(0,0,0,.18); }
.legend .hint { font-family: var(--serif); font-style: italic; color: #e9d9b4; }
.main { background: radial-gradient(ellipse at 50% 45%, rgba(214,189,134,.10), transparent 70%); border-radius: 18px; }
.cell > .hex { fill: #2a1d14; stroke: #4a3524; }
.q { background: linear-gradient(172deg, #4a3524, #33241a); border-color: rgba(214,189,134,.55); color: #ecd9a8; box-shadow: 0 4px 0 rgba(0,0,0,.4); }
.end { background: linear-gradient(172deg, #4a3524, #33241a); border-color: rgba(214,189,134,.55); color: #ecd9a8; font-family: var(--serif); box-shadow: 0 4px 0 rgba(0,0,0,.4); }
.end.go { background: linear-gradient(180deg, #ffd978, #e8a02c); border-color: #ffe3a0; color: #2b1b10; box-shadow: 0 5px 0 #7a4a0e, 0 0 0 4px rgba(245,165,36,.25); }
.turncard { background: radial-gradient(ellipse at 50% 40%, rgba(60,40,24,.96), rgba(27,19,14,.97)); border-width: 4px; }
.turncard .tc-who { text-shadow: 0 3px 0 rgba(0,0,0,.45); }
.menu .t-button { background: rgba(59,36,16,.10); color: var(--inkb); border: 1.5px solid rgba(169,139,85,.55); font-family: var(--serif); }
.menu .danger { background: linear-gradient(180deg, #d4402f, #a02418); color: #fff3d8; border-color: #e8806f; }
.menu .mq { color: var(--inkb); }
.tip { border-width: 3px; border-color: var(--parch-line); }
.tip .para { color: var(--inkb); }
.tip .big { box-shadow: 0 4px 0 #7a4a0e; }
.logo { font-family: var(--serif); letter-spacing: -1px; filter: drop-shadow(0 4px 0 rgba(0,0,0,.5)); }
.hero-art::after { content: ""; position: absolute; inset: 4% 2%; z-index: 0; pointer-events: none; opacity: .12; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-100 -100 200 200'%3E%3Cg fill='none' stroke='%23f2e2b6' stroke-width='1.4'%3E%3Ccircle r='94'/%3E%3Ccircle r='84' stroke-dasharray='1 5'/%3E%3Cpath d='M0 -98 L9 -9 L98 0 L9 9 L0 98 L-9 9 L-98 0 L-9 -9Z' fill='%23f2e2b6' fill-opacity='.5'/%3E%3Cpath d='M0 -66 L6 -6 L66 0 L6 6 L0 66 L-6 6 L-66 0 L-6 -6Z' transform='rotate(45)' fill='%23f2e2b6' fill-opacity='.3'/%3E%3C/g%3E%3C/svg%3E") center / contain no-repeat; }
.hero-board { z-index: 1; }
.trail { display: block; width: 100%; max-width: 330px; height: 26px; margin: 2px 0 6px; opacity: .9; }
.hero-menu .sub { font-family: var(--serif); font-style: italic; color: #e9d9b4; }
.page.home .ghost { background: rgba(236,217,168,.10); }
.resultsbtn { font-family: var(--serif); background: linear-gradient(180deg, #ffd978, #e8a02c 60%, #d1851f); border: 2px solid #ffe3a0; }
@media (orientation: portrait) { .game { padding-bottom: 2px; } .q, .end, .whatbtn:not(.top) { bottom: calc(2px - min(env(safe-area-inset-bottom), 22px)); } }
.chip > .pic { position: absolute; right: 8px; top: 34px; --face: clamp(40px, 7vw, 56px); } .t-portrait > .face { display: grid; place-items: center; border-radius: 50%; background: radial-gradient(circle at 40% 32%, color-mix(in srgb, var(--c) 45%, #fff8de), var(--c)); box-shadow: inset 0 0 0 2px rgba(59,36,16,.45); font-size: calc(var(--face) * .6); line-height: 1; } .who { border-radius: 20px; }          /* (the opponent: beside their score; a touch opens the card about them) */
@media (max-width: 480px), (max-height: 700px) { .legend { height: 52px; } .legend .hint { font-size: 14px; } .page:not(.home) { padding: 12px 16px; } .h1 { font-size: 30px; margin-bottom: 2px; } .h2 { margin: 12px 0 6px; font-size: 12px; } .sub { margin-bottom: 8px; font-size: 14px; } .back { min-height: 44px; margin: 0 0 8px; } .big { margin-top: 12px; padding: 14px; font-size: 18px; } .big.alt { margin-top: 8px; } .ghost { margin-top: 8px; padding: 10px 14px; } .seatrow { margin: 5px 0; } .seatrow input { padding: 8px 12px; } .seg > .t-button { padding: 8px 14px; } .seg.sizes > .t-button { padding: 8px 2px; font-size: 14px; } .dim { font-size: 12px; } .pass-note { display: none; } .help .hline { font-size: 14px; margin: 5px 0; } .how { grid-template-columns: 1fr 1fr; gap: 8px; margin: 8px 0 4px; } .hcard { padding: 6px 10px 8px; gap: 2px; } .hcard svg { max-height: 54px; } .hcard .n { font-size: 15px; } .hcard .line { font-size: 12.5px; line-height: 1.3; } .fine summary { padding: 6px 0; } .fine[open] { max-height: 26vh; overflow-y: auto; -webkit-overflow-scrolling: touch; } .fossils .frow { padding: 5px 0; gap: 10px; } .fossils .frow .mini { min-width: 38px; height: 38px; font-size: 20px; } .frow .n { font-size: 20px; } .frow .what { font-size: 13px; } .results { grid-template-columns: 1fr 1fr; gap: 8px; margin: 4px 0; } .place { padding: 8px 10px; gap: 3px; } .place .pn { font-size: 16px; } .place .total { font-family: var(--serif); font-size: 48px; letter-spacing: -1px; } .place .tiles { min-height: 24px; } .rowlab { font-size: 11px; } .mini { min-width: 24px; height: 24px; font-size: 13px; } .over-sheet .h1 { font-size: 28px; margin-bottom: 6px; } .unlock { margin: 0 0 8px; font-size: 16px; } .lvl { min-height: 80px; padding: 8px 14px 8px 10px; gap: 12px; } .lvl .mini-board { width: 62px; height: 62px; } .levels { gap: 8px; } .camp-head { margin-bottom: 8px; } }
.q.tiles-btn { left: 96px; font-size: 19px; letter-spacing: .02em; }
.lv-rank { font-size: 14px; opacity: .75; }
.lvl .lv-tops { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 14px; margin-top: 2px; }
.lv-top b { font-size: 14px; }
.lv-top i { font-style: normal; opacity: .7; }
.over-sheet .top3 { color: #f2c94c; font-weight: 700; }
/* the parts of the table that the old page wrote by hand */
.t-film .flyer .t-art { position: absolute; inset: 0; } .t-shade.backdrop { background: rgba(0,0,0,.45); } .t-shade.whole { background: none; display: block; } .t-sheet { max-height: none; }
.t-sheet.page { flex-direction: row; } .t-sheet.tip { display: block; } .help .para, .help .total { font-size: 15px; line-height: 1.45; } .help .para, .pass-note { margin: 1em 0; } .help .hline { line-height: 1.45; }
.allbeaten { margin-top: 16px; } .hero-art > .t-art, .lvl > .t-art, .hcard > .t-art, .setbtn > .t-art, .hero-menu > .t-art, .t-film .chest > .t-art, .tip > .t-art { display: contents; } .t-lit { container-type: inline-size; } .t-lit .v { font-size: 50cqw; } .t-lit.gem .v { font-size: 40cqw; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.ghost { min-height: 62px; font-size: 19px; } .hero-menu .mode { min-height: 84px; font-size: 24px; } .big { min-height: 68px; width: 100%; max-width: 380px; margin-left: auto; margin-right: auto; display: block; font-size: 21px; }
.opt { min-height: 54px; min-width: 60px; font-size: 18px; } .back { min-height: 52px; font-size: 18px; }
.hero-menu .mode { display: flex; align-items: center; justify-content: space-between; } @media (min-width: 700px) and (min-height: 700px) { .page .sheet.wide { max-width: 860px; } .lvl { min-height: 112px; } .lv-name { font-size: 26px; } .lv-rank { font-size: 17px; } }
/* a small picture of a gem map: the gem and its number side by side, the number as big as any other */
.mini { grid-auto-flow: column; } .mini .gw { font-size: 1em; }
/* three or four people on a phone: everybody's name whole, and maps that shrink before they cover each other's numbers */
@media (max-width: 480px) {
  .chips.n3 .bankcap, .chips.n4 .bankcap { display: none; } .chips.n4 .chip { padding-left: 6px; padding-right: 6px; } .chips.n4 .nm { font-size: 13.5px; gap: 3px; letter-spacing: -.2px; } .chips.n4 .dot { width: 9px; height: 9px; }
  .chips.n3 .sets, .chips.n4 .sets { container-type: inline-size; } .chips.n3 .setbtn, .chips.n4 .setbtn { --set: clamp(30px, calc((100cqw - (var(--n) - 1) * 4px) / var(--n)), 46px); } .chips.n3 .sets > * + *, .chips.n4 .sets > * + * { margin-left: min(4px, calc((100cqw - var(--n) * 30px) / (var(--n) - 1))); }
  .legend { flex-direction: column; justify-content: center; gap: 1px; } .legend .hint { margin: 0; } .legend .event { font-size: 15px; line-height: 1.15; white-space: nowrap; } .legend .event + .hint { font-size: 13px; line-height: 1.2; }
  .whatbtn:not(.top) { bottom: 84px; }          /* (above End turn and Tiles, which fill the row under it) */
}
/* A screen wider than it is tall (a Mac, an iPad or a phone on its side): the players stand beside the board, the first on the left and the next on the right, then
   on round the table, and the board has the whole height between them (Patrick, December 31, 2026). Menu, Tiles and End turn stand under the players, never over a tile. */
@media (min-aspect-ratio: 5/4) {
  .game { --side: clamp(160px, calc((100vw - 100vh) / 2 - 14px), 340px); --foot: min(80px, calc((var(--side) - 8px) / 2)); grid-template-columns: var(--side) minmax(0, 1fr) var(--side); grid-template-rows: auto minmax(0, 1fr); column-gap: 12px; row-gap: 4px; }
  .bar { grid-area: 1 / 1 / -1 / -1; padding-bottom: calc(var(--foot) + 12px); pointer-events: none; }
  .chips { display: grid; grid-template-columns: var(--side) minmax(0, 1fr) var(--side); grid-template-rows: minmax(0, 1fr) minmax(0, 1fr); gap: 10px 12px; }
  .chip { pointer-events: auto; grid-area: 1 / 1 / 3 / 2; } .chip:nth-child(2) { grid-area: 1 / 3 / 3 / 4; }
  .chips.n3 .chip:nth-child(2), .chips.n4 .chip:nth-child(2) { grid-area: 1 / 3 / 2 / 4; } .chip:nth-child(3) { grid-area: 2 / 3 / 3 / 4; } .chips.n4 .chip:first-child { grid-area: 1 / 1 / 2 / 2; } .chip:nth-child(4) { grid-area: 2 / 1 / 3 / 2; }
  .chip .nm, .chips.n4 .nm { font-size: clamp(16px, calc(var(--side) * .08), 24px); } .chip .nm { flex: none; white-space: normal; line-height: 1.15; } .chips { --set: clamp(46px, calc(var(--side) * .2 + 28px), 84px); } .chips.n3, .chips.n4 { --set: clamp(46px, min(calc(var(--side) * .2 + 28px), calc((100vh - 430px) / 6 - 8px)), 84px); }          /* (two boxes above each other: three rows of maps fit in each) */
  .chip .sets { flex-wrap: wrap; align-content: flex-start; height: auto; gap: 8px; } .chip .sets > * + * { margin-left: 0; }
  .bankcap { position: static; margin-top: 10px; font-size: 14px; } .chip .say { top: auto; bottom: 10px; } .chip > .pic { top: auto; right: auto; bottom: 46px; left: 50%; transform: translateX(-50%); --face: clamp(44px, 12vh, 110px); }
  .legend { grid-area: 1 / 2; height: 54px; } .main { grid-area: 2 / 2; }
  .q, .end { --menu: var(--foot); bottom: 0; width: var(--foot); height: var(--foot); min-height: 0; padding: 0; } .q { left: calc(-12px - var(--side)); } .q.tiles-btn { left: calc(-4px - var(--side) + var(--foot)); }
  .end { right: calc(-12px - var(--side)); width: var(--side); }
}
@media (min-aspect-ratio: 5/4) and (max-height: 520px) {
  .game { --foot: 56px; padding-top: 6px; padding-bottom: 6px; } .q { font-size: 32px; } .q.tiles-btn { font-size: 17px; } .end { font-size: 22px; } .legend { height: 38px; } .legend .hint, .legend .event { font-size: 15px; }
  .chip .pts { font-size: 46px; } .chips { --set: 50px; } .chips.n3, .chips.n4 { --set: 42px; } .chips.n3 .sets, .chips.n4 .sets { flex-wrap: nowrap; gap: 0; } .chips.n3 .sets > * + *, .chips.n4 .sets > * + * { margin-left: min(6px, calc((100% - var(--n) * var(--set)) / (var(--n) - 1))); } .chips.n3 .bankcap, .chips.n4 .bankcap { position: absolute; top: 9px; margin: 0; font-size: 12px; }
}
`;

;
/* ==== games/fossil-frenzy/table.js ==== */
/* =====================================================================
   Torn Treasure: its table, laid out from the engine's parts (engine/scene.js): the scoreboard along the top with the big scores and each
   player's found maps under them (tap one to dig it), the line that says what happened, the board of sand tiles (scene-map.js) with their torn
   map faces, the dashed ring of a peek, End turn, the card that says whose turn it is, the two films (scene-film.js: a map flying together, a
   chest dug up), the rules reminders, the main menu with the Campaign and Pass & Play beside it, How to play, Tiles, and the results.
   A computer's turn is played one move at a time and then stays on the table until a tap. Sizes and colours: theme.js.
   ===================================================================== */
const TornTreasureTable = (() => {
  const D = GAME_DATA, LV = D.campaign.levels, CH = TornTreasureCharacters, COLORS = ['#4f8cff', '#ff5a5f', '#3ecf8e', '#f5a524'], TIERS = D.theme.tiers, U = 34, R = U * .8;          // (U: a space of the board in its drawings; R: a tile on it)
  const levelAt = id => LV.findIndex(l => l.id === id), charOf = i => CH[(LV[i] || {}).id] || null, lvName = i => (charOf(i) || {}).name || '', Cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s), tilesIn = l => l.tokens.reduce((n, x) => n + x.count, 0);
  const tierOf = x => (x.gem ? 'gem' : TIERS.find(q => x.value <= q.upTo).id), campaign = v => v.campaign !== null && v.campaign !== undefined, f1 = n => n.toFixed(1), rad = d => d * Math.PI / 180;

  // ---------------- drawings (everything on the board is drawn around the middle of its space) ----------------
  const hexPts = (x, y, r) => Array.from({ length: 6 }, (_, i) => f1(x + r * Math.cos(rad(60 * i - 30))) + ',' + f1(y + r * Math.sin(rad(60 * i - 30)))).join(' ');
  const dashes = r => { const p = r / 3, d = p * .6, gap = p - d; return `stroke-dasharray:${d.toFixed(2)} ${gap.toFixed(2)};stroke-dashoffset:${(d + gap / 2).toFixed(2)}`; };
  const TEAR = [[1, -.8, .9, -1], [-1, .9, -.7, 1], [.8, -1, .8, -.9]];
  // the paper: a hexagon with one side torn, so that it fits the other half
  function torn(r, side, sign, seed) {
    const v = Array.from({ length: 6 }, (_, k) => [r * Math.cos(rad(60 * k - 30)), r * Math.sin(rad(60 * k - 30))]); let d = `M${f1(v[0][0])},${f1(v[0][1])}`;
    for (let k = 0; k < 6; k++) {
      const a = v[k], b = v[(k + 1) % 6], T = sign < 0 ? TEAR[seed % 3].slice().reverse() : TEAR[seed % 3];
      if (k === side) for (let m = 1; m <= 4; m++) { const u = m / 5, o = sign * r * .09 * T[m - 1]; d += ` L${f1(a[0] + (b[0] - a[0]) * u + o * Math.cos(rad(60 * k)))},${f1(a[1] + (b[1] - a[1]) * u + o * Math.sin(rad(60 * k)))}`; }
      d += ` L${f1(b[0])},${f1(b[1])}`;
    }
    return d + 'Z';
  }
  const jewel = (y, u) => { const P = pts => pts.map(([a, b]) => `${f1(a * u)},${f1(y + b * u)}`).join(' ');
    return `<polygon points="${P([[-.5, -.18], [-.3, -.5], [.3, -.5], [.5, -.18], [0, .55]])}" fill="url(#gJewel)" stroke="#e9fffb" stroke-width="1.6" stroke-linejoin="round"/><path d="M${P([[-.5, -.18]])} L${P([[.5, -.18]])} M${P([[-.3, -.5]])} L${P([[-.14, -.18]])} L${P([[0, .55]])} M${P([[.3, -.5]])} L${P([[.14, -.18]])} L${P([[0, .55]])}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.1"/>`; };
  // (x, y: where the tile lies, so that its specks run on over the board)
  const sand = (tid, x = 0, y = 0) => { const r = R, w = (tid % 3) * .06;
    return `<polygon class="sand" points="${hexPts(0, 0, r)}"/><polygon class="speck" transform="translate(${f1(-x)} ${f1(-y)})" points="${hexPts(x, y, r)}"/><path class="ripple" d="M${f1(-r * (.5 - w))},${f1(r * .18)} q${f1(r * .2)},${f1(-r * .14)} ${f1(r * .4)},0 t${f1(r * .4)},0"/><path class="ripple" d="M${f1(-r * .2)},${f1(-r * .38)} q${f1(r * .18)},${f1(-r * .12)} ${f1(r * .36)},0 t${f1(r * .36)},0"/><ellipse cx="${f1(r * (.4 - w))}" cy="${f1(r * .52)}" rx="${f1(r * .09)}" ry="${f1(r * .06)}" fill="rgba(58,36,14,.55)"/>`; };
  // half a treasure map: x { value, gem, piece }, tear { side, sign, seed }
  function mapFace(x, tid, tear) {
    const r = R, tier = tierOf(x), o = tear || {}, piece = x.gem ? (x.piece === undefined ? tid % 3 : x.piece) : 0, X = (a, b) => `${f1(r * a)},${f1(r * b)}`;
    let g = `<path class="parch ${tier}" d="${torn(r, o.side === undefined ? -1 : o.side, o.sign || 1, o.seed === undefined ? tid : o.seed)}"/><g transform="rotate(${x.gem ? piece * 40 : (tid * 47) % 360} 0 0)" opacity="${x.gem ? .8 : .42}"><path class="det ${tier}" stroke-width="2" d="M${X(-.62, .34)} Q${X(-.3, .08)} ${X(0, .3)} T${X(.62, .16)}"/><path class="det dot ${tier}" d="M${X(-.6, -.42)} Q${X(-.1, -.2)} ${X(.34, -.46)}"/><path class="det xmark" d="M${X(.28, .5)} L${X(.5, .72)} M${X(.5, .5)} L${X(.36, .64)}"/></g>`;
    if (tier === 'aged') g += `<g class="det aged" opacity=".8" transform="translate(${f1(-r * .55)} ${f1(-r * .5)})"><path d="M0,${f1(-r * .2)} L${f1(r * .05)},${f1(-r * .05)} L${f1(r * .2)},0 L${f1(r * .05)},${f1(r * .05)} L0,${f1(r * .2)} L${f1(-r * .05)},${f1(r * .05)} L${f1(-r * .2)},0 L${f1(-r * .05)},${f1(-r * .05)}Z" stroke-width="1.6" fill="rgba(29,63,134,.25)"/></g>`;
    if (tier === 'gold') g += `<polygon class="det border" points="${hexPts(0, 0, r * .84)}" stroke-dasharray="none"/><polygon class="det border" points="${hexPts(0, 0, r * .74)}" opacity=".5"/>`;
    return g + (x.gem ? `${jewel(-r * .12, r * .78)}<text class="num gem" x="0" y="${f1(r * .66)}">${x.value}</text>` : `<text class="num ${tier}" x="0" y="1">${x.value}</text>`);
  }
  const rim = d => `<rect x="${d}" y="${d}" width="${60 - 2 * d}" height="${60 - 2 * d}" rx="${d > 8 ? 3 : 4}" class="det border" fill="none"${d > 8 ? ' opacity=".5"' : ''}/>`;
  const squareIn = tier => `<rect x="2" y="2" width="56" height="56" rx="7" class="parch ${tier}" stroke-width="3"/>${tier === 'gold' || tier === 'gem' ? rim(6.5) : ''}${tier === 'gem' ? rim(10) : ''}<path class="det dot ${tier}" opacity=".6" d="M9,50 Q20,36 30,42 T49,14" stroke-width="2.6"/><path class="det xmark" opacity=".95" d="M38,38 L52,52 M52,38 L38,52" stroke-width="5"/>`;
  // a board as a picture (the main menu's, and each opponent's small one)
  function picture(cells, S, pad, draw, look) {
    const W = Math.sqrt(3) * S, at = cells.map(c => [W * (c.q + c.r / 2), 1.5 * S * c.r]), xs = at.map(p => p[0]), ys = at.map(p => p[1]), x0 = Math.min(...xs) - W / 2, y0 = Math.min(...ys) - S;
    return `<svg class="${look}" viewBox="${f1(x0 - pad)} ${f1(y0 - pad)} ${f1(Math.max(...xs) + W / 2 - x0 + 2 * pad)} ${f1(Math.max(...ys) + S - y0 + 2 * pad)}" aria-hidden="true">${at.map((p, k) => draw(p[0], p[1], k)).join('')}</svg>`;
  }
  const FLIPS = { 3: 0, 8: 3, 12: 5, 15: 1, 19: 6, 23: 2, 27: 4 }; let heroTiles = null;          // (which tiles of the main menu's board turn over, and when)
  function hero() {
    if (!heroTiles) { heroTiles = D.tokens.flatMap(x => Array.from({ length: x.count }, () => ({ value: x.value, gem: !!x.gem }))); for (let i = heroTiles.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [heroTiles[i], heroTiles[j]] = [heroTiles[j], heroTiles[i]]; } }
    return picture(TornTreasure.buildBoard(D.board.shape), U, 6, (x, y, k) => { const d = FLIPS[k], at = `<g transform="translate(${f1(x)} ${f1(y)})">`;
      return `<g class="h-cell" style="--i:${k}"><polygon class="bg" points="${hexPts(x, y, U)}"/><g class="h-back${d === undefined ? '' : ' h-flipper'}"${d === undefined ? '' : ` style="--d:-${d}s"`}>${at}${sand(k, x, y)}</g></g>${d === undefined ? '' : `<g class="h-front tile" style="--d:-${d}s">${at}${mapFace(Object.assign({ piece: k % 3 }, heroTiles[k]), k)}<polygon class="ring" style="stroke:#f5a524" points="${hexPts(0, 0, U * .9)}"/></g></g>`}</g>`; }, 'hero-board');
  }
  // How to play
  const howTile = (x, { text = '', ring = '', dash, back, top } = {}) => { const y = 48, r = 24, pts = q => hexPts(x, y, q);
    return `<polygon points="${pts(r)}" fill="#2a1d14" stroke="#3d2b1d" stroke-width="2"/>` + (back ? `<polygon points="${pts(r * .8)}" fill="url(#gSand)" stroke="#5e4527" stroke-width="2.5"/><polygon points="${pts(r * .8)}" fill="url(#pSpeck)"/>` : `<polygon points="${pts(r * .8)}" fill="url(#gPlain)" stroke="#a58a58" stroke-width="2.5"/><text x="${x}" y="${y + 1}" text-anchor="middle" dominant-baseline="central" font-size="22" font-weight="900" fill="#3b2410">${text}</text>`)
      + (ring ? `<polygon points="${pts(r * .92)}" fill="none" stroke="${ring}" stroke-width="4"${dash ? ` style="${dashes(r * .92)}"` : ''}/>` : '') + (top ? `<text x="${x}" y="${y - 30}" text-anchor="middle" font-size="20">${top}</text>` : ''); };
  const ARROW = '<path d="M88 40 H108 M101 32 L109 40 L101 48" fill="none" stroke="#a8957a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>', B = COLORS[0], mid = (x, y, size, colour, s) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="${size > 38 ? 900 : 800}" fill="${colour}">${s}</text>`;
  const HOW = [() => howTile(52, { back: true, ring: B, dash: true, top: '👆' }) + ARROW + howTile(148, { text: '7', ring: B, dash: true, top: '👁' }), () => howTile(52, { text: '7', ring: B, dash: true }) + howTile(148, { text: '5', ring: B }), () => howTile(52, { text: '7', ring: B }) + mid(100, 49, 34, '#3ecf8e', '=') + howTile(148, { text: '7', ring: B }),
    () => '<rect x="14" y="16" width="52" height="52" rx="8" fill="url(#gAged)" stroke="#3ecf8e" stroke-width="4"/><path d="M46,46 L58,58 M58,46 L46,58" stroke="#b3261e" stroke-width="4.5" stroke-linecap="round" opacity=".85"/><text x="35" y="38" text-anchor="middle" dominant-baseline="central" font-size="28" font-weight="900" fill="#12306b">7</text>' + ARROW + mid(152, 46, 40, '#f5a524', '+7')];
  const stops = a => a.map((c, i) => `<stop offset="${i}" stop-color="${c}"/>`).join(''), lin = (id, ...c) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${stops(c)}</linearGradient>`;
  // the colours and patterns the tiles are filled with: once on the page, for the main menu and the board alike (scene.js: defs)
  const DEFS = `<svg width="0" height="0" aria-hidden="true" focusable="false"><defs><radialGradient id="gSand" cx="40%" cy="35%" r="80%">${stops(['#c49d64', '#8a6738'])}</radialGradient><pattern id="pSpeck" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1" fill="rgba(58,36,14,.5)"/><circle cx="10.5" cy="9" r="1.2" fill="rgba(58,36,14,.42)"/><circle cx="6" cy="13" r=".8" fill="rgba(58,36,14,.5)"/><circle cx="12" cy="2" r=".8" fill="rgba(255,232,176,.4)"/><circle cx="1.5" cy="10" r=".7" fill="rgba(255,232,176,.35)"/></pattern>`
      + lin('gPlain', '#e9d7a8', '#cdb27a') + lin('gAged', '#f1dfb0', '#d5ba80') + lin('gGold', '#fae9b0', '#e3be64') + lin('gGem', '#55435f', '#271f31') + '<radialGradient id="gGlow"><stop offset="0" stop-color="#fff2b0" stop-opacity=".95"/><stop offset=".55" stop-color="#ffc83a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc83a" stop-opacity="0"/></radialGradient>' + lin('gJewel', '#8ff5e6', '#1b9fb5') + '</defs></svg>';
  const art = {
    sand, map: mapFace, eye: () => `<text class="eye" x="0" y="${-U * .95}">👁</text>`,
    ring: (colour, dash) => `<polygon class="ring" style="stroke:${colour}${dash ? ';' + dashes(U * .9) : ''}" points="${hexPts(0, 0, U * .9)}"/>`, gone: colour => `<polygon class="gone" style="stroke:${colour}" points="${hexPts(0, 0, U * .8)}"/>`,
    square: tier => `<svg viewBox="0 0 60 60" aria-hidden="true">${squareIn(tier)}</svg>`,
    half: (x, tid, tear) => `<svg viewBox="${-U} ${-U} ${2 * U} ${2 * U}" width="100%" height="100%"><g class="tile">${mapFace(x, tid, tear)}</g></svg>`,
    chest: () => `<svg viewBox="0 0 100 100" width="100%" height="100%"><ellipse class="glow" cx="50" cy="46" rx="48" ry="36" fill="url(#gGlow)"/><g class="coins"><ellipse cx="50" cy="52" rx="30" ry="10" fill="#f5c542" stroke="#a67513" stroke-width="2"/><circle cx="38" cy="47" r="6" fill="#ffd966" stroke="#a67513" stroke-width="1.6"/><circle cx="52" cy="44" r="6.5" fill="#ffe27a" stroke="#a67513" stroke-width="1.6"/><circle cx="63" cy="48" r="5.5" fill="#ffd966" stroke="#a67513" stroke-width="1.6"/></g>`
      + '<rect x="16" y="52" width="68" height="34" rx="5" fill="#8a5a2b" stroke="#47290f" stroke-width="3"/><rect x="16" y="62" width="68" height="6" fill="#d9a33a"/><rect x="45" y="58" width="10" height="14" rx="2" fill="#f2c14e" stroke="#47290f" stroke-width="2"/><g class="lid"><path d="M16,52 L16,40 Q16,26 50,26 Q84,26 84,40 L84,52Z" fill="#9c6633" stroke="#47290f" stroke-width="3"/><rect x="16" y="42" width="68" height="6" fill="#d9a33a"/></g></svg>',
    gems(value) {
      const tile = (x, n, cap) => `<g class="tile" transform="translate(${x} 50)">${mapFace({ gem: true, value, piece: n }, n)}</g><text x="${x}" y="108" text-anchor="middle" class="cap">${cap}</text>`, sym = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" class="sym">${s}</text>`;
      return `<svg class="gempic" viewBox="0 0 360 120" role="img" aria-label="Peek a gem, flip a gem, tap a third: three gems make a gem map worth ${value}">${tile(44, 0, 'Peek')}${tile(124, 1, 'Flip')}${tile(204, 2, 'Tap a third')}${sym(84, 56, '+')}${sym(164, 56, '+')}${sym(245, 58, '=')}<svg x="268" y="14" width="76" height="76" viewBox="0 0 60 60">${squareIn('gem')}</svg><text x="306" y="64" text-anchor="middle" class="val">${value}</text><text x="306" y="108" text-anchor="middle" class="cap">Gem map</text></svg>`;
    },
    hero, mini: i => picture(TornTreasure.buildBoard(LV[i].shape), 9, 2, (x, y) => `<polygon points="${hexPts(x, y, 9 * .9)}"/>`, 'mini-board'), how: i => `<svg viewBox="0 0 200 84" aria-hidden="true">${HOW[i]()}</svg>`,
    trail: () => '<svg class="trail" viewBox="0 0 330 26" aria-hidden="true"><path d="M4 18 Q40 2 78 14 T150 12 T222 14 T286 12" fill="none" stroke="#e6c677" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9" opacity=".8"/><path d="M296 4 l20 20 m0 -20 l-20 20" stroke="#d4402f" stroke-width="5" stroke-linecap="round"/></svg>',
  };

  // ---------------- the game as the table shows it: a tile's number is known only when this seat may see it ----------------
  function read(v) {
    const o = v.old, known = new Map(o.revealed.map(r => [r.tid, r])); if (o.peeked) known.set(o.peeked.tid, o.peeked);
    const tiles = o.tokens.map(x => { const k = known.get(x.id); return { id: x.id, cell: x.cell, matched: x.matched, value: k ? k.value : null, gem: !!k && k.gem, piece: (v.gemPiece || {})[x.id] }; }), on = o.cells.map(() => -1); for (const x of tiles) if (!x.matched) on[x.cell] = x.id;
    return { v, cur: v.turn, phase: v.phase, over: !!v.over, no: v.turnCount | 0, cells: o.cells, tiles, on, T: v.t.T, F: v.t.F, F2: v.t.F2, up: v.t.revealed, peek: v.peekAt === undefined ? null : v.peekAt, matched: v.t.matched || null, banked: !!v.t.banked, found: v.matchedCount, players: v.players, slips: v.slips || [] };
  }
  const keyOf = g => [g.no, g.phase, g.up.join('.'), g.found, g.over].join('|');
  const isBot = (t, i) => !!t.bots && t.bots[i] !== undefined, name = (t, i) => (t.names || [])[i] || 'Player ' + (i + 1);
  const playing = (t, g) => !g.over && isBot(t, g.cur) && !t.v.waiting && !carded(t);          // a computer's turn being played, one move at a time
  const carded = t => !!(t.v.card || t.covering);
  const mine = (t, g) => !g.over && !isBot(t, g.cur) && t.viewer === g.cur && !t.v.waiting;          // the turn of the person at this screen
  const others = g => g.tiles.filter(x => !x.matched && !g.up.includes(x.id) && x.id !== g.T);
  const mayDig = g => g.phase === 'action' && g.players[g.cur].sets.length > 0, mayEnd = g => !g.over && ['flipped', 'gemThird', 'resolved'].includes(g.phase);
  // Pass & Play: a peeked tile hides again once the second tile is no match (two gems: it stays, for the third tile)
  const hides = g => !campaign(g.v) && g.phase === 'flipped' && g.peek !== null && g.F !== null && !(g.tiles[g.peek].gem && g.tiles[g.F].gem);
  const seenOnly = g => g.peek !== null && !g.up.includes(g.peek) && !hides(g) && !g.banked;          // is there still something on the screen for this player's eyes only?
  const setKey = (p, x) => `set-${p}-${x.ids ? x.ids[0] : x.value}`;
  const gemValue = v => (v && v.old ? (LV[v.level].tokens.find(x => x.gem) || {}).value : (D.tokens.find(x => x.gem) || {}).value);

  // Pass & Play's choices, kept on this device; the flips each player has not seen yet (kept with their numbers, through a reload)
  function pass(t) {
    if (t.v.pass) return t.v.pass;
    const p = { n: D.players.min, size: null, reminders: true, names: Array.from({ length: D.players.max }, (_, i) => 'Player ' + (i + 1)) }, s = t.keep('passplay') || {};
    if (s.reminders === false) p.reminders = false; if (D.passBoards.some(b => b.id === s.size)) p.size = s.size;
    if (s.n >= D.players.min && s.n <= D.players.max) { p.n = s.n; (s.names || []).forEach((x, i) => { if (i < D.players.max && x) p.names[i] = String(x).slice(0, 14); }); }
    return (t.v.pass = p);
  }
  const recalled = (t, g, p) => new Map(t.v.recall.filter(e => e.to.includes(p) && !g.tiles[e.tid].matched).map(e => [e.tid, e]));
  const gameKey = (t, v) => [v.level, v.campaign, v.players.length, v.old.cells.length, v.players.map(p => p.roll).join('.'), (t.names || []).join('.')].join('|');
  function noteFlips(t, g) {
    const p = g.cur; t.v.recall = t.v.recall.map(e => Object.assign({}, e, { to: e.to.filter(x => x !== p) })).filter(e => e.to.length);
    for (const tid of g.up) { const x = g.tiles[tid]; if (!x.matched && x.value !== null) t.v.recall.push({ tid, by: p, value: x.value, gem: x.gem, piece: x.piece, to: g.players.map((_, i) => i).filter(i => i !== p) }); }
    t.save('recall', { key: gameKey(t, t.view), turn: t.view.turnCount | 0, recall: t.v.recall });
  }

  // ---------------- rules reminders: once on a device in the Campaign (on the levels they name), once a game in Pass & Play ----------------
  function wanted(t, id) {
    const c = D.coach[id], v = t.view; if (!c) return false;
    if (!campaign(v)) { if (!pass(t).reminders || t.v.told.includes(id)) return false; t.v.told.push(id); return true; }
    const seen = t.keep('tips') || []; if ((c.levels && !c.levels.includes(LV[v.campaign].id)) || seen.includes(id)) return false;
    t.save('tips', seen.concat(id)); return true;
  }
  const hold = t => t.hold(!!(t.v.waiting || t.v.tip || (t.v.card && isBot(t, t.view.turn))));
  function remind(t, arg) { t.v.tip = true; hold(t); t.open('tip', arg); }
  const reminder = (t, id, ends) => !t.v.tip && wanted(t, id) && (remind(t, { id, ends }), true);
  const askGem = (t, tid) => { if (t.v.what === null && !t.v.tip && wanted(t, 'gem')) t.v.what = tid; };

  // ---------------- touches ----------------
  function endTurn(t) { const g = read(t.view); if (!campaign(t.view)) t.v.skip = seenOnly(g) ? null : g.no; t.play({ move: 'endTurn' }); }
  const endIf = (t, key) => { const g = read(t.view); if (keyOf(g) === key && mine(t, g)) endTurn(t); };          // (after a film: only if the game is still where it started)
  function release(t) { if (!t.v.waiting) return; t.v.waiting = false; hold(t); }          // the computer's End turn is made now
  const results = t => { if (t.ending && !t.v.seen) { t.v.seen = true; return true; } return false; };
  // before a touch on the table counts: does it only skip ahead, or show the results? A finished turn of a computer's ends with it
  function ready(t) {
    if (results(t)) return null; let g = read(t.view);
    if (playing(t, g)) { t.hurry(); return null; }
    if (g.over || carded(t)) return null; release(t); g = read(t.view); return mine(t, g) ? g : null;
  }
  function touchCell(t, id) {
    const g = ready(t); if (!g) return; const tid = g.on[id], other = tid >= 0 && tid !== g.T && tid !== g.F; t.v.note = '';
    if (g.phase === 'peeked' && tid === g.T) return;
    if (g.phase === 'action') { if (tid >= 0) t.play({ move: 'peek', args: { tid } }); } else if (g.phase === 'peeked') { if (tid >= 0) t.play({ move: 'flip', args: { tid } }); }
    else if (g.phase === 'flipped' && other && g.tiles[g.T].gem && g.tiles[g.F].gem) t.play({ move: 'third', args: { tid } });          // two gems: tapping a third is the consent to turn my own over
    else if (g.phase === 'gemThird' && other) t.play({ move: 'flipSecond', args: { tid } });
    else if (mayEnd(g)) endTurn(t);          // once a tile is flipped, a tap anywhere ends the turn
  }
  const touchSet = (t, i) => { const g = ready(t); if (g && mayDig(g)) t.play({ move: 'bank', args: { set: i } }); };
  const nothing = t => { if (t.front || results(t)) return; const g = read(t.view); if (playing(t, g)) t.hurry(); else if (!carded(t) && mine(t, g) && mayEnd(g)) endTurn(t); };

  // ---------------- what just happened: films, reminders, the opponent's word ----------------
  function begin(t) {
    const v = t.view, g = read(v), fresh = g.no === 0 && g.phase === 'action', kept = t.keep('recall'); t.v.slips = g.slips.slice();
    if (fresh) { t.v.card = true; hold(t); } else if (kept && kept.key === gameKey(t, v) && kept.turn <= g.no) t.v.recall = kept.recall.filter(e => g.tiles[e.tid] && !g.tiles[e.tid].matched);
  }
  function told(t, before) {
    if (!before || !before.old) { begin(t); return; }
    const a = read(before), b = read(t.view), who = b.cur, human = !isBot(t, who), key = keyOf(b);
    if (t.v.waiting && key !== t.v.waitKey) release(t);
    if (b.no !== a.no) { if (!campaign(t.view) && !a.over) noteFlips(t, a); t.v.what = null; t.v.say = ''; t.v.slips = b.slips.slice(); return; }
    if (!human && b.phase === 'peeked' && a.phase !== 'peeked') t.mark(['tile-' + b.peek, 'ring-' + b.peek], 'lift', 620);
    if (b.banked && !a.banked) {
      const now = b.players[who].sets, x = a.players[who].sets.find((s, i) => !now[i] || now[i].value !== s.value || now[i].gem !== s.gem) || {}, n = b.players[who].points - a.players[who].points, on = human && !b.over ? () => endIf(t, key) : null;
      if (human) t.v.note = `${name(t, who)} dug up treasure: +${t.view.lastBank ? t.view.lastBank.base : ''}`;
      if (!(x.value && !b.over && digFilm(t, who, n, on)) && on) on(); return;
    }
    if (b.found > a.found && b.matched) { const on = human && !b.over ? () => { if (!reminder(t, 'match', true)) endIf(t, key); } : null; if (!matchFilm(t, b, on)) { t.mark(setKey(who, b.players[who].sets[b.players[who].sets.length - 1]), 'pop', 400); if (on) reminder(t, 'match'); } return; }
    const was = a.up.concat(t.viewer === a.cur && a.T !== null ? [a.T] : []), gem = b.up.concat(t.viewer === who && b.T !== null ? [b.T] : []).find(x => !was.includes(x) && b.tiles[x].gem); if (gem !== undefined) askGem(t, gem);
  }
  // a finished turn of a computer's stays on the table until a tap; a mutter when it slipped
  function pauseBefore(mv, seat, t) {
    if (!mv || mv.move !== 'endTurn' || !t.view || t.view.over || !isBot(t, seat)) return false; const g = read(t.view), S = D.ai.slipSays;
    t.v.waiting = true; t.v.waitKey = keyOf(g); t.v.say = g.slips[seat] > (t.v.slips[seat] | 0) ? S[g.no % S.length] : ''; if (t.v.say) t.sound('slip', { after: 150 }); return true;
  }

  // ---------------- the two films ----------------
  const label = x => (x.gem ? [`💎`, { is: 'text', text: String(x.value), look: 'gw' }] : String(x.value)), k = (transform, o) => Object.assign({ transform }, o);
  // a map: both halves fly together, become the whole map, and it flies up to its player's maps
  function matchFilm(t, g, then) {
    const A = D.anim.match, meet = A.hold + A.lift + A.slide, fly = meet + A.morph + A.pause, tids = g.matched.slice(), who = g.cur, sets = g.players[who].sets, home = setKey(who, sets[sets.length - 1]), up = 'translateY(-8px) scale(1.12)'; t.v.filmed = g.no;
    return t.film('match', { value: { who, home }, ms: fly + A.fly, settle: A.settle, landed: t => t.mark(home, 'pop', 400), then, make(at) {
      const P = tids.map(i => at('cell-' + g.tiles[i].cell)), T = at(home); if (P.some(p => !p) || !T) return null;
      const n = tids.length, gem = n > 2, H = P[0].h, W = Math.sqrt(3) * .8 * (H / 2), M = { x: P.reduce((s, p) => s + p.x, 0) / n, y: P.reduce((s, p) => s + p.y, 0) / n }, order = P.map((_, i) => i).sort((a, b) => P[a].x - P[b].x), x = g.tiles[tids[0]], size = Math.max(W * (gem ? 1.7 : 1.4), 60), dx = T.x - M.x, dy = T.y - M.y, sc = T.w / size;
      const halves = tids.map((tid, i) => {
        const p = P[i], left = order.indexOf(i) === 0; let side = left ? 0 : 3, sign = left ? 1 : -1, to = { x: M.x + (left ? -1 : 1) * W * 1.12 / 2, y: M.y };
        if (gem) { const d = Math.hypot(M.x - p.x, M.y - p.y) || 1; side = ((Math.round(Math.atan2(M.y - p.y, M.x - p.x) * 180 / Math.PI / 60) % 6) + 6) % 6; sign = 1; to = { x: M.x + (p.x - M.x) / d * W * .5, y: M.y + (p.y - M.y) / d * W * .5 }; }
        return { look: 'flyer', x: p.x, y: p.y, w: H, style: { opacity: 1 }, kids: [t.art('half', [g.tiles[tid], tid], 'whole'), t.art('half', [g.tiles[tid], tid, { side, sign, seed: tids[0] }], 'torn')], moves: [
          { of: '.whole', keys: [{ opacity: 1 }, { opacity: 0 }], delay: A.hold, ms: A.lift }, { of: '.torn', keys: [{ opacity: 0 }, { opacity: 1 }], delay: A.hold, ms: A.lift }, { keys: [k('none'), k(up)], delay: A.hold, ms: A.lift, ease: 'out' },
          { keys: [k(up), k(`translate(${to.x - p.x}px,${to.y - p.y - 8}px) scale(1.12)`)], delay: A.hold + A.lift, ms: A.slide, ease: 'in' }, { keys: [{ opacity: 1 }, { opacity: 0 }], delay: meet + 40, ms: A.morph * .5 }] };
      });
      return halves.concat({ look: 'setbtn flysq ' + tierOf(x), x: M.x, y: M.y, w: size, style: { '--set': size + 'px' }, kids: [t.art('square', tierOf(x)), t.box(label(x), 'v')], moves: [
        { keys: [k('scale(.5)', { opacity: 0 }), k('scale(1.2)', { opacity: 1, offset: .6 }), k('scale(1)', { opacity: 1 })], delay: meet, ms: A.morph, ease: 'out' },
        { keys: [k('translate(0,0) scale(1) rotate(0deg)'), k(`translate(${dx * .5}px,${dy * .5 - 60}px) scale(${(1 + sc) / 2 * 1.1}) rotate(-8deg)`, { offset: .5 }), k(`translate(${dx}px,${dy}px) scale(${sc}) rotate(0deg)`)], delay: fly, ms: A.fly, ease: 'inout' }] },
      { look: 'shock', x: M.x, y: M.y, w: W * 1.3, style: { borderColor: COLORS[who] }, moves: [{ keys: [k('scale(.4)', { opacity: 0 }), k('scale(.9)', { opacity: .9, offset: .25 }), k('scale(2.1)', { opacity: 0 })], delay: meet, ms: 420, ease: 'out' }] },
      { on: 'board', moves: [{ keys: [k('none'), k('translateY(4px)'), k('none')], delay: meet, ms: 150, back: true }] });
    } });
  }
  // a map dug up: a chest opens, coins fly, and the points fly up to the score
  const DIG = (A => { const rain = A.open + A.hold, count = rain + A.rain * .5; return { rain, count, ms: Math.max(count + A.count, rain + A.rain + A.end) }; })(D.anim.dig);
  function digFilm(t, who, n, then) {
    const A = D.anim.dig;
    return t.film('dig', { value: { who }, ms: DIG.ms, then, make(at) {
      const S = at('pts-' + who), M = at('board'); if (!S || !M) return null; const K = Math.max(140, Math.min(260, .4 * Math.min(M.w, M.h))), y = M.y - K * .1, dx = S.x - M.x, dy = S.y - y;
      return [{ look: 'chest', x: M.x, y: M.y, w: K, style: { opacity: 0 }, kids: t.art('chest'), moves: [{ keys: [k('scale(.4)', { opacity: 0 }), k('scale(1.12)', { opacity: 1, offset: .6 }), k('scale(1)', { opacity: 1 })], ms: A.open, ease: 'pop' }, { of: '.lid', keys: [k('none'), k('translate(8px,-14px) rotate(-52deg)')], delay: 30, ms: A.open * .9, ease: 'pop' },
        { of: '.glow', keys: [{ opacity: 0 }, { opacity: 1 }], delay: 40, ms: A.open * .8 }, { of: '.coins', keys: [k('translateY(10px)'), k('none')], delay: 30, ms: A.open, ease: 'pop' }, { keys: [{ opacity: 1 }, { opacity: 0 }], delay: DIG.rain, ms: A.end }] }]
        .concat(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2 + .3, r = K * (.5 + (i % 3) * .14), X = Math.cos(a) * r, Y = Math.sin(a) * r; return { look: 'coin', x: M.x, y: M.y - K * .05, w: 16, moves: [{ keys: [k('translate(0,0) scale(.5)', { opacity: 0 }), k(`translate(${X * .6}px,${Y * .6 - 20}px) scale(1)`, { opacity: 1, offset: .4 }), k(`translate(${X}px,${Y + 14}px) scale(.6)`, { opacity: 0 })], delay: 40 + (i % 3) * 25, ms: 480, ease: 'out' }] }; }))
        .concat({ look: 'plus', x: M.x, y, w: 120, h: 64, kids: '+' + n, moves: [{ keys: [k('translate(0,10px) scale(.6)', { opacity: 0 }), k('translate(0,-8px) scale(1.2)', { opacity: 1, offset: .25 }), k(`translate(${dx * .6}px,${dy * .6}px) scale(1)`, { opacity: 1, offset: .75 }), k(`translate(${dx}px,${dy}px) scale(.7)`, { opacity: 0 })], delay: 60, ms: A.open + A.hold + A.rain - 60, ease: 'inout' }] });
    } });
  }

  // ---------------- the table ----------------
  function board(t, g) {
    const v = g.v, colour = COLORS[g.cur], human = !isBot(t, g.cur) && !t.v.waiting, own = g.peek !== null && human && t.viewer === g.cur && g.tiles[g.peek].value !== null && !hides(g);          // (my own peeked number stays until my turn ends)
    const seen = !campaign(v) && human && !carded(t) && !g.over ? recalled(t, g, g.cur) : new Map(), found = g.matched || [], stay = !t.filming && !(t.sheet && t.sheet.arg && t.sheet.arg.ends) && t.v.filmed !== g.no, at = i => TL.scene.hexAt([g.cells[g.tiles[i].cell].q, g.cells[g.tiles[i].cell].r]);
    // which side of a found tile is torn: the one towards its other half
    const tear = tid => { if (!found.includes(tid)) return null; const me = at(tid), rest = found.filter(i => i !== tid).map(at), x = rest.reduce((s, p) => s + p[0], 0) / rest.length - me[0], y = rest.reduce((s, p) => s + p[1], 0) / rest.length - me[1]; return { side: ((Math.round(Math.atan2(y, x) * 180 / Math.PI / 60) % 6) + 6) % 6, sign: found.length === 2 && tid === Math.max(...found) ? -1 : 1, seed: found[0] }; };
    return t.map(g.cells.map((c, id) => {
      const lost = found.find(i => g.tiles[i].cell === id); let tid = g.on[id]; if (tid < 0 && stay && lost !== undefined) tid = lost;
      const kids = tid < 0 && lost !== undefined ? [t.art('gone', colour)] : [];
      if (tid >= 0) {
        const s = seen.get(tid), up = g.up.includes(tid) && g.tiles[tid].value !== null, x = s && !up ? s : g.tiles[tid], peeking = own && tid === g.peek, shown = up || peeking || !!s, lifts = !!t.marked('tile-' + tid) && !shown;
        kids.push(t.sides(shown ? t.art('map', [x, tid, tear(tid)]) : null, t.art('sand', [tid, ...TL.scene.hexAt([c.q, c.r]).map(n => n * U)]), { key: 'tile-' + tid, up: shown, look: ['tile', up || s ? 'up' : '', s ? 'seen' : '', peeking ? 'peek' : ''].filter(Boolean).join(' ') }));
        if (up || s) kids.push(t.art('ring', up ? colour : COLORS[s.by])); else if (tid === g.peek) kids.push(t.art('ring', [colour, true], { key: 'ring-' + tid }), lifts ? t.art('eye') : null);
      }
      return t.space([c.q, c.r], { size: 1, key: 'cell-' + id, look: 'cell', kids, run: t => touchCell(t, id) });
    }), { hex: 'pointy', unit: U, pad: [Math.sqrt(3) / 2 + 4 / U, 1 + 4 / U], look: 'board' });
  }
  const order = (t, g) => { const all = g.players.map((_, i) => i), h = campaign(g.v) ? all.find(i => !isBot(t, i)) : undefined; return h === undefined ? all : [h, ...all.filter(i => i !== h)]; };
  function chips(t, g) {
    const who = t.v.waiting ? (g.cur + 1) % g.players.length : g.cur, act = !t.filming && !t.v.tip && !playing(t, g) && !carded(t) && !g.over && !isBot(t, who) && (t.v.waiting || mayDig(g)) && (t.v.waiting || t.viewer === who), f = t.filming, lit = t.sheet && t.sheet.arg && t.sheet.arg.id === 'match';
    return order(t, g).map(i => {
      const p = g.players[i], cur = i === g.cur, last = p.sets.length - 1, sets = p.sets.map((x, n) => ({ x, n })).sort((a, b) => b.x.value - a.x.value || a.n - b.n);
      return t.col([t.row([t.box(null, 'dot'), name(t, i) + (isBot(t, i) ? ' 🤖' : '')], 'nm'), t.v.say && cur && t.v.waiting ? t.text(t.v.say, 'say') : null, t.count(p.points, { key: 'pts-' + i, look: 'pts', over: f && f.name === 'dig' ? D.anim.dig.count : 1, delay: f && f.name === 'dig' ? DIG.count : 0, label: p.points + ' points' }),
        t.row(sets.length ? sets.map(({ x, n }) => { const key = setKey(i, x), o = { key, look: ['setbtn', tierOf(x), act && i === who ? 'act' : '', f && f.name === 'match' && !f.settling && f.value.home === key ? 'landing' : '', lit && cur && n === last ? 'spot' : ''].filter(Boolean).join(' '), kids: [t.art('square', tierOf(x)), t.box(label(x), 'v')] };
          return act && i === who ? t.button('', Object.assign(o, { label: `Dig this map (${x.gem ? 'gem map, ' : ''}${x.value})`, run: t => touchSet(t, n) })) : t.box(o.kids, o); }) : t.box(null, 'slot'), { look: 'sets', style: { '--n': Math.max(p.sets.length, 1) } }), act && i === who && sets.length ? t.text('Tap to dig', 'bankcap') : null, t.face(i, 'pic')],
      { look: cur ? 'chip cur' : 'chip', key: 'chip-' + i, style: { '--c': COLORS[i] } });
    });
  }
  function hint(t, g) {
    const n = name(t, g.cur), f = t.filming, worth = g.matched && g.tiles[g.matched[0]].value ? ` (${g.tiles[g.matched[0]].value})` : ''; if (g.over || (t.sheet && t.sheet.arg && t.sheet.arg.ends) || (f && f.name === 'dig')) return '';
    if (f) return isBot(t, g.cur) || t.viewer !== g.cur ? `${n} found a map${worth}!` : 'A match! The map goes up to your maps.';
    if (playing(t, g)) return { peeked: `${n} peeks at a tile (the number stays hidden).`, flipped: `${n} flips another tile.`, gemThird: `${n} flips the tile it peeked at.`, resolved: g.banked ? `${n} digs a map.` : `${n} flips ${g.F2 !== null && g.F2 !== undefined ? 'a third tile' : 'the tile it peeked at'}.` }[g.phase] || '';
    if (t.v.waiting) return (g.matched ? `${n} found a map${worth}. ` : g.banked || g.peek === null ? '' : g.up.includes(g.peek) ? `${n} tried for a gem map and missed. ` : `${n} peeked at the dashed ring and flipped the other. `) + 'Tap a tile to start your turn.';
    if (carded(t) || !mine(t, g)) return '';
    const last = g.tiles.length - g.found <= D.matching.gemSetSize;          // (one map left to find: a pair, or the three gems)
    if (g.phase === 'action') return (mayDig(g) ? last ? 'The next match ends the game, and maps you haven\'t dug score nothing. Tap a map to dig it, or a tile to peek.' : 'Tap a tile to peek — or tap one of your maps to dig it (that ends your turn).' : 'Tap a tile to peek.') + (!(last && mayDig(g)) && !campaign(g.v) && recalled(t, g, g.cur).size ? ' Ringed tiles: flipped since your last turn.' : '');
    if (g.phase === 'flipped') return g.tiles[g.F].gem && !(campaign(g.v) && !g.tiles[g.T].gem) ? campaign(g.v) ? 'Two gem pieces! Tap a third tile to go for the gem map — or End turn to leave them.' : 'A gem piece! If yours is one too, tap a third tile to go for the gem map — or tap anywhere else to end your turn.' : campaign(g.v) ? 'No match — tap anywhere to end your turn.' : 'No match — your tile is hidden again. Tap anywhere to end your turn, then show the screen to the next player.';
    return { peeked: 'Tap another tile to flip it.', gemThird: 'Flip a third tile.', resolved: g.matched ? 'Match! Your map is at the top. Tap anywhere to end your turn.' : 'Tap anywhere to end your turn.' }[g.phase] || '';
  }
  // what was just dug: the computer's own, once its turn is played, before anything of yours
  const event = (t, g) => { const b = g.v.lastBank; return t.v.waiting ? (g.banked && b ? `${name(t, b.player)} dug up treasure: +${b.base}` : '') : t.v.note; };
  function turnCard(t, g) {
    const i = g.cur, n = name(t, i), you = n === 'You';
    return t.button('', { look: 'turncard', key: 'card', style: { '--c': COLORS[i] }, do: 'ready', kids: [t.text(g.no === 0 ? `${n} ${you ? 'go' : 'goes'} first` : you ? 'Your turn' : `${n}'s turn`, 'tc-who'), t.v.note ? t.text(t.v.note, 'tc-last') : null, t.text(isBot(t, i) ? 'Tap to watch' : 'Tap to start your turn', 'tc-tap')],
      also(t) { t.v.card = false; t.v.note = ''; if (!campaign(g.v)) for (const [tid, e] of recalled(t, g, g.cur)) if (e.gem) { askGem(t, tid); break; } hold(t); } });          // (someone showed a gem: offer to say how gems work)
  }
  function screen(t) {
    const g = read(t.view), n = g.players.length, dug = event(t, g), done = g.over && !!t.ending, W = t.v.what, cell = W !== null && t.at('cell-' + g.tiles[W].cell), main = cell && t.at('main');
    return t.screen([
      t.box([
        t.row(t.row(chips(t, g), 'chips n' + n), 'bar'),
        t.row([dug && !carded(t) && !t.filming ? t.text(dug, 'event') : null, t.text(t.hints() ? hint(t, g) : '', 'hint')], 'legend'),
        t.box([t.row(board(t, g), { look: 'boardwrap', key: 'board' }),
          mayEnd(g) && mine(t, g) && !carded(t) && !t.filming && !t.v.tip ? t.button('End turn', { look: g.phase === 'gemThird' ? 'end' : 'end go', run: endTurn }) : null,
          W !== null && !t.v.tip && !g.over ? t.button(D.coach.gem.ask, { look: main && cell.y > main.y + main.h * .05 ? 'whatbtn top' : 'whatbtn', run: t => { t.v.what = null; remind(t, { id: 'gem', picture: true }); } }) : null,          // (it never lies over the tile it is about)
          carded(t) && !g.over ? turnCard(t, g) : null,
          g.over ? null : [t.menuButton('q'), t.button('Tiles', { look: 'q tiles-btn', label: 'Every tile in this game', open: 'tiles' })]], { look: 'main', key: 'main' }),
      ], 'game'),
      done && !t.filming && !t.v.seen ? t.button('See the results', { look: 'resultsbtn', run: results }) : null, done && t.v.seen ? over(t, g) : null,
    ]);
  }

  // ---------------- the end ----------------
  function outcome(t, g) {
    const e = t.ending, i = g.v.campaign; if (!campaign(g.v)) return null; const w = e.result.winners, won = w.length === 1 && w[0] === 0, news = e.news || [], all = e.campaign && e.camp ? e.campaign.status(e.camp) : [], top = news.find(x => /^Your (best yet|top three)/.test(x));
    return { won, before: !won && (all[i] || {}).state === 'beaten', opened: (news.map(x => (/^Now open: (.*)$/.exec(x) || [])[1]).find(Boolean)) || null, completed: won && all.length > 0 && all.every(x => x.state === 'beaten') && news.some(x => / beaten$/.test(x)), top: top ? top.replace(/ on .*$/, '').replace('Your best yet', won ? 'Your best yet' : 'Your closest game yet') + ' against ' + lvName(i) + '.' : null };
  }
  const small = (t, x, lost) => t.box(label(x), lost ? 'mini lost' : 'mini'), CONFETTI = ['#f5a524', '#3ecf8e', '#4f8cff', '#ff5a5f', '#f6e7b8'];
  function over(t, g) {
    const r = t.ending.result || g.v.result, o = outcome(t, g), i = g.v.campaign, W = r.winners, tie = g.v.rules.tiebreaks.find(q => r.ranking[1] && r.ranking[0][q] !== r.ranking[1][q]), next = !!o && o.won && i + 1 < LV.length;
    const why = W.length > 1 ? (W.length === g.players.length ? 'Dead heat.' : 'Shared win — every tie-break is level.') : tie && tie !== 'score' ? `Tied on score — won on ${{ sets: 'most maps found', finalPair: 'found the final map' }[tie]}.` : '';
    const title = o ? (o.won ? (o.completed ? 'Campaign complete!' : `You beat ${lvName(i)}!`) : W.length > 1 ? 'A draw — not a win.' : `${Cap(lvName(i))} wins`) : W.length > 1 ? 'Shared win!' : (/^you$/i.test(name(t, W[0])) ? 'You win!' : name(t, W[0]) + ' wins!'), sub = [why, o && !o.won && !o.before ? (i + 1 < LV.length ? 'Win outright to unlock the next level.' : 'Win outright to beat the campaign.') : ''].filter(Boolean).join(' '), none = t.text('none', 'dim');
    return t.box(t.box([t.text(title, 'h1'), sub ? t.text(sub, 'sub') : null,
      o && (o.completed || o.opened) ? [t.text(o.completed ? '🏆 Every opponent beaten' : `🔓 ${Cap(o.opened)} unlocked`, 'unlock'), t.box(Array.from({ length: 36 }, (_, n) => t.box(null, { look: 'bit', style: { left: (n * 37) % 100 + '%', background: CONFETTI[n % 5], animationDelay: ((n * 53) % 90) / 100 + 's', animationDuration: 2.2 + (n % 5) * .35 + 's', '--dx': ((n * 29) % 80) - 40 + 'px' } })), 'confetti')] : null,
      o && o.top ? t.text(o.top, 'sub top3') : null,
      t.grid(order(t, g).map(n => r.ranking.find(x => x.idx === n)).filter(Boolean).map(x => { const p = g.players[x.idx], win = W.includes(x.idx);
        return t.col([t.row([t.box(null, 'dot'), (win ? '🏆 ' : '') + name(t, x.idx)], 'pn'), t.text(String(x.score), 'total'), t.text('Dug', 'rowlab'), t.row(p.banked.length ? p.banked.map(b => small(t, b)) : none, 'tiles'), t.text('Found, not dug', 'rowlab'), t.row(p.sets.length ? p.sets.slice().sort((a, b) => b.value - a.value).map(s => small(t, s, true)) : none, 'tiles')], { look: win ? 'place win' : 'place', style: { '--c': COLORS[x.idx] } }); }), 'results'),
      t.col([next ? t.button('Next: ' + Cap(lvName(i + 1)), { look: 'big', go: { players: against(i + 1), level: LV[i + 1].id } }) : null, t.button(o ? `Play ${lvName(i)} again` : 'Play again', { look: next ? 'big alt' : 'big', do: 'again' }), t.button('Main menu', { look: 'big alt', do: 'home' })], 'over-buttons'),
    ], 'sheet over-sheet'), { look: 'page over', key: 'over' });
  }

  // ---------------- pop-ups: the menu, a reminder, Tiles, How to play ----------------
  const menu = t => ({ shade: 'backdrop', look: 'menu', kids: t.menu([t.button('Settings', { do: 'settings', shut: true }), 'engine', t.button('Main menu', { do: 'home' })]) });
  function tip(t, q) {
    const c = D.coach[q.id], fill = s => s.replace(/\{value\}/g, gemValue(t.view)), g = read(t.view), sets = g.players[g.cur].sets.map((x, n) => ({ x, n })).sort((a, b) => b.x.value - a.x.value || a.n - b.n);
    return { shade: 'tipback', look: 'tip', stay: true, by: q.id === 'match' && sets.length ? setKey(g.cur, sets[0].x) : undefined, kids: [t.text(c.title, 'h2'), q.picture ? t.art('gems', gemValue(t.view)) : null, t.text(fill(q.picture ? c.short : c.body), 'para'),
      t.button('Got it', { look: 'big', run(t) { const key = keyOf(read(t.view)); t.v.tip = false; t.close(); hold(t); if (q.ends) endIf(t, key); } })] };
  }
  const whole = (look, kids) => ({ shade: 'whole', look: 'page ' + look, stay: true, kids: { is: 'box', look: 'sheet', kids } });
  const tokensOf = v => (v && v.old ? LV[v.level].tokens : D.tokens);
  function tiles(t, from) {
    const list = tokensOf(t.view).slice().sort((a, b) => (a.gem ? 1 : 0) - (b.gem ? 1 : 0) || a.value - b.value);
    return whole('help fossils', [t.text('Tiles in this game', 'h1'), 
      list.map(x => t.row([t.text(x.gem ? '💎' : String(x.value), 'mini'), t.text('× ' + x.count, 'n')], 'frow')), t.text(`${list.reduce((n, x) => n + x.count, 0)} tiles in all`, 'total'),
      t.button('Close', from ? { look: 'big shutter', open: from } : { look: 'big shutter', close: true })]);
  }
  function print(t) {
    const list = tokensOf(t.view), gem = gemValue(t.view);
    return [`The board has ${list.reduce((n, x) => n + x.count, 0)} spaces, one tile on each. There are no pieces and no movement: you can peek at any tile.`,
      'Your first tap is a private peek (the board shows you the number — hold the device toward yourself); your second tap is a public flip. Tiles that do not match flip back at the end of your turn.',
      'After a peek you must flip another tile: you cannot dig a map once you have peeked.',
      `Matches are pairs${gem ? ' (a gem map is torn in three pieces, so it takes three)' : ''}. Only the tile you peeked can be matched, against the one you flipped. A match puts a map back together: it flies to your maps by itself and your turn ends.`,
      `A map is worth nothing until it is dug. Digging takes one map of your choice, worth the number on it${gem ? ` (a gem map is ${gem})` : ''}. Maps you never dig are worth nothing.`,
      'Digging is your whole turn, so it ends the moment the points are counted — there is no End turn tap afterwards.',
      'Who goes first is decided at random, without a screen for it; a card names them. In Pass & Play the card comes again only when a peeked tile is still showing at the end of a turn.',
      gem ? 'After you peek a gem piece and flip a gem piece, tapping a third tile is your consent to reveal your peeked piece too.' : null,
      'An opponent\'s turn is shown one move at a time: a peek (the tile lifts, the number stays hidden), then the flip, right away. Its turn stays on the board until you tap a tile — that tap starts your turn, so there is no Continue. When it finds or digs a map, the line above the board says so.',
      'Your found maps live in the scoreboard at the top, under your score — that is also where you tap one to dig it.',
      'Pass & Play: when it is your turn, the tiles the other players flipped publicly since your last turn show face up with a ring in their colour (never the tile they only peeked at).',
      'Rules reminders: the first time a match or a gem comes up, a short note says how it works. In Pass & Play they come once per game and can be switched off on the setup screen; in the Campaign each shows once on a device.',
      'Leaving a game keeps it: Continue on the Main menu (or on the Campaign / Pass & Play screen) picks it up. Starting a new game replaces it.', 'Ties go to the most maps found, then whoever found the final map.',
      'Campaign: you beat a level by winning outright (a shared win does not count). Opponents differ in how well they remember tiles (their memory fades as turns pass, and now and then they tap the wrong spot), and in how well they judge the game: which maps are worth digging, how close the end is, whether they are winning.'].filter(Boolean).map(x => '- ' + x).join('\n');
  }
  const help = t => { const gem = gemValue(t.view), card = (i, h, l) => t.col([t.art('how', i), t.text(h, 'n'), t.text(l, 'line')], 'hcard');
    return whole('help', [t.text('How to play', 'h1'),
      t.grid([card(0, '1 · Peek', 'Tap a tile. Only you see it.'), card(1, '2 · Flip', 'Tap another. Everyone sees it.'), card(2, '3 · Match', 'Same number? The two halves make a map. If not, they flip back — remember them!'), card(3, 'Or dig', 'A map scores nothing until it is dug. Instead of peeking, tap one of your maps to score its number.')], 'how'),
      gem ? t.text(`**💎 Gem maps** are torn in three pieces: match all three. Worth ${gem}.`, 'hline') : null, t.text('**🏆 Most points wins** once every tile is matched. Maps you never dig score nothing.', 'hline'),
      t.front ? null : t.button('How many tiles of each number?', { look: 'ghost', open: 'tiles', arg: 'help' }), t.fold('The fine print', t.page(print(t)), { look: 'fine' }), t.button('Close', { look: 'big', close: true })]); };

  // ---------------- the main menu, with the Campaign to its right, Pass & Play to its left and "a game in progress" below ----------------
  const against = i => [{ kind: 'human', name: 'You' }, { kind: 'bot', level: LV[i].level, name: Cap(lvName(i)) }];
  // an opponent's picture, at the table and on the card about them
  const portrait = (t, who) => { const ch = charOf(who.index); return ch && t.box(ch.face, { look: 'face', style: { '--c': ch.colour } }); };
  const levels = t => (t.front.campaign && t.front.camp ? t.front.campaign.status(t.front.camp) : LV.map((l, i) => ({ id: l.id, state: i ? 'locked' : 'open' })));
  const back = t => t.button('‹ Torn Treasure', { look: 'back', set: { page: 'home' } }), signed = n => (n > 0 ? '+' + n : n < 0 ? '−' + -n : '0');
  // Pass & Play as it is set up: the names, how many, the board
  const boardOf = p => D.passBoards.find(b => b.id === (p.size || D.passBoardByPlayers[p.n])) || D.passBoards[0];
  const dealt = t => { const p = pass(t); return { players: p.names.slice(0, p.n).map(name => ({ kind: 'human', name })), options: { board: levelAt(boardOf(p).level) } }; };
  function front(t) {
    const L = levels(t), beaten = L.filter(l => l.state === 'beaten').length, kept = t.saved && t.savedGame(), at = page => ({ set: { mode: page, page: kept ? 'resume' : page } });
    const home = () => t.box([t.library('libback'), t.grid([t.box(t.art('hero'), 'hero-art'), t.col([t.text('Torn\nTreasure', 'logo'), t.text('Peek. Flip. Match. Dig.', 'sub'), t.art('trail'),
      t.button('**Campaign**', Object.assign({ look: 'mode primary row', kids: t.row(L.map(l => t.box(null, l.state === 'beaten' ? 'pip on' : 'pip')), { look: 'pips', label: `${beaten} of ${LV.length} opponents beaten` }) }, at('campaign'))), t.button('**Pass & Play**', Object.assign({ look: 'mode' }, at('pass'))),
      t.row([t.button('How to play', { look: 'ghost', open: 'help' }), t.button('Settings', { look: 'ghost', do: 'settings' }), t.achievements('ghost')], 'ghostrow')], 'hero-menu')], 'sheet hero'), t.credits()], 'page home');
    const resume = () => { const s = kept.state, camp = campaign(s), other = camp !== (t.v.mode === 'campaign') ? (camp ? 'Campaign ' : 'Pass & Play ') : '', names = kept.players.map((p, i) => p.name || 'Player ' + (i + 1));
      return [back(t), t.text(t.v.mode === 'campaign' ? 'Campaign' : 'Pass & Play', 'h1'), t.text(`You have a ${other}game in progress.`, 'sub'), t.button('Continue this game', { note: camp ? `${Cap(lvName(s.campaign))} · you ${s.players[0].points}, ${lvName(s.campaign)} ${s.players[1].points}` : `${s.players.map((p, i) => `${names[i]} ${p.points}`).join(' · ')} · ${s.cells.length} tiles`, look: 'mode resume', do: 'continue' }),
        t.button('Start a new game', { note: 'It replaces the game in progress.', look: 'mode', set: { page: t.v.mode } })]; };
    const opponents = () => { const next = L.findIndex(l => l.state === 'open'); return [back(t), t.row(t.text('Campaign', 'h1'), 'camp-head'), t.col(LV.map((l, i) => { const s = L[i].state, open = s !== 'locked', ch = charOf(i), tops = t.front.campaign ? t.front.campaign.tops('level:' + l.id) : [];
      return t.button('', { look: ['lvl', open ? '' : 'locked', s === 'beaten' ? 'done' : '', i === next ? 'next' : ''].filter(Boolean).join(' '), key: 'level-' + i, go: open ? { players: against(i), level: l.id } : undefined, kids: [t.art('mini', i), t.col([t.text(Cap(lvName(i)), 'lv-name'), t.text(TL.rivals.name(l.level) + (ch ? ' · ' + ch.what : ''), 'lv-rank'), tops.length ? t.row(tops.map((x, n) => t.text(`**${n + 1}.** ${signed(x.diff)} *(${x.me}–${x.them})*`, 'lv-top')), 'lv-tops') : null], 'lv-text'), t.box(s === 'beaten' ? t.text('✓ Beaten', 'pill ok') : open ? null : t.text('🔒', { look: 'lockmsg', label: 'Locked' }), 'state')] }); }), 'levels')]; };
    const passing = () => { const p = pass(t), kept = t => t.save('passplay', p), to = (name, v) => ({ run: t => { p[name] = v; kept(t); } }), size = boardOf(p), big = LV[levelAt(size.level)];
      return [back(t), t.text('Pass & Play', 'h1'), t.setUp({
        who: { note: { here: 'Pass the device around the table.' } },
        asks: [
          { ask: 'Who plays?', kids: [t.pick(p.n, Array.from({ length: D.players.max - D.players.min + 1 }, (_, n) => [n + D.players.min, n + D.players.min + ' players']), n => to('n', n), { name: 'n' }),
            Array.from({ length: p.n }, (_, i) => t.row([t.box(null, { look: 'dot', style: { background: COLORS[i] } }), t.field(p.names[i], (t, x) => { p.names[i] = x.slice(0, 14); kept(t); }, { max: 14, label: 'Name of player ' + (i + 1), key: 'name-' + i })], 'seatrow'))] },
          { ask: 'Board size', kids: t.pick(size.id, D.passBoards.map(b => [b.id, b.name, { note: tilesIn(LV[levelAt(b.level)]) + ' tiles' }]), id => to('size', id), { name: 'size' }),
            note: `${p.size ? 'The size you chose.' : `Picked for ${p.n} players.`} Bigger boards have more tiles to remember${big.tokens.some(x => x.gem) ? ', and gem maps' : ' (and no gem maps)'}.` },
        ],
        more: { now: ['Rules reminders ' + (p.reminders ? 'on' : 'off')], asks: [{ ask: 'Rules reminders', kids: t.pick(p.reminders, [[true, 'On'], [false, 'Off']], on => to('reminders', on), { small: true, name: 'reminders' }), note: 'A short note the first time a match or a gem comes up. Turn it off once everyone knows the rules.' }] },
        play: dealt, word: 'Deal the tiles', look: 'big',
      })]; };
    const P = { campaign: opponents, pass: passing, resume }[t.v.page];
    return t.screen([t.box(P ? t.box(t.box(P(), 'sheet wide'), { look: 'page', key: 'page-' + t.v.page }) : home(), { look: 'view', key: 'view' })]);
  }

  return {
    who: { here: true, online: true },
    versus: { now: true, start: dealt },          // (Play online: a friend takes a seat, in the game as it is set up)
    css: TornTreasureTheme, defs: DEFS, art, screen, front, sheets: { menu, tip, tiles, help }, rivals: { art: portrait, clear: ['chip', 'legend', 'q', 'end'], look: 'who', shade: 'backdrop' }, tips: false, autoMoves: false, hints: 'look-',
    line: t => { const g = read(t.view); return [event(t, g), hint(t, g)]; },          // (the words above the board, for the tests)
    won: t => { if (!t.ending || !t.v.seen) return null; const g = read(t.view), o = outcome(t, g), W = (t.ending.result || g.v.result).winners; return { key: 'end', back: '#9a5f18', lost: !!o && !o.won, words: o ? (o.completed ? 'Campaign complete!' : 'You win!') : W.length > 1 ? 'A shared win!' : (/^you$/i.test(name(t, W[0])) ? 'You win!' : name(t, W[0]) + ' wins!'), note: o && o.opened ? `${Cap(o.opened)} unlocked` : undefined }; },
    vars: () => ({ page: 'home', mode: 'campaign', card: false, waiting: false, waitKey: '', note: '', say: '', slips: [], what: null, tip: false, told: [], recall: [], filmed: -1, seen: false }),
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, pass: { x: -1, y: 0 }, resume: { x: 0, y: 1 } }, at: t => (t.front ? t.v.page : null) },
    after: (t, m, before) => told(t, before), fresh: told, nothing, pauseBefore,
    // Pass & Play: when nothing private is left on the screen, the next player simply taps; the card comes for who goes first, and whenever a peeked tile could still be seen
    cover: t => { const g = read(t.view), s = t.v.skip; return !(!campaign(t.view) && s !== null && s !== undefined && (g.no === s + 1 || g.no === s)); },
    settings: ['sound', { use: 'hints', key: 'look-hints', note: 'Auto shows them until you have finished one game.' }, { use: 'again', run: () => TL.store('fossil-frenzy').del('look-tips') }],
    resets: [{ id: 'campaign', note: 'The opponents you beat, and your top three against each' }, { id: 'game', keys: ['look-recall'] }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'Prompts, and the names and board of Pass & Play', keys: ['look-hints', 'look-games-finished', 'look-passplay'] }],
  };
})();

;
/* ==== games/fossil-frenzy/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). One gold for each opponent of the Campaign (Patrick, December 31, 2026); a draw is no win: the campaign says who is beaten.
// Platinum and the extra one: why these, NOTES.md.
(() => {
  const A = TL.achievements, orHarder = TL.rivals.orHarder('skilled'), me = (s, x) => s.players[x.seat], of = (x, k) => (x.memo[x.seat] || {})[k] || 0, won = (x, level) => x.over && A.beat(level, x);
  A.define('fossil-frenzy', A.ladder([['beginner', 'Pip'], ['novice', 'Captain Barnaby Gull'], ['normal', 'Rosa'], ['challenging', 'Professor Odessa Finch'], ['master', 'the Sand Sphinx']]).concat([
    { id: 'all-dug', tier: 'platinum', title: 'No map left behind', text: `Beat an opponent on ${orHarder} with every map you found dug up.`, end: true, when: (s, x) => won(x, 'skilled') && !me(s, x).sets.length },
    { id: 'landslide', tier: 'platinum', title: 'Landslide', text: `Beat an opponent on ${orHarder} by 20 points or more.`, end: true, when: (s, x) => won(x, 'skilled') && s.players.every((p, i) => i === x.seat || me(s, x).points - p.points >= 20) },
    { id: 'crown-jewels', tier: 'platinum', title: 'Crown jewels', text: 'Dig up a gem map on each of the four boards that have them: levels 2 to 5 of the Campaign.', of: 4,
      each: (s, x) => (A.against(x) && me(s, x).banked.some(b => b.gem) ? GAME_DATA.campaign.levels[s.level].id : null) },
    { id: 'one-basket', tier: 'platinum', title: 'All eggs in one basket', text: `Beat an opponent on ${orHarder} after holding three maps at once that you had not dug up yet.`, end: true, when: (s, x) => won(x, 'skilled') && of(x, 'held') >= 3 },
    { id: 'hot-trail', tier: 'extra', title: 'Hot trail', text: 'Find a map on three of your turns in a row.', when: (s, x) => of(x, 'trail') >= 3 },
  ]), {
    // the most maps each player has held at once, and on how many of their turns in a row they have found one
    watch: (memo, s, was, x) => {
      const m = memo[x.seat] || (memo[x.seat] = {}), now = s.players[x.seat];
      m.held = Math.max(m.held || 0, now.sets.length); if (now.poppedSets > was.players[x.seat].poppedSets) { m.trail = (m.trail || 0) + 1; m.hit = true; }
      if (x.move === 'endTurn') { if (!m.hit) m.trail = 0; m.hit = false; }
    },
  });
})();

;
/* ==== games/fossil-frenzy/game.js ==== */
/* =====================================================================
   Torn Treasure on the engine (roadmap step 2). The table, the hex board, the tiles, taps, the menu, the new-game
   screen, tips, sounds, the end screen, Undo, online play and watching are the engine's. This file is the rules,
   on the engine's zones (a hex grid zone of face-down tiles; peeks are private, flips public) and turns, with every
   number from GAME_DATA (data.js: the original game's data block, byte for byte).
   The rules are the original game's exactly: the same seed lays the same board and rolls the same first player.
   The computer opponents are the original game's own (bots.js, byte for byte); what each one remembers is kept in the
   state (s.minds), so it saves, undoes and goes online with the game, and it learns only what its seat saw.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL, D = GAME_DATA, P = FossilFrenzyPieces, Z = TL.zones;
  const LEVELS = D.campaign.levels;
  const levelIndexOf = id => LEVELS.findIndex(l => l.id === id);
  const kindId = t => (t.gem ? 'gem-map-' : 'map-') + t.value;

  // ---------------- the original game's random numbers (its bots keep their own generator, saved with them) ----------------
  function mulberry32(seed) {
    let a = seed >>> 0;
    const next = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.getState = () => a; next.setState = v => { a = v >>> 0; };
    return next;
  }

  // ---------------- the board: the original game's shapes, spaces in reading order ----------------
  function buildBoard(shapeId) {
    const sh = D.shapes[shapeId], keep = new Set(), key = (x, y, z) => x + ',' + y + ',' + z;
    if (sh.triangle) { for (let x = 0; x < sh.triangle; x++) for (let z = 0; x + z < sh.triangle; z++) keep.add(key(x, -x - z, z)); }
    else {
      const R = sh.radius;
      for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { const y = -x - z; if (Math.abs(y) <= R) keep.add(key(x, y, z)); }
      for (const c of sh.remove || []) keep.delete(key(...c));
      for (const c of sh.add || []) keep.add(key(...c));
    }
    const cells = [...keep].map(k => k.split(',').map(Number)).map(([x, , z]) => ({ q: x, r: z }));
    cells.sort((a, b) => a.r - b.r || a.q - b.q);
    cells.forEach((c, i) => { c.id = i; });
    return cells;
  }
  const levelOf = s => LEVELS[s.level];
  const cellKey = c => c.q + ',' + c.r;

  // ---------------- small queries ----------------
  const tile = (s, tid) => s.tiles[tid];                                    // { uid, value, gem }
  const matched = (s, tid) => Z.where(s, tile(s, tid).uid) !== 'dig-site';
  const unmatched = (s, tid) => tid >= 0 && tid < s.tiles.length && !matched(s, tid);
  const unmatchedIds = s => s.tiles.map((t, i) => i).filter(i => !matched(s, i));
  const hiddenOthers = s => unmatchedIds(s).filter(i => !s.t.revealed.includes(i) && i !== s.t.T);
  const cellOfTid = (s, tid) => s.cells[tid];                                // tid i lies on space i (the original game's layout)
  const target = (s, tid) => 'cell:dig-site:' + cellOfTid(s, tid);
  const cur = s => s.players[s.turn];
  const canBank = s => s.phase === 'action' && cur(s).sets.length > 0;

  // ---------------- what each seat's computer brain learns (the original game's events) ----------------
  function brain(m, seat, dials) {
    const rng = mulberry32(1); if (m.rngState !== null && m.rngState !== undefined) rng.setState(m.rngState);
    const b = Bots.create({ seat, profile: dials || m.profile || 'expert', rng });
    b.facts = new Map(m.facts); b.gone = Object.assign({}, m.gone); b.lost = new Set(m.lost); b.turnIx = m.turnIx | 0; b.slips = m.slips | 0;
    return b;
  }
  const mindOf = b => Object.assign(b.save(), { slips: b.slips });
  function tell(s, ev) {
    for (const k of Object.keys(s.minds)) { const b = brain(s.minds[k], +k); b.onEvent(ev); const m = mindOf(b); m.profile = s.minds[k].profile; s.minds[k] = m; }
  }

  // ---------------- the turn ----------------
  function beginTurn(s) {
    s.t = { T: null, F: null, F2: null, revealed: [], peeked: null };
    s.phase = 'action';
    tell(s, { type: 'turn', actor: s.turn });
  }
  function reveal(s, tid, step) {
    const t = tile(s, tid);
    s.t.revealed.push(tid);
    Z.flip(s, t.uid, 'up');
    tell(s, { type: 'reveal', actor: s.turn, tid, cell: tid, value: t.value, gem: t.gem, step });
  }
  function popSet(s, tids) {
    const p = cur(s), seat = s.turn;
    for (const tid of tids) Z.move(s, tile(s, tid).uid, Z.at('maps', seat), { face: 'up' });
    const t0 = tile(s, tids[0]);
    p.sets.push({ value: t0.value, gem: t0.gem, size: tids.length, ids: tids.slice() });
    p.poppedSets++; s.lastPopper = seat; s.matchedCount += tids.length;
    s.t.matched = tids.slice();
    tell(s, { type: 'match', actor: seat, tids: tids.slice(), value: t0.value, gem: t0.gem });
    s.phase = 'resolved';
    if (s.matchedCount === s.tiles.length) finish(s);
  }
  function peek(s, tid) {
    if (s.phase !== 'action') return 'peek first, before anything else this turn';
    if (!unmatched(s, tid)) return 'that tile is already matched';
    s.t.T = tid; s.t.peeked = tid; s.phase = 'peeked';
    Z.peek(s, tile(s, tid).uid, s.turn);
    const t = tile(s, tid);
    tell(s, { type: 'peek', actor: s.turn, tid, cell: tid, value: t.value, gem: t.gem });
  }
  function flipOther(s, tid) {
    if (s.phase !== 'peeked') return 'peek at a tile first';
    if (tid === s.t.T || !unmatched(s, tid)) return 'flip a different tile';
    s.t.F = tid; reveal(s, tid, 'other'); s.phase = 'flipped';
  }
  function flipOwn(s) {
    if (s.phase !== 'flipped') return 'you cannot turn your peeked tile over now';
    const T = tile(s, s.t.T), F = tile(s, s.t.F);
    reveal(s, s.t.T, 'own');
    if (!T.gem && !F.gem && T.value === F.value) return popSet(s, [s.t.T, s.t.F]);
    if (T.gem && F.gem && hiddenOthers(s).length > 0) { s.phase = 'gemThird'; return; }
    s.phase = 'resolved';
  }
  function flipSecond(s, tid) {
    if (!(s.phase === 'gemThird' && hiddenOthers(s).length > 0)) return 'there is no third tile to flip';
    if (!hiddenOthers(s).includes(tid)) return 'flip a tile that is still face down';
    s.t.F2 = tid; reveal(s, tid, 'second');
    if (tile(s, tid).gem) popSet(s, [s.t.T, s.t.F, tid]); else s.phase = 'resolved';
  }
  function bank(s, i) {
    if (!canBank(s)) return 'you can only dig up a map instead of peeking';
    const p = cur(s), set = p.sets[i]; if (!set) return 'there is no such map';
    const sc = s.rules.scoring, base = sc.setPoints === 'tile-number' ? set.value : sc.setPoints;
    s.lastBank = { player: s.turn, value: set.value, gem: set.gem, base, total: base, setsLeft: p.sets.length - 1 };
    p.points += base; p.sets.splice(i, 1); p.banked.push({ value: set.value, gem: set.gem, base });
    for (const tid of set.ids) Z.move(s, tile(s, tid).uid, Z.at('dug', s.turn), { face: 'up' });
    s.tokens[s.turn].points = p.points;
    s.t.T = null; s.t.peeked = null; s.t.banked = true;
    s.phase = 'resolved';
  }
  function endTurn(s) {
    if (s.over) return;
    if (!['flipped', 'gemThird', 'resolved'].includes(s.phase)) return 'peek and flip first (or dig up a map)';
    const z = s.zones['dig-site']; z.shown = {}; z.seen = {};          // every tile left on the board lies face down again; peeks are forgotten (by the screen)
    TL.turns.next(s);
    beginTurn(s);
  }
  function finish(s) {
    s.over = true; s.phase = 'over';
    const st = s.players.map((p, i) => ({ idx: i, score: p.points, sets: p.poppedSets, finalPair: s.lastPopper === i ? 1 : 0, stranded: p.sets.length }));
    const keys = s.rules.tiebreaks, cmp = (a, b) => { for (const k of keys) if (a[k] !== b[k]) return b[k] - a[k]; return 0; };
    const ranking = st.slice().sort(cmp), winners = ranking.filter(r => cmp(r, ranking[0]) === 0).map(r => r.idx);
    s.result = { ranking, winners, winner: winners.length === 1 ? winners[0] : undefined, standings: st };
  }

  // ---------------- the original game's public view, for its computer opponents ----------------
  function oldView(s, idx) {
    const L = levelOf(s), seen = new Map();
    for (const tid of s.t.revealed) seen.set(tid, tile(s, tid).value);
    const status = { phase: s.phase, canPeek: s.phase === 'action' && unmatchedIds(s).length > 0, canBank: canBank(s), canFlipOwn: s.phase === 'flipped',
      canFlipSecond: s.phase === 'gemThird' && hiddenOthers(s).length > 0, canEnd: !s.over && ['flipped', 'gemThird', 'resolved'].includes(s.phase) };
    return {
      n: s.players.length, me: idx, current: s.turn, phase: s.phase, over: s.over, rules: s.rules, die: D.die, turnNo: s.turnCount,
      setPair: D.matching.pairSize, setGem: D.matching.gemSetSize, kinds: L.tokens,
      cells: s.board,
      tokens: s.tiles.map((t, i) => ({ id: i, cell: i, matched: matched(s, i) })),
      tokensLeft: s.tiles.length - s.matchedCount,
      revealed: s.t.revealed.map(tid => ({ tid, value: seen.get(tid), gem: tile(s, tid).gem })),
      T: idx === s.turn ? s.t.T : null, F: s.t.F,
      peeked: idx === s.turn && s.t.peeked !== null ? { tid: s.t.peeked, value: tile(s, s.t.peeked).value, gem: tile(s, s.t.peeked).gem } : null,
      players: s.players.map((p, i) => ({ idx: i, sets: p.sets.map(x => ({ value: x.value, gem: x.gem, size: x.size })), points: p.points })),
      status: idx === s.turn ? status : null,
    };
  }
  // the five opponents (modules/rivals.js): one player, whose skills (its `ai` in data.js) are the dials
  const CH = typeof TornTreasureCharacters !== 'undefined' ? TornTreasureCharacters : {}, Cap = x => x[0].toUpperCase() + x.slice(1);
  const Rivals = TL.rivals.make({ beginner: D.beginner, campaign: LEVELS.map(l => Object.assign({}, l, CH[l.id], { name: (CH[l.id] || { name: l.id }).name, what: CH[l.id] && Cap(CH[l.id].what) })),
    points: (v, seat) => v.old.players[seat].points, goal: D.talk.goal,          // (what they react to and how they look: the score, and how far ahead somebody is)
    // the bars on the card about them: how well it remembers, how seldom it taps any old tile, and how well it weighs what it knows
    skills: [{ name: 'Memory', of: d => d.memory / 10 }, { name: 'Focus', of: d => 1 - (d.wander || 0) }, { name: 'Judgment', of: d => ['selfAwareness', 'valueSense', 'leadSense', 'endSense', 'setsSense', 'gemSense'].reduce((n, k) => n + d[k], 0) / 60 }] });
  const choose = (v, dials) => {
    const seat = v.old.me, b = brain(v.minds[seat], seat, dials), a = b.decide(v.old);          // its own memory and the public view, nothing else
    if (!a) return null;
    return { move: a.type, args: Object.assign(a.tid !== undefined ? { tid: a.tid } : a.set !== undefined ? { set: a.set } : {}, { mind: mindOf(b) }) };
  };
  // a computer's move carries what its brain now remembers (its memory fades and slips as it thinks)
  const withMind = fn => (s, a = {}, ctx = {}) => { if (a.mind && s.minds[ctx.seat] && a.mind.seat === ctx.seat) { const m = Object.assign({}, a.mind); m.profile = s.minds[ctx.seat].profile; s.minds[ctx.seat] = m; } return fn(s, a, ctx); };

  // ---------------- the screen ----------------
  const gemValue = s => { const g = levelOf(s).tokens.find(t => t.gem); return g ? g.value : 0; };
  const nameOf = (names, i) => names[i] || 'Player ' + (i + 1);
  const BOARDS = D.passBoards.map(b => [levelIndexOf(b.level), b.name]);
  // the campaign is you against one computer opponent; any other seating is Pass & Play on a board of your choice
  const campaignSeating = ps => ps.length === 2 && ps[0].kind === 'human' && ps[1].kind === 'bot';
  // every finished campaign game goes on that level's top three (Patrick Dec 24): by point difference, then your points, then first
  const tops = s => ({ ['level:' + LEVELS[s.campaign].id]: { entry: { diff: s.players[0].points - s.players[1].points, me: s.players[0].points, them: s.players[1].points }, o: { keep: 3, by: ['diff', 'me'] } } });

  const Game = TL.defineGame({
    id: 'fossil-frenzy', version: 2,
    title: D.theme.title, tagline: 'Peek, flip and put torn treasure maps back together',
    credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: D.players.min, max: D.players.max },
    components: P.components, faces: P.faces, layout: P.layout,
    theme: 'sand', privateTurns: true,
    coverText: 'Peeks are private: only the player whose turn it is should see the screen.',
    ...Rivals.game,
    options: [{ id: 'board', label: 'Board', choices: BOARDS, default: n => levelIndexOf(D.passBoards.find(b => b.id === D.passBoardByPlayers[n]).level), when: ps => !campaignSeating(ps),
      note: v => { const L = LEVELS[v]; return L.tokens.reduce((k, t) => k + t.count, 0) + ' tiles' + (L.tokens.some(t => t.gem) ? ', with gem maps' : ''); } }],
    // the campaign (engine campaign screens): five opponents, each on its own board; beat one outright to open the next
    campaign: { title: 'Campaign', linear: true, when: campaignSeating, levels: LEVELS.map((l, i) => ({ id: l.id, name: (CH[l.id] || { name: l.id }).name, blurb: `Level ${i + 1} · ${l.tokens.reduce((k, t) => k + t.count, 0)} tiles${l.tokens.some(t => t.gem) ? ', with gem maps' : ''}` })) },
    campaignResult: s => (s.campaign === null || s.campaign === undefined ? {} : s.result.winners.length === 1 && s.result.winners[0] === 0
      ? { beat: LEVELS[s.campaign].id, records: { ['level:' + LEVELS[s.campaign].id]: s.players[0].points }, tops: tops(s) } : { tops: tops(s) }),
    // an old map in the sand: paper, sand and brass
    soundBook: ({ noise, wood, metal, pluck, at }) => ({
      peek: { level: 1.52, v: [noise(.09, .4, { bp: [1500, 3300], q: 1.1, a: .03 }), noise(.05, .3, { bp: 5200, q: 1.2, a: .02 })], cents: 160, db: 1.5 },
      // the torn edges meet, and the map is whole
      match: { level: 0.93, v: [noise(.05, .5, { bp: [2600, 3900], q: 1, a: .015 })].concat(at(.07, [noise(.04, .7, { lp: 4200, hp: 400 })]), pluck(7, .5, .3, .09), pluck(12, .6, .3, .1)), room: 'cue' },
      gem: { level: 0.63, v: pluck(12, .5, .24).concat(pluck(19, .6, .24, .05), pluck(24, .8, .24, .1), [0, .07, .13].flatMap((t, i) => at(.1 + t, metal(3100 + i * 420, .4, .07)))), room: 'cue' },
      // the chest: a spade in the sand, then the brass latch, and coins
      bank: { level: 0.71, v: [noise(.16, .4, { bp: [900, 2100], q: .8, a: .03 })].concat(at(.17, wood(300, .12, .5)), at(.17, metal(1300, .16, .2)), [.27, .33, .4, .46].flatMap((t, i) => at(t, metal(2100 + (i * 3 % 4) * 260, .22, .12)))), cents: 40, db: 1, room: 'cue' },
      slip: { level: 0.63, v: [noise(.42, .5, { bp: [2700, 1100], q: .7, a: .08 }), noise(.2, .25, { bp: 5200, q: 1, a: .05 })], cents: 120, db: 1.5 },
    }),
    tokens: { points: { label: 'Points', colour: '#f5a524' } },
    get art() {
      const pick = id => P.components.find(c => c.id === id);
      const t = (id, x, y, face) => `<g transform="translate(${x} ${y})">${P.faces[face](pick(id), 1).replace(/^<svg[^>]*>/, '<svg x="-17.3" y="-20" width="34.6" height="40" viewBox="-17.3 -20 34.6 40">')}</g>`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 110"><rect width="200" height="110" rx="10" fill="#c9a96a"/>${t('map-7', 52, 55, 'sand')}${t('map-7', 88, 34, 'map')}${t('map-7', 124, 55, 'map')}${t('gem-map-12', 160, 34, 'map')}${t('map-2', 88, 76, 'sand')}${t('map-3', 160, 76, 'sand')}</svg>`;
    },
    help: [
      '1 · Peek: tap a tile of sand. Only you see the half map under it.',
      '2 · Flip: tap another tile. Everyone sees it.',
      '3 · Match: the same number? The two halves make a map, and it goes to your maps. If not, they lie face down again at the end of your turn: remember them!',
      'Or dig: a map scores nothing until it is dug up. Instead of peeking, tap one of your maps to score its number. Digging is your whole turn.',
      '💎 Gem maps are torn in three pieces: peek a gem, flip a gem, then tap a third tile. Three gems make a gem map; otherwise they all lie face down again.',
      '🏆 Most points wins once every tile is matched. Maps you never dig score nothing. Ties go to the most maps found, then whoever found the last map.',
      `The fine print:\n• After a peek you must flip another tile: you cannot dig a map once you have peeked.\n• Only the tile you peeked can be matched, against the one you flipped.\n• Who goes first: everyone rolls a die (a repeated number is rolled again); the highest roll starts.\n• Computer opponents remember the tiles they see, and forget as turns pass: ${TL.rivals.name('casual')} forgets fast, ${TL.rivals.name('master')} hardly ever. Now and then they tap the wrong spot.`,
    ].join('\n\n'),
    tips: {
      start: 'Tap a tile to peek at it: only you see it. Then tap another to flip it for everyone.',
      peeked: 'Now flip another tile. If it matches your peek, the map is yours.',
      match: D.coach.match.title + ' ' + D.coach.match.body,
      gem: D.coach.gem.title + ': ' + D.coach.gem.body.replace('{value}', '12'),
    },

    setup(o) {
      const opt = (o.options || {}).board, camp = typeof o.level === 'string' ? levelIndexOf(o.level) : -1;          // o.level: a campaign level's id (the engine's campaign screen)
      const level = camp >= 0 ? camp : Number.isInteger(o.level) ? o.level : Number.isInteger(opt) && LEVELS[opt] ? opt : levelIndexOf(D.passBoards.find(b => b.id === D.passBoardByPlayers[o.seats]).level);
      const L = LEVELS[level], n = o.seats;
      const s = { rng: o.seed >>> 0, level, campaign: camp >= 0 ? camp : null, rules: D.rules, over: false, result: null, matchedCount: 0, lastPopper: -1, lastBank: null, minds: {}, tokens: {} };
      Rivals.setup(s, o);          // (the same again, under the name the engine's rivals know: s.camp)
      const random = TL.random(s);
      s.board = buildBoard(L.shape);
      s.cells = s.board.map(cellKey);
      // the tiles, shuffled as the original game shuffles them
      let values = [];
      for (const t of L.tokens) for (let i = 0; i < t.count; i++) values.push({ value: t.value, gem: !!t.gem });
      if (values.length !== s.cells.length) throw new Error(L.id + ': ' + values.length + ' tiles for ' + s.cells.length + ' spaces');
      random.shuffle(values);
      const seenKind = {};
      s.tiles = values.map(v => { const k = kindId(v); seenKind[k] = (seenKind[k] || 0) + 1; return { uid: TL.components.uid(k, seenKind[k]), value: v.value, gem: v.gem }; });
      // the table
      Z.make(s, 'dig-site', { kind: 'grid', face: 'down' });
      s.zones['dig-site'].grid = { type: 'hex', cells: s.cells.slice() };
      s.tiles.forEach((t, i) => Z.add(s, 'dig-site', t.uid, { cell: s.cells[i] }));
      Z.make(s, 'die', { kind: 'area' });
      for (let i = 0; i < n; i++) { Z.make(s, Z.at('maps', i), { kind: 'area', face: 'up', owner: i }); Z.make(s, Z.at('dug', i), { kind: 'pile', face: 'up', owner: i }); s.tokens[i] = { points: 0 }; }
      // who starts: everyone rolls; a duplicate roll is rolled again by whoever rolled it second; highest goes first
      s.players = [...Array(n).keys()].map(() => ({ roll: 0, sets: [], banked: [], points: 0, poppedSets: 0 }));
      const used = new Set();
      for (const p of s.players) { let r, guard = 0; do { r = random.die(D.die.sides); } while (used.has(r) && ++guard < 1000); used.add(r); p.roll = r; }
      s.firstPlayer = s.players.reduce((b, p, i) => (p.roll > s.players[b].roll ? i : b), 0);
      TL.turns.start(s, n, { first: s.firstPlayer });
      s.t = { T: null, F: null, F2: null, revealed: [], peeked: null }; s.phase = 'action';
      // a brain for every seat (only a computer seat uses its own), each with the generator the original game gave its bots
      const rng0 = mulberry32((o.seed || 1) * 7919 + 13);
      const bots = o.players ? o.players.map(p => p.kind === 'bot') : Array(n).fill(true);
      for (let i = 0; i < n; i++) {
        const r = bots[i] ? mulberry32(Math.floor(rng0() * 4294967296)) : mulberry32(TL.seedFrom('mind' + i + ':' + o.seed));
        const b = Bots.create({ seat: i, profile: 'expert', rng: r });
        s.minds[i] = Object.assign(mindOf(b), { profile: null });
      }
      return s;
    },
    active: s => (s.over ? [] : [s.turn]),
    result: s => s.result,
    viewFor(s, seat) {
      const v = Z.view(s, seat, Game);
      const own = s.minds[seat];
      delete v.tiles; delete v.minds;
      v.t = Object.assign({}, s.t, { T: seat === s.turn ? s.t.T : null, peeked: seat === s.turn ? s.t.peeked : null });
      v.old = oldView(s, seat);
      if (s.campaign !== null && s.campaign !== undefined) v.camp = s.campaign;          // (the name the engine's rivals know it by; also in a game saved before there were any)
      if (own) v.minds = { [seat]: own };          // (a seat's own brain: what it saw and remembers)
      // for the table: which tile is being peeked at (everyone sees the hand go to it, not what is under it), how often each
      // computer has slipped (its tell), and which piece of a gem map each gem now in view is (its torn section)
      v.peekAt = s.t.peeked === undefined ? null : s.t.peeked;
      v.slips = Object.keys(s.minds).map(k => (s.minds[k] && s.minds[k].slips) | 0);
      const inView = s.t.revealed.concat(seat === s.turn && s.t.peeked !== null && s.t.peeked !== undefined ? [s.t.peeked] : []);
      v.gemPiece = {}; for (const tid of inView) if (tile(s, tid).gem) v.gemPiece[tid] = s.tiles.filter((t, i) => t.gem && i < tid).length % 3;
      return v;
    },

    moves: {
      // the original game's own moves (the computer opponents make these)
      peek: withMind((s, a) => peek(s, a.tid | 0)),
      flipOther: withMind((s, a) => flipOther(s, a.tid | 0)),
      flipOwn: withMind(s => flipOwn(s)),
      flipSecond: withMind((s, a) => flipSecond(s, a.tid | 0)),
      bank: withMind((s, a) => bank(s, a.set | 0)),
      endTurn: withMind(s => endTurn(s)),
      // a person's taps: the flip takes a pair at once; with two gems, tapping a third tile is the consent to turn your own gem over
      flip: (s, a) => { const r = flipOther(s, a.tid | 0); if (r) return r; const T = tile(s, s.t.T), F = tile(s, s.t.F); if (!T.gem && !F.gem && T.value === F.value) return flipOwn(s); },
      third: (s, a) => { const T = tile(s, s.t.T), F = s.t.F === null ? null : tile(s, s.t.F); if (s.phase !== 'flipped' || !T.gem || !F || !F.gem) return 'a third tile is only for two gems'; if (!hiddenOthers(s).includes(a.tid | 0)) return 'tap a tile that is still face down'; flipOwn(s); return flipSecond(s, a.tid | 0); },
    },
    legalMoves(s, seat) {
      if (s.over || seat !== s.turn) return [];
      const out = [], ids = unmatchedIds(s);
      if (s.phase === 'action') {
        for (const tid of ids) out.push({ move: 'peek', args: { tid }, ui: { tap: target(s, tid) } });
        if (canBank(s)) cur(s).sets.forEach((set, i) => { for (const tid of set.ids) out.push({ move: 'bank', args: { set: i }, ui: { tap: tile(s, tid).uid } }); });
      } else if (s.phase === 'peeked') {
        for (const tid of ids) if (tid !== s.t.T) out.push({ move: 'flip', args: { tid }, ui: { tap: target(s, tid) } });
      } else {
        const T = s.t.T === null ? null : tile(s, s.t.T), F = s.t.F === null ? null : tile(s, s.t.F);
        const thirds = s.phase === 'flipped' && T && F && T.gem && F.gem ? hiddenOthers(s) : s.phase === 'gemThird' ? hiddenOthers(s) : [];
        for (const tid of thirds) out.push({ move: s.phase === 'gemThird' ? 'flipSecond' : 'third', args: { tid }, ui: { tap: target(s, tid) } });
        const auto = s.phase === 'resolved' && (s.t.matched || s.t.banked) ? { auto: s.t.banked ? 900 : 1100 } : {};
        out.push({ move: 'endTurn', ui: Object.assign({ button: 'End turn', last: true }, auto) });
        for (const tid of ids) if (!thirds.includes(tid)) out.push({ move: 'endTurn', ui: { tap: target(s, tid) } });          // once you have flipped, a tap on the board ends the turn
      }
      return out;
    },
    bots: Rivals.bots(choose),
    // the original screen's pace for a computer's turn: its peek at once (a turn that is only digging shows the table first), then each move after the one before
    // (and once its turn is played out it stays on the table at once: the end of its turn waits for a tap on the original screen)
    botWait(s, seat, level) {
      const v = Game.viewFor(s, seat), mv = choose(v, Rivals.dials(level, v));
      if (!mv || mv.move === 'endTurn') return 0;
      if (s.phase === 'action') return mv.move === 'bank' ? 700 : 0;
      return s.phase === 'peeked' ? D.pace.peek : D.pace.flip;
    },
    table: TornTreasureTable,          // (its table in Patrick's original layout: table.js, theme.js)
    check(s) {
      const all = Z.all(s);
      if (all.length !== s.tiles.length || new Set(all).size !== all.length) return 'a tile is lost or doubled';
      if (Z.count(s, 'dig-site') !== s.tiles.length - s.matchedCount) return 'the board and the matches disagree';
      return null;
    },
    // what Undo may not take back: a tile that was looked at or turned over
    undoStops: (a, b) => {
      const shown = s => s.t.revealed.length + (s.t.peeked !== null && s.t.peeked !== undefined ? 1 : 0);
      return b.turnCount !== a.turnCount ? shown(b) > 0 : shown(b) > shown(a);
    },

    banner(v, seat, info) {
      if (v.over) return 'Game over';
      const name = nameOf(info.names, v.turn), mine = seat === v.turn;
      const lead = mine ? (info.active.length && info.names.filter(x => x).length > 1 && info.names[seat] !== 'You' ? name + ': ' : '') : '';
      switch (v.phase) {
        case 'action': return mine ? lead + (v.players[seat].sets.length ? 'Peek at a tile, or tap one of your maps to dig it up' : 'Tap a tile to peek at it') : name + '\u2019s turn';
        case 'peeked': return mine ? lead + 'Now flip another tile' : name + ' peeked at a tile';
        case 'flipped': { const T = v.old.peeked, F = v.old.revealed.find(r => r.tid === v.old.F); return mine && T && F && T.gem && F.gem ? 'Two gems! Tap a third tile, or End turn' : mine ? 'No match: End turn (tap the board)' : name + ' flipped a tile'; }
        case 'gemThird': return mine ? 'Flip a third tile' : name + ' goes for a third gem';
        case 'resolved': return v.lastBank && v.t.banked ? (mine ? 'You' : name) + ' dug up a map: +' + v.lastBank.base : v.t.matched ? (mine ? 'You' : name) + ' found a map!' : 'End of the turn';
        default: return '';
      }
    },
    tipsFor(s, mv) {
      const out = [];
      if (mv.move === 'peek') out.push('peeked');
      if (s.t.matched && (mv.move === 'flip' || mv.move === 'third' || mv.move === 'flipOwn' || mv.move === 'flipSecond')) out.push('match');
      if (s.t.revealed.some(tid => tile(s, tid).gem) || (mv.move === 'peek' && tile(s, s.t.T).gem)) out.push('gem');
      return out;
    },
    soundFor(before, after, mv) {
      if (mv.move === 'peek') return 'peek';
      if (mv.move === 'bank') return 'bank';
      if (['flip', 'flipOther', 'third', 'flipSecond', 'flipOwn'].includes(mv.move)) {
        const T = after.t.T === null ? null : tile(after, after.t.T), F = after.t.F === null ? null : tile(after, after.t.F);
        const popped = after.matchedCount > before.matchedCount, gems = T && F && T.gem && F.gem;
        // a computer flips its second tile, then turns its own over: the chime comes with the first of the two, as when a person's pair turns at once
        if (mv.move === 'flipOwn') return null; const pair = T && F && !T.gem && !F.gem && T.value === F.value;
        const chime = popped || pair ? (gems ? 'gem' : 'match') : gems && (mv.move === 'flip' || mv.move === 'flipOther') ? '' : 'miss';          // two gems stay quiet until the third lands (the chime would give it away)
        return ['flip'].concat(chime ? [{ name: chime, after: 110 }] : []);
      }
      return null;
    },
    fxFor(before, after, mv) {
      if (after.matchedCount > before.matchedCount) return [{ kind: 'flash', zone: Z.at('maps', before.turn), colour: '#ffe08a' }];
      if (mv.move === 'bank') return [{ kind: 'flash', zone: Z.at('dug', before.turn), colour: '#f5a524' }];
      return [];
    },
    resultText(s, names) {
      const r = s.result, WHY = { sets: 'maps found', finalPair: 'the last map' };
      let why = '';
      if (r.winners.length > 1) why = r.winners.length === s.players.length ? 'Dead heat.' : 'Shared win: every tie-break is level.';
      else if (r.ranking.length > 1) { const a = r.ranking[0], b = r.ranking[1], k = s.rules.tiebreaks.find(x => a[x] !== b[x]); why = k === 'score' ? '' : 'Tied on points: won on ' + WHY[k] + '.'; }
      const title = r.winners.length > 1 ? 'Shared win!' : nameOf(names, r.winners[0]) === 'You' ? 'You win!' : nameOf(names, r.winners[0]) + ' wins!';
      const lines = (why ? [why] : []).concat(r.ranking.map(x => `${r.winners.includes(x.idx) ? '🏆 ' : ''}${nameOf(names, x.idx)}: ${x.score} points · dug ${s.players[x.idx].banked.map(b => b.value).join(', ') || 'none'}${s.players[x.idx].sets.length ? ' · found, not dug: ' + s.players[x.idx].sets.map(z => z.value).join(', ') : ''}`));
      return { title, lines };
    },

    // a game saved by the page this game had earlier in December 2026 (the original screen on the toolkit) is carried over once: same board, same seats, same opponents' memories
    importSave: { key: ['save-pass', 'save-campaign'], convert: text => fromOld(JSON.parse(text)) },
  });

  // ---------------- the save from earlier in December 2026 (the original game's Engine.serialize, its bots' memories and its seats) ----------------
  function fromOld(sv) {
    if (!sv || !sv.game || !Array.isArray(sv.bots)) throw new Error('not an earlier Torn Treasure save');
    const g = sv.game, level = sv.mode === 'campaign' ? sv.levelIdx | 0 : Number.isInteger(sv.boardLevel) ? sv.boardLevel : levelIndexOf('challenging');
    const n = g.n, players = sv.bots.map((b, i) => (b ? { kind: 'bot', level: sv.mode === 'campaign' ? LEVELS[level].level : 'skilled', name: (sv.names || [])[i] || 'Computer' } : { kind: 'human', name: (sv.names || [])[i] || 'Player ' + (i + 1) }));
    const s = Game.setup({ seats: n, seed: 1, level: sv.mode === 'campaign' ? LEVELS[level].id : level, players });
    if (g.tokens.length !== s.tiles.length) throw new Error('the board does not match');
    s.rng = g.rngState >>> 0;
    const seenKind = {};
    s.tiles = g.tokens.map(t => { const k = kindId(t); seenKind[k] = (seenKind[k] || 0) + 1; return { uid: TL.components.uid(k, seenKind[k]), value: t.value, gem: !!t.gem }; });
    for (const z of Object.values(s.zones)) { z.items = []; z.shown = {}; z.seen = {}; z.cells = {}; }
    s.players = g.players.map(p => ({ roll: p.roll, sets: p.sets.map(x => Object.assign({}, x)), banked: p.banked.map(x => Object.assign({}, x)), points: p.points, poppedSets: p.poppedSets }));
    g.tokens.forEach((t, tid) => { if (!t.matched) Z.add(s, 'dig-site', s.tiles[tid].uid, { cell: s.cells[t.cell] }); });
    s.players.forEach((p, i) => { for (const set of p.sets) for (const tid of set.ids) Z.add(s, Z.at('maps', i), s.tiles[tid].uid); s.tokens[i].points = p.points; });
    const inPlay = new Set(Z.all(s));
    s.players.forEach((p, i) => { const k = Z.at('dug', i); for (const b of p.banked) { const need = D.matching[b.gem ? 'gemSetSize' : 'pairSize']; const left = s.tiles.filter(t => !inPlay.has(t.uid) && t.value === b.value && t.gem === b.gem).slice(0, need); for (const t of left) { Z.add(s, k, t.uid); inPlay.add(t.uid); } } });
    s.matchedCount = g.matchedCount; s.lastPopper = g.lastPopper; s.lastBank = g.lastBank; s.firstPlayer = g.firstPlayer;
    TL.turns.start(s, n, { first: g.current }); s.turnCount = g.turnNo;
    s.phase = g.phase; s.t = Object.assign({ T: null, F: null, F2: null, revealed: [], peeked: null }, g.turn);
    for (const tid of s.t.revealed) if (!matched(s, tid)) Z.flip(s, s.tiles[tid].uid, 'up');
    if (s.t.peeked !== null && unmatched(s, s.t.peeked)) Z.peek(s, s.tiles[s.t.peeked].uid, g.current);
    sv.bots.forEach((b, i) => { if (b) s.minds[i] = { v: 3, seat: i, profile: null, facts: b.facts, gone: b.gone || {}, lost: b.lost || [], turnIx: b.turnIx | 0, rngState: b.rngState, slips: 0 }; });
    const bad = Game.check(s); if (bad) throw new Error('the earlier save does not add up: ' + bad);
    return { players, state: s };
  }

  root.FossilFrenzyGame = Game;
  root.TornTreasure = { buildBoard, oldView, fromOld, mulberry32, levelIndexOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);

;
