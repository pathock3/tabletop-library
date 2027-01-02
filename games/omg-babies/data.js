/* OMG Babies!: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// OMG Babies! All rules, numbers, goal cards and baby names live here (rulebook Dec 2023 + the Babies Photo Cards sheet).
const GAME_DATA = {
  title: 'OMG Babies!',
  rules: {
    rounds: 7,              // "a week"; the rulebook says play as long as it is fun, so the app ends after this many rounds (settings)
    energyMax: 10,          // the trackers' top (not in the rulebook)
    startPoop: 1,           // everyone gains 1 Poop and draws a Baby
    startEnergy: 3,         // the first player starts with 3 Energy, the next with 1 more, and so on up to startEnergyCap (it was 1 until December 31, 2026: NOTES.md)
    startEnergyCap: 5,      // the Setup says 5: no one starts with more than this
    newBabyCost: 1, daycareCost: 1, deepCleanCost: 1, rerollCost: 1,
    baseDice: 5, maxDice: 10,            // 5 dice, plus 1 for each Baby in your Home, at most 10
    diaperRemoves: 2, restGives: 2,      // each Diaper removes up to 2 Poop; each Rest gives 2 Energy
    nightJoyPerPoops: 2,                 // -1 Joy for every 2 Poop in your Home
    goalSlots: 5,                        // face-up Goal cards to buy from
    skillCost: 3,                        // the sheet leaves Skill costs blank: 3 of the matching die
  },
  // The dice: 1 Learn, 2 Move, 3 Social, 4 Diaper, 5 Rest, 6 Play (wild).
  faces: [
    { n: 1, id: 'L', name: 'Learn', icon: '💡', color: '#f5c542' }, { n: 2, id: 'M', name: 'Move', icon: '👟', color: '#5fb36b' }, { n: 3, id: 'S', name: 'Social', icon: '💬', color: '#e0589f' },
    { n: 4, id: 'D', name: 'Diaper', icon: '🧷', color: '#4aa6d9' }, { n: 5, id: 'R', name: 'Rest', icon: '😴', color: '#8a7ad0' }, { n: 6, id: 'P', name: 'Play', icon: '⭐', color: '#ff8a4a' },
  ],
  joyTable: { 2: 1, 3: 2, 4: 4, 5: 6, 6: 8, 7: 10, 8: 12, 9: 14, 10: 15 },   // n of a kind (Learn, Move or Social) -> Joy
  // Goal cards (sheet "Babies Photo Cards"). Skill: a permanent extra die face. Memory: pay the dice, gain the Joy.
  goals: [
    { name: 'First Word', type: 'Skill', gives: 'L' }, { name: 'Baby Sign Language Class', type: 'Skill', gives: 'L' }, { name: 'First Steps', type: 'Skill', gives: 'M' }, { name: 'First Friend', type: 'Skill', gives: 'S' },
    { name: 'Play Date', type: 'Memory', cost: '1M 1S', joy: 1 }, { name: 'Visit the Playground', type: 'Memory', cost: '1M 1S', joy: 1 }, { name: 'Story Time at the Library', type: 'Memory', cost: '2L', joy: 1 },
    { name: 'Music Class', type: 'Memory', cost: '1L 1S', joy: 1 }, { name: 'Puppet Show', type: 'Memory', cost: '1L 1S', joy: 1 }, { name: 'Neighborhood Walk', type: 'Memory', cost: '2M', joy: 1 },
    { name: 'Go to the Zoo', type: 'Memory', cost: '2M 1L', joy: 2 }, { name: 'Visit the Park', type: 'Memory', cost: '2M 1S', joy: 2 }, { name: 'Go for a Hike', type: 'Memory', cost: '3M', joy: 2 },
    { name: 'Out on the Lake', type: 'Memory', cost: '3S', joy: 2 }, { name: 'First Day of Daycare', type: 'Memory', cost: '1S 1M 1L', joy: 2 }, { name: 'Aquarium', type: 'Memory', cost: '2L 1M', joy: 2 },
    { name: 'Family Picnic', type: 'Memory', cost: '2S 1M', joy: 2 }, { name: 'Beach Day', type: 'Memory', cost: '2M 2S', joy: 3 },
    // the unnamed cards of the sheet: named here by what they are
    { name: 'Tummy Time', type: 'Memory', cost: '2M', joy: 1 }, { name: 'Bedtime Story', type: 'Memory', cost: '2L', joy: 1 }, { name: 'Peekaboo', type: 'Memory', cost: '2S', joy: 1 }, { name: 'Cozy Nap', type: 'Memory', cost: '2R', joy: 1 },
    { name: 'Crawling Race', type: 'Memory', cost: '3M', joy: 2 }, { name: 'Picture Book', type: 'Memory', cost: '3L', joy: 2 }, { name: 'Giggle Party', type: 'Memory', cost: '3S', joy: 2 }, { name: 'Lazy Sunday', type: 'Memory', cost: '3R', joy: 2 },
    { name: 'Big Adventure', type: 'Memory', cost: '4M', joy: 4 }, { name: 'First Birthday', type: 'Memory', cost: '4L', joy: 4 }, { name: 'Family Reunion', type: 'Memory', cost: '4S', joy: 4 }, { name: 'Perfect Day', type: 'Memory', cost: '4R', joy: 4 },
  ],
  babyNames: ['Ella', 'Noah', 'Mia', 'Leo', 'Ava', 'Max', 'Zoe', 'Finn', 'Ivy', 'Jack', 'Lily', 'Sam', 'Ruby', 'Ben', 'Nora', 'Theo', 'Cleo', 'Owen', 'Maya', 'Eli', 'Rosie', 'Gus', 'Hazel', 'Milo', 'Pearl', 'Otto', 'Daisy', 'Felix', 'June', 'Ollie', 'Poppy', 'Rex', 'Wren', 'Bo', 'Tess', 'Jude', 'Opal', 'Hank', 'Lulu', 'Moe'],
  names: ['Maya', 'Theo', 'Priya', 'Jonas', 'Alma', 'Ravi', 'Lena'],
  settings: { bots: 3, rounds: 7, level: 'skilled', people: 1 },          // bots: everybody but you; people: how many of the players sit at this screen, you among them
  limits: { bots: [1, 7], rounds: [3, 20], people: [1, 4] },
  // The computer parents: one player, who makes mistakes (Patrick, January 2, 2027), by the library's levels (engine/modules/rivals.js: their names stand there).
  // feel: how often it goes by feel in place of thinking: it rerolls whatever is not the kind it has most of, sends babies to daycare over a lot of Poop (and loses their dice), and is as careful on the last day as on any other.
  // hasty: how often it buys the Goal with the most Joy on it, though the dice it pays with would have been worth more. babies: how many at home it dares to go for (2.5: two one day, three another);
  // rerolls: at most so many an afternoon; reserve: Energy it keeps back; buys: at most so many Goals a day. tries: when it thinks, it tries each set of dice worth keeping this many times in its head (never with the game's dice).
  ai: { tries: 12, levels: {
    casual:  { babies: 1, rerolls: 0, reserve: 1, buys: 1, feel: 1, hasty: 1 },
    skilled: { babies: 2, rerolls: 1, reserve: 1, buys: 2, feel: 1, hasty: .5 },
    master:  { babies: 3, rerolls: 3, reserve: 0, buys: 9, feel: .45, hasty: .4 },          // (0 and 0 is the best player there is here: a good player wins 4 games in 100 against three of them, and now 13)
  }, beginner: { babies: 2, rerolls: 1, reserve: 1, buys: 2, feel: 1, hasty: .5 } },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js omg-babies --climb)
};
