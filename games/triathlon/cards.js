/* =====================================================================
   Triathlon: THE CARDS. This is the file to fill in from Patrick's cards; nothing else has to change to switch the game on
   (then take `waiting` off Triathlon in index.html, and run node tools/pieces-csv.js triathlon and node tools/golden.js triathlon).

   deck   { id, name, tier: 0-4, count, dist: [swim, bike, run], text, fx: [...], players }
            text      the card's own words, shown on it        players   only used with at least this many players ("3+")
   starter  the cards marked as starters, kept apart until it is settled whether they are the speed cards (NOTES.md); not in the game yet
   speed  { id, name, count, dist: [swim, bike, run], text, fx: [...] }
   circuits     { 1: ['olympic'], 2: ['sprint', 'olympic'], ... 7: [...] }      the two circuit cards
   randomRaces  [{ mult, kind: 'short' | 'mid' | 'long' }, ...]                 the nine random race cards
   distances    { olympic: [swim, bike, run], half: [...], ironman: [...] }

   fx: what a card does besides its distance. Each may have  if: 'behind' (you are not the leader) if: 'first' (your first turn of the race) or if: 'swim' | 'bike' | 'run'
     { do: 'speed', n }      gain speed tokens             { do: 'fatigue', n }   gain fatigue tokens
     { do: 'rest', n }       lose fatigue tokens           { do: 'plus', n }      n more distance
     { do: 'double' }        this card counts double       { do: 'top' }          also play the top card of your deck
     { do: 'swap' }          switch places with another racer on your leg
     { do: 'trim', n }       the leader's top n cards are out for this race
     { do: 'slowLeader' }    the leader goes at half speed until they finish their leg
     { do: 'slowAll' }       everyone does
     { do: 'sap', n }        the leader loses n speed tokens
     { do: 'tire', n }       a racer you choose gains n fatigue tokens
     { do: 'half' }          half of what is left of your leg (rounded up); `show` is what the card prints for its distances
     { do: 'again' }         play one more card from your hand this turn
     { do: 'instead', n }    you may take n speed tokens instead of the distance (with if: on that leg)
     { do: 'doubleSpeed' }   double your speed tokens      { do: 'doubleLeg', leg: 'bike' }  your bike cards count double for the rest of the race
     { do: 'extraDraw', n }  draw n more (or fewer) cards a turn for the rest of the race
     { do: 'playAll' }       draw one card fewer a turn, but play them all (at most two), for the rest of the race
   A card that needs something else: add it to FX in rules.js.
   ===================================================================== */
