/* ==== games/one-more/data.js ==== */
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
  dials: { casual: { right: .1 }, capable: { right: .5 }, skilled: { right: .7 }, expert: { right: .85 }, master: { right: 1 } },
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
      says: { think: ['Um… one more?', 'Just one more…'], score: ['Phew! Out before dark.', 'Got them! Can we go now?', 'One, two… that is plenty.'], lose: ['Eek! My gems!', 'I knew it was too dark down here.'], yours: ['Ooh, you are brave.', 'Nice! Weren’t you scared?'], win: 'I won? Me?', beaten: 'You won! Will you walk me home?' } },
    { id: 'flint', name: 'Flint', level: 'capable', style: 'cautious',
      says: { think: ['One more. Carefully.', 'One more, then I stop.'], score: ['Safe and sound.', 'Slow and steady.', 'That will do nicely.'], lose: ['I should have stopped sooner.', 'This is why I wear a helmet.'], yours: ['Sensible.', 'A tidy little pile.'], win: 'Careful pays.', beaten: 'I checked everything twice. You still won.' } },
    { id: 'ruby', name: 'Ruby', level: 'skilled', style: 'aggressive',
      says: { think: ['One more…', 'Ooh… one more!'], score: ['See? One more always works!', 'Ha! Look at that pile!', 'I could go again!'], lose: ['Worth it!', 'Okay. One more, then home.'], yours: ['You stopped? Already?', 'Nice! I would have kept going.'], win: 'One more, and I win!', beaten: 'One more game? Just one?' } },
    { id: 'sapphire', name: 'Sapphire', level: 'expert', style: 'balanced',
      says: { think: ['One more. Only one.', 'Hm… one more.'], score: ['And that is where I stop.', 'Enough is enough.', 'Just right.'], lose: ['Hm. One too many.', 'Even I misjudge it.'], yours: ['Well judged.', 'Good timing.'], win: 'It is all in the timing.', beaten: 'You knew exactly when to stop.' } },
    { id: 'dragon', name: 'The Dragon', level: 'master',
      says: { think: ['One more…', 'One more for the hoard…'], score: ['Into the hoard.', 'Mine. All counted.', 'The pile grows.'], lose: ['The cave takes its share.', 'A fair risk. A poor card.'], yours: ['A small treasure. Enjoy it.', 'I saw you take those.'], win: 'Every gem finds its way to me.', beaten: 'Hm. I will have to count again.' } },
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
      'Refresh when only bombs remain: the rulebook lets you refresh when you notice every card left is a bomb. Here it happens by itself at that moment, because declining is never better. The gems you have at risk stay on the table and are not shuffled in; it only happens if the shuffle brings at least one gem back.',
      'Every refresh shuffles all cards nobody has saved (the discard pile, lost gems, the draw pile) but never the cards on the table in the current turn.',
      'When the last bomb is drawn, the refresh happens as the turn passes.',
      'A bomb clears itself after a moment, and a tap goes on sooner. Taps right after a bomb are ignored, so a quick digger cannot skip it by accident.',
      `A two-player game is won on the spot: the moment your saved gems and the gems you dug this turn make ${W}, they are all banked for you. There is no choice to bank or dig again. If all ${D.deck.gems} gems are saved at ${W - 1}–${W - 1}, it is a tie.`,
      `With 3–6 players the game ends when all ${D.deck.gems} gems are saved, checked after every bank.`,
      'Ties: a tie for the most gems with 3–6 players is a shared win.',
      'Three ways to bank: the Bank button, your gems on the table, or your own pile beside your score.',
      'You may draw as many cards in a turn as you like; there is no limit. You cannot bank with nothing drawn.',
      `Computers see only what players at a table can: how many cards are in the draw pile, how many bombs are out, the gems at risk and everyone’s saved gems. Every rival knows the best move. ${TL.rivals.and(L.map(l => D.dials[l.level].right < 1 ? `${l.name} (${N(l.level)}) plays ${Math.round(D.dials[l.level].right * 100)}% of its turns right` : `${l.name} (${N(l.level)}) every one`))}. On a wrong turn a computer banks too early or digs too long, and its style says which: ${TL.rivals.and(S.map(x => `${x.name} digs too long on ${x.bold * 100}% of them`))}. A computer that digs too long may still bank after every gem past the right moment, with a chance of ${D.push * 100}% for each gem it would lose. None of them ever passes up a bank that wins the game.`,
      'Not included: the drinking variant, and the Booby Prizes expansion (the rulebook does not list what its 16 cards do).',
    ]; },
  },
};

;
/* ==== games/one-more/back.js ==== */
// The back of the cards, made by tools/covers.js --backs from covers/backs/one-more.js: change the drawing, not this.
const CARD_BACK = "<svg viewBox=\"0 0 250 350\" xmlns=\"http://www.w3.org/2000/svg\" width=\"250\" height=\"350\" preserveAspectRatio=\"none\" role=\"img\" aria-label=\"One More…\"><defs><radialGradient id=\"omB0\" gradientUnits=\"userSpaceOnUse\" cx=\"125\" cy=\"150\" r=\"230\"><stop offset=\"0\" stop-color=\"#5a2fd0\"/><stop offset=\"0.55\" stop-color=\"#2a1580\"/><stop offset=\"1\" stop-color=\"#0d0636\"/></radialGradient><radialGradient id=\"omB1\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#ff8a1d\" stop-opacity=\"0.5\"/><stop offset=\"0.45\" stop-color=\"#ff8a1d\" stop-opacity=\"0.2\"/><stop offset=\"1\" stop-color=\"#ff8a1d\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"omB2\" gradientUnits=\"userSpaceOnUse\" x1=\"50\" y1=\"0\" x2=\"200\" y2=\"0\"><stop offset=\"0\" stop-color=\"#8ff7e6\"/><stop offset=\"1\" stop-color=\"#b8a2ff\"/></linearGradient><linearGradient id=\"omB3\" gradientUnits=\"userSpaceOnUse\" x1=\"27\" y1=\"0\" x2=\"223\" y2=\"0\"><stop offset=\"0\" stop-color=\"#b8a2ff\"/><stop offset=\"0.6\" stop-color=\"#ff7fd0\"/><stop offset=\"1\" stop-color=\"#ff9a2e\"/></linearGradient><path id=\"omB4\" d=\"M77.5 113.5L77.5 113.5Q72 113.5 67.2 111.4Q62.4 109.4 58.8 105.7Q55.2 102 53.1 97.1Q51.1 92.3 51.1 86.8L51.1 86.8Q51.1 81.1 53 76.1Q55 71.2 58.6 67.4Q62.1 63.6 66.8 61.5Q71.5 59.4 76.9 59.4L76.9 59.4Q82.3 59.4 87.1 61.5Q91.9 63.6 95.5 67.2Q99.1 70.9 101.2 75.9Q103.2 80.8 103.2 86.5L103.2 86.5Q103.2 92.1 101.2 97Q99.2 101.8 95.6 105.6Q92.1 109.3 87.4 111.4Q82.8 113.5 77.5 113.5M77.1 99.7L77.1 99.7Q79.6 99.7 81.9 98.7Q84.2 97.7 85.8 95.9Q87.5 94.2 88.5 91.7Q89.4 89.3 89.4 86.5L89.4 86.5Q89.4 83.7 88.4 81.3Q87.5 78.9 85.8 77.1Q84.1 75.2 81.9 74.2Q79.6 73.2 77.2 73.2L77.2 73.2Q74.6 73.2 72.4 74.2Q70.2 75.2 68.5 77.1Q66.8 78.9 65.8 81.3Q64.8 83.7 64.8 86.5L64.8 86.5Q64.8 89.2 65.8 91.6Q66.8 94 68.5 95.9Q70.2 97.7 72.4 98.7Q74.6 99.7 77.1 99.7M113.1 112.7L113.1 112.7Q109.8 112.7 108.4 111.7Q106.9 110.6 106.6 109.1Q106.3 107.5 106.3 105.8L106.3 105.8L106.3 66.7Q106.3 65.1 106.6 63.6Q106.9 62.1 108.4 61.1Q109.9 60.1 113.3 60.1L113.3 60.1Q116.6 60.1 117.8 60.9Q119 61.7 120 63L120 63L138.8 88.3L138.8 66.7Q138.8 65.1 139.1 63.6Q139.4 62.1 140.9 61.1Q142.3 60.1 145.7 60.1L145.7 60.1Q149.1 60.1 150.5 61.1Q151.9 62.1 152.2 63.7Q152.5 65.3 152.5 67L152.5 67L152.5 105.8Q152.5 107.5 152.2 109.1Q151.9 110.6 150.5 111.7Q149.1 112.7 145.6 112.7L145.6 112.7Q143.1 112.7 141.7 112.3Q140.4 111.8 139.5 110.6L139.5 110.6L120 84.9L120 105.8Q120 107.5 119.7 109.1Q119.4 110.6 118 111.7Q116.6 112.7 113.1 112.7M192 112.7L164.3 112.7Q161 112.7 159.5 111.7Q158.1 110.6 157.8 109Q157.5 107.4 157.5 105.8L157.5 105.8L157.5 66.9Q157.5 63 159 61.5Q160.6 60 164.6 60L164.6 60L192.1 60Q193.8 60 195.4 60.3Q196.9 60.6 197.9 62.1Q198.9 63.5 198.9 66.9L198.9 66.9Q198.9 70.3 197.9 71.8Q196.9 73.2 195.3 73.5Q193.8 73.8 192 73.8L192 73.8L171.3 73.8L171.3 80.5L185.2 80.5Q186.9 80.5 188.3 80.7Q189.6 81 190.4 82.2Q191.3 83.4 191.3 86.4L191.3 86.4Q191.3 89.3 190.4 90.5Q189.6 91.8 188.2 92Q186.8 92.2 185 92.2L185 92.2L171.3 92.2L171.3 98.9L192.1 98.9Q193.8 98.9 195.4 99.2Q196.9 99.5 197.9 100.9Q198.9 102.4 198.9 105.8L198.9 105.8Q198.9 109.2 197.9 110.6Q196.9 112.1 195.3 112.4Q193.8 112.7 192 112.7L192 112.7\"/><path id=\"omB5\" d=\"M35.5 186.6L35.5 186.6Q32.3 186.6 30.9 185.6Q29.6 184.7 29.3 183.2Q29 181.7 29 180L29 180L29 143Q29 141.5 29.3 140Q29.6 138.5 30.9 137.6Q32.3 136.6 35.6 136.6L35.6 136.6Q37.8 136.6 38.9 136.9Q39.9 137.2 40.4 137.6Q40.8 138 41.3 138.6L41.3 138.6L56.1 157.6L55.7 157.6L70.5 138.7Q71.2 137.9 71.8 137.4Q72.4 137 73.4 136.8Q74.5 136.6 76.4 136.6L76.4 136.6Q79.6 136.6 81 137.6Q82.4 138.5 82.6 140Q82.9 141.5 82.9 143.2L82.9 143.2L82.9 180.1Q82.9 181.7 82.6 183.2Q82.4 184.7 81 185.6Q79.6 186.6 76.3 186.6L76.3 186.6Q73.1 186.6 71.8 185.6Q70.4 184.6 70.1 183.1Q69.8 181.6 69.8 180L69.8 180L69.8 159.6L61.4 171Q61.2 171.4 60.6 172.1Q60 172.8 58.9 173.4Q57.9 174 55.9 174L55.9 174Q54 174 52.9 173.4Q51.8 172.8 51.2 172.1Q50.6 171.5 50.3 171L50.3 171L42 159.7L42 180.1Q42 181.7 41.8 183.2Q41.5 184.7 40.1 185.6Q38.7 186.6 35.5 186.6M111.1 187.4L111.1 187.4Q105.8 187.4 101.3 185.5Q96.7 183.5 93.3 180Q89.9 176.5 87.9 171.9Q85.9 167.2 85.9 162L85.9 162Q85.9 156.6 87.8 151.8Q89.7 147.1 93.1 143.5Q96.5 140 100.9 137.9Q105.4 135.9 110.5 135.9L110.5 135.9Q115.7 135.9 120.3 137.9Q124.8 139.9 128.3 143.4Q131.7 146.9 133.6 151.6Q135.6 156.3 135.6 161.7L135.6 161.7Q135.6 167 133.7 171.7Q131.8 176.3 128.4 179.9Q125 183.4 120.6 185.4Q116.2 187.4 111.1 187.4M110.7 174.3L110.7 174.3Q113.1 174.3 115.3 173.4Q117.4 172.4 119.1 170.7Q120.7 169 121.6 166.7Q122.5 164.4 122.5 161.7L122.5 161.7Q122.5 159.1 121.5 156.8Q120.6 154.5 119 152.7Q117.4 151 115.3 150Q113.1 149 110.8 149L110.8 149Q108.4 149 106.2 150Q104.1 151 102.5 152.7Q100.9 154.5 100 156.8Q99 159.1 99 161.7L99 161.7Q99 164.3 100 166.6Q100.9 168.9 102.5 170.6Q104.1 172.4 106.2 173.4Q108.4 174.3 110.7 174.3M145.6 186.6L145.6 186.6Q142.4 186.6 141 185.6Q139.6 184.6 139.4 183.1Q139.1 181.6 139.1 180L139.1 180L139.1 143Q139.1 141.5 139.4 140Q139.6 138.5 141 137.5Q142.4 136.5 145.7 136.5L145.7 136.5L160.1 136.5Q162.8 136.5 165.9 137.6Q169.1 138.7 171.9 141Q174.7 143.3 176.5 146.8Q178.2 150.2 178.2 154.9L178.2 154.9Q178.2 158.2 177.3 161.1Q176.3 163.9 174.4 166.3Q172.5 168.6 169.8 170.4Q167.1 172.1 163.7 173.1L163.7 173.1L152.2 173.1L152.2 180.1Q152.2 181.6 151.9 183.1Q151.6 184.6 150.2 185.6Q148.9 186.6 145.6 186.6M175.6 184.9L175.6 184.9Q172.4 187.3 170.5 186.8Q168.6 186.4 166.5 183.5L166.5 183.5L153.3 165.6L168.2 163.7L177.1 175.7Q178.5 177.8 178.9 179.2Q179.3 180.6 178.5 181.9Q177.7 183.2 175.6 184.9M152.2 149.6L152.2 160.1L160.1 160.1Q160.7 160.1 161.6 159.8Q162.5 159.6 163.3 159Q164.1 158.4 164.6 157.4Q165.1 156.4 165.1 154.8L165.1 154.8Q165.1 153.3 164.4 152.2Q163.7 151 162.5 150.3Q161.3 149.6 159.9 149.6L159.9 149.6L152.2 149.6M215.4 186.6L189.1 186.6Q185.8 186.6 184.5 185.7Q183.1 184.7 182.8 183.2Q182.5 181.6 182.5 180.1L182.5 180.1L182.5 143Q182.5 139.3 184 137.9Q185.5 136.5 189.3 136.5L189.3 136.5L215.5 136.5Q217.1 136.5 218.6 136.8Q220.1 137.1 221 138.5Q222 139.8 222 143.1L222 143.1Q222 146.3 221 147.7Q220.1 149 218.6 149.3Q217.1 149.6 215.4 149.6L215.4 149.6L195.6 149.6L195.6 156L208.9 156Q210.5 156 211.8 156.2Q213.1 156.5 213.9 157.6Q214.7 158.8 214.7 161.7L214.7 161.7Q214.7 164.4 213.9 165.6Q213.1 166.7 211.8 167Q210.4 167.2 208.7 167.2L208.7 167.2L195.6 167.2L195.6 173.5L215.5 173.5Q217.1 173.5 218.6 173.8Q220.1 174.1 221 175.5Q222 176.8 222 180.1L222 180.1Q222 183.4 221 184.7Q220.1 186.1 218.6 186.4Q217.1 186.6 215.4 186.6L215.4 186.6\"/><clipPath id=\"omB6\"><use href=\"#omB4\"/></clipPath><clipPath id=\"omB7\"><use href=\"#omB5\"/></clipPath><path id=\"omB8\" d=\"M-31 -9.9L-17.4 -24.8L17.4 -24.8L31 -9.9L0 24.8Z\"/><clipPath id=\"omB9\"><use href=\"#omB8\"/></clipPath><path id=\"omBa\" d=\"M-31 -9.9L-17.4 -24.8L17.4 -24.8L31 -9.9L0 24.8Z\"/><clipPath id=\"omBb\"><use href=\"#omBa\"/></clipPath><path id=\"omBc\" d=\"M-3.7 -37.8h7.4a4 4 0 0 1 4 4v1.6a4 4 0 0 1 -4 4h-7.4a4 4 0 0 1 -4 -4v-1.6a4 4 0 0 1 4 -4Z\"/><clipPath id=\"omBd\"><use href=\"#omBc\"/></clipPath><radialGradient id=\"omBe\" gradientUnits=\"userSpaceOnUse\" cx=\"-9.6\" cy=\"-12.8\" r=\"41.6\"><stop offset=\"0\" stop-color=\"#5a6078\"/><stop offset=\"0.5\" stop-color=\"#262a3e\"/><stop offset=\"1\" stop-color=\"#0d0f1c\"/></radialGradient><path id=\"omBf\" d=\"M-32 0a32 32 0 1 0 64 0a32 32 0 1 0 -64 0Z\"/><clipPath id=\"omBg\"><use href=\"#omBf\"/></clipPath><radialGradient id=\"omBh\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#ffb02e\" stop-opacity=\"0.9\"/><stop offset=\"0.45\" stop-color=\"#ffb02e\" stop-opacity=\"0.36000000000000004\"/><stop offset=\"1\" stop-color=\"#ffb02e\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"250\" height=\"350\" fill=\"url(#omB0)\"/><path d=\"M125 262L504.5 281.9 497.8 335.7ZM125 262L483.5 388 461.9 437.7ZM125 262L433.5 483.9 398.8 525.5ZM125 262L358.5 561.8 313.4 592ZM125 262L264.6 615.4 212.8 631.7ZM125 262L159.3 640.4 105.1 641.5ZM125 262L51.3 634.8 -1 620.5ZM125 262L-50.7 598.9 -96.9 570.5ZM125 262L-138.5 535.8 -174.8 495.5ZM125 262L-205 450.4 -228.4 401.6ZM125 262L-244.7 349.8 -253.4 296.3ZM125 262L-254.5 242.1 -247.8 188.3ZM125 262L-233.5 136 -211.9 86.3ZM125 262L-183.5 40.1 -148.8 -1.5ZM125 262L-108.5 -37.8 -63.4 -68ZM125 262L-14.6 -91.4 37.2 -107.7ZM125 262L90.7 -116.4 144.9 -117.5ZM125 262L198.7 -110.8 251 -96.5ZM125 262L300.7 -74.9 346.9 -46.5ZM125 262L388.5 -11.8 424.8 28.5ZM125 262L455 73.6 478.4 122.4ZM125 262L494.7 174.2 503.4 227.7Z\" fill=\"#9a7bff\" opacity=\"0.16\"/><ellipse cx=\"200\" cy=\"262\" rx=\"90\" ry=\"90\" fill=\"url(#omB1)\"/><g transform=\"rotate(-6 125 120)\"><use href=\"#omB4\" fill=\"#0b0530\" stroke=\"#0b0530\" stroke-width=\"12\" stroke-linejoin=\"round\" transform=\"translate(0 6)\"/><use href=\"#omB5\" fill=\"#0b0530\" stroke=\"#0b0530\" stroke-width=\"12\" stroke-linejoin=\"round\" transform=\"translate(0 6)\"/><use href=\"#omB4\" fill=\"#0b0530\" stroke=\"#0b0530\" stroke-width=\"12\" stroke-linejoin=\"round\" transform=\"translate(0 3.5)\"/><use href=\"#omB5\" fill=\"#0b0530\" stroke=\"#0b0530\" stroke-width=\"12\" stroke-linejoin=\"round\" transform=\"translate(0 3.5)\"/><use href=\"#omB4\" fill=\"#0b0530\" stroke=\"#0b0530\" stroke-width=\"12\" stroke-linejoin=\"round\" transform=\"translate(0 1)\"/><use href=\"#omB5\" fill=\"#0b0530\" stroke=\"#0b0530\" stroke-width=\"12\" stroke-linejoin=\"round\" transform=\"translate(0 1)\"/><use href=\"#omB4\" fill=\"#0b0530\" stroke=\"#0b0530\" stroke-width=\"12\" stroke-linejoin=\"round\"/><use href=\"#omB5\" fill=\"#0b0530\" stroke=\"#0b0530\" stroke-width=\"12\" stroke-linejoin=\"round\"/><g transform=\"translate(0)\"><g clip-path=\"url(#omB6)\"><use href=\"#omB4\" fill=\"#fff\"/><use href=\"#omB4\" fill=\"url(#omB2)\" stroke=\"none\" transform=\"translate(0.8 2.2)\"/></g></g><g transform=\"translate(0)\"><g clip-path=\"url(#omB7)\"><use href=\"#omB5\" fill=\"#fff\"/><use href=\"#omB5\" fill=\"url(#omB3)\" stroke=\"none\" transform=\"translate(0.8 2.2)\"/></g></g></g><path d=\"M21 304a104 11 0 1 0 208 0a104 11 0 1 0 -208 0Z\" fill=\"#05031a\" opacity=\".5\"/><g transform=\"translate(50 270) rotate(-6)\"><use href=\"#omB8\" fill=\"#25d9b8\"/><g clip-path=\"url(#omB9)\"><path d=\"M-31 -9.9L-17.4 -24.8L-11.2 -9.9Z\" fill=\"#b8fff0\"/><path d=\"M-17.4 -24.8L17.4 -24.8L11.2 -9.9L-11.2 -9.9Z\" fill=\"#fff\" opacity=\".55\"/><path d=\"M-31 -9.9L-11.2 -9.9L0 24.8Z\" fill=\"#b8fff0\" opacity=\".75\"/><path d=\"M11.2 -9.9L31 -9.9L0 24.8Z\" fill=\"#0c8a80\"/><path d=\"M17.4 -24.8L31 -9.9L11.2 -9.9Z\" fill=\"#0c8a80\" opacity=\".5\"/></g><use href=\"#omB8\" fill=\"none\" stroke=\"#170f1d\" stroke-width=\"5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><g transform=\"translate(118 270) rotate(5)\"><use href=\"#omBa\" fill=\"#f746b4\"/><g clip-path=\"url(#omBb)\"><path d=\"M-31 -9.9L-17.4 -24.8L-11.2 -9.9Z\" fill=\"#ffc4ee\"/><path d=\"M-17.4 -24.8L17.4 -24.8L11.2 -9.9L-11.2 -9.9Z\" fill=\"#fff\" opacity=\".55\"/><path d=\"M-31 -9.9L-11.2 -9.9L0 24.8Z\" fill=\"#ffc4ee\" opacity=\".75\"/><path d=\"M11.2 -9.9L31 -9.9L0 24.8Z\" fill=\"#96186f\"/><path d=\"M17.4 -24.8L31 -9.9L11.2 -9.9Z\" fill=\"#96186f\" opacity=\".5\"/></g><use href=\"#omBa\" fill=\"none\" stroke=\"#170f1d\" stroke-width=\"5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M206 232C216 212 232 222 224 204\" fill=\"none\" stroke=\"#170f1d\" stroke-width=\"10\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M206 232C216 212 232 222 224 204\" fill=\"none\" stroke=\"#e8b56a\" stroke-width=\"4.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g transform=\"translate(192 266)\"><g transform=\"rotate(26)\"><use href=\"#omBc\" fill=\"#4b5069\"/><g clip-path=\"url(#omBd)\"><path d=\"M-5.7 -37.8h1.8a2 2 0 0 1 2 2v5.6a2 2 0 0 1 -2 2h-1.8a2 2 0 0 1 -2 -2v-5.6a2 2 0 0 1 2 -2Z\" fill=\"#7c83a3\"/></g><use href=\"#omBc\" fill=\"none\" stroke=\"#170f1d\" stroke-width=\"4.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><use href=\"#omBf\" fill=\"url(#omBe)\"/><g clip-path=\"url(#omBg)\"><path d=\"M-19.8 -15.4a7.7 4.2 0 1 0 15.4 0a7.7 4.2 0 1 0 -15.4 0Z\" fill=\"#fff\" opacity=\".75\"/><path d=\"M-16 23.68A28.8 28.8 0 0 0 27.52 3.2\" fill=\"none\" stroke=\"#ff8a1d\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\".8\"/></g><use href=\"#omBf\" fill=\"none\" stroke=\"#170f1d\" stroke-width=\"5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-16.6 0a6.4 7.7 0 1 0 12.8 0a6.4 7.7 0 1 0 -12.8 0ZM3.8 0a6.4 7.7 0 1 0 12.8 0a6.4 7.7 0 1 0 -12.8 0Z\" fill=\"#ff8a1d\"/><path d=\"M-11.4 1.3a2.7 4.8 0 1 0 5.4 0a2.7 4.8 0 1 0 -5.4 0ZM5.9 1.3a2.7 4.8 0 1 0 5.4 0a2.7 4.8 0 1 0 -5.4 0Z\" fill=\"#170f1d\"/><path d=\"M-19.84 -10.88L-3.2 -4.16M19.84 -10.88L3.2 -4.16\" fill=\"none\" stroke=\"#ff8a1d\" stroke-width=\"3.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><ellipse cx=\"222\" cy=\"204\" rx=\"36.4\" ry=\"36.4\" fill=\"url(#omBh)\"/><path d=\"M222 190L224.2 198.1L231 193.3L227.5 200.9L235.8 201.6L228.2 205.1L234.1 211L226 208.8L226.8 217.2L222 210.3L217.2 217.2L218 208.8L209.9 211L215.8 205.1L208.2 201.6L216.5 200.9L213 193.3L219.8 198.1Z\" fill=\"#ff7a1d\" stroke=\"#170f1d\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M225.2 195.3L224.7 200.8L230 199.4L226.1 203.3L231.1 205.6L225.6 206.1L227.9 211.1L223.4 207.9L222 213.2L220.6 207.9L216.1 211.1L218.4 206.1L212.9 205.6L217.9 203.3L214 199.4L219.3 200.8L218.8 195.3L222 199.8Z\" fill=\"#ffe45a\"/><path d=\"M218.6 204a3.4 3.4 0 1 0 6.7 0a3.4 3.4 0 1 0 -6.7 0Z\" fill=\"#fff\"/><path d=\"M34 214Q35 221 42 222Q35 223 34 230Q33 223 26 222Q33 221 34 214ZM150 226Q150.7 231.3 156 232Q150.7 232.7 150 238Q149.3 232.7 144 232Q149.3 231.3 150 226Z\" fill=\"#fff\"/><rect x=\"4\" y=\"4\" width=\"242\" height=\"342\" rx=\"21\" fill=\"none\" stroke=\"#4a3a9e\" stroke-width=\"8\"/></svg>";

