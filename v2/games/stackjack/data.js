/* Stackjack: the v1 "data" script (games/stackjack/index.html), byte for byte. */
// ---- THE RULES AND THE CARDS: everything a rule or a card is lives here; the engine below only does what this says ----
const GAME_DATA = {
  title: 'Stackjack',
  library: { name: 'Tabletop Library', href: '../../index.html' },
  tagline: 'Stack the deck. Hit 21.',
  rules: {
    target: 21,                    // the number you try to reach without going over
    WIN_POINTS: 21, QUICK_WIN_POINTS: 13,   // the game ends at the end of a round in which someone has this many points (or more)
    WILDCARD_COPIES: 2,             // how many of each wildcard are in the wild deck
    /* points for each place in a round, by the number of players (a busted player scores the last place's entry) */
    POINTS_BY_PLACE: { 2: [6, 2], 3: [6, 4, 2], 4: [6, 4, 3, 1], 5: [6, 5, 3, 2, 1], 6: [6, 5, 4, 3, 2, 1] },
    minPlayers: 2, maxPlayers: 6,
    marketPerPlayer: 2,            // wildcards dealt face up for each player
    picksPerPlayer: 2,             // everyone drafts this many
    sideBetBonus: 1,               // Side Bet: a bust scores the last-place entry plus this (only when at least one other player also busted)
    getawayTotal: 17,              // Getaway Car: your total becomes this
    passDelayMs: 800,              // a computer player answers a question about this often
    aiThinkMs: [500, 1500],        // a computer player hits or passes at a random moment between these (milliseconds), on its own clock
      },
  ai: {
    levels: ['easy', 'medium', 'hard'],
    easyHitAtMost: 14, mediumBustChance: .35,
    hardBustChanceBehind: .5, hardBustChanceAhead: .25,
    easyUsesOptional: .5,
    closeToTarget: 6,              // 'close to the target' for the Hard computer: within one first-place round of the winning score
  },
  // The 9 number cards every player starts with: one each of 1 to 9. All fixed; there is no Ace and there are no suits.
  numbers: [
    ...['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'].map((id, k) => ({ id, name: String(k + 1), val: { kind: 'fixed', v: k + 1 }, cat: 'Number card', trig: 'none', text: '' })),
  ],
  // The 50 wildcards (the cards drafted between rounds). val: fixed, flex (counts as either number), range, ringer (1 or the card to its left), headcount.
  // trig: when drawn / once per round / passive / when you would bust / scoring / at reveal. ai: a rough strength, 1 to 5 (the drafting AI uses it).
  wild: [
    // Control
    { id: 'two-faced', name: 'Two-Faced', cat: 'Control', val: { kind: 'flex', opts: [2, 7] }, trig: 'none', text: '', ai: 3 },
    { id: 'sleeve-card', name: 'Sleeve Card', cat: 'Control', val: { kind: 'flex', opts: [1, 5] }, trig: 'none', text: '', ai: 3 },
    { id: 'feather', name: 'Feather', cat: 'Control', val: { kind: 'flex', opts: [0, 3] }, trig: 'none', text: '', ai: 2 },
    { id: 'hi-lo', name: 'Hi-Lo', cat: 'Control', val: { kind: 'flex', opts: [1, 10] }, trig: 'none', text: '', ai: 4 },
    { id: 'dealers-choice', name: "Dealer's Choice", cat: 'Control', val: { kind: 'flex', opts: [2, 4, 6] }, trig: 'none', text: '', ai: 3 },
    { id: 'mechanic', name: 'Mechanic', cat: 'Control', val: { kind: 'range', min: 1, max: 5 }, trig: 'passive', text: 'Counts as any value from 1 to 5.', ai: 4 },
    { id: 'ringer', name: 'Ringer', cat: 'Control', val: { kind: 'ringer' }, trig: 'passive', text: 'Counts as 1, or as the value of the card to its left.', ai: 3 },
    { id: 'fixer', name: 'Fixer', cat: 'Control', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: change another card in your line by 1, up or down.', ai: 4 },
    { id: 'split', name: 'Split', cat: 'Control', val: { kind: 'fixed', v: 5 }, trig: 'once', text: 'Once per round: halve another card in your line, rounding down.', ai: 3 },
    // Peek
    { id: 'shiner', name: 'Shiner', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: look at the top card of your deck. You may put it on the bottom.', ai: 4 },
    { id: 'marked-card', name: 'Marked Card', cat: 'Peek', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: look at the top 2 cards of your deck and return them in any order.', ai: 3 },
    { id: 'cold-deck', name: 'Cold Deck', cat: 'Peek', val: { kind: 'fixed', v: 1 }, trig: 'drawn', text: 'When drawn: look at the top 3 cards of your deck. Put one on top and the rest on the bottom.', ai: 3 },
    { id: 'bottom-deal', name: 'Bottom Deal', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'passive', text: 'You may look at the bottom card of your deck at any time. When you hit, you may draw from the bottom instead.', ai: 4 },
    { id: 'card-counter', name: 'Card Counter', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: look through your deck and put any card on top.', ai: 3 },
    { id: 'stacker', name: 'Stacker', cat: 'Peek', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: put a card from your line back on top of your deck.', ai: 4 },
    { id: 'crimp', name: 'Crimp', cat: 'Peek', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: "When drawn: look at the top card of your deck. If it's 6 or higher, put it on the bottom.", ai: 3 },
    // Protection
    { id: 'palm', name: 'Palm', cat: 'Protection', val: { kind: 'fixed', v: 4 }, trig: 'once', text: 'Once per round: put the last card you drew on the bottom of your deck.', ai: 4 },
    { id: 'holdout', name: 'Holdout', cat: 'Protection', val: { kind: 'fixed', v: 1 }, trig: 'bust', text: 'If you would bust, you may discard a card from your line. Then discard Holdout.', ai: 4 },
    { id: 'second-deal', name: 'Second Deal', cat: 'Protection', val: { kind: 'fixed', v: 3 }, trig: 'once', text: 'Once per round: when you draw a card, discard it and draw again.', ai: 4 },
    { id: 'getaway-car', name: 'Getaway Car', cat: 'Protection', val: { kind: 'fixed', v: 2 }, trig: 'bust', text: 'If you would bust, your total becomes 17 instead. Then remove Getaway Car from your deck for the rest of the game.', ai: 4 },
    { id: 'fall-guy', name: 'Fall Guy', cat: 'Protection', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: if you would bust, put the card that busted you into another player\'s line instead.', ai: 4 },
    { id: 'side-bet', name: 'Side Bet', cat: 'Protection', val: { kind: 'fixed', v: 3 }, trig: 'scoring', text: 'If you bust, you rank above other players who busted.', ai: 2 },
    // Attack
    { id: 'shill', name: 'Shill', cat: 'Attack', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: give 1 Load to another player.', ai: 3 },
    { id: 'heat', name: 'Heat', cat: 'Attack', val: { kind: 'fixed', v: 4 }, trig: 'once', text: 'Once per round: give 1 Load to a player who has passed.', ai: 3 },
    { id: 'squeeze', name: 'Squeeze', cat: 'Attack', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: a player with 4 or more cards in their line takes 2 Load.', ai: 3 },
    { id: 'pit-boss', name: 'Pit Boss', cat: 'Attack', val: { kind: 'fixed', v: 5 }, trig: 'drawn', text: 'When drawn: every other player takes 1 Load.', ai: 4 },
    { id: 'cooler', name: 'Cooler', cat: 'Attack', val: { kind: 'fixed', v: 6 }, trig: 'drawn', text: 'When drawn: choose another player. They must hit.', ai: 3, mean: true },
    { id: 'hit-man', name: 'Hit Man', cat: 'Attack', val: { kind: 'fixed', v: 8 }, trig: 'drawn', text: 'When drawn: every player who has passed must hit.', ai: 3, mean: true },
    { id: 'plant', name: 'Plant', cat: 'Attack', val: { kind: 'fixed', v: 1 }, trig: 'drawn', text: 'When drawn: put this card into another player\'s line. It counts for them this round.', ai: 3 },
    { id: 'last-call', name: 'Last Call', cat: 'Attack', val: { kind: 'fixed', v: 5 }, trig: 'reveal', text: 'At reveal: give 1 Load to another player.', ai: 3, mean: true },
    // Defense
    { id: 'bribe', name: 'Bribe', cat: 'Defense', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: move 1 Load from you to another player.', ai: 3 },
    { id: 'muscle', name: 'Muscle', cat: 'Defense', val: { kind: 'fixed', v: 4 }, trig: 'passive', text: 'Nobody can give you Load while Muscle is face up.', ai: 4 },
    { id: 'alibi', name: 'Alibi', cat: 'Defense', val: { kind: 'fixed', v: 2 }, trig: 'once', text: 'Once per round: cancel an ability that targets you.', ai: 4 },
    { id: 'comp', name: 'Comp', cat: 'Defense', val: { kind: 'fixed', v: 1 }, trig: 'drawn', text: 'When drawn: remove 1 Load from yourself.', ai: 2 },
    // Push Your Luck
    { id: 'high-roller', name: 'High Roller', cat: 'Push Your Luck', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: if your total was already 15 or more, give 2 Load, split however you like among other players.', ai: 3 },
    { id: 'nerve', name: 'Nerve', cat: 'Push Your Luck', val: { kind: 'fixed', v: 3 }, trig: 'drawn', text: 'When drawn: if your total was already 17 or more, look at the top card of your deck. You may draw it or put it on the bottom.', ai: 3 },
    { id: 'double-down', name: 'Double Down', cat: 'Push Your Luck', val: { kind: 'fixed', v: 2 }, trig: 'once', text: "Once per round: hit twice in a row. If you don't bust, give 1 Load to another player.", ai: 3 },
    { id: 'hot-streak', name: 'Hot Streak', cat: 'Push Your Luck', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: if you have 5 or more cards in your line, every other player takes 1 Load.', ai: 3 },
    { id: 'tightrope', name: 'Tightrope', cat: 'Push Your Luck', val: { kind: 'fixed', v: 1 }, trig: 'scoring', text: 'At reveal: if your total is exactly 21, you rank above every other player with 21.', ai: 3 },
    // Line
    { id: 'headcount', name: 'Headcount', cat: 'Line', val: { kind: 'headcount' }, trig: 'passive', text: 'Counts as the number of cards in your line, including itself.', ai: 3 },
    { id: 'shave-job', name: 'Shave Job', cat: 'Line', val: { kind: 'fixed', v: 5 }, trig: 'passive', text: 'Each card to its right counts 1 less, to a minimum of 1.', ai: 3 },
    { id: 'sleight', name: 'Sleight', cat: 'Line', val: { kind: 'fixed', v: 1 }, trig: 'once', text: 'Once per round: move a card in your line to any position.', ai: 2 },
    { id: 'chain-gang', name: 'Chain Gang', cat: 'Line', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: 'When drawn: give 1 Load to another player for each other 1 or 2 in your line.', ai: 3 },
    { id: 'run', name: 'Run', cat: 'Line', val: { kind: 'fixed', v: 3 }, trig: 'scoring', text: 'At reveal: if three cards in your line have consecutive values (like 4-5-6), you pick first in the next draft.', ai: 3 },
    // Catch-up
    { id: 'sandbag', name: 'Sandbag', cat: 'Catch-up', val: { kind: 'fixed', v: 1 }, trig: 'scoring', text: 'At reveal: if you finish last without busting, you pick first in the next draft.', ai: 2 },
    { id: 'long-shot', name: 'Long Shot', cat: 'Catch-up', val: { kind: 'fixed', v: 2 }, trig: 'drawn', text: "When drawn: if you're last in total points, give 2 Load to the leader.", ai: 2 },
  ],
  texts: {
    steps: [
      { title: 'Get close to 21', text: 'Everyone starts with the same nine number cards, 1 through 9, shuffled into their own deck. Each round you build a line of cards from it, and every card is face up for everyone. Add them up: the highest total that is 21 or less wins the round. Go over 21 and you bust. Tied totals? Whoever got there first wins the tie.' },
      { title: 'Hit or pass, no waiting', text: 'There are no turns. Hit whenever you like and see the card at once; your chip moves up the leaderboard as your total grows. Pass locks in your score. When everyone has passed, the round ends.' },
      { title: 'Draft and race to 21 points', text: 'The best total scores the most points (6 for first). Then everyone drafts wildcards to stack their deck, fewest points first. The first player to reach 21 points wins.' },
    ],
    tips: {
      welcome: ['Welcome', 'Get closest to 21 without going over. Each round, the highest total scores the most points. Between rounds, draft wildcards to stack your deck. First to 21 points wins.'],
      turn: ['Hit or Pass', "Hit as often as you like and see each card at once; nobody takes turns. Pass locks in your score. The round ends when everyone has passed."],
      tied: ['Tied!', 'The chip that got here first wins the tie.'],
      load: ['Load', 'Load adds 1 to your total. Watch out, it can push you over 21.'],
      window: ['A way out', "You're about to bust, but you have a trick that can save you."],
      bust: ['Bust!', 'Bust! You score the points for last place this round.'],
      reveal: ['Round over', "Everyone has passed. Here's who won the round."],
      draft: ['Draft wildcards', 'Pick 2 wildcards for your deck. Whoever has the fewest points picks first.'],
    },
  },
};
