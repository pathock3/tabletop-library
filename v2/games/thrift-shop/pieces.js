/* =====================================================================
   Thrift Shop: the physical pieces, the way Tabletop Simulator sees them (SPEC 3.8), from the game's own card sheet
   (SHEET): the 120 clothing and accessory cards (Head, Top, Bottom, Accessory, each with its four traits and any
   ability), the invites, a figure board for each player and the Likes counters, from the engine's parts (TL.parts,
   SPEC 3.9). Each card type has its own coloured back, as the screen's mess does. Nothing here changes play.
   pieces.csv is the card list in the required columns (id, deck, count, name, back) plus type and the four traits.
   ===================================================================== */
const ThriftShopPieces = (() => {
  const D = GAME_DATA, S = SHEET, P = TL.parts, SEATS = D.limits.bots[1] + 1;
  const IMPS = D.impressions.map(i => i.name || i.id);
  const traitText = c => c.v.map((v, k) => (v ? IMPS[k] + ' ' + (v > 0 ? '+' : '') + v : '')).filter(Boolean).join(' · ');
  const types = Object.keys(D.typeColors);
  const cards = P.combine(
    P.make('card', { id: 'clothing', name: 'Clothing card', deck: 'clothes', back: 'back-clothes', look: 'rules', variants: S.cards.map((c, i) => ({
      id: 'card-' + (i + 1), name: c.name, subtitle: c.type, text: traitText(c) + (c.abilityText ? '\n' + c.abilityText : ''), fill: '#fffaf0', band: D.typeColors[c.type] || '#8a55d0',
    })) }),
    P.make('card', { id: 'invite', name: 'Invite', deck: 'invites', back: 'back-invites', look: 'rules', variants: S.invites.map((v, i) => ({
      id: 'invite-' + (i + 1), name: v.name, subtitle: v.category, text: v.payout || '', fill: '#fff4e0', band: '#6b3fa0',
    })) }),
    P.make('card', { id: 'figure', name: 'Figure board', deck: 'figures', back: 'back-figures', look: 'plain', count: SEATS, variants: [{ id: 'figure', name: 'Figure', subtitle: 'Head · Top · Bottom · Accessory', fill: '#f3e9d8', band: '#3a2a1e', lines: ['Up to ' + D.settings.maxPlayed + ' cards on your figure'] }] }),
    P.back('back-clothes', { look: 'framed', title: 'Thrift', subtitle: D.title, fill: '#3a2a1e', accent: '#e0a53a', edge: '#1b120c', icon: 'star' }),
    P.back('back-invites', { look: 'striped', title: 'Invite', fill: '#6b3fa0', accent: '#ffffff', edge: '#2a1840' }),
    P.back('back-figures', { look: 'framed', title: 'Figure', subtitle: D.title, fill: '#1b120c', accent: '#f3e9d8', edge: '#3a2a1e', icon: 'heart' }),
  );
  const parts = P.combine(
    P.make('counter', { id: 'likes', name: 'Likes', count: SEATS, look: 'plate', min: 0, max: 99, start: 0, icon: 'heart', fill: '#e0596b' }),
  );
  const components = cards.components.concat(parts.components), faces = Object.assign({}, cards.faces, parts.faces);
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back', 'type'].concat(IMPS.map(n => String(n).toLowerCase()))]
    .concat(S.cards.map((c, i) => ['card-' + (i + 1), 'clothes', 1, c.name, 'back-clothes', c.type].concat(c.v)))
    .concat(S.invites.map((v, i) => ['invite-' + (i + 1), 'invites', 1, v.name, 'back-invites', 'Invite'].concat(IMPS.map(() => '')))));
  const layout = {
    table: [1000, 700],
    zones: {
      mess: { kind: 'grid', at: [0, 0], label: 'The mess' },
      invites: { kind: 'pile', at: [-300, 0], label: 'Invites' },
      'invite-row': { kind: 'row', at: [-300, 120], face: 'up', label: 'This round' },
      hand: { kind: 'hand', owner: 'seat', at: [0, 30], label: 'Hand' },
      figure: { kind: 'area', owner: 'seat', at: [0, 80], face: 'up', label: 'Figure' },
    },
    setup: [{ deck: 'clothes', zone: 'mess', faceDown: true }, { deck: 'invites', zone: 'invites', faceDown: true }],
  };
  return { csv, components, faces, layout, types };
})();
