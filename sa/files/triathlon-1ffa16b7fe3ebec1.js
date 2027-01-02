/* ==== games/triathlon/data.js ==== */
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

;
/* ==== games/triathlon/cards.js ==== */
/* =====================================================================
   Triathlon: THE CARDS, as Patrick read them out of the box. After a change: node tools/pieces-csv.js triathlon and node tools/golden.js triathlon.

   deck   { id, name, tier: 0-4, count, dist: [swim, bike, run], text, fx: [...], players }
            text      the card's own words, shown on it        players   only used with at least this many players ("3+")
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
     { do: 'only', if }      it can be played only then
     { do: 'times', n }      n times the distance (if: 'last', nobody is further back; if: 'second', exactly one racer is ahead)
     { do: 'nextDouble' }    the next card you play goes twice as far (turn: true: only this turn)
     { do: 'tripleSpeed' }   three times any speed tokens you get this turn       { do: 'extraTurn' }  another turn after this one
     { do: 'stealAll', n }   take up to n speed tokens from every racer            { do: 'tireAll', n }  every other racer gains n fatigue tokens
     { do: 'rob' }           take a deck card the leader played on their current leg: they go back, you move by it on your leg
     { do: 'finish' }        finish your leg               { do: 'steal', n }     take n speed tokens from a racer you choose
     { do: 'pass', n }       give n of your fatigue tokens to a racer you choose
     { do: 'redraw', n }     discard your other cards, draw n and play one more (keep: true: without discarding)
     { do: 'tire', n }       a racer you choose gains n fatigue tokens
     { do: 'half' }          half of what is left of your leg (rounded up)   { do: 'halfLeg' }  half of the whole leg (rounded up)
     { do: 'again' }         play one more card from your hand this turn
     { do: 'instead', n }    you may take n speed tokens instead of the distance (with if: on that leg)
     { do: 'doubleSpeed' }   double your speed tokens      { do: 'doubleLeg', leg: 'bike' }  your bike cards count double for the rest of the race
     { do: 'extraDraw', n }  draw n more (or fewer) cards a turn for the rest of the race
     { do: 'playAll' }       draw one card fewer a turn, but play them all (at most two), for the rest of the race
   A card that needs something else: add it to FX in rules.js.
   ===================================================================== */
const TRIATHLON_CARDS = {
  // read out by Patrick, January 1, 2027, all of them. `mine: true`: the card has no name, and this one is Claude's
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
    { id: 'drink-lake-water', name: 'Drink Lake Water', tier: 1, count: 1, dist: [3, 1, 1], text: 'Swim: gain 1 speed.', fx: [{ do: 'speed', n: 1, if: 'swim' }] },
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
    { id: 'adrenaline', name: 'Adrenaline', tier: 2, count: 1, dist: [2, 6, 4], text: 'If you are not the leader, double this card and gain 1 fatigue.', fx: [{ do: 'double', if: 'behind' }, { do: 'fatigue', n: 1, if: 'behind' }] },
    { id: 'splash-zone', name: 'Splash Zone', mine: true, tier: 2, count: 1, dist: [2, 6, 4], text: 'Give a player 2 fatigue.', fx: [{ do: 'tire', n: 2 }] },
    { id: 'slipstream', name: 'Slipstream', mine: true, tier: 2, count: 1, dist: [2, 6, 4], text: 'Steal 1 speed from another player.', fx: [{ do: 'steal', n: 1 }] },
    { id: 'shake-it-off', name: 'Shake It Off', mine: true, tier: 2, count: 1, dist: [2, 6, 4], text: 'Give 1 of your fatigue to another player.', fx: [{ do: 'pass', n: 1 }] },
    { id: 'change-of-plans', name: 'Change of Plans', mine: true, tier: 2, count: 1, dist: [0, 1, 1], text: 'Discard your other cards, draw 2 and play 1 more.', fx: [{ do: 'redraw', n: 2 }] },
    { id: 'backstroke', name: 'Backstroke', tier: 2, count: 1, dist: [2, 1, 1], text: 'Swim: gain 2 speed.', fx: [{ do: 'speed', n: 2, if: 'swim' }] },
    { id: 'fork-in-the-road', name: 'Fork in the Road', tier: 2, count: 1, dist: [0, 0, 0], text: 'Draw 2 more cards, then play 1 more.', fx: [{ do: 'redraw', n: 2, keep: true }] },
    { id: 'sprint', name: 'Sprint', tier: 2, count: 1, dist: [4, 12, 8], text: 'Gain 3 fatigue.', fx: [{ do: 'fatigue', n: 3 }] },
    { id: 'deep-focus', name: 'Deep Focus', mine: true, tier: 2, count: 1, dist: [0, 0, 0], text: 'The next card you play is worth double distance.', fx: [{ do: 'nextDouble' }] },
    { id: 'splashback', name: 'Splashback', mine: true, tier: 2, count: 1, dist: [2, 6, 4], text: 'All other players gain 1 fatigue.', fx: [{ do: 'tireAll', n: 1 }] },
    { id: 'slow-puncture', name: 'Slow Puncture', mine: true, tier: 2, count: 1, dist: [2, 6, 4], text: 'If you are not the leader, the leader loses 2 speed.', fx: [{ do: 'sap', n: 2, if: 'behind' }] },
    { id: 'grind-it-out', name: 'Grind It Out', mine: true, tier: 2, count: 1, dist: [0, 0, 0], text: 'If you have played 4 or more cards this leg, finish it.', fx: [{ do: 'finish', if: 'played', min: 4 }] },
    { id: 'song-in-your-head', name: 'Song in Your Head', tier: 2, count: 1, dist: [2, 6, 4], text: 'Lose 1 fatigue.', fx: [{ do: 'rest', n: 1 }] },
    { id: 'poor-pacer', name: 'Poor Pacer', tier: 2, count: 1, dist: [6, 1, 6], text: 'Swim or run: gain 1 fatigue.', fx: [{ do: 'fatigue', n: 1, if: 'swim' }, { do: 'fatigue', n: 1, if: 'run' }] },
    { id: 'boost-bar', name: 'Boost Bar', tier: 2, count: 1, dist: [1, 3, 2], text: 'Play one more card for free.', fx: [{ do: 'again' }] },
    { id: 'high-cadence', name: 'High Cadence', tier: 3, count: 1, dist: [1, 10, 10] },
    { id: 'fresh-arms', name: 'Fresh Arms', tier: 3, count: 1, dist: [8, 6, 2] },
    { id: 'blitz', name: 'Blitz', tier: 3, count: 1, dist: [3, 15, 12], text: 'Gain fatigue. Swim: 1. Bike: 3. Run: 4.', fx: [{ do: 'fatigue', n: 1, if: 'swim' }, { do: 'fatigue', n: 3, if: 'bike' }, { do: 'fatigue', n: 4, if: 'run' }] },
    { id: 'final-push', name: 'Final Push', mine: true, tier: 3, count: 1, dist: [0, 0, 0], text: 'If you are over halfway, finish this leg.', fx: [{ do: 'finish', if: 'overHalf' }] },
    { id: 'in-the-zone', name: 'In the Zone', mine: true, tier: 3, count: 1, dist: [0, 0, 0], text: 'If you have played 3 or more cards this leg, finish it.', fx: [{ do: 'finish', if: 'played', min: 3 }] },
    { id: 'new-wetsuit', name: 'New Wetsuit', tier: 3, count: 1, dist: [5, 5, 3], text: 'Swim: gain 2 speed.', fx: [{ do: 'speed', n: 2, if: 'swim' }] },
    { id: 'photo-finish', name: 'Photo Finish', tier: 3, count: 1, dist: [1, 1, 10], text: 'Play only if you are not the leader.', fx: [{ do: 'only', if: 'behind' }] },
    { id: 'mystery-snack', name: 'Mystery Snack', tier: 3, count: 1, dist: [2, 6, 4], text: 'Also play the top card of your deck.', fx: [{ do: 'top' }] },
    { id: 'nutrition', name: 'Nutrition', tier: 3, count: 1, dist: [3, 12, 8], text: 'Move, or gain 2 speed.', fx: [{ do: 'instead', n: 2 }] },
    { id: 'rejuvenated', name: 'Rejuvenated', tier: 3, count: 1, dist: [2, 6, 4], text: 'Lose all your fatigue.', fx: [{ do: 'rest', n: 99 }] },
    { id: 'sports-drink', name: 'Sports Drink', tier: 3, count: 1, dist: [2, 6, 4], text: 'Lose 2 fatigue.', fx: [{ do: 'rest', n: 2 }] },
    { id: 'momentum', name: 'Momentum', mine: true, tier: 4, count: 1, dist: [0, 0, 0], text: 'If you have played 2 or more cards this leg, finish it.', fx: [{ do: 'finish', if: 'played', min: 2 }] },
    { id: 'fuel-pack', name: 'Fuel Pack', tier: 4, count: 1, dist: [0, 20, 0] },
    { id: 'a-boat', name: 'A Boat', tier: 4, count: 1, dist: [9, 0, 0] },
    { id: 'pickpocket', name: 'Pickpocket', mine: true, tier: 4, count: 1, dist: [0, 0, 0], text: 'Lose 1 fatigue. If you are not the leader, steal up to 2 speed from each player.', fx: [{ do: 'rest', n: 1 }, { do: 'stealAll', n: 2, if: 'behind' }] },
    { id: 'one-with-the-universe', name: 'One with the Universe', tier: 4, count: 1, dist: [0, 0, 0], text: 'Move half of this leg.', fx: [{ do: 'halfLeg' }] },
    { id: 'feeling-good', name: 'Feeling Good', tier: 4, count: 1, dist: [1, 15, 12], text: 'Swim: gain 3 speed. Bike: 15, or 2 speed. Run: 12, or 3 speed.', fx: [{ do: 'speed', n: 3, if: 'swim' }, { do: 'instead', n: 2, if: 'bike' }, { do: 'instead', n: 3, if: 'run' }] },
    { id: 'enlightened', name: 'Enlightened', tier: 4, count: 1, dist: [0, 0, 0], text: 'Move half of what is left of this leg.', fx: [{ do: 'half' }] },
    { id: 'new-bike', name: 'New Bike', tier: 4, count: 1, dist: [1, 15, 6], text: 'Bike: gain 1 speed and 1 fatigue. Run: gain 1 speed and 2 fatigue.', fx: [{ do: 'speed', n: 1, if: 'bike' }, { do: 'fatigue', n: 1, if: 'bike' }, { do: 'speed', n: 1, if: 'run' }, { do: 'fatigue', n: 2, if: 'run' }] },
  ],
  // the cards marked S. He took the S for "starter"; the rules know no starter cards, but a deck of speed cards (NOTES.md)
  speed: [
    { id: 'tailwind', name: 'Tailwind', mine: true, count: 1, dist: [0, 0, 0], text: 'Your bike cards count double for the rest of the race.', fx: [{ do: 'doubleLeg', leg: 'bike' }] },
    { id: 'greed', name: 'Greed', count: 1, dist: [0, 0, 0], text: 'Double your speed tokens.', fx: [{ do: 'doubleSpeed' }] },
    { id: 'speed-boost', name: 'Speed Boost', count: 1, dist: [6, 18, 12] },
    { id: 'pre-race-banana', name: 'Pre-Race Banana', count: 1, dist: [8, 4, 2] },
    { id: 'aero-nap', name: 'Aero Nap', count: 1, dist: [3, 12, 9] },
    { id: 'second-wind', name: 'Second Wind', count: 1, dist: [1, 1, 10], text: 'Run: 8 more if you are not the leader.', fx: [{ do: 'plus', n: 8, if: 'behind', on: 'run' }] },
    { id: 'final-lap', name: 'Final Lap', count: 1, dist: [5, 13, 11] },
    { id: 'wormhole', name: 'Wormhole', count: 1, dist: [0, 0, 0], text: 'Swap spots with a player on the same leg.', fx: [{ do: 'swap' }] },
    { id: 'double-trouble', name: 'Double Trouble', count: 1, dist: [4, 12, 8], text: 'Double this card if you are not the leader.', fx: [{ do: 'double', if: 'behind' }] },
    { id: 'try-jesus', name: 'Try Jesus', count: 1, dist: [0, 0, 0], text: 'Take an extra turn.', fx: [{ do: 'extraTurn' }] },
    { id: 'losers-luck', name: 'Loser’s Luck', count: 1, dist: [2, 6, 4], text: 'Quadruple this card if you are in last place.', fx: [{ do: 'times', n: 4, if: 'last' }] },
    { id: 'triple-greed', name: 'Triple Greed', count: 1, dist: [0, 0, 0], text: 'Triple any speed you gain this turn, and play 1 more card.', fx: [{ do: 'tripleSpeed' }, { do: 'again' }] },          // ("and play 1 more card" is Patrick's, January 1, 2027: the card itself says only the first half)
    { id: 'go', name: 'Go', count: 1, dist: [6, 18, 8] },
    { id: 'black-magic', name: 'Black Magic', count: 1, dist: [0, 0, 0], text: 'If you have not finished the swim, finish it.', fx: [{ do: 'finish', if: 'swim' }] },
    { id: 'backstab', name: 'Backstab', count: 1, dist: [0, 0, 0], text: 'If you are in last place, steal a card the leader played on their current leg. Use it on yours.', fx: [{ do: 'only', if: 'last' }, { do: 'rob' }] },
    { id: 'quads-of-steel', name: 'Quads of Steel', count: 1, dist: [4, 18, 12] },
    { id: 'so-close', name: 'So Close', count: 1, dist: [4, 12, 8], text: 'Double this card if you are in second place.', fx: [{ do: 'times', n: 2, if: 'second' }] },
    { id: 'forgot-floaties', name: 'Forgot Floaties', count: 1, dist: [0, 0, 0], text: 'Your swim cards count double for the rest of the race.', fx: [{ do: 'doubleLeg', leg: 'swim' }] },
    { id: 'speed-boost-2', name: 'Pep Talk', mine: true, count: 1, dist: [5, 15, 10] },
    { id: 'supersize', name: 'Supersize', count: 1, dist: [0, 0, 0], text: 'Also play a deck card and double its distance.', fx: [{ do: 'nextDouble', turn: true }, { do: 'again' }] },
    { id: 'carbo-load', name: 'Carbo Load', count: 1, dist: [6, 18, 12] },
  ],
  // the lengths are from Patrick's journal (August 3, 2018: 10/30/20, 15/45/30 and 20/60/40 for Sprint, Olympic and Ironman). No note gives the Half Ironman's, so it is in no circuit yet
  distances: { olympic: [15, 45, 30], ironman: [20, 60, 40] },
  // Patrick, January 1, 2027: "you add an Olympic, then you add a sprint, then you add an Ironman, and you just repeat that depending on how long it is", run from short to long
  circuits: { 1: ['olympic'], 2: ['sprint', 'olympic'], 3: ['sprint', 'olympic', 'ironman'], 4: ['sprint', 'olympic', 'olympic', 'ironman'], 5: ['sprint', 'sprint', 'olympic', 'olympic', 'ironman'], 6: ['sprint', 'sprint', 'olympic', 'olympic', 'ironman', 'ironman'], 7: ['sprint', 'sprint', 'olympic', 'olympic', 'olympic', 'ironman', 'ironman'] },
  // the nine random race cards: three of each length, as Patrick remembers them (January 1, 2027). The rules multiply 5/15/10 by the card: ×2 is a Sprint's leg, ×3 an Olympic's, ×4 an Ironman's
  randomRaces: [{ mult: 2, kind: 'short' }, { mult: 2, kind: 'short' }, { mult: 2, kind: 'short' }, { mult: 3, kind: 'mid' }, { mult: 3, kind: 'mid' }, { mult: 3, kind: 'mid' }, { mult: 4, kind: 'long' }, { mult: 4, kind: 'long' }, { mult: 4, kind: 'long' }],
};

