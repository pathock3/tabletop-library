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
  // how well the computers climb (bots.js), by the library's levels (engine/modules/rivals.js: their names stand there). feel: how often they go by feel and don't work it out
  dials: { casual: { feel: 1 }, capable: { feel: .7 }, skilled: { feel: .4 }, expert: { feel: .2 }, master: { feel: 0 } },
  beginner: { feel: .6 },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js mountaineering --climb)
  // The campaign (Patrick, January 1, 2027, yes to five levels: "a short climb first, then the whole mountain", then more climbers). Who they are is Claude's. An id never changes: it is in people's
  // progress. who: your rivals; to: the camp where this climb ends (left out: the peak); ai: how well these climb
  campaign: [
    { id: 'nap', name: 'Nap', what: 'Stops for a nap in every camp', who: ['Nap'], to: 'Shira Camp', level: 'casual', ai: { feel: 1, naps: .9, shy: .3 }, says: { open: 'Is it far? I’ll need a pillow.' } },
    { id: 'clem', name: 'Clem', what: 'Takes the steep way up', who: ['Clem'], to: 'Karanga Camp', level: 'capable', ai: { feel: 1 }, says: { open: 'Paths are for sheep.' } },
    { id: 'yuki', name: 'Yuki', what: 'Nobody hears Yuki coming', who: ['Yuki'], level: 'skilled', ai: { feel: .4 }, says: { open: 'I was behind you all along.' } },
    { id: 'rope', name: 'The rope team', what: 'They go up together or not at all', who: ['Otto', 'Tilly', 'Pem'], level: 'expert', ai: { feel: .55 }, says: { open: 'Room for one more on our rope!' } },
    { id: 'yeti', name: 'The Yeti', what: 'Lives at the top, with friends', who: ['The Yeti', 'Yuki', 'Clem'], level: 'master', ai: { feel: 0 }, says: { open: 'Who is on my mountain?' } },
  ],
  // a line about each, what they say, and how they look: fur, hat and what kind of animal (table.js, beast)
  people: {
    Nap: { what: 'Stops for a nap in every camp', kind: 'marmot', fur: '#b98652', hat: '#6f93bd', says: { score: ['A star! Good place to sleep.', 'Five more minutes.'], lose: 'Did I doze off?', yours: 'You’re up early.', win: 'I won in my sleep!', beaten: 'Wake me next time.' } },
    Clem: { what: 'Takes the steep way up', kind: 'goat', fur: '#e9e2d2', hat: '#cf3b34', says: { score: ['Straight up!', 'Told you it was shorter.'], lose: 'The steep way down!', yours: 'You took the path?', win: 'Steep wins.', beaten: 'Too flat for me anyway.' } },
    Yuki: { what: 'Nobody hears Yuki coming', kind: 'leopard', fur: '#dfe6ee', hat: '#7a4fb0', says: { score: ['You didn’t see me.', 'Quiet as snow.'], lose: 'Forget you saw that.', yours: 'I saw that.', win: 'You never looked back.', beaten: 'I heard you coming.' } },
    Otto: { what: 'Carries the cocoa', kind: 'dog', fur: '#c9793b', hat: '#2f9e5b', says: { score: ['Cocoa break!', 'Everybody still here?'], lose: 'I saved the cocoa!', yours: 'Well climbed! Cocoa?', win: 'Cocoa for everybody!', beaten: 'You’ve earned a cocoa.' } },
    Tilly: { what: 'Ties every knot twice', kind: 'ibex', fur: '#a9825a', hat: '#f4c52e', says: { score: ['Double knot. Done.', 'Safe as houses.'], lose: 'That was a single knot.', yours: 'Nice knot.', win: 'Every knot held.', beaten: 'I’ll check my knots.' } },
    Pem: { what: 'Took a wrong turn at the South Pole', kind: 'penguin', fur: '#33475f', hat: '#e8503f', says: { score: ['Is this the pole?', 'Getting colder! Good.'], lose: 'Wheee!', yours: 'Wait for me!', win: 'I found it! What is it?', beaten: 'This isn’t the pole?' } },
    'The Yeti': { what: 'Lives at the top, and likes it quiet', kind: 'yeti', fur: '#f4f8ff', hat: '', says: { score: ['Nearly home.', 'I know every stone.'], lose: 'Who moved that stone?', yours: 'Go back down.', win: 'My mountain.', beaten: 'Fine. Wipe your feet.' } },
  },
};
