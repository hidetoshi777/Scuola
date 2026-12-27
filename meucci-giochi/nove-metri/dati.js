/* Nove metri quadri: tutti i testi e i numeri. Persone, paesi e fatti inventati. Purtroppo verosimili.
   Oggetto: w,d caselle · su = può stare sopra un mobile · regge = altezza del piano d'appoggio
            manca:[morale, euro] ogni mese in cui non ce l'hai · fuori = cosa succede se lo lasci in corridoio */
(function (radice) {
  'use strict';
  const STIPENDIO = 1560, SPESE = 780;

  const OGGETTI = {
    letto: { nome: 'Letto', w: 3, d: 2, testa: true, regge: 0.72, manca: [-9, 0], serve: 'per dormire, dicono', fuori: 'Il letto è rimasto in corridoio. Ora ci dorme un dottorando.' },
    scrivania: { nome: 'Scrivania', w: 2, d: 1, regge: 1.14, manca: [-3, 0], serve: 'ci sta roba sopra', fuori: 'Addio scrivania. Da stasera correggi sulle ginocchia. Hai quarantatré anni: scricchiolano.' },
    sedia: { nome: 'Sedia', w: 1, d: 1, giri: 4, manca: [-3, 0], serve: 'il tuo salotto', fuori: 'La sedia se l\'è presa il vicino. Adesso hai un posto in piedi, come in graduatoria.' },
    armadio: { nome: 'Armadio', w: 2, d: 1, regge: 2.6, manca: [-3, 0], serve: 'ci sta roba sopra', fuori: 'Niente armadio. Vivi di quello che sta nella valigia. Con la testa eri già lì.' },
    valigia: { nome: 'Valigia', w: 2, d: 1, su: true, manca: [-2, 0], serve: 'mai disfatta del tutto', fuori: 'Hai perso la valigia. Ottimista.' },
    stendino: { nome: 'Stendino', w: 3, d: 1, manca: [-5, 0], serve: 'bucato di settembre', fuori: 'Senza stendino i panni ti asciugano addosso. In quattro giorni.' },
    pacco: { nome: 'Pacco da giù', w: 2, d: 2, su: true, manca: [0, 0], serve: 'ventidue chili di «due cosine»', fuori: 'Il pacco della mamma è rimasto fuori. Il pianerottolo ha scoperto il caciocavallo e adesso parla anche di sentimenti.', perso: [-12, 0] },
    compiti: { nome: 'Compiti', w: 1, d: 1, su: true, manca: [-2, 0], serve: 'ventotto temi, sette idee', fuori: 'Ventotto temi dimenticati in corridoio. Nessuno ha reclamato. Nemmeno gli autori.' },
    moka: { nome: 'Angolo cottura', w: 1, d: 1, su: true, manca: [-4, -20], serve: 'cucina abitabile, da una moka', fuori: 'Senza moka vai di macchinetta. Il caffè sa di brodo. Il brodo sa di caffè.' },
    franco: { nome: 'Franco', w: 1, d: 1, giri: 2, manca: [-6, 0], serve: 'deumidificatore. Ti ascolta', fuori: 'Hai lasciato fuori Franco. Due litri al giorno, mai una parola fuori posto. Mai una parola.' },
    pc: { nome: 'Computer', w: 1, d: 1, giri: 2, su: true, manca: [-2, -35], serve: 'registro elettronico', fuori: 'Senza computer, niente registro. Il preside ti ha scritto «URGENTE» quattro volte. Finalmente qualcuno ti cerca.' },
    stufa: { nome: 'Stufetta', w: 1, d: 1, giri: 2, manca: [-4, 0], serve: 'o lei o il phon', fuori: 'Senza stufetta dormi col cappotto. Quello buono, del concorso.' },
    albero: { nome: 'Alberello', w: 1, d: 1, su: true, manca: [-5, 0], serve: '3,99 euro di atmosfera', fuori: 'L\'alberello è rimasto fuori. Natale lo illumina il caricabatterie.' },
    gennaro: { nome: '{coinq}', w: 3, d: 1, testa: true, manca: [0, -300], serve: 'paga 300 € e russa', fuori: 'Hai lasciato {coinq} in corridoio. L\'affitto adesso lo paghi intero. Lui lì ha il Wi-Fi.' },
    bici: { nome: 'Bicicletta', w: 3, d: 1, manca: [-2, -70], serve: 'evita 70 € di autobus', fuori: 'Niente bici. Quattordici chilometri e un autobus che passa quando ci crede.' },
    basilico: { nome: 'Basilico', w: 1, d: 1, su: true, manca: [-3, 0], serve: 'l\'unico siciliano che attecchisce', fuori: 'Il basilico è rimasto fuori. È durato più di certe supplenze.' },
    vestiti: { nome: 'Vestiti', w: 2, d: 1, su: true, manca: [0, 0], serve: 'umidi dal 4 ottobre', fuori: 'Parti con quello che hai addosso. È umido.' },
    /* ospiti di passaggio: arrivano con un imprevisto e a fine mese se ne vanno */
    secchio: { nome: 'Secchio', w: 1, d: 1, ospite: true, serve: 'solo sotto la goccia' },
    collegio: { nome: 'Collegio docenti', w: 2, d: 1, ospite: true, serve: 'camicia sopra, pigiama sotto' },
    mamma: { nome: 'Mamma', w: 3, d: 2, su: true, solo: 'letto', testa: true, ospite: true, serve: 'vuole il letto, tutto' },
    comitiva: { nome: 'Visita guidata', w: 2, d: 1, ospite: true, serve: 'Ernesto e due curiosi' },
    scope: { nome: 'Scope', w: 1, d: 1, fisso: true, serve: 'c\'erano prima di te' },
    caldaia: { nome: 'Caldaia', w: 1, d: 1, fisso: true, serve: 'non toccare' }
  };

  const STANZE = {
    s55: { w: 5, d: 5 }, s54: { w: 5, d: 4 }, s44: { w: 4, d: 4 }, s43: { w: 4, d: 3 }, trolley: { w: 3, d: 2, senzaPorta: true }
  };

  /* affitto: differenza al mese · acqua: quanta pioggia · solo: solitudine · extra: altre righe del conto */
  const SEDI = {
    milano: { nome: 'Milano', carta: 'Cattedra spezzata in tre scuole', testo: 'C\'è tutto. Costa tutto. Un milione e mezzo di persone, e in metro ti guarda solo la tua immagine riflessa.', quota: 'Quasi metà', scuola2: 'in fondo alla linea rossa',
      affitto: 130, acqua: 0.8, solo: -3, spesa: 'Mangiare, metro, bollette, marche da bollo', extra: [['Ripetizioni a uno che guadagna più di te', 60]], fatti: ['650 € di affitto', 'pioggia normale', 'solitudine affollata'] },
    pianura: { nome: 'Nebbiate di Sotto', carta: 'Diciotto ore e un autobus', testo: 'Pianura. Se c\'è altro, nessuno l\'ha mai visto. Un bar, una chiesa, un autobus al giorno. L\'autobus è quello di ieri.', quota: 'Un terzo', scuola2: 'a Nebbiate di Sopra',
      affitto: 0, acqua: 1, solo: -4, spesa: 'Mangiare, treno, bollette, marche da bollo', extra: [], fatti: ['520 € di affitto', 'piove sempre', 'solitudine classica'] },
    monte: { nome: 'Vall\'Ultima', carta: 'Pluriclasse, sette alunni', testo: 'Milleduecento metri. Quando nevica la scuola chiude e tu ci resti dentro. Gli abitanti sono 94. Hanno già votato: non sei il novantacinquesimo.', quota: 'Un quarto', scuola2: 'a Vall\'Ultima di Sopra', neve: true,
      affitto: -90, acqua: 1.1, solo: -6, spesa: 'Mangiare, legna, bollette, marche da bollo', extra: [['Catene da neve, per le scarpe', -40]], fatti: ['430 € di affitto', 'nevica', 'solitudine d\'alta quota'] }
  };

  const CHI = {
    ernesto: { nome: 'Sig. Ernesto, proprietario', volto: 3 }, mamma: { nome: 'Mamma', volto: 4 }, gennaro: { nome: '{coinq}, da {altra}', volto: 5 },
    preside: { nome: 'Il preside', volto: 6 }, prof: { nome: 'Il Prof di ruolo', volto: 7 }, franco: { nome: 'Franco', volto: 8 }, tu: { nome: 'Tu', volto: 1 }, noipa: { nome: 'Ufficio stipendi', volto: -1 }
  };

  /* da: chi parla, t: cosa dice, se: solo se vero(stato) */
  const ha = (id) => (s) => s.tuoi.has(id), nonHa = (id) => (s) => !s.tuoi.has(id);
  const MESI = [
    { mese: 'Settembre', stanza: 's55', affitto: 520, titolo: 'Luminosa singola, nove metri quadri', bollini: ['contesto signorile', 'no perditempo'],
      arriva: ['letto', 'armadio', 'scrivania', 'valigia', 'sedia'],
      voci: [
        { da: 'ernesto', t: 'Nove metri quadri, quasi tutti calpestabili. {quota} del suo stipendio: un regalo.' },
        { da: 'ernesto', t: 'Ai siciliani di solito non affitto. Poi ho visto i tre mesi di caparra e mi sono aperto di mente.' },
        { da: 'mamma', t: 'Mangiasti? Fammi vedere la casa. No, non il ripostiglio. La casa.' }],
      sedi: {
        milano: [{ da: 'ernesto', t: 'Milano! In venti minuti arriva dappertutto. Tranne a fine mese.' }],
        pianura: [{ da: 'ernesto', t: 'Benvenuto a Nebbiate di Sotto. Non si vede niente, ma le assicuro che non c\'è niente.' }],
        monte: [{ da: 'ernesto', t: 'Vall\'Ultima, aria purissima. È l\'unica cosa che non hanno portato via.' }] },
      gruppo: [214, ['Turi, Cuneo', 'Cerco stanza, massimo 400 €. Va bene anche in piedi.'], ['Enza, Novara', 'Io ho trovato in condivisione. Siamo in sei, ma uno lavora di notte.'], ['Carmelo, Brescia', 'Ho chiesto dov\'è il mare. Mi hanno indicato la grondaia.']],
      pioggia: 6, parole: [212, '«piacere, il supplente»: 190'],
      prof: 'Com\'è il Nord? Io ho la cattedra a quattrocento metri da casa. Ci vado in macchina.' },
    { mese: 'Ottobre', stanza: 's55', affitto: 520, titolo: 'Luminosa singola, luce da concordare', bollini: ['vista cortile', 'il cortile non ricambia'],
      arriva: ['stendino', 'pacco', 'compiti', 'moka'],
      voci: [
        { da: 'mamma', t: 'Ti mandai due cosine. Ventidue chili.' },
        { da: 'ernesto', t: 'I vicini segnalano odore di melanzane fritte. In quattro hanno chiesto la ricetta, per allegarla all\'esposto.' }],
      imprevisto: { id: 'secchio', riga: 'La perdita', da: 'ernesto', titolo: '17 ottobre, ore 3:12', testo: 'Gocciola dal soffitto. «Acqua corrente in camera», dice Ernesto, «e non gliela metto nemmeno in conto». Il secchio va lì sotto. Solo lì.',
        ok: ['Secchio al suo posto. Plic. Plic. Plic. È la prima volta che qualcuno ti risponde da settembre.', -1], ko: ['Niente secchio. Alle quattro la valigia galleggiava verso la porta. Voleva scendere anche lei.', -8] },
      gruppo: [214, ['Agata, Varese', 'Ho ordinato una granita con la brioche. Mi hanno portato un ghiacciolo e un cornetto. Separati.'], ['Turi, Cuneo', 'Io ho chiesto {unriso}. Mi hanno dato un supplì e delle scuse.'], ['Enza, Novara', 'Nella carbonara no, ma nella norma ho visto la panna. State seduti.']],
      pioggia: 23, parole: [96, '«no, il sacchetto no»: 61'],
      prof: 'Qui ventotto gradi, ieri bagno. È arrivata la circolare sulle sostituzioni, ma accanto al mio nome c\'è scritto ESENTE.' },
    { mese: 'Novembre', stanza: 's55', affitto: 520, titolo: 'Singola con parete verde naturale', bollini: ['bioedilizia', 'è muffa'],
      arriva: ['franco', 'pc'], senzaStipendio: true,
      voci: [
        { da: 'noipa', t: 'Gentile dipendente, il suo stipendio è in lavorazione. Lei invece ha già lavorato.' },
        { da: 'ernesto', t: 'Quella non è muffa. È una parete verde, in centro la pagano.' },
        { da: 'tu', t: 'Hai comprato un deumidificatore usato. L\'hai chiamato Franco. Va tutto bene?' }],
      imprevisto: { id: 'collegio', riga: 'Il collegio docenti', da: 'preside', titolo: 'Collegio docenti in videochiamata', testo: 'Ventuno punti all\'ordine del giorno. Ti serve un angolo di muro senza muffa. Hai comprato una libreria stampata: i libri sono finti, come il quorum.',
        ok: ['Tre ore e quaranta di collegio. Hai detto solo «mi sentite?». Non ti sentivano.', -2], ko: ['Il collegio l\'hai seguito dal bagno del bar. Si è sentito lo sciacquone. È stato messo a verbale, approvato all\'unanimità.', -7] },
      gruppo: [214, ['Carmelo, Brescia', 'A qualcuno è arrivato lo stipendio?'], [null, '213 persone stanno ridendo'], ['Concetta, Bergamo', 'Per i Morti ho portato la frutta martorana in sala professori. L\'hanno lavata.']],
      pioggia: 27, parole: [41, 'a Franco: 38'],
      prof: 'Non ti hanno pagato? Che strano. A me arriva il 23, puntuale come il mare.' },
    { mese: 'Dicembre', stanza: 's54', affitto: 560, titolo: 'Singola raccolta, facile da pulire', bollini: ['appena ristrutturata', 'da una parte sola'],
      arriva: ['stufa', 'albero'], via: ['pacco'],
      voci: [
        { da: 'ernesto', t: 'Ho ricavato un\'altra camera dalla sua. Un muretto di cartongesso, nemmeno se ne accorge.' },
        { da: 'ernesto', t: 'L\'affitto sale di quaranta euro. Più è piccola, meno spende a scaldarla.' },
        { da: 'mamma', t: 'Quannu scinni? Il letto è fatto. Da settembre.' }],
      gruppo: [214, ['Agata, Varese', 'Per Santa Lucia ho detto a scuola che non mangio né pane né pasta. Mi hanno mandata dalla psicologa.'], ['Turi, Cuneo', 'Scendo in pullman, diciannove ore. Il mio vicino si è già tolto le scarpe. Siamo ancora a Cuneo.'], ['Concetta, Bergamo', 'Io resto. Ho addobbato lo stendino.']],
      pioggia: 19, parole: [58, '«auguri anche a lei»: 57'],
      scelta: { titolo: 'Volo per {casa}, 23 dicembre', testo: '412 euro. Bagaglio escluso, sedile discutibile. Ad agosto con la stessa cifra andavi a Tokyo.',
        a: ['Scendo a casa (−412 €)', 16, -412, 'Sei giorni a casa. Quattro li hai passati a rispondere a «ma quando ti avvicini?». Gli altri due a tavola, che è la stessa cosa.'],
        b: ['Resto su', -14, 0, (s) => s.tuoi.has('franco') ? 'Cenone: minestrina, tu e Franco. Il brindisi l\'ha fatto lui, due litri.' : 'Cenone: minestrina e tu. A mezzanotte ti ha fatto gli auguri la banca.'] },
      prof: 'Scendi per Natale? Quanto ci metti? Io sei minuti, ma ho preso il semaforo rosso.' },
    { mese: 'Gennaio', stanza: 's54', affitto: 840, titolo: 'Doppia uso singola, uso doppia', bollini: ['clima familiare', 'famiglia non inclusa'],
      arriva: ['gennaro'], via: ['albero'],
      voci: [
        { da: 'ernesto', t: 'Le presento {coinq}, supplente pure lui. Così dividete l\'affitto. Che da oggi è aumentato, quindi dividete l\'aumento.' },
        { da: 'gennaro', t: 'Ciao. Russo.' },
        { da: 'gennaro', t: 'Non è il cognome. E comunque si dice {altroriso}.' }],
      sedi: { monte: [{ da: 'preside', t: 'Scuola chiusa per neve fino a nuovo ordine. Lei è già dentro? Allora annaffi le piante.' }] },
      gruppo: [214, ['Salvo, Lecco', 'Ragazzi, sono passato di ruolo!!!'], [null, 'Salvo è stato rimosso dal gruppo'], ['Enza, Novara', 'Condoglianze alla famiglia.']],
      pioggia: 24, parole: [73, '«{coinq}, girati»: 70'],
      prof: 'In due in una stanza? Dai, come in gita. Solo che la gita dura da undici anni.' },
    { mese: 'Febbraio', stanza: 's44', affitto: 840, titolo: 'Open space con affaccio stampato', bollini: ['ex sgabuzzino', 'lo è ancora'],
      arriva: ['scope'],
      voci: [
        { da: 'ernesto', t: 'La stanza l\'ho data a uno studente Erasmus. Lei passa nell\'open space. Stesso prezzo, non mi ringrazi.' },
        { da: 'ernesto', t: 'La finestra gliel\'ho stampata a colori.' },
        { da: 'gennaro', se: ha('gennaro'), t: 'Le scope non si spostano. C\'erano prima loro, gli ospiti siamo noi.' }],
      imprevisto: { id: 'mamma', riga: 'La mamma', da: 'mamma', titolo: 'È salita la mamma', testo: 'Tre giorni, diciannove ore di pullman, una parmigiana in braccio. Guarda lo sgabuzzino: «Bello l\'ingresso. E la casa?». Vuole il letto. Sgombro.',
        ok: ['Ha dormito nel tuo letto con gli occhi aperti. Ha lavato le lenzuola, i muri e {coinq}. Poi è ripartita e lo sgabuzzino, per la prima volta, è sembrato grande.', 13], ko: ['La mamma ha dormito in corridoio. In tre giorni ha fatto amicizia con tutto il palazzo. Tu in cinque mesi conosci l\'ascensore.', -6],
        senzaLetto: '«E dove dormi?» «In giro.» La mamma è rimasta tre giorni a guardarti dormire senza letto. Poi ha telefonato a un cugino che conosce uno. Quello è supplente a Udine.' },
      gruppo: [213, ['Carmelo, Brescia', 'Oggi c\'è il sole. Qualcuno sa se si può uscire o serve la domanda?'], ['Agata, Varese', 'Per Sant\'Agata ho acceso una candela alla finestra. Sono venuti i pompieri.'], ['Enza, Novara', 'Un collega mi ha chiesto se giù abbiamo internet. Gli ho risposto per lettera.']],
      pioggia: 22, parole: [39, 'alle scope: 12'],
      prof: 'Uno sgabuzzino? L\'abbiamo anche a scuola. Ci teniamo i supplenti.' },
    { mese: 'Marzo', stanza: 's44', affitto: 840, titolo: 'Open space, zona ben collegata', bollini: ['14 km dalla scuola', 'in salita'],
      arriva: ['bici', 'pacco'],
      voci: [
        { da: 'mamma', t: 'Ti mandai un altro pacco. Sei sciupato, si sente dalla voce.' }],
      sedi: {
        milano: [{ da: 'preside', t: 'Da domani completa l\'orario dall\'altra parte di Milano. Quattordici chilometri: un\'ora in metro, quaranta minuti in bici, dieci in ambulanza.' }],
        pianura: [{ da: 'preside', t: 'Da domani completa l\'orario a Nebbiate di Sopra. Quattordici chilometri. C\'è un bel panorama, quando c\'è.' }],
        monte: [{ da: 'preside', t: 'Da domani completa l\'orario a Vall\'Ultima di Sopra. Quattordici chilometri. La seggiovia è ferma dal 1994, ma in bici è tutta discesa. Al ritorno.' }] },
      gruppo: [213, ['Turi, Cuneo', 'Convocazione: due ore a settimana, fino a venerdì, a novanta chilometri. Accetto?'], [null, '212 persone hanno risposto «se non vai tu ci vado io»'], ['Concetta, Bergamo', 'Già presa. Scusa, Turi.']],
      pioggia: 25, parole: [52, '«scusi, passa il 14?»: 44'],
      scelta: { titolo: 'Trentotto e sette di febbre', testo: 'Fuori piove, dentro anche. La prima ora è in quinta B, {scuola2}.',
        a: ['Mi metto in malattia (−90 €)', 3, -90, 'È venuta la visita fiscale. In due non ci stavate: il modulo l\'ha compilato in corridoio.'],
        b: ['Vado lo stesso', -11, 0, 'Sei ore più la sostituzione della sesta. Il preside ti ha detto «bravo». Pensava fossi il tecnico della caldaia.'] },
      prof: 'Ho preso un giorno di permesso per cercare «permesso» sul vocabolario. Retribuito.' },
    { mese: 'Aprile', stanza: 's43', affitto: 840, titolo: 'Loft industriale, impianti a vista', bollini: ['riscaldamento autonomo', 'troppo'],
      arriva: ['caldaia'], via: ['scope'],
      voci: [
        { da: 'ernesto', t: 'Lo sgabuzzino mi serve per le scope. Per lei ho pensato al locale contatori.' },
        { da: 'ernesto', t: 'Riscaldamento incluso: si appoggi alla caldaia. Senza toccarla.' },
        { da: 'gennaro', se: ha('gennaro'), t: 'Se senti odore di gas sono io che cucino. Credo.' }],
      gruppo: [213, ['Enza, Novara', 'Pasquetta: nove gradi e arrustuta sul balcone. Mi hanno contestato il fumo, l\'odore e la gioia.'], ['Agata, Varese', 'Ho detto «mizzica» in classe. È partita una nota. A me.'], ['Carmelo, Brescia', 'Il mio padrone di casa ha messo il contatore anche alla porta.']],
      pioggia: 21, parole: [33, 'al contatore: 20'],
      prof: 'Ho visto la foto della stanza. E il resto della casa dov\'è?' },
    { mese: 'Maggio', stanza: 's43', affitto: 840, titolo: 'Loft industriale, richiestissimo', bollini: ['da altri supplenti', '41 in lista'],
      arriva: ['basilico'], via: ['pacco', 'bici', 'gennaro'], arretrati: 173,
      voci: [
        { da: 'gennaro', se: ha('gennaro'), t: 'Io mollo, scendo a {altra} a fare le consegne. Guadagno di più e vedo gente.' },
        { da: 'tu', se: ha('bici'), t: 'Ti hanno rubato la bici. Il lucchetto no: era d\'intralcio.' },
        { da: 'mamma', t: 'Ti spedii il basilico. Parlaci, che gli fa bene. Pure a te.' }],
      imprevisto: { id: 'comitiva', riga: 'La visita guidata', da: 'ernesto', titolo: 'Visita alla stanza', testo: 'Ernesto la fa vedere a due possibili inquilini. Adesso, con te dentro. Devono starci pure loro: due caselle, il tempo di un «luminosa».',
        ok: ['«E lui?» ha chiesto la ragazza. «Lui è compreso», ha detto Ernesto. Ti hanno misurato la testa.', -3], ko: ['Non ci stavano, l\'hanno vista dalla porta. «Intima», hanno detto. Ernesto ti ha messo in conto la figuraccia.', -3, -60] },
      gruppo: [213, ['Concetta, Bergamo', 'Tre anni a studiare per il concorso. Prima domanda: «Lei è proprio sicura?»'], [null, 'Il Prof di ruolo è entrato nel gruppo'], ['Il Prof di ruolo', 'Scusate, cercavo quello della barca.'], [null, 'Il Prof di ruolo ha lasciato il gruppo']],
      pioggia: 17, parole: [29, 'al basilico: 26'],
      scelta: { titolo: 'Concorso, sede d\'esame Pescara', testo: 'Un posto, 2.314 candidati. Prova alle otto, quindi si parte ieri.',
        a: ['Ci vado (−180 €)', 4, -180, 'Idoneo non vincitore. È il modo in cui lo Stato ti dice «restiamo amici».'],
        b: ['Lascio perdere', -6, 0, 'Ha vinto uno che si era iscritto per sbaglio. Ha rinunciato.'] },
      prof: 'Ho fatto domanda di trasferimento: dal secondo piano al primo.' },
    { mese: 'Giugno', stanza: 'trolley', affitto: 840, titolo: 'Bagaglio a mano, 40 × 20 × 25', bollini: ['libero dal 30 giugno', 'come te'],
      arriva: ['vestiti'], soloMio: true,
      voci: [
        { da: 'ernesto', t: 'Contratto finito! La caparra la trattengo: lei ha respirato sulle pareti.' },
        { da: 'tu', t: 'Il 30 giugno scadi, come uno yogurt. Tutto quello che è davvero tuo deve stare qui dentro.' }],
      gruppo: [213, ['Turi, Cuneo', 'Ho fatto domanda per la Sicilia: un posto, novemila domande. È per il custode di un faro. Il faro è spento.'], ['Enza, Novara', 'A settembre ci rivediamo tutti qui?'], [null, '212 persone hanno messo la faccina che ride. Turi quella che piange']],
      pioggia: 1, parole: [18, '«arrivederci»: 0'],
      prof: 'Dodici punti! Ancora trent\'anni così e mi raggiungi. Io sarò in pensione, ma il posto non te lo lascio lo stesso.' }
  ];
  const MIEI = ['compiti', 'franco', 'moka', 'pc', 'basilico', 'vestiti'];

  const FINALI = {
    punti: { nome: 'Dodici punti', testo: (s) => `Dieci mesi, ${s.pioggia} giorni di pioggia e dodici punti in graduatoria. Un collega li ha presi con un corso online, dal divano. Tuo nonno diceva «cu nesci, arrinesci»: chi parte, riesce. Lui non era mai uscito dal paese. Il Prof di ruolo ti offre una granita, poi si ricorda che è esente anche da quello.`, coda: 'Nuova convocazione: stessa provincia, nove ore settimanali, presa di servizio domani alle otto.' },
    franco: { nome: 'Franco viene con te', testo: () => 'Hai lasciato a terra mezza vita per far posto al deumidificatore. In aereo ha voluto il finestrino e sopra lo Stretto si è commosso: due litri. Tua madre ha apparecchiato per tre: dice che è un ragazzo tranquillo e che almeno lui lavora.', coda: 'Franco ha trovato posto fisso in cantina. Tu no.' },
    mamma: { nome: 'Lavorare per hobby', testo: (s) => `Hai insegnato dieci mesi e chiudi a ${s.conto} euro. Tecnicamente non è un lavoro, è un hobby costoso. Tua madre ti manda duecento euro e la frase «l'importante è che fai quello che ti piace».`, coda: 'I duecento euro li ha presi la banca, per dirti che non ne avevi.' },
    tetris: { nome: 'Soluzione abitativa', testo: () => 'Ci hai fatto stare quasi tutto. Ernesto ha fotografato la stanza e l\'ha rimessa online: «Smart living, arredato con gusto». Novecentocinquanta al mese, spese escluse. Tu pure.', coda: 'L\'annuncio ha già 41 richieste. Sei di loro sono tuoi colleghi di dipartimento.' },
    treno: { nome: 'Capolinea', testo: (s) => `${s.senzaLetto} mesi senza un letto. Ti sei addormentato sul regionale delle 5:12 e ti sei svegliato a Domodossola. Lì cercavano un supplente. Fino al 30 giugno.`, coda: 'Il controllore ti ha fatto la multa. Il preside, il contratto. Quasi lo stesso foglio.' }
  };

  /* L'annuncio che si manda ai colleghi: ogni riga vale solo se è successa davvero; se ne usano al massimo cinque. */
  const ANNUNCIO = (s) => [
    s.persi.includes('letto') ? 'Letto assente, sedia comodissima.' : s.posti.letto || s.tuoi.has('letto') ? 'Letto singolo, uso singolo, da sempre.' : '',
    s.fotoCon.includes('gennaro') ? 'Già abitata da {coinq}, che russa e dice «{altroriso}».' : '{coinq} in corridoio, compreso nel prezzo.',
    s.persi.includes('franco') && s.stanza !== 'trolley' ? 'Umidità originale, mai toccata.' : 'Deumidificatore affettuoso: ascolta e non giudica.',
    s.persi.includes('pacco') ? 'Pianerottolo che sa di caciocavallo.' : 'Odore di melanzane fritte, già denunciato.',
    s.persi.length > 7 ? `Le altre ${s.persi.length} cose sono in corridoio. Chiedere a loro.` : 'Finestra formato A4, vista mare a colori.',
  ].filter(Boolean);

  const D = { ANNUNCIO, STIPENDIO, SPESE, SEDI, OGGETTI, STANZE, CHI, MESI, MIEI, FINALI };
  if (typeof module !== 'undefined') module.exports = D; else radice.DATI = D;
})(this);
