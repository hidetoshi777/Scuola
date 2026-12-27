/* Nove metri quadri: tutti i testi e i numeri. Persone, paesi e fatti inventati. Purtroppo verosimili.
   Oggetto: w,d caselle · su = può stare sopra un mobile · regge = altezza del piano d'appoggio
            manca:[morale, euro] ogni mese in cui non ce l'hai · fuori = cosa succede se lo lasci in corridoio */
(function (radice) {
  'use strict';
  const STIPENDIO = 1560, SPESE = 780;

  const OGGETTI = {
    letto: { nome: 'Letto', w: 3, d: 2, regge: 0.72, manca: [-9, 0], serve: 'per dormire, dicono', fuori: 'Il letto è rimasto in corridoio. Ora ci dorme un dottorando.' },
    scrivania: { nome: 'Scrivania', w: 2, d: 1, regge: 1.14, manca: [-3, 0], serve: 'ci sta roba sopra', fuori: 'Addio scrivania. Da stasera correggi sulle ginocchia. Hai quarantatré anni: scricchiolano.' },
    sedia: { nome: 'Sedia', w: 1, d: 1, manca: [-3, 0], serve: 'il tuo salotto', fuori: 'La sedia se l\'è presa il vicino. Adesso hai un posto in piedi, come in graduatoria.' },
    armadio: { nome: 'Armadio', w: 2, d: 1, regge: 2.6, manca: [-3, 0], serve: 'ci sta roba sopra', fuori: 'Niente armadio. Vivi di quello che sta nella valigia. Con la testa eri già lì.' },
    valigia: { nome: 'Valigia', w: 2, d: 1, su: true, manca: [-2, 0], serve: 'mai disfatta del tutto', fuori: 'Hai perso la valigia. Ottimista.' },
    stendino: { nome: 'Stendino', w: 3, d: 1, manca: [-5, 0], serve: 'bucato di settembre', fuori: 'Senza stendino i panni ti asciugano addosso. In quattro giorni.' },
    pacco: { nome: 'Pacco da giù', w: 2, d: 2, su: true, manca: [0, 0], serve: 'ventidue chili di «due cosine»', fuori: 'Il pacco della mamma è rimasto fuori. Il pianerottolo ha scoperto il caciocavallo.', perso: [-12, 0] },
    compiti: { nome: 'Compiti', w: 1, d: 1, su: true, manca: [-2, 0], serve: 'ventotto temi, sette idee', fuori: 'Ventotto temi dimenticati in corridoio. Nessuno ha reclamato. Nemmeno gli autori.' },
    moka: { nome: 'Angolo cottura', w: 1, d: 1, su: true, manca: [-4, -20], serve: 'cucina abitabile, da una moka', fuori: 'Senza moka vai di macchinetta. Il caffè sa di brodo. Il brodo sa di caffè.' },
    franco: { nome: 'Franco', w: 1, d: 1, manca: [-6, 0], serve: 'deumidificatore. Ti ascolta', fuori: 'Hai lasciato fuori Franco. Due litri al giorno, mai una parola fuori posto. Mai una parola.' },
    pc: { nome: 'Computer', w: 1, d: 1, su: true, manca: [-2, -35], serve: 'registro elettronico', fuori: 'Senza computer, niente registro. Il preside ti ha scritto «URGENTE» quattro volte. Finalmente qualcuno ti cerca.' },
    stufa: { nome: 'Stufetta', w: 1, d: 1, manca: [-4, 0], serve: 'o lei o il phon', fuori: 'Senza stufetta dormi col cappotto. Quello buono, del concorso.' },
    albero: { nome: 'Alberello', w: 1, d: 1, su: true, manca: [-5, 0], serve: '3,99 euro di atmosfera', fuori: 'L\'alberello è rimasto fuori. Natale lo illumina il caricabatterie.' },
    gennaro: { nome: 'Gennaro', w: 3, d: 1, manca: [0, -300], serve: 'paga 300 € e russa', fuori: 'Hai lasciato Gennaro in corridoio. L\'affitto adesso lo paghi intero. Lui lì ha il Wi-Fi.' },
    bici: { nome: 'Bicicletta', w: 3, d: 1, manca: [-2, -70], serve: 'evita 70 € di autobus', fuori: 'Niente bici. Quattordici chilometri e un autobus che passa quando ci crede.' },
    basilico: { nome: 'Basilico', w: 1, d: 1, su: true, manca: [-3, 0], serve: 'l\'unico del Sud che attecchisce', fuori: 'Il basilico è rimasto fuori. È durato più di certe supplenze.' },
    vestiti: { nome: 'Vestiti', w: 2, d: 1, su: true, manca: [0, 0], serve: 'umidi dal 4 ottobre', fuori: 'Parti con quello che hai addosso. È umido.' },
    scope: { nome: 'Scope', w: 1, d: 1, fisso: true, serve: 'c\'erano prima di te' },
    caldaia: { nome: 'Caldaia', w: 1, d: 1, fisso: true, serve: 'non toccare' }
  };

  const STANZE = {
    s55: { w: 5, d: 5 }, s54: { w: 5, d: 4 }, s44: { w: 4, d: 4 }, s43: { w: 4, d: 3 }, trolley: { w: 3, d: 2, senzaPorta: true }
  };

  const CHI = {
    ernesto: { nome: 'Sig. Ernesto, proprietario', volto: 3 }, mamma: { nome: 'Mamma', volto: 4 }, gennaro: { nome: 'Gennaro', volto: 5 },
    preside: { nome: 'Il preside', volto: 6 }, prof: { nome: 'Il Prof di ruolo', volto: 7 }, franco: { nome: 'Franco', volto: 8 }, tu: { nome: 'Tu', volto: 1 }, noipa: { nome: 'Ufficio stipendi', volto: -1 }
  };

  /* da: chi parla, t: cosa dice, se: solo se vero(stato) */
  const ha = (id) => (s) => s.tuoi.has(id), nonHa = (id) => (s) => !s.tuoi.has(id);
  const MESI = [
    { mese: 'Settembre', stanza: 's55', affitto: 520, titolo: 'Luminosa singola, nove metri quadri', bollini: ['contesto signorile', 'no perditempo'],
      arriva: ['letto', 'armadio', 'scrivania', 'valigia', 'sedia'],
      voci: [
        { da: 'ernesto', t: 'Nove metri quadri, quasi tutti calpestabili. Un terzo del suo stipendio: un regalo.' },
        { da: 'ernesto', t: 'Ai meridionali di solito non affitto. Poi ho visto i tre mesi di caparra e mi sono aperto di mente.' },
        { da: 'mamma', t: 'Fammi vedere la casa. No, non il ripostiglio. La casa.' }],
      pioggia: 6, parole: [212, '«piacere, il supplente»: 190'],
      prof: 'Com\'è il Nord? Io ho la cattedra a quattrocento metri da casa. Ci vado in macchina.' },
    { mese: 'Ottobre', stanza: 's55', affitto: 520, titolo: 'Luminosa singola, luce da concordare', bollini: ['vista cortile', 'il cortile non ricambia'],
      arriva: ['stendino', 'pacco', 'compiti', 'moka'],
      voci: [
        { da: 'mamma', t: 'Ti ho mandato due cosine. Ventidue chili.' },
        { da: 'ernesto', t: 'Le piove dentro? È la casa che si affeziona.' }],
      pioggia: 23, parole: [96, '«no, il sacchetto no»: 61'],
      prof: 'Qui ventotto gradi. È arrivata la circolare sulle sostituzioni, ma accanto al mio nome c\'è scritto ESENTE.' },
    { mese: 'Novembre', stanza: 's55', affitto: 520, titolo: 'Singola con parete verde naturale', bollini: ['bioedilizia', 'è muffa'],
      arriva: ['franco', 'pc'], senzaStipendio: true,
      voci: [
        { da: 'noipa', t: 'Gentile dipendente, il suo stipendio è in lavorazione. Lei invece ha già lavorato.' },
        { da: 'ernesto', t: 'Quella non è muffa. È una parete verde, in centro la pagano.' },
        { da: 'tu', t: 'Hai comprato un deumidificatore usato. L\'hai chiamato Franco. Va tutto bene?' }],
      pioggia: 27, parole: [41, 'a Franco: 38'],
      prof: 'Non ti hanno pagato? Che strano. A me arriva il 23, puntuale come il mare.' },
    { mese: 'Dicembre', stanza: 's54', affitto: 560, titolo: 'Singola raccolta, facile da pulire', bollini: ['appena ristrutturata', 'da una parte sola'],
      arriva: ['stufa', 'albero'], via: ['pacco'],
      voci: [
        { da: 'ernesto', t: 'Ho ricavato un\'altra camera dalla sua. Un muretto di cartongesso, nemmeno se ne accorge.' },
        { da: 'ernesto', t: 'L\'affitto sale di quaranta euro. Più è piccola, meno spende a scaldarla.' }],
      pioggia: 19, parole: [58, '«auguri anche a lei»: 57'],
      scelta: { titolo: 'Volo per Catania, 23 dicembre', testo: '412 euro. Bagaglio escluso, sedile discutibile. Ad agosto con la stessa cifra andavi a Tokyo.',
        a: ['Scendo a casa (−412 €)', 16, -412, 'Sei giorni a casa. Quattro li hai passati a rispondere a «ma quando ti avvicini?».'],
        b: ['Resto su', -14, 0, (s) => s.tuoi.has('franco') ? 'Cenone: minestrina, tu e Franco. Il brindisi l\'ha fatto lui, due litri.' : 'Cenone: minestrina e tu. A mezzanotte ti ha fatto gli auguri la banca.'] },
      prof: 'Scendi per Natale? Quanto ci metti? Io sei minuti, ma ho preso il semaforo rosso.' },
    { mese: 'Gennaio', stanza: 's54', affitto: 840, titolo: 'Doppia uso singola, uso doppia', bollini: ['clima familiare', 'famiglia non inclusa'],
      arriva: ['gennaro'], via: ['albero'],
      voci: [
        { da: 'ernesto', t: 'Le presento Gennaro, supplente pure lui. Così dividete l\'affitto. Che da oggi è aumentato, quindi dividete l\'aumento.' },
        { da: 'gennaro', t: 'Ciao. Russo.' },
        { da: 'gennaro', t: 'Non è il cognome.' }],
      pioggia: 24, parole: [73, '«Gennà, girati»: 70'],
      prof: 'In due in una stanza? Dai, come in gita. Solo che la gita dura da undici anni.' },
    { mese: 'Febbraio', stanza: 's44', affitto: 840, titolo: 'Open space con affaccio stampato', bollini: ['ex sgabuzzino', 'lo è ancora'],
      arriva: ['scope'],
      voci: [
        { da: 'ernesto', t: 'La stanza l\'ho data a uno studente Erasmus. Lei passa nell\'open space. Stesso prezzo, non mi ringrazi.' },
        { da: 'ernesto', t: 'La finestra gliel\'ho stampata a colori.' },
        { da: 'gennaro', se: ha('gennaro'), t: 'Le scope non si spostano. C\'erano prima loro, gli ospiti siamo noi.' }],
      pioggia: 22, parole: [39, 'alle scope: 12'],
      prof: 'Uno sgabuzzino? L\'abbiamo anche a scuola. Ci teniamo i supplenti.' },
    { mese: 'Marzo', stanza: 's44', affitto: 840, titolo: 'Open space, zona ben collegata', bollini: ['14 km dalla scuola', 'in salita'],
      arriva: ['bici', 'pacco'],
      voci: [
        { da: 'preside', t: 'Da domani completa l\'orario a Nebbiate di Sopra. Quattordici chilometri. C\'è un bel panorama, quando c\'è.' },
        { da: 'mamma', t: 'Ti ho mandato un altro pacco. Sei sciupato, l\'ho sentito dalla voce.' }],
      pioggia: 25, parole: [52, '«scusi, passa il 14?»: 44'],
      scelta: { titolo: 'Trentotto e sette di febbre', testo: 'Fuori piove, dentro anche. La prima ora è in quinta B, a Nebbiate di Sopra.',
        a: ['Mi metto in malattia (−90 €)', 3, -90, 'È venuta la visita fiscale. In due non ci stavate: il modulo l\'ha compilato in corridoio.'],
        b: ['Vado lo stesso', -11, 0, 'Sei ore più la sostituzione della sesta. Il preside ti ha detto «bravo». Pensava fossi il tecnico della caldaia.'] },
      prof: 'Ho preso un giorno di permesso per cercare «permesso» sul vocabolario. Retribuito.' },
    { mese: 'Aprile', stanza: 's43', affitto: 840, titolo: 'Loft industriale, impianti a vista', bollini: ['riscaldamento autonomo', 'troppo'],
      arriva: ['caldaia'], via: ['scope'],
      voci: [
        { da: 'ernesto', t: 'Lo sgabuzzino mi serve per le scope. Per lei ho pensato al locale contatori.' },
        { da: 'ernesto', t: 'Riscaldamento incluso: si appoggi alla caldaia. Senza toccarla.' },
        { da: 'gennaro', se: ha('gennaro'), t: 'Se senti odore di gas sono io che cucino. Credo.' }],
      pioggia: 21, parole: [33, 'al contatore: 20'],
      prof: 'Ho visto la foto della stanza. E il resto della casa dov\'è?' },
    { mese: 'Maggio', stanza: 's43', affitto: 840, titolo: 'Loft industriale, richiestissimo', bollini: ['da altri supplenti', '41 in lista'],
      arriva: ['basilico'], via: ['pacco', 'bici', 'gennaro'], arretrati: 173,
      voci: [
        { da: 'gennaro', se: ha('gennaro'), t: 'Io mollo, vado a fare le consegne. Guadagno di più e vedo gente.' },
        { da: 'tu', se: ha('bici'), t: 'Ti hanno rubato la bici. Il lucchetto no: era d\'intralcio.' },
        { da: 'mamma', t: 'Ti ho spedito il basilico. Parlaci, che gli fa bene. Anche a te.' }],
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
      pioggia: 1, parole: [18, '«arrivederci»: 0'],
      prof: 'Dodici punti! Ancora trent\'anni così e mi raggiungi. Io sarò in pensione, ma il posto non te lo lascio lo stesso.' }
  ];
  const MIEI = ['compiti', 'franco', 'moka', 'pc', 'basilico', 'vestiti'];

  const FINALI = {
    punti: { nome: 'Dodici punti', testo: (s) => `Dieci mesi, ${s.pioggia} giorni di pioggia e dodici punti in graduatoria. Un collega li ha recuperati con un corso online, dal divano. Il Prof di ruolo ti offre una granita, poi si ricorda che è esente anche da quello.`, coda: 'Nuova convocazione: stessa provincia, nove ore settimanali, presa di servizio domani alle otto.' },
    franco: { nome: 'Franco viene con te', testo: () => 'Hai lasciato a terra mezza vita per far posto al deumidificatore. In aereo ha voluto il finestrino. Tua madre ha apparecchiato per tre: dice che è un ragazzo tranquillo e che almeno lui lavora.', coda: 'Franco ha trovato posto fisso in cantina. Tu no.' },
    mamma: { nome: 'Lavorare per hobby', testo: (s) => `Hai insegnato dieci mesi e chiudi a ${s.conto} euro. Tecnicamente non è un lavoro, è un hobby costoso. Tua madre ti manda duecento euro e la frase «l'importante è che fai quello che ti piace».`, coda: 'I duecento euro li ha presi la banca, per dirti che non ne avevi.' },
    tetris: { nome: 'Soluzione abitativa', testo: () => 'Ci hai fatto stare quasi tutto. Ernesto ha fotografato la stanza e l\'ha rimessa online: «Smart living, arredato con gusto». Novecentocinquanta al mese, spese escluse. Tu pure.', coda: 'L\'annuncio ha già 41 richieste. Sei di loro sono tuoi colleghi di dipartimento.' },
    treno: { nome: 'Capolinea', testo: (s) => `${s.senzaLetto} mesi senza un letto. Ti sei addormentato sul regionale delle 5:12 e ti sei svegliato a Domodossola. Lì cercavano un supplente. Fino al 30 giugno.`, coda: 'Il controllore ti ha fatto la multa. Il preside, il contratto. Quasi lo stesso foglio.' }
  };

  const D = { STIPENDIO, SPESE, OGGETTI, STANZE, CHI, MESI, MIEI, FINALI };
  if (typeof module !== 'undefined') module.exports = D; else radice.DATI = D;
})(this);
