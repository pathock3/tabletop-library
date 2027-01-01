/* Thrift Shop: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// Thrift Shop 2026: every tunable number and label lives here (the cards and invites come from the generated "sheet" script).
const GAME_DATA = {
  title: 'Thrift Shop',
  // The four traits (the sheet calls them traits; the code says Impression), always in this order.
  impressions: [
    { id: 'Fancy', icon: '👑', color: '#d9a21b' },
    { id: 'Wacky', icon: '🤪', color: '#ee8a22' },
    { id: 'Cute', icon: '🧸', color: '#e0589f' },
    { id: 'Spooky', icon: '👻', color: '#8a55d0' },
  ],
  // The board slots, in order. A card only fits the slot of its own type. The last one is the accessory slot (held, beside the figure).
  slots: [
    { id: 'Head', icon: '🎩', bare: 'Bald' }, { id: 'Top', icon: '👕', bare: 'Plain undershirt' }, { id: 'Bottom', icon: '👖', bare: 'Heart boxers' },
    { id: 'Accessory', icon: '👜', bare: 'Empty hand' },
  ],
  // Settings (the settings panel edits these; stored on the device). `limits` are the panel's bounds.
  // 5 rounds, a 90-second thrift, 7 cards in hand, up to 4 worn: confirmed by Patrick, December 29, 2026.
  settings: {
    bots: 3, rounds: 5, thriftSecs: 90, startHand: 0, handLimit: 7, maxPlayed: 4, botSpeed: 'skilled', typeBacks: true, debug: false,
  },
  limits: {
    bots: [1, 7], rounds: [1, 18], thriftSecs: [10, 180], startHand: [0, 7], handLimit: [2, 7], maxPlayed: [1, 4],
  },
  // Card backs in the mess show the card's type when settings.typeBacks is on.
  typeColors: { Head: '#4f9fe0', Top: '#e0596b', Bottom: '#4fb27a', Accessory: '#e0a53a' },
  invitesPerRound: 2,                 // both invites score for everyone; round Likes = invite A + invite B
  steps: { bots: 1, rounds: 1, thriftSecs: 10, startHand: 1, handLimit: 1, maxPlayed: 1 },
  // the computer shoppers' levels, by the library's (engine/modules/rivals.js: their names stand there): seconds between grabs, and how much they think of the other Invite beside the one they
  // shop for (other: 1, as much; left out: they only go for the most of their own Invite's trait). oldSpeeds: what these were called in people's settings and saves
  botSpeeds: { casual: { min: 2.5, max: 5 }, skilled: { min: 1.5, max: 3.5, other: .5 }, master: { min: 1.2, max: 2.6, other: 1 } }, oldSpeeds: { slow: 'casual', normal: 'skilled', fast: 'master' },
  beginner: { min: 2.5, max: 4.5, other: .5 },          // like somebody's first game, for the measure of how hard each level is (node tools/balance.js thrift-shop --climb)
  mess: { cols: 15 },                 // the mess is a grid with one space per card (120); this many columns
  names: ['Maya', 'Theo', 'Priya', 'Jonas', 'Alma', 'Ravi', 'Lena'],
};
