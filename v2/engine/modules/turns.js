/* =====================================================================
   TL TURNS: whose turn it is, rounds, phases, windows where anyone may respond, elimination, teams and endings.  No DOM.
   Keeps s.turn (the seat whose turn it is), s.round (from 1), s.order (the seats in playing order), s.phase.
     TL.turns.start(s, seats, { first, phase })    sets everything up
     TL.turns.next(s)                              the next seat that is still in; a new round when it wraps
                                                   returns { seat, newRound, over } (over: an ending has finished)
     TL.turns.reverse(s)  TL.turns.orderBy(s, key, { highFirst })   turn order by standings
     TL.turns.setPhase(s, name)                    the core refuses moves the phase does not list (defineGame phases)
     TL.turns.eliminate(s, seat) / alive(s) / isOut(s, seat)
     TL.turns.team(game, seat) / teammates(game, seat)    from seats.teams: [[0, 2], [1, 3]]
   Windows (after a move, "anyone may veto"):
     TL.turns.openWindow(s, 'veto', { seats, then })   the seats that may still answer; respond or pass each closes it for them
     TL.turns.answer(s, seat, value) / pass(s, seat)   when everyone has answered or passed, the window closes
     TL.turns.window(s) / waiting(s)                   the open window and the seats it waits on (use these in active())
   Endings:
     TL.turns.finishRound(s)     the game ends when the current round ends (it sets s.endAtRound)
     TL.turns.oneMoreEach(s)     every other seat gets one more turn, then the game ends (s.lastTurns)
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  const no = msg => { throw TL.illegal(msg); };
  function start(s, seats, o = {}) {
    s.order = Array.isArray(seats) ? seats.slice() : [...Array(seats).keys()];
    s.turn = o.first !== undefined ? o.first : s.order[0];
    s.round = 1; s.out = []; s.turnCount = 0;
    if (o.phase !== undefined) s.phase = o.phase;
    return s;
  }
  const isOut = (s, seat) => (s.out || []).includes(seat);
  const alive = s => (s.order || []).filter(x => !isOut(s, x));
  function next(s) {
    const ord = s.order, alv = alive(s);
    if (!alv.length) return { seat: null, newRound: false, over: true };
    let i = ord.indexOf(s.turn), newRound = false;
    for (let k = 0; k < ord.length; k++) { i = (i + 1) % ord.length; if (i === 0) newRound = true; if (!isOut(s, ord[i])) break; }
    s.turnCount = (s.turnCount || 0) + 1;
    let over = false;
    if (s.lastTurns) { s.lastTurns = s.lastTurns.filter(x => x !== s.turn); if (!s.lastTurns.filter(x => !isOut(s, x)).length) over = true; }
    if (newRound) { s.round++; if (s.endAtRound !== undefined && s.round > s.endAtRound) over = true; }
    s.turn = ord[i];
    return { seat: s.turn, newRound, over };
  }
  function reverse(s) { s.order = s.order.slice().reverse(); }
  function orderBy(s, key, o = {}) { s.order = s.order.slice().sort((a, b) => (o.highFirst === false ? key(a) - key(b) : key(b) - key(a)) || a - b); s.turn = s.order.find(x => !isOut(s, x)); }
  function setPhase(s, name) { s.phase = name; }
  function eliminate(s, seat) { if (!s.out) s.out = []; if (!s.out.includes(seat)) s.out.push(seat); }
  const teamsOf = game => (game && game.seats && Array.isArray(game.seats.teams) ? game.seats.teams : null);
  const team = (game, seat) => { const t = teamsOf(game); if (!t) return seat; const i = t.findIndex(x => x.includes(seat)); return i < 0 ? null : i; };
  const teammates = (game, seat) => { const t = teamsOf(game); if (!t) return [seat]; const g = t.find(x => x.includes(seat)); return g ? g.slice() : [seat]; };

  function openWindow(s, name, o = {}) { s.window = { name, seats: (o.seats || alive(s)).slice(), answers: {}, passed: [], then: o.then || null }; return s.window; }
  const window = s => s.window || null;
  const waiting = s => (s.window ? s.window.seats.filter(x => !(x in s.window.answers) && !s.window.passed.includes(x)) : []);
  function closeIfDone(s) { if (s.window && !waiting(s).length) { const w = s.window; s.window = null; return w; } return null; }
  function answer(s, seat, value) { const w = s.window || no('nothing to answer'); if (!waiting(s).includes(seat)) no('you have answered'); w.answers[seat] = value; return closeIfDone(s); }
  function pass(s, seat) { const w = s.window || no('nothing to pass on'); if (!waiting(s).includes(seat)) no('you have answered'); w.passed.push(seat); return closeIfDone(s); }
  function closeWindow(s) { const w = s.window; s.window = null; return w; }

  function finishRound(s) { if (s.endAtRound === undefined) s.endAtRound = s.round; }
  function oneMoreEach(s) { if (!s.lastTurns) s.lastTurns = alive(s).filter(x => x !== s.turn); }

  TL.turns = { start, next, reverse, orderBy, setPhase, eliminate, isOut, alive, team, teammates, openWindow, window, waiting, answer, pass, closeWindow, finishRound, oneMoreEach };
  if (typeof module !== 'undefined' && module.exports) module.exports = TL.turns;
})(typeof window !== 'undefined' ? window : globalThis);
