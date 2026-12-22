/* La Firmetta: tutti i testi. Personaggi e fatti inventati.
   Messaggio: { id, da, h, t:[righe], si:[risposta, inchiostro, dignità, replica], no:[...], f:"cosa hai concesso", segna, se }
   `segna` accende un ricordo, `se` fa uscire il messaggio solo se quel ricordo c'è. */
window.FIRMETTA = (() => {
  'use strict';

  const VOLTI = { supplente0: 0, supplente1: 1, supplente2: 2, zerbino: 3, signora: 4, offesa: 5, preside: 6, ragazzo: 7, prof: 8, collega: 9, mamme: 10, segreteria: 11 };

  const CHI = {
    signora: { nome: 'Signora · NON PERDERE', volto: 'signora', stati: ['online', 'sta giudicando…', 'ultimo accesso: sempre', 'sta scrivendo al preside…', 'online da settembre'] },
    preside: { nome: 'Preside', volto: 'preside', stati: ['in riunione con sé stesso', 'non disponibile, ma con affetto'] },
    mamme: { nome: 'Mamme 2ªB (e un papà)', volto: 'mamme', stati: ['27 persone, 1 opinione', '84 messaggi non letti'] },
    ragazzo: { nome: 'Il ragazzo', volto: 'ragazzo', stati: ['online'] },
    prof: { nome: 'Prof di ruolo', volto: 'prof', stati: ['esente', 'al bar'] },
    collega: { nome: 'Collega di ruolo, lontano', volto: 'collega', stati: ['in assegnazione provvisoria'] },
    segreteria: { nome: 'Segreteria', volto: 'segreteria', stati: ['riceve dalle 11:00 alle 11:05'] }
  };

  const MESI = ['Settembre', 'Ottobre', 'Novembre', 'Dicembre', 'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio'];

  /* Ogni casella pesca un messaggio dal suo mazzo. */
  const SCALETTA = [
    [0, 'inizio'], [0, 'settembre'],
    [1, 'lamento'], [1, 'ottobre'],
    [2, 'novembre'], [2, 'ragazzo1'],
    [3, 'dicembre'], [3, 'dicembre'],
    [4, 'voti'], [4, 'sala'],
    [5, 'febbraio'],
    [6, 'gita'], [6, 'marzo'],
    [7, 'aprile'], [7, 'collega'], [7, 'ragazzo2'],
    [8, 'maggio'], [8, 'maggio'], [8, 'finale']
  ];

  const MAZZI = {
    inizio: [
      { id: 'i1', da: 'signora', h: '14:02', t: ['Buongiorno prof! Sono la mamma.', 'Mi hanno detto che lei è precario. Che tenero.'],
        si: ['Tenerissimo, signora!', 8, -8, 'Bravo. Ha già capito come funziona.'],
        no: ['Supplente. Con due lauree.', -6, 4, 'Due. E ancora non l\'ha voluta nessuno?'] },
      { id: 'i2', da: 'signora', h: '07:14', t: ['Prof, sono la mamma. Quella che a maggio firma.', 'O non firma. Buon anno scolastico!'],
        si: ['Buon anno a lei, signora!', 8, -7, 'A me andrà bene di sicuro.'],
        no: ['Buon anno a suo figlio.', -6, 5, 'Mio figlio non firma.'] }
    ],

    settembre: [
      { id: 's1', da: 'signora', h: '21:40', t: ['Le salvo il numero.', 'Posso scriverle quando voglio, vero?'],
        si: ['Giorno e notte!', 9, -9, 'Di notte, soprattutto. Di giorno ho da fare.'], f: 'le notti',
        no: ['In orario di scuola, magari.', -7, 5, 'Magari. Anche la firma, magari.'] },
      { id: 's2', da: 'signora', h: '18:20', t: ['L\'anno scorso ne abbiamo cambiati tre.', 'Uno aveva delle opinioni.'],
        si: ['Io opinioni zero.', 9, -9, 'Me lo segno sotto «pregi».'], f: 'le tue opinioni',
        no: ['Una ce l\'avrei anch\'io…', -7, 6, 'Ecco. Quattro.'] },
      { id: 's3', da: 'preside', h: '08:05', t: ['Benvenuto! Qui siamo una grande famiglia.', 'Infatti decide la famiglia.'],
        si: ['Onorato, preside!', 7, -7, 'Bravo. Il predecessore faceva domande.'],
        no: ['E lei cosa decide?', -5, 5, 'Io? Il colore della cartellina.'] },
      { id: 's4', da: 'mamme', h: '22:51', t: ['È arrivato il nuovo supplente.', 'Ha la Panda.', 'Non dura.'],
        si: ['Ciao a tutte! Durerò!', 7, -7, 'Ci legge?! Chi l\'ha aggiunto?'],
        no: ['Vi leggo, eh.', -6, 5, 'Permaloso. Segnato.'] }
    ],

    lamento: [
      { id: 'l1', da: 'signora', h: '15:33', t: ['Sul registro c\'è scritto «vivace».', 'Mi sono offesa. Non so perché, ma mi sono offesa.'],
        si: ['Lo cambio in «solare»!', 9, -8, '«Geniale» era libero?'], f: 'un aggettivo sul registro',
        no: ['Signora, è un complimento.', -8, 5, 'I complimenti li riconosco io.'] },
      { id: 'l2', da: 'mamme', h: '20:12', t: ['Il supplente oggi respirava forte.', 'L\'ha notato anche il mio.', 'Io segnalo.'],
        si: ['Respirerò di meno.', 9, -10, 'Vediamo domani.'], f: 'il respiro',
        no: ['Avevo fatto tre piani di scale.', -7, 5, 'E si giustifica pure.'] },
      { id: 'l3', da: 'signora', h: '08:31', t: ['Ieri l\'ho cercata a scuola e non c\'era.', 'Porte chiuse. Una vergogna.'],
        si: ['Mi scusi. Non capiterà più.', 10, -10, 'Domenica prossima ricontrollo.'], f: 'le domeniche',
        no: ['Era domenica, signora.', -8, 6, 'Vede? Una scusa ce l\'ha sempre.'] },
      { id: 'l4', da: 'preside', h: '09:10', t: ['È arrivato un reclamo su di lei.', 'Non dice il motivo, ma è scritto benissimo.'],
        si: ['Chiedo scusa per il non so cosa.', 9, -9, 'Ottimo. Pratica chiusa. Fino a domani.'], f: 'delle scuse senza motivo',
        no: ['Posso leggerlo?', -6, 5, 'Certo. È un foglio bianco. Però firmato.'] }
    ],

    ottobre: [
      { id: 'o1', da: 'signora', h: '22:47', t: ['Mi manda gli appunti di oggi?', 'Di tutte le materie. A colori.'],
        si: ['Evidenziati e in PDF!', 9, -8, 'Il giallo è troppo giallo.'], f: 'gli appunti di undici materie',
        no: ['Li ha già scritti lui, bene.', -7, 6, 'E allora lei che ci sta a fare?'] },
      { id: 'o2', da: 'signora', h: '14:26', t: ['Ha preso 6. SEI.', 'Chi devo chiamare? Il preside, l\'avvocato o i carabinieri?'],
        si: ['Ci parlo io col collega!', 9, -8, 'Gli dica 9. Per cominciare.'], f: 'tre punti in più',
        no: ['Sei vuol dire sufficiente.', -8, 5, 'Sufficiente per chi? Per la firma no.'] },
      { id: 'o3', da: 'signora', h: '06:12', t: ['Il lunedì passa a prenderlo lei?', 'Tanto è di strada.'],
        si: ['Certo! Mi alzo alle quattro.', 10, -9, 'Non suoni il clacson. Dormiamo.'], f: 'il servizio navetta',
        no: ['Abito a 64 chilometri.', -7, 5, 'Appunto. È già in macchina.'] },
      { id: 'o4', da: 'signora', h: '19:05', t: ['Mi hanno detto che ha aiutato un altro ragazzo.', 'Davanti a tutti.'],
        si: ['Un attimo di debolezza.', 9, -9, 'Succede. Una volta.'], f: 'gli altri ventuno alunni',
        no: ['Lavoro con tutta la classe.', -8, 6, 'La classe non firma. Firmo io.'] }
    ],

    novembre: [
      { id: 'n1', da: 'signora', h: '17:58', t: ['Ai colloqui mi sono sentita guardata.', 'Da chi non so. Ma lei era lì.'],
        si: ['La prossima volta guardo in basso.', 9, -9, 'Più in basso.'], f: 'lo sguardo',
        no: ['Stavamo parlando, signora.', -7, 5, 'Appunto. Con quegli occhi.'] },
      { id: 'n2', da: 'signora', h: '21:15', t: ['Mia cognata dice che lei è bravo.', 'Mia cognata però non capisce niente.'],
        si: ['Ha ragione. Cioè lei, non la cognata.', 8, -8, 'Vede che ci arriva.'],
        no: ['Mi saluti la cognata.', -6, 5, 'La cognata non firma.'] },
      { id: 'n3', da: 'signora', h: '23:58', t: ['È sveglio?', 'Adesso sì.', 'Niente, volevo vedere quanto ci mette.'],
        si: ['Quattro secondi, signora!', 9, -9, 'Quello di prima ce ne metteva tre.'], f: 'il sonno',
        no: ['Domani ho la prima ora.', -7, 5, 'E io ho la firma. Buonanotte.'] },
      { id: 'n4', da: 'mamme', h: '13:40', t: ['Chi porta i cornetti giovedì?', 'Il supplente.', 'Quello di ruolo no, poverino, è stanco.'],
        si: ['Ventisette cornetti, segnato!', 8, -8, 'Ventotto. Mio marito passa.'], f: 'ventotto cornetti',
        no: ['Giovedì ho cinque ore.', -6, 5, 'Quindi alle sette ce la fa.'] }
    ],

    dicembre: [
      { id: 'd1', da: 'signora', h: '16:44', t: ['Alla recita manca l\'albero.', 'Lei è alto.'], segna: 'albero',
        si: ['Porto anche le palline!', 9, -10, 'Le palline le decide la maestra. Lei stia fermo.'], f: 'un albero di Natale (tu)',
        no: ['Sono un insegnante.', -8, 6, 'Anche l\'albero insegna. A stare zitti.'] },
      { id: 'd2', da: 'mamme', h: '12:30', t: ['Regalo di Natale ai prof, quota 10 euro.', 'Il supplente quanto mette?'],
        si: ['Venti! Così faccio bella figura.', 8, -8, 'Grazie. A lei il biglietto.'], f: 'venti euro per il regalo degli altri',
        no: ['Ma non sono un prof anch\'io?', -6, 4, 'Certo, caro. Dieci euro.'] },
      { id: 'd3', da: 'signora', h: '23:59', t: ['Auguri! Le mando una foto della penna.', 'Quella della firma. Bella, no?'],
        si: ['Magnifica. È una Bic?', 8, -8, 'È LA Bic.'], f: 'un complimento a una penna',
        no: ['Auguri anche a suo figlio.', -5, 5, 'Non cambi discorso.'] },
      { id: 'd4', da: 'signora', h: '10:03', t: ['Nelle vacanze è libero, giusto?', 'Le lascio i compiti. Da fare, non da correggere.'],
        si: ['Tutti entro la Befana!', 10, -10, 'Con la sua grafia. Quella di lui, non la sua.'], f: 'i compiti delle vacanze',
        no: ['I compiti sarebbero i suoi.', -8, 6, '«Suoi» di chi? Sia preciso, è un insegnante.'] },
      { id: 'd5', da: 'signora', h: '20:20', t: ['Ho visto che ha messo il cuore alla foto di un\'altra mamma.', 'Alla mia, solo il pollice.'],
        si: ['Cuori a tutte, dal 2014!', 9, -9, 'Quella al mare del 2016 poteva evitarla.'], f: 'dodici anni di cuoricini',
        no: ['Il telefono lo uso per lavoro.', -7, 5, 'E questo cos\'è, uno svago?'] }
    ],

    voti: [
      { id: 'v1', da: 'signora', h: '15:01', t: ['La pagella: un 8 in mezzo ai 9.', 'Mi rovina l\'estetica.'],
        si: ['Lo faccio diventare 9!', 9, -8, 'E i 9 a quel punto che fanno? Restano 9?'], f: 'una pagella intonata',
        no: ['I voti li dà il consiglio.', -8, 5, 'E il consiglio, a lei, lo do io.'] },
      { id: 'v2', da: 'signora', h: '19:48', t: ['Vuole 10. Cioè, lo voglio io.', 'Lui voleva andare a giocare.'],
        si: ['Dieci, signora! In tutto!', 9, -9, 'Anche in quelle che non fa.'], f: 'un 10 non richiesto',
        no: ['Lasciamolo giocare.', -8, 7, 'E la firma? Lasciamo giocare pure quella?'] },
      { id: 'v3', da: 'signora', h: '21:33', t: ['Il cugino ha la media del 9,4.', 'Noi non possiamo scendere sotto il 9,5. È una questione di famiglia.'],
        si: ['Nove e sei, per sicurezza!', 9, -8, 'Il cugino sale. Si tenga pronto.'], f: 'una guerra fra cugini',
        no: ['Non è una gara, signora.', -7, 6, 'Lo dice chi la sta perdendo.'] }
    ],

    sala: [
      { id: 'p1', da: 'prof', h: '10:15', t: [['signora', 'Professore, domenica servirebbero delle sedie…'], ['prof', 'Sono di ruolo.'], ['signora', 'Oddio, mi scusi! Ho sbagliato numero.'], ['signora', 'Supplente, le sedie le porta lei.']], segna: 'sedie',
        si: ['Quante, signora?', 9, -9, 'Quaranta. Una è per la borsa.'], f: 'quaranta sedie', chiRisponde: 'signora',
        no: ['Domenica sono fuori.', -8, 5, 'Da settembre starà fuori tutta la settimana.'] },
      { id: 'p2', da: 'prof', h: '11:02', t: ['Sono in sala professori. Caffè, poltrona, silenzio.', 'Da qui si sente vibrare il tuo telefono.'],
        si: ['Aiutami.', 0, -3, 'Non posso. Sono esente.'],
        no: ['Com\'è, lassù?', 0, -3, 'Come la firma. La vedi, ma non la tocchi.'] },
      { id: 'p3', da: 'prof', h: '10:40', t: ['La Signora mi ha chiesto un 10.', 'Le ho risposto «no». Mi ha ringraziato.'],
        si: ['Insegnami.', 0, -3, 'È facile. Prima vinci un concorso, poi aspetti vent\'anni.'],
        no: ['Posso provarci anch\'io?', 0, -3, 'Certo. Una volta sola.'] }
    ],

    febbraio: [
      { id: 'f1', da: 'signora', h: '18:11', se: 'albero', t: ['L\'albero alla recita è venuto bene.', 'A Carnevale fa la siepe.'],
        si: ['Siepe! Sto crescendo.', 10, -9, 'Al contrario. La siepe è bassa.'], f: 'una siepe (sempre tu)',
        no: ['Ho lasciato il teatro.', -8, 6, 'E la scuola quando la lascia?'] },
      { id: 'f2', da: 'signora', h: '17:27', t: ['Per Carnevale ci serve un carro.', 'Lei ha la macchina.'],
        si: ['La Panda è vostra!', 10, -9, 'Di che colore è? Ah. La ridipingiamo.'], f: 'la Panda',
        no: ['Mi serve per venire a scuola.', -7, 5, 'Viene sul carro.'] },
      { id: 'f3', da: 'signora', h: '00:36', t: ['Ho letto su internet che lei sbaglia.', 'Non fa il suo nome. Ma si capisce.'],
        si: ['Internet ha ragione.', 9, -9, 'Allora concorda. Metto agli atti.'], f: 'la ragione',
        no: ['Che cosa sbaglierei?', -7, 5, 'Questa domanda, per esempio.'] },
      { id: 'f4', da: 'preside', h: '12:58', t: ['La Signora mi ha parlato di lei per quaranta minuti.', 'Io ho detto sempre sì.'],
        si: ['Ha fatto benissimo.', 7, -7, 'Lo so. Non ho capito a cosa.'],
        no: ['E che cosa voleva?', -5, 4, 'Non saprei. Ma da lunedì lei arriva alle sette.'] }
    ],

    gita: [
      { id: 'g1', da: 'signora', h: '20:55', t: ['Gita a Vienna. Cinque giorni.', 'Senza di lei non lo mando. E se non lo mando, non firmo.'], segna: 'gita',
        si: ['Preparo la valigia!', 10, -9, 'Dorme in corridoio. Così sente.'], f: 'cinque notti in un corridoio di Vienna',
        no: ['Ho una famiglia anch\'io.', -9, 6, 'Anche lei? E chi gliel\'ha firmata?'] },
      { id: 'g2', da: 'mamme', h: '21:47', t: ['Chi accompagna in gita?', 'Il supplente.', 'Il supplente.', 'Grazie prof, bellissimo che si sia offerto!'], segna: 'gita',
        si: ['Che bella sorpresa. Per me.', 9, -9, 'La quota la paga lei, vero?'], f: 'una gita a tue spese',
        no: ['Io non ho detto niente!', -8, 5, 'Chi tace acconsente. Chi parla pure.'] },
      { id: 'g3', da: 'preside', h: '13:12', t: ['Per la gita servono accompagnatori volontari.', 'Lei è volontario. L\'ho già scritto.'], segna: 'gita',
        si: ['Lo volevo tanto.', 9, -9, 'Si vede. Ha gli occhi lucidi.'], f: 'la tua volontà',
        no: ['Volontario significa che scelgo.', -7, 6, 'Certo. Scelga: gita o settembre a casa.'] }
    ],

    marzo: [
      { id: 'm1', da: 'signora', h: '22:22', t: ['Domenica c\'è la cresima del cugino.', 'Servono quaranta sedie. E uno che le porti.'], segna: 'sedie',
        si: ['Le carico stasera!', 10, -10, 'Quarantuno. Una è per la borsa.'], f: 'quarantuno sedie',
        no: ['Domenica riposo.', -9, 6, 'Da settembre riposerà moltissimo.'] },
      { id: 'm2', da: 'signora', h: '07:50', t: ['Il prof di matematica ha messo 5.', 'Domani andiamo a urlare. Lei viene con me.'],
        si: ['Urlo io, lei si riposi!', 9, -10, 'Più di pancia, mi raccomando.'], f: 'la voce',
        no: ['Il collega ha fatto il suo lavoro.', -8, 6, 'Quello è di ruolo, non si può. Per questo urlo con lei.'] },
      { id: 'm3', da: 'signora', h: '19:19', t: ['Ho saputo che un\'altra scuola la cerca.', 'Chi le ha dato il permesso?'],
        si: ['Nessuno. Sono suo, signora.', 9, -10, 'Lo metta per iscritto. Lei sì che può firmare.'], f: 'la libertà di movimento',
        no: ['Valuto le offerte.', -8, 6, 'Anch\'io. Ne ho sei, e uno porta le sedie.'] }
    ],

    aprile: [
      { id: 'a1', da: 'signora', h: '09:09', se: 'gita', t: ['Della gita mi lamento per iscritto.', 'A Vienna pioveva.'],
        si: ['La prossima volta sposto le nuvole.', 9, -9, 'Ci voleva tanto?'], f: 'il meteo di Vienna',
        no: ['Non controllo il tempo.', -7, 5, 'Non controlla mai niente, lei.'] },
      { id: 'a2', da: 'signora', h: '12:15', t: ['A Pasquetta siamo in trentadue.', 'Lei la brace la sa fare?'],
        si: ['Salsiccia e carciofi, signora!', 9, -9, 'Allora carciofi per tutti e fumo per lei.'], f: 'una Pasquetta alla brace',
        no: ['Avrei un impegno.', -8, 5, 'Un altro alunno?!'] },
      { id: 'a3', da: 'signora', h: '16:02', t: ['La sua voce ci disturba.', 'Non a noi. In generale.'],
        si: ['Da oggi parlo sottovoce.', 9, -9, 'Come ha detto?'], f: 'il volume',
        no: ['Ma io spiego.', -7, 5, 'Appunto. Lo faccia più piano, con meno parole.'] },
      { id: 'a4', da: 'preside', h: '08:20', t: ['Le ricordo che la conferma la chiede la famiglia.', 'Quindi sorrida. Anche al telefono. Si sente.'],
        si: ['Sto sorridendo adesso!', 7, -8, 'Di più. L\'ho sentito poco.'], f: 'un sorriso al giorno',
        no: ['E se mi valutassero le lezioni?', -6, 6, 'Bella idea. Proposta respinta.'] }
    ],

    collega: [
      { id: 'c1', da: 'collega', h: '18:30', t: ['Ciao! Sono di ruolo, ma lontano da casa.', 'Ho chiesto l\'assegnazione provvisoria. Carina la tua scuola: è vicina al mare?'],
        si: ['Carinissima! Perché?', 0, -4, 'Niente, curiosità. Il posto a pranzo com\'è?'],
        no: ['È occupata.', 0, 3, 'Da una firma? Che tenerezza.'] },
      { id: 'c2', da: 'collega', h: '20:08', t: ['Ciao collega! Cioè, quasi collega.', 'Quel posto lì, da settembre, balla molto?'],
        si: ['No, c\'è la mia firmetta!', 0, -4, 'Carino. E la firmetta com\'è, col limone?'],
        no: ['Perché me lo chiedi?', 0, 3, 'Così. Mi è venuta fame.'] }
    ],

    ragazzo1: [
      { id: 'r1', da: 'ragazzo', h: '16:20', buono: true, t: ['prof oggi ho preso 7 da solo', 'non lo dica a mia madre che poi vuole 10'],
        si: ['Segreto. E bravissimo.', 0, 14, 'lo so 😎'],
        no: ['Sette da solo vale più di dieci.', 0, 14, 'questa me la scrivo'] },
      { id: 'r2', da: 'ragazzo', h: '22:58', buono: true, t: ['prof ho visto quanti messaggi le manda', 'le ho nascosto il telefono. ha tempo fino a domani'],
        si: ['Sei il mio preside preferito.', 0, 14, 'allora le do le ferie'],
        no: ['Rimettilo a posto. Con calma.', 0, 14, 'con MOLTA calma'] }
    ],

    ragazzo2: [
      { id: 'r3', da: 'ragazzo', h: '13:50', buono: true, t: ['prof ma perché dice sempre sì a tutti', 'a me ha insegnato a dire no'],
        si: ['Hai ragione tu.', 0, 16, 'lo so, è che spiega bene'],
        no: ['Perché tu impari prima di me.', 0, 16, 'ci lavoriamo prof'] },
      { id: 'r4', da: 'ragazzo', h: '10:58', buono: true, t: ['prof ma lei a ricreazione non mangia mai', 'le ho preso un cornetto. non è della firma, è mio'],
        si: ['È il più buono dell\'anno.', 0, 16, 'è al pistacchio, ci credo'],
        no: ['Facciamo a metà.', 0, 16, 'ok ma il pistacchio a me'] }
    ],

    maggio: [
      { id: 'y1', da: 'signora', h: '21:02', t: ['Sto valutando anche un altro insegnante.', 'Ha il furgone.'],
        si: ['Lo compro anch\'io!', 10, -10, 'Bianco. Che si intona.'], f: 'un furgone a rate',
        no: ['Io ho la specializzazione.', -8, 6, 'Lui ha il portapacchi.'] },
      { id: 'y2', da: 'signora', h: '06:30', t: ['Per la firma manca un ultimo gesto.', 'Il trasloco di mia sorella. Quarto piano.'],
        si: ['L\'ascensore c\'è?', 10, -10, 'C\'è. È per gli ospiti.'], f: 'un trasloco al quarto piano',
        no: ['Ho gli scrutini.', -8, 5, 'E mia sorella ha il pianoforte.'] },
      { id: 'y3', da: 'mamme', h: '20:44', t: ['Regalo di fine anno: ai prof di ruolo una stilografica.', 'E al supplente?', 'Al supplente la facciamo vedere.'],
        si: ['Che pensiero gentile!', 8, -9, 'Da lontano, eh.'], f: 'la gratitudine per una penna altrui',
        no: ['Non mi serve niente.', -6, 5, 'Una firma sì, però.'] },
      { id: 'y4', da: 'signora', h: '15:55', t: ['Come voto finale pensavo a 10 e lode.', 'Anche in ricreazione.'],
        si: ['Lode in ricreazione, con merito!', 9, -9, 'E in mensa. Mangia benissimo.'], f: 'la lode in ricreazione',
        no: ['Ha lavorato per il suo 8.', -8, 7, 'E lei per la sua disoccupazione.'] },
      { id: 'y5', da: 'segreteria', h: '11:04', t: ['Il modulo deve arrivare entro il 31 maggio.', 'L\'ha ricordato alla Signora?'],
        si: ['Glielo ricordo in ginocchio!', 8, -9, 'Va bene anche seduto. Ma è uscito alle 11:05, siamo chiusi.'], f: 'le ginocchia',
        no: ['Non toccherebbe a voi?', -6, 5, 'Siamo chiusi.'] }
    ],

    finale: [
      { id: 'z1', da: 'signora', h: '23:41', data: '31 maggio', t: ['La penna ce l\'ho.', 'Vediamo.'],
        si: ['Bellissima penna, signora!', 9, -8, 'Non la tocchi. Porti il foglio.'],
        no: ['Scade a mezzanotte, signora.', -5, 5, 'Allora si sbrighi lei. Porti il foglio.'] }
    ]
  };

  const BLOCCATO = [
    'Funzione non disponibile per il tuo contratto.',
    'Requisito mancante: concorso.',
    'Il concorso ce l\'hai? Allora manca il posto.',
    'Riprova al prossimo pensionamento.',
    'Il tuo contratto è di prova. Da nove anni.'
  ];

  const PENNA = [
    [0, 'Tenga fermo il foglio. Cioè, me lo segua.'],
    [5, 'Un attimo, mi chiama mia sorella.'],
    [8, 'Diceva? Ah sì. La firma.'],
    [13, 'No, aspetti. Ci ripenso.'],
    [14.6, 'E va bene. Ma si muova.'],
    [19, 'Com\'è che si scrive il mio cognome?'],
    [20.6, 'Che caldo. Ma è storto, questo foglio!']
  ];

  const TRAFILA = [
    { q: '31 maggio', c: 'La famiglia chiede la conferma', t: 'Hai la firmetta. Ti è costata solo tutto.', s: 'FIRMATO' },
    { q: 'Giugno', c: 'Il preside valuta', t: 'Ha valutato a lungo. Il pranzo era buono.', s: 'VISTO' },
    { q: '15 giugno', c: 'Tu dai il consenso', t: 'Hai risposto in quattro decimi di secondo. Nuovo record provinciale.', s: 'SÌ SÌ SÌ' },
    { q: '26 giugno', c: 'L\'esito dell\'istruttoria', t: 'Positivo! Chiami tua madre. Lei chiama tutti. Errore.', s: 'IDONEO' }
  ];

  const TAVOLA = [
    { img: 'tavola_0', chi: 'Agosto', t: 'Ecco il posto, servito. La tua firmetta è lo stuzzicadenti. Prima, però, si siedono quelli di ruolo.', b: 'Fai accomodare' },
    { img: 'tavola_1', chi: 'Neo immesso in ruolo', t: '«È libero? Ah, c\'è una bandierina. Comoda, per i denti.»', b: 'Avanti il prossimo' },
    { img: 'tavola_2', chi: 'In assegnazione provvisoria', t: '«C\'era una firma? Carina. Io volevo solo stare vicino al mare.»', b: 'Avanti il prossimo' },
    { img: 'tavola_3', chi: 'Prof di ruolo', t: '«Io ho già mangiato. Nel 2004. Sono qui per il caffè.»', b: 'È il tuo turno. Forse.' }
  ];

  const FINALI = {
    mangiato: { img: 'fine_mangiato', tit: 'Mangiato', t: 'Avevi la firma. Loro avevano il ruolo e la forchetta. Ti lasciano il tovagliolo, da restituire lavato.' },
    bollettino: { img: 'fine_bollettino', tit: 'Non nominabile', t: 'Il posto c\'è. La firma c\'è. Sei tu che non risulti. Le sedie della cresima, invece, risultano consegnate.' },
    confermato: { img: 'fine_confermato', tit: 'Confermato!', t: 'Hai vinto una briciola fino a giugno. La Signora adesso sa che dici sempre sì. Ti ha già scritto.' },
    raro: { img: 'fine_raro', tit: 'Firma e dignità', t: 'Caso non previsto dalla normativa. Il Ministero ha aperto un\'indagine per capire come hai fatto.' },
    treno: { img: 'fine_treno', tit: 'Dignità a posto', t: 'Hai detto dei no. Il treno è partito, e il controllore era in assegnazione provvisoria. Però la schiena è dritta.' },
    nulla: { img: 'fine_nulla', tit: 'Né firma né dignità', t: 'Hai ceduto su tutto tranne che nei momenti giusti. In compenso hai un impiego fisso: davanti alla porta.' },
    mezzanotte: { img: 'fine_mezzanotte', tit: 'Fuori termine', t: 'È mezzanotte. Metà firma vale come nessuna firma. Nove mesi di sì, e finisce l\'inchiostro.' },
    sazio: { img: 'fine_sazio', tit: 'Di ruolo', t: 'Venti secondi, sei no, tre piatti. Nessuno ti ha chiesto le sedie.' }
  };

  const RUOLO = [
    { h: '22:47', t: ['Professore, disturbo? Volevo gli appunti a colori…'], r: 'Ma certo, che sciocca. Dorma bene!' },
    { h: '14:26', t: ['Ha preso 6. Non è che si potrebbe…'], r: 'Un 6 meritatissimo. Lo incorniciamo.' },
    { h: '16:44', t: ['Alla recita mancherebbe un albero…'], r: 'Lo fa mio marito. Era già alto.' },
    { h: '20:55', t: ['Per la gita a Vienna pensavamo a lei…'], r: 'Giusto, Vienna è umida. Le portiamo la torta.' },
    { h: '22:22', t: ['Domenica servirebbero quaranta sedie…'], r: 'Per carità! Anzi, gliene porto una. Si sieda.' },
    { h: '21:02', t: ['E la firma per la conferma, a proposito…'], r: 'A lei non serve? Ah. E allora chi comanda, qui?' }
  ];

  const PIATTI = ['Vicino al mare', 'Sabato libero', 'Senza rientri'];

  return { VOLTI, CHI, MESI, SCALETTA, MAZZI, BLOCCATO, PENNA, TRAFILA, TAVOLA, FINALI, RUOLO, PIATTI };
})();
