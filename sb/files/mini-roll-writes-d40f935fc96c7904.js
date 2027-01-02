/* ==== games/mini-roll-writes/data.js ==== */
/* Mini Roll & Writes: the cards and every number of the rules. It started as the original game's script and is this game's own file now, so change it here. */
// Mini Roll & Writes — Patrick Blim-Hockberger's five tiny dice games, one box. Every rule and number lives here.
const GAME_DATA = {
  version: '1.0',
  title: 'Mini Roll & Writes',
  // how well the computers play, by the library's levels (engine/modules/rivals.js: their names stand there). sharp: 0 by feel, 1 with good sense, 2 the best there is in that game (bots.js);
  // a number between two: now one, now the other
  dials: { casual: { sharp: 0 }, capable: { sharp: .5 }, skilled: { sharp: 1 }, expert: { sharp: 1.5 }, master: { sharp: 2 } },
  beginner: { sharp: .5 },          // like somebody's first game, for the measure of how hard each wizard is (node tools/balance.js mini-roll-writes --climb)
  // The campaign (Patrick, January 1, 2027, yes to five levels: one wizard for each tiny game, from Target Practice, mostly luck, up to Wizard Battleship, mostly thinking). Who they are is Claude's.
  // id: the game, and a name in people's progress, so it never changes. One game each, no match.
  // clumsy: how often a hit in Target Practice goes unseen, and both dice are rolled again
  campaign: [
    { id: 'tp', name: 'Tumble', what: 'First week at wizard school', who: ['Tumble'], level: 'casual', ai: { sharp: 0, clumsy: .35 } },
    { id: 'darts', name: 'Zing', what: 'Throws first, aims later', who: ['Zing'], level: 'capable' },
    { id: 'lie', name: 'Madame Maybe', what: 'Never gives a straight answer', who: ['Madame Maybe'], level: 'skilled' },
    { id: 'survivor', name: 'The ember twins', what: 'Two against one, by the fire', who: ['Cinder', 'Soot'], level: 'expert' },
    { id: 'ship', name: 'Professor Ping', what: 'Hears whatever you hide', who: ['Professor Ping'], level: 'master' },
  ],
  // each wizard: a line about them, what they say, and how they look (table.js, wizard)
  people: {
    Tumble: { what: 'First week at wizard school', hat: '#3f8fd6', hair: '#d9773a', skin: '#f6cfa6', says: { score: ['It worked? It worked!', 'I meant to do that.'], lose: 'Oops.', yours: 'Can you teach me that?', win: 'I won? Tell my mom!', beaten: 'I’ll ask for a bigger wand.' } },
    Zing: { what: 'Throws first, aims later', hat: '#2fa37a', hair: '#f2c14e', skin: '#c98d5e', says: { score: ['Zing!', 'Too easy.'], lose: 'The wall moved.', yours: 'Lucky wind.', win: 'Straight to the point.', beaten: 'Best of a hundred?' } },
    'Madame Maybe': { what: 'Never gives a straight answer', hat: '#a03f8f', hair: '#3a2350', skin: '#e9b98f', says: { score: ['I saw it in your eyes.', 'You blinked.'], lose: 'You read me. Maybe.', yours: 'Is that so?', win: 'I told you so. Did I?', beaten: 'I let you win. Maybe.' } },
    Cinder: { what: 'Always one more roll', hat: '#e0332f', hair: '#ff9a3c', skin: '#f2c19a', says: { score: ['Burn bright!', 'Hot hands!'], lose: 'Too hot!', win: 'The fire chose me.', beaten: 'Burned out.' } },
    Soot: { what: 'Stops while it is warm', hat: '#4a4658', hair: '#8d8a9c', skin: '#f2c19a', says: { score: ['Nice and warm.', 'I’ll take that.'], lose: 'Up in smoke.', win: 'Slow and smoky.', beaten: 'Fine. Keep the idol.' } },
    'Professor Ping': { what: 'Hears whatever you hide', hat: '#5a43cf', hair: '#f1eefc', skin: '#f0c8a4', says: { score: ['Ping! There you are.', 'I heard it breathing.'], lose: 'Hm. Louder than I thought.', yours: 'Good ears.', win: 'You hide very loudly.', beaten: 'Remarkable. I heard nothing.' } },
  },
  matchOptions: [3, 1],          // best of three games, or a single game
  games: {
    darts: {
      title: 'Wizard Darts', icon: '🎯', tag: 'Aim for a number on the magic wall: the harder the shot, the more it scores.',
      die: 10, wall: [1, 10], rounds: 3, roundOptions: [3, 4], goalOptions: [0, 21, 25],     // goal 0 = play the rounds instead of racing to a score
      match: 3, extraRoundsOnTie: true,
    },
    ship: {
      title: 'Wizard Battleship', icon: '🔮', tag: 'Hide two numbers. Ping with radar, then strike the other wizard’s.',
      range: 20, targets: 2, radarDice: 2, narrow: 1, wide: 3, match: 3,
    },
    lie: {
      title: 'Where’s the Lie?', icon: '🤥', tag: 'Roll in secret, say what you like — and catch the bluffs.',
      die: 10, goal: 50, bonus: 1, secondStart: 4,     // secondStart: the points the wizard who goes second starts with (Patrick, December 31, 2026)
    },
    tp: {
      title: 'Target Practice', icon: '🎲', tag: 'Roll two dice to knock out every one of your opponent’s targets.',
      cards: [[2, 3], [4], [5], [6], [7], [8], [9], [10], [11, 12]], dice: 2, die: 6, rerolls: 1, finalRerolls: 2, keepMax: 1,
    },
    survivor: {
      title: 'Survivor Dice Game', icon: '🔥', tag: 'Roll flames for a better advantage. Stop before every die is a skull, or lose your vote.',
      players: 3, dice: 5, faces: ['flame', 'flame', 'skull', 'skull', 'blank', 'blank'],
      rewards: [[4, 'Safety Without Power', 'Good for 1 Tribal'], [6, 'Idol', 'Good for 1 Tribal'], [7, 'Idol', 'Good for 2 Tribals'], [8, 'Idol', 'Good until the merge'], [9, 'Idol', 'Good until Final 9'], [10, 'Idol', 'Good until Final 7'], [11, 'Idol', 'Good until Final 5']],          // [flames, advantage, how long it is good]
    },
  },
  ai: { delay: 650, look: 1100 },            // ms the computer waits before it acts, so you can follow; ms the dice lie there with their total before it is scored
  help: {
    darts: [
      'Set the magic dart wall to a difficulty of 1–10, then make a dart of light and throw it: roll a d10. If you roll that number or higher you hit, and score that many points. The harder the shot, the more it is worth — and the less likely you are to hit it.',
      'Three rounds (or four, or race to 21 or 25, as chosen). Each round the player with the lower score throws second. The highest score at the end wins; a tie means extra rounds until someone is ahead after a round.',
      'Advantage: when the score is tied, the player with the advantage goes second. The first game, a d10 roll decides who has it; after that, whoever lost the last game. A match is best of three games.',
    ],
    ship: [
      'Each wizard secretly writes down two different numbers from 1 to 20. Those are your targets. A d20 roll decides who goes first; after that, whoever lost the last game goes first.',
      'On your turn use radar or attack. Radar: roll two d20s, pick one, then choose narrow (±1) or wide (±3). If one or more of your opponent’s targets is in that range they must say so (they do not say which). Attack: say any number from 1 to 20 — if it is one of their targets, it is destroyed.',
      'Destroy both of their targets to win. A match is best of three games.',
    ],
    lie: [
      'Roll a d10 in secret and say you rolled any number from 1 to 10 — tell the truth or lie. The other player may accuse you of lying.',
      'No accusation: you score the number you said. If you had really lied you may reveal your die for 1 extra point. Accused and caught: you score nothing and they score the size of the lie (the number you said minus what you rolled). Accused wrongly: you score your number and take another turn.',
      'The first player to 50 points wins. Whoever goes second starts on 4 points, because going first helps. A d10 roll decides who goes first.',
    ],
    tp: [
      'Each player has nine targets: 2/3, 4, 5, 6, 7, 8, 9, 10 and 11/12. Knock out all of your opponent’s targets by rolling the numbers on them.',
      'On your turn roll both dice. If the total hits one of their targets you may stop and hit it. Or you may keep one die and roll the other again (or roll both again). Then check for a hit, and it is the next player’s turn. When either player has only one target left, you may re-roll up to two times a turn.',
    ],
    survivor: [
      'Three contestants are on a journey, and each one decides alone. Playing is optional: win an advantage, or risk your vote.',
      'Roll five dice. Each has two flames, two skulls and two blanks. Every flame you roll is +1 flame point. Flames and blanks can be rolled again for more. Skulls stay.',
      'Stop at any time to take the advantage your flames are worth. If all five dice become skulls, you win nothing and lose your vote.',
      '4 flames: Safety Without Power (1 Tribal). 6: an Idol (1 Tribal). 7: an Idol (2 Tribals). 8: an Idol until the merge. 9: until Final 9. 10: until Final 7. 11: until Final 5.',
    ],
  },
  judgments: [
    'Where’s the Lie? — a lie’s size is the difference between what you said and what you rolled, whichever way it goes.',
    'Wizard Darts — when the rounds are over and the score is level, extra rounds are played; the player with the advantage throws second when the score is tied.',
    'Wizard Battleship — radar only reports targets that are still standing. Attack and radar are one action per turn.',
    'Target Practice — after a re-roll the total is checked automatically; you may stop on a hit before re-rolling.',
    'Survivor Dice Game — rolling again rolls every die that is not a skull. An amount between two rewards earns the lower one; fewer than 4 flames earn nothing, and you keep your vote. More than 11 earn the same as 11.',
    'Survivor Dice Game — the contestants play one after another. There is no winner: each keeps what they earned.',
  ],
  tips: {
    darts: 'Pick a difficulty on the wall, then throw the die. You need that number or higher, and you score the number you picked.',
    ship: 'Hide two numbers, then take turns: radar tells you if a target is near a number, attack tries to destroy one.',
    lie: 'Roll your die in secret and say any number. If someone calls you out and you lied, they score!',
    tp: 'Tap the glowing target to hit it. Tap a die to keep it, then roll again to try for a different total.',
    survivor: 'Every flame is a point. Skulls stay where they are. Stop whenever you like: if every die is a skull, you lose your vote.',
  },
};

