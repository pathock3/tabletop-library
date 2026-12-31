/* =====================================================================
   Triathlon: STAND-IN cards. NOT Patrick's and Emily's cards: made up so the game can be tested and looked at before the real
   ones are in cards.js. Used only by the tests and by the page opened with ?standins; every one is marked STAND-IN.
   Delete this file (and its tag in index.html) once the real cards are in.
   ===================================================================== */
const TRIATHLON_STANDINS = {
  deck: [
    { id: 'x-steady', name: 'Steady Pace', tier: 0, count: 24, dist: [2, 6, 4] },
    { id: 'x-warm-up', name: 'Warm Up', tier: 0, count: 18, dist: [3, 5, 4] },
    { id: 'x-jog', name: 'Easy Jog', tier: 0, count: 18, dist: [2, 5, 5] },
    { id: 'x-kick', name: 'Strong Kick', tier: 1, count: 8, dist: [4, 6, 4] },
    { id: 'x-gear', name: 'Shift Gears', tier: 1, count: 8, dist: [2, 10, 4] },
    { id: 'x-breather', name: 'Breather', tier: 1, count: 8, dist: [2, 6, 4], text: 'Lose 1 fatigue.', fx: [{ do: 'rest', n: 1 }] },
    { id: 'x-goggles', name: 'New Goggles', tier: 2, count: 8, dist: [5, 6, 4], text: 'Gain 1 speed.', fx: [{ do: 'speed', n: 1 }] },
    { id: 'x-downhill', name: 'Downhill', tier: 2, count: 8, dist: [2, 14, 6], text: 'Gain 1 fatigue.', fx: [{ do: 'fatigue', n: 1 }] },
    { id: 'x-draft', name: 'Slipstream', tier: 2, count: 8, dist: [3, 8, 5], text: 'If you are not the leader, double this card.', fx: [{ do: 'double', if: 'behind' }] },
    { id: 'x-surge', name: 'Surge', tier: 3, count: 6, dist: [6, 16, 10], text: 'Gain 2 fatigue.', fx: [{ do: 'fatigue', n: 2 }] },
    { id: 'x-rhythm', name: 'Find a Rhythm', tier: 3, count: 6, dist: [4, 10, 7], text: 'Also play the top card of your deck.', fx: [{ do: 'top' }] },
    { id: 'x-wind', name: 'Headwind', tier: 3, count: 6, dist: [4, 12, 8], text: 'If you are not the leader, the leader goes at half speed until they finish their leg.', fx: [{ do: 'slowLeader', if: 'behind' }], players: 3 },
    { id: 'x-second', name: 'Second Wind', tier: 4, count: 6, dist: [7, 20, 13], text: 'Lose 2 fatigue.', fx: [{ do: 'rest', n: 2 }] },
    { id: 'x-pass', name: 'Overtake', tier: 4, count: 6, dist: [3, 8, 5], text: 'Then switch places with another racer on your leg.', fx: [{ do: 'swap' }] },
    { id: 'x-flat', name: 'Flat Tire', tier: 4, count: 6, dist: [5, 15, 10], text: "If you are not the leader, the top 2 cards of the leader's deck are out for this race.", fx: [{ do: 'trim', n: 2, if: 'behind' }] },
  ],
  speed: [
    { id: 'x-sprint', name: 'Sprint!', count: 6, dist: [6, 18, 12] },
    { id: 'x-focus', name: 'In the Zone', count: 3, dist: [2, 6, 4], text: 'Draw one more card each turn this race.', fx: [{ do: 'extraDraw', n: 1 }] },
    { id: 'x-allout', name: 'All Out', count: 3, dist: [0, 0, 0], text: 'Draw one card fewer each turn this race, but play them all (at most 2).', fx: [{ do: 'playAll' }] },
  ],
  circuits: { 1: ['olympic'], 2: ['sprint', 'olympic'], 3: ['sprint', 'olympic', 'half'], 4: ['sprint', 'olympic', 'half', 'ironman'], 5: ['sprint', 'sprint', 'olympic', 'half', 'ironman'], 6: ['sprint', 'sprint', 'olympic', 'olympic', 'half', 'ironman'], 7: ['sprint', 'sprint', 'olympic', 'olympic', 'half', 'half', 'ironman'] },
  randomRaces: [{ mult: 1, kind: 'short' }, { mult: 1, kind: 'short' }, { mult: 2, kind: 'short' }, { mult: 2, kind: 'mid' }, { mult: 3, kind: 'mid' }, { mult: 3, kind: 'mid' }, { mult: 4, kind: 'long' }, { mult: 4, kind: 'long' }, { mult: 5, kind: 'long' }],
  distances: { olympic: [15, 45, 30], half: [20, 60, 40], ironman: [25, 75, 50] },
};
