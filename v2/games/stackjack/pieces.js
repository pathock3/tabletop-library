/* =====================================================================
   Stackjack: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own data: each
   player's eight number cards (one each of 1 to 8), the wild cards (as many copies as the rules deal), a score chip for each player
   and the score track, from the engine's parts (TL.parts, SPEC 3.9). Nothing here changes play.
   pieces.csv is the card list in the required columns (id, deck, count, name, back) plus the category and value.
   ===================================================================== */
const StackjackPieces = (() => {
  const D = GAME_DATA, R = D.rules, P = TL.parts, SEATS = R.maxPlayers;
  const COLOURS = ['#e8c14a', '#58b6f0', '#e8744c', '#7ad08a', '#b48cf0', '#f08ab4'];          // the screen's seat colours
  const valText = v => (v.kind === 'fixed' ? String(v.v) : v.kind === 'flex' ? v.opts.join(' or ') : v.kind || '');
  const cards = P.combine(
    P.make('card', { id: 'number', name: 'Number card', deck: 'numbers', back: 'back-numbers', look: 'plain', count: SEATS * (R.NUMBER_COPIES || 1), variants: D.numbers.map(c => ({ id: 'number-' + c.id, name: c.name, subtitle: c.cat, fill: '#fbf6e8', band: '#1b4a35', byCopy: k => ({ band: COLOURS[(k - 1) % COLOURS.length] }) })) }),
    P.make('card', { id: 'wild', name: 'Wild card', deck: 'wilds', back: 'back-wilds', look: 'rules', count: R.WILDCARD_COPIES, variants: D.wild.map(c => ({ id: 'wild-' + c.id, name: c.name, subtitle: c.cat, text: (valText(c.val) ? 'Counts as **' + valText(c.val) + '**' : '') + (c.text ? (valText(c.val) ? '\n' : '') + c.text : ''), fill: '#fbf6e8', band: '#2a6b4d' })) }),
    P.back('back-numbers', { look: 'framed', title: '21', subtitle: D.title, fill: '#1b4a35', accent: '#e8c14a', edge: '#0c1a14', icon: 'star' }),
    P.back('back-wilds', { look: 'striped', title: 'Wild', fill: '#0c1a14', accent: '#e8c14a', edge: '#c8321a' }),
  );
  const parts = P.combine(
    P.make('token', { id: 'score-chip', name: 'Score chip', count: SEATS, look: 'disc', size: [14, 14], byCopy: k => ({ fill: COLOURS[(k - 1) % COLOURS.length] }) }),
    P.make('track', { id: 'score', name: 'Score track', look: 'ladder', tracks: [{ id: 'points', name: 'Points', from: 0, to: R.WIN_POINTS, start: 0 }], fill: '#e8d9b8' }),
  );
  const components = cards.components.concat(parts.components), faces = Object.assign({}, cards.faces, parts.faces);
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'category', 'value']]
    .concat(D.numbers.map(c => ['number-' + c.id, 'numbers', SEATS * (R.NUMBER_COPIES || 1), c.name, 'back-numbers', c.cat, valText(c.val)]))
    .concat(D.wild.map(c => ['wild-' + c.id, 'wilds', R.WILDCARD_COPIES, c.name, 'back-wilds', c.cat, valText(c.val)])));
  const layout = {
    table: [900, 700],
    zones: {
      market: { kind: 'row', at: [0, 0], label: 'Market', face: 'up' },
      wilds: { kind: 'pile', at: [-200, 0], label: 'Wild cards' },
      discard: { kind: 'pile', at: [200, 0], face: 'up', label: 'Discard' },
      deck: { kind: 'pile', owner: 'seat', at: [-60, 40], label: 'Deck' },
      line: { kind: 'row', owner: 'seat', at: [30, 40], face: 'up', label: 'Line' },
      score: { kind: 'track', at: [0, -150], label: 'Score' },
    },
    setup: [{ deck: 'wilds', zone: 'wilds', faceDown: true }, { component: 'score', zone: 'score' }],
  };
  return { csv, components, faces, layout };
})();
