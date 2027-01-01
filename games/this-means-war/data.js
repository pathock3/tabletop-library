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
