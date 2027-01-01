/* Kingslayer: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// All Kingslayer rules, numbers, cards, ravens and lab controls live here. Engine and bots read these; they hard-code none.
const GAME_DATA = {
  title: 'Kingslayer',
  // The rules. Every key can be changed in the Rules Lab; `RULES_DEFAULT` is the 2022 rulebook plus my gap-fillers (see DECISIONS.md).
  rules: {
    winCoins: 10,            // first to this many coins wins (ties: all win)
    startCoins: 2,           // not in the rulebook: my default
    treasuryStart: 1,        // coins on the Royal Treasury at the start
    treasuryAddRepeat: 1,    // a repeat sovereign adds this from the bank to the treasury
    treasuryAddNew: 1,       // a new sovereign leaves this much in the treasury (from the bank)
    tracker: [1, 2, 3, 4, 5],// payout for a repeat sovereign, in order; reset to the start on a new sovereign
    trackerWrap: 5,          // past the end: the amount above plus this (6, 7, 8 ...)
    supporterCoins: 1,       // each house that voted for a new sovereign takes this from the bank
    assassinLoss: 1,         // an Assassins round: coins lost per vote received
    sovereignBlocksByVote: false, // reading B of "unless the sovereign voted to block their coup": the sovereign voting for the top usurper blocks them
    councilEvery: 'round',   // 'round' = the sovereign names a house to the council every round; 'newReign' = only after a coup
    duration: [              // the six duration cards (secs is only the length of the argument: one beat per beatSecs)
      { kind: 'sovereign', secs: 90 }, { kind: 'sovereign', secs: 120 }, { kind: 'assassins', secs: 60 },
      { kind: 'sovereign', secs: 60 }, { kind: 'sovereign', secs: 90 }, { kind: 'assassins', secs: 90 },
    ],
    beatSecs: 30,
    bribes: true,            // coins may be given with a raven
    openVaults: false,       // lab: every vault is face up
    cards: ['fundraising', 'grandMaester', 'handOfTheQueen', 'highSparrow', 'kingslayer', 'lordCommander', 'masterOfCoin', 'masterOfWar', 'masterOfWhispers', 'decoy', 'opportunist', 'peacefulTransition', 'propaganda', 'psychopath', 'royalExecutioner', 'royalSpy', 'prince'],
  },
  houseRange: { min: 4, max: 10, default: 6 },
  // House names, banner colours (also used for the banners you fly).
  houses: [
    ['Stark', '#7d8a99'], ['Lannister', '#c8322f'], ['Targaryen', '#222'], ['Baratheon', '#e6b422'], ['Tyrell', '#4e9a43'],
    ['Martell', '#e8772b'], ['Greyjoy', '#2b3f5c'], ['Tully', '#3a74c2'], ['Arryn', '#8fc7e8'], ['Mormont', '#2f6b4a'],
  ],
  // The 17 Small Council cards. `hook` is how the engine uses the card; the numbers are its parameters.
  cards: {
    fundraising: { title: 'Fundraising', type: 'Opportunity', text: 'If you get precisely one non-sovereign vote, gain a coin and discard this card.', hook: 'exactVotes', votes: 1, gain: 1 },
    grandMaester: { title: 'Grand Maester', type: 'Opportunity', text: 'At the vote, you may reveal this card instead of a banner. After seeing how the other players voted, play a banner and discard this card.', hook: 'lateVote' },
    handOfTheQueen: { title: 'Hand of the Queen/King', type: 'Opportunity', text: 'If the sovereign reaches a payout of 3 or more coins, gain 3 coins and discard this card.', hook: 'bigPayout', payout: 3, gain: 3 },
    highSparrow: { title: 'High Sparrow', type: 'Role', text: 'Once per round, you may accuse two players of having exchanged a bribe this round. If correct, they must pay it to you.', hook: 'accuse' },
    kingslayer: { title: 'Kingslayer', type: 'Opportunity', text: 'If the sovereign votes for you, become the sovereign.', hook: 'sovereignVotesYou' },
    lordCommander: { title: 'Lord Commander of the Kingsguard', type: 'Advantage', text: "Right after the vote, discard this card to change one player's vote.", hook: 'changeVote' },
    masterOfCoin: { title: 'Master of Coin', type: 'Opportunity', text: 'If someone pays you a bribe, discard this card to gain a coin.', hook: 'bribed', gain: 1 },
    masterOfWar: { title: 'Master of War', type: 'Advantage', text: 'Reveal this with your vote. Add 1.5 votes for yourself and discard this card.', hook: 'extraVotes', votes: 1.5 },
    masterOfWhispers: { title: 'Master of Whispers', type: 'Role', text: 'Reveal this card to peek at other players\' council cards. Once per round, you may "cut off" a player\'s tongue, preventing them from speaking until the vote.', hook: 'whispers' },
    decoy: { title: 'Decoy', type: 'Opportunity', text: 'If the sovereign votes for you, gain a coin and discard this card.', hook: 'decoy', gain: 1 },
    opportunist: { title: 'Opportunist', type: 'Opportunity', text: 'Next round, if you vote for a successful revolt, gain an extra coin. Either way, discard this card.', hook: 'armed', gain: 1 },
    peacefulTransition: { title: 'Peaceful Transition', type: 'Opportunity', text: 'If named sovereign unanimously, gain 2 coins.', hook: 'unanimous', gain: 2 },
    propaganda: { title: 'Propaganda', type: 'Opportunity', text: 'Next round, if the sovereign gets the most votes, gain 2 extra coins. Either way, discard this card.', hook: 'armed', gain: 2 },
    psychopath: { title: 'Psychopath', type: 'Opportunity', text: 'Next round, all players who vote for you must pay you one coin. Those votes are invalidated. Then discard this card.', hook: 'armed', fee: 1 },
    royalExecutioner: { title: 'Royal Executioner', type: 'Advantage', text: "Discard this card to steal any player's council cards.", hook: 'steal' },
    royalSpy: { title: 'Royal Spy', type: 'Opportunity', text: 'Next round, if the sovereign stays in power, gain a coin. Either way, discard this card.', hook: 'armed', gain: 1 },
    prince: { title: 'The Prince who was Promised', type: 'Advantage', text: 'Next round, all votes for you are worth double. If you become the sovereign, dispense the royal treasury to other players. Either way, discard this card.', hook: 'armed', mult: 2 },
  },
  // Ravens: the preset messages (from the Ravens sheet). `intent` tells the computer houses what a raven means.
  ravens: [
    { id: 'vote', text: 'Vote for me', intent: 'askVote' },
    { id: 'support', text: 'Support me', intent: 'askVote' },
    { id: 'crown', text: "You'd look good in a crown", intent: 'pledge' },
    { id: 'mysupport', text: 'You have my support', intent: 'pledge' },
    { id: 'back', text: "I've got your back", intent: 'pledge' },
    { id: 'votes', text: 'I have the votes', intent: 'boast' },
    { id: 'down', text: 'Down with the king!', intent: 'revolt' },
    { id: 'kill', text: 'Kill the king!', intent: 'revolt' },
    { id: 'follow', text: 'Follow my lead', intent: 'askVote' },
    { id: 'secret', text: 'Secret alliance!', intent: 'ally' },
    { id: 'long', text: 'Long term alliance?', intent: 'ally' },
    { id: 'hand', text: "I'll make you Hand", intent: 'askVote' },
    { id: 'worth', text: "What's it worth to you?", intent: 'haggle' },
    { id: 'monies', text: 'Monies please!', intent: 'haggle' },
    { id: 'scratch', text: 'Scratch my back', intent: 'haggle' },
    { id: 'half', text: 'Half now, half after', intent: 'haggle' },
    { id: 'bluff', text: "I'm bluffing", intent: 'banter' },
    { id: 'played', text: "You're being played!", intent: 'warn' },
    { id: 'liar', text: 'Liar!', intent: 'warn' },
    { id: 'vote2', text: 'Call a vote', intent: 'banter' },
    { id: 'sowwy', text: "I'm sowwy", intent: 'banter' },
    { id: 'where', text: "Where's my money?!", intent: 'banter' },
  ],
  // How the computer houses behave (all levers here; nothing in the bots hard-codes them).
  ai: {
    personalities: ['loyal', 'greedy', 'schemer', 'wild'],
    // By the library's levels (engine/modules/rivals.js: their names stand there): all one player, the best there is here on the top one.
    levels: {
      casual:  { noise: 1.6, memory: 0.0, trust: 0.2, ravens: 1, bribeChance: 0.1, bribeFor: 0, spread: false },
      skilled: { noise: 0.8, memory: 0.5, trust: 0.6, ravens: 2, bribeChance: 0.3, bribeFor: 2, spread: false },
      master:  { noise: 0.25, memory: 1.0, trust: 1.0, ravens: 3, bribeChance: 0.5, bribeFor: 3, spread: true },
    },
    beginner: { noise: 1.2, memory: 0.3, trust: 0.4, ravens: 1, bribeChance: 0.2, bribeFor: 1, spread: false },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js kingslayer --climb)
    incumbentLoyalty: { loyal: 0.4, greedy: 0.1, schemer: 0.2, wild: 0.25 }, // chance a house backs the sitting sovereign anyway (fear, habit, a past favour)
    lieChance: { loyal: 0, greedy: 0.15, schemer: 0.5, wild: 0.3 },
    bribeMax: { loyal: 1, greedy: 0, schemer: 2, wild: 1 },
    sparrowChance: 0.5, whisperChance: 0.5, executionChance: 0.7, lateTongueChance: 0.3,
  },
  // Rules Lab controls: key, label, kind, bounds. 'list' edits an array of numbers, 'cards' picks council cards, 'duration' the six cards.
  lab: [
    { key: 'winCoins', label: 'Coins to win', kind: 'num', min: 4, max: 40, step: 1 },
    { key: 'startCoins', label: 'Starting coins', kind: 'num', min: 0, max: 10, step: 1 },
    { key: 'treasuryStart', label: 'Royal Treasury at the start', kind: 'num', min: 0, max: 10, step: 1 },
    { key: 'treasuryAddRepeat', label: 'Added to the treasury when the sovereign stays', kind: 'num', min: 0, max: 5, step: 1 },
    { key: 'treasuryAddNew', label: 'Left in the treasury after a coup', kind: 'num', min: 0, max: 5, step: 1 },
    { key: 'supporterCoins', label: 'Coins for each supporter of a new sovereign', kind: 'num', min: 0, max: 5, step: 1 },
    { key: 'assassinLoss', label: 'Coins lost per Assassins vote', kind: 'num', min: 0, max: 5, step: 1 },
    { key: 'tracker', label: 'Payout tracker (a staying sovereign takes these in order)', kind: 'list', min: 0, max: 12 },
    { key: 'trackerWrap', label: 'Added to the tracker after its end', kind: 'num', min: 0, max: 10, step: 1 },
    { key: 'sovereignBlocksByVote', label: "The sovereign's vote for the top usurper blocks the coup", kind: 'toggle' },
    { key: 'councilEvery', label: 'A house joins the council…', kind: 'choice', options: [['round', 'every round'], ['newReign', 'only after a coup']] },
    { key: 'bribes', label: 'Bribes (coins with a raven)', kind: 'toggle' },
    { key: 'openVaults', label: 'Vaults face up (see everyone’s coins)', kind: 'toggle' },
    { key: 'duration', label: 'The six duration cards', kind: 'duration' },
    { key: 'cards', label: 'Small Council cards in the game', kind: 'cards' },
  ],
  sim: { games: 200, maxRounds: 500 },
};
