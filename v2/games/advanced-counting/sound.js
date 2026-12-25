/* Advanced Counting: the sounds. It started as version 1's script; this copy is version 2's own now, so change it here. */
const Sound = (() => {
  function create({ data, AudioContext, now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) } = {}) {
    let ctx = null, master = null, noise = null, enabled = true, voices = 0;
    const lastAt = {}, played = [], pitches = [];

    function build() {
      if (ctx || !AudioContext) return;
      try { ctx = new AudioContext({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AudioContext(); } catch (e2) { ctx = null; return; } }
      try { wire(); } catch (e) { ctx = null; }                    // a browser with a half-working audio system just stays silent
    }
    function wire() {
      master = ctx.createGain(); master.gain.value = data.master;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -14; limiter.knee.value = 24; limiter.ratio.value = 6; limiter.attack.value = 0.003; limiter.release.value = 0.2;
      master.connect(limiter); limiter.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 0.25), buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
      let seed = 1; for (let i = 0; i < len; i++) { seed = (seed * 16807) % 2147483647; ch[i] = (seed / 2147483647) * 2 - 1; }     // fixed noise: the same "tak" every time
      noise = buf;
    }

    // Call from inside a tap/click: creates the context the first time and wakes it if the browser put it to sleep.
    function unlock() {
      if (!AudioContext) return false;
      build();
      if (ctx && ctx.state !== 'running' && ctx.resume) { try { const r = ctx.resume(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* ignore */ } }
      return !!ctx;
    }
    function suspend() { if (ctx && ctx.state === 'running' && ctx.suspend) { try { const r = ctx.suspend(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* ignore */ } } }

    function voice(v, t0, pitch) {
      const t = t0 + (v.at || 0), a = v.a || 0.006, d = Math.max(0.02, v.d), peak = Math.min(1, v.g);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      let src;
      if (v.w === 'noise') { src = ctx.createBufferSource(); src.buffer = noise; src.loop = true; }
      else {
        src = ctx.createOscillator(); src.type = v.w;
        const f = (Array.isArray(v.f) ? v.f : [v.f, v.f]).map(x => x * pitch);
        src.frequency.setValueAtTime(f[0], t);
        if (f[1] !== f[0]) src.frequency.exponentialRampToValueAtTime(f[1], t + d);
      }
      let node = src;
      if (v.hp) { const h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = v.hp; node.connect(h); node = h; }
      if (v.lp) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = v.lp; node.connect(l); node = l; }
      node.connect(g); g.connect(master);
      voices++;
      src.onended = () => { voices--; try { g.disconnect(); } catch (e) { /* ignore */ } };
      src.start(t); src.stop(t + d + 0.03);
    }

    // pitch: a multiplier on every tone's frequency (the chime climbs with the card number)
    function play(name, pitch = 1) {
      played.push(name); pitches.push(pitch);
      if (played.length > 200) { played.shift(); pitches.shift(); }
      const recipe = data.sounds[name];
      if (!enabled || !recipe || !ctx || ctx.state !== 'running') return false;
      const ms = now();
      if (lastAt[name] !== undefined && ms - lastAt[name] < data.minGapMs) return false;
      if (voices + recipe.length > data.maxVoices) return false;
      lastAt[name] = ms;
      const t0 = ctx.currentTime + 0.005;
      try { recipe.forEach(v => voice(v, t0, pitch)); } catch (e) { return false; }
      return true;
    }
    return { create, unlock, suspend, play, setEnabled: v => { enabled = !!v; }, isEnabled: () => enabled, played, pitches, get ready() { return !!ctx; } };
  }
  return { create };
})();
