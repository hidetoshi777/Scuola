/* Nove metri quadri: le regole, senza niente a schermo. Girano anche in Node per le prove automatiche. */
(function (radice) {
  'use strict';
  const D = typeof module !== 'undefined' ? require('./dati.js') : radice.DATI;
  const O = D.OGGETTI;

  function nuova() {
    return { mese: -1, conto: 1100, morale: 75, pioggia: 0, senzaLetto: 0, soccorsi: 0,
      tuoi: new Set(), avuti: new Set(), persi: [], posti: {}, stanza: null, fine: null };
  }
  const lati = (id, r) => r ? [O[id].d, O[id].w] : [O[id].w, O[id].d];
  const mese = (s) => D.MESI[s.mese];
  const portaDi = (s) => D.STANZE[s.stanza].senzaPorta ? null : [D.STANZE[s.stanza].w - 1, 0];

  /* Chi occupa cosa. Un oggetto a terra ha su = null; uno appoggiato porta l'id del mobile sotto. */
  function mappa(s, tranne) {
    const terra = {}, sopra = {};
    for (const id in s.posti) {
      if (tranne && tranne.has(id)) continue;
      const p = s.posti[id], [w, d] = lati(id, p.r), m = p.su ? sopra : terra;
      for (let x = p.x; x < p.x + w; x++) for (let y = p.y; y < p.y + d; y++) m[x + ',' + y] = id;
    }
    return { terra, sopra };
  }
  const sopraA = (s, id) => Object.keys(s.posti).filter((k) => s.posti[k].su === id);

  /* Ci sta? Restituisce null oppure { su } */
  function ciSta(s, id, x, y, r) {
    const st = D.STANZE[s.stanza], [w, d] = lati(id, r);
    if (x < 0 || y < 0 || x + w > st.w || y + d > st.d) return null;
    const via = new Set([id, ...sopraA(s, id)]), { terra, sopra } = mappa(s, via), porta = portaDi(s);
    const sotto = new Set();
    for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) {
      const k = i + ',' + j;
      if (sopra[k]) return null;
      if (!terra[k] && porta && porta[0] === i && porta[1] === j) return null;
      sotto.add(terra[k] || '');
    }
    if (sotto.size === 1 && sotto.has('')) return { su: null };
    const base = [...sotto][0];
    if (sotto.size === 1 && O[id].su && O[base].regge && !sopraA(s, id).length) return { su: base };
    return null;
  }

  function metti(s, id, x, y, r) {
    const ok = ciSta(s, id, x, y, r);
    if (!ok) return false;
    const prima = s.posti[id];
    s.posti[id] = { x, y, r, su: ok.su };
    if (prima) for (const k of Object.keys(s.posti)) {          // quello che sta sopra segue il mobile
      const p = s.posti[k];
      if (p.su !== id || k === id) continue;
      let dx = p.x - prima.x, dy = p.y - prima.y;
      if (prima.r !== r) { [dx, dy] = [dy, dx]; if (O[k].w !== O[k].d) p.r = p.r ? 0 : 1; }
      p.x = x + dx; p.y = y + dy;
    }
    return true;
  }
  function togli(s, id) {
    if (O[id].fisso) return;
    for (const k of sopraA(s, id)) delete s.posti[k];
    delete s.posti[id];
  }
  function gira(s, id) {
    const p = s.posti[id];
    if (!p || O[id].w === O[id].d || O[id].fisso) return false;
    const r = p.r ? 0 : 1, [w, d] = lati(id, r);
    for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1], [-2, 0], [0, -2], [1, -1], [-1, 1], [2, 0], [0, 2]]) {
      if (metti(s, id, p.x + dx, p.y + dy, r)) return true;
    }
    return false;
  }
  /* Primo posto libero: i piccoli prima sui mobili (il letto per ultimo), i grandi lungo i muri. */
  function trova(s, id) {
    const st = D.STANZE[s.stanza], buoni = [];
    for (const r of O[id].w === O[id].d ? [0] : [0, 1]) for (let x = 0; x < st.w; x++) for (let y = 0; y < st.d; y++) {
      const ok = ciSta(s, id, x, y, r);
      if (!ok) continue;
      const [w, d] = lati(id, r);
      let v = ok.su ? (ok.su === 'letto' ? 60 : -40) : Math.min(x, y) * 4 + (x + y) * 0.5;
      if (!ok.su) v -= (x === 0 ? d : 0) + (y === 0 ? w : 0) + (x + w === st.w ? d * 0.5 : 0) + (y + d === st.d ? w * 0.5 : 0);
      buoni.push([v, x, y, r]);
    }
    buoni.sort((a, b) => a[0] - b[0]);
    return buoni.length ? buoni[0].slice(1) : null;
  }
  const inCorridoio = (s) => [...s.tuoi].filter((id) => !s.posti[id]);

  function comincia(s) {
    s.mese++;
    const m = mese(s), prima = s.stanza;
    s.stanza = m.stanza;
    s.voci = m.voci.filter((v) => !v.se || v.se(s));
    for (const id of m.via || []) { togliTutto(s, id); }
    if (m.soloMio) { for (const id of [...s.tuoi]) if (!D.MIEI.includes(id)) togliTutto(s, id); s.posti = {}; }
    const st = D.STANZE[s.stanza], porta = portaDi(s);
    const fissi = m.arriva.filter((id) => O[id].fisso);
    if (prima !== s.stanza || fissi.length) {
      if (fissi.length) for (const id of fissi) {                // i mobili di Ernesto hanno la precedenza
        s.avuti.add(id);
        const q = id === 'caldaia' ? [0, 0] : [0, st.d - 1], k = mappa(s).terra[q.join(',')];
        if (k) togli(s, k);
        s.posti[id] = { x: q[0], y: q[1], r: 0, su: null };
      }
      for (const id of Object.keys(s.posti)) {
        const p = s.posti[id]; if (!p) continue;
        const [w, d] = lati(id, p.r);
        const sullaPorta = porta && !p.su && porta[0] >= p.x && porta[0] < p.x + w && p.y === 0;
        if (p.x + w > st.w || p.y + d > st.d || sullaPorta) togli(s, id);
      }
    }
    for (const id of m.arriva) if (!O[id].fisso) { s.tuoi.add(id); s.avuti.add(id); }
    return m;
  }
  function togliTutto(s, id) { for (const k of sopraA(s, id)) delete s.posti[k]; delete s.posti[id]; s.tuoi.delete(id); s.avuti.delete(id); }

  /* Chiudi la porta: quello che sta in corridoio è perso, poi arriva il cedolino. */
  function chiudi(s) {
    const m = mese(s), fuori = inCorridoio(s), soldi = [], animo = [], abituato = [];
    for (const id of fuori) { s.tuoi.delete(id); s.persi.push(id); }
    const S = (t, v) => v && soldi.push([t, v]), A = (t, v) => v && animo.push([t, v]);
    if (m.senzaStipendio) soldi.push(['Stipendio (in lavorazione)', 0]); else S('Stipendio', D.STIPENDIO);
    S('Arretrati di novembre, prima rata di nove', m.arretrati);
    S('Affitto', -m.affitto);
    if (s.tuoi.has('gennaro')) S('Quota di Gennaro', 300);
    S('Mangiare, treno, bollette, marche da bollo', -D.SPESE);
    A('Solitudine', -4);
    if (m.stanza === 's44') A('La finestra è un foglio A4', -3);
    if (m.stanza === 's43') A('Dormi coi contatori', -4);
    for (const id of fuori) if (O[id].perso) A(O[id].nome + ' perso', O[id].perso[0]);
    if (m.arriva.includes('pacco') && s.tuoi.has('pacco')) A('Il pacco di mamma', 11);
    if (s.tuoi.has('franco')) A('Franco ti ascolta', 4);
    const letto = s.tuoi.has('letto');
    if (!m.soloMio) {
      if (!letto) s.senzaLetto++;
      else if (sopraA(s, 'letto').length) A('Dormi abbracciato a ' + sopraA(s, 'letto').map((k) => O[k].nome.toLowerCase()).join(' e '), -5);
      for (const id of s.avuti) if (!O[id].fisso && !s.tuoi.has(id)) {
        if (id === 'gennaro') continue;                          // già nella riga dell'affitto
        if (id === 'letto') A('Dormi ' + (s.tuoi.has('sedia') ? 'sulla sedia' : 'in piedi'), -7);
        else if (fuori.includes(id)) A('Senza ' + O[id].nome.toLowerCase(), O[id].manca[0]);
        else abituato.push(id);
        S(id === 'bici' ? 'Autobus' : id === 'pc' ? 'Fotocopie e scuse al preside' : 'Macchinetta del caffè', O[id].manca[1]);
      }
      if (abituato.length) A(`Vivi senza ${abituato.length === 1 ? 'una cosa' : abituato.length + ' cose'}: ti ci abitui`, -Math.ceil(abituato.length / 2));
    }
    const dS = soldi.reduce((a, r) => a + r[1], 0), dA = animo.reduce((a, r) => a + r[1], 0);
    s.conto += dS; muovi(s, dA);
    s.pioggia += m.pioggia;
    if (s.conto < 0 && !m.soloMio) { s.conto -= 25; soldi.push(['La banca: commissione perché sei povero', -25]); }
    return { fuori, soldi, animo, dS, dA };
  }
  function muovi(s, v) { s.morale = Math.max(0, Math.min(100, s.morale + v)); }
  function scegli(s, quale) {
    const c = mese(s).scelta[quale];
    muovi(s, c[1]); s.conto += c[2];
    return typeof c[3] === 'function' ? c[3](s) : c[3];
  }
  function finale(s) {
    const grandi = s.persi.filter((id) => !D.MIEI.includes(id)).length;
    s.fine = s.conto < 0 ? 'mamma' : s.tuoi.has('franco') ? 'franco' : s.senzaLetto >= 3 ? 'treno' : grandi <= 5 ? 'tetris' : 'punti';
    return s.fine;
  }

  const R = { nuova, lati, mese, portaDi, mappa, sopraA, ciSta, metti, togli, gira, trova, inCorridoio, comincia, chiudi, scegli, finale };
  if (typeof module !== 'undefined') module.exports = R; else radice.REGOLE = R;
})(this);
