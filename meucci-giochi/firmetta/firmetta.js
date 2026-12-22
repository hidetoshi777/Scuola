/* La Firmetta: motore. Testi in dati.js, suoni in suoni.js. */
(() => {
  'use strict';
  const D = window.FIRMETTA, S = window.SUONI;
  const $ = (id) => document.getElementById(id);
  const tieni = (v, a, b) => Math.min(b, Math.max(a, v));
  const caso = (a) => a[Math.floor(Math.random() * a.length)];
  const KEY = 'meucci-firmetta-v1';
  const LINK = 'https://hidetoshi777.github.io/Scuola/meucci-giochi/firmetta/';
  const SFONDI = { signora: '#ffd9e6', offesa: '#ffb3b8', preside: '#d5dae6', ragazzo: '#c9f3e8', prof: '#ffe7a6', collega: '#bfe9f2', mamme: '#e2d6f3', segreteria: '#dfe8d2' };

  let memoria = { finali: [], visti: [], partite: 0 };
  try { memoria = Object.assign(memoria, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) { /* si gioca lo stesso */ }
  const salva = () => { try { localStorage.setItem(KEY, JSON.stringify(memoria)); } catch (_) { /* facoltativo */ } };

  /* ---------- pezzi comuni */

  function volto(el, nome) {
    const n = D.VOLTI[nome];
    el.dataset.volto = nome;
    el.style.setProperty('--vx', `${(n % 4) * 100 / 3}%`);
    el.style.setProperty('--vy', `${Math.floor(n / 4) * 50}%`);
    if (SFONDI[nome]) el.style.setProperty('--sfondo', SFONDI[nome]);
    return el;
  }
  document.querySelectorAll('[data-volto]').forEach((e) => volto(e, e.dataset.volto));

  /* La firma: un corsivo illeggibile, come si deve. */
  const FIRMA = (() => {
    const p = [];
    for (let i = 0; i <= 230; i++) {
      const t = i / 230, a = t * Math.PI * 2 * 8.5;
      const alto = 7 + 19 * Math.pow(Math.max(0, Math.cos(t * 7.4)), 2) + (t < 0.1 ? 9 : 0);
      p.push([12 + t * 232 + 9 * Math.sin(a), 42 - alto * (0.55 - 0.75 * Math.cos(a)) * (1 - t * 0.35)]);
    }
    for (let i = 1; i <= 34; i++) {
      const t = i / 34;
      p.push([252 + 34 * Math.sin(t * 3.0) - 236 * t * t, 34 + 26 * t + 7 * Math.sin(t * 3.1)]);
    }
    return 'M' + p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L');
  })();
  document.querySelectorAll('.firma path').forEach((p) => p.setAttribute('d', FIRMA));
  function firma(el, quota) {
    const l = el._l || (el._l = el.getTotalLength() || 1);
    el.style.strokeDasharray = `${l} ${l}`;
    el.style.strokeDashoffset = l * (1 - tieni(quota, 0, 1));
    el.style.visibility = quota > 0.004 ? 'visible' : 'hidden';
  }

  function schermo(nome) {
    for (const s of ['inizio', 'chat', 'penna', 'racconto']) $(`s-${s}`).hidden = s !== nome;
    $('avviso').classList.remove('visibile');
  }
  function testata(ora, mese) { $('ora').textContent = ora; $('mese').textContent = mese; }

  let spegniAvviso = 0;
  function avviso(t) {
    $('avviso').textContent = t;
    $('avviso').classList.add('visibile');
    clearTimeout(spegniAvviso);
    spegniAvviso = setTimeout(() => $('avviso').classList.remove('visibile'), 2400);
  }

  function crea(tag, classe, testo) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (testo !== undefined) e.textContent = testo;
    return e;
  }
  function tasto(testo, classe, fai) {
    const b = crea('button', `tasto ${classe || ''}`, testo);
    b.type = 'button';
    b.addEventListener('click', fai);
    return b;
  }

  function album() {
    const lista = Object.entries(D.FINALI).map(([k, f]) => {
      const li = crea('li');
      if (memoria.finali.includes(k)) {
        const i = crea('img');
        i.src = `img/${f.img}.webp?v=1`;
        i.alt = f.tit;
        i.title = f.tit;
        i.width = i.height = 80;
        li.append(i);
      } else { li.textContent = '?'; li.setAttribute('aria-label', 'Finale da scoprire'); }
      return li;
    });
    $('conta-finali').textContent = `${memoria.finali.length} di ${lista.length}`;
    return lista;
  }

  /* ---------- partita */

  let G = null;          // partita in corso
  let turno = 0;         // cambia a ogni nuova partita: ferma i timer di quella vecchia
  let salta = null;      // tocco sulla chat = salta l'attesa

  function attesa(ms) {
    const mio = turno;
    return new Promise((ok) => {
      const fine = () => { clearTimeout(t); if (salta === fine) salta = null; if (mio === turno) ok(); };
      const t = setTimeout(fine, ms);
      salta = fine;
    });
  }
  $('messaggi').addEventListener('click', () => { if (salta) salta(); });

  function pesca(nome) {
    const mazzo = D.MAZZI[nome].filter((e) => !G.usati.has(e.id) && (!e.se || G.ricordi.has(e.se)));
    const richiamo = mazzo.filter((e) => e.se);
    const nuovi = mazzo.filter((e) => !memoria.visti.includes(e.id));
    const e = richiamo.length && Math.random() < 0.75 ? caso(richiamo) : caso(nuovi.length ? nuovi : mazzo);
    G.usati.add(e.id);
    memoria.visti = [...memoria.visti.filter((v) => v !== e.id), e.id].slice(-34);
    return e;
  }

  function aCapo() { const m = $('messaggi'); m.scrollTop = m.scrollHeight; }

  function messaggio(chi, testo, opz = {}) {
    const riga = crea('div', `msg ${chi}${opz.no ? ' no' : ''}`);
    if (chi !== 'mia') {
      const v = volto(crea('span', 'volto'), opz.volto || D.CHI[chi].volto);
      if (opz.seguito) v.classList.add('vuoto');
      riga.append(v);
    }
    const b = crea('div', 'bolla');
    if (chi !== 'mia' && !opz.seguito) b.append(crea('em', '', D.CHI[chi].nome.split(' · ')[0]));
    if (opz.scrive) { riga.classList.add('scrive'); b.replaceChildren(crea('i'), crea('i'), crea('i')); } else b.append(testo);
    riga.append(b);
    $('messaggi').append(riga);
    aCapo();
    return riga;
  }

  function contatto(chi, umore) {
    const c = D.CHI[chi];
    volto($('c-volto'), umore || c.volto);
    $('c-nome').textContent = c.nome;
    $('c-stato').textContent = caso(c.stati);
  }

  async function dice(chi, righe, umore) {
    let prima = null;
    for (const r of righe) {
      const [da, t] = Array.isArray(r) ? r : [chi, r];
      const punti = messaggio(da, '', { scrive: true, seguito: da === prima, volto: umore });
      await attesa(tieni(260 + t.length * 11, 420, 1000));
      punti.remove();
      messaggio(da, t, { seguito: da === prima, volto: umore });
      S.suona(da === 'ragazzo' ? 'ragazzo' : 'notifica');
      if (navigator.vibrate) navigator.vibrate(35);
      prima = da;
      await attesa(tieni(240 + t.length * 13, 380, 1100));
    }
  }

  function misure(anima) {
    firma($('tratto-chat'), G.inchiostro / 100);
    const d = G.dignita, m = $('m-dignita');
    const stato = d > 66 ? 0 : d > 33 ? 1 : d > 0 ? 2 : 3;
    volto($('d-volto'), stato < 3 ? `supplente${stato}` : 'zerbino');
    $('d-nome').textContent = stato < 3 ? 'Dignità' : 'Zerbino';
    m.classList.toggle('poca', d <= 40);
    [...$('d-tacche').children].forEach((b, i) => b.classList.toggle('piena', d > i * 20));
    if (anima) {
      for (const [el, v] of [[$('m-firma'), anima[0]], [m, anima[1]]]) {
        el.classList.remove('su', 'giu');
        void el.offsetWidth;
        if (v) { el.dataset.delta = v > 0 ? `+${v}` : `−${-v}`; el.classList.add(v > 0 ? 'su' : 'giu'); }
      }
    }
  }

  function scelta(e) {
    return new Promise((ok) => {
      const box = $('risposte'), mio = turno;
      const via = (si) => { if (mio !== turno) return; G.tasti = null; box.replaceChildren(); ok(si); };
      const si = tasto(e.si[0], 'si', () => via(true));
      const no = tasto(e.no[0], 'no', () => via(false));
      if (e.buono) no.className = 'tasto si';
      else if (G.dignita <= 0 && (e.no[1] || e.no[2] > 0)) {
        no.disabled = true;
        no.textContent = '«No» (non sai più come si fa)';
      } else if (G.dignita <= 34) no.classList.add('fioco');
      box.replaceChildren(si, no);
      if (e.da !== 'ragazzo') {
        const l = crea('button', 'lucchetto', '🔒 Rispondi come uno di ruolo');
        l.type = 'button';
        l.addEventListener('click', () => {
          l.classList.remove('scosso'); void l.offsetWidth; l.classList.add('scosso');
          S.suona('bloccato');
          avviso(D.BLOCCATO[G.bloccato++ % D.BLOCCATO.length]);
        });
        box.append(l);
      }
      G.tasti = [si, no];
    });
  }

  async function evento(e, mese) {
    testata(e.h, e.data || D.MESI[mese]);
    contatto(e.da);
    await dice(e.da, e.t);
    const si = await scelta(e);
    const r = si ? e.si : e.no;
    messaggio('mia', r[0], { no: !si && !e.buono });
    S.suona('invio');
    if (si) { if (e.f) G.concesso.push(e.f); if (e.segna) G.ricordi.add(e.segna); }
    if (!e.buono && e.no[1]) G[si ? 'si' : 'no']++;
    const prima = [G.inchiostro, G.dignita];
    G.inchiostro = tieni(G.inchiostro + r[1], 0, 100);
    G.dignita = tieni(G.dignita + r[2], 0, 100);
    misure([G.inchiostro - prima[0], G.dignita - prima[1]]);
    if (r[2] < -4) S.suona('giu');
    const chi = e.chiRisponde || e.da;
    const offesa = !si && chi === 'signora' && r[1] < 0;
    if (offesa) contatto('signora', 'offesa');
    await attesa(420);
    await dice(chi, [r[3]], offesa ? 'offesa' : undefined);
    if (prima[1] > 0 && G.dignita === 0) avviso('Dignità esaurita. Sei uno zerbino, però accogliente.');
    await attesa(700);
  }

  async function anno() {
    turno++;
    const mio = turno;
    G = { inchiostro: 18, dignita: 80, ricordi: new Set(), usati: new Set(), concesso: [], si: 0, no: 0, bloccato: 0, tasti: null };
    $('messaggi').replaceChildren();
    $('risposte').replaceChildren();
    $('s-chat').classList.remove('di-ruolo');
    $('m-firma').querySelector('small').textContent = 'Firma della Signora';
    schermo('chat');
    misure();
    let mese = -1;
    for (const [m, mazzo] of D.SCALETTA) {
      if (m !== mese) { mese = m; $('messaggi').append(crea('div', 'data', D.MESI[m])); aCapo(); }
      await evento(pesca(mazzo), m);
      if (mio !== turno) return;
    }
    memoria.partite++;
    salva();
    if (G.inchiostro < 25) return finale(G.si >= 5 ? 'nulla' : 'treno');
    penna();
  }

  /* ---------- 31 maggio: la penna */

  const P = { x: 0, y: 0, vx: 0, vy: 0, giri: 0 };
  function penna() {
    schermo('penna');
    const campo = $('campo'), foglio = $('foglio'), mano = $('mano'), casella = $('casella'), tratto = $('tratto-penna');
    const L = campo.clientWidth, H = campo.clientHeight, DURATA = 26;
    const partenza = tieni(G.inchiostro * 0.0045, 0.08, 0.45), fretta = 1.28 - G.inchiostro * 0.005;
    const lato = 430, nib = [lato * 0.12, lato * 0.9];
    let quota = partenza, tempo = -1.2, ultimo = 0, voce = -1, cambio = 0, alta = false, scrive = false, finita = false, preso = null;
    const punta = { x: L * 0.42, y: H * 0.62 }, meta = { x: L * 0.42, y: H * 0.62 };
    const cassa = { x: casella.offsetLeft, y: casella.offsetTop, w: casella.offsetWidth, h: casella.offsetHeight };
    P.x = L * 0.42 - foglio.offsetWidth / 2;
    P.y = H * 0.62 - cassa.y - cassa.h / 2;
    const tasti = new Set();
    const mio = turno;
    $('p-aiuto').hidden = false;
    firma(tratto, quota);
    $('p-voce').textContent = D.PENNA[0][1];

    const sposta = (dx, dy) => {
      P.x = tieni(P.x + dx, -cassa.x - cassa.w + 60, L - cassa.x - 60);
      P.y = tieni(P.y + dy, -cassa.y + 20, H - cassa.y - 40);
    };
    const giu = (e) => { preso = [e.clientX, e.clientY]; try { campo.setPointerCapture(e.pointerId); } catch (_) { /* eventi sintetici */ } };
    const muovi = (e) => {
      if (!preso) return;
      sposta(e.clientX - preso[0], e.clientY - preso[1]);
      preso = [e.clientX, e.clientY];
      if (tempo > 1.5) $('p-aiuto').hidden = true;
    };
    const su = () => { preso = null; };
    const k = (e) => { if (e.key.startsWith('Arrow')) { e.preventDefault(); tasti[e.type === 'keydown' ? 'add' : 'delete'](e.key); } };
    campo.onpointerdown = giu; campo.onpointermove = muovi; campo.onpointerup = campo.onpointercancel = su;
    addEventListener('keydown', k); addEventListener('keyup', k);

    function chiudi(ok) {
      finita = true;
      S.penna(false);
      removeEventListener('keydown', k); removeEventListener('keyup', k);
      campo.onpointerdown = campo.onpointermove = campo.onpointerup = campo.onpointercancel = null;
      casella.classList.remove('buona');
      if (ok) { S.suona('vittoria'); $('p-voce').textContent = 'Ecco. Contento? Che esagerazione.'; } else { S.suona('mezzanotte'); $('p-voce').textContent = 'Mezzanotte. Peccato, ci tenevo tanto.'; testata('00:00', '1 giugno'); }
      setTimeout(() => { if (mio !== turno) return; if (ok) trafila(); else finale('mezzanotte'); }, 1900);
    }

    function passo(ora) {
      if (finita || mio !== turno) { S.penna(false); return; }
      const dt = Math.min(0.05, (ora - (ultimo || ora)) / 1000);
      ultimo = ora;
      tempo += dt;
      const s = Math.max(0, tempo);
      testata(`23:59:${String(Math.min(59, 34 + Math.floor(s))).padStart(2, '0')}`, '31 maggio');
      while (voce + 1 < D.PENNA.length && s >= D.PENNA[voce + 1][0]) {
        voce++;
        $('p-voce').textContent = D.PENNA[voce][1];
        if (voce === 1) S.suona('telefono');
        cambio = 0;
      }
      alta = voce === 1 || voce === 3;
      cambio -= dt;
      if (cambio <= 0 && tempo > 0) {
        if (voce === 1) { meta.x = L * 0.56; meta.y = H * 0.4; cambio = 9; }
        else if (voce === 3) { meta.x = punta.x < L * 0.4 ? L * 0.66 : L * 0.16; meta.y = H * 0.46; cambio = 9; }
        else if (voce === 5) { cambio = 9; }
        else {
          let x, y, n = 0;
          do { x = L * (0.17 + Math.random() * 0.47); y = H * (0.42 + Math.random() * 0.42); } while (Math.hypot(x - punta.x, y - punta.y) < 80 && n++ < 12);
          meta.x = x; meta.y = y;
          cambio = [1.9, 0, 1.45, 0, 1.25, 0, 1.0][voce] / fretta;
        }
      }
      const passoMax = [120, 420, 165, 560, 190, 0, 215][Math.max(0, voce)] * fretta * dt;
      const dx = meta.x - punta.x, dy = meta.y - punta.y, dist = Math.hypot(dx, dy);
      if (dist > 0.5) { const q = Math.min(1, passoMax / dist, dt * 7); punta.x += dx * q; punta.y += dy * q; }
      const v = 260 * dt;
      if (tasti.size) sposta((tasti.has('ArrowRight') - tasti.has('ArrowLeft')) * v, (tasti.has('ArrowDown') - tasti.has('ArrowUp')) * v);

      const rx = punta.x - P.x - cassa.x, ry = punta.y - P.y - cassa.y;
      scrive = !alta && tempo > 0 && rx > -8 && rx < cassa.w + 8 && ry > -10 && ry < cassa.h + 12;
      if (scrive) quota += dt / 17;
      casella.classList.toggle('buona', scrive);
      S.penna(scrive);
      firma(tratto, quota);
      const tr = scrive ? [Math.sin(ora / 34) * 3.2, Math.cos(ora / 27) * 3] : [0, 0];
      const quotaMano = alta ? -46 : 0;
      foglio.style.transform = `translate3d(${P.x}px, ${P.y}px, 0) rotate(-1.2deg)`;
      mano.style.transform = `translate3d(${punta.x - nib[0] + tr[0]}px, ${punta.y - nib[1] + tr[1] + quotaMano}px, 0)`;
      mano.classList.toggle('alta', alta);
      P.punta = punta; P.casella = cassa; P.quota = quota; P.alta = alta;
      if (quota >= 1) return chiudi(true);
      if (s >= DURATA) return chiudi(false);
      requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  /* ---------- giugno e agosto */

  function trafila() {
    const box = $('s-racconto');
    schermo('racconto');
    box.className = 'schermo racconto trafila';
    box.replaceChildren(crea('h2', '', 'Hai la firma. È quasi fatta.'));
    let i = 0;
    const b = tasto('', 'si', avanti);
    box.append(b);
    function avanti() {
      if (i >= D.TRAFILA.length) return tavola(false);
      const p = D.TRAFILA[i++], c = crea('div', 'passo');
      testata(['23:59', '13:40', '00:00', '12:01'][i - 1], p.q);
      c.append(crea('small', '', p.q), crea('strong', '', p.c), crea('p', '', p.t), crea('b', '', p.s));
      b.before(c);
      S.suona('timbro');
      b.textContent = i < D.TRAFILA.length ? 'E adesso?' : 'Aspetta agosto';
      box.scrollTop = box.scrollHeight;
    }
    avanti();
  }

  function quadro(img, alt) {
    const s = crea('div', 'scena'), i = crea('img');
    i.src = `img/${img}.webp?v=1`;
    i.alt = alt;
    s.append(i);
    return s;
  }

  function tavola(ruolo) {
    const box = $('s-racconto');
    schermo('racconto');
    box.className = 'schermo racconto';
    for (const t of D.TAVOLA) new Image().src = `img/${t.img}.webp?v=1`;
    let i = 0;
    function mostra() {
      const t = D.TAVOLA[i], c = crea('div', 'corpo');
      testata('13:00', 'Agosto');
      if (ruolo) {
        c.append(crea('h2', '', 'Agosto: scelga pure'), crea('p', '', 'Il posto con la bandierina è di un supplente. Ha detto sì per nove mesi. Quale desidera?'));
        for (const p of D.PIATTI) c.append(tasto(p, 'ruolo', () => { S.suona('morso'); finale('sazio'); }));
        box.replaceChildren(quadro('tavola_0', 'Una cattedra servita in un piatto davanti al mare'), c);
        return;
      }
      c.append(crea('h2', '', t.chi), crea('p', '', t.t), tasto(t.b, 'si', () => {
        i++;
        if (i < D.TAVOLA.length) mostra(); else finale(esito());
      }));
      box.replaceChildren(quadro(t.img, `${t.chi}: una cattedra servita in un piatto davanti al mare`), c);
      box.scrollTop = 0;
      if (i === 1 || i === 2) S.suona('morso');
    }
    mostra();
  }

  /* Di solito si resta mangiati. Con la schiena dritta c'è il caso raro; ogni tanto briciola o Bollettino 0. */
  function esito() {
    const mancano = (k) => !memoria.finali.includes(k);
    if (G.dignita >= 55 && (mancano('raro') || Math.random() < 0.5)) return 'raro';
    if (mancano('mangiato')) return 'mangiato';
    const altri = ['bollettino', 'confermato'].filter(mancano);
    if (altri.length && Math.random() < 0.7) return altri[0];
    return caso(['mangiato', 'mangiato', 'mangiato', 'bollettino', 'confermato']);
  }

  function elenco(a) { return a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a[a.length - 1]}`; }

  function finale(quale) {
    turno++;
    const f = D.FINALI[quale], box = $('s-racconto'), ruolo = quale === 'sazio';
    if (!memoria.finali.includes(quale)) memoria.finali.push(quale);
    salva();
    schermo('racconto');
    box.className = 'schermo racconto fine';
    testata(quale === 'mezzanotte' ? '00:00' : '08:00', ruolo || G.inchiostro >= 25 && quale !== 'mezzanotte' ? '1 settembre' : 'Giugno');
    const c = crea('div', 'corpo');
    const h = crea('h2', 'titolo-fine', f.tit);
    h.tabIndex = -1;
    c.append(h, crea('p', '', f.t));

    if (!ruolo) {
      const dati = G.concesso.slice().sort(() => Math.random() - 0.5).slice(0, 4);
      const t = dati.length ? `In nove mesi hai dato: ${elenco(dati)}.` : 'In nove mesi non hai dato niente. Il primo della provincia.';
      c.append(crea('p', 'dato', t));
      G.dati = t;
      const ch = crea('div', 'chiusa');
      const m = crea('div', 'msg ragazzo'), b = crea('div', 'bolla');
      b.append(crea('em', '', 'Il ragazzo'), 'prof ma l\'anno prossimo c\'è?');
      m.append(volto(crea('span', 'volto'), 'ragazzo'), b);
      const r = crea('div', 'msg mia'), rb = crea('div', 'bolla');
      if (quale === 'raro') rb.textContent = 'Sì. Promesso.';
      else if (quale === 'confermato') rb.textContent = 'Sì. Fino a giugno, sì.';
      else { r.classList.add('scrive'); rb.append(crea('i'), crea('i'), crea('i')); r.setAttribute('aria-label', 'Stai scrivendo, e non sai cosa'); }
      r.append(rb);
      ch.append(m, r);
      c.append(ch);
    }

    if (quale === 'mezzanotte') c.append(tasto('La Signora ha trovato un altro foglio: riprova', 'si', () => { turno++; penna(); }));
    if (!ruolo) c.append(tasto('Gioca da Prof di ruolo', 'ruolo', diRuolo));
    const due = crea('div', 'coppia');
    due.append(tasto(ruolo ? 'Torna precario' : 'Altro anno', '', anno), tasto('Condividi', '', () => condividi(quale)));
    c.append(due);

    const n = crea('p', 'piccolo', `Finali scoperti: ${memoria.finali.length} di ${Object.keys(D.FINALI).length}`), al = crea('ul', 'album');
    al.append(...album());
    $('album').replaceChildren(...album());
    const vero = crea('details'), s = crea('summary', '', 'Quanto c\'è di vero?');
    const p = crea('p');
    p.innerHTML = 'La Signora è inventata. La trafila no: la famiglia può chiedere la conferma del supplente di sostegno <a href="https://www.orizzontescuola.it/conferma-supplenza-sostegno-2026-27-entro-domenica-31-maggio-la-richiesta-dei-genitori-chi-sono-i-docenti-interessati/" rel="noopener" target="_blank">entro il 31 maggio</a>, il dirigente valuta, il docente dà il consenso e a giugno arriva l\'esito. Ma non è una riserva del posto: <a href="https://www.orizzontescuola.it/conferma-supplenza-sostegno-e-assegnazione-provvisoria-chi-precede-in-caso-di-contrazione-di-posti/" rel="noopener" target="_blank">prima passano ruoli e assegnazioni provvisorie</a>. Regole riferite al 2026/27.';
    vero.append(s, p);
    c.append(n, al, vero, crea('p', 'credito', 'Realizzato dal Prof. Rossano Bella'));
    box.replaceChildren(quadro(f.img, f.tit), c);
    box.scrollTop = 0;
    h.focus({ preventScroll: true });
    S.suona(quale === 'treno' ? 'treno' : ['raro', 'confermato', 'sazio'].includes(quale) ? 'vittoria' : quale === 'mezzanotte' ? '' : 'giu');
  }

  /* ---------- da Prof di ruolo */

  async function diRuolo() {
    turno++;
    const mio = turno;
    G = { inchiostro: 100, dignita: 100, concesso: [], bloccato: 0, tasti: null };
    $('messaggi').replaceChildren();
    $('risposte').replaceChildren();
    schermo('chat');
    misure();
    volto($('d-volto'), 'prof');
    $('d-nome').textContent = 'Di ruolo';
    $('m-firma').querySelector('small').textContent = 'Firma: non richiesta';
    firma($('tratto-chat'), 0);
    for (const e of D.RUOLO) {
      testata(e.h, 'Un anno qualsiasi');
      contatto('signora');
      $('c-nome').textContent = 'Signora';
      $('c-stato').textContent = 'non osa disturbare';
      await dice('signora', e.t);
      await new Promise((ok) => {
        const b = tasto('No.', 'enorme', () => { G.tasti = null; $('risposte').replaceChildren(); ok(); });
        $('risposte').replaceChildren(b);
        G.tasti = [b, b];
      });
      if (mio !== turno) return;
      messaggio('mia', 'No.');
      S.suona('no');
      await attesa(250);
      await dice('signora', [e.r]);
      if (mio !== turno) return;
    }
    await attesa(500);
    tavola(true);
  }

  /* ---------- attestato da condividere */

  function righe(x, testo, largo) {
    const out = [];
    let r = '';
    for (const p of testo.split(' ')) {
      if (r && x.measureText(`${r} ${p}`).width > largo) { out.push(r); r = p; } else r = r ? `${r} ${p}` : p;
    }
    return [...out, r];
  }

  async function condividi(quale) {
    const f = D.FINALI[quale], cv = crea('canvas'), x = cv.getContext('2d');
    cv.width = 1080; cv.height = 1440;
    const testo = `La Firmetta: finale «${f.tit}». ${quale === 'sazio' ? 'Sono di ruolo.' : 'Tu quanto avresti ceduto?'}`;
    try {
      const im = new Image();
      im.src = `img/${f.img}.webp?v=1`;
      await im.decode();
      const font = (p, n) => `${p} ${n}px "Bricolage Grotesque", system-ui, sans-serif`;
      x.fillStyle = '#fffdf4'; x.fillRect(0, 0, 1080, 1440);
      x.strokeStyle = '#cfdcf2'; x.lineWidth = 2;
      for (let i = 0; i <= 1440; i += 40) { x.beginPath(); x.moveTo(0, i); x.lineTo(1080, i); x.moveTo(i, 0); x.lineTo(i, 1440); x.stroke(); }
      x.drawImage(im, 0, 60, 760, 640, 0, 0, 1080, 909);
      x.fillStyle = '#16265c'; x.font = font(800, 104);
      let y = 1010;
      for (const r of righe(x, f.tit, 960)) { x.fillText(r, 56, y); y += 100; }
      y -= 26;
      x.fillStyle = '#1b2140'; x.font = font(500, 37);
      for (const r of [...righe(x, f.t, 968), ...(quale === 'sazio' || !G.dati ? [] : righe(x, G.dati, 968))].slice(0, 6)) { x.fillText(r, 56, y); y += 47; }
      x.fillStyle = '#16265c'; x.fillRect(0, 1370, 1080, 70);
      x.fillStyle = '#fff'; x.font = font(700, 30);
      x.fillText('La Firmetta · Giochi del Meucci', 56, 1415);
      x.font = font(500, 26); x.textAlign = 'right';
      x.fillText('Prof. Rossano Bella', 1024, 1415);
      const blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.9));
      const file = new File([blob], `la-firmetta-${quale}.jpg`, { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) return void await navigator.share({ files: [file], text: `${testo} ${LINK}` });
      const a = crea('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      avviso('Attestato salvato. Non serve la firma.');
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      avviso('Condivisione non riuscita. Provi con una raccomandata.');
    }
  }

  /* ---------- comandi */

  $('comincia').addEventListener('click', () => { S.arma(); anno(); });
  $('comincia-ruolo').addEventListener('click', () => { S.arma(); diRuolo(); });
  $('suoni').addEventListener('click', () => {
    const on = S.cambia();
    $('suoni').setAttribute('aria-pressed', String(on));
    $('suoni').lastElementChild.textContent = on ? 'Suoni accesi' : 'Suoni spenti';
  });
  $('suoni').setAttribute('aria-pressed', String(S.acceso()));
  $('suoni').lastElementChild.textContent = S.acceso() ? 'Suoni accesi' : 'Suoni spenti';
  addEventListener('pointerdown', () => S.arma());
  addEventListener('keydown', (e) => {
    if (e.repeat || !G || !G.tasti) return;
    const b = { 1: G.tasti[0], 2: G.tasti[1] }[e.key];
    if (b && !b.disabled) b.click();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) S.penna(false); });

  if (memoria.finali.length) { $('comincia-ruolo').hidden = false; $('blocco-ruolo').hidden = true; }
  $('album').replaceChildren(...album());
  const titolo = document.querySelector('.inizio .tratto');
  firma(titolo, 0);
  titolo.style.transition = 'stroke-dashoffset 2.4s ease-in-out .3s';
  requestAnimationFrame(() => requestAnimationFrame(() => firma(titolo, 1)));

  /* Per le prove: ?prova espone lo stato. */
  if (new URLSearchParams(location.search).has('prova')) window.PROVA = { get G() { return G; }, P, penna, finale, tavola, trafila, diRuolo, anno, set(g) { turno++; G = Object.assign({ inchiostro: 60, dignita: 60, concesso: ['quarantuno sedie', 'la Panda', 'il respiro', 'le domeniche'], bloccato: 0 }, g); } };
})();
