/* =====================================================================
   Torn Treasure's five campaign opponents as characters (Patrick, Dec 24: "Levels should be personified as a person (or
   animal, creature, being) with a name and personality. Whenever someone scores, they react."). Which of the library's five
   levels each one is, and the board: data.js; the character is who you play against there. says: what they say (engine/modules/rivals.js):
   score when they dig a map themselves, yours when you dig one, both as they were from the start; win, beaten and open, drafts of January 1, 2027. It is a file of this game's own.
   ===================================================================== */
const TornTreasureCharacters = {
  beginner:    { name: 'Pip', what: 'a cheerful, forgetful sea-turtle hatchling', face: '🐢', colour: '#6fcf97', says: { score: 'I found one! I think?', yours: 'Ooh, shiny!', win: 'I won? I forgot we were counting!', beaten: 'You won! Wait, what were we playing?', open: 'Hi! Have we met?' } },
  novice:      { name: 'Captain Barnaby Gull', what: 'a seagull who thinks he is a pirate', face: '🐦', colour: '#f2c94c', says: { score: 'Har! Mine, all mine!', yours: 'Lucky dig, matey.', win: 'The beach is mine, matey!', beaten: 'Blast! I want a rematch, matey.', open: 'Who goes there on my beach?' } },
  normal:      { name: 'Rosa', what: 'a friendly, competitive beachcomber with a metal detector', face: '🧭', colour: '#f2994a', says: { score: 'Beep beep beep!', yours: 'Nice one. My turn now.', win: 'Good game! The detector never lies.', beaten: 'Well dug! I owe you an ice cream.', open: 'Fancy a friendly game? I play to win.' } },
  challenging: { name: 'Professor Odessa Finch', what: 'a precise collector of maps', face: '🧐', colour: '#56ccf2', says: { score: 'Exactly where I expected.', yours: 'Hm. A tolerable guess.', win: 'Precisely as I predicted.', beaten: 'Remarkable. I shall have to take notes.', open: 'I trust you have studied.' } },
  master:      { name: 'the Sand Sphinx', what: 'ancient, and remembers everything', face: '🦁', colour: '#bb6bd9', says: { score: 'I have known that tile for a thousand years.', yours: 'You remember well, little digger.', win: 'The sand remembers. So do I.', beaten: 'In a thousand years, nobody has done that.', open: 'I have been expecting you.' } },
};
