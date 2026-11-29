/* =========================================================
   Lo scaffale: costruzione della pagina.

   Ogni lavoro diventa un DORSO. Due misure lo descrivono:
   - lo SPESSORE viene dal numero di pagine (dato reale);
   - l'ALTEZZA viene da un'impronta calcolata sull'ID del design,
     quindi è sempre la stessa per lo stesso lavoro ma varia fra
     un lavoro e l'altro: serve a far sembrare uno scaffale vero
     invece di un pettine. Non vuol dire niente, e non è scritta
     da nessuna parte come se lo volesse dire.
   ========================================================= */

(function () {
  const root = document.documentElement;
  const CHIAVE_TEMA = "tema-scaffale";

  /* ---------------- Tema ---------------- */

  const salvato = localStorage.getItem(CHIAVE_TEMA);
  root.dataset.theme = salvato === "dark" || salvato === "light" ? salvato : "light";

  const interruttore = document.querySelector("[data-tema]");
  if (interruttore) {
    const aggiornaEtichetta = () => {
      const scuro = root.dataset.theme === "dark";
      interruttore.setAttribute("aria-pressed", String(scuro));
      interruttore.textContent = scuro ? "Carta" : "Lavagna";
    };
    aggiornaEtichetta();
    interruttore.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem(CHIAVE_TEMA, root.dataset.theme);
      aggiornaEtichetta();
    });
  }

  /* ---------------- Utilità ---------------- */

  function esc(testo) {
    return String(testo)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Toglie gli accenti per la ricerca: chi cerca "unita" o "liberta"
     senza accento deve trovare "L'unità d'Italia" e "La libertà nel
     mondo", altrimenti su una pagina in italiano non trova mezza cosa. */
  function piatto(testo) {
    return String(testo)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  /* Impronta stabile: stesso ID, stesso numero, sempre. */
  function impronta(testo) {
    let h = 2166136261;
    for (let i = 0; i < testo.length; i += 1) {
      h ^= testo.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  const spessore = (pp) => Math.round(21 + Math.min(pp, 30) * 1.15);
  /* Frazione del ripiano, non pixel: il CSS la moltiplica per --riga. */
  const altezzaDorso = (id) => (0.84 + (impronta(id) % 33) / 200).toFixed(3);
  const inclinazione = (id) => -9 + (impronta(id + "s") % 17);

  function adesivo(simbolo, materia, id) {
    return (
      '<span class="adesivo" aria-hidden="true" style="--tinta: var(--c-' + materia + ');' +
      " --tinta-adesivo: var(--a-" + materia + "); --rot: " + inclinazione(id || simbolo) + 'deg">' +
      '<svg viewBox="0 0 40 40"><use href="#' + simbolo + '"></use></svg></span>'
    );
  }

  const chiaviMaterie = Object.keys(window.MATERIE);
  const lavoriDi = (materia) => window.CANVA.filter((v) => v.materia === materia);

  /* ---------------- La fascia d'apertura ---------------- */

  function costruisciFascia() {
    const contenitore = document.getElementById("fascia-dorsi");
    if (!contenitore) return;

    /* I lavori in fila, raggruppati per materia: la fascia mostra
       anche le proporzioni fra un ripiano e l'altro. */
    const pezzi = [];
    let indice = 0;
    chiaviMaterie.forEach((m, mi) => {
      if (mi > 0) pezzi.push('<span class="fascia-gap" aria-hidden="true"></span>');
      lavoriDi(m).forEach((v) => {
        const h = Math.round(28 + Math.min(v.pp, 29) * 2.4);
        pezzi.push(
          '<span class="fascia-dorso" style="--tinta: var(--c-' + v.materia + ');' +
          " --h: " + h + "px; --i: " + Math.min(indice, 40) + '" title="' + esc(v.titolo) + '"></span>'
        );
        indice += 1;
      });
    });

    contenitore.innerHTML = pezzi.join("");

    const pagine = window.CANVA.reduce((somma, v) => somma + (Number(v.pp) || 0), 0);
    document.getElementById("fascia-conto").textContent = window.CANVA.length;
    document.getElementById("fascia-pagine").textContent = pagine.toLocaleString("it-IT");
    document.getElementById("fascia-materie").textContent = chiaviMaterie.length;
  }

  /* ---------------- Le cartelline ---------------- */

  let filtroMateria = "";

  function materieDelleCartelline() {
    const viste = new Set();
    const elenco = [];
    window.ATTIVITA_WEB.forEach((a) => {
      if (viste.has(a.materia)) return;
      viste.add(a.materia);
      elenco.push({ label: a.materia, tinta: a.tinta });
    });
    return elenco;
  }

  function costruisciFiltriCartelline() {
    const contenitore = document.getElementById("filtri-cartelline");
    if (!contenitore) return;

    const materie = materieDelleCartelline();
    const bottoni =
      '<button type="button" class="filtro" data-materia="" aria-pressed="true" style="--tinta-filtro: var(--inchiostro)">Tutte</button>' +
      materie
        .map(
          (m) =>
            '<button type="button" class="filtro" data-materia="' +
            esc(m.label) +
            '" aria-pressed="false" style="--tinta-filtro: var(--c-' +
            esc(m.tinta) +
            ')">' +
            esc(m.label) +
            "</button>"
        )
        .join("");

    contenitore.innerHTML = bottoni;

    contenitore.addEventListener("click", (ev) => {
      const bottone = ev.target.closest(".filtro");
      if (!bottone || !contenitore.contains(bottone)) return;
      filtroMateria = bottone.dataset.materia || "";
      contenitore.querySelectorAll(".filtro").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === bottone));
      });
      applicaFiltroCartelline();
    });
  }

  function applicaFiltroCartelline() {
    const contenitore = document.getElementById("cartelliera");
    const esito = document.getElementById("esito-cartelline");
    const binario = document.querySelector(".cartelliera-binario");
    if (!contenitore) return;

    let visibili = 0;
    contenitore.querySelectorAll(".cartellina").forEach((card) => {
      const ok = !filtroMateria || card.dataset.materia === filtroMateria;
      card.hidden = !ok;
      if (ok) visibili += 1;
    });

    if (esito) {
      if (!filtroMateria) {
        esito.textContent = "Scorri le cartelline · si aprono anche dal telefono";
      } else if (visibili === 0) {
        esito.textContent = "Nessuna cartellina per «" + filtroMateria + "»";
      } else if (visibili === 1) {
        esito.textContent = "1 cartellina di " + filtroMateria;
      } else {
        esito.textContent = visibili + " cartelline di " + filtroMateria;
      }
    }

    const riduci = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (giostra) {
      giostra.reInit({ slides: cartellineVisibili() });
      giostra.scrollTo(0, riduci);
    } else if (binario) {
      binario.scrollTo({ left: 0, behavior: riduci ? "auto" : "smooth" });
    }
  }

  /* ---------------- La giostra delle cartelline (Embla) ----------------
     Senza Embla il binario scorre da solo col CSS (scroll-snap): va bene col
     dito e col trackpad, ma col mouse non si trascina. Se la libreria arriva
     dal CDN, il binario diventa trascinabile e compaiono le frecce; se non
     arriva, resta tutto com'era. */

  let giostra = null;

  function cartellineVisibili() {
    const visibili = Array.from(document.querySelectorAll("#cartelliera .cartellina:not([hidden])"));
    document.querySelectorAll("#cartelliera .cartellina.ultima").forEach((c) => c.classList.remove("ultima"));
    if (visibili.length) visibili[visibili.length - 1].classList.add("ultima");
    return visibili;
  }

  function collegaGiostra() {
    const binario = document.querySelector(".cartelliera-binario");
    const contenitore = document.getElementById("cartelliera");
    const frecce = document.getElementById("frecce-cartelline");
    if (!binario || !contenitore || typeof window.EmblaCarousel !== "function") return;

    const plugin = [];
    if (typeof window.EmblaCarouselWheelGestures === "function") {
      plugin.push(window.EmblaCarouselWheelGestures({ forceWheelAxis: "x" }));
    }

    try {
      giostra = window.EmblaCarousel(
        binario,
        {
          container: contenitore,
          slides: cartellineVisibili(),
          align: "start",
          containScroll: "trimSnaps",
          dragFree: true,
          skipSnaps: true,
        },
        plugin
      );
    } catch (errore) {
      giostra = null;
      return;
    }
    binario.classList.add("con-giostra");

    if (frecce) {
      const prima = frecce.querySelector("[data-verso='prima']");
      const dopo = frecce.querySelector("[data-verso='dopo']");
      const aggiorna = () => {
        prima.disabled = !giostra.canScrollPrev();
        dopo.disabled = !giostra.canScrollNext();
        frecce.hidden = prima.disabled && dopo.disabled;
      };
      prima.addEventListener("click", () => giostra.scrollPrev());
      dopo.addEventListener("click", () => giostra.scrollNext());
      giostra.on("select", aggiorna).on("reInit", aggiorna).on("scroll", aggiorna);
      aggiorna();
    }

    /* Con la tastiera il browser proverebbe a scorrere il binario da solo per
       mostrare il link a fuoco: lo rimettiamo a zero e facciamo scorrere Embla. */
    binario.addEventListener("focusin", (ev) => {
      const card = ev.target.closest(".cartellina");
      binario.scrollLeft = 0;
      if (!card) return;
      const indice = giostra.slideNodes().indexOf(card);
      if (indice >= 0 && !giostra.slidesInView().includes(indice)) giostra.scrollTo(indice);
    });
  }

  function costruisciCartelline() {
    const contenitore = document.getElementById("cartelliera");
    if (!contenitore) return;

    contenitore.innerHTML = window.ATTIVITA_WEB.map((a, i) => {
      const altri = (a.extra || [])
        .map((e) => '<a href="' + esc(e.url) + '">' + esc(e.label) + "</a>")
        .join("");
      const copertina = a.copertina
        ? '<figure class="cartellina-copertina">' +
          '<img src="' + esc(a.copertina) + '" alt="" width="1200" height="630" loading="' +
          (i === 0 ? "eager" : "lazy") + '"' +
          (i === 0 ? ' fetchpriority="high"' : "") +
          ">" +
          (a.citazione
            ? '<figcaption class="cartellina-citazione"><q>' + esc(a.citazione) + "</q></figcaption>"
            : "") +
          "</figure>"
        : "";
      return (
        '<article class="cartellina entra" data-materia="' + esc(a.materia) + '"' +
        ' style="--tinta: var(--c-' + a.tinta + '); --i: ' + i + '">' +
        copertina +
        '<div class="cartellina-corpo">' +
        '<div class="cartellina-testa">' +
        '<span class="cartellina-dove">' + esc(a.materia) + " · " + esc(a.classe) + "</span>" +
        adesivo(a.adesivo, a.tinta, a.titolo) +
        "</div>" +
        (a.annoProf === 3 || a.annoProf === 4
          ? '<span class="cartellina-bollino" data-anno="' + esc(String(a.annoProf)) + '"' +
            ' title="' + esc(a.annoProf === 3 ? "Terza professionale" : "Quarta professionale") + '"' +
            ' aria-label="' + esc(a.annoProf === 3 ? "Terza professionale" : "Quarta professionale") + '">' +
            esc(String(a.annoProf)) + "</span>"
          : "") +
        '<h3><a href="' + esc(a.url) + '">' + esc(a.titolo) + "</a></h3>" +
        "<p>" + esc(a.descrizione) + "</p>" +
        (altri ? '<div class="cartellina-altro">' + altri + "</div>" : "") +
        "</div>" +
        "</article>"
      );
    }).join("");

    applicaFiltroCartelline();
  }

  /* ---------------- I ripiani ---------------- */

  function costruisciRipiani() {
    const contenitore = document.getElementById("ripiani");
    if (!contenitore) return;

    contenitore.innerHTML = chiaviMaterie
      .map((chiave) => {
        const info = window.MATERIE[chiave];
        const lavori = lavoriDi(chiave);
        const dorsi = lavori
          .map(function (v, i) {
            const etichetta = v.titolo + " — " + info.label + ", " + v.pp + " pagine";
            return (
              '<button type="button" class="dorso entra" data-id="' + esc(v.id) + '"' +
              ' style="--tinta: var(--c-' + chiave + "); --sp: " + spessore(v.pp) + "px;" +
              " --h: " + altezzaDorso(v.id) + "; --i: " + Math.min(i, 18) + '"' +
              ' aria-label="' + esc(etichetta) + '" title="' + esc(etichetta) + '">' +
              '<span class="dorso-corpo"><span class="dorso-titolo">' + esc(v.titolo) + "</span></span>" +
              "</button>"
            );
          })
          .join("");

        return (
          '<section class="ripiano" data-materia="' + chiave + '" style="--tinta: var(--c-' + chiave + ')">' +
          '<div class="ripiano-testa">' +
          adesivo(info.adesivo, chiave, chiave) +
          "<h3>" + esc(info.label) + "</h3>" +
          '<span class="ripiano-conto" data-conto>' + lavori.length + " lavori</span>" +
          '<span class="ripiano-riga" aria-hidden="true"></span>' +
          "</div>" +
          '<div class="ripiano-dorsi">' + dorsi + "</div>" +
          "</section>"
        );
      })
      .join("");
  }

  /* ---------------- Ricerca ---------------- */

  function collegaRicerca() {
    const campo = document.getElementById("cerca");
    const esito = document.getElementById("esito");
    const ripiani = Array.from(document.querySelectorAll(".ripiano"));
    if (!campo || !ripiani.length) return;

    function filtra() {
      const cerca = piatto(campo.value.trim());
      let visibili = 0;

      ripiani.forEach((ripiano) => {
        let rimasti = 0;
        ripiano.querySelectorAll(".dorso").forEach((dorso) => {
          const titolo = piatto(dorso.getAttribute("aria-label") || "");
          const passa = !cerca || titolo.includes(cerca);
          dorso.hidden = !passa;
          if (passa) rimasti += 1;
        });
        ripiano.hidden = rimasti === 0;
        ripiano.querySelector("[data-conto]").textContent =
          rimasti + (rimasti === 1 ? " lavoro" : " lavori");
        visibili += rimasti;
      });

      if (!cerca) {
        esito.textContent = "";
      } else if (visibili === 0) {
        esito.textContent = "Nessun titolo contiene « " + campo.value.trim() + " ». Prova con una parola sola.";
      } else {
        esito.textContent = visibili === 1 ? "Un lavoro trovato." : visibili + " lavori trovati.";
      }
    }

    campo.addEventListener("input", filtra);
  }

  /* ---------------- La scheda del volume ---------------- */

  function quizPerTitolo(titolo, id) {
    const t = piatto(titolo);
    const lista = Array.isArray(window.QUIZ) ? window.QUIZ : [];
    const trovati = lista.filter((q) => {
      if (id && Array.isArray(q.ids) && q.ids.includes(id)) return true;
      return (q.chiavi || []).some((k) => {
        const chiave = piatto(k);
        return chiave.length >= 4 && t.includes(chiave);
      });
    });
    /* Quizizz prima di Kahoot; poi per numero di domande. */
    trovati.sort((a, b) => {
      const pa = a.piattaforma === "quizizz" ? 0 : 1;
      const pb = b.piattaforma === "quizizz" ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return (b.domande || 0) - (a.domande || 0);
    });
    /* Stesso URL una sola volta (più chiavi possono portare allo stesso quiz). */
    const visti = new Set();
    return trovati.filter((q) => {
      if (visti.has(q.url)) return false;
      visti.add(q.url);
      return true;
    });
  }

  function riempiQuiz(titolo, id) {
    const blocco = document.getElementById("scheda-quiz");
    const lista = document.getElementById("scheda-quiz-lista");
    if (!blocco || !lista) return;

    const quiz = quizPerTitolo(titolo, id);
    if (!quiz.length) {
      blocco.hidden = true;
      lista.innerHTML = "";
      return;
    }

    lista.innerHTML = quiz
      .map((q) => {
        const badge = q.piattaforma === "kahoot" ? "Kahoot" : "Quizizz";
        const meta = [
          q.domande ? q.domande + " domande" : "",
          q.livello || "",
        ]
          .filter(Boolean)
          .join(" · ");
        return (
          '<li><a href="' + esc(q.url) + '" target="_blank" rel="noopener">' +
          '<span class="scheda-quiz-badge" data-p="' + esc(q.piattaforma) + '">' + badge + "</span>" +
          '<span class="scheda-quiz-testo"><strong>' + esc(q.titolo) + "</strong>" +
          (meta ? '<span class="scheda-quiz-meta">' + esc(meta) + "</span>" : "") +
          "</span></a></li>"
        );
      })
      .join("");
    blocco.hidden = false;
  }

  function collegaScheda() {
    const scheda = document.getElementById("scheda");
    if (!scheda || typeof scheda.showModal !== "function") return;

    const perId = {};
    window.CANVA.forEach((v) => { perId[v.id] = v; });

    document.getElementById("ripiani").addEventListener("click", (ev) => {
      const dorso = ev.target.closest(".dorso");
      if (!dorso) return;
      const v = perId[dorso.dataset.id];
      if (!v) return;

      const info = window.MATERIE[v.materia];
      scheda.style.setProperty("--tinta", "var(--c-" + v.materia + ")");
      document.getElementById("scheda-adesivo").outerHTML =
        adesivo(info.adesivo, v.materia, v.id).replace(
          'class="adesivo"',
          'class="adesivo scheda-adesivo" id="scheda-adesivo"'
        );
      document.getElementById("scheda-materia").textContent = info.label;
      document.getElementById("scheda-dati").textContent =
        v.pp + (v.pp === 1 ? " pagina" : " pagine") + (v.periodo ? " · " + v.periodo : "");
      document.getElementById("scheda-titolo").textContent = v.titolo;
      document.getElementById("scheda-link").href = canvaLink(v.id);
      riempiQuiz(v.titolo, v.id);

      /* L'anteprima resta nascosta finché l'immagine non è arrivata davvero:
         i lavori aggiunti dopo l'ultima ricognizione non hanno il file, e
         un riquadro vuoto sarebbe peggio di nessun riquadro. */
      const cornice = document.getElementById("scheda-anteprima");
      const img = document.getElementById("scheda-img");
      cornice.hidden = true;
      img.onload = () => { cornice.hidden = false; };
      img.onerror = () => { cornice.hidden = true; };
      img.alt = "Prima pagina di « " + v.titolo + " »";
      img.src = "img/canva/" + v.id + ".jpg";

      scheda.showModal();
    });

    scheda.addEventListener("click", (ev) => {
      if (ev.target.closest("[data-chiudi]") || ev.target === scheda) scheda.close();
    });
  }

  /* ---------------- Avvio ---------------- */

  document.addEventListener("DOMContentLoaded", () => {
    costruisciFascia();
    costruisciFiltriCartelline();
    costruisciCartelline();
    collegaGiostra();
    costruisciRipiani();
    collegaRicerca();
    collegaScheda();
  });
})();
