/* Stackjack: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// ---- THE RULES AND THE CARDS: everything a rule or a card is lives here; the engine below only does what this says ----
const GAME_DATA = {
  title: 'Stackjack',
  tagline: 'Stack the deck. Hit 21.',
  rules: {
    target: 21,                    // the number you try to reach without going over
    WIN_POINTS: 21, QUICK_WIN_POINTS: 13,   // the game ends at the end of a round in which someone has exactly this many points (points that would take you past it are not scored)
    WILDCARD_COPIES: 2,             // how many of each wildcard are in the wild deck
    /* points for each place in a round, by the number of players (a busted player scores 0) */
    POINTS_BY_PLACE: { 2: [2, 1], 3: [3, 2, 1], 4: [4, 3, 2, 1], 5: [5, 4, 3, 2, 1], 6: [6, 5, 4, 3, 2, 1] },
    minPlayers: 2, maxPlayers: 6,
    marketPerPlayer: 1,            // wildcards dealt face up for each player, in each row
    picksPerPlayer: 2,             // everyone drafts this many: one from each row (a new row is dealt for each pick)
    NUMBER_COPIES: 1,              // copies of each number card in a starting deck
    OPENING_CARDS: 3,              // cards each player starts a round with, face up in their line (Patrick, Dec 25; the original: 2)
    sideBetBonus: 1,               // Side Bet: a bust scores the last-place entry plus this (only when at least one other player also busted)
    getawayTotal: 17,              // Getaway Car: your total becomes this
    passDelayMs: 800,              // a computer player answers a question about this often
    aiTurnMs: 900,                 // a computer player decides at once on its turn; the move before it shows for this long (milliseconds)
    nextPickMs: 400,               // several people at one screen: how long a pick in the draft shows before the next person's
  },
  ai: {
    // The library's levels (engine/modules/rivals.js: their names stand there), all three at one table, and one player: it weighs every choice by playing the rest of the round out in its head (ai.js
    // says how), and the lower ones make mistakes more often. hasty: how often it decides in a hurry, doubt: how far off its idea of a wildcard's worth may be (in the hundredths of draftWorth)
    dials: { casual: { hasty: .5, doubt: 400 }, skilled: { hasty: .15, doubt: 40 }, master: { hasty: 0, doubt: 24 } },
    beginner: { hasty: .6, doubt: 100 },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js stackjack --climb)
    hitAtMost: 14, forgets: .5,          // in a hurry: it hits on this total or less, and forgets this often that a card of its own could do something
    othersStop: .35,               // the chance to bust at which a computer expects the others to stop
    endings: 60,              // how many ways it imagines the round could end for the others
    pointsWorth: [0.00, 0.16, 0.30, 0.44, 0.58, 0.68, 0.87, 1.08, 1.17, 1.24, 1.52, 1.67, 1.69, 1.89, 2.13, 2.37, 2.12, 3.03, 3.00, 2.78, 2.23],   // how good each number of points is on the way to exactly 21 (measured: 17 and 18 are better than 20)
    unknownWild: [[2], [3], [1, 5], [2], [5], [4], [1], [2, 7]],   // what a card nobody has seen in a rival's deck could count as
    useFor: .004, getawayCost: .015, loadWorth: .01,   // what an ability must gain to be used now; what losing Getaway Car for good costs; what 1 Load given is worth
    /* what owning one copy adds to your points in a round, in hundredths (measured over 25,000 rounds of the best player against itself with random drafts, give or take 1). They draft by it, but never surely (doubt, above), so they don't always take the same cards */
    draftWorth: { mechanic: 24, holdout: 16, 'fall-guy': 16, 'dealers-choice': 15, stacker: 13, feather: 12, 'sleeve-card': 11, 'two-faced': 9, 'hi-lo': 6, 'getaway-car': 5, ringer: 5, 'bottom-deal': 4, 'card-counter': 2, palm: 2, 'marked-card': 0, fixer: 0, tightrope: 0, 'last-call': -1, 'cold-deck': -1, crimp: -1,
      shill: -2, 'hot-streak': -2, alibi: -2, 'chain-gang': -2, 'side-bet': -2, bribe: -3, heat: -3, shiner: -3, muscle: -3, 'shave-job': -3, run: -3, plant: -4, sandbag: -4, split: -4, squeeze: -4, 'second-deal': -4, comp: -4, sleight: -5, 'long-shot': -5, 'high-roller': -5, nerve: -6, 'double-down': -6, 'pit-boss': -7, cooler: -8, headcount: -12, 'hit-man': -15 },
    landingFrom: 13,               // in a hurry too it stops on this total or more when its place as things stand would win the game
  },
  // The number cards every player starts with: one each of 1 to 8 (rules.NUMBER_COPIES copies). All fixed; there is no Ace and there are no suits.
  numbers: [
    ...['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'].map((id, k) => ({ id, name: String(k + 1), val: { kind: 'fixed', v: k + 1 }, cat: 'Number card', trig: 'none', text: '' })),
  ],
  // The 50 wildcards (the cards drafted between rounds). val: fixed, flex (counts as either number), range, ringer (1 or the card to its left), headcount.
  // trig: when drawn / once per round / passive / when you would bust / scoring / at reveal.
  wild: [
    // Control
    { id: 'two-faced', name: 'Two-Faced', cat: 'Control', val: { kind: 'flex', opts: [2, 7] }, trig: 'none', text: '' },
    { id: 'sleeve-card', name: 'Sleeve Card', cat: 'Control', val: { kind: 'flex', opts: [1, 5] }, trig: 'none', text: '' },
    { id: 'feather', name: 'Feather', cat: 'Control', val: { kind: 'flex', opts: [0, 3] }, trig: 'none', text: '' },
    { id: 'hi-lo', name: 'Hi-Lo', cat: 'Control', val: { kind: 'flex', opts: [1, 10] }, trig: 'none', text: '' },
    { id: 'dealers-choice', name: "Dealer's Choice", cat: 'Control', val: { kind: 'flex', opts: [2, 4, 6] }, trig: 'none', text: '' },
    { id: 'mechanic', name: 'Mechanic', cat: 'Control', val: { kind: 'range', min: 1, max: 5 }, trig: 'passive', text: 'Counts as any value from 1 to 5.' },
    { id: 'ringer', name: 'Ringer', cat: 'Control', val: { kind: 'ringer' }, trig: 'passive', text: 'Counts as 1, or as the value of the card to its left.' },
    { id: 'fixer', name: 'Fixer', cat: 'Control', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: change another card in your line by 1, up or down.' },
    { id: 'split', name: 'Split', cat: 'Control', val: { kind: 'fixed', v: 5 }, trig: 'once', text: 'Once per round: halve another card in your line, rounding down.' },
    // Peek
    { id: 'shiner', name: 'Shiner', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: look at the top card of your deck. You may put it on the bottom.' },
    { id: 'marked-card', name: 'Marked Card', cat: 'Peek', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: look at the top 2 cards of your deck and return them in any order.' },
    { id: 'cold-deck', name: 'Cold Deck', cat: 'Peek', val: { kind: 'fixed', v: 1 }, trig: 'drawn', text: 'When drawn: look at the top 3 cards of your deck. Put one on top and the rest on the bottom.' },
    { id: 'bottom-deal', name: 'Bottom Deal', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'passive', text: 'You may look at the bottom card of your deck at any time. When you hit, you may draw from the bottom instead.' },
    { id: 'card-counter', name: 'Card Counter', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: look through your deck and put any card on top.' },
    { id: 'stacker', name: 'Stacker', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: put a card from your line back on top of your deck.' },
    { id: 'crimp', name: 'Crimp', cat: 'Peek', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: "When drawn: look at the top card of your deck. If it's 6 or higher, put it on the bottom." },
    // Protection
    { id: 'palm', name: 'Palm', cat: 'Protection', val: { kind: 'fixed', v: 4 }, trig: 'once', text: 'Once per round: put the last card you drew on the bottom of your deck.' },
    { id: 'holdout', name: 'Holdout', cat: 'Protection', val: { kind: 'fixed', v: 1 }, trig: 'bust', text: 'If you would bust, you may discard a card from your line. Then discard Holdout.' },
    { id: 'second-deal', name: 'Second Deal', cat: 'Protection', val: { kind: 'fixed', v: 3 }, trig: 'once', text: 'Once per round: when you draw a card, discard it and draw again.' },
    { id: 'getaway-car', name: 'Getaway Car', cat: 'Protection', val: { kind: 'fixed', v: 2 }, trig: 'bust', text: 'If you would bust, your total becomes 17 instead. Then remove Getaway Car from your deck for the rest of the game.' },
    { id: 'fall-guy', name: 'Fall Guy', cat: 'Protection', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: if you would bust, put the card that busted you into another player\'s line instead.' },
    { id: 'side-bet', name: 'Side Bet', cat: 'Protection', val: { kind: 'fixed', v: 3 }, trig: 'scoring', text: 'If you bust and so does another player, you still score 1 point.' },
    // Attack
    { id: 'shill', name: 'Shill', cat: 'Attack', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: give 1 Load to another player.' },
    { id: 'heat', name: 'Heat', cat: 'Attack', val: { kind: 'fixed', v: 4 }, trig: 'once', text: 'Once per round: give 1 Load to a player who has passed.' },
    { id: 'squeeze', name: 'Squeeze', cat: 'Attack', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: a player with 4 or more cards in their line takes 2 Load.' },
    { id: 'pit-boss', name: 'Pit Boss', cat: 'Attack', val: { kind: 'fixed', v: 5 }, trig: 'drawn', text: 'When drawn: every other player takes 1 Load.' },
    { id: 'cooler', name: 'Cooler', cat: 'Attack', val: { kind: 'fixed', v: 6 }, trig: 'drawn', text: 'When drawn: choose another player. They must hit.',  mean: true },
    { id: 'hit-man', name: 'Hit Man', cat: 'Attack', val: { kind: 'fixed', v: 8 }, trig: 'drawn', text: 'When drawn: every player who has passed must hit.',  mean: true },
    { id: 'plant', name: 'Plant', cat: 'Attack', val: { kind: 'fixed', v: 1 }, trig: 'drawn', text: 'When drawn: put this card into another player\'s line. It counts for them this round.' },
    { id: 'last-call', name: 'Last Call', cat: 'Attack', val: { kind: 'fixed', v: 5 }, trig: 'reveal', text: 'At reveal: give 1 Load to another player.',  mean: true },
    // Defense
    { id: 'bribe', name: 'Bribe', cat: 'Defense', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: move 1 Load from you to another player.' },
    { id: 'muscle', name: 'Muscle', cat: 'Defense', val: { kind: 'fixed', v: 4 }, trig: 'passive', text: 'Nobody can give you Load while Muscle is face up.' },
    { id: 'alibi', name: 'Alibi', cat: 'Defense', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: cancel an ability that targets you.' },
    { id: 'comp', name: 'Comp', cat: 'Defense', val: { kind: 'fixed', v: 1 }, trig: 'drawn', text: 'When drawn: remove 1 Load from yourself.' },
    // Push Your Luck
    { id: 'high-roller', name: 'High Roller', cat: 'Push Your Luck', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: if your total was already 15 or more, give 2 Load, split however you like among other players.' },
    { id: 'nerve', name: 'Nerve', cat: 'Push Your Luck', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: if your total was already 17 or more, look at the top card of your deck. You may draw it or put it on the bottom.' },
    { id: 'double-down', name: 'Double Down', cat: 'Push Your Luck', val: { kind: 'fixed', v: 2 }, trig: 'once', text: "Once per round: hit twice in a row. If you don't bust, give 1 Load to another player." },
    { id: 'hot-streak', name: 'Hot Streak', cat: 'Push Your Luck', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: if you have 5 or more cards in your line, every other player takes 1 Load.' },
    { id: 'tightrope', name: 'Tightrope', cat: 'Push Your Luck', val: { kind: 'fixed', v: 1 }, trig: 'scoring', text: 'At reveal: if your total is exactly 21, you rank above every other player with 21.' },
    // Line
    { id: 'headcount', name: 'Headcount', cat: 'Line', val: { kind: 'headcount' }, trig: 'passive', text: 'Counts as the number of cards in your line, including itself.' },
    { id: 'shave-job', name: 'Shave Job', cat: 'Line', val: { kind: 'fixed', v: 5 }, trig: 'passive', text: 'Each card to its right counts 1 less, to a minimum of 1.' },
    { id: 'sleight', name: 'Sleight', cat: 'Line', val: { kind: 'fixed', v: 1 }, trig: 'once', text: 'Once per round: move a card in your line to any position.' },
    { id: 'chain-gang', name: 'Chain Gang', cat: 'Line', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: give 1 Load to another player for each other 1 or 2 in your line.' },
    { id: 'run', name: 'Run', cat: 'Line', val: { kind: 'fixed', v: 3 }, trig: 'scoring', text: 'At reveal: if three cards in your line have consecutive values (like 4-5-6), you pick first in the next draft.' },
    // Catch-up
    { id: 'sandbag', name: 'Sandbag', cat: 'Catch-up', val: { kind: 'fixed', v: 1 }, trig: 'scoring', text: 'At reveal: if you finish last without busting, you pick first in the next draft.' },
    { id: 'long-shot', name: 'Long Shot', cat: 'Catch-up', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: "When drawn: if you're last in total points, give 2 Load to the leader." },
  ],
  texts: {
    steps: [
      { title: 'Get close to 21', text: 'Everyone starts with the same eight number cards, 1 through 8, shuffled into their own deck. Each round you start with three cards from it in your line, then build on it, and every card is face up for everyone. Add them up: the highest total that is 21 or less wins the round. Go over 21 and you bust. Tied totals? Whoever got there first wins the tie.' },
      { title: 'Take turns: hit or pass', text: "Play goes around the table. On your turn, hit to take one card, or pass to lock in your score; then it is the next player's turn. Your chip moves up the leaderboard as your total grows. When everyone has passed, the round ends. In Pass & Play the table turns to whoever's turn it is, and when a card lets someone look into their deck, only they look." },
      { title: 'Draft and land on 21 points', text: 'First place in a round scores 4 points, second 3, third 2 and fourth 1; a bust scores 0. Then a row of wildcards comes out, one for each player, and everyone takes one, fewest points first; then a second row, and everyone takes another. Land on exactly 21 points to win: a round that would take you past 21 scores you nothing.' },
    ],
    tips: {
      welcome: ['Welcome', 'Get closest to 21 without going over. Each round, the highest total scores the most points. Between rounds, draft wildcards to stack your deck. Land on exactly 21 points to win.'],
      turn: ['Your turn', "Hit to take a card, or pass to lock in your score. Then it's the next player's turn. The round ends when everyone has passed."],
      tied: ['Tied!', 'The chip that got here first wins the tie.'],
      load: ['Load', 'Load adds 1 to your total. Watch out, it can push you over 21.'],
      window: ['A way out', "You're about to bust, but you have a trick that can save you."],
      bust: ['Bust!', 'Bust! You score no points this round.'],
      reveal: ['Round over', "Everyone has passed. Here's who won the round."],
      draft: ['Draft wildcards', 'A row of wildcards comes out, one for each player. Take one, fewest points first. Then a new row comes out and everyone takes another.'],
    },
  },
};