;
/* ==== games/one-more/pieces.js ==== */
/* =====================================================================
   One More…: the physical pieces in the box, the way Tabletop Simulator sees them (SPEC 3.8).
   Made from the game's own data (GAME_DATA.deck), so the pieces always match the rules. Nothing here changes play:
   the rules still count cards as numbers 0 .. 43; uidOf() says which physical card each number is.
   pieces.csv is the same list as a sheet (id, deck, count, name, back + colour); a test fails if they ever differ.
   ===================================================================== */
const OneMorePieces = (() => {
  const D = GAME_DATA.deck, C = TL.components;
  // The four gem colours, in the order the game draws them (a gem's colour is its number mod 4). Same tones as the screen.
  const COLOURS = [
    { id: 'teal', name: 'Teal gem', tones: ['#c9fff6', '#3df2d0', '#12b39c', '#08766f'] },
    { id: 'pink', name: 'Pink gem', tones: ['#ffd1f0', '#ff5cc4', '#c8179a', '#800a62'] },
    { id: 'gold', name: 'Gold gem', tones: ['#fff0bd', '#ffc24a', '#e08a0f', '#94520a'] },
    { id: 'blue', name: 'Blue gem', tones: ['#d3e8ff', '#5eaaff', '#2b6fe0', '#173f9c'] },
  ];
  if (D.colours > COLOURS.length) throw new Error('one-more: pieces.js draws ' + COLOURS.length + ' gem colours, the data asks for ' + D.colours);
  const gemsOf = k => Math.floor((D.gems - 1 - k) / D.colours) + 1;          // how many of the numbers 0 .. gems-1 have colour k

  // ---- the sheet (CSV, the required columns first) ----
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'colour']]
    .concat(COLOURS.slice(0, D.colours).map((c, k) => ['gem-' + c.id, 'mine', gemsOf(k), c.name, 'back', c.id]))
    .concat([['boom', 'mine', D.booms, 'Bomb', 'back', '']]));
  const components = C.fromRows(TL.csv.components(csv, { name: 'one-more/pieces.csv', columns: { colour: 'text' } }), {
    kind: 'card', size: 'poker',
    extra: r => ({ face: r.colour ? 'gem' : 'boom', colour: r.colour || undefined }),
  });

  // ---- the drawings (63 x 88 mm, drawn on the screen's own 100-unit gem and bomb shapes) ----
  const frame = (fill, edge, inner) => `<rect x="1" y="1" width="61" height="86" rx="5" fill="${fill}" stroke="${edge}" stroke-width="2"/>${inner}`;
  const gemArt = ([a, b, d, e]) =>
    `<polygon points="25,20 75,20 62,42 38,42" fill="${a}"/><polygon points="25,20 38,42 5,42" fill="${b}"/><polygon points="75,20 95,42 62,42" fill="${d}"/>` +
    `<polygon points="5,42 38,42 50,92" fill="${d}"/><polygon points="38,42 62,42 50,92" fill="${b}"/><polygon points="62,42 95,42 50,92" fill="${e}"/>` +
    `<path d="M50 20 L38 42 M50 20 L62 42 M50 42 L50 92" stroke="#ffffff" stroke-opacity=".4" stroke-width="1.2" fill="none"/>` +
    `<polygon points="25,20 75,20 95,42 50,92 5,42" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<polygon points="30,24 40,24 34,36" fill="#ffffff" fill-opacity=".7"/>`;
  const bombArt = `<circle cx="46" cy="60" r="31" fill="#171029"/><circle cx="41" cy="55" r="23" fill="#261a45"/><ellipse cx="35" cy="47" rx="9" ry="6" fill="#ffffff" fill-opacity=".35" transform="rotate(-30 35 47)"/>` +
    `<rect x="55" y="22" width="16" height="13" rx="3" fill="#4a3a63" transform="rotate(35 63 28)"/><path d="M68 24 Q80 20 79 10" stroke="#e8c27a" stroke-width="3.5" fill="none" stroke-linecap="round"/>` +
    `<circle cx="79" cy="10" r="8" fill="#ffb347" opacity=".55"/><polygon points="79,1 82,8 90,10 82,12 79,19 76,12 68,10 76,8" fill="#fff6c8"/>`;
  const inBox = (x, y, w, art) => `<g transform="translate(${x} ${y}) scale(${w / 100})">${art}</g>`;
  const faces = {
    gem: c => {
      const t = COLOURS.find(x => x.id === c.colour).tones;
      return C.svg(c, `<defs><radialGradient id="g" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="${t[1]}" stop-opacity=".45"/><stop offset="1" stop-color="#0e0a2d" stop-opacity="0"/></radialGradient></defs>` +
        frame('#1b1446', t[1], `<rect x="2" y="2" width="59" height="84" rx="4.5" fill="url(#g)"/>${inBox(7.5, 17, 48, gemArt(t))}`));
    },
    boom: c => C.svg(c, `<defs><radialGradient id="b" cx="50%" cy="46%" r="62%"><stop offset="0" stop-color="#ffd37a"/><stop offset=".34" stop-color="#ff7a1c"/><stop offset=".74" stop-color="#8f2200"/><stop offset="1" stop-color="#2b0700"/></radialGradient></defs>` +
      frame('url(#b)', '#ffcf8a', `${inBox(5, 10, 53, bombArt)}<text x="31.5" y="80" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="9" letter-spacing="1" fill="#3a0d00">BOMB</text>`)),
    back: TL.parts.back('back', { look: 'picture', picture: CARD_BACK }).faces.back,          // (back.js: the same picture as on the screen)
  };

  // ---- the table (millimetres from the centre; seats face in) ----
  // (label, face, region, hidden and empty are for the screen: engine/tabletop.js draws the zones from them)
  const layout = {
    table: [700, 500],
    zones: {
      draw: { kind: 'pile', at: [-45, 0], label: 'Dig' },                                   // the shuffled deck, face down
      dug: { kind: 'row', at: [0, 80], label: 'This turn', empty: 'Tap the pile to dig' }, // what the player whose turn it is has dug this turn, face up
      'boom-pile': { kind: 'pile', at: [45, 0], face: 'up', label: 'Discard pile', count: true }, // booms drawn and the gems lost with them, face up
      out: { kind: 'area', at: [200, 0], hidden: true },                                   // booms taken out of the game at a refresh
      saved: { kind: 'pile', owner: 'seat', at: [0, 60], face: 'up', label: 'Saved', count: true },   // each player's saved gems, face up
    },
    setup: [{ deck: 'mine', zone: 'draw', faceDown: true }],
  };

  // Which physical card a number in the game's state is: gems by colour, then their order; booms after them.
  const uidOf = n => (n < D.gems ? C.uid('gem-' + COLOURS[n % D.colours].id, Math.floor(n / D.colours) + 1) : C.uid('boom', n - D.gems + 1));
  return { csv, components, faces, layout, uidOf };
})();