;
/* ==== games/mini-roll-writes/rules.js ==== */
/* Mini Roll & Writes: the rules. It started as the original game's script and is this game's own file now, so change it here. */
// The rules of the five games, as pure functions over a JSON-able state. No DOM, no hidden information leaks except through `viewFor`.
const Engine = (() => {
  const D = GAME_DATA, G = D.games, other = x => 1 - x;
  // ---- who the computer wizards are (engine/modules/rivals.js; D.campaign, D.people). How far somebody is, as everybody at the table can see it
  const far = (s, i) => (s.kind === 'darts' || s.kind === 'lie' ? s.score[i] : s.kind === 'tp' ? s.flipped[other(i)].filter(x => x).length : s.kind === 'ship' ? s.dead[other(i)].filter(x => x).length : svReward(s.players[i])), FULL = { darts: 10, lie: 15, tp: 4, ship: 2, survivor: 3 };
  const Rivals = TL.rivals.make({
    campaign: D.campaign, people: D.people, dials: D.dials, beginner: D.beginner, skills: [{ name: 'Cleverness', of: d => d.sharp / 2 }],
    // what they have a word for: a good dart, every third target, a number found, a liar caught, and how a journey ended
    moment(before, after, i) {
      const a = before.g, b = after.g, l = b.last; if (!a || a.kind !== b.kind || a.gameNo !== b.gameNo) return null;
      if (b.kind === 'survivor') return a.turn !== i || (b.turn === i && b.phase !== 'gameover') ? null : b.players[i].out ? 'lose' : far(b, i) >= 1 ? 'score' : null;
      if (b.kind === 'lie') return b.phase !== 'result' || a.phase === 'result' || !l || !l.accused || !l.lied ? null : l.seat === i ? 'lose' : 'score';
      const n = far(b, i) - far(a, i); return n > 0 && (b.kind === 'ship' || (b.kind === 'darts' ? n >= 5 : far(b, i) % 3 === 0)) ? 'score' : null;
    },
    standing(v, i) { const s = v.g, all = (s.players || [0, 1]).map((_, k) => k).filter(k => k !== i && (!s.players || s.phase === 'gameover' || k < s.turn)); return !all.length || (s.players && s.phase !== 'gameover' && i >= s.turn) ? 0 : (far(s, i) - Math.max(...all.map(k => far(s, k)))) / FULL[s.kind]; },
  });
  const wizards = kind => D.campaign.find(l => l.id === kind).who;          // (who the computers are in each game)
  const rnd = s => { let t = (s.rng = (s.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const roll = (s, n) => 1 + Math.floor(rnd(s) * n);
  const rollOff = (s, n) => { let a, b; do { a = roll(s, n); b = roll(s, n); } while (a === b); return [a, b]; };      // who is ahead: a roll each, higher wins, ties are rolled again
  const needWins = s => Math.ceil(s.opts.match / 2);

  // ---------------------------------------------------------------- creating a game
  function newGame(kind, o) {
    o = o || {};
    const s = { kind, opts: Object.assign({}, o), vs: o.vs === 'pass' ? 'pass' : 'cpu', level: Rivals.level(o.level), rng: o.seed != null ? o.seed | 0 : (Date.now() % 2147483647), phase: 'play', winner: null, wins: [0, 0], gameNo: 1, turn: 0 };
    const c = G[kind]; if (!c) throw new Error('unknown game ' + kind);
    if (kind === 'darts') { s.opts.rounds = o.rounds || c.rounds; s.opts.goal = o.goal || 0; s.opts.match = o.match || c.match; const r = rollOff(s, c.die); s.rollOff = r; s.adv = r[0] > r[1] ? 0 : 1; startDarts(s); }
    else if (kind === 'ship') { s.opts.match = o.match || c.match; const r = rollOff(s, c.range); s.rollOff = r; s.first = r[0] > r[1] ? 0 : 1; startShip(s); }
    else if (kind === 'lie') { s.opts.goal = o.goal || c.goal; s.hist = []; const r = rollOff(s, c.die); s.rollOff = r; s.turn = r[0] > r[1] ? 0 : 1; s.score = lieStart(s.turn); s.phase = 'roll'; }
    else if (kind === 'tp') { s.flipped = [Array(c.cards.length).fill(false), Array(c.cards.length).fill(false)]; const r = rollOff(s, c.die); s.rollOff = r; s.turn = r[0] > r[1] ? 0 : 1; s.phase = 'roll'; s.dice = null; s.left = 0; s.last = null; }
    else if (kind === 'survivor') startSurvivor(s);
    return s;
  }

  // ---------------------------------------------------------------- Wizard Darts
  function darts_order(s) { const [a, b] = s.score; return a === b ? [other(s.adv), s.adv] : (a < b ? [1, 0] : [0, 1]); }          // the lower score goes second; a tie: the one with the advantage goes second
  function startDarts(s) { s.score = [0, 0]; s.round = 1; s.pad = []; s.order = darts_order(s); s.idx = 0; s.turn = s.order[0]; s.phase = 'declare'; s.n = null; s.last = null; }
  function dartsApply(s, a) {
    const c = G.darts;
    if (a.t === 'declare') { if (s.phase !== 'declare') return 'not now'; if (!(a.n >= c.wall[0] && a.n <= c.wall[1]) || a.n !== Math.floor(a.n)) return 'pick a difficulty from 1 to 10'; s.n = a.n; s.phase = 'throw'; return null; }
    if (a.t === 'throw') {
      if (s.phase !== 'throw') return 'not now'; const r = roll(s, c.die), hit = r >= s.n, pts = hit ? s.n : 0, who = s.turn;
      s.score[who] += pts; (s.pad[s.round - 1] = s.pad[s.round - 1] || [null, null])[who] = pts; s.last = { seat: who, n: s.n, roll: r, hit, pts, round: s.round };
      if (s.idx === 0) { s.idx = 1; s.turn = s.order[1]; s.phase = 'declare'; s.n = null; return null; }
      // the round is over
      const [x, y] = s.score, goal = s.opts.goal; let done;
      if (goal) done = (x >= goal || y >= goal) && x !== y; else done = s.round >= s.opts.rounds && x !== y;
      if (done) { s.winner = x > y ? 0 : 1; s.wins[s.winner]++; s.phase = s.wins[s.winner] >= needWins(s) ? 'matchover' : 'gameover'; return null; }
      s.round++; s.order = darts_order(s); s.idx = 0; s.turn = s.order[0]; s.phase = 'declare'; s.n = null; return null;
    }
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; s.gameNo++; s.adv = other(s.winner); s.winner = null; startDarts(s); return null; }
    return 'unknown action';
  }

  // ---------------------------------------------------------------- Target Practice
  const tpIndex = sum => G.tp.cards.findIndex(c => c.indexOf(sum) >= 0);
  const tpLeft = (s, seat) => s.flipped[seat].filter(f => !f).length;
  const tpRerolls = s => (tpLeft(s, 0) === 1 || tpLeft(s, 1) === 1) ? G.tp.finalRerolls : G.tp.rerolls;
  const tpHitIndex = s => { if (!s.dice) return -1; const i = tpIndex(s.dice[0] + s.dice[1]); return i >= 0 && !s.flipped[other(s.turn)][i] ? i : -1; };
  function tpEnd(s) { if (tpLeft(s, other(s.turn)) === 0) { s.winner = s.turn; s.wins[s.turn]++; s.phase = 'gameover'; return; } s.turn = other(s.turn); s.phase = 'roll'; s.dice = null; s.left = 0; }
  function tpTake(s) { const i = tpHitIndex(s), foe = other(s.turn); s.flipped[foe][i] = true; s.last = { seat: s.turn, dice: s.dice.slice(), sum: s.dice[0] + s.dice[1], hit: i, rerolled: s.rerolled | 0 }; tpEnd(s); }
  function tpApply(s, a) {
    const c = G.tp;
    if (a.t === 'roll') { if (s.phase !== 'roll') return 'not now'; s.dice = [roll(s, c.die), roll(s, c.die)]; s.left = tpRerolls(s); s.rerolled = 0; s.phase = 'decide'; s.last = null; return null; }
    if (a.t === 'take') { if (s.phase !== 'decide') return 'not now'; if (tpHitIndex(s) < 0) return 'that total hits nothing'; tpTake(s); return null; }
    if (a.t === 'reroll') {
      if (s.phase !== 'decide') return 'not now'; if (s.left <= 0) return 'no more re-rolls this turn';
      const keep = (a.keep || []).filter((k, i, arr) => (k === 0 || k === 1) && arr.indexOf(k) === i); if (keep.length > c.keepMax) return 'keep at most one die';
      for (let i = 0; i < 2; i++) if (keep.indexOf(i) < 0) s.dice[i] = roll(s, c.die);
      s.left--; s.rerolled++;
      if (s.left === 0) { if (tpHitIndex(s) >= 0) tpTake(s); else { s.last = { seat: s.turn, dice: s.dice.slice(), sum: s.dice[0] + s.dice[1], hit: -1, rerolled: s.rerolled }; tpEnd(s); } }
      return null;
    }
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; const loser = other(s.winner); s.flipped = [Array(c.cards.length).fill(false), Array(c.cards.length).fill(false)]; s.winner = null; s.turn = loser; s.phase = 'roll'; s.dice = null; s.last = null; s.gameNo++; return null; }
    return 'unknown action';
  }

  // ---------------------------------------------------------------- Where's the Lie?
  const lieStart = first => (first === 0 ? [0, G.lie.secondStart] : [G.lie.secondStart, 0]);          // going first helps, so the second starts with points
  function lieApply(s, a) {
    const c = G.lie, me = s.turn, foe = other(me);
    if (a.t === 'roll') { if (s.phase !== 'roll') return 'not now'; s.secret = roll(s, c.die); s.claim = null; s.last = null; s.phase = 'claim'; return null; }
    if (a.t === 'claim') { if (s.phase !== 'claim') return 'not now'; if (!(a.n >= 1 && a.n <= c.die) || a.n !== Math.floor(a.n)) return 'say a number from 1 to 10'; s.claim = a.n; s.phase = 'accuse'; return null; }
    if (a.t === 'accuse') {
      if (s.phase !== 'accuse') return 'not now'; const lied = s.claim !== s.secret; s.hist.push({ claim: s.claim, lied, accused: !!a.yes, by: foe });
      if (a.yes) {
        if (lied) { const size = Math.abs(s.claim - s.secret); s.score[foe] += size; s.last = { seat: me, claim: s.claim, secret: s.secret, accused: true, lied: true, gain: { seat: foe, pts: size }, next: foe }; }
        else { s.score[me] += s.claim; s.last = { seat: me, claim: s.claim, secret: s.secret, accused: true, lied: false, gain: { seat: me, pts: s.claim }, next: me }; }
        s.phase = 'result'; return null;
      }
      if (!lied) { s.score[me] += s.claim; s.last = { seat: me, claim: s.claim, secret: s.secret, accused: false, lied: false, gain: { seat: me, pts: s.claim }, next: foe }; s.phase = 'result'; return null; }
      s.phase = 'brag'; return null;
    }
    if (a.t === 'brag') {
      if (s.phase !== 'brag') return 'not now'; const pts = s.claim + (a.yes ? c.bonus : 0); s.score[me] += pts;
      s.last = { seat: me, claim: s.claim, secret: a.yes ? s.secret : null, accused: false, lied: true, revealed: !!a.yes, gain: { seat: me, pts }, next: foe }; s.phase = 'result'; return null;
    }
    if (a.t === 'continue') {
      if (s.phase !== 'result') return 'not now'; const w = s.score.findIndex(x => x >= s.opts.goal);
      if (w >= 0) { s.winner = w; s.wins[w]++; s.phase = 'gameover'; return null; }
      s.turn = s.last.next; s.phase = 'roll'; s.secret = null; s.claim = null; return null;
    }
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; const loser = other(s.winner); s.score = lieStart(loser); s.winner = null; s.turn = loser; s.phase = 'roll'; s.secret = null; s.claim = null; s.last = null; s.hist = []; s.gameNo++; return null; }
    return 'unknown action';
  }

  // ---------------------------------------------------------------- Wizard Battleship
  function startShip(s) { s.targets = [null, null]; s.dead = [[false, false], [false, false]]; s.log = []; s.phase = 'setup'; s.turn = s.first; s.dice = null; s.winner = null; }
  const shipLive = (s, seat) => s.targets[seat].filter((t, i) => !s.dead[seat][i]);
  function shipApply(s, a) {
    const c = G.ship;
    if (a.t === 'setup') {
      if (s.phase !== 'setup') return 'not now'; const seat = a.seat, nums = (a.nums || []).slice(); if (s.targets[seat]) return 'already hidden';
      if (nums.length !== c.targets || nums.some(n => !(n >= 1 && n <= c.range) || n !== Math.floor(n)) || new Set(nums).size !== nums.length) return 'pick two different numbers from 1 to 20';
      s.targets[seat] = nums.sort((x, y) => x - y); if (s.targets[0] && s.targets[1]) { s.phase = 'choose'; s.turn = s.first; } return null;
    }
    const me = s.turn, foe = other(me);
    if (a.t === 'radar') { if (s.phase !== 'choose') return 'not now'; s.dice = [roll(s, c.range), roll(s, c.range)]; s.phase = 'radarpick'; return null; }
    if (a.t === 'radarpick') {
      if (s.phase !== 'radarpick') return 'not now'; if (a.pick !== 0 && a.pick !== 1) return 'pick one of the dice'; const centre = s.dice[a.pick], w = a.wide ? c.wide : c.narrow;
      const yes = shipLive(s, foe).some(t => Math.abs(t - centre) <= w); s.log.push({ k: 'radar', seat: me, dice: s.dice.slice(), pick: a.pick, c: centre, w, yes }); s.dice = null; s.turn = foe; s.phase = 'choose'; return null;
    }
    if (a.t === 'attack') {
      if (s.phase !== 'choose') return 'not now'; if (!(a.n >= 1 && a.n <= c.range) || a.n !== Math.floor(a.n)) return 'say a number from 1 to 20';
      const ti = s.targets[foe].findIndex((t, i) => t === a.n && !s.dead[foe][i]), hit = ti >= 0; if (hit) s.dead[foe][ti] = true;
      s.log.push({ k: 'attack', seat: me, n: a.n, hit });
      if (s.dead[foe].every(Boolean)) { s.winner = me; s.wins[me]++; s.phase = s.wins[me] >= needWins(s) ? 'matchover' : 'gameover'; return null; }
      s.turn = foe; return null;
    }
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; s.gameNo++; s.first = other(s.winner); startShip(s); return null; }
    return 'unknown action';
  }

  // ---------------------------------------------------------------- Survivor Dice Game: three contestants, one after another, each for themselves
  function startSurvivor(s) { s.players = Array.from({ length: G.survivor.players }, () => ({ flames: 0, rolls: 0, out: false })); s.turn = 0; s.phase = 'roll'; s.dice = null; s.last = null; }
  const face = v => G.survivor.faces[v - 1], svLive = s => (s.dice || Array(G.survivor.dice).fill(0)).map((v, i) => (v && face(v) === 'skull' ? -1 : i)).filter(i => i >= 0);          // the dice that can be rolled
  const svReward = p => (p.out ? -1 : G.survivor.rewards.reduce((best, r, i) => (p.flames >= r[0] ? i : best), -1));          // which advantage a contestant has (-1: none)
  function svEnd(s, dice) { const p = s.players[s.turn]; s.last = { seat: s.turn, dice, flames: p.flames, out: p.out, reward: svReward(p), played: p.rolls > 0 }; s.dice = null; if (s.turn === s.players.length - 1) s.phase = 'gameover'; else s.turn++; }
  function survivorApply(s, a) {
    if (a.t === 'nextgame') { if (s.phase !== 'gameover') return 'not now'; s.gameNo++; startSurvivor(s); return null; }
    if (s.phase !== 'roll') return 'not now'; const p = s.players[s.turn];
    if (a.t === 'stop') { svEnd(s, s.dice); return null; }
    if (a.t !== 'roll') return 'unknown action';
    const live = svLive(s), dice = s.dice ? s.dice.slice() : Array(G.survivor.dice).fill(0);
    for (const i of live) { dice[i] = roll(s, G.survivor.faces.length); if (face(dice[i]) === 'flame') p.flames++; }
    p.rolls++; s.dice = dice; s.last = null;
    if (!svLive(s).length) { p.out = true; svEnd(s, dice); }
    return null;
  }

  // ---------------------------------------------------------------- the common door
  function apply(s, a) {
    const f = { darts: dartsApply, tp: tpApply, lie: lieApply, ship: shipApply, survivor: survivorApply }[s.kind];
    if (s.phase === 'matchover') return { ok: false, error: 'the match is over' };
    const err = f(s, a || {}); return err ? { ok: false, error: err } : { ok: true };
  }
  // who has to act now (a seat, or null), and what the screen needs: `seats` for setup phases where both hide numbers
  function pending(s) {
    if (s.phase === 'gameover' || s.phase === 'matchover') return null;
    if (s.kind === 'darts') return { seat: s.turn };
    if (s.kind === 'tp' || s.kind === 'survivor') return { seat: s.turn };
    if (s.kind === 'ship') return s.phase === 'setup' ? { seat: (s.hid || s.targets)[0] ? 1 : 0 } : { seat: s.turn };
    if (s.kind === 'lie') return { seat: s.phase === 'accuse' ? other(s.turn) : s.turn };
    return null;
  }
  // a copy of the state with what `seat` may not see taken out (the other wizard's targets, a die nobody has revealed)
  function viewFor(s, seat) {
    const v = JSON.parse(JSON.stringify(s)); delete v.rng;
    if (v.kind === 'ship') { const foe = other(seat); v.hid = s.targets.map(Boolean); v.targets = v.targets.map((t, i) => i === seat ? t : null); v.dead = v.dead; if (v.phase === 'gameover' || v.phase === 'matchover') v.targets = s.targets.slice(); }
    if (v.kind === 'lie') { if (seat !== s.turn && v.phase !== 'gameover') v.secret = null; if (v.last && v.last.secret != null && !(v.last.accused || v.last.revealed)) v.last.secret = null; }
    return v;
  }
  // you have won a game against the computer. The Survivor Dice Game names no winner: there it is a better advantage than each of the others
  const beatComputer = s => s.vs === 'cpu' && (s.phase === 'gameover' || s.phase === 'matchover') && (s.kind === 'survivor' ? s.players.slice(1).every(p => svReward(p) < svReward(s.players[0])) : s.winner === 0);
  const finished = s => s.phase === 'matchover' || (s.phase === 'gameover' && s.kind !== 'darts' && s.kind !== 'ship');          // (nothing comes after this but another game; a match may go on)
  // (the Survivor Dice Game: the best advantage, or nobody when nobody has one)
  const winners = s => { if (s.kind !== 'survivor') return s.winner === null ? [] : [s.winner]; const all = s.players.map(svReward), top = Math.max(...all); return top < 0 ? [] : all.map((r, i) => (r === top ? i : -1)).filter(i => i >= 0); };
  return { Rivals, newGame, apply, pending, viewFor, other, rnd, roll, tpIndex, tpLeft, tpRerolls, tpHitIndex, shipLive, needWins, seats: kind => (G[kind] && G[kind].players) || 2, face, svLive, svReward, beatComputer, wizards, finished, winners };
})();

