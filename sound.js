// All sound is generated here, so there are no audio files to load.
export class Sound {
  constructor() { this.off = false; }
  start() {
    if (this.ctx) { this.ctx.resume(); this.hush(false); return; }
    try {
      const c = this.ctx = new (self.AudioContext || self.webkitAudioContext)();
      this.master = c.createGain(); this.master.gain.value = this.off ? 0 : 0.5; this.master.connect(c.destination);
      this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 5000;
      this.music = c.createGain(); this.music.gain.value = 0.22; this.music.connect(this.filter); this.filter.connect(this.master);
      const n = this.noise = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.i = 0; this.next = c.currentTime + 0.1; setInterval(() => this.beat(), 60);
    } catch { this.ctx = null; }
  }
  tone(f, t, len, type, vol, out = this.master, to = f) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len);
  }
  hiss(t, len, vol, freq, out = this.master) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + len);
  }
  beat() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (this.next < this.ctx.currentTime - 0.3) this.next = this.ctx.currentTime;
    while (this.next < this.ctx.currentTime + 0.18) {
      const i = this.i++, t = this.next, root = [45, 45, 41, 43][(i >> 4) % 4], hz = n => 440 * 2 ** ((n - 69) / 12);
      if (i % 2 === 0) this.tone(hz(root - 12 + (i % 8 === 6 ? 12 : 0)), t, 0.15, 'square', 0.5, this.music);
      if (i % 4 === 0) this.tone(150, t, 0.13, 'sine', 1, this.music, 45);
      if (i % 8 === 4) this.hiss(t, 0.12, 0.8, 1800, this.music);
      if (i % 2) this.hiss(t, 0.03, 0.35, 7000, this.music);
      const lead = [12, 0, 15, 0, 19, 0, 15, 17, 0, 12, 0, 10, 12, 0, 7, 0][i % 16];
      if (lead && (i >> 6) % 2) this.tone(hz(root + 12 + lead), t, 0.12, 'triangle', 0.6, this.music);
      this.next += this.fast ? 0.088 : 0.105;
    }
  }
  play(name, n = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (name === 'lane') this.hiss(t, 0.1, 0.35, 2600);
    if (name === 'hit') this.tone(440 * 2 ** (n * 2 / 12), t, 0.1, 'square', 0.22);
    if (name === 'wrong') this.tone(140, t, 0.14, 'sawtooth', 0.25, undefined, 90);
    if (name === 'slow') this.tone(500, t, 0.35, 'sine', 0.35, undefined, 90);
    if (name === 'success') { [0, 4, 7, 12].forEach((s, i) => this.tone(523 * 2 ** (s / 12), t + i * 0.045, 0.14, 'square', 0.2)); this.hiss(t, 0.35, 0.4, 1400); }
    if (name === 'crash') { this.hiss(t, 0.45, 1, 500); this.tone(120, t, 0.35, 'sawtooth', 0.4, undefined, 35); }
    if (name === 'coin') { this.tone(988, t, 0.06, 'square', 0.13); this.tone(1319, t + 0.05, 0.14, 'square', 0.13); }
    if (name === 'power') [0, 5, 9, 12, 17].forEach((s, i) => this.tone(392 * 2 ** (s / 12), t + i * 0.05, 0.13, 'square', 0.2));
    if (name === 'punch') { this.hiss(t, 0.09, 0.8, 900); this.tone(190, t, 0.1, 'square', 0.3, undefined, 70); }
    if (name === 'blow') { this.hiss(t, 0.28, 1.1, 600); this.tone(240, t, 0.26, 'square', 0.4, undefined, 40); }
    if (name === 'warn') [0, 0.11].forEach(q => this.tone(740, t + q, 0.08, 'square', 0.22));
    if (name === 'spray') { this.hiss(t, 0.5, 0.6, 3200); this.hiss(t + 0.5, 0.5, 0.6, 3200); };
    if (name === 'level') [0, 7, 12].forEach((s, i) => this.tone(440 * 2 ** (s / 12), t + i * 0.09, 0.16, 'triangle', 0.35));
    if (name === 'won') [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => this.tone(523 * 2 ** (s / 12), t + i * 0.1, 0.2, 'square', 0.22));
    if (name === 'lost') [7, 5, 3, 0].forEach((s, i) => this.tone(262 * 2 ** (s / 12), t + i * 0.18, 0.28, 'square', 0.22));
  }
  muffle(on) { if (this.ctx) this.filter.frequency.setTargetAtTime(on ? 350 : 5000, this.ctx.currentTime, 0.05); }
  hush(on) { if (this.ctx) this.music.gain.setTargetAtTime(on ? 0 : 0.22, this.ctx.currentTime, 0.05); }
  toggle() { this.off = !this.off; if (this.ctx) this.master.gain.value = this.off ? 0 : 0.5; return this.off; }
}
