/* ==== games/this-means-war/data.js ==== */
/* This Means WAR!: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// ---- THE RULES, THE BOARD AND THE TEXTS: everything a rule is lives here; the engine below only does what this says ----
const GAME_DATA = {
  title: 'This Means WAR!',
  players: 2,
  sides: [{ id: 'red', name: 'Red', color: '#e0482c' }, { id: 'blue', name: 'Blue', color: '#2f7fe0' }],

  // Each side has its own deck of these 17 cards. A stronger card (power) beats a weaker one, unless the weaker card is the stronger one's weakness.
  cards: [
    { id: 'leader',   name: 'Leader',   power: 7, weakness: 'assassin', copies: 2, mark: '♛' },
    { id: 'general',  name: 'General',  power: 6, weakness: 'spy',      copies: 2, mark: '★' },
    { id: 'warrior',  name: 'Warrior',  power: 5, weakness: 'sorcerer', copies: 3, mark: '⚔' },
    { id: 'ranger',   name: 'Ranger',   power: 4,  weakness: null,       copies: 3, mark: '➶' },
    { id: 'sorcerer', name: 'Sorcerer', power: 3,  weakness: null,       copies: 3, mark: '✦' },
    { id: 'spy',      name: 'Spy',      power: 2,  weakness: null,       copies: 2, mark: '◉' },
    { id: 'assassin', name: 'Assassin', power: 1,  weakness: null,       copies: 2, mark: '†' },
  ],

  // cards that are not one of the seven roles: Daenerys's dragons
  allies: [{ id: 'drogon', name: 'Drogon', power: 6, mark: '🐉' }, { id: 'rhaegal', name: 'Rhaegal', power: 5.5, mark: '🐉' }, { id: 'viserion', name: 'Viserion', power: 5.5, mark: '🐉' }],

  rules: {
    firstDraw: [1, 2],          // the first player starts with 1 card, the second with 2
    drawPerTurn: 2,             // every turn ends by drawing this many
    speed: 2,                   // spaces a unit may move with its one action each turn
    unitMax: 7,                 // a unit holds at most one card of each type: up to 7 cards
    handMax: 7,                 // at the end of your turn, after drawing, you keep at most this many cards (the rest are lost to the Fallen pile)
    tunnelRange: 2,             // two castles this many spaces apart (or fewer) are joined by a tunnel
    maxTurns: 300,              // a game nobody can win ends as a draw after this many turns (never reached in real play)
  },

  // ---- THE BOARDS. Large: ten castles, three for each side and four in between; every war is on it (Patrick, Dec 31, 2026: "We only play on the big board"), but for the first level of the campaign
  // (Patrick, January 1, 2027: "the first level should use that small map that we used to use before. They just had 7 total castles"). Coordinates are axial (q, r): q is the column, r the row, and each space has six neighbours (q+1,r) (q+1,r-1) (q,r-1) (q-1,r) (q-1,r+1) (q,r+1).
  // `orientation`: 'flat' draws the spaces flat-top (columns), 'pointy' draws them pointy-top (rows). `startingOwner` 'red' / 'blue' / null (neutral). Tunnels are NOT stored here: they are worked out from the castle positions (two castles 2 or fewer spaces apart are joined).
  defaultMap: 'large',
  maps: [
    { id: 'large', orientation: 'flat',
      hexes: [[-2,-1],[-2,0],[-2,1],[-2,2],[-2,3],[-2,4],[-1,-2],[-1,-1],[-1,0],[-1,1],[-1,2],[-1,3],[-1,4],[0,-2],[0,-1],[0,0],[0,1],[0,2],[0,3],[1,-3],[1,-2],[1,-1],[1,0],[1,1],[1,2],[1,3],[2,-3],[2,-2],[2,-1],[2,0],[2,1],[2,2]],
      castles: [
        { id: 'bn',  name: 'the North Castle (blue)',     hex: [0, -2], startingOwner: 'blue' }, { id: 'bw', name: 'the Northwest Castle (blue)', hex: [-2, -1], startingOwner: 'blue' }, { id: 'be', name: 'the Northeast Castle (blue)', hex: [2, -3], startingOwner: 'blue' },
        { id: 'uw', name: 'the Upper West Castle',       hex: [-1, 0], startingOwner: null }, { id: 'ue', name: 'the Upper East Castle', hex: [1, -1], startingOwner: null },
        { id: 'lw', name: 'the Lower West Castle',       hex: [-1, 2], startingOwner: null }, { id: 'le', name: 'the Lower East Castle', hex: [1, 1], startingOwner: null },
        { id: 'rs',  name: 'the South Castle (red)',      hex: [0, 3],  startingOwner: 'red' }, { id: 'rw', name: 'the Southwest Castle (red)', hex: [-2, 4], startingOwner: 'red' }, { id: 're', name: 'the Southeast Castle (red)', hex: [2, 2], startingOwner: 'red' },
      ] },
    // Small: seven castles, three for each side and one in the middle. The two sides are so close that a war could end on the very first turn, so here the starting castles are safe
    // until both sides have had a turn (safeTurns: how many turns of each side; Patrick said yes to it on January 1, 2027)
    { id: 'small', orientation: 'flat', safeTurns: 1,
      hexes: [[-2,0],[-2,1],[-2,2],[-1,-1],[-1,0],[-1,1],[-1,2],[0,-2],[0,-1],[0,0],[0,1],[0,2],[1,-2],[1,-1],[1,0],[1,1],[2,-2],[2,-1],[2,0]],
      castles: [
        { id: 'c',  name: 'the Central Castle',   hex: [0, 0],   startingOwner: null },
        { id: 'n',  name: 'the North Castle',     hex: [0, -2],  startingOwner: 'red' }, { id: 'nw', name: 'the Northwest Castle', hex: [-2, 0], startingOwner: 'red' }, { id: 'ne', name: 'the Northeast Castle', hex: [2, -2], startingOwner: 'red' },
        { id: 's',  name: 'the South Castle',     hex: [0, 2],   startingOwner: 'blue' }, { id: 'se', name: 'the Southeast Castle', hex: [2, 0], startingOwner: 'blue' }, { id: 'sw', name: 'the Southwest Castle', hex: [-2, 2], startingOwner: 'blue' },
      ] },
  ],

  bot: { names: ['Computer'], thinkMs: 1000, quickMs: 300, deployMs: 550, moveMs: 900, endMs: 1200 },

  // ---- The computer players: one best player (bots.js), made weaker by these dials. By the library's five levels (engine/modules/rivals.js: their names stand there).
  //   sense: how many of its moves it thinks about at all (1: every one; the others are the first thing that comes to mind: a card anywhere, an ability forgotten, a fight it should not pick)
  //   ahead: how many of its bigger moves it also plays out in its head, on wars dealt from what it can see: rounds x deals of them, each `turns` turns on
  dials: {
    casual:  { sense: .08, ahead: 0 },
    capable: { sense: .38, ahead: 0 },
    skilled: { sense: .75, ahead: 0 },
    expert:  { sense: 1, ahead: .12, rounds: 1, deals: 4, turns: 2 },
    master:  { sense: 1, ahead: .35, rounds: 3, deals: 7, turns: 4 },
  },
  beginner: { sense: .3, ahead: 0 },          // somebody's first wars, for `node tools/balance.js this-means-war --climb`

  // ---- The campaign (Patrick, January 1, 2027): "guide you through playing as and against every faction". The basics first; then two steps for every faction that is offered, an easier one and a
  // harder one; then a last battle, where you pick and the computer gets a faction at random. Bots.campaign (bots.js) makes its levels from this and from the factions below, so a faction that gets
  // its seventh ability joins by itself, and always meets the other one of its set (`sets` below) once that is offered too. No id ever changes: they are in people's progress.
  campaign: { basics: { level: 'casual', map: 'small', faction: 'basic' }, steps: ['capable', 'skilled'], finale: { level: 'master' } },

  // ---- Factions (from the owner's "This Means WAR!" cards sheet). A faction gives each of the seven roles a character: the same role, power and weakness, and a power change where the sheet says "+1 P" or "-1 P".
  // `abilities` are the sheet's special abilities, as written there; `play` says which ability below plays each. A faction is "complete" when all seven roles have a character, and only complete ones are offered.
  factions: [
    { id: "basic", basic: true, name: "Basic", universe: "The standard roles", color: "#c9a96a",
      names: {"leader": "Leader", "general": "General", "warrior": "Warrior", "ranger": "Ranger", "sorcerer": "Sorcerer", "spy": "Spy", "assassin": "Assassin"},
      power: {}, },
    { id: "fellowship", name: "The Fellowship", universe: "Lord of the Rings", color: "#4f9d5a",
      names: {"leader": "Galadriel", "general": "Aragorn", "warrior": "Gimli", "ranger": "Legolas", "sorcerer": "Gandalf the Grey", "spy": "Éowyn", "assassin": "Frodo"},
      power: {"general": -0.5, "ranger": 0.5, "sorcerer": 0.5},
      play: {"leader": "foresight", "general": "laststand", "warrior": "friendly2", "ranger": "friendly3", "sorcerer": "gandalf", "spy": "rally", "assassin": "frodo"}, flip: {"sorcerer": {"name": "Gandalf the White", "power": 3}},
      abilities: {"leader": ["Foresight", "Reveal at the start of a battle to peek at one card in your opponent's battle hand"], "general": ["Last Stand", "In each battle, if Aragorn is the only surviving card in his unit, +2 P for the next round only"], "warrior": ["Friendly Competition", "If played after a Ranger, +1 P"], "ranger": ["Friendly Competition", "If played after a Warrior, +1.5 P"], "sorcerer": ["The Turn of the Tide", "Start on this side. When defeated, flip Gandalf's role card over (Gandalf the White, +3 P)"], "spy": ["Rallying Cry", "Reveal from your hand to, if you control fewer castles than your opponent, draw a card"], "assassin": ["Slips Through Your Fingers", "When Frodo would be defeated, if his role card is face up, you may flip it face down to instead return him to your hand"]}, },
    { id: "mordor", name: "Mordor", universe: "Lord of the Rings", color: "#b3261e",
      names: {"leader": "Sauron", "general": "Witch-king of Angmar", "warrior": "Cave Troll", "ranger": "Orc Horde", "sorcerer": "Gríma Wormtongue", "spy": "Gollum", "assassin": "The One Ring"},
      power: {"leader": 0.5, "spy": -0.5},
      play: {"leader": "darklord", "general": "eye", "warrior": "troll", "ranger": "horde", "sorcerer": "whisper", "spy": "precious", "assassin": "ring"},
      abilities: {"leader": ["The Dark Lord Rises", "Reveal from your hand to shuffle any cards from your Fallen pile into your deck"], "general": ["All-Seeing Eye", "When deployed, reveal to look at any opposing unit"], "warrior": ["It Takes Two", "In each battle, the first time the Cave Troll would be defeated, it survives"], "ranger": ["There are too many!", "When played in battle, draw a card"], "sorcerer": ["Poisonous Whisper", "Reveal at the start of a battle to choose a card in your opponent's battle hand to move to the survivor pile"], "spy": ["My Precious", "Reveal from your hand to move an Assassin from your Fallen pile to your hand"], "assassin": ["Corrupted", "If The One Ring defeats a Leader, you may search your deck for a Leader and place it on top of your deck"]}, },
    { id: "rebels", name: "Rebel Alliance", universe: "Star Wars", color: "#e8742c",
      names: {"leader": "Princess Leia", "general": "Lando Calrissian", "warrior": "Chewbacca", "ranger": "Han Solo", "sorcerer": "Yoda", "spy": "Luke Skywalker", "assassin": "Anakin Skywalker"},
      power: {},
      abilities: {"spy": ["", "When Luke defeats a General, search your deck for an Assassin and add it to your hand"]}, },
    { id: "empire", name: "Galactic Empire", universe: "Star Wars", color: "#6b7280",
      names: {"leader": "Emperor Palpatine", "general": "Darth Vader", "warrior": "Stormtrooper", "ranger": "Probe Droid", "sorcerer": "Grand Moff Tarkin", "spy": "Boba Fett", "assassin": "TIE Fighter Pilot"},
      power: {}, },
    { id: "order", name: "Order of the Phoenix", universe: "Harry Potter", color: "#8a5a2b",
      names: {"leader": "Dumbledore", "general": "Professor McGonagall", "warrior": "Sirius Black", "ranger": "Ron Weasley", "sorcerer": "Hermione Granger", "spy": "Molly Weasley", "assassin": "Harry Potter"},
      power: {},
      abilities: {"leader": ["Part of the Plan", "When defeated by an Assassin, draw 2 cards"], "ranger": ["The Power of Friendship", "Reveal at the start of battle to gain +0.5 P for each Warrior and Sorcerer revealed"], "sorcerer": ["The Power of Friendship", "Reveal at the start of battle to gain +0.5 P for each Warrior and Ranger revealed"], "assassin": ["Invisibility Cloak", "Once per battle, when Harry would be defeated, he survives"]}, },
    { id: "death", name: "Death Eaters", universe: "Harry Potter", color: "#4b5d3a",
      names: {"leader": "Lord Voldemort", "general": "Bellatrix Lestrange", "warrior": "Troll?", "ranger": "", "sorcerer": "Dementor", "spy": "Peter Pettigrew", "assassin": "Severus Snape"},
      power: {},
      abilities: {"leader": ["Horcrux", "In each battle, the first time Voldemort would be defeated, he survives but his Power is reduced to 7"]} },
    { id: "benders", name: "The Benders", universe: "Summoner Wars", color: "#7b4fc4",
      names: {"leader": "Tacullu", "general": "Gulldune", "warrior": "Breaker", "ranger": "Controller", "sorcerer": "Deceiver", "spy": "Kalal", "assassin": "Sorgwen"},
      power: {},
      play: {"leader": "counter", "general": "capture", "warrior": "memory", "ranger": "blast", "sorcerer": "stun", "spy": "glimpse", "assassin": "telepathy"},
      abilities: {"leader": ["Counter Summon", "Reveal to choose an adjacent enemy unit. Choose a card of it to send to the Fallen pile"], "general": ["Mind Capture", "In each battle, the first time Gulldune would defeat a card, add it to your hand instead"], "warrior": ["Memory Break", "Each time this card is played in battle, you may peek at the top card of your opponent's draw pile. You may send it to the Fallen pile or put it back"], "ranger": ["Telekinetic Blast", "Reveal during the Ability Phase to push an adjacent opposing unit 1 space directly away (may result in a battle or merge)"], "sorcerer": ["Stun", "Reveal to place a stun token on any card within two spaces"], "spy": ["Glimpse the Future", "Reveal from your hand to look at the top 2 cards of either player's deck. Place one on top of their deck and one in their Fallen pile"], "assassin": ["Telepathic Command", "During the movement phase, reveal this card along with another card in its unit. That card may safely attack a card in an adjacent enemy unit"]}, },
    { id: "got", name: "Game of Thrones", universe: "Game of Thrones", color: "#3b6ea5",
      names: {"leader": "Daenerys Targaryen", "general": "Tyrion Lannister", "warrior": "Brienne of Tarth", "ranger": "Jon Snow", "sorcerer": "Melisandre", "spy": "Varys", "assassin": "Arya Stark"},
      power: {"general": -0.5, "ranger": 0.5, "spy": 0.5},
      play: {"leader": "dragons", "general": "outsmart", "warrior": "protector", "ranger": "guardian", "sorcerer": "resurrect", "spy": "network", "assassin": "arya"},
      abilities: {"leader": ["Mother of Dragons", "Reveal from your hand to draw a dragon card (Drogon 6 P, Rhaegal 5.5 P, Viserion 5.5 P)"], "general": ["Outsmart", "In battles taking place on a castle, once per battle, reveal to have your opponent play their next card face down. Guess the role, and if correct, the card is defeated and they must play another"], "warrior": ["Protector", "In battle, when a card would be defeated, you may swap it for this one"], "ranger": ["Guardian of the Wall", "When attacked, reveal to choose one card from their hand to safely attack with Jon Snow, then escape to an adjacent space"], "sorcerer": ["Resurrection", "Reveal from your hand to move a card from your Fallen pile to the top of your deck"], "spy": ["Spy Network", "When attacked, reveal at the start of a battle to ask your opponent if they have a certain role card in their hand. Keep asking until the answer is no"], "assassin": ["Unstoppable Assassin", "In battle, when you play a card and your opponent plays a Leader, you may swap your card for Arya"]}, },
    { id: "survivor", name: "Survivor", universe: "Survivor", color: "#d98a1f",
      names: {"leader": "Boston Rob", "general": "Cirie Fields", "warrior": "Tony Vlachos", "ranger": "Yul Kwon", "sorcerer": "Parvati Shallow", "spy": "Sandra Diaz-Twine", "assassin": "Russell Hantz"},
      power: {"assassin": 0.5},
      /* the abilities the game plays (by role): each is used on purpose, never by just tapping the card. */
      play: {"leader": "blindsided", "general": "allegiances", "warrior": "shack", "ranger": "outwit", "sorcerer": "idol", "spy": "anyone", "assassin": "chaos"},
      abilities: {"warrior": ["Spy Shack", "To build this structure, discard other cards in this unit, flip this card face up, and it can no longer move. At the start of your turn, you may look at any opposing unit within one space of this structure"], "sorcerer": ["Idol Play", "Setup: Grab the two idol cards. One says Idol, the other No Idol. In battle, each time you must play a card first, first play either idol card. After the other player plays their card, reveal your idol card. If you played the Idol, your card is safe, but you may not play another idol this battle"], "assassin": ["Cause Chaos", "Reveal from your hand to roll a d6. 6: Bury it (look at an opposing unit and bury one card at the bottom of their deck). 5: Division (halve an opposing unit and move the cards to any other space). 4: Hidden advantage (draw a card). 3: Confusion (swap two opposing units). 2: Sabotage (?). 1: Betrayal (send Russell to your opponent's hand)"], "leader": ["Blindsided", "At the start of a battle, reveal Rob from an allied unit to move him to your battle hand"], "general": ["Flip Allegiances", "When attacked, reveal Cirie to steal a card from your opponent's hand. If it is a duplicate role, discard one"], "ranger": ["Outwit", "When attacking, reveal at the start of battle to have your opponent play their first card face down. Guess the role, and if correct, the card is defeated and they must play another"], "spy": ["Anyone But Me", "In battle, when Sandra is exposed, after the other player plays a card, you may swap Sandra for a card in your hand"]}, },
    { id: "pokemon", name: "Pokémon", universe: "Pokémon", color: "#e0b800",
      names: {"leader": "Charizard", "general": "Dragonite", "warrior": "Snorlax", "ranger": "Pidgeot", "sorcerer": "Mewtwo", "spy": "Ditto", "assassin": "Gengar"},
      power: {},
      play: {"leader": "fury", "general": "hyper", "warrior": "rest", "ranger": "fly", "sorcerer": "psychic", "spy": "transform", "assassin": "mega"},
      abilities: {"leader": ["Relentless Fury", "If Charizard wins a battle, you may keep it out for a second turn. After that, your opponent plays a card first"], "general": ["Hyper Beam", "Once per battle, when played, declare you are using Hyper Beam for +2 P. The next time it is played, -2 P"], "warrior": ["Rest", "Once per battle, when playing this card exposed, you may use Rest to ensure this card survives"], "ranger": ["Fly", "For one action, this unit may fly to any empty space on the board (no unit or castle)"], "sorcerer": ["Psychic", "Once per battle, reveal from your battle hand to skip your turn to go first"], "spy": ["Transform", "Reveal from your hand to move the Ditto role card adjacent to an opposing role card. Ditto gains that card's ability"], "assassin": ["Mega Evolve", "Once per battle, when played, declare you are using Mega Evolve for +4 P"]}, },
    { id: "pixar-heroes", name: "Pixar Heroes", universe: "Pixar", color: "#2fa4d9",
      names: {"leader": "Sheriff Woody", "general": "Sulley", "warrior": "Merida", "ranger": "Dory", "sorcerer": "Joy", "spy": "WALL-E", "assassin": "Violet Parr"},
      power: {}, },
    { id: "pixar-villains", name: "Pixar Villains", universe: "Pixar", color: "#7a2fb0",
      names: {"leader": "AUTO", "general": "Emperor Zurg", "warrior": "Omnidroid v.10", "ranger": "Mor'du", "sorcerer": "Syndrome", "spy": "Randall Boggs", "assassin": "Hopper"},
      power: {}, },
    { id: "disney-heroes", name: "Disney Heroes", universe: "Disney", color: "#d4a017",
      names: {"leader": "Simba", "general": "Mulan", "warrior": "Hercules", "ranger": "Robin Hood", "sorcerer": "The Genie", "spy": "Pascal", "assassin": "Stitch"},
      power: {}, },
    { id: "disney-villains", name: "Disney Villains", universe: "Disney", color: "#2e8b57",
      names: {"leader": "Maleficent", "general": "Captain Hook", "warrior": "The Beast", "ranger": "Shere Khan", "sorcerer": "Ursula", "spy": "The Magic Mirror", "assassin": "Scar"},
      power: {}, },
  ],
  // The playable abilities. `when`: 'start' = at the start of a battle (you press Ready when you are done), 'play' = while you play a card, 'swap' = after the other player plays.
  abilities: {
    /* when: 'start' at the start of a battle; 'play' while playing a card; 'react' after the cards are played; 'hand' revealed from your hand; 'unit' used by a unit on the board; 'auto' always on */
    outwit:      { name: 'Outwit', when: 'start', who: 'attacker', short: 'Their next card is played face down. Guess its role: right and it is defeated.' },
    blindsided:  { name: 'Blindsided', when: 'start', short: 'Bring Rob from another of your units into this battle.' },
    allegiances: { name: 'Flip Allegiances', when: 'start', who: 'defender', short: 'Steal a random card from their battle hand.' },
    idol:        { name: 'Idol Play', when: 'play', short: 'Put an idol card down with your card: the Idol makes it safe (once).' },
    anyone:      { name: 'Anyone But Me', when: 'react', short: 'After they play, swap Sandra for a card in your hand.' },
    shack:       { name: 'Spy Shack', when: 'unit', short: 'Build: this unit loses its other cards and can never move. Look at enemy units next to it.' },
    chaos:       { name: 'Cause Chaos', when: 'hand', short: 'Roll a die: bury a card, halve a unit, draw, swap two units, nothing, or lose Russell.' },
    foresight:   { name: 'Foresight', when: 'start', short: 'Peek at one card in their battle hand.' },
    laststand:   { name: 'Last Stand', when: 'auto', short: 'Alone in a battle: +2 for one round.' },
    friendly2:   { name: 'Friendly Competition', when: 'auto', short: 'Played after a Ranger: +1.' },
    friendly3:   { name: 'Friendly Competition', when: 'auto', short: 'Played after a Warrior: +1.5.' },
    gandalf:     { name: 'The Turn of the Tide', when: 'auto', short: 'Defeated once: returns as Gandalf the White (+3).' },
    rally:       { name: 'Rallying Cry', when: 'hand', short: 'If you hold fewer castles, draw a card.' },
    frodo:       { name: 'Slips Through Your Fingers', when: 'auto', short: 'Once per game, when defeated, returns to your hand.' },
    darklord:    { name: 'The Dark Lord Rises', when: 'hand', short: 'Shuffle cards from your Fallen pile into your deck.' },
    eye:         { name: 'All-Seeing Eye', when: 'unit', short: 'The turn you place it: look at any enemy unit.' },
    troll:       { name: 'It Takes Two', when: 'auto', short: 'First time defeated in a battle, it survives.' },
    horde:       { name: 'There are too many!', when: 'auto', short: 'When played in battle, draw a card.' },
    whisper:     { name: 'Poisonous Whisper', when: 'start', short: 'Move a card of theirs from their battle hand to their survivors.' },
    precious:    { name: 'My Precious', when: 'hand', short: 'Move an Assassin from your Fallen pile to your hand.' },
    ring:        { name: 'Corrupted', when: 'react', short: 'If it defeats a Leader: put a Leader from your deck on top.' },
    counter:     { name: 'Counter Summon', when: 'unit', short: 'Pick an adjacent enemy unit: send a card of it to the Fallen pile.' },
    capture:     { name: 'Mind Capture', when: 'auto', short: 'First card it defeats in a battle joins your hand instead.' },
    memory:      { name: 'Memory Break', when: 'react', short: 'When played: peek at their top card; send it to the Fallen pile or put it back.' },
    blast:       { name: 'Telekinetic Blast', when: 'unit', short: 'Push an adjacent enemy unit 1 space away.' },
    stun:        { name: 'Stun', when: 'unit', short: 'Stun a card within 2 spaces: it cannot be played while another card can.' },
    glimpse:     { name: 'Glimpse the Future', when: 'hand', short: 'Look at the top 2 cards of a deck: one on top, one to the Fallen pile.' },
    telepathy:   { name: 'Telepathic Command', when: 'unit', short: 'Another card in this unit safely attacks a card in an adjacent enemy unit.' },
    dragons:     { name: 'Mother of Dragons', when: 'hand', short: 'Draw a dragon card.' },
    outsmart:    { name: 'Outsmart', when: 'start', short: 'In a castle battle: their next card is played face down. Guess it.' },
    protector:   { name: 'Protector', when: 'react', short: 'When a card of yours would be defeated, Brienne takes its place.' },
    guardian:    { name: 'Guardian of the Wall', when: 'start', who: 'defender', short: 'Jon safely attacks one of their cards, then escapes to a nearby space.' },
    resurrect:   { name: 'Resurrection', when: 'hand', short: 'Move a card from your Fallen pile to the top of your deck.' },
    network:     { name: 'Spy Network', when: 'start', who: 'defender', short: 'Ask if they hold a role; keep asking until the answer is no.' },
    arya:        { name: 'Unstoppable Assassin', when: 'react', short: 'They played a Leader: swap your card for Arya.' },
    fury:        { name: 'Relentless Fury', when: 'react', short: 'If Charizard wins, it may stay out for another round.' },
    hyper:       { name: 'Hyper Beam', when: 'play', short: '+2 once per battle; -2 the next time it is played.' },
    rest:        { name: 'Rest', when: 'play', short: 'Played first, once per battle: it survives this round.' },
    fly:         { name: 'Fly', when: 'unit', short: 'Fly to any empty space (no unit, no castle).' },
    psychic:     { name: 'Psychic', when: 'start', short: 'Once per battle, when they would play first: you go first instead.' },
    transform:   { name: 'Transform', when: 'hand', short: 'Gain the ability of an enemy role.' },
    mega:        { name: 'Mega Evolve', when: 'play', short: '+4 once per battle.' },
  },
  // Pick a side from the same universe and the computer plays the other.
  sets: [
    { id: 'lotr', name: 'Lord of the Rings', sides: ['fellowship', 'mordor'] },
    { id: 'starwars', name: 'Star Wars', sides: ['rebels', 'empire'] },
    { id: 'potter', name: 'Harry Potter', sides: ['order', 'death'] },
    { id: 'pixar', name: 'Pixar', sides: ['pixar-heroes', 'pixar-villains'] },
    { id: 'disney', name: 'Disney', sides: ['disney-heroes', 'disney-villains'] },
  ],
  // A faction is offered when every one of its seven roles has a special ability or a changed power ("+1 P"). The rest wait until the sheet gives them one. (The Basic roles are always offered.)
  notStarted: ['Studio Ghibli'],          // on the sheet, but no characters yet

  texts: {
    tagline: 'Capture the hidden flag before they capture yours!',
    help: [
      'Capture the other side\'s hidden flag. Each side secretly hides a flag in one of its starting castles (the red or blue ones). Take the castle that hides the enemy flag and you win.',
      'Each side has its own deck of 17 cards. Cards are stronger the bigger their number. A card can still lose to its weakness: Leader to Assassin, General to Spy, Warrior to Sorcerer. Equal cards are both defeated.',
      'Your turn has two parts. Part 1, Deploy & Move: place cards from your hand onto your castles that are in supply (you may also keep cards for later).  Cards on a castle form a unit (up to 7 cards, one of each type). Then move: tap a unit that has not moved yet, then tap where it goes. Each unit moves once, up to 2 spaces, through its own units but not through enemy units.',
      'Part 2, Resolve: tap Resolve! Your units on the same space merge, and any undefended castle you stand on is captured. If your unit is on an enemy unit, you fight: the defender plays a card, then the attacker. Survivors wait aside and become the new hand when the hand is empty. The players take turns playing first: the defender plays first in the first round, the attacker in the second, and so on. Whoever runs out of cards loses the battle; the winner keeps the survivors and, on an enemy castle, captures it.',
      'Every turn ends by drawing 2 cards (or as many as are left). The deck is never reshuffled, and a card defeated in battle is gone for good: it goes to your Fallen pile, which both players can see. You may keep cards in your hand instead of deploying them, but at the end of your turn you keep at most 7: the rest are lost. Lose all your cards and units and you lose the game.',
      'On the small map the starting castles are safe until both sides have had a turn.',
      'Tunnels: castles 2 or fewer spaces apart are joined by tunnels. A unit on a castle you hold may use its one action to travel through the tunnels to any castle in the same chain of castles you hold. You may only deploy at a castle that is in supply: one of your starting castles, or any castle in a chain with one. Retreat: when you must play your last card in a battle you may retreat it to a neighbouring space instead (you lose the battle).',
      'Abilities: every card of the factions you can pick (Fellowship, Mordor, Benders, Game of Thrones, Survivor, Pokémon) has its ability played by the game. A card with a gold ring has an ability you can use now: pick it, then tap ✨ (or open Powers). Battle ones come up by themselves at the right moment; a card is never used just by tapping it. At the start of a battle you get a panel to use abilities, then Start fighting. Tapping a card in a battle only chooses it; the Play button plays it.',
      'Look inside any of your units by tapping it (tap it again to put it away), or open Your units. The menu has Your faction\'s cards. You can also drag: a card onto a castle, a unit to where it goes, a card into the battle, and your hand into any order.',
    ],
    modes: [['ai', 'Custom game', 'Any level, any faction'], ['pass', 'Pass and Play', 'Two players, one device'], ['net', 'Play online', 'Each on your own device']],
  },
};

