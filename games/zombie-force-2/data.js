/* =====================================================================
   Zombie Force 2: The Invasion: every number of the rules, from Patrick's rulebook (a PDF of four pages). The game is played with a standard deck of cards.
   ===================================================================== */
const GAME_DATA = {
  title: 'Zombie Force 2', subtitle: 'The Invasion', tagline: 'Build bridges into enemy bases. Capture their leaders.',
  players: [2, 4], straight: { 2: 5, 3: 4, 4: 3 },          // how long a bridge is, by the number of players
  wins: 3, hand: ['red', 'black'],                           // matches to win the game; the cards everybody starts with
  suits: { red: ['hearts', 'diamonds'], black: ['clubs', 'spades'] }, low: 2, high: 10,
  colours: [['Green', '#6fcf5b'], ['Orange', '#f2953a'], ['Blue', '#4fa8ec'], ['Pink', '#ea6fb4']], 
  // how well the computers play (bots.js), by the library's levels (engine/modules/rivals.js: their names stand there). slip: how often in a turn they build with whatever fits, without thinking
  dials: { casual: { slip: 1 }, capable: { slip: .75 }, skilled: { slip: .5 }, expert: { slip: .25 }, master: { slip: 0 } },
  beginner: { slip: .6 },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js zombie-force-2 --climb)
  // The campaign (Patrick, January 1, 2027, yes to five levels: "more rivals and longer matches"). Who they are is Claude's. An id never changes: it is in people's progress.
  // who: your rivals; wins: how many matches win the game (3 in any other game); ai: how well these play. misses: how often Rex overlooks a bridge it could finish
  campaign: [
    { id: 'rex', name: 'Rex', what: 'Forgets where the bridge was going', who: ['Rex'], wins: 1, level: 'casual', ai: { slip: 1, misses: .9 }, says: { open: 'Is this your base? Nice base.' } },
    { id: 'vera', name: 'Vera', what: 'Never wastes a plank', who: ['Vera'], wins: 2, level: 'capable', ai: { slip: .8 }, says: { open: 'I brought my own hammer.' } },
    { id: 'twins', name: 'Bolt and Mags', what: 'Two gangs, one appetite', who: ['Bolt', 'Mags'], wins: 2, level: 'skilled', ai: { slip: .65 }, says: { open: 'We don’t share. Ask anybody.' } },
    { id: 'night', name: 'The night shift', what: 'They never sleep', who: ['Vera', 'Bolt', 'Mags'], wins: 2, level: 'expert', ai: { slip: .35 }, says: { open: 'It’s always night somewhere.' } },
    { id: 'command', name: 'The high command', what: 'They planned the invasion', who: ['Grave', 'Mold'], wins: 3, level: 'master', ai: { slip: 0 }, says: { open: 'Stand up straight. You’re next.' } },
  ],
  // a line about each, what they say, and how they look: shirt, skin, and what they wear (table.js, ghoul)
  people: {
    Rex: { what: 'Forgets where the bridge was going', shirt: '#b3202f', skin: '#8fc46a', wears: 'plaster', says: { score: ['Got one! Which one was it?', 'Oh! It worked!'], lose: 'Was that one mine?', yours: 'Hey, nice bridge.', win: 'I won? I won!', beaten: 'What were we playing?' } },
    Vera: { what: 'Never wastes a plank', shirt: '#4f7fb8', skin: '#a3cf74', wears: 'hat', says: { score: ['Built to last.', 'Measured twice.'], lose: 'That one was load bearing.', yours: 'Solid work.', win: 'Good wood wins.', beaten: 'I’ll need more planks.' } },
    Bolt: { what: 'Runs on batteries', shirt: '#c98a2e', skin: '#7fb9a8', wears: 'bolts', says: { score: ['Zap!', 'Fully charged!'], lose: 'Ow. Short circuit.', yours: 'Shocking.', win: 'Maximum power!', beaten: 'Battery low…' } },
    Mags: { what: 'Always hungry', shirt: '#8a4fb0', skin: '#b5cf6a', wears: 'bow', says: { score: ['Tasty.', 'Is there more?'], lose: 'I was saving that one!', yours: 'Save me a bite.', win: 'I’m full. For now.', beaten: 'Still hungry.' } },
    Grave: { what: 'The general. Has never lost a leader', shirt: '#3d4a2e', skin: '#9fb08a', wears: 'cap', says: { score: ['Exactly as planned.', 'Forward!'], lose: 'That was not in the plan.', yours: 'Enjoy it, soldier.', win: 'Dismissed.', beaten: 'I salute you.' } },
    Mold: { what: 'The major. Writes everything down', shirt: '#5b4a32', skin: '#a8b98f', wears: 'glasses', says: { score: ['Noted.', 'As the map shows.'], lose: 'I’ll correct the map.', yours: 'Noted, with regret.', win: 'File that under victory.', beaten: 'This goes in the report.' } },
  },
};