;
/* ==== games/triathlon/rules.js ==== */
/* =====================================================================
   Triathlon: the rules (no screen, no clock). Engine.newGame, Engine.apply(g, action), Engine.viewFor(g, seat).
   Phases: course (the last racer lays out a randomized race) → train (everyone at once: keep one of three, tier by tier, then
   choose the race deck) → race (turns) → results → … → over.
   A card in play is 'id#copy'. Actions are all-or-nothing through TL.apply; here they answer { ok, error }.
   ===================================================================== */
const Engine = (() => {
  const D = GAME_DATA, R = D.rules, LEGS = D.legs.length, Rivals = TL.rivals.make({ levels: 3, dials: D.ai.dials, beginner: D.ai.beginner });

  // ---------------- the cards ----------------
  const REAL = typeof TRIATHLON_CARDS === 'undefined' ? null : TRIATHLON_CARDS, STAND = typeof TRIATHLON_STANDINS === 'undefined' ? null : TRIATHLON_STANDINS;
  const setOf = standIns => (standIns ? STAND : REAL);
  const byId = {};
  for (const set of [REAL, STAND]) if (set) { for (const c of set.deck) byId[c.id] = c; for (const c of set.speed) byId[c.id] = Object.assign({ speed: true }, c); }
  const card = uid => byId[String(uid).split('#')[0]];
  // what is still missing from a set of cards, in words (an empty list: the game can be played)
  function missing(set) {
    const out = []; if (!set) return ['the cards'];
    if (![0].concat(R.trainTiers).every(t => set.deck.some(c => c.tier === t))) out.push('deck cards');
    if (!set.speed.length) out.push('speed cards');
    if (!Object.keys(set.circuits).length) out.push('circuit cards');
    if (set.randomRaces.length < LEGS) out.push('random race cards');
    if (Object.values(set.circuits).some(l => l.some(k => !D.races[k].dist && !set.distances[k]))) out.push('race distances');
    return out;
  }
  const ready = standIns => !missing(setOf(standIns)).length;

  // ---------------- setting up ----------------
  const clamp = (v, [lo, hi], d) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, Math.round(+v))) : d);
  function cleanSettings(x) {
    const d = D.defaults, o = Object.assign({}, d, x || {});
    return { bots: clamp(o.bots, D.limits.bots, d.bots), level: Rivals.level(o.level), races: clamp(o.races, D.limits.races, d.races),
      circuit: o.circuit === 'random' ? 'random' : 'set', start: D.starts[o.start] ? o.start : d.start, teach: o.teach !== false };
  }
  const rnd = g => TL.random(g);
  function race(set, key) { const r = D.races[key]; return { key, name: r.name, mult: r.mult, dist: (set.distances[key] || r.dist).slice() }; }
  function newGame(o) {
    const cfg = cleanSettings(o.settings), standIns = !!o.standIns, set = setOf(standIns); cfg.standIns = standIns;
    if (missing(set).length) throw new Error('Triathlon is missing its cards: ' + missing(set).join(', '));
    const g = { v: 1, cfg, rng: (o.seed >>> 0) | 0, n: cfg.bots + 1, tiers: {}, tierOut: {}, speedDeck: [], speedOut: [], players: [], race: 0, courses: [], order: [], turn: 0, phase: 'race', offer: null, clock: 0, shown: 0, winners: null };
    const humans = o.humans || [0], copies = (c, sets) => Array.from({ length: c.count * sets }, (_, k) => c.id + '#' + (k + 1));
    // as many whole sets of a tier as the circuit can need: what is dealt, what is kept in every training, and the cards everybody looks at in the last one
    const starts = D.starts[cfg.start], trainings = cfg.races - (starts.trainFirst ? 0 : 1), decks = {};
    for (const c of set.deck) if (!c.players || g.n >= c.players) (decks[c.tier] = decks[c.tier] || []).push(c);
    for (const t of Object.keys(decks)) { const need = g.n * ((starts.cards[t] || 0) + (R.trainTiers.includes(+t) && trainings ? trainings - 1 + R.trainOffer : 0)), one = decks[t].reduce((n, c) => n + c.count, 0), sets = Math.max(R.copies[t] || 1, Math.ceil(need / one)); g.tiers[t] = [].concat(...decks[t].map(c => copies(c, sets))); }
    for (const t of Object.keys(g.tiers)) { rnd(g).shuffle(g.tiers[t]); g.tierOut[t] = []; }
    g.speedDeck = rnd(g).shuffle([].concat(...set.speed.map(c => copies(c, 1))));
    for (let i = 0; i < g.n; i++) g.players.push(Object.assign({ name: humans.includes(i) ? 'You' : D.names[(i - 1 + D.names.length) % D.names.length], human: humans.includes(i), pool: [], stash: [], points: 0, place: 0, wins: 0, ready: false, offer: null, tier: null }, fresh()));
    for (const [t, n] of Object.entries(D.starts[cfg.start].cards)) for (let k = 0; k < n; k++) for (const p of g.players) { const c = fromTier(g, t); if (c) p.pool.push(c); }
    g.courses = cfg.circuit === 'random' ? [race(set, 'sprint')] : set.circuits[cfg.races].map(k => race(set, k));
    g.order = rnd(g).shuffle(g.players.map((_, i) => i));
    if (D.starts[cfg.start].trainFirst) startTraining(g); else startRace(g);
    return g;
  }
  const fresh = () => ({ deck: [], hand: [], disc: [], played: [], held: [], choice: null, leg: 0, dist: 0, done: 0, out: false, at: 0, speed: 0, fatigue: 0, extra: 0, playAll: false, slow: false, last: null, more: null, legDouble: [], legCards: 0, legPlayed: [], nextDouble: false, triple: false, extraTurn: false });
  const course = g => g.courses[g.race];
  const isLast = g => g.race >= g.cfg.races - 1;

  function fromTier(g, t) {
    if (!g.tiers[t]) return null;
    if (!g.tiers[t].length) { g.tiers[t] = rnd(g).shuffle(g.tierOut[t]); g.tierOut[t] = []; }
    return g.tiers[t].pop() || null;
  }

  // ---------------- training ----------------
  function startTraining(g) {
    g.phase = 'train';
    for (const p of g.players) { Object.assign(p, fresh()); p.ready = false; p.tier = 0; offerNext(g, p); }
  }
  function offerNext(g, p) {
    p.offer = null;
    while (p.tier < R.trainTiers.length && !p.offer) {
      const t = R.trainTiers[p.tier], three = []; for (let k = 0; k < R.trainOffer; k++) { const c = fromTier(g, t); if (c) three.push(c); }
      if (three.length) { p.offer = three; g.shown++; } else p.tier++;
    }
    if (!p.offer) p.tier = null;          // all tiers done: now the race deck
  }
  function keep(g, p, i) {
    if (!p.offer) return 'nothing to keep'; const c = p.offer[i]; if (!c) return 'no such card';
    const t = R.trainTiers[p.tier]; p.pool.push(c); p.offer.forEach((x, k) => { if (k !== i) g.tierOut[t].push(x); });
    p.tier++; offerNext(g, p);
  }
  function stash(p, uid) {
    if (p.offer || p.ready) return 'not now'; if (!p.pool.includes(uid)) return 'not your card';
    const k = p.stash.indexOf(uid); if (k >= 0) p.stash.splice(k, 1); else { if (p.stash.length + 1 >= p.pool.length) return 'a race deck needs a card'; p.stash.push(uid); }
  }
  function readyUp(g, p) { if (p.offer) return 'training first'; if (p.ready) return 'already ready'; p.ready = true; if (g.players.every(q => q.ready)) startRace(g); }

  // ---------------- the race ----------------
  function startRace(g) {
    g.phase = 'race'; g.clock = 0;
    g.speedDeck = rnd(g).shuffle(g.speedDeck.concat(g.speedOut)); g.speedOut = [];
    for (const p of g.players) { Object.assign(p, fresh()); p.ready = false; p.offer = null; p.tier = null; p.deck = rnd(g).shuffle(p.pool.filter(c => !p.stash.includes(c))); }
    g.turn = g.order[0]; beginTurn(g);
  }
  // furthest along: leg, then distance; a tie goes to whoever got there first
  const ahead = (a, b) => (b.leg - a.leg) || (b.dist - a.dist) || (a.at - b.at);
  const racing = g => g.players.filter(p => !p.done);
  const leader = g => racing(g).slice().sort(ahead)[0] || null;
  // not the leader: somebody is further along (or has finished)
  const behind = (g, p) => g.players.some(q => q !== p && (q.done || q.leg > p.leg || (q.leg === p.leg && q.dist > p.dist)));
  const drawCount = p => { const n = Math.max(0, R.draw + p.extra - (p.playAll ? 1 : 0) - Math.floor(p.fatigue / R.fatiguePer)); return p.playAll ? Math.min(R.playAllMax, n) : n; };
  const cardsLeft = p => p.deck.length + p.disc.length + p.hand.length;
  const speedLeft = g => (g.speedLeft !== undefined ? g.speedLeft : g.speedDeck.length + g.speedOut.length);
  const canBuy = (g, p) => p.speed >= R.speedCost && speedLeft(g) > 0;
  const canMove = (g, p) => !p.done && ([p.deck, p.disc, p.hand, p.held].some(l => l.some(c => usable(g, p, c))) || canBuy(g, p));
  function drawOne(g, p) {
    if (!p.deck.length && p.disc.length) { p.deck = rnd(g).shuffle(p.disc); p.disc = []; }
    return p.deck.pop() || null;
  }
  function beginTurn(g) {
    const p = g.players[g.turn]; p.hand = [];
    for (let k = drawCount(p); k > 0; k--) { const c = drawOne(g, p); if (c) p.hand.push(c); }
    g.shown++;
  }
  function nextTurn(g, same) {
    for (const p of g.players) p.out = !p.done && !canMove(g, p);
    const left = racing(g);
    if (left.length <= 1 && g.n > 1 || left.every(p => p.out)) return endRace(g);
    if (same && !g.players[g.turn].done && !g.players[g.turn].out) return beginTurn(g);          // (an extra turn)
    let k = g.order.indexOf(g.turn);
    do k = (k + 1) % g.order.length; while (g.players[g.order[k]].done || g.players[g.order[k]].out);
    g.turn = g.order[k]; beginTurn(g);
  }

  // the racers a card could be aimed at: to change places, those on your leg; to steal speed, those who have some; to give fatigue, any who still race
  const has = (uid, k) => (card(uid).fx || []).some(f => f.do === k);
  const targets = (g, p, uid) => g.players.map((q, i) => i).filter(i => { const q = g.players[i]; return q !== p && !q.done && (uid && has(uid, 'steal') ? q.speed > 0 : uid && (has(uid, 'tire') || has(uid, 'pass')) || q.leg === p.leg); });
  const needsTarget = (g, p, uid) => (card(uid).fx || []).some(f => (['swap', 'tire', 'steal'].includes(f.do) || f.do === 'pass' && p.fatigue > 0) && holds(g, p, f)) && targets(g, p, uid).length > 0;
  // how many racers are strictly further along (or have finished); last: somebody is, and nobody is further back
  const further = (q, p) => q.done || q.leg > p.leg || (q.leg === p.leg && q.dist > p.dist), aheadOf = (g, p) => g.players.filter(q => q !== p && further(q, p)).length;
  const last = (g, p) => behind(g, p) && !g.players.some(q => q !== p && further(p, q));
  // the deck cards Backstab could take: what the leader has played on the leg they are on
  const loot = (g, p) => { const q = leader(g); return q && q !== p ? (q.legPlayed || []).map(e => e.c) : []; };
  // some cards can only be played at certain times
  const usable = (g, p, uid) => (card(uid).fx || []).every(f => (f.do !== 'only' || holds(g, p, f)) && (f.do !== 'rob' || loot(g, p).length > 0));
  const onLeg = (p, k) => !!D.legs[p.leg] && D.legs[p.leg].id === k;
  const holds = (g, p, f) => (!f.on || onLeg(p, f.on)) && (!f.if || (f.if === 'behind' ? behind(g, p) : f.if === 'last' ? last(g, p) : f.if === 'second' ? aheadOf(g, p) === 1 : f.if === 'first' ? !p.last : f.if === 'overHalf' ? p.dist * 2 > course(g).dist[p.leg] : f.if === 'played' ? (p.legCards || 0) >= f.min : onLeg(p, f.if)));
  // "15, or 2 speed tokens": the tokens this card offers in place of its distance on this leg (0: no such choice)
  const instead = (g, p, uid) => (card(uid).fx || []).filter(f => f.do === 'instead' && holds(g, p, f)).reduce((n, f) => n + f.n, 0);
  const gain = (p, n, x) => { const k = n * (p.triple ? 3 : 1); p.speed += k; if (k) x.notes.push('+' + k + ' speed'); };
  const doubled = p => (p.nextDouble ? 2 : 1) * (D.legs[p.leg] && (p.legDouble || []).includes(D.legs[p.leg].id) ? 2 : 1);
  const halfLeft = (g, p) => Math.ceil((course(g).dist[p.leg] - p.dist) / 2);
  const halfLeg = (g, p) => Math.ceil(course(g).dist[p.leg] / 2);
  // each thing a card does (cards.js lists them); x: { plus, times, notes, target, depth }
  const FX = {
    speed: (g, p, f, x) => gain(p, f.n, x),
    fatigue: (g, p, f, x) => { p.fatigue += f.n; x.notes.push('+' + f.n + ' fatigue'); },
    rest: (g, p, f, x) => { const n = Math.min(p.fatigue, f.n); p.fatigue -= n; if (n) x.notes.push('−' + n + ' fatigue'); },
    plus: (g, p, f, x) => { x.plus += f.n; },
    times: (g, p, f, x) => { x.times *= f.n; x.notes.push(f.n === 2 ? 'doubled' : '×' + f.n); },
    double: (g, p, f, x) => { x.times *= 2; x.notes.push('doubled'); },
    top: (g, p, f, x) => { x.after.push(() => { if (x.depth || p.done) return; const c = drawOne(g, p); if (c) { p.played.push(c); g.shown++; x.notes.push('and ' + card(c).name); x.more += resolve(g, p, c, { depth: 1, target: x.target, notes: x.notes }); } }); },
    swap: (g, p, f, x) => { x.after.push(() => { const q = g.players[x.target]; if (!q || q === p || q.done || p.done || q.leg !== p.leg) return; [p.dist, q.dist] = [q.dist, p.dist]; p.at = ++g.clock; q.at = ++g.clock; x.notes.push('switched with ' + q.name); }); },
    trim: (g, p, f, x) => { const q = leader(g); if (!q || q === p) return; let n = 0; while (n < f.n) { const c = drawOne(g, q); if (!c) break; q.played.push(c); n++; } if (n) x.notes.push(q.name + ' lost ' + n + (n === 1 ? ' card' : ' cards')); },
    slowLeader: (g, p, f, x) => { const q = leader(g); if (q && q !== p) { q.slow = true; x.notes.push(q.name + ' slowed'); } },
    slowAll: (g, p, f, x) => { x.after.push(() => { for (const q of racing(g)) q.slow = true; x.notes.push('everyone slowed'); }); },
    sap: (g, p, f, x) => { const q = leader(g); if (!q || q === p) return; const n = Math.min(q.speed, f.n); q.speed -= n; if (n) x.notes.push(q.name + ' lost ' + n + ' speed'); },
    tire: (g, p, f, x) => { const q = g.players[x.target]; if (!q || q === p || q.done) return; q.fatigue += f.n; x.notes.push(q.name + ' +' + f.n + ' fatigue'); },
    steal: (g, p, f, x) => { const q = g.players[x.target]; if (!q || q === p || q.done) return; const n = Math.min(q.speed, f.n); q.speed -= n; gain(p, n, { notes: [] }); if (n) x.notes.push('stole ' + n + ' speed from ' + q.name); },
    stealAll: (g, p, f, x) => { let n = 0; for (const q of racing(g)) if (q !== p) { const k = Math.min(q.speed, f.n); q.speed -= k; n += k; } gain(p, n, { notes: [] }); if (n) x.notes.push('stole ' + n + ' speed'); },
    tireAll: (g, p, f, x) => { for (const q of racing(g)) if (q !== p) q.fatigue += f.n; x.notes.push('everyone else +' + f.n + ' fatigue'); },
    pass: (g, p, f, x) => { const q = g.players[x.target]; if (!q || q === p || q.done) return; const n = Math.min(p.fatigue, f.n); p.fatigue -= n; q.fatigue += n; if (n) x.notes.push('gave ' + q.name + ' ' + n + ' fatigue'); },
    finish: (g, p, f, x) => { x.finish = true; },
    only: () => {},          // (usable() looks for it)
    nextDouble: (g, p, f) => { p.nextDouble = f.turn ? 'turn' : true; },
    tripleSpeed: (g, p) => { p.triple = true; },
    extraTurn: (g, p, f, x) => { p.extraTurn = true; x.notes.push('an extra turn'); },
    rob: (g, p, f, x) => {
      const q = leader(g), i = q && q !== p ? (q.legPlayed || []).findIndex(e => e.c === x.loot) : -1; if (i < 0) return;
      const [e] = q.legPlayed.splice(i, 1); q.dist = Math.max(0, q.dist - e.d); q.legCards = Math.max(0, q.legCards - 1); q.played.splice(q.played.indexOf(e.c), 1);
      p.played.push(e.c); x.stolen = e.c; x.plus += card(e.c).dist[p.leg]; x.notes.push('stole ' + card(e.c).name + ' from ' + q.name);
    },
    halfLeg: (g, p, f, x) => { x.plus += halfLeg(g, p); },
    redraw: () => {},          // (play() looks for it)
    half: (g, p, f, x) => { x.plus += halfLeft(g, p); },
    doubleSpeed: (g, p, f, x) => gain(p, p.speed, x),
    doubleLeg: (g, p, f, x) => { x.after.push(() => { p.legDouble = (p.legDouble || []).filter(l => l !== f.leg).concat(f.leg); x.notes.push(f.leg + ' cards count double'); }); },
    again: () => {},          // (play() looks for it)
    instead: () => {},          // (resolve() looks for it)
    extraDraw: (g, p, f, x) => { p.extra += f.n; x.notes.push((f.n > 0 ? '+' : '−') + Math.abs(f.n) + ' card a turn'); },
    playAll: (g, p, f, x) => { p.playAll = true; x.notes.push('plays every card'); },
  };
  // the distance a card would move you now (for the screen and the computer players): never more than the leg has left
  function worth(g, p, uid) {
    const c = card(uid); let d = c.dist[p.leg] || 0, times = doubled(p);
    for (const f of c.fx || []) if (holds(g, p, f)) { if (f.do === 'plus') d += f.n; if (f.do === 'half') d += halfLeft(g, p); if (f.do === 'halfLeg') d += halfLeg(g, p); if (f.do === 'double') times *= 2; if (f.do === 'times') times *= f.n; }
    if ((c.fx || []).some(f => f.do === 'finish' && holds(g, p, f))) return course(g).dist[p.leg] - p.dist;
    d *= times; return p.slow ? Math.ceil(d / 2) : d;
  }
  function resolve(g, p, uid, o) {
    const c = card(uid), x = { plus: 0, times: doubled(p), more: 0, notes: o.notes, target: o.target, depth: o.depth || 0, loot: o.loot, after: [] }; p.nextDouble = false;
    const fx = (c.fx || []).filter(f => holds(g, p, f));          // "if behind" is asked before the card moves you
    for (const f of fx) FX[f.do](g, p, f, x);
    const tokens = o.take === 'speed' ? instead(g, p, uid) : 0; if (tokens) { gain(p, tokens, x); x.times = 0; }
    if (!usable(g, p, uid) && !x.stolen) x.times = 0;          // (turned up by another card at the wrong time: it does nothing)
    const leg = p.leg; let d = ((c.dist[p.leg] || 0) + x.plus) * x.times; if (p.slow) d = Math.ceil(d / 2); if (x.finish) d = course(g).dist[p.leg] - p.dist;
    p.legCards = (p.legCards || 0) + 1;
    const moved = advance(g, p, d, x.notes), kept = x.stolen || (c.speed ? null : uid); if (kept && p.leg === leg) p.legPlayed = (p.legPlayed || []).concat({ c: kept, d: moved });
    for (const f of x.after) f();
    return moved + x.more;
  }
  function advance(g, p, d, notes) {
    const len = course(g).dist[p.leg], moved = Math.min(d, len - p.dist); if (d <= 0) return 0;
    p.dist += moved; p.at = ++g.clock;
    if (p.dist >= len) {          // the leg is done; distance left over is not carried into the next one
      notes.push('finished the ' + D.legs[p.leg].name.toLowerCase()); p.slow = false; p.leg++; p.dist = 0; p.legCards = 0; p.legPlayed = [];
      if (p.leg >= LEGS) p.done = 1 + g.players.filter(q => q.done).length;
    }
    return moved;
  }
  function finishTurn(g, p, last) {
    const same = p.extraTurn; p.extraTurn = false; p.triple = false; if (p.nextDouble === 'turn') p.nextDouble = false;
    if (p.more) { last = { cards: p.more.cards.concat(last.cards), moved: p.more.moved + last.moved, notes: p.more.notes.concat(last.notes), leg: p.more.leg }; p.more = null; }
    p.disc.push(...p.hand); p.hand = []; p.last = Object.assign({ clock: ++g.clock }, last); nextTurn(g, same);
  }
  function play(g, p, a) {
    const i = p.hand.indexOf(a.card); if (i < 0) return 'not in your hand'; if (p.choice) return 'keep a speed card first'; if (!usable(g, p, a.card)) return 'not now';
    if (needsTarget(g, p, a.card) && !targets(g, p, a.card).includes(a.target)) return 'target';
    const list = p.playAll && !p.more ? [a.card].concat(p.hand.filter(c => c !== a.card)) : [a.card], notes = [], from = p.leg; let moved = 0;
    for (const c of list) { p.hand.splice(p.hand.indexOf(c), 1); p.played.push(c); if (!p.done) moved += resolve(g, p, c, { target: a.target !== undefined ? a.target : targets(g, p, c)[0], take: a.take, notes }); }
    // "discard your other cards, draw 2 and play 1 more"
    const draw = p.done ? null : list.map(c => (card(c).fx || []).find(f => f.do === 'redraw')).find(Boolean);
    if (draw) { if (!draw.keep) { p.disc.push(...p.hand); p.hand = []; } for (let k = 0; k < draw.n; k++) { const c = drawOne(g, p); if (c) p.hand.push(c); } g.shown++; }
    if (!goesOn(g, p, list, moved, notes, from)) finishTurn(g, p, { cards: list, moved, notes, leg: from });
  }
  // "play one more card for free": the same turn goes on with the cards in hand
  function goesOn(g, p, list, moved, notes, from) {
    if (!p.done && p.hand.length && list.some(c => (card(c).fx || []).some(f => f.do === 'again' || f.do === 'redraw'))) { const m = p.more || { cards: [], moved: 0, notes: [], leg: from }; p.more = { cards: m.cards.concat(list), moved: m.moved + moved, notes: m.notes.concat(notes), leg: m.leg }; return true; }
    return false;
  }
  function playSpeed(g, p, a) {
    const i = p.held.indexOf(a.card); if (i < 0) return 'not your speed card'; if (!usable(g, p, a.card)) return 'not now'; if (has(a.card, 'rob') && !loot(g, p).includes(a.loot)) return 'loot'; if (p.more) return 'play a card from your hand, or end your turn'; if (p.choice) return 'keep a speed card first';
    if (needsTarget(g, p, a.card) && !targets(g, p, a.card).includes(a.target)) return 'target';
    p.held.splice(i, 1); g.speedOut.push(a.card); const notes = [], from = p.leg, moved = resolve(g, p, a.card, { target: a.target, take: a.take, loot: a.loot, notes });
    if (!goesOn(g, p, [a.card], moved, notes, from)) finishTurn(g, p, { cards: [a.card], moved, notes, leg: from });
  }
  function endTurn(g, p) { if (!p.more) return 'play a card first'; if (p.choice) return 'keep a speed card first'; finishTurn(g, p, { cards: [], moved: 0, notes: [], leg: p.leg }); }
  function rest(g, p) {
    if (p.more) return 'end your turn instead'; if (p.choice) return 'keep a speed card first'; const n = Math.min(p.fatigue, R.restRemoves); p.fatigue -= n;
    finishTurn(g, p, { cards: [], moved: 0, notes: ['rested' + (n ? ', −' + n + ' fatigue' : '')], leg: p.leg, rest: true });
  }
  function buySpeed(g, p) {
    if (p.choice) return 'keep a speed card first'; if (p.speed < R.speedCost) return 'speed';
    const three = []; for (let k = 0; k < R.speedOffer; k++) { if (!g.speedDeck.length) { g.speedDeck = rnd(g).shuffle(g.speedOut); g.speedOut = []; } const c = g.speedDeck.pop(); if (c) three.push(c); }
    if (!three.length) return 'no speed cards left'; p.speed -= R.speedCost; p.choice = three; g.shown++;
  }
  function keepSpeed(g, p, i) { if (!p.choice || !p.choice[i]) return 'no such card'; p.held.push(p.choice[i]); p.choice.forEach((c, k) => { if (k !== i) g.speedOut.push(c); }); p.choice = null; }

  // ---------------- scoring ----------------
  function endRace(g) {
    const rank = g.players.map((_, i) => i).sort((a, b) => { const p = g.players[a], q = g.players[b]; return p.done && q.done ? p.done - q.done : p.done ? -1 : q.done ? 1 : ahead(p, q); });
    rank.forEach((i, k) => { const p = g.players[i]; p.place = k + 1; p.won = (g.n - 1 - k + R.lastPlacePoints) * course(g).mult; p.points += p.won; if (!k) p.wins++; });
    g.phase = 'results'; for (const p of g.players) { p.ready = !p.human; g.speedOut.push(...p.held, ...(p.choice || [])); p.held = []; p.choice = null; }
    if (isLast(g)) { g.winners = [standings(g)[0]]; }
  }
  // most points; a tie goes to whoever placed better in the latest race
  const standings = g => g.players.map((_, i) => i).sort((a, b) => g.players[b].points - g.players[a].points || g.players[a].place - g.players[b].place);
  const cap = g => (g.players.some(p => p.points) ? standings(g)[0] : -1);          // who wears the Leader's Cap
  function nextRace(g) {
    if (isLast(g)) { g.phase = 'over'; return; }
    g.order = standings(g).reverse(); g.race++;          // last goes first; of two tied, whoever did worse in the latest race
    if (g.cfg.circuit === 'random') {
      const loser = g.players.findIndex(p => p.place === g.n), pile = rnd(g).shuffle(setOf(g.cfg.standIns).randomRaces.map((_, i) => i));
      g.phase = 'course'; g.turn = loser; g.offer = { cards: pile.slice(0, LEGS), pile: pile.slice(LEGS), swapped: false }; g.shown++;
    } else startTraining(g);
  }
  const raceCard = (g, i) => setOf(g.cfg.standIns).randomRaces[i];
  const canSwap = g => { const o = g.offer; if (!o || o.swapped || !(o.pile.length === undefined ? o.pile : o.pile.length)) return false; const k = raceCard(g, o.cards[0]).kind; return k !== 'mid' && o.cards.every(i => raceCard(g, i).kind === k); };
  function layCourse(g, order) {
    if (!Array.isArray(order) || order.slice().sort().join() !== '0,1,2') return 'one card for each leg';
    const c = order.map(i => raceCard(g, g.offer.cards[i])), m = c.map(x => x.mult), sum = c.reduce((a, x) => a + D.races[D.randomLegs[x.kind]].mult, 0);
    g.courses[g.race] = { key: 'random', name: 'Race ' + (g.race + 1), mult: Math.round(sum / LEGS), dist: m.map((x, k) => x * R.base[k]) };
    g.offer = null; startTraining(g);
  }

  // ---------------- actions ----------------
  function active(g) {
    if (g.phase === 'over') return [];
    if (g.phase === 'race' || g.phase === 'course') return [g.turn];
    return g.players.map((p, i) => (p.ready ? -1 : i)).filter(i => i >= 0);
  }
  function apply(g, a) {
    const p = g.players[a.seat], need = { keep: 'train', stash: 'train', ready: 'train', play: 'race', speed: 'race', buy: 'race', keepSpeed: 'race', rest: 'race', endTurn: 'race', course: 'course', swapCourse: 'course', next: 'results' }[a.type];
    if (!p || !need) return { ok: false, error: 'no such action' }; if (g.phase !== need) return { ok: false, error: 'phase' }; if (!active(g).includes(a.seat)) return { ok: false, error: 'turn' };
    const e = { keep: () => keep(g, p, a.i), stash: () => stash(p, a.card), ready: () => readyUp(g, p), play: () => play(g, p, a), speed: () => playSpeed(g, p, a), buy: () => buySpeed(g, p), keepSpeed: () => keepSpeed(g, p, a.i), rest: () => rest(g, p), endTurn: () => endTurn(g, p),
      course: () => layCourse(g, a.order),
      swapCourse: () => { if (!canSwap(g)) return 'not now'; if (!(a.i in g.offer.cards)) return 'no such card'; g.offer.cards[a.i] = g.offer.pile.shift(); g.offer.swapped = true; g.shown++; },
      next: () => { p.ready = true; if (g.players.every(q => q.ready)) nextRace(g); } }[a.type]();
    return e ? { ok: false, error: e } : { ok: true };
  }
  // what one seat may see: nobody's deck order, and only their own hand, training and speed cards
  function viewFor(g, seat) {
    const v = JSON.parse(JSON.stringify(g)); v.speedLeft = speedLeft(g); delete v.rng; delete v.speedOut; delete v.tiers; delete v.tierOut; delete v.speedDeck; if (v.offer) v.offer.pile = v.offer.pile.length;
    v.players.forEach((p, i) => {
      p.left = p.deck.length + p.disc.length + p.hand.length; p.size = p.pool.length - p.stash.length; p.heldN = p.held.length;
      if (i === seat) { p.deck.sort(); p.pool.sort((a, b) => card(b).tier - card(a).tier || (a < b ? -1 : 1)); return; }
      for (const k of ['deck', 'hand', 'disc', 'pool', 'stash', 'held']) p[k] = []; p.offer = null; p.choice = null;
    });
    return v;
  }
  return { Rivals, usable, loot, last, newGame, apply, active, viewFor, cleanSettings, card, missing, ready, setOf, course, isLast, standings, cap, leader, behind, worth, instead, drawCount, cardsLeft, targets, needsTarget, canSwap, canBuy, raceCard, FX };
})();

