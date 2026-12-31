/* =====================================================================
   Torn Treasure's five campaign opponents as characters (Patrick, Dec 24: "Levels should be personified as a person (or
   animal, creature, being) with a name and personality. Whenever someone scores, they react."). Each level keeps its
   rank (Beginner … Master) and its board; the character is who you play against there. mine is what they say when
   they dig a map themselves, yours what they say when you dig one. v2's own file: data.js stays v1's, byte for byte.
   ===================================================================== */
const TornTreasureCharacters = {
  beginner:    { name: 'Pip', what: 'a cheerful, forgetful sea-turtle hatchling', face: '🐢', colour: '#6fcf97', mine: 'I found one! I think?', yours: 'Ooh, shiny!' },
  novice:      { name: 'Captain Barnaby Gull', what: 'a seagull who thinks he is a pirate', face: '🐦', colour: '#f2c94c', mine: 'Har! Mine, all mine!', yours: 'Lucky dig, matey.' },
  normal:      { name: 'Rosa', what: 'a friendly, competitive beachcomber with a metal detector', face: '🧭', colour: '#f2994a', mine: 'Beep beep beep!', yours: 'Nice one. My turn now.' },
  challenging: { name: 'Professor Odessa Finch', what: 'a precise collector of maps', face: '🧐', colour: '#56ccf2', mine: 'Exactly where I expected.', yours: 'Hm. A tolerable guess.' },
  master:      { name: 'the Sand Sphinx', what: 'ancient, and remembers everything', face: '🦁', colour: '#bb6bd9', mine: 'I have known that tile for a thousand years.', yours: 'You remember well, little digger.' },
};
