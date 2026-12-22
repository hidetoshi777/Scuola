/* Suoni sintetizzati: partono solo dopo il primo tocco. */
window.SUONI = (() => {
  'use strict';
  const KEY = 'meucci-firmetta-suoni';
  let acceso = true, ctx = null, master = null, rumore = null, graffio = null;
  try { acceso = localStorage.getItem(KEY) !== '0'; } catch (_) { /* preferenza facoltativa */ }

  function arma() {
    if (!acceso) return;
    try {
      if (!ctx) {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) return;
        ctx = new A();
        master = ctx.createGain();
        master.gain.value = 0.3;
        master.connect(ctx.destination);
        rumore = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = rumore.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (_) { ctx = null; }
  }

  function nota(f, f2, durata, vol, tipo = 'sine', dopo = 0) {
    const t = ctx.currentTime + dopo, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + durata);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + durata + 0.03);
  }

  function soffio(durata, vol, taglio, dopo = 0, tipo = 'lowpass') {
    const t = ctx.currentTime + dopo, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = rumore;
    f.type = tipo;
    f.frequency.value = taglio;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    s.connect(f).connect(g).connect(master);
    s.start(t, Math.random() * 0.4, durata + 0.05);
  }

  const S = {
    notifica() { nota(880, 880, 0.12, 0.5); nota(1318, 1318, 0.22, 0.45, 'sine', 0.09); },
    ragazzo() { nota(659, 659, 0.14, 0.35, 'triangle'); nota(784, 784, 0.14, 0.35, 'triangle', 0.1); nota(1046, 1046, 0.3, 0.35, 'triangle', 0.2); },
    invio() { nota(420, 760, 0.09, 0.4); },
    giu() { nota(330, 150, 0.28, 0.35, 'triangle'); },
    bloccato() { nota(140, 110, 0.12, 0.35, 'square'); nota(120, 90, 0.16, 0.3, 'square', 0.13); },
    timbro() { soffio(0.12, 1.1, 420); nota(120, 50, 0.16, 0.9); },
    morso() { for (let i = 0; i < 4; i++) soffio(0.07, 0.9, 1900, i * 0.13, 'bandpass'); },
    telefono() { for (let i = 0; i < 2; i++) { nota(1200, 1200, 0.09, 0.22, 'square', i * 0.36); nota(950, 950, 0.09, 0.22, 'square', i * 0.36 + 0.1); } },
    treno() { nota(466, 460, 0.8, 0.28, 'sawtooth'); nota(587, 580, 0.8, 0.22, 'sawtooth'); for (let i = 0; i < 6; i++) soffio(0.09, 0.4, 700, 0.9 + i * 0.22 - i * i * 0.008); },
    vittoria() { [523, 659, 784, 1046, 1318].forEach((f, i) => nota(f, f, 0.32, 0.32, 'triangle', i * 0.11)); },
    mezzanotte() { for (let i = 0; i < 3; i++) nota(262, 258, 0.9, 0.4, 'sine', i * 0.5); },
    no() { nota(196, 147, 0.2, 0.7, 'triangle'); soffio(0.06, 0.7, 500); }
  };

  function suona(nome) {
    if (!acceso || !ctx || !S[nome]) return;
    try { S[nome](); } catch (_) { /* il suono non ferma il gioco */ }
  }

  /* Il graffio continuo della penna sul foglio. */
  function penna(attiva) {
    if (!ctx) return;
    if (attiva && acceso && !graffio) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      s.buffer = rumore; s.loop = true;
      f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 1.4;
      g.gain.value = 0.12; l.frequency.value = 7; lg.gain.value = 0.1;
      l.connect(lg).connect(g.gain);
      s.connect(f).connect(g).connect(master);
      s.start(); l.start();
      graffio = [s, l];
    } else if (!attiva && graffio) {
      graffio.forEach((n) => n.stop());
      graffio = null;
    }
  }

  return {
    arma, suona, penna,
    acceso: () => acceso,
    cambia() {
      acceso = !acceso;
      try { localStorage.setItem(KEY, acceso ? '1' : '0'); } catch (_) { /* facoltativa */ }
      if (!acceso) penna(false);
      arma();
      return acceso;
    }
  };
})();
