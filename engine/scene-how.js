/* =====================================================================
   TL SCENE, HOW TO PLAY IN PICTURES (SPEC 3.5f; how to, and how Patrick wants it: spec/how-to-play.md): the same page in every game. What you are trying to do, in one line; a handful of
   numbered steps, each a picture made of the game's own pieces with a line under it; and all the rules in words, folded away.

     sheets: { how: t => ({ kids: [t.howTo({
       goal: 'Have the biggest block when the board is full.',
       steps: [{ pic: [t.cells(['.a.', 'a..'], { a: green }), '→', …], title: 'Place your pieces', text: 'On any empty spaces.' }, … ],       3 to 6 of them
       more: '- **Hex boards**: …',          every rule in words (t.page's way of writing), under All the rules
       title: 'How to play'                  only if it says something else
     }), t.button('Got it', { look: 'go', close: true })] }) }

   What goes in a picture (pic): any part of the game's (t.art, t.card, t.die), and
     '→' '+' '=' '>' '✓' '✕' 'or' …          a sign between two things
     '🔥'                                     any other writing: big, as it is
     t.chit(words, { c, ink, shape, note, off, ring, tilt })        a piece drawn by the engine in the game's colour c. shape: 'card' (what it is if you say nothing), 'tile', 'round', 'die', 'pill';
                                             note: small words under it; off: out of the game, or not chosen (pale); ring: what it is about; tilt: degrees
     t.cells(['.ab', 'aa.'], { a: colour or { c, text, kids, ring } }, { round })       a small board: a letter for each space, '.' an empty one, ' ' none
     t.bunch([ … ], note)                      several of these close together, as one thing, with a word under them
   Everything in a picture is measured in em. A picture that is too wide for its place is drawn smaller, so it always fits; five or six things are about the most that stay readable.
   ===================================================================== */
