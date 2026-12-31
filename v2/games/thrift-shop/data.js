/* Thrift Shop: the cards and every number of the rules. It started as version 1's script; this copy is version 2's own now, so change it here. */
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
  // 7 rounds, a 60-second thrift and 6 cards in hand: Patrick's rules of December 2026.
  settings: {
    bots: 3, rounds: 7, thriftSecs: 60, startHand: 0, handLimit: 6, maxPlayed: 4, botSpeed: 'normal', typeBacks: true, debug: false,
  },
  // the usual numbers before December 31, 2026: a device that kept them without ever choosing them gets the new ones (table.js)
  usualWas: { rounds: 5, thriftSecs: 90, handLimit: 7 },
  limits: {
    bots: [1, 7], rounds: [1, 18], thriftSecs: [10, 180], startHand: [0, 7], handLimit: [2, 7], maxPlayed: [1, 4],
  },
  // Card backs in the mess show the card's type when settings.typeBacks is on.
  typeColors: { Head: '#4f9fe0', Top: '#e0596b', Bottom: '#4fb27a', Accessory: '#e0a53a' },
  invitesPerRound: 2,                 // both invites score for everyone; round Likes = invite A + invite B
  steps: { bots: 1, rounds: 1, thriftSecs: 10, startHand: 1, handLimit: 1, maxPlayed: 1 },
  // the computer shoppers' levels: seconds between grabs, and how well each reads the Invites (OTHER in bots.js)
  botSpeeds: { slow: { label: 'Easy', min: 2.5, max: 5 }, normal: { label: 'Medium', min: 1.5, max: 3.5 }, fast: { label: 'Hard', min: 1.2, max: 2.6 } },
  mess: { cols: 15 },                 // the mess is a grid with one space per card (120); this many columns
  names: ['Maya', 'Theo', 'Priya', 'Jonas', 'Alma', 'Ravi', 'Lena'],
};
