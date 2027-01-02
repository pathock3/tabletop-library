/* =====================================================================
   TL SCENE, SETTING UP A GAME (SPEC 3.5e; how to, and how Patrick wants such a page: spec/setup-page.md): one page for every game that lets you choose something before it starts.
   One question after the other, each in a box of its own with everything about it; what hardly anybody changes folded away under More options; one Play.

     t.paged([t.head('Custom game'), t.setUp({
       asks: [
         { ask: 'Who do you play?', kids: [t.pick(…), t.levelPick(…)], note: 'You and 3 computers' },      kids: the answers to this one question; note: a short line under them
         …                                                                                               (an empty entry is left out: what does not apply is not shown)
       ],
       more: { now: ['60 seconds', 'Handicap on'], asks: [ … ] },      what hardly anybody changes: folded, and its button says how things stand
       play: start(t), word: 'Play', online: true,                     what Play starts (as a button's `go`), what it says, and whether friends can play on their own devices
       look: ['big go', 'big'],                                        the game's own looks for Play and for the quiet button
     })], 'custom')

     t.pick(value, [[value, label, { note }], …], v => what a tap does, { of: 5, small: true })      a row of answers, all as wide as each other, never with one left over on a line of its own. of: how many in a line
     t.levelPick(level, level => what a tap does, { names: id => 'Pebble', art: id => part, levels })    the levels of the computer players, always in one line (the game's own levels: game.rivals)
     t.setGrow     how much such a page may grow to fill the screen (t.paged(kids, 'custom') does it by itself)
     t.part2(label, kids)                                                                           a smaller label above an answer, where a question has two
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, text = (words, look) => ({ is: 'text', text: words, look }), box = (kids, look, o) => Object.assign({ is: 'box', look, kids }, o), some = list => [].concat(list || []).filter(Boolean);
  S.part('pick', (p, c) => ({ inner: c.draw(p.list.map(([v, label, more]) => Object.assign({ is: 'button', text: label, look: p.chip || 'chip', on: v === p.value, key: (p.name || 'choice') + '-' + v }, p.act(v), more))) }),
    (value, list, act, o = {}) => Object.assign({ value, list, act }, o, { look: ((o.small ? 't-few ' : '') + ((o.of || list.length) > 3 ? 't-many ' : '') + (o.look || '')).trim(), style: Object.assign({ '--n': o.of || list.length }, o.style) }));
  function on(t, game) {
    const ask = a => box([text(a.ask, 't-ask-q'), some(a.kids), a.note ? text(a.note, 't-ask-note') : null], 't-ask' + (a.wide ? ' wide' : ''), { key: 'ask-' + a.ask });
    t.part2 = (label, kids) => box([text(label, 't-ask-sub'), some(kids)], 't-ask-part');
    t.levelPick = (level, act, x = {}) => t.pick(level, (x.levels || game.rivals.levels).map(l => {
      const name = x.names && x.names(l.id), art = x.art && x.art(l.id);
      return [l.id, name || art ? '' : l.name, name || art ? { label: name ? `${name}, ${l.name}` : l.name, kids: [art ? box(art, 't-pick-art') : null, name ? text(name, 't-pick-name') : null, text(l.name, name ? 't-pick-level' : 't-pick-name')] } : undefined];
    }), act, { name: 'level', look: 't-levels' });
    Object.defineProperty(t, 'setGrow', { get: () => Math.max(1, Math.min(1.25, t.W / 700)) });          // (how much bigger such a page may be drawn: not on a phone, where its answers need the whole width)
    t.setUp = x => {
      const asks = some(x.asks), more = x.more && some(x.more.asks).length ? x.more : null, open = !!t.v.setMore, look = x.look || ['big go', 'big'], again = t.again();
      return box([
        open && more && t.H < 520 ? null : asks.map(ask),          // (on a phone held sideways the options take the questions' place while they are open: all of it would be too small to touch)
        more ? box([t.button('More options', { look: 't-more-button', key: 'set-more', on: open, label: 'More options', note: some(more.now).join(' · '), set: { setMore: !open } }), open ? box(some(more.asks).map(ask), 't-more-asks') : null], 't-ask t-more') : null,
        box([t.button(x.word || 'Play', { look: look[0], key: 'set-play', go: x.play, confirm: again }), x.online ? t.button('Play online', { look: look[1], key: 'set-online', do: 'versus', confirm: again }) : null], 't-set-play' + (x.online ? '' : ' one')),
      ], 't-setup n' + asks.length);
    };
  }
  S.setup = { on, css: `
.t-setup { display: flex; flex-direction: column; gap: 12px; width: min(680px, 100%); margin: 0 auto; flex: none; } .t-paged > .t-setup { width: min(680px, 94vw); max-width: 100%; }
:where(.t-pick > .t-button) { background: color-mix(in srgb, currentColor 10%, transparent); border: 1px solid color-mix(in srgb, currentColor 22%, transparent); } :where(.t-pick > .t-button.on) { background: #fff; color: #17141f; }
.t-ask { display: flex; flex-direction: column; gap: 10px; min-width: 0; padding: 14px 16px 16px; border-radius: 18px; background: color-mix(in srgb, currentColor 8%, transparent); border: 1px solid color-mix(in srgb, currentColor 16%, transparent); text-align: left; }
.t-ask-q { font-size: 20px; font-weight: 800; line-height: 1.2; } .t-ask-note { font-size: 16px; line-height: 1.3; font-weight: 600; opacity: .85; } .t-ask-part { display: flex; flex-direction: column; gap: 6px; } .t-ask-sub { font-size: 16px; font-weight: 700; opacity: .85; }
.t-pick { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 6px; width: 100%; } .t-pick.t-few { max-width: 320px; }
.t-root .t-pick > .t-button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; width: 100%; min-width: 0; min-height: 52px; margin: 0; padding: 4px 2px; border-radius: 14px; font-size: 17px; line-height: 1.15; white-space: normal; text-align: center; } .t-pick > .t-button > small { font-size: 13px; line-height: 1.15; opacity: .85; }
.t-pick-name { font-weight: 800; line-height: 1.1; } .t-pick-level { font-size: 14px; font-weight: 600; line-height: 1.15; opacity: .9; } .t-pick-art, .t-pick-art > *, .t-pick-art svg { display: block; width: 56px; height: 56px; }
.t-ask.t-more { padding: 0; gap: 0; } .t-root .t-button.t-more-button { display: flex; flex-direction: row; align-items: center; justify-content: flex-start; gap: 4px 12px; flex-wrap: wrap; width: 100%; min-height: 56px; padding: 10px 44px 10px 16px; position: relative; border: 0; background: none; box-shadow: none; color: inherit; text-align: left; font-size: 18px; } .t-more-button > b { font-weight: 800; } .t-root .t-more-button > small { font-size: 16px; font-weight: 600; opacity: .8; }
.t-more-button::after { content: ''; position: absolute; right: 20px; top: 50%; width: 10px; height: 10px; margin-top: -8px; border: solid currentColor; border-width: 0 3px 3px 0; transform: rotate(45deg); } .t-more-button.on::after { margin-top: -2px; transform: rotate(225deg); }
.t-more-asks { display: flex; flex-direction: column; gap: 14px; padding: 2px 16px 16px; } .t-more-asks > .t-ask { padding: 0; border: 0; background: none; border-radius: 0; } .t-more-asks .t-ask-q { font-size: 17px; }
.t-set-play { display: grid; grid-template-columns: 2fr 1fr; gap: 12px; } .t-set-play.one { grid-template-columns: 1fr; } .t-root .t-set-play > .t-button { width: 100%; max-width: none; min-width: 0; min-height: 66px; margin: 0; padding: 8px; }
@media (max-width: 480px) { .t-setup { gap: 10px; } .t-ask { padding: 12px; } .t-pick { gap: 5px; } .t-root .t-pick > .t-button { font-size: 15px; border-radius: 12px; } .t-root .t-many > .t-button { font-size: clamp(12.5px, 3.5vw, 14px); padding: 4px 1px; } .t-many .t-pick-name { font-size: clamp(11.5px, 3.3vw, 14px); overflow-wrap: anywhere; } .t-pick-level { font-size: 12px; } .t-pick-art, .t-pick-art > *, .t-pick-art svg { width: 48px; height: 48px; } .t-root .t-set-play > .t-button { font-size: 18px; } }
@media (max-height: 520px) { .t-setup, .t-paged > .t-setup { display: grid; grid-template-columns: 1fr 1fr; align-items: start; width: min(900px, 96vw); gap: 10px; } .t-ask { padding: 10px 12px; gap: 6px; } .t-setup.n1 > .t-ask:first-child, .t-setup > .t-ask.wide { grid-column: 1 / -1; } .t-ask-q { font-size: 17px; } .t-ask-note { font-size: 14px; } .t-root .t-pick > .t-button { min-height: 48px; font-size: 15px; } .t-root .t-many > .t-button { font-size: 14px; } .t-many > .t-button > small { font-size: 12px; } .t-pick-art, .t-pick-art > *, .t-pick-art svg { width: 36px; height: 36px; } .t-set-play { align-self: end; } .t-root .t-set-play > .t-button { min-height: 52px; } }
` };
})(typeof window !== 'undefined' ? window : globalThis);