;
/* ==== games/triathlon/bots.js ==== */
/* Triathlon: the computer players. They choose from Engine.viewFor (never anybody's hidden cards) and play with the same actions as a person. */
const Bots = (() => {
  const D = GAME_DATA, E = Engine, R = D.rules;
  const level = g => E.Rivals.dials(g.cfg.level);
  const sum = (c, k) => (c.fx || []).filter(f => f.do === k).reduce((t, f) => t + (f.n || 1), 0);
  // how good a card is to own: its distance as a share of each leg's base, and what it does
  const own = c => c.dist.reduce((t, d, k) => t + d / R.base[k], 0) * 3 + sum(c, 'speed') * D.ai.speedToken - sum(c, 'fatigue') * D.ai.fatigueToken + (sum(c, 'half') + sum(c, 'halfLeg') + sum(c, 'finish')) * D.ai.half + (c.fx || []).filter(f => !['speed', 'fatigue', 'only', 'again'].includes(f.do)).length * D.ai.attack / 2;
  // how good it is to play now, in shares of a sprint-size step
  function now(v, p, uid, saves, take) {
    const c = E.card(uid), left = E.course(v).dist[p.leg] - p.dist, d = take ? 0 : E.worth(v, p, uid), step = R.base[p.leg] / 5, use = Math.min(d, left) / step, waste = Math.max(0, d - left) / step;
    let x = use - waste * 0.3 * saves + (d >= left ? 1 : 0);
    x += saves * (sum(c, 'speed') * D.ai.speedToken - sum(c, 'fatigue') * D.ai.fatigueToken + Math.min(p.fatigue, sum(c, 'rest')) * D.ai.fatigueToken);
    if (take) x += E.instead(v, p, uid) * D.ai.speedToken;
    for (const f of c.fx || []) if (['trim', 'slowLeader', 'top', 'again', 'sap', 'tire', 'steal', 'redraw', 'stealAll', 'tireAll', 'nextDouble', 'tripleSpeed', 'extraTurn'].includes(f.do) && (f.if !== 'behind' || E.behind(v, p))) x += D.ai.attack * saves;
    for (const f of c.fx || []) {
      if (f.do === 'swap') x += Math.max(-step * 3, ...E.targets(v, p, uid).map(i => v.players[i].dist - p.dist)) / step;
      if (f.do === 'doubleSpeed') x += p.speed * D.ai.speedToken;
      if (f.do === 'doubleLeg') { const k = D.legs.findIndex(l => l.id === f.leg), to = E.course(v).dist[k]; x += p.leg > k ? -1 : 5 * (p.leg === k ? 1 - p.dist / to : 1) - 1; }
      if (f.do === 'rob') x += Math.max(0, ...E.loot(v, p).map(u => prize(p, u))) / step;
      if (f.do === 'again' && !p.hand.some(u => u !== uid)) x -= D.ai.attack;
    }
    return x;
  }
  // what stealing a card is worth: the distance it gives you
  const prize = (p, u) => E.card(u).dist[p.leg];
  const best = (list, score) => list.reduce((b, x) => { const s = score(x); return !b || s > b.s ? { x, s } : b; }, null);
  // the next action of a computer player, from its own view
  function decide(v, seat, rand) {
    const p = v.players[seat], L = level(v), fuzz = () => (rand() - 0.5) * 2 * L.noise;
    if (v.phase === 'course') { const by = [0, 1, 2].sort((a, b) => E.raceCard(v, v.offer.cards[a]).mult - E.raceCard(v, v.offer.cards[b]).mult); return { type: 'course', order: rand() < 0.5 ? by : [by[1], by[0], by[2]] }; }
    if (v.phase === 'train') {
      if (p.offer) return { type: 'keep', i: best(p.offer.map((_, i) => i), i => own(E.card(p.offer[i])) + fuzz()).x };
      return { type: 'ready' };
    }
    if (p.choice) return { type: 'keepSpeed', i: best(p.choice.map((_, i) => i), i => own(E.card(p.choice[i])) + fuzz()).x };
    if (E.canBuy(v, p)) return { type: 'buy' };
    const options = p.hand.map(c => ({ type: 'play', card: c })).concat(p.more ? [] : p.held.map(c => ({ type: 'speed', card: c }))).filter(o => E.usable(v, p, o.card));
    for (const o of options.slice()) if (E.instead(v, p, o.card)) options.push(Object.assign({ take: 'speed' }, o));
    if (!options.length || (!p.more && p.fatigue >= R.fatiguePer * 2 && L.saves)) return { type: p.more ? 'endTurn' : 'rest' };
    const a = best(options, o => now(v, p, o.card, L.saves, o.take) + fuzz()).x, t = E.targets(v, p, a.card);
    if (t.length) a.target = t.slice().sort((x, y) => v.players[y].leg - v.players[x].leg || v.players[y].dist - v.players[x].dist)[0];
    if (E.card(a.card).fx && E.card(a.card).fx.some(f => f.do === 'rob')) a.loot = best(E.loot(v, p), u => prize(p, u)).x;
    return a;
  }
  // computer players act until it is a person's move
  function run(g) {
    const rand = () => TL.random(g).next();
    for (let k = 0; k < 20000; k++) {
      const seat = E.active(g).find(i => !g.players[i].human); if (seat === undefined) return g;
      const a = Object.assign({ seat }, decide(E.viewFor(g, seat), seat, rand)), r = E.apply(g, a);
      if (!r.ok) throw new Error('Triathlon: a computer player tried ' + JSON.stringify(a) + ': ' + r.error);
      if (g.players.every(p => !p.human) && g.phase === 'over') return g;
    }
    throw new Error('Triathlon: the computer players never finished');
  }
  return { decide, run, own };
})();