;
/* ==== games/this-means-war/rules.js ==== */
/* This Means WAR!: the rules. It started as the original game's script and is this game's own file now, so change it here. */
// ---- THE RULES ENGINE: pure, no DOM. State is plain JSON (save/restore is JSON.stringify). Hidden information leaves only through viewFor. ----
const Engine = (() => {
  const D = GAME_DATA, R = D.rules;
  const CT = {}; D.cards.forEach(c => { CT[c.id] = c; });
  D.allies.forEach(a => { CT[a.id] = { id: a.id, name: a.name, power: a.power, weakness: null, copies: 0, mark: a.mark, ally: true }; });
  const hk = (q, r) => q + ',' + r;
  const parse = k => k.split(',').map(Number);
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const far = {}, dist = (a, b) => { const m = far[a] || (far[a] = {}); if (m[b] !== undefined) return m[b]; const [aq, ar] = parse(a), [bq, br] = parse(b); return (m[b] = Math.max(Math.abs(aq - bq), Math.abs(ar - br), Math.abs(aq + ar - bq - br))); };          // (worked out once: the computer asks it all the time)
  /* every map in the data becomes a lookup table once; the map of the game in hand is `M` (set by `use(s)`, which every call that takes a game does first) */
  const MAPS = {};
  D.maps.forEach(m => {
    const hexSet = {}, allHexes = m.hexes.map(([q, r]) => { hexSet[hk(q, r)] = true; return hk(q, r); });
    const castleHex = {}, hexCastle = {}, starts = [[], []];
    m.castles.forEach(c => { castleHex[c.id] = hk(c.hex[0], c.hex[1]); hexCastle[hk(c.hex[0], c.hex[1])] = c.id; if (c.startingOwner) starts[c.startingOwner === 'red' ? 0 : 1].push(c.id); });
    // tunnels: computed from the castle positions, never stored
    const tunnels = []; for (let i = 0; i < m.castles.length; i++) for (let j = i + 1; j < m.castles.length; j++) if (dist(castleHex[m.castles[i].id], castleHex[m.castles[j].id]) <= R.tunnelRange) tunnels.push([m.castles[i].id, m.castles[j].id]);
    const near = {}; m.castles.forEach(c => { near[c.id] = []; }); tunnels.forEach(([a, b]) => { near[a].push(b); near[b].push(a); });
    MAPS[m.id] = { id: m.id, orientation: m.orientation || 'pointy', hexSet, allHexes, castles: m.castles, castleHex, hexCastle, starts, tunnels, near, safeTurns: m.safeTurns || 0 };
  });
  let M = MAPS[D.defaultMap];
  const use = s => { if (s && s.map && MAPS[s.map]) M = MAPS[s.map]; return M; };
  const onBoard = (q, r) => !!M.hexSet[hk(q, r)];
  const castleName = id => { const c = M.castles.find(x => x.id === id); return c ? c.name : id; };
  const rnd = s => { s.rng = (s.rng + 0x6D2B79F5) | 0; let t = s.rng; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const other = p => 1 - p;
  const sideName = p => D.sides[p].name;

  // 'a' when card a wins, 'b' when card b wins, 'both' when both are defeated. The stronger card wins unless the weaker one is its weakness.
  const FAC = {}; D.factions.forEach(f => { FAC[f.id] = f; });
  const ROLES = D.cards.map(c => c.id);
  const missingRoles = f => ROLES.filter(r => !((f.abilities || {})[r] || (f.power || {})[r]));
  const isComplete = f => !!f.basic || (missingRoles(f).length === 0 && ROLES.every(r => (f.names[r] || '').trim()));
  const offered = D.factions.filter(isComplete);
  // a card's power: its role's, plus the faction's "+1 P" / "-1 P" for that character
  const facOf = (fac, c) => FAC[(fac || [])[c.owner]] || FAC.basic;
  // a card's power: its role's, plus the faction's "+1 P" / "-1 P", plus the flip side if it has been flipped (Gandalf the White)
  const powerOf = (c, fac) => { const f = facOf(fac, c); return CT[c.type].power + ((f.power || {})[c.type] || 0) + (c.flip && f.flip && f.flip[c.type] ? f.flip[c.type].power : 0); };
  const nameOf = (c, fac) => { const f = facOf(fac, c); if (CT[c.type].ally) return CT[c.type].name; if (c.flip && f.flip && f.flip[c.type]) return f.flip[c.type].name; return (f.names || {})[c.type] || CT[c.type].name; };
  /* the ability a card has: its own faction's for its role, or the one Ditto copied */
  const abOf = (s, c) => (c.copy !== undefined ? c.copy : ((facOf(s.fac, c).play || {})[c.type] || null));
  function duel(a, b, fac, xa, xb) {
    const ca = CT[a.type], cb = CT[b.type], pa = xa != null ? xa : powerOf(a, fac), pb = xb != null ? xb : powerOf(b, fac);
    if (pa === pb) return 'both';
    const hi = pa > pb ? ca : cb, lo = hi === ca ? cb : ca;
    const hiWins = hi.weakness !== lo.id;
    return (hi === ca) === hiWins ? 'a' : 'b';
  }

  function draw(s, p, n) {
    for (; n > 0; n--) {
      if (!s.decks[p].length) return;          // the deck is never reshuffled: when it is empty you stop drawing
      s.hands[p].push(s.decks[p].pop());
    }
  }

  function createGame(opts) {
    opts = opts || {};
    const first = opts.first === 1 ? 1 : 0;
    const mid = MAPS[opts.map] ? opts.map : D.defaultMap; M = MAPS[mid];
    const s = { v: 2, map: mid, fac: (opts.factions || ['basic', 'basic']).slice(), rng: (opts.seed == null ? Date.now() : opts.seed) | 0, first, cur: first, step: 'flag', flagQueue: [first, other(first)], castles: {}, decks: [[], []], fallen: [[], []], hands: [[], []], units: [], uid: 1, reveals: [], revealN: 0, outcomes: [], undo: [], prompt: null, usedAt: {}, frodo: [false, false], dragons: [[], []], winner: null, battle: null, pending: [], notice: '', turns: 1 };
    M.castles.forEach(c => { s.castles[c.id] = { owner: null, flagOf: null, revealed: false }; });
    M.starts.forEach((ids, p) => ids.forEach(id => { s.castles[id].owner = p; }));
    for (let p = 0; p < 2; p++) {
      D.cards.forEach(c => { for (let i = 0; i < c.copies; i++) s.decks[p].push({ id: p + '-' + c.id + '-' + i, type: c.id, owner: p }); });
      shuffle(s, s.decks[p]);
    }
    draw(s, first, R.firstDraw[0]); draw(s, other(first), R.firstDraw[1]);
    return s;
  }

  function actor(s) {
    use(s);
    if (s.prompt) return s.prompt.p;
    if (s.step === 'flag') return s.flagQueue[0];
    if (s.step === 'play' || s.step === 'discard') return s.cur;
    if (s.step === 'battle') {
      const b = s.battle;
      if (b.stage === 'start') return !b.ready[b.att] ? b.att : b.def;
      if (b.stage === 'guess') return b.outwit.by;
      if (b.stage === 'swap') return b.swapBy;
      return b.stage === 'first' ? b.first : b.stage === 'second' ? other(b.first) : b.att;
    }
    return null;
  }

  const unitsAt = (s, k) => s.units.filter(u => u.at === k);
  const enemyAt = (s, k, p) => s.units.some(u => u.at === k && u.owner !== p);

  // every space the unit can reach with its action: up to `speed` spaces, through allied units but never past an enemy unit
  /* on the Small board a starting castle cannot be taken until both sides have had their first turn (data: safeTurns). `by`: who would take it. A turn still to come (the computer asks what the
     other side could do next) is counted as what it will be */
  const safe = (s, k, by) => { const n = M.safeTurns, id = n && M.hexCastle[k]; return !!id && M.starts[other(by)].includes(id) && s.castles[id].owner !== by && s.turns + (by === s.cur ? 0 : 1) <= 2 * n; };
  function reachable(s, unit) {
    use(s); if (unit.shack) return []; const seen = {}, out = [];
    seen[unit.at] = 0;
    let frontier = [unit.at];
    for (let step = 1; step <= R.speed; step++) {
      const next = [];
      frontier.forEach(k => {
        const [q, r] = parse(k);
        DIRS.forEach(d => {
          const nq = q + d[0], nr = r + d[1], nk = hk(nq, nr);
          if (!onBoard(nq, nr) || seen[nk] != null) return;
          if (safe(s, nk, unit.owner)) return;
          seen[nk] = step; out.push(nk);
          if (!enemyAt(s, nk, unit.owner)) next.push(nk);
        });
      });
      frontier = next;
    }
    return out;
  }

  /* ---- tunnels and supply ---- */
  // the allied chain a castle belongs to: the castles player p holds that can be reached from it by tunnels through other castles p holds
  function chainOf(s, p, id) {
    use(s); if (!s.castles[id] || s.castles[id].owner !== p) return [];
    const seen = { [id]: true }, out = [id], todo = [id];
    while (todo.length) { const c = todo.pop(); M.near[c].forEach(n => { if (!seen[n] && s.castles[n].owner === p) { seen[n] = true; out.push(n); todo.push(n); } }); }
    return out;
  }
  // the castles where p may deploy: their starting castles they still hold, and every castle in a chain with one of those
  function supplied(s, p) {
    use(s); const out = {};
    M.starts[p].forEach(id => { if (s.castles[id].owner === p) chainOf(s, p, id).forEach(c => { out[c] = true; }); });
    return Object.keys(out);
  }
  // where a unit standing on a castle its side holds may go by tunnel with its one action
  function tunnelTo(s, unit) {
    use(s); const id = M.hexCastle[unit.at]; if (!id || s.castles[id].owner !== unit.owner) return [];
    return chainOf(s, unit.owner, id).filter(c => c !== id).map(c => M.castleHex[c]);
  }

  function mergeAll(s) {
    const groups = {};
    s.units.forEach(u => { (groups[u.owner + '|' + u.at] = groups[u.owner + '|' + u.at] || []).push(u); });
    Object.keys(groups).forEach(g => {
      const list = groups[g]; if (list.length < 2) return;
      const keep = list[0], have = {}; if (list.some(u => u.shack)) keep.shack = true;
      keep.cards.forEach(c => { have[c.type] = true; });
      list.slice(1).forEach(u => {
        u.cards.forEach(c => { if (have[c.type] || keep.cards.length >= R.unitMax) s.decks[u.owner].unshift(c); else { have[c.type] = true; keep.cards.push(c); } });          // a duplicate goes to the bottom of its owner's draw pile, not the Fallen pile
        s.units.splice(s.units.indexOf(u), 1);
      });
    });
  }

  function capture(s, k, p) {
    const id = M.hexCastle[k]; if (!id) return;
    const c = s.castles[id]; if (c.owner === p || safe(s, k, p)) return;
    const flip = !c.revealed && M.starts[other(p)].indexOf(id) >= 0;          // one of their two first castles, not yet turned over: it may hide the flag
    c.owner = p; c.revealed = true;
    if (flip) s.reveals.push({ n: ++s.revealN, castle: id, by: p, flag: c.flagOf === other(p) });
    s.notice += sideName(p) + ' captured ' + castleName(id) + '. ';
    if (c.flagOf === other(p)) { s.step = 'over'; s.winner = p; s.notice += sideName(p) + ' found the flag! '; }
  }

  /* a player with no units, no cards in hand and an empty draw pile has run out of cards and loses */
  function checkExhausted(s) {
    if (s.step === 'over') return;
    const out = [0, 1].filter(p => !s.units.some(u => u.owner === p) && !s.hands[p].length && !s.decks[p].length && !(s.battle && s.battle.side[p].hand.concat(s.battle.side[p].aside).length));
    if (out.length === 2) { s.step = 'over'; s.winner = -1; s.notice += 'Both sides ran out of cards. '; }
    else if (out.length === 1) { s.step = 'over'; s.winner = other(out[0]); s.notice += sideName(out[0]) + ' ran out of cards. '; }
  }
  function passTurn(s) {
    s.cur = other(s.cur); s.turns++; s.step = 'play'; s.battle = null;
    s.units.forEach(u => { u.acted = false; }); s.undo = [];
    if (s.turns > R.maxTurns) { s.step = 'over'; s.winner = -1; return; }
    checkExhausted(s);
  }
  function endTurn(s) {
    if (s.step === 'over') return;
    draw(s, s.cur, R.drawPerTurn);
    if (s.hands[s.cur].length > R.handMax) { s.step = 'discard'; s.battle = null; return; }          // too many cards: choose which to lose
    checkExhausted(s); if (s.step === 'over') return;
    passTurn(s);
  }

  function nextBattle(s) {
    if (s.step === 'over') return;
    while (s.pending.length) {
      const k = s.pending.shift(), mine = s.units.filter(u => u.at === k && u.owner === s.cur), theirs = s.units.filter(u => u.at === k && u.owner !== s.cur);
      if (!mine.length || !theirs.length) continue;
      const side = [[], []];
      s.units.filter(u => u.at === k).forEach(u => side[u.owner].push.apply(side[u.owner], u.cards));
      s.units = s.units.filter(u => u.at !== k);
      s.battle = { hex: k, att: s.cur, def: other(s.cur), stage: 'start', first: other(s.cur), played: [null, null], result: null, rounds: 0, side: [{ hand: side[0], aside: [] }, { hand: side[1], aside: [] }],
        mod: {}, hyperDebt: [false, false], lastType: [null, null], known: [[], []], rq: [], swapQ: [], keep: [null, null], restPlayed: [false, false], fx: [[], []], back: [false, false], outwit: null, guessFrom: null, swapKind: null, swapOut: [],
        sizes: [side[0].length, side[1].length], ready: [false, false], used: [{}, {}], notes: [], idolPlayed: [null, null], idolSpent: [false, false], saved: [false, false], dies: [false, false], outwit: false, outwitDone: false, blind: false, swapBy: null, seq: 0 };
      s.step = 'battle'; skipStart(s);
      return;
    }
    endTurn(s);
  }

  function battlePhase(s) {
    s.notice = ''; s.reveals = [];
    mergeAll(s);
    s.units.filter(u => u.owner === s.cur).forEach(u => { if (s.step !== 'over' && M.hexCastle[u.at] && !enemyAt(s, u.at, s.cur)) capture(s, u.at, s.cur); });
    if (s.step === 'over') return;
    const spots = [];
    s.units.forEach(u => { if (u.owner === s.cur && enemyAt(s, u.at, s.cur) && spots.indexOf(u.at) < 0) spots.push(u.at); });
    s.pending = spots; s.battle = null;
    nextBattle(s);
  }

  // ---------- abilities: a card's ability is used on purpose (never by tapping the card to play it) ----------
  const note = (s, text) => { s.battle.notes.push({ n: ++s.battle.seq, text }); };
  const cardName = (s, c) => nameOf(c, s.fac);
  const inArmy = (b, p) => b.side[p].hand.concat(b.side[p].aside);
  const hasAb = (s, c, id) => abOf(s, c) === id;
  const armyAb = (s, b, p, id) => inArmy(b, p).some(c => hasAb(s, c, id));
  const place = k => (M.hexCastle[k] ? castleName(M.hexCastle[k]) : 'the field');
  /* a question the game puts to a player: plain data, so a saved game keeps it. kind: pick (one or several of `options`), hex (a space on the board), look (just look, then OK). */
  const ask = (s, p, ab, step, o) => { s.prompt = Object.assign({ p, ab, step, kind: 'pick', title: '', options: [], hexes: [], cards: [], min: 1, max: 1, data: {}, cancel: false }, o || {}); };
  const faceOpt = (s, c, label) => ({ id: c.id, label: label || cardName(s, c), card: c });
  const hiddenOpts = (cards, label) => cards.map((c, i) => ({ id: i, label: (label || '#') + (i + 1), hidden: true }));
  const usedThisTurn = (s, key) => (s.usedAt || {})[key] === s.turns;
  const markUsed = (s, key) => { (s.usedAt = s.usedAt || {})[key] = s.turns; };
  const unitOfCard = (s, id) => s.units.find(u => u.cards.some(c => c.id === id));
  const takeFromUnit = (s, u, id) => { const i = u.cards.findIndex(c => c.id === id), c = u.cards.splice(i, 1)[0]; if (!u.cards.length) s.units.splice(s.units.indexOf(u), 1); return c; };
  const enemyUnits = (s, p) => s.units.filter(u => u.owner !== p);
  const unitLabel = u => place(u.at) + ' · ' + u.cards.length;
  const unitOpts = list => list.map(u => ({ id: u.id, label: unitLabel(u), unit: u.id, hex: u.at }));
  const spotsFor = (s, p, hex) => {          // the neighbouring spaces a card of p's could escape to from a battle at `hex` (no enemy unit, never a castle p does not hold)
    const [q, r] = parse(hex), out = [];
    DIRS.forEach(d => { const nq = q + d[0], nr = r + d[1], k = hk(nq, nr); if (!onBoard(nq, nr) || enemyAt(s, k, p)) return; const cn = M.hexCastle[k]; if (cn && s.castles[cn].owner !== p) return; if ((s.pending || []).indexOf(k) >= 0) return; out.push(k); });
    return out;
  };
  function dropOff(s, p, card, hex) { s.units.push({ id: s.uid++, owner: p, at: hex, cards: [card], acted: true }); mergeAll(s); }

  /* what each ability did, in a few words, for the other side to read (this turn's and the last one's). Only what both may know. */
  const told = (s, text) => { const d = (s.did || [])[(s.did || []).length - 1]; if (d) d.text = text; };
  const cards = n => n + ' card' + (n === 1 ? '' : 's');

  /* ---- abilities used from the hand or from a unit on the board (before you Resolve) ---- */
  const PW = {};
  PW.rally = { loc: 'hand', can: (s, p) => { const n = q => Object.keys(s.castles).filter(id => s.castles[id].owner === q).length; return n(p) < n(other(p)); }, go: (s, p, c) => { draw(s, p, 1); told(s, 'draws a card'); s.notice = (s.notice || '') + sideName(p) + ' rallies and draws a card. '; } };
  PW.darklord = { loc: 'hand', can: (s, p) => s.fallen[p].length > 0, go: (s, p, c) => ask(s, p, 'darklord', 'pick', { title: 'Which cards go back into your deck?', options: s.fallen[p].map(x => faceOpt(s, x)), min: 1, max: s.fallen[p].length, cancel: true }),
    steps: { pick: (s, pr, ch) => { ch.forEach(id => { const i = s.fallen[pr.p].findIndex(x => x.id === id); if (i >= 0) s.decks[pr.p].push(s.fallen[pr.p].splice(i, 1)[0]); }); shuffle(s, s.decks[pr.p]); told(s, cards(ch.length) + ' back into the deck'); } } };
  PW.precious = { loc: 'hand', can: (s, p) => s.fallen[p].some(c => c.type === 'assassin'), go: (s, p) => { const i = s.fallen[p].findIndex(c => c.type === 'assassin'); s.hands[p].push(s.fallen[p].splice(i, 1)[0]); told(s, 'an Assassin back in hand'); } };
  PW.resurrect = { loc: 'hand', can: (s, p) => s.fallen[p].length > 0, go: (s, p) => ask(s, p, 'resurrect', 'pick', { title: 'Which card goes on top of your deck?', options: s.fallen[p].map(x => faceOpt(s, x)), cancel: true }),
    steps: { pick: (s, pr, ch) => { const i = s.fallen[pr.p].findIndex(x => x.id === ch[0]); told(s, cardName(s, s.fallen[pr.p][i]) + ' back on top of the deck'); s.decks[pr.p].push(s.fallen[pr.p].splice(i, 1)[0]); } } };
  PW.dragons = { loc: 'hand', can: (s, p) => (s.dragons[p] || []).length < D.allies.length, go: (s, p) => { const left = D.allies.filter(a => (s.dragons[p] || []).indexOf(a.id) < 0), a = left[Math.floor(rnd(s) * left.length)]; (s.dragons[p] = s.dragons[p] || []).push(a.id); s.hands[p].push({ id: p + '-dragon-' + a.id, type: a.id, owner: p }); told(s, 'draws a dragon'); } };
  PW.glimpse = { loc: 'hand', can: (s, p) => s.decks[0].length + s.decks[1].length > 0, go: (s, p) => ask(s, p, 'glimpse', 'deck', { title: 'Look at whose deck?', options: [0, 1].filter(q => s.decks[q].length).map(q => ({ id: q, label: q === p ? 'yours' : sideName(q) + "'s" })), cancel: true }),
    steps: {
      deck: (s, pr, ch) => { const q = Number(ch[0]), top = s.decks[q].slice(-2).reverse(); ask(s, pr.p, 'glimpse', 'keep', { title: 'Which one stays on top? The other falls.', options: top.map(c => faceOpt(s, c)), data: { q } }); },
      keep: (s, pr, ch) => { const q = pr.data.q, d = s.decks[q], top = d.slice(-2).reverse(), keep = top.find(c => c.id === ch[0]); top.forEach(c => { if (c !== keep) { d.splice(d.indexOf(c), 1); s.fallen[c.owner].push(c); told(s, cardName(s, c) + ' falls from ' + sideName(q) + '’s deck'); } }); } } };
  PW.chaos = { loc: 'hand', can: () => true, go: (s, p, c) => { const roll = 1 + Math.floor(rnd(s) * 6); const n = enemyUnits(s, p), some = (ok, yes, no) => (ok ? yes : 'nothing, ' + no);
    const what = ['', 'Betrayal: he joins the other hand', 'Sabotage: nothing happens', 'Confusion: ' + some(n.length > 1, 'two units swap places', 'there are no two units to swap'), 'Hidden advantage: draw a card', 'Division: ' + some(n.some(u => u.cards.length > 1), 'a unit is halved', 'no unit has two cards'), 'Bury it: ' + some(n.length, 'a card goes under its deck', 'there are no units')][roll];
    told(s, '🎲 ' + roll + ' · ' + what);
    ask(s, p, 'chaos', 'roll', { kind: 'look', title: '🎲 ' + roll + ' · ' + what, data: { roll, cid: c.id } }); },
    steps: {
      roll: (s, pr) => {
        const p = pr.p, roll = pr.data.roll, foes = enemyUnits(s, p);
        if (roll === 6 && foes.length) ask(s, p, 'chaos', 'bury1', { title: 'You rolled 6: bury a card of which unit?', options: unitOpts(foes), cancel: true });
        else if (roll === 5 && foes.some(u => u.cards.length > 1)) ask(s, p, 'chaos', 'half1', { title: 'You rolled 5: halve which unit?', options: unitOpts(foes.filter(u => u.cards.length > 1)) });
        else if (roll === 4) draw(s, p, 1);
        else if (roll === 3 && foes.length > 1) ask(s, p, 'chaos', 'swap1', { title: 'You rolled 3: swap which unit…', options: unitOpts(foes) });
        else if (roll === 1) { const i = s.hands[p].findIndex(x => x.id === pr.data.cid); if (i >= 0) s.hands[other(p)].push(s.hands[p].splice(i, 1)[0]); }
      },
      bury1: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); ask(s, pr.p, 'chaos', 'bury2', { title: 'Which card goes to the bottom of their deck?', options: u.cards.map(c => faceOpt(s, c)), data: { unit: u.id } }); },
      bury2: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.unit), c = takeFromUnit(s, u, ch[0]); s.decks[c.owner].unshift(c); },
      half1: (s, pr, ch) => { ask(s, pr.p, 'chaos', 'half2', { kind: 'hex', title: 'Tap where the other half goes', hexes: M.allHexes.filter(k => k !== s.units.find(x => x.id === Number(ch[0])).at), data: { unit: Number(ch[0]) } }); },
      half2: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.unit), n = Math.floor(u.cards.length / 2), moved = []; for (let i = 0; i < n; i++) moved.push(u.cards.splice(Math.floor(rnd(s) * u.cards.length), 1)[0]); s.units.push({ id: s.uid++, owner: u.owner, at: ch, cards: moved, acted: false }); mergeAll(s); },
      swap1: (s, pr, ch) => { ask(s, pr.p, 'chaos', 'swap2', { title: '…with which unit?', options: unitOpts(enemyUnits(s, pr.p).filter(u => u.id !== Number(ch[0]))), data: { unit: Number(ch[0]) } }); },
      swap2: (s, pr, ch) => { const a = s.units.find(x => x.id === pr.data.unit), b = s.units.find(x => x.id === Number(ch[0])), t = a.at; a.at = b.at; b.at = t; } } };
  PW.transform = { loc: 'hand', can: (s, p, c) => true, go: (s, p, c) => ask(s, p, 'transform', 'role', { title: 'Which card does Ditto copy?', options: D.cards.map(t => ({ id: t.id, label: nameOf({ type: t.id, owner: other(p) }, s.fac) + ' · ' + t.name })), data: { cid: c.id }, cancel: true }),
    steps: { role: (s, pr, ch) => { const c = s.hands[pr.p].find(x => x.id === pr.data.cid), ab = ((facOf(s.fac, { owner: other(pr.p) }).play) || {})[ch[0]]; if (c) { c.copy = ab || null; c.copyRole = ch[0]; if (ab) told(s, 'copies ' + D.abilities[ab].name); } } } };
  PW.eye = { loc: 'unit', can: (s, p, c) => c.dep === s.turns && enemyUnits(s, p).length > 0,          // ("when deployed": the turn it is placed)
    go: (s, p) => ask(s, p, 'eye', 'unit', { title: 'Look at which unit?', options: unitOpts(enemyUnits(s, p)), cancel: true }),
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); told(s, 'looks at a unit'); ask(s, pr.p, 'eye', 'look', { kind: 'look', title: place(u.at), cards: u.cards.map(c => c) }); }, look: () => {} } };
  PW.counter = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && enemyUnits(s, p).some(x => dist(x.at, u.at) <= 1); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'counter', 'unit', { title: 'A card of which unit?', options: unitOpts(enemyUnits(s, p).filter(x => dist(x.at, u.at) <= 1)), cancel: true }); },
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); ask(s, pr.p, 'counter', 'card', { title: 'Which card falls?', options: u.cards.map(c => faceOpt(s, c)), data: { unit: u.id } }); }, card: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.unit), c = takeFromUnit(s, u, ch[0]); s.fallen[c.owner].push(c); told(s, cardName(s, c) + ' falls'); } } };
  const blastDest = (s, p, u, x) => { const [q, r] = parse(u.at), [xq, xr] = parse(x.at), dq = xq - q, dr = xr - r; if (!DIRS.some(d => d[0] === dq && d[1] === dr)) return null; const nq = xq + dq, nr = xr + dr; return onBoard(nq, nr) ? hk(nq, nr) : null; };
  PW.blast = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && enemyUnits(s, p).some(x => blastDest(s, p, u, x)); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'blast', 'unit', { title: 'Push which unit away?', options: unitOpts(enemyUnits(s, p).filter(x => blastDest(s, p, u, x))), data: { from: u.id }, cancel: true }); },
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.from), x = s.units.find(y => y.id === Number(ch[0])); x.at = blastDest(s, pr.p, u, x); told(s, 'pushes a unit away'); mergeAll(s); } } };
  PW.stun = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && enemyUnits(s, p).some(x => dist(x.at, u.at) <= 2); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'stun', 'unit', { title: 'Stun a card of which unit?', options: unitOpts(enemyUnits(s, p).filter(x => dist(x.at, u.at) <= 2)), cancel: true }); },
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); ask(s, pr.p, 'stun', 'card', { title: 'Stun which card?', options: hiddenOpts(u.cards), data: { unit: u.id } }); }, card: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.unit); u.cards[Number(ch[0])].stun = true; told(s, 'stuns a card' + (M.hexCastle[u.at] ? ' at ' + place(u.at) : '')); } } };
  PW.telepathy = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && u.cards.length > 1 && enemyUnits(s, p).some(x => dist(x.at, u.at) <= 1); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'telepathy', 'who', { title: 'Which of your cards attacks?', options: u.cards.filter(x => x.id !== c.id).map(x => faceOpt(s, x)), data: { from: u.id }, cancel: true }); },
    steps: {
      who: (s, pr, ch) => { const u = s.units.find(x => x.id === pr.data.from); ask(s, pr.p, 'telepathy', 'unit', { title: 'Attack which unit?', options: unitOpts(enemyUnits(s, pr.p).filter(x => dist(x.at, u.at) <= 1)), data: { who: ch[0] } }); },
      unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); ask(s, pr.p, 'telepathy', 'card', { title: 'Attack which card?', options: hiddenOpts(u.cards), data: { who: pr.data.who, unit: u.id } }); },
      card: (s, pr, ch) => { const att = s.units.flatMap(u => u.cards).find(c => c.id === pr.data.who), u = s.units.find(x => x.id === pr.data.unit), t = u.cards[Number(ch[0])], out = duel(att, t, s.fac); if (out === 'a' || out === 'both') { takeFromUnit(s, u, t.id); s.fallen[t.owner].push(t); } told(s, cardName(s, att) + ' attacks: ' + cardName(s, t) + (out === 'b' ? ' stands' : ' falls')); ask(s, pr.p, 'telepathy', 'seen', { kind: 'look', title: cardName(s, t) + (out === 'b' ? ' stands' : ' falls'), cards: [t] }); }, seen: () => {} } };
  PW.shack = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && !u.shack; }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'shack', 'yes', { title: 'Build the Spy Shack?', options: [{ id: 'yes', label: '🛖 Build (the other ' + (u.cards.length - 1) + ' cards are lost)' }, { id: 'no', label: 'No' }], data: { unit: u.id }, cancel: true }); },
    steps: { yes: (s, pr, ch) => { if (ch[0] !== 'yes') return; const u = s.units.find(x => x.id === pr.data.unit); u.cards.filter(c => abOf(s, c) !== 'shack').forEach(c => { u.cards.splice(u.cards.indexOf(c), 1); s.fallen[c.owner].push(c); }); u.shack = true; u.acted = true; told(s, 'is built'); } } };
  PW.shacklook = { loc: 'unit', can: (s, p, c) => { const u = unitOfCard(s, c.id); return !!u && !!u.shack && enemyUnits(s, p).some(x => dist(x.at, u.at) <= 1); }, go: (s, p, c) => { const u = unitOfCard(s, c.id); ask(s, p, 'shacklook', 'unit', { title: 'Look at which unit?', options: unitOpts(enemyUnits(s, p).filter(x => dist(x.at, u.at) <= 1)), cancel: true }); },
    steps: { unit: (s, pr, ch) => { const u = s.units.find(x => x.id === Number(ch[0])); told(s, 'looks at a unit'); ask(s, pr.p, 'shacklook', 'look', { kind: 'look', title: place(u.at), cards: u.cards.map(c => c) }); }, look: () => {} } };
  const flyTo = (s, u) => { use(s); if (u.shack || u.acted || !u.cards.some(c => abOf(s, c) === 'fly')) return []; return M.allHexes.filter(k => !M.hexCastle[k] && !s.units.some(x => x.at === k)); };
  // which hand and unit abilities player p can use right now (what the screen offers as Powers)
  function powersFor(s, p) {
    const out = [];
    if (s.step !== 'play' || s.cur !== p || s.prompt) return out;
    const add = (c, loc, u) => { const ab = abOf(s, c), h = ab && PW[ab]; if (h && h.loc === loc && !usedThisTurn(s, c.id) && h.can(s, p, c)) out.push({ ability: ab, name: D.abilities[ab].name, short: D.abilities[ab].short, card: c.id, loc, unit: u ? u.id : null }); };
    s.hands[p].forEach(c => add(c, 'hand'));
    s.units.filter(u => u.owner === p).forEach(u => u.cards.forEach(c => { add(c, 'unit', u); if (abOf(s, c) === 'shack' && u.shack && !usedThisTurn(s, c.id + '-look') && PW.shacklook.can(s, p, c)) out.push({ ability: 'shacklook', name: 'Spy Shack: look', short: D.abilities.shack.short, card: c.id, loc: 'unit', unit: u.id }); }));
    return out;
  }
  function usePower(s, p, a) {
    const c = s.hands[p].find(x => x.id === a.card) || s.units.filter(u => u.owner === p).flatMap(u => u.cards).find(x => x.id === a.card);
    if (!c) return bad('no such card');
    const ab = a.ability, h = PW[ab], listed = powersFor(s, p).find(x => x.card === c.id && x.ability === ab);
    if (!h || !listed) return bad('that ability cannot be used now');
    markUsed(s, ab === 'shacklook' ? c.id + '-look' : c.id);
    s.notice = (s.notice || '') + sideName(p) + ' reveals ' + nameOf(c, s.fac) + '. ';
    s.did = (s.did || []).filter(x => x.turn >= s.turns - 1).concat({ p, turn: s.turns, who: nameOf(c, s.fac), ab: D.abilities[ab === 'shacklook' ? 'shack' : ab].name, text: '' });
    h.go(s, p, c); return { ok: true };
  }

  /* ---- abilities in a battle ---- */
  /* the start-of-battle abilities player p can use right now */
  function startAbilities(s, p) {
    const b = s.battle, o = other(p), out = [], foe = b.side[o].hand;
    for (const c of b.side[p].hand) {
      const ab = abOf(s, c), spec = ab && D.abilities[ab]; if (!spec || spec.when !== 'start' || b.used[p][ab] || ab === 'blindsided' || ab === 'psychic') continue;
      if (spec.who === 'attacker' && b.att !== p) continue;
      if (spec.who === 'defender' && b.def !== p) continue;
      if (['allegiances', 'outwit', 'foresight', 'whisper', 'outsmart', 'guardian', 'network'].indexOf(ab) >= 0 && !foe.length) continue;
      if (ab === 'outsmart' && !M.hexCastle[b.hex]) continue;
      if (ab === 'guardian' && !spotsFor(s, p, b.hex).length) continue;
      out.push({ ability: ab, card: c.id });
    }
    if (((facOf(s.fac, { owner: p }).play) || {}).leader === 'blindsided' && !b.used[p].blindsided && !b.side[p].hand.some(c => c.type === 'leader')) {
      const units = s.units.filter(u => u.owner === p && u.cards.some(c => c.type === 'leader'));
      if (units.length) out.push({ ability: 'blindsided', card: null, units: units.map(u => u.id) });
    }
    return out;
  }
  // players with nothing to use at the start of the battle skip it
  function skipStart(s) {
    const b = s.battle;
    while (b.stage === 'start') {
      const a = !b.ready[b.att] ? b.att : !b.ready[b.def] ? b.def : null;
      if (a == null) { b.stage = 'first'; beginRound(s); return; }
      if (startAbilities(s, a).length) return;
      b.ready[a] = true;
    }
  }
  const idolOK = (s, p) => { const b = s.battle; return b.stage === 'first' && b.first === p && armyAb(s, b, p, 'idol'); };
  const swapOK = (s, p) => { const b = s.battle, c = b.played[p]; return b.first === p && !!c && hasAb(s, c, 'anyone') && b.side[p].hand.length > 0; };
  const aryaOK = (s, p) => { const b = s.battle, c = b.played[p], t = b.played[other(p)]; return !!c && !!t && t.type === 'leader' && !hasAb(s, c, 'arya') && b.side[p].hand.some(x => hasAb(s, x, 'arya')); };
  // powers that go with the card you play: Hyper Beam, Mega Evolve, Rest
  const playFlags = (s, p) => {
    const b = s.battle, out = [];
    b.side[p].hand.forEach(c => { const ab = abOf(s, c); if (ab === 'hyper' && !b.used[p].hyper) out.push({ ability: 'hyper', card: c.id }); if (ab === 'mega' && !b.used[p].mega) out.push({ ability: 'mega', card: c.id }); if (ab === 'rest' && !b.used[p].rest && b.stage === 'first' && b.first === p) out.push({ ability: 'rest', card: c.id }); });
    return out;
  };
  const psychicOK = (s, p) => { const b = s.battle; return !!b && b.stage === 'first' && b.first !== p && !b.played[0] && !b.played[1] && !b.used[p].psychic && b.side[p].hand.some(c => hasAb(s, c, 'psychic')); };
  const modOf = (b, c) => b.mod[c.id] || 0;

  // a new round begins: Aragorn alone gets his Last Stand bonus; a card Charizard kept out is already on the table
  function beginRound(s) {
    const b = s.battle; b.mod = {};
    [0, 1].forEach(p => { const army = inArmy(b, p), a = army[0]; if (army.length === 1 && a && hasAb(s, a, 'laststand') && !b.used[p].laststand) { b.used[p].laststand = true; b.mod[a.id] = 2; note(s, sideName(p) + ': ' + cardName(s, a) + ' stands alone: +2'); } });
    [0, 1].forEach(p => { if (b.keep[p]) { b.played[p] = b.keep[p]; b.keep[p] = null; b.first = other(p); note(s, sideName(p) + ' keeps ' + cardName(s, b.played[p]) + ' out'); } });
    // Mewtwo's Psychic can only be used now, before the other side leads: so the side that has it is asked
    const q = other(b.first); if (psychicOK(s, q)) ask(s, q, 'rq', 'psychic', { title: 'Go first this round?', options: [{ id: 'yes', label: '🔮 Yes, go first' }, { id: 'no', label: 'Not now' }], cards: b.side[q].hand.filter(c => hasAb(s, c, 'psychic')).slice(0, 1) });
  }
  // both cards are down: first the swaps (Sandra, Arya), then the result
  function afterBoth(s) {
    const b = s.battle; b.swapQ = [];
    if (swapOK(s, b.first)) b.swapQ.push({ p: b.first, kind: 'sandra' });
    [0, 1].forEach(p => { if (aryaOK(s, p)) b.swapQ.push({ p, kind: 'arya' }); });
    nextSwap(s);
  }
  function nextSwap(s) {
    const b = s.battle, q = b.swapQ.shift();
    if (!q) { computeRound(s); return; }
    b.stage = 'swap'; b.swapBy = q.p; b.swapKind = q.kind;
  }
  function computeRound(s) {
    const b = s.battle; b.blind = false; b.stage = 'calc';
    [0, 1].forEach(p => { const c = b.played[p]; if (hasAb(s, c, 'memory')) b.rq.push({ p, kind: 'memory' }); });
    const A = b.played[b.att], Dd = b.played[b.def];
    const out = duel(A, Dd, s.fac, powerOf(A, s.fac) + modOf(b, A), powerOf(Dd, s.fac) + modOf(b, Dd));          // the players take turns playing first; who is attacking only decides who captures
    const dies = [0, 1].map(p => p === b.att ? out !== 'a' : out !== 'b'), saved = [false, false], back = [false, false];
    b.result = out; b.rounds++; b.fx = [[], []];
    [0, 1].forEach(p => {
      if (!dies[p]) return; const c = b.played[p];
      if (b.idolPlayed[p] === 'idol') { dies[p] = false; saved[p] = true; b.fx[p].push('idol'); }
      else if (b.restPlayed[p]) { dies[p] = false; saved[p] = true; b.fx[p].push('rest'); }
      else if (hasAb(s, c, 'troll') && !b.used[p].troll) { b.used[p].troll = true; dies[p] = false; saved[p] = true; b.fx[p].push('troll'); }
      else if (hasAb(s, c, 'gandalf') && !c.flip) { c.flip = true; dies[p] = false; saved[p] = true; b.fx[p].push('gandalf'); }
      else if (hasAb(s, c, 'frodo') && !s.frodo[p]) { s.frodo[p] = true; dies[p] = false; saved[p] = true; back[p] = true; b.fx[p].push('frodo'); }
    });
    b.dies = dies; b.saved = saved; b.back = back;
    [0, 1].forEach(p => {
      const c = b.played[p], o = other(p);
      if (dies[p] && b.side[p].hand.some(x => hasAb(s, x, 'protector') && x !== c)) b.rq.push({ p, kind: 'protector' });
      if (!dies[p] && hasAb(s, c, 'ring') && dies[o] && b.played[o].type === 'leader') b.rq.push({ p, kind: 'ring' });
      if (!dies[p] && hasAb(s, c, 'fury') && dies[o]) b.rq.push({ p, kind: 'fury' });
    });
    runRQ(s);
  }
  // the reactions that ask a question, one at a time; then the round is settled
  function runRQ(s) {
    const b = s.battle;
    while (b.rq.length) {
      const r = b.rq.shift(), o = other(r.p);
      if (r.kind === 'memory') { const top = s.decks[o][s.decks[o].length - 1]; if (!top) continue; ask(s, r.p, 'rq', 'memory', { title: 'Their top card', options: [{ id: 'fallen', label: '✕ Fallen pile' }, { id: 'back', label: '↩ Put it back' }], cards: [top] }); return; }
      if (r.kind === 'protector') { if (!b.dies[r.p]) continue; ask(s, r.p, 'rq', 'protector', { title: 'Brienne takes its place?', options: [{ id: 'yes', label: '🛡 Yes' }, { id: 'no', label: 'No' }], cards: [b.played[r.p]] }); return; }
      if (r.kind === 'ring') { if (!s.decks[r.p].some(c => c.type === 'leader')) continue; ask(s, r.p, 'rq', 'ring', { title: 'Put your Leader on top of your deck?', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }] }); return; }
      if (r.kind === 'fury') { ask(s, r.p, 'rq', 'fury', { title: 'Stay out for the next round?', options: [{ id: 'yes', label: '🔥 Stay out' }, { id: 'no', label: 'Rest' }], cards: [b.played[r.p]] }); return; }
    }
    settleRound(s);
  }
  const RQ = { steps: {
    psychic: (s, pr, ch) => { const b = s.battle; if (ch[0] !== 'yes') return; b.used[pr.p].psychic = true; b.first = pr.p; note(s, sideName(pr.p) + ' goes first (Psychic).'); },
    memory: (s, pr, ch) => { const o = other(pr.p), top = s.decks[o][s.decks[o].length - 1]; if (ch[0] === 'fallen' && top) { s.decks[o].pop(); s.fallen[top.owner].push(top); note(s, sideName(pr.p) + ' sends their top card to the Fallen pile'); } },
    protector: (s, pr, ch) => { const b = s.battle, p = pr.p; if (ch[0] !== 'yes') return; const i = b.side[p].hand.findIndex(x => hasAb(s, x, 'protector') && x !== b.played[p]), br = b.side[p].hand.splice(i, 1)[0]; b.dies[p] = false; b.saved[p] = true; b.fx[p].push('protector'); b.swapOut = b.swapOut || []; b.swapOut.push(br); note(s, cardName(s, br) + ' takes the blow'); },
    ring: (s, pr, ch) => { if (ch[0] !== 'yes') return; const d = s.decks[pr.p], i = d.findIndex(c => c.type === 'leader'); d.push(d.splice(i, 1)[0]); },
    fury: (s, pr, ch) => { if (ch[0] === 'yes') s.battle.keep[pr.p] = 'pending'; } } };
  // the round is over: defeated cards go to the Fallen pile (or are captured, or come back), the rest wait aside
  function settleRound(s) {
    const b = s.battle;
    [0, 1].forEach(p => {
      const c = b.played[p], o = other(p);
      if (b.dies[p]) {
        if (hasAb(s, b.played[o], 'capture') && !b.dies[o] && !b.used[o].capture) { b.used[o].capture = true; s.hands[o].push(c); b.fx[o].push('capture'); }
        else s.fallen[c.owner].push(c);
      } else if (b.back[p]) s.hands[c.owner].push(c);
      else if (b.keep[p] === 'pending') { b.keep[p] = c; b.fx[p].push('fury'); }
      else b.side[p].aside.push(c);          // (a stolen card stays with the side that stole it)
    });
    (b.swapOut || []).forEach(c => { s.fallen[c.owner].push(c); }); b.swapOut = [];
    [0, 1].forEach(p => { b.lastType[p] = b.played[p].type; });
    b.stage = 'result';
  }
  // after a round (or after Outwit defeated the first card): the next round, or the end of the battle
  const nextRound = s => {
    const b = s.battle;
    b.played = [null, null]; b.result = null; b.idolPlayed = [null, null]; b.restPlayed = [false, false]; b.saved = [false, false]; b.rq = []; b.swapQ = [];
    b.side.forEach(sd => { if (!sd.hand.length) { sd.hand = sd.aside; sd.aside = []; } });
    const left = b.side.map((sd, p) => sd.hand.length > 0 || !!b.keep[p]);
    if (left[0] && left[1]) { b.stage = 'first'; beginRound(s); if (b.played[0] && b.played[1]) afterBoth(s); } else finishBattle(s, left[0] ? 0 : left[1] ? 1 : null);
  };

  /* the start-of-battle abilities that ask questions */
  const BA = {};
  BA.foresight = { steps: { pick: (s, pr, ch) => { const b = s.battle, c = b.side[other(pr.p)].hand[Number(ch[0])]; b.used[pr.p].foresight = true; if (c) { b.known[pr.p].push(c.id); ask(s, pr.p, 'foresight', 'seen', { kind: 'look', title: '👁', cards: [c] }); } }, seen: () => {} } };
  BA.whisper = { steps: { pick: (s, pr, ch) => { const b = s.battle, sd = b.side[other(pr.p)], c = sd.hand.splice(Number(ch[0]), 1)[0]; b.used[pr.p].whisper = true; if (c) { sd.aside.push(c); note(s, sideName(pr.p) + ' sends a card of ' + sideName(other(pr.p)) + ' aside'); } if (!sd.hand.length) { sd.hand = sd.aside; sd.aside = []; } } } };
  BA.guardian = { steps: {
    pick: (s, pr, ch) => {
      const b = s.battle, p = pr.p, o = other(p), jon = b.side[p].hand.find(c => c.id === pr.data.jon), t = b.side[o].hand[Number(ch[0])]; b.used[p].guardian = true;
      const out = duel(jon, t, s.fac); if (out === 'a' || out === 'both') { b.side[o].hand.splice(b.side[o].hand.indexOf(t), 1); s.fallen[t.owner].push(t); }
      if (!b.side[o].hand.length) { const sd = b.side[o]; sd.hand = sd.aside; sd.aside = []; }
      ask(s, p, 'guardian', 'seen', { kind: 'look', title: cardName(s, t) + (out === 'b' ? ' stands' : ' falls'), cards: [t], data: pr.data });
    },
    seen: (s, pr) => { const b = s.battle; ask(s, pr.p, 'guardian', 'escape', { kind: 'hex', title: 'Tap where Jon escapes to', hexes: spotsFor(s, pr.p, b.hex), data: pr.data }); },
    escape: (s, pr, ch) => { const b = s.battle, p = pr.p, i = b.side[p].hand.findIndex(c => c.id === pr.data.jon), jon = b.side[p].hand.splice(i, 1)[0]; dropOff(s, p, jon, ch); note(s, cardName(s, jon) + ' escapes'); } } };
  BA.network = { steps: { role: (s, pr, ch) => { const b = s.battle, o = other(pr.p), has = b.side[o].hand.some(c => c.type === ch[0]); note(s, 'Varys: ' + CT[ch[0]].name + '? ' + (has ? '✔' : '✘')); if (has && (pr.data.n || 0) < 12) ask(s, pr.p, 'network', 'role', { title: 'Yes! Ask again: do they hold a…', options: D.cards.map(t => ({ id: t.id, label: t.name })), data: { n: (pr.data.n || 0) + 1 } }); else b.used[pr.p].network = true; } } };
  // an army with no cards left (Jon escaped, Flip Allegiances took its last card) has lost the battle
  const armyCheck = s => {
    const b = s.battle; if (!b || b.stage === 'result') return;
    b.side.forEach(sd => { if (!sd.hand.length && sd.aside.length) { sd.hand = sd.aside; sd.aside = []; } });
    const gone = [0, 1].filter(p => !b.side[p].hand.length && !b.side[p].aside.length && !b.keep[p] && !b.played[p]);
    if (gone.length === 2) finishBattle(s, null); else if (gone.length === 1) finishBattle(s, other(gone[0]));
  };
  const resume = s => {
    if (s.prompt || s.step !== 'battle' || !s.battle) return;
    const b = s.battle; armyCheck(s);
    if (s.step !== 'battle' || s.battle !== b) return;
    if (b.stage === 'calc') runRQ(s); else if (b.stage === 'start') skipStart(s);
  };
  function answerPrompt(s, a) {
    const pr = s.prompt; let ch = a.choice;
    if (pr.kind === 'look') ch = ['ok'];
    else if (pr.kind === 'hex') { if (pr.hexes.indexOf(ch) < 0) return bad('not there'); }
    else { ch = Array.isArray(ch) ? ch : [ch]; const ok = ch.length >= pr.min && ch.length <= pr.max && new Set(ch.map(String)).size === ch.length && ch.every(id => pr.options.some(o => String(o.id) === String(id))); if (!ok) return bad('choose from the list'); ch = ch.map(x => (typeof x === 'number' || /^\d+$/.test(String(x)) ? (pr.options.find(o => String(o.id) === String(x)) || {}).id : x)); }
    s.prompt = null;
    const h = pr.ab === 'rq' ? RQ : (PW[pr.ab] || BA[pr.ab]), fn = h && h.steps && h.steps[pr.step]; if (fn) fn(s, pr, ch);
    if (!s.prompt) resume(s);
    return { ok: true };
  }

  /* Retreat: when it is your turn to play and you have exactly one card left in the battle, you may take it out to a neighbouring space with no enemy unit, never onto a castle you do not hold. You lose the battle. */
  function retreatSpots(s, p) {
    use(s); const b = s.battle; if (s.step !== 'battle' || !b || (b.stage !== 'first' && b.stage !== 'second') || actor(s) !== p) return [];
    const sd = b.side[p]; if (sd.hand.length !== 1 || sd.aside.length) return [];
    const here = M.hexCastle[b.hex]; if (here && s.castles[here].flagOf === p) return [];          // never abandon the castle that hides your flag
    const [q, r] = parse(b.hex), out = [];
    DIRS.forEach(d => {
      const nq = q + d[0], nr = r + d[1], k = hk(nq, nr); if (!onBoard(nq, nr) || enemyAt(s, k, p)) return;
      const cn = M.hexCastle[k]; if (cn && s.castles[cn].owner !== p) return;
      if ((s.pending || []).indexOf(k) >= 0) return;          // another fight is waiting there
      out.push(k);
    });
    return out;
  }
  function finishBattle(s, winner) {
    const b = s.battle;
    if (winner != null) {
      const cards = b.side[winner].hand.concat(b.side[winner].aside); if (b.played[winner]) cards.push(b.played[winner]); if (b.keep[winner] && typeof b.keep[winner] === 'object') cards.push(b.keep[winner]);          /* (a card already put forward, or one Charizard kept out, comes home too) */
      s.units.push({ id: s.uid++, owner: winner, at: b.hex, cards, acted: true });
      s.notice += sideName(winner) + ' won the battle. ';
      if (winner === b.att) capture(s, b.hex, winner);
    } else s.notice += 'Both armies were wiped out. ';
    const loserLeft = winner == null ? 0 : b.side[other(winner)].hand.length + b.side[other(winner)].aside.length;          // (a battle only ends when one side has no cards left, or a side retreats)
    s.outcomes.push({ n: s.outcomes.length + 1, hex: b.hex, att: b.att, winner, rounds: b.rounds, sizes: b.sizes.slice(), loserLeft, retreat: b.retreated ? { by: b.retreated.p, to: b.retreated.to } : null, left: winner == null ? 0 : b.side[winner].hand.length + b.side[winner].aside.length });
    b.side.forEach((sd, p) => { if (p !== winner) sd.hand.concat(sd.aside).forEach(c => s.fallen[c.owner].push(c)); });          // (the winner's cards, stolen ones too, are in its unit)
    s.battle = null;
    checkExhausted(s);
    if (s.step === 'over') return;
    nextBattle(s);
  }

  const bad = msg => ({ ok: false, error: msg });
  /* Undo: before each deploy or move the whole game is saved; Undo puts the last one back. Resolving (or a new turn) clears them. */
  const snapOf = s => { const c = Object.assign({}, s); delete c.undo; return JSON.stringify(c); };
  function apply(s, a) {
    use(s);
    if (a.type === 'undo') {
      if (s.step !== 'play' || !s.undo || !s.undo.length) return bad('nothing to undo');
      const prev = JSON.parse(s.undo.pop()), keep = s.undo; Object.keys(s).forEach(k => { delete s[k]; }); Object.assign(s, prev); s.undo = keep; return { ok: true };
    }
    const rec = s.step === 'play' && (a.type === 'deploy' || a.type === 'move' || a.type === 'power'), snap = rec ? snapOf(s) : null;
    const r = applyRaw(s, a);
    if (r.ok && snap) (s.undo = s.undo || []).push(snap);
    if (r.ok && a.type === 'endMove') s.undo = [];
    return r;
  }
  function applyRaw(s, a) {
    use(s); const p = actor(s);
    if (p == null) return bad('game over');
    if (s.prompt) {
      if (a.type === 'answer') return answerPrompt(s, a);
      if (a.type === 'cancel' && s.prompt.cancel) { if (s.step === 'play') return apply(s, { type: 'undo' }); s.prompt = null; return { ok: true }; }
      return bad('answer the question first');
    }
    if (a.type === 'flag') {
      if (s.step !== 'flag') return bad('not now');
      const c = s.castles[a.castle];
      if (!c || c.owner !== p) return bad('hide the flag in one of your castles');
      c.flagOf = p; s.flagQueue.shift();
      if (!s.flagQueue.length) s.step = 'play';
      return { ok: true };
    }
    if (s.step === 'discard') {
      if (a.type !== 'discard') return bad('choose cards to lose');
      const ids = a.cards || [], need = s.hands[p].length - R.handMax;
      if (new Set(ids).size !== need || ids.length !== need) return bad('choose exactly ' + need);
      if (!ids.every(id => s.hands[p].some(c => c.id === id))) return bad('no such card');
      ids.forEach(id => { const i = s.hands[p].findIndex(c => c.id === id); s.fallen[p].push(s.hands[p].splice(i, 1)[0]); });
      s.notice += sideName(p) + ' lost ' + need + ' card' + (need === 1 ? '' : 's') + ' over the hand limit. ';
      checkExhausted(s); if (s.step !== 'over') passTurn(s);
      return { ok: true };
    }
    if (s.step === 'play') {
      if (a.type === 'deploy') {
        const ids = a.cards || [a.card], cs = s.castles[a.castle];          // one card, or several onto the same castle at once
        if (!ids.length || new Set(ids).size !== ids.length || !ids.every(id => s.hands[p].some(c => c.id === id))) return bad('no such card');
        if (!cs || cs.owner !== p) return bad('place cards on your own castles');
        if (supplied(s, p).indexOf(a.castle) < 0) return bad('that castle is cut off: you can only deploy at a castle in supply');
        const k = M.castleHex[a.castle];
        ids.forEach(id => {
          const i = s.hands[p].findIndex(c => c.id === id), c = s.hands[p].splice(i, 1)[0]; c.dep = s.turns;
          const u = s.units.find(x => x.owner === p && x.at === k && x.cards.length < R.unitMax && !x.cards.some(y => y.type === c.type));
          if (u) u.cards.push(c); else s.units.push({ id: s.uid++, owner: p, at: k, cards: [c], acted: false });
        });
        return { ok: true };
      }
      if (a.type === 'move') {
        const u = s.units.find(x => x.id === a.unit);
        if (!u || u.owner !== p) return bad('no such unit');
        if (u.acted) return bad('that unit has already acted');
        if (u.shack) return bad('a Spy Shack never moves');
        if (reachable(s, u).indexOf(a.to) < 0 && tunnelTo(s, u).indexOf(a.to) < 0 && flyTo(s, u).indexOf(a.to) < 0) return bad('too far, and not in a tunnel chain');
        u.at = a.to; u.acted = true;
        return { ok: true };
      }
      if (a.type === 'discard') return bad('not now');
      if (a.type === 'power') return usePower(s, p, a);
      if (a.type === 'endMove') {
        battlePhase(s);          // cards you did not place stay in your hand for later turns
        return { ok: true };
      }
      return bad('unknown action');
    }
    if (s.step === 'battle') {
      const b = s.battle;
      if (a.type === 'ability' && b.stage === 'start') {
        const av = startAbilities(s, p).find(x => x.ability === a.ability && (x.card == null || x.card === a.card));
        if (!av) return bad('that ability cannot be used now');
        const spec = D.abilities[a.ability], o = other(p), ab = a.ability, card = av.card ? b.side[p].hand.find(c => c.id === av.card) : null, foe = b.side[o].hand;
        if (ab === 'blindsided') {
          const u = s.units.find(x => x.id === a.unit && x.owner === p && x.cards.some(c => c.type === 'leader'));
          if (!u) return bad('choose a unit holding that card');
          const i = u.cards.findIndex(c => c.type === 'leader'), c = u.cards.splice(i, 1)[0];
          if (!u.cards.length) s.units.splice(s.units.indexOf(u), 1);
          b.side[p].hand.push(c); note(s, sideName(p) + ' reveals ' + cardName(s, c) + ' (' + spec.name + ').');
        } else if (ab === 'outwit' || ab === 'outsmart') {
          b.outwit = { by: p, on: o, spent: false }; note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + '): their next card is played face down.');
        } else if (ab === 'allegiances') {
          const took = foe.splice(Math.floor(rnd(s) * foe.length), 1)[0];
          if (b.side[p].hand.some(c => c.type === took.type)) { s.fallen[took.owner].push(took); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' and steals a ' + CT[took.type].name + ', a duplicate: it is lost.'); }
          else { b.side[p].hand.push(took); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' and steals a ' + CT[took.type].name + '.'); }
          if (!foe.length) { const sd = b.side[o]; if (sd.aside.length) { sd.hand = sd.aside; sd.aside = []; } }
        } else if (ab === 'foresight') { ask(s, p, 'foresight', 'pick', { title: 'Peek at which card?', options: hiddenOpts(foe), cancel: true }); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + ').'); return { ok: true }; }
        else if (ab === 'whisper') { ask(s, p, 'whisper', 'pick', { title: 'Send which card to their survivors?', options: hiddenOpts(foe), cancel: true }); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + ').'); return { ok: true }; }
        else if (ab === 'guardian') { ask(s, p, 'guardian', 'pick', { title: 'Which card does Jon attack?', options: hiddenOpts(foe), data: { jon: card.id }, cancel: true }); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + ').'); return { ok: true }; }
        else if (ab === 'network') { ask(s, p, 'network', 'role', { title: 'Do they hold a…', options: D.cards.map(t => ({ id: t.id, label: t.name })), data: { n: 0 }, cancel: true }); note(s, sideName(p) + ' reveals ' + cardName(s, card) + ' (' + spec.name + ').'); return { ok: true }; }
        b.used[p][ab] = true; armyCheck(s);
        return { ok: true };
      }
      if (a.type === 'ready') {
        if (b.stage !== 'start') return bad('not now');
        b.ready[p] = true; skipStart(s); return { ok: true };
      }
      if (a.type === 'guess') {
        if (b.stage !== 'guess') return bad('not now');
        if (!CT[a.role]) return bad('no such role');
        const ow = b.outwit, card = b.played[ow.on]; ow.spent = true;
        if (card.type === a.role) {
          s.fallen[card.owner].push(card); b.played[ow.on] = null; note(s, sideName(p) + ' guessed ' + CT[a.role].name + ': right! That card is defeated and ' + sideName(ow.on) + ' plays another.');
          b.stage = b.guessFrom;
          const sd = b.side[ow.on]; if (!sd.hand.length) { sd.hand = sd.aside; sd.aside = []; if (!sd.hand.length) finishBattle(s, ow.by); }
        } else { note(s, sideName(p) + ' guessed ' + CT[a.role].name + ': wrong. The card stays down until both have played.'); b.blind = true; if (b.played[0] && b.played[1]) afterBoth(s); else b.stage = b.guessFrom === 'first' ? 'second' : 'first'; }
        return { ok: true };
      }
      if (a.type === 'swap') {
        if (b.stage !== 'swap') return bad('not now');
        if (b.swapKind === 'arya') {
          if (a.card) { const i = b.side[p].hand.findIndex(c => c.id === a.card && hasAb(s, c, 'arya')); if (i < 0) return bad('no such card'); const old = b.played[p], arya = b.side[p].hand.splice(i, 1)[0]; b.played[p] = arya; b.side[p].hand.push(old); note(s, sideName(p) + ' swaps in ' + cardName(s, arya) + ' (Unstoppable Assassin).'); }
        } else if (a.card) {
          const i = b.side[p].hand.findIndex(c => c.id === a.card); if (i < 0) return bad('no such card');
          const sandra = b.played[p], card = b.side[p].hand.splice(i, 1)[0];
          b.side[p].hand.push(sandra); b.played[p] = card; note(s, sideName(p) + ' swaps ' + cardName(s, sandra) + ' (Anyone But Me) for another card.');
        } else note(s, sideName(p) + ' keeps ' + cardName(s, b.played[p]) + '.');
        nextSwap(s); return { ok: true };
      }
      if (a.type === 'play') {
        if (b.stage !== 'first' && b.stage !== 'second') return bad('not now');
        const hand = b.side[p].hand, i = hand.findIndex(c => c.id === a.card);
        if (i < 0) return bad('no such card');
        if (hand[i].stun && hand.some(c => !c.stun && c !== hand[i])) return bad('that card is stunned');
        if (a.idol) {
          if (!idolOK(s, p)) return bad('no idol to play now');
          if (a.idol !== 'idol' && a.idol !== 'noidol') return bad('idol or no idol');
          if (a.idol === 'idol' && b.idolSpent[p]) return bad('the Idol was already used in this battle');
        }
        if (a.power && !playFlags(s, p).some(x => x.ability === a.power && x.card === a.card)) return bad('that power cannot be used with this card');
        const card = hand.splice(i, 1)[0], ab = abOf(s, card); b.played[p] = card; card.stun = false;
        if (a.idol) { b.idolPlayed[p] = a.idol; if (a.idol === 'idol') b.idolSpent[p] = true; note(s, sideName(p) + ' puts an idol card face down.'); }
        if (a.power === 'hyper') { b.used[p].hyper = true; b.hyperDebt[p] = true; b.mod[card.id] = (b.mod[card.id] || 0) + 2; note(s, sideName(p) + ': Hyper Beam!'); }
        else if (ab === 'hyper' && b.hyperDebt[p]) { b.hyperDebt[p] = false; b.mod[card.id] = (b.mod[card.id] || 0) - 2; note(s, sideName(p) + ': Hyper Beam wears off (-2)'); }
        if (a.power === 'mega') { b.used[p].mega = true; b.mod[card.id] = (b.mod[card.id] || 0) + 4; note(s, sideName(p) + ': Mega Evolve!'); }
        if (a.power === 'rest') { b.used[p].rest = true; b.restPlayed[p] = true; note(s, sideName(p) + ': Rest.'); }
        if (ab === 'friendly2' && b.lastType[p] === 'ranger') { b.mod[card.id] = (b.mod[card.id] || 0) + 1; note(s, 'Friendly Competition: +1'); }
        if (ab === 'friendly3' && b.lastType[p] === 'warrior') { b.mod[card.id] = (b.mod[card.id] || 0) + 1.5; note(s, 'Friendly Competition: +1.5'); }
        if (ab === 'horde') { draw(s, p, 1); note(s, 'There are too many! ' + sideName(p) + ' draws a card.'); }
        if (b.outwit && !b.outwit.spent && p === b.outwit.on) { b.guessFrom = b.stage; b.stage = 'guess'; return { ok: true }; }
        if (b.played[0] && b.played[1]) afterBoth(s); else b.stage = b.stage === 'first' ? 'second' : 'first';
        return { ok: true };
      }
      if (a.type === 'retreat') {
        const spots = retreatSpots(s, p); if (spots.indexOf(a.to) < 0) return bad('you cannot retreat there');
        const o = other(p), card = b.side[p].hand.pop();
        if (b.played[o]) { b.side[o].aside.push(b.played[o]); b.played[o] = null; }          // the card they already put forward survives
        s.units.push({ id: s.uid++, owner: p, at: a.to, cards: [card], acted: true }); mergeAll(s);
        b.retreated = { p, to: a.to };
        s.notice += sideName(p) + ' retreated 1 card to ' + (M.hexCastle[a.to] ? castleName(M.hexCastle[a.to]) : 'a space nearby') + '. ';
        finishBattle(s, o);
        return { ok: true };
      }
      if (a.type === 'continue') {
        if (b.stage !== 'result') return bad('not now');
        b.first = other(b.first); nextRound(s);
        return { ok: true };
      }
    }
    return bad('unknown action');
  }

  // what player p may see: own cards, counts for everything else, the flag only where it is theirs or has been found
  function viewFor(s, p) {
    use(s);
    const o = other(p), copy = c => ({ id: c.id, type: c.type, owner: c.owner, flip: c.flip, stun: c.stun, copy: c.copy, copyRole: c.copyRole });
    const v = { me: p, opp: o, dragons: s.dragons.map(l => l.length), frodo: s.frodo.slice(), powers: powersFor(s, p), prompt: s.prompt ? (s.prompt.p === p ? { kind: s.prompt.kind, title: s.prompt.title, ab: s.prompt.ab, step: s.prompt.step, cancel: s.prompt.cancel, min: s.prompt.min, max: s.prompt.max, hexes: s.prompt.hexes, options: s.prompt.options.map(x => ({ id: x.id, label: x.label, hidden: !!x.hidden, card: x.card ? copy(x.card) : null, unit: x.unit, hex: x.hex })), cards: (s.prompt.cards || []).map(copy) } : { waiting: true, who: s.prompt.p }) : null, fac: (s.fac || ['basic', 'basic']).slice(), step: s.step, cur: s.cur, first: s.first, winner: s.winner, notice: s.notice, turns: s.turns, actor: actor(s),
      hand: s.hands[p].map(copy), oppHand: s.hands[o].length, deck: [s.decks[0].length, s.decks[1].length], fallen: [s.fallen[0].map(copy), s.fallen[1].map(copy)], map: s.map, supply: supplied(s, p),
      canUndo: s.step === 'play' && s.cur === p && (s.undo || []).length > 0, castles: {}, units: s.units.map(u => ({ id: u.id, owner: u.owner, at: u.at, acted: u.acted, shack: !!u.shack, n: u.cards.length, cards: u.owner === p ? u.cards.map(copy) : null })), battle: null, reveals: s.reveals.map(r => ({ n: r.n, castle: r.castle, by: r.by, flag: r.flag })) };
    Object.keys(s.castles).forEach(id => { const c = s.castles[id]; v.castles[id] = { owner: c.owner, mine: c.flagOf === p, flag: c.revealed ? c.flagOf != null : c.flagOf === p, revealed: c.revealed }; });
    if (s.battle) {
      const b = s.battle, hideFrom = (b.blind || b.stage === 'guess') && b.outwit ? b.outwit.by : null;          // Outwit / Outsmart: the card played face down stays down for the guesser
      const visible = x => !!b.played[x] && (x === p || b.stage === 'result' || (b.stage === 'swap' && p === b.swapBy) || (!(p === hideFrom && b.outwit && x === b.outwit.on) && (x === b.first ? b.stage !== 'first' : b.stage === 'first')));
      const abil = [];
      if (b.stage === 'start' && actor(s) === p) startAbilities(s, p).forEach(x => abil.push({ ability: x.ability, name: D.abilities[x.ability].name, short: D.abilities[x.ability].short, card: x.card, units: x.units || null }));
      v.battle = { hex: b.hex, att: b.att, def: b.def, stage: b.stage, first: b.first, result: b.result, rounds: b.rounds, dies: b.stage === 'result' ? b.dies.slice() : null, saved: b.stage === 'result' ? b.saved.slice() : null,
        played: { mine: b.played[p] ? copy(b.played[p]) : null, theirs: b.played[o] && visible(o) ? copy(b.played[o]) : null, theirsHidden: !!b.played[o] && !visible(o) },
        idol: { mine: b.idolPlayed[p], theirs: b.stage === 'result' ? b.idolPlayed[o] : (b.idolPlayed[o] ? 'down' : null), spent: b.idolSpent[p], ok: idolOK(s, p) && actor(s) === p },
        retreat: retreatSpots(s, p), swapOK: b.stage === 'swap' && b.swapBy === p, swapKind: b.swapKind, flags: actor(s) === p && (b.stage === 'first' || b.stage === 'second') ? playFlags(s, p) : [], known: b.side[o].hand.filter(c => b.known[p].indexOf(c.id) >= 0).map(copy), fx: b.stage === 'result' ? b.fx : null, back: b.stage === 'result' ? b.back : null, keep: b.keep.map(c => !!c), blind: b.blind, ready: b.ready.slice(), abil, notes: b.notes.slice(-8), counts: b.side.map((d, i) => d.hand.length + d.aside.length + (b.played[i] && b.stage !== 'result' ? 1 : 0)),
        mod: Object.assign({}, b.mod), lastType: b.lastType.slice(), used: b.used.map(u => Object.assign({}, u)), hyperDebt: b.hyperDebt.slice(),
        mine: { hand: b.side[p].hand.map(copy), aside: b.side[p].aside.map(copy) }, oppReady: b.side[o].hand.length, oppAside: b.side[o].aside.length };
    }
    v.outcomes = s.outcomes.map(x => Object.assign({}, x));
    return v;
  }

  const serialize = s => JSON.stringify(s);
  const restore = t => JSON.parse(t);

  return { powersFor, startAbilities, idolOK, swapOK, flyTo, abOf,  CT, FAC, ROLES, missingRoles, isComplete, offered, powerOf, nameOf, hk, parse, onBoard, dist, duel, createGame, actor, safe, reachable, tunnelTo, chainOf, supplied, retreatSpots, use, MAPS, get map() { return M; }, get allHexes() { return M.allHexes; }, get castleHex() { return M.castleHex; }, get hexCastle() { return M.hexCastle; }, apply, viewFor, serialize, restore, castleName, sideName, playFlags, think: applyRaw };
})();

