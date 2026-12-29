/* =====================================================================
   TL SOUND: short sounds made in code with WebAudio (no files), and one setting that turns them off.
     TL.sound.play('draw')     tap, draw, flip, shuffle, place, roll, clack (one knock of a die), coin, win, fanfare (longer and louder than win), lose, error, turn, tick
     TL.sound.on(false)        off (the shell's settings remember it)
   A game may add its own: TL.sound.add('boom', [[freq, start, length, type, volume], ...]), or a whole book of them at
   once (TL.sound.book({ boom: [...], ... }), which TL.run does with a game's soundBook). A sound may also be a list of
   voices in the older games' richer form: { w: 'sine' | 'triangle' | 'square' | 'sawtooth' | 'noise', f: Hz or [from, to],
   at: start s, d: length s, g: loudness 0-1, lp / hp: low-/high-pass filter Hz, a: attack s }.
     TL.sound.play('clink', { rate: 1.5 })   rate multiplies every pitch (a run of gems climbing a scale); after: 260 starts it that many ms later
   Safari only lets sound start after a touch, so the first tap on the page unlocks it.
   ===================================================================== */
(function (root) {
  'use strict';
  const TL = root.TL || (root.TL = {});
  // each sound: a few notes [frequency Hz, start s, length s, wave, volume, slide-to Hz]
  const SOUNDS = {
    tap: [[880, 0, 0.04, 'square', 0.05]],
    draw: [[520, 0, 0.05, 'triangle', 0.12, 760]],
    flip: [[300, 0, 0.03, 'triangle', 0.1, 600], [900, 0.03, 0.03, 'triangle', 0.06]],
    shuffle: [...Array(6).keys()].map(i => [200 + i * 40, i * 0.03, 0.03, 'sawtooth', 0.03]),
    place: [[180, 0, 0.06, 'triangle', 0.18, 120]],
    roll: [...Array(5).keys()].map(i => [140 + (i % 2) * 60, i * 0.05, 0.04, 'square', 0.05]),
    clack: [[1900, 0, 0.012, 'square', 0.03, 900], [260, 0, 0.03, 'triangle', 0.14, 150]],
    coin: [[988, 0, 0.06, 'square', 0.06], [1319, 0.06, 0.12, 'square', 0.06]],
    win: [[523, 0, 0.12, 'triangle', 0.14], [659, 0.12, 0.12, 'triangle', 0.14], [784, 0.24, 0.3, 'triangle', 0.14]],
    fanfare: [[392, 0], [392, .13], [392, .26], [523, .39, .34], [392, .75, .15], [523, .92, .15], [659, 1.09, .15], [784, 1.26, .95]].flatMap(([f, at, d = .12]) => [{ w: 'sawtooth', f, at, d: d + .08, g: .2, lp: 2400, a: .015 }, { w: 'triangle', f: f / 2, at, d: d + .08, g: .3 }])
      .concat([523, 659, 1047].map(f => ({ w: 'sawtooth', f, at: 1.26, d: 1.1, g: .1, lp: 2600, a: .02 })), [.39, 1.26].map(at => ({ w: 'noise', at, d: .5, g: .16, hp: 5000 })), [0, .13, .26, .39, 1.26].map(at => ({ w: 'sine', f: [150, 55], at, d: .2, g: .45 }))),
    lose: [[392, 0, 0.18, 'triangle', 0.12], [311, 0.18, 0.34, 'triangle', 0.12]],
    error: [[160, 0, 0.12, 'square', 0.06]],
    turn: [[660, 0, 0.08, 'sine', 0.1], [880, 0.08, 0.1, 'sine', 0.08]],
    tick: [[1200, 0, 0.02, 'square', 0.03]],
  };
  let ctx = null, enabled = true, unlocked = false;
  function audio() {
    if (ctx) return ctx;
    const A = root.AudioContext || root.webkitAudioContext; if (!A) return null;
    try { ctx = new A(); } catch (e) { ctx = null; }
    return ctx;
  }
  let noiseBuf = null;
  function noise(c) {
    if (noiseBuf) return noiseBuf;
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noiseBuf.getChannelData(0); let x = 12345;
    for (let i = 0; i < d.length; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; d[i] = x / 0x3fffffff - 1; }
    return noiseBuf;
  }
  // one voice in the richer form (see the top of the file)
  function voice(c, t0, v, rate) {
    const at = t0 + (v.at || 0), d = v.d || 0.1, g = c.createGain(), a = v.a === undefined ? 0.006 : v.a;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, (v.g || 0.1) * 0.5), at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
    let src;
    if (v.w === 'noise') { src = c.createBufferSource(); src.buffer = noise(c); src.loop = true; }
    else {
      src = c.createOscillator(); src.type = v.w || 'sine';
      const f = Array.isArray(v.f) ? v.f : [v.f, v.f];
      src.frequency.setValueAtTime(Math.max(1, f[0] * rate), at);
      if (f[1] !== f[0]) src.frequency.exponentialRampToValueAtTime(Math.max(1, f[1] * rate), at + d);
    }
    let node = src;
    for (const [k, type] of [['lp', 'lowpass'], ['hp', 'highpass']]) if (v[k]) { const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = v[k]; node.connect(fl); node = fl; }
    node.connect(g).connect(c.destination); src.start(at); src.stop(at + d + 0.03);
  }
  function play(name, o = {}) {
    if (!enabled) return;
    const notes = SOUNDS[name]; if (!notes) return;
    const c = audio(); if (!c) return;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) { /* not yet allowed */ } }
    const t0 = c.currentTime + 0.01 + (o.after || 0) / 1000, rate = o.rate || 1;
    for (const n of notes) {
      if (!Array.isArray(n)) { try { voice(c, t0, n, rate); } catch (e) { /* an old browser without filters */ } continue; }
      const [f, start, len, type, vol, to] = n;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = type || 'sine'; osc.frequency.setValueAtTime(f * rate, t0 + start);
      if (to) osc.frequency.exponentialRampToValueAtTime(to * rate, t0 + start + len);
      g.gain.setValueAtTime(vol || 0.1, t0 + start); g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + len);
      osc.connect(g).connect(c.destination); osc.start(t0 + start); osc.stop(t0 + start + len + 0.02);
    }
  }
  function unlock() { if (unlocked) return; unlocked = true; const c = audio(); if (c && c.state === 'suspended') c.resume(); }
  if (root.document) root.document.addEventListener('pointerdown', unlock, { once: true, capture: true });
  TL.sound = { play, on: v => { enabled = v !== false; }, enabled: () => enabled, add: (name, notes) => { SOUNDS[name] = notes; }, book: b => { for (const [k, v] of Object.entries(b || {})) SOUNDS[k] = v; }, has: name => !!SOUNDS[name], names: () => Object.keys(SOUNDS) };
})(typeof window !== 'undefined' ? window : globalThis);
