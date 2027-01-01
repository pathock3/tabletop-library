/* Mini Roll & Writes: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// Mini Roll & Writes — Patrick Blim-Hockberger's five tiny dice games, one box. Every rule and number lives here.
const GAME_DATA = {
  version: '1.0',
  title: 'Mini Roll & Writes',
  // how well the computers play, by the library's levels (engine/modules/rivals.js: their names stand there). sharp: 0 by feel, 1 with good sense, 2 the best there is in that game (bots.js);
  // a number between two: now one, now the other
  dials: { casual: { sharp: 0 }, capable: { sharp: .5 }, skilled: { sharp: 1 }, expert: { sharp: 1.5 }, master: { sharp: 2 } },
  beginner: { sharp: .5 },          // like somebody's first game, for the measure of how hard each wizard is (node tools/balance.js mini-roll-writes --climb)
  // The campaign (Patrick, January 1, 2027, yes to five levels: one wizard for each tiny game, from Target Practice, mostly luck, up to Wizard Battleship, mostly thinking). Who they are is Claude's.
  // id: the game, and a name in people's progress, so it never changes. One game each, no match.
  // clumsy: how often a hit in Target Practice goes unseen, and both dice are rolled again
  campaign: [
    { id: 'tp', name: 'Tumble', what: 'First week at wizard school', who: ['Tumble'], level: 'casual', ai: { sharp: 0, clumsy: .35 }, says: { open: 'Which end of the wand goes up?' } },
    { id: 'darts', name: 'Zing', what: 'Throws first, aims later', who: ['Zing'], level: 'capable', says: { open: 'Stand back. Further back.' } },
    { id: 'lie', name: 'Madame Maybe', what: 'Never gives a straight answer', who: ['Madame Maybe'], level: 'skilled', says: { open: 'I always tell the truth. Or do I?' } },
    { id: 'survivor', name: 'The ember twins', what: 'Two against one, by the fire', who: ['Cinder', 'Soot'], level: 'expert', says: { open: 'Only one of us leaves with the idol.' } },
    { id: 'ship', name: 'Professor Ping', what: 'Hears whatever you hide', who: ['Professor Ping'], level: 'master', says: { open: 'Hide well. I am listening.' } },
  ],
  // each wizard: a line about them, what they say, and how they look (table.js, wizard)
  people: {
    Tumble: { what: 'First week at wizard school', hat: '#3f8fd6', hair: '#d9773a', skin: '#f6cfa6', says: { score: ['It worked? It worked!', 'I meant to do that.'], lose: 'Oops.', yours: 'Can you teach me that?', win: 'I won? Tell my mom!', beaten: 'I’ll ask for a bigger wand.' } },
    Zing: { what: 'Throws first, aims later', hat: '#2fa37a', hair: '#f2c14e', skin: '#c98d5e', says: { score: ['Zing!', 'Too easy.'], lose: 'The wall moved.', yours: 'Lucky wind.', win: 'Straight to the point.', beaten: 'Best of a hundred?' } },
    'Madame Maybe': { what: 'Never gives a straight answer', hat: '#a03f8f', hair: '#3a2350', skin: '#e9b98f', says: { score: ['I saw it in your eyes.', 'You blinked.'], lose: 'You read me. Maybe.', yours: 'Is that so?', win: 'I told you so. Did I?', beaten: 'I let you win. Maybe.' } },
    Cinder: { what: 'Always one more roll', hat: '#e0332f', hair: '#ff9a3c', skin: '#f2c19a', says: { score: ['Burn bright!', 'Hot hands!'], lose: 'Too hot!', win: 'The fire chose me.', beaten: 'Burned out.' } },
    Soot: { what: 'Stops while it is warm', hat: '#4a4658', hair: '#8d8a9c', skin: '#f2c19a', says: { score: ['Nice and warm.', 'I’ll take that.'], lose: 'Up in smoke.', win: 'Slow and smoky.', beaten: 'Fine. Keep the idol.' } },
    'Professor Ping': { what: 'Hears whatever you hide', hat: '#5a43cf', hair: '#f1eefc', skin: '#f0c8a4', says: { score: ['Ping! There you are.', 'I heard it breathing.'], lose: 'Hm. Louder than I thought.', yours: 'Good ears.', win: 'You hide very loudly.', beaten: 'Remarkable. I heard nothing.' } },
  },
  matchOptions: [3, 1],          // best of three games, or a single game
  games: {
    darts: {
      title: 'Wizard Darts', icon: '🎯', tag: 'Aim for a number on the magic wall: the harder the shot, the more it scores.',
      die: 10, wall: [1, 10], rounds: 3, roundOptions: [3, 4], goalOptions: [0, 21, 25],     // goal 0 = play the rounds instead of racing to a score
      match: 3, extraRoundsOnTie: true,
    },
    ship: {
      title: 'Wizard Battleship', icon: '🔮', tag: 'Hide two numbers. Ping with radar, then strike the other wizard’s.',
      range: 20, targets: 2, radarDice: 2, narrow: 1, wide: 3, match: 3,
    },
    lie: {
      title: 'Where’s the Lie?', icon: '🤥', tag: 'Roll in secret, say what you like — and catch the bluffs.',
      die: 10, goal: 50, bonus: 1, secondStart: 4,     // secondStart: the points the wizard who goes second starts with (Patrick, December 31, 2026)
    },
    tp: {
      title: 'Target Practice', icon: '🎲', tag: 'Roll two dice to knock out every one of your opponent’s targets.',
      cards: [[2, 3], [4], [5], [6], [7], [8], [9], [10], [11, 12]], dice: 2, die: 6, rerolls: 1, finalRerolls: 2, keepMax: 1,
    },
    survivor: {
      title: 'Survivor Dice Game', icon: '🔥', tag: 'Roll flames for a better advantage. Stop before every die is a skull, or lose your vote.',
      players: 3, dice: 5, faces: ['flame', 'flame', 'skull', 'skull', 'blank', 'blank'],
      rewards: [[4, 'Safety Without Power', 'Good for 1 Tribal'], [6, 'Idol', 'Good for 1 Tribal'], [7, 'Idol', 'Good for 2 Tribals'], [8, 'Idol', 'Good until the merge'], [9, 'Idol', 'Good until Final 9'], [10, 'Idol', 'Good until Final 7'], [11, 'Idol', 'Good until Final 5']],          // [flames, advantage, how long it is good]
    },
  },
  ai: { delay: 650, look: 1100 },            // ms the computer waits before it acts, so you can follow; ms the dice lie there with their total before it is scored
  help: {
    darts: [
      'Set the magic dart wall to a difficulty of 1–10, then make a dart of light and throw it: roll a d10. If you roll that number or higher you hit, and score that many points. The harder the shot, the more it is worth — and the less likely you are to hit it.',
      'Three rounds (or four, or race to 21 or 25, as chosen). Each round the player with the lower score throws second. The highest score at the end wins; a tie means extra rounds until someone is ahead after a round.',
      'Advantage: when the score is tied, the player with the advantage goes second. The first game, a d10 roll decides who has it; after that, whoever lost the last game. A match is best of three games.',
    ],
    ship: [
      'Each wizard secretly writes down two different numbers from 1 to 20. Those are your targets. A d20 roll decides who goes first; after that, whoever lost the last game goes first.',
      'On your turn use radar or attack. Radar: roll two d20s, pick one, then choose narrow (±1) or wide (±3). If one or more of your opponent’s targets is in that range they must say so (they do not say which). Attack: say any number from 1 to 20 — if it is one of their targets, it is destroyed.',
      'Destroy both of their targets to win. A match is best of three games.',
    ],
    lie: [
      'Roll a d10 in secret and say you rolled any number from 1 to 10 — tell the truth or lie. The other player may accuse you of lying.',
      'No accusation: you score the number you said. If you had really lied you may reveal your die for 1 extra point. Accused and caught: you score nothing and they score the size of the lie (the number you said minus what you rolled). Accused wrongly: you score your number and take another turn.',
      'The first player to 50 points wins. Whoever goes second starts on 4 points, because going first helps. A d10 roll decides who goes first.',
    ],
    tp: [
      'Each player has nine targets: 2/3, 4, 5, 6, 7, 8, 9, 10 and 11/12. Knock out all of your opponent’s targets by rolling the numbers on them.',
      'On your turn roll both dice. If the total hits one of their targets you may stop and hit it. Or you may keep one die and roll the other again (or roll both again). Then check for a hit, and it is the next player’s turn. When either player has only one target left, you may re-roll up to two times a turn.',
    ],
    survivor: [
      'Three contestants are on a journey, and each one decides alone. Playing is optional: win an advantage, or risk your vote.',
      'Roll five dice. Each has two flames, two skulls and two blanks. Every flame you roll is +1 flame point. Flames and blanks can be rolled again for more. Skulls stay.',
      'Stop at any time to take the advantage your flames are worth. If all five dice become skulls, you win nothing and lose your vote.',
      '4 flames: Safety Without Power (1 Tribal). 6: an Idol (1 Tribal). 7: an Idol (2 Tribals). 8: an Idol until the merge. 9: until Final 9. 10: until Final 7. 11: until Final 5.',
    ],
  },
  judgments: [
    'Where’s the Lie? — a lie’s size is the difference between what you said and what you rolled, whichever way it goes.',
    'Wizard Darts — when the rounds are over and the score is level, extra rounds are played; the player with the advantage throws second when the score is tied.',
    'Wizard Battleship — radar only reports targets that are still standing. Attack and radar are one action per turn.',
    'Target Practice — after a re-roll the total is checked automatically; you may stop on a hit before re-rolling.',
    'Survivor Dice Game — rolling again rolls every die that is not a skull. An amount between two rewards earns the lower one; fewer than 4 flames earn nothing, and you keep your vote. More than 11 earn the same as 11.',
    'Survivor Dice Game — the contestants play one after another. There is no winner: each keeps what they earned.',
  ],
  tips: {
    darts: 'Pick a difficulty on the wall, then throw the die. You need that number or higher, and you score the number you picked.',
    ship: 'Hide two numbers, then take turns: radar tells you if a target is near a number, attack tries to destroy one.',
    lie: 'Roll your die in secret and say any number. If someone calls you out and you lied, they score!',
    tp: 'Tap the glowing target to hit it. Tap a die to keep it, then roll again to try for a different total.',
    survivor: 'Every flame is a point. Skulls stay where they are. Stop whenever you like: if every die is a skull, you lose your vote.',
  },
};
