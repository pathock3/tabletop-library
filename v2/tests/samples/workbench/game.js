/* =====================================================================
   THE ENGINE WORKBENCH: one table with every kind of thing the engine draws and every way to touch it, so each part
   can be tried on the iPad. It is not a game anyone designed: nothing to win, just pieces to handle.
     cards: a standard deck (draw by tapping it; drag cards to the table and back; tap a card on the table to flip it)
     dice: three dice in a tray (Roll; tap a die to keep it, so the next roll leaves it alone)
     tokens: coins (tap your coins to take one), spent on market cards (drag one to the table: 2 coins)
     a hex board: drag the pawn up to two steps
     a track: tap the space next to the marker to move it
     a bag: tap it to pull out a gem; drag a gem back into the bag
     places: tap a place to send your worker there (the Camp holds one)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL, P = TL.parts;
  const D52 = TL.deck52.make({ look: 'classic' });
  const parts = P.combine(
    { components: D52.components, faces: D52.faces },
    P.make('token', { id: 'pawn', name: 'Pawn', look: 'disc', icon: 'crown', fill: '#e8344e', size: [22, 22] }),
    P.make('token', { id: 'gem', name: 'Gem', look: 'chip', count: 2, variants: [{ id: 'gem-blue', name: 'Blue gem', fill: '#2b86d1', icon: 'gem' }, { id: 'gem-green', name: 'Green gem', fill: '#3fae49', icon: 'gem' }, { id: 'gem-gold', name: 'Gold gem', fill: '#e0a92a', icon: 'gem' }] }),
    P.make('card', { id: 'quest', deck: 'market', back: 'market-back', look: 'rules', fill: '#f7ecd2', band: '#6b4bd8', accent: '#ffd23f', count: 2, cost: 2,
      // the market cards come from a spreadsheet (market.csv, pasted into the page as it builds; v2/tools/sheet-pull.js
      // brings it in from Google Sheets once the folder has a sheets.json)
      variants: TL.csv.table(TL.csv.sheet('market', 'v2/tests/samples/workbench/market.csv'), { name: 'market.csv', columns: { attack: 'int', defend: 'int' }, optional: { attack: 0, defend: 0 }, required: ['id', 'name', 'text'], unique: 'id' }).map(r => Object.assign({ id: r.id, name: r.name, title: r.name, subtitle: r.subtitle, art: r.art, text: r.text }, r.attack ? { stats: { bl: r.attack, br: r.defend } } : {})) }),
    P.back('market-back', { look: 'striped', title: 'Market', fill: '#3b2a5c', accent: '#ffd23f' }),
  );
  const components = parts.components.concat([{ id: 'd6', kind: 'die', sides: 6, count: 3, name: 'Die' }]);
  for (const c of components) if (c.deck === 'market') c.cost = 2;

  const layout = {
    table: [900, 700],
    zones: {
      deck: { kind: 'pile', at: [-300, -150], label: 'Deck' },
      market: { kind: 'row', at: [0, -250], face: 'up', label: 'Market (2 coins)' },
      'market-deck': { kind: 'pile', at: [300, -250], hidden: true },
      table: { kind: 'area', at: [0, 0], face: 'up', label: 'Table', empty: 'drag cards here' },
      tray: { kind: 'tray', at: [-300, 150], label: 'Dice' },
      bag: { kind: 'bag', at: [300, 150], label: 'Bag' },
      board: { kind: 'grid', at: [0, 200], label: 'Board (pinch to zoom)', grid: { type: 'hex', radius: 2 }, fog: true, zoom: true },
      score: { kind: 'track', at: [0, 300], label: 'Track', track: 'score' },
      spots: { kind: 'area', at: [0, 360], label: 'Places', places: true },
      pad: { kind: 'area', owner: 'seat', at: [0, 60], region: 'me', label: 'Score sheet', sheet: 'pad' },
      hand: { kind: 'hand', owner: 'seat', at: [0, -40] },
    },
    setup: [{ deck: 'standard', zone: 'deck' }, { deck: 'market', zone: 'market-deck' }, { component: 'd6', zone: 'tray' },
      { component: 'gem-blue', zone: 'bag' }, { component: 'gem-green', zone: 'bag' }, { component: 'gem-gold', zone: 'bag' }, { component: 'pawn', zone: 'board' }],
  };
  const grid = TL.grid.fromBoard(layout.zones.board.grid);
  const isStd = p => /^(clubs|diamonds|hearts|spades)-|^joker/.test(p);

  // the pawn uncovers the cells around it (the board starts under fog)
  const see = (s, cell) => TL.zones.reveal(s, 'board', [cell, ...grid.neighbours(cell)]);
  const Game = TL.defineGame({
    id: 'engine-workbench', title: 'Engine workbench', tagline: 'Every part of the new engine on one table', version: 1,
    seats: { min: 1, max: 1 }, components, faces: parts.faces, layout, theme: 'felt', hidden: false,
    tokens: { coin: { label: 'Coins', colour: '#f5c542' } },
    help: 'This table holds one of everything the engine can do, so you can try each part.\n\nCards: tap the deck to draw. Drag a card along your hand to put your hand in your own order. Put cards back lets you pick several and returns them under the deck. Look at the top 3 shows them numbered, with the highest named. Press and hold a pile to look through it. Drag a card from your hand to the table (or tap it, then tap the table). Tap a card on the table to flip it. Drag it back to your hand. Press and hold any card to see it big.\n\nDice: press Roll. Tap a die to keep it: the next roll leaves it alone.\n\nCoins: tap your coins to take one. Drag a market card to the table for 2 coins.\n\nCards on the table have a turn button that turns them a quarter turn.\n\nBoard: drag the pawn up to two spaces; it uncovers the spaces around it. Pinch the board, or use + and −, to zoom in, and drag its empty space to look around.\n\nTrack: tap a space next to the marker.\n\nBag: tap it to pull out a gem. Drag a gem back into the bag.\n\nScore sheet: after a roll, tap the box of the dice total (left to right), tap a number box to write any total, or take a miss.\n\nPlaces: tap a place to send your worker there.\n\nUndo is at the top left. Finish ends the session.',
    tutorial: { seed: 11, steps: [
      { say: 'This table has one of each thing the engine can do. Here is a short tour.' },
      { say: 'Tap the deck to draw a card into your hand.', move: 'draw' },
      { say: 'Drag that card from your hand onto the table.', move: 'play' },
      { say: 'Press Roll to roll the dice.', move: 'roll' },
      { say: 'Tap a die to keep it, so the next roll leaves it alone.', move: 'keep' },
    ], done: 'That\u2019s the tour. Everything else on the table works the same way: what you can touch is lit.' },
    tips: { start: 'Try everything: tap the deck, drag a card, roll the dice, move the pawn. Undo is at the top left.' },
    // setup choices, a level ladder with records and many saved games: only here to try the start screen's parts
    options: [{ id: 'coins', label: 'Starting coins', choices: [[2, '2 coins'], [5, '5 coins']], default: 2 }],
    campaign: { title: 'Table', levels: [
      { id: 't1', name: 'First table', blurb: 'Finish once to open the second table.', story: { after: 'A level can end with a page of story once it is beaten.' } },
      { id: 't2', name: 'Second table', blurb: 'Your best score here is kept as a record.', story: { before: ['A level can open with a page of story.', 'And another, before play starts.'] } },
      { id: 't3', name: 'Third table', blurb: 'The last one.' }] },
    saves: 'many', saveInfo: s => ({ note: 'Score ' + TL.track.get(s, 'score', 0) }),
    campaignResult: s => ({ beat: s.level, records: s.level ? { ['level:' + s.level]: TL.tokens.count(s, 0, 'coin') + TL.track.get(s, 'score', 0) + TL.zones.count(s, 'table') } : {} }),
    sounds: { draw: 'draw', flip: 'flip', roll: 'roll', coin: 'coin', buy: 'coin', keep: 'tap', pull: 'draw', gather: 'shuffle' },
    setup(o) {
      const s = { rng: o.seed, over: false, level: o.level || null };
      const r = TL.random(s);
      TL.zones.setup(s, Game, 1, r);
      TL.zones.place(s, 'pawn#1', 'board', '0,0'); see(s, '0,0');
      TL.market.create(s, 'market', { deck: 'market-deck', size: 3 });
      TL.dice.fromComponents(s, Game, 'tray');
      TL.tokens.gain(s, 0, 'coin', (o.options && o.options.coins) || 2);
      TL.track.create(s, 'score', { min: 0, max: 10, start: 0 }); TL.track.set(s, 'score', 0, 0);
      TL.sheet.create(s, 'pad', { sections: [
        { id: 'sum', label: 'Dice total', boxes: ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18'], order: 'ltr' },
        { id: 'best', label: 'Write a total', boxes: 3, kind: 'number', min: 3, max: 18 },
        { id: 'miss', label: 'Misses', boxes: 4, order: 'next' }] }, 1);
      TL.places.create(s, { camp: { limit: 1 }, forest: { limit: 2 }, river: {} });
      TL.turns.start(s, 1);
      return s;
    },
    moves: {
      draw(s) { if (!TL.cards.draw(s, 'deck', 'hand@0', 1).length) return 'the deck is empty'; },
      play(s, { card }) { TL.cards.mustHold(s, 'hand@0', card); TL.zones.move(s, card, 'table'); },
      take(s, { card }) { TL.cards.mustHold(s, 'table', card); TL.zones.move(s, card, 'hand@0'); },
      flip(s, { card }) { TL.cards.mustHold(s, 'table', card); TL.zones.flip(s, card); },
      roll(s, a, ctx) { if (!TL.dice.free(s, 'tray').length) return 'every die is kept'; TL.dice.roll(s, TL.dice.free(s, 'tray'), ctx.random); },
      keep(s, { die }) { TL.dice.keep(s, die, !TL.dice.get(s, die).kept); },
      coin(s) { TL.tokens.gain(s, 0, 'coin', 1, { max: 9 }); },
      buy(s, { card }) { TL.market.buy(s, card, 'table', { pay: () => TL.tokens.pay(s, 0, 'coin', TL.market.price(s, Game, card)) }); },
      pawn(s, { cell }) { const from = TL.zones.cellOf(s, 'pawn#1'); if (grid.distance(from, cell) > 2) return 'up to two steps'; TL.zones.place(s, 'pawn#1', 'board', cell); see(s, cell); },
      turnCard(s, { card }) { TL.cards.mustHold(s, 'table', card); TL.tiles.turn(s, card, 1, 4); },
      score(s, { v }) { if (Math.abs(v - TL.track.get(s, 'score', 0)) !== 1) return 'one space at a time'; TL.track.set(s, 'score', 0, v); },
      pull(s, a, ctx) { if (!TL.zones.pull(s, 'bag', 'table', ctx.random)) return 'the bag is empty'; },
      bag(s, { gem }) { TL.cards.mustHold(s, 'table', gem); TL.zones.move(s, gem, 'bag'); },
      tally(s) { const coins = TL.tokens.count(s, 0, 'coin'), track = TL.track.get(s, 'score', 0), table = TL.zones.count(s, 'table'); TL.scoring.summary(s, { title: 'Score so far', rows: [{ seat: 0, lines: [['Coins', coins], ['Track', track], ['Cards on the table', table]] }], note: 'Points are only for trying the scoreboard.' }); TL.scoring.record(s, 'Tally ' + ((s.scoreHistory || []).length + 1), { 0: coins + track + table }); },
      cross(s, { sec, i, v }) { TL.sheet.mark(s, 'pad', 0, sec, i, v); },
      peek3(s) { const top = TL.zones.top(s, 'deck', 3); if (!top.length) return 'the deck is empty'; const hi = top.reduce((a, b) => (TL.deck52.rank(b) > TL.deck52.rank(a) ? b : a)); TL.cards.show(s, { title: 'The top ' + top.length + ' cards of the deck', pieces: top, result: 'Highest: ' + TL.deck52.name(hi) }); },
      putBack(s, { cards }) { if (!Array.isArray(cards) || !cards.length) return 'choose at least one card'; for (const c of cards) { TL.cards.mustHold(s, 'hand@0', c); TL.zones.move(s, c, 'deck', { at: 'bottom' }); } },
      gather(s, a, ctx) { for (const z of ['hand@0', 'table']) for (const p of TL.zones.items(s, z).slice()) if (isStd(p)) TL.zones.move(s, p, 'deck'); TL.zones.shuffle(s, 'deck', ctx.random); },
      work(s, { place }) { for (const k of TL.places.of(s, 0)) TL.places.take(s, k, 0); TL.places.put(s, place, 0); },
      finish(s) { s.over = true; },
    },
    legalMoves(s) {
      if (s.over) return [];
      const out = [];
      if (TL.zones.count(s, 'deck')) out.push({ move: 'draw', ui: { tap: 'deck' } });
      for (const card of TL.zones.items(s, 'hand@0')) out.push({ move: 'play', args: { card }, ui: { drag: card, to: 'table' } });
      for (const p of TL.zones.items(s, 'table')) {
        if (p.startsWith('gem')) out.push({ move: 'bag', args: { gem: p }, ui: { drag: p, to: 'bag' } });
        else { out.push({ move: 'take', args: { card: p }, ui: { drag: p, to: 'hand@0' } }); if (isStd(p)) out.push({ move: 'flip', args: { card: p }, ui: { tap: p } }); }
      }
      out.push({ move: 'tally', ui: { button: 'Score it' } });
      // the score sheet: cross the box of the dice total (left to right), write any total in a number box, or take a miss
      const total = TL.dice.sum(TL.dice.values(s, TL.zones.items(s, 'tray'))), sumAt = TL.sheet.open(s, 'pad', 0, 'sum').find(i => Number(s.sheets.pad.sections[0].boxes[i]) === total);
      if (sumAt !== undefined) out.push({ move: 'cross', args: { sec: 'sum', i: sumAt }, ui: { tap: TL.sheet.target('pad', 0, 'sum', sumAt) } });
      for (const i of TL.sheet.open(s, 'pad', 0, 'best')) out.push({ move: 'cross', args: { sec: 'best', i, v: 3 }, ui: { tap: TL.sheet.target('pad', 0, 'best', i), prompt: { title: 'Write a total from 3 to 18', kind: 'number', min: 3, max: 18 }, arg: 'v' } });
      for (const i of TL.sheet.open(s, 'pad', 0, 'miss')) out.push({ move: 'cross', args: { sec: 'miss', i }, ui: { tap: TL.sheet.target('pad', 0, 'miss', i) } });
      if (TL.zones.count(s, 'deck')) out.push({ move: 'peek3', ui: { button: 'Look at the top 3' } });
      if (TL.zones.count(s, 'hand@0') > 1) out.push({ move: 'putBack', ui: { select: TL.zones.items(s, 'hand@0').slice(), min: 1, button: 'Put cards back', arg: 'cards' } });
      if (TL.dice.free(s, 'tray').length) out.push({ move: 'roll', ui: { button: 'Roll', zone: 'tray' } });
      for (const d of TL.zones.items(s, 'tray')) out.push({ move: 'keep', args: { die: d }, ui: { tap: d } });
      if (TL.tokens.count(s, 0, 'coin') < 9) out.push({ move: 'coin', ui: { tap: 'token:0:coin' } });
      if (TL.tokens.count(s, 0, 'coin') >= 2) for (const c of TL.zones.items(s, 'market')) out.push({ move: 'buy', args: { card: c }, ui: { drag: c, to: 'table' } });
      for (const c of TL.zones.items(s, 'table')) out.push({ move: 'turnCard', args: { card: c }, ui: { turn: c } });
      const from = TL.zones.cellOf(s, 'pawn#1');
      for (const cell of grid.cells()) if (cell !== from && grid.distance(from, cell) <= 2) out.push({ move: 'pawn', args: { cell }, ui: { drag: 'pawn#1', to: 'board', cell } });
      const v = TL.track.get(s, 'score', 0);
      for (const n of [v - 1, v + 1]) if (n >= 0 && n <= 10) out.push({ move: 'score', args: { v: n }, ui: { tap: 'space:score:' + n } });
      if (TL.zones.count(s, 'bag')) out.push({ move: 'pull', ui: { tap: 'bag' } });
      for (const k of TL.places.free(s)) if (!TL.places.of(s, 0).includes(k)) out.push({ move: 'work', args: { place: k }, ui: { tap: 'place:' + k } });
      if (TL.zones.items(s, 'hand@0').concat(TL.zones.items(s, 'table')).some(isStd)) out.push({ move: 'gather', ui: { button: 'Gather the cards', confirm: true, label: 'gather the cards into the deck' } });
      out.push({ move: 'finish', ui: { button: 'Finish', confirm: true, last: true, label: 'finish' } });
      return out;
    },
    active: s => (s.over ? [] : [0]),
    result: () => ({ text: 'Thanks for trying the engine.' }),
    resultText: () => ({ title: 'Workbench closed', lines: ['Play again to start over.'] }),
    banner: v => (v.over ? '' : 'Track: ' + ((v.tracks && v.tracks.score && v.tracks.score.at[0]) || 0) + ' · try everything'),
  });
  root.WorkbenchGame = Game;
  if (typeof module !== 'undefined' && module.exports) module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);
