// Audio WebAudio procedurale multi-bus per NEON 2049 (synth scuro + pioggia + solenoidi + rullio)

export class Audio2049 {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.initialized = false;
    this.master = null;
    this.mechBus = null;
    this.synthBus = null;
    this.reverb = null;
    this.rollGain = null;
    this.rollFilter = null;
    this.rainGain = null;
    this.droneGain = null;
  }

  unlock() {
    if (this.initialized) {
      if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);

      this.mechBus = this.ctx.createGain();
      this.mechBus.gain.value = 0.85;
      this.mechBus.connect(this.master);

      this.synthBus = this.ctx.createGain();
      this.synthBus.gain.value = 0.65;

      // Riverbero convolutivo sintetico breve per ambiente ampio neo-noir
      this.reverb = this.ctx.createConvolver();
      const len = Math.floor(this.ctx.sampleRate * 1.6);
      const ir = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
        }
      }
      this.reverb.buffer = ir;
      const revSend = this.ctx.createGain();
      revSend.gain.value = 0.34;
      this.synthBus.connect(this.master);
      this.synthBus.connect(revSend);
      revSend.connect(this.reverb);
      this.reverb.connect(this.master);

      this._startAmbientAndRoll();
      this.initialized = true;
    } catch {
      this.initialized = false;
    }
  }

  _startAmbientAndRoll() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr * 2, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;

    // Pioggia sottile filtrata in lontananza
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1450;
    rainFilter.Q.value = 0.65;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.025;
    rainSrc.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.master);
    rainSrc.start();

    // Rullio della pallina sul piano laccato
    const rollSrc = this.ctx.createBufferSource();
    rollSrc.buffer = buf;
    rollSrc.loop = true;
    this.rollFilter = this.ctx.createBiquadFilter();
    this.rollFilter.type = 'lowpass';
    this.rollFilter.frequency.value = 120;
    this.rollGain = this.ctx.createGain();
    this.rollGain.gain.value = 0.0;
    rollSrc.connect(this.rollFilter);
    this.rollFilter.connect(this.rollGain);
    this.rollGain.connect(this.mechBus);
    rollSrc.start();

    // Pad analogico scuro (D2 + A2 detunati) stile 2049
    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0.055;
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 280;
    droneFilter.Q.value = 1.4;
    this.droneGain.connect(droneFilter);
    droneFilter.connect(this.synthBus);

    for (const [freq, det] of [[73.42, -5], [73.42, 6], [110.0, 2]]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      osc.detune.value = det;
      osc.connect(this.droneGain);
      osc.start();
    }
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime, 0.04);
    }
  }

  updateRoll(maxSpeed, onPlayfield) {
    if (!this.rollGain || !this.rollFilter || !this.ctx) return;
    const norm = onPlayfield ? Math.min(1, Math.max(0, (maxSpeed - 0.12) / 2.8)) : 0;
    this.rollGain.gain.setTargetAtTime(norm * 0.065, this.ctx.currentTime, 0.04);
    this.rollFilter.frequency.setTargetAtTime(95 + norm * 320, this.ctx.currentTime, 0.04);
  }

  playFlipper(up = true) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(up ? 165 : 105, t);
    osc.frequency.exponentialRampToValueAtTime(up ? 58 : 42, t + 0.045);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    osc.connect(g);
    g.connect(this.mechBus);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  playBumper() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(115, t + 0.14);
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(125, t);
    sub.frequency.exponentialRampToValueAtTime(48, t + 0.12);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    sub.connect(g);
    g.connect(this.mechBus);
    osc.start(t);
    sub.start(t);
    osc.stop(t + 0.17);
    sub.stop(t + 0.17);
  }

  playRamp() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    for (const [k, f] of [293.66, 440.0, 587.33, 880.0].entries()) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t + k * 0.065);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 1800;
      g.gain.setValueAtTime(0.001, t + k * 0.065);
      g.gain.linearRampToValueAtTime(0.11, t + k * 0.065 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + k * 0.065 + 0.36);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.synthBus);
      osc.start(t + k * 0.065);
      osc.stop(t + k * 0.065 + 0.38);
    }
  }

  playDropTarget() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.075);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    osc.connect(g);
    g.connect(this.mechBus);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  playMultiball() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    for (const f of [73.42, 110.0, 146.83, 220.0]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(320, t);
      flt.frequency.exponentialRampToValueAtTime(1600, t + 0.45);
      g.gain.setValueAtTime(0.01, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.synthBus);
      osc.start(t);
      osc.stop(t + 1.45);
    }
  }

  playSpinner() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1250, t);
    g.gain.setValueAtTime(0.04, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
    osc.connect(g);
    g.connect(this.mechBus);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  playHornSwell() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(140, t);
    flt.frequency.exponentialRampToValueAtTime(920, t + 0.45);
    flt.frequency.exponentialRampToValueAtTime(180, t + 1.55);
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0.001, t);
    bus.gain.linearRampToValueAtTime(0.24, t + 0.22);
    bus.gain.exponentialRampToValueAtTime(0.001, t + 1.65);
    flt.connect(bus);
    bus.connect(this.synthBus);

    for (const [f, det] of [[36.71, -6], [55.0, 4], [73.42, 0]]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.detune.setValueAtTime(det, t);
      osc.connect(flt);
      osc.start(t);
      osc.stop(t + 1.7);
    }
  }
}
