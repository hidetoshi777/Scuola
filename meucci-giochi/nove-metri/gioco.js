/* Nove metri quadri: disegno, dita e pagine. Le regole stanno in regole.js, i testi in dati.js. */
(() => {
  'use strict';
  /* Il browser può tenere in memoria la pagina di una versione precedente e prendere i file nuovi: allora la si ricarica, una volta sola. */
  if (['bivio', 'convoca', 'lente', 'barra', 'finale', 'togli', 'cestino'].some((id) => !document.getElementById(id))) {
    if (!/[?&]nuova=/.test(location.search)) location.replace(location.pathname + '?nuova=' + Date.now());
    return;
  }
  const D = window.DATI, R = window.REGOLE, S = window.SAGOME, ST = window.STANZE_IMG, suoni = window.SUONI, O = D.OGGETTI;
  const $ = (id) => document.getElementById(id), corpo = document.body, par = new URLSearchParams(location.search);
  const A = 160 * Math.SQRT1_2, B = 80, C = A;                 // come in _blender/stanza.py
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tela = $('tela'), c = tela.getContext('2d'), tela2 = document.createElement('canvas'), c2 = tela2.getContext('2d');
  const immagine = (n) => { const i = new Image(); i.decoding = 'async'; i.src = `img/${n}.webp?v=2`; i.onload = () => { sporco = true; }; return i; };
  let sporco = true;
  const atlante = immagine('atlante'), stanze = {};
  const stanza = (n) => stanze[n] || (stanze[n] = immagine('st_' + n));
  let parte = 'arancino', s = null, fase = 'inizio', vista = null, meta = { k: 1, x: 0, y: 0 }, zoom = { z: 1, x: 0, y: 0 }, preso = null, scelto = null, buio = 0, buioA = 0, dpr = 1, largo = 0, alto = 0, scossa = null;
  const euro = (v) => v.toLocaleString('it-IT').replace('-', '−') + ' €';
  const segno = (v, dopo = '') => (v > 0 ? '+' : '−') + Math.abs(v).toLocaleString('it-IT') + dopo;

  /* ---------------- vista */
  function misura() {
    const q = tela.getBoundingClientRect();
    dpr = Math.min(innerWidth < 861 ? 2 : 2.5, window.devicePixelRatio || 1); largo = q.width; alto = q.height;
    for (const t of [tela, tela2]) { t.width = Math.round(largo * dpr); t.height = Math.round(alto * dpr); }
    inquadra(); sporco = true;
  }
  const telefono = () => largo < 861 && innerHeight > innerWidth;
  function inquadra(subito) {
    if (!s || !largo) return;
    const im = ST[s.stanza], tel = telefono(), fuoriGioco = fase === 'inizio';
    let x0 = 0, x1 = largo, y0 = 18, y1 = alto - 46, k;
    if (fuoriGioco && !tel) x1 = largo - Math.min(620, largo * 0.42);
    if (fuoriGioco && tel) { y0 = 8; y1 = alto * 0.42; }
    if (tel && !fuoriGioco) {                                  // telefono: la stanza prende tutta la larghezza, il foglio ci scorre sopra
      const base = $('scena').getBoundingClientRect().top, foglio = $('foglio');
      y0 = $('cartello').getBoundingClientRect().bottom - base + 4; y1 = alto - foglio.offsetHeight - 4;
      k = Math.min(largo * 1.05 / im.l, (alto - y0 - 185) / im.h);
      const h = im.h * k; if (y1 - y0 < h) y1 = y0 + h; else y1 = Math.min(y1, y0 + h + (y1 - y0 - h) * 0.9);
      corpo.style.setProperty('--foglio', foglio.offsetHeight + 'px');
    } else k = Math.min((x1 - x0) * 0.95 / im.l, (y1 - y0) / im.h, 1.05);
    if (!tel && !fuoriGioco) x0 = Math.max(x0, Math.min(230, largo - im.l * k - 14));   // lascia posto al cartello
    meta = { k: k * zoom.z, x: zoom.x + zoom.z * ((x0 + x1) / 2 + (im.ox - im.l / 2) * k), y: zoom.y + zoom.z * ((y0 + y1) / 2 + (im.oy - im.h / 2) * k) };
    if (subito || !vista || fermo) vista = { ...meta };
    sporco = true;
  }
  function ingrandisci(z, cx, cy) {
    z = Math.max(1, Math.min(2.6, z));
    zoom.x = cx - (cx - zoom.x) * z / zoom.z; zoom.y = cy - (cy - zoom.y) * z / zoom.z; zoom.z = z; limiti();
  }
  function limiti() {
    zoom.x = Math.min(0, Math.max(largo * (1 - zoom.z), zoom.x)); zoom.y = Math.min(0, Math.max(alto * (1 - zoom.z), zoom.y));
    $('lente').textContent = zoom.z > 1.02 ? '−' : '+'; $('lente').setAttribute('aria-label', zoom.z > 1.02 ? 'Stanza intera' : 'Ingrandisci la stanza');
  }
  const sx = (x, y) => vista.x + (y - x) * A * vista.k, sy = (x, y, z = 0) => vista.y + ((x + y) * B - z * C) * vista.k;
  function pianta(px, py, z = 0) {
    const u = (px - vista.x) / vista.k / A, v = ((py - vista.y) / vista.k + z * C) / B;
    return [(v - u) / 2, (v + u) / 2];
  }

  /* ---------------- disegno */
  const chiave = (id, r) => S[`${id}_${r}`] || S[`${id}_0`];
  const dormeSulLetto = () => s.posti.letto && !s.posti.mamma;
  const veste = (id) => id === 'valigia' && s.parte === 'arancina' ? 'valigia_pmo' : fase !== 'notte' ? id : id === 'letto' && dormeSulLetto() ? 'letto_dorme' : id === 'sedia' && !dormeSulLetto() ? 'sedia_dorme' : id;
  const assente = (id) => fase === 'notte' && (id === 'collegio' || id === 'comitiva');   // di notte se ne sono andati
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
  const gocce = Array.from({ length: 110 }, (_, i) => ({ x: (i * 0.6180339) % 1, y: Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1, v: 0.55 + (i % 7) * 0.09, l: 10 + (i % 5) * 5 }));
  function pioggia(t) {
    const forte = !s || fase === 'inizio' ? 1 : Math.min(1, R.piove(s) / 24);
    c.lineWidth = 1.1 * dpr; c.strokeStyle = 'rgba(225,236,244,.3)'; c.beginPath();
    for (let i = 0; i < gocce.length * forte; i++) {
      const g = gocce[i], y = ((g.y + t * g.v) % 1.1) * alto, x = (((g.x - y / alto * 0.06) % 1 + 1) % 1) * largo;
      c.moveTo(x * dpr, y * dpr); c.lineTo((x - g.l * 0.16) * dpr, (y + g.l) * dpr);
    }
    c.stroke();
  }
  function neve(t) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < gocce.length; i++) {
      const g = gocce[i], y = ((g.y + t * g.v * 0.13) % 1.05) * alto, x = ((g.x + Math.sin(t * 0.6 + i) * 0.012 + 1) % 1) * largo, l = (1 + (i % 4) * 0.7) * dpr;
      c.beginPath(); c.arc(x * dpr, y * dpr, l, 0, 7); c.fill();
    }
  }
  function goccia(g, t) {                                      // la perdita dal soffitto
    if (!s.goccia) return;
    const [x, y] = s.goccia, preso_ = Boolean(s.posti.secchio), fondo = preso_ ? 0.5 : 0, f = fermo ? 0.6 : (t * 0.8) % 1, z = 3 - (3 - fondo) * f * f, a = sx(x + 0.5, y + 0.5);
    if (!preso_) { g.lineWidth = 2.5; g.strokeStyle = `rgba(120,205,255,${0.6 + 0.4 * Math.sin(t * 5)})`; g.beginPath(); g.ellipse(a, sy(x + 0.5, y + 0.5), 62 * vista.k, 44 * vista.k, 0, 0, 7); g.stroke(); rombo(g, x + 0.04, y + 0.04, 0.92, 0.92, 0, 'rgba(90,190,255,.35)'); }
    g.fillStyle = '#d9f1ff'; g.strokeStyle = '#3d86b0'; g.lineWidth = 1; g.beginPath(); g.ellipse(a, sy(x + 0.5, y + 0.5, z), 7 * vista.k + 1, 12 * vista.k + 2, 0, 0, 7); g.fill(); g.stroke();
  }
  function vetro(g, t) {                                       // la pioggia sulla finestra vera, finché ce n'è una
    if ((s.stanza !== 's55' && s.stanza !== 's54') || (s.mese >= 0 && R.nevica(s))) return;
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
    if (!s || !largo || !vista) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
    const cielo = c.createLinearGradient(0, 0, 0, tela.height); cielo.addColorStop(0, '#5d6c77'); cielo.addColorStop(0.55, '#7f8e98'); cielo.addColorStop(1, '#4a5862'); c.fillStyle = cielo; c.fillRect(0, 0, tela.width, tela.height);
    if (s.mese >= 0 && fase !== 'inizio' && R.nevica(s)) neve(t); else pioggia(t);
    const g = c2, im = ST[s.stanza], k = vista.k, vivo = stanza(s.stanza);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, tela2.width, tela2.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (vivo.complete && vivo.naturalWidth) g.drawImage(vivo, vista.x - im.ox * k, vista.y - im.oy * k, im.l * k, im.h * k);
    vetro(g, t);
    const via = new Set(preso ? [preso.id, ...R.sopraA(s, preso.id)] : []);
    const terra = ordine(Object.keys(s.posti).filter((id) => !s.posti[id].su && !via.has(id) && !assente(id)));
    if (preso) {
      const st = D.STANZE[s.stanza], [w, d] = R.lati(preso.id, preso.r);
      for (let x = 0; x < st.w; x++) for (let y = 0; y < st.d; y++) if (!R.mappa(s, via).terra[x + ',' + y]) rombo(g, x + 0.04, y + 0.04, 0.92, 0.92, 0, 'rgba(255,255,255,.16)');
      if (preso.q && !preso.q.su) rombo(g, preso.q.x, preso.q.y, w, d, 0, 'rgba(60,220,130,.55)');
    }
    if (scelto && s.posti[scelto] && !preso && !s.posti[scelto].su) { const p = s.posti[scelto], [w, d] = R.lati(scelto, p.r); rombo(g, p.x, p.y, w, d, 0, 'rgba(255,255,255,.5)'); }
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
          const u = s.posti[q], z = O[id].regge; sagoma(g, veste(q), u.r, u.x, u.y, z, 's'); sagoma(g, veste(q), u.r, u.x, u.y, z, 'o');
        }
        if (preso && preso.q && preso.q.su === id) { const z = O[id].regge, [w, d] = R.lati(preso.id, preso.r); rombo(g, preso.q.x, preso.q.y, w, d, z, 'rgba(60,220,130,.6)'); figura(g, preso.id, preso.r, preso.q.x, preso.q.y, z + 0.1, true); }
      }
      if (fase === 'notte' && !dormeSulLetto() && !s.posti.sedia && s.stanza !== 'trolley' && R.portaDi(s)) { const [x, y] = R.portaDi(s); sagoma(g, 'in_piedi', 0, x, y, 0, 's'); sagoma(g, 'in_piedi', 0, x, y, 0, 'o'); }
    }
    postoTogli(); goccia(g, t);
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
      const p = s.posti[id], l0 = LUCI[id], l = p.r && O[id].giri ? [l0[1], 1 - l0[0], ...l0.slice(2)] : l0, z = l[2] + (p.su ? O[p.su].regge : 0), x = sx(p.x + l[0], p.y + l[1]), y = sy(p.x + l[0], p.y + l[1], z), r = l[3] * k, q = g.createRadialGradient(x, y, 0, x, y, r), forza = (sotto(x, y) === id ? 0.7 : 0.14) * buio;   // dietro un mobile la luce si vede appena
      q.addColorStop(0, `rgba(${l[4]},${forza})`); q.addColorStop(1, `rgba(${l[4]},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = 'source-over';
    if (s.posti.gennaro) { const p = s.posti.gennaro; for (let i = 0; i < 3; i++) { const f = fermo ? 0.3 + i * 0.25 : (t * 0.35 + i / 3) % 1; g.font = `800 ${(26 + 46 * f) * k + 5}px Archivo, sans-serif`; g.fillStyle = `rgba(255,255,255,${(1 - f) * buio})`; g.fillText('z', sx(p.x + 0.4, p.y + 0.5) + (f * 60 + i * 8) * k, sy(p.x + 0.4, p.y + 0.5, 0.8 + f * 1.3)); } }
  }
  function figura(g, id, r, x, y, z) {
    sagoma(g, veste(id), r, x, y, z, 'o');
    const p = s.posti[id];
    if (p) for (const q of R.sopraA(s, id)) { let dx = s.posti[q].x - p.x, dy = s.posti[q].y - p.y, rq = s.posti[q].r; if (p.r % 2 !== r % 2) { [dx, dy] = [dy, dx]; if (O[q].w !== O[q].d) rq = rq ? 0 : 1; } sagoma(g, veste(q), rq, x + dx, y + dy, z + O[id].regge, 'o'); }
  }
  let ultimo = 0;
  function giro(ora) {
    requestAnimationFrame(giro);
    if (Math.abs(buioA - buio) > 0.005) { buio += (buioA - buio) * 0.06; sporco = true; } else buio = buioA;
    if (vista && (Math.abs(vista.x - meta.x) + Math.abs(vista.y - meta.y) > 0.4 || Math.abs(vista.k - meta.k) > 0.0008)) { for (const q in vista) vista[q] += (meta[q] - vista[q]) * 0.16; sporco = true; }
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
  function cerca() {                                           // posto sotto il dito: prima sui mobili, poi a terra; il verso lo sceglie il muro vicino
    const prova = (z, su, r) => {
      const [w, d] = R.lati(preso.id, r), [x, y] = pianta(preso.px, preso.py, z), st = D.STANZE[s.stanza], dentro = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
      const X = su ? Math.round(x - w / 2) : dentro(x - w / 2, st.w - w), Y = su ? Math.round(y - d / 2) : dentro(y - d / 2, st.d - d), largo_ = su ? 0.75 : 1.3;   // un po' oltre il bordo si aggancia lo stesso
      if (Math.abs(X - (x - w / 2)) > largo_ || Math.abs(Y - (y - d / 2)) > largo_) return null;
      const ok = R.ciSta(s, preso.id, X, Y, r);
      return ok && ok.su === su ? { x: X, y: Y, su, r } : null;
    };
    const o = O[preso.id], lungo = o.w !== o.d, versi = (z) => { if (!lungo || preso.mano) return [preso.r]; const [x, y] = pianta(preso.px, preso.py, z), r = R.versoLungo(s, preso.id, x, y, preso.r); return [r, r ? 0 : 1]; };
    preso.q = null;
    if (preso.fuori) return;
    if (o.su) for (const id of ordine(Object.keys(s.posti).filter((n) => !s.posti[n].su && O[n].regge && n !== preso.id)).reverse()) {
      const piano = s.posti[id].r, altri = lungo && !preso.mano ? [piano, piano ? 0 : 1] : [preso.r];
      for (const r of altri) if (!preso.q) preso.q = prova(O[id].regge, id, r);
      if (preso.q) break;
    }
    if (!preso.q) for (const r of versi(0)) if (!preso.q) preso.q = prova(0, null, r);
    if (preso.q) preso.r = preso.q.r; else if (lungo && !preso.mano) preso.r = versi(0)[0];
    if (preso.q && o.giri && !preso.mano) {                    // la sedia guarda la scrivania, Franco guarda te
      const prima = s.posti[preso.id]; s.posti[preso.id] = { ...preso.q }; R.orienta(s); preso.r = s.posti[preso.id].r;
      if (prima) s.posti[preso.id] = prima; else delete s.posti[preso.id];
    }
  }
  /* Un tocco su un mobile lo sceglie: compare «Togli». Trascinandolo, il foglio diventa il corridoio in cui lasciarlo. */
  function scegli(id) { scelto = id; $('togli').hidden = !id; if (id) $('togli').setAttribute('aria-label', 'Togli ' + R.dico(s, O[id].nome)); sporco = true; }
  function via_(id) {
    if (!s.posti[id] || O[id].fisso || fase !== 'sistema') return;
    const n = 1 + R.sopraA(s, id).length; R.togli(s, id); scegli(null); suoni.gira(); corridoio();
    dici(n > 1 ? `Di nuovo fuori, con quello che c'era sopra.` : `${R.dico(s, O[id].nome)}: di nuovo fuori.`);
  }
  const sulFoglio = (e) => { const q = $('foglio').getBoundingClientRect(); return e.clientX >= q.left && e.clientY >= q.top; };
  function postoTogli() {
    if (!scelto || !s.posti[scelto]) return;
    const p = s.posti[scelto], [w, d] = R.lati(scelto, p.r), b = $('togli'), m = chiave(veste(scelto), p.r).o, z = p.su ? O[p.su].regge : 0;
    const x = sx(p.x + w / 2, p.y + d / 2), y = sy(p.x, p.y, z) - m[5] * vista.k, sopra = telefono() ? 98 : 12;
    b.style.transform = `translate(${Math.round(Math.max(8, Math.min(largo - b.offsetWidth - 8, x - b.offsetWidth / 2)))}px, ${Math.round(Math.max(sopra, y - 50))}px)`;
  }
  function muovi(e) {
    if (!preso || e.pointerId !== preso.dito) return;
    [preso.px, preso.py] = punto(e);
    preso.px += preso.dx; preso.py += preso.dy;
    if (!preso.mosso && Math.hypot(e.clientX - preso.x0, e.clientY - preso.y0) > 7) { preso.mosso = true; tela.classList.add('preso'); scegli(null); dici(''); if (s.posti[preso.id]) corpo.classList.add('toglie'); }
    preso.fuori = preso.mosso && sulFoglio(e); $('cestino').classList.toggle('sopra', preso.fuori); cerca(); sporco = true;
  }
  function lascia(e) {
    if (!preso || e.pointerId !== preso.dito) return;
    const p = preso; tela.classList.remove('preso'); corpo.classList.remove('toglie');
    if (!p.mosso) { preso = null; giraOgg(p.id); scegli(s.posti[p.id] ? p.id : null); return; }
    if (e.type === 'pointercancel') { preso = null; sporco = true; return; }
    if (p.fuori && s.posti[p.id]) { preso = null; via_(p.id); return; }
    const g = p.q && R.metti(s, p.id, p.q.x, p.q.y, p.r, p.mano);
    preso = null; sporco = true;
    if (g) suoni.posa();
    else {
      const q = tela.getBoundingClientRect(), im = ST[s.stanza], fuori = e.clientX > q.right || e.clientY > $('foglio').getBoundingClientRect().top && telefono() || e.clientY > q.bottom || Math.abs(e.clientX - q.left - vista.x - (im.l / 2 - im.ox) * vista.k) > im.l * vista.k * 0.52;
      if (fuori && s.posti[p.id]) { via_(p.id); return; } else { suoni.no(); if (!s.posti[p.id] && !p.fuori) dici(p.id === 'secchio' ? 'La goccia cade da un\'altra parte.' : p.id === 'mamma' ? 'La mamma vuole il letto. Sgombro.' : 'Lì non ci sta.'); }
    }
    corridoio();
  }
  function giraOgg(id) {
    if (O[id].fisso) { dici(id === 'scope' ? 'Le scope non si spostano. Il contratto più stabile della casa è il loro.' : 'Non toccare la caldaia.'); suoni.no(); }
    else if (O[id].w === O[id].d && !O[id].giri) { dici(`${R.dico(s, O[id].nome)}: ${O[id].serve}.`); suoni.prendi(); }
    else if (R.gira(s, id)) { suoni.gira(); corridoio(); }
    else { suoni.no(); dici('Per girarlo serve spazio. Quello che non hai.'); }
    scossa = { id, t: performance.now() }; sporco = true;
  }
  function prendi(id, e) {
    preso = { id, r: s.posti[id] ? s.posti[id].r : 0, mano: Boolean(s.posti[id] && s.posti[id].mano && O[id].giri), dito: e.pointerId, x0: e.clientX, y0: e.clientY, mosso: false, q: null, dx: 0, dy: e.pointerType === 'mouse' ? 0 : -34 };   // dal vassoio il dito copre: si solleva un po'
    const p = s.posti[id];
    if (p) {                                                   // dalla stanza: resta nel punto in cui l'hai preso
      const [w, d] = R.lati(id, p.r), [a, b] = punto(e); preso.z = p.su ? O[p.su].regge : 0;
      preso.dx = sx(p.x + w / 2, p.y + d / 2) - a; preso.dy = sy(p.x + w / 2, p.y + d / 2, preso.z) - b;
    }
    muovi(e); suoni.prendi();
  }
  const dita = new Map();
  let pizzico = null;
  tela.addEventListener('pointerdown', (e) => {
    dita.set(e.pointerId, punto(e));
    if (dita.size === 2) {                                     // due dita: si ingrandisce
      if (preso) { preso = null; tela.classList.remove('preso'); corpo.classList.remove('toglie'); }
      const [a, b] = [...dita.values()]; pizzico = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: zoom.z }; return;
    }
    if (fase !== 'sistema' || preso) return;
    suoni.arma(); const id = sotto(...punto(e));
    if (!id || O[id].fisso) scegli(null);
    if (!id) return;
    if (O[id].fisso) { giraOgg(id); return; }
    e.preventDefault(); prendi(id, e);
  });
  tela.addEventListener('pointermove', (e) => {
    const prima = dita.get(e.pointerId);
    if (!prima) return;
    const ora = punto(e); dita.set(e.pointerId, ora);
    if (dita.size === 2 && pizzico) { const [a, b] = [...dita.values()]; zoom.x += (ora[0] - prima[0]) / 2; zoom.y += (ora[1] - prima[1]) / 2; ingrandisci(pizzico.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pizzico.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); inquadra(true); }
    else if (!preso && zoom.z > 1) { zoom.x += ora[0] - prima[0]; zoom.y += ora[1] - prima[1]; limiti(); inquadra(true); }
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { dita.delete(e.pointerId); if (dita.size < 2) pizzico = null; });
  $('lente').addEventListener('click', () => { if (zoom.z > 1.02) zoom = { z: 1, x: 0, y: 0 }; else ingrandisci(1.6, largo / 2, meta.y); limiti(); inquadra(); });
  tela.addEventListener('pointermove', (e) => { if (!preso && fase === 'sistema' && e.pointerType === 'mouse') tela.style.cursor = sotto(...punto(e)) ? 'grab' : 'default'; });
  addEventListener('pointermove', muovi); addEventListener('pointerup', lascia); addEventListener('pointercancel', lascia);
  function giraPreso() {
    if (!preso || (O[preso.id].w === O[preso.id].d && !O[preso.id].giri)) return;
    preso.mano = true; preso.r = (preso.r + 1) % (O[preso.id].giri || 2); cerca(); suoni.gira(); sporco = true;
  }
  addEventListener('keydown', (e) => { if (preso && (e.key === 'r' || e.key === 'R' || e.key === ' ')) { e.preventDefault(); giraPreso(); } });
  addEventListener('keydown', (e) => { if (scelto && !preso && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); via_(scelto); } });
  $('togli').addEventListener('click', () => { suoni.arma(); if (scelto) via_(scelto); });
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
  /* Il tasto nuovo nasce dove stava il vecchio: un doppio tocco, o Invio tenuto premuto, farebbe saltare una frase. */
  let premuto = -9999;
  addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter') e.preventDefault(); });
  function tasti(...lista) {
    $('azioni').replaceChildren(...lista.map(([t, f, cls]) => { const b = el('button', 'tasto ' + (cls || ''), t); b.type = 'button'; b.addEventListener('click', () => { if (performance.now() - premuto < 500) return; suoni.arma(); f(); premuto = performance.now(); }); return b; }));
  }
  function pagina(...n) { $('pagina').replaceChildren(...n); $('pagina').scrollTop = 0; }
  function vai(f) { fase = f; corpo.dataset.fase = f; dici(''); scegli(null); corpo.classList.remove('toglie'); zoom = { z: 1, x: 0, y: 0 }; limiti(); sporco = true; }
  function barra() {
    const m = R.mese(s), aff = R.affitto(s), q = Math.round(aff / D.STIPENDIO * 100);
    $('b-mese').textContent = m.mese; $('b-conto').textContent = euro(s.conto); $('b-conto').className = s.conto < 0 ? 'rosso' : '';
    $('b-pioggia').textContent = s.pioggia + ' giorni'; const b = $('b-morale').firstElementChild; b.style.width = s.morale + '%'; b.style.background = s.morale > 50 ? 'var(--verde)' : s.morale > 22 ? '#c98a12' : 'var(--rosso)';
    $('b-morale').setAttribute('role', 'img'); $('b-morale').setAttribute('aria-label', `${s.morale} su 100`);
    $('c-titolo').textContent = m.titolo; $('b-acqua').textContent = R.sede(s).neve ? 'Neve' : 'Pioggia'; $('c-prezzo').textContent = aff + ' €'; $('c-quota').textContent = q === 33 ? 'un terzo dello stipendio' : q > 50 ? 'più di metà stipendio' : `il ${q}% dello stipendio`;
    $('c-bollini').replaceChildren(...m.bollini.map((t) => el('span', '', t)));
  }
  function voce(v) {
    const chi = D.CHI[v.da], n = el('article', 'voce'), t = el('div', 'chi');
    t.append(volto(chi.volto), el('strong', '', R.dico(s, chi.nome))); n.append(t, el('p', '', R.dico(s, v.t))); return n;
  }

  function nuovoMese() {
    R.comincia(s); stanza(s.stanza); if (D.MESI[s.mese + 1]) stanza(D.MESI[s.mese + 1].stanza);
    buioA = 0; vai('voci'); barra(); misura(); suoni.pioggia(R.nevica(s) ? 0.03 : R.piove(s) / 24 * 0.32);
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
    if (s.ospite) { dici(s.ospite === 'secchio' ? 'Il secchio va sotto la goccia, e solo lì.' : s.ospite === 'mamma' ? 'Sgombra il letto e mettici la mamma.' : 'Trova due caselle libere.'); return; }
    if (s.mese === 0) dici('Trascina i mobili nella stanza: si girano da soli. Toccali per girarli o toglierli.');
    else if (s.mese === 1) dici('Le cose piccole stanno anche sopra i mobili. Pure sul letto, poi però ci dormi.');
    else if (s.stanza === 'trolley') dici('Sei caselle. Dieci mesi.');
  }
  function miniatura(id) {
    const t = document.createElement('canvas'), g = t.getContext('2d'), m = chiave(veste(id), 0).o; t.width = 260; t.height = 168;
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
        const li = el('li'), b = el('button'), o = O[id], costo = o.ospite ? [0, 0] : o.perso || o.manca, pezzi = [];
        if (o.ospite) li.className = 'ospite';
        b.type = 'button'; b.append(miniatura(id), el('strong', '', R.dico(s, o.nome)), el('small', '', o.serve));
        if (id === 'letto') pezzi.push('−7 morale'); else if (costo[0] && !val) pezzi.push(`${segno(costo[0])} morale`);
        if (costo[1] && !val) pezzi.push(segno(costo[1], ' €'));
        if (o.ospite) b.append(el('em', '', 'Deve starci')); else if (pezzi.length) b.append(el('em', '', 'Fuori: ' + pezzi.join(', ')));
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
          if (q) { R.metti(s, id, ...q); suoni.posa(); scegli(null); scossa = { id, t: performance.now() }; corridoio(); } else { suoni.no(); dici(id === 'secchio' ? 'Sotto la goccia c\'è già qualcosa. Spostalo.' : id === 'mamma' ? 'Prima sgombra il letto.' : 'Non ci sta. Sposta qualcosa, o abituati a perderlo.'); }
          sporco = true;
        });
        li.append(b); u.append(li);
      }
      n.append(u);
    } else n.append(el('p', 'vuoto', val ? 'Ci sta tutto. Non è una bella notizia: vuol dire che possiedi poco.' : ['Ci sta tutto. Se trattieni il respiro.', 'Tutto dentro. Tu, un po\' meno.', 'Non avanza una casella. Nemmeno per te.'][s.mese % 3]));
    pagina(n);
    tasti([val ? 'Chiudi la valigia' : 'Chiudi la porta', () => {
      if (R.mese(s).imprevisto && !s.ospite) { capita(); return; }
      if (!R.inCorridoio(s).length || corpo.dataset.sicuro === String(R.inCorridoio(s).length + s.mese * 100)) { notte(); return; }
      corpo.dataset.sicuro = String(R.inCorridoio(s).length + s.mese * 100);
      const k = R.inCorridoio(s).length; $('azioni').firstElementChild.textContent = val ? `Lascia qui ${k === 1 ? 'una cosa' : k + ' cose'} e chiudi` : `Chiudi e lascia fuori ${k === 1 ? 'una cosa' : k + ' cose'}`;
    }]);
    delete corpo.dataset.sicuro; sporco = true;
  }
  function capita() {                                          // a metà mese succede qualcosa
    const e = R.imprevisto(s), n = el('article', 'capita voce'), t = el('div', 'chi'), chi = D.CHI[e.da];
    vai('voci'); suoni.timbro();
    t.append(volto(chi.volto), el('h3', '', e.titolo)); n.append(t, el('p', '', R.dico(s, e.subito ? 'La mamma è salita tre giorni, con una parmigiana in braccio. Vuole il letto. Solo che il letto non c\'è più.' : e.testo)));
    pagina(n); tasti(e.subito ? ['Spiegaglielo tu', notte] : ['Rimetti mano alla stanza', sistema]);
  }
  function conto(titolo, tab, tot, dopo) {
    const d = el('details', 'conto'), q = el('summary'); q.append(el('span', '', titolo), el('strong', tot < 0 ? 'meno' : tot > 0 ? 'piu' : '', tot ? segno(tot, dopo) : '0' + dopo)); d.append(q, tab); d.open = !telefono(); return d;
  }
  function tabella(titolo, righe, somma, dopo) {
    const t = el('table', 'cedolino'); 
    const riga = (a, b, cls) => { const r = t.insertRow(); if (cls) r.className = cls; r.insertCell().textContent = a; const q = r.insertCell(); q.textContent = b === 0 ? '0' + dopo : segno(b, dopo); q.className = b < 0 ? 'meno' : b > 0 ? 'piu' : ''; };
    righe.forEach(([a, b]) => riga(a, b)); return t;
  }
  function notte() {
    const m = R.mese(s), e = R.chiudi(s), n = []; suoni.porta(); if (s.tuoi.has('gennaro')) suoni.russa();
    vai('notte'); buioA = s.stanza === 'trolley' ? 0.35 : 1; $('aiuto').textContent = ''; barra();
    if (e.esito) n.push(el('p', 'perso', R.dico(s, e.esito)));
    for (const id of e.fuori) n.push(el('p', 'perso', R.dico(s, O[id].fuori)));
    if (!s.foto || (s.mese >= 4 && Object.keys(s.posti).length >= 6 && s.stanza !== 'trolley')) s.foto = { stanza: s.stanza, posti: JSON.parse(JSON.stringify(s.posti)) };
    const tab = [conto('Soldi, questo mese', tabella('', e.soldi, 0, ' €'), e.soldi.reduce((a, q) => a + q[1], 0), ' €'), conto('Morale, questo mese', tabella('', e.animo, 0, ''), e.dA, '')], p = el('p', 'conta'); p.append('Parole dette a voce fuori da scuola: ', el('strong', '', String(m.parole[0])), `. Di cui ${R.dico(s, m.parole[1])}.`);
    const g = el('div', 'messaggio'), q = el('div'); q.append(el('strong', '', 'Il Prof di ruolo'), el('p', '', m.prof)); g.append(volto(7, 'piccolo'), q); n.push(g, p, ...tab);
    pagina(...n);
    if (telefono() && !fermo) { const f = $('foglio'); f.classList.add('giu'); setTimeout(() => f.classList.remove('giu'), 1150); }   // prima si guarda la stanza al buio
    const poi = () => m.scelta ? scelta(m.scelta) : dopo();
    tasti([s.mese === D.MESI.length - 1 ? 'Torna a casa' : m.scelta ? 'Avanti' : 'Mese nuovo', poi]);
  }
  function scelta(k) {
    const n = el('div', 'scelta voce'); n.append(el('h3', '', R.dico(s, k.titolo)), el('p', '', R.dico(s, k.testo))); n.style.display = 'block'; pagina(n);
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
    im.src = `img/fine_${f}.webp?v=2`; im.alt = d.nome;
    for (const [a, q] of [['sul conto', euro(s.conto)], ['di morale', `${s.morale} su 100`], [R.sede(s).neve ? 'di pioggia e neve' : 'di pioggia', s.pioggia + ' giorni'], ['in corridoio', s.persi.length + (s.persi.length === 1 ? ' cosa' : ' cose')]]) { const x = el('div'); x.append(el('strong', '', q), a); num.append(x); }
    for (const k in D.FINALI) al.append(el('li', v.has(k) ? 'visto' : '', v.has(k) ? D.FINALI[k].nome : '???'));
    b.type = 'button'; b.addEventListener('click', () => { F.hidden = true; convoca(); });
    const an = el('div', 'annuncio'), ai = el('img'), at = el('div'), ab = el('button', 'tasto fluo', 'Mandalo ai colleghi'), al2 = el('a', 'link', 'Solo il link, su WhatsApp');
    ai.alt = 'Il tuo annuncio'; ab.type = 'button'; ab.disabled = true; al2.href = 'https://wa.me/?text=' + encodeURIComponent(TESTO + ' ' + LINK); al2.target = '_blank'; al2.rel = 'noopener';
    at.append(el('h3', '', 'La tua stanza è già in affitto'), el('p', '', 'Ernesto ha scritto l\'annuncio. Mandalo in giro: qualcuno abbocca.'), ab, el('br'), al2); an.append(ai, at);
    annuncio().then((blob) => { ai.src = URL.createObjectURL(blob); ab.disabled = false; ab.addEventListener('click', () => manda(blob, ab)); }).catch(() => { an.hidden = true; });
    t.append(el('h2', '', d.nome), el('p', '', R.dico(s, d.testo)), el('p', 'coda', d.coda), num, an, b, al, el('p', 'firma', 'Realizzato dal Prof. Rossano Bella'));
    F.replaceChildren(im, t); F.hidden = false; F.scrollTop = 0; b.focus({ preventScroll: true });
  }

  /* ---------------- l'annuncio da mandare */
  const LINK = 'https://hidetoshi777.github.io/Scuola/meucci-giochi/nove-metri/', TESTO = 'Ho trovato casa al Nord. Si affitta anche il pianerottolo. Prova tu a starci:';
  async function annuncio() {
    await Promise.all(['900 100px Archivo', '700 40px Archivo', '500 40px Archivo'].map((f) => document.fonts.load(f).catch(() => 0)));
    if (!atlante.complete) await atlante.decode();
    const f = s.foto || { stanza: s.stanza, posti: s.posti }, muri = stanza(f.stanza); if (!muri.complete) await muri.decode();
    const L = 1080, H = 1440, t = document.createElement('canvas'), g = t.getContext('2d'), nero = '#15191c'; t.width = L; t.height = H;
    g.fillStyle = '#ff5b1f'; g.fillRect(0, 0, L, H); g.fillStyle = nero; g.textBaseline = 'alphabetic';
    const grande = (testo, y, larga, peso) => { let q = 260; g.font = `${peso} ${q}px Archivo, sans-serif`; q = Math.min(230, q * larga / g.measureText(testo).width); g.font = `${peso} ${q}px Archivo, sans-serif`; g.fillText(testo, 54, y); };
    grande('AFFITTASI', 208, L - 108, 900);
    g.font = '700 40px Archivo, sans-serif'; g.fillText(`${R.sede(s).nome}, nove metri quadri trattabili`, 58, 268);
    // la stanza
    g.save(); g.beginPath(); g.rect(54, 300, L - 108, 620); g.clip();
    const cielo = g.createLinearGradient(0, 300, 0, 920); cielo.addColorStop(0, '#5d6c77'); cielo.addColorStop(1, '#7f8e98'); g.fillStyle = cielo; g.fillRect(54, 300, L - 108, 620);
    g.strokeStyle = 'rgba(225,236,244,.45)'; g.lineWidth = 2; g.beginPath(); for (const q of gocce) { const x = 54 + q.x * 972, y = 300 + q.y * 620; g.moveTo(x, y); g.lineTo(x - 5, y + q.l * 1.6); } g.stroke();
    const im = ST[f.stanza], k = Math.min(900 / im.l, 604 / im.h), prima = [vista, s.posti, s.stanza, fase];
    vista = { k, x: L / 2 + (im.ox - im.l / 2) * k, y: 610 + (im.oy - im.h / 2) * k }; s.posti = f.posti; s.stanza = f.stanza; fase = 'sistema';
    try {
      g.drawImage(muri, vista.x - im.ox * k, vista.y - im.oy * k, im.l * k, im.h * k);
      const terra = ordine(Object.keys(s.posti).filter((id) => !s.posti[id].su));
      for (const id of terra) { const p = s.posti[id]; sagoma(g, veste(id), p.r, p.x, p.y, 0, 's'); }
      for (const id of terra) { const p = s.posti[id]; sagoma(g, veste(id), p.r, p.x, p.y, 0, 'o'); for (const q of R.sopraA(s, id)) { const u = s.posti[q]; sagoma(g, veste(q), u.r, u.x, u.y, O[id].regge, 'o'); } }
    } finally { [vista, s.posti, s.stanza, fase] = prima; }
    g.restore();
    // prezzo e pregi
    g.fillStyle = nero; g.font = '900 104px Archivo, sans-serif'; const pr = `${840 + R.sede(s).affitto} €`; g.fillText(pr, 54, 1020); const lp = g.measureText(pr).width;
    g.font = '700 34px Archivo, sans-serif'; g.fillText('al mese, spese escluse.', 78 + lp, 982); g.fillText('Lei pure.', 78 + lp, 1020);
    s.fotoCon = Object.keys(f.posti); g.font = '500 35px Archivo, sans-serif'; let y = 1082;
    for (const q of D.ANNUNCIO(s)) { let r = ''; for (const w of R.dico(s, q).split(' ')) { if (g.measureText(r + w).width > L - 116) { g.fillText(r, 58, y); y += 43; r = ''; } r += w + ' '; } g.fillText(r, 58, y); y += 48; }
    g.fillStyle = nero; g.fillRect(0, H - 112, L, 112); g.fillStyle = '#fff'; g.font = '700 33px Archivo, sans-serif'; g.fillText(`${s.pioggia} giorni di ${R.sede(s).neve ? 'neve' : 'pioggia'}. Solo siciliani già rassegnati.`, 54, H - 63);
    g.font = '500 25px Archivo, sans-serif'; g.fillStyle = '#c9d0d5'; g.fillText('«Nove metri quadri», un gioco del Prof. Rossano Bella · Giochi del Meucci', 54, H - 24);
    return new Promise((ok, no) => t.toBlob((q) => q ? ok(q) : no(new Error('immagine')), 'image/jpeg', 0.9));
  }
  async function manda(blob, b) {
    const file = new File([blob], 'affittasi.jpg', { type: 'image/jpeg' }), dati = { files: [file], text: `${TESTO} ${LINK}` };
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare(dati)) { try { await navigator.share(dati); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'affittasi.jpg'; a.click(); b.textContent = 'Immagine scaricata: ora mandala';
  }

  /* ---------------- da dove parti, dove ti mandano */
  function bivio() { vai('bivio'); $('bivio').hidden = false; }
  for (const b of document.querySelectorAll('[data-parte]')) b.addEventListener('click', () => { suoni.arma(); suoni.voce(); parte = b.dataset.parte; $('bivio').hidden = true; convoca(); });
  function convoca() {
    vai('convoca');
    $('sedi').replaceChildren(...Object.entries(D.SEDI).map(([k, q]) => {
      const b = el('button', 'sede'), i = el('img'), t = el('div'), u = el('ul'); b.type = 'button'; i.src = `img/${k}.webp?v=2`; i.alt = '';
      for (const f of q.fatti) u.append(el('li', '', f));
      t.append(el('h3', '', q.nome), el('strong', '', q.carta), el('p', '', q.testo), u); b.append(i, t);
      b.addEventListener('click', () => { suoni.arma(); suoni.timbro(); $('convoca').hidden = true; s = R.nuova(parte, k); vista = null; nuovoMese(); }); return b;
    }));
    $('convoca').hidden = false; $('convoca').scrollTop = 0;
  }

  /* ---------------- avvio */
  function vetrina() {                                         // dietro la copertina c'è una stanza già arredata
    s = R.nuova(); for (let i = 0; i < 3; i++) { R.comincia(s); for (const id of R.inCorridoio(s)) { const q = R.trova(s, id); if (q) R.metti(s, id, ...q); } }
  }
  s = null; vetrina(); addEventListener('resize', misura); new ResizeObserver(misura).observe($('scena')); new ResizeObserver(() => inquadra()).observe($('foglio')); misura(); requestAnimationFrame(giro);
  const b = $('suoni'); b.setAttribute('aria-pressed', suoni.acceso);
  b.addEventListener('click', () => { b.setAttribute('aria-pressed', suoni.cambia()); if (s && s.mese >= 0 && fase !== 'inizio') suoni.pioggia(R.nevica(s) ? 0.03 : R.piove(s) / 24 * 0.32); });
  $('comincia').addEventListener('click', () => { suoni.arma(); bivio(); });
  if (par.has('mese')) {                                       // prove: ?mese=6 salta avanti sistemando da solo
    parte = par.get('parte') || parte; s = R.nuova(parte, par.get('sede') || 'pianura'); const n = Number(par.get('mese'));
    for (let i = 0; i < n - 1; i++) { R.comincia(s); for (const id of R.inCorridoio(s)) { const q = R.trova(s, id); if (q) R.metti(s, id, ...q); } R.chiudi(s); if (R.mese(s).scelta) R.scegli(s, 'b'); }
    nuovoMese();
  }
  window.__gioco = { get s() { return s; }, get fase() { return fase; }, annuncio, get vista() { return vista; }, sx, sy, R, fine, corridoio };
  if (window.PRESTO) { window.PRESTO = false; $('comincia').textContent = 'Prendi le chiavi'; $('comincia').click(); }
})();
