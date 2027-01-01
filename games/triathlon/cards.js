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