(function (root) {
  'use strict';
  const S = root.TL.scene, text = (words, look) => ({ is: 'text', text: words, look }), box = (kids, look, o) => Object.assign({ is: 'box', look, kids }, o), some = list => [].concat(list || []).filter(x => x !== null && x !== undefined && x !== false && x !== '');
  const SIGNS = /^([→←↑↓+=×✕✓><?…−]|or|and|then)$/, draw = list => some(list).map(x => (typeof x === 'string' ? text(x, SIGNS.test(x) ? 't-sign' + (x === '✓' ? ' is-yes' : x === '✕' ? ' is-no' : '') : 't-emo') : x));
  const chit = (words, o = {}) => box([words === '' || words === undefined || words === null ? null : text(String(words), 't-chit-w'), o.note ? text(o.note, 't-chit-n') : null, some(o.kids)], ['t-chit', 'c-' + (o.shape || 'card'), o.off ? 'off' : '', o.ring ? 'ring' : ''].filter(Boolean).join(' '),
    { style: Object.assign({}, o.c ? { '--c': o.c } : {}, o.ink ? { '--ink': o.ink } : {}, o.tilt ? { transform: `rotate(${o.tilt}deg)` } : {}) });
  const cells = (rows, key = {}, o = {}) => box(rows.map(row => box([...row].map(ch => { const k = key[ch], q = typeof k === 'string' ? { c: k } : k; return box(q ? [q.text ? text(q.text, 't-cell-w') : null, some(q.kids)] : null, 't-cell' + (ch === ' ' ? ' none' : q ? ' full' : '') + (q && q.ring ? ' ring' : ''), q && q.c ? { style: { '--c': q.c } } : {}); }), 't-cell-row')), 't-cells' + (o.round ? ' round' : ''));
  // about how wide a part is, in em of the picture: the picture is drawn smaller when its parts would not fit side by side (css: --w)
  const SHAPE = { tile: 3.5, round: 3, die: 3.1, card: 3.5 }, chars = (x, em) => [...String(x)].length * em;
  function wide(x) {
    const look = x.look || '', kids = some(x.kids);
    if (/^t-sign/.test(look)) return x.text.length > 1 ? 2.3 : 2; if (/^t-emo/.test(look)) return Math.max(3.7, chars(x.text, 1.6)); if (x.is === 'art') return 4.8;
    if (/^t-chit/.test(look)) { const s = look.match(/c-(\w+)/)[1]; return SHAPE[s] || 2.1 + Math.max(...kids.map(k => chars(k.text || '', k.look === 't-chit-n' ? .47 : .85))); }
    if (/^t-cells/.test(look)) return kids[0].kids.length * 1.71;
    if (/^t-bunch-in/.test(look)) return kids.reduce((n, k) => n + wide(k) + .25, 0); if (/^t-bunch/.test(look)) return Math.max(wide(kids[0]), kids[1] ? chars(kids[1].text, .5) : 0);
    return kids.length ? kids.reduce((n, k) => n + wide(k), 0) : 1;
  }
  const picture = list => { const P = draw(list); return box([box(P, 't-how-row', { style: { '--w': String(Math.round(10 * (P.reduce((n, x) => n + wide(x), 0) + .6 * (P.length - 1) + .8)) / 10) } })], 't-how-pic'); };
  function on(t) {
    Object.assign(t, { chit, cells, bunch: (list, note) => box([box(draw(list), 't-bunch-in'), note ? text(note, 't-bunch-n') : null], 't-bunch') });
    t.howTo = x => box([
      text(x.title || 'How to play', 't-how-title'), x.goal ? text(x.goal, 't-how-goal') : null,
      box(some(x.steps).map((s, i) => box([picture(s.pic), box([box([text(String(i + 1), 't-how-n'), text(s.title, 't-how-h')], 't-how-top'), text(s.text, 't-how-line')], 't-how-words')], 't-how-step')), 't-how-steps n' + some(x.steps).length),
      x.more ? { is: 'fold', title: x.moreTitle || 'All the rules', look: 't-how-more', kids: [{ is: 'page', text: x.more }] } : null,
    ], 't-howto');
  }
  S.how = { on, css: `
.t-sheet:has(> .t-howto) { width: min(820px, calc(100% - 24px)); max-width: none; } :where(.t-sheet:has(> .t-howto)) { max-height: 94%; padding: 20px 22px 18px; gap: 16px; background: #17141f; border: 2px solid #ffffff4d; border-radius: 22px; box-shadow: 0 12px 40px #000a; }
.t-sheet > .t-howto ~ .t-button:last-child { position: sticky; bottom: 0; z-index: 2; flex: none; } .t-howto { display: flex; flex-direction: column; gap: 14px; text-align: left; } .t-how-title { font-size: 30px; font-weight: 800; line-height: 1.1; text-align: center; } .t-how-goal { font-size: 20px; font-weight: 600; line-height: 1.3; text-align: center; text-wrap: balance; }
.t-how-steps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; } .t-how-step { display: flex; flex-direction: column; min-width: 0; overflow: hidden; border-radius: 18px; border: 1px solid color-mix(in srgb, currentColor 18%, transparent); background: color-mix(in srgb, currentColor 7%, transparent); } .t-how-steps.n3 > :last-child, .t-how-steps.n5 > :last-child { grid-column: 1 / -1; }
.t-how-pic { container-type: inline-size; display: grid; place-items: center; min-height: 128px; --em: 17px; line-height: 1; background: color-mix(in srgb, currentColor 9%, transparent); pointer-events: none; } .t-how-row { display: flex; align-items: center; justify-content: center; gap: .6em; font-size: min(var(--em), calc(100cqw / var(--w, 20))); }
.t-how-words { display: flex; flex-direction: column; gap: 4px; padding: 11px 14px 14px; } .t-how-top { display: flex; align-items: center; gap: 9px; } .t-how-n { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; border: 2px solid currentColor; font-size: 16px; font-weight: 800; } .t-how-h { font-size: 20px; font-weight: 800; line-height: 1.15; } .t-how-line { font-size: 17px; line-height: 1.35; }
.t-sign { flex: none; font-size: 1.9em; font-weight: 800; opacity: .85; } .t-sign.is-yes { color: #4fd07a; opacity: 1; } .t-sign.is-no { color: #ff6b5e; opacity: 1; } .t-emo { flex: none; font-size: 2.9em; } .t-how-pic .t-art { flex: none; display: block; width: 4.8em; height: 4.8em; } .t-how-pic .t-art > :is(svg, img) { display: block; width: 100%; height: 100%; object-fit: contain; }
.t-chit { flex: none; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .15em; box-sizing: border-box; width: 3.5em; height: 4.9em; border-radius: .5em; background: var(--c, #fff); color: var(--ink, #17141f); border: .14em solid #0006; box-shadow: 0 .18em .3em #0006; } .t-chit-w { font-size: 1.75em; font-weight: 800; line-height: 1; white-space: nowrap; } .t-chit-n { font-size: .78em; font-weight: 700; line-height: 1.05; text-align: center; } .t-chit .t-art { width: 2.9em; height: 2.9em; }
.t-chit.c-tile { width: 3.5em; height: 3.5em; } .t-chit.c-round { width: 3em; height: 3em; border-radius: 50%; } .t-chit.c-round > .t-chit-w { font-size: 1.35em; } .t-chit.c-die { width: 3.1em; height: 3.1em; border-radius: .65em; } .t-chit.c-pill { width: auto; height: auto; padding: .5em .8em; border-radius: 2em; } .t-chit.c-pill > .t-chit-w { font-size: 1.05em; } .t-chit.off { opacity: .38; filter: grayscale(.7); } .t-chit.ring, .t-cell.ring { outline: .2em solid #ffd84f; outline-offset: .08em; }
.t-cells { flex: none; display: flex; flex-direction: column; gap: .16em; } .t-cell-row { display: flex; gap: .16em; } .t-cell { display: grid; place-items: center; width: 1.55em; height: 1.55em; border-radius: .28em; background: color-mix(in srgb, currentColor 14%, transparent); } .t-cell.full { background: var(--c, transparent); color: #17141f; } .t-cell.none { background: none; } .t-cells.round .t-cell { border-radius: 50%; } .t-cell-w { font-weight: 800; } .t-cell .t-art { width: 1.5em; height: 1.5em; }
.t-bunch { flex: none; display: flex; flex-direction: column; align-items: center; gap: .45em; } .t-bunch-in { display: flex; align-items: center; gap: .25em; } .t-bunch-n { font-size: .88em; font-weight: 700; line-height: 1.1; text-align: center; }
.t-howto .t-how-more { border-radius: 16px; border: 1px solid color-mix(in srgb, currentColor 18%, transparent); padding: 0 16px; } .t-how-more > summary { padding: 15px 0; font-size: 19px; font-weight: 800; cursor: pointer; } .t-howto .t-page { padding: 0 0 14px; margin: 0; background: none; border: 0; box-shadow: none; color: inherit; width: auto; max-height: none; overflow: visible; font-size: 17px; line-height: 1.4; text-align: left; } .t-howto .t-page :is(h2, h3) { font-size: 20px; margin: 12px 0 4px; } .t-howto .t-page :is(ul, ol) { margin: 4px 0; padding-left: 1.2em; } .t-howto .t-page li + li { margin-top: 6px; }
@media (min-width: 1000px) { .t-sheet:has(> .t-howto) { width: min(1060px, calc(100% - 24px)); } .t-how-steps { grid-template-columns: repeat(3, minmax(0, 1fr)); } .t-how-steps.n4 { grid-template-columns: repeat(4, minmax(0, 1fr)); } .t-how-steps.n3 > :last-child, .t-how-steps.n5 > :last-child { grid-column: auto; } }
@media (max-width: 560px) { :where(.t-sheet:has(> .t-howto)) { padding: 12px; gap: 10px; } .t-howto { gap: 9px; } .t-how-title { font-size: 24px; } .t-how-goal { font-size: 16px; line-height: 1.25; } .t-how-steps { gap: 8px; } .t-how-step { border-radius: 14px; } .t-how-pic { min-height: 68px; --em: 10.5px; } .t-how-words { padding: 6px 8px 7px; gap: 2px; } .t-how-top { gap: 6px; } .t-how-h { font-size: 16px; } .t-how-line { font-size: 14.5px; line-height: 1.25; } .t-how-n { width: 21px; height: 21px; font-size: 13px; } .t-how-more > summary { padding: 9px 0; font-size: 17px; } .t-howto .t-page { font-size: 16px; } }
@media (max-height: 520px) { .t-howto { gap: 8px; } .t-how-steps { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; } .t-how-steps.n4 { grid-template-columns: repeat(4, minmax(0, 1fr)); } .t-how-pic { min-height: 66px; --em: 10px; } .t-how-words { padding: 6px 9px 8px; gap: 2px; } .t-how-top { gap: 6px; } .t-how-n { width: 21px; height: 21px; font-size: 13px; } .t-how-h { font-size: 16px; } .t-how-line { font-size: 14.5px; line-height: 1.25; } .t-how-title { font-size: 21px; } .t-how-goal { font-size: 16px; } .t-how-steps.n3 > :last-child, .t-how-steps.n5 > :last-child { grid-column: auto; } }
` };
})(typeof window !== 'undefined' ? window : globalThis);
