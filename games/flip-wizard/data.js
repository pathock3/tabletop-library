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
  // an arrow (the variant 'arrows', with the symbols in a set order): the way you go from one row or column to the next, never back
  arrows: { right: { name: 'right', by: 'column', turn: 0 }, down: { name: 'down', by: 'row', turn: 90 }, left: { name: 'left', by: 'column', turn: 180 }, up: { name: 'up', by: 'row', turn: 270 } },
  grid: 5,
  health: 42,          // "equal to the number of cards per player"
  secs: [30, 60, 90], normalSecs: 60,
  damage: { sword: 1, fireball: 1, shield: 1 }, heal: 2,          // for each one that is left over
  // The campaign (Patrick, December 31, 2026): five wizards, one after another; beat one outright to meet the next.
  // An id never changes: it is in people's progress. level: which of the library's five it is (engine/modules/rivals.js: their names
  // stand there); ai: how well it plays there: how much of the grid it remembers (knows) and how much of it wrongly (wrong); a custom game goes by `dials` below.
  // grid: so many rows and columns; secs: to memorise them; health: what both start with, so that a small grid is a short game and the last one is not a long one
  campaign: [
    { id: 'apprentice', name: 'Fizzle', what: 'Forgets nearly everything', level: 'casual', grid: 3, secs: 30, health: 10, ai: { knows: .3, wrong: .15 },
      says: { score: ['It worked! What did I do?', 'Ha! Wait, which spell was that?'], lose: ['Ow! I forgot to duck.', 'Where did I put my shield?'], yours: 'Good one! Show me again?', win: 'I won? I must write this down.', beaten: 'You won! I already forgot how.' } },
    { id: 'student', name: 'Wanda', what: 'Studied last night', level: 'capable', grid: 4, secs: 45, health: 20, ai: { knows: .5, wrong: .08 },
      says: { score: ['Just like page forty!', 'I studied this one.'], lose: ['That wasn’t in the book!', 'Ouch. I skipped that chapter.'], yours: 'I’m taking notes.', win: 'Top of the class!', beaten: 'Back to the library for me.' } },
    { id: 'duellist', name: 'Merrick', what: 'Never backs down', level: 'skilled', grid: 5, secs: 60, health: 42, ai: { knows: .42, wrong: .08 },
      says: { score: ['Have at you!', 'Stand your ground!'], lose: ['Only a scratch.', 'Is that all?'], yours: 'Well struck.', win: 'A good duel. Again?', beaten: 'I yield. This once.' } },
    { id: 'sage', name: 'Orla', what: 'Remembers most of it', level: 'expert', grid: 5, secs: 60, health: 36, ai: { knows: .47, wrong: .06 },
      says: { score: ['I remember that one well.', 'As it was written.'], lose: ['Hm. That one slipped my mind.', 'I had almost remembered.'], yours: 'You were paying attention.', win: 'My memory serves me well.', beaten: 'I will remember this day.' } },
    { id: 'archmage', name: 'The Archmage', what: 'Hardly forgets a card', level: 'master', grid: 5, secs: 60, health: 25, ai: { knows: .56, wrong: .04 },
      says: { score: ['Child’s play.', 'The old magic holds.'], lose: ['Impressive.', 'You surprise me.'], yours: 'A fair spell.', win: 'Study harder, young one.', beaten: 'The hat may be yours one day.' } },
  ],
  // How well each level plays in a custom game, on the full grid: the same one player, who forgets (knows: the share of the grid that stays in its head) and mixes up (wrong: the share it thinks is another symbol).
  // Each level remembers more and mixes up less than the one below it, so it always plays better. The campaign's wizards have numbers of their own (`ai` above), because their grids differ.
  // Somebody who remembered every card could never be beaten, so the top level forgets too.
  dials: { casual: { knows: .3, wrong: .15 }, capable: { knows: .37, wrong: .11 }, skilled: { knows: .44, wrong: .08 }, expert: { knows: .51, wrong: .05 }, master: { knows: .55, wrong: .04 } },
  // what the wizards say (`says` above; drafts of January 1, 2027, for Patrick to change): after a battle that one of them won by this much health, or lost by this much
  talk: { won: 2, lost: 3 },
  beginner: { cards: 10, wrong: .04 },          // somebody's first games, for `node tools/balance.js flip-wizard --climb`: ten cards of any grid stay in their head
  // the three levels there were until January 1, 2027, in people's saves: each became the one about as strong
  oldLevels: { easy: 'skilled', medium: 'expert' },
};
if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;
