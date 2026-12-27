/* Nove metri quadri: disegno, dita e pagine. Le regole stanno in regole.js, i testi in dati.js. */
(() => {
  'use strict';
  const D = window.DATI, R = window.REGOLE, S = window.SAGOME, ST = window.STANZE_IMG, suoni = window.SUONI, O = D.OGGETTI;
  const $ = (id) => document.getElementById(id), corpo = document.body, par = new URLSearchParams(location.search);
  const A = 160 * Math.SQRT1_2, B = 80, C = A;                 // come in _blender/stanza.py
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tela = $('tela'), c = tela.getContext('2d'), tela2 = document.createElement('canvas'), c2 = tela2.getContext('2d');
  const immagine = (n) => { const i = new Image(); i.decoding = 'async'; i.src = `img/${n}.webp?v=1`; i.onload = () => { sporco = true; }; return i; };
  let sporco = true;
  const atlante = immagine('atlante'), stanze = {};
  const stanza = (n) => stanze[n] || (stanze[n] = immagine('st_' + n));
  let s = null, fase = 'inizio', vista = { k: 1, x: 0, y: 0 }, preso = null, buio = 0, buioA = 0, dpr = 1, largo = 0, alto = 0, scossa = null;
  const euro = (v) => v.toLocaleString('it-IT').replace('-', '−') + ' €';
  const segno = (v, dopo = '') => (v > 0 ? '+' : '−') + Math.abs(v).toLocaleString('it-IT') + dopo;

  /* ---------------- vista */
  function misura() {
    const q = tela.getBoundingClientRect();
    dpr = Math.min(2.5, window.devicePixelRatio || 1); largo = q.width; alto = q.height;
    for (const t of [tela, tela2]) { t.width = Math.round(largo * dpr); t.height = Math.round(alto * dpr); }
    inquadra(); sporco = true;
  }
  function inquadra() {
    if (!s || !largo) return;
    const im = ST[s.stanza], tel = largo < 861 && innerHeight > innerWidth, inizio = fase === 'inizio';
    let x0 = 0, x1 = largo, y0 = tel ? 56 : 18, y1 = alto - (tel ? 30 : 46);
    if (inizio && !tel) { x1 = largo - Math.min(620, largo * 0.42); }
    if (inizio && tel) { y0 = 8; y1 = alto * 0.42; }
    const k = Math.min((x1 - x0) * 0.95 / im.l, (y1 - y0) / im.h, 1.05);
    if (!tel && !inizio) x0 = Math.max(x0, Math.min(230, largo - im.l * k - 14));   // lascia posto al cartello
    vista = { k, x: (x0 + x1) / 2 + (im.ox - im.l / 2) * k, y: (y0 + y1) / 2 + (im.oy - im.h / 2) * k };
  }
  const sx = (x, y) => vista.x + (y - x) * A * vista.k, sy = (x, y, z = 0) => vista.y + ((x + y) * B - z * C) * vista.k;
  function pianta(px, py, z = 0) {
    const u = (px - vista.x) / vista.k / A, v = ((py - vista.y) / vista.k + z * C) / B;
    return [(v - u) / 2, (v + u) / 2];
  }

  /* ---------------- disegno */
  const chiave = (id, r) => S[`${id}_${r}`] || S[`${id}_0`];
  const veste = (id) => fase !== 'notte' ? id : id === 'letto' ? 'letto_dorme' : id === 'sedia' && !s.tuoi.has('letto') ? 'sedia_dorme' : id;
  function sagoma(g, id, r, x, y, z, tipo) {
    const m = chiave(id, r)[tipo];
    if (!m) return;
    const q = tipo === 's' ? 2 : 1, k = vista.k;
    g.drawImage(atlante, m[0], m[1], m[2], m[3], sx(x, y) - m[4] * k, sy(x, y, z) - m[5] * k, m[2] * q * k, m[3] * q * k);
  }
  const rett = (id, p) => { const [w, d] = R.lati(id, p.r); return [p.x, p.y, p.x + w, p.y + d]; };
  const dietro = (b, a) => (b[2] <= a[0] && !(a[3] <= b[1])) || (b[3] <= a[1] && !(a[2] <= b[0]));
  function ordine(ids) {
    const q = ids.map((id) => [id, rett(id, s.posti[id])]), esce = [];
    while (q.length) {
      let i = q.findIndex((a) => !q.some((b) => b !== a && dietro(b[1], a[1])));
      if (i < 0) i = 0;
      esce.push(q.splice(i, 1)[0][0]);
    }
    return esce;
  }
  function rombo(g, x, y, w, d, z, tinta) {
    g.beginPath(); g.moveTo(sx(x, y), sy(x, y, z)); g.lineTo(sx(x, y + d), sy(x, y + d, z)); g.lineTo(sx(x + w, y + d), sy(x + w, y + d, z)); g.lineTo(sx(x + w, y), sy(x + w, y, z)); g.closePath();
    g.fillStyle = tinta; g.fill();
  }
  const gocce = Array.from({ length: 110 }, (_, i) => ({ x: (i * 0.6180339) % 1, y: (i * 0.3819) % 1, v: 0.55 + (i % 7) * 0.09, l: 10 + (i % 5) * 5 }));
  function pioggia(t) {
    const forte = !s || fase === 'inizio' ? 1 : Math.min(1, D.MESI[Math.max(0, s.mese)].pioggia / 24);
    c.lineWidth = 1.1 * dpr; c.strokeStyle = 'rgba(225,236,244,.3)'; c.beginPath();
    for (let i = 0; i < gocce.length * forte; i++) {
      const g = gocce[i], y = ((g.y + t * g.v) % 1.1) * alto, x = (((g.x - y / alto * 0.06) % 1 + 1) % 1) * largo;
      c.moveTo(x * dpr, y * dpr); c.lineTo((x - g.l * 0.16) * dpr, (y + g.l) * dpr);
    }
    c.stroke();
  }
  function vetro(g, t) {                                       // la pioggia sulla finestra vera, finché ce n'è una
    if (s.stanza !== 's55' && s.stanza !== 's54') return;
    const m = D.STANZE[s.stanza].d / 2, P = (y, z) => [sx(0, y), sy(0, y, z)];
    g.save(); g.beginPath();
    for (const [y0, y1] of [[m - 0.87, m - 0.04], [m + 0.04, m + 0.87]]) { const a = [P(y0, 1.28), P(y1, 1.28), P(y1, 2.62), P(y0, 2.62)]; a.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); }
    g.clip(); g.strokeStyle = 'rgba(240,248,255,.75)'; g.lineWidth = Math.max(0.8, 2.4 * vista.k); g.beginPath();
    for (let i = 0; i < 26; i++) {
      const o = gocce[i], y = m - 0.9 + o.x * 1.8, z = 2.7 - ((o.y + t * o.v * 1.3) % 1) * 1.5, [a, b] = P(y, z), [e, f] = P(y - 0.015, z - 0.13);
      g.moveTo(a, b); g.lineTo(e, f);
    }
    g.stroke(); g.restore();
  }
  const LUCI = { stufa: [0.5, 0.75, 0.45, 150, '255,120,40'], caldaia: [0.35, 0.85, 1.15, 60, '255,50,30'], franco: [0.5, 0.9, 0.9, 95, '110,255,170'], pc: [0.5, 0.6, 0.4, 110, '170,205,255'], albero: [0.5, 0.5, 0.7, 130, '255,205,90'], moka: [0.42, 0.5, 0.2, 60, '255,110,50'] };
  function disegna(ora) {
    const t = ora / 1000;
    if (!s || !largo) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
    const cielo = c.createLinearGradient(0, 0, 0, tela.height); cielo.addColorStop(0, '#5d6c77'); cielo.addColorStop(0.55, '#7f8e98'); cielo.addColorStop(1, '#4a5862'); c.fillStyle = cielo; c.fillRect(0, 0, tela.width, tela.height);
    pioggia(t);
    const g = c2, im = ST[s.stanza], k = vista.k, vivo = stanza(s.stanza);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tela2.width, tela2.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (vivo.complete && vivo.naturalWidth) g.drawImage(vivo, vista.x - im.ox * k, vista.y - im.oy * k, im.l * k, im.h * k);
    vetro(g, t);
    const via = new Set(preso ? [preso.id, ...R.sopraA(s, preso.id)] : []);
    const terra = ordine(Object.keys(s.posti).filter((id) => !s.posti[id].su && !via.has(id)));
    if (preso) {
      const st = D.STANZE[s.stanza], [w, d] = R.lati(preso.id, preso.r);
      for (let x = 0; x < st.w; x++) for (let y = 0; y < st.d; y++) if (!R.mappa(s, via).terra[x + ',' + y]) rombo(g, x + 0.04, y + 0.04, 0.92, 0.92, 0, 'rgba(255,255,255,.16)');
      if (preso.q && !preso.q.su) rombo(g, preso.q.x, preso.q.y, w, d, 0, 'rgba(60,220,130,.55)');
    }
    if (atlante.complete && atlante.naturalWidth) {
      for (const id of terra) { const p = s.posti[id]; sagoma(g, veste(id), p.r, p.x, p.y, 0, 's'); }
      const ombraPreso = preso && preso.q ? preso : null;
      if (ombraPreso && !preso.q.su) sagoma(g, preso.id, preso.r, preso.q.x, preso.q.y, 0, 's');
      // l'oggetto in mano, quando ha un posto, entra nell'ordine degli altri
      let inFila = terra.slice();
      if (preso && preso.q && !preso.q.su) { const a = [preso.q.x, preso.q.y, ...R.lati(preso.id, preso.r)]; a[2] += a[0]; a[3] += a[1]; const i = inFila.findIndex((id) => dietro(a, rett(id, s.posti[id]))); inFila.splice(i < 0 ? inFila.length : i, 0, '*'); }
      for (const id of inFila) {
        if (id === '*') { figura(g, preso.id, preso.r, preso.q.x, preso.q.y, 0.12, true); continue; }
        const p = s.posti[id], salto = scossa && scossa.id === id ? Math.sin((ora - scossa.t) / 28) * Math.max(0, 1 - (ora - scossa.t) / 260) * 0.05 : 0;
        sagoma(g, veste(id), p.r, p.x + salto, p.y - salto, 0, 'o');
        for (const q of R.sopraA(s, id).filter((n) => !via.has(n)).sort((a, b) => s.posti[a].x + s.posti[a].y - s.posti[b].x - s.posti[b].y)) {
          const u = s.posti[q], z = O[id].regge; sagoma(g, q, u.r, u.x, u.y, z, 's'); sagoma(g, q, u.r, u.x, u.y, z, 'o');
        }
        if (preso && preso.q && preso.q.su === id) { const z = O[id].regge, [w, d] = R.lati(preso.id, preso.r); rombo(g, preso.q.x, preso.q.y, w, d, z, 'rgba(60,220,130,.6)'); figura(g, preso.id, preso.r, preso.q.x, preso.q.y, z + 0.1, true); }
      }
      if (fase === 'notte' && !s.tuoi.has('letto') && !s.tuoi.has('sedia') && R.portaDi(s)) { const [x, y] = R.portaDi(s); sagoma(g, 'in_piedi', 0, x, y, 0, 's'); sagoma(g, 'in_piedi', 0, x, y, 0, 'o'); }
    }
    c.drawImage(tela2, 0, 0);
    if (buio > 0.01) notteFonda(t);

    if (preso && !preso.q) {                                   // in mano, senza un posto
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 0.82;
      const [w, d] = R.lati(preso.id, preso.r), [x, y] = pianta(preso.px, preso.py), a = x - w / 2, b = y - d / 2;
      rombo(c, a, b, w, d, 0, 'rgba(235,50,40,.4)'); figura(c, preso.id, preso.r, a, b, 0.12); c.globalAlpha = 1;
    }
  }
  function notteFonda(t) {
    const g = c, k = vista.k;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'multiply';
    const m = (v) => Math.round(255 - (255 - v) * buio); g.fillStyle = `rgb(${m(98)},${m(116)},${m(186)})`; g.fillRect(0, 0, largo, alto);
    g.globalCompositeOperation = 'lighter';
    for (const id in LUCI) if (s.posti[id]) {
      const p = s.posti[id], l = LUCI[id], z = l[2] + (p.su ? O[p.su].regge : 0), x = sx(p.x + l[0], p.y + l[1]), y = sy(p.x + l[0], p.y + l[1], z), r = l[3] * k, q = g.createRadialGradient(x, y, 0, x, y, r), forza = (sotto(x, y) === id ? 0.7 : 0.14) * buio;   // dietro un mobile la luce si vede appena
      q.addColorStop(0, `rgba(${l[4]},${forza})`); q.addColorStop(1, `rgba(${l[4]},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = 'source-over';
    if (s.posti.gennaro) { const p = s.posti.gennaro; for (let i = 0; i < 3; i++) { const f = fermo ? 0.3 + i * 0.25 : (t * 0.35 + i / 3) % 1; g.font = `800 ${(26 + 46 * f) * k + 5}px Archivo, sans-serif`; g.fillStyle = `rgba(255,255,255,${(1 - f) * buio})`; g.fillText('z', sx(p.x + 0.4, p.y + 0.5) + (f * 60 + i * 8) * k, sy(p.x + 0.4, p.y + 0.5, 0.8 + f * 1.3)); } }
  }
  function figura(g, id, r, x, y, z) {
    sagoma(g, id, r, x, y, z, 'o');
    const p = s.posti[id];
    if (p) for (const q of R.sopraA(s, id)) { let dx = s.posti[q].x - p.x, dy = s.posti[q].y - p.y; sagoma(g, q, s.posti[q].r, x + dx, y + dy, z + O[id].regge, 'o'); }
  }
  let ultimo = 0;
  function giro(ora) {
    requestAnimationFrame(giro);
    if (Math.abs(buioA - buio) > 0.005) { buio += (buioA - buio) * 0.06; sporco = true; } else buio = buioA;
    if (!sporco && (fermo || ora - ultimo < 30)) return;
    ultimo = ora; sporco = Boolean(scossa && ora - scossa.t < 300);
    if (!$('finale').hidden) return;
    disegna(fermo ? 0 : ora);
  }

  /* ---------------- dita */
  const punto = (e) => { const q = tela.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
  let maschera = null;
  function opaco(m, x, y) {                                    // il dito è davvero sulla figura?
    if (!maschera) {
      try { const t = document.createElement('canvas'); t.width = atlante.naturalWidth >> 2; t.height = atlante.naturalHeight >> 2; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(atlante, 0, 0, t.width, t.height); maschera = g.getImageData(0, 0, t.width, t.height); } catch (_) { maschera = { data: null }; }
    }
    if (!maschera.data) return true;
    const i = ((m[1] + y) >> 2) * maschera.width + ((m[0] + x) >> 2);
    return maschera.data[i * 4 + 3] > 60;
  }
  function sotto(px, py) {
    const fila = []; for (const id of ordine(Object.keys(s.posti).filter((n) => !s.posti[n].su))) { fila.push([id, 0]); for (const q of R.sopraA(s, id)) fila.push([q, O[id].regge]); }
    for (const largoDito of [0, 1]) for (const [id, z] of fila.slice().reverse()) {
      const p = s.posti[id], m = chiave(id, p.r).o, x = (px - sx(p.x, p.y)) / vista.k + m[4], y = (py - sy(p.x, p.y, z)) / vista.k + m[5];
      if (x < 0 || y < 0 || x >= m[2] || y >= m[3]) continue;
      if (opaco(m, x, y) || (largoDito && O[id].w * O[id].d >= 1 && Math.abs(x - m[2] / 2) < m[2] * 0.4 && Math.abs(y - m[3] / 2) < m[3] * 0.4)) return id;
    }
    return null;
  }
  function cerca() {                                           // posto sotto il dito: prima sui mobili, poi a terra
    const [w, d] = R.lati(preso.id, preso.r), prova = (z, su) => {
      const [x, y] = pianta(preso.px, preso.py, z), X = Math.round(x - w / 2), Y = Math.round(y - d / 2);
      if (Math.abs(X - (x - w / 2)) > 0.75 || Math.abs(Y - (y - d / 2)) > 0.75) return null;
      const ok = R.ciSta(s, preso.id, X, Y, preso.r);
      return ok && ok.su === su ? { x: X, y: Y, su } : null;
    };
    preso.q = null;
    if (O[preso.id].su) for (const id of ordine(Object.keys(s.posti).filter((n) => !s.posti[n].su && O[n].regge && n !== preso.id)).reverse()) { preso.q = prova(O[id].regge, id); if (preso.q) return; }
    preso.q = prova(0, null);
  }
  function muovi(e) {
    if (!preso || e.pointerId !== preso.dito) return;
    [preso.px, preso.py] = punto(e);
    preso.px += preso.dx; preso.py += preso.dy;
    if (!preso.mosso && Math.hypot(e.clientX - preso.x0, e.clientY - preso.y0) > 7) { preso.mosso = true; tela.classList.add('preso'); }
    cerca(); sporco = true;
  }
  function lascia(e) {
    if (!preso || e.pointerId !== preso.dito) return;
    const p = preso; tela.classList.remove('preso');
    if (!p.mosso) { preso = null; giraOgg(p.id); return; }
    if (e.type === 'pointercancel') { preso = null; sporco = true; return; }
    const g = p.q && R.metti(s, p.id, p.q.x, p.q.y, p.r);
    preso = null; sporco = true;
    if (g) suoni.posa();
    else {
      const q = tela.getBoundingClientRect(), im = ST[s.stanza], fuori = e.clientX > q.right || e.clientY > q.bottom || Math.abs(e.clientX - q.left - vista.x - (im.l / 2 - im.ox) * vista.k) > im.l * vista.k * 0.52;
      if (fuori && s.posti[p.id]) { R.togli(s, p.id); suoni.gira(); } else { suoni.no(); if (!s.posti[p.id]) dici('Lì non ci sta.'); }
    }
    corridoio();
  }
  function giraOgg(id) {
    if (O[id].fisso) { dici(id === 'scope' ? 'Le scope non si spostano. Il contratto più stabile della casa è il loro.' : 'Non toccare la caldaia.'); suoni.no(); }
    else if (O[id].w === O[id].d) { dici(`${O[id].nome}: ${O[id].serve}.`); suoni.prendi(); }
    else if (R.gira(s, id)) { suoni.gira(); corridoio(); }
    else { suoni.no(); dici('Per girarlo serve spazio. Quello che non hai.'); }
    scossa = { id, t: performance.now() }; sporco = true;
  }
  function prendi(id, e) {
    preso = { id, r: s.posti[id] ? s.posti[id].r : 0, dito: e.pointerId, x0: e.clientX, y0: e.clientY, mosso: false, q: null, dx: 0, dy: e.pointerType === 'mouse' ? 0 : -34 };   // dal vassoio il dito copre: si solleva un po'
    const p = s.posti[id];
    if (p) {                                                   // dalla stanza: resta nel punto in cui l'hai preso
      const [w, d] = R.lati(id, p.r), [a, b] = punto(e); preso.z = p.su ? O[p.su].regge : 0;
      preso.dx = sx(p.x + w / 2, p.y + d / 2) - a; preso.dy = sy(p.x + w / 2, p.y + d / 2, preso.z) - b;
    }
    muovi(e); suoni.prendi();
  }
  tela.addEventListener('pointerdown', (e) => {
    if (fase !== 'sistema' || preso) return;
    suoni.arma(); const id = sotto(...punto(e));
    if (!id) return;
    if (O[id].fisso) { giraOgg(id); return; }
    e.preventDefault(); prendi(id, e);
  });
  tela.addEventListener('pointermove', (e) => { if (!preso && fase === 'sistema' && e.pointerType === 'mouse') tela.style.cursor = sotto(...punto(e)) ? 'grab' : 'default'; });
  addEventListener('pointermove', muovi); addEventListener('pointerup', lascia); addEventListener('pointercancel', lascia);
  function giraPreso() {
    if (!preso || O[preso.id].w === O[preso.id].d) return;
    if (R.sopraA(s, preso.id).length) { dici('Prima togli quello che c\'è sopra.'); return; }
    preso.r = preso.r ? 0 : 1; cerca(); suoni.gira(); sporco = true;
  }
  addEventListener('keydown', (e) => { if (preso && (e.key === 'r' || e.key === 'R' || e.key === ' ')) { e.preventDefault(); giraPreso(); } });
  addEventListener('wheel', () => { const o = performance.now(); if (preso && o - (preso.ruota || 0) > 220) { preso.ruota = o; giraPreso(); } }, { passive: true });
  addEventListener('contextmenu', (e) => { if (preso) { e.preventDefault(); giraPreso(); } });

  /* ---------------- pagine */
  let zitto = 0;
  function dici(t) { $('aiuto').textContent = t; clearTimeout(zitto); zitto = setTimeout(() => { $('aiuto').textContent = ''; }, 3600); }
  const el = (tag, cls, testo) => { const n = document.createElement(tag); if (cls) n.className = cls; if (testo !== undefined) n.textContent = testo; return n; };
  function volto(n, cls = '') {
    const v = el('span', 'volto ' + cls); v.setAttribute('aria-hidden', 'true');
    if (n < 0) { v.classList.add('ufficio'); v.textContent = '€'; } else { v.style.setProperty('--vx', (n % 3) * 50 + '%'); v.style.setProperty('--vy', Math.floor(n / 3) * 50 + '%'); }
    return v;
  }
  function tasti(...lista) {
    $('azioni').replaceChildren(...lista.map(([t, f, cls]) => { const b = el('button', 'tasto ' + (cls || ''), t); b.type = 'button'; b.addEventListener('click', () => { suoni.arma(); f(); }); return b; }));
  }
  function pagina(...n) { $('pagina').replaceChildren(...n); $('pagina').scrollTop = 0; }
  function vai(f) { fase = f; corpo.dataset.fase = f; sporco = true; }
  function barra() {
    const m = R.mese(s), q = Math.round(m.affitto / D.STIPENDIO * 100);
    $('b-mese').textContent = m.mese; $('b-conto').textContent = euro(s.conto); $('b-conto').className = s.conto < 0 ? 'rosso' : '';
    $('b-pioggia').textContent = s.pioggia + ' giorni'; const b = $('b-morale').firstElementChild; b.style.width = s.morale + '%'; b.style.background = s.morale > 50 ? 'var(--verde)' : s.morale > 22 ? '#c98a12' : 'var(--rosso)';
    $('b-morale').setAttribute('role', 'img'); $('b-morale').setAttribute('aria-label', `${s.morale} su 100`);
    $('c-titolo').textContent = m.titolo; $('c-prezzo').textContent = m.affitto + ' €'; $('c-quota').textContent = q === 33 ? 'un terzo dello stipendio' : q > 50 ? 'più di metà stipendio' : `il ${q}% dello stipendio`;
    $('c-bollini').replaceChildren(...m.bollini.map((t) => el('span', '', t)));
  }
  function voce(v) {
    const chi = D.CHI[v.da], n = el('article', 'voce'), t = el('div', 'chi');
    t.append(volto(chi.volto), el('strong', '', chi.nome)); n.append(t, el('p', '', v.t)); return n;
  }

  function nuovoMese() {
    R.comincia(s); stanza(s.stanza); if (D.MESI[s.mese + 1]) stanza(D.MESI[s.mese + 1].stanza);
    buioA = 0; vai('voci'); misura(); barra(); suoni.pioggia(R.mese(s).pioggia / 24 * 0.32);
    let i = 0; const box = el('div'); pagina(box);
    const avanti = () => {
      [...box.children].forEach((n) => n.classList.add('vecchia'));
      const n = voce(s.voci[i++]); box.append(n); suoni.voce(); n.scrollIntoView({ block: 'nearest' });
      tasti(i < s.voci.length ? ['Avanti', avanti] : [s.stanza === 'trolley' ? 'Fai la valigia' : s.mese ? 'Risistema la stanza' : 'Sistema la stanza', sistema]);
      $('azioni').firstElementChild.focus({ preventScroll: true });
    };
    avanti();
  }
  function sistema() {
    vai('sistema'); corridoio();
    if (s.mese === 0) dici('Trascina i mobili nella stanza. Un tocco per girarli.');
    else if (s.mese === 1) dici('Le cose piccole stanno anche sopra i mobili. Pure sul letto, poi però ci dormi.');
    else if (s.stanza === 'trolley') dici('Sei caselle. Dieci mesi.');
  }
  function miniatura(id) {
    const t = document.createElement('canvas'), g = t.getContext('2d'), m = chiave(id, 0).o; t.width = 260; t.height = 168;
    const k = Math.min(250 / m[2], 160 / m[3], 0.85), f = () => g.drawImage(atlante, m[0], m[1], m[2], m[3], 130 - m[2] * k / 2, 84 - m[3] * k / 2, m[2] * k, m[3] * k);
    if (atlante.complete && atlante.naturalWidth) f(); else atlante.addEventListener('load', f, { once: true });
    return t;
  }
  function corridoio() {
    if (fase !== 'sistema') return;
    const fuori = R.inCorridoio(s), n = el('div', 'corridoio'), val = s.stanza === 'trolley';
    if (fuori.length) {
      n.append(el('h3', '', val ? 'Da mettere in valigia' : 'In corridoio'), el('p', '', 'Trascina nella stanza, o tocca per metterlo dove c\'è posto.'.replace('nella stanza', val ? 'dentro' : 'nella stanza')));
      const u = el('ul', 'roba');
      for (const id of fuori) {
        const li = el('li'), b = el('button'), o = O[id], costo = o.perso || o.manca, pezzi = [];
        b.type = 'button'; b.append(miniatura(id), el('strong', '', o.nome), el('small', '', o.serve));
        if (id === 'letto') pezzi.push('−7 morale'); else if (costo[0] && !val) pezzi.push(`${segno(costo[0])} morale`);
        if (costo[1] && !val) pezzi.push(segno(costo[1], ' €'));
        if (pezzi.length) b.append(el('em', '', 'Fuori: ' + pezzi.join(', ')));
        b.addEventListener('pointerdown', (e) => {
          if (e.button || preso) return;
          const x = e.clientX, y = e.clientY, verso = innerWidth < 861 && innerHeight > innerWidth;
          const via = (f) => { if (f.pointerId !== e.pointerId) return; const dx = f.clientX - x, dy = f.clientY - y; if (verso ? dy < -9 && Math.abs(dy) > Math.abs(dx) * 0.7 : Math.hypot(dx, dy) > 8) { fine(); b.dataset.preso = 1; prendi(id, f); preso.mosso = true; tela.classList.add('preso'); } };
          const fine = () => { removeEventListener('pointermove', via); removeEventListener('pointerup', fine); removeEventListener('pointercancel', fine); };
          addEventListener('pointermove', via); addEventListener('pointerup', fine); addEventListener('pointercancel', fine);
        });
        b.addEventListener('dragstart', (e) => e.preventDefault());
        b.addEventListener('click', () => {
          if (b.dataset.preso) { delete b.dataset.preso; return; }
          suoni.arma(); const q = R.trova(s, id);
          if (q) { R.metti(s, id, ...q); suoni.posa(); scossa = { id, t: performance.now() }; corridoio(); } else { suoni.no(); dici('Non ci sta. Sposta qualcosa, o abituati a perderlo.'); }
          sporco = true;
        });
        li.append(b); u.append(li);
      }
      n.append(u);
    } else n.append(el('p', 'vuoto', val ? 'Ci sta tutto. Non è una bella notizia: vuol dire che possiedi poco.' : ['Ci sta tutto. Se trattieni il respiro.', 'Tutto dentro. Tu, un po\' meno.', 'Non avanza una casella. Nemmeno per te.'][s.mese % 3]));
    pagina(n);
    tasti([val ? 'Chiudi la valigia' : 'Chiudi la porta', () => {
      if (!R.inCorridoio(s).length || corpo.dataset.sicuro === String(R.inCorridoio(s).length + s.mese * 100)) { notte(); return; }
      corpo.dataset.sicuro = String(R.inCorridoio(s).length + s.mese * 100);
      const k = R.inCorridoio(s).length; $('azioni').firstElementChild.textContent = val ? `Lascia qui ${k === 1 ? 'una cosa' : k + ' cose'} e chiudi` : `Chiudi e lascia fuori ${k === 1 ? 'una cosa' : k + ' cose'}`;
    }]);
    delete corpo.dataset.sicuro; sporco = true;
  }
  function tabella(titolo, righe, somma, dopo) {
    const t = el('table', 'cedolino'); t.append(el('caption', '', titolo));
    const riga = (a, b, cls) => { const r = t.insertRow(); if (cls) r.className = cls; r.insertCell().textContent = a; const q = r.insertCell(); q.textContent = b === 0 ? '0' + dopo : segno(b, dopo); q.className = b < 0 ? 'meno' : b > 0 ? 'piu' : ''; };
    righe.forEach(([a, b]) => riga(a, b)); riga(somma[0], somma[1], 'somma'); return t;
  }
  function notte() {
    const m = R.mese(s), e = R.chiudi(s), n = []; suoni.porta(); if (s.tuoi.has('gennaro')) suoni.russa();
    vai('notte'); buioA = s.stanza === 'trolley' ? 0.35 : 1; $('aiuto').textContent = ''; barra();
    for (const id of e.fuori) n.push(el('p', 'perso', O[id].fuori));
    const tab = [tabella('Soldi', e.soldi, ['Questo mese', e.dS], ' €'), tabella('Morale', e.animo, ['Questo mese', e.dA], '')], p = el('p', 'conta'); p.append('Parole dette a voce fuori da scuola: ', el('strong', '', String(m.parole[0])), `. Di cui ${m.parole[1]}.`);
    const g = el('div', 'messaggio'), q = el('div'); q.append(el('strong', '', 'Il Prof di ruolo'), el('p', '', m.prof)); g.append(volto(7, 'piccolo'), q); n.push(g, p, ...tab);
    pagina(...n);
    const poi = () => m.scelta ? scelta(m.scelta) : dopo();
    tasti([s.mese === D.MESI.length - 1 ? 'Torna a casa' : m.scelta ? 'Avanti' : 'Mese nuovo', poi]);
  }
  function scelta(k) {
    const n = el('div', 'scelta voce'); n.append(el('h3', '', k.titolo), el('p', '', k.testo)); n.style.display = 'block'; pagina(n);
    const fa = (q) => () => { const t = R.scegli(s, q); barra(); suoni.timbro(); const e = el('div', 'scelta voce'); e.style.display = 'block'; e.append(el('h3', '', k[q][0].replace(/ \(.*/, '')), el('p', '', t)); pagina(e); tasti(['Mese nuovo', dopo]); };
    tasti([k.a[0], fa('a')], [k.b[0], fa('b'), 'chiaro']);
  }
  function dopo() { if (s.mese < D.MESI.length - 1) nuovoMese(); else fine(); }

  const KEY = 'meucci-novemetri-finali';
  const visti = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (_) { return new Set(); } };
  function fine() {
    const f = R.finale(s), d = D.FINALI[f], v = visti(); v.add(f); try { localStorage.setItem(KEY, JSON.stringify([...v])); } catch (_) { /* senza album */ }
    vai('fine'); suoni.pioggia(f === 'punti' ? 0 : 0.2); suoni.fine();
    const F = $('finale'), im = el('img'), t = el('div', 'testo'), num = el('div', 'numeri'), al = el('ul', 'album'), b = el('button', 'tasto', 'Accetta la nuova supplenza');
    im.src = `img/fine_${f}.webp?v=1`; im.alt = d.nome;
    for (const [a, q] of [['sul conto', euro(s.conto)], ['di morale', `${s.morale} su 100`], ['di pioggia', s.pioggia + ' giorni'], ['in corridoio', s.persi.length + (s.persi.length === 1 ? ' cosa' : ' cose')]]) { const x = el('div'); x.append(el('strong', '', q), a); num.append(x); }
    for (const k in D.FINALI) al.append(el('li', v.has(k) ? 'visto' : '', v.has(k) ? D.FINALI[k].nome : '???'));
    b.type = 'button'; b.addEventListener('click', () => { F.hidden = true; s = R.nuova(); nuovoMese(); });
    t.append(el('h2', '', d.nome), el('p', '', d.testo(s)), el('p', 'coda', d.coda), num, b, al, el('p', 'firma', 'Realizzato dal Prof. Rossano Bella'));
    F.replaceChildren(im, t); F.hidden = false; F.scrollTop = 0; b.focus({ preventScroll: true });
  }

  /* ---------------- avvio */
  function vetrina() {                                         // dietro la copertina c'è una stanza già arredata
    s = R.nuova(); for (let i = 0; i < 3; i++) { R.comincia(s); for (const id of R.inCorridoio(s)) { const q = R.trova(s, id); if (q) R.metti(s, id, ...q); } }
  }
  vetrina(); addEventListener('resize', misura); new ResizeObserver(misura).observe($('scena')); misura(); requestAnimationFrame(giro);
  const b = $('suoni'); b.setAttribute('aria-pressed', suoni.acceso);
  b.addEventListener('click', () => { b.setAttribute('aria-pressed', suoni.cambia()); if (s && fase !== 'inizio') suoni.pioggia(R.mese(s).pioggia / 24 * 0.32); });
  $('comincia').addEventListener('click', () => { suoni.arma(); s = R.nuova(); nuovoMese(); });
  if (par.has('mese')) {                                       // prove: ?mese=6 salta avanti sistemando da solo
    s = R.nuova(); const n = Number(par.get('mese'));
    for (let i = 0; i < n - 1; i++) { R.comincia(s); for (const id of R.inCorridoio(s)) { const q = R.trova(s, id); if (q) R.metti(s, id, ...q); } R.chiudi(s); if (R.mese(s).scelta) R.scegli(s, 'b'); }
    nuovoMese();
  }
  window.__gioco = { get s() { return s; }, get fase() { return fase; }, get vista() { return vista; }, sx, sy, R, fine, corridoio };
})();