;
/* ==== games/mini-roll-writes/bots.js ==== */
/* Mini Roll & Writes: the computer players. It started as the original game's script and is this game's own file now, so change it here. */
// The computer players. They see only what a person in their seat would see (Engine.viewFor): never the other wizard's targets, never an unrevealed die.
const Bots = (() => {
  const G = GAME_DATA.games, other = x => 1 - x, pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  // ---- Wizard Darts: the chance of hitting n is (11-n)/10 and it scores n, so 5 and 6 are worth 3 points a throw; the last throw of a game is different
  function darts(v, seat, level) {
    if (v.phase === 'throw') return { t: 'throw' };
    const evs = Array.from({ length: 10 }, (_, i) => (i + 1) * (10 - i) / 10), n5 = Math.random() < .5 ? 5 : 6;
    if (level === 'casual') return { t: 'declare', n: 1 + Math.floor(Math.random() * 10) };
    if (level === 'skilled') return { t: 'declare', n: n5 };
    const lastThrow = !v.opts.goal && v.round >= v.opts.rounds && v.idx === 1, diff = v.score[other(seat)] - v.score[seat];
    if (lastThrow || (v.opts.goal && v.idx === 1 && v.score[seat] + 10 >= v.opts.goal)) {            // chase the win: score more than the gap (a tie is worth half)
      let best = n5, bv = -1; for (let n = 1; n <= 10; n++) { const p = (11 - n) / 10, d = v.score[seat] + n - v.score[other(seat)], val = d > 0 ? p : d === 0 ? p * .5 : 0; if (val > bv + 1e-9) { bv = val; best = n; } }
      if (bv > 0) return { t: 'declare', n: best };
    }
    return { t: 'declare', n: n5 };
  }

  // ---- Target Practice: which die to keep to have the best chance of a hit. The best player weighs every roll that may come; playing perfectly wins no more than 52% against it
  function tp(v, seat, level, clumsy) {
    if (v.phase === 'roll') return { t: 'roll' };
    const cards = G.tp.cards, foe = other(seat), free = i => !v.flipped[foe][i], idxOf = sum => cards.findIndex(c => c.indexOf(sum) >= 0);
    const hits = d => { const i = idxOf(d[0] + d[1]); return i >= 0 && free(i); };
    if (hits(v.dice)) return clumsy && v.left > 0 && Math.random() < clumsy ? { t: 'reroll', keep: [] } : { t: 'take' };
    if (level === 'casual') return { t: 'reroll', keep: [] };
    if (level === 'skilled') { const some = [0, 1].filter(k => [1, 2, 3, 4, 5, 6].some(n => hits([v.dice[k], n]))); return { t: 'reroll', keep: some.length ? [pick(some)] : [] }; }          // skilled keeps a die that still leaves something to hit, without counting which leaves more
    const val = (left, d) => {          // the chance to end the turn on a hit, rolling well from here
      if (hits(d)) return 1; if (left <= 0) return 0; let best = 0;
      for (const keep of [[], [0], [1]]) { let tot = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const nd = [keep.indexOf(0) >= 0 ? d[0] : a, keep.indexOf(1) >= 0 ? d[1] : b]; tot += left - 1 > 0 ? val(left - 1, nd) : (hits(nd) ? 1 : 0); } best = Math.max(best, tot / 36); }
      return best;
    };
    let best = [], bv = -1; for (const keep of [[], [0], [1]]) {
      let tot = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const nd = [keep.indexOf(0) >= 0 ? v.dice[0] : a, keep.indexOf(1) >= 0 ? v.dice[1] : b]; tot += v.left - 1 > 0 ? val(v.left - 1, nd) : (hits(nd) ? 1 : 0); }
      if (tot > bv + 1e-9) { bv = tot; best = keep; }
    }
    return { t: 'reroll', keep: best };
  }

  // ---- Where's the Lie?
  const liePA = c => clamp((c - 3) / 9, .05, .85);         // (skilled: a guess at how likely a claim of c is to be accused)
  // The best player: one roll is a small game of its own (which number to say after each roll, how often to accuse each number), and its best mix of bluffs and accusations is worked out for the
  // score as it stands: both sides start with anything, and whatever would have done better is done more often, a hundred times over (regret matching)
  const reach = (a, b) => { const x = G.lie.goal - a, y = G.lie.goal - b; return x <= 0 ? 1 : y <= 0 ? 0 : 1 / (1 + Math.exp(-.95 * (y - x + 4) / Math.sqrt(Math.max(.1, x + y - 2)))); };          // the chance to win for who rolls next, with a points against b (fitted to the exact game; the roll itself is worth about 4 points)
  function lieMix(mine, theirs) {
    const N = G.lie.die, ROUNDS = 100, all = Array.from({ length: N }, (_, i) => i), quiet = [], caught = [], zero = () => Array(N).fill(0);          // the roller's chance to win: quiet when believed, caught when accused; [roll][claim]
    for (const r of all) { quiet.push(all.map(c => 1 - reach(theirs, mine + c + 1 + (r === c ? 0 : G.lie.bonus)))); caught.push(all.map(c => (r === c ? reach(mine + c + 1, theirs) : 1 - reach(theirs + Math.abs(r - c), mine)))); }
    const regret = all.map(zero), sum = all.map(zero), no = zero(), yes = zero(), says = all.map(() => zero().fill(1 / N)), accuse = zero(), often = zero(), u = zero();
    for (let k = 1; k <= ROUNDS; k++) {
      for (let c = 0; c < N; c++) {
        let n = 0, y = 0; for (let r = 0; r < N; r++) { n += says[r][c] * quiet[r][c]; y += says[r][c] * caught[r][c]; }
        const now = n + accuse[c] * (y - n); no[c] = Math.max(0, no[c] + now - n); yes[c] = Math.max(0, yes[c] + now - y);
        if (no[c] + yes[c] > 0) accuse[c] = yes[c] / (no[c] + yes[c]); often[c] += k * accuse[c];
      }
      for (let r = 0; r < N; r++) {
        let now = 0, t = 0; for (let c = 0; c < N; c++) { u[c] = quiet[r][c] + accuse[c] * (caught[r][c] - quiet[r][c]); now += u[c] * says[r][c]; }
        for (let c = 0; c < N; c++) t += regret[r][c] = Math.max(0, regret[r][c] + u[c] - now);
        for (let c = 0; c < N; c++) { if (t > 0) says[r][c] = regret[r][c] / t; sum[r][c] += k * says[r][c]; }
      }
    }
    const w = ROUNDS * (ROUNDS + 1) / 2; return { quiet, caught, says: sum.map(row => row.map(x => x / w)), accuse: often.map(x => x / w) };
  }
  // what it says: the mix, leaning to what this opponent lets pass (how they answered claims like it in this game)
  let mixAt = null;          // (the score worked out last: when both wizards are computers the second needs it too)
  function lieHard(v, foe) {
    const key = v.score[v.turn] + '-' + v.score[other(v.turn)], m = mixAt && mixAt.key === key ? mixAt.m : (mixAt = { key, m: lieMix(v.score[v.turn], v.score[other(v.turn)]) }).m, r = v.secret - 1, LIKE = [1, .6, .25];
    if (v.phase === 'accuse') return Math.random() < m.accuse[v.claim - 1];
    const worth = m.accuse.map((p, c) => { let n = 3, a = 3 * p; for (const h of v.hist) if (h.by === foe) { const w = LIKE[Math.abs(h.claim - c - 1)] || 0; n += w; if (h.accused) a += w; } return m.quiet[r][c] + a / n * (m.caught[r][c] - m.quiet[r][c]); });
    const top = Math.max(...worth), w = worth.map((x, c) => (m.says[r][c] + .02) * Math.exp((x - top) / .006)); let u = Math.random() * w.reduce((t, x) => t + x, 0), n = 0;
    while (n < w.length - 1 && (u -= w[n]) > 0) n++;
    return n + 1;
  }
  function lie(v, seat, level) {
    const c = G.lie, me = v.turn, foe = other(me);
    if (v.phase === 'roll') return { t: 'roll' };
    if (v.phase === 'continue' || v.phase === 'result') return { t: 'continue' };
    if (v.phase === 'brag') return { t: 'brag', yes: level !== 'casual' || Math.random() < .5 };
    if (v.phase === 'claim') {
      const secret = v.secret; if (level === 'casual') return { t: 'claim', n: Math.random() < .65 ? secret : 1 + Math.floor(Math.random() * 10) };
      if (level === 'master') return { t: 'claim', n: lieHard(v, foe) };
      let bestN = secret, bv = -1e9;
      for (let n = 1; n <= 10; n++) {
        const pa = liePA(n), lied = n !== secret, size = Math.abs(n - secret);
        const ev = (1 - pa) * (n + (lied ? c.bonus : 0)) + pa * (lied ? -size : n + 4);
        const adj = lied ? ev - .6 : ev;          // skilled is a little shy of lying
        if (adj > bv + 1e-9 || (Math.abs(adj - bv) < 1e-9 && Math.random() < .5)) { bv = adj; bestN = n; }
      }
      return { t: 'claim', n: bestN };
    }
    if (v.phase === 'accuse') {
      const n = v.claim; if (level === 'casual') return { t: 'accuse', yes: Math.random() < clamp((n - 4) / 10, .05, .6) };
      if (level === 'master') return { t: 'accuse', yes: lieHard(v, seat) };
      const pLie = clamp(.1 + n * .05, .1, .65);          // bigger claims are likelier to be lies
      const size = Math.max(1, Math.round((n - 1) * .45));
      return { t: 'accuse', yes: pLie * (n + size) > (1 - pLie) * 4 };
    }
    return null;
  }

  // ---- Wizard Battleship: keep every pair of numbers that fits what the radar and the attacks of a wizard have told them. fits: what may still be standing, [[a, b], …], or [[a], …] after a hit
  function fits(log, seat) {
    const c = G.ship, mine = log.filter(e => e.seat === seat), out = [];
    for (let a = 1; a <= c.range; a++) for (let b = a + 1; b <= c.range; b++) {
      let live = [a, b];
      if (mine.every(e => { if (e.k === 'radar') return live.some(t => Math.abs(t - e.c) <= e.w) === e.yes; const hit = live.includes(e.n); if (hit) live = live.filter(t => t !== e.n); return hit === e.hit; })) out.push(live);
    }
    return out;
  }
  // how many more turns it takes, about, to destroy what is left: k numbers standing, n ways they can still lie (measured over thousands of games)
  const RACE = 1.2, TURNS = [null, [.6, 1.03], [1.5, .96]], turnsFor = (k, n) => (k && n ? (n === 1 ? k : TURNS[k][0] + TURNS[k][1] * Math.log2(n)) : 0);
  function ship(v, seat, level) {
    const c = G.ship, range = Array.from({ length: c.range }, (_, i) => i + 1);
    if (v.phase === 'setup') { const a = pick(range), b = pick(range.filter(n => n !== a)); return { t: 'setup', seat, nums: [a, b] }; }
    const tried = v.log.filter(e => e.seat === seat && e.k === 'attack').map(e => e.n);
    if (level === 'casual' && v.phase === 'choose') return { t: 'attack', n: pick(range.filter(n => !tried.includes(n)).concat(tried.length < c.range ? [] : [1])) };
    const ways = fits(v.log, seat), all = ways.length, k = ways[0].length, near = (n, w) => ways.filter(p => p.some(t => Math.abs(t - n) <= w)).length, on = n => ways.filter(p => p.includes(n)).length;
    if (level !== 'master') {          // skilled: strikes once a number is likely enough; otherwise radar with whichever die comes first, wide while there is much to search
      if (v.phase === 'radarpick') { const wide = all > 12, says = n => { const y = near(n, wide ? c.wide : c.narrow); return y > 0 && y < all; }; return { t: 'radarpick', pick: says(v.dice[0]) || !says(v.dice[1]) ? 0 : 1, wide }; }
      const best = Math.max(...range.map(on)); return best >= .3 * all || all <= 3 ? { t: 'attack', n: pick(range.filter(n => on(n) === best)) } : { t: 'radar' };
    }
    // The best player: the move that leaves the best chance to be first, against how far the other wizard has come with these numbers here
    const them = fits(v.log, other(seat)), theirs = turnsFor(them[0].length, them.length), left = (stand, n) => (stand ? (theirs <= 1 ? 0 : 1 / (1 + Math.exp((turnsFor(stand, n) - theirs + .5) * RACE))) : 1);
    const split = (yes, gone) => (yes ? yes / all * left(k - gone, yes) : 0) + (all > yes ? (all - yes) / all * left(k, all - yes) : 0), radar = n => [c.narrow, c.wide].map(w => split(near(n, w), 0));
    if (v.phase === 'radarpick') { let best = null; v.dice.forEach((n, i) => radar(n).forEach((x, wide) => { if (!best || x > best.x) best = { x, pick: i, wide: !!wide }; })); return { t: 'radarpick', pick: best.pick, wide: best.wide }; }
    const strike = range.map(n => (on(n) ? split(on(n), 1) : -1)), top = Math.max(...strike), scan = range.map(n => Math.max(...radar(n))).sort((a, b) => b - a), wait = scan.reduce((t, x, i) => t + x * (2 * (c.range - i) - 1), 0) / c.range ** 2;          // (the better of two dice)
    return top >= wait ? { t: 'attack', n: pick(range.filter(n => strike[n - 1] === top)) } : { t: 'radar' };
  }

  // ---- Survivor Dice Game: is one more roll worth it? A step up the rewards counts 1, losing the vote is as bad as one step
  const WORTH = f => G.survivor.rewards.filter(r => f >= r[0]).length, LOSS = -1, memo = {}, many = (n, k) => { let x = 1; for (let i = 0; i < k; i++) x = x * (n - i) / (i + 1); return x; };
  const TOP = G.survivor.rewards[G.survivor.rewards.length - 1][0], chance = f => G.survivor.faces.filter(x => x === f).length / G.survivor.faces.length;
  function best(f, n) { if (f >= TOP) return WORTH(f); const k = f + ' ' + n; if (memo[k] === undefined) memo[k] = Math.max(WORTH(f), again(f, n)); return memo[k]; }          // (what stands to be won with f flames and n dice that are no skull)
  function again(f, n) {          // the same, when all n are rolled once more (a roll without a flame or a skull changes nothing, so it is left out)
    const [F, S, B] = ['flame', 'skull', 'blank'].map(chance); let sum = 0;
    for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) { if (!a && !b) continue; sum += many(n, a) * many(n - a, b) * F ** a * S ** b * B ** (n - a - b) * (b === n ? LOSS : best(f + a, n - b)); }
    return sum / (1 - B ** n);
  }
  function survivor(v, seat, level) {
    const f = v.players[seat].flames, n = Engine.svLive(v).length, on = { t: 'roll' }, stop = { t: 'stop' };
    if (level === 'master') return f < TOP && again(f, n) > WORTH(f) ? on : stop;
    if (level === 'skilled') return WORTH(f) >= 2 || (WORTH(f) && n < 3) ? stop : on;          // an Idol, or what it has when few dice are left
    return WORTH(f) && Math.random() < .5 ? stop : on;
  }

  // the next move of a computer seat, or null when it is a person's turn (or nothing is pending)
  function step(s, level, forceSeat) {
    const p = Engine.pending(s); if (!p) return null; if (forceSeat == null && !(s.vs === 'cpu' && p.seat > 0)) return null;
    const seat = p.seat, v = Engine.viewFor(s, seat), q = Engine.Rivals.dials(level || s.level, s), x = q.sharp, n = Math.floor(x), lv = ['casual', 'skilled', 'master'][x > n && Math.random() < x - n ? n + 1 : n];          // (also a game saved when they were called something else)
    if (s.kind === 'darts') return darts(v, seat, lv);
    if (s.kind === 'tp') return tp(v, seat, lv, q.clumsy);
    if (s.kind === 'lie') return lie(v, seat, lv);
    if (s.kind === 'ship') return ship(v, seat, lv);
    if (s.kind === 'survivor') return survivor(v, seat, lv);
    return null;
  }
  return { step };
})();

;
/* ==== games/mini-roll-writes/pieces.js ==== */
/* =====================================================================
   Mini Roll & Writes: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data:
   a pad of sheets for each of the five games (its title, its icon and the boxes to write in), and the dice they roll
   (two ten-sided for Wizard Darts, Battleship's radar and Where's the Lie?, two six-sided for Target Practice, five with flames, skulls and blanks for the Survivor Dice Game).
   Nothing here changes play. pieces.csv is the sheet list in the required columns (id, deck, count, name, back).
   ===================================================================== */
const MiniRollWritesPieces = (() => {
  const D = GAME_DATA, G = D.games, C = TL.components, x = C.xml;
  const PAD = 20;          // sheets in each pad
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'game']].concat(Object.keys(G).map(k => ['sheet-' + k, 'sheets', PAD, G[k].title + ' sheet', 'back', k])));
  const components = C.fromRows(TL.csv.components(csv, { name: 'mini-roll-writes/pieces.csv' }), { kind: 'card', size: [105, 148], face: 'sheet', extra: r => ({ game: r.game }) })
    .concat([{ id: 'd10', kind: 'die', sides: 10, count: 2, name: 'Ten-sided die' }, { id: 'd6', kind: 'die', sides: 6, count: 2, name: 'Six-sided die' }, { id: 'survivor-die', kind: 'die', sides: 6, count: G.survivor.dice, name: 'Survivor die', labels: G.survivor.faces }]);
  const font = 'font-family="Georgia, \'Times New Roman\', serif"';
  // the boxes each sheet has to write in: one row per round or turn, a box per number
  const boxes = k => {
    const c = G[k];
    if (k === 'darts') return { cols: ['Round', 'Aim', 'Roll', 'Points'], rows: (c.rounds + 2) * c.match };
    if (k === 'ship') return { grid: c.range };
    if (k === 'lie') return { cols: ['Roll', 'Said', 'Caught?', 'Score'], rows: 16 };
    if (k === 'survivor') return { cols: ['Player', 'Flames', 'Skulls', 'Reward'], rows: 12 };
    return { cols: ['Target', '1st roll', 'Re-roll', 'Hit'], rows: 12 };
  };
  const faces = {
    sheet: c => {
      const k = c.game, g = G[k], b = boxes(k);
      let body = '';
      if (b.grid) { for (let i = 0; i < b.grid; i++) { const col = i % 5, row = Math.floor(i / 5), X = 10 + col * 17.4, Y = 40 + row * 17.4; body += `<rect x="${X}" y="${Y}" width="15" height="15" rx="2" fill="#fff" stroke="#4a36ad" stroke-width=".6"/><text x="${X + 7.5}" y="${Y + 10}" text-anchor="middle" font-size="7" ${font} fill="#2b1f72">${i + 1}</text>`; } body += `<text x="52.5" y="130" text-anchor="middle" font-size="5" ${font} fill="#2b1f72">My hidden numbers: ____  ____</text>`; }
      else { const w = 85 / b.cols.length; b.cols.forEach((h, i) => { body += `<text x="${10 + w * i + w / 2}" y="38" text-anchor="middle" font-size="4.6" font-weight="700" ${font} fill="#2b1f72">${x(h)}</text>`; });
        for (let r = 0; r < b.rows; r++) for (let i = 0; i < b.cols.length; i++) body += `<rect x="${(10 + w * i).toFixed(2)}" y="${(41 + r * 6.5).toFixed(2)}" width="${(w - 1).toFixed(2)}" height="5.6" fill="#fff" stroke="#4a36ad" stroke-width=".4"/>`; }
      return C.svg(c, `<rect x=".5" y=".5" width="104" height="147" rx="4" fill="#f7f1df" stroke="#2b1f72" stroke-width="1"/><rect x="4" y="4" width="97" height="22" rx="3" fill="#2b1f72"/>` +
        `<text x="52.5" y="19" text-anchor="middle" font-size="9" font-weight="700" ${font} fill="#ffe9a8">${x(g.title)}</text>` +
        `<text x="52.5" y="32" text-anchor="middle" font-size="3.6" ${font} fill="#4a36ad">${x(D.title)}</text>` + body);
    },
    back: c => C.svg(c, `<rect x=".5" y=".5" width="104" height="147" rx="4" fill="#231a63" stroke="#f2c14e" stroke-width="1.2"/><rect x="6" y="6" width="93" height="136" rx="3" fill="none" stroke="#f2c14e" stroke-opacity=".6" stroke-width=".8"/>` +
      `<path d="M52.5 50l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" fill="#ffe9a8"/><text x="52.5" y="104" text-anchor="middle" font-size="9" font-weight="700" ${font} fill="#ffe9a8">${x(D.title)}</text>`),
  };
  const layout = {
    table: [600, 400],
    zones: {
      sheets: { kind: 'pile', at: [-200, 0], label: 'Sheets' },
      sheet: { kind: 'area', owner: 'seat', at: [0, 80], label: 'My sheet', face: 'up' },
      dice: { kind: 'tray', at: [150, 0], label: 'Dice' },
    },
    setup: [{ deck: 'sheets', zone: 'sheets', faceDown: false }, { component: 'd10', zone: 'dice' }, { component: 'd6', zone: 'dice' }, { component: 'survivor-die', zone: 'dice' }],
  };
  return { csv, components, faces, layout };
})();

;
/* ==== games/mini-roll-writes/theme.js ==== */
/* Mini Roll & Writes: the theme of its table: sizes, colours and fonts for the engine's parts (table.js says what stands where).
   Plain CSS between the two backticks: no backtick and no dollar-brace inside. */
