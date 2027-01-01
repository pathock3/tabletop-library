// A small WebAudio without a speaker: enough of it to run engine/sound.js in Node and get the samples it would send out, and to measure them.
//   heard(book, name, { secs, n, far, seed }) -> the samples of one sound (n: that many playings, a second apart)      measure(samples) -> { ms, peak, loud, phone }
//   loud: the loudest 400 ms, in LUFS (K-weighted); phone: the same with the lows taken off (12 dB an octave under 500 Hz), as a small speaker does; ms: how long until it is 40 dB down
// Used by tests/sound.test.js and tools/sounds.js.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SR = 48000;
class Param {
  constructor(v) { this.value = v; this.ev = []; }
  setValueAtTime(v, t) { this.ev.push(['s', v, t]); return this; }
  linearRampToValueAtTime(v, t) { this.ev.push(['l', v, t]); return this; }
  exponentialRampToValueAtTime(v, t) { this.ev.push(['e', v, t]); return this; }
  curve(n) {
    const o = new Float64Array(n), E = this.ev.slice().sort((a, b) => a[2] - b[2]); let k = 0, pv = this.value, pt = 0;
    if (!E.length) return o.fill(this.value);
    for (let i = 0; i < n; i++) {
      const t = i / SR; while (k < E.length && E[k][2] <= t) { pv = E[k][1]; pt = E[k][2]; k++; }
      const nx = E[k]; if (!nx || nx[0] === 's') o[i] = pv;
      else { const x = (t - pt) / (nx[2] - pt); o[i] = nx[0] === 'l' ? pv + (nx[1] - pv) * x : (pv * nx[1] > 0 ? pv * Math.pow(nx[1] / pv, x) : pv); }
    }
    return o;
  }
}
class Node { constructor(c) { this.c = c; this.ins = []; } connect(n) { n.ins.push(this); return n; } sum() { const n = this.c.n, o = new Float64Array(n); for (const i of this.ins) { const b = i.out(); for (let k = 0; k < n; k++) o[k] += b[k]; } return o; } out() { return this.buf || (this.buf = this.run()); } }
class Gain extends Node { constructor(c) { super(c); this.gain = new Param(1); } run() { const x = this.sum(), g = this.gain.curve(x.length); for (let i = 0; i < x.length; i++) x[i] *= g[i]; return x; } }
const blep = (t, dt) => t < dt ? (t /= dt, t + t - t * t - 1) : t > 1 - dt ? (t = (t - 1) / dt, t * t + t + t + 1) : 0;
class Osc extends Node {
  constructor(c) { super(c); this.type = 'sine'; this.frequency = new Param(440); this.detune = new Param(0); }
  start(t) { this.t0 = t || 0; } stop(t) { this.t1 = t; } setPeriodicWave(w) { this.type = 'custom'; this.wave = w; }
  run() {
    const n = this.c.n, o = new Float64Array(n), f = this.frequency.curve(n), a = Math.ceil(this.t0 * SR), b = Math.min(n, Math.floor((this.t1 === undefined ? 1e9 : this.t1) * SR)); let p = 0;
    for (let i = a; i < b; i++) {
      const dt = f[i] / SR; let v;
      if (this.type === 'sine') v = Math.sin(2 * Math.PI * p);
      else if (this.type === 'custom') v = this.wave.t[Math.floor(p * 2048) % 2048];
      else if (this.type === 'triangle') { const q = (p + .25) % 1; v = 1 - 4 * Math.abs(q - .5); }
      else if (this.type === 'square') v = (p < .5 ? 1 : -1) + blep(p, dt) - blep((p + .5) % 1, dt);
      else { const q = (p + .5) % 1; v = 2 * q - 1 - blep(q, dt); }
      o[i] = v; p += dt; if (p >= 1) p -= 1;
    }
    return o;
  }
}
class Src extends Node {
  constructor(c) { super(c); this.playbackRate = new Param(1); this.loop = false; }
  start(t, off) { this.t0 = t || 0; this.off = off || 0; } stop(t) { this.t1 = t; }
  run() { const n = this.c.n, o = new Float64Array(n), d = this.buffer.d, a = Math.ceil(this.t0 * SR), b = Math.min(n, Math.floor((this.t1 || 1e9) * SR)), r = this.playbackRate.value; let p = this.off * SR; for (let i = a; i < b; i++) { let k = Math.floor(p); if (k >= d.length) { if (!this.loop) break; k %= d.length; } o[i] = d[k]; p += r; } return o; }
}
class Biquad extends Node {
  constructor(c) { super(c); this.type = 'lowpass'; this.frequency = new Param(350); this.Q = new Param(1); this.gain = new Param(0); }
  run() {
    const x = this.sum(), n = x.length, o = new Float64Array(n), F = this.frequency.curve(n), Q = this.Q.value; let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2, was = -1;
    for (let i = 0; i < n; i++) {
      if (F[i] !== was) { was = F[i]; const w = 2 * Math.PI * Math.min(was, SR / 2 * .99) / SR, c = Math.cos(w), s = Math.sin(w), al = this.type === 'bandpass' ? s / (2 * Q) : s / (2 * Math.pow(10, Q / 20)); let B0, B1, B2;
        if (this.type === 'lowpass') { B0 = B2 = (1 - c) / 2; B1 = 1 - c; } else if (this.type === 'highpass') { B0 = B2 = (1 + c) / 2; B1 = -1 - c; } else { B0 = al; B1 = 0; B2 = -al; }
        const A0 = 1 + al; b0 = B0 / A0; b1 = B1 / A0; b2 = B2 / A0; a1 = -2 * c / A0; a2 = (1 - al) / A0; }
      const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; o[i] = y;
    }
    return o;
  }
}
class Comp extends Node { // the master's limiter: feed-forward peak limiter with the browser's parameter names
  constructor(c) { super(c); for (const [k, v] of [['threshold', -24], ['knee', 30], ['ratio', 12], ['attack', .003], ['release', .25]]) this[k] = new Param(v); }
  run() { const x = this.sum(), T = this.threshold.value, R = this.ratio.value, a = Math.exp(-1 / (SR * this.attack.value)), r = Math.exp(-1 / (SR * this.release.value)); let e = 0; const o = new Float64Array(x.length); for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); e = v > e ? a * e + (1 - a) * v : r * e + (1 - r) * v; const db = 20 * Math.log10(e + 1e-9), g = db > T ? (T - db) * (1 - 1 / R) : 0; o[i] = x[i] * Math.pow(10, g / 20); } return o; }
}
class Ctx {
  constructor(secs) { this.secs = secs || 4; this.n = Math.ceil(this.secs * SR); this.sampleRate = SR; this.currentTime = 0; this.state = 'running'; this.destination = new Node(this); this.destination.run = function () { return this.sum(); }; }
  createOscillator() { return new Osc(this); } createGain() { return new Gain(this); } createBiquadFilter() { return new Biquad(this); } createBufferSource() { return new Src(this); }
  createPeriodicWave(re, im) { const t = Float64Array.from({ length: 2048 }, (_, i) => { let v = 0; for (let k = 1; k < re.length; k++) v += re[k] * Math.cos(2 * Math.PI * k * i / 2048) + im[k] * Math.sin(2 * Math.PI * k * i / 2048); return v; }), top = Math.max(...t.map(Math.abs)); return { t: t.map(v => v / top) }; }          // (a browser makes its loudest point 1 too)
  createDynamicsCompressor() { return new Comp(this); }
  createBuffer(ch, len) { const d = new Float64Array(len); return { d, length: len, duration: len / SR, getChannelData: () => d }; }
  resume() { return Promise.resolve(); }
}
const FILE = path.join(__dirname, '..', 'engine', 'sound.js');
function engine(make) { const box = { console, Math, Object, Array, JSON, Float32Array }; box.window = box; box.AudioContext = make; vm.runInNewContext(fs.readFileSync(FILE, 'utf8'), box, { filename: FILE }); return box.TL.sound; }
function heard(book, name, { secs = 3, n = 1, far, rate } = {}) {
  let c = null; const S = engine(function () { return (c = new Ctx(secs + n - 1)); }); S.book(book);
  for (let i = 0; i < n; i++) { if (c) c.currentTime = i; S.play(name, { far, rate }); } return c ? c.destination.out() : new Float64Array(1);
}
const names = book => { const S = engine(function () {}), own = Object.keys((typeof book === 'function' ? book(S.make) : book) || {}); return { shared: S.names(), own }; };
function filter(x, b, a) { const o = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const y = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; o[i] = y; } return o; }
function lufs(x) {
  const y = filter(filter(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, .73248077421585]), [1, -2, 1], [-1.99004745483398, .99007225036621]), w = Math.round(.4 * SR); let sum = 0, most = 0;
  for (let i = 0; i < y.length + w; i++) { sum += (i < y.length ? y[i] * y[i] : 0) - (i >= w && i - w < y.length ? y[i - w] * y[i - w] : 0); most = Math.max(most, sum); } return -.691 + 10 * Math.log10(most / w + 1e-12);
}
function measure(x) {
  const w = 2 * Math.PI * 500 / SR, al = Math.sin(w) / Math.SQRT2, c = Math.cos(w), A = 1 + al, k = Math.round(.005 * SR); let peak = 0, sum = 0; const env = [];
  for (let i = 0; i < x.length; i++) { peak = Math.max(peak, Math.abs(x[i])); sum += x[i] * x[i] - (i >= k ? x[i - k] * x[i - k] : 0); if (i % 48 === 0) env.push(Math.max(0, sum)); }
  const top = Math.max(...env) * 1e-4, on = env.map((e, i) => (e > top ? i : -1)).filter(i => i >= 0), r = v => Math.round(v * 10) / 10;
  return { ms: on.length ? on[on.length - 1] - on[0] : 0, peak: r(20 * Math.log10(peak + 1e-9)), loud: r(lufs(x)), phone: r(lufs(filter(x, [(1 + c) / 2 / A, -(1 + c) / A, (1 + c) / 2 / A], [-2 * c / A, (1 - al) / A]))) };
}
function wav(x) { const n = x.length, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2); return b; }
module.exports = { SR, Ctx, engine, heard, names, measure, wav };
