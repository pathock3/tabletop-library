/* =====================================================================
   TL SCENE, WHO YOU ARE PLAYING (SPEC 3.5d; how to: spec/rivals.md): the picture of an opponent at the table, and the card about them (the choice of one for a
   custom game: scene-setup.js). Patrick, January 1, 2027: "You should be able to see who your opponent is, and either it displays info about them, or you can tap on them to see the info."
   Only in a game on the five levels (game.rivals, modules/rivals.js); everything said here comes from there, so a level renamed there is renamed here.

     table: { rivals: { art: (t, who) => part, look, shade } }      a rival's picture (who: what Rivals.who answers, and its seat at the table); without it, their first letter.
                                 look, shade: the looks of the game's own pop-ups, for the card. clear: [looks] of places a bubble keeps off (words come there later). wait: t => true while the end is not on the screen yet (a last result that waits for a tap): their last word waits for it. moods: true: art draws how they feel itself, by who.mood ('' | 'happy' | 'smug' |
                                 'worried'), perhaps with TL.scene.rivals.expression(mood, x, y, size), eyes and a mouth as SVG; else a small face stands in the corner of any picture
     t.opponent(seat)     who sits there: { id, name, what, level, style, label: 'Skilled · Aggressive', index, seat, mood }; null for a person, or in a game that is not on the levels
     t.about(seat)        that label ('' for a person): show it where there is room for it
     t.face(seat, look)   their picture, always on show at the table. A touch on it opens the card, and does nothing else (the computer players wait until it is closed): so it stands beside what a touch in that place does already
     t.streaks(id, look)  your wins in a row against one of them, by the campaign's id: two numbers, Current streak and Best streak, also when they are 0 (t.campaignPage and t.levelPick show them with streaks: true)
     What they say (`says` of a rival) comes by itself, in a bubble (say.js) out of the face t.face shows, where it covers least: when they or you score, when they lose a lot, and at the end, once the party is over.
     sheets: 'rival'      the card: picture, name, the line about them, level and style, the bars of how they play and your record against them. A game may draw its own (sheets.rival(t, seat))
     On the campaign's page t.ladder says level and style by itself.
   Looks: .t-who, .t-rival (the card) with .t-portrait, .t-rival-name, .t-rival-what, .t-rival-tags.
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, text = (words, look) => ({ is: 'text', text: words, look }), box = (kids, look) => ({ is: 'box', look, kids });
  // eyes and a mouth, in a square of size s with its corner at x, y
  const FACES = {
    '': '<circle cx="33" cy="42" r="7"/><circle cx="67" cy="42" r="7"/><path d="M36 68 Q50 74 64 68" class="m"/>',
    happy: '<circle cx="33" cy="40" r="7.5"/><circle cx="67" cy="40" r="7.5"/><path d="M28 60 Q50 92 72 60 Z"/>',
    smug: '<path d="M24 40 H43 A9.5 9.5 0 0 1 24 40 Z M57 40 H76 A9.5 9.5 0 0 1 57 40 Z"/><path d="M34 68 Q56 76 70 58" class="m"/><path d="M58 26 L78 21" class="m"/>',
    worried: '<circle cx="33" cy="46" r="7.5"/><circle cx="67" cy="46" r="7.5"/><path d="M20 32 L40 23 M80 32 L60 23" class="m"/><path d="M33 76 Q41 64 50 72 T67 72" class="m"/>',
  };
  const expression = (mood, x = 0, y = 0, s = 100, ink = '#1a1026') => `<g class="t-expr" transform="translate(${x} ${y}) scale(${s / 100})" fill="${ink}" stroke="none">${(FACES[mood] || FACES['']).replace(/class="m"/g, `fill="none" stroke="${ink}" stroke-width="6.5" stroke-linecap="round"`)}</g>`;
  const TINT = { happy: '#ffd84f', smug: '#ffab5c', worried: '#a9d0ff' };
  S.part('mood', p => ({ inner: `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="${TINT[p.of]}" stroke="#1a1026" stroke-width="6"/>${expression(p.of, 9, 7, 82)}</svg>` }), of => ({ of }));
  function portrait(t, table, who, look) {
    const q = table.rivals || {}, art = q.art && q.art(t, who);
    return box([art || (who.face ? text(who.face, 't-emoji') : text(who.name.replace(/^The /i, '').slice(0, 1), 't-letter')), who.mood && !q.moods ? { is: 'mood', of: who.mood } : null], look);
  }
  const won = t => { const r = (t.ending && t.ending.result) || {}; return [].concat(r.winner !== undefined ? r.winner : r.winners || []).filter(i => i !== null); };
  // what a rival says: how many lines there have been, so that the next is another one
  let said = 0;
  // their picture on the table, or as it last was there, when the end has a screen of its own
  const shown = {}; const look = (t, seat) => { const e = t.root.querySelector(`[data-key="face-${seat}"] .t-portrait`); if (e) shown[seat] = { game: t.frame.playing, e }; const was = shown[seat]; return was && was.game === t.frame.playing ? was.e : null; };
  function speak(t, seat, key, ms, only) {
    const game = t.frame.playing, over = !!t.ending, during = () => t.root.isConnected && t.frame.playing === game && !!t.ending === over;          // (not into the next game or the page after it)
    const words = t.game.rivals.line(t.bots[seat], t.view, key, said++, (t.names || [])[seat]), who = words && t.opponent(seat); if (!who) return;
    const pic = () => look(t, seat), from = () => [...t.root.querySelectorAll(`[data-key="face-${seat}"] .t-portrait`)].pop(), say = () => t.fx({ kind: 'say', text: words, who: who.name.replace(/^the /, 'The '), pic, from, face: who.face, colour: who.colour, clear: (t.game.table.rivals || {}).clear || [], must: false, ms, during });
    // not before the pieces lie still: only then is it known where nothing is in the way
    let n = 0; const moving = () => t.root.getAnimations && t.root.getAnimations({ subtree: true }).some(a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().endTime < 5000), when = () => { if (!t.root.isConnected || (only && !only())) return; if (n++ < 12 && moving()) setTimeout(when, 120); else say(); }; setTimeout(when, 60);
  }
  // the game went on, from before to what it is now (its last move says nothing: the end does)
  function told(t, before) { const R = t.game.rivals; if (R) Object.keys(t.bots || {}).forEach(i => look(t, i)); if (t.frame.over) return; const q = R && before && t.seats > 1 && R.react(before, t.view, t.seats, t.bots, t.names, said); if (q) speak(t, q.seat, q.key); }
  // and while it thinks, before a move (game.botSays): not once that move is made
  function muse(t, seat, key) { let v = null; speak(t, seat, key, 1400, () => { v = v || t.view; return v === t.view; }); }
  // and the end, after the party
  function last(t) { const W = won(t), bots = Object.keys(t.bots).map(Number), up = W.find(i => bots.includes(i)); if (!t.game.rivals || !W.length || !bots.length || (W.length > 1 && up !== undefined)) return; if (up !== undefined) speak(t, up, 'win', 4200); else speak(t, bots[0], 'beaten', 4200); }
  function on(t, game, table) {
    const R = game.rivals;
    t.opponent = seat => (R && t.bots && t.bots[seat] !== undefined ? Object.assign(R.who(t.bots[seat], t.view, (t.names || [])[seat], seat), { seat, mood: R.mood((t.rolling && t.before) || t.view, seat, t.seats, t.ending && won(t)) }) : null);
    t.about = seat => (t.opponent(seat) || { label: '' }).label;
    t.face = (seat, look) => { const who = t.opponent(seat); return who && t.button('', { look: ('t-who ' + (look || '')).trim(), key: 'face-' + seat, label: `About ${who.name}: ${who.label}${who.mood ? ', ' + who.mood : ''}`, open: 'rival', arg: seat, kids: portrait(t, table, who, 't-portrait') }); };
    t.streaks = (id, look) => { const x = root.TL.rivals.streak(t.store, id), one = (n, word) => box([text(String(n), 't-streak-n'), text(word, 't-streak-w')], 't-streak'); return box([one(x.run, 'Current streak'), one(x.top, 'Best streak')], ('t-streaks ' + (look || '')).trim()); };
    // for the end of a game: your high score against who sits there, won or not ('' in a game with others, or without points)
    t.high = seat => { const who = alone(t) && t.opponent(seat), h = who && R.high(t.store, who.id), name = h && TL.campaign.said(who.name), k = h && R.kind(h); return !h ? '' : h.fresh ? `New ${k.name} against ${name}: ${k.say(h.best)} (it was ${k.say(h.before)})` : `Your ${k.name} against ${name}: ${k.say(h.best)}`; };
  }
  const bar = k => box([text(k.name, 't-skill-name'), { is: 'box', look: 't-skill-bar', label: `${k.name}: ${Math.round(k.value * 10)} of 10`, kids: { is: 'box', look: 't-skill-fill', style: { width: Math.round(k.value * 100) + '%' } } }], 't-skill');
  const stat = (n, word) => box([text(String(n), 't-stat-n'), text(word, 't-stat-w')], 't-stat');
  // your record against them, where there is one: in a game of your own against the computer
  const alone = t => t.bots && Object.keys(t.bots).length === t.seats - 1 && !(root.TL.table && root.TL.table.state && root.TL.table.state.session);
  function record(t, who) {
    const r = alone(t) && t.game.rivals.record(t.store, who.id); if (!r) return null; if (!(r.won + r.lost + r.tied)) return text('Your record starts with this game', 't-rival-first');
    return box([stat(r.won, 'won'), stat(r.lost, 'lost'), r.tied ? stat(r.tied, 'tied') : null, stat(r.run, 'current streak'), stat(r.top, 'best streak'), r.best === undefined || r.best === null ? null : t.game.rivals.best.own ? stat(t.game.rivals.kind(r).say(r.best), t.game.rivals.kind(r).name) : stat(r.best, 'your best')], 't-record');
  }
  // the card: a pop-up that a touch beside it puts away
  function card(t, seat, table) {
    const who = t.opponent(seat), q = table.rivals || {}; if (!who) return null; const bars = t.game.rivals.skills(t.bots[seat], t.view);
    return { look: 't-rival ' + (q.look || 'plain'), shade: q.shade, kids: [portrait(t, table, who, 't-portrait'), text(who.name, 't-rival-name'), who.what ? text(who.what, 't-rival-what') : null, box([text(who.level, 't-tag'), who.style ? text(who.style, 't-tag') : null], 't-rival-tags'), bars.length ? box(bars.map(bar), 't-skills') : null, record(t, who)] };
  }
  S.rivals = { on, card, told, last, muse, expression, css: `
.t-who { flex: none; display: grid; place-items: center; min-width: 44px; min-height: 44px; padding: 0; background: none; border: 0; box-shadow: none; } .t-portrait { position: relative; display: grid; place-items: center; width: var(--face, 44px); height: var(--face, 44px); } .t-portrait > *, .t-portrait svg { display: block; width: 100%; height: 100%; } .t-portrait > .t-mood { position: absolute; right: -12%; bottom: -10%; width: 46%; height: 46%; } .t-emoji { display: grid !important; place-items: center; font-size: calc(var(--face, 44px) * .78); line-height: 1; } .t-letter { display: grid !important; place-items: center; border-radius: 50%; background: #ffffff26; font-weight: 800; font-size: calc(var(--face, 44px) * .5); }
.t-sheet.t-rival { --face: 132px; align-items: center; gap: 8px; width: min(360px, calc(100vw - 32px)); padding: 26px 24px 24px; text-align: center; } .t-sheet.t-rival.plain { border-radius: 22px; background: #17141f; color: #f4f0ff; border: 2px solid #ffffff4d; box-shadow: 0 12px 40px #000a; } @media (max-height: 520px) { .t-sheet.t-rival { --face: 84px; width: min(500px, calc(100vw - 32px)); padding: 16px 20px; gap: 4px; } }
.t-rival > .t-portrait { align-self: center; margin: 0 auto; } .t-rival-name { font-size: 30px; font-weight: 800; line-height: 1.1; } .t-rival-what { font-size: 18px; line-height: 1.3; opacity: .85; } .t-rival-tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 8px; } .t-tag { padding: 6px 14px; border-radius: 99px; background: color-mix(in srgb, currentColor 13%, transparent); font-size: 17px; font-weight: 700; }
.t-button.t-next { flex-direction: column; gap: 0; } .t-next > small { display: block; }
.t-skills { display: flex; flex-direction: column; gap: 8px; width: 100%; margin-top: 10px; } .t-skill { display: grid; grid-template-columns: minmax(0, 38%) 1fr; align-items: center; gap: 12px; } .t-skill-name { text-align: right; font-size: 17px; font-weight: 700; } .t-skill-bar { height: 14px; border-radius: 99px; background: color-mix(in srgb, currentColor 17%, transparent); overflow: hidden; } .t-skill-fill { height: 100%; min-width: 8px; border-radius: 99px; background: linear-gradient(90deg, #e88a12, #ffbf3d); }
.t-record { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 20px; width: 100%; margin-top: 12px; padding-top: 12px; border-top: 1px solid color-mix(in srgb, currentColor 20%, transparent); } .t-stat { display: flex; flex-direction: column; align-items: center; } .t-stat-n { font-size: 24px; line-height: 1.1; font-weight: 800; } .t-stat-w { font-size: 15px; opacity: .8; } .t-rival-first { margin-top: 10px; font-size: 16px; opacity: .8; }
.t-streaks { display: flex; gap: 2px 18px; } .t-streak { display: flex; flex-direction: column; align-items: center; min-width: 0; } .t-streak-n { font-weight: 800; font-size: 1.15em; line-height: 1.1; } .t-streak-w { font-size: 15px; font-weight: 600; line-height: 1.2; opacity: .85; white-space: nowrap; }
.t-level-text.streaked { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 14px; row-gap: 0; align-content: center; } .t-level-text.streaked > * { grid-column: 1; } .t-level-text.streaked > .t-streaks { grid-column: 2; grid-row: 1 / span 6; align-self: center; }
.t-streaks.line { justify-content: center; } .t-streaks.line > .t-streak { flex-direction: row-reverse; align-items: baseline; gap: 6px; }
@media (orientation: portrait), (max-width: 560px) { .t-level-text.streaked { display: flex; } .t-level-text.streaked > .t-streaks { align-self: stretch; margin-top: 3px; gap: 1px .5em; flex-wrap: wrap; } .t-level-text.streaked .t-streak { flex-direction: row-reverse; align-items: baseline; gap: .22em; } .t-level-text.streaked .t-streak-n { font-size: .76em; } .t-level-text.streaked .t-streak-w { font-size: max(.6em, 12.5px); } } @media (max-width: 560px) { .t-level-text.streaked > .t-streaks { flex-direction: column; } .t-level-text.streaked .t-streak { justify-content: flex-end; } }
@media (max-height: 520px) { .t-skills { gap: 3px; margin-top: 4px; } .t-record { gap: 2px 16px; margin-top: 4px; padding-top: 4px; } .t-rival-tags { margin-top: 2px; } .t-tag { padding: 3px 12px; } }
@media (max-width: 480px) { .t-level-text > .t-level-label { white-space: nowrap; font-size: .68em; } }
` };
})(typeof window !== 'undefined' ? window : globalThis);
