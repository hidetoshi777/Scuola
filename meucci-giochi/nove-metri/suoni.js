/* Suoni sintetizzati: partono solo dopo il primo tocco. La pioggia non smette mai, come là. */
window.SUONI = (() => {
  'use strict';
  const KEY = 'meucci-novemetri-suoni';
  let acceso = true, ctx = null, master = null, rumore = null, piove = null;
  try { acceso = localStorage.getItem(KEY) !== '0'; } catch (_) { /* preferenza facoltativa */ }
  function arma() {
    if (!acceso) return;
    try {
      if (!ctx) {
        const A = window.AudioContext || window.webkitAudioContext;
        if (!A) return;
        ctx = new A(); master = ctx.createGain(); master.gain.value = 0.3; master.connect(ctx.destination);
        rumore = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = rumore.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();
        piove = ctx.createGain(); piove.gain.value = 0;
        s.buffer = rumore; s.loop = true; f.type = 'lowpass'; f.frequency.value = 2600; f2.type = 'highpass'; f2.frequency.value = 500;
        s.connect(f).connect(f2).connect(piove).connect(master); s.start();
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (_) { ctx = null; }
  }
  function nota(f, f2, durata, vol, tipo = 'sine', dopo = 0) {
    const t = ctx.currentTime + dopo, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + durata);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    o.connect(g).connect(master); o.start(t); o.stop(t + durata + 0.03);
  }
  function soffio(durata, vol, taglio, dopo = 0, tipo = 'lowpass') {
    const t = ctx.currentTime + dopo, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = rumore; f.type = tipo; f.frequency.value = taglio;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    s.connect(f).connect(g).connect(master); s.start(t, Math.random(), durata + 0.05);
  }
  const S = {
    prendi() { nota(300, 420, 0.07, 0.25, 'triangle'); },
    posa() { soffio(0.1, 0.9, 380); nota(110, 60, 0.12, 0.7); },
    gira() { soffio(0.16, 0.35, 900, 0, 'bandpass'); },
    no() { nota(150, 115, 0.12, 0.3, 'square'); },
    voce() { nota(620, 700, 0.07, 0.25, 'triangle'); nota(780, 720, 0.09, 0.22, 'triangle', 0.08); },
    porta() { nota(240, 170, 0.5, 0.12, 'sawtooth'); soffio(0.22, 1.3, 300, 0.42); nota(85, 40, 0.3, 1.0, 'sine', 0.42); },
    russa() { for (let i = 0; i < 2; i++) { soffio(0.7, 0.5, 260, 0.9 + i * 1.5); nota(72, 95, 0.6, 0.35, 'sawtooth', 0.9 + i * 1.5); } },
    timbro() { soffio(0.12, 1.1, 420); nota(120, 50, 0.16, 0.9); },
    fine() { [392, 440, 392, 330, 294].forEach((f, i) => nota(f, f, 0.45, 0.3, 'triangle', i * 0.24)); }
  };
  const api = { arma, get acceso() { return acceso; },
    pioggia(v) { if (acceso && ctx && piove) piove.gain.setTargetAtTime(v, ctx.currentTime, 0.6); },
    cambia() { acceso = !acceso; try { localStorage.setItem(KEY, acceso ? '1' : '0'); } catch (_) { /* pazienza */ } if (acceso) { arma(); if (master) master.gain.value = 0.3; } else if (master) master.gain.value = 0; return acceso; } };
  for (const k in S) api[k] = () => { if (!acceso) return; arma(); if (ctx) try { S[k](); } catch (_) { /* il gioco va avanti muto */ } };
  return api;
})();
