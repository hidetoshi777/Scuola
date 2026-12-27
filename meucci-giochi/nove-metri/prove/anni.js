/* Gioca anni interi senza schermo:  node prove/anni.js
   Per ogni strategia cerca, mese per mese, cosa tenere (ricerca con ritorno sui passi) e stampa finale, conto e morale. */
const R = require('../regole.js'), D = require('../dati.js'), O = D.OGGETTI;

/* Valore di ogni oggetto: quanto morale e quanti euro costa non averlo, con i pesi della strategia. */
function disponi(s, voglia, tempo = 300) {
  const st = D.STANZE[s.stanza], fissi = Object.keys(s.posti).filter((k) => O[k].fisso);
  for (const k of Object.keys(s.posti)) if (!O[k].fisso) delete s.posti[k];
  const ids = [...(s.ospite && O[s.ospite] ? [s.ospite] : []), ...s.tuoi].filter((id) => voglia(id) > 0).sort((a, b) => (O[a].su ? 1 : 0) - (O[b].su ? 1 : 0) || O[b].w * O[b].d - O[a].w * O[a].d);
  let meglio = -1, scelta = {}, passi = 0;
  const resto = ids.map((_, i) => ids.slice(i).reduce((a, k) => a + voglia(k), 0)).concat(0);
  (function giu(i, val) {
    if (passi++ > tempo * 40 || val + resto[i] <= meglio) return;
    if (i === ids.length) { meglio = val; scelta = JSON.parse(JSON.stringify(s.posti)); return; }
    const id = ids[i], opz = [];
    for (const r of O[id].w === O[id].d ? [0] : [0, 1]) for (let x = 0; x < st.w; x++) for (let y = 0; y < st.d; y++) {
      const ok = R.ciSta(s, id, x, y, r);
      if (ok) opz.push([ok.su ? (ok.su === 'letto' ? 5 : -5) : x + y, x, y, r, ok.su === 'letto' ? 4 : 0]);
    }
    opz.sort((a, b) => a[0] - b[0]);
    for (const o of opz) { R.metti(s, id, o[1], o[2], o[3]); giu(i + 1, val + voglia(id) - o[4]); delete s.posti[id]; if (passi > tempo * 40) break; }
    giu(i + 1, val);
  })(0, 0);
  s.posti = scelta;
  return fissi;
}
const peso = (id) => (id === 'letto' ? 14 : 0) + (id === 'pacco' ? 23 : -(O[id].manca || [0])[0]) - ((O[id].manca || [0, 0])[1]) / 12 + 0.5;

const STRATEGIE = {
  bravo: { v: peso, sc: 'a', fine: (id) => id === 'franco' ? 0 : 1 },
  'bravo, risparmia': { v: peso, sc: 'b', fine: (id) => id === 'franco' ? 0 : 1 },
  'amico di Franco': { v: peso, sc: 'b', fine: () => 1 },
  'tieni tutto': { v: () => 1, sc: 'b', fine: (id) => id === 'franco' ? 0 : 1 },
  'tieni tutto, prima i grossi': { v: (id) => O[id].su ? 0.4 : 1, sc: 'b', fine: (id) => id === 'franco' ? 0 : 1 },
  'incastro (letto e poi piu\' cose possibili)': { v: (id) => id === 'letto' ? 2.6 : D.MIEI.includes(id) ? 0.3 : 1, sc: 'b', fine: (id) => id === 'franco' ? 0 : 1 },
  'senza letto': { v: (id) => id === 'letto' ? 0 : peso(id), sc: 'b', fine: (id) => id === 'franco' ? 0 : 1 },
  'solo il letto': { v: (id) => id === 'letto' ? 9 : 0, sc: 'b', fine: (id) => id === 'franco' ? 0 : 1 },
  'butta Gennaro': { v: (id) => id === 'gennaro' ? 0 : peso(id), sc: 'a', fine: (id) => id === 'franco' ? 0 : 1 },
  'a occhio (posto automatico)': { auto: true, sc: 'b', fine: (id) => id === 'franco' ? 0 : 1 }
};
const chiedi = process.argv[2], sede = process.argv[3] || 'pianura';
const conOspite = (v) => (id) => O[id].ospite ? 6 : v(id);
for (const [nome, st] of Object.entries(STRATEGIE)) {
  if (chiedi && !nome.includes(chiedi)) continue;
  const s = R.nuova('arancino', sede), righe = [];
  for (let k = 0; k < D.MESI.length; k++) {
    const m = R.comincia(s);
    if (st.auto) { for (const id of R.inCorridoio(s)) { if (m.soloMio && !st.fine(id)) continue; const q = R.trova(s, id); if (q) R.metti(s, id, ...q); } }
    else disponi(s, m.soloMio ? st.fine : st.v);
    if (R.imprevisto(s) && s.ospite !== 'nessuno') { if (st.auto) { const q = R.trova(s, s.ospite); if (q) R.metti(s, s.ospite, ...q); } else disponi(s, conOspite(st.v)); }
    const ospite = s.ospite && s.ospite !== 'nessuno' ? (s.posti[s.ospite] ? ' +' : ' !') + s.ospite : '';
    const e = R.chiudi(s);
    if (m.scelta) R.scegli(s, st.sc);
    righe.push(`${m.mese.slice(0, 3)} ${s.conto}€ ${s.morale}${ospite}${e.fuori.length ? ' −' + e.fuori.join(',') : ''}`);
  }
  console.log(`\n${nome} → ${R.finale(s)} | conto ${s.conto} morale ${s.morale} senza letto ${s.senzaLetto} persi ${s.persi.length}\n  ` + righe.join(' | '));
}