;
/* ==== games/triathlon/pieces.js ==== */
/* =====================================================================
   Triathlon: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), made from cards.js and data.js.
   ===================================================================== */
const TriathlonPieces = (() => {
  const D = GAME_DATA, K = TRIATHLON_CARDS, P = TL.parts, SEATS = D.limits.bots[1] + 1;
  const TIER = ['#8fa7b8', '#3fae6a', '#2f7fe0', '#8a4fd8', '#e8a317'];
  const body = c => (c.dist.some(Boolean) ? D.legs.map((l, i) => l.name + ' **' + c.dist[i] + '**').join('   ') + '\n' : '') + (c.text || '');
  const groups = [
    K.deck.length && P.make('card', { id: 'deck', name: 'Card', deck: 'deck', back: 'back-deck', look: 'rules', variants: K.deck.map(c => ({ id: c.id, name: c.name, count: c.count, subtitle: 'Tier ' + c.tier, band: TIER[c.tier], text: body(c) })) }),
    K.deck.length && P.back('back-deck', { look: 'striped', title: D.title, fill: '#0b4f7a', accent: '#ffe600', edge: '#06263c' }),
    K.speed.length && P.make('card', { id: 'speed', name: 'Speed card', deck: 'speed', back: 'back-speed', look: 'rules', variants: K.speed.map(c => ({ id: c.id, name: c.name, count: c.count, subtitle: 'Speed', band: '#ffe600', text: body(c) })) }),
    K.speed.length && P.back('back-speed', { look: 'striped', title: 'Speed', fill: '#d8374a', accent: '#ffe600', edge: '#4a0d16' }),
    P.make('token', { id: 'speed-token', name: 'Speed', count: 24, look: 'chip', icon: 'bolt', fill: '#ffe600', size: [16, 16] }),
    P.make('token', { id: 'fatigue-token', name: 'Fatigue', count: 36, look: 'chip', icon: 'drop', fill: '#7a8794', size: [16, 16] }),
    P.make('token', { id: 'leaders-cap', name: "Leader's Cap", count: 1, look: 'badge', icon: 'crown', fill: '#ffe600' }),
    P.make('counter', { id: 'distance', name: 'Distance', count: SEATS, look: 'dial', min: 0, max: 200, start: 0, icon: 'star', fill: '#1296d4' }),
    P.make('counter', { id: 'points', name: 'Points', count: SEATS, look: 'plate', min: 0, max: 200, start: 0, icon: 'crown', fill: '#f08a1c' }),
  ].filter(Boolean);
  const all = P.combine(...groups);
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'tier', 'swim', 'bike', 'run', 'text']]
    .concat(K.deck.map(c => [c.id, 'deck', c.count, c.name, 'back-deck', c.tier, ...c.dist, c.text || '']))
    .concat(K.speed.map(c => [c.id, 'speed', c.count, c.name, 'back-speed', '', ...c.dist, c.text || ''])));
  const layout = {
    table: [900, 700],
    zones: {
      deck: { kind: 'pile', at: [-120, 0], label: 'Cards' }, speed: { kind: 'pile', at: [-50, 0], label: 'Speed cards' }, tokens: { kind: 'area', at: [100, 0], label: 'Tokens' },
      hand: { kind: 'hand', owner: 'seat', at: [0, 110], label: 'Hand' }, played: { kind: 'row', owner: 'seat', at: [0, 70], face: 'up', label: 'Played' },
    },
    setup: [...(K.deck.length ? [{ deck: 'deck', zone: 'deck', faceDown: true }] : []), ...(K.speed.length ? [{ deck: 'speed', zone: 'speed', faceDown: true }] : []), { component: 'speed-token', zone: 'tokens' }, { component: 'fatigue-token', zone: 'tokens' }],
  };
  return { csv, components: all.components, faces: all.faces, layout };
})();

