/* =====================================================================
   Zombie Force 2: The Invasion: every number of the rules, from Patrick's rulebook (a PDF of four pages). The game is played with a standard deck of cards.
   ===================================================================== */
const GAME_DATA = {
  title: 'Zombie Force 2', subtitle: 'The Invasion', tagline: 'Build bridges into enemy bases. Capture their leaders.',
  players: [2, 4], straight: { 2: 5, 3: 4, 4: 3 },          // how long a bridge is, by the number of players
  wins: 3, hand: ['red', 'black'],                           // matches to win the game; the cards everybody starts with
  suits: { red: ['hearts', 'diamonds'], black: ['clubs', 'spades'] }, low: 2, high: 10,
  colours: [['Green', '#6fcf5b'], ['Orange', '#f2953a'], ['Blue', '#4fa8ec'], ['Pink', '#ea6fb4']], names: ['Rex', 'Vera', 'Bolt'],
  // how well the computers play (bots.js), by the library's levels (engine/modules/rivals.js: their names stand there). slip: how often in a turn they build with whatever fits, without thinking
  dials: { casual: { slip: 1 }, skilled: { slip: .5 }, master: { slip: 0 } },
  beginner: { slip: .6 },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js zombie-force-2 --climb)
};