const TRIATHLON_CARDS = {
  // read out by Patrick, January 1, 2027, about half of them so far. `mine: true`: the card has no name, and this one is Claude's
  deck: [
    { id: 'week-off', name: 'Week Off', tier: 0, count: 1, dist: [2, 6, 4] },
    { id: 'hydrate', name: 'Hydrate', tier: 0, count: 1, dist: [2, 6, 4] },
    { id: 'steady-form', name: 'Steady Form', tier: 0, count: 1, dist: [2, 6, 4] },
    { id: 'nice-and-easy', name: 'Nice and Easy', mine: true, tier: 0, count: 3, dist: [2, 6, 4] },
    { id: 'doggy-paddle', name: 'Doggy Paddle', mine: true, tier: 0, count: 1, dist: [3, 5, 3] },
    { id: 'light-jog', name: 'Light Jog', mine: true, tier: 0, count: 2, dist: [2, 4, 6] },
    { id: 'coasting', name: 'Coasting', mine: true, tier: 0, count: 1, dist: [1, 7, 5] },
    { id: 'even-split', name: 'Even Split', mine: true, tier: 0, count: 2, dist: [4, 4, 4] },
    { id: 'long-strokes', name: 'Long Strokes', mine: true, tier: 0, count: 2, dist: [3, 6, 4] },
    { id: 'good-playlist', name: 'Good Playlist', mine: true, tier: 0, count: 2, dist: [3, 7, 5] },
    { id: 'pedal-power', name: 'Pedal Power', mine: true, tier: 0, count: 2, dist: [2, 9, 5] },
    { id: 'land-legs', name: 'Land Legs', mine: true, tier: 0, count: 2, dist: [1, 9, 7] },
    { id: 'sleep-in', name: 'Sleep In', mine: true, tier: 0, count: 2, dist: [3, 9, 6] },
    { id: 'fresh-legs', name: 'Fresh Legs', mine: true, tier: 0, count: 2, dist: [3, 8, 7] },
    { id: 'rest', name: 'Rest', tier: 1, count: 1, dist: [0, 0, 0], text: 'Gain 1 speed.', fx: [{ do: 'speed', n: 1 }] },
    { id: 'butterfly', name: 'Butterfly', tier: 1, count: 1, dist: [5, 0, 0] },
    { id: 'see-the-finish-line', name: 'See the Finish Line', tier: 1, count: 1, dist: [0, 0, 8] },
    { id: 'drink-lake-water', name: 'Drink Lake Water', tier: 1, count: 1, dist: [3.5, 1, 1] },          // (hard to read: 3.5 is his best guess, and he gave no level)
    { id: 'quick-finish', name: 'Quick Finish', tier: 1, count: 1, dist: [1, 1, 8], text: 'Run: gain 1 fatigue.', fx: [{ do: 'fatigue', n: 1, if: 'run' }] },
    { id: 'quick-start', name: 'Quick Start', tier: 1, count: 1, dist: [4, 1, 1], text: 'Swim: gain 1 fatigue.', fx: [{ do: 'fatigue', n: 1, if: 'swim' }] },
    { id: 'false-start', name: 'False Start', tier: 1, count: 1, dist: [4, 3, 2], text: 'Double this card if it is your first turn of the race.', fx: [{ do: 'double', if: 'first' }] },
    { id: 'drafting', name: 'Drafting', mine: true, tier: 1, count: 1, dist: [2, 4, 3], text: 'If you are not the leader, the leader loses 1 speed.', fx: [{ do: 'sap', n: 1, if: 'behind' }] },
    { id: 'runners-high', name: 'Runner’s High', mine: true, tier: 1, count: 1, dist: [1, 3, 6] },
    { id: 'deep-breath', name: 'Deep Breath', mine: true, tier: 1, count: 1, dist: [1, 1, 1], text: 'Gain 1 speed.', fx: [{ do: 'speed', n: 1 }] },
    { id: 'controlled', name: 'Controlled', tier: 1, count: 1, dist: [2, 7, 4] },
    { id: 'aquathlete', name: 'Aquathlete', tier: 1, count: 1, dist: [4, 12, 0] },
    { id: 'smooth-sailing', name: 'Smooth Sailing', tier: 1, count: 1, dist: [3, 7, 5] },
    { id: 'lighter-shoes', name: 'Lighter Shoes', tier: 1, count: 1, dist: [1, 7, 7] },
    { id: 'basic-massage', name: 'Basic Massage', tier: 1, count: 1, dist: [1, 3, 2], text: 'Lose 2 fatigue.', fx: [{ do: 'rest', n: 2 }] },
    { id: 'elbow-room', name: 'Elbow Room', mine: true, tier: 1, count: 1, dist: [2, 4, 3], text: 'Give any player 1 fatigue.', fx: [{ do: 'tire', n: 1 }] },
    { id: 'big-gear', name: 'Big Gear', mine: true, tier: 1, count: 1, dist: [1, 12, 1], text: 'Bike: gain 1 fatigue.', fx: [{ do: 'fatigue', n: 1, if: 'bike' }] },
    { id: 'poor-pacer', name: 'Poor Pacer', tier: 2, count: 1, dist: [6, 1, 6], text: 'Swim or run: gain 1 fatigue.', fx: [{ do: 'fatigue', n: 1, if: 'swim' }, { do: 'fatigue', n: 1, if: 'run' }] },
    { id: 'boost-bar', name: 'Boost Bar', tier: 2, count: 1, dist: [1, 3, 2], text: 'Play one more card for free.', fx: [{ do: 'again' }] },
    { id: 'high-cadence', name: 'High Cadence', tier: 3, count: 1, dist: [1, 10, 10] },
    { id: 'feeling-good', name: 'Feeling Good', tier: 4, count: 1, dist: [1, 15, 12], text: 'Swim: gain 3 speed. Bike: 15, or 2 speed. Run: 12, or 3 speed.', fx: [{ do: 'speed', n: 3, if: 'swim' }, { do: 'instead', n: 2, if: 'bike' }, { do: 'instead', n: 3, if: 'run' }] },
    { id: 'enlightened', name: 'Enlightened', tier: 4, count: 1, dist: [0, 0, 0], show: '½', text: 'Move half of what is left of this leg.', fx: [{ do: 'half' }] },
    { id: 'new-bike', name: 'New Bike', tier: 4, count: 1, dist: [1, 15, 6], text: 'Bike: gain 1 speed and 1 fatigue. Run: gain 1 speed and 2 fatigue.', fx: [{ do: 'speed', n: 1, if: 'bike' }, { do: 'fatigue', n: 1, if: 'bike' }, { do: 'speed', n: 1, if: 'run' }, { do: 'fatigue', n: 2, if: 'run' }] },
  ],
  starter: [
    { id: 'tailwind', name: 'Tailwind', mine: true, count: 1, dist: [0, 0, 0], text: 'Your bike cards count double for the rest of the race.', fx: [{ do: 'doubleLeg', leg: 'bike' }] },
    { id: 'greed', name: 'Greed', count: 1, dist: [0, 0, 0], text: 'Double your speed tokens.', fx: [{ do: 'doubleSpeed' }] },
    { id: 'speed-boost', name: 'Speed Boost', count: 1, dist: [6, 18, 12] },
    { id: 'pre-race-banana', name: 'Pre-Race Banana', count: 1, dist: [8, 4, 2] },
  ],
  speed: [],
  circuits: {},
  randomRaces: [],
  distances: {},
};