const MiniRollWritesTheme = String.raw`
:root { --ink: #2a1f3d; --paper: #f6ecd0; --paper-d: #e2d3a4; --gold: #f2c14e; --gold-d: #b8862b; --purple: #5b3fd1; --night: #140f33; --teal: #3ec6b4; --red: #e0485a; --text: #f4eeff; --dim: #b9aee0;
  --sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif; --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
h1, h2, h3 { font-family: var(--serif); }
.t-root { color: var(--text); font-family: var(--sans); background: radial-gradient(ellipse 90% 60% at 50% 0%, #3b2a96 0%, #231a63 38%, #140f33 75%, #0b0820 100%); }
.t-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: max(12px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left)); animation: fadein .3s ease-out; }
@keyframes fadein { from { opacity: 0 } to { opacity: 1 } }
.btn { min-height: 56px; padding: 0 22px; border-radius: 16px; font-size: 20px; font-weight: 800; color: var(--text); background: linear-gradient(#ffffff22, #ffffff08), #2f2470; border: 2px solid #ffffff44; box-shadow: 0 5px 0 #0007; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #0007; }
.btn.gold { background: linear-gradient(#ffe699, #f2c14e 55%, #d19a2c); color: #2a1f3d; border: 0; box-shadow: 0 6px 0 #8a5f12, 0 12px 22px #0008; font-size: 24px; min-height: 66px; }
.btn.gold:active { transform: translateY(5px); box-shadow: 0 1px 0 #8a5f12; }
.btn.alt { background: #ffffff14; } .btn.play { min-width: 260px; } .btn.gold.again { min-height: 60px; font-size: 21px; } .btn.gold.mode { min-height: 64px; } .btn.red { background: linear-gradient(#ff8a98, #e0485a); color: #fff; } .btn.fire { background: linear-gradient(#ff9a7a, #e0485a); color: #fff; } .btn.width { min-height: 48px; padding: 0 14px; } .scan { text-align: center; } .widths { margin-top: 8px; }
.btn[disabled] { opacity: .4; pointer-events: none; }
.chip { min-height: 48px; padding: 0 16px; border-radius: 24px; font-size: 18px; font-weight: 700; background: #ffffff14; border: 2px solid #ffffff33; display: inline-flex; align-items: center; gap: 6px; }
.chip.on { background: linear-gradient(#ffe699, #f2c14e); color: var(--ink); border-color: #fff3; }
.row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }

/* menu */
.t-screen.menu { justify-content: flex-start; padding-top: max(56px, env(safe-area-inset-top)); }
.libback { background: #0b0820aa; border-color: var(--gold); }
/* the way to the campaign, and its page */ .btn.camp { flex-direction: row; gap: 16px; min-width: 260px; border-color: var(--gold); } .btn.camp .t-pip { border-color: var(--gold); } .btn.camp .t-pip.on { background: var(--gold); }
.setup > .libback, .t-head .t-button { min-height: 48px; padding: 0 16px; border-radius: 24px; background: #ffffff14; border: 2px solid #ffffff33; font-size: 18px; font-weight: 700; white-space: nowrap; } .t-head .t-title { font-size: clamp(28px, 6vw, 46px); color: #fff6d8; } .tagline { color: var(--dim); text-align: center; font-size: clamp(16px, 3vw, 21px); } .t-button.t-level { background: linear-gradient(160deg, #4a36ad, #2b1f72); border: 2px solid #ffffff44; border-radius: 22px; color: var(--text); } .t-button.t-level.next { border-color: var(--gold); box-shadow: 0 0 0 3px #f2c14e44; }
.banner { width: min(560px, 92vw); flex: none; } .banner > svg { width: 100%; }
.t-screen.menu > .t-title { font-size: clamp(34px, 7.5vw, 62px); line-height: 1; text-align: center; color: #fff6d8; text-shadow: 0 3px 0 #3b2a96, 0 0 24px #8f7bff; }
.menu .sub { font-size: clamp(16px, 3vw, 22px); color: var(--dim); text-align: center; margin: -4px 0 4px; }
.tiles { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 14px; width: min(760px, 96vw); flex: 1 0 auto; align-content: stretch; }
.tile { border-radius: 22px; padding: 14px 12px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: linear-gradient(160deg, #4a36ad, #2b1f72); border: 2px solid #ffffff44; box-shadow: 0 7px 0 #0008, 0 14px 26px #0006; position: relative; }
.tile:active { transform: translateY(4px); box-shadow: 0 3px 0 #0008; }
.tile .ic, .tile .words { display: flex; flex-direction: column; gap: 6px; align-items: center; }
.tile .ic { font-size: clamp(44px, 9vw, 74px); line-height: 1; filter: drop-shadow(0 4px 0 #0006); }
.tile .name { font-weight: 700; font-family: var(--serif); font-size: clamp(20px, 3.6vw, 30px); color: #fff6d8; }
.tile .tag { font-size: clamp(14px, 2.3vw, 17px); color: #d8d0ff; line-height: 1.25; }
.tile .two { position: absolute; top: 8px; right: 10px; font-size: 13px; font-weight: 800; color: var(--gold); }

@media (max-width: 520px) { .tiles { grid-template-columns: 1fr; gap: 10px; } .tile { flex-direction: row; text-align: left; justify-content: flex-start; gap: 14px; padding: 10px 14px; } .tile .ic { font-size: 44px; } .tile .ic, .tile .words { align-items: flex-start; } }

/* setup */
.t-panel { width: min(640px, 100%); background: var(--paper); color: var(--ink); border-radius: 20px; padding: 16px 18px; box-shadow: 0 8px 0 #0006, 0 16px 30px #0006; }
.t-title.h3 { font-size: 20px; margin-bottom: 8px; } .t-title.h3.more { margin-top: 12px; }
.t-panel .chip { background: #2a1f3d12; border-color: #2a1f3d33; color: var(--ink); }
.t-panel .chip.on { background: linear-gradient(#ffe699, #f2c14e); border-color: #b8862b; }
.setup { justify-content: center; }
.setup > .t-title { font-size: clamp(30px, 6vw, 48px); color: #fff6d8; text-shadow: 0 3px 0 #3b2a96; text-align: center; }
.setup > .tag { color: var(--dim); text-align: center; max-width: 560px; font-size: 18px; }

/* game chrome */
.t-bar { width: 100%; display: flex; align-items: center; gap: 10px; flex: none; }
.mbtn { border-radius: 30%; background: #ffffff18; border: 2px solid #ffffff44; }
.ttl { flex: 1; font-family: var(--serif); font-size: clamp(20px, 3.4vw, 28px); font-weight: 800; color: #fff6d8; text-align: center; } .ttls { flex: 1; text-align: center; line-height: 1.1; } .ttls .vs { font-size: 14px; font-weight: 700; color: var(--dim); } .side { width: var(--menu); }
.scorebar { display: flex; gap: 10px; width: 100%; flex: none; }
.head, .half { display: contents; } .aims { display: flex; flex-direction: column; gap: 8px; width: 100%; } .tp .own { order: 2; }
.foot { width: 100%; min-height: 122px; display: flex; flex-direction: column; align-items: center; justify-content: center; } .mid { width: 100%; min-height: 210px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
.who { flex: 1; border-radius: 16px; padding: 8px 12px; background: #ffffff12; border: 2px solid #ffffff22; display: flex; flex-direction: column; align-items: center; }
.who.act { border-color: var(--gold); background: #f2c14e22; box-shadow: 0 0 18px #f2c14e55; }
.who.foe { flex-direction: row; gap: 8px; justify-content: center; --face: 60px; } .who .says { display: flex; flex-direction: column; align-items: center; min-width: 0; } .who:not(.foe) .says { width: 100%; } .who.foe .says { flex: 0 1 auto; }
@media (max-width: 520px) { .sv .who { padding: 6px 4px; } .sv .who.foe { flex-direction: column; gap: 0; } }
.who .small { font-size: 14px; color: var(--dim); font-weight: 700; }
.who .n { font-size: clamp(26px, 5vw, 38px); line-height: 1.1; color: #fff6d8; font-family: var(--serif); font-weight: 700; }
.board { flex: 1 0 auto; width: min(720px, 100%); display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; gap: 12px; }
.hint { font-size: clamp(17px, 2.8vw, 22px); color: #f4eeff; text-align: center; min-height: 28px; font-weight: 700; }

/* dice */
.t-die { width: var(--ds, 96px); height: var(--ds, 96px); font-family: var(--serif); flex: none; transition: transform .15s; }
.t-die.keep { transform: translateY(-8px); } .t-die.keep > svg { filter: drop-shadow(0 0 5px var(--gold)) drop-shadow(0 0 10px var(--gold)); }
.onedie { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 132px; } .fate { min-height: 24px; font-size: 17px; font-weight: 800; color: var(--dim); } .fate.kept { color: var(--gold); }
.onedie .t-die { width: min(110px, 22vw, 13vh); height: min(110px, 22vw, 13vh); } .say { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; } .later { visibility: hidden; }
.cup.shaken { animation: cupshake .28s linear infinite; } @keyframes cupshake { 25% { transform: translate(-9px, -8px) rotate(-14deg) } 75% { transform: translate(9px, -4px) rotate(14deg) } }
.cup { width: var(--ds, 120px); height: var(--ds, 120px); display: grid; place-items: center; font-size: calc(var(--ds, 120px) * .7); filter: drop-shadow(0 6px 0 #0006); }

/* paper score pad */
.pad { background: var(--paper); color: var(--ink); border-radius: 14px; padding: 8px 12px; width: min(420px, 100%); font-family: var(--serif); box-shadow: 0 5px 0 #0006; background-image: repeating-linear-gradient(transparent 0 31px, #2a1f3d22 31px 32px); }
.pad .t-table { width: 100%; border-collapse: collapse; font-size: 20px; text-align: center; }
.pad th { font-size: 14px; color: #6a5a8a; font-weight: 700; }
.pad td, .pad th { padding: 2px 4px; height: 32px; }
.pad tr.tot td { font-weight: 900; border-top: 2px solid var(--ink); font-size: 24px; }
.pad .miss { color: #9a8bb5; text-decoration: line-through; }
.pad .hit { color: #1d7a52; font-weight: 800; }

/* darts wall */
.wall { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; width: 100%; }
.wallb { aspect-ratio: 1; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 4px solid #fff5; font-family: var(--serif); box-shadow: 0 5px 0 #0007; color: #fff6d8; position: relative; }
.wallb b { font-size: clamp(26px, 6vw, 48px); line-height: 1; }
.wallb small { font-size: clamp(11px, 2.2vw, 15px); font-weight: 800; opacity: .9; }
.wallb:active { transform: translateY(3px); }
.wallb.sel { outline: 6px solid var(--gold); outline-offset: 3px; }
.wallb.far { opacity: .35; pointer-events: none; }

/* cards (target practice) */
.cards { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 6px; width: 100%; }
.t-card { aspect-ratio: 3 / 4; border-radius: 10px; display: grid; place-items: center; font-family: var(--serif); font-weight: 900; font-size: clamp(16px, 3.6vw, 29px); background: linear-gradient(#fff, #e8e0ff); color: var(--ink); box-shadow: 0 4px 0 #0007; position: relative; }
.t-card.down { background: repeating-linear-gradient(135deg, #3b2a96 0 8px, #2b1f72 8px 16px); color: transparent; box-shadow: none; opacity: .75; }
.t-card.down::after { content: "✕"; position: absolute; color: #ff8fa0; font-size: 1.4em; }
.target { aspect-ratio: 3 / 4; border-radius: 10px; } .target .t-card { width: 100%; height: 100%; aspect-ratio: auto; } .target.glow { animation: glow .9s ease-in-out infinite; outline: 5px solid var(--gold); z-index: 2; }
@keyframes glow { 50% { transform: scale(1.12); box-shadow: 0 0 22px var(--gold); } }
@media (max-width: 520px) { .cards { grid-template-columns: repeat(5, minmax(0, 1fr)); } .cards .target { aspect-ratio: 1; } }
.lbl { font-size: 15px; color: var(--dim); font-weight: 800; letter-spacing: .5px; text-transform: uppercase; width: 100%; text-align: left; }

/* battleship grid */
.sea { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; width: 100%; }
.cell { aspect-ratio: 1.2; border-radius: 14px; background: linear-gradient(160deg, #2c5fb8, #1b3a80); border: 3px solid #ffffff33; font-family: var(--serif); font-weight: 900; font-size: clamp(22px, 5vw, 38px); color: #fff6d8; display: grid; place-items: center; box-shadow: 0 4px 0 #0007; position: relative; }
.cell:active { transform: translateY(3px); }
.cell.miss { background: #243556; color: #8fa6d0; }
.cell.miss::after { content: "✕"; position: absolute; font-size: .8em; color: #ff9aa8; }
.cell.hit { background: linear-gradient(160deg, #ff7a59, #c42d3e); }
.cell.hit::after { content: "💥"; position: absolute; font-size: .8em; }
.cell.far { pointer-events: none; opacity: .55; }
.cell.mine { outline: 4px solid var(--gold); outline-offset: -4px; }
.cell.mine.dead { filter: grayscale(1); }
.cell.clear { background: linear-gradient(to top right, transparent 49%, #8fa6d0 49% 51%, transparent 51%), #243556; color: #a9bce0; }
.log { width: 100%; max-height: max(22vh, 202px); overflow: auto; font-size: 17px; display: flex; flex-direction: column; gap: 3px; background: #0b082055; border-radius: 12px; padding: 8px 12px; }
.log b { color: var(--gold); } .near { font-weight: 700; color: #6df0a8; } .boom { font-weight: 700; color: #ff9a7a; } .quiet { opacity: .6; }
.mymini { display: flex; gap: 10px; align-items: center; justify-content: center; font-size: 18px; font-weight: 800; }
.mymini .mn { min-width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; font: 900 28px var(--serif); background: linear-gradient(#ffe699, #f2c14e); color: var(--ink); }
.mymini .mn.dead { background: #55507a; color: #b9aee0; text-decoration: line-through; }

/* survivor */
.menu .tiles > :last-child:nth-child(odd) { grid-column: 1 / -1; }
.ladder { display: flex; flex-direction: column; gap: 5px; width: 100%; } .rung { display: grid; grid-template-columns: 4.2em 1fr auto; align-items: center; gap: 10px; padding: clamp(6px, 1.1vh, 13px) 16px; border-radius: 12px; background: #ffffff10; border: 2px solid #ffffff1c; font-size: clamp(15px, 2.7vw, 23px); }
.rung .n { font-weight: 900; font-family: var(--serif); color: #ffd98a; } .rung .what { font-weight: 800; } .rung .long { color: var(--dim); text-align: right; } .rung.did { opacity: .55; } .rung.now { background: linear-gradient(90deg, #f2c14e55, #e0485a55); border-color: var(--gold); box-shadow: 0 0 18px #f2c14e55; } .rung.now .long { color: #fff6d8; }
.svdice { gap: 12px; flex-wrap: nowrap; } .svdice .t-die { width: min(122px, 16vw, 13vh); height: min(122px, 16vw, 13vh); } .t-die.locked { opacity: .55; } .btn.stop { background: linear-gradient(#ffb27a, #e0485a); color: #fff; box-shadow: 0 6px 0 #7a1f2c, 0 12px 22px #0008; }
.sv .who { padding: 8px 6px; } .sv .who .small { text-align: center; min-height: 18px; line-height: 1.25; } .who.out { border-color: #e0485a88; } .torch { font-size: min(150px, 22vh); line-height: 1.1; } .cover.calmly { background: #0b0820f7; }
@media (orientation: landscape) { .svdice .t-die { width: min(88px, 8vw, 20vh); height: min(88px, 8vw, 20vh); } .rung { font-size: clamp(14px, 1.7vw, 21px); } }

/* lie */
.claimpad { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; width: 100%; }
.claimpad .btn { min-height: 72px; font-size: 30px; font-family: var(--serif); padding: 0; }
.bigsay { font-family: var(--serif); font-size: clamp(54px, 15vw, 110px); color: #fff6d8; line-height: 1; text-shadow: 0 4px 0 #3b2a96; }
.who .t-gauge { height: 14px; border-radius: 8px; background: #ffffff1c; width: 100%; overflow: hidden; margin-top: 4px; }
.who .t-gauge > i { display: block; height: 100%; background: linear-gradient(90deg, var(--gold), #ffe699); }

/* somebody won */
.cover.party { background: radial-gradient(circle at 50% 38%, #6a4be0 0%, #2b1f72 45%, #0b0820 100%); overflow: hidden; }
.rays { position: absolute; left: 50%; top: 32%; width: 240vmax; height: 240vmax; margin: -120vmax 0 0 -120vmax; background: repeating-conic-gradient(#ffe69926 0 9deg, transparent 9deg 18deg); -webkit-mask: radial-gradient(circle, #000 0, transparent 45%); mask: radial-gradient(circle, #000 0, transparent 45%); animation: rays 40s linear infinite; }
@keyframes rays { to { transform: rotate(360deg) } }
.finale { position: relative; display: flex; flex-direction: column; align-items: center; gap: 12px; width: min(720px, 100%); max-height: 100%; text-align: center; }
.prize { width: min(250px, 50vw, 30vh); animation: arrive .7s cubic-bezier(.2,1.6,.4,1) backwards, bob 1.6s .7s ease-in-out infinite; filter: drop-shadow(0 10px 18px #0009); } .prize > svg { width: 100%; display: block; } .prize.calm { width: min(420px, 80vw); animation: none; }
@keyframes arrive { from { transform: translateY(70px) scale(.1) rotate(-30deg); opacity: 0 } } @keyframes bob { 50% { transform: translateY(-14px) rotate(3deg) } }
.champion { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 .28em; font-family: var(--serif); font-weight: 900; font-size: clamp(40px, 10vw, 92px); line-height: 1; color: #fff6d8; }
.party .ch { display: inline-block; color: #ffe07a; text-shadow: 0 5px 0 #8a5f12, 0 10px 22px #000a; animation: letter .5s cubic-bezier(.2,1.7,.4,1) backwards, wavy 1.8s ease-in-out infinite; animation-delay: calc(.35s + var(--i) * .05s), calc(1.6s + var(--i) * .08s); }
@keyframes letter { from { transform: translateY(60px) scale(0); opacity: 0 } } @keyframes wavy { 30% { transform: translateY(-9px) } 60% { transform: none } }
.won { font-family: var(--serif); font-weight: 800; font-size: clamp(24px, 5vw, 40px); color: #fff6d8; }
.final { display: flex; justify-content: center; gap: 14px; width: 100%; } .side2 { flex: 1; max-width: 220px; padding: 10px 14px; border-radius: 18px; background: #0b082088; border: 2px solid #ffffff22; } .side2.best { border-color: var(--gold); background: #f2c14e2e; box-shadow: 0 0 26px #f2c14e66; }
.side2 > .t-who { margin: 0 auto; --face: 60px; } .side2 .small { font-size: 16px; font-weight: 800; color: var(--dim); } .side2 .n { font: 900 clamp(34px, 7vw, 56px)/1.1 var(--serif); color: #fff6d8; } .side2 .stars { font-size: 26px; min-height: 34px; }
.ends { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 8px; }
@media (max-height: 560px) { .prize { display: none; } }
@media (prefers-reduced-motion: reduce) { .rays, .prize, .party .ch, .cup.shaken { animation: none; } }

/* a screen on its side: two halves beside each other */
@media (orientation: landscape) {
  .board:is(.darts, .tp, .ship, .sv) { width: min(1100px, 100%); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px 32px; align-content: center; align-items: center; }
  .board:is(.darts, .tp, .ship, .sv) > .head { display: flex; flex-direction: column; align-items: center; gap: 12px; grid-column: 1 / -1; } .board:is(.darts, .tp, .ship, .sv) > .half { display: flex; flex-direction: column; align-items: center; gap: 14px; min-height: min(460px, 56vh); justify-content: center; } .tp > .one { gap: 30px; }
  .tp .cards { gap: 5px; } .tp .t-card { font-size: clamp(16px, 1.9vw, 23px); } .darts .wall { gap: 8px; } .wallb b { font-size: clamp(24px, 3.4vw, 40px); } .wallb small { font-size: 12px; }
}
@media (orientation: landscape) and (max-height: 560px) { .board.hide .sea { grid-template-columns: repeat(10, 1fr); } .board.lie { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: 24px; align-content: center; align-items: center; } .lie > .head { display: none; } .lie > .half { display: flex; flex-direction: column; align-items: center; gap: 12px; } }

/* sheets and banners */
.t-shade, .cover { position: absolute; inset: 0; z-index: 40; background: #0b0820d9; display: flex; align-items: center; justify-content: center; padding: 14px; animation: fadein .2s; }
.t-sheet, .paper { background: var(--paper); color: var(--ink); border-radius: 22px; padding: 18px 20px; width: min(560px, 100%); max-height: 92vh; overflow: auto; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 10px 0 #0006; -webkit-overflow-scrolling: touch; }
:is(.t-sheet, .paper) .t-title { font-size: 26px; } :is(.t-sheet, .paper) .p { font-size: 18px; line-height: 1.35; } .t-sheet .t-title.calls { font-size: 20px; margin-top: 6px; } .t-sheet .p.call { font-size: 16px; } :is(.t-sheet, .paper) .btn { color: var(--ink); background: #2a1f3d12; border-color: #2a1f3d33; box-shadow: none; }
:is(.t-sheet, .paper) .btn.gold { color: var(--ink); background: linear-gradient(#ffe699, #f2c14e); box-shadow: 0 5px 0 #8a5f12; }
.result { width: min(560px, 100%); flex: none; border-radius: 22px; padding: 14px 18px; text-align: center; background: var(--paper); color: var(--ink); box-shadow: 0 8px 0 #0007, 0 16px 30px #0008; animation: pop .25s ease-out; }
.result .n { font-weight: 700; display: block; font-family: var(--serif); font-size: clamp(26px, 5vw, 36px); }
.result.good .n { color: #1d7a52; } .result.bad .n { color: #c42d3e; }
.result .small { display: block; font-size: 16px; color: #6a5a8a; margin-top: 4px; font-weight: 700; } .result .small.faint { color: #9a8bb5; }
@keyframes pop { from { transform: scale(.85); opacity: 0 } }
.handoff { position: absolute; inset: 0; z-index: 30; background: radial-gradient(circle at 50% 40%, #3b2a96, #0b0820); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; text-align: center; padding: 24px; }
.handoff .t-title { font-size: clamp(30px, 7vw, 54px); color: #fff6d8; }
.handoff .p { margin: 1em 0; font-size: 20px; color: var(--dim); max-width: 440px; }
.shake { animation: shake .35s; } @keyframes shake { 25% { transform: translateX(-6px) } 75% { transform: translateX(6px) } }
/* sizes for an iPad: buttons as big and as square as the room allows (Patrick, December 27, 2026) */
.btn.play { min-width: 300px; min-height: 76px; font-size: 28px; } .chip { min-height: 54px; }
.t-sheet > .btn.gold { width: 100%; max-width: 360px; align-self: center; }
.t-row.asks { display: flex; gap: 12px; justify-content: center; }
.menu .goal { display: flex; align-items: center; justify-content: center; gap: 14px; margin: -4px 0 4px; } .menu .goal .sub { margin: 0; } .menu .t-pips { color: var(--gold); } .tile.done { border-color: var(--gold); } .tile .beat { position: absolute; top: 8px; left: 12px; font-size: 14px; font-weight: 800; color: #8ff0a4; } .finale .beaten { font-weight: 700; }
@media (max-width: 520px) { .tile .beat { left: auto; right: 10px; top: 26px; } }
`;