;
/* ==== games/one-more/theme.js ==== */
/* One More…: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const OneMoreTheme = String.raw`
.t-root { color: var(--text); background: var(--bg0); touch-action: manipulation; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, Segoe UI, Roboto, sans-serif; }
.view { position: absolute; inset: 0; } .cards { z-index: 5; } .h1 { font-size: 34px; font-weight: 700; letter-spacing: .3px; margin: 0 0 6px; } .n { font-weight: 700; }
.calm .t-in, .calm .t-loose > * { transition-duration: .01s; transition-delay: 0s; } .calm, .calm * { animation: none; }
.t-root { --bg0: #05040f; --bg1: #0b0824; --bg2: #15103a; --violet: #7d5cff; --violet2: #a58bff; --line: rgba(150,128,255,.22); --text: #efeaff; --dim: #9d93c9; --faint: #6f66a3; --spark: #ff7a1c; --spark2: #ffb347; --teal: #3df2d0; --magenta: #ff5cc4; --amber: #ffc24a; --panel: rgba(24,18,66,.78); --cw: 100px; --ch: 140px; --sc: 44px; --pw: 56px; --ph: 78px; }
.cave { position: absolute; inset: 0; pointer-events: none; overflow: hidden; background: radial-gradient(ellipse 90% 55% at 50% -8%, rgba(120,80,255,.34), transparent 70%), radial-gradient(ellipse 55% 40% at 8% 104%, rgba(61,242,208,.13), transparent 70%), radial-gradient(ellipse 55% 40% at 95% 100%, rgba(255,92,196,.13), transparent 70%), linear-gradient(#0b0825, #05040f 80%); }
.cave svg { position: absolute; left: 0; width: 100%; display: block; }
.teeth > svg { top: -2px; height: 15%; min-height: 60px; fill: #04030c; filter: drop-shadow(0 6px 14px rgba(125,92,255,.28)); }
.floor > svg { bottom: -2px; height: 11%; min-height: 40px; fill: #04030c; }
.mote { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #c9b8ff; opacity: .0; animation: dust 9s ease-in-out infinite; }
@keyframes dust { 0%,100% { opacity: 0; transform: translateY(0); } 35% { opacity: .5; } 70% { opacity: .15; transform: translateY(-34px); } }
.stage { position: absolute; inset: 0; display: grid; grid-template-rows: auto minmax(0,1fr); gap: 8px; padding: calc(env(safe-area-inset-top) + 8px) calc(env(safe-area-inset-right) + 10px) calc(env(safe-area-inset-bottom) + 10px) calc(env(safe-area-inset-left) + 10px); }
.topbar { display: flex; align-items: flex-start; gap: 10px; } .topbar > .mbtn { margin-top: calc((var(--bar) - var(--menu)) / 2); } .topbar > .seats { flex: 1 1 0; min-width: 0; grid-auto-rows: var(--bar); }
.mbtn { border-radius: 50%; background: rgba(30,22,80,.7); border: 1px solid var(--line); color: var(--dim); line-height: 1; display: grid; place-items: center; z-index: 2; }
.seats.tight .seat { padding: 6px 7px; gap: 6px; }
.seats.tight .nm { font-size: 11px; }
.seats.tight .sub { display: none; }
.seats { display: grid; gap: 8px; grid-template-columns: repeat(var(--cols), minmax(0,1fr)); }
.seats.n2 { --cols: 2; }
.seats.n3 { --cols: 3; }
.seats.n4 { --cols: 4; }
.seats.n5 { --cols: 5; }
.seats.n6 { --cols: 6; }
@media (max-aspect-ratio: 1/1) { .seats.n4 { --cols: 2; } .seats.n5, .seats.n6 { --cols: 3; } }
.seat { position: relative; display: flex; align-items: center; gap: 10px; padding: 6px 10px; min-width: 0; border-radius: 16px; background: linear-gradient(160deg, rgba(36,28,92,.82), rgba(14,10,42,.9)); border: 1.5px solid rgba(150,128,255,.16); opacity: .78; transition: border-color .3s, box-shadow .3s, opacity .3s; }
.seat.cur { opacity: 1; border-color: var(--c); box-shadow: 0 0 0 1px var(--c), 0 0 26px -2px var(--c), inset 0 0 22px -8px var(--c); }
.pilezone { flex: none; width: var(--pw); height: var(--ph); border-radius: 10px; border: 1.5px dashed rgba(150,128,255,.2); }
.seat.can .pilezone { border-color: var(--c); border-style: solid; box-shadow: 0 0 14px -2px var(--c); animation: cue 1.6s ease-in-out infinite; }
@keyframes cue { 50% { box-shadow: 0 0 22px 0 var(--c); } }
.sinfo { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
.called { display: flex; align-items: baseline; gap: 8px; min-width: 0; } @media (max-width: 599px), (max-height: 599px) { .called { flex-direction: column; align-items: flex-start; gap: 1px; } .called > * { max-width: 100%; } } .nm { flex: 0 0 auto; max-width: 100%; font-weight: 700; font-size: 15px; color: var(--c); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.1; }
.sub { font-size: 12px; color: var(--dim); line-height: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.score { font-weight: 800; font-size: var(--sc); line-height: .95; color: #fff; font-variant-numeric: tabular-nums; font-family: ui-rounded, "SF Pro Rounded", -apple-system, system-ui, sans-serif; text-shadow: 0 0 20px var(--c), 0 2px 0 rgba(0,0,0,.4); white-space: nowrap; }
.score small { font-size: .34em; font-weight: 700; color: var(--dim); text-shadow: none; margin-left: 3px; }
.score.bump { animation: bump .32s ease-out; }
@keyframes bump { 0% { transform: scale(1); } 40% { transform: scale(1.22); } 100% { transform: scale(1); } }
.felt { position: relative; min-height: 0; display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 10px; padding: 12px; border-radius: 26px; background: radial-gradient(ellipse at 40% 45%, rgba(74,52,170,.34), rgba(10,8,34,.6) 72%); border: 1px solid var(--line); box-shadow: inset 0 0 70px rgba(0,0,0,.55), 0 0 44px rgba(90,60,220,.16); }
/* the left side is the gems dug, with Bank under them; the right side both piles, one above the other (Patrick, January 1, 2027) */
.dugside { display: flex; flex-direction: column; gap: 8px; min-width: 0; min-height: 0; } .piles { position: relative; display: flex; flex-direction: column; justify-content: flex-end; align-items: stretch; gap: 24px; min-height: 0; width: calc(var(--cw) + 24px); }
.zone { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.zdraw .well { border-color: rgba(150,128,255,.35); } .zdraw .well.held { border-color: transparent; }
/* the deck: the top card lies on whole cards, each a step lower, so their lower ends show as a stack (Patrick, January 1, 2027, of the thin lines there were: "a weird drawing glitch"). What lights up is the whole stack */
.stack { position: absolute; left: -2px; right: -2px; top: -2px; border-radius: calc(var(--cw) * .1); box-shadow: 0 10px 20px rgba(0,0,0,.5); } .under { position: absolute; left: 0; width: var(--cw); height: var(--ch); border-radius: calc(var(--cw) * .1); background: #4a3a9e; box-shadow: inset 0 -1px 0 #7a68d8, 0 1px 0 1px #0a0722; }
.zdraw.can .stack { box-shadow: 0 0 26px 2px rgba(255,150,40,.5); }
.zdraw.first .stack { animation: yours 1.1s ease-in-out infinite alternate; } .zdraw.first .zcount, .zdraw.first .zcount b { color: var(--c); }
@keyframes yours { from { box-shadow: 0 0 0 3px var(--c), 0 0 18px 2px var(--c); } to { box-shadow: 0 0 0 6px var(--c), 0 0 46px 12px var(--c); } }
.well { position: relative; flex: none; width: var(--cw); height: var(--ch); border-radius: calc(var(--cw) * .1); border: 2px dashed rgba(150,128,255,.25); }
.zdraw { align-items: stretch; justify-content: flex-end; gap: 0; padding: 0 12px; } .zdraw::before { content: ""; position: absolute; inset: -14px -12px -12px -22px; }
.zboom { flex-direction: row; align-items: center; justify-content: flex-start; gap: 17px; padding: 4px 4px 0 12px; } .zboom .well { width: calc(var(--cw) * var(--mini)); height: calc(var(--ch) * var(--mini)); }
.dsays { display: flex; flex-direction: column; gap: 2px; min-width: 0; color: var(--dim); } .zname { font-size: 13px; font-weight: 700; white-space: nowrap; } .dline { display: flex; align-items: baseline; gap: 5px; } .dn, .dsays .zcount b { font-size: 22px; line-height: 1.1; color: var(--text); font-weight: 800; font-variant-numeric: tabular-nums; } .dw, .zcount { font-size: 15px; white-space: nowrap; }
.pips { display: flex; gap: 4px; margin-top: 4px; }
.indeck .t-face { box-shadow: 0 1px 0 1px #0a0722; }
/* the line on the deck: after the scores the biggest numbers there are */
.odds { position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; height: var(--odds); margin-top: 12px; border-radius: 16px; background: linear-gradient(180deg, #2a2070, #17104a); border: 2px solid rgba(165,139,255,.55); overflow: hidden; box-shadow: 0 8px 18px rgba(0,0,0,.45); }
.odd { display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 0; } .odd + .odd { border-left: 1px solid rgba(165,139,255,.3); } .pair { display: flex; align-items: center; gap: 5px; } .pair > .t-art, .pair > .t-art svg { display: block; width: calc(var(--on) * .72); height: calc(var(--on) * .72); }
.num { font-size: var(--on); line-height: 1; font-weight: 900; color: #fff; font-variant-numeric: tabular-nums; font-family: ui-rounded, "SF Pro Rounded", -apple-system, system-ui, sans-serif; text-shadow: 0 2px 0 rgba(0,0,0,.4); } .word { font-size: 15px; font-weight: 700; line-height: 1.15; color: var(--dim); }
.risk .num, .risk .word { color: var(--w); transition: color .35s; } .risk.hot { background: rgba(255,60,40,.2); } .risk.hot .num { text-shadow: 0 0 16px rgba(255,90,60,.9); }
.riffle .odds { animation: anew .6s ease-out; } @keyframes anew { 30% { transform: scale(1.1); filter: brightness(1.7); } }
.ztable { flex: 1 1 0; min-height: 0; border-radius: 20px; }
.bankbar { flex: none; display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
.narr { min-height: 50px; max-width: 100%; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 20px; font-weight: 700; line-height: 1.25; color: var(--text); text-shadow: 0 2px 8px #000; text-wrap: balance; }
.pip { width: 9px; height: 9px; border-radius: 50%; background: rgba(150,128,255,.18); transition: background .3s, box-shadow .3s; }
.pip.lit { background: var(--spark); box-shadow: 0 0 9px 1px var(--spark); }
.riffle .well { animation: riffle .6s ease-in-out; }
@keyframes riffle { 25% { transform: rotate(-3deg) scale(1.04); } 60% { transform: rotate(3deg) scale(1.04); } }
.ztable.has { box-shadow: inset 0 0 40px -10px rgba(255,194,74,.28); }
.t-face, .facecard { position: absolute; inset: 0; border-radius: calc(var(--cw) * .1); overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; box-shadow: 0 2px 0 rgba(0,0,0,.45), 0 8px 16px rgba(0,0,0,.5); }
.t-face.back { transform: rotateY(180deg); background: #4a3a9e var(--pic-back) center / 100% 100% no-repeat; }
.t-face.front, .facecard { background: radial-gradient(ellipse at 50% 42%, var(--gl) 0, transparent 66%), linear-gradient(165deg, #261c60, #0e0a2d 78%); border: calc(var(--cw) * .03) solid var(--edge); }
.s-gem { position: absolute; left: 12%; top: 15%; width: 76%; filter: drop-shadow(0 0 calc(var(--cw) * .07) var(--edge)); }
.s-sparkle { position: absolute; left: 20%; top: 18%; width: 18%; height: 18%; background: radial-gradient(circle, #fff, transparent 70%); opacity: .0; animation: glint 4.4s ease-in-out infinite; }
@keyframes glint { 0%,70%,100% { opacity: 0; transform: scale(.4); } 82% { opacity: .95; transform: scale(1.1); } }
.c0 { --gl: rgba(61,242,208,.4); --edge: #3df2d0; }
.c1 { --gl: rgba(255,92,196,.4); --edge: #ff5cc4; }
.c2 { --gl: rgba(255,194,74,.4); --edge: #ffc24a; }
.c3 { --gl: rgba(94,170,255,.42); --edge: #5eaaff; }
.boom .front, .boom .facecard { background: radial-gradient(circle at 50% 46%, #ffd37a 0, #ff7a1c 34%, #8f2200 74%, #2b0700 100%); border: calc(var(--cw) * .03) solid #ffcf8a; }
.boom .s-bomb { position: absolute; left: 8%; top: 12%; width: 84%; }
.boom .s-lbl { position: absolute; left: 0; right: 0; bottom: 5%; text-align: center; font-weight: 900; font-size: calc(var(--cw) * .15); letter-spacing: 1.5px; color: #3a0d00; text-shadow: 0 1px 0 rgba(255,220,160,.6); }
.fuse { transform-origin: 79px 10px; animation: fuse .5s ease-in-out infinite alternate; }
@keyframes fuse { from { transform: scale(.8) rotate(-12deg); opacity: .8; } to { transform: scale(1.25) rotate(14deg); opacity: 1; } }
.s-ash { position: absolute; inset: 0; background: rgba(12,9,32,.62); opacity: 0; transition: opacity .3s; pointer-events: none; }
.lost .s-ash { opacity: 1; }
.lost .s-gem { filter: grayscale(1) brightness(.7); }
.atrisk .front { box-shadow: 0 0 0 2px rgba(255,194,74,.55), 0 0 20px rgba(255,194,74,.38), 0 8px 16px rgba(0,0,0,.5); }
.bang > .t-in { animation: bang .75s cubic-bezier(.2,1.3,.4,1) backwards; }
@keyframes bang { 0% { scale: .6; } 38% { scale: 1.38; } 100% { scale: 1.08; } }
.boom.up .front { box-shadow: 0 0 0 2px rgba(255,160,60,.6), 0 0 34px rgba(255,110,20,.75), 0 8px 16px rgba(0,0,0,.5); }
.banner { position: absolute; top: 4px; left: 0; width: 100%; z-index: 7; text-align: center; pointer-events: none; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.banner .big { animation-delay: .28s; font-size: clamp(40px, 10vmin, 104px); font-weight: 900; letter-spacing: 3px; line-height: 1; color: #fff3da; font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; background: linear-gradient(#fff3c4, #ffa43a 55%, #ff5a10); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 22px rgba(255,110,20,.8)) drop-shadow(0 4px 0 rgba(60,10,0,.6)); animation: boomtext .6s cubic-bezier(.2,1.4,.4,1) backwards; }
@keyframes boomtext { 0% { transform: scale(.3) rotate(-6deg); opacity: 0; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
@media (max-height: 520px) { .banner { flex-direction: row; flex-wrap: wrap; justify-content: center; align-items: center; gap: 4px 14px; } .banner .big { font-size: 34px; } }
.flash { position: absolute; inset: 0; background: radial-gradient(circle at var(--fx, 50%) var(--fy, 50%), rgba(255,246,214,.95), rgba(255,140,40,.55) 28%, transparent 68%); animation: flash .65s ease-out forwards; }
@keyframes flash { from { opacity: 1; } to { opacity: 0; } }
.spark { width: 8px; height: 8px; margin: -4px; border-radius: 50%; background: radial-gradient(circle, #fff6c8, #ff8a1f 60%, transparent 72%); animation: spark .8s cubic-bezier(.1,.7,.3,1) forwards; }
@keyframes spark { from { transform: translate(0,0) scale(1.3); opacity: 1; } to { transform: translate(var(--dx), var(--dy)) scale(.1); opacity: 0; } }
.page { position: absolute; inset: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; overscroll-behavior: contain; padding: calc(env(safe-area-inset-top) + 22px) calc(env(safe-area-inset-right) + 18px) calc(env(safe-area-inset-bottom) + 28px) calc(env(safe-area-inset-left) + 18px); }
.inner { max-width: 680px; margin: 0 auto; }
.back { display: inline-block; margin: -6px 0 10px; padding: 8px 0; color: var(--dim); font-size: 14px; text-decoration: none; }
.dim { color: var(--dim); font-size: 13px; }
.bigbtn { display: block; width: 100%; margin-top: 22px; padding: 17px; border-radius: 16px; background: linear-gradient(135deg, #8e6cff, #d25cff 70%, #ff5cc4); color: #fff; font-weight: 800; font-size: 20px; letter-spacing: .3px; box-shadow: 0 0 28px -4px rgba(170,100,255,.8), 0 5px 0 rgba(30,10,80,.7); }
.bigbtn:active { transform: translateY(3px); box-shadow: 0 0 22px -4px rgba(170,100,255,.8), 0 2px 0 rgba(30,10,80,.7); }
.bigbtn.alt { background: rgba(30,22,80,.8); border: 1px solid var(--line); box-shadow: 0 5px 0 rgba(0,0,0,.35); color: var(--text); }
.home { display: flex; align-items: center; justify-content: center; }
.hero { width: 100%; max-width: 560px; display: flex; flex-direction: column; align-items: center; text-align: center; }
.fan { position: relative; width: 300px; height: calc(var(--hh, 150px) + 30px); margin-bottom: 4px; }
.fan .hc { position: absolute; left: 50%; top: 18px; width: var(--hw, 108px); height: var(--hh, 150px); margin-left: calc(var(--hw, 108px) / -2); transform-origin: 50% 120%; transform: rotate(var(--r)) translateX(var(--x)); animation: floaty 5s ease-in-out infinite; animation-delay: var(--d); }
@keyframes floaty { 50% { translate: 0 -8px; } }
.fan .facecard { backface-visibility: visible; -webkit-backface-visibility: visible; --cw: var(--hw, 108px); }
.logo { margin: 8px 0 0; font-size: clamp(54px, 13vmin, 110px); line-height: .95; font-weight: 900; letter-spacing: -1px; font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; white-space: nowrap; }
.logo .w { background: linear-gradient(95deg, #b8fff5, #b79bff 50%, #ff8ad6); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 24px rgba(125,92,255,.6)); }
.logo .dots { color: var(--spark); text-shadow: 0 0 18px var(--spark); animation: fusepulse 1.2s ease-in-out infinite; margin-left: 2px; }
@keyframes fusepulse { 50% { opacity: .55; text-shadow: 0 0 6px var(--spark); } }
.tag { color: var(--dim); font-size: 17px; margin: 10px 0 20px; }
.mode { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; max-width: 360px; margin-top: 12px; padding: 17px 20px; border-radius: 18px; background: rgba(30,22,80,.75); border: 1.5px solid var(--line); font-weight: 800; font-size: 22px; box-shadow: 0 5px 0 rgba(0,0,0,.4); }
.mode.primary { background: linear-gradient(135deg, #8e6cff, #d25cff 70%, #ff5cc4); border-color: transparent; box-shadow: 0 0 34px -4px rgba(170,100,255,.85), 0 5px 0 rgba(30,10,80,.7); }
.mode:active { transform: translateY(3px); }

.libback { background: rgba(20,10,48,.75); border-color: #7affe6; color: #f1ecff; }
@media (max-height: 560px) { .fan { transform: scale(.7); margin: -24px 0; } .tag { margin: 4px 0 8px; } .mode { padding: 11px 16px; font-size: 19px; } }
.modes2 { display: flex; gap: 10px; width: 100%; max-width: 360px; margin-top: 12px; }
.modes2 .mode { margin-top: 0; flex: 1 1 0; min-width: 0; max-width: none; padding-left: 8px; padding-right: 8px; }
.mode.armed { background: linear-gradient(135deg, #ff7a1c, #e0261c); border-color: transparent; }
.mode.two { flex-direction: column; gap: 4px; max-width: none; padding: 24px 20px; }
.mode.two b { font-size: 26px; }
.mode.two small { font-size: 16px; font-weight: 600; opacity: .85; }
.mode.vs { gap: 12px; } .mode.vs:active { transform: none; } .vs .lead { font-size: 26px; }
.t-pick > .t-button { font-weight: 700; color: var(--text); background: rgba(96,76,214,.28); border: 1.5px solid rgba(165,139,255,.35); } .t-pick > .t-button.on { background: linear-gradient(120deg, #7d5cff, #b45cff); border-color: #e3d6ff; box-shadow: 0 0 14px rgba(165,139,255,.55); } .t-ask { background: rgba(16,12,48,.82); border-color: var(--line); }
@media (max-width: 480px) { .mode.vs { padding-left: 12px; padding-right: 12px; } }
.pic { --face: clamp(40px, var(--ph), 64px); } @media (max-width: 480px) { .seat > .pic { position: absolute; bottom: -4px; right: -2px; --face: 32px; } .seat { padding: 6px 7px; gap: 7px; } .nm { font-size: 14px; } .sub { font-size: 10.5px; } } .panel.t-rival { max-width: 380px; }
.bankbtn { pointer-events: auto; min-width: 170px; min-height: 60px; padding: 8px 28px; border-radius: 18px; font-size: 26px; font-weight: 900; color: #1c1410; background: linear-gradient(180deg, #7affe6, #2fd6b8); border: 3px solid #e9fff9; box-shadow: 0 5px 0 #0e6b5c, 0 0 24px -4px rgba(61,242,208,.7); display: flex; align-items: center; justify-content: center; gap: 10px; }
.bankbtn b { font-size: 30px; }
.bankbtn:disabled { opacity: .35; box-shadow: none; filter: saturate(.4); }
.bankbtn:not(:disabled):active { transform: translateY(3px); box-shadow: 0 2px 0 #0e6b5c; }
.scrim { position: absolute; inset: 0; background: rgba(4,3,18,.74); display: grid; place-items: center; padding: 16px; }
.panel { width: 100%; max-width: 640px; max-height: 100%; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; overscroll-behavior: contain; padding: 22px 22px 24px; border-radius: 24px; background: linear-gradient(170deg, rgba(34,26,96,.97), rgba(12,9,38,.98)); border: 1px solid var(--line); box-shadow: 0 20px 60px rgba(0,0,0,.7), 0 0 50px -10px rgba(125,92,255,.5); }
.how { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 10px; margin: 10px 0 6px; }
@media (max-width: 520px) { .how { grid-template-columns: 1fr; } }
.hcard { background: rgba(10,8,36,.6); border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; }
.hcard svg { width: 100%; height: 76px; display: block; }
.hcard .n { display: block; margin-top: 4px; }
.hcard .line { margin: 3px 0 0; font-size: 14px; color: var(--dim); line-height: 1.35; }
.panel p, .panel li { line-height: 1.45; font-size: 15px; }
.panel li { margin: 5px 0; }
.fine { margin-top: 14px; }
.fine summary { color: var(--dim); font-size: 14px; padding: 6px 0; }
.over { text-align: center; }
.over .h1 { font-size: clamp(30px, 6vmin, 46px); margin-bottom: 4px; }
.over .why { color: var(--dim); margin: 0 0 14px; font-size: 15px; }
.over .why.alone { color: var(--text); font-size: 22px; font-weight: 700; }
.places { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 8px 0 4px; }
.place { position: relative; padding: 14px 10px 12px; border-radius: 16px; background: rgba(10,8,36,.65); border: 1.5px solid var(--line); display: flex; flex-direction: column; gap: 4px; align-items: center; }
.place.win { border-color: var(--c); box-shadow: 0 0 0 1px var(--c), 0 0 30px -2px var(--c); background: linear-gradient(170deg, rgba(60,44,140,.55), rgba(12,9,38,.7)); }
.place .pn { font-weight: 700; color: var(--c); font-size: 16px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.place .ps { font-size: 54px; font-weight: 900; line-height: 1; font-variant-numeric: tabular-nums; text-shadow: 0 0 22px var(--c); font-family: ui-rounded, "SF Pro Rounded", system-ui, sans-serif; }
@media (max-height: 520px) { .panel.over { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 12px; padding: 12px 18px; } .panel.over > * { flex: 1 1 100%; margin: 0; } .panel.over > .bigbtn { flex: 1 1 30%; min-height: 50px; padding: 8px 12px; } .over .place { padding: 6px 10px; gap: 0; } .over .place .crown { position: absolute; left: 16px; top: 50%; margin-top: -12px; } .over .high { font-size: 16px; } }
.place .crown { font-size: 22px; height: 24px; line-height: 24px; } .place .there { position: absolute; right: 8px; top: 8px; --face: 50px; } @media (max-width: 480px), (max-height: 520px) { .place .there { right: 2px; top: 2px; --face: 36px; } }
.place .pl { font-size: 12px; color: var(--dim); text-transform: uppercase; letter-spacing: 1px; }
.next { color: var(--dim); font-size: 14px; margin: 12px 0 0; }
.over .high { color: #ffd45e; font-size: 17px; font-weight: 700; line-height: 1.35; margin: 12px 0 0; }
.confetti { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.bit { position: absolute; top: -30px; width: 14px; height: 18px; background: var(--c); clip-path: polygon(50% 0, 100% 32%, 50% 100%, 0 32%); opacity: .9; animation: fall var(--t) linear var(--d) infinite; }
@keyframes fall { to { transform: translateY(110vh) rotate(var(--rot)); } }
@media (max-width: 480px) { .score small { font-size: .24em; margin-left: 1px; } }
/* the parts of the table that the old page wrote by hand */
.scrim { z-index: 20; } .t-shade.scrim { background: rgba(4,3,18,.74); z-index: 40; } .t-sheet.panel { display: block; max-height: 100%; }
.back .arrow { display: inline; } .logo > .t-text { display: inline; } .fan .hc { z-index: 0; } .para, .hcard .line { font-size: 15px; line-height: 1.45; } .para { margin: 1em 0; } .panel .t-page ul { margin: 1em 0; }
.why, .next { font-size: 15px; line-height: 1.45; } .cards > .t-card { width: var(--cw); height: var(--ch); }
.t-face .t-art, .facecard .t-art { display: contents; } .mbtn { flex: none; }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.mode { min-height: 68px; font-size: 21px; } .bigbtn { display: block; width: 100%; max-width: 380px; margin-left: auto; margin-right: auto; min-height: 66px; } .back:not(.libback) { display: inline-flex; align-items: center; min-height: 52px; padding: 0 18px; margin: 0 0 12px; font-size: 18px; }
@media (min-width: 700px) { .inner { min-height: 100%; display: flex; flex-direction: column; justify-content: center; } .inner > .back { align-self: flex-start; } .inner > .mode.two { min-height: 120px; font-size: 26px; } }
.mode:not(.t-camp):not(.two):not(.vs) { flex-direction: column; gap: 2px; } .mode > small { font-size: 14px; font-weight: 600; opacity: .85; }
.inner .tagline { text-align: center; color: var(--dim); font-size: 18px; margin: 8px 0 14px; } .t-head .t-where { font-weight: 800; } .t-head > .mode { margin: 0; padding: 0 12px; min-height: 52px; font-size: 18px; } .inner > .t-head { width: 100%; margin-bottom: 12px; }
.t-level { border-radius: 18px; background: rgba(30,22,80,.75); border: 1.5px solid var(--line); color: var(--text); font-size: 21px; } .t-level.next { border-color: var(--violet2); background: rgba(74,54,170,.8); box-shadow: 0 0 24px -4px rgba(170,100,255,.7); } .t-level-art svg { width: 100%; height: 100%; }
.inner.t-paged .t-ladder { width: 100%; } @media (min-width: 700px) and (min-height: 900px) { .inner.t-paged .t-ladder { gap: 16px; } .inner.t-paged .t-ladder > .t-level { min-height: 140px; font-size: 30px; gap: 22px; padding: 10px 28px 10px 18px; } }
@media (max-width: 480px) { .felt { padding: 8px; gap: 6px; } .piles { width: calc(var(--cw) + 12px); } .zdraw { padding: 0 6px; } .zdraw::before { inset: -14px -10px -12px -12px; } .zboom { padding: 2px 0 0 4px; gap: 7px; } .zname { font-size: 12px; } .dn, .dsays .zcount b { font-size: 18px; } .dw, .zcount { font-size: 13px; } .pips { gap: 3px; } .pip { width: 7px; height: 7px; } .narr { order: -1; min-height: 60px; font-size: 16px; } .bankbtn { min-width: 0; width: 100%; max-width: 190px; padding: 8px 10px; } .word { font-size: 13px; } }
@media (min-aspect-ratio: 1/1) { .n5 .pic, .n6 .pic { position: absolute; top: 0; right: 0; --face: 32px; } }
@media (min-width: 600px) and (min-height: 600px) { .zname { font-size: 15px; } .dn, .dsays .zcount b { font-size: 28px; } .dw, .zcount { font-size: 17px; } .pip { width: 11px; height: 11px; } .pips { gap: 5px; } .word { font-size: 17px; } }
/* an iPhone held sideways: what happened stands beside Bank */
@media (max-height: 520px) { .stage { gap: 6px; } .odds { margin-top: 6px; border-radius: 12px; } .felt { padding: 8px 12px; } .piles { gap: 8px; width: 132px; } .zdraw { padding: 0 6px; } .zdraw > .well { align-self: center; } .odd .pair > .t-art { display: none; } .zname, .pips { display: none; } .zboom { padding-top: 0; } .bankbar { flex-direction: row; justify-content: center; } .narr { order: -1; min-height: 0; flex: 1 1 0; font-size: 16px; } .bankbtn { min-height: 52px; } .pair { gap: 3px; } .word { font-size: 12px; line-height: 1; } .dsays .zcount b, .dn { font-size: 18px; } .dw, .zcount { font-size: 13px; } .zboom { gap: 8px; padding-left: 6px; } }
`;

;
/* ==== games/one-more/people.js ==== */
/* =====================================================================
   One More…: the rivals, five gem people (Patrick, January 2, 2027: "gem people or something, but not just a regular gem with a smiley face").
   Each is cut from a stone of its own, with a head, hair, clothes and something in hand: Pebble (a round little stone, hat, scarf and lantern), Flint (helmet and
   beard), Ruby (wild hair, goggles, pickaxe), Sapphire (tall and calm, a tiara), The Dragon (horns, fangs, its hoard).
   OneMorePeople.draw(id, mood) is the inside of a 100 x 100 SVG. mood: '', 'happy', 'smug', 'worried'. Nothing in it leans on the page, so the library's Rivals page can show it too.
   ===================================================================== */
const OneMorePeople = (() => {
  const INK = '#1a1026', mid = l => l.reduce((a, p) => [a[0] + p[0] / l.length, a[1] + p[1] / l.length], [0, 0]), pts = l => l.map(p => p.map(n => +n.toFixed(1)).join(',')).join(' ');
  const poly = (l, fill, more = '') => `<polygon points="${pts(l)}" fill="${fill}"${more}/>`, path = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
  const line = (d, c = INK, w = 3) => path(d, 'none', ` stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`), dot = (x, y, r, c = INK, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}"/>`;
  const edge = (l, w = 3) => poly(l, INK, ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`), flip = l => l.map(([x, y]) => [100 - x, y]).reverse();
  // a stone with a flat front: its sides are lit from the top left. T: four tones, light to dark
  function cut(out, T, k = .74, front = T[1], dy = 0) {
    const [cx, cy] = mid(out), inn = out.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k + dy]);
    return edge(out) + out.map((p, i) => { const j = (i + 1) % out.length, q = out[j], m = mid([p, q]), a = Math.atan2(m[1] - cy, m[0] - cx), lit = Math.cos(a + 2.2); return poly([p, q, inn[j], inn[i]], lit > .55 ? T[0] : lit > -.1 ? T[1] : lit > -.7 ? T[2] : T[3]); }).join('') + poly(inn, front);
  }
  // a splinter of crystal from a foot (two points) to a tip: one side light, one dark
  const shard = (a, b, tip, T, l = 1, r = 2) => { const m = mid([a, b]); return edge([a, tip, b], 2.5) + poly([a, tip, m], T[l]) + poly([m, tip, b], T[r]); };

  // ---- faces ----
  function eyes(mood, { x = 14, y = 50, r = 7, iris = INK, lash = false, slit = false }) {
    return [-1, 1].map(s => {
      const cx = 50 + s * x, look = mood === 'worried' ? .8 : 1, pr = r * .58 * look;
      if (mood === 'happy') return line(`M${cx - r} ${y + 2} Q${cx} ${y - r * 1.25} ${cx + r} ${y + 2}`, INK, 3.6);
      const ball = dot(cx, y, r, '#fffaf0', r * 1.1) + (slit ? dot(cx, y, pr, iris) + dot(cx, y, pr * .38, INK, r * .95) : dot(cx, y + .6, pr, iris) + dot(cx, y + .6, pr * .6)) + dot(cx - r * .22, y - r * .32, r * .2, '#fff');
      return ball + (lash ? line(`M${cx - s * r} ${y - 3} Q${cx} ${y - r * 1.5} ${cx + s * r} ${y - 2} L${cx + s * (r + 3)} ${y - 5}`, INK, 2.6) : '');
    }).join('');
  }
  // the upper lids of somebody pleased with themselves, in the colour of the skin
  const lids = (mood, { x = 14, y = 50, r = 7 }, skin) => (mood !== 'smug' ? '' : [-1, 1].map(s => path(`M${50 + s * x - r - 1} ${y - r * 1.3} H${50 + s * x + r + 1} V${y - 1} H${50 + s * x - r - 1} Z`, skin) + line(`M${50 + s * x - r} ${y - 1} H${50 + s * x + r}`, INK, 2.6)).join(''));
  const brows = (mood, { x = 14, y = 38, w = 7, c = INK, t = 3.6, mean = 0 }) => { const [inner, outer] = { '': [mean, 0], happy: [-3, -1], smug: [mean + 1, -2], worried: [-5, 3] }[mood] || [0, 0]; return [-1, 1].map(s => line(`M${50 + s * (x - w)} ${y + inner} L${50 + s * (x + w)} ${y + outer - (mood === 'smug' && s > 0 ? 3 : 0)}`, c, t)).join(''); };
  function mouth(mood, { y = 66, w = 9, teeth = false }) {
    if (mood === 'happy') return path(`M${50 - w} ${y - 2} Q50 ${y + w * 1.5} ${50 + w} ${y - 2} Z`, INK) + path(`M${50 - w * .55} ${y + w * .55} Q50 ${y + w * .1} ${50 + w * .55} ${y + w * .55} Q50 ${y + w * .95} ${50 - w * .55} ${y + w * .55} Z`, '#ff8fa3');
    if (mood === 'worried') return line(`M${50 - w * .8} ${y + 3} Q${50 - w * .4} ${y - 2} 50 ${y + 2} T${50 + w * .8} ${y + 1}`);
    if (teeth) return path(`M${50 - w} ${y - 2} Q50 ${y + 2} ${50 + w} ${y - 4} Q${50 + w * .5} ${y + 8} ${50 - w * .3} ${y + 6} Z`, '#fffaf0', ` stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`) + line(`M50 ${y} V${y + 6}`, INK, 1.4);
    return mood === 'smug' ? line(`M${50 - w * .7} ${y + 2} Q${50 + w * .2} ${y + 4} ${50 + w * .9} ${y - 3}`) : line(`M${50 - w * .7} ${y} Q50 ${y + w * .5} ${50 + w * .7} ${y}`);
  }

  // ---- the five ----
  const TEAL = ['#c9fff6', '#5fe6d2', '#1fb5a2', '#0b6f69'], PLUM = ['#c9a7ff', '#8f62e6', '#6339b8', '#3f2085'], AMBER = ['#fff0bd', '#ffc65a', '#e0921c', '#94520a'], RUST = ['#ffb070', '#d8702a', '#a8480f', '#6b2a06'];
  const RED = ['#ffd3da', '#ff6d8c', '#d92a56', '#86092f'], FLAME = ['#ff9db0', '#f0264f', '#b00b35', '#6b0222'], BLUE = ['#dcebff', '#82b8ff', '#3a78e0', '#1b439f'], NAVY = ['#8fb4ff', '#3560d6', '#1d3da6', '#102468'];
  const WYRM = ['#e0ccff', '#9a6bff', '#6433cf', '#331480'], GOLD = ['#fff3c2', '#ffd45e', '#e09a1a', '#8f5a08'], STEEL = ['#f2f0fa', '#bdb6d6', '#857da6', '#4f4870'];
  const gem = (x, y, s, T) => edge([[x - s, y], [x - s * .5, y - s * .7], [x + s * .5, y - s * .7], [x + s, y], [x, y + s]], 2) + poly([[x - s, y], [x - s * .5, y - s * .7], [x + s * .5, y - s * .7], [x + s, y]], T[0]) + poly([[x - s, y], [x, y], [x, y + s]], T[1]) + poly([[x + s, y], [x, y], [x, y + s]], T[2]);
  const people = {
    pebble(m) {
      const e = { x: 12, y: 54, r: 8.5, iris: '#0b6f69' };
      return cut([[24, 100], [28, 84], [40, 79], [60, 79], [72, 84], [76, 100]], TEAL, .8, TEAL[2])
        + cut([[32, 32], [50, 27], [68, 32], [79, 47], [78, 64], [66, 78], [50, 82], [34, 78], [22, 64], [21, 47]], TEAL, .82, '#8ef2e2', 2)
        + dot(31, 66, 4, '#ff9fb0', 2.6) + dot(69, 66, 4, '#ff9fb0', 2.6) + eyes(m, e) + lids(m, e, '#8ef2e2') + brows(m, { x: 12, y: 43, w: 4.5, t: 3, mean: -2 }) + mouth(m, { y: 69, w: 6 })
        + edge([[20, 42], [24, 24], [38, 12], [62, 12], [76, 24], [80, 42]]) + poly([[22, 40], [26, 24], [39, 13], [44, 40]], PLUM[1]) + poly([[39, 13], [61, 13], [57, 40], [44, 40]], PLUM[0]) + poly([[61, 13], [74, 24], [78, 40], [57, 40]], PLUM[2])
        + `<rect x="17" y="36" width="66" height="9" rx="4.5" fill="${PLUM[3]}" stroke="${INK}" stroke-width="2.5"/>` + cut([[50, 1], [57, 5], [57, 12], [50, 16], [43, 12], [43, 5]], AMBER, .5)
        + path('M26 82 Q50 92 74 82 L75 89 Q50 99 25 89 Z', '#ff8a5c', ` stroke="${INK}" stroke-width="2.5"`)
        + `<circle cx="84" cy="82" r="15" fill="#ffd45e" opacity=".35"/>` + line('M77 74 Q84 63 91 74', INK, 2.6) + `<rect x="76" y="74" width="16" height="20" rx="4" fill="#ffe9a0" stroke="${INK}" stroke-width="2.6"/>` + path('M84 79 Q89 86 84 90 Q79 86 84 79 Z', '#ff9a3c');
    },
    flint(m) {
      const e = { x: 13, y: 48, r: 6.5, iris: '#6b2a06' };
      return cut([[8, 100], [14, 82], [32, 74], [68, 74], [86, 82], [92, 100]], STEEL, .8, '#6d6590') + cut([[27, 28], [73, 28], [81, 46], [78, 68], [22, 68], [19, 46]], AMBER, .84, '#ffd98a')
        + edge([[18, 52], [26, 61], [42, 58], [58, 58], [74, 61], [82, 52], [80, 76], [66, 90], [50, 99], [34, 90], [20, 76]]) + poly([[18, 52], [26, 61], [34, 90], [20, 76]], RUST[0]) + poly([[26, 61], [42, 58], [50, 99], [34, 90]], RUST[1]) + poly([[42, 58], [58, 58], [50, 99]], RUST[0]) + poly([[58, 58], [74, 61], [66, 90], [50, 99]], RUST[2]) + poly([[74, 61], [82, 52], [80, 76], [66, 90]], RUST[3])
        + path('M38 68 Q50 62 62 68 Q60 80 50 80 Q40 80 38 68 Z', '#ffd98a', ` stroke="${INK}" stroke-width="2"`) + mouth(m, { y: 71, w: 7 }) + cut([[44, 50], [56, 50], [59, 59], [50, 63], [41, 59]], AMBER, .6, '#ffc65a')
        + eyes(m, e) + lids(m, e, '#ffd98a') + brows(m, { x: 13, y: 39, w: 7, c: RUST[3], t: 5.5 })
        + edge([[16, 34], [20, 17], [36, 6], [64, 6], [80, 17], [84, 34]]) + poly([[18, 33], [22, 18], [37, 7], [42, 33]], '#ffe27a') + poly([[37, 7], [63, 7], [58, 33], [42, 33]], '#f7c12e') + poly([[63, 7], [78, 18], [82, 33], [58, 33]], '#c98c0c') + `<rect x="11" y="30" width="78" height="7" rx="3.5" fill="#c98c0c" stroke="${INK}" stroke-width="2.5"/>`
        + `<circle cx="50" cy="20" r="15" fill="#fff6c8" opacity=".35"/><circle cx="50" cy="20" r="9" fill="${STEEL[2]}" stroke="${INK}" stroke-width="2.5"/><circle cx="50" cy="20" r="5.5" fill="#fffbe0"/>`;
    },
    ruby(m) {
      const e = { x: 13, y: 56, r: 7, iris: '#b00b35' };
      return `<g transform="rotate(28 84 60)"><rect x="81" y="36" width="6" height="66" rx="2" fill="#9a6a3a" stroke="${INK}" stroke-width="2.5"/>${path('M62 40 Q84 24 106 40 L102 44 Q84 34 66 44 Z', STEEL[1], ` stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"`)}</g>`
        + [[[16, 62], [26, 42], [2, 40]], [[20, 48], [34, 32], [8, 18]], [[30, 38], [48, 30], [28, 2]], [[72, 34], [84, 50], [93, 24]], [[62, 32], [78, 42], [78, 8]], [[42, 34], [66, 34], [56, 0]]].map(([a, b, t], i) => shard(a, b, t, FLAME, i % 2 ? 0 : 1, 2)).join('')
        + cut([[14, 100], [24, 86], [42, 82], [58, 82], [76, 86], [86, 100]], FLAME, .8, FLAME[2]) + cut([[26, 36], [50, 30], [74, 36], [82, 54], [70, 76], [50, 90], [30, 76], [18, 54]], RED, .82, '#ff9fb0')
        + [[28, 66], [33, 69], [67, 69], [72, 66]].map(([x, y]) => dot(x, y, 1.4, '#b00b35')).join('') + eyes(m, e) + lids(m, e, '#ff9fb0') + brows(m, { x: 13, y: 46, w: 7, c: FLAME[3], t: 4.2, mean: 4 }) + mouth(m, { y: 73, w: 11, teeth: true })
        + line('M19 42 Q50 30 81 42', '#3a2547', 6) + [37, 63].map(x => `<circle cx="${x}" cy="35" r="9.5" fill="${GOLD[2]}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="35" r="6" fill="#7df0ff"/>` + line(`M${x - 3} 36 L${x + 1} 32`, '#fff', 2)).join('');
    },
    sapphire(m) {
      const e = { x: 12, y: 50, r: 6, iris: '#1d3da6', lash: true };
      const hair = [[30, 20], [50, 10], [50, 40], [30, 44], [28, 86], [14, 92], [14, 44]];
      return edge(hair.slice(0, 2).concat([[70, 20], [86, 44], [86, 92], [72, 86], [28, 86], [14, 92], [14, 44]])) + poly([[14, 44], [30, 20], [50, 10], [50, 86], [28, 86], [14, 92]], NAVY[2]) + poly([[50, 10], [70, 20], [86, 44], [86, 92], [72, 86], [50, 86]], NAVY[3])
        + cut([[12, 100], [20, 90], [40, 84], [60, 84], [80, 90], [88, 100]], NAVY, .8, NAVY[1]) + edge([[41, 72], [59, 72], [61, 90], [50, 97], [39, 90]], 2) + poly([[41, 72], [50, 72], [50, 97], [39, 90]], BLUE[2]) + poly([[50, 72], [59, 72], [61, 90], [50, 97]], BLUE[3])
        + cut([[36, 24], [64, 24], [74, 42], [71, 62], [58, 80], [42, 80], [29, 62], [26, 42]], BLUE, .84, '#b5d5ff')
        + eyes(m, e) + lids(m, e, '#b5d5ff') + brows(m, { x: 12, y: 40, w: 6, c: NAVY[3], t: 2.8 }) + line('M50 54 L48 60 L51 61', BLUE[2], 2) + mouth(m, { y: 69, w: 7 })
        + [1, 0].map(k => { const q = [[50, 12], [50, 33], [34, 37], [25, 56], [25, 82], [15, 88], [15, 42], [30, 20]], g = [[50, 12], [50, 33], [36, 36], [30, 20]], f = k ? x => x : flip; return edge(f(q), 2.5) + poly(f(q), NAVY[k ? 1 : 2]) + poly(f(g), k ? NAVY[0] : NAVY[1]); }).join('')
        + edge([[28, 27], [34, 14], [42, 22], [50, 4], [58, 22], [66, 14], [72, 27], [50, 32]], 2.5) + poly([[28, 27], [34, 14], [42, 22], [50, 4], [50, 32]], GOLD[0]) + poly([[72, 27], [66, 14], [58, 22], [50, 4], [50, 32]], GOLD[1]) + gem(50, 22, 5, BLUE)
        + [22, 78].map(x => gem(x, 74, 4.5, GOLD)).join('');
    },
    dragon(m) {
      const e = { x: 18, y: 45, r: 8, iris: '#ffb01f', slit: true }, skin = '#b08aff';
      return shard([22, 36], [38, 20], [8, 1], GOLD, 0, 2) + shard([62, 20], [78, 36], [92, 1], GOLD, 1, 3) + shard([18, 58], [24, 40], [0, 36], WYRM, 1, 2) + shard([76, 40], [82, 58], [100, 36], WYRM, 2, 3)
        + cut([[14, 100], [22, 82], [40, 74], [60, 74], [78, 82], [86, 100]], WYRM, .82, WYRM[3])
        + cut([[36, 18], [50, 12], [64, 18], [80, 34], [80, 54], [68, 66], [32, 66], [20, 54], [20, 34]], WYRM, .84, skin) + shard([43, 30], [57, 30], [50, 4], WYRM, 0, 2)
        + eyes(m, e) + lids(m, e, skin) + brows(m, { x: 18, y: 34, w: 9, c: WYRM[3], t: 5, mean: 5 })
        + cut([[38, 50], [62, 50], [74, 62], [72, 78], [60, 86], [40, 86], [28, 78], [26, 62]], WYRM, .84, '#c9acff') + dot(42, 60, 2.8, INK, 2) + dot(58, 60, 2.8, INK, 2)
        + (m === 'happy' ? path('M34 69 Q50 92 66 69 Z', INK, ` stroke="${INK}" stroke-width="2" stroke-linejoin="round"`) + path('M43 79 Q50 74 57 79 Q50 84 43 79 Z', '#ff9a3c') : m === 'worried' ? line('M35 76 Q41 69 47 74 T59 74 T66 72') : line(m === 'smug' ? 'M34 72 Q52 80 67 67' : 'M33 71 Q50 78 67 71'))
        + poly([[37, 70.5], [43, 72.5], [40, 79]], '#fffaf0', ` stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"`) + poly([[63, 70.5], [57, 72.5], [60, 79]], '#fffaf0', ` stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"`)
        + gem(18, 92, 8, TEAL) + gem(82, 92, 8, RED) + gem(34, 95, 7, AMBER) + gem(66, 95, 7, BLUE) + gem(50, 94, 8, GOLD);
    },
  };
  return { draw: (id, mood) => people[id] ? people[id](mood || '') : '', ids: Object.keys(people) };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = OneMorePeople;

;
/* ==== games/one-more/table.js ==== */
/* =====================================================================
   One More…: its table, laid out from the engine's parts (engine/scene.js): the cave, the seats along the top with their big scores, the
   draw pile, the gems dug this turn in the middle, the boom pile with its pips, the Bank bar and the line that says what happened, the
   main menu with its Campaign and Custom game pages beside it, How to play, and the end with its confetti. The 44 cards are loose pieces (scene-loose.js):
   they fly between these places, one after another when you bank. Sizes and colours: theme.js.
   ===================================================================== */
const OneMoreTable = (() => {
  const D = GAME_DATA, T = D.texts, P = OneMorePieces, TOTAL = D.deck.gems + D.deck.booms, SHUFFLED = ' The deck was shuffled back in', ONE_LESS = ' and a bomb was taken out';
  const ALL = Array.from({ length: TOTAL }, (_, n) => P.uidOf(n)), NUM = new Map(ALL.map((id, n) => [id, n]));          // (each card has a number, 0 to 43: the gems, then the booms)
  const isBoom = id => NUM.get(id) >= D.deck.gems, clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v)), chance = (id, k) => TL.scene.loose.lay.chance(typeof id === 'string' ? NUM.get(id) : id, k);

  // ---------------- drawings ----------------
  const TONES = [['#c9fff6', '#3df2d0', '#12b39c', '#08766f'], ['#ffd1f0', '#ff5cc4', '#c8179a', '#800a62'], ['#fff0bd', '#ffc24a', '#e08a0f', '#94520a'], ['#d3e8ff', '#5eaaff', '#2b6fe0', '#173f9c']];
  const gemInner = ([a, b, d, e]) => `<polygon points="25,20 75,20 62,42 38,42" fill="${a}"/><polygon points="25,20 38,42 5,42" fill="${b}"/><polygon points="75,20 95,42 62,42" fill="${d}"/><polygon points="5,42 38,42 50,92" fill="${d}"/><polygon points="38,42 62,42 50,92" fill="${b}"/><polygon points="62,42 95,42 50,92" fill="${e}"/>`
    + '<path d="M50 20 L38 42 M50 20 L62 42 M50 42 L50 92" stroke="rgba(255,255,255,.4)" stroke-width="1.2" fill="none"/><polygon points="25,20 75,20 95,42 50,92 5,42" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.6" stroke-linejoin="round"/><polygon points="30,24 40,24 34,36" fill="rgba(255,255,255,.7)"/>';
  const STAR = '<polygon points="79,1 82,8 90,10 82,12 79,19 76,12 68,10 76,8" fill="#fff6c8"/>';
  const bombInner = '<circle cx="46" cy="60" r="31" fill="#171029"/><circle cx="41" cy="55" r="23" fill="#261a45"/><ellipse cx="35" cy="47" rx="9" ry="6" fill="rgba(255,255,255,.35)" transform="rotate(-30 35 47)"/><rect x="55" y="22" width="16" height="13" rx="3" fill="#4a3a63" transform="rotate(35 63 28)"/><path d="M68 24 Q80 20 79 10" stroke="#e8c27a" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
  const svg = (inner, box = '0 0 100 100', more = '') => `<svg viewBox="${box}"${more} aria-hidden="true">${inner}</svg>`;
  // the cave: jagged stalactites along the top, a rough floor
  function ridge(from, to, step, high) { let x = 0, k = from, out = ''; while (x < 1000) { const w = step[0] + chance(k, 9) * step[1], h = high[0] + chance(k + to, 9) * high[1]; out += from ? `L${(x + w * .5).toFixed(0)} ${h.toFixed(0)} L${(x + w).toFixed(0)} 60 ` : `L${x.toFixed(0)} 0 L${(x + w * .5).toFixed(0)} ${h.toFixed(0)} `; x += w; k++; } return out; }
  const wide = d => svg(`<path d="${d}"/>`, '0 0 1000 100', ' preserveAspectRatio="none"');
  const art = {
    gem: c => svg(gemInner(TONES[c])), bomb: () => svg(bombInner + `<g class="fuse"><circle cx="79" cy="10" r="8" fill="#ffb347" opacity=".55"/>${STAR}</g>`),
    rival: (id, mood) => svg(OneMorePeople.draw(id, mood)),          // (people.js)
    back: () => svg('<polygon points="25,28 75,28 92,48 50,92 8,48" fill="none" stroke="#a58bff" stroke-width="3.5" stroke-linejoin="round"/><path d="M8 48 H92 M25 28 L38 48 L50 92 L62 48 L75 28" fill="none" stroke="#a58bff" stroke-width="2" stroke-linejoin="round" opacity=".7"/>'),          // (only the little sign beside how many cards are left: the back itself is back.js)
    teeth: () => wide('M0 0 ' + ridge(0, 50, [26, 46], [14, 70]) + 'L1000 0 Z'), floor: () => wide('M0 100 L0 60 ' + ridge(100, 70, [40, 80], [20, 40]) + 'L1000 100 Z'),
    step(n) {
      const pile = '<rect x="14" y="14" width="40" height="56" rx="5" fill="#2c2178" stroke="#a58bff" stroke-width="3"/>' + CARD_BACK.replace(/^<svg\b[^>]*>/, '<svg x="20" y="8" width="40" height="56" viewBox="0 0 250 350">') + '<rect x="20" y="8" width="40" height="56" rx="5" fill="none" stroke="#a58bff" stroke-width="3"/>';
      const arrow = x => `<path d="M${x} 42 H${x + 20} M${x + 13} 34 L${x + 21} 42 L${x + 13} 50" fill="none" stroke="#9d93c9" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      const mini = (c, x, y) => `<g transform="translate(${x} ${y}) scale(1)"><rect width="44" height="60" rx="7" fill="#1c1450" stroke="${TONES[c][1]}" stroke-width="3"/><g transform="translate(5 10) scale(.34)">${gemInner(TONES[c])}</g></g>`;
      return svg([pile + arrow(70) + mini(0, 110, 8), mini(0, 14, 10) + mini(2, 40, 10) + mini(3, 66, 10) + arrow(118) + '<text x="172" y="50" text-anchor="middle" font-size="34" font-weight="900" fill="#3df2d0">+3</text>',
        mini(1, 12, 10) + mini(0, 38, 10) + `<g transform="translate(112 4) scale(.7)"><circle cx="50" cy="52" r="46" fill="#ff7a1c" opacity=".55"/>${bombInner}${STAR}</g>`][n], '0 0 200 80');
    },
  };
  const cave = t => t.box([t.art('teeth', [], 'teeth'), t.art('floor', [], 'floor'), t.box(Array.from({ length: 18 }, (_, i) => t.box(null, { look: 'mote', style: { left: (chance(i, 21) * 100).toFixed(1) + '%', top: (chance(i, 22) * 100).toFixed(1) + '%', animationDelay: (chance(i, 23) * 9).toFixed(1) + 's', animationDuration: (7 + chance(i, 24) * 6).toFixed(1) + 's' } })), 'dust')], { look: 'cave', key: 'cave' });
  const face = (t, id) => (isBoom(id) ? { bomb: t.art('bomb'), lbl: 'BOMB', ash: '' } : { gem: t.art('gem', NUM.get(id) % D.deck.colours), sparkle: '', ash: '' });
  const colour = id => (isBoom(id) ? 'boom' : 'c' + NUM.get(id) % D.deck.colours);

  // ---------------- the game as the table shows it: the seats in turn order, the cards by where they lie ----------------
  function read(v) {
    const items = name => (v.zones[name] ? v.zones[name].items : []).filter(id => NUM.has(id)), order = v.order, table = items('dug'), pile = items('boom-pile'), gone = items('out'), safe = order.map(s => items('saved@' + s));
    const known = new Set([...table, ...pile, ...gone, ...safe.flat()]), boomed = v.phase === 'boomed' && v.lastBoom, tail = boomed ? pile.slice(-(v.lastBoom.lost + 1)) : [];
    return { order, draw: ALL.filter(id => !known.has(id)), table: boomed ? [] : table, pile, gone, safe, over: !!v.over, phase: v.over ? 'over' : v.phase, boom: boomed ? { card: tail[tail.length - 1], lost: tail.slice(0, v.lastBoom.lost) } : null };
  }
  const name = (t, seat) => (t.names || [])[seat] || D.defaultNames[seat] || 'Player ' + (seat + 1), isBot = (t, seat) => !!(t.bots && t.bots[seat]), colourOf = seat => D.seatColours[seat % D.seatColours.length];
  const who = (t, seat, you, them) => (!isBot(t, seat) && (/^you$/i.test(name(t, seat)) || t.view.order.filter(s => !isBot(t, s)).length === 1) ? you : `${name(t, seat)} ${them}`);
  const mayPlay = t => !!t.frame && t.frame.moves.length > 0 && !t.v.hold && t.view.phase === 'turn' && !t.view.over && !t.view.reached;

  // the sizes of everything, from the screen. The cards are as big as the deck, the one thing you tap (Patrick, January 1, 2027: "the deck should be bigger, so that you can tap it without thinking
  // about it"), and drawn smaller everywhere else (dug, mini, and in the seats). Both piles stand in one column on the right, all the rest of the table is for the gems dug
  // The scores stand in one row with the menu button, so the table gets the rest of the height (Patrick, the same night: "a bunch of dead space at the top of the screen")
  function dims(t) {
    const W = t.W, H = t.H, land = W > H, low = H < 520, n = t.seats || 2, small = Math.min(W, H) < 600, menu = small ? 56 : 72;
    const cols = land || n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), panel = (W - 20 - menu - 10 - (cols - 1) * 8) / cols, ph = Math.round(clamp(40, panel * (small && !land ? .3 : .36), small ? 58 : 74)), pw = Math.round(ph / 1.4), sc = Math.round(clamp(24, (panel - pw - 36) / 1.5, low ? 44 : small ? 42 : 60));
    const bar = Math.max(menu, ph + 15, sc * .95 + (small ? 30 : 20) + 15), felt = H - 8 - rows * bar - (rows - 1) * 8 - (low ? 6 : 8) - 10, pad = low ? 16 : small ? 16 : 24, odds = low ? 46 : small ? 62 : 92, least = low ? 54 : small ? 88 : 116;          // (bar: one row of scores; felt: the table; odds: the box with what is left in the deck; least: the discard pile at its smallest)
    const gaps = low ? 14 : small ? 34 : 44, room = felt - pad - 2 - odds - least - gaps, cw = Math.round(clamp(70, Math.min(land ? W * .2 : W * .31, room / 1.53), 240)), ch = Math.round(cw * 1.4), left = W - 44 - cw - 28, edge = Math.max(3, Math.round(cw * .03));
    const pile = Math.min(small ? 110 : 180, Math.max(least, felt - pad - 2 - odds - gaps - ch - LAYERS * edge)), dug = Math.min(1, (land ? 158 : left / 2.3) / cw, (felt - 24 - (low ? 66 : 150)) * .6 / ch), mini = Math.min(.5, pile * .94 / ch);
    return { W, H, cw, ch, pw, ph, bar: Math.round(bar), dug, mini, odds, on: Math.round(low ? 26 : Math.min(odds * .56, (cw / 2 - 13) / 1.95)), edge, sc, tight: panel < 150 };
  }
  // the deck stands on up to four more cards, whole ones, each a little lower than the one above it: fewer as it runs out
  const LAYERS = 4, layers = n => (n < 2 ? 0 : Math.min(LAYERS, Math.ceil((n - 1) / 9)));

  // ---------------- the cards, wherever they lie ----------------
  function cards(t, g) {
    const d = dims(t), v = t.view, shown = g.boom ? g.boom.lost.concat(g.boom.card) : g.table, on = new Set(shown), rest = g.pile.filter(id => !on.has(id)), step = D.pace.countStep * t.speed();
    const heap = (dx, dy, turn) => (i, n, box, id) => ({ x: (chance(id, 1) - .5) * dx, y: (chance(id, 2) - .5) * dy, r: (chance(id, 3) - .5) * turn });
    const band = h => (g.boom ? Math.min(h * .45, d.H < 520 ? 56 : clamp(40, .1 * Math.min(d.W, d.H), 104) + 72) : 0);          // (room for BOOM! above the cards)
    return t.loose([
      { name: 'draw', on: 'well-draw', items: g.draw, lay: (i, n) => ({ x: 0, y: 0, z: i, op: n - 1 - i < 2 ? 1 : 0 }) },
      { name: 'lost', on: 'well-boom', items: rest.filter(id => !isBoom(id)), lay: (i, n, b, id) => Object.assign(heap(6, 6, 14)(i, n, b, id), { s: d.mini, z: 20 + i, op: i >= n - 3 ? 1 : 0 }) },
      { name: 'booms', on: 'well-boom', up: true, items: rest.filter(isBoom), lay: (i, n, b) => ({ x: (i * Math.min(.1, .2 / Math.max(1, n - 1)) - .18) * b.cw * d.mini, y: (i * Math.min(.05, .14 / Math.max(1, n - 1)) - .06) * b.ch * d.mini, r: (i - n / 2) * 2.4, s: d.mini, z: 60 + i }) },
      { name: 'gone', on: 'well-boom', up: true, items: g.gone, lay: () => ({ x: 0, y: 0, s: d.mini, z: 1, op: 0 }) },
      { name: 'table', on: 'middle', up: true, items: shown, lay(i, n, b) { const up = band(b.h), q = t.lay.rows(i, n, Object.assign({}, b, { h: b.h - up, cw: b.cw * d.dug, ch: b.ch * d.dug }), { up: 6 }); return Object.assign(q, { y: q.y + up / 2, s: d.dug, z: 200 + i }); } },
    ].concat(g.order.map((seat, k) => ({ name: 'saved@' + seat, on: 'pile-' + seat, up: true, items: g.safe[k], lay: (i, n, b, id) => Object.assign(heap(b.w * .18, b.h * .16, 26)(i, n, b, id), { s: Math.min(b.w / b.cw, b.h / b.ch) * .8, z: 100 + i }) }))),
    { look: 'cards', key: 'cards', pace: (id, from, to, k) => (to === 'draw' ? { ms: 700, delay: chance(id, 5) * 320, hop: false } : to[0] === 's' ? { ms: D.pace.gemFly, delay: k * step } : to === 'booms' || to === 'lost' ? { ms: 500, delay: k * 35 } : { ms: 420, hop: !g.boom || id !== g.boom.card }) });
  }
  const pieces = { '*': (p, t) => { const b = t.view.phase === 'boomed' && p.zone === 'table', boom = isBoom(p.id); return t.card(null, { front: face(t, p.id), back: {}, look: [colour(p.id), p.zone === 'draw' ? 'indeck' : '', b ? (boom ? 'bang' : 'lost') : p.zone === 'table' ? 'atrisk' : ''].filter(Boolean).join(' ') }); } };

  // ---------------- the table ----------------
  function seat(t, g, s, k) {
    const v = t.view, turn = s === v.turn && !v.over;
    return t.row([t.box(null, Object.assign({ look: 'pilezone', key: 'pile-' + s }, turn && mayPlay(t) && g.table.length ? { label: 'Bank ' + g.table.length, run: t => touch(t, 'bank') } : {})), t.col([t.row([t.text(name(t, s), 'nm'), t.text(t.about(s) || '\u00a0', 'sub')], 'called'), t.count(g.safe[k].length, { key: 'score-' + s, look: 'score', of: v.race ? '/' + v.target : '', step: D.pace.countStep * t.speed(), delay: 560 })], 'sinfo'), t.face(s, 'pic')],
      { look: ['seat', turn ? 'cur' : '', turn && mayPlay(t) && g.table.length ? 'can' : ''].filter(Boolean).join(' '), key: 'seat-' + s, style: { '--c': colourOf(s) } });
  }
  // what you need to know to decide whether to dig, on the deck itself and nowhere else (Patrick, January 1, 2027: "how many cards are in the drop pile and how many of them are bombs … at the
  // bottom of it. So that's all there at a glance"). No percentage: working that out is the game. The bombs' number gets warmer as their share grows
  const WARM = [[0, [239, 234, 255]], [.1, [255, 214, 140]], [.2, [255, 170, 66]], [.34, [255, 104, 66]], [.6, [255, 66, 66]]];
  const warm = x => { let k = 1; while (k < WARM.length - 1 && x > WARM[k][0]) k++; const [a, p] = WARM[k - 1], [b, q] = WARM[k], u = clamp(0, (x - a) / (b - a), 1); return `rgb(${p.map((c, i) => Math.round(c + (q[i] - c) * u)).join()})`; };
  function odds(t, cards, bombs) {
    const share = cards ? bombs / cards : 0, one = (pic, n, word, look, style) => t.box([t.box([t.art(pic), t.text(String(n), 'num')], 'pair'), t.text(word, 'word')], { look: 'odd ' + look, style });
    return t.box([one('back', cards, cards === 1 ? 'card' : 'cards', 'left'), bombs === null ? null : one('bomb', bombs, bombs === 1 ? 'bomb' : 'bombs', 'risk' + (bombs && share >= .34 ? ' hot' : ''), { '--w': warm(share) })], { look: 'odds', key: 'odds' });
  }
  function screen(t) {
    const v = t.view, c = v.counts, g = read(v), can = mayPlay(t), n = g.table.length, d = dims(t), deep = layers(g.draw.length), gems = g.pile.filter(id => !isBoom(id)).length - (g.boom ? g.boom.lost.length : 0);
    const hint = t.hints() && can ? (n ? T.hintMore : T.hintDig) : '', said = t.v.note ? t.v.note + (t.v.hold ? ' Tap to go on.' : '') : hint;
    return t.screen([
      cave(t),
      t.box([
        t.row([t.menuButton('mbtn', { do: 'menu' }), t.grid(g.order.map((s, k) => seat(t, g, s, k)), `seats n${g.order.length}${d.tight ? ' tight' : ''}`)], 'topbar'),
        t.grid([
          t.col([
            t.box(g.boom ? t.box(t.text('BOOM!', 'big'), { look: 'banner', key: 'banner' }) : null, { look: 'zone ztable' + (n ? ' has' : ''), key: 'middle' }),
            t.col([t.button(`Bank **${n}**`, { look: 'bankbtn', off: !(can && n), run: t => touch(t, 'bank') }), t.text(said, 'narr')], 'bankbar'),
          ], 'dugside'),
          t.col([
            t.row([t.box(null, { look: 'well', key: 'well-boom' }), t.col([t.text('Discard pile', 'zname'), t.row([t.count(gems, { key: 'discard', look: 'dn', step: 35, delay: 380 }), t.text(gems === 1 ? 'gem' : 'gems', 'dw')], 'dline'), t.text(`**${c.boomsOut}**/${c.boomTotal} ${c.boomTotal === 1 ? 'bomb' : 'bombs'}`, 'zcount'), t.row(Array.from({ length: c.boomTotal }, (_, i) => t.box(null, i < c.boomsOut ? 'pip lit' : 'pip')), 'pips')], 'dsays')], { look: 'zone zboom', key: 'discards' }),
            t.col([t.box(g.draw.length ? t.box(Array.from({ length: deep }, (_, i) => t.box(null, { look: 'under', style: { top: (deep - i) * d.edge + 'px' } })), { look: 'stack', style: { bottom: -deep * d.edge + 'px' } }) : null, { look: 'well' + (g.draw.length ? ' held' : ''), key: 'well-draw', style: { marginTop: (LAYERS - deep) * d.edge + 'px', marginBottom: deep * d.edge + 'px' } }), odds(t, g.draw.length, c.boomsInDraw)],
              { look: 'zone zdraw' + (can && t.can('draw') ? (n ? ' can' : ' can first') : ''), style: { '--c': colourOf(v.turn) }, key: 'draw', label: `Draw pile: ${g.draw.length} cards` + (c.boomsInDraw === null ? '' : `, ${c.boomsInDraw} of them bombs`), run: t => touch(t, 'draw') }),
          ], 'piles'),
        ], 'felt'),
      ], 'stage'),
      cards(t, g),
      t.ending ? end(t) : null,
    ], t.still() ? 'table calm' : 'table');
  }

  // your turn has only just come from a computer, and this tap was still meant to hurry it: it must not dig for you
  function early(t) {
    const P = D.pace, now = t.clock(), since = now - (t.v.came === undefined ? -1e9 : t.v.came); if (since < P.turnGuardMs) { t.v.skip = now; return true; }
    return since < P.turnFreshMs && now - (t.v.skip === undefined ? -1e9 : t.v.skip) < P.skipGuardMs;
  }
  const beside = (t, e) => { const q = t.at('draw'), o = t.root.getBoundingClientRect(); return !!q && !!(e.clientX || e.clientY) && Math.abs(e.clientX - o.left - q.x) < q.w / 2 + 26 && Math.abs(e.clientY - o.top - q.y) < q.h / 2 + 26; };
  // ---------------- touches: anywhere on the table answers ----------------
  function touch(t, what) {
    const v = t.view; if (v.over) return;
    if (isBot(t, v.turn) && !t.v.hold && v.phase === 'turn') { t.v.skip = t.clock(); return; }          // while the computer plays: it goes faster (rush), and nothing else
    if (v.phase === 'boomed') { if (isBot(t, v.turn)) t.v.skip = t.clock(); if (t.clock() - (t.v.boomAt || -1e9) >= D.pace.boomGuardMs) { t.tell(); if (t.frame.moves.length) t.play({ move: 'next' }); } return; }          // (a tap right after a boom was meant for one more card)
    if (t.v.hold) { t.v.hold = false; t.tell(); t.hold(false); return; }
    if (what === 'draw' && t.can('draw') && !early(t)) t.play({ move: 'dig' }); else if (what === 'bank' && v.zones.dug.items.length && t.frame.moves.length) t.play({ move: 'bank' });
  }

  // ---------------- what just happened: the line at the bottom, the flash of a boom, the wait between two computers ----------------
  // the turn has gone to a person: said after what the one before them did
  const next = (t, from) => { const v = t.view; if (v.over || isBot(t, v.turn) || v.turn === from) return ''; if (isBot(t, from)) t.v.came = t.clock(); return ' ' + who(t, v.turn, 'Your turn!', 'is next.'); };
  function told(t, before) {
    if (!before || !before.zones || before.order.join() !== t.view.order.join()) return;
    const a = read(before), b = read(t.view), v = t.view;
    const again = b.gone.length > a.gone.length || (a.pile.length > 0 && !b.pile.length && b.phase !== 'boomed'), news = SHUFFLED + (b.gone.length > a.gone.length ? ONE_LESS : '') + '.', shuffled = () => t.mark('draw', 'riffle', 600);
    if (b.boom && a.phase !== 'boomed') {
      const n = b.boom.lost.length, cw = dims(t).cw; t.v.note = `${who(t, v.turn, 'You drew', 'drew')} a bomb and ${n ? `lost ${n} ${n === 1 ? 'gem' : 'gems'}` : 'lost nothing'}.`; t.v.boomAt = t.clock();
      t.fx([{ kind: 'shake', delay: 250 }, { kind: 'flash', at: b.boom.card, delay: 250 }, { kind: 'burst', at: b.boom.card, n: 18, reach: [.7 * cw, 2.2 * cw], delay: 250 }]); return;
    }
    const k = b.safe.findIndex((x, i) => x.length > a.safe[i].length);
    if (k >= 0) {
      const s = b.order[k], n = b.safe[k].length - a.safe[k].length; if (!(before.reached && b.over)) t.v.note = who(t, s, `You banked ${n}.`, `banked ${n}.`) + (again ? news : '') + next(t, s);
      if (isBot(t, s) && isBot(t, v.turn) && !b.over) { t.v.hold = true; t.hold(true); }          // a computer has banked and another one is next: it goes on after a tap. A person just plays
      if (again) shuffled(); return;
    }
    if (a.phase === 'boomed' && b.phase !== 'boomed') { const s = before.turn; t.v.note = (t.v.note || '') + (again ? news : '') + next(t, s); if (t.v.came !== undefined) t.v.came -= D.pace.turnGuardMs; if (again) shuffled(); return; }          // (the boom has been there to be seen)
    if (v.reached) { t.v.note = `${who(t, v.turn, 'You have', 'has')} ${v.target} gems!`; return; }          // (the last gem lands, then all of them are banked by themselves)
    if (b.table.length > a.table.length) { if (!isBot(t, v.turn)) t.v.note = ''; if (again) { t.v.note = news.trim(); shuffled(); } }
  }

  // ---------------- the end: who won, the places, who goes first next time, confetti in the winners' colours ----------------
  const lost = (t, win) => { const you = (t.ending.names || []).findIndex(n => /^you$/i.test(n)); return you >= 0 && !win.includes(you); };          // (a loss to the computer stays calm)
  function end(t) {
    const r = t.ending.result || {}, win = r.winners || [], nm = s => (t.ending.names || [])[s] || 'Player ' + (s + 1), you = s => /^you$/i.test(nm(s)), first = OneMoreRules.rematchOrder(r)[0];
    const camp = t.view && t.view.camp, on = D.campaign[camp] && t.onward(D.campaign, camp, { won: win.length === 1 && win[0] === 0, go: L => TL.campaign.start(L), look: 'bigbtn', gold: 'gold', plain: 'alt' });
    const [head, why] = r.tie && r.scores.length === 2 ? ['A tie!', `${r.scores[0]} gems each — every gem is saved.`] : r.tie ? ['Shared win', win.map(nm).join(' & ') + ' tie with ' + r.scores[win[0]] + '.']
      : [you(win[0]) ? 'You win!' : nm(win[0]) + ' wins!', r.reason === 'target' ? `First to ${D.rules.race.target} gems.` : `All ${D.deck.gems} gems are saved.`];
    const high = t.high((r.ranking.find(x => isBot(t, x.seat)) || {}).seat);
    return t.box([
      t.still() || lost(t, win) ? null : t.box(Array.from({ length: 26 }, (_, k) => t.box(null, { look: 'bit', style: { left: (chance(k, 1) * 100).toFixed(1) + '%', '--d': (chance(k, 2) * 2.5).toFixed(2) + 's', '--t': (3 + chance(k, 3) * 2.5).toFixed(2) + 's', '--rot': Math.round(180 + chance(k, 4) * 540) + 'deg', '--c': colourOf(win[k % win.length]) } })), 'confetti'),
      t.box([t.cheered ? null : t.text(on && on.title ? on.title : head, 'h1'), t.text(why, t.cheered ? 'why alone' : 'why'),          // (the party has said who won)
        t.grid(r.ranking.map(x => { const w = win.includes(x.seat); return t.col([t.face(x.seat, 'there'), t.text(w ? '👑' : '', 'crown'), t.text(nm(x.seat), 'pn'), t.text(String(x.score), 'ps'), t.text(w ? (r.tie ? 'tied' : 'winner') : ['', '1st', '2nd', '3rd'][x.place] || x.place + 'th', 'pl')], { look: w ? 'place win' : 'place', style: { '--c': colourOf(x.seat) } }); }), 'places'),
        high && t.text(high, 'high'), t.text(`${you(first) ? 'You go' : nm(first) + ' goes'} first next time.`, 'next'), on ? on.buttons : [t.button('Play again', { look: 'bigbtn', do: 'again' }), t.button('Main menu', { look: 'bigbtn alt', do: 'home' })]], 'panel over'),
    ], { look: 'scrim', key: 'end' });
  }

  // a rival's picture, by who they are and how the game is going for them
  const picture = (t, who) => t.art('rival', [(D.campaign[who.index] || D.campaign[0]).id, who.mood || '']);

  // ---------------- the main menu, with Campaign and Custom game beside it ----------------
  function front(t) {
    const fan = (id, r, x, d) => t.card({ face: t.card(face(t, ALL[id]), 'facecard') }, { look: 'hc ' + colour(ALL[id]), style: { '--r': r + 'deg', '--x': x + 'px', '--d': d + 's' } });
    const human = name => ({ kind: 'human', name });
    const home = () => t.box([
      t.library('libback'),
      t.col([
        t.box([fan(0, -17, -62, 0), fan(1, -3, -4, -1.2), fan(D.deck.gems, 13, 56, -2.4)], 'fan'), t.box([t.text('One More', 'w'), t.text('…', 'dots')], 'logo'), t.text(`Push your luck to be the first to collect ${D.rules.race.target} gems!`, 'tag'),
        t.openers({ look: 'mode', gold: 'primary', note: 'A friend, any level, online' }),
        t.row([t.button('How to play', { look: 'mode', open: 'help' }), t.button('Settings', { look: 'mode', do: 'settings' }), t.achievements('mode')], 'modes2'),
      ], 'hero'), t.credits(),
    ], { look: 'page home', whole: true, grow: 1.3 });
    // a game of your own: who you play, and everything about the computer together (Patrick, January 1, 2027: the five levels stood in two rows, and "AI should be all grouped together")
    const mine = Object.assign({ level: 'casual', style: 'random' }, t.keep('choices', {})), put = x => ({ run: () => t.save('choices', Object.assign({}, mine, x)) });
    const choose = () => t.box(t.box([t.head('Custom game', 'mode'), t.setUp({
      who: { kids: { bot: [
          t.levelPick(mine.level, level => put({ level }), { names: id => OneMoreBots.Rivals.names(id, 1)[0], art: id => t.art('rival', [D.campaign.find(l => l.level === id).id, '']) }),
          t.part2('How they play', t.pick(mine.style, [['random', 'Random']].concat(OneMoreBots.Rivals.styles.map(y => [y.id, y.name])), style => put({ style }))),
        ] }, note: { here: 'Two players, one device' } },
      play: t.who === 'bot' ? OneMoreBots.Rivals.start(mine.level, mine.style) : { players: [human('Player 1'), human('Player 2')] }, look: 'mode primary',
    })], 'inner t-paged'), { look: 'page', whole: true, grow: t.setGrow });
    const ladder = () => t.box(t.box(t.campaignPage({ back: 'mode', start: l => TL.campaign.start(D.campaign[l.index]),
      art: l => picture(t, l), high: true }), 'inner t-paged'), { look: 'page', whole: true, grow: 1.3 });
    return t.screen([cave(t), t.box(t.v.page === 'campaign' ? ladder() : t.v.page === 'custom' ? choose() : home(), { look: 'view', key: 'view' })], t.still() ? 'calm' : '');
  }
  const help = t => ({ shade: 'scrim', look: 'panel help', kids: [
    t.text('How to play', 'h1'),
    t.grid([['1 · Dig', 'Tap the pile to turn over a card. A gem is yours… for now.'], ['2 · Bank', 'Tap Bank to keep your gems for good. Your turn ends.'], ['3 · Bomb', 'Draw a bomb and you lose this turn’s gems. Dig for just one more…?']].map(([h, l], i) => t.box([t.art('step', i), t.text(h, 'n'), t.text(l, 'line')], 'hcard')), 'how'),
    t.text(`**${D.players.min} players:** the moment your saved gems and this turn’s gems make ${D.rules.race.target}, you win (${D.rules.race.target - 1}–${D.rules.race.target - 1} is a tie).\n**${D.players.min + 1}–${D.players.max} players:** when all ${D.deck.gems} gems are saved, the most gems wins.`, 'para'),
    t.text(`There are ${D.deck.gems} gems and ${D.deck.booms} bombs. When the last bomb is drawn, everything nobody has saved is shuffled back in, **and one bomb is taken out of the game** (never the last one): the deck gets safer each time through.`, 'para dim'),
    t.fold('The fine print', t.page(T.judgments.map(j => '- ' + j).join('\n')), { look: 'fine' }), t.button('Close', { look: 'bigbtn', close: true })] });

  return {
    who: { bot: true, people: 'A person', here: true, online: true, was: t => ((t.keep('choices', {}) || {}).who === 'two' ? 'here' : 'bot') },
    versus: { names: true, start: (t, names) => ({ players: names.map((n, i) => ({ kind: 'human', name: n || 'Player ' + (i + 1) })) }) },
    css: OneMoreTheme, pictures: { back: CARD_BACK }, art, pieces, screen, front, sheets: { help }, rivals: { art: picture, moods: true, look: 'panel', shade: 'scrim' }, hints: true, tips: false,
    rush: { theirs: 'faster' },          // a tap in a rival's turn makes it go faster and leaves nothing out (Patrick, January 1, 2027: "tapping could speed up the animation for the other player's turn, but it doesn't skip it")
    camera: { places: { home: { x: 0, y: 0 }, campaign: { x: 1, y: 0 }, custom: { x: -1, y: 0 } }, at: t => (t.front ? t.v.page || 'home' : null) },
    sizes(t) { const d = dims(t); return { '--cw': d.cw + 'px', '--ch': d.ch + 'px', '--pw': d.pw + 'px', '--ph': d.ph + 'px', '--mini': d.mini.toFixed(3), '--odds': d.odds + 'px', '--on': d.on + 'px', '--sc': d.sc + 'px', '--bar': d.bar + 'px' }; },
    after: (t, m, before) => told(t, before), fresh(t, before) { if (t.v.hold) { t.v.hold = false; t.hold(false); } told(t, before); },
    // a touch on the table saves only on the gems, or just beside them: a stray one on the empty felt never banks a turn. One just beside the deck was meant for the deck
    nothing: (t, e) => { if (!t.front && !t.ending) touch(t, beside(t, e) ? 'draw' : t.within('table', e, 18) ? 'bank' : ''); },
    won: t => { const r = t.ending && t.ending.result, W = r && r.winners || [], names = t.ending && t.ending.names || [], name = s => names[s] || 'Player ' + (s + 1), you = names.findIndex(n => /^you$/i.test(n)); return !r ? null : { key: 'end', lost: lost(t, W), colours: W.map(colourOf).concat('#ffffff', '#ffd45e'), words: W.length === 1 && W[0] === 0 && t.view && D.campaign[t.view.camp] ? `You beat ${TL.campaign.said(D.campaign[t.view.camp].name)}!` : W.length > 1 ? 'A shared win!' : you >= 0 ? 'You win!' : name(W[0]) + ' wins!' }; },
    settings: ['sound', { use: 'hints', key: 'hints' }, { use: 'headStart', key: 'head-start', label: `Second player starts with ${D.rules.headStart} gem`, note: 'Whoever goes second has it saved from the start. Counts from the next game.' }],
    resets: [{ id: 'campaign', note: 'The rivals you beat' }, { id: 'game' }, { id: 'choices', note: 'The custom game, prompts above the table, and the second player’s gem', keys: ['hints', 'games-finished', 'head-start', 'look-choices'] }],
  };
})();

;
/* ==== games/one-more/bots.js ==== */
/* =====================================================================
   One More…: the computer players. They read only the public view (viewFor): how many gems and booms are left in the pile and in the
   game, the gems at risk and everybody's saved gems. Never the order of the pile. Their numbers are in data.js (`dials`, `styles`).
     All five levels are one player. In the race for two it plays the best there is: it knows the exact chance of winning from every position
     (`chances`, worked out once, in about a tenth of a second, the first time a computer has something to decide) and takes the better of
     saving and digging. At a table of three or more, where that cannot be worked out, it weighs the gems at risk against the next card, boldly.
     At the start of a turn it is in one of three moods, as often as its level and style say, and stays in it all turn: right (the best move), careful (it also
     banks when timid odds say so) or bold (it digs on past the best moment to stop, with a chance to bank after every gem that grows with the gems it would lose). Every mood banks when that wins the game.
     The mood comes from v.luck, two numbers that game.js fixes for the turn, and that chance from v.nerve, one for each gem of it, so a move asked for twice, after Undo or a reload, is the same.
   ===================================================================== */
const OneMoreBots = (() => {
  const D = GAME_DATA, R = D.rules, GEMS = D.deck.gems, BOOMS = D.deck.booms, GOAL = R.race ? R.race.target : 0;
  const solvable = !!R.race && R.race.players === 2 && R.minBooms === 1 && R.boomsRemovedPerRefresh === 1;          // (the sums below are for these rules: a boom leaves at each refresh, the last one stays)

  // ---------------- the race for two, worked out from its end ----------------
  // V: the chance to win for the player about to start a turn, a tie counting half: a mine and b theirs saved, T booms in the game,
  // o of them drawn, G gems in the pile. The other gems nobody has saved lie with the drawn booms, and come back at a refresh.
  let V = null;
  const at = (a, b, T, o, G) => ((((a * GOAL + b) * (BOOMS + 1) + T) * BOOMS + o) * (GEMS + 1) + G);
  const less = T => Math.max(R.minBooms, T - 1);
  const start = (a, b, T, o, G) => { const free = GEMS - a - b; return G === 0 && free > 0 ? V[at(a, b, less(T), 0, free)] : V[at(a, b, T, o, G)]; };          // (only booms left: refreshed as the turn passes)
  const tt = new Int32Array(64), oo = new Int32Array(64), gg = new Int32Array(64);
  // d gems at risk: what saving now and what digging on are worth. loop: V of the other player when the only boom goes off (that position comes round again).
  function weigh(a, b, d, T, o, G, loop, out) {
    const free = GEMS - a - b; let n = 0, t = T, q = o, g = G;
    for (let k = d; ; k++) {          // the rest of this turn, if no boom comes: the pile after each gem
      tt[n] = t; oo[n] = q; gg[n] = g; n++;
      if (a + k >= GOAL || g === 0) break;
      g--; if (g === 0 && free - k - 1 > 0) { g = free - k - 1; t = less(t); q = 0; }
    }
    let best = 0, bank = 0, dig = 0;
    for (let i = n - 1; i >= 0; i--) {
      const k = d + i, T1 = tt[i], o1 = oo[i], G1 = gg[i];
      if (a + k >= GOAL) { best = bank = 1; dig = 0; continue; }
      bank = k === 0 ? -1 : a + b + k === GEMS ? .5 : 1 - start(b, a + k, T1, o1, G1);
      const lost = 1 - (o1 + 1 < T1 ? start(b, a, T1, o1 + 1, G1) : T1 === 1 ? loop : V[at(b, a, less(T1), 0, free)]), B = T1 - o1;
      dig = G1 > 0 ? (G1 * best + B * lost) / (G1 + B) : lost;
      best = Math.max(bank, dig);
    }
    if (out) { out.bank = bank; out.dig = dig; }
    return best;
  }
  function solve() {
    V = new Float32Array(GOAL * GOAL * (BOOMS + 1) * BOOMS * (GEMS + 1));
    for (let sum = Math.min(GEMS - 1, 2 * GOAL - 2); sum >= 0; sum--) {          // saved gems only ever grow, and booms only ever leave: later positions first
      const free = GEMS - sum, lo = Math.max(0, sum - GOAL + 1), hi = Math.min(GOAL - 1, sum);
      for (let a = lo; a <= sum - a; a++) {          // one boom left and the pile whole again: two positions that lead to each other
        const b = sum - a; let x = .5, y = .5;
        for (let i = 0; i < 200; i++) { const x1 = weigh(a, b, 0, 1, 0, free, y), y1 = weigh(b, a, 0, 1, 0, free, x1), step = Math.abs(x1 - x) + Math.abs(y1 - y); x = x1; y = y1; if (step < 1e-7) break; }
        V[at(a, b, 1, 0, free)] = x; V[at(b, a, 1, 0, free)] = y;
      }
      for (let T = 1; T <= BOOMS; T++) for (let o = T - 1; o >= 0; o--) for (let a = lo; a <= hi; a++) {
        const b = sum - a, loop = T === 1 ? V[at(b, a, 1, 0, free)] : 0;
        for (let G = T === 1 ? free - 1 : free; G > 0; G--) V[at(a, b, T, o, G)] = weigh(a, b, 0, T, o, G, loop);
      }
    }
  }
  // what saving and digging are worth in this position: { bank, dig }, chances to win
  function chances(v) {
    if (!V) solve();
    const c = v.counts, a = v.scores[v.me], b = v.scores[1 - v.me], out = {};
    weigh(a, b, c.atRisk, c.boomTotal, c.boomsOut, c.gemsInDraw, V[at(b, a, 1, 0, GEMS - a - b)], out);
    return out;
  }

  // ---------------- the choice: 'dig' or 'bank' ----------------
  // L: how well it plays (data.js, dials and styles): { right, bold }, or { odds: how daring } for somebody who only goes by the odds
  function decide(v, L) {
    const c = v.counts, g = c.atRisk;
    if (g <= 0) return 'dig';
    if (c.gemsInDraw <= 0) return 'bank';
    const mine = v.scores[v.me], bestOther = Math.max(0, ...v.scores.filter((x, i) => i !== v.me));
    if (v.race && mine + g >= v.target) return 'bank';
    if (c.saved + g >= GEMS && mine + g > bestOther) return 'bank';
    if (L.odds) return odds(c, L.odds) ? 'dig' : 'bank';
    const M = moodOf(L, v.luck), best = digs(v);
    return (M === 'careful' ? best && odds(c, D.risk.careful) : M === 'bold' ? best || (v.nerve === undefined ? .5 : v.nerve) >= D.push * g : best) ? 'dig' : 'bank';
  }
  // this turn's mood: 'right', 'careful' or 'bold'
  const moodOf = (L, luck) => (!luck || luck[0] < L.right ? 'right' : luck[1] < L.bold ? 'bold' : 'careful');
  // do the odds say dig, for somebody this daring?
  function odds(c, risk) { const g = c.atRisk / risk; return c.gemsInDraw / c.drawCount > g / (g + 1); }
  // the best move: is it to dig?
  function digs(v) {
    if (v.race && solvable) { const w = chances(v); return w.dig > w.bank; }
    return odds(v.counts, D.risk.table);
  }
  // what the rivals go by when they talk and look happy or worried: the gems everybody has saved, and a boom on the table. Never the mood of a turn, which nobody sees
  const Rivals = TL.rivals.make({ dials: D.dials, styles: D.styles, campaign: D.campaign, old: D.oldLevels, beginner: D.beginner,
    points: (v, seat) => v.scores[seat], goal: D.rules.race.target, big: D.talk,
    // "the actual high score is how few points the opponent had when you won the game" (Patrick, January 1, 2027)
    best: { as: 'least', lower: true, wins: true, name: 'best win', say: GOAL + ' to #', of: (v, seat) => (v.race ? Math.max(...v.scores.filter((_, i) => i !== seat)) : null),
      // "Like I just lost 20 to 18, so it can say the best I've done is me getting 18" (Patrick, the same day): until the first win
      until: { as: 'most', name: 'best try', say: '# of ' + GOAL, of: (v, seat) => (v.race ? v.scores[seat] : null), last: (r, seat) => ((r.scores || []).length === 2 ? r.scores[seat] : null) } },
    moment: (a, b, seat) => (b.phase === 'boomed' && a.phase !== 'boomed' && b.lastBoom && b.lastBoom.seat === seat && b.lastBoom.lost >= D.talk ? 'lose' : undefined),
    // the bars: how many of its turns it plays right, and whether its other turns are too careful or too bold
    skills: [{ name: 'Judgment', of: d => d.right }, { name: 'Nerve', of: d => .5 + (1 - d.right) * ((d.bold === undefined ? .5 : d.bold) - .5) }] });
  return { decide, chances, moodOf, Rivals };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = OneMoreBots;

;
/* ==== games/one-more/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign; platinum and the extra one are the ways of playing this game is about (why these: NOTES.md).
(() => {
  const A = TL.achievements, orHarder = TL.rivals.orHarder('skilled'), of = (x, k) => (x.memo[x.seat] || {})[k] || 0, DOWN = 10, won = x => x.over && A.beat('skilled', x);
  A.define('one-more', A.ladder([['pebble', 'Pebble'], ['flint', 'Flint'], ['ruby', 'Ruby'], ['sapphire', 'Sapphire'], ['dragon', 'The Dragon']],
    { last: { id: 'hard' } }).concat([          // ('hard': what The Dragon's level was called when this was first given out; an id never changes)
    { id: 'bank-10', tier: 'platinum', title: 'One more… one more…', text: 'Bank 10 gems in a single turn.', when: (s, x) => of(x, 'bank') >= 10 },
    { id: 'dragon-twice', tier: 'platinum', title: 'The hoard is yours', text: 'Beat The Dragon twice in a row.', end: true, before: store => (store.json('rival:dragon') || {}).run >= 2 },
    { id: 'comeback', tier: 'extra', title: 'Out of the dark', text: `Win on ${orHarder} after being down by ${DOWN} gems or more.`, end: true, when: (s, x) => won(x) && of(x, 'down') >= DOWN },
    { id: 'no-boom', tier: 'extra', title: 'Quiet cave', text: `Win on ${orHarder} without ever drawing a bomb.`, end: true, when: (s, x) => won(x) && !x.memo.late && !of(x, 'boom') },
  ]), {
    // each player's biggest bank, how far behind they have been, and how many bombs they drew
    watch: (memo, s, was, x) => {
      const sc = OneMoreRules.scores(s), mine = sc.map((_, i) => memo[i] || (memo[i] = {}));
      sc.forEach((n, i) => { const best = Math.max(...sc.filter((_, k) => k !== i)); if (best - n > (mine[i].down || 0)) mine[i].down = best - n; });
      if (x.move === 'bank') mine[x.seat].bank = Math.max(mine[x.seat].bank || 0, s.banked);
      if (s.phase === 'boomed' && was.phase !== 'boomed') mine[x.seat].boom = (mine[x.seat].boom || 0) + 1;
    },
  });
})();

;
/* ==== games/one-more/game.js ==== */
/* =====================================================================
   One More… on the engine (roadmap step 2). Everything you see and touch is the engine's: the table, the piles, the
   dug row, the buttons, the computer players, Undo, online play and watching. This file is the rules, written on the
   engine's zones (modules/zones.js) and turns (modules/turns.js), with every number from GAME_DATA (data.js). The computer
   players are in bots.js.
   The rules are the original game's exactly: the same seed deals the same deck, shuffles the same way at each refresh and
   takes out the same boom, so a game plays out move for move as it did (tests/game.test.js plays thousands side by side).
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL, D = GAME_DATA, P = OneMorePieces, R = D.rules, Z = TL.zones;
  const TOTAL = D.deck.gems + D.deck.booms;
  const isBoom = uid => /^boom#/.test(uid);
  const saved = seat => Z.at('saved', seat);
  const RUN = [0, 2, 5, 7, 10, 12, 14, 17], runRate = k => Math.pow(2, RUN[Math.min(k, RUN.length - 1)] / 12);          // how a run of gems climbs, in semitones (no thirds: neither glad nor sad)

  // ---------------- what is public ----------------
  const nSeats = s => s.order.length;
  const boomTotal = s => D.deck.booms - Z.count(s, 'out');
  const boomsOut = s => Z.items(s, 'boom-pile').filter(isBoom).length;
  const scores = s => s.order.map((x, i) => Z.count(s, saved(i)));          // by seat
  const savedTotal = s => scores(s).reduce((a, b) => a + b, 0);
  const race = s => !!R.race && nSeats(s) === R.race.players;
  // in the race, the gems dug this turn make it: they are banked by themselves and the game is won, with nothing to choose (Patrick, January 1, 2027)
  const reached = s => race(s) && !s.over && s.phase === 'turn' && Z.count(s, 'dug') > 0 && Z.count(s, saved(s.turn)) + Z.count(s, 'dug') >= R.race.target;
  function counts(s) {
    const draw = Z.items(s, 'draw'), boomsInDraw = draw.filter(isBoom).length;
    return { drawCount: draw.length, boomsInDraw, gemsInDraw: draw.length - boomsInDraw, boomsOut: boomsOut(s), boomTotal: boomTotal(s), atRisk: Z.count(s, 'dug'), saved: savedTotal(s) };
  }

  // ---------------- refresh: everything nobody has saved goes back in (never the cards on the table this turn) ----------------
  function refresh(s) {
    const random = TL.random(s);
    const list = Z.items(s, 'boom-pile').concat(Z.items(s, 'draw'));
    random.shuffle(list);
    s.zones['boom-pile'].items = []; s.zones['boom-pile'].shown = {};
    s.zones.draw.items = list; s.zones.draw.shown = {}; s.zones.draw.seen = {};
    for (let k = 0; k < (R.boomsRemovedPerRefresh || 0); k++) {          // a boom leaves the game each time through, but there are always minBooms
      if (boomTotal(s) <= R.minBooms) break;
      const i = list.findIndex(isBoom); if (i < 0) break;
      Z.move(s, list[i], 'out');
    }
    s.refreshes++;
  }
  // only booms left in the draw pile: refresh at once, if that brings at least one gem back
  function autoRefresh(s) {
    if (s.over) return null;
    if (Z.items(s, 'draw').some(c => !isBoom(c))) return null;
    if (!Z.items(s, 'boom-pile').some(c => !isBoom(c))) return null;
    refresh(s); return 'auto';
  }
  function passTurn(s) { s.lastBoom = null; TL.turns.next(s); s.phase = 'turn'; return autoRefresh(s); }

  // ---------------- the end ----------------
  function result(s, reason) {
    const sc = scores(s), best = Math.max(...sc);
    const winners = sc.map((v, i) => (v === best ? i : -1)).filter(i => i >= 0);
    const pos = seat => s.order.indexOf(seat);
    const ranked = sc.map((v, i) => i).sort((a, b) => sc[b] - sc[a] || pos(a) - pos(b));
    const ranking = [];
    ranked.forEach((seat, k) => ranking.push({ seat, score: sc[seat], place: k > 0 && sc[seat] === ranking[k - 1].score ? ranking[k - 1].place : k + 1 }));
    return { reason, scores: sc, winners, winner: winners.length === 1 ? winners[0] : undefined, tie: winners.length > 1, ranking, order: s.order.slice() };
  }
  function checkOver(s) {
    let reason = null;
    if (race(s) && scores(s).some(x => x >= R.race.target)) reason = 'target';
    else if (savedTotal(s) === D.deck.gems) reason = 'all-saved';
    if (!reason) return false;
    s.over = true; s.phase = 'over'; s.result = result(s, reason);
    return true;
  }
  // a rematch (the rulebook): fewest gems first, then the second fewest...; two players: the loser first, after a tie whoever went second
  function rematchOrder(r) {
    const pos = seat => r.order.indexOf(seat);
    if (r.scores.length === 2 && r.scores[0] === r.scores[1]) return r.order.slice().reverse();
    return r.scores.map((v, i) => i).sort((a, b) => r.scores[a] - r.scores[b] || pos(a) - pos(b));
  }

  // ---------------- computer players: bots.js ----------------
  const { decide, Rivals } = OneMoreBots;
  // a computer's luck this turn, two numbers from 0 to 1: bots.js makes its mood of them. Fixed by the game's seed and the turn, so Undo, a reload and a
  // save opened later never roll it again; its own generator, so the deck and the shuffles never notice. Only whoever is to move sees it in the view: nobody reads a rival's mood
  const luck = s => { const r = TL.random({ rng: TL.seedFrom(['mood', s.moods, s.turnCount].join(':')) }); return [r.next(), r.next()]; };
  // whether a bold turn goes on: a number from 0 to 1 for this gem of this turn, fixed in the same way
  const nerve = (s, k = 0) => TL.random({ rng: TL.seedFrom(['nerve', s.moods, s.turnCount, Z.count(s, 'dug') + k].join(':')) }).next();
  // how many more gems a computer would dig before it banks, if no boom comes: 1 is its last card. Counted up to n
  function toGo(s, seat, level, n) {
    const v = Game.viewFor(s, seat), L = Rivals.dials(level, s);
    for (let k = 0; k <= n; k++) { const c = v.counts; if (decide(Object.assign({}, v, { nerve: nerve(s, k), counts: Object.assign({}, c, { atRisk: c.atRisk + k, gemsInDraw: c.gemsInDraw - k, drawCount: c.drawCount - k }) }), L) === 'bank') return k; }
    return n + 1;
  }
  const choose = (v, dials, moves) => (v.phase === 'boomed' ? moves.find(m => m.move === 'next') : moves.find(m => m.move === decide(v, dials)) || moves[0]);

  // ---------------- the cards on screen ----------------
  const gemWord = n => n + (n === 1 ? ' gem' : ' gems');
  const SHUFFLED = 'Every card nobody saved was shuffled back in, and a bomb left the game.';
  const inner = svg => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');

  const Game = TL.defineGame({
    id: 'one-more', version: 2,
    title: D.title, tagline: `Push your luck to be the first to collect ${R.race.target} gems!`,
    credits: 'A game by Patrick Blim-Hockberger & Robert Warmka',
    seats: { min: D.players.min, max: D.players.max, colours: ['Teal', 'Pink', 'Yellow', 'Blue', 'Purple', 'Green'] },          // the original game's gem colours, as Tabletop Simulator colours
    components: P.components, faces: P.faces, layout: P.layout,
    theme: 'night', hidden: false,
    ...Rivals.game,
    // glass in an empty cave: high and clear, with an echo, over silence
    soundBook: ({ noise, glass, stone, at, echo }) => { const CAVE = [[.13, .34, 2600], [.29, .15, 1500]]; return {
      dig: { level: 0.94, v: echo([noise(.02, .7, { bp: 2700, q: .9 })].concat(stone(760, .045, .45), noise(.09, .2, { bp: [1500, 700], q: 1, at: .02, a: .01 })), [[.13, .22, 1500]]), cents: 140, db: 1.5 },
      gem: { level: 0.74, v: echo(glass(1046, .5, .34).concat(noise(.004, .3, { hp: 4000 })), CAVE), cents: 0, db: 1, room: 'cue' },
      bank: { level: 0.7, v: [0, .06, .105, .17, .21, .29, .34].flatMap((t, i) => at(t, glass(1500 + (i * 4 % 7) * 210, .16, .22))).concat(noise(.42, .16, { bp: [2600, 1100], q: .7, a: .05 }), at(.43, [{ w: 'sine', f: [230, 120], d: .16, g: .6, a: .002 }, noise(.08, .5, { bp: 700, q: .9 })])), cents: 40, db: 1, room: 'cue' },
      boom: { level: 0.98, v: [noise(.05, 1, { lp: 6000 }), noise(1.5, .9, { lp: [2600, 160], a: .004 }), noise(.9, .5, { bp: [900, 260], q: .8, a: .01 }), { w: 'sine', f: [130, 34], d: 1.1, g: .7, a: .003 }, { w: 'triangle', f: [310, 70], d: .4, g: .4, a: .002, lp: 1200 }]
        .concat([.55, .7, .78, .97, 1.1, 1.32, 1.6].flatMap((t, i) => at(t, stone(620 + (i * 3 % 5) * 170, .04, .2 - i * .02).concat(noise(.012, .16 - i * .015, { bp: 1900, q: 1 }))))), room: 'moment' },
    }; },
    get art() {          // the box art: two gems and a boom fanned out, drawn from the cards themselves
      const card = (id, x, r) => { const c = P.components.find(k => k.id === id); return `<g transform="translate(${x} 16) rotate(${r} 31.5 88)">${(id === 'boom' ? P.faces.boom : P.faces.gem)(c, 1).replace(/^<svg[^>]*>/, '<svg x="0" y="0" width="63" height="88" viewBox="0 0 63 88">')}</g>`; };
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 120">${card('gem-teal', 30, -17)}${card('gem-pink', 79, -3)}${card('boom', 126, 13)}</svg>`;
    },
    help: [
      'Tap the pile to dig: turn over the top card. A gem is yours… for now.',
      'Tap Bank (or your gems, or your own pile) to save every gem you dug this turn. They are yours for good, and your turn ends.',
      'Dig a bomb and you lose every gem you dug this turn: they go to the discard pile. Dig for just one more…?',
      `${D.players.min} players: the moment your saved gems and this turn\u2019s gems make ${R.race.target}, you win (${R.race.target - 1} each, with every gem saved, is a tie).\n${D.players.min + 1}–${D.players.max} players: when all ${D.deck.gems} gems are saved, the most gems wins.`,
      `There are ${D.deck.gems} gems and ${D.deck.booms} bombs. When the last bomb is drawn, everything nobody has saved is shuffled back in, and one bomb is taken out of the game (never the last one): the deck gets safer each time through.`,
      'The fine print:\n' + D.texts.judgments.map(j => '• ' + j).join('\n'),
    ].join('\n\n'),
    tips: {
      start: D.texts.hintDig,
      more: D.texts.hintMore,
      boom: 'A bomb! Every gem dug this turn went to the discard pile. The turn passes by itself in a moment.',
      refresh: SHUFFLED,
    },

    setup(o) {
      const s = { rng: o.seed, phase: 'turn', lastBoom: null, refreshes: 0, over: false, result: null, news: null, banked: 0, moods: o.seed >>> 0 };
      Rivals.setup(s, o);          // (which rival of the campaign, or which style)
      Z.setup(s, Game, o.seats, null);                                     // the zones, from the layout
      s.zones.draw.items = []; s.zones.draw.shown = {};
      const deck = TL.random(s).shuffle(Array.from({ length: TOTAL }, (_, n) => P.uidOf(n)));          // the original game's deal, card for card
      Z.add(s, 'draw', deck);
      // who starts: random (the rulebook), on its own generator so the deck is the same; a rematch seats by the last result
      const order = o.previous && o.previous.order && o.previous.order.length === o.seats ? rematchOrder(o.previous)
        : TL.random({ rng: TL.seedFrom('order:' + o.seed) }).shuffle([...Array(o.seats).keys()]);
      // the setting: whoever goes second starts with a gem saved. Always the same gem card, so the shuffle of the others is as fair as before
      if ((o.options || {}).headStart && race(Object.assign(s, { order }))) for (let k = 0; k < R.headStart; k++) Z.move(s, P.uidOf(k), saved(order[1]));
      TL.turns.start(s, order);
      return s;
    },
    ...TL.campaign.ladder(D.campaign, s => (s.result ? s.result.winners : [])),
    active: s => (s.over ? [] : [s.turn]),
    result: s => s.result,
    viewFor(s, seat) {
      const v = Z.view(s, seat, Game); delete v.moods;
      return Object.assign(v, { me: seat, counts: counts(s), scores: scores(s), race: race(s), reached: reached(s), target: race(s) ? R.race.target : null, gemTotal: D.deck.gems }, seat === s.turn && !s.over ? { luck: luck(s), nerve: nerve(s) } : {});
    },

    moves: {
      dig(s) {
        if (s.phase !== 'turn') return 'you cannot dig now';
        if (reached(s)) return 'the game is won';
        if (!Z.count(s, 'draw')) return 'the pile is empty';
        s.news = null;
        const card = Z.top(s, 'draw');
        if (isBoom(card)) {
          const lost = Z.items(s, 'dug').slice();
          for (const c of lost) Z.move(s, c, 'boom-pile');
          Z.move(s, card, 'boom-pile');
          s.lastBoom = { card, lost: lost.length, seat: s.turn, final: boomsOut(s) === boomTotal(s) };
          s.phase = 'boomed';
          return;
        }
        Z.move(s, card, 'dug');
        if (!reached(s) && autoRefresh(s)) s.news = 'refresh';
      },
      bank(s) {
        if (s.phase !== 'turn') return 'you cannot bank now';
        const n = Z.count(s, 'dug'); if (!n) return 'dig first: there is nothing to save';
        s.news = null;
        for (const c of Z.items(s, 'dug').slice()) Z.move(s, c, saved(s.turn));          // in the order they were dug
        s.banked = n;
        if (checkOver(s)) return;
        if (passTurn(s)) s.news = 'refresh';
      },
      next(s) {
        if (s.phase !== 'boomed') return 'there is nothing to pass';
        s.news = null;
        const final = boomsOut(s) === boomTotal(s);
        if (final) refresh(s);
        const again = passTurn(s);
        if (final || again) s.news = 'refresh';
      },
    },
    legalMoves(s, seat) {
      if (s.over || seat !== s.turn) return [];
      if (s.phase === 'boomed') return [{ move: 'next', ui: { button: 'OK', auto: D.pace.boomAutoMs, guard: D.pace.boomGuardMs } }];
      if (reached(s)) return [{ move: 'bank', ui: { tap: saved(seat), auto: D.pace.reachMs } }];
      const out = [], n = Z.count(s, 'dug');
      if (Z.count(s, 'draw')) out.push({ move: 'dig', ui: { tap: 'draw' } });
      if (n) { out.push({ move: 'bank', ui: { button: 'Bank ' + n } }); out.push({ move: 'bank', ui: { tap: saved(seat) } }); }
      return out;
    },
    bots: Rivals.bots(choose),
    // the computer's pace: a beat before its first card, quick while it is an easy choice, slower near the moment it stops, a pause before its last card, a beat before it banks,
    // and a boom clears itself after a moment
    botWait(s, seat, level) {
      const P = D.pace;
      if (s.phase === 'boomed') return P.boomAutoMs; if (reached(s)) return P.reachMs;
      const dug = Z.count(s, 'dug');
      if (!dug) return P.botStart;
      const k = toGo(s, seat, level, P.botNear.length); if (!k) return P.botSave;
      return Math.round(P.botDraw + Math.max(0, (P.botNear[k - 1] || 0) - P.botDraw) * Math.min(1, dug / P.botStakes));
    },
    // a tap makes it go faster (rush in table.js), but every card lands, and the last one, or a boom, lies there long enough to be seen
    botLeast(s, seat, level, fast = 1) {
      const P = D.pace, land = P.landMs / fast; if (s.phase === 'turn' && !reached(s)) { if (!Z.count(s, 'dug')) return P.botStartLeast; if (toGo(s, seat, level, 0)) return Math.min(land, P.botDraw); }
      return land + P.restMs;
    },
    // the end waits until the last gem has landed
    endWait: s => D.pace.gemFly + Math.max(0, (s.banked || 1) - 1) * D.pace.countStep + D.pace.overDelay,
    botSays: (s, seat, level) => (s.phase === 'turn' && Z.count(s, 'dug') >= D.pace.botStakes && toGo(s, seat, level, 1) === 1 ? 'think' : ''),
    table: OneMoreTable,          // (its table in Patrick's original layout: table.js, theme.js)
    reload: 'table', undo: false,          // (no Undo: "I don't think undo should be in one more at all", Patrick, January 1, 2027)
    rematch: true,          // (against the same opponent, a new game from the main menu seats by the last result too)
    check(s) {
      const all = Z.all(s);
      if (all.length !== TOTAL || new Set(all).size !== TOTAL) return 'a card is lost or doubled';
      if (Z.count(s, 'out') > D.deck.booms - R.minBooms) return 'too many bombs left the game';
      return null;
    },

    // ---------------- the screen ----------------
    banner(v, seat, info) {
      const goal = v.race ? ' · first to ' + v.target : '';
      if (v.over) return 'Game over';
      const name = info.names[v.turn] || 'Player ' + (v.turn + 1);
      if (v.phase === 'boomed') { const l = v.lastBoom || {}; return 'BOOM! ' + (seat === v.turn ? 'You lost ' : name + ' lost ') + (l.lost ? gemWord(l.lost) : 'nothing') + (l.final ? ' · that was the last bomb' : ''); }
      if (v.reached) return (seat === v.turn ? 'You have ' : name + ' has ') + gemWord(v.target) + '!';
      if (seat === v.turn) return (v.counts.atRisk ? 'Dig again, or Bank ' + v.counts.atRisk : 'Your turn: tap the pile to dig') + goal;
      return name + (v.counts.atRisk ? ' has ' + gemWord(v.counts.atRisk) + ' at risk' : '\u2019s turn') + goal;
    },
    tipsFor(s, mv) {
      if (s.news === 'refresh') return ['refresh'];
      if (mv.move === 'dig' && s.phase === 'boomed') return ['boom'];
      if (mv.move === 'dig' && Z.count(s, 'dug') === 1 && !reached(s)) return ['more'];
      return [];
    },
    soundFor(before, after, mv) {
      const shuffle = after.news === 'refresh' ? [{ name: 'shuffle', after: 320 }] : [];
      if (mv.move === 'dig') {
        if (after.phase === 'boomed') return ['dig', { name: 'boom', after: 60 }];
        return ['dig', { name: 'gem', rate: runRate(Z.count(before, 'dug')), after: 140 }].concat(shuffle);
      }
      if (mv.move === 'bank') return ['bank'].concat(shuffle);
      return shuffle.length ? shuffle : null;
    },
    fxFor(before, after, mv) {
      if (mv.move === 'dig' && after.phase === 'boomed') return ['shake', { kind: 'flash', zone: 'boom-pile', colour: '#ffb347' }];
      if (mv.move === 'bank') return [{ kind: 'flash', zone: saved(before.turn), colour: '#3df2d0' }];
      return [];
    },
    resultText(s, names) {
      const r = s.result, nm = i => names[i] || 'Player ' + (i + 1);
      let title, why;
      if (r.tie && r.scores.length === 2) { title = 'A tie!'; why = r.scores[0] + ' gems each: every gem is saved.'; }
      else if (r.tie) { title = 'Shared win'; why = r.winners.map(nm).join(' & ') + ' tie with ' + r.scores[r.winners[0]] + '.'; }
      else { title = nm(r.winners[0]) === 'You' ? 'You win!' : nm(r.winners[0]) + ' wins!'; why = r.reason === 'target' ? `First to ${R.race.target} gems.` : `All ${D.deck.gems} gems are saved.`; }
      const ord = p => ['', '1st', '2nd', '3rd'][p] || p + 'th';
      const first = nm(rematchOrder(r)[0]);
      return { title, lines: [why].concat(r.ranking.map(x => `${r.winners.includes(x.seat) ? '👑 ' : ord(x.place) + ': '}${nm(x.seat)}, ${gemWord(x.score)}`), [(first === 'You' ? 'You go' : first + ' goes') + ' first next time.']) };
    },

    // a game saved by the page this game had earlier in December 2026 (the original screen on the toolkit) is carried over once: same cards, same seats
    importSave: { key: 'save', convert: text => fromOld(JSON.parse(text)) },
  });

  // ---------------- the save from earlier in December 2026 (the original game's Engine.serialize, plus its seats) ----------------
  // The original game's engine numbered players in turn order; here a seat is a person, so old player k becomes seat k, in that order.
  function fromOld(sv) {
    if (!sv || sv.v2 !== 1 || !sv.game || !Array.isArray(sv.seats)) throw new Error('not an earlier One More… save');
    const g = sv.game, n = g.n, u = x => x.map(P.uidOf);
    const s = Game.setup({ seats: n, seed: 1 });
    s.rng = g.rngState >>> 0;
    s.zones.draw.items = u(g.draw); s.zones['boom-pile'].items = u(g.boomPile); s.zones.dug.items = u(g.table); s.zones.out.items = u(g.gone || []);
    for (let i = 0; i < n; i++) s.zones[saved(i)].items = u(g.safe[i]);
    TL.turns.start(s, [...Array(n).keys()]);
    s.turn = g.current; s.turnCount = g.turnNo; s.refreshes = g.refreshes || 0;
    s.phase = g.final ? 'turn' : g.phase;
    s.lastBoom = s.phase === 'boomed' && g.lastBoom ? { card: P.uidOf(g.lastBoom.card), lost: g.lastBoom.lost.length, seat: g.current, final: false } : null;
    if (s.lastBoom) s.lastBoom.final = boomsOut(s) === boomTotal(s);
    if (g.final) { s.over = true; s.phase = 'over'; s.result = result(s, g.final.result.reason); }
    const level = { careful: 'easy', steady: 'medium', daring: 'hard' };
    const players = sv.seats.map(x => (x.kind === 'computer' ? { kind: 'bot', level: level[x.style] || 'medium', name: x.name } : { kind: 'human', name: x.name }));
    const bad = Game.check(s); if (bad) throw new Error('the earlier save does not add up: ' + bad);
    return { players, state: s };
  }

  root.OneMoreGame = Game;
  root.OneMoreRules = { decide, rematchOrder, fromOld, counts, scores };
  if (typeof module !== 'undefined' && module.exports) module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);

;
