/* =====================================================================
   TL SCENE, WHO YOU ARE PLAYING (SPEC 3.5d; how to: spec/rivals.md): the picture of an opponent at the table, the card about them, and the choice of one for a custom
   game. Patrick, January 1, 2027: "You should be able to see who your opponent is, and either it displays info about them, or you can tap on them to see the info."
   Only in a game on the five levels (game.rivals, modules/rivals.js); everything said here comes from there, so a level renamed there is renamed here.

     table: { rivals: { art: (t, who) => part, look, shade } }      a rival's picture (who: what Rivals.who answers, and its seat at the table); without it, their first letter.
                                 look, shade: the looks of the game's own pop-ups, for the card
     t.opponent(seat)     who sits there: { name, what, level, style, label: 'Skilled · Aggressive', index, seat }; null for a person, or in a game that is not on the levels
     t.about(seat)        that label ('' for a person): show it where there is room for it
     t.face(seat, look)   their picture, always on show at the table. A touch on it opens the card, and does nothing else (the computer players wait until it is closed): so it stands beside what a touch in that place does already
     sheets: 'rival'      the card: picture, name, the line about them, level and style. A game may draw its own (sheets.rival(t, seat))
     t.rivalPick({ look, confirm, start: (level, style) => ({ players, options }) })      for the Custom game page: the styles, Random first (only in a game that has styles; kept in
                                 t.v.style), and every rival, all open; a touch on one starts the game. look: the buttons'. start: Rivals.start, unless the game has more to say
     On the campaign's page t.ladder says level and style by itself.
   Looks: .t-who, .t-rival (the card) with .t-portrait, .t-rival-name, .t-rival-what, .t-rival-tags; .t-styles, .t-picks with .t-pick-name, .t-pick-level.
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, text = (words, look) => ({ is: 'text', text: words, look }), box = (kids, look) => ({ is: 'box', look, kids });
  function portrait(t, table, who, look) {
    const art = table.rivals && table.rivals.art && table.rivals.art(t, who);
    return box(art || text(who.name.replace(/^The /, '').slice(0, 1), 't-letter'), look);
  }
  function on(t, game, table) {
    const R = game.rivals;
    t.opponent = seat => (R && t.bots && t.bots[seat] !== undefined ? Object.assign(R.who(t.bots[seat], t.view, (t.names || [])[seat]), { seat }) : null);
    t.about = seat => (t.opponent(seat) || { label: '' }).label;
    t.face = (seat, look) => { const who = t.opponent(seat); return who && t.button('', { look: ('t-who ' + (look || '')).trim(), key: 'face-' + seat, label: `About ${who.name}: ${who.label}`, open: 'rival', arg: seat, kids: portrait(t, table, who, 't-portrait') }); };
    t.rivalPick = (x = {}) => {
      const style = t.v.style || 'random', start = x.start || R.start;
      return t.col([
        R.styles.length ? t.choice(style, [['random', 'Random style']].concat(R.styles.map(y => [y.id, y.name])), v => ({ set: { style: v } }), 't-styles') : null,
        t.row(R.levels.map(l => { const L = R.list.find(q => q.level === l.id); return t.button('', { look: ('t-pick ' + (x.look || '')).trim(), key: 'pick-' + l.id, label: L ? `${L.name}, ${l.name}` : l.name, confirm: x.confirm, go: start(l.id, style), kids: L ? [text(L.name, 't-pick-name'), text(l.name, 't-pick-level')] : text(l.name, 't-pick-name') }); }), 't-picks' + (R.levels.length > 3 ? ' five' : '')),
      ], 't-rivalpick');
    };
  }
  // the card: a pop-up that a touch beside it puts away
  function card(t, seat, table) {
    const who = t.opponent(seat), q = table.rivals || {}; if (!who) return null;
    return { look: 't-rival ' + (q.look || 'plain'), shade: q.shade, kids: [portrait(t, table, who, 't-portrait'), text(who.name, 't-rival-name'), who.what ? text(who.what, 't-rival-what') : null, box([text(who.level, 't-tag'), who.style ? text(who.style, 't-tag') : null], 't-rival-tags')] };
  }
  S.rivals = { on, card, css: `
.t-who { flex: none; display: grid; place-items: center; min-width: 44px; min-height: 44px; padding: 0; background: none; border: 0; box-shadow: none; } .t-portrait { display: grid; place-items: center; width: var(--face, 44px); height: var(--face, 44px); } .t-portrait > *, .t-portrait svg { display: block; width: 100%; height: 100%; } .t-letter { display: grid !important; place-items: center; border-radius: 50%; background: #ffffff26; font-weight: 800; font-size: calc(var(--face, 44px) * .5); }
.t-sheet.t-rival { --face: 132px; align-items: center; gap: 8px; width: min(360px, calc(100vw - 32px)); padding: 26px 24px 24px; text-align: center; } .t-sheet.t-rival.plain { border-radius: 22px; background: #17141f; border: 2px solid #ffffff4d; box-shadow: 0 12px 40px #000a; } @media (max-height: 520px) { .t-sheet.t-rival { --face: 84px; padding: 16px 20px; gap: 4px; } }
.t-rival > .t-portrait { align-self: center; margin: 0 auto; } .t-rival-name { font-size: 30px; font-weight: 800; line-height: 1.1; } .t-rival-what { font-size: 18px; line-height: 1.3; opacity: .85; } .t-rival-tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 8px; } .t-tag { padding: 6px 14px; border-radius: 99px; background: #ffffff1f; font-size: 17px; font-weight: 700; }
.t-rivalpick { display: flex; flex-direction: column; gap: 10px; width: 100%; } .t-styles { display: flex; flex-wrap: nowrap; justify-content: center; gap: 4px; width: 100%; padding: 4px; border-radius: 14px; background: #0000004d; border: 1px solid #ffffff26; } .t-styles > .t-button { flex: 1 1 auto; min-width: 0; min-height: 44px; padding: 6px 4px; border: 0; border-radius: 10px; background: none; box-shadow: none; color: inherit; opacity: .7; font-weight: 700; font-size: 15px; white-space: nowrap; } .t-styles > .on { background: #ffffff33; opacity: 1; }
.t-picks { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; width: 100%; } .t-pick { display: flex; flex-direction: column; align-items: center; justify-content: center; flex: 1 1 30%; min-width: 0; min-height: 60px; padding: 8px 4px; white-space: nowrap; } .t-pick-name { font-weight: 800; font-size: 20px; line-height: 1.15; } .t-pick-level { font-weight: 600; font-size: 14px; line-height: 1.2; opacity: .85; }
@media (max-width: 480px) { .t-level-text > .t-level-label { white-space: nowrap; font-size: .68em; } }
@media (min-aspect-ratio: 1/1) { .t-picks { flex-wrap: nowrap; } .t-pick { flex: 1 1 auto; } } @media (max-width: 480px) { .t-styles { flex-wrap: wrap; } .t-styles > .t-button { flex: 1 1 45%; } .t-picks { gap: 8px; } .t-pick-name { font-size: 17px; } }
` };
})(typeof window !== 'undefined' ? window : globalThis);