;
/* ==== games/mini-roll-writes/table.js ==== */
/* =====================================================================
   Mini Roll & Writes: its table, laid out from the engine's parts (engine/scene.js): the main menu with the five games, each one's
   setup, the five boards, the results, passing the device and the menu. The sizes and colours are in theme.js.
   The computer's moves are made here, one at a time, at the pace of D.ai.delay and after each Tap to continue (`cue`).
   ===================================================================== */
const MiniRollWritesTable = (() => {
  const D = GAME_DATA, G = D.games, E = Engine, other = E.other;
  const move = a => ({ move: 'act', args: { a } }), act = a => ({ move: move(a) }), cls = (...a) => a.filter(Boolean).join(' ');
  const btn = (t, text, o, look) => t.button(text, Object.assign({ look: cls('btn', look) }, o)), hint = (t, text) => t.text(text, 'hint'), upTo = n => Array.from({ length: n }, (_, i) => i + 1);

  // ---------------- drawings ----------------
  const hat = () => `<svg viewBox="0 0 560 150" role="img" aria-label="A wizard hat among the stars"><g fill="#ffe9a8"><path d="M60 40l6 14 14 6-14 6-6 14-6-14-14-6 14-6z"/><path d="M500 30l5 11 11 5-11 5-5 11-5-11-11-5 11-5z"/><path d="M450 110l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><path d="M110 112l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/></g>
        <g transform="translate(280 78)"><ellipse cx="0" cy="48" rx="120" ry="22" fill="#2b1f72" stroke="#f2c14e" stroke-width="5"/><path d="M-70 44 Q-30 -10 -8 -64 Q20 -30 18 -14 Q60 -4 70 44 Z" fill="#4a36ad" stroke="#f2c14e" stroke-width="5" stroke-linejoin="round"/><path d="M-66 30 Q0 50 66 30" fill="none" stroke="#f2c14e" stroke-width="9"/><g fill="#ffe9a8"><path d="M-14 8l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><circle cx="26" cy="22" r="4"/></g></g></svg>`;

  const prize = () => `<svg viewBox="0 0 240 230" role="img" aria-label="A trophy in a wizard hat"><path d="M66 112h108c0 52-20 78-44 82v14h26v14H84v-14h26v-14c-24-4-44-30-44-82z" fill="#f2c14e" stroke="#8a5f12" stroke-width="5" stroke-linejoin="round"/><path d="M68 124c-40-6-40 44 12 46M172 124c40-6 40 44-12 46" fill="none" stroke="#f2c14e" stroke-width="10" stroke-linecap="round"/><path d="M82 124c2 30 10 46 22 56" fill="none" stroke="#fff3c4" stroke-width="7" stroke-linecap="round"/><path d="M120 128l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z" fill="#fff6d8"/>
        <ellipse cx="120" cy="106" rx="84" ry="16" fill="#2b1f72" stroke="#fff0b8" stroke-width="5"/><path d="M72 102Q100 60 112 14 136 36 134 50 164 62 168 102 120 116 72 102z" fill="#5a43cf" stroke="#fff0b8" stroke-width="5" stroke-linejoin="round"/><path d="M75 94Q120 108 166 94" fill="none" stroke="#f2c14e" stroke-width="8"/><g fill="#ffe9a8"><path d="M112 58l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><circle cx="144" cy="78" r="4"/></g></svg>`;

  // a computer wizard's head: one drawing (data.js, people); mood: how it goes for them
  function wizard(name, mood = '') {
    const p = D.people[name] || D.people.Tumble, O = '#1a1036', L = `stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`, star = (x, y, r) => `<path d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z" fill="#ffe9a8" stroke="none"/>`;
    const behind = { Tumble: `<path d="M20 52L10 66L22 68L18 82L32 78ZM80 52L90 66L78 68L82 82L68 78Z" fill="${p.hair}"/>`, Zing: `<path d="M22 48L6 50L18 60L8 72L24 72ZM78 48L94 50L82 60L92 72L76 72Z" fill="${p.hair}"/>`, 'Madame Maybe': `<path d="M22 44Q8 76 16 100H84Q92 76 78 44Z" fill="${p.hair}"/>`,
      Cinder: `<path d="M22 46Q2 54 12 70Q4 76 16 90Q22 82 28 84ZM78 46Q98 54 88 70Q96 76 84 90Q78 82 72 84Z" fill="${p.hair}"/>`, Soot: `<circle cx="17" cy="56" r="9" fill="${p.hair}"/><circle cx="14" cy="71" r="8" fill="${p.hair}"/><circle cx="83" cy="56" r="9" fill="${p.hair}"/><circle cx="86" cy="71" r="8" fill="${p.hair}"/>`, 'Professor Ping': `<path d="M20 50Q8 62 18 76L82 76Q92 62 80 50Z" fill="${p.hair}"/>` }[name] || '';
    const beard = name === 'Professor Ping' ? `<path d="M26 66Q24 104 50 106Q76 104 74 66Q62 76 50 74Q38 76 26 66Z" fill="${p.hair}"/>` : '';
    const top = { Tumble: `<path d="M8 47Q50 30 92 47Q84 55 50 50Q16 55 8 47Z" fill="${p.hat}"/><path d="M20 44Q28 10 62 6Q90 4 94 22Q82 16 76 22Q82 34 80 43Q50 34 20 44Z" fill="${p.hat}"/>${star(46, 28, 8)}`, Zing: `<path d="M26 40Q46 24 88 4Q84 24 76 40Q50 32 26 40Z" fill="${p.hat}"/><path d="M12 43Q50 30 88 43Q80 51 50 46Q20 51 12 43Z" fill="${p.hat}"/><path d="M30 36L10 12L24 14L26 4L40 30Z" fill="#ffe9a8"/>`,
      'Madame Maybe': `<path d="M10 42Q50 28 90 42Q82 51 50 46Q18 51 10 42Z" fill="${p.hat}"/><path d="M28 38Q42 20 46 -2Q62 16 74 38Q50 30 28 38Z" fill="${p.hat}"/><path d="M30 34Q50 26 71 34" fill="none" stroke="#f2c14e" stroke-width="6"/>${star(52, 17, 6)}`, Cinder: `<path d="M14 43Q50 30 86 43Q78 51 50 46Q22 51 14 43Z" fill="${p.hat}"/><path d="M28 39Q34 30 32 16Q42 18 44 4Q60 10 60 20Q68 18 68 10Q78 24 73 39Q50 31 28 39Z" fill="${p.hat}"/><path d="M42 33Q42 22 50 16Q60 24 58 33Q50 30 42 33Z" fill="#ffd84f" stroke="none"/>`,
      Soot: `<path d="M14 43Q50 30 86 43Q78 51 50 46Q22 51 14 43Z" fill="${p.hat}"/><path d="M28 39Q38 24 42 8Q60 12 73 39Q50 31 28 39Z" fill="${p.hat}"/><circle cx="46" cy="4" r="7" fill="#c9c6d6"/><circle cx="58" cy="-1" r="5" fill="#e4e2ec"/>`, 'Professor Ping': `<path d="M10 42Q50 28 90 42Q82 51 50 46Q18 51 10 42Z" fill="${p.hat}"/><path d="M28 38Q40 24 50 0Q62 22 74 38Q50 30 28 38Z" fill="${p.hat}"/><g fill="none" stroke="#6df0d8"><path d="M40 -2Q50 -12 60 -2"/><path d="M34 -8Q50 -22 66 -8"/></g>${star(50, 22, 7)}` }[name] || '';
    const on = { Tumble: '<g fill="#d98f5a" stroke="none"><circle cx="31" cy="72" r="2"/><circle cx="36" cy="75" r="2"/><circle cx="69" cy="72" r="2"/><circle cx="64" cy="75" r="2"/></g>', 'Madame Maybe': '<g fill="#f2c14e"><circle cx="21" cy="78" r="5"/><circle cx="79" cy="78" r="5"/></g><path d="M27 53L21 49M73 53L79 49" fill="none"/>', 'Professor Ping': '<g fill="#ffffff55"><circle cx="38" cy="61" r="10"/><circle cx="62" cy="61" r="10"/></g>' }[name] || '';
    return `<svg viewBox="-13 -18 126 126" aria-hidden="true"><g ${L}>${behind}<path d="M22 60Q22 34 50 34T78 60Q78 90 50 90T22 60Z" fill="${p.skin}"/>${beard}${on}${top}</g>${TL.scene.rivals.expression(mood, 27, 42, 46, O)}</svg>`;
  }

  // ---------------- the main menu: the five games, the campaign of five wizards, then each game's setup ----------------
  const against = L => TL.campaign.start(L);
  const cfg = { rounds: 3, goal: 0, match: 3 };          // (as chosen last, while the page is open)
  function front(t) {
    if (t.v.kind) return setup(t, t.v.kind);
    if (t.v.page === 'campaign') return t.paged(t.campaignPage({ start: l => against(D.campaign[l.index]), art: l => t.art('wizard', [D.campaign[l.index].who[0]]), note: l => G[D.campaign[l.index].id].title }), 'campaign');
    const L = t.levels(), done = id => L.some(l => l.id === id && l.state === 'beaten'), kept = t.savedGame(), k = kept && kept.state.g && kept.state.g.kind;
    return t.screen([
      t.library('libback'), t.art('hat', [], 'banner'),
      t.title(D.title), kept && !kept.over ? btn(t, 'Continue' + (G[k] ? ' ' + G[k].title : ''), { do: 'continue' }, 'gold') : null,
      t.button(null, { look: 'btn camp', key: 'goal', set: { page: 'campaign' }, kids: [t.text('Campaign'), t.pips()] }),
      t.grid(Object.keys(G).map(id => t.button(null, { look: done(id) ? 'tile done' : 'tile', set: { kind: id }, kids: [done(id) ? t.token('✓ Beaten', 'beat') : null, t.token(E.seats(id) + ' players', 'two'), t.text(G[id].icon, 'ic'), t.box([t.token(G[id].title, 'name'), t.token(G[id].tag, 'tag')], 'words')] })), 'tiles'),
      t.row([btn(t, 'How to play', { open: 'helps' }), btn(t, 'Settings', { do: 'settings' }), t.achievements('btn', { inline: true })], 'asks'), t.credits(),
    ], { look: 'menu', whole: true, grow: 1.35 });
  }
  const people = k => upTo(E.seats(k)).map(n => ({ kind: 'human', name: 'Player ' + n }));
  // how each game is played, in pictures; every rule in words (data.js, help) is folded under it
  function howTo(t, k) {
    const c = G[k], die = (v, o) => t.chit(v, Object.assign({ shape: 'die', c: '#8d6cf0', ink: '#fff' }, o)), paper = (v, o) => t.chit(v, Object.assign({ shape: 'tile', c: '#f6ecd0', ink: '#2a1f3d' }, o)), flame = o => t.chit('🔥', Object.assign({ shape: 'die', c: '#fff3dc' }, o)), skull = o => t.chit('💀', Object.assign({ shape: 'die', c: '#cfc6e4' }, o)), pill = (w, col = '#f2c14e') => t.chit(w, { shape: 'pill', c: col, ink: '#2a1f3d' });
    const S = {
      darts: { goal: 'Score the most by hitting the wall.', steps: [
        { pic: [t.bunch([paper(3)], 'easy'), t.bunch([paper(6, { ring: true })], ''), t.bunch([paper(9)], 'hard')], title: 'Pick a number', text: 'From 1 to 10. The harder the shot, the more it is worth.' },
        { pic: [die(7), '>', paper(6), '→', pill('+6')], title: 'Roll that or higher', text: 'You hit, and score the number you picked.' },
        { pic: [die(4), '<', paper(6), '→', pill('0', '#d9cfe8')], title: 'Roll lower: you miss', text: 'No points. Then it is the other wizard’s turn.' },
        { pic: ['🎯', '🎯', '🎯', '→', '🏆'], title: 'Highest score wins', text: 'A tie? You play extra rounds.' }] },
      ship: { goal: 'Find and destroy both of the other wizard’s numbers.', steps: [
        { pic: [paper(7, { ring: true }), paper(16, { ring: true }), '🤫'], title: 'Hide two numbers', text: 'Different ones, from 1 to 20.' },
        { pic: [t.bunch([t.cells(['aba'], { a: '#f2c14e', b: '#8d6cf0' })], 'narrow'), t.bunch([t.cells(['aaabaaa'], { a: '#f2c14e', b: '#8d6cf0' })], 'wide')], title: 'Radar', text: 'Roll two dice, pick one, and ask: is one near it? Narrow is 1 either way, wide is 3.' },
        { pic: [pill('16!'), '→', paper(16, { off: true }), '💥'], title: 'Or attack', text: 'Say any number. If it is one of theirs, it is destroyed.' },
        { pic: [paper(7, { off: true }), paper(16, { off: true }), '→', '🏆'], title: 'Destroy both to win', text: 'One action a turn: radar or attack.' }] },
      lie: { goal: `Be the first to ${c.goal || 50} points.`, steps: [
        { pic: [die(3), '→', t.bunch(['💬'], '“eight!”')], title: 'Roll in secret', text: 'Then say any number from 1 to 10. True or not.' },
        { pic: ['🙂', '→', pill('+8')], title: 'They believe you', text: 'You score what you said. Show that it was a lie for 1 more.' },
        { pic: ['🤨', '→', pill('8 − 3 = 5'), '→', '🙃'], title: 'Caught lying', text: 'You score nothing. They score the size of the lie.' },
        { pic: ['🤨', die(8), '→', pill('+8'), '🔁'], title: 'Wrongly accused', text: 'You score your number and take another turn.' }] },
      tp: { goal: 'Knock out all nine of the other wizard’s targets.', steps: [
        { pic: ['2/3', '4', '5', '…', '11/12'].map(x => (x === '…' ? x : paper(x === '2/3' || x === '11/12' ? '' : x, { note: x === '2/3' || x === '11/12' ? x : undefined }))), title: 'Nine targets each', text: 'One for every total two dice can make.' },
        { pic: [die(3), '+', die(5), '→', paper(8, { ring: true }), '🎯'], title: 'Roll both dice', text: 'If the total is one of their targets, you may hit it.' },
        { pic: [die(5, { ring: true }), '🔁', die('?')], title: 'Or roll again', text: 'Once: keep one die and roll the other, or roll both.' },
        { pic: [paper(7), '→', '🔁', '🔁'], title: 'One target left?', text: 'As soon as either of you has only one, you may roll again twice.' }] },
      survivor: { goal: 'Win an advantage, or risk your vote.', steps: [
        { pic: [flame(), flame(), skull(), t.chit('', { shape: 'die' }), t.chit('', { shape: 'die' })], title: 'Roll five dice', text: 'Each has two flames, two skulls and two blanks.' },
        { pic: [flame(), t.chit('', { shape: 'die' }), '🔁', skull({ off: true })], title: 'Go on for more', text: 'Flames and blanks can be rolled again. Every flame is a point. Skulls stay.' },
        { pic: [t.bunch([flame()], '× 4 or more'), '→', '🗿'], title: 'Stop, and take it', text: 'The more flames, the better the advantage.' },
        { pic: [skull(), skull(), skull(), skull(), skull()], title: 'Five skulls', text: 'You win nothing, and lose your vote.' }] },
    }[k];
    return t.howTo(Object.assign({ title: c.title, more: D.help[k].map(x => '- ' + x).join('\n') + '\n' + (J => (J.length ? '# My calls where the rules are silent\n' + J.map(j => '- ' + j).join('\n') : ''))(D.judgments.filter(j => j.startsWith(c.title))) }, S));
  }
  function setup(t, k) {
    const c = G[k], level = E.Rivals.level(t.keep('level')), teach = t.tips.on(), change = x => () => { Object.assign(cfg, x); };
    const who = t.who === 'bot' ? 'cpu' : 'pass', put = x => ({ run: change(x) }), o = { vs: who, level, rounds: cfg.rounds, goal: cfg.goal, match: cfg.match }, many = k === 'darts' || k === 'ship';
    return t.screen([
      t.button('‹ Games', { look: 'libback', set: { kind: null } }), t.title(`${c.icon} ${c.title}`), t.text(c.tag, 'tag'),
      t.setUp({
        who: { kids: { bot: t.levelPick(level, v => ({ run: () => t.save('level', v) })) } },
        asks: [
          k === 'darts' ? { ask: 'How long?', kids: t.pick(cfg.goal || cfg.rounds, [[3, '3 rounds'], [4, '4 rounds'], [21, 'First to 21'], [25, 'First to 25']], v => put(v <= 4 ? { rounds: v, goal: 0 } : { goal: v })) } : null,
        ],
        more: { now: [many ? (cfg.match === 3 ? 'Best of 3 games' : 'One game') : '', teach ? 'Teach me as I play' : 'No tips'].filter(Boolean), asks: [
          many ? { ask: 'Match', kids: t.pick(cfg.match, [[3, 'Best of 3 games'], [1, 'One game']], match => put({ match })) } : null,
          { ask: 'Teach me as I play', kids: t.pick(teach, [[true, 'On'], [false, 'Off']], v => ({ run: () => t.save('teach', v) }), { small: true }) },
        ] },
        // (Pass and Play is a seat for each wizard, so it can be played online too, each on their own device)
        play: { players: who === 'pass' ? people(k) : [{ kind: 'human', name: 'You' }].concat(E.wizards(k).map(name => ({ kind: 'bot', level, name }))), options: { kind: k, o } }, word: 'Play!', look: 'btn gold',
      }),
      t.button('📖 How to play', { look: 'chip', open: 'help', arg: k }),
    ], { look: 'setup', whole: .4, grow: t.setGrow });
  }

  // ---------------- who is who, and whose turn it is ----------------
  const name = (s, seat) => (s.vs === 'cpu' ? (seat === 0 ? 'You' : E.wizards(s.kind)[seat - 1]) : 'Player ' + (seat + 1)), ended = s => s.phase === 'gameover' || s.phase === 'matchover';
  const does = (nm, you, they) => nm + ' ' + (nm === 'You' ? you : they);          // (You roll, Zing rolls)
  // may this screen act now? (one shared screen plays both wizards)
  function mine(t, s) { const p = E.pending(s); if (!p || t.v.hold || t.rolling) return false; return s.vs !== 'pass' ? p.seat === 0 : s.kind === 'survivor' ? t.mine.includes(p.seat) : t.own < 0 || p.seat === t.own; }          // (three seats: one device may have two of them)
  // what the table shows: while dice are in the air, how it was before them (the roll keeps its secret until it lies still); while a result waits for its tap, still the wizard who rolled
  const shown = (t, s) => (t.before && t.before.g && s.kind !== 'lie' && s.kind !== 'ship' ? Object.assign({}, t.before.g, { flying: s }) : t.v.hold && s.last && ['darts', 'tp', 'survivor'].includes(s.kind) ? Object.assign({}, t.v.beat || s, { turn: s.last.seat, phase: 'told', last: s.last, dice: null }) : t.v.hold && s.kind === 'ship' && s.log.length ? Object.assign({}, s, { turn: s.log[s.log.length - 1].seat, phase: 'told' }) : s);          // (beat: the dice lie there with their total, and only then it is scored)
  const holds = (t, s) => (s.vs === 'cpu' ? s.turn === 0 : t.own < 0 || t.own === s.turn);          // (does this screen belong to the wizard whose turn it is?)
  const at = (t, s) => (s.vs === 'cpu' ? 0 : t.own >= 0 ? t.own : s.turn);          // the wizard at the bottom of the screen
  // one shared screen: who has to hold the device now, before something secret shows
  function holder(t, s) {
    if (s.vs !== 'pass' || t.own >= 0) return null; const p = E.pending(s); if (!p) return null;
    if (s.kind === 'lie') return ['roll', 'claim', 'brag'].includes(s.phase) ? s.turn : s.phase === 'accuse' ? other(s.turn) : null;
    return s.kind === 'ship' && !t.v.hold && !ended(s) ? p.seat : null;          // (every turn shows your own hidden numbers; what the last move brought is read first, by the wizard who made it)
  }
  const top = (t, title, note) => t.bar([t.menuButton('mbtn'), note ? t.box([t.text(title, 'ttl'), t.text(note, 'vs')], 'ttls') : t.text(title, 'ttl'), t.box(null, 'side')]);
  const plate = (t, s, seat, kids, look) => t.box([t.face(seat), t.box(kids, 'says')], cls('who', t.opponent(seat) ? 'foe' : '', look));          // (a computer wizard's picture stands beside what there is to say of them)
  const who = (t, s, seat, big, small, on) => plate(t, s, seat, [t.text(name(s, seat), 'small'), small ? t.text(small, 'small') : null, t.text(String(big), 'n')], on ? 'act' : ''), scores = (t, ...all) => t.row(all, 'scorebar');
  const rollsNow = s => does(name(s, s.turn), 'are', 'is') + ' rolling…';
  const die = (t, value, sides, size, o) => t.die(Object.assign({ value, sides, solid: true, style: { '--ds': size + 'px' } }, o));

  // a board: what stands on top, and two halves: under each other on an upright screen, side by side on a sideways one (theme.js). foot: the place under the dice, for a button, or for
  // what the roll brought, so that never lies over anything
  const board = (look, head, a, b) => t => t.box([t.box(head, 'head'), t.box(a, 'half one'), t.box(b, 'half two')], 'board ' + look);
  const foot = (t, s, kids, look) => { const h = due(t, s); return t.box(h && !t.v.beat ? banner(t, s, h) : t.v.beat ? null : kids, cls('foot', look)); };

  // ---------------- Wizard Darts ----------------
  const WALL = ['#2fa37a', '#2fa37a', '#3a8fd1', '#3a8fd1', '#6a5be0', '#6a5be0', '#b05bd0', '#c44b95', '#d9593f', '#e0332f'];
  function darts(t, s) {
    const my = mine(t, s), o = s.opts, cell = r => (r === null || r === undefined ? '·' : r ? t.token('+' + r, 'hit') : t.token('0', 'miss'));
    const rows = upTo(Math.max(s.pad.length, o.goal ? 3 : o.rounds)).map(n => { const r = s.pad[n - 1] || []; return [String(n), cell(r[0]), cell(r[1])]; });
    const goal = o.goal ? `First to ${o.goal}` : `Round ${Math.min(s.round, o.rounds + 99)} of ${o.rounds}${s.round > o.rounds ? ' (extra)' : ''}`, over = s.phase === 'gameover';
    const mid = s.phase === 'declare' ? [hint(t, my ? `${name(s, s.turn)}: set the wall — harder shots score more` : `${name(s, s.turn)} is aiming…`), t.grid(upTo(10).map(n => t.button(String(n), Object.assign({ note: `${(11 - n) * 10}% · +${n}`, look: cls('wallb', my ? '' : 'far'), key: 'wall-' + n, style: { background: WALL[n - 1] } }, my ? act({ t: 'declare', n }) : {}))), 'wall')]
      : s.phase === 'throw' ? [hint(t, `${does(name(s, s.turn), 'aim', 'aims')} for **${s.n}** or higher (${(11 - s.n) * 10}%)`), die(t, s.flying ? s.flying.last.roll : null, 10, 150, Object.assign({ key: 'dart' }, my ? Object.assign({ fling: true }, act({ t: 'throw' })) : {})), foot(t, s, hint(t, my ? 'Tap the die, or fling it' : 'Throwing…'))]
        : [hint(t, s.last ? `${name(s, s.last.seat)} aimed for **${s.last.n}** or higher` : ' '), die(t, s.last ? s.last.roll : null, 10, 150, { still: true, key: 'dart' }), foot(t, s, null)];
    return board('darts', [scores(t, who(t, s, 0, s.score[0], '', !over && s.turn === 0), who(t, s, 1, s.score[1], '', !over && s.turn === 1)),
      hint(t, goal + (o.match > 1 ? ` · game ${s.gameNo} · wins ${s.wins[0]}–${s.wins[1]}` : '') + (s.adv !== null && s.adv !== undefined ? ` · advantage: ${name(s, s.adv)}` : ''))],
      t.box(t.table([{ head: true, cells: ['', name(s, 0), name(s, 1)] }].concat(rows, [{ look: 'tot', cells: ['Σ', String(s.score[0]), String(s.score[1])] }])), 'pad'), mid)(t);
  }

  // ---------------- Target Practice ----------------
  function targets(t, s) {
    const my = mine(t, s), me = at(t, s), foe = other(me), deciding = s.phase === 'decide', hit = deciding ? E.tpHitIndex(s) : -1, keep = t.v.keep;
    const row = (seat, aimed) => t.grid(G.tp.cards.map((c, i) => { const down = s.flipped[seat][i], glow = aimed && !down && (hit === i || (s.phase === 'told' && s.last.hit === i)); return t.sides(t.card({ n: c.join('/') }), t.card({ n: c.join('/') }, { down: true }), Object.assign({ key: `target-${seat}-${i}`, up: !down, look: 'target' + (glow ? ' glow' : '') }, glow && my ? act({ t: 'take' }) : {})); }), 'cards');
    // (the dice as they lie, or as they will land; a die that was kept does not move)
    const now = s.flying || s, d = now.dice || (now.last && now.last.dice) || [1, 2], waiting = s.phase === 'roll', again = my && deciding && s.left > 0;
    const one = i => t.box([die(t, waiting && !s.flying ? i + 1 : d[i], 6, 110, Object.assign({ key: 'die-' + i, look: deciding && keep.includes(i) ? 'keep' : '' }, my && waiting ? Object.assign({ fling: true }, act({ t: 'roll' })) : again ? { set: { keep: keep.includes(i) ? [] : [i] }, fling: keep.includes(i) ? undefined : act({ t: 'reroll', keep }) } : {})),
      t.text(again && keep.length ? (keep.includes(i) ? 'Keep' : 'Roll again') : ' ', cls('fate', keep.includes(i) ? 'kept' : ''))], 'onedie');
    const mid = [hint(t, s.flying ? rollsNow(s) : waiting ? (my ? 'Tap the dice, or fling them' : rollsNow(s)) : `${name(s, s.turn)} rolled **${d[0] + d[1]}**${hit >= 0 || (s.phase === 'told' && s.last.hit >= 0) ? ' — it hits!' : ' — no target left there'}`), t.row([one(0), one(1)], 'row'),
      foot(t, s, deciding && my ? [s.left > 0 ? btn(t, `🎲 ${keep.length ? 'Keep 1, roll the other' : 'Roll both again'}${s.left > 1 ? ' (' + s.left + ' left)' : ''}`, act({ t: 'reroll', keep }), 'gold again') : null] : null)];
    const aims = (seat, aimed, look) => t.box([t.text(name(s, seat) === 'You' ? 'Your targets' : `${name(s, seat)}’s targets`, 'lbl'), row(seat, aimed)], 'aims ' + look);
    return board('tp', scores(t, who(t, s, foe, E.tpLeft(s, foe), 'targets left', s.turn === foe), who(t, s, me, E.tpLeft(s, me), 'targets left', s.turn === me)),
[aims(foe, s.turn === me, 'theirs'), aims(me, s.turn === foe, 'own')], mid)(t);
  }

  // ---------------- Survivor Dice Game ----------------
  const FACE = { flame: { icon: '🔥', fill: '#fff0cf', size: 1.35 }, skull: { icon: '💀', fill: '#54406e', size: 1.35 }, blank: { icon: '', fill: '#fff0cf' } }, SIDES = G.survivor.faces.map(f => FACE[f]), REWARD = i => G.survivor.rewards[i];
  function survivor(t, s) {
    const c = G.survivor, my = mine(t, s), now = s.flying || s, dice = s.phase === 'told' ? s.last.dice : s.flying ? now.dice || now.last.dice : s.dice, p = s.players[s.turn], live = E.svLive(s), told = s.phase === 'told', at = E.svReward(p);
    const box = i => { const q = s.players[i], done = i < s.turn, r = E.svReward(q); return plate(t, s, i, [t.text(name(s, i), 'small'), t.text('🔥 ' + q.flames, 'n'), t.text(q.out ? '💀 Lost their vote'.replace('their', name(s, i) === 'You' ? 'your' : 'their') : done && r < 0 ? 'No advantage' : r >= 0 ? REWARD(r)[1] : ' ', 'small')], cls(i === s.turn && s.phase !== 'gameover' ? 'act' : '', q.out ? 'out' : '')); };
    const ladder = c.rewards.map((r, i) => t.row([t.text('🔥 ' + r[0], 'n'), t.text(r[1], 'what'), t.text(r[2], 'long')], cls('rung', i === at ? 'now' : i < at ? 'did' : ''))).reverse();
    const skull = i => !!s.dice && !told && !live.includes(i), roll = my ? act({ t: 'roll' }) : {};
    const one = i => die(t, dice ? dice[i] : null, 6, 96, Object.assign({ key: 'die-' + i, faces: SIDES, look: skull(i) ? 'locked' : '' }, told ? { still: true } : my && !skull(i) ? Object.assign({ fling: true }, roll) : {}));
    const say = told ? ' ' : s.flying ? rollsNow(s) : !my ? rollsNow(s) : !s.dice ? `${name(s, s.turn)}: tap the dice, or fling them` : 'Roll again, or stop?';
    const ask = my && !told ? t.row(s.dice ? [btn(t, `Roll ${live.length} ${live.length === 1 ? 'die' : 'dice'}`, roll, 'gold again'), btn(t, at >= 0 ? 'Stop: ' + REWARD(at)[1] : 'Stop', act({ t: 'stop' }), 'gold again stop')] : [btn(t, 'Don’t play', act({ t: 'stop' }), 'alt')], 'row') : null;
    return board('sv', scores(t, ...s.players.map((_, i) => box(i))), t.col(ladder, 'ladder'), [hint(t, say), t.row(upTo(c.dice).map(n => one(n - 1)), 'row svdice'), foot(t, s, ask)])(t);
  }
  function journeyOver(t, s) {
    const party = !lost(s), you = s.players[0], r = E.svReward(you), say = s.vs === 'pass' ? 'Journey over' : you.out ? 'You lose your vote' : r < 0 ? 'No advantage' : r ? 'You win an Idol' : 'You win safety', sub = s.vs === 'pass' || r < 0 ? '' : r ? REWARD(r)[2] : REWARD(r)[1] + '. ' + REWARD(r)[2];
    const side = i => { const q = s.players[i], k = E.svReward(q); return t.box([t.face(i), t.text(name(s, i), 'small'), t.text('🔥 ' + q.flames, 'n'), t.text(q.out ? '💀 Loses the vote'.replace('Loses', name(s, i) === 'You' ? 'You lose' : 'Loses') : k < 0 ? (q.rolls ? 'No advantage' : 'Didn’t play') : REWARD(k)[1], 'small'), k < 0 ? null : t.text(REWARD(k)[2], 'small')], cls('side2', k >= 0 ? 'best' : '')); };
    return t.box([party ? t.box(null, 'rays') : null, t.box([t.text(party ? '🔥' : s.vs === 'pass' || you.out ? '💀' : '🕯️', 'torch'), t.box(say.split(' ').map((word, n) => t.box([...word].map((ch, i) => t.token(ch, { look: 'ch', style: { '--i': n * 6 + i } })), 'word')), 'champion'), sub ? t.text(sub, 'won') : null,
      t.row(s.players.map((_, i) => side(i)), 'final'), progress(t, s), t.box(onward(t, s, [btn(t, 'Play again', { do: 'again' }, 'gold')]), 'ends')], 'finale')], { look: cls('cover', party ? 'party big' : 'calmly'), key: 'over' });
  }

  // ---------------- Where's the Lie? ----------------
  function lie(t, s) {
    const my = mine(t, s), roller = name(s, s.turn), goal = s.opts.goal, says = n => t.text(String(n), 'bigsay'), l = s.last, c = G.lie;
    const bar = seat => plate(t, s, seat, [t.text(name(s, seat), 'small'), t.text(String(s.score[seat]), 'n'), t.gauge(s.score[seat] / goal)], s.turn === seat && s.phase !== 'gameover' ? 'act' : ''), cup = (size, o) => t.token('🥤', Object.assign({ look: 'cup', style: { '--ds': size + 'px' } }, o));
    const mid = {
      roll: () => [hint(t, my ? `${roller}: roll in secret` : roller + ' is rolling…'), cup(150, my ? act({ t: 'roll' }) : {}), hint(t, my ? 'Tap the cup' : '')],
      claim: () => [hint(t, t.rolling ? does(roller, 'are', 'is') + ' rolling…' : my ? 'Your die (only you can see it):' : roller + ' is looking at their die…'), holds(t, s) ? [die(t, s.secret, 10, 150, { key: 'secret' }), t.box([hint(t, 'Say what you rolled — truth or lie:'), t.grid(upTo(10).map(n => btn(t, String(n), act({ t: 'claim', n }), 'gold')), 'claimpad')], cls('say', t.rolling ? 'later' : ''))] : cup(150, { key: 'cup', look: cls('cup', t.rolling ? 'shaken' : '') })],
      accuse: () => [hint(t, does(roller, 'say you', 'says they') + ' rolled'), says(s.claim), my ? t.row([btn(t, '🤥 Liar!', act({ t: 'accuse', yes: true }), 'gold red'), btn(t, '👍 I believe you', act({ t: 'accuse', yes: false }), 'gold')], 'row') : hint(t, `${name(s, other(s.turn))} is deciding…`)],
      brag: () => [hint(t, `${roller} said`), says(s.claim), my ? [hint(t, `You lied and got away with it! Reveal your die (${s.secret}) for +${c.bonus} point?`), t.row([btn(t, `Reveal +${c.bonus}`, act({ t: 'brag', yes: true }), 'gold'), btn(t, 'Keep it secret', act({ t: 'brag', yes: false }), 'alt')], 'row')] : hint(t, '…')],
    }[s.phase] || (() => (l ? [hint(t, `${name(s, l.seat)} said`), says(l.claim), l.secret !== null && l.secret !== undefined ? [hint(t, 'and rolled'), die(t, l.secret, 10, 120, { still: true })] : null, foot(t, s, null)] : null));
    return board('lie', null, [scores(t, bar(0), bar(1)), hint(t, `First to ${goal}` + (s.score[0] + s.score[1] === c.secondStart && !s.hist.length ? `. ${does(name(s, other(s.turn)), 'go', 'goes')} second, so ${name(s, other(s.turn)) === 'You' ? 'you start' : 'starts'} on ${c.secondStart}.` : ''))], mid())(t);
  }

  // ---------------- Wizard Battleship ----------------
  const LINES = 8;          // (how many lines of what happened are shown)
  function ship(t, s) {
    const c = G.ship, me = at(t, s), foe = other(me), my = mine(t, s), aiming = s.phase === 'choose' && my && t.v.pick === 'attack', tried = {};
    for (const e of s.log) if (e.seat === me && e.k === 'attack') tried[e.n] = e.hit ? 'hit' : 'miss';
    // your notes, as on paper: numbers your radar found nothing at get one stroke (they can still be attacked)
    const clear = n => !tried[n] && s.log.some(e => e.seat === me && e.k === 'radar' && !e.yes && Math.abs(e.c - n) <= e.w), found = s.log.filter(e => e.seat === me && e.k === 'radar' && e.yes).slice(-5), rest = s.log.filter(e => !found.includes(e)).slice(found.length - LINES), lines = s.log.filter(e => found.includes(e) || rest.includes(e));          // (what your radar found stays in the list, whatever happened since)
    const line = e => t.box(e.k === 'radar' ? [`${name(s, e.seat)} 📡 around **${e.c}** (±${e.w}): `, e.yes ? t.token('something is near!', 'near') : 'nothing there'] : [`${name(s, e.seat)} 💥 attacked **${e.n}**: `, e.hit ? t.token('destroyed!', 'boom') : 'miss']);
    const grid = t.grid(upTo(c.range).map(n => t.button(String(n), Object.assign({ look: cls('cell', tried[n], clear(n) ? 'clear' : '', aiming ? '' : 'far'), key: 'cell-' + n }, aiming && !tried[n] ? act({ t: 'attack', n }) : {}))), 'sea');
    const width = (i, wide) => btn(t, `±${wide ? c.wide : c.narrow}`, act({ t: 'radarpick', pick: i, wide }), 'width');
    const mid = s.phase === 'told' ? foot(t, s, null) : s.phase === 'choose' && my ? (t.v.pick === 'attack' ? hint(t, 'Tap a number to attack it') : [hint(t, `${name(s, s.turn)}: radar or attack?`), t.row([btn(t, '📡 Radar', act({ t: 'radar' }), 'gold mode'), btn(t, '💥 Attack', { set: { pick: 'attack' } }, 'gold mode fire')], 'row')])
      : s.phase === 'radarpick' ? [hint(t, my ? 'Pick a die and how wide to look' : t.rolling ? 'The radar dice are rolling…' : name(s, s.turn) + ' is using radar…'), t.row(s.dice.map((v, i) => t.box([die(t, v, 20, 120, { key: 'radar-' + i }), holds(t, s) ? t.row([width(i, false), width(i, true)], cls('row widths', t.rolling ? 'later' : '')) : null], 'scan')), 'row')]
        : hint(t, ended(s) ? '' : name(s, s.turn) + ' is thinking…'), down = seat => s.dead[seat].filter(Boolean).length + '/' + c.targets;
    return board('ship', scores(t, who(t, s, me, down(foe), 'destroyed', s.turn === me), who(t, s, foe, down(me), 'destroyed', s.turn === foe)),
      [t.text(`${name(s, foe)}'s numbers — ${aiming ? 'attack one' : 'attacked ✕ / destroyed 💥'}`, 'lbl'), grid], [t.box(mid, 'mid'), t.scroll(s.log.length ? lines.map(line) : t.text('Nothing has happened yet.', 'quiet'), 'log'),
      s.targets[me] ? t.box(['Your hidden numbers: ', s.targets[me].map((n, i) => t.token(String(n), cls('mn', s.dead[me][i] ? 'dead' : '')))], 'mymini') : null])(t);
  }
  function hiding(t, s) {
    const c = G.ship, seat = E.pending(s).seat, n = t.v.nums, tap = x => (n.includes(x) ? n.filter(y => y !== x) : n.length < c.targets ? n.concat(x) : n);
    if (s.vs === 'cpu' ? seat !== 0 : t.own >= 0 && t.own !== seat) return [top(t, `${c.icon} ${c.title}`), t.box([hint(t, `${name(s, seat)} is hiding their numbers…`)], 'board hide')];          // (the computer's moment, or each on their own device: the other wizard waits)
    return [top(t, `${c.icon} Hide your numbers`), t.box([hint(t, `${name(s, seat)}: tap two different numbers to hide`), t.grid(upTo(c.range).map(x => t.button(String(x), { look: cls('cell', n.includes(x) ? 'mine' : ''), set: { nums: tap(x) } })), 'sea'),
      hint(t, `${n.length} of ${c.targets} chosen`), btn(t, 'Hide them!', Object.assign({ off: n.length !== c.targets }, act({ t: 'setup', seat, nums: n })), 'gold')], 'board hide')];
  }

  // ---------------- what a move brought: Tap to continue ----------------
  function told(s, was, a) {
    const nm = seat => name(s, seat), l = s.last, how = (tone, title, body) => ({ tone, title, body });
    if (s.kind === 'darts' && a.t === 'throw' && l) return how(l.hit ? 'good' : 'bad', l.hit ? `🎯 ${nm(l.seat)} hit! +${l.pts}` : `${nm(l.seat)} missed`, `Needed ${l.n} or more — rolled ${l.roll}`);
    if (s.kind === 'tp' && l && a.t !== 'nextgame') return how(l.hit >= 0 ? 'good' : 'bad', l.hit >= 0 ? `🎯 ${nm(l.seat)} hit the ${G.tp.cards[l.hit].join('/')}!` : `${nm(l.seat)} missed`, `Final total ${l.sum}${l.rerolled ? ' after ' + l.rerolled + ' re-roll' + (l.rerolled > 1 ? 's' : '') : ''}`);
    if (s.kind === 'lie' && s.phase === 'result') return lieTold(s);
    if (s.kind === 'survivor' && l && a.t !== 'nextgame') { const me = nm(l.seat), You = me === 'You'; return l.out ? how('bad', '💀 All skulls!', `${me} ${You ? 'lose your' : 'loses their'} vote`) : !l.played ? how('', `${me} ${You ? 'don’t' : 'doesn’t'} play`, `${You ? 'Your vote is' : 'Their vote is'} safe`) : l.reward < 0 ? how('', `${me} ${You ? 'stop' : 'stops'} with ${l.flames} 🔥`, 'No advantage, no vote lost') : how('good', `${me} ${You ? 'win' : 'wins'} ${l.reward ? 'an Idol' : REWARD(0)[1]}!`, `${l.flames} flames. ${REWARD(l.reward)[2]}`); }
    if (s.kind === 'ship' && s.log.length > was.log.length) { const e = s.log[s.log.length - 1]; return e.k === 'radar' ? how(e.yes ? 'good' : '', `📡 ${nm(e.seat)}: around ${e.c} (±${e.w})`, e.yes ? 'Something is within range!' : 'Nothing in range.') : how(e.hit ? 'good' : 'bad', e.hit ? `💥 ${nm(e.seat)} destroyed ${e.n}!` : `${nm(e.seat)} attacked ${e.n}: miss`, ''); }
    return null;
  }
  function lieTold(s) {
    const l = s.last, me = name(s, l.seat), foe = name(s, other(l.seat));
    if (l.accused && l.lied) return { tone: l.seat === 0 && s.vs === 'cpu' ? 'bad' : 'good', title: `🕵️ Caught! ${does(name(s, l.gain.seat), 'score', 'scores')} ${l.gain.pts}`, body: `${me} said ${l.claim} but rolled ${l.secret}` };
    if (l.accused) return { tone: 'good', title: `${foe} accused wrongly!`, body: `${me} really rolled ${l.claim}: +${l.gain.pts} and another turn` };
    return { tone: 'good', title: `${does(me, 'score', 'scores')} ${l.gain.pts}`, body: !l.lied ? 'Nobody accused — and it was true' : l.revealed ? `It was a lie! Revealed (rolled ${l.secret}) for the bonus point` : 'Nobody accused' };
  }
  const due = (t, s) => t.v.hold || (s.kind === 'lie' && s.phase === 'result' && !t.rolling ? lieTold(s) : null);          // (a lie's result waits for the tap, after a reload too)
  const banner = (t, s, h) => t.box([t.text(h.title, 'n'), h.body ? t.text(h.body, 'small') : null, t.text('Tap to continue', 'small faint')], Object.assign({ look: cls('result', h.tone), key: 'result' }, s.kind === 'lie' && s.phase === 'result' ? Object.assign({ also: () => { t.v.hold = null; } }, act({ t: 'continue' })) : { set: { hold: null } }));
  // against the computer: how far the campaign is, under the result of a game you won
  const progress = (t, s) => { if (!E.beatComputer(s)) return null; const L = t.levels(), n = L.filter(l => l.state === 'beaten').length; return n ? t.text(n === L.length ? 'You have beaten all five wizards!' : `You have beaten ${n} of the ${L.length} wizards.`, 'small beaten') : null; };
  // the buttons at the end: in the campaign, the next wizard, or this one again
  const onward = (t, s, buttons) => (D.campaign[s.camp] ? t.onward(D.campaign, s.camp, { won: E.beatComputer(s), go: against, look: 'btn', gold: 'gold' }).buttons : buttons).concat(btn(t, 'Other games', { do: 'home' }));
  function over(t, s) {
    if (s.kind === 'survivor') return journeyOver(t, s);
    const w = s.winner, match = s.phase === 'matchover', you = s.vs === 'cpu' ? (w === 0 ? 'You win' : name(s, w) + ' wins') : name(s, w) + ' wins', wins = s.wins;
    const again = match || s.kind === 'lie' || s.kind === 'tp' ? btn(t, 'Play again', { do: 'again' }, 'gold') : btn(t, `Next game (${does(name(s, other(w)), 'have', 'has')} the ${s.kind === 'darts' ? 'advantage' : 'first move'})`, act({ t: 'nextgame' }), 'gold');
    const party = !lost(s), big = match || !(s.opts.match > 1), score = s.kind === 'darts' || s.kind === 'lie' ? s.score : null, side = i => t.box([t.face(i), t.text(name(s, i), 'small'), score ? t.text(String(score[i]), 'n') : null, s.opts.match > 1 ? t.text('⭐'.repeat(wins[i]) || '–', 'stars') : null], cls('side2', i === w ? 'best' : ''));
    return t.box([party ? t.box(null, 'rays') : null, t.box([t.art(party ? 'cup' : 'hat', [], cls('prize', party ? '' : 'calm')),
      t.box(you.split(' ').map((word, n) => t.box([...word].map((ch, i) => t.token(ch, { look: 'ch', style: { '--i': n * 6 + i } })), 'word')), 'champion'), t.text(match ? 'the match!' : 'the game!', 'won'),
      score || s.opts.match > 1 || t.opponent(1) ? t.row([side(0), side(1)], 'final') : null, progress(t, s), t.box(onward(t, s, [again]), 'ends')], 'finale')], { look: cls('cover', party ? 'party' : '', big ? 'big' : ''), key: 'over' });
  }
  const lost = s => (s.kind === 'survivor' ? !s.players.some((p, i) => (i === 0 || s.vs === 'pass') && E.svReward(p) >= 0) : s.vs === 'cpu' && s.winner !== 0);          // (nothing to celebrate)
  const PARTY = ['#ffe07a', '#ff7a9a', '#6df0d8', '#a08bff', '#ffffff', '#ff9a4a'];

  function screen(t) {
    const s = t.view.g, h = holder(t, s), hold = due(t, s), on = shown(t, s);
    if (h !== null && t.v.viewer !== h) return t.box([t.title(`Pass to ${name(s, h)}`), t.text(s.kind === 'ship' && s.phase === 'setup' ? 'Hide your numbers where the other wizard cannot see.' : 'Make sure nobody else is looking at the screen.', 'p'), btn(t, "I'm ready", { set: { viewer: h } }, 'gold')], 'handoff');
    const inside = s.kind === 'ship' && s.phase === 'setup' ? hiding(t, s) : [top(t, `${G[s.kind].icon} ${G[s.kind].title}`, s.vs === 'cpu' ? `${TL.rivals.and(E.wizards(s.kind))} · ${TL.rivals.name(E.Rivals.level(s.level, s))}` : ''), { darts, tp: targets, lie, ship, survivor }[s.kind](t, on)];
    return [t.screen(inside, { look: 'game', whole: .4, key: ['step', ['darts', 'tp', 'survivor'].includes(s.kind) ? on.turn : s.phase + s.turn].join('-') }), !hold && ended(s) && !t.rolling ? over(t, s) : null];
  }

  // ---------------- the pop-ups ----------------
  const close = (t, text) => btn(t, text, { close: true }, 'gold');
  const sheets = {
    helps: t => ({ title: 'How to play', kids: t.menu(Object.keys(G).map(k => btn(t, G[k].icon + ' ' + G[k].title, { open: 'help', arg: k })).concat(close(t, 'Close')), 'btn', true) }),
    help: (t, k) => ({ kids: [howTo(t, k), close(t, 'Got it')] }),
    tip: (t, q) => ({ title: '💡 Tip', stay: true, kids: [t.text(q.text, 'p'), close(t, 'OK')] }),
  };
  const menu = t => t.menu([btn(t, 'Settings', { do: 'settings' }), 'engine', btn(t, '🎲 Other games', { do: 'home' }), close(t, 'Keep playing')], 'btn', true);

  const rolls = { darts: ['throw'], tp: ['roll', 'reroll'], lie: ['roll'], ship: ['radar'], survivor: ['roll'] }, CLEAR = () => ({ hold: null, beat: null, pick: null, nums: [], keep: [] });
  const tell = (t, h) => t.sound(h.tone === 'good' ? 'good' : h.tone === 'bad' ? 'miss' : 'pencil');
  return {
    css: typeof MiniRollWritesTheme === 'string' ? MiniRollWritesTheme : '', art: { hat, cup: prize, wizard }, rivals: { art: (t, who) => t.art('wizard', [who.name, who.mood]), moods: true, clear: ['pad', 'result', 'champion', 'side2', 't-die'], wait: t => !!(t.v.hold || t.v.beat) }, front, screen, sheets, menu,
    vars: () => Object.assign({ kind: null, page: 'home', viewer: null }, CLEAR()), fresh: t => Object.assign(t.v, CLEAR()), errors: () => '',
    tip: t => ({ key: t.view.g.kind, text: D.tips[t.view.g.kind] }),
    roll: { ms: 1350, sound: 'roll', throws: (t, m, was) => ({ from: was.g.vs === 'cpu' && was.g.turn > 0 ? 'top' : undefined, keys: was.g.kind === 'survivor' ? E.svLive(was.g).map(i => 'die-' + i) : m.args.a.t === 'reroll' ? [0, 1].filter(i => !(m.args.a.keep || []).includes(i)).map(i => 'die-' + i) : undefined }), when: (m, was) => (rolls[was.g.kind] || []).includes(m.args.a.t) },
    after(t, m, was) { const a = m.args.a; t.v.keep = []; t.v.pick = null; if (a.t === 'setup') t.v.nums = []; if (a.t === 'nextgame') t.v.viewer = null; else if (!(rolls[t.view.g.kind] || []).includes(a.t)) t.sound('pencil', { far: t.view.g.vs === 'cpu' && was.g.turn > 0 }); },
    landed(t, m, was) { const s = t.view.g, h = told(s, was.g, m.args.a); if (!h) return; t.v.hold = h; if (rolls[s.kind].includes(m.args.a.t) && s.last && s.kind !== 'lie') t.v.beat = was.g; else tell(t, h); },
    // the computer wizard's next move
    cue(t) { const s = t.view.g, p = E.pending(s), big = s.phase === 'matchover' || !(s.opts.match > 1);
      if (t.v.beat) return { key: 'beat', ms: D.ai.look, run: t => { t.v.beat = null; if (t.v.hold) tell(t, t.v.hold); } };
      if (ended(s) && !t.v.hold) return Object.assign({ key: 'won ' + s.gameNo + s.phase }, lost(s) ? { sound: 'lose' } : { sound: big ? 'fanfare' : 'win', fx: [{ kind: 'confetti', high: true, n: big ? 120 : 50, ms: big ? 5000 : 3000, colours: PARTY }, { kind: 'fireworks', high: true, n: big ? 14 : 5, ms: big ? 7000 : 2500, colours: PARTY }] });
      return s.vs !== 'cpu' || !t.drives || t.v.hold || !p || p.seat < 1 || ended(s) || s.phase === 'result' ? null : { key: JSON.stringify(s), ms: s.kind === 'survivor' && s.dice ? D.ai.look : D.ai.delay, move() { const a = Bots.step(s); return a && move(a); } }; },
    who: { bot: true, here: true, online: true },
    versus: { start(t) { return { players: people(t.v.kind), options: { kind: t.v.kind, o: { vs: 'pass', rounds: cfg.rounds, goal: cfg.goal, match: cfg.match } } }; } },
    // once: the computer's level, Teach me and the tips already seen in the original game come along
    carry: ['level', 'teach', 'tips'].map(k => ['look-' + k, 'tabletop-library-mini-roll-writes-' + k]),
    tips: false, sounds: false, endSounds: false, settings: ['sound', 'tips', 'again'],
    resets: [{ id: 'campaign', note: 'The wizards you beat' }, { id: 'game' }, { id: 'tips', keys: ['look-tips'] }, { id: 'choices', note: 'The computer’s level, and Teach me as I play', keys: ['look-level', 'look-teach'] }],
  };
})();

