// Audio ibrido ElevenLabs SFX + WebAudio multi-bus per NEON 2049

const SFX_FILES = {
  flipper: './assets/sfx/flipper.mp3?v=7',
  bumper: './assets/sfx/bumper.mp3?v=7',
  slingshot: './assets/sfx/slingshot.mp3?v=7',
  plunger: './assets/sfx/plunger.mp3?v=7',
  droptarget: './assets/sfx/droptarget.mp3?v=7',
  ramp: './assets/sfx/ramp.mp3?v=7',
  scoop: './assets/sfx/scoop.mp3?v=7',
  horn2049: './assets/sfx/horn2049.mp3?v=7',
};

export class Audio2049 {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.initialized = false;
    this.loadingSamples = false;
    this.buffers = new Map();
    this.master = null;
    this.mechBus = null;
    this.synthBus = null;
    this.reverb = null;
    this.rollGain = null;
    this.rollFilter = null;
    this.rainGain = null;
    this.droneGain = null;
    this.noiseBuf = null;
    this._spinnerChain = 0;
    this._lastSpinnerAt = 0;
    this._bumperChain = 0;
    this._lastBumperAt = 0;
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
      this.master.gain.value = this.muted ? 0 : 0.78;
      this.master.connect(this.ctx.destination);

      this.mechBus = this.ctx.createGain();
      this.mechBus.gain.value = 0.90;
      this.mechBus.connect(this.master);

      this.synthBus = this.ctx.createGain();
      this.synthBus.gain.value = 0.72;

