/* =====================================================================
   TL SOUND: every sound of the library, made in code with WebAudio (no files), and one setting that turns them off. No music and no tunes
   (Patrick, December 31, 2026: he may write music for the games). How a game gets its sounds: spec/sound.md; heard and measured: tools/sounds.js.
     TL.sound.play('draw')           the shared ones: tap, draw, flip, place, piece, shuffle, clack (one knock of a die), roll, coin, bid, gavel, tick,
                                     turn (your turn), good, error (can't do that), miss (a mistake), win, fanfare (the big win), lose, medal (an achievement), metal (a box turns to gold)
     TL.sound.play('gem', { rate: 1.5, after: 260, far: true })      rate multiplies every pitch, after starts it that many ms later,
                                     far: somebody else's move, the same sound from across the table (softer and duller)
     TL.sound.on(false)              off (the shell's settings remember it)
     TL.sound.book({ name: sound })  a game's own (TL.run does it with the game's soundBook: the book, or make => the book)
     TL.sound.key(293.66)            the note every tuned sound is built on: middle C until a game, or its music, says otherwise
     TL.sound.music()                where music will join: a way out of its own, which makes room when somebody wins
     TL.sound.made()                 how many have been asked for so far (a touch that made none gets a tap: scene.js)
     TL.sound.make                   the materials: wood, stone, metal, glass (f, d, g), pluck (n, d, g, at), noise (d, g, more), at (s, list), echo (list, [[s, loudness, lp]])
   A sound is a list of voices, or { v: voices, level, cents, db, room }:
     level        how loud (tools/sounds.js says how loud that comes out)
     cents, db    how far one playing may differ from the next, so that nothing repeats exactly (a tuned sound has no cents)
     room         'hand' (touching pieces: the usual), 'cue' (the game tells you something), 'moment' (win, lose, BOOM: the hands go down under it)
   A voice: { w: 'sine' | 'triangle' | 'square' | 'sawtooth' | 'noise', f: Hz or [from, to], or n: semitones above the key, at: start s, d: length s,
     duty: .25 a square wave that is on for that share of the time (the thin voice of an old game console); fall: s, it fades evenly and is silent after that long (d still ends it), where the others die away like a struck thing,
     g: loudness 0-1, a: attack s, lp / hp / bp: low-, high-, band-pass filter Hz or [from, to], q: how narrow the bp is }.
   Safari only lets sound start after a touch, and stops it when the page goes to the background: every touch wakes it.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  // ---- materials: how a thing rings when it is struck (its partials are not in tune with each other, so it has a colour and no note) ----
  const struck = (ratios, falls, share) => (f, d, g, o = {}) => ratios.map((r, i) => Object.assign({ w: 'sine', f: f * r, d: d * falls[i], g: g * share[i], a: .001 }, o));
  const make = {
    noise: (d, g, o) => Object.assign({ w: 'noise', d, g, a: .001 }, o),
    wood: struck([1, 2.76, 5.4], [1, .5, .25], [1, .5, .25]),
    stone: struck([1, 1.62, 2.71, 3.9], [1, .8, .6, .4], [.8, 1, .6, .4]),
    metal: struck([1, 1.47, 2.09, 2.76, 3.51, 4.42], [1, .9, .75, .6, .5, .4], [.7, 1, .8, .7, .45, .3]),
    glass: struck([1, 2.32, 4.25, 6.63], [1, .6, .35, .2], [1, .45, .22, .1]),
    // the one tuned voice: a plucked bar, n semitones above the key
    pluck: (n, d, g, at = 0) => [{ w: 'sine', n, d, g, at, a: .002 }, { w: 'triangle', n: n + 12, d: d * .4, g: g * .22, at, a: .002 }, { w: 'noise', bp: 2200, q: .7, d: .012, g: g * .5, at, a: .001 }],
    at: (t, list) => list.map(v => Object.assign({}, v, { at: (v.at || 0) + t })),
    echo: (list, times) => list.concat(...times.map(([t, g, lp]) => list.map(v => Object.assign({}, v, { at: (v.at || 0) + t, g: v.g * g, lp })))),
  };
  const { noise, wood, metal, glass, pluck, at } = make;
  const card = (t = 0, g = 1) => at(t, [noise(.03, .7 * g, { lp: 4800, hp: 350 }), noise(.05, .5 * g, { bp: 950, q: 1.2 }), { w: 'sine', f: [260, 170], d: .075, g: .4 * g, a: .001 }]);
  const die = (t = 0, g = 1, r = 1) => at(t, [noise(.007, .55 * g, { hp: 1500 })].concat(wood(1180 * r, .035, .34 * g), [{ w: 'sine', f: [430 * r, 330 * r], d: .055, g: .3 * g, a: .001 }]));
  const riffle = [0, .05, .097, .141, .182, .22, .255, .287, .316, .342, .366, .388, .408, .427, .445, .462];

  // ---- the set every game shares ----
  const SOUNDS = {
    // hands: no notes at all, a little different every time
    tap: { v: wood(880, .04, .4).concat(noise(.006, .3, { hp: 2000 })), level: 0.62, cents: 40, db: 1 },
    draw: { v: [noise(.11, .5, { bp: [1700, 3900], q: .9, a: .03 }), noise(.07, .16, { bp: 520, q: 1, a: .01 })], level: 1.42, cents: 150, db: 1.5 },
    flip: { v: [noise(.075, .32, { bp: [3600, 1700], q: .8, a: .025 })].concat(at(.062, [noise(.018, .7, { hp: 1300, lp: 7500 }), { w: 'triangle', f: [440, 270], d: .04, g: .28, a: .001 }])), level: 1.33, cents: 120, db: 1.5 },
    place: { v: card(), level: 1.29, cents: 120, db: 1.5 },
    piece: { v: wood(560, .1, .5).concat(noise(.01, .4, { hp: 900, lp: 5000 }), { w: 'sine', f: [210, 160], d: .07, g: .3, a: .001 }), level: 0.87, cents: 90, db: 1.5 },
    shuffle: { v: riffle.map((t, i) => noise(.024, .3 + .2 * (i % 3) / 2, { at: t, bp: 2100 + (i * 7 % 5) * 480, q: 1.1 })).concat(card(.53, .7)), level: 1.3, cents: 60, db: 1 },
    clack: { v: die(), level: 1.16, cents: 220, db: 3 },
    roll: { v: [[0, .4, 1.1], [.06, .5, .95], [.11, .4, 1.2], [.2, .9, 1], [.245, .8, 1.13], [.35, .7, .92], [.41, .55, 1.06], [.52, .4, 1], [.58, .25, 1.1]].flatMap(([t, g, r]) => die(t, g, r)), level: 0.89, cents: 120, db: 1 },
    coin: { v: metal(2150, .2, .3).concat(at(.055, metal(2440, .3, .34)), noise(.006, .4, { hp: 3500 })), level: 0.26, cents: 60, db: 1 },
    tick: { v: wood(1320, .03, .5).concat(noise(.004, .3, { hp: 2500 })), level: 0.53, cents: 0, db: .5 },
    bid: { v: wood(690, .07, .5).concat(noise(.012, .5, { bp: 2400, q: .8 })), level: 1, cents: 80, db: 1.5 },
    gavel: { v: [0, .17].flatMap((t, i) => at(t, wood(330, .16, .6 - i * .15).concat(wood(840, .06, .4), noise(.012, .6, { hp: 900, lp: 5000 }), { w: 'sine', f: [150, 90], d: .12, g: .35, a: .001 }))), level: 1, cents: 40, db: .5, room: 'cue' },
    // cues: one struck sound each, never a line of notes; the tuned ones use only the key and its fifth, so they are neither major nor minor
    turn: { v: pluck(19, .55, .4), level: 0.73, room: 'cue' },
    good: { v: pluck(12, .5, .34).concat(pluck(19, .55, .34, .012), wood(560, .05, .2)), level: 0.72, room: 'cue' },
    error: { v: [0, .1].flatMap((t, i) => at(t, [{ w: 'triangle', f: [230, 190], d: .07, g: .5 - i * .1, a: .002 }, noise(.05, .9 - i * .15, { bp: 820, q: 1.8 })].concat(wood(610, .05, .3 - i * .05)))), level: 1.15, cents: 30, db: .5, room: 'cue' },
    miss: { v: [{ w: 'triangle', f: [430, 235], d: .26, g: .4, a: .008, lp: 2600 }, { w: 'sine', f: [860, 470], d: .2, g: .12, a: .008 }, noise(.12, .25, { bp: [1300, 500], q: 1, a: .01 })], level: 1.59, cents: 40, db: .5, room: 'cue' },
    // moments
    win: { v: [0, 7, 12, 19, 24].flatMap((n, i) => pluck(n, 1.5 - i * .12, .3, i * .024)).concat(noise(1, .1, { hp: 6000, a: .08 }), { w: 'sine', f: [160, 80], d: .22, g: .45, a: .002 }), level: 0.74, room: 'moment' },
    fanfare: { v: [-12, 0, 7, 12, 19, 24, 31].flatMap((n, i) => pluck(n, 2.2 - i * .16, .28, .02 + i * .02)).concat({ w: 'sine', f: [150, 48], d: .5, g: .8, a: .002 }, noise(.09, .5, { lp: 2500 }), noise(1.7, .16, { hp: 5200, a: .12 }),
      [.2, .31, .39, .52, .6, .74, .87, .95, 1.1, 1.24].flatMap((t, i) => at(t, glass(2300 + (i * 5 % 7) * 260, .3, .07 - i * .004)))), level: 0.7, room: 'moment' },
    medal: { v: pluck(12, .7, .3).concat(pluck(19, .9, .3, .07), at(.14, metal(2600, .7, .16)), noise(.01, .4, { hp: 3000 })), level: 0.7, room: 'moment' },          // an achievement lands
    metal: { v: [noise(1.1, .22, { bp: [600, 5200], q: 1.1, a: .7 })].concat(at(1, metal(1180, 1.6, .3)), at(1, pluck(12, 1.4, .3)), at(1.04, pluck(19, 1.5, .28)), at(1.08, pluck(24, 1.6, .24))), level: 0.7, room: 'moment' },          // a box turns to metal
    lose: { v: [-12, -5, 0].flatMap((n, i) => [{ w: 'triangle', n, d: 1.1 - i * .15, g: .3, a: .012, lp: [1800, 400] }]).concat({ w: 'sine', f: [120, 60], d: .35, g: .18, a: .004 }, [{ w: 'triangle', n: 12, d: .6, g: .24, a: .01, lp: [2400, 900] }], noise(.3, .3, { bp: [1100, 420], q: .8, a: .02 })), level: 1.33, room: 'moment' },
  };

  const MOST = 60, GAP = .035, OUT = .5, KEYNOTE = 261.63;          // voices at once; seconds before the same sound may start again; the way out
  let made = 0, touched = 0, ctx = null, enabled = true, key = KEYNOTE, rooms = null, busy = [], seed = 20261231; const last = {};
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return (seed >>> 0) / 4294967296; };
  function audio() {
    if (ctx) return ctx;
    const A = root.AudioContext || root.webkitAudioContext; if (!A) return null;
    try { ctx = new A(); } catch (e) { return (ctx = null); }
    // everything goes out through one limiter, so that many sounds at once can't crackle
    const out = ctx.createGain(), lim = ctx.createDynamicsCompressor(); out.gain.value = OUT; lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .12;
    out.connect(lim).connect(ctx.destination); rooms = {};
    for (const r of ['hand', 'cue', 'moment', 'music']) { rooms[r] = ctx.createGain(); rooms[r].connect(out); }
    return ctx;
  }
  // two seconds of noise, and every playing starts somewhere else in it
  let hiss = null;
  function noiseOf(c) {
    if (hiss) return hiss; hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = hiss.getChannelData(0); let x = 7;
    for (let i = 0; i < d.length; i++) { x = (Math.imul(x, 1664525) + 1013904223) | 0; d[i] = x / 2147483648; } return hiss;
  }
  const glide = (p, f, at, d, r) => { const [a, b] = Array.isArray(f) ? f : [f, f], top = 20000; p.setValueAtTime(Math.min(top, Math.max(1, a * r)), at); if (a !== b) p.exponentialRampToValueAtTime(Math.min(top, Math.max(1, b * r)), at + d); };
  const pulses = {};
  function pulse(c, duty) {          // (not one of the browser's own waves)
    if (pulses[duty]) return pulses[duty]; const n = 48, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) { re[k] = Math.sin(2 * Math.PI * k * duty) * 2 / (k * Math.PI); im[k] = (1 - Math.cos(2 * Math.PI * k * duty)) * 2 / (k * Math.PI); } return (pulses[duty] = c.createPeriodicWave(re, im));
  }
  function voice(c, to, t0, v, rate, gain) {
    const at = t0 + (v.at || 0), d = v.d || .1, a = Math.min(v.a === undefined ? .006 : v.a, d * .6), g = c.createGain(); let src;
    const top = Math.max(.0002, (v.g || .1) * gain); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(top, at + a);
    if (v.fall) { const e = Math.max(a + .005, Math.min(d - .004, v.fall)); g.gain.linearRampToValueAtTime(Math.max(.0001, top * (1 - e / v.fall)), at + e); g.gain.linearRampToValueAtTime(.0001, at + Math.max(d, e + .004)); } else g.gain.exponentialRampToValueAtTime(.0001, at + Math.max(d, a + .005));
    if (v.w === 'noise') { src = c.createBufferSource(); src.buffer = noiseOf(c); src.loop = true; }
    else { src = c.createOscillator(); if (v.duty) src.setPeriodicWave(pulse(c, v.duty)); else src.type = v.w || 'sine'; glide(src.frequency, v.n !== undefined ? key * Math.pow(2, v.n / 12) : v.f, at, d, rate); }
    let node = src;
    for (const [k, type] of [['lp', 'lowpass'], ['hp', 'highpass'], ['bp', 'bandpass']]) if (v[k]) { const fl = c.createBiquadFilter(); fl.type = type; if (k === 'bp') fl.Q.value = v.q || 1; glide(fl.frequency, v[k], at, d, v.w === 'noise' ? rate : 1); node.connect(fl); node = fl; }
    node.connect(g).connect(to); if (v.w === 'noise') src.start(at, rnd() * 1.9); else src.start(at); src.stop(at + d + .03); return at + d;
  }
  function play(name, o = {}) {
    if (!enabled || !SOUNDS[name]) return; made++;
    const c = audio(); if (!c) return; wake(); if (root.document && c.state !== 'running' && Date.now() - touched > 1000) return;          // (not yet allowed: kept, it would all be heard at once at the first touch)
    const S = Array.isArray(SOUNDS[name]) ? { v: SOUNDS[name] } : SOUNDS[name], t0 = c.currentTime + .005 + (o.after || 0) / 1000, room = S.room || 'hand';
    if (last[name] !== undefined && Math.abs(t0 - last[name]) < GAP) return; last[name] = t0;
    busy = busy.filter(e => e > c.currentTime); if (room === 'hand' && busy.length > MOST) return;          // (a cue or a moment is never dropped)
    const wide = (rnd() * 2 - 1), rate = (o.rate || 1) * Math.pow(2, wide * (S.cents || 0) / 1200), gain = (S.level || 1) * (o.far ? .5 : 1) * Math.pow(10, -(S.db || 0) * rnd() / 20);
    let to = rooms[room]; if (o.far) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200; f.connect(to); to = f; }
    let end = t0; for (const v of S.v) { try { const e = voice(c, to, t0, v, rate, gain); busy.push(e); end = Math.max(end, e); } catch (e) { /* an old browser */ } }
    if (room === 'moment') for (const r of ['hand', 'music']) { const g = rooms[r].gain; g.setValueAtTime(1, t0); g.linearRampToValueAtTime(.45, t0 + .04); g.setValueAtTime(.45, Math.max(t0 + .05, end - .5)); g.linearRampToValueAtTime(1, end); }
  }
  // Safari stops the sound when the page goes to the background, and calls that 'interrupted': any state but running is woken, at every touch and every play
  function wake() { if (ctx && ctx.state !== 'running') { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* not yet allowed */ } } }
  if (root.document) for (const e of ['pointerup', 'touchend', 'click', 'keydown']) root.document.addEventListener(e, () => { touched = Date.now(); if (enabled) { audio(); wake(); } }, { capture: true, passive: true });
  TL.sound = { play, make, on: v => { enabled = v !== false; }, enabled: () => enabled, made: () => made, key: f => { if (f > 20) key = f; return key; }, music: () => (audio(), rooms && rooms.music), book: b => { if (typeof b === 'function') b = b(make); for (const [k, s] of Object.entries(b || {})) SOUNDS[k] = s; }, has: n => !!SOUNDS[n], get: n => SOUNDS[n], names: () => Object.keys(SOUNDS) };
})(typeof window !== 'undefined' ? window : globalThis);