;
/* ==== games/mini-roll-writes/achievements.js ==== */
// This game's achievements (engine/achievements.js, spec/achievements.md). Gold is the campaign: each wizard is a game of its own, so none counts for another. Platinum is the best player beaten in each of the
// five games, and a special way to win three of them (why these: NOTES.md). A single game is enough everywhere, also inside a match. ('hard-…': what the top level was called once; an id never changes)
(() => {
  const A = TL.achievements, N = TL.rivals, over = g => g.vs === 'cpu' && (g.phase === 'gameover' || g.phase === 'matchover'), on = (g, level) => N.rank(Engine.Rivals.level(g.level)) >= N.rank(level);
  const won = (g, kind, level) => g.kind === kind && over(g) && on(g, level) && g.winner === 0;
  const best = (kind, title, name) => ({ id: 'hard-' + kind, tier: 'platinum', title, text: `Win a game of ${name} against the computer on ${N.name('master')}.`, end: true, when: s => won(s.g, kind, 'master') });
  A.define('mini-roll-writes', A.ladder([['tp', 'Tumble'], ['darts', 'Zing'], ['lie', 'Madame Maybe'], ['survivor', 'the ember twins'], ['ship', 'Professor Ping']], { own: true }).concat([
    best('darts', 'Sharpest dart', 'Wizard Darts'), best('ship', 'Radar master', 'Wizard Battleship'), best('lie', 'Poker face', 'Where’s the Lie?'), best('tp', 'Bullseye', 'Target Practice'),
    // (the Survivor Dice Game names no winner: you beat the others with a better advantage than each of them)
    { id: 'hard-survivor', tier: 'platinum', title: 'Outlast them', text: `Earn a better advantage than both computers on ${N.name('master')} in the Survivor Dice Game.`, end: true,
      when: s => s.g.kind === 'survivor' && over(s.g) && on(s.g, 'master') && s.g.players.slice(1).every(p => Engine.svReward(p) < Engine.svReward(s.g.players[0])) },
    { id: 'truth', tier: 'platinum', title: 'Nothing but the truth', text: `Win a game of Where’s the Lie? against the computer on ${N.name('master')} without telling a single lie.`, end: true,
      when: s => won(s.g, 'lie', 'master') && s.g.hist.every(h => h.by === 0 || !h.lied) },          // (by: whoever could call it a lie, so the other wizard's claims)
    { id: 'high-darts', tier: 'platinum', title: 'Head in the clouds', text: `Win a game of Wizard Darts against the computer on ${N.orHarder('skilled')}, aiming at 9 or 10 with every throw.`, end: true,
      when: (s, x) => won(s.g, 'darts', 'skilled') && !x.memo.late && x.memo.low >= 9 },
    { id: 'quiet-radar', tier: 'platinum', title: 'One ping only', text: `Win a game of Wizard Battleship against the computer on ${N.orHarder('skilled')} with no more than 3 radar rolls.`, end: true,
      when: s => won(s.g, 'ship', 'skilled') && s.g.log.filter(l => l.k === 'radar' && l.seat === 0).length <= 3 },
    { id: 'eleven-flames', tier: 'extra', title: 'Until Final 5', text: 'Earn the longest idol in the Survivor Dice Game: stop with 11 flames or more.', when: s => s.g.kind === 'survivor' && s.g.vs === 'cpu' && (s.g.turn > 0 || s.g.phase === 'gameover') && !s.g.players[0].out && s.g.players[0].flames >= 11 },
  ]), {
    // Wizard Darts: the lowest number you have aimed at in this game of the match
    watch: (memo, s, was) => {
      if (s.g.kind !== 'darts') return; if (s.g.gameNo !== was.g.gameNo) { delete memo.late; delete memo.low; }
      const l = s.g.last; if (was.g.phase === 'throw' && was.g.turn === 0 && l) memo.low = Math.min(memo.low || 10, l.n);
    },
  });
})();

