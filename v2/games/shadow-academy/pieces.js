/* =====================================================================
   Shadow Academy: the physical pieces and the table (v2/spec/tabletop-simulator.md): the creature and spell cards, the magic cards, and the
   tokens that lie on cards. Every card is the engine's card look (engine/parts.js) filled from data.js and creatures.csv.
   Enough copies for two players with the same wild.
   ===================================================================== */
const ShadowAcademyPieces = (() => {
  const D = GAME_DATA, P = TL.parts, R = D.rules, BY = Object.fromEntries(D.creatures.map(c => [c.id, c]));
  const HELD = new Set(Object.keys(D.wilds).flatMap(w => ShadowRules.reserveOf(w).map(c => c.id)));          // (one more of each that can lie in a reserve)
  const rules = { look: 'rules', fill: '#f4ecd8', ink: '#241a33', deck: 'cards', back: 'sa-back' };
  const picture = (icon, bg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><rect width="100" height="60" fill="${bg}"/><text x="50" y="45" font-size="40" text-anchor="middle">${icon}</text></svg>`);
  const creature = c => { const e = D.elements[c.element]; return { id: c.id, name: c.name, count: 2 * (c.copies ? c.copies + (HELD.has(c.id) ? 1 : 0) : R.cheapPile + 1), title: c.name, cost: c.cost, image: picture(c.icon, e.colour), subtitle: `Level ${c.level} ${e.name} · weak to ${D.elements[e.weak].name}`, band: e.colour,
    text: `**${c.move}** ${c.damage}\n**${c.big}** ${c.bigDamage}, costs ${c.bigCost}`, stats: { br: String(c.health) } }; };
  const spell = c => ({ id: c.id, name: c.name, count: 2 * c.copies, title: c.name, cost: c.cost, image: picture(c.icon, '#5b3fa8'), subtitle: 'Spell', band: '#5b3fa8', text: c.text });
  const all = P.combine(
    P.make('card', Object.assign({ id: 'creature', name: 'Creature', variants: D.creatures.map(creature) }, rules)),
    P.make('card', Object.assign({ id: 'spell', name: 'Spell', variants: D.spells.map(spell) }, rules)),
    P.make('card', Object.assign({ id: 'magic', name: 'Magic', variants: D.magic.map(m => ({ id: m.id, name: m.name, count: m.count, title: m.name, cost: m.cost, image: picture('✨'.repeat(m.value), '#3a2a6b'), subtitle: 'Magic', band: '#c9962c', text: `Gives ${m.value} magic.` })) }, rules)),
    P.back('sa-back', { look: 'framed', title: 'Shadow Academy', fill: '#241640', accent: '#e8b64a' }),
    P.make('token', { id: 'mark', name: 'Token', look: 'chip', back: undefined, variants: [{ id: 'token-magic', name: 'Magic', count: 40, icon: 'star', fill: '#7b4fd6' }, { id: 'token-damage', name: '10 damage', count: 60, icon: 'burst', label: '10', fill: '#c8372d' }] }),
  );
  for (const c of all.components) if (BY[c.id]) c.health = BY[c.id].health;          // (TL.duel reads it)
  const row = (kind, at, more) => Object.assign({ kind, at }, more), own = (kind, at, more) => row(kind, at, Object.assign({ owner: 'seat' }, more));
  const layout = {
    table: [1100, 1000],
    zones: {
      'magic-2': row('pile', [-35, 0], { face: 'up', label: '2 Magic' }), 'magic-3': row('pile', [35, 0], { face: 'up', label: '3 Magic' }), lost: row('pile', [330, 0], { face: 'up', label: 'Defeated' }), box: row('pile', [450, 0], { label: 'Box', hidden: true }), marks: row('tray', [-330, 0], { label: 'Tokens', hidden: true }),
      active: own('row', [0, -400], { label: 'Fighting' }), bench: own('row', [230, -400], { label: 'Bench' }), shields: own('row', [-230, -400], { face: 'owner', label: 'Shields' }),
      wild: own('pile', [-240, -290], { label: 'Wild' }), belt: own('row', [0, -290], { label: 'Your wild' }), passed: own('pile', [240, -290], { face: 'up', label: 'Left the wild' }), cheap: own('pile', [340, -290], { face: 'up', label: 'Always for sale' }),
      deck: own('pile', [-240, -180], { label: 'Deck' }), play: own('area', [0, -180], { face: 'up', label: 'Played' }), discard: own('pile', [240, -180], { face: 'up', label: 'Discard' }), offer: own('row', [0, -90], { face: 'owner', label: 'Choose shields' }), hand: own('hand', [0, -30]),
    },
    setup: [{ deck: 'cards', zone: 'box', shuffle: false }, { component: 'token-magic', zone: 'marks' }, { component: 'token-damage', zone: 'marks' }],
  };
  const csv = TL.csv.format([['id', 'deck', 'count', 'name', 'back']].concat(all.components.map(c => [c.id, c.deck || '', c.count, c.name, c.back || ''])));
  return { csv, components: all.components, faces: all.faces, layout };
})();
