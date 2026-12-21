/* =====================================================================
   TL SOUND: short sounds made in code with WebAudio (no files), and one setting that turns them off.
     TL.sound.play('draw')     tap, draw, flip, shuffle, place, roll, coin, win, lose, error, turn, tick
     TL.sound.on(false)        off (the shell's settings remember it)
   A game may add its own: TL.sound.add('boom', [[freq, start, length, type, volume], ...]).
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
    coin: [[988, 0, 0.06, 'square', 0.06], [1319, 0.06, 0.12, 'square', 0.06]],
    win: [[523, 0, 0.12, 'triangle', 0.14], [659, 0.12, 0.12, 'triangle', 0.14], [784, 0.24, 0.3, 'triangle', 0.14]],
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
  function play(name) {
    if (!enabled) return;
    const notes = SOUNDS[name]; if (!notes) return;
    const c = audio(); if (!c) return;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) { /* not yet allowed */ } }
    const t0 = c.currentTime + 0.01;
    for (const [f, start, len, type, vol, to] of notes) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0 + start);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + start + len);
      g.gain.setValueAtTime(vol || 0.1, t0 + start); g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + len);
      o.connect(g).connect(c.destination); o.start(t0 + start); o.stop(t0 + start + len + 0.02);
    }
  }
  function unlock() { if (unlocked) return; unlocked = true; const c = audio(); if (c && c.state === 'suspended') c.resume(); }
  if (root.document) root.document.addEventListener('pointerdown', unlock, { once: true, capture: true });
  TL.sound = { play, on: v => { enabled = v !== false; }, enabled: () => enabled, add: (name, notes) => { SOUNDS[name] = notes; }, names: () => Object.keys(SOUNDS) };
})(typeof window !== 'undefined' ? window : globalThis);