;
/* ==== games/mini-roll-writes/game.js ==== */
/* =====================================================================
   Mini Roll & Writes on the engine (TL.defineGame). The five games' rules and the computer wizard are the original game's own
   scripts, unchanged (rules.js is its Engine, bots.js its Bots), so every game comes out exactly as it did; the table is
   the engine's, laid out in table.js.
   The state is { g }: the original game's own state as it always was. Every action at this screen is one move, made by the
   screen's seat, as the original made them: yours, the other wizard's in Pass & Play, and the computer's (its screen plays it, at
   the original's pace, after each Tap to continue). The original rules say whose turn it is and refuse anything else.
   Pass & Play is a seat for each player (two; three in the Survivor Dice Game), so it can also be played online, each wizard on their own device: then each one acts only
   for themselves, and each device is sent only what that wizard may see (the original rules' own viewFor: the other wizard's
   hidden numbers and an unrevealed die are left out).
   ===================================================================== */
const MiniRollWritesGame = (() => {
  const E = Engine, D = GAME_DATA, G = D.games, rank = level => TL.rivals.LEVELS.findIndex(l => l.id === E.Rivals.level(level));
  // what could be done now (for the tests and the random player): the original screen's buttons for the wizard whose turn it is
  function candidates(s) {
    const g = s.g, c = G[g.kind], out = [], A = a => out.push({ move: 'act', args: { a } }), p = E.pending(g);
    if (g.phase === 'gameover') { A({ t: 'nextgame' }); return out; }
    if (!p) return out;
    if (g.kind === 'darts') { for (let n = 1; n <= 10; n++) A({ t: 'declare', n }); A({ t: 'throw' }); }
    if (g.kind === 'tp') { A({ t: 'roll' }); A({ t: 'take' }); A({ t: 'reroll', keep: [] }); for (let i = 0; i < 3; i++) A({ t: 'reroll', keep: [i] }); }
    if (g.kind === 'lie') { A({ t: 'roll' }); A({ t: 'continue' }); for (let n = 1; n <= 10; n++) A({ t: 'claim', n }); for (const yes of [true, false]) { A({ t: 'accuse', yes }); A({ t: 'brag', yes }); } }
    if (g.kind === 'survivor') { A({ t: 'roll' }); A({ t: 'stop' }); }
    if (g.kind === 'ship') {
      if (g.phase === 'setup') { const a = 1 + ((g.rng >>> 0) % c.range), b = 1 + (((g.rng >>> 0) + 3) % c.range); A({ t: 'setup', seat: p.seat, nums: [a, b === a ? 1 + (a % c.range) : b] }); }
      A({ t: 'radar' }); for (let n = 1; n <= c.range; n++) A({ t: 'attack', n });
      for (let pick = 0; pick < 6; pick++) for (const wide of [false, true]) A({ t: 'radarpick', pick, wide });
    }
    return out;
  }
  return TL.defineGame({
    id: 'mini-roll-writes', version: 1,
    title: D.title, tagline: 'Five tiny dice games', credits: 'A game by Patrick Blim-Hockberger',
    seats: { min: 1, max: 3 },          // (against the computer: you; Pass & Play: the two wizards, or the three contestants)
    hidden: false,          // (at one shared screen the original screens hand the device over themselves, with the original's own Pass to …)
    components: MiniRollWritesPieces.components, faces: MiniRollWritesPieces.faces, layout: MiniRollWritesPieces.layout,
    theme: 'night',
    // the engine's table, in this game's own layout; and the game's own sounds
    table: MiniRollWritesTable, ...Engine.Rivals.game,
    soundBook: ({ noise, at }) => ({
        pencil: { level: 1.08, v: [noise(.05, .5, { bp: [3000, 4600], q: 1, a: .012 })].concat(at(.07, [noise(.075, .6, { bp: [4400, 2700], q: 1, a: .015 })])), cents: 200, db: 2 },
    }),
    help: Object.keys(G).map(k => G[k].title + ': ' + D.help[k].join(' ')).join('\n\n'),
    // options: { kind: darts | ship | lie | tp | survivor, o: { vs: cpu | pass, level, rounds, goal, match } }, as the setup screen chose
    // or the campaign's wizard, by the level's id: one game against them
    setup: o => {
      const opt = o.options || {}, L = D.campaign.find(l => l.id === o.level), kind = L ? L.id : G[opt.kind] ? opt.kind : 'darts', g = E.newGame(kind, Object.assign({}, L ? { vs: 'cpu', level: L.level, match: 1 } : opt.o || {}, { seed: o.seed | 0 }));
      delete g.opts.seed; const s = { g }; if (L) g.camp = s.camp = D.campaign.indexOf(L);
      if (g.vs === 'cpu' && (o.players || []).some(p => p.kind === 'bot')) s.foes = true;          // (the computer wizards have seats: who they are, and your record against them. Their moves are still made by the table, one at a time)
      if (g.vs === 'pass' && (o.players || []).length === E.seats(kind)) s.two = true;          // (a seat for each player)
      return s;
    },
    // the campaign: a wizard for each game, each one opening the next (Patrick, January 1, 2027). A win in a game of your own counts too, against that wizard at their level or a harder one
    campaign: Object.assign(TL.campaign.ladder(D.campaign).campaign, {
      before: () => (TL.achievements ? TL.achievements.list('mini-roll-writes').filter(a => a.got && a.id.startsWith('hard-')).map(a => a.id.slice(5)) : []),          // (whoever has beaten the best one has beaten the computer)
      during: s => (E.beatComputer(s.g) && rank(s.g.level) >= rank(D.campaign.find(l => l.id === s.g.kind).level) ? { beat: s.g.kind } : null) }),
    active: s => { if (!s.two) return [0]; const p = E.pending(s.g); return [p ? p.seat : 0]; },
    isOver: s => !!s.foes && E.finished(s.g),          // (the original's own end panels are drawn by the table. Two people, and games from before the wizards had seats, just go on)
    result: s => (s.foes && E.finished(s.g) ? { winners: E.winners(s.g) } : null),
    moves: { act: { anytime: true, run: (s, m, c) => {
      const a = m.a || {}, p = E.pending(s.g);
      if (s.two && c && c.seat >= 0 && p && a.t !== 'nextgame' && c.seat !== p.seat) return 'not your turn';          // (each wizard for themselves)
      const r = E.apply(s.g, a); if (!r.ok) return r.error;
    } } },
    // online, a friend may take the computer wizard's seat, and give it back (not in the Survivor Dice Game, where another computer would be left)
    handOver(s, seat, person) { if (s.g.kind === 'survivor') return 'The three contestants stay as they are'; s.g.vs = person ? 'pass' : 'cpu'; if (person) { s.two = true; delete s.foes; } else { delete s.two; s.foes = true; } },
    candidates: s => candidates(s),
    viewFor: (s, seat) => Object.assign(s.camp === undefined ? {} : { camp: s.camp }, { g: s.two && seat >= 0 ? Object.assign(E.viewFor(s.g, seat), { rng: 0 }) : s.g }),
    describe: m => (m.args && m.args.a && m.args.a.t) || m.move,
    // what Undo may not take back: the computer wizard's move, and a roll (each moves the game's one random number)
    undoStops: (a, b) => { const p = a.g.vs === 'cpu' && Engine.pending(a.g); return p && p.seat > 0 ? 'played' : a.g.rng !== b.g.rng; },
  });
})();

;
