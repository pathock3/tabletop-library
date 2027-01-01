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

   fx: what a card does besides its distance. Each may have  if: 'behind' (you are not the leader) if: 'first' (your first turn of the race) 'overHalf' (over halfway through your leg), 'played' with min: n (n cards or more already played on this leg),
      or if: 'swim' | 'bike' | 'run'; and on: 'run' beside another if
     { do: 'speed', n }      gain speed tokens             { do: 'fatigue', n }   gain fatigue tokens
     { do: 'rest', n }       lose fatigue tokens           { do: 'plus', n }      n more distance
     { do: 'double' }        this card counts double       { do: 'top' }          also play the top card of your deck
     { do: 'swap' }          switch places with another racer on your leg
     { do: 'trim', n }       the leader's top n cards are out for this race
     { do: 'slowLeader' }    the leader goes at half speed until they finish their leg
     { do: 'slowAll' }       everyone does
     { do: 'sap', n }        the leader loses n speed tokens
     { do: 'finish' }        finish your leg               { do: 'steal', n }     take n speed tokens from a racer you choose
     { do: 'pass', n }       give n of your fatigue tokens to a racer you choose
     { do: 'redraw', n }     discard your other cards, draw n and play one more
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
  // read out by Patrick, January 1, 2027, about 70% of them so far. `mine: true`: the card has no name, and this one is Claude's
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
    { id: 'freewheel', name: 'Freewheel', mine: true, tier: 1, count: 1, dist: [1, 9, 2] },
    { id: 'quick-cadence', name: 'Quick Cadence', tier: 2, count: 1, dist: [3, 8, 6] },
    { id: 'adoring-fans', name: 'Adoring Fans', tier: 2, count: 1, dist: [3, 9, 6] },
    { id: 'power-nap', name: 'Power Nap', tier: 2, count: 1, dist: [0, 0, 0], text: 'Gain 2 speed.', fx: [{ do: 'speed', n: 2 }] },
    { id: 'conserve', name: 'Conserve', tier: 2, count: 1, dist: [1, 1, 1], text: 'Gain 2 speed.', fx: [{ do: 'speed', n: 2 }] },
    { id: 'adrenaline', name: 'Adrenaline', tier: 2, count: 1, dist: [2, 6, 4], text: 'If you are not the leader, double this card and gain 1 fatigue.', fx: [{ do: 'double', if: 'behind' }, { do: 'fatigue', n: 1, if: 'behind' }] },          // (he gave no level)
    { id: 'splash-zone', name: 'Splash Zone', mine: true, tier: 2, count: 1, dist: [2, 6, 4], text: 'Give a player 2 fatigue.', fx: [{ do: 'tire', n: 2 }] },
    { id: 'slipstream', name: 'Slipstream', mine: true, tier: 2, count: 1, dist: [2, 6, 4], text: 'Steal 1 speed from another player.', fx: [{ do: 'steal', n: 1 }] },
    { id: 'shake-it-off', name: 'Shake It Off', mine: true, tier: 2, count: 1, dist: [2, 6, 4], text: 'Give 1 of your fatigue to another player.', fx: [{ do: 'pass', n: 1 }] },
    { id: 'change-of-plans', name: 'Change of Plans', mine: true, tier: 2, count: 1, dist: [0, 1, 1], text: 'Discard your other cards, draw 2 and play 1 more.', fx: [{ do: 'redraw', n: 2 }] },
    { id: 'poor-pacer', name: 'Poor Pacer', tier: 2, count: 1, dist: [6, 1, 6], text: 'Swim or run: gain 1 fatigue.', fx: [{ do: 'fatigue', n: 1, if: 'swim' }, { do: 'fatigue', n: 1, if: 'run' }] },
    { id: 'boost-bar', name: 'Boost Bar', tier: 2, count: 1, dist: [1, 3, 2], text: 'Play one more card for free.', fx: [{ do: 'again' }] },
    { id: 'high-cadence', name: 'High Cadence', tier: 3, count: 1, dist: [1, 10, 10] },
    { id: 'fresh-arms', name: 'Fresh Arms', tier: 3, count: 1, dist: [8, 6, 2] },
    { id: 'blitz', name: 'Blitz', tier: 3, count: 1, dist: [3, 15, 12], text: 'Gain fatigue. Swim: 1. Bike: 3. Run: 4.', fx: [{ do: 'fatigue', n: 1, if: 'swim' }, { do: 'fatigue', n: 3, if: 'bike' }, { do: 'fatigue', n: 4, if: 'run' }] },
    { id: 'final-push', name: 'Final Push', mine: true, tier: 3, count: 1, dist: [0, 0, 0], show: '★', text: 'If you are over halfway, finish this leg.', fx: [{ do: 'finish', if: 'overHalf' }] },
    { id: 'in-the-zone', name: 'In the Zone', mine: true, tier: 3, count: 1, dist: [0, 0, 0], show: '★', text: 'If you have played 3 or more cards this leg, finish it.', fx: [{ do: 'finish', if: 'played', min: 3 }] },
    { id: 'momentum', name: 'Momentum', mine: true, tier: 4, count: 1, dist: [0, 0, 0], show: '★', text: 'If you have played 2 or more cards this leg, finish it.', fx: [{ do: 'finish', if: 'played', min: 2 }] },
    { id: 'fuel-pack', name: 'Fuel Pack', tier: 4, count: 1, dist: [0, 20, 0] },
    { id: 'feeling-good', name: 'Feeling Good', tier: 4, count: 1, dist: [1, 15, 12], text: 'Swim: gain 3 speed. Bike: 15, or 2 speed. Run: 12, or 3 speed.', fx: [{ do: 'speed', n: 3, if: 'swim' }, { do: 'instead', n: 2, if: 'bike' }, { do: 'instead', n: 3, if: 'run' }] },
    { id: 'enlightened', name: 'Enlightened', tier: 4, count: 1, dist: [0, 0, 0], show: '½', text: 'Move half of what is left of this leg.', fx: [{ do: 'half' }] },
    { id: 'new-bike', name: 'New Bike', tier: 4, count: 1, dist: [1, 15, 6], text: 'Bike: gain 1 speed and 1 fatigue. Run: gain 1 speed and 2 fatigue.', fx: [{ do: 'speed', n: 1, if: 'bike' }, { do: 'fatigue', n: 1, if: 'bike' }, { do: 'speed', n: 1, if: 'run' }, { do: 'fatigue', n: 2, if: 'run' }] },
  ],
  starter: [
    { id: 'tailwind', name: 'Tailwind', mine: true, count: 1, dist: [0, 0, 0], text: 'Your bike cards count double for the rest of the race.', fx: [{ do: 'doubleLeg', leg: 'bike' }] },
    { id: 'greed', name: 'Greed', count: 1, dist: [0, 0, 0], text: 'Double your speed tokens.', fx: [{ do: 'doubleSpeed' }] },
    { id: 'speed-boost', name: 'Speed Boost', count: 1, dist: [6, 18, 12] },
    { id: 'pre-race-banana', name: 'Pre-Race Banana', count: 1, dist: [8, 4, 2] },
    { id: 'aero-nap', name: 'Aero Nap', count: 1, dist: [3, 12, 9] },
    { id: 'second-wind', name: 'Second Wind', count: 1, dist: [1, 1, 10], text: 'Run: 8 more if you are not the leader.', fx: [{ do: 'plus', n: 8, if: 'behind', on: 'run' }] },
    { id: 'final-lap', name: 'Final Lap', count: 1, dist: [5, 13, 11] },
    { id: 'wormhole', name: 'Wormhole', count: 1, dist: [0, 0, 0], text: 'Swap spots with a player on the same leg.', fx: [{ do: 'swap' }] },
    { id: 'double-trouble', name: 'Double Trouble', count: 1, dist: [4, 12, 8], text: 'Double this card if you are not the leader.', fx: [{ do: 'double', if: 'behind' }] },
  ],
  speed: [],
  circuits: {},
  randomRaces: [],
  distances: {},
};
