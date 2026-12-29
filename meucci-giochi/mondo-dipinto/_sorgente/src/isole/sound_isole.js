// ---------- suoni procedurali delle transizioni (Tappa 7: pioggia e pittura a olio) ----------
// Rispetta ?mute e non crea né avvia AudioContext prima di un gesto dell'utente.
class SoundIsole {
  constructor(opts = {}) {
    this.mute = !!opts.mute;
    this.ac = null;
    this.master = null;
    this.rev = null;
    this.rainG = null;
    this.rainF = null;
    this.swirlG = null;
    this.swirlF = null;
    this.brushG = null;
    this.noiseBuf = null;
    this.nextDrop = 0;
    this.touched = false;
    this.closed = false;
    this.rnd = ((s) => () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    })(8191);
  }

  unlock() {
    if (this.mute || this.closed) return;
    this.touched = true;
    if (this.ac) {
      if (this.ac.state !== 'running' && this.ac.state !== 'closed') {
        const r = this.ac.resume();
        if (r && r.catch) r.catch(() => {});
      }
      return;
    }
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (_) {}
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    try {
      this.ac = new A();
      this.setup();
      if (this.ac.state === 'suspended') {
        const r = this.ac.resume();
        if (r && r.catch) r.catch(() => {});
      }
    } catch (_) {}
  }

  setup() {
    const c = this.ac;
    const sr = c.sampleRate;
    const G = (v) => {
      const g = c.createGain();
      g.gain.value = v;
      return g;
    };

    // Catena coerente con src/sound.js: master -> highpass -> compressore -> uscita
    this.master = G(0.85);
    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 75;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -12;
    lim.ratio.value = 4;
    this.master.connect(hp);
    hp.connect(lim);
    lim.connect(c.destination);

    // Riverbero stereo breve e morbido
    const L = (sr * 1.3) | 0;
    const ir = c.createBuffer(2, L, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < L; i++) {
        const t = i / L;
        lp += ((this.rnd() * 2 - 1) - lp) * (0.52 - 0.40 * t);
        d[i] = lp * Math.pow(1 - t, 3.4) * (i < sr * 0.01 ? 0 : 1);
      }
    }
    this.rev = c.createConvolver();
    this.rev.buffer = ir;
    const rg = G(0.28);
    this.rev.connect(rg);
    rg.connect(this.master);

    // Buffer di rumore rosa/morbido in loop (2.5 s)
    const NL = (sr * 2.5) | 0;
    this.noiseBuf = c.createBuffer(2, NL, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = this.noiseBuf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < NL; i++) {
        const w = this.rnd() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        d[i] = clamp((b0 + b1 + b2 + w * 0.14) * 1.35, -1, 1);
      }
    }

    // Voce 1: pioggia morbida (stampa dalle nuvole)
    const rSrc = c.createBufferSource();
    rSrc.buffer = this.noiseBuf;
    rSrc.loop = true;
    this.rainF = c.createBiquadFilter();
    this.rainF.type = 'bandpass';
    this.rainF.frequency.value = 1850;
    this.rainF.Q.value = 0.65;
    this.rainG = G(0);
    rSrc.connect(this.rainF);
    this.rainF.connect(this.rainG);
    this.rainG.connect(this.master);
    const rw = G(0.32);
    this.rainG.connect(rw);
    rw.connect(this.rev);
    rSrc.start(0);

    // Voce 2: pittura densa spalmata / vortice
    const sSrc = c.createBufferSource();
    sSrc.buffer = this.noiseBuf;
    sSrc.loop = true;
    this.swirlF = c.createBiquadFilter();
    this.swirlF.type = 'bandpass';
    this.swirlF.frequency.value = 320;
    this.swirlF.Q.value = 2.0;
    this.swirlG = G(0);
    sSrc.connect(this.swirlF);
    this.swirlF.connect(this.swirlG);
    this.swirlG.connect(this.master);
    const sw = G(0.24);
    this.swirlG.connect(sw);
    sw.connect(this.rev);
    sSrc.start(0, 0.9);

    // Leggero strato di setole durante il vortice
    const bSrc = c.createBufferSource();
    bSrc.buffer = this.noiseBuf;
    bSrc.loop = true;
    const bF = c.createBiquadFilter();
    bF.type = 'highpass';
    bF.frequency.value = 1750;
    this.brushG = G(0);
    bSrc.connect(bF);
    bF.connect(this.brushG);
    this.brushG.connect(this.master);
    bSrc.start(0, 1.7);
  }

  drop(t, amp) {
    const c = this.ac;
    if (!c || !this.master) return;
    const f0 = 700 + this.rnd() * 1100;
    const o = c.createOscillator();
    const g = c.createGain();
    const p = c.createStereoPanner();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f0 * 0.62, t + 0.045);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.055);
    p.pan.value = (this.rnd() * 2 - 1) * 0.72;
    o.connect(g);
    g.connect(p);
    p.connect(this.master);
    const w = c.createGain();
    w.gain.value = 0.25;
    p.connect(w);
    w.connect(this.rev);
    o.start(t);
    o.stop(t + 0.06);
  }

  update(mode, prog, reduced) {
    if (this.mute || this.closed || !this.ac || this.ac.state !== 'running' || !this.rainG) return;
    const t = this.ac.currentTime;
    if (reduced || mode === 0 || mode === 3) {
      this.silence();
      return;
    }

    if (mode === 1) {
      // Pioggia morbida sincronizzata al tratto centrale della stampa dalle nuvole
      const env = Math.sin(clamp((prog - 0.14) / 0.76, 0, 1) * Math.PI);
      const rainLvl = env * 0.22;
      this.rainG.gain.setTargetAtTime(rainLvl, t, 0.08);
      this.rainF.frequency.setTargetAtTime(1450 + env * 1050, t, 0.12);
      this.swirlG.gain.setTargetAtTime(0, t, 0.08);
      this.brushG.gain.setTargetAtTime(0, t, 0.08);
      if (env > 0.18 && t >= this.nextDrop) {
        this.drop(t + 0.005, env * (0.018 + this.rnd() * 0.022));
        this.nextDrop = t + 0.06 + this.rnd() * 0.12;
      }
    } else if (mode === 2) {
      // Pittura a olio spalmata: filtro risonante che sale e scende con la velocità del vortice
      const env = Math.pow(Math.max(0, Math.sin(clamp(prog, 0, 1) * Math.PI)), 0.85);
      const freq = 240 + env * 680;
      this.rainG.gain.setTargetAtTime(0, t, 0.08);
      this.swirlG.gain.setTargetAtTime(env * 0.26, t, 0.06);
      this.swirlF.frequency.setTargetAtTime(freq, t, 0.07);
      this.brushG.gain.setTargetAtTime(env * 0.055, t, 0.07);
    }
  }

  silence() {
    if (!this.ac || !this.rainG) return;
    const t = this.ac.currentTime;
    this.rainG.gain.setTargetAtTime(0, t, 0.06);
    this.swirlG.gain.setTargetAtTime(0, t, 0.06);
    this.brushG.gain.setTargetAtTime(0, t, 0.06);
  }

  close() {
    this.closed = true;
    this.silence();
    if (this.ac) {
      try {
        this.ac.close();
      } catch (_) {}
      this.ac = null;
    }
  }
}
