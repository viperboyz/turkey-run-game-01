// Turkey Run — all sound is synthesized with WebAudio, so the game ships
// no audio files and plays fully offline. Every effect is a small
// oscillator/noise recipe; nothing is fetched, nothing is copied.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
  }

  // Browsers only let audio start after a gesture; call from any key/click.
  unlock() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol = 0.12, delay = 0, lowpass = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  gobble() {
    // A proud turkey gobble: three quick descending clucks.
    this.tone(320, 0.09, 'square', 0.1, 210);
    this.tone(280, 0.09, 'square', 0.1, 190, 0.1);
    this.tone(360, 0.12, 'square', 0.11, 230, 0.2);
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.14, 620);
  }

  duck() {
    this.noise(0.12, 0.08, 0, 700);
  }

  pickup() {
    this.tone(880, 0.09, 'sine', 0.14);
    this.tone(1318, 0.14, 'sine', 0.14, null, 0.08);
  }

  feather() {
    this.tone(660, 0.1, 'triangle', 0.15, 990);
    this.tone(990, 0.12, 'triangle', 0.15, 1320, 0.09);
    this.tone(1320, 0.16, 'triangle', 0.13, null, 0.18);
  }

  hit() {
    this.noise(0.22, 0.22, 0, 500);
    this.tone(140, 0.25, 'sawtooth', 0.16, 60);
  }

  farmerClose() {
    // Two heavy boot stomps behind you.
    this.tone(90, 0.14, 'sine', 0.22, 55);
    this.tone(85, 0.14, 'sine', 0.22, 50, 0.22);
  }

  hide() {
    this.noise(0.3, 0.07, 0, 900);
    this.tone(520, 0.1, 'sine', 0.08, 700, 0.05);
  }

  escaped() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.15, null, i * 0.13));
  }

  caught() {
    const notes = [392, 330, 262, 196];
    notes.forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.1, null, i * 0.22));
  }

  click() {
    this.tone(700, 0.05, 'square', 0.07);
  }
}
