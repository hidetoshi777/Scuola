# Nove metri quadri

Gioco d'incastro satirico: dieci mesi da supplente al Nord in una stanza che si restringe. Quello che non ci sta resta in corridoio ed è perso.

- `dati.js` testi, oggetti, stanze, mesi, sedi, imprevisti, annuncio, finali. Per cambiare una battuta si tocca solo questo.
- `regole.js` regole senza schermo (posto, impilare, conti, finali).
- `gioco.js` disegno su canvas, dita, pagine. `suoni.js` suoni sintetizzati. `stile.css` aspetto.
- `prove/anni.js` gioca anni interi con strategie diverse: `node prove/anni.js [nome] [milano|pianura|monte]`.
- `_blender/stanza.py` figure (Blender 5.2, un processo alla volta), `_blender/impacchetta.py <cartella>` scrive `img/` e `sagome.js`.
- Prova veloce di un mese: `?mese=7&sede=monte&parte=arancina`.

I cinque finali: Dodici punti, Franco viene con te, Lavorare per hobby, Soluzione abitativa, Capolinea.
Il Prof di ruolo è sempre esente.

Il pubblico sono i siciliani emigrati al Nord. All'inizio si sceglie arancino (Catania) o arancina (Palermo), poi la sede fra Milano, Nebbiate di Sotto e Vall'Ultima.
Nei testi i segnaposto `{arancin}`, `{coinq}`, `{quota}` eccetera li riempie `REGOLE.dico(s, testo)`: ogni testo mostrato deve passare di lì.
Imprevisti a metà mese: ottobre (secchio), novembre (collegio), febbraio (mamma), maggio (visita).
A fine anno `annuncio()` disegna l'immagine da mandare ai colleghi con la stanza vera del giocatore.
I mobili si girano da soli verso il muro (`versoLungo`, `orienta`); chi li gira a mano comanda.
Per togliere un mobile già messo: un tocco e «Togli», oppure trascinarlo sul foglio (o Canc).
Se aggiungi elementi all'HTML, mettili anche nell'elenco in cima a `gioco.js` che ricarica le pagine vecchie rimaste in memoria.