;
/* ==== games/triathlon/theme.js ==== */
/* Triathlon: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const TriathlonTheme = String.raw`
.t-root { color: #06263c; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; background: linear-gradient(#0b4f7a, #06263c); }
a { text-decoration: none; }
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 10px; padding: max(10px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom)); }
.btn { min-height: 56px; padding: 6px 18px; border-radius: 14px; font-size: 20px; font-weight: 800; background: #fff; box-shadow: 0 4px 0 #9db4c4; display: flex; align-items: center; justify-content: center; text-align: center; flex: none; width: 100%; }
.btn:active { transform: translateY(3px); box-shadow: 0 1px 0 #9db4c4; } .btn.go { background: #ffe600; box-shadow: 0 4px 0 #b39b00; font-size: 24px; min-height: 66px; font-style: italic; font-weight: 900; } .btn[disabled] { opacity: .5; }
.t-paged { color: #fff; } .t-paged .t-head .chip { flex: none; padding: 0 18px; } .t-set-play .btn { color: #06263c; } .t-pick > .chip { background: #14486b; border: 1.5px solid #ffffff2e; } .t-pick > .chip.on { background: #ffe600; color: #06263c; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; flex: none; }
.libback { background: #06263ccc; border-color: #ffffff90; color: #fff; }
/* the main menu */
.t-screen.menu { padding: 0; gap: 0; background: #06263c; } .menu > .t-credits { color: #fff; } .poster { position: relative; flex: 1; min-height: 0; overflow: hidden; } .scene, .scene > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.logo { position: absolute; top: max(68px, calc(env(safe-area-inset-top) + 56px)); left: 0; right: 0; text-align: center; font-size: clamp(50px, 14.5vw, 124px); line-height: .95; font-weight: 900; font-style: italic; letter-spacing: -.03em; color: #fff; -webkit-text-stroke: 10px #06263c; paint-order: stroke fill; }
.tagline { position: absolute; top: calc(max(68px, calc(env(safe-area-inset-top) + 56px)) + clamp(54px, 15vw, 130px)); left: 50%; transform: translateX(-50%) skewX(-8deg); white-space: nowrap; background: #ffe600; padding: 4px 18px; font-size: clamp(18px, 3.4vw, 28px); font-weight: 900; font-style: italic; }
.hero { position: absolute; width: clamp(96px, 23vw, 190px); animation: tribob 1.6s ease-in-out infinite; } .hero svg { width: 100%; display: block; } .h0 { left: 8%; top: 47%; } .h1 { left: 40%; top: 57%; animation-delay: -.5s; } .h2 { right: 5%; top: 73%; animation-delay: -1s; }
@keyframes tribob { 50% { transform: translate(8px, -7px); } }
.options { flex: none; background: #06263c; color: #fff; padding: 14px max(14px, calc(50% - 330px)) max(12px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 8px; } .options .btn { color: #06263c; }
.opt { display: flex; align-items: center; gap: 10px; } .opt > .small { width: 62px; font-size: 16px; font-weight: 700; flex: none; } .chips { display: flex; flex: 1; gap: 5px; min-width: 0; }
.chip { flex: 1; min-width: 0; min-height: 44px; border-radius: 10px; background: #14486b; color: #fff; font-size: 17px; font-weight: 700; } .chip.on { background: #ffe600; color: #06263c; }
.note { font-size: 15px; opacity: .85; padding-left: 72px; } .teach { min-height: 44px; color: #fff; font-size: 16px; font-weight: 700; opacity: .8; } .teach.on { opacity: 1; color: #ffe600; }
.soon { background: #fff; color: #06263c; border-radius: 14px; padding: 12px 16px; font-size: 17px; text-align: center; } .soon b { display: block; font-size: 24px; font-weight: 900; font-style: italic; }
/* the top bar */
.t-bar { display: flex; gap: 8px; align-items: center; flex: none; min-height: 52px; color: #fff; } .menubtn { border-radius: 27%; background: #fff; color: #06263c; }
.where { flex: 1; min-width: 0; text-align: right; line-height: 1.15; } .where .name { display: block; font-size: 24px; font-weight: 900; font-style: italic; } .where .times { color: #ffe600; } .where .small { font-size: 16px; opacity: .9; white-space: pre-wrap; }
/* the course */
.course { position: relative; flex: 0 0 auto; margin: 0 -12px; border-block: 4px solid #fff; padding-top: 38px; }
.ground { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(3, 1fr); } .leg { display: flex; justify-content: space-between; align-items: flex-start; padding: 5px 12px; font-size: 20px; font-weight: 900; font-style: italic; color: #fff; border-right: 5px dashed #fff; } .leg:last-child { border-right: 12px solid #fff; }
.g0 { background: repeating-linear-gradient(174deg, #1590cc 0 16px, #1c9dda 16px 32px); } .g1 { background: #4a5361; } .g2 { background: #c9354a; }
.lanes { position: relative; display: flex; flex-direction: column; } .lane { position: relative; display: block; width: 100%; height: clamp(74px, 9.4vh, 108px); border-top: 2px solid #ffffff70; text-align: left; }
.lane.me { background: #ffffff2e; } .lane.aim { background: #ffe60088; animation: tripulse 1s infinite; } @keyframes tripulse { 50% { background: #ffe60044; } }
.who, .did { position: absolute; font-size: 14px; font-weight: 700; color: #fff; background: #06263cc4; border-radius: 8px; padding: 2px 8px; z-index: 1; max-width: 62%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .who { left: 6px; top: 4px; display: flex; align-items: center; gap: 6px; } .who .dot { width: 12px; height: 12px; border-radius: 50%; } .did { right: 16px; bottom: 4px; } .did .played { font-weight: 900; color: #ffe600; margin-right: 6px; }
.racer { --at: 0; position: absolute; bottom: 2px; width: 76px; left: calc(4px + (100% - 92px) * var(--at)); } .racer { transition: left .7s cubic-bezier(.3, .1, .3, 1); } .racer svg { width: 100%; display: block; }
/* tokens */
.tray { display: flex; gap: 8px; flex: none; min-height: 74px; } .tok, .held { flex: 1 1 0; min-width: 0; border-radius: 14px; padding: 6px 10px; background: #ffffff; text-align: left; line-height: 1.15; display: flex; flex-direction: column; justify-content: center; gap: 3px; overflow: hidden; } .tok .n, .held .n { font-size: 18px; font-weight: 700; } .tok .small, .held .small { font-size: 14px; }
.tok.hot, .held { background: #ffe600; } .tok.warn { background: #ffb8a8; } .tok.dk { flex: 0 0 74px; text-align: center; background: #14486b; color: #fff; } .tok.dk .n { font-size: 26px; } .held:disabled { opacity: .7; }
.t-meter { display: flex; gap: 4px; } .t-meter .t-pip { width: 14px; height: 14px; border-radius: 50%; border: 2px solid #06263c; } .y .t-pip { background: #ffc400; } .k .t-pip { background: #5c6a76; } .t-meter .t-pip.off { background: none; opacity: .35; }
.say { flex: none; text-align: center; font-size: 21px; font-weight: 700; color: #fff; } .say .leg-name { background: #fff; border-radius: 8px; padding: 1px 10px; font-weight: 900; font-style: italic; }
/* cards */
.hand { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 10px; } .race .hand { margin-bottom: calc(-1 * max(12px, env(safe-area-inset-bottom))); } .race .hand .t-card { border-radius: 16px 16px 0 0; }
.none { grid-column: 1 / -1; color: #fff; font-size: 20px; text-align: center; padding-top: 30px; }
.t-card { --t: #7d95a6; position: relative; border-radius: 16px; background: #fdfcf6; overflow: hidden; display: flex; flex-direction: column; text-align: center; min-width: 0; min-height: 0; box-shadow: 0 4px 12px #0006; color: #06263c; } .hand .t-card { animation: trideal .3s backwards; } .hand .t-card:nth-child(2) { animation-delay: .06s; } .hand .t-card:nth-child(3) { animation-delay: .12s; } @keyframes trideal { from { transform: translateY(60px); opacity: 0; } }
.t1 { --t: #2f9a5b; } .t2 { --t: #2a6fd0; } .t3 { --t: #7a3fc8; } .t4 { --t: #c98200; } .ts { --t: #d8374a; }
.s-band { background: var(--t); color: #fff; padding: 8px 6px; line-height: 1.1; flex: none; } .s-band b { display: block; font-size: clamp(16px, 3vw, 25px); font-weight: 800; } .s-band .small { font-size: 14px; }
.s-big { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--leg); line-height: .95; } .s-big .n { font-size: clamp(56px, 15vw, 132px); font-weight: 900; font-style: italic; } .s-big .small { font-size: clamp(16px, 2.6vw, 22px); font-weight: 800; }
.s-legs { display: grid; grid-template-columns: repeat(3, 1fr); flex: none; } .s-legs .t-box { padding: 5px 2px; color: var(--c); opacity: .75; } .s-legs .t-box.on { opacity: 1; background: var(--c); color: #fff; } .s-legs .small { display: block; font-size: clamp(12px, 1.9vw, 15px); font-weight: 700; } .s-legs .n { font-size: clamp(20px, 4vw, 32px); font-weight: 900; }
.t-card.plain .s-legs { flex: 1 1 auto; align-content: center; } .t-card.plain .s-legs .t-box { opacity: 1; } .hand .t-card.plain .s-legs { grid-template-columns: 1fr; align-content: stretch; min-height: 0; } .hand .t-card.plain .s-legs .t-box { display: flex; flex-direction: column; justify-content: center; background: color-mix(in srgb, var(--c) 13%, transparent); border-bottom: 3px solid #fdfcf6; } .hand .t-card.plain .s-legs .n { font-size: clamp(40px, min(17vw, 11.5vh), 150px); line-height: .95; font-style: italic; } .hand .t-card.plain .s-legs .small { font-size: clamp(14px, 2.6vw, 22px); }
.s-txt { flex: none; padding: 6px 8px 12px; font-size: clamp(14px, 2.4vw, 20px); font-weight: 600; line-height: 1.22; } .s-txt:empty { display: none; } .hand .s-txt { min-height: 5.6em; } .hand .s-txt:empty { display: block; }
.s-stand { flex: none; font-size: 12px; font-weight: 700; letter-spacing: .08em; background: #06263c; color: #fff; padding: 3px; }
.t-card.aimed { outline: 6px solid #ffe600; outline-offset: -6px; } .t-card.mult { justify-content: center; } .t-card .s-mult { font-size: clamp(70px, 18vw, 150px); font-weight: 900; font-style: italic; } .t-card.mult.off { opacity: .3; }
.steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; flex: none; } .steps .t-token { background: var(--t); color: #fff; border-radius: 10px; padding: 8px 0; text-align: center; font-size: 17px; font-weight: 700; opacity: .4; } .steps .now { opacity: 1; outline: 3px solid #fff; } .steps .did { opacity: .75; }
.deck { flex: 1; min-height: 0; overflow-y: auto; touch-action: pan-y; display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); grid-auto-rows: minmax(190px, auto); gap: 10px; } .deck .t-card { min-height: max-content; } .deck .s-band b { font-size: 18px; } .deck .s-txt { font-size: 15px; } .deck .s-legs .n { font-size: 30px; } .t-card.stashed { opacity: .38; } .t-card.stashed::after { content: "Stashed"; position: absolute; inset: auto 0 38%; background: #06263c; color: #fff; font-size: 20px; font-weight: 800; padding: 6px; }
.t-card.words .s-txt { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; min-height: 0; font-size: clamp(16px, 3vw, 25px); font-weight: 700; } .t-card.no, .held.no { opacity: .45; } .race .loot { grid-auto-rows: 250px; } .loot .s-big .n { font-size: 54px; }
/* laying out a race */
.slots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; flex: 0 0 26%; } .slot { border-radius: 16px; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; } .slot .n { font-weight: 700; font-size: 22px; font-style: italic; } .slot .small { font-size: smaller; } .slot .big { font-size: 60px; font-weight: 900; font-style: italic; line-height: 1.1; }
/* results and the end */
.board { display: flex; flex-direction: column; gap: 10px; flex: 1; justify-content: center; min-height: 0; } .r { display: flex; align-items: center; gap: 12px; background: #fff; border-radius: 16px; padding: 8px 16px; flex: 0 1 150px; min-height: 66px; } .r.me { background: #ffe600; } .r .place { font-style: normal; font-size: 34px; width: 56px; font-weight: 800; } .r .pic { width: 76px; } .pic svg { width: 100%; display: block; } .r .name { flex: 1; font-size: 25px; font-weight: 700; } .r .won { font-size: 22px; font-weight: 700; } .r .points { font-size: 44px; font-weight: 900; font-style: italic; min-width: 60px; text-align: right; }
.podium { display: grid; grid-template-columns: repeat(3, 1fr); align-items: end; flex: 0 1 34%; min-height: 0; padding: 0 4%; } .podium .pic { width: 70%; margin: 0 auto; } .podium .p0 .pic { animation: tribob 1s infinite; } .block { background: #fff; border-radius: 10px 10px 0 0; text-align: center; font-size: 18px; font-weight: 700; padding: 6px; } .block .n { display: block; font-size: 34px; font-weight: 900; font-style: italic; } .p0 .block { background: #ffe600; padding-bottom: 60px; } .p1 .block { padding-bottom: 32px; } .winner { color: #fff; text-align: center; font-size: 34px; font-weight: 900; font-style: italic; flex: none; } .podium ~ .board .r { flex-basis: 84px; }
/* the menu sheet and tips */
.t-shade { position: absolute; inset: 0; z-index: 40; background: #06263cb8; display: flex; align-items: flex-end; justify-content: center; } .t-sheet { width: min(720px, 100%); max-height: 94%; overflow-y: auto; touch-action: pan-y; background: #eaf4fa; border-radius: 22px 22px 0 0; padding: 18px 18px max(18px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; } .t-sheet .t-title { font-size: 28px; font-weight: 900; font-style: italic; } .t-sheet p, .t-sheet li { font-size: 18px; line-height: 1.38; } .t-page { display: grid; gap: 10px; } .t-sheet ul { margin: 0; padding-left: 20px; display: grid; gap: 6px; }
.t-tip { position: absolute; z-index: 30; left: 50%; top: 24%; transform: translateX(-50%); width: min(440px, 88%); background: #ffe600; border-radius: 18px; padding: 16px 20px; font-size: 20px; line-height: 1.3; text-align: center; box-shadow: 0 10px 34px #000a; } .t-tip .t-title { display: block; font-size: 25px; font-weight: 900; font-style: italic; } .t-tip .small { display: block; margin-top: 8px; font-size: 15px; }
@media (max-width: 560px) { .where { margin-left: 100px; } .where .name { font-size: 20px; } .where .small { font-size: 14px; } .chip { font-size: 15px; } .deck { grid-template-columns: 1fr 1fr; } .hand { gap: 6px; } .tok .small, .held .small { font-size: 12px; } .tok .n, .held .n { font-size: 16px; } .tok.dk { flex-basis: 54px; padding: 4px; } .options { gap: 6px; } .leg { font-size: 17px; padding: 6px 8px; } .racer { width: 64px; } .r { padding: 6px 10px; gap: 8px; } .r .name { font-size: 20px; } .r .place { width: 42px; font-size: 28px; } .r .pic { width: 56px; } .btn { font-size: 18px; } .slot .big { font-size: 44px; } }
/* sideways: the course on the left, the cards on the right */
@media (orientation: landscape) and (min-width: 700px) {
  .t-screen.menu { flex-direction: row; } .poster { flex: 1.1; } .options { flex: 1; justify-content: center; padding: 14px 20px; overflow-y: auto; touch-action: pan-y; } .logo { font-size: 7.4vw; } .tagline { top: calc(76px + 7.6vw); }
  .race { display: grid; grid-template: auto auto 1fr auto / minmax(0, 1fr) minmax(0, 1fr); column-gap: 14px; } .race .t-bar { grid-area: 1 / 1; } .race .course { grid-area: 2 / 1 / 4 / 2; margin-right: 0; align-self: stretch; } .race .lanes { height: 100%; } .race .lane { flex: 1; height: auto; min-height: 0; } .race .tray { grid-area: 4 / 1; } .race .say { grid-area: 1 / 2; align-self: center; } .race .hand, .race .loot { grid-area: 2 / 2 / 5 / 3; } .s-big .n { font-size: clamp(48px, 8vw, 110px); } .podium { flex-basis: 30%; padding: 0 25%; }
}
@media (max-height: 480px) { .s-txt { font-size: 13px; padding: 3px 5px; } .hand .s-txt { min-height: 0; } .s-big .n { font-size: 44px; } .s-band { padding: 3px; } .s-band b { font-size: 15px; } .s-band .small, .s-stand { font-size: 11px; } .menu .options { justify-content: flex-start; } .r { min-height: 48px; } .podium { display: none; } .racer { width: 46px; } .tray { min-height: 56px; } .t-meter { display: none; } }
.race:has(.ask) .hand { margin-bottom: 0; } .race:has(.ask) .hand .t-card { border-radius: 16px; } .ask { flex: none; } .ask .btn { padding-left: 6px; padding-right: 6px; }
@media (max-width: 560px), (max-height: 480px) { .race:has(.ask) .s-legs { display: none; } .race:has(.ask) .hand .s-txt { min-height: 0; } .ask .btn { font-size: 18px; } }
@media (orientation: landscape) and (min-width: 700px) { .race:has(.ask) .hand { grid-row: 2 / 4; } .race .ask { grid-area: 4 / 2; align-self: end; } }
@media (max-height: 480px) { .t-card.words .s-txt { font-size: 15px; } }
@media (max-height: 480px) { .hand .t-card.mult .s-legs { grid-template-columns: repeat(3, 1fr); } .hand .t-card.mult .s-legs .t-box { border-bottom: 0; } .hand .t-card.mult .s-legs .n { font-size: 34px; } .hand .t-card.mult .s-legs .small { font-size: 14px; } }
@media (prefers-reduced-motion: reduce) { .t-root * { animation: none !important; transition: none !important; } }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.chip { min-height: 54px; } .teach { min-height: 54px; font-size: 18px; align-self: center; width: auto; padding: 0 24px; }
@media (min-width: 700px) { .t-shade { align-items: center; } .t-sheet { border-radius: 24px; } }
`;

;
/* ==== games/triathlon/table.js ==== */
/* =====================================================================
   Triathlon: its table, laid out from the engine's parts (engine/scene.js): the main menu, laying out a randomized race, training,
   the race, the results and the end. The sizes and colours are in theme.js.
   ===================================================================== */
const TriathlonTable = (() => {
  const D = GAME_DATA, R = D.rules, E = Engine, L = D.legs;
  const act = a => ({ move: { move: 'act', args: { a } } }), medal = n => ['🥇', '🥈', '🥉'][n - 1] || n + 'th', cls = (...a) => a.filter(Boolean).join(' ');

  // ---------------- drawings: a racer in each leg, in their own colour, facing right; and the poster of the main menu ----------------
  const SKIN = ['#f2c19a', '#8a5a3c', '#fbe0c8', '#b97f5a'];
  function racer(leg, i, cap) {
    const c = D.colors[i], s = SKIN[i], st = `stroke="#06263c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"`, limb = (d, col, w) => `<path d="${d}" fill="none" stroke="#06263c" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const head = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="${s}" ${st}/><path d="M${x - 9} ${y - 1}a9 9 0 0 1 18 0Z" fill="${cap ? '#dfff00' : c}" ${st}/>${cap ? `<path d="M${x + 7} ${y - 1}h8" ${st} stroke="#dfff00"/>` : ''}`;
    const body = [
      limb('M14 44L38 42', c, 9) + limb('M38 42Q46 16 62 30', s, 5) + head(54, 40) + `<path d="M2 50q8 -7 16 0t16 0t16 0t16 0t12 0v14H2Z" fill="#5cc4f0" stroke="#fff" stroke-width="2.5"/>`,
      `<circle cx="18" cy="50" r="12" fill="none" ${st} stroke-width="4"/><circle cx="60" cy="50" r="12" fill="none" ${st} stroke-width="4"/><path d="M18 50L32 34H54L38 50ZM54 34L60 50M54 34L52 27h7" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>` + limb('M30 30L42 38L38 50', s, 5) + limb('M30 28L46 18', c, 9) + limb('M46 19L56 28', s, 4.5) + head(53, 11),
      limb('M36 38L26 48L14 46', s, 5.5) + limb('M36 38L48 46L44 59', s, 5.5) + limb('M40 22L28 30L22 22', s, 4.5) + limb('M36 37L42 21', c, 10) + limb('M43 23L52 31L60 24', s, 4.5) + head(47, 10),
    ][leg];
    return `<svg viewBox="0 0 80 66" aria-hidden="true">${body}</svg>`;
  }
  const sunset = () => `<svg viewBox="0 0 800 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
      <linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#123f7a"/><stop offset=".45" stop-color="#f0566a"/><stop offset=".75" stop-color="#ffb347"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>
      <linearGradient id="tsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36b4e8"/><stop offset="1" stop-color="#0b5f96"/></linearGradient></defs>
      <rect width="800" height="620" fill="url(#tsky)"/><g transform="translate(400 262)"><g fill="#fff3b0" opacity=".22">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-26 -420L26 -420Z" transform="rotate(${i * 30 - 165})"/>`).join('')}</g><circle r="84" fill="#fff3b0"/></g>
      <path d="M0 262L120 170L210 240L330 140L450 250L560 180L680 250L800 190V330H0Z" fill="#5a2f6e"/><path d="M0 290L160 226L300 282L470 220L640 284L800 236V340H0Z" fill="#3d2456"/>
      <path d="M0 300H800V420H0Z" fill="url(#tsea)"/><g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"><path d="M20 330q14 -9 28 0t28 0t28 0M300 322q14 -9 28 0t28 0M560 336q14 -9 28 0t28 0t28 0M120 396q14 -9 28 0t28 0M640 392q14 -9 28 0t28 0"/></g>
      <path d="M0 410Q400 384 800 410V520H0Z" fill="#3b4350"/><path d="M0 462Q400 436 800 462" fill="none" stroke="#ffe600" stroke-width="6" stroke-dasharray="44 30"/>
      <path d="M0 512Q400 488 800 512V620H0Z" fill="#d8374a"/><g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4"><path d="M0 548Q400 524 800 548M0 590Q400 566 800 590"/></g></svg>`;

  // ---------------- a card: its name and tier, how far it goes on each leg, what it does ----------------
  function card(t, uid, o = {}) {
    const c = E.card(uid), leg = o.leg, words = c.dist.every(d => !d);          // (a card that is 0 for everything doesn't print the zeros: Patrick, January 1, 2027)
    return t.card({
      band: [t.token(`**${c.name}**`), t.token(c.speed ? 'Speed' : 'Tier ' + c.tier, 'small')],
      big: leg === undefined || words && !o.worth ? null : [t.token(String(o.worth), 'n'), t.token(L[leg].name, 'small')],
      legs: words ? null : L.map((l, i) => t.box([t.text(l.name, 'small'), t.token(String(c.dist[i]), 'n')], { look: i === leg ? 'on' : '', style: { '--c': l.color } })),
      txt: c.text || '',
    }, Object.assign({ key: 'card-' + uid, label: c.name }, o.act, { look: cls('t' + (c.speed ? 's' : c.tier), leg === undefined ? 'plain' : 'worth', words ? 'words' : '', o.look), style: leg === undefined ? {} : { '--leg': L[leg].color } }));
  }

  // ---------------- the main menu ----------------
  const settings = t => E.cleanSettings(t.keep('settings', {})), btn = (t, text, o, look) => t.button(text, Object.assign({ look: cls('btn', look) }, o));
  const options = t => ({ settings: settings(t) });
  function playersFor(c) {
    return [{ kind: 'human', name: 'You' }].concat(Array.from({ length: c.bots }, (_, k) => ({ kind: 'bot', level: c.level, name: D.names[k] })));
  }
  const start = t => ({ players: playersFor(settings(t)), options: options(t) });
  // a new game, one question after the other (Patrick, January 1, 2027; until then all of it stood on the main menu)
  function setUp(t, S, change) {
    const pick = (key, list, o) => t.pick(S[key], list, v => ({ run: () => change({ [key]: v }) }), Object.assign({ name: key }, o)), decks = Object.keys(D.starts).map(k => [k, D.starts[k].name]), circuit = [['set', 'Set races'], ['random', 'Randomized']];
    return t.paged([t.head('New game'), t.setUp({
      who: { ask: 'Who do you race?', note: { online: 'Each on your own device. You send a link, and friends take the computer’s places.' } },
      asks: [
        { ask: 'How many rivals?', kids: [pick('bots', [[1, '1'], [2, '2'], [3, '3']]), t.who === 'online' && S.bots === 1 ? null : t.levelPick(S.level, level => ({ run: () => change({ level }) }))] },
        { ask: 'How many races?', kids: pick('races', [1, 2, 3, 4, 5, 6, 7].map(n => [n, String(n)])) },
      ],
      more: { now: [circuit.find(c => c[0] === S.circuit)[1], D.starts[S.start].name, S.teach ? 'Teach me' : ''].filter(Boolean), asks: [
        { ask: 'Circuit', kids: pick('circuit', circuit) },
        { ask: 'Decks', kids: pick('start', decks), note: D.starts[S.start].note + '.' },
        { ask: 'Teach me how to play', kids: t.pick(S.teach, [[true, 'On'], [false, 'Off']], teach => ({ run: () => { change({ teach }); if (teach && !S.teach) t.tips.again(); } }), { small: true }) },
      ] },
      play: start(t), word: 'Start racing', look: 'btn go',
    })], 'custom');
  }
  function front(t) {
    const S = settings(t), kept = t.savedGame(), going = !!kept && !kept.over, change = x => t.save('settings', E.cleanSettings(Object.assign({}, S, x)));
    if (t.v.page === 'custom') return setUp(t, S, change);
    return t.screen([
      t.library('libback'),
      t.box([t.art('sunset', [], 'scene'), [[0, 2], [1, 0], [2, 1]].map(([leg, i], k) => t.art('racer', [leg, i], 'hero h' + k)), t.title('TRIATHLON', 'logo'), t.text('Train, Race, Score!', 'tagline')], 'poster'),
      t.col([
        going ? btn(t, 'Continue', { do: 'continue' }, 'go') : null, btn(t, 'New game', { set: { page: 'custom' } }, going ? '' : 'go'),
        t.grid([btn(t, 'How to play', { open: 'how' }), btn(t, 'Settings', { do: 'settings' }), t.achievements('btn')], 'two'),
      ], 'options'), t.credits(),
    ], 'menu');
  }

  // ---------------- the race ----------------
  const bar = (t, title, sub) => t.bar([t.menuButton('menubtn'), t.box([t.box(title, 'name'), t.token(sub, 'small')], 'where')]);
  const raceNo = g => `Race ${g.race + 1} of ${g.cfg.races}`, distances = c => c.dist.map((d, i) => L[i].icon + ' ' + d).join('  ');
  const legName = (t, k) => t.token(L[k].name, { look: 'leg-name', style: { color: L[k].color } });
  // playing a card: some make you choose a rival to change places with
  function playing(t, g, p, uid) {
    if (!E.usable(g, p, uid)) return { off: true };
    if (p.held.includes(uid) && (E.card(uid).fx || []).some(f => f.do === 'rob')) return { set: { rob: t.v.rob === uid ? null : uid } };          // which of the leader's cards: shown in place of your hand
    if (E.instead(g, p, uid)) return { set: { or: t.v.or === uid ? null : uid } };          // distance or speed tokens: asked below the cards
    const a = { type: p.held.includes(uid) ? 'speed' : 'play', card: uid }, to = E.needsTarget(g, p, uid) ? E.targets(g, p, uid) : [];
    return to.length > 1 ? { set: { aim: t.v.aim === uid ? null : uid } } : act(to.length ? Object.assign(a, { target: to[0] }) : a);
  }
  function course(t, g) {
    const c = E.course(g), cap = E.cap(g), me = g.players[t.me], aim = t.v.aim, targets = aim ? E.targets(g, me, aim) : [], does = aim ? (E.card(aim).fx || []).map(f => f.do) : [], kind = does.includes('steal') ? 'speed' : does.includes('tire') || does.includes('pass') ? 'fatigue' : null;          // (while you choose a racer: how many of those tokens each has)
    const lane = (p, i) => {
      const l = p.last, at = p.done ? 1 : (p.leg + p.dist / c.dist[p.leg]) / L.length, note = p.done ? medal(p.done) + ' Finished' : l && !l.rest ? `${l.cards.map(x => E.card(x).name).join(', ')} +${l.moved}` : l ? 'Rested' : '';
      const more = l && !p.done ? l.notes.filter(n => !n.startsWith('rested')).join(' · ') : '', to = targets.includes(i);
      return t.box([
        t.box([t.token('', { look: 'dot', style: { background: D.colors[i] } }), p.name + (p.slow ? ' · half speed' : '') + (p.out ? ' · out of cards' : '') + (to && kind ? ` · ${p[kind]} ${kind}` : '')], Object.assign({ look: 'who' }, !to && t.opponent(i) ? { open: 'rival', arg: i } : {})),
        t.art('racer', [Math.min(p.leg, 2), i, cap === i], { look: 'racer', style: { '--at': at } }), note ? t.box([t.token(note, 'played'), more], 'did') : null,
      ], Object.assign({ look: cls('lane', i === t.me ? 'me' : '', to ? 'aim' : '', g.turn === i && g.phase === 'race' ? 'turn' : ''), key: 'lane-' + i }, to ? act({ type: me.held.includes(aim) ? 'speed' : 'play', card: aim, target: i }) : {}));
    };
    return t.box([t.grid(L.map((l, i) => t.row([t.token(l.name), t.token(String(c.dist[i]))], 'leg g' + i)), 'ground'), t.col(g.players.map(lane), 'lanes')], 'course');
  }
  function race(t, g) {
    const p = g.players[t.me], c = E.course(g), mine = g.turn === t.me && g.phase === 'race', free = mine && !p.choice, left = p.done ? 0 : c.dist[p.leg] - p.dist, buy = free && E.canBuy(g, p), aim = t.v.aim, or = free && p.hand.concat(p.held).includes(t.v.or) ? t.v.or : null, rob = free && p.held.includes(t.v.rob) && E.usable(g, p, t.v.rob) ? t.v.rob : null, speeds = free && !p.more && p.held.length > 0 && !!t.v.speeds;
    const hand = list => t.grid(list, { look: 'hand', style: { '--n': Math.max(3, (p.choice || p.hand).length) } }), worth = (u, a, look) => card(t, u, { act: a, look, leg: p.leg, worth: E.worth(g, p, u) });
    const pips = (n, of, kind) => t.meter({ icon: '', n, of: Math.max(n, of), look: kind });
    const tray = t.row([
      t.button(null, Object.assign({ look: cls('tok sp', buy ? 'hot' : ''), off: !buy, kids: [t.text(`Speed ${p.speed}`, 'n'), pips(Math.min(p.speed, 6), R.speedCost, 'y'), t.text(buy ? 'Tap for a speed card' : R.speedCost + ' for a speed card', 'small')] }, act({ type: 'buy' }))),
      t.button(null, Object.assign({ look: cls('tok ft', p.fatigue >= R.fatiguePer ? 'warn' : ''), off: !free || !!p.more, kids: [t.text(`Fatigue ${p.fatigue}`, 'n'), pips(Math.min(p.fatigue, 9), R.fatiguePer, 'k'), t.text(`Tap to rest: −${R.restRemoves}`, 'small')] }, act({ type: 'rest' }))),
      p.held.length ? t.button(null, { look: cls('held', speeds ? 'hot' : ''), key: 'held', off: !free || !!p.more, set: { speeds: !speeds, aim: null, or: null, rob: null }, kids: [t.text(p.held.length === 1 ? E.card(p.held[0]).name : p.held.length + ' speed cards', 'n'), t.text(speeds ? 'Tap for your hand' : p.held.length === 1 ? 'Your speed card' : 'Tap to see them', 'small')] }) : null,
      t.box([t.text(String(p.left), 'n'), t.text('cards left', 'small')], 'tok dk'),
    ], 'tray');
    const say = p.choice ? 'Keep one speed card' : p.done ? `You finished ${medal(p.done)}` : aim ? 'Tap the racer to ' + ({ tire: 'tire out', pass: 'give your fatigue to', steal: 'steal speed from' }[((E.card(aim).fx || []).find(f => ['tire', 'pass', 'steal'].includes(f.do)) || {}).do] || 'switch places with') : or ? `${E.card(or).name}: which one?` : rob ? `Steal which of ${E.leader(g).name}’s cards?` : speeds ? 'Play a speed card' : p.more && mine ? (p.nextDouble ? 'Play a card for double distance' : p.triple ? 'Play a card. Its speed is tripled' : 'Play one more card for free') : mine ? [legName(t, p.leg), ` ${left} to go`] : `${g.players[g.turn].name} is racing`;
    const cards = rob ? E.loot(g, p).map(u => card(t, u, { act: act({ type: 'speed', card: rob, loot: u }), leg: p.leg, worth: E.card(u).dist[p.leg] * (p.nextDouble ? 2 : 1) })) : speeds ? p.held.map(u => worth(u, playing(t, g, p, u), aim === u || or === u ? 'aimed' : !E.usable(g, p, u) ? 'no' : '')) : p.choice ? p.choice.map((u, i) => worth(u, act({ type: 'keepSpeed', i }))) : p.done ? null
      : p.hand.length ? p.hand.map(u => worth(u, mine ? playing(t, g, p, u) : null, aim === u || or === u ? 'aimed' : mine && !E.usable(g, p, u) ? 'no' : '')) : mine ? t.text('No cards to draw.' + (p.left ? ' Rest to shake off fatigue.' : ''), 'none') : null;
    const take = x => act(Object.assign({ type: p.held.includes(or) ? 'speed' : 'play', card: or }, x));
    const ask = or ? t.grid([btn(t, `${E.worth(g, p, or)} ${L[p.leg].name.toLowerCase()}`, take({}), 'go'), btn(t, `${E.instead(g, p, or)} speed tokens`, take({ take: 'speed' }), 'go')], 'two ask') : free && p.more ? btn(t, 'End turn', act({ type: 'endTurn' }), 'ask') : null;
    return t.screen([bar(t, [t.token(c.name + ' '), t.token('×' + c.mult, 'times')], raceNo(g)), course(t, g), tray, t.box(say, 'say'), (rob || speeds) && cards.length > 3 ? t.scroll(cards, 'deck loot') : hand(cards), ask], 'race');
  }

  // ---------------- before a race: laying it out (a randomized circuit), and training ----------------
  function layOut(t, g) {
    const o = g.offer, my = g.turn === t.me, order = t.v.order, swapping = t.v.swapping, mult = k => E.raceCard(g, o.cards[k]).mult, called = k => D.races[D.randomLegs[E.raceCard(g, o.cards[k]).kind]].name, rest = k => [0, 1, 2].find(x => x !== order[0] && x !== k);
    const pick = k => (swapping ? act({ type: 'swapCourse', i: k }) : order.length ? act({ type: 'course', order: [order[0], k, rest(k)] }) : { set: { order: [k] } });
    return t.screen([bar(t, 'Lay out the race', raceNo(g)),
      t.box(!my ? g.players[g.turn].name + ' is laying out the race' : swapping ? 'Tap the card to replace' : ['Tap a card for the ', legName(t, order.length)], 'say'),
      t.grid(L.map((l, k) => t.box([t.token(l.name, 'n'), t.token(order[k] === undefined ? '?' : String(mult(order[k]) * R.base[k]), 'big'), t.token(order[k] === undefined ? '' : called(order[k]), 'small')], 'slot g' + k)), 'slots'),
      t.grid(o.cards.map((_, k) => t.card({ band: [t.token(`**${called(k)}**`)], legs: L.map((l, i) => t.box([t.text(l.name, 'small'), t.token(String(mult(k) * R.base[i]), 'n')], { style: { '--c': l.color } })) }, Object.assign({ look: 'mult plain t' + mult(k), key: 'mult-' + k, off: !(my && (swapping || !order.includes(k))) }, pick(k)))), { look: 'hand', style: { '--n': 3 } }),
      my && E.canSwap(g) && !order.length ? btn(t, swapping ? 'Keep all three' : 'All alike: replace one', { set: { swapping: !swapping } }) : null]);
  }
  function train(t, g) {
    const p = g.players[t.me], next = E.course(g), sub = `${next.key === 'random' ? 'Next race' : next.name}  ${distances(next)}`;
    if (p.ready) return t.screen([bar(t, 'Ready!', sub), t.box('Waiting for the others to finish training', 'say')]);
    if (p.offer) return t.screen([bar(t, 'Training', sub), t.grid(R.trainTiers.map((n, k) => t.token('Tier ' + n, cls('t' + n, k === p.tier ? 'now' : k < p.tier ? 'did' : ''))), 'steps'), t.box('Keep one', 'say'), t.grid(p.offer.map((u, i) => card(t, u, { act: act({ type: 'keep', i }) })), { look: 'hand', style: { '--n': 3 } })]);
    return t.screen([bar(t, 'Your race deck', sub), t.box(`${p.size} cards in the deck. Tap a card to stash it or bring it back.`, 'say'),
      t.scroll(p.pool.map(u => card(t, u, { act: act({ type: 'stash', card: u }), look: p.stash.includes(u) ? 'stashed' : '' })), 'deck'), btn(t, 'To the start line!', act({ type: 'ready' }), 'go')]);
  }

  // ---------------- after it: the results, and the end of the circuit ----------------
  const board = (t, g, order, final) => t.col(order.map((i, k) => { const p = g.players[i]; return t.row([t.token(medal(final ? k + 1 : p.place), 'place'), t.art('racer', [2, i, E.cap(g) === i], 'pic'), t.token(p.name, 'name'), final ? null : t.token('+' + p.won, 'won'), t.token(String(p.points), 'points')], 'r' + (i === t.me ? ' me' : '')); }), 'board');
  function results(t, g) {
    const by = g.players.map((_, i) => i).sort((a, b) => g.players[a].place - g.players[b].place), p = g.players[t.me], c = E.course(g), cap = E.cap(g), last = E.isLast(g);
    return t.screen([bar(t, `${c.name} results`, `${raceNo(g)} · points ×${c.mult}`), board(t, g, by), last ? null : t.box(`${g.players[cap].name} ${cap === t.me && p.name === 'You' ? 'wear' : 'wears'} the Leader's Cap in the next race.`, 'say'),
      btn(t, p.ready ? 'Waiting for the others' : last ? 'Final standings' : 'Next race', Object.assign({ off: !!p.ready }, act({ type: 'next' })), 'go')]);
  }
  function over(t, g) {
    const o = E.standings(g), w = g.winners[0];
    return t.screen([bar(t, 'Final standings', `${g.cfg.races} ${g.cfg.races === 1 ? 'race' : 'races'}`),
      t.grid([1, 0, 2].filter(k => o[k] !== undefined).map(k => t.box([t.art('racer', [2, o[k], k === 0], 'pic'), t.box([t.text(String(k + 1), 'n'), g.players[o[k]].name], 'block')], 'p' + k)), 'podium'),
      t.title(w === t.me ? 'You win the circuit!' : g.players[w].name + ' wins the circuit', 'winner'), board(t, g, o, true), t.grid([btn(t, 'Play again', { go: { options: options(t) } }, 'go'), btn(t, 'Menu', { do: 'home' })], 'two')]);
  }

  // ---------------- the pop-ups, and the first-time tips ----------------
  const how = t => {
    const c = (n, leg, o) => t.chit(n, Object.assign({ c: L[leg].color, ink: '#fff', note: L[leg].name }, o)), speed = o => t.chit('⚡', Object.assign({ shape: 'round', c: '#ffe600' }, o)), tired = () => t.chit('😓', { shape: 'round', c: '#dfe7ee' }), plain = o => t.chit('', Object.assign({ c: '#fff' }, o));
    return t.howTo({ goal: 'Swim, then bike, then run. The most points after every race wins.', steps: [
      { pic: [t.bunch([c(2, 0, { off: true }), c(5, 0, { ring: true }), c(3, 0, { off: true })], `draw ${R.draw}, play 1`), '→', '🏊'], title: 'Play one card', text: 'Its number is how far you go. The other cards come back later in the race.' },
      { pic: [L[0].icon, '→', L[1].icon, '→', L[2].icon, '→', '🏁'], title: 'One leg at a time', text: 'Finish one before you start the next. Distance left over is lost.' },
      { pic: [Array.from({ length: R.speedCost }, () => speed()), '→', t.chit('⚡', { c: '#ffe600', note: 'Speed' })].flat(), title: 'Speed', text: `Trade ${R.speedCost} tokens for a speed card: look at ${R.speedOffer}, keep one.` },
      { pic: [Array.from({ length: R.fatiguePer }, tired), '→', t.bunch([plain(), '✕'])].flat(), title: 'Fatigue', text: `Every ${R.fatiguePer} tokens, you draw one card fewer. Tap them to rest and lose ${R.restRemoves}.` },
      { pic: ['🥇', '🥈', '🥉', t.chit('× ' + D.races.olympic.mult, { shape: 'pill', c: '#ffe600' })], title: 'Points for your place', text: 'Times the race’s number: longer races are worth more.' },
      { pic: [1, 2, 3, 4].filter(k => R.trainTiers.includes(k)).map(k => t.chit(k, { c: '#dff1fb', note: 'Tier' })), title: 'Train between races', text: 'Keep one new card of each tier. Stash what you don’t want in your deck.' },
    ], more: `- **Your turn:** you draw ${R.draw} cards. Tap one to play it. It moves you by its number for the leg you are on. The other cards are discarded and shuffled back in when your deck runs out. Played cards are gone for the race.
- **Legs:** finish one before you start the next. Distance left over is lost.
- **Speed:** tap ${R.speedCost} speed tokens to draw ${R.speedOffer} speed cards and keep one. Play it on any turn instead of a deck card.
- **Fatigue:** every ${R.fatiguePer} tokens, you draw one card fewer. Tap your fatigue to rest: lose ${R.restRemoves} instead of playing a card.
- **End of a race:** when all but one have finished, or nobody has a card left to play. Then whoever got furthest places higher.
- **Points:** last place gets ${R.lastPlacePoints}, second to last 2, and so on, times the race's number (${Object.entries(D.races).filter(([k, r]) => r.dist || TRIATHLON_CARDS.distances[k]).map(([, r]) => r.name + ' ×' + r.mult).join(', ')}). The points leader wears the neon Leader's Cap.
- **Training:** keep one of ${R.trainOffer} cards from each of tiers ${R.trainTiers[0]} to ${R.trainTiers[R.trainTiers.length - 1]}, then stash any cards you don't want in your race deck.
- **Turn order:** random in the first race; after that, last in the standings goes first.
- **Randomized circuits:** a Sprint first. Then, before each training, whoever came last draws three race cards, each a Sprint, an Olympic or an Ironman, and picks a leg for each: a short swim and a long bike, say. All three Sprints or all three Ironmans: they may replace one. The race's number is the average of its three legs.
- **Between races** speed, fatigue and speed cards are cleared.` });
  };
  const sheets = { how: t => ({ kids: [how(t), btn(t, 'Got it', { close: true }, 'go')] }) };
  const menu = t => t.menu(['settings', 'engine', btn(t, 'Main menu', { do: 'home' }), btn(t, 'Back to the race', { close: true }, 'go')], 'btn');
  function tip(t) {
    const g = t.view.g, p = g.players[t.me], racing = g.phase === 'race', training = g.phase === 'train', q = (key, now, title, text) => (now ? { key, title, text } : null);
    return !settings(t).teach ? null : [
      q('first', racing && p.hand.length > 0, 'Your turn', 'Tap a card to play it. The big number is how far it takes you on this leg.'),
      q('speed', racing && E.canBuy(g, p), 'Speed', `You have ${R.speedCost} speed tokens. Tap them to draw ${R.speedOffer} speed cards and keep one.`),
      q('fatigue', racing && p.fatigue >= R.fatiguePer, 'Fatigue', `With ${R.fatiguePer} fatigue you draw one card fewer. Tap your fatigue to rest instead of playing.`),
      q('train', training && !!p.offer, 'Training', 'Keep one card of each tier. They stay in your deck for the whole circuit.'),
      q('deck', training && !p.offer && !p.ready, 'Your race deck', 'A small deck brings your best cards back sooner, but you need enough cards to finish.')];
  }

  const START = { aim: null, or: null, rob: null, speeds: false, order: [], swapping: false };          // what the screen is in the middle of
  return {
    who: { bot: true, online: true },
    versus: { now: true, start },          // (Play online: a friend takes a seat, in the game as it is set up)
    css: typeof TriathlonTheme === 'string' ? TriathlonTheme : '', art: { racer, sunset }, front, sheets, menu, tip, tipNote: 'Tap to close',
    screen: t => ({ course: layOut, train, race, results, over })[t.view.g.phase](t, t.view.g),
    vars: () => Object.assign({ page: 'home' }, START), camera: { places: { home: { x: 0, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page || 'home' : null) }, fresh: t => Object.assign(t.v, START), after: t => Object.assign(t.v, START), errors: () => '',
    won: t => { const g = t.view.g; return g.phase !== 'over' ? null : { key: 'over', lost: !g.winners.includes(t.me), words: 'You win!', note: 'Champion of the circuit' }; },
    tips: false, settings: [],
    resets: [{ id: 'game' }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'The rivals, level and circuit on the main menu', keys: ['look-settings'] }],
  };
})();

;
/* ==== games/triathlon/achievements.js ==== */
// No achievements yet, and no button for them: this game is not far enough (spec/achievements.md). Once Patrick has said what beating it is, they go here.
TL.achievements.define('triathlon', []);

;
/* ==== games/triathlon/game.js ==== */
/* =====================================================================
   Triathlon on the engine (TL.defineGame). The rules are rules.js, the computer players bots.js, the table table.js (drawn by the engine).
   The state is { g }. The computer players take their turns inside each of your moves, until it is a person's turn.
   ===================================================================== */
const TriathlonGame = (() => {
  const E = Engine, D = GAME_DATA, R = D.rules, ME = 0;
  function act(s, a, seat) {
    if (!a || typeof a.type !== 'string') return 'no action';
    const r = E.apply(s.g, Object.assign({}, a, { seat })); if (!r.ok) return r.error;
    Bots.run(s.g);
  }
  // a computer player's seat handed to a person online (they keep its deck, points and place in the race), or back to the computer
  function handOver(s, seat, person, name, by) {
    const g = s.g, p = g.players[seat]; if (!p || g.phase === 'over') return 'no such seat';
    if (person) { if (p.human) return 'a person plays that seat'; if (by) for (const q of g.players) if (q.human && q.name === 'You') q.name = by; p.human = true; p.computerName = p.name; p.name = String(name || p.name).slice(0, 24); }
    else { if (!p.human || p.computerName === undefined) return 'that seat was never the computer\'s'; p.human = false; p.name = p.computerName; delete p.computerName; Bots.run(g); }
  }
  // what a seat could do now (the tests, the random player, the engine's checks)
  function candidates(s, seat) {
    const g = s.g, i = seat === undefined ? E.active(g)[0] : seat, p = g.players[i], out = [], A = a => out.push({ move: 'act', args: { a } }); if (!p) return out;
    if (g.phase === 'course') { for (const order of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) A({ type: 'course', order }); if (E.canSwap(g)) for (const k of [0, 1, 2]) A({ type: 'swapCourse', i: k }); }
    else if (g.phase === 'train') { if (p.offer) p.offer.forEach((c, k) => A({ type: 'keep', i: k })); else { A({ type: 'ready' }); if (p.pool.length > 1) A({ type: 'stash', card: p.pool[0] }); } }
    else if (g.phase === 'results') A({ type: 'next' });
    else if (g.phase === 'race') {
      if (p.choice) { p.choice.forEach((c, k) => A({ type: 'keepSpeed', i: k })); return out; }
      for (const [type, list] of [['play', p.hand], ['speed', p.held]]) for (const c of list) if (!E.usable(g, p, c)) continue; else if ((E.card(c).fx || []).some(f => f.do === 'rob')) E.loot(g, p).forEach(u => A({ type, card: c, loot: u })); else if (E.needsTarget(g, p, c)) E.targets(g, p, c).forEach(t => A({ type, card: c, target: t })); else if (type === 'play' || !p.more) { A({ type, card: c }); if (E.instead(g, p, c)) A({ type, card: c, take: 'speed' }); }
      if (E.canBuy(g, p)) A({ type: 'buy' }); A({ type: p.more ? 'endTurn' : 'rest' });
    }
    return out;
  }
  const label = a => ({ keep: 'Keep a card', stash: 'Change the race deck', ready: 'To the start line', play: 'Play a card', speed: 'Play a speed card', buy: 'Draw speed cards', keepSpeed: 'Keep a speed card', rest: 'Rest', endTurn: 'End your turn', course: 'Lay out the race', swapCourse: 'Replace a race card', next: 'Next' }[a.type] || a.type);

  return TL.defineGame({
    id: 'triathlon', version: 1,
    title: D.title, tagline: 'Train, Race, Score!', credits: 'A game by Emily & Patrick Blim-Hockberger',
    seats: { min: 1, max: D.limits.bots[1] + 1 },
    components: TriathlonPieces.components, faces: TriathlonPieces.faces, layout: TriathlonPieces.layout,
    theme: 'felt',
    table: TriathlonTable, ...E.Rivals.game,
    help: [
      'Swim, then bike, then run. Finish first. Score points in every race of the circuit; the most points wins.',
      'Your turn: draw ' + R.draw + ' cards and play one. The rest are discarded, and shuffled back in when your deck runs out. Played cards are gone for the race.',
      'Speed: spend ' + R.speedCost + ' tokens to draw ' + R.speedOffer + ' speed cards and keep one. Play it on any turn instead of a deck card.',
      'Fatigue: for every ' + R.fatiguePer + ' tokens, draw one card fewer. Rest instead of playing to remove ' + R.restRemoves + '.',
      'Training: before a race, draw ' + R.trainOffer + ' cards of each tier from 1 to 4 and keep one of each. Stash any cards you don\'t want in your race deck.',
      'Scoring: last place gets ' + R.lastPlacePoints + ', second to last 2, and so on, times the race\'s multiplier.',
    ].join('\n\n'),
    setup: o => {
      const list = o.players || [{ kind: 'human' }], humans = list.map((p, i) => (p.kind === 'human' ? i : -1)).filter(i => i >= 0), opt = o.options || {};
      const s = { g: E.newGame({ seed: o.seed, settings: opt.settings || {}, standIns: !!opt.standIns, humans: humans.length ? humans : [ME] }) };
      s.g.players.forEach((p, i) => { if (p.human && i !== ME && list[i] && list[i].name) p.name = list[i].name; });
      Bots.run(s.g); return s;
    },
    handOver,
    active: s => E.active(s.g),
    isOver: s => s.g.phase === 'over',
    result: s => (s.g.phase === 'over' ? { winners: s.g.winners.slice(), scores: s.g.players.map(p => p.points) } : null),
    resultText: s => ({ title: s.g.winners.includes(ME) ? 'You win!' : s.g.players[s.g.winners[0]].name + ' wins', lines: E.standings(s.g).map(i => s.g.players[i].name + ': ' + s.g.players[i].points) }),
    moves: { act: (s, m, c) => act(s, m.a, c.seat) },
    candidates,
    soundFor: (before, after, mv) => ({ play: 'place', speed: 'place', buy: 'coin', keep: 'draw', keepSpeed: 'draw', rest: 'flip', endTurn: 'flip', stash: 'flip', course: 'shuffle', swapCourse: 'flip', ready: 'good', next: 'draw' }[mv.args.a.type] || null),
    viewFor: (s, seat) => ({ g: E.viewFor(s.g, seat) }),
    banner: v => (v.g.phase === 'race' ? E.course(v.g).name : { course: 'Lay out the race', train: 'Training', results: 'Results', over: 'Game over' }[v.g.phase]),
    describe: m => label((m.args && m.args.a) || {}),
    undoStops: TL.changed(s => s.g.shown),          // what Undo may not take back: every draw shows somebody new cards
  });
})();

;