;
/* ==== games/this-means-war/bots.js ==== */
/* This Means WAR!: the computer players. They see only Engine.viewFor (their own cards, counts of everything else, and what lies
   open for both: the Fallen piles, the cards played).
   There is one best player, and the levels are that player made weaker by the dials in data.js (Patrick, January 1, 2027; engine/modules/rivals.js):
   `sensible` guards its flag, weighs each fight by how many cards are there and which cards of the other side have not fallen yet, answers a card with the
   cheapest one that beats it, and uses every faction's abilities. `careless` (sense below 1) does that for some of its moves, and the first thing that comes to
   mind for the others. `thoughtful` (ahead) deals the cards it cannot see at random, a number of times, and plays the likely moves out in its head
   (`ponder`): the one that comes out best is played. It never looks at the real ones.
   Nobody dithers: the longer a war lasts, the worse the odds they accept (`daring`), so it ends. */
const Bots = (() => {
  const E = Engine, D = GAME_DATA, CT = E.CT;
  const pick = (a, rng) => a[Math.floor((rng || Math.random)() * a.length)];
  const P = { flag0: 9, flag1: 6, flag2: 2, flagSafe: .6, near: 3, stack: .5, goalW: .15, atk: .5, atkS: 7, gflag: 6, gplus: 6, fear: 5, fearAt: .4, home: 12, keepSafe: .35, homeQ: 3, strike: 2, step: 1.2, fresh: 3 };
  const castles = v => Object.keys(v.castles), startsOf = p => E.map.starts[p];
  const best = (list, score) => { let b = null, bs = -Infinity; for (const x of list) { const n = score(x); if (n > bs) { bs = n; b = x; } } return b; };
  const sum = (list, f) => list.reduce((n, x) => n + f(x), 0);
  // what a card is worth in a war, by its strength (an Assassin more than its 1: it is what a Leader fears)
  const WORTH = [0, 1.5, 1.7, 2.1, 2.6, 3.3, 4.2, 5];
  const worth = (c, fac) => scale(WORTH, E.powerOf(c, fac));

  // what it brings to a fight (measured from thousands of fights between these computers: a Leader is worth three others)
  const FORCE = [0, 1.4, 1.1, 1.2, 1.3, 1.5, 2.3, 4];
  const scale = (list, p) => { const x = Math.max(0, Math.min(7, p)), i = Math.floor(x); return i >= 7 ? list[7] : list[i] + (list[i + 1] - list[i]) * (x - i); };
  const force = (c, fac) => scale(FORCE, E.powerOf(c, fac));

  // ---------------- what cannot be seen: every card of both decks that lies nowhere in view ----------------
  function hiddenCards(v) {
    const seen = {}, b = v.battle, see = c => { if (c) seen[c.id] = true; };
    v.hand.forEach(see); v.fallen[0].forEach(see); v.fallen[1].forEach(see); v.units.forEach(u => (u.cards || []).forEach(see));
    if (b) { b.mine.hand.forEach(see); b.mine.aside.forEach(see); see(b.played.mine); see(b.played.theirs); }
    const out = [[], []];
    [0, 1].forEach(p => {
      D.cards.forEach(c => { for (let i = 0; i < c.copies; i++) { const id = p + '-' + c.id + '-' + i; if (!seen[id]) out[p].push({ id, type: c.id, owner: p }); } });
      let left = v.dragons[p] - D.allies.filter(a => seen[p + '-dragon-' + a.id]).length;          // (dragons they drew, wherever those are)
      D.allies.forEach(a => { const id = p + '-dragon-' + a.id; if (!seen[id] && left > 0) { left--; out[p].push({ id, type: a.id, owner: p }); } });
    });
    return out;
  }
  // what the other side may hold: how much its average card is worth, and the cards themselves
  function theirs(v) { const pool = hiddenCards(v)[v.opp]; return { pool, mean: pool.length ? sum(pool, c => force(c, v.fac)) / pool.length : 1.7 }; }

  // the chance that these cards win a fight against n cards nobody has seen
  const odds = (v, cards, n, them) => 1 / (1 + Math.exp(n * them.mean - sum(cards, c => force(c, v.fac)) - .2));
  // a war that drags on is ended: from this turn on, worse and worse odds will do
  const daring = v => Math.max(0, v.turns - 24) * 0.02 + (v.deck[v.me] + v.hand.length === 0 ? 0.08 : 0);

  // ---------------- the board ----------------
  const flagCastle = v => castles(v).find(id => v.castles[id].mine && v.castles[id].flag);
  const at = (v, p, k) => v.units.filter(u => u.owner === p && u.at === k), count = list => sum(list, u => u.n);
  // where the enemy flag may be: their starting castles nobody has turned over
  const hunted = v => startsOf(v.opp).filter(id => !v.castles[id].revealed);
  // how many enemy cards could stand on this space at the end of their next turn
  const reach = new WeakMap();          // (worked out once for each view)
  function danger(v, k) {
    let x = reach.get(v); if (!x) {
      x = { n: {}, fresh: v.oppHand ? E.supplied(v, v.opp).map(id => E.castleHex[id]) : [] }; reach.set(v, x);
      for (const u of v.units) if (u.owner === v.opp && !u.shack) for (const w of [u.at].concat(E.reachable(v, u), E.tunnelTo(v, u))) x.n[w] = Math.max(x.n[w] || 0, u.n);
    }
    return Math.max(x.n[k] || 0, x.fresh.some(c => E.dist(c, k) <= D.rules.speed) ? Math.min(P.fresh, v.oppHand) : 0);
  }
  function targets(v, rng) {          // (equally good ones a little more or less, so nobody can count on which comes first)
    const flags = hunted(v), out = {}, r = rng || Math.random;
    castles(v).forEach(id => { const c = v.castles[id]; if (c.owner === v.me) return; out[E.castleHex[id]] = flags.includes(id) ? P.gflag + P.gplus / flags.length : c.owner === v.opp ? 2 : 2.5; out[E.castleHex[id]] *= .8 + r() * .4; });
    return out;
  }

  function deploy(v, rng) {
    const them = theirs(v), supply = v.supply, fc = flagCastle(v), fk = fc && E.castleHex[fc], goal = targets(v, rng);
    if (!supply.length) return null;
    
    // what is kept in the hand (one of each) comes out when the flag needs it
    const guard = fk ? [].concat(...at(v, v.me, fk).map(u => u.cards)) : [], foes = fk ? danger(v, fk) : 0, need = foes && (!guard.length || odds(v, guard, foes, them) < P.keepSafe), has = {};
    const card = best(v.hand.filter(c => { const k = !need && kept(v, c) && !has[c.type]; if (k) has[c.type] = true; return !k; }), c => worth(c, v.fac)); if (!card) return null;
    const dest = best(supply, id => {
      const k = E.castleHex[id], here = at(v, v.me, k), has = here.some(u => u.cards.some(c => c.type === card.type)), held = [].concat(...here.map(u => u.cards));
      let sc = has ? -6 : Math.min(3, held.length) * P.stack;
      const near = Math.min(...Object.keys(goal).map(g => E.dist(k, g) - goal[g] * P.goalW)); sc += P.near - near;
      const foe = danger(v, k);
      if (k === fk) sc += !held.length ? P.flag0 : foe && odds(v, held, foe, them) < P.flagSafe ? P.flag1 : held.length < 2 ? P.flag2 : -1;
      else if (foe && v.units.some(u => u.owner === v.opp && E.dist(u.at, k) <= 2)) sc += odds(v, held.concat(card), foe, them) > .5 ? 1.5 : -1;
      return sc;
    });
    return { type: 'deploy', card: card.id, castle: dest };
  }

  // every move worth a thought, with what it seems to be worth
  function moves(v, rng) {
    const them = theirs(v), goal = targets(v, rng), fc = flagCastle(v), fk = fc && E.castleHex[fc], dare = daring(v), out = [], dd = danger(v, fk || '0,0');
    const goals = Object.keys(goal).length, held = Object.keys(goal).map(g => [g, count(at(v, v.opp, g))]), foesAt = {}, matesAt = {}; for (const u of v.units) (l => (l[u.at] = l[u.at] || []).push(u))(u.owner === v.me ? matesAt : foesAt);
    for (const u of v.units) {
      if (u.owner !== v.me || u.acted || u.shack) continue;
      // the unit on the flag stays while anything could come for it (and somebody else may be there with it)
      const others = at(v, v.me, u.at).filter(x => x !== u), home = u.at === fk && !others.length, far = held.map(([g, n]) => [g, (n ? (1 - odds(v, u.cards, n, them)) * 2 : 0) - goal[g] * P.goalW]), near = k => { let m = 99; for (const [g, x] of far) m = Math.min(m, E.dist(k, g) + x); return m; }, stay = goals ? near(u.at) : 0;
      // Counter Summon and Telepathic Command reach adjacent units only: a unit that has one goes and stands beside an enemy
      const strikes = u.cards.some(c => { const ab = E.abOf(v, c); return ab === 'counter' || (ab === 'telepathy' && u.cards.length > 1); }), beside = k => v.units.some(x => x.owner === v.opp && E.dist(x.at, k) === 1);
      const ways = new Set(E.reachable(v, u).concat(E.tunnelTo(v, u), E.flyTo(v, u)));
      ways.forEach(k => {
        const n = foesAt[k] ? count(foesAt[k]) : 0, mates = matesAt[k] ? [].concat(...matesAt[k].filter(x => x !== u).map(x => x.cards)) : [], cards = mates.length ? u.cards.concat(mates.filter(c => !u.cards.some(x => x.type === c.type))) : u.cards;
        let sc = goals ? (stay - near(k)) * P.step : 0;
        if (n) { const p = odds(v, cards, n, them); if (p < P.atk - dare) return; sc = (p - P.atk + dare) * P.atkS + (goal[k] || 0) * p + n * .4; if (k === fk) sc += 9; }
        else if (goal[k]) sc += 2 + goal[k];
        else if (E.hexCastle[k] && k !== fk) sc -= .2;
        if (!n && mates.length) sc += (cards.length - u.cards.length) * .5 - (mates.length + u.cards.length - cards.length) * 1.6;          // together is stronger; two of the same send one away
        if (!n) { const foe = danger(v, k); if (foe) { const p = odds(v, cards, foe, them); if (p < P.fearAt) sc -= (P.fearAt - p) * P.fear * (goal[k] >= 6 ? .4 : 1) * Math.max(0, 1 - dare * 3); } }
        if (!n && strikes && !beside(u.at) && beside(k)) sc += P.strike;
        if (home) sc -= goal[k] >= 12 ? 0 : dd ? P.home - dare * 20 : P.homeQ - dare * 6;
        out.push({ sc, a: { type: 'move', unit: u.id, to: k } });
      });
    }
    return out.sort((x, y) => y.sc - x.sc);
  }
  function movement(v, rng) { const m = moves(v, rng)[0]; return m && m.sc > .15 ? m.a : { type: 'endMove' }; }

  // ---------------- abilities, on the board and from the hand ----------------
  // a card that does more in the hand than on the board, turn after turn, stays there
  function kept(v, c) {
    const ab = E.abOf(v, c); if (v.turns > 60) return false;
    return ab === 'dragons' ? v.dragons[v.me] < D.allies.length : ab === 'glimpse' ? v.deck[v.opp] > 1 : ab === 'resurrect' ? v.deck[v.me] > 0 || v.fallen[v.me].length > 0 : ab === 'rally' ? v.deck[v.me] > 0 : ab === 'darklord' ? v.deck[v.me] < 5 && v.fallen[v.me].length > 1 : ab === 'chaos' ? true : ab === 'precious' ? v.fallen[v.me].some(x => x.type === 'assassin') : false;
  }
  const COPY = { counter: 9, capture: 3, glimpse: 8, telepathy: 7, dragons: 8, resurrect: 6, darklord: 5, rally: 4, stun: 3, precious: 3, whisper: 2, allegiances: 5, outwit: 4, outsmart: 4, horde: 4, troll: 4, foresight: 2 };          // how much Ditto wants each ability
  const copyOf = (v, role) => COPY[((E.FAC[v.fac[v.opp]] || {}).play || {})[role]] || 0;
  function pushTo(v, from, x) { const [q, r] = E.parse(from), [a, b] = E.parse(x.at); return E.hk(a + a - q, b + b - r); }
  // pushing a unit off a castle it defends, or away from the flag
  function pushes(v, from, x) { const id = E.hexCastle[x.at], to = pushTo(v, from, x), fk = E.castleHex[flagCastle(v)]; return E.hexCastle[to] && v.castles[E.hexCastle[to]].owner === v.me ? -1 : id && v.castles[id].owner === v.opp ? 3 : fk && E.dist(to, fk) > E.dist(x.at, fk) && E.dist(x.at, fk) <= 2 ? 2 : 0; }
  function power(v) {
    for (const x of v.powers || []) {
      const ab = x.ability, go = { type: 'power', ability: ab, card: x.card }, u = x.unit && v.units.find(y => y.id === x.unit);
      if (['rally', 'precious', 'dragons', 'counter', 'telepathy', 'stun', 'chaos'].includes(ab)) return go;
      if (ab === 'resurrect' && v.fallen[v.me].some(c => worth(c, v.fac) > 2)) return go;
      if (ab === 'darklord' && (v.fallen[v.me].length > 2 || v.deck[v.me] < 3)) return go;
      if (ab === 'glimpse' && v.deck[v.opp] > 1) return go;
      if (ab === 'transform' && D.cards.some(c => copyOf(v, c.id) > 2)) return go;
      if (ab === 'blast' && v.units.some(y => y.owner === v.opp && E.dist(y.at, u.at) === 1 && E.map.hexSet[pushTo(v, u.at, y)] && pushes(v, u.at, y) > 0)) return go;
    }          // (the Spy Shack would cost its own unit; the All-Seeing Eye and the Spy Network only tell what it would not remember)
    return null;
  }
  const unitThreat = (v, id) => { const u = v.units.find(x => x.id === id), fk = E.castleHex[flagCastle(v)]; return u ? u.n + (fk ? 3 - E.dist(u.at, fk) : 0) + (E.hexCastle[u.at] ? 1.5 : 0) + Math.min(0, 3 - Math.min(9, ...v.units.filter(y => y.owner === v.me).map(y => E.dist(y.at, u.at)))) : 0; };
  function answer(v, rng) {
    const q = v.prompt, say = c => ({ type: 'answer', choice: c }), many = q.max > 1, faces = q.options.filter(o => o.card), strong = o => worth(o.card, v.fac), step = q.ab + '.' + q.step, b = v.battle;
    if (q.kind === 'look') return say('ok');
    if (q.kind === 'hex') {
      if (step === 'guardian.escape') return say(best(q.hexes, k => { const own = at(v, v.me, k); return -danger(v, k) + (own.length ? 2 : 0) + (E.hexCastle[k] ? 1 : 0); }));
      const fk = E.castleHex[flagCastle(v)] || q.hexes[0]; return say(best(q.hexes, k => E.dist(k, fk) - (E.hexCastle[k] ? 2 : 0) - at(v, v.opp, k).length * 3));
    }
    if (step === 'darklord.pick') return say(q.options.map(o => o.id));
    if (step === 'glimpse.deck') return say((q.options.find(o => o.id === v.opp) || q.options[0]).id);
    if (step === 'glimpse.keep') return say(best(faces, o => (o.card.owner === v.opp ? -1 : 1) * strong(o)).id);
    if (step === 'transform.role') return say(best(q.options, o => copyOf(v, o.id)).id);
    if (step === 'blast.unit') { const c = v.units.filter(u => u.owner === v.me && u.cards.some(x => E.abOf(v, x) === 'blast')); return say(best(q.options, o => { const x = v.units.find(u => u.id === o.unit); return Math.max(...c.filter(u => E.dist(u.at, x.at) === 1).map(u => pushes(v, u.at, x)), -2); }).id); }
    if (step === 'rq.psychic') return say('no');          // (the second to play sees the first card: that is worth more)
    if (step === 'rq.protector') return say(worth(b.played.mine, v.fac) > worth({ type: 'warrior', owner: v.me }, v.fac) ? 'yes' : 'no');
    if (step === 'rq.memory') return say('fallen');          // (a deck is never shuffled again: a card gone is gone)
    if (step === 'rq.fury') { const h = theirs(v).pool; return say(b.oppReady && chance(h, b.oppReady, c => c.type === 'assassin') < .3 ? 'yes' : 'no'); }
    if (step === 'chaos.swap1' || step === 'chaos.swap2') return say(pick(q.options, rng).id);
    if (q.options.some(o => o.id === 'yes')) return say('yes');
    if (faces.length) { const mine = faces[0].card.owner === v.me, list = faces.slice().sort((x, y) => strong(y) - strong(x)); return say(many ? list.slice(0, q.max).map(o => o.id) : mine || step !== 'x' ? list[0].id : list[0].id); }
    if (q.options.some(o => o.unit)) return say(best(q.options, o => unitThreat(v, o.unit)).id);
    return say(pick(q.options, rng).id);
  }

  // ---------------- a battle ----------------
  // the chance that n cards out of these hold one like this
  const chance = (pool, n, like) => { const k = pool.filter(like).length; let p = 1; for (let i = 0; i < n && pool.length > i; i++) p *= Math.max(0, (pool.length - k - i) / (pool.length - i)); return 1 - p; };
  // how strong a card of mine is if it is played now, with this power or none
  function might(v, c, pow) {
    const b = v.battle, ab = E.abOf(v, c), last = b.lastType[v.me]; let n = E.powerOf(c, v.fac) + (b.mod[c.id] || 0);
    if (pow === 'hyper') n += 2; else if (ab === 'hyper' && b.hyperDebt[v.me]) n -= 2; if (pow === 'mega') n += 4;
    if (ab === 'friendly2' && last === 'ranger') n += 1; if (ab === 'friendly3' && last === 'warrior') n += 1.5; return n;
  }
  const survives = (v, c, p) => { const ab = E.abOf(v, c), b = v.battle; return (ab === 'troll' && !b.used[p].troll) || (ab === 'gandalf' && !c.flip) || (ab === 'frodo' && !v.frodo[p]); };
  // what it is worth to put this card against that one
  function against(v, c, pow, foe) {
    const out = E.duel(c, foe, v.fac, might(v, c, pow), E.powerOf(foe, v.fac) + (v.battle.mod[foe.id] || 0)), w = worth(c, v.fac), f = worth(foe, v.fac) * (survives(v, foe, v.opp) ? .25 : 1), mine = survives(v, c, v.me) ? .3 : 1;
    const spent = w * .12 + (pow ? .3 : 0); return (out === 'a' ? f : out === 'both' ? f - w * mine : -w * mine) - spent + (out === 'a' && E.abOf(v, c) === 'capture' && !v.battle.used[v.me].capture ? f * .6 : 0);
  }
  const usable = v => { const h = v.battle.mine.hand, free = h.filter(c => !c.stun); return free.length ? free : h; };
  // each card with each power it can be played with
  const plays = v => usable(v).flatMap(c => [undefined].concat((v.battle.flags || []).filter(f => f.card === c.id).map(f => f.ability)).map(pow => ({ c, pow })));
  function lead(v) {
    const b = v.battle, pool = theirs(v).pool, known = b.known || [], n = Math.max(0, b.oppReady - known.length), idol = b.idol.ok && !b.idol.spent, types = {}; pool.concat(known).forEach(c => { types[c.type] = c; });
    const list = plays(v).flatMap(({ c, pow }) => (idol ? [false, true] : [false]).map(safe => {
      const m = might(v, c, pow), w = worth(c, v.fac), beaten = [], equal = [];
      for (const t in types) { const o = E.duel(c, types[t], v.fac, m, E.powerOf(types[t], v.fac)); if (o === 'b') beaten.push(t); else if (o === 'both') equal.push(t); }
      const has = l => (known.some(x => l.includes(x.type)) ? 1 : chance(pool, n, x => l.includes(x.type))), lose = has(beaten), tie = (1 - lose) * has(equal), win = 1 - lose - tie, spared = safe || pow === 'rest' ? 0 : survives(v, c, v.me) ? .3 : 1;
      return { c, pow, safe, sc: win * 1.6 - lose * w * spared + tie * (w - w * spared) * .5 - (pow ? .15 : 0) - (safe ? .5 : 0) };
    }));
    return best(list, x => x.sc);
  }
  const RETREAT = 1;
  function fight(v, rng) {
    const b = v.battle, foe = b.played.theirs;
    if (b.stage === 'guess') { const pool = theirs(v).pool, n = {}; pool.forEach(c => { if (CT[c.type].ally) return; n[c.type] = (n[c.type] || 0) + 1; }); const most = Math.max(0, ...Object.values(n)), l = E.ROLES.filter(r => (n[r] || 0) === most); return { type: 'guess', role: pick(l, rng) }; }
    if (b.stage === 'swap') {
      if (b.swapKind === 'arya') { const ar = b.mine.hand.find(c => E.abOf(v, c) === 'arya'); return { type: 'swap', card: ar && (!foe || E.duel(b.played.mine, foe, v.fac, might(v, b.played.mine), E.powerOf(foe, v.fac) + (b.mod[foe.id] || 0)) !== 'a') ? ar.id : null }; }
      if (!foe) return { type: 'swap', card: null }; const c = best(b.mine.hand, x => against(v, x, null, foe)); return { type: 'swap', card: c && against(v, c, null, foe) > against(v, b.played.mine, null, foe) ? c.id : null };
    }
    if (b.stage === 'second' && foe) {
      const p = best(plays(v), x => against(v, x.c, x.pow, foe));
      if (RETREAT && b.retreat && b.retreat.length && against(v, p.c, p.pow, foe) < 0) return { type: 'retreat', to: best(b.retreat, k => -danger(v, k) + (E.hexCastle[k] ? 1 : 0)) };          // save its last card rather than lose it
      return { type: 'play', card: p.c.id, power: p.pow };
    }
    const l = lead(v); return { type: 'play', card: l.c.id, power: l.pow, idol: b.idol.ok ? (l.safe ? 'idol' : 'noidol') : undefined };
  }
  function starts(v) {
    const b = v.battle, n = b.mine.hand.length, home = E.hexCastle[b.hex] === flagCastle(v);
    for (const x of b.abil) {
      const go = { type: 'ability', ability: x.ability, card: x.card, unit: x.units ? x.units[0] : undefined }, u = x.units && x.units.map(id => v.units.find(y => y.id === id));
      if (x.ability === 'network') continue;
      if (x.ability === 'whisper' && b.oppReady < 2) continue;
      if (x.ability === 'guardian' && (n === 1 ? home : n < b.oppReady + 1 && home)) continue;
      if (x.ability === 'blindsided') { const s = u.find(y => y.n > 1 || y.at !== E.castleHex[flagCastle(v)]); if (!s) continue; go.unit = s.id; }
      return go;
    }
    return { type: 'ready' };
  }
  const loses = (v, n) => v.hand.slice().sort((a, b) => worth(a, v.fac) + (kept(v, a) ? 3 : 0) - worth(b, v.fac) - (kept(v, b) ? 3 : 0)).slice(0, n).map(c => c.id);

  // ---------------- one sensible move ----------------
  function sensible(v, rng) {
    if (v.prompt && !v.prompt.waiting) return answer(v, rng);
    if (v.step === 'flag') return { type: 'flag', castle: pick(startsOf(v.me), rng) };
    if (v.step === 'discard') return { type: 'discard', cards: loses(v, v.hand.length - D.rules.handMax) };
    if (v.step === 'play') return power(v) || deploy(v, rng) || movement(v, rng);
    if (v.battle.stage === 'result') return { type: 'continue' };
    if (v.battle.stage === 'start') return starts(v);
    return fight(v, rng);
  }

  // ---------------- sometimes the sensible move, else the first that comes to mind ----------------
  function careless(v, rng, sense) {
    const r = rng || Math.random, b = v.battle, a = sensible(v, r);
    if (v.prompt || r() < sense) return a;
    if (a.type === 'power') return deploy(v, r) || movement(v, r);          // (an ability forgotten)
    if (a.type === 'deploy') return { type: 'deploy', card: pick(v.hand, r).id, castle: pick(v.supply, r) };
    if (a.type === 'move') return r() < .25 - daring(v) ? { type: 'endMove' } : (pick(moves(v, r).filter(m => m.sc > -1).slice(0, 6), r) || { a }).a;
    if (a.type === 'play') return { type: 'play', card: pick(usable(v), r).id, idol: b.idol.ok ? 'noidol' : undefined };
    if (a.type === 'guess') return { type: 'guess', role: pick(E.ROLES, r) };
    return a;
  }

  // ---------------- the same moves, played out in its head first ----------------
  const shuffled = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const own = c => Object.assign({}, c);
  // a whole game that could be the real one: what is seen stands where it is, what is not is dealt at random
  function imagine(v, r) {
    const me = v.me, o = v.opp, b = v.battle, hid = hiddenCards(v), mine = shuffled(hid[me], r), deckMine = mine.splice(0, v.deck[me]), pool = shuffled(hid[o].concat(mine), r);
    const deal = (n, held) => { const out = [], has = {}; (held || []).forEach(c => { has[c.type] = true; }); for (let i = 0; i < n && pool.length; i++) { let k = pool.findIndex(c => !has[c.type]); if (k < 0) k = 0; const c = pool.splice(k, 1)[0]; has[c.type] = true; out.push(own(c)); } return out; };
    const s = { v: 2, map: v.map, fac: v.fac, rng: Math.floor(r() * 4294967296) | 0, first: v.first, cur: v.cur, step: v.step, flagQueue: [], castles: {}, decks: [[], []], fallen: v.fallen.map(l => l.map(own)), hands: [[], []], units: [], uid: 1000, reveals: [], revealN: 0, outcomes: [], undo: [], prompt: null, usedAt: {}, frodo: v.frodo.slice(), dragons: v.dragons.map(n => D.allies.slice(0, n).map(a => a.id)), winner: null, battle: null, pending: [], notice: '', turns: v.turns };
    const flags = shuffled(hunted(v).slice(), r);
    castles(v).forEach(id => { const c = v.castles[id]; s.castles[id] = { owner: c.owner, flagOf: c.mine && c.flag ? me : id === flags[0] ? o : null, revealed: c.revealed }; });
    if (b) {
      const known = (b.known || []).map(own), seen = known.concat(b.played.theirs ? [b.played.theirs] : []), side = [null, null], played = [null, null]; known.forEach(c => { const i = pool.findIndex(x => x.id === c.id); if (i >= 0) pool.splice(i, 1); });
      side[me] = { hand: b.mine.hand.map(own), aside: b.mine.aside.map(own) }; const hand = known.concat(deal(b.oppReady - known.length, seen)); side[o] = { hand, aside: deal(b.oppAside, seen.concat(hand)) };
      played[me] = b.played.mine ? own(b.played.mine) : null; played[o] = b.played.theirs ? own(b.played.theirs) : b.played.theirsHidden ? deal(1, hand)[0] || null : null;
      const idol = [null, null], spent = [false, false]; idol[me] = b.idol.mine; idol[o] = b.idol.theirs ? (r() < .5 ? 'idol' : 'noidol') : null; spent[me] = b.idol.spent; spent[o] = idol[o] === 'idol';
      s.battle = { hex: b.hex, att: b.att, def: b.def, stage: b.stage, first: b.first, played, result: null, rounds: b.rounds, side, mod: own(b.mod), hyperDebt: b.hyperDebt.slice(), lastType: b.lastType.slice(), known: [[], []], rq: [], swapQ: [], keep: [null, null], restPlayed: [false, false], fx: [[], []], back: [false, false], outwit: null, guessFrom: null, swapKind: null, swapOut: [], sizes: [1, 1], ready: b.ready.slice(), used: b.used.map(own), notes: [], idolPlayed: idol, idolSpent: spent, saved: [false, false], dies: [false, false], blind: false, swapBy: null, seq: 0 };
    }
    s.units = v.units.map(u => ({ id: u.id, owner: u.owner, at: u.at, acted: u.acted, shack: u.shack || undefined, cards: u.cards ? u.cards.map(own) : deal(u.n) })).filter(u => u.cards.length);
    if (b) s.pending = [...new Set(s.units.filter(u => u.owner === v.cur && s.units.some(x => x.at === u.at && x.owner !== v.cur)).map(u => u.at))];
    s.hands[me] = v.hand.map(own); s.decks[me] = deckMine.map(own); s.hands[o] = pool.splice(0, v.oppHand).map(own); s.decks[o] = pool.map(own);
    return s;
  }
  // what a side sees of an imagined game (as Engine.viewFor, without the copying)
  function glance(s, p) {
    const o = 1 - p, b = s.battle, cs = {}; for (const id in s.castles) { const c = s.castles[id]; cs[id] = { owner: c.owner, mine: c.flagOf === p, flag: c.revealed ? c.flagOf != null : c.flagOf === p, revealed: c.revealed }; }
    const v = { me: p, opp: o, dragons: s.dragons.map(l => l.length), frodo: s.frodo, prompt: s.prompt, fac: s.fac, step: s.step, cur: s.cur, first: s.first, turns: s.turns, map: s.map, hand: s.hands[p], oppHand: s.hands[o].length, deck: [s.decks[0].length, s.decks[1].length], fallen: s.fallen, castles: cs, units: s.units.map(u => ({ id: u.id, owner: u.owner, at: u.at, acted: u.acted, shack: u.shack, n: u.cards.length, cards: u.owner === p ? u.cards : null })), battle: null };
    if (s.step === 'play') { v.supply = E.supplied(s, p); v.powers = E.powersFor(s, p); }
    if (b) {
      const lead = b.first === p, down = b.blind || b.stage === 'guess', th = b.played[o];
      v.battle = { hex: b.hex, att: b.att, stage: b.stage, first: b.first, played: { mine: b.played[p], theirs: down && b.stage !== 'swap' ? null : th }, mod: b.mod, lastType: b.lastType, used: b.used, hyperDebt: b.hyperDebt, known: b.side[o].hand.filter(c => b.known[p].includes(c.id)), idol: { ok: E.idolOK(s, p), spent: b.idolSpent[p] }, retreat: E.retreatSpots(s, p), swapKind: b.swapKind, flags: b.stage === 'first' || b.stage === 'second' ? E.playFlags(s, p) : [], abil: b.stage === 'start' ? E.startAbilities(s, p) : [], mine: b.side[p], oppReady: b.side[o].hand.length, oppAside: b.side[o].aside.length, lead };
    }
    return v;
  }
  // how a side stands: its cards, its castles, the castles that may still hide each flag
  function standing(s, p) {
    if (s.step === 'over') return s.winner === p ? 1 : s.winner < 0 ? .3 : 0;
    let n = 0; const o = 1 - p, all = q => [].concat(...s.units.filter(u => u.owner === q).map(u => u.cards));
    for (const [q, sign] of [[p, 1], [o, -1]]) { n += sign * (sum(all(q), c => force(c, s.fac)) * .32 + sum(s.hands[q], c => force(c, s.fac)) * .3 + sum(s.decks[q], c => force(c, s.fac)) * .22); for (const id in s.castles) if (s.castles[id].owner === q) n += sign * .25; n -= sign * startsOf(q).filter(id => s.castles[id].revealed).length * .35; }
    return 1 / (1 + Math.exp(-n * .8)) * .9 + .05;
  }
  function playOut(s, a, p, r, turns) {
    const end = s.turns + turns; if (!E.think(s, a).ok) return -1;
    for (let k = 0; k < 400 && s.step !== 'over' && s.turns < end; k++) { const q = E.actor(s); if (q == null || !E.think(s, sensible(glance(s, q), r)).ok) break; }
    return standing(s, p);
  }
  // the best of these moves: each is played out on the same imagined games, and the worse half is dropped as it goes
  function ponder(v, list, rng, H) {
    const r = rng || Math.random; let field = list.map(a => ({ a, n: 0, sc: 0 }));
    for (let round = 0; round < H.rounds && field.length > 1; round++) {
      for (let i = 0; i < H.deals; i++) { const s = JSON.stringify(imagine(v, r)), seed = Math.floor(r() * 4294967296); for (const x of field) { let z = seed; x.sc += playOut(JSON.parse(s), x.a, v.me, () => { z = (z + 0x6D2B79F5) >>> 0; let t = Math.imul(z ^ (z >>> 15), z | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, H.turns); x.n++; } }
      field.sort((x, y) => y.sc / y.n - x.sc / x.n); field = field.slice(0, Math.ceil(field.length / 2));
    }
    return field[0].a;
  }
  function thoughtful(v, rng, d) {
    const first = sensible(v, rng), list = [first], add = a => { if (a && !list.some(x => JSON.stringify(x) === JSON.stringify(a))) list.push(a); };
    if (v.prompt || v.step === 'flag' || v.step === 'discard' || first.type === 'power' || (v.battle && (v.battle.stage !== 'first' && v.battle.stage !== 'second' || v.battle.blind))) return first;
    if (v.step === 'play') {
      const ms = moves(v, rng).filter(m => m.sc > -4).slice(0, first.type === 'deploy' ? 2 : 6);
      if (first.type === 'deploy') { v.supply.forEach(id => add({ type: 'deploy', card: first.card, castle: id })); const c = v.hand.filter(c => c.id !== first.card).slice(0, 2); c.forEach(x => add({ type: 'deploy', card: x.id, castle: first.castle })); }
      ms.forEach(m => add(m.a)); add({ type: 'endMove' });
    } else { plays(v).forEach(x => add({ type: 'play', card: x.c.id, power: x.pow, idol: v.battle.idol.ok ? 'noidol' : undefined })); (v.battle.retreat || []).slice(0, 1).forEach(k => add({ type: 'retreat', to: k })); }
    return list.length > 1 ? ponder(v, list, rng, d) : first;
  }

  // ---------------- who plays: the library's five levels (engine/modules/rivals.js) and the campaign ----------------
  const sideOf = (s, seat) => (s.mode === 'ai' && s.human !== undefined ? (seat ? 1 - s.human : s.human) : seat);
  const Rivals = TL.rivals.make({
    dials: D.dials, beginner: D.beginner,
    // no characters: the other side is its faction ("the factions are the characters")
    as: (v, seat) => { const f = v.g && Engine.FAC[v.g.fac[sideOf(v, seat)]]; return f && { name: f.name, what: f.universe }; },
    skills: [{ name: 'Focus', of: d => d.sense }, { name: 'Planning', of: d => (d.ahead ? .5 + d.ahead * .5 : d.sense * .4) }],
  });
  // the campaign's levels, from data.js and the factions that are offered: { id, name, level, map, you, they (left out: drawn), needs or any: what opens it }
  const campaign = (() => {
    const C = D.campaign, F = Engine.offered.filter(f => !f.basic).map(f => f.id), against = id => (D.sets.map(x => x.sides).find(x => x.includes(id)) || []).find(x => x !== id && F.includes(x)), last = C.steps[C.steps.length - 1];
    return [{ id: 'basics', name: 'The basics', level: C.basics.level, map: C.basics.map, you: C.basics.faction, they: C.basics.faction }].concat(
      F.flatMap(f => C.steps.map((level, i) => ({ id: f + '-' + level, name: Engine.FAC[f].name, level, you: f, they: against(f), needs: [i ? f + '-' + C.steps[i - 1] : 'basics'] }))),
      { id: 'finale', name: 'The last battle', level: C.finale.level, any: F.map(f => f + '-' + last) });
  })();
  // one move, played by these dials (the best player that never looks ahead, without any)
  function nextAction(v, rng, d = {}) {
    if (d.sense < 1) return careless(v, rng, d.sense);
    return d.ahead && (d.ahead >= 1 || (rng || Math.random)() < d.ahead) ? thoughtful(v, rng, d) : sensible(v, rng);
  }
  return { P, Rivals, campaign, sideOf, nextAction };
})();

;
/* ==== games/this-means-war/pieces.js ==== */
/* =====================================================================
   This Means WAR!: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data: a deck
   of the role cards for each side (Leader, General, Warrior… with the copies the rules give), each side's flag, castle
   markers and unit markers, from the engine's parts (TL.parts, SPEC 3.9). The faction you pick renames the cards on
   the screen; the physical deck carries the standard names. Nothing here changes play.
   pieces.csv is the card list in the required columns (id, deck, count, name, back) plus side, power and weakness.
   ===================================================================== */
const ThisMeansWarPieces = (() => {
  const D = GAME_DATA, R = D.rules, P = TL.parts;
  const roles = D.cards.filter(c => c.copies), sides = D.sides;
  const castles = Math.max(...D.maps.map(m => (m.castles || []).length || 0), 6);
  const cards = P.combine(
    ...sides.map(sd => P.make('card', { id: sd.id, name: sd.name + ' card', deck: sd.id, back: 'back-' + sd.id, look: 'rules', variants: roles.map(c => ({
      id: sd.id + '-' + c.id, name: c.name, count: c.copies, subtitle: c.mark + ' Power ' + c.power, text: c.weakness ? 'Loses to the **' + (D.cards.find(x => x.id === c.weakness) || { name: c.weakness }).name + '**' : '', fill: '#f4e6c3', band: sd.color, stats: { bl: String(c.power) },
    })) })),
    ...sides.map(sd => P.back('back-' + sd.id, { look: 'framed', title: sd.name, subtitle: D.title, fill: sd.color, accent: '#f2c14e', edge: '#1c120a', icon: 'shield' })),
  );
  const parts = P.combine(
    P.make('token', { id: 'flag', name: 'Flag', look: 'badge', size: [18, 20], variants: sides.map(sd => ({ id: 'flag-' + sd.id, name: sd.name + ' flag', label: sd.name, fill: sd.color })) }),
    P.make('token', { id: 'castle', name: 'Castle marker', look: 'cube', size: [12, 12], variants: sides.map(sd => ({ id: 'castle-' + sd.id, name: sd.name + ' castle marker', count: castles, fill: sd.color })) }),
    P.make('token', { id: 'unit', name: 'Unit marker', look: 'disc', size: [16, 16], variants: sides.map(sd => ({ id: 'unit-' + sd.id, name: sd.name + ' unit', count: R.unitMax * 2, fill: sd.color, icon: 'shield' })) }),
  );
  const components = cards.components.concat(parts.components), faces = Object.assign({}, cards.faces, parts.faces);
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'side', 'power', 'weakness']]
    .concat(...sides.map(sd => roles.map(c => [sd.id + '-' + c.id, sd.id, c.copies, c.name, 'back-' + sd.id, sd.id, c.power, c.weakness || '']))));
  const layout = {
    table: [900, 700],
    zones: {
      board: { kind: 'area', at: [0, 0], label: 'The board' },
      deck: { kind: 'pile', owner: 'seat', at: [-150, 50], label: 'Deck' },
      hand: { kind: 'hand', owner: 'seat', at: [0, 30], label: 'Hand' },
      fallen: { kind: 'pile', owner: 'seat', at: [150, 50], face: 'up', label: 'Fallen' },
    },
    setup: sides.map(sd => ({ deck: sd.id, zone: 'deck', faceDown: true })),
  };
  return { csv, components, faces, layout };
})();

