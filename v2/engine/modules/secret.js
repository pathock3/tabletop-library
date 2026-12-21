/* =====================================================================
   TL SECRET: everyone chooses in secret, then everything is revealed together; votes.  No DOM.
     TL.secret.open(s, 'shot', [0, 1])           seats 0 and 1 must choose
     TL.secret.choose(s, 'shot', 0, { dice: 3 }) a choice (may be changed until everyone has chosen, unless o.final)
     TL.secret.waiting(s, 'shot')                the seats still to choose (the game's active() can return these)
     TL.secret.revealed(s, 'shot')               once all have chosen: { seat: choice }
     TL.secret.view(s, seat)                     the state as a seat sees it: other seats' choices are hidden until the reveal
     TL.secret.tally(choices)                    votes: { counts, top: [choices with the most votes] }
   The shell (shell.js) shows a cover between people choosing on one device.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw TL.illegal(msg); };
  const S = s => s.secrets || (s.secrets = {});
  function open(s, name, seats, o = {}) { S(s)[name] = { seats: seats.slice(), choices: {}, revealed: false, final: !!o.final }; return S(s)[name]; }
  const get = (s, name) => S(s)[name] || no('no secret choice ' + name + ' is open');
  const waiting = (s, name) => { const x = S(s)[name]; return x && !x.revealed ? x.seats.filter(k => !(k in x.choices)) : []; };
  function choose(s, name, seat, choice) {
    const x = get(s, name);
    if (x.revealed) no('the choices have been revealed');
    if (!x.seats.includes(seat)) no('you do not choose this time');
    if (x.final && seat in x.choices) no('you have chosen');
    x.choices[seat] = choice;
    if (!waiting(s, name).length) x.revealed = true;
    return x.revealed;
  }
  const revealed = (s, name) => { const x = S(s)[name]; return x && x.revealed ? Object.assign({}, x.choices) : null; };
  const hasChosen = (s, name, seat) => { const x = S(s)[name]; return !!x && seat in x.choices; };
  function close(s, name) { delete S(s)[name]; }
  function view(s, seat) {
    if (!s || !s.secrets) return s;
    const v = JSON.parse(JSON.stringify(s));
    for (const x of Object.values(v.secrets)) if (!x.revealed) for (const k of Object.keys(x.choices)) if (Number(k) !== seat) x.choices[k] = '?';
    return v;
  }
  function tally(choices) {
    const counts = {};
    for (const c of Object.values(choices)) { const k = typeof c === 'object' ? JSON.stringify(c) : String(c); counts[k] = (counts[k] || 0) + 1; }
    const max = Math.max(0, ...Object.values(counts));
    return { counts, top: Object.keys(counts).filter(k => counts[k] === max) };
  }

  TL.secret = { open, choose, waiting, revealed, hasChosen, close, view, tally };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.secret;
})(typeof window !== 'undefined' ? window : globalThis);
