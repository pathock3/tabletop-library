/* Mini Roll & Writes: the cards and every number of the rules. It started as version 1's script; this copy is version 2's own now, so change it here. */
// Mini Roll & Writes — Patrick Blim-Hockberger's four tiny dice games, one box. Every rule and number lives here.
const GAME_DATA = {
  version: '1.0',
  title: 'Mini Roll & Writes',
  library: { name: "Patrick's Tabletop Library", href: '../../index.html' },
  levels: [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']],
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
      die: 10, goal: 50, bonus: 1,
    },
    tp: {
      title: 'Target Practice', icon: '🎲', tag: 'Roll two dice to knock out every one of your opponent’s targets.',
      cards: [[2, 3], [4], [5], [6], [7], [8], [9], [10], [11, 12]], dice: 2, die: 6, rerolls: 1, finalRerolls: 2, keepMax: 1,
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
      'The first player to 50 points wins.',
    ],
    tp: [
      'Each player has nine targets: 2/3, 4, 5, 6, 7, 8, 9, 10 and 11/12. Knock out all of your opponent’s targets by rolling the numbers on them.',
      'On your turn roll both dice. If the total hits one of their targets you may stop and hit it. Or you may keep one die and roll the other again (or roll both again). Then check for a hit, and it is the next player’s turn. When either player has only one target left, you may re-roll up to two times a turn.',
    ],
  },
  judgments: [
    'Where’s the Lie? — a lie’s size is the difference between what you said and what you rolled, whichever way it goes.',
    'Wizard Darts — when the rounds are over and the score is level, extra rounds are played; the player with the advantage throws second when the score is tied.',
    'Wizard Battleship — radar only reports targets that are still standing. Attack and radar are one action per turn.',
    'Target Practice — after a re-roll the total is checked automatically; you may stop on a hit before re-rolling.',
  ],
  tips: {
    darts: 'Pick a difficulty on the wall, then throw the die. You need that number or higher, and you score the number you picked.',
    ship: 'Hide two numbers, then take turns: radar tells you if a target is near a number, attack tries to destroy one.',
    lie: 'Roll your die in secret and say any number. If someone calls you out and you lied, they score!',
    tp: 'Tap the glowing target to hit it. Tap a die to keep it, then roll again to try for a different total.',
  },
};
