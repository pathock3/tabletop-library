/* =====================================================================
   Flip Wizard: the numbers of its rules, from the rulebook ("Flip Wizard Rulebook", Google Drive). Change a number only here.
   ===================================================================== */
const GAME_DATA = {
  title: 'Flip Wizard',
  symbols: {
    sword: { name: 'Swords', one: 'Sword', colour: '#c9d6e8', dark: '#3b5f94', cards: 11, doubles: 2 },
    fireball: { name: 'Fireballs', one: 'Fireball', colour: '#ff9a3c', dark: '#a5331c', cards: 11, doubles: 2 },
    shield: { name: 'Shields', one: 'Shield', colour: '#ffd45e', dark: '#7a5a14', cards: 7, doubles: 1 },
    force: { name: 'Force fields', one: 'Force field', colour: '#7de8f0', dark: '#1c6f7d', cards: 7, doubles: 1 },
  },
  // an arrow: the way you go from one row or column to the next, never back
  arrows: { right: { name: 'right', by: 'column', turn: 0 }, down: { name: 'down', by: 'row', turn: 90 }, left: { name: 'left', by: 'column', turn: 180 }, up: { name: 'up', by: 'row', turn: 270 } },
  grid: 5,
  health: 42,          // "equal to the number of cards per player"
  secs: [30, 60, 90], normalSecs: 60,
  damage: { sword: 1, fireball: 1, shield: 1 }, heal: 2,          // for each one that is left over
  // the computer wizards: how much of the grid each remembers, and how much of it wrongly
  minds: { easy: { knows: .4, wrong: .08 }, medium: { knows: .62, wrong: .05 }, hard: { knows: .85, wrong: .02 } },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;
