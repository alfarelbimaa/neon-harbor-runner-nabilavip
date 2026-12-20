// audio.js — synthesized WebAudio only: turbine hum that follows throttle,
// gate chimes, cell pings, warning buzz and a touchdown thump. No assets.

export class HarborAudio {
  constructor() {
    this.ctx = null; this.muted = false; this.engine = null; this.engineGain = null;
  }

  ensure() {
    if (this.ctx || typeof AudioContext === 'undefined') return;
    this.ctx = new AudioContext();
    const osc = this.ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 72;
    const sub = this.ctx.createOscillator(); sub.type = 'sine'; sub.frequency.value = 36;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0;
    osc.connect(filter); sub.connect(filter); filter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);
    osc.start(); sub.start();
    this.engine = { osc, sub, filter };
  }

  setEngine(throttle, boosting, flying) {
    if (!this.ctx || !this.engine) return;
    const t = this.ctx.currentTime;
    const base = 58 + throttle * 96 + (boosting ? 46 : 0);
    this.engine.osc.frequency.setTargetAtTime(base, t, 0.08);
    this.engine.sub.frequency.setTargetAtTime(base / 2, t, 0.08);
    this.engine.filter.frequency.setTargetAtTime(320 + throttle * 900, t, 0.1);
    this.engineGain.gain.setTargetAtTime(this.muted || !flying ? 0 : 0.028 + throttle * 0.03, t, 0.12);
  }

  tone(freq, dur = 0.16, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  gate(combo) {
    const root = 523.25 * Math.pow(2, Math.min(combo, 6) / 12);
    this.tone(root, 0.18, 'triangle', 0.16);
    this.tone(root * 1.5, 0.22, 'triangle', 0.14, 0.07);
    this.tone(root * 2, 0.3, 'sine', 0.12, 0.14);
  }
  cell() { this.tone(1318, 0.14, 'sine', 0.13); this.tone(1975, 0.2, 'sine', 0.1, 0.06); }
  miss() { this.tone(220, 0.28, 'square', 0.06, 0, 147); }
  hit() { this.tone(96, 0.35, 'sawtooth', 0.2, 0, 48); this.tone(1244, 0.12, 'square', 0.05); }
  warn() { this.tone(880, 0.11, 'square', 0.045); }
  touchdown() {
    this.tone(74, 0.4, 'sine', 0.24, 0, 42);
    [659, 880, 1318].forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.13, 0.12 + i * 0.11));
  }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