      // Riverbero convolutivo sintetico breve per ambiente ampio neo-noir
      this.reverb = this.ctx.createConvolver();
      const len = Math.floor(this.ctx.sampleRate * 1.5);
      const ir = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
        }
      }
      this.reverb.buffer = ir;
      const revSend = this.ctx.createGain();
      revSend.gain.value = 0.28;
      this.synthBus.connect(this.master);
      this.synthBus.connect(revSend);
      revSend.connect(this.reverb);
      this.reverb.connect(this.master);

      this._startAmbientAndRoll();
      this._loadSamples();
      this.initialized = true;
    } catch {
      this.initialized = false;
    }
  }

  _loadSamples() {
    if (!this.ctx || this.loadingSamples) return;
    this.loadingSamples = true;
    for (const [key, url] of Object.entries(SFX_FILES)) {
      fetch(url)
        .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then(ab => this.ctx.decodeAudioData(ab))
        .then(buf => {
          this.buffers.set(key, buf);
        })
        .catch(() => {
          // Fallback procedurale automatico se offline o in caricamento
        });
    }
  }

  _playSample(key, { gain = 0.85, bus = null, rateMin = 0.96, rateMax = 1.04, maxDur = 0, fadeOut = 0 } = {}) {
    if (!this.ctx || this.muted) return true;
    const buf = this.buffers.get(key);
    if (!buf) return false;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rateMin + Math.random() * (rateMax - rateMin);
    const g = this.ctx.createGain();
    const withFade = fadeOut > 0 && maxDur > fadeOut;
    if (withFade) {
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.04);
      g.gain.setValueAtTime(gain, t + maxDur - fadeOut);
      g.gain.exponentialRampToValueAtTime(0.0008, t + maxDur);
    } else {
      g.gain.setValueAtTime(gain, t);
    }
    src.connect(g);
    g.connect(bus || this.mechBus);
    src.start(t);
    // stop() va chiamato DOPO start(): al contrario il browser lancia InvalidStateError
    // e, dentro il ciclo di gioco, l'eccezione fermava tutto il flipper.
    if (withFade) src.stop(t + maxDur + 0.02);
    return true;
  }

  _startAmbientAndRoll() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr * 2, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;

    // Pioggia sottile filtrata in lontananza
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1450;
    rainFilter.Q.value = 0.65;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.022;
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
    this.droneGain.gain.value = 0.045;
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 260;
    droneFilter.Q.value = 1.3;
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
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.78, this.ctx.currentTime, 0.04);
    }
  }

  updateRoll(maxSpeed, onPlayfield) {
    if (!this.rollGain || !this.rollFilter || !this.ctx) return;
    const norm = onPlayfield ? Math.min(1, Math.max(0, (maxSpeed - 0.10) / 2.4)) : 0;
    this.rollGain.gain.setTargetAtTime(norm * 0.06, this.ctx.currentTime, 0.04);
    this.rollFilter.frequency.setTargetAtTime(95 + norm * 300, this.ctx.currentTime, 0.04);
  }

  playPlunger(strength = 0.85) {
    if (!this.ctx || this.muted) return;
    const s = Math.max(0.3, Math.min(1, strength));
    if (this._playSample('plunger', { gain: 0.65 + s * 0.30, rateMin: 0.92 + s * 0.08, rateMax: 0.98 + s * 0.10 })) return;
    this.playFlipper(true);
  }

  playFlipper(up = true) {
    if (!this.ctx || this.muted) return;
    if (
      this._playSample('flipper', {
        gain: up ? 0.84 : 0.34,
        rateMin: up ? 0.94 : 0.76,
        rateMax: up ? 1.06 : 0.84,
      })
    ) {
      return;
    }
    const t = this.ctx.currentTime;
    // Corpo del solenoide
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(up ? 172 : 108, t);
    osc.frequency.exponentialRampToValueAtTime(up ? 54 : 40, t + 0.048);
    g.gain.setValueAtTime(up ? 0.28 : 0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(g);
    g.connect(this.mechBus);
    osc.start(t);
    osc.stop(t + 0.065);
    // Scatto meccanico breve (micro-transiente filtrato)
    if (this.noiseBuf && up) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2100, t);
      bp.Q.value = 1.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.11, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(this.mechBus);
      n.start(t);
      n.stop(t + 0.028);
    }
  }

  playSlingshot() {
    if (!this.ctx || this.muted) return;
    if (this._playSample('slingshot', { gain: 0.80, rateMin: 0.92, rateMax: 1.10 })) return;
    this.playFlipper(true);
  }

  playBumper() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    this._bumperChain = now - this._lastBumperAt < 0.75 ? Math.min(8, this._bumperChain + 1) : 0;
    this._lastBumperAt = now;
    const pitchLift = this._bumperChain * 0.018;
    if (this._playSample('bumper', { gain: 0.88, rateMin: 0.92 + pitchLift, rateMax: 1.06 + pitchLift })) return;
    const t = now;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340 * (1 + pitchLift * 2), t);
    osc.frequency.exponentialRampToValueAtTime(112, t + 0.14);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.mechBus);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  playRamp() {
    if (!this.ctx || this.muted) return;
    if (this._playSample('ramp', { gain: 0.86, bus: this.synthBus, rateMin: 0.97, rateMax: 1.05 })) return;
    const t = this.ctx.currentTime;
    for (const [k, f] of [293.66, 440.0, 587.33, 880.0].entries()) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t + k * 0.065);
      g.gain.setValueAtTime(0.08, t + k * 0.065);
      g.gain.exponentialRampToValueAtTime(0.001, t + k * 0.065 + 0.32);
      osc.connect(g);
      g.connect(this.synthBus);
      osc.start(t + k * 0.065);
      osc.stop(t + k * 0.065 + 0.34);
    }
  }

  playDropTarget() {
    if (!this.ctx || this.muted) return;
    if (this._playSample('droptarget', { gain: 0.82, rateMin: 0.95, rateMax: 1.06 })) return;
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

  playScoop(eject = false) {
    if (!this.ctx || this.muted) return;
    // Breve, morbido e sfumato (niente rimbombo lungo nello Scoop!)
    if (
      this._playSample('scoop', {
        gain: eject ? 0.42 : 0.36,
        rateMin: eject ? 1.08 : 0.98,
        rateMax: eject ? 1.16 : 1.05,
        maxDur: 0.44,
        fadeOut: 0.26,
      })
    ) {
      return;
    }
    this.playDropTarget();
  }

  playMultiball() {
    if (!this.ctx || this.muted) return;
    this.playHornSwell();
    const t = this.ctx.currentTime;
    // Sub-punch iniziale morbido + accordo neo-noir detunato con apertura filtro
    const sub = this.ctx.createOscillator();
    const subG = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(98, t);
    sub.frequency.exponentialRampToValueAtTime(38, t + 0.42);
    subG.gain.setValueAtTime(0.24, t);
    subG.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
    sub.connect(subG);
    subG.connect(this.synthBus);
    sub.start(t);
    sub.stop(t + 0.50);

    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.Q.value = 2.4;
    flt.frequency.setValueAtTime(280, t);
    flt.frequency.exponentialRampToValueAtTime(2100, t + 0.52);
    flt.frequency.exponentialRampToValueAtTime(640, t + 1.45);
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0.001, t);
    bus.gain.linearRampToValueAtTime(0.22, t + 0.16);
    bus.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
    flt.connect(bus);
    bus.connect(this.synthBus);

    for (const [f, det] of [[73.42, -5], [73.42, 5], [110.0, -3], [146.83, 4], [220.0, -6]]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.detune.setValueAtTime(det, t);
      osc.connect(flt);
      osc.start(t);
      osc.stop(t + 1.6);
    }
  }

  playSpinner() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // Scala leggermente il pitch con i giri ravvicinati dello spinner metallico
    this._spinnerChain = t - this._lastSpinnerAt < 0.24 ? Math.min(18, this._spinnerChain + 1) : 0;
    this._lastSpinnerAt = t;
    const baseFreq = 1180 + this._spinnerChain * 42 + (Math.random() - 0.5) * 60;

    // 1. Click metallico ad alta frequenza (asse + paletta)
    if (this.noiseBuf) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3400 + this._spinnerChain * 70, t);
      bp.Q.value = 3.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.075, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.016);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(this.mechBus);
      n.start(t);
      n.stop(t + 0.02);
    }
    // 2. Risonanza corta in acciaio (armonica + fondamentale)
    for (const [mul, amp, dur] of [[1.0, 0.055, 0.032], [2.14, 0.024, 0.020]]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq * mul, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * mul * 0.90, t + dur);
      g.gain.setValueAtTime(amp, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.mechBus);
      osc.start(t);
      osc.stop(t + dur + 0.006);
    }
  }

  playHornSwell() {
    if (!this.ctx || this.muted) return;
    // Sfumato rapidamente e a volume contenuto (solo su grandi eventi come Multiball / Protocollo sbloccato)
    if (
      this._playSample('horn2049', {
        gain: 0.24,
        bus: this.synthBus,
        rateMin: 1.02,
        rateMax: 1.06,
        maxDur: 0.92,
        fadeOut: 0.62,
      })
    ) {
      return;
    }
    const t = this.ctx.currentTime;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(160, t);
    flt.frequency.exponentialRampToValueAtTime(640, t + 0.25);
    flt.frequency.exponentialRampToValueAtTime(160, t + 0.85);
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0.001, t);
    bus.gain.linearRampToValueAtTime(0.09, t + 0.14);
    bus.gain.exponentialRampToValueAtTime(0.001, t + 0.90);
    flt.connect(bus);
    bus.connect(this.synthBus);

    for (const [f, det] of [[73.42, -4], [110.0, 4]]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.detune.setValueAtTime(det, t);
      osc.connect(flt);
      osc.start(t);
      osc.stop(t + 0.92);
    }
  }
}
