/* =====================================================================
   Mountaineering: every number of the rules, from Patrick's "Mountaineering Rulebook" and his "Mountaineering: Kilimanjaro" sheet (its "weathers" tab).
   The maps are in mountains.js.
   ===================================================================== */
const GAME_DATA = {
  title: 'Mountaineering', subtitle: 'The Seven Summits', tagline: 'Read the weather. Push your luck. Reach the summit.',
  players: [1, 8], fatigueLimit: 2,          // the second fatigue sends you back
  crowd: 5,          // from this many climbers on, the computers play faster
  dice: [['green', '#2f9e5b'], ['yellow', '#e8b820'], ['red', '#cf3b34']],          // shaken in the hand, one is pulled out
  // what each die means where you stand, and what it does: for a roll of 1 to 6, [spaces, fatigue]
  zones: {
    rainforest: { name: 'Rainforest', colour: '#2f7d4a', weather: {
      green: { name: 'Overcast', icon: '☁️', rolls: [[1, 1], [1, 0], [1, 0], [2, 0], [2, 0], [3, 0]] },
      yellow: { name: 'Light Rain', icon: '🌦️', rolls: [[1, 1], [1, 1], [1, 0], [1, 0], [2, 0], [2, 0]] },
      red: { name: 'Thunderstorm', icon: '⛈️', rolls: [[0, 1], [1, 1], [1, 1], [1, 0], [1, 0], [2, 0]] } } },
    desert: { name: 'Alpine Desert', colour: '#c08a4a', weather: {
      green: { name: 'Overcast', icon: '☁️', rolls: [[1, 1], [1, 0], [1, 0], [2, 0], [2, 0], [3, 0]] },
      yellow: { name: 'Hot', icon: '☀️', rolls: [[0, 1], [1, 1], [1, 1], [1, 0], [2, 0], [2, 0]] },
      red: { name: 'Excessive Heat', icon: '🔥', rolls: [[0, 1], [0, 1], [1, 1], [1, 1], [1, 0], [2, 0]] } } },
    arctic: { name: 'Arctic', colour: '#a9cfe6', weather: {
      green: { name: 'Fog', icon: '🌫️', rolls: [[1, 1], [1, 1], [1, 0], [1, 0], [2, 0], [2, 0]] },
      yellow: { name: 'Freezing', icon: '❄️', rolls: [[0, 1], [1, 1], [1, 1], [1, 0], [1, 0], [2, 0]] },
      red: { name: 'Blizzard', icon: '🌨️', rolls: [[0, 1], [0, 1], [1, 1], [1, 1], [1, 0], [1, 0]] } } },
  },
  colours: [['Red', '#e8503f'], ['Blue', '#3f82e8'], ['Yellow', '#f4c52e'], ['Purple', '#9257dc'], ['Orange', '#f28a2e'], ['White', '#f4f4f4'], ['Pink', '#f070b0'], ['Teal', '#22b5a6']],
  names: ['Tenzing', 'Junko', 'Edmund', 'Wanda', 'Reinhold', 'Gerlinde', 'Edurne'],
  // how well the computers climb (bots.js), by the library's levels (engine/modules/rivals.js: their names stand there). feel: how often they go by feel and don't work it out
  dials: { casual: { feel: 1 }, skilled: { feel: .4 }, master: { feel: 0 } },
  beginner: { feel: .6 },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js mountaineering --climb)
};
