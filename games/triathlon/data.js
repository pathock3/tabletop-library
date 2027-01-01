/* =====================================================================
   Triathlon: every rule number (from Emily and Patrick's "Triathlon rules", May 2018, and its September and playtest notes).
   What is printed on the cards is not here: it goes in cards.js. Calls made where the rules are silent are in NOTES.md.
   ===================================================================== */
const GAME_DATA = {
  title: 'Triathlon',
  legs: [
    { id: 'swim', name: 'Swim', icon: '🏊', color: '#1296d4' },
    { id: 'bike', name: 'Bike', icon: '🚴', color: '#f08a1c' },
    { id: 'run', name: 'Run', icon: '🏃', color: '#d8374a' },
  ],
  rules: {
    copies: { 0: 2 },           // two of every tier 0 card (Patrick, January 1, 2027); one of each other card, or as many sets as the circuit needs (rules.js)
    draw: 3,                    // draw three, play one
    trainOffer: 3,              // training: draw three of a tier, keep one
    trainTiers: [1, 2, 3, 4],   // one new card of each of these tiers before a race
    speedCost: 3,               // speed tokens spent to draw speed cards
    speedOffer: 3,              // speed cards drawn, one kept
    fatiguePer: 3,              // for every three fatigue tokens, draw one card fewer
    restRemoves: 2,             // resting removes this many fatigue tokens
    lastPlacePoints: 1,         // last place is worth one, second to last two, and so on (times the race's multiplier)
    playAllMax: 2,              // "play all": at most this many cards a turn
    base: [5, 15, 10],          // randomized circuits: each multiplier is times this swim / bike / run
  },
  // the races: score multipliers from the rules. Only the sprint's distances are in the rules; the others come from cards.js
  races: {
    sprint: { name: 'Sprint', mult: 1, dist: [10, 30, 20] },
    olympic: { name: 'Olympic', mult: 3 },
    half: { name: 'Half Ironman', mult: 4 },
    ironman: { name: 'Ironman', mult: 6 },
  },
  randomLegs: { short: 'sprint', mid: 'olympic', long: 'ironman' },   // what each random race card is; a randomized race scores the average of its three legs' races (1, 3 and 6), rounded
  // starting decks: { tier: cards }. trainFirst: training comes before the first race too
  starts: {
    quick: { name: 'Quick start', note: '10 tier 0 cards and 2 of each other tier; straight to the first race', cards: { 0: 10, 1: 2, 2: 2, 3: 2, 4: 2 }, trainFirst: false },
    classic: { name: 'Classic start', note: '15 tier 0 cards; train before every race', cards: { 0: 15 }, trainFirst: true },
  },
  limits: { bots: [1, 3], races: [1, 7] },
  defaults: { bots: 3, level: 'skilled', races: 2, circuit: 'set', start: 'quick', teach: true },
  names: ['Marina', 'Axel', 'Dash'],
  colors: ['#ffe600', '#ff5d8f', '#3ddc97', '#b388ff'],
  // the computer players: noise is how far (in distance) they misjudge a card; saves: do they mind wasted distance and tokens
  ai: { dials: { casual: { noise: 5, saves: 0 }, skilled: { noise: 1.5, saves: 0.6 }, master: { noise: 0, saves: 1 } }, beginner: { noise: 6, saves: 0 }, speedToken: 0.8, fatigueToken: 0.9, attack: 2, half: 4 },
};
