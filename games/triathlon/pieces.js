/* =====================================================================
   Triathlon: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), made from cards.js and data.js.
   While the real cards are missing the box holds only the tokens, the counters and the course; the cards join by themselves.
   ===================================================================== */
const TriathlonPieces = (() => {
  const D = GAME_DATA, K = TRIATHLON_CARDS, P = TL.parts, SEATS = D.limits.bots[1] + 1;
  const TIER = ['#8fa7b8', '#3fae6a', '#2f7fe0', '#8a4fd8', '#e8a317'];
  const body = c => D.legs.map((l, i) => l.name + ' **' + c.dist[i] + '**').join('   ') + (c.text ? '\n' + c.text : '');
  const groups = [
    K.deck.length && P.make('card', { id: 'deck', name: 'Card', deck: 'deck', back: 'back-deck', look: 'rules', variants: K.deck.map(c => ({ id: c.id, name: c.name, count: c.count, subtitle: 'Tier ' + c.tier, band: TIER[c.tier], text: body(c) })) }),
    K.deck.length && P.back('back-deck', { look: 'striped', title: D.title, fill: '#0b4f7a', accent: '#ffe600', edge: '#06263c' }),
    K.speed.length && P.make('card', { id: 'speed', name: 'Speed card', deck: 'speed', back: 'back-speed', look: 'rules', variants: K.speed.map(c => ({ id: c.id, name: c.name, count: c.count, subtitle: 'Speed', band: '#ffe600', text: body(c) })) }),
    K.speed.length && P.back('back-speed', { look: 'striped', title: 'Speed', fill: '#d8374a', accent: '#ffe600', edge: '#4a0d16' }),
    P.make('token', { id: 'speed-token', name: 'Speed', count: 24, look: 'chip', icon: 'bolt', fill: '#ffe600', size: [16, 16] }),
    P.make('token', { id: 'fatigue-token', name: 'Fatigue', count: 36, look: 'chip', icon: 'drop', fill: '#7a8794', size: [16, 16] }),
    P.make('token', { id: 'leaders-cap', name: "Leader's Cap", count: 1, look: 'badge', icon: 'crown', fill: '#ffe600' }),
    P.make('counter', { id: 'distance', name: 'Distance', count: SEATS, look: 'dial', min: 0, max: 200, start: 0, icon: 'star', fill: '#1296d4' }),
    P.make('counter', { id: 'points', name: 'Points', count: SEATS, look: 'plate', min: 0, max: 200, start: 0, icon: 'crown', fill: '#f08a1c' }),
  ].filter(Boolean);
  const all = P.combine(...groups);
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'tier', 'swim', 'bike', 'run', 'text']]
    .concat(K.deck.map(c => [c.id, 'deck', c.count, c.name, 'back-deck', c.tier, ...c.dist, c.text || '']))
    .concat(K.speed.map(c => [c.id, 'speed', c.count, c.name, 'back-speed', '', ...c.dist, c.text || ''])));
  const layout = {
    table: [900, 700],
    zones: {
      deck: { kind: 'pile', at: [-120, 0], label: 'Cards' }, speed: { kind: 'pile', at: [-50, 0], label: 'Speed cards' }, tokens: { kind: 'area', at: [100, 0], label: 'Tokens' },
      hand: { kind: 'hand', owner: 'seat', at: [0, 110], label: 'Hand' }, played: { kind: 'row', owner: 'seat', at: [0, 70], face: 'up', label: 'Played' },
    },
    setup: [...(K.deck.length ? [{ deck: 'deck', zone: 'deck', faceDown: true }] : []), ...(K.speed.length ? [{ deck: 'speed', zone: 'speed', faceDown: true }] : []), { component: 'speed-token', zone: 'tokens' }, { component: 'fatigue-token', zone: 'tokens' }],
  };
  return { csv, components: all.components, faces: all.faces, layout };
})();
