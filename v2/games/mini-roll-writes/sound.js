/* Mini Roll & Writes: the v1 "sound" script (games/mini-roll-writes/index.html), byte for byte. */
// A few soft beeps made with the browser's own audio (nothing to download). Off when the sound button says so.
const Sound = (() => {
  let ctx = null, on = true;
  const beep = (f, t, d, type, v) => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v || .08, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + t + d); o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + d + .02); } catch (e) { /* no audio here */ } };
  const tunes = { roll: () => [0, .07, .14, .21].forEach((t, i) => beep(300 + i * 40, t, .06, 'square', .05)), hit: () => [523, 659, 784].forEach((f, i) => beep(f, i * .09, .16, 'triangle')), miss: () => beep(180, 0, .22, 'sawtooth', .05), win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, i * .12, .22, 'triangle')), tap: () => beep(660, 0, .05, 'sine', .04) };
  return { play(n) { if (on && tunes[n]) tunes[n](); }, set(v) { on = !!v; }, get on() { return on; } };
})();
