/* One More…: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
const GAME_DATA = {
  title: 'One More…',

  // 2-6 people on one device; each seat is a person or a computer.
  players: { min: 2, max: 6 },

  // ---- THE DECK ---------------------------------------------------------
  // 38 gem cards (one gem each) and 6 boom cards, shuffled together face down. A card is just a number:
  // 0 .. gems-1 are gems, the rest are booms. 'colours' only picks how a gem is drawn - every gem is worth 1.
  deck: { gems: 38, booms: 6, colours: 4 },

  // ---- RULES ------------------------------------------------------------
  // With exactly 'race.players' players the first to 'race.target' gems wins, on the spot: the moment saved gems and the gems dug this turn make that many, they are
  // banked by themselves and there is nothing to choose (Patrick, January 1, 2027). All gems saved with neither there = a tie.
  // With more players the game ends when every gem is saved; most gems wins. The refresh needs no number: it happens when
  // the last boom is drawn (every boom is out), or when only booms are left in the draw pile. Each refresh also takes boom cards out of the game for good.
  rules: {
    race: { players: 2, target: 20 },
    headStart: 1,                           // with the setting on, whoever goes second in the race starts with this many gems saved (off unless switched on)
    minBooms: 1,                            // ...but there are never fewer than this many boom cards: the game needs one
    boomsRemovedPerRefresh: 1,              // each time the draw pile is used up and everything unsaved is shuffled back in, this many boom cards are taken out of the game for good
  },

  // The "Booby Prizes" expansion (16 prize cards) is not built: the rulebook does not say what the cards do.
  // This is where a prize deck would be described if it ever is.
  expansions: { boobyPrizes: { available: false, cards: 0 } },

  // ---- COMPUTER OPPONENTS -----------------------------------------------
  // The five levels are the library's (engine/modules/rivals.js: their names stand there), all the same player, who knows the best move (Patrick, January 1, 2027).
  // At the start of each turn a computer is given a mood and keeps it all turn: right (it plays the best move), careful (it banks too early) or bold (it digs too long).
  // right: the share of turns this level plays right. Which way its other turns go is its style's: bold is the share of them that are bold; the rest are careful.
  // Every mood banks when that wins. How they choose: bots.js. In the race for two the best move is exact; with three or more players it is the odds at risk 'table'.
  // The odds: with G gems and B booms left in the pile and g gems at risk, dig if G/(G+B) > g'/(g'+1), where g' = g / risk: a higher risk is
  // bolder (1 is what the odds say; on a new pile .2 banks at 2 gems). careful banks when the best move or the odds at its risk say so.
  // push: a bold turn goes on past the best moment to stop, with a chance to bank after every gem that grows with what it stands to lose: this much for each gem at risk (Patrick, January 2, 2027).
  dials: { casual: { right: .1 }, capable: { right: .25 }, skilled: { right: .5 }, expert: { right: .75 }, master: { right: 1 } },
  styles: [
    { id: 'cautious', name: 'Cautious', bold: .2 },
    { id: 'balanced', name: 'Balanced', bold: .5 },
    { id: 'aggressive', name: 'Aggressive', bold: .8 },
  ],
  risk: { careful: .2, table: 1.3 }, push: .05,
  beginner: { odds: 1 },          // somebody who goes by the plain odds and never looks at the score: what `node tools/balance.js one-more --climb` sends up the campaign
  // what the levels were called in people's saves before: three until January 1, 2027 (each became the one about as strong), and for a morning the rivals' names
  oldLevels: { easy: 'skilled', medium: 'expert', pebble: 'casual', flint: 'capable', ruby: 'skilled', sapphire: 'expert' },

  // The campaign (Patrick, December 31, 2026, and January 1, 2027): the five levels as rivals, one after another; beat one outright to meet the next.
  // An id never changes: it is in people's progress. level: which of the five it is; style: how it goes wrong (the best has none).
  // "Use the same size deck for all of it. Just change the difficulty level of the opponent": the cards and the race are the same in every one. No line about them: their level and style say it (Patrick, January 2, 2027). Their pictures: people.js.
  // says: what each one says, in its own voice (drafts, for Patrick to change): see engine/modules/rivals.js. talk: how many gems banked or lost at once are worth a word.
  talk: 3,
  campaign: [
    { id: 'pebble', name: 'Pebble', level: 'casual', style: 'cautious',
      says: { think: ['Um… one more?', 'Just one more…'], score: ['Phew! Out before dark.', 'Got them! Can we go now?', 'One, two… that is plenty.'], lose: ['Eek! My gems!', 'I knew it was too dark down here.'], yours: ['Ooh, you are brave.', 'Nice! Weren’t you scared?'], win: 'I won? Me?', beaten: 'You won! Will you walk me home?', open: 'Oh! Hello. Is it just us down here?' } },
    { id: 'flint', name: 'Flint', level: 'capable', style: 'cautious',
      says: { think: ['One more. Carefully.', 'One more, then I stop.'], score: ['Safe and sound.', 'Slow and steady.', 'That will do nicely.'], lose: ['I should have stopped sooner.', 'This is why I wear a helmet.'], yours: ['Sensible.', 'A tidy little pile.'], win: 'Careful pays.', beaten: 'I checked everything twice. You still won.', open: 'Mind your step down here.' } },
    { id: 'ruby', name: 'Ruby', level: 'skilled', style: 'aggressive',
      says: { think: ['One more…', 'Ooh… one more!'], score: ['See? One more always works!', 'Ha! Look at that pile!', 'I could go again!'], lose: ['Worth it!', 'Okay. One more, then home.'], yours: ['You stopped? Already?', 'Nice! I would have kept going.'], win: 'One more, and I win!', beaten: 'One more game? Just one?', open: 'Finally, somebody fun!' } },
    { id: 'sapphire', name: 'Sapphire', level: 'expert', style: 'balanced',
      says: { think: ['One more. Only one.', 'Hm… one more.'], score: ['And that is where I stop.', 'Enough is enough.', 'Just right.'], lose: ['Hm. One too many.', 'Even I misjudge it.'], yours: ['Well judged.', 'Good timing.'], win: 'It is all in the timing.', beaten: 'You knew exactly when to stop.', open: 'Do you know when to stop?' } },
    { id: 'dragon', name: 'The Dragon', level: 'master',
      says: { think: ['One more…', 'One more for the hoard…'], score: ['Into the hoard.', 'Mine. All counted.', 'The pile grows.'], lose: ['The cave takes its share.', 'A fair risk. A poor card.'], yours: ['A small treasure. Enjoy it.', 'I saw you take those.'], win: 'Every gem finds its way to me.', beaten: 'Hm. I will have to count again.', open: 'So. You have come for my gems.' } },
  ],

  // ---- SEATS & PACE -----------------------------------------------------
  // Each person keeps their colour for the whole evening.
  seatColours: ['#3df2d0', '#ff5cc4', '#ffc24a', '#5eaaff', '#b79bff', '#b7f24a'],
  defaultNames: ['You', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],

  // Milliseconds. Only animations and a computer's moves use these; nothing else moves on its own.
  pace: {
    botStart: 900,        // a computer starts its turn this long after the turn reaches it: your own gems have landed by then (350 at the least, when you tap)
    botStartLeast: 350,
    // a computer digs as a person would (Patrick, January 2, 2027): quickly while it is an easy choice, slower as the moment to stop comes near, and a pause before its last card.
    botDraw: 450,         // an easy choice: each card lands before the next one leaves
    botNear: [1700, 850, 480],      // the last card before it would bank, the one before that, and the one before that: this long with botStakes gems or more at risk, less with fewer
    botStakes: 4,         // (and from here on it says something before that last card: says.think)
    // "It needs to hit the table and pause for, at least half a second" (Patrick, January 1, 2027): from its last card leaving the pile to saving: landMs in the air, and then it lies there.
    // A tap makes a rival's turn go faster, in the air and on the table, but a card (or a boom) always lies there for restMs before it is saved or cleared away
    botSave: 1200, landMs: 430, restMs: 520,
    // a tap meant to hurry a computer must not dig for you: one this soon after it saved, or this soon after such a tap, does nothing (the second only in the first moments of your turn)
    turnGuardMs: 300, skipGuardMs: 350, turnFreshMs: 800,
    boomAutoMs: 1100,     // after a boom shows (yours or a computer's), the table clears itself this long afterwards: nobody has to tap
    reachMs: 1100,        // the gem that wins the race lies there this long, then all of them are banked by themselves and the game is won
    boomGuardMs: 450,     // taps this soon after a boom are ignored, so a fast digger does not skip the boom by accident
    overDelay: 250,       // from the last gem landing in the winner's pile to the game-over screen
    gemFly: 550,          // one gem on its way to a pile
    countStep: 85,        // between gems landing in a pile (the score counts up with them)
  },

  // ---- TEXT -------------------------------------------------------------
  texts: {
    hintDig: 'Tap the pile to dig.',
    hintMore: 'Dig again, or tap Bank to save.',
    get judgments() { const D = GAME_DATA, W = D.rules.race.target, N = TL.rivals.name, S = D.styles, L = D.campaign; return [
      'Who starts: the seat order is shuffled at random when a game begins (the rulebook says "randomly determine a turn order"). The next game against the same players uses the rulebook’s order instead: fewest gems first, then second fewest, and so on. With two players the winner goes second (after a tie, whoever went second goes first).',
      'Settings can give whoever goes second in a two-player game 1 gem already saved. It is off unless you switch it on, and counts from the next game.',
      'Refresh when only booms remain: the rulebook lets you refresh when you notice every card left is a boom. Here it happens by itself at that moment, because declining is never better. The gems you have at risk stay on the table and are not shuffled in; it only happens if the shuffle brings at least one gem back.',
      'Every refresh shuffles all cards nobody has saved (the boom pile, lost gems, the draw pile) but never the cards on the table in the current turn.',
      'When the last boom is drawn, the refresh happens as the turn passes.',
      'A boom clears itself after a moment, and a tap goes on sooner. Taps right after a boom are ignored, so a quick digger cannot skip it by accident.',
      `A two-player game is won on the spot: the moment your saved gems and the gems you dug this turn make ${W}, they are all banked for you. There is no choice to bank or dig again. If all ${D.deck.gems} gems are saved at ${W - 1}–${W - 1}, it is a tie.`,
      `With 3–6 players the game ends when all ${D.deck.gems} gems are saved, checked after every bank.`,
      'Ties: a tie for the most gems with 3–6 players is a shared win.',
      'Three ways to bank: the Bank button, your gems on the table, or your own pile beside your score.',
      'You may draw as many cards in a turn as you like; there is no limit. You cannot bank with nothing drawn.',
      `Computers see only what players at a table can: how many cards are in the draw pile, how many booms are out, the gems at risk and everyone’s saved gems. Every rival knows the best move. ${TL.rivals.and(L.map(l => D.dials[l.level].right < 1 ? `${l.name} (${N(l.level)}) plays ${D.dials[l.level].right * 100}% of its turns right` : `${l.name} (${N(l.level)}) every one`))}. On a wrong turn a computer banks too early or digs too long, and its style says which: ${TL.rivals.and(S.map(x => `${x.name} digs too long on ${x.bold * 100}% of them`))}. A computer that digs too long may still bank after every gem past the right moment, with a chance of ${D.push * 100}% for each gem it would lose. None of them ever passes up a bank that wins the game.`,
      'Not included: the drinking variant, and the Booby Prizes expansion (the rulebook does not list what its 16 cards do).',
    ]; },
  },
};