;
/* ==== games/this-means-war/theme.js ==== */
/* This Means WAR!: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const ThisMeansWarTheme = String.raw`
.t-root { --gold:#f2c14e; --text:#f6ead2; --dim:#c9b690; color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; background: radial-gradient(ellipse 90% 70% at 50% 40%, #24483a 0%, #14281f 60%, #0a1510 100%); }
/* what the old page's own tags did by themselves */
.t-title { font-size: 24px; font-weight: 700; } .n, .cab .n { font-weight: 700; } .small { font-size: 13.33px; } .t-card { text-shadow: none; } .t-title.plain { color: inherit; }
.pair { display: flex; gap: 10px; width: 300px; } .big.half { flex: 1; min-width: 0; width: auto; padding: 14px 8px; }
.t-way, .t-spot, .t-on { pointer-events: none; } .herosvg svg { width: 100%; height: auto; }
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding: calc(env(safe-area-inset-top) + 8px) 12px calc(env(safe-area-inset-bottom) + 10px); }
/* ---- main menu: two kingdoms facing each other across a hex map ---- */
.home, .cover, .front { justify-content: center; gap: 22px; background:
  url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='104' height='180'><g fill='none' stroke='%23ffffff' stroke-opacity='.07' stroke-width='2'><path d='M52 2 100 30V86L52 114 4 86V30Z'/><path d='M52 114V150M4 86 -44 114M100 86 148 114'/></g></svg>"),
  linear-gradient(172deg, #a8271c 0%, #5e1712 36%, #141b33 56%, #1f4d9e 100%); }
.hero { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.herosvg { width: min(86vw, 420px); height: auto; filter: drop-shadow(0 6px 10px rgba(0,0,0,.6)); }
.kicker { font-size: 26px; font-weight: 900; letter-spacing: 10px; color: var(--gold); text-shadow: 0 3px 0 #000; margin-top: 6px; padding-left: 10px; }
.h1 { margin: -6px 0 0; font-size: 104px; line-height: .95; font-weight: 1000; font-style: italic; color: #fff3c9; letter-spacing: 3px; -webkit-text-stroke: 3px #3b0d08; paint-order: stroke fill; text-shadow: 0 6px 0 #7a1d12, 0 14px 22px rgba(0,0,0,.6); text-align: center; }
.cover .h1 { font-size: 64px; }
.tag { margin: 6px 0 0; color: #f1dcc0; text-align: center; font-size: 19px; max-width: 460px; text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.choices { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.big { min-width: 300px; max-width: 92%; padding: 14px 28px; min-height: 58px; border-radius: 16px; background: linear-gradient(#7a4e28, #4d2f16); border: 3px solid #e0b052; font-size: 21px; font-weight: 800; color: #fbefd0; box-shadow: 0 5px 0 #20110a, inset 0 2px 0 rgba(255,255,255,.2); }
.big:active { transform: translateY(2px); box-shadow: 0 3px 0 #20110a; }
.big b { display: block; } .big small { display: block; font-weight: 600; font-size: 14px; color: #e9d2a6; margin-top: 2px; }
.big.gold { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; border-color: #fff1bd; }
.big.go { background: linear-gradient(#e2503a, #a82114); border-color: #ffb09c; font-size: 24px; min-height: 64px; } .big.dull { opacity: .35; }
.big.gold small { color: #5f3d10; }
.big.ghost { background: rgba(0,0,0,.28); box-shadow: none; }

.libback { background: rgba(20,12,6,.8); border-color: var(--gold); color: var(--text); }
/* ---- the table ---- */
.topbar { width: 100%; min-height: 46px; display: flex; align-items: center; justify-content: flex-end; position: relative; flex: none; }
.chip { min-width: 46px; height: 46px; padding: 0 16px; border-radius: 23px; background: linear-gradient(#7a4e28, #4d2f16); border: 2px solid #e0b052; font-size: 17px; font-weight: 800; box-shadow: 0 3px 0 #20110a; }
.main { flex: 1; min-height: 0; width: 100%; display: flex; flex-direction: column; gap: 6px; }
.boardwrap { flex: 1 1 0; min-height: 0; display: flex; align-items: center; justify-content: center; }
.board { width: 100%; height: 100%; filter: drop-shadow(0 10px 14px rgba(0,0,0,.6)); }
.side { flex: none; display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
@media (orientation: landscape) and (min-width: 700px) {
  .main { flex-direction: row; gap: 14px; }
  .side { width: 340px; justify-content: center; }
}
.phases { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.phases .who { padding: 4px 12px; border-radius: 99px; font-weight: 900; font-size: 15px; text-shadow: 0 1px 0 rgba(0,0,0,.5); border: 2px solid rgba(255,255,255,.55); }
.ph { padding: 4px 12px; border-radius: 99px; font-weight: 800; font-size: 15px; background: rgba(0,0,0,.35); color: var(--dim); border: 2px solid transparent; }
.ph.on { background: #f2c14e; color: #3b230a; border-color: #fff1bd; }
.status { font-size: 19px; font-weight: 800; text-align: center; min-height: 26px; max-width: 520px; text-shadow: 0 2px 0 rgba(0,0,0,.6); }

.board .hex { stroke: #4f6a2c; stroke-width: .05; } .cas > .hex { stroke: #2a1a0e; stroke-width: .12; }
.reach > .hex { fill: #fff0a0; stroke: #ffc928; stroke-width: .18; animation: glow 1.1s ease-in-out infinite alternate; } .dep > .hex { stroke: #ffd24a; stroke-width: .22; animation: glow 1.1s ease-in-out infinite alternate; }
@keyframes glow { to { stroke-opacity: .35; } }

.t-counter { cursor: pointer; } .t-counter .body { stroke: #fff; stroke-width: .08; filter: drop-shadow(0 .06px .05px rgba(0,0,0,.7)); } .t-counter.selu .body { stroke: var(--gold); stroke-width: .18; } .t-counter.done { opacity: .6; }
.t-counter.movable .body { stroke: #ffe36e; stroke-width: .14; animation: ring 1s ease-in-out infinite alternate; }
@keyframes ring { to { stroke-width: .03; } }
.mark { font-size: .55px; fill: #fff; text-anchor: middle; dominant-baseline: central; pointer-events: none; } .badge { fill: #111; stroke: #fff; stroke-width: .04; }
.num { font-size: .32px; fill: #fff; font-weight: 800; text-anchor: middle; dominant-baseline: central; pointer-events: none; }
.hand { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; min-height: 40px; align-items: center; }
.hint { color: var(--dim); } .deckline { font-size: 12px; color: var(--dim); }
.t-card.sel { transform: translateY(-10px); outline: 4px solid var(--gold); } .t-card.back { background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 6px, #3a2414 6px, #3a2414 12px); } .t-card.empty { background: transparent; border-style: dashed; box-shadow: none; }
.battle { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 30%, #3a2616, #140d08 80%); display: flex; flex-direction: column; align-items: center; gap: 10px; padding: calc(env(safe-area-inset-top) + 16px) 16px 16px; z-index: 10; overflow: hidden; }
.battle .t-title { margin: 6px 0 0; color: var(--gold); }
.slots { display: flex; gap: 28px; } .slot { display: flex; flex-direction: column; align-items: center; gap: 6px; } .slot .t-card { --w: min(46vw, 190px); }
.msg { min-height: 44px; margin: 0; text-align: center; font-size: 18px; font-weight: 700; max-width: 520px; } .foe { font-weight: 800; }
.t-shade, .sheet { position: absolute; inset: 0; background: rgba(0,0,0,.72); display: grid; place-items: center; z-index: 30; padding: 16px; justify-content: normal; }
.t-sheet, .sheetin { background: linear-gradient(#35230f, #22160b); border: 3px solid #e0b052; border-radius: 22px; padding: 22px; max-width: 560px; max-height: 88%; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: left; }
.t-sheet:has(> .t-howto) { align-items: stretch; max-height: 94%; } .t-shade:has(.t-howto) { padding: 8px; } .t-sheet:has(> .t-howto) .big { align-self: center; }
.t-sheet .t-title, .sheetin .t-title { margin: 0; text-align: center; color: var(--gold); } .t-sheet .p, .sheetin .p { margin: 0; font-size: 16px; line-height: 1.4; }
/* ---- turning over a castle: is the flag here? ---- */
.reveal { position: absolute; inset: 0; z-index: 50; background: rgba(8,5,3,.88); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; padding: 20px; }
.revtxt.top { font-size: 22px; font-weight: 800; text-align: center; max-width: 480px; }
.revtxt.bot { text-align: center; opacity: 0; animation: fadein .5s 2.1s forwards; } .revtxt .res { font-size: 34px; font-weight: 900; color: var(--gold); } .revtxt .small { display: inline; color: var(--dim); font-size: 15px; }
.flipper { position: relative; width: 230px; height: 290px; animation: shake .5s .5s 2; }
.face { position: relative; height: 100%; box-sizing: border-box; border-radius: 22px; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 6px solid #e0b052; box-shadow: 0 14px 30px rgba(0,0,0,.7); }
.face.shut { background: linear-gradient(#cdbf99, #8d8061); } .face.shut .t-art { width: 80%; } .face.shut .q { position: absolute; bottom: 14px; font-size: 56px; font-weight: 900; color: #2f2418; opacity: .8; }
.face.found { background: radial-gradient(circle at 50% 40%, #fff6cf, #e9c35c); color: #3b230a; gap: 6px; } .no .face.found { background: linear-gradient(#cfd3d8, #8f969e); } .face.found .n { font-size: 32px; } .flagbig { font-size: 110px; line-height: 1; }
.yes .face.found { box-shadow: 0 0 40px 10px rgba(255,214,90,.85); }
@keyframes shake { 25% { transform: rotate(-4deg); } 75% { transform: rotate(4deg); } } @keyframes fadein { to { opacity: 1; } }

.pick { background: radial-gradient(ellipse at 50% 0, #3a2616, #140d08 80%); justify-content: flex-start; }
.pick .topbar { margin-bottom: 0; }
.picktitle { margin: 0 0 6px; font-size: 30px; text-shadow: 0 2px 0 #000; text-align: center; }
.pickscroll { flex: 1; min-height: 0; width: 100%; max-width: 820px; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 0 4px 24px; }
.pickscroll > .tag { text-align: center; max-width: none; margin: 10px 0 14px; }
.pickscroll .h3 { margin: 18px 0 8px; font-size: 17px; color: var(--gold); text-align: center; }
.levels { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 16px; } .pickscroll .levels .h3 { margin: 0; } @media (min-width: 700px) { .pick.levelled .picktitle { margin-top: -42px; } .levels + .h3 { margin-top: 10px; } } .levels .t-choice { display: flex; gap: 12px; } .levels .chip { min-width: 110px; } .levels .chip.on { background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; border-color: #fff1bd; }
.fset { margin-bottom: 10px; } .fsetname { font-weight: 800; color: var(--dim); font-size: 14px; margin: 0 0 4px 6px; }
.fpair { display: flex; align-items: stretch; gap: 8px; } .fpair .ftile { flex: 1; } .vs { align-self: center; font-weight: 900; color: var(--dim); }
.fgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; }
.ftile { text-align: left; padding: 12px 14px; min-height: 84px; border-radius: 14px; background: linear-gradient(#3a2814, #26180b); border: 3px solid var(--fc); box-shadow: 0 4px 0 #000; display: flex; flex-direction: column; gap: 2px; }
.ftile .n { font-size: 19px; } .ftile .small { color: var(--dim); font-size: 13px; } .ftile .who { font-size: 12px; color: #d8c49a; }
.ftile:active { transform: translateY(2px); }
.fnote { text-align: center; color: var(--dim); font-size: 13px; }
/* ---- the campaign, the level of a custom game, and who you are playing against ---- */
.front { gap: 12px; } .t-head > .t-where { color: #fff3c9; text-shadow: 0 2px 0 #000; } .tagline { font-size: 19px; font-weight: 700; color: #f1dcc0; text-align: center; text-shadow: 0 2px 0 rgba(0,0,0,.6); }
.t-level { border-radius: 14px; font-size: 19px; color: #fbefd0; background: linear-gradient(#3a2814, #26180b); border: 3px solid #8a6a35; box-shadow: 0 4px 0 #120a04; min-height: 54px; padding: 8px 14px; display: flex; align-items: center; gap: 8px; text-align: left; } .t-level > .t-level-text { flex: 1; min-width: 0; align-items: flex-start; } .t-level > .t-level-state { flex: none; font-size: 22px; } .t-level.next { border-color: #ffe08a; background: linear-gradient(#7a4e28, #4d2f16); } .t-level.locked { box-shadow: none; }
.t-level.wideone { width: 100%; }
.cgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; width: 100%; } .cfac { display: flex; flex-direction: column; gap: 10px; padding: 12px; border-radius: 18px; background: rgba(20,12,6,.82); border: 3px solid var(--fc); box-shadow: 0 4px 0 #0007; min-width: 0; }
.chead { align-items: center; gap: 10px; min-width: 0; } .chead > .t-col { flex: 1; min-width: 0; align-items: flex-start; } .chead .n { font-size: 20px; font-weight: 800; line-height: 1.1; } .chead .small { color: #e3cfa9; font-size: 13.5px; line-height: 1.2; } .crest, .crest svg { width: 44px; height: 46px; flex: none; }
.csteps { gap: 8px; } .csteps > .t-level { flex: 1 1 0; min-width: 0; } .csteps .t-level-name { font-size: 18px; }
@media (max-width: 480px) { .cgrid { grid-template-columns: minmax(0, 1fr); gap: 8px; } .cfac { padding: 8px 10px; gap: 7px; border-radius: 14px; } .crest, .crest svg { width: 34px; height: 36px; } .chead .n { font-size: 18px; } .t-level { min-height: 46px; padding: 4px 12px; } .front { gap: 8px; } .tagline { font-size: 16px; } }
.rivals { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; } .rival { padding: 8px 2px; min-height: 48px; min-width: 0; border-radius: 12px; background: rgba(0,0,0,.28); border: 3px solid transparent; font-size: 17px; font-weight: 800; } .rival.on { border-color: #ffe08a; background: linear-gradient(#7a4e28, #4d2f16); } @media (max-width: 480px) { .rivals { gap: 4px; } .rival { font-size: 14px; } }
.pickscroll > .big { display: block; margin: 4px auto 14px; }
.foebox { align-items: center; gap: 8px; margin-right: auto; min-width: 0; --face: 46px; } .foebox .t-who { min-height: 46px; } .foebox .n { font-size: 16px; line-height: 1.15; } .foebox .small { font-size: 12.5px; color: var(--dim); }
.cutx.safe { stroke: #1d4a2c; } .t-rival .t-tag { background: rgba(0,0,0,.35); }
/* ---- a card ---- */
.hand { container-type: inline-size; width: 100%; --cw: 148px; }
.t-card { --w: var(--cw, 148px); width: var(--w); aspect-ratio: 5 / 7; flex: none; border-radius: 10px; background: linear-gradient(#fbf1d8, #e8d4a6); color: #2b1d12; border: 4px solid var(--cc, #7c5a38); display: flex; flex-direction: column; align-items: stretch; padding: calc(var(--w) * 0.035) calc(var(--w) * 0.04) calc(var(--w) * 0.04); box-shadow: 0 3px 0 #000; text-align: center; overflow: hidden; }
.hand .t-card { --w: clamp(92px, calc(100cqw / var(--n, 4) - 8px), 150px); }
.t-card.small { --w: 104px; }
.ctop { display: flex; align-items: flex-start; justify-content: space-between; gap: calc(var(--w) * 0.01); }
.cside { flex: 0 0 calc(var(--w) * 0.29); min-height: calc(var(--w) * 0.17); border-radius: calc(var(--w) * 0.018); background: rgba(255,255,255,.35); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.cside .small { font-size: calc(var(--w) * 0.046); font-weight: 800; letter-spacing: .04em; text-transform: uppercase; opacity: .7; line-height: 1.1; } .cside .n { font-size: calc(var(--w) * 0.058); line-height: 1.1; }
.cside.weak { border-color: #9a2a1a; color: #7a1d12; } .cside.strong { border-color: #1d6a34; color: #14502a; }
.cpow { flex: 1 1 0; min-width: 0; display: flex; justify-content: center; align-items: center; white-space: nowrap; font-size: calc(var(--w) * 0.25); font-weight: 900; line-height: 1; padding-top: calc(var(--w) * 0.01); position: relative; } .cpow.half { font-size: calc(var(--w) * 0.165); letter-spacing: -.03em; } 
.cname { font-size: calc(var(--w) * 0.105); font-weight: 900; line-height: 1.05; margin-top: calc(var(--w) * 0.02); } .cname.x1 { font-size: calc(var(--w) * 0.086); } .cname.x2 { font-size: calc(var(--w) * 0.072); }
.crole { font-size: calc(var(--w) * 0.056); font-weight: 800; color: #6b5a3a; text-transform: uppercase; letter-spacing: .06em; }
.cab { flex: 1; min-height: 0; margin-top: calc(var(--w) * 0.024); padding-top: calc(var(--w) * 0.02); font-size: calc(var(--w) * 0.074); line-height: 1.17; font-weight: 600; display: flex; flex-direction: column; justify-content: flex-start; gap: calc(var(--w) * 0.01); text-align: left; }
.cab .n { font-weight: 900; } .cab.a1 { font-size: calc(var(--w) * 0.064); } .cab.a2 { font-size: calc(var(--w) * 0.054); line-height: 1.12; }
.t-card.sel { transform: translateY(-10px); outline: 4px solid var(--gold); } .t-card.back { background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 6px, #3a2414 6px, #3a2414 12px); } .t-card.empty { background: transparent; border-style: dashed; box-shadow: none; }

@media (max-height: 560px) { .status { font-size: 15px; } .herosvg, .kicker { display: none; } .h1 { font-size: 64px; margin: 0; } .home { gap: 10px; } .big { min-height: 48px; padding: 8px 24px; } }

/* ---- abilities, faction cards, clashes and results ---- */
.fwrap { display: flex; flex-direction: column; gap: 6px; } .fview { min-height: 44px; border-radius: 10px; border: 2px solid #e0b052; background: rgba(0,0,0,.3); color: #f3dfae; font-weight: 800; font-size: 14px; padding: 0 10px; }
.t-shade.wide { overflow: auto; } .t-sheet.wide, .sheetin.wide { width: min(1040px, 100%); max-width: 1040px; max-height: 94%; }
.refgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(46%, 196px), 1fr)); gap: 12px; width: 100%; justify-items: center; } .refcard { display: flex; flex-direction: column; align-items: center; gap: 4px; } .refcard .small { color: var(--dim); font-size: 13px; }
.refgrid .t-card { --w: min(44vw, 190px); }
.urow { width: 100%; text-align: left; border-bottom: 1px solid rgba(255,255,255,.14); padding: 8px 0; font-size: 17px; } .hand.mini { justify-content: flex-start; min-height: 0; margin-top: 6px; } .hand.mini .t-card { --w: 82px; }
.unitinfo { width: 100%; text-align: center; } .unitinfo > .small { color: var(--dim); font-weight: 700; }
.tools { display: flex; gap: 8px; justify-content: center; }
.big.armed { background: linear-gradient(#ffd45e, #e0a21b); color: #3b230a; border-color: #fff1bd; font-size: 18px; }
.clashring { fill: rgba(255,200,60,.18); stroke: #ffd45e; stroke-width: .12; animation: clashp 1s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; } .clashx { text-anchor: middle; font-size: 1.1px; fill: #fff; stroke: #3b0d05; stroke-width: .05; } .clashn { text-anchor: middle; font-size: .42px; font-weight: 900; fill: #fff; }
@keyframes clashp { to { stroke-width: .24; fill: rgba(255,200,60,.4); } }
.t-card.hasab { outline: 4px solid #ffd45e; outline-offset: 1px; box-shadow: 0 0 16px 3px rgba(255,212,94,.6); }
.abilpanel { display: flex; flex-direction: column; gap: 10px; width: min(96%, 720px); } .abrow { display: flex; gap: 12px; align-items: center; background: rgba(0,0,0,.35); border: 2px solid #e0b052; border-radius: 16px; padding: 10px; text-align: left; } .abrow .t-card { --w: 96px; flex: none; } .abtxt { display: flex; flex-direction: column; gap: 6px; flex: 1; } .abtxt .n { font-size: 20px; color: var(--gold); } .abtxt .p { margin: 0; font-size: 15px; line-height: 1.35; } .abtxt .big { min-width: 0; min-height: 48px; font-size: 17px; padding: 8px 14px; }
.guessgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; width: min(96%, 720px); } .guess { min-width: 0; min-height: 56px; padding: 6px 8px; font-size: 16px; } .guess small { font-size: 12px; }
.idols { display: flex; flex-direction: column; align-items: center; gap: 6px; } .idols .small { color: var(--dim); } .idolrow { display: flex; gap: 12px; } .idolcard { width: 128px; min-height: 96px; border-radius: 12px; border: 4px solid #8a6a3a; background: linear-gradient(#5a7a3a, #2e4a1e); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; box-shadow: 0 4px 0 #000; } .idolcard:nth-child(2) { background: linear-gradient(#6b6b6b, #3a3a3a); } .idolcard .n { font-size: 22px; } .idolcard .small { color: #e8e0c0; font-size: 12px; } .idolcard.sel { outline: 5px solid var(--gold); transform: translateY(-6px); } .idolcard:disabled { opacity: .35; }
.idolchip { font-weight: 900; font-size: 13px; background: #223; border: 2px solid #8a8; border-radius: 99px; padding: 2px 10px; color: #cfe; } .idolchip.good { border-color: var(--gold); color: var(--gold); }
.bnotes { font-size: 14px; color: var(--dim); text-align: center; max-width: 620px; } .hint { margin: 0; color: var(--dim); }
.slotcard { position: relative; } .slot.win .slotcard .t-card { animation: winpop .7s .55s both; } .slot.saved .slotcard .t-card { animation: winpop .7s .55s both; } .slot.lose .slotcard .t-card { animation: losefall .8s .55s both; }
@keyframes winpop { 0% { transform: none; } 50% { transform: scale(1.14) translateY(-12px); box-shadow: 0 0 30px 10px rgba(255,212,94,.85); } 100% { transform: scale(1.03); box-shadow: 0 0 22px 6px rgba(255,212,94,.6); } }
@keyframes losefall { 0% { transform: none; } 25% { transform: translateX(-8px) rotate(-3deg); } 50% { transform: translateX(8px) rotate(3deg); } 100% { transform: scale(.88) rotate(-4deg); filter: grayscale(1) brightness(.6); opacity: .7; } }
.stamp { position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%) rotate(-12deg) scale(1); font-weight: 1000; font-size: 22px; letter-spacing: 2px; padding: 2px 12px; border: 4px solid; border-radius: 8px; background: rgba(0,0,0,.55); animation: stampin .4s 1.15s cubic-bezier(.2,1.6,.4,1) both; pointer-events: none; } .stamp.lose { color: #ff5a4a; border-color: #ff5a4a; } .stamp.win { color: #ffd45e; border-color: #ffd45e; } .stamp.saved { color: #8be28b; border-color: #8be28b; }
@keyframes stampin { from { transform: translate(-50%, -50%) rotate(-12deg) scale(2.6); opacity: 0; } }
.msg.verdict { font-size: 24px; color: #ffe9b0; text-shadow: 0 2px 0 #000; animation: verdictin .5s 1s both; } @keyframes verdictin { from { opacity: 0; transform: translateY(10px) scale(.96); } }
.outcome { position: absolute; inset: 0; z-index: 60; background: rgba(8,5,3,.9); display: grid; place-items: center; padding: 20px; animation: ocfade .3s both; } @keyframes ocfade { from { opacity: 0; } }
.oc { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; animation: ocpop .6s cubic-bezier(.2,1.4,.4,1) both; } @keyframes ocpop { from { transform: scale(.6); opacity: 0; } }
.ocswords { font-size: 96px; line-height: 1; filter: drop-shadow(0 0 24px var(--oc)); } .ocwho { font-size: 56px; font-weight: 1000; color: var(--oc); text-shadow: 0 4px 0 #000, 0 0 30px var(--oc); } .ocsub { font-size: 22px; font-weight: 700; color: #f1e3c4; }
@media (prefers-reduced-motion: reduce) { .slot .t-card, .stamp, .msg.verdict, .oc, .clashring { animation: none !important; } }
/* the battle: everything on one screen, no scrolling (Patrick, December 27, 2026). The hand takes what is left (its fit); a small screen has all of it smaller (whole) */
.battle { gap: 8px; padding: calc(env(safe-area-inset-top) + 12px) 16px calc(env(safe-area-inset-bottom) + 12px); justify-content: flex-start; } .battle > * { flex: none; }
.bhead { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 2px 20px; } .battle .t-title { margin: 0; }
.bmid { display: flex; align-items: center; justify-content: center; gap: 28px; width: 100%; } .btalk { align-items: center; justify-content: center; gap: 10px; flex: 0 1 520px; min-width: 0; } .bmid.start .btalk, .bmid.guess .btalk { flex-basis: 760px; }
.slot .t-card { --w: min(200px, 21vh) !important; } .btalk .big { margin: 0; }
.bhand { flex: 1 1 0 !important; min-height: 170px; width: 100%; display: flex; flex-wrap: wrap; align-items: center; align-content: center; justify-content: center; gap: 8px; } .bhand .t-card { --w: inherit; }
.bpiles { display: flex; justify-content: center; gap: 28px; max-width: 100%; } .bpile { align-items: center; gap: 4px; } .bpile > .small { font-weight: 700; font-size: 14px; color: var(--dim); } .brow { display: flex; gap: 6px; } .brow .t-card { --w: 76px; } .waits .t-card { filter: saturate(.45) brightness(.8); }
@media (orientation: portrait) { .bmid { flex-direction: column; gap: 10px; } .btalk, .bmid.start .btalk, .bmid.guess .btalk { flex: none; width: 100%; } .slot .t-card { --w: min(40vw, 17vh, 210px) !important; } }
@media (orientation: landscape) and (min-width: 1000px) { .main > .side { flex: 0 0 412px !important; width: 412px; max-width: none; } }
/* dragging */
.hand .t-card, .bhand .t-card { touch-action: none; } .t-lift { opacity: .35; } .t-before { translate: 10px 0; } .t-after { translate: -10px 0; } .t-over > .hex { fill: #fff; stroke: #fff; } .slot.t-open .slotcard .t-card { outline: 4px solid var(--gold); } .slot.t-over .slotcard { transform: scale(1.06); }
.dragcard { position: relative; } .dragcard .t-card { --w: 130px; box-shadow: 0 16px 30px rgba(0,0,0,.6); } .dragcard .many, .dragunit .many { position: absolute; right: -12px; top: -12px; min-width: 38px; height: 38px; padding: 0 8px; border-radius: 19px; display: grid; place-items: center; background: #111; border: 3px solid #fff; color: #fff; font-weight: 900; font-size: 20px; }
.dragunit { position: relative; width: 74px; height: 74px; border-radius: 50%; background: var(--c); border: 5px solid var(--gold); display: grid; place-items: center; font-size: 38px; box-shadow: 0 14px 24px rgba(0,0,0,.6); }
.why { text-align: center; color: #f1e3c4; }
.whyline { font-size: 18px; font-weight: 700; color: #ffe9b0; text-align: center; animation: verdictin .5s 1.2s both; } @media (prefers-reduced-motion: reduce) { .whyline { animation: none; } }
.did { background: #fbf1d8; border-radius: 12px; padding: 4px 14px; font-size: 16px; line-height: 1.3; text-align: center; max-width: min(96%, 560px); } .did .t-text { color: #2b1d12; }

/* ---- v3: boards, tunnels, supply, retreat, fallen piles ---- */

.tunl { stroke: rgba(255,255,255,.35); stroke-width: .09; stroke-dasharray: .2 .2; } .tunl.mine { stroke: #ffd45e; stroke-width: .14; stroke-opacity: .95; }
.tun > .hex { stroke: #ffd45e; stroke-width: .16; stroke-dasharray: .25 .15; } .cut > .hex { opacity: .55; filter: grayscale(.6); } .cutx { text-anchor: middle; font-size: .3px; font-weight: 900; fill: #fff; stroke: #4a1008; stroke-width: .06; paint-order: stroke; }
.playrow { display: flex; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; } .big.retreat { background: linear-gradient(#6b6b6b, #3a3a3a); border-color: #cfcfcf; }
.deckline { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; justify-content: center; font-size: 14px; color: var(--dim); } .fallenbtn { min-height: 44px; padding: 0 14px; border-radius: 12px; border: 3px solid; background: rgba(0,0,0,.35); color: #f3dfae; font-weight: 800; font-size: 15px; }
.hand.mini.larger { justify-content: center; } .hand.mini.larger .t-card { --w: 124px; }
.tools .chip { min-height: 48px; }

/* ---- v4: see it happen ---- */
.oppstrip { display: flex; gap: 5px; justify-content: center; align-items: center; min-height: 54px; flex: none; } .obk { width: 30px; height: 44px; border-radius: 5px; border: 3px solid var(--fc); background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 5px, #3a2414 5px, #3a2414 10px); box-shadow: 0 2px 0 #000; }
.flycard { position: fixed; width: 36px; height: 52px; border-radius: 6px; border: 3px solid var(--fc); background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 5px, #3a2414 5px, #3a2414 10px); z-index: 40; pointer-events: none; box-shadow: 0 6px 12px rgba(0,0,0,.6); }
.t-counter { transform-box: fill-box; transform-origin: center; } 
.ocbattle { display: flex; align-items: center; gap: 0; height: 190px; } .shield { width: 130px; height: 150px; display: grid; place-items: center; position: relative; background: var(--c); clip-path: polygon(50% 100%, 0 70%, 0 8%, 100% 8%, 100% 70%); box-shadow: inset 0 0 0 8px rgba(255,255,255,.35); } .shield .n { font-size: 54px; color: #fff; text-shadow: 0 3px 0 #000; } .shield .run { position: absolute; bottom: 4px; font-size: 40px; }
.shield.l { animation: runl .8s cubic-bezier(.3,.7,.3,1) both; } .shield.r { animation: runr .8s cubic-bezier(.3,.7,.3,1) both; } @keyframes runl { from { transform: translateX(-160px); } } @keyframes runr { from { transform: translateX(160px); } }
.shield.lose { animation: runl .8s cubic-bezier(.3,.7,.3,1) both, fall 1s .85s ease-in both; } .shield.r.lose { animation: runr .8s cubic-bezier(.3,.7,.3,1) both, fall 1s .85s ease-in both; } @keyframes fall { 0% { transform: none; } 30% { transform: rotate(-8deg); } 100% { transform: translateY(60px) rotate(25deg) scale(.7); opacity: .25; filter: grayscale(1); } }
.shield.win { animation: runl .8s cubic-bezier(.3,.7,.3,1) both, grow 1s .85s ease-out both; } .shield.r.win { animation: runr .8s cubic-bezier(.3,.7,.3,1) both, grow 1s .85s ease-out both; } @keyframes grow { to { transform: scale(1.25); filter: drop-shadow(0 0 22px var(--c)); } }
.ocx { font-size: 80px; margin: 0 -26px; z-index: 2; animation: clashx .8s .5s both; } @keyframes clashx { 0% { transform: scale(0); } 60% { transform: scale(1.6) rotate(12deg); } 100% { transform: scale(1); } }
.ocwho { font-size: 84px; animation: crown 1s 1.1s both; } @keyframes crown { from { transform: translateY(-40px) scale(.2); opacity: 0; } }
.ocrest { display: flex; gap: 6px; align-items: center; min-height: 66px; } .mb { width: 30px; height: 44px; border-radius: 5px; border: 3px solid var(--c); background: repeating-linear-gradient(45deg, #5a3a22, #5a3a22 5px, #3a2414 5px, #3a2414 10px); animation: popin .4s 1.5s both; } .ocastle { font-size: 52px; margin-left: 14px; filter: drop-shadow(0 0 10px var(--c)); animation: popin .5s 1.7s both; } .ocastle .em { display: inline; color: var(--c); font-weight: 900; } @keyframes popin { from { transform: scale(0); } }
@media (prefers-reduced-motion: reduce) { .shield, .ocx, .ocwho, .mb, .ocastle { animation: none !important; } }

/* ---- v5: abilities ---- */
.pt { text-transform: capitalize; } .popts { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; width: 100%; } .popt { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px; min-height: 64px; border-radius: 14px; border: 3px solid #e0b052; background: linear-gradient(#7a4e28, #4d2f16); color: #fbefd0; font-weight: 800; font-size: 18px; } .popt.sel { outline: 4px solid var(--gold); background: linear-gradient(#ffe08a, #e0a82e); color: #3b230a; } .popt .t-card { --w: 84px; }
.chip.pw { background: linear-gradient(#b48cf0, #6d45c0); border-color: #e6d4ff; min-height: 52px; font-size: 18px; } .known { border: 2px dashed #8fd3ff; border-radius: 12px; padding: 4px; } .t-card.stunned { outline: 4px dashed #ffd45e; } .t-card.stunned::after { content: '⚡'; position: absolute; right: 4px; top: 4px; font-size: 26px; } .t-card.flipped { box-shadow: 0 0 18px 4px #fff7c2; }
.stamp.saved { font-size: 34px; letter-spacing: 0; padding: 2px 10px; }
.topbar .chip { border-radius: 50%; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.chip { min-height: 52px; height: auto; font-size: 18px; } .fview { min-height: 52px; font-size: 17px; } .home .big { min-height: 68px; }
/* an iPhone: the board gets the room. The other side's cards stand beside the menu button, the parts of a turn in one line, the buttons and the two decks beside each other, and
   seven cards take two rows (three rows of a full hand, or of a full unit you wanted to move, left no board at all) */
@media (max-width: 560px) and (orientation: portrait) {
  .oppstrip { margin-top: -54px; min-height: 48px; justify-content: flex-end; gap: 0; padding-right: 64px; } .obk { width: 24px; height: 36px; } .obk + .obk { margin-left: -9px; } .foebox .n { font-size: 15px; max-width: 120px; } .boardwrap { min-height: 130px; }
  .main > .side { flex-flow: row wrap; justify-content: center; gap: 6px; } .side > :is(.phases, .status, .unitinfo, .hand, .did, .deckline) { flex: 0 0 100%; max-width: none; }
  .phases { gap: 4px; } .phases .who, .ph { padding: 4px 6px; font-size: 12.5px; white-space: nowrap; } .status { font-size: 17px; line-height: 1.2; min-height: 21px; }
  .side > .hand .t-card, .unitinfo .hand .t-card { --w: clamp(84px, calc(100cqw / var(--n, 4) - 8px), 150px); } .side > .big { min-height: 54px; padding: 8px 20px; font-size: 21px; } .side > .big.armed { font-size: 17px; }
  .tools .chip { padding: 0 11px; min-height: 46px; font-size: 16px; } .tools { gap: 6px; }
  .deckline { display: grid; grid-auto-flow: column; grid-template-rows: auto auto; gap: 3px 22px; justify-items: center; font-size: 13.5px; }
}
@media (max-width: 560px) and (max-height: 760px) and (orientation: portrait) { .side > .hand .t-card, .unitinfo .hand .t-card { --w: clamp(68px, calc(100cqw / var(--n, 5) - 8px), 118px); } }
@media (orientation: landscape) and (min-width: 1000px) { .side > .unitinfo .hand .t-card { --w: 92px; } }          /* (an iPad on its side: seven cards of a unit take two rows, as in your hand; three pushed the last button off the screen) */
/* an iPhone on its side: the cards in one row, so that Resolve! is always there; the parts of a turn stand clear of the menu button */
@media (orientation: landscape) and (max-height: 500px) and (max-width: 999px) {
  .main > .side { flex: 0 0 420px; width: 420px; max-width: none; flex-flow: row wrap; justify-content: center; align-content: center; gap: 5px; } .side > :is(.phases, .status, .unitinfo, .hand, .did, .deckline) { flex: 0 0 100%; max-width: none; }
  .phases { gap: 4px; justify-content: flex-start; padding-right: 60px; box-sizing: border-box; } .phases .who, .ph { padding: 4px 6px; font-size: 12.5px; white-space: nowrap; } .status { font-size: 15px; min-height: 18px; }
  .side > .hand { min-height: 0; } .side > .hand .t-card, .unitinfo .hand .t-card { --w: clamp(50px, calc(100cqw / var(--n, 7) - 8px), 72px); } .oc { zoom: .68; } .side > .big { min-height: 46px; padding: 6px 20px; font-size: 19px; } .side > .big.armed { font-size: 15px; }
  .tools .chip { padding: 0 11px; min-height: 44px; font-size: 15.5px; } .tools { gap: 6px; } .deckline { flex-wrap: nowrap; font-size: 12px; white-space: nowrap; gap: 5px; } .fallenbtn { padding: 0 7px; font-size: 13px; }
}
`;

;
/* ==== games/this-means-war/table.js ==== */
/* =====================================================================
   This Means WAR!: its table, laid out from the engine's parts (engine/scene.js; the board of spaces: engine/scene-map.js): the main menu,
   choosing a side, the board with its castles, units and tunnels, your hand, the battles, the reveals and the clashes, and the
   pop-ups. The computer's moves are played from here, each at its own pace. The sizes and colours are in theme.js.
   What the screen keeps (t.v): sel, what is picked on the board ({ cards } or { unit }); seen, whose turn at a shared device the cover was
   tapped away for; revN and outN, the last reveal and clash that were looked at; announced, the battle that was started; and the choices
   of a battle not yet made (bsel, idol, bpow), of a question (psel) and of a discard (dsel).
   ===================================================================== */
const ThisMeansWarTable = (() => {
  const D = GAME_DATA, E = Engine, CT = E.CT, R = D.rules, { Rivals, sideOf } = Bots;
  const col = p => D.sides[p].color, nm = p => D.sides[p].name, short = n => n.replace(/ \(.*\)$/, ''), cls = (...x) => x.filter(Boolean).join(' ');
  const act = (a, seat) => ({ move: { move: 'act', args: { a } }, seat }), big = (t, text, o, look) => t.button(text, Object.assign({}, o, { look: cls('big', look) }));
  const strong = (v, fac) => (x, y) => E.powerOf(y, fac || v.fac) - E.powerOf(x, fac || v.fac);

  // ---------------- who is looking, and what they see ----------------
  const pending = (list, n) => (list || []).find(x => x.n > n) || null;
  const battleKey = s => (s.battle ? s.battle.hex + '#' + (s.outcomes || []).length + '#' + s.turns : null);
  const seeing = (t, s) => (t.own >= 0 ? sideOf(t.view, t.own) : t.view.mode === 'ai' ? t.view.human : t.v.seen !== null ? t.v.seen : E.actor(s) || 0);
  const covered = (t, s) => { const a = E.actor(s); return t.view.mode === 'pass' && t.own < 0 && a != null && t.v.seen !== a && !(s.step === 'battle' && s.battle.stage === 'result' && t.v.seen !== null); };
  const views = new WeakMap();
  function look(t) {
    const s = t.view.g; E.use(s); const me = seeing(t, s), was = views.get(s); if (was && was.me === me) return was;
    const v = E.viewFor(s, me), x = { s, v, me, name: c => short(E.nameOf(c, s.fac)), pw: c => E.powerOf(c, s.fac) }; views.set(s, x); return x;
  }
  const placeName = k => { const cn = E.hexCastle[k]; return cn ? E.castleName(cn) : 'the field'; };

  // ---------------- a card: its strength, its name, who it beats and who beats it, and its ability written out ----------------
  function card(t, c, fac, o = {}) {
    const T = CT[c.type], f = E.FAC[fac[c.owner]] || E.FAC.basic, beats = D.cards.find(x => x.weakness === T.id), power = E.powerOf(c, fac), name = short(E.nameOf(c, fac)), copied = c.copy && D.abilities[c.copy], ab = copied ? [copied.name, copied.short] : (f.abilities || {})[c.type] || ['', ''], len = ab[0].length + ab[1].length;
    const side = (word, who, look) => t.box([t.text(word, 'small'), t.text(who, 'n')], 'cside ' + look);
    return t.card(null, Object.assign({}, o, { look: cls(o.look, c.stun && 'stunned', c.flip && 'flipped'), style: { '--cc': col(c.owner) }, kids: [
      t.box([side('Weak', T.weakness ? CT[T.weakness].name : '', 'weak'), t.text(String(power), cls('cpow', power % 1 && 'half')), side('Strong', beats ? beats.name : '', 'strong')], 'ctop'),
      t.text(name, cls('cname', name.length > 16 ? 'x2' : name.length > 11 && 'x1')), t.text(name === T.name ? '\u00a0' : T.name, 'crole'), t.box([ab[0] ? t.text(ab[0], 'n') : null, ab[1] ? t.text(ab[1]) : null], cls('cab', len > 200 ? 'a2' : len > 110 && 'a1'))] }));
  }
  const back = (t, look) => t.card(null, { look: cls('back', look) });
  // a hand in the order you left it (this screen's own: drag a card along it), the strongest first until then, new cards at its end
  const held = (t, list, v) => { const o = t.v.order, at = c => (i => (i < 0 ? 999 : i))(o.indexOf(c.id)); return list.slice().sort(strong(v)).sort((a, b) => at(a) - at(b)); };
  const reorder = (t, list) => (from, to) => { if (from < 0 || to < 0) return; const ids = list.map(c => c.id); ids.splice(to, 0, ids.splice(from, 1)[0]); t.v.order = ids; t.v.sel = t.v.was; };
  const pieceOf = c => 'card:' + c.id;
  const small = (t, list, fac, look) => t.row(list.map(c => card(t, c, fac, { look: 'small' })), look);

  // ---------------- drawings ----------------
  const INK = '#2f2418', SWORD = r => `<g transform="rotate(${r})"><path d="M0-56 7-44V14H-7V-44Z" fill="#eef2f6" stroke="#1c120a" stroke-width="3" stroke-linejoin="round"/><rect x="-22" y="14" width="44" height="9" rx="3" fill="#f2c14e" stroke="#1c120a" stroke-width="3"/><rect x="-5" y="23" width="10" height="24" rx="2" fill="#6b3a1b" stroke="#1c120a" stroke-width="3"/></g>`;
  const SHIELD = (x, c) => `<g transform="translate(${x} 62)"><path d="M0-48 40-24V16Q40 40 0 54-40 40-40 16V-24Z" fill="${c}" stroke="#f2c14e" stroke-width="5"/><path d="M-18 10v-22h8v8h8v-8h8v8h8v-8h8v22z" fill="#f4e6c3"/></g>`;
  const castle = (flag, size) => `<g transform="translate(0 -.1) scale(${size || 1})"><rect x="-.52" y="-.12" width="1.04" height=".62" fill="#d8cfb8" stroke="${INK}" stroke-width=".07"/><path d="M-.52-.12v-.24h.2v.12h.15v-.12h.34v.12h.15v-.12h.2v.24z" fill="#d8cfb8" stroke="${INK}" stroke-width=".07" stroke-linejoin="round"/><path d="M-.52.18H.52" stroke="${INK}" stroke-width=".03" opacity=".5"/><path d="M-.13.5v-.26a.13.13 0 0 1 .26 0v.26z" fill="${INK}"/>${flag ? `<path d="M0-.36V-.88" stroke="${INK}" stroke-width=".07"/><path d="M0-.88l.5.17-.5.17z" fill="#e0301e" stroke="${INK}" stroke-width=".05" stroke-linejoin="round"/>` : ''}</g>`;
  const letter = f => f.name.replace(/^The /, '').slice(0, 1);          // (on a faction's shield)
  const art = {
    hero: () => `<svg viewBox="0 0 320 120">${SHIELD(60, '#c4372a')}${SHIELD(260, '#2f6fd6')}<g transform="translate(160 60)">${SWORD(40)}${SWORD(-40)}</g></svg>`,
    castle, crest: id => { const f = E.FAC[id] || E.FAC.basic; return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 92 20V52Q92 82 50 97 8 82 8 52V20Z" fill="${f.color}" stroke="#f2c14e" stroke-width="5" stroke-linejoin="round"/><text x="50" y="66" text-anchor="middle" font-size="46" font-weight="900" fill="#fff6dc" stroke="#2f2418" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${letter(f)}</text></svg>`; }, gate: () => `<svg viewBox="-1 -1.3 2 2.2"><g transform="translate(0 .1)">${castle(false, 1.5)}</g></svg>`,
    clash: (mine, theirs, a, b) => `<circle r="1.05" class="clashring"/><text y=".12" class="clashx">⚔</text>` + [[-.62, mine, a], [.62, theirs, b]].map(([x, c, n]) => `<circle cx="${x}" cy=".72" r=".36" fill="${c}" stroke="#fff" stroke-width=".06"/><text x="${x}" y=".83" class="clashn">${n}</text>`).join(''),
  };

  // ---------------- the board ----------------
  const GRASS = ['#a9c26d', '#9bb85f', '#b6cc7c', '#8fae58'], flat = m => m.orientation === 'flat';
  // you always sit at the bottom: the board is turned when your starting castles would be at the top of it
  const turned = (m, p) => m.starts[p].reduce((n, id) => n + TL.scene.hexAt(E.parse(m.castleHex[id]), flat(m))[1], 0) < 0;
  function board(t, x, o) {
    const { v, name, pw } = x, m = E.map, supply = v.supply || [], hex = k => E.parse(k);
    const spaces = E.allHexes.map(k => {
      const [q, r] = hex(k), cn = E.hexCastle[k], c = cn && v.castles[cn], mine = c && c.owner === v.me, fed = supply.includes(cn), cut = mine && !fed && v.step !== 'flag', tun = o.tunnels.includes(k);
      return t.space([q, r], { key: k, target: 'hex-' + k, fill: !c ? GRASS[(((q * 7 + r * 13) % 4) + 4) % 4] : c.owner == null ? '#b7ad94' : c.owner === 0 ? '#e58a74' : '#7fa9e6', shine: true, look: cls(o.reach.includes(k) && 'reach', tun && 'reach tun', o.deploying && mine && fed && 'dep', cut && 'cut', c && 'cas'), label: c ? E.castleName(cn) : 'space ' + k, run: t => tapped(t, k), kids: [c ? t.art('castle', [c.flag]) : null, cut ? t.label('cut off', { y: -.55, look: 'cutx' }) : c && c.owner != null && v.step === 'play' && E.safe(v, k, 1 - c.owner) ? t.label('safe', { y: -.55, look: 'cutx safe' }) : null] });
    });
    // tunnels: a dotted line between castles close to each other; gold where you hold both ends
    const ways = m.tunnels.map(([a, b]) => t.way(hex(m.castleHex[a]), hex(m.castleHex[b]), cls('tunl', v.castles[a].owner === v.me && v.castles[b].owner === v.me && 'mine')));
    const units = Object.entries(v.units.reduce((all, u) => { (all[u.at] = all[u.at] || []).push(u); return all; }, {})).flatMap(([k, list]) => list.map((u, i) => {
      const mine = u.owner === v.me, top = u.shack ? '🛖' : u.cards && u.cards.length ? CT[u.cards.slice().sort(strong(v))[0].type].mark : '?';
      return t.counter(hex(k), { key: 'unit-' + u.id, piece: unitId(u), colour: col(u.owner), text: top, badge: u.n, shift: [(i - (list.length - 1) / 2) * .82, .46], look: cls(o.unit === u.id && 'selu', u.acted && mine && 'done', o.canMove && mine && !u.acted && 'movable'), label: `${nm(u.owner)} unit, ${u.n}`, run: t => tapped(t, k, u.id) });
    }));
    return t.map([ways, spaces, units, o.clash ? t.spot(hex(o.clash.hex), t.art('clash', [col(v.me), col(v.opp), o.clash.counts[v.me], o.clash.counts[v.opp]])) : null], { hex: flat(m) ? 'flat' : 'pointy', turned: turned(m, v.me), rim: '#6a431f', look: 'board' });
  }
  const unitId = u => `unit-${D.sides[u.owner].id}#${u.id}`;
  // a question that is answered on the board: a space, or one of the units standing there
  function askedHere(v) {
    const q = v.prompt; if (!q || q.waiting) return null; if (q.kind === 'hex') return q;
    return q.options.length && q.options.every(o => o.unit && o.hex) ? { title: q.title, cancel: q.cancel, hexes: q.options.map(o => o.hex), choice: (k, unit) => (q.options.find(o => o.unit === unit) || q.options.find(o => o.hex === k) || {}).id } : null;
  }
  // a touch on a space, or on a unit standing there
  function tapped(t, k, unit) {
    const { s, v, me } = look(t), sel = t.v.sel, mine = E.actor(s) === me, u = unit && v.units.find(x => x.id === unit), own = u && u.owner === me, pick = () => t.set({ sel: own ? { unit: u.id } : null }), play = a => t.play({ move: 'act', args: { a } });
    if (s.step === 'flag') { const cn = E.hexCastle[k]; if (mine && cn) play({ type: 'flag', castle: cn }); else if (!mine) pick(); return; }
    const here = askedHere(v); if (here) { if (here.hexes.includes(k)) play({ type: 'answer', choice: here.choice ? here.choice(k, unit) : k }); return; }
    if (s.step === 'battle') { if (t.v.retreating && mine && v.battle.retreat.includes(k)) play({ type: 'retreat', to: k }); return; }
    if (own && sel && sel.unit === u.id) { t.set({ sel: null }); return; }          // (the same unit again: never mind)
    if (s.step !== 'play' || !mine) { if (!own) t.urge(); pick(); return; }          // look inside any of your units, any time
    if (sel && sel.cards) { const cn = E.hexCastle[k]; if (cn && s.castles[cn].owner === me && v.supply.includes(cn) && sel.cards.length) play({ type: 'deploy', cards: sel.cards, castle: cn }); else t.set({ sel: null }); return; }
    const from = sel && sel.unit && v.units.find(x => x.id === sel.unit);
    if (from && !from.acted && [E.reachable, E.tunnelTo, E.flyTo].some(f => f(v, from).includes(k))) { play({ type: 'move', unit: from.id, to: k }); return; }
    pick();
  }

  // ---------------- the table ----------------
  function table(t) {
    const x = look(t), { s, v, me } = x, a = v.actor, sel = t.v.sel || {}, mine = a === me, fac = s.fac, turn = v.step === 'play' && mine, over = v.hand.length - R.handMax;
    const unit = sel.unit && v.units.find(u => u.id === sel.unit && u.owner === me), picked = (sel.cards || []).filter(id => v.hand.some(c => c.id === id)), going = unit && !unit.acted && turn;
    const ask = askedHere(v), flee = t.v.retreating && v.step === 'battle' && v.battle.retreat.length ? v.battle.retreat : null;
    const clash = v.step === 'battle' && (t.v.announced !== battleKey(s) || flee) ? { hex: v.battle.hex, counts: v.battle.counts } : null, canMove = turn && v.units.some(u => u.owner === me && !u.acted);
    const cards = n => `${n} card${n === 1 ? '' : 's'}`, waits = what => `${nm(a)} is ${what}…`;
    const status = v.step === 'over' ? (v.winner === -1 ? 'Nobody wins. Draw.' : `${nm(v.winner)} wins!`) : v.step === 'flag' ? (mine ? 'Hide your flag: tap a castle' : waits('hiding their flag'))
      : v.step === 'discard' ? (mine ? `Your hand is over ${R.handMax}: choose ${cards(over)} to lose.` : waits('choosing cards to lose')) : ask ? '▶ ' + ask.title : flee ? '🏃 Tap a glowing space' : v.step === 'battle' ? (clash ? `⚔ ${nm(v.battle.att)} attacks${E.hexCastle[v.battle.hex] ? ' ' + E.castleName(E.hexCastle[v.battle.hex]) : ''}` : '…')
        : !turn ? `${nm(a)}…` : picked.length ? (picked.length > 1 ? `${picked.length} cards: tap a castle` : 'Tap a castle') : unit ? (unit.acted ? 'Moved. Tap it again to close' : 'Tap a glowing space (tap the unit again to cancel)')
          : v.hand.length ? 'Tap cards, then a castle' : canMove ? 'Tap a unit, then where it goes' : 'Tap Resolve!';
    const toggle = id => ({ sel: (l => (l.length ? { cards: l } : null))(picked.includes(id) ? picked.filter(y => y !== id) : picked.concat(id)) }), hand = held(t, v.hand, v), ready = v.powers.filter(p => (picked.length ? picked.includes(p.card) : unit && p.unit === unit.id));
    const low = v.step === 'battle' ? null : unit ? t.box([t.text(`Cards in this unit (${unit.cards.length})`, 'small'), small(t, unit.cards.slice().sort(strong(v)), fac, 'hand')], 'unitinfo')
      : hand.length ? t.row(hand.map(c => card(t, c, fac, Object.assign({ key: pieceOf(c), piece: pieceOf(c), look: cls(picked.includes(c.id) && 'sel', v.powers.some(p => p.card === c.id) && 'hasab') }, turn ? { set: toggle(c.id) } : null))), { look: 'hand', order: reorder(t, hand), style: { '--n': hand.length } }) : t.row(t.text('No cards in hand', 'small hint'), 'hand');
    // Resolve asks once more when something could still be done
    const idle = turn && v.units.some(u => u.owner === me && !u.acted && E.reachable(v, u).length), left = [idle ? 'units that can move' : '', v.hand.length ? 'cards in your hand (they stay there)' : ''].filter(Boolean);
    // what the other side's abilities just did (theirs is over before you can see it)
    const did = (s.did || []).filter(d => d.p !== me && d.turn >= s.turns - 1 && v.step !== 'over').slice(-3);
    const phase = v.step === 'battle' ? 2 : 1, fallen = p => t.button(`Fallen ${v.fallen[p].length}`, { look: 'fallenbtn', style: { borderColor: col(p) }, open: 'fallen', arg: p });
    return t.screen([
      t.bar([foe(t, x), t.menuButton('chip')], 'topbar'),
      t.box([
        v.step === 'play' || v.step === 'flag' ? t.row(Array.from({ length: Math.min(v.oppHand, 9) }, (_, i) => t.box(null, { look: 'obk', key: i ? undefined : 'their-hand' })), { look: 'oppstrip', style: { '--fc': col(v.opp) }, label: `${nm(v.opp)}'s hand` }) : null,
        t.box(board(t, x, { unit: unit && unit.id, reach: ask ? ask.hexes : flee || (going ? E.reachable(v, unit) : []), tunnels: going && !ask ? E.tunnelTo(v, unit).concat(E.flyTo(v, unit)) : [], deploying: (turn && picked.length) || (v.step === 'flag' && mine), canMove, clash }), 'boardwrap'),
        t.col([
          t.row([t.text(`${nm(v.cur)}'s turn · ${E.FAC[fac[v.cur]].name}`, { look: 'who', style: { background: col(v.cur) } }), t.text('1 · Deploy & Move', cls('ph', phase === 1 && 'on')), t.text('2 · Resolve', cls('ph', phase === 2 && 'on'))], 'phases'),
          t.text(status, 'status'), did.length ? t.box(did.map(d => t.text(`✨ **${short(d.who)}** · ${d.ab}${d.text ? ': ' + d.text : ''}`)), { look: 'did', style: { color: col(v.opp) } }) : null,
          ask && ask.cancel ? big(t, '✕', act({ type: 'cancel' }), 'ghost') : flee ? big(t, 'Cancel: stay and play the card', { set: { retreating: false } }) : clash ? big(t, 'Start battle', { set: { announced: battleKey(s) } }, 'go') : low,
          turn && !clash && !ask && ready.length ? t.row(ready.map(p => t.button(`✨ ${p.name}`, Object.assign({ look: 'chip pw', key: 'use-' + p.ability + p.card }, act({ type: 'power', ability: p.ability, card: p.card })))), 'tools') : null,
          turn && !clash && !ask ? big(t, 'Resolve!', Object.assign({ key: 'resolve' }, left.length ? { confirm: 'You still have ' + left.join(' and ') + '. Tap again to Resolve' } : null, act({ type: 'endMove' })), 'go') : null,
          turn && !clash && !ask ? t.row([v.powers.length ? t.button(`✨ Powers ${v.powers.length}`, { look: 'chip pw', open: 'powers' }) : null, v.hand.length > 1 ? t.button(picked.length === v.hand.length ? 'None' : 'All cards', { look: 'chip', set: { sel: picked.length === v.hand.length ? null : { cards: v.hand.map(c => c.id) } } }) : null], 'tools') : null,
          v.step !== 'battle' && v.step !== 'over' ? t.row([t.button('Your units', { look: 'chip', open: 'units' }), t.button('Your cards', { look: 'chip', open: 'faction', arg: { id: fac[me], other: fac[1 - me] } })], 'tools') : null,
          t.row([t.text(`You: deck ${v.deck[me]} · hand ${v.hand.length}`), fallen(me), t.text(`${nm(v.opp)}: deck ${v.deck[v.opp]} · hand ${v.oppHand}`), fallen(v.opp)], 'deckline')], 'side')], 'main'),
      v.step === 'battle' && !clash && !ask ? battle(t, x) : null, v.step === 'discard' && mine && !v.prompt ? discard(t, x) : null, clash && !flee ? null : question(t, x),          // (Mewtwo's question waits until the battle is on the screen)
     
      v.step === 'over' && !pending(s.outcomes, t.v.outN) && !pending(s.reveals, t.v.revN) ? asked(t, [t.title(v.winner === -1 ? 'Draw' : !t.view.rival || me !== t.view.human ? nm(v.winner) + ' wins!' : v.winner !== me ? `${named(s.fac[1 - me])} wins!` : t.view.camp === 'finale' && done(t) ? 'You won the whole campaign!' : beaten(t.view), v.winner >= 0 ? { style: { color: col(v.winner) } } : { look: 'plain' }), t.text(ending(s), 'p why')].concat(onwards(t, x))) : null,
    ], { look: 'game', style: { '--me': col(me) } });
  }
  // who you are playing against: their faction's shield, beside the menu button, and a touch tells more (engine/scene-rivals.js)
  function foe(t, { me }) {
    const who = t.view.rival && me === t.view.human && t.opponent(1); if (!who) return null;
    return t.row([t.face(1), t.col([t.text(who.name, 'n'), t.text(who.label, 'small')])], 'foebox');
  }
  // ---------------- the campaign's levels (Bots.campaign): what starts one, and what comes after it ----------------
  const levelOf = id => Bots.campaign.find(l => l.id === id), finale = l => l.id === 'finale', named = id => E.FAC[id].name, the = name => name.replace(/^The /, 'the ');
  const start = (level, factions, camp) => ({ players: [{ kind: 'human', name: 'You' }, { kind: 'bot', level, name: 'Computer' }], options: { mode: 'ai', factions }, level: camp });
  const enter = (l, mine) => (finale(l) && !mine ? { set: { page: 'campaign', pick: { mode: 'ai', camp: l.id, first: null }, back: false } } : { go: () => start(l.level, [null, mine || l.you], l.id) });
  // after a win: the same faction's harder step, the first time the last battle, or the campaign's page to choose a faction
  function after1(t, L, won) {
    const all = t.levels(), state = id => all.find(l => l.id === id).state, step = won && Bots.campaign.find(l => (l.needs || []).includes(L.id) && l.you === L.you && l.you !== 'basic'), last = all[all.length - 1];
    if (step && state(step.id) !== 'beaten') return step;
    return won && !finale(L) && last.state === 'open' && all.filter(l => (levelOf('finale').any || []).includes(l.id) && l.state === 'beaten').length === 1 ? levelOf('finale') : null;
  }
  // the end of a war: in the campaign the way on, else another one
  function onwards(t, { s, me }) {
    const L = levelOf(t.view.camp), won = s.winner === me, page = look => big(t, 'Campaign', { do: 'home', at: { page: 'campaign' } }, look); if (!L) return [big(t, 'Play again', again(t), 'gold'), big(t, 'Main menu', { do: 'home' }, 'ghost')];
    const next = after1(t, L, won), same = { go: () => start(L.level, [null, s.fac[me]], L.id) };
    const on = next && (finale(next) ? big(t, 'Next: the last battle', { do: 'home', at: { page: 'campaign', pick: { mode: 'ai', camp: next.id, first: null }, back: false } }, 'gold') : big(t, `Next: ${the(next.name)} on ${TL.rivals.name(next.level)}`, { go: () => start(next.level, [null, next.you], next.id) }, 'gold'));
    return won ? [on, next ? null : page('gold'), big(t, 'Play again', same, 'ghost'), next ? page('ghost') : null] : [big(t, 'Try again', same, 'gold'), page('ghost')];
  }
  const beaten = v => (v.camp === 'basics' ? 'You know the basics!' : `You beat ${the(named(v.g.fac[1 - v.human]))}!`);
  const done = t => t.levels().every(l => l.state === 'beaten');
  // how the war ended, and where the flag nobody found was
  function ending(s) {
    const at = p => Object.keys(s.castles).find(id => s.castles[id].flagOf === p), found = p => s.castles[at(p)].revealed, w = s.winner; if (w < 0) return s.turns > R.maxTurns ? 'Nobody could end this war.' : 'Both sides ran out of cards.';
    return (found(1 - w) ? `${nm(w)} found the flag at ${E.castleName(at(1 - w))}.` : `${nm(1 - w)} ran out of cards.`) + (found(w) ? '' : ` ${nm(w)}’s flag was at ${E.castleName(at(w))}.`);
  }
  // something the game asks, over the table (it stays until it is answered)
  const asked = (t, kids, wide) => t.box(t.box(kids, cls('sheetin', wide && 'wide')), { look: 'sheet', key: 'asked' });
  function discard(t, { v, s }) {
    const need = v.hand.length - R.handMax, chosen = t.v.dsel.filter(id => v.hand.some(c => c.id === id)), cards = `${need} card${need === 1 ? '' : 's'}`;
    return asked(t, [t.title('Too many cards'), t.text(`You may keep ${R.handMax}. Tap ${cards} to lose to your Fallen pile (${chosen.length} of ${need} chosen).`, 'p'),
      t.row(v.hand.slice().sort(strong(v)).map(c => card(t, c, s.fac, { look: cls('small', chosen.includes(c.id) && 'sel'), set: { dsel: chosen.includes(c.id) ? chosen.filter(y => y !== c.id) : chosen.concat(c.id) } })), 'hand mini larger'),
      big(t, `Lose these ${need}`, chosen.length === need ? act({ type: 'discard', cards: chosen }) : null, cls('go', chosen.length !== need && 'dull'))], true);
  }
  // a question from an ability: pick one or several, or look (a space on the board is asked for on the board)
  function question(t, { v, s }) {
    const q = v.prompt; if (!q || q.waiting || askedHere(v)) return null;
    const ab = D.abilities[q.ab === 'rq' ? q.step : q.ab], title = [t.title(q.title, 'pt'), ab ? t.text(`**${ab.name}** · ${ab.short}`, 'p why') : null], strip = q.cards.length ? small(t, q.cards, s.fac, 'hand mini larger') : null, answer = choice => act({ type: 'answer', choice }), sel = t.v.psel, many = q.max > 1;
    if (q.kind === 'look') return asked(t, [title, strip, big(t, '▶', answer('ok'), 'gold')], true);
    return asked(t, [title, strip, t.grid(q.options.map(o => { const id = String(o.id), on = sel.includes(id); return t.button('', Object.assign({ look: cls('popt', on && 'sel'), kids: [o.card ? card(t, o.card, s.fac, { look: 'small' }) : o.hidden ? back(t, 'small') : null, t.text(o.label)] }, many ? { set: { psel: on ? sel.filter(y => y !== id) : sel.concat(id) } } : answer(id))); }), 'popts'),
      many ? big(t, `▶ ${sel.length}`, answer(sel), cls('go', sel.length < q.min && 'dull')) : null, q.cancel ? big(t, '✕', act({ type: 'cancel' }), 'ghost') : null], true);
  }

  // ---------------- a battle ----------------
  const FX = { idol: '🗿', rest: '💤', troll: '🛡', gandalf: '✨', frodo: '🕊', protector: '🛡', capture: '🪤', fury: '🔥' }, MIGHT = { hyper: '＋2', mega: '＋4' };
  function battle(t, x) {
    const { v, s, me, name, pw } = x, b = v.battle, opp = v.opp, mine = v.actor === me, stage = b.stage, pl = b.played, fac = s.fac, mod = c => (c && s.battle.mod[c.id]) || 0, sum = c => (mod(c) ? `${pw(c)} ${mod(c) > 0 ? '+' : '−'} ${Math.abs(mod(c))} = ${pw(c) + mod(c)}` : String(pw(c))), told = c => `${name(c)} (${sum(c)})`, line = n => ({ look: 'hand', style: { '--n': n } }), hand = held(t, b.mine.hand, v), stuck = c => c.stun && hand.some(y => !y.stun);
    const fate = p => (stage !== 'result' ? '' : b.dies[p] ? 'lose' : b.saved[p] ? 'saved' : b.result === 'both' ? '' : 'win'), idol = k => (k ? t.text(k === 'down' ? 'idol card (face down)' : k === 'idol' ? 'IDOL' : 'NO IDOL', cls('idolchip', k === 'idol' && 'good')) : null);
    const choosing = mine && (stage === 'first' || stage === 'second'), swapping = mine && stage === 'swap' && b.swapKind !== 'arya';
    const slot = (p, c, hidden) => { const f = fate(p), mark = { lose: '✕', win: '✔', saved: (b.fx && b.fx[p] || []).map(k => FX[k] || '').join('') || '🛡' }[f];
      return t.col([t.text(`${p === me ? 'You' : nm(p)}${p === b.first ? ' · played first' : ''}`, { look: 'small', style: { color: col(p) } }), t.box([c ? card(t, c, fac) : back(t, hidden ? '' : 'empty'), mark ? t.text(mark, 'stamp ' + f) : null], 'slotcard'), mod(c) ? t.text(sum(c), 'idolchip good') : null, idol(p === me ? b.idol.mine : b.idol.theirs)], { look: cls('slot', f), target: p === me ? 'battle-slot' : undefined }); };
    let msg = '', why = '', panel = null;
    if (stage === 'result') {
      // who was the stronger, with the sums, and in words why (Gandalf fought as the Grey: he turns over afterwards)
      const wins = b.result === 'both' ? null : b.result === 'a' ? b.att : b.def, fought = p => { const c = p === me ? pl.mine : pl.theirs; return b.fx[p].includes('gandalf') ? Object.assign({}, c, { flip: false }) : c; }, w = fought(wins === null ? me : wins), l = fought(wins === null ? opp : 1 - wins), might = c => pw(c) + mod(c);
      msg = wins === null ? `💥 ${told(w)}  =  ${told(l)}` : `${told(w)}  ▶  ${told(l)}`;
      why = (wins === null ? ['Equal: each defeats the other'] : might(w) < might(l) ? [`${CT[l.type].name}’s weakness is the ${CT[w.type].name}`] : []).concat([me, opp].flatMap(p => { const c = p === me ? pl.mine : pl.theirs, o = p === me ? pl.theirs : pl.mine, hand = q => (q === me ? 'your' : nm(q) + '’s') + ' hand', fx = b.fx[p]; return fx.map(k => (k === 'capture' ? `${name(o)} joins ${hand(p)} (${D.abilities.capture.name})` : k === 'frodo' ? `${name(c)} slips back into ${hand(p)}` : k === 'fury' ? `${name(c)} stays out` : k === 'gandalf' ? `He returns as ${name(c)}` : k === 'protector' ? '' : `${name(c)} survives (${k === 'idol' ? 'the Idol' : D.abilities[k].name})`)); })).filter(Boolean).join('\n');
      panel = big(t, 'Continue', act({ type: 'continue' }), 'go');
    } else if (stage === 'start') {
      const use = (a, o) => act(Object.assign({ type: 'ability', ability: a.ability }, o));
      msg = mine ? 'Abilities?' : `${nm(v.actor)} is getting ready…`;
      if (mine) panel = [t.col(b.abil.map(a => { const c = a.card && hand.find(y => y.id === a.card); return t.row([c ? card(t, c, fac, { look: 'small' }) : null, t.col([t.text(a.name, 'n'), t.text(a.short, 'p')].concat(a.units ? a.units.map(id => { const u = v.units.find(y => y.id === id); return big(t, `Use it: from ${u ? placeName(u.at) : 'a unit'}`, use(a, { unit: id })); }) : big(t, `Use ${a.name}`, use(a, { card: a.card }))), 'abtxt')], 'abrow'); }), 'abilpanel'), big(t, b.abil.length ? 'No more abilities: start fighting' : 'Start fighting', act({ type: 'ready' }), 'go')];
    } else if (stage === 'guess') {
      msg = mine ? `${nm(opp)} played a card face down. Which role is it?` : `${nm(v.actor)} is guessing the role of your face-down card…`;
      if (mine) panel = t.grid(D.cards.map(c => { const k = { type: c.id, owner: opp }; return big(t, name(k), Object.assign({ note: `${c.name} · ${pw(k)}` }, act({ type: 'guess', role: c.id })), 'guess'); }), 'guessgrid');
    } else if (stage === 'swap' && b.swapKind === 'arya') {
      const c = b.mine.hand.find(c => E.abOf(v, c) === 'arya'); msg = mine ? '' : '…';
      if (mine) panel = t.row([c ? card(t, c, fac, Object.assign({ look: 'small' }, act({ type: 'swap', card: c.id }))) : null, big(t, '✔', act({ type: 'swap', card: null }), 'gold')], 'playrow');
    } else if (stage === 'swap') {
      msg = mine ? `${nm(opp)} played ${pl.theirs ? told(pl.theirs) : 'a card'}. Anyone But Me: swap your exposed card for one in your hand, or keep it.` : `${nm(v.actor)} may swap their exposed card…`;
      if (mine) panel = [t.text('Tap a card in your hand to swap, or:', 'hint'), big(t, `Keep ${name(pl.mine)}`, act({ type: 'swap', card: null }), 'gold')];
    } else if (mine) {
      const c = t.v.bsel && hand.find(y => y.id === t.v.bsel), flags = c ? b.flags.filter(f => f.card === c.id) : [], power = flags.find(f => f.ability === t.v.bpow), chip = (k, on, title, note, o) => t.button('', Object.assign({ look: cls('idolcard', on && 'sel'), kids: [t.text(title, 'n'), t.text(note, 'small')] }, o)), might = k => MIGHT[k] || '🛡';
      const idolCard = k => chip(k, t.v.idol === k, k === 'idol' ? 'IDOL' : 'NO IDOL', k !== 'idol' ? 'a bluff' : b.idol.spent ? 'already used' : 'your card is safe', { set: { idol: t.v.idol === k ? null : k }, off: k === 'idol' && !!b.idol.spent });
      msg = stage === 'first' ? 'You lead' : 'Your card';
      panel = [flags.length ? t.row(flags.map(f => chip(f.ability, t.v.bpow === f.ability, might(f.ability), D.abilities[f.ability].name, { set: { bpow: t.v.bpow === f.ability ? null : f.ability } })), 'idolrow') : null,
        b.idol.ok ? t.col([t.text('Idol Play (Parvati): put an idol card down with your card. Optional.', 'small'), t.row([idolCard('idol'), idolCard('noidol')], 'idolrow')], 'idols') : null,
        t.row([c ? big(t, `Play ${name(c)}${t.v.bpow ? ' ' + might(t.v.bpow) : ''}${t.v.idol ? ' with ' + (t.v.idol === 'idol' ? 'the Idol' : 'No Idol') : ''}`, act({ type: 'play', card: c.id, idol: t.v.idol || undefined, power: power ? power.ability : undefined }), 'go') : t.text('Tap a card, then Play. Or drag it here.', 'hint'), b.retreat.length ? big(t, 'Retreat', { set: { retreating: true } }, 'retreat') : null], 'playrow')];
    } else msg = `${nm(v.actor)} is choosing a card…`;
    const able = c => (stage === 'start' && b.abil.some(a => a.card === c.id)) || (b.idol.ok && c.type === 'sorcerer') || b.flags.some(f => f.card === c.id);
    // the whole battle is on the screen at once: the two cards and what is asked, the cards that are out of it for now, and your hand as big as it fits
    const upright = t.H > t.W, lines = upright && hand.length > 4 ? 2 : 1, cols = Math.max(Math.ceil(hand.length / lines), upright ? 3 : 5), aside = b.mine.aside.slice().sort(strong(v)), pile = (label, list, look) => (list && list.length ? t.col([t.text(label, 'small'), small(t, list, fac, 'brow')], cls('bpile', look)) : null);
    return t.box([t.box([t.title(`Battle at ${placeName(b.hex)}`), t.text(`${nm(opp)}: ${b.oppReady} ready · ${b.oppAside} waiting`, { look: 'foe', style: { color: col(opp) } })], 'bhead'),
      t.box([stage === 'start' ? null : t.row([slot(me, pl.mine, false), slot(opp, pl.theirs, pl.theirsHidden)], 'slots'),
        t.col([t.text(msg, { look: cls('msg', stage === 'result' && 'verdict'), key: 'msg-' + stage }), why ? t.text(why, 'whyline') : null, b.notes.length ? t.box(b.notes.slice(-3).map(n => t.text(n.text)), 'bnotes') : null, panel], 'btalk')], cls('bmid', stage)),
      (b.known && b.known.length) || aside.length ? t.row([pile(`Seen in ${nm(opp)}'s hand`, b.known, 'known'), pile('Waiting: back when your hand is empty', aside, 'waits')], 'bpiles') : null,
      t.text(`Your cards (${hand.length})`, { look: 'foe', style: { color: col(me) } }),
      t.row(hand.map(c => card(t, c, fac, Object.assign({ key: pieceOf(c), piece: pieceOf(c), look: cls(c.id === t.v.bsel && 'sel', able(c) && 'hasab') }, choosing && !stuck(c) ? { set: { bsel: t.v.bsel === c.id ? null : c.id } } : swapping ? act({ type: 'swap', card: c.id }) : null))), { look: 'bhand', order: reorder(t, hand), fit: { cols, lines, gap: 8, pad: [12, 26] } })], { look: 'battle', whole: .4, key: 'battle' });
  }

  // ---------------- dragging: a card (or all the cards you picked) onto a castle, a unit to where it goes, a card into the battle ----------------
  const play = a => ({ move: 'act', args: { a } }), onto = (m, drag, to) => Object.assign(m, { ui: { drag, to } });
  const loadOf = (t, id) => { const l = (t.v.sel && t.v.sel.cards) || []; return l.includes(id) ? l : [id]; };
  function moves(t) {
    if (t.front || !t.view || !t.view.g || t.view.picking || covered(t, t.view.g)) return []; const { s, v, me } = look(t), b = v.battle; if (E.actor(s) !== me || v.prompt) return [];
    if (v.step === 'battle') return b.stage !== 'first' && b.stage !== 'second' ? [] : b.mine.hand.filter(c => !c.stun || b.mine.hand.every(x => x.stun)).map(c => onto(play({ type: 'play', card: c.id, idol: t.v.idol || undefined, power: t.v.bsel === c.id && t.v.bpow || undefined }), pieceOf(c), 'battle-slot'));
    if (v.step !== 'play') return [];
    return v.hand.flatMap(c => v.supply.map(cn => onto(play({ type: 'deploy', cards: loadOf(t, c.id), castle: cn }), pieceOf(c), 'hex-' + E.castleHex[cn])))
      .concat(v.units.filter(u => u.owner === me && !u.acted).flatMap(u => [...new Set([E.reachable, E.tunnelTo, E.flyTo].flatMap(f => f(v, u)))].map(k => onto(play({ type: 'move', unit: u.id, to: k }), unitId(u), 'hex-' + k))));
  }
  const drag = {
    ghost(t, piece) {
      const { v, s, me } = look(t), id = piece.slice(5), c = v.hand.concat(v.battle ? v.battle.mine.hand : []).find(c => pieceOf(c) === piece), u = v.units.find(u => unitId(u) === piece), n = v.battle ? 1 : loadOf(t, id).length;
      return c ? t.box([card(t, c, s.fac), n > 1 ? t.text(String(n), 'many') : null], 'dragcard') : u ? t.box([t.text(CT[(u.cards || []).slice().sort(strong(v))[0].type].mark), t.text(String(u.n), 'many')], { look: 'dragunit', style: { '--c': col(me) } }) : null;
    },
    // where it may go lights up, as when it is tapped
    lift(t, piece) { const { v } = look(t), u = v.units.find(u => unitId(u) === piece); t.v.was = t.v.sel; if (v.step === 'play') t.v.sel = u ? { unit: u.id } : { cards: loadOf(t, piece.slice(5)) }; },
    drop(t, piece, move) {
      const { v } = look(t), b = v.battle, id = piece.slice(5); if (!move) { t.v.sel = t.v.was; return false; }
      // a card that may do something more as it is played (Mega Evolve, the Idol): it is chosen, and what it can do is asked first
      if (b && ((b.flags.some(f => f.card === id) && !(t.v.bsel === id && t.v.bpow)) || (b.idol.ok && !t.v.idol))) { t.v.bsel = id; return false; }
    },
  };

  // ---------------- what a move brought, over everything: is the flag here? and how a clash ended ----------------
  function reveal(t, r) {
    const who = nm(r.by);
    return t.box([t.text(`${who} took ${E.castleName(r.castle)}. Is the flag here?`, 'revtxt top'),
      t.sides(t.box([t.text(r.flag ? '🚩' : '🏳️', 'flagbig'), t.text(r.flag ? 'THE FLAG!' : 'No flag', 'n')], 'face found'), t.box([t.art('gate'), t.text('?', 'q')], 'face shut'), { key: 'castle-' + r.n, up: true, turns: { delay: 1200, ms: 1100, ease: 'cubic-bezier(.3,1.4,.5,1)' }, look: 'flipper ' + (r.flag ? 'yes' : 'no') }),
      t.box([t.text(r.flag ? who + ' wins!' : 'Nothing here. The hunt goes on.', 'res'), t.text('Tap to continue', 'small')], 'revtxt bot')], { look: 'reveal', key: 'reveal-' + r.n, set: { revN: r.n } });
  }
  function outcome(t, o) {
    const w = o.winner, colour = w == null ? '#e0b052' : col(w), castle = !!E.hexCastle[o.hex], left = w == null ? 0 : o.left, c = { style: { '--c': colour } };
    const shield = p => t.box([t.text(o.sizes ? String(o.sizes[p]) : '', 'n'), o.retreat && o.retreat.by === p ? t.text('🏃', 'run') : null], { look: cls('shield', p === 0 ? 'l' : 'r', w == null ? 'draw' : w === p ? 'win' : 'lose'), style: { '--c': col(p) } });
    return t.box(t.col([t.row([shield(0), t.text('⚔', 'ocx'), shield(1)], 'ocbattle'), t.text(w == null ? '💥' : '👑', 'ocwho'), t.text((o.retreat ? `${nm(o.retreat.by)} retreats. ` : '') + (w == null ? 'Both armies fell' : castle ? `${nm(w)} ${w === o.att ? 'takes' : 'holds'} ${E.castleName(E.hexCastle[o.hex])}` : `${nm(w)} wins the battle`), 'ocsub'),
      t.row(Array.from({ length: Math.min(left, 7) }, () => t.box(null, Object.assign({ look: 'mb' }, c))).concat(castle && w != null ? t.box(['🏰', w === o.att ? t.text('＋', 'em') : null], Object.assign({ look: 'ocastle' }, c)) : null), 'ocrest'), big(t, '▶', { set: { outN: o.n } }, 'gold')], { look: 'oc', style: { '--oc': colour } }), { look: 'outcome', key: 'outcome-' + o.n, set: { outN: o.n } });
  }
  function screen(t) {
    if (t.view.picking) return choosing(t);
    const s = t.view.g; E.use(s); const cover = covered(t, s), o = pending(s.outcomes, t.v.outN), r = !o && pending(s.reveals, t.v.revN), a = E.actor(s);
    return [cover ? t.screen([t.box([t.title(`${nm(a)}'s turn`, { look: 'h1', style: { color: col(a) } }), t.text(`Pass the device to ${nm(a)}.`, 'tag')], 'hero'), big(t, `I'm ${nm(a)}. Tap to start`, { set: { seen: a } }, 'gold')], 'cover') : table(t), r ? reveal(t, r) : null, o && !cover ? outcome(t, o) : null];
  }

  // ---------------- the main menu, and choosing a side ----------------
  // the level of a custom game, as it was chosen last
  function chosen(t) { const k = t.keep('choices', {}) || {}; return { level: Rivals.level(k.level) }; }
  const choose = (t, x) => ({ run: () => t.save('choices', Object.assign(chosen(t), x)) });
  function saved(t) { const x = t.savedGame(); return !!(x && x.state && x.state.g && x.state.g.step !== 'over'); }
  function home(t) {
    const on = saved(t), g = on && t.savedGame().state, mode = ([mode, name, note]) => big(t, name, Object.assign({ note: note || undefined }, mode === 'net' ? { do: 'versus', confirm: on ? 'Tap again to erase your current game' : undefined } : { set: { pick: { mode, first: null }, back: false } }));
    return t.screen([t.library('libback'), t.box([t.art('hero', [], 'herosvg'), t.text('THIS MEANS', 'kicker'), t.title('WAR!', 'h1'), t.text(D.texts.tagline, 'tag')], 'hero'),
      t.col([on ? big(t, 'Continue', { do: 'continue', note: g && g.rival ? `${named(g.g.fac[g.human])} against ${the(named(g.g.fac[1 - g.human]))}` : undefined }, 'gold') : null, big(t, 'Campaign', { set: { page: 'campaign' }, note: `${t.levels().filter(l => l.state === 'beaten').length} of ${t.levels().length} won` }, on ? '' : 'gold')].concat(D.texts.modes.map(mode), t.row([big(t, 'How to play', { open: 'help' }, 'ghost half'), big(t, 'Settings', { do: 'settings' }, 'ghost half'), t.achievements('big ghost half')], 'pair')), 'choices'),
      t.credits()], { look: 'home', whole: true, grow: 1.5 });
  }
  // the campaign: the basics, two steps for each faction, and the last battle, in any order that is open
  function campaign(t) {
    const all = t.levels(), at = id => all.find(l => l.id === id), last = at('finale'), F = Bots.campaign.filter(l => l.needs && l.needs.includes('basics')), word = l => (l.state === 'beaten' ? '✓' : l.state === 'open' ? '▶' : '🔒');
    const step = (l, text, note, look) => t.button('', Object.assign({ look: cls('t-level', look, l.state === 'beaten' ? 'done' : l.state === 'open' ? 'next' : 'locked'), key: 'level-' + l.id, label: `${text}${l.state === 'beaten' ? ', won' : l.state === 'open' ? '' : ', locked'}`, kids: [t.col([t.text(text, 't-level-name'), note ? t.text(note, 't-level-blurb') : null], 't-level-text'), t.text(word(l), 't-level-state')] },
      l.state === 'locked' ? { off: true, why: finale(l) ? `Win as any faction on ${TL.rivals.name('skilled')} first.` : levelOf(l.id).needs[0] === 'basics' ? 'Win the basics first.' : `Win on ${TL.rivals.name(levelOf(levelOf(l.id).needs[0]).level)} first.` } : Object.assign({ confirm: finale(l) ? undefined : t.again() }, enter(levelOf(l.id)))));
    return t.paged([t.head('Campaign'), t.text(done(t) ? 'You won as every faction. The war is over!' : at('basics').state !== 'beaten' ? 'Learn the basics, then win as every faction.' : 'Win as every faction.', 'tagline'),
      step(at('basics'), 'The basics', `${TL.rivals.name(levelOf('basics').level)} · the small map · no factions, no abilities`, 'wideone'),
      t.grid(F.map(l => t.box([t.row([t.art('crest', [l.you], 'crest'), t.col([t.text(l.name, 'n'), t.text(l.they ? `against ${the(named(l.they))}` : 'against a faction at random', 'small')]), t.button('Cards', { look: 'fview', label: `See every card of ${l.name}`, open: 'faction', arg: { id: l.you } })], 'chead'),
        t.row(Bots.campaign.filter(x => x.you === l.you).map(x => step(at(x.id), TL.rivals.name(x.level))), 'csteps')], { look: 'cfac', key: 'cfac-' + l.you, style: { '--fc': E.FAC[l.you].color } })), 'cgrid'),
      step(last, 'The last battle', `${TL.rivals.name(levelOf('finale').level)} · you pick, a random faction answers`, 'wideone')], 'campaign');
  }
  // how it is played, in pictures; every rule in words (data.js, texts.help) is folded under it
  function how(t) {
    const C = id => D.cards.find(c => c.id === id), red = '#c4372a', blue = '#2f6fd6', c = (id, side, o) => t.chit(C(id).power, Object.assign({ c: side, ink: '#fff', note: C(id).name }, o)), castle = (side, o) => t.chit('🏰', Object.assign({ shape: 'tile', c: side }, o));
    return t.howTo({ goal: 'Find the other side’s hidden flag and take the castle that hides it.', steps: [
      { pic: [castle(blue), castle(blue), t.bunch([castle(blue, { ring: true })], '🚩 here')], title: 'Hide your flag', text: 'In one of your starting castles. The other side does the same.' },
      { pic: [c('general', blue), '→', castle(blue), '→', t.chit('', { shape: 'round', c: blue })], title: 'Deploy and move', text: 'Put cards on your castles. Each unit then moves once, up to 2 spaces.' },
      { pic: [c('general', blue, { ring: true }), '>', c('ranger', red, { off: true })], title: 'Resolve: fight', text: 'Cards meet one by one, and the bigger number wins. Equal cards both fall.' },
      { pic: D.cards.filter(x => x.weakness).map(x => t.bunch([c(x.weakness, red, { shape: 'tile', ring: true, note: '' }), c(x.id, blue, { shape: 'tile', off: true, note: '' })])), title: 'Small beats big', text: 'The Assassin beats the Leader, the Spy the General, the Sorcerer the Warrior.' },
      { pic: [t.chit('+2', { c: '#3a2a1c', ink: '#ffe3a0' }), '→', t.bunch([c('ranger', blue), c('spy', blue)], 'keep up to 7')], title: 'Draw 2 cards', text: 'Your deck is never shuffled again, and fallen cards are gone for good.' },
      { pic: [t.chit('', { shape: 'round', c: blue }), '→', castle(red, { ring: true }), '→', '🚩'], title: 'Take the right castle', text: 'Lose all your cards and units, and you lose too.' },
    ], more: D.texts.help.map(x => '- ' + x).join('\n') });
  }
  const whole = set => set.sides.every(id => E.isComplete(E.FAC[id]));
  const fside = (t, f, does) => t.col([t.button('', Object.assign({ look: 'ftile', style: { '--fc': f.color }, kids: [t.text(f.name, 'n'), t.text(f.universe, 'small'), t.text(['leader', 'general', 'warrior'].map(r => short(f.names[r])).join(' · ') + '…', 'who')] }, does)), t.button('See all 7 cards', { look: 'fview', label: `See every card of ${f.name}`, open: 'faction', arg: { id: f.id } })], 'fwrap');
  // online: the link is out, and each side now chooses its faction on its own device
  function choosing(t) {
    const me = t.own >= 0 ? t.own : 0, plays = t.viewer >= 0, mine = t.view.picking[me], f = typeof mine === 'string' && E.FAC[mine], word = !plays ? 'They are choosing their factions' : mine ? (f ? f.name : 'Your faction is chosen') : 'Choose your faction';
    return t.screen([t.bar(t.menuButton('chip'), 'topbar'), t.title(word, { look: 'picktitle', style: { color: col(me) } }),
      mine || !plays ? t.text(plays ? `Waiting for ${nm(1 - me)} to choose…` : 'The war begins when both have chosen.', 'tag') : t.scroll([t.text('The other side sees it when you have both chosen.', 'tag'), t.grid(E.offered.map(f => fside(t, f, { move: { move: 'faction', args: { id: f.id } }, seat: me })), 'fgrid')], 'pickscroll')], 'pick');
  }
  function pick(t) {
    const p = t.v.pick, ai = p.mode === 'ai', camp = ai && levelOf(p.camp), side = p.first === null ? 0 : 1, { level } = chosen(t), again1 = camp ? t.again() : undefined;
    // against the computer you are Blue. In the campaign's last battle their faction is drawn once yours is chosen; in a custom game you choose theirs too, or let it be drawn
    const go = factions => (camp ? start(camp.level, [null, factions[1]], camp.id) : ai ? start(level, factions) : { players: D.sides.map(x => ({ kind: 'human', name: x.name })), options: { mode: p.mode, factions } }), other = id => D.sets.find(x => x.sides.includes(id) && whole(x)).sides.find(x => x !== id);
    const tile = (f, paired) => fside(t, f, camp ? { go: () => go([null, f.id]), confirm: again1 } : ai && paired ? { go: () => go([other(f.id), f.id]) } : ai && p.first !== null ? { go: () => go([f.id, p.first]) } : p.first === null ? { set: { pick: Object.assign({}, p, { first: f.id }) } } : { go: () => go([p.first, f.id]) });
    const h = (text, look) => t.title(text, 'h3 ' + (look || ''));
    return t.screen([t.bar(t.button('‹ Back', Object.assign({ look: 'chip' }, t.v.back && saved(t) ? { do: 'continue' } : { set: { pick: p.first === null ? null : Object.assign({}, p, { first: null }) } })), 'topbar'), t.title(!ai ? `${nm(side)}, choose your side` : p.first === null ? 'Choose your side' : 'Choose the other side', { look: 'picktitle', style: { color: col(ai ? 1 - side : side) } }),
      t.scroll([camp ? t.text(`The last battle, on ${TL.rivals.name(camp.level)}. A random faction answers.`, 'tag') : ai && !side ? t.row(Rivals.levels.map(l => t.button(l.name, Object.assign({ look: cls('rival', l.id === level && 'on'), key: 'level-' + l.id }, choose(t, { level: l.id })))), 'rivals') : null,
        camp ? null : ai && side ? big(t, 'Surprise me', { go: () => go([null, p.first]) }, 'gold') : ai ? [h('Pick a side. The computer plays the other.'), D.sets.filter(whole).map(set => t.box([t.text(set.name, 'fsetname'), t.row([tile(E.FAC[set.sides[0]], true), t.text('vs', 'vs'), tile(E.FAC[set.sides[1]], true)], 'fpair')], 'fset')), h('Or pick any faction, then theirs')] : h('Pick a faction'),
        t.grid(E.offered.map(f => tile(f, false)), 'fgrid')], 'pickscroll')], ai ? 'pick levelled' : 'pick');          // (levelled: with the levels on top)
  }

  // ---------------- the pop-ups (each stays until it is closed) ----------------
  const close = (t, text) => big(t, text, { close: true }, 'gold');
  const wide = (t, kids) => ({ stay: true, look: 'wide', shade: 'wide', kids: kids.concat(close(t, 'Close')) });
  const sheets = {
    help: t => ({ stay: true, kids: [how(t)].concat(big(t, 'Got it', { close: true }, 'gold')) }),
    faction(t, { id, other }) {
      const f = E.FAC[id], g = t.view.g, owner = g && g.fac.includes(id) ? g.fac.indexOf(id) : 1;
      return wide(t, [t.title(f.name, { style: { color: f.color } }), t.text(`${f.universe} · every card in the faction (each side's deck has these 17 cards)`, 'p'),
        t.grid(D.cards.map(c => t.col([card(t, { type: c.id, owner }, [id, id]), t.text(`${c.copies} in the deck${(f.play || {})[c.id] ? ' · ability playable' : ''}`, 'small')], 'refcard')), 'refgrid'), other ? big(t, `Show ${E.FAC[other].name} instead`, { open: 'faction', arg: { id: other, other: id } }) : null]);
    },
    units(t) {
      const { v, me, s } = look(t), mine = v.units.filter(u => u.owner === me);
      return wide(t, [t.title('Your units')].concat(mine.length ? mine.map(u => t.box([t.text(`**${placeName(u.at)}** · ${u.cards.length} card${u.cards.length === 1 ? '' : 's'}${u.acted ? ' · moved' : ''}`), small(t, u.cards.slice().sort(strong(v)), s.fac, 'hand mini')], 'urow')) : t.text('You have no units on the board yet.', 'p')));
    },
    powers(t) {
      const { v, me, s } = look(t), mine = v.hand.concat(...v.units.filter(u => u.owner === me).map(u => u.cards || []));
      return wide(t, [t.title('✨ Powers')].concat(v.powers.length ? v.powers.map(x => { const c = mine.find(k => k.id === x.card); return t.row([c ? card(t, c, s.fac, { look: 'small' }) : null, t.col([t.text(x.name, 'n'), t.text(x.short, 'p'), big(t, '✨ Use', Object.assign({ shut: true }, act({ type: 'power', ability: x.ability, card: x.card })))], 'abtxt')], 'abrow'); }) : t.text('None right now.', 'p')));
    },
    fallen(t, p) {
      const { v, s } = look(t), list = v.fallen[p];
      return wide(t, [t.title(`${p === v.me ? 'Your' : nm(p) + "'s"} Fallen pile (${list.length})`, { style: { color: col(p) } }), t.text('Cards defeated or lost for good, face up for both players.', 'p'), list.length ? small(t, list, s.fac, 'hand mini') : t.row(t.text('Nothing has fallen yet.', 'small hint'), 'hand mini')]);
    },
    menu(t) {
      if (t.view.picking) return { stay: true, kids: [t.title('Menu'), close(t, 'Back to the game')].concat(t.menu([big(t, 'Settings', { do: 'settings' }), 'engine', big(t, 'Main menu', { do: 'home' }, 'ghost')], 'big')) };
      const { s, me } = look(t);
      return { stay: true, kids: [t.title('Menu'), close(t, 'Back to the game')].concat(t.menu([big(t, "Your faction's cards", { open: 'faction', arg: { id: s.fac[me], other: s.fac[1 - me] } }), big(t, 'Your units', { open: 'units' }), big(t, 'Settings', { do: 'settings' }), 'engine', big(t, 'Main menu', { do: 'home' }, 'ghost')], 'big')) };
    },
  };

  // ---------------- the computer ----------------
  // a rival waits while there is something you have to look at first: a castle turned over, how a clash ended, a battle that is about to begin
  const waits = t => { const s = t.view.g; if (!t.view.rival) return false; E.use(s); return !!(pending(s.reveals, t.v.revN) || pending(s.outcomes, t.v.outN) || (s.step === 'battle' && t.v.announced !== battleKey(s))); };
  // in a war from before the rivals: the computer's next move, after a beat to look at the board
  const plans = new WeakMap(); let made = 0;
  function cue(t) {
    if (t.view.rival) return null;          // (the engine plays the rivals: waits)
    const s = t.view.g; E.use(s); const bot = 1 - t.view.human;
    if (t.view.mode !== 'ai' || !t.drives || s.step === 'over' || pending(s.reveals, t.v.revN) || pending(s.outcomes, t.v.outN) || (s.step === 'battle' && (t.v.announced !== battleKey(s) || s.battle.stage === 'result')) || E.actor(s) !== bot) return null;
    if (!plans.has(s)) plans.set(s, { key: 'bot' + (++made), a: Bots.nextAction(E.viewFor(s, bot), undefined, Rivals.dials(t.view.level)) });
    const { key, a } = plans.get(s), B = D.bot;
    return { key, ms: a.type === 'endMove' ? B.endMs : s.step !== 'play' ? B.thinkMs : s.hands[bot].length ? B.deployMs : B.moveMs, move: { move: 'act', args: { a } } };
  }
  const CLEAR = () => ({ sel: null, bsel: null, idol: null, bpow: null, psel: [], dsel: [], retreating: false });
  function after(t, m, before) {
    if (m.move === 'faction') { Object.assign(t.v, CLEAR()); return; }
    const s = t.view.g, was = before.g; E.use(was); const who = E.actor(was); E.use(s);
    if (t.view.mode !== 'ai' || who === t.view.human || t.own >= 0) Object.assign(t.v, CLEAR());
    seen(t, was);
  }
  function seen(t, was) {
    const s = t.view.g; E.use(s);
    // see it happen: a card dealt onto the board flies there from the other side's hand, its unit pops, and a castle that changes hands lights up
    const me = seeing(t, s), had = new Map(was.units.map(u => [u.id, u]));
    for (const u of s.units) { const w = had.get(u.id); if (w && (w.at !== u.at || w.cards.length >= u.cards.length)) continue;
      if (u.owner !== me) t.fx({ kind: 'fly', from: 'their-hand', to: unitId(u), look: 'flycard', style: { '--fc': col(u.owner) } });
      t.fx({ kind: 'hop', of: unitId(u), size: 1.45, at: .6, ms: 420, delay: u.owner !== me ? 440 : 0, appear: !w }); }
    for (const cn of Object.keys(s.castles)) if (was.castles[cn] && was.castles[cn].owner !== s.castles[cn].owner) t.fx({ kind: 'light', of: E.castleHex[cn] });
  }
  return {
    css: typeof ThisMeansWarTheme === 'string' ? ThisMeansWarTheme : '', art, screen, sheets, cue, moves, drag, after, waits, rivals: { art: (t, who) => t.art('crest', [t.view.g.fac[sideOf(t.view, who.seat)]]), moods: true }, front: t => (t.v.pick ? pick : t.v.page === 'campaign' ? campaign : home)(t),
    vars: () => Object.assign({ page: 'home', pick: null, back: false, seen: null, revN: 0, outN: 0, announced: null, order: [], was: null }, CLEAR()),
    // against each other, each on their own device; the factions come next, each side its own
    versus: { start(t) { return { players: D.sides.map(x => ({ kind: 'human', name: x.name })), options: { mode: 'pass', net: true } }; } },
    // the game as it is now, from a save, Undo or another device: what happened before is not shown again
    fresh(t, before, on) { const s = t.view.g; if (on && t.view.rival) { if (t.own >= 0) Object.assign(t.v, CLEAR()); seen(t, before.g); return; } Object.assign(t.v, CLEAR(), { seen: null, revN: s.revealN || 0, outN: (s.outcomes || []).length, announced: battleKey(s) }); },
    won: t => { const s = t.view.g, w = s.winner, me = t.own >= 0 ? sideOf(t.view, t.own) : t.view.mode === 'ai' ? t.view.human : -1; return s.step !== 'over' || w == null || pending(s.outcomes, t.v.outN) || pending(s.reveals, t.v.revN) ? null : { key: 'over', lost: w < 0 || (me >= 0 && w !== me), words: t.view.rival && me === t.view.human && w === me ? beaten(t.view) : me >= 0 ? 'You win the war!' : nm(w) + ' wins the war!', colours: [col(w < 0 ? 0 : w), '#ffd45e', '#ffffff'] }; },
    errors: () => '', motion: { ms: 650, easing: 'cubic-bezier(.3,.7,.3,1)' },
    tips: false, settings: [], resets: [{ id: 'campaign', note: 'What you have won in it' }, { id: 'game', keys: ['look-save'] }, { id: 'choices', note: 'The level you chose last', keys: ['look-choices'] }],
  };
})();

;
/* ==== games/this-means-war/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md): the gold box is the whole campaign (Patrick, January 1, 2027). One for each faction, so a faction that
// joins the campaign gets a line here (tests/game.test.js says so), and then the gold box waits for it. The library's page loads this file without the game's others, so the names stand here too.
// Platinum: three ways to win a war, and one signature move of each faction (why these: NOTES.md). All of it against the computer only.
(() => {
  const FACTIONS = [['fellowship', 'The Fellowship'], ['mordor', 'Mordor'], ['benders', 'The Benders'], ['got', 'Game of Thrones'], ['survivor', 'Survivor'], ['pokemon', 'Pokémon']];
  const done = store => { const c = store.json ? store.json('campaign') : null; return id => !!c && (c.beaten || []).includes(id); }, all = ['basics', 'finale'].concat(FACTIONS.flatMap(([id]) => [id + '-capable', id + '-skilled']));
  const A = TL.achievements, side = (s, x) => Bots.sideOf(s, x.seat), won = (s, x) => s.g.step === 'over' && A.beat('skilled', x), orHarder = TL.rivals.orHarder('skilled');
  const move = (id, faction, title, text) => ({ id, tier: 'platinum', title, text: faction + ': ' + text, when: (s, x) => A.against(x) && !!x.memo[id + side(s, x)] });
  A.define('this-means-war', FACTIONS.map(([id, name]) => ({ id: 'as-' + id, tier: 'gold', title: name, text: `Win a war as ${name.replace(/^The /, 'the ')} on ${TL.rivals.orHarder('skilled')}.`, end: true,
    when: (s, x) => !!s.rival && s.g.fac[s.human] === id && A.beat('skilled', x), before: store => done(store)(id + '-skilled') })).concat([
    // (a war from before January 1, 2027 has no seat of the engine's for the computer: its level is in the state. A war nobody wins has winner -1)
    { id: 'hard', tier: 'gold', title: 'War hero', text: `Win a war on ${TL.rivals.name('master')}.`, end: true,
      when: (s, x) => (s.rival ? A.beatHard(x) : s.mode === 'ai' && s.level === 'hard' && s.g.step === 'over' && s.g.winner === s.human), before: store => done(store)('finale') },
    { id: 'campaign', tier: 'gold', title: 'The war is over', text: 'Finish the campaign: the basics, every faction on both levels, and the last battle.', before: store => all.every(done(store)) },
    { id: 'old-school', tier: 'platinum', title: 'Old school', text: `Win a war as Basic, with no abilities at all, against a faction on ${orHarder}.`, end: true, when: (s, x) => won(s, x) && s.g.fac[side(s, x)] === 'basic' && s.g.fac[1 - side(s, x)] !== 'basic' },
    { id: 'lightning', tier: 'platinum', title: 'Lightning war', text: `Capture the flag by your fourth turn on ${orHarder}.`, end: true, when: (s, x) => won(s, x) && s.g.reveals.some(q => q.flag && q.by === side(s, x)) && Math.floor(s.g.turns / 2) < 4 },
    { id: 'no-scratch', tier: 'platinum', title: 'Not a scratch', text: `Win a war on ${orHarder} with none of your cards in the Fallen pile.`, end: true, when: (s, x) => won(s, x) && !s.g.fallen[side(s, x)].length },
    move('move-fellowship', 'The Fellowship', 'The turn of the tide', 'win a battle with Gandalf the White still standing.'),
    move('move-mordor', 'Mordor', 'One Ring to rule them', 'defeat a Leader with The One Ring.'),
    move('move-benders', 'The Benders', 'Mind over matter', 'capture a card with Gulldune, then defeat another card with it.'),
    move('move-got', 'Game of Thrones', 'Mother of Dragons', 'draw all three of Daenerys’s dragons in one war.'),
    move('move-survivor', 'Survivor', 'Outwit', 'guess the face-down card right with Yul Kwon.'),
    move('move-pokemon', 'Pokémon', 'Mega Evolution', 'defeat a card with Gengar after Mega Evolving.'),
  ]), {
    // the signature moves, by side: what a battle, a round of it or a guess has just shown
    watch: (memo, s, was, x) => {
      const g = s.g, h = was.g, a = (x.args || {}).a || {}, b = g.battle, q = h.battle, fac = (p, id) => g.fac[p] === id, did = (id, p) => { memo['move-' + id + p] = true; };
      for (const p of [0, 1]) {
        if (fac(p, 'got') && (g.dragons[p] || []).length >= 3) did('got', p);
        const o = g.outcomes.length > h.outcomes.length && g.outcomes[g.outcomes.length - 1]; if (o && o.winner === p && fac(p, 'fellowship') && g.units.some(u => u.owner === p && u.at === o.hex && u.cards.some(c => c.flip && c.type === 'sorcerer' && c.owner === p))) did('fellowship', p);
        // a round that has just been settled, which this side won outright
        if (b && b.stage === 'result' && !(q && q.stage === 'result') && b.dies[1 - p] && !b.dies[p]) {
          const c = b.played[p]; if (fac(p, 'mordor') && c.owner === p && c.type === 'assassin' && b.played[1 - p].type === 'leader') did('mordor', p);
          if (fac(p, 'benders') && c.owner !== p) did('benders', p); if (fac(p, 'pokemon') && c.owner === p && c.type === 'assassin' && b.used[p].mega && b.mod[c.id] >= 4) did('pokemon', p);
        }
        if (fac(p, 'survivor') && a.type === 'guess' && q && q.stage === 'guess' && q.outwit.by === p && q.played[1 - p] && q.played[1 - p].type === a.role) did('survivor', p);
      }
    },
  });
})();

;
/* ==== games/this-means-war/game.js ==== */
/* =====================================================================
   This Means WAR! on the engine (TL.defineGame). The rules (rules.js, its Engine) and the computer (bots.js, its Bots) began as the
   original game's own scripts; the table is laid out in table.js from the engine's parts.
   The state is { g, mode, human, … }: the original game's own state, and what the original page saved with it (against the computer
   or pass and play, and which side you are). Against the computer since January 1, 2027 there are two seats: 0, you (side 1, Blue, who starts), and 1, the rival (side 0,
   Red), a computer player of the engine's with one of the library's levels: then `rival` is true, `level` is theirs (engine/modules/rivals.js), and `camp` is the id of the campaign's level it is (Bots.campaign).
   Bots.sideOf says which side a seat plays. A game from before has one seat, and its computer is played by the table (cue in table.js) until it ends.
   Every action is one move. The original rules say whose action it is and refuse anything else.
   Pass and play is two seats (side 0 and side 1), so it can also be played online, each side on its own device, where
   neither sees the other's hand: there a move is refused unless it is made by the side whose action it is.
   Play online begins with picking: [red's faction, blue's], each chosen on its own device (the move faction) and unseen by
   the other until both have; only then are the decks dealt. Until then g is a game nobody plays.
   ===================================================================== */
const ThisMeansWarGame = (() => {
  const E = Engine, B = Bots, D = GAME_DATA, { Rivals, campaign, sideOf } = Bots;
  // a repeatable random number for the computer's choice offered as the move to make (the tests' random player)
  const rngOf = s => { let a = (s.g.rng ^ (s.g.turns * 2654435761)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  function candidates(s) {
    const g = s.g; E.use(g); const p = E.actor(g); if (p == null) return [];
    const a = B.nextAction(E.viewFor(g, p), rngOf(s));
    return a ? [{ move: 'act', args: { a } }] : [];
  }
  // whose turn it is, as a seat. The end of each round of a battle stays on the table until you have read it, whoever attacks
  const seatOf = (s, side) => (s.rival ? (side === s.human ? 0 : 1) : side);
  const acting = s => { E.use(s.g); const p = E.actor(s.g); return p == null || (s.g.battle && s.g.battle.stage === 'result') ? 0 : seatOf(s, p); };
  // the rival's faction: the one chosen for them, or drawn: any but yours and Basic, which is no faction of its own ("You would pick first, and then they would pick a random one"; those two are Claude's reading)
  function factions(o, pick) { const [theirs, yours] = pick || []; if (theirs && yours) return pick; const any = TL.random({ rng: TL.seedFrom('faction:' + o.seed) }), draw = not => any.pick(E.offered.filter(f => !f.basic && f.id !== not).map(f => f.id)), mine = yours || draw(theirs); return [theirs || draw(mine), mine]; }
  const winners = s => (s.g.step === 'over' && s.g.winner >= 0 ? [seatOf(s, s.g.winner)] : []);
  const news = TL.changed(s => [s.g.rng, s.g.revealN || 0, s.g.decks.map(d => d.length), s.g.step === 'battle']);
  return TL.defineGame({
    id: 'this-means-war', version: 1,
    title: D.title, tagline: D.texts.tagline, credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 2 },          // (against the computer: you; pass and play: the two sides)
    hidden: false,          // (at one shared screen the table hands the device over itself, with its own cover)
    components: ThisMeansWarPieces.components, faces: ThisMeansWarPieces.faces, layout: ThisMeansWarPieces.layout,
    theme: 'felt',
    table: ThisMeansWarTable,
    ...Rivals.game, bots: Rivals.bots((v, d, moves, random, ctx, seat) => { E.use(v.g); return { move: 'act', args: { a: B.nextAction(E.viewFor(v.g, v.g.battle && v.g.battle.stage === 'result' ? E.actor(v.g) : sideOf(v, seat)), () => random.next(), d) } }; }),
    botWait: s => { const g = s.g, W = D.bot, p = 1 - s.human; return g.step !== 'play' ? W.thinkMs : g.hands[p].length ? W.deployMs : g.units.some(u => u.owner === p && !u.acted) ? W.moveMs : W.endMs; },
    campaign: { title: 'Campaign', levels: campaign },
    campaignResult: s => (s.camp && winners(s)[0] === 0 ? { beat: s.camp } : {}),
    help: D.texts.help.join('\n\n'),
    // options: { mode: ai | pass, factions: [red, blue] }, as the choice of a side made them (against a rival red may be left out: then it is drawn); net: online, where each side chooses its own faction
    setup: o => {
      const opt = o.options || {}, mode = opt.mode === 'pass' ? 'pass' : 'ai', rival = mode === 'ai' && (o.players || []).length === 2;
      const s = { g: null, mode, human: 1 }, L = (rival && campaign.find(l => l.id === o.level)) || {}; if (rival) { s.rival = true; s.level = L.level || Rivals.level(o.players[1].level); if (L.id) s.camp = L.id; }
      s.g = E.createGame({ first: mode === 'ai' ? 1 : 0, factions: rival ? factions(o, L.you ? [L.they || (opt.factions || [])[0], L.you] : opt.factions) : opt.factions, seed: o.seed | 0, map: L.map });
      if (mode === 'ai' && !rival) s.level = Rivals.level(opt.level);
      if (mode === 'pass' && (o.players || []).length === 2) s.players2 = true;          // (a side for each seat)
      if (s.players2 && opt.net) { s.net = true; s.seed = o.seed | 0; s.picking = [null, null]; }
      return s;
    },
    sameAgain: s => (s.picking || s.net ? {} : { factions: s.g.fac.slice() }),          // (Restart in the menu: a rival drawn by lot is the same one again)
    atOnce: s => !!s.picking,
    active: s => { if (s.picking) return [0, 1].filter(i => !s.picking[i]); if (s.rival) return s.g.step === 'over' ? [] : [acting(s)]; if (s.mode !== 'pass') return [0]; E.use(s.g); const p = E.actor(s.g); return [p == null ? 0 : p]; },
    isOver: s => !!s.rival && s.g.step === 'over',          // (the others end on the table's own screen, and stay there)
    result: s => (s.g.step === 'over' ? { winners: winners(s) } : null),
    // boots, drums and canvas: single hits, never a march
    soundBook: ({ noise, wood, metal, at }) => ({
      boot: { level: 0.95, v: [0, .15].flatMap((t, i) => at(t, [{ w: 'sine', f: [140 - i * 12, 70], d: .1, g: .5, a: .002 }, noise(.045, .9 - i * .2, { bp: 900 + i * 130, q: .8 }), noise(.09, .3, { bp: 2600, q: .8, a: .01, at: .01 })])), cents: 120, db: 1.5 },
      drum: { level: 1.17, v: [{ w: 'sine', f: [175, 98], d: .36, g: .42, a: .002 }, { w: 'triangle', f: [540, 330], d: .14, g: .4, a: .002 }, noise(.07, 1.1, { bp: 1200, q: .7 }), noise(.22, .4, { bp: 2500, q: .7, a: .004 })], cents: 30, db: 1, room: 'cue' },
      clash: { level: 0.48, v: metal(1240, .45, .3).concat(metal(1330, .35, .2), noise(.014, .8, { hp: 2600 }), { w: 'sine', f: [180, 80], d: .14, g: .5, a: .002 }, at(.13, metal(1510, .25, .13))), cents: 120, db: 1, room: 'cue' },
      gate: { level: 1.41, v: [noise(.06, 1.1, { bp: 1000, q: .7 }), { w: 'sine', f: [130, 58], d: .35, g: .4, a: .002 }].concat(wood(290, .24, .5), at(.13, [noise(.35, .6, { bp: [620, 1100], q: 3, a: .1 })]), at(.46, wood(380, .16, .5).concat(noise(.05, .9, { bp: 1100, q: .8 })))), cents: 40, db: 1, room: 'cue' },
      flag: { level: 3.26, v: [0, .11, .2, .31, .39].flatMap((t, i) => at(t, [noise(.075, .7 - i * .08, { bp: [700 + (i % 2) * 500, 1900], q: .9, a: .02 }), noise(.012, .4, { hp: 2400, at: .06 })])).concat({ w: 'sine', f: [150, 60], d: .4, g: .5, a: .002 }), room: 'moment' },
    }),
    soundFor(before, after, mv) {
      if (mv.move === 'faction') return 'place';
      const g = before.g, h = after.g, a = mv.args.a || {}, was = (E.use(g), E.actor(g)); E.use(h); const theirs = before.mode === 'ai' && was !== before.human, out = [], say = (name, after) => out.push({ name, after, ...(theirs ? { far: true } : {}) });
      const first = { flag: 'place', deploy: 'place', move: 'boot', endMove: 'drum', play: 'flip', power: 'flip', ability: 'flip', guess: 'tap', swap: 'draw', retreat: 'boot', answer: 'tap', undo: 'draw' }[a.type]; if (first) say(first);
      if (h.battle && h.battle.stage === 'result' && !(g.battle && g.battle.stage === 'result')) say('clash', 220);
      if (Object.keys(h.castles).some(c => g.castles[c] && g.castles[c].owner !== h.castles[c].owner)) say('gate', 280); else if (h.step === 'battle' && g.step !== 'battle') say('drum', 260);
      if ((h.revealN || 0) > (g.revealN || 0) && (h.reveals || []).some(x => x.n > (g.revealN || 0) && x.flag)) out.push({ name: 'flag', after: 620 });
      return out;
    },
    moves: { faction: (s, m, c) => {
      if (!s.picking || s.picking[c.seat]) return 'not now'; if (!E.offered.some(f => f.id === m.id)) return 'no such faction';
      s.picking[c.seat] = m.id; if (!s.picking.every(Boolean)) return;
      s.g = E.createGame({ first: 0, factions: s.picking, map: s.g.map, seed: s.seed }); delete s.picking; delete s.seed;
    }, act: { anytime: true, run: (s, m, c) => {
      if (s.picking) return 'the factions are not chosen yet';
      E.use(s.g); const a = m.a || {};
      // two sides, two seats (pass and play, or online): each side acts only for itself
      if (s.mode === 'pass' && c && c.seat >= 0 && s.players2) { const who = E.actor(s.g); if (who != null && c.seat !== who) return 'not your side'; }
      if (s.rival && c && c.seat >= 0 && c.seat !== acting(s) && a.type !== 'continue') return 'not your side';
      const r = E.apply(s.g, a); if (!r.ok) return r.error;
    } } },
    candidates: (s, seat) => (s.picking ? E.offered.map(f => ({ move: 'faction', args: { id: f.id } })) : s.rival && seat !== acting(s) ? [] : candidates(s)),
    // (picking: your own faction, and only whether the other side has chosen)
    viewFor: (s, seat) => Object.assign({ g: s.g, mode: s.mode, human: s.human, level: s.level }, s.rival ? { rival: true } : {}, s.camp !== undefined ? { camp: s.camp } : {}, s.net ? { net: true } : {}, s.picking ? { picking: s.picking.map((f, i) => (i === seat ? f : !!f)) } : {}),
    describe: m => (m.args && m.args.a && m.args.a.type) || m.move,
    // what Undo may not take back: the computer's move, a card drawn or dealt by chance, a castle turned over, a battle begun
    undoStops: (a, b) => { if (a.picking) return true; E.use(a.g); return a.mode === 'ai' && E.actor(a.g) === 1 - a.human ? 'played' : news(a, b); },
  });
})();

;
