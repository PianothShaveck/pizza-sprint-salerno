# Giri di zona e verifiche su strada

## Cosa cambia per chi gioca

- Dopo il finale, in **Storia → Clienti fissi**, sette inviti portano alla Concordia, al Duomo, alla Carnale, al Parco del Mercatello, all’Arechi, al Ghirelli e a Casa Manzo. Completa l’obiettivo per ottenere nuovi turni da quella zona. Il bonus del forno passa da 1 a 2 € per pizza calda in quei giri. I salvataggi col furgone accedono direttamente agli inviti.
- Nella Doppia puoi cambiare l’ordine delle ultime due consegne. Sei incarichi della storia offrivano percorsi incompatibili con i sensi unici. Ora le due sequenze sono praticabili in tutti e dieci gli incarichi e in 72 percorsi dopo il finale.
- Se ti fermi corto rispetto al cerchio dei 6 m hai un breve margine per dare gas e avanzare. La sosta normale resta automatica. Il margine non si applica al posto gratuito, alle prove cronometrate e alla notte. Nella Doppia è riservato ai turni che chiedono la sosta di precisione, purché il bonus non stia per scadere.
- Cambiano i volti dei clienti e le reazioni alla consegna. L’inquadratura delle tavolate tiene conto del dialogo anche in orizzontale. In salita lo scooter segue meglio il fondo stradale. Rivisti anche il rientro della visuale alta, le inversioni e il contatto col fianco delle auto.

## Come leggere le prove

Chrome desktop su Windows in modalità headless con dimensioni mobili simulate, senza dati termici da smartphone. Gli input di guida sono automatizzati. Le prove misurano il comportamento del gioco e dei comandi. Non misurano il divertimento delle persone.

- **Riferimento iniziale** su `1d2c658`. Centro storico, seme 828, ripetizioni per 30 minuti reali con un passaggio in orizzontale ogni cinque turni. 17 turni completi e altre due pizze, nessun errore JavaScript. Nei turni completi P95 tra 7,4 e 7,7 ms, P99 tra 7,7 e 8,1 ms. Heap JS a fine giro tra 51,4 e 76,8 MiB. Gli intervalli fra frame escludono le soste di dialogo. Altre prove hanno usato lo stesso PC durante parte della misura.
- **Input touch** attraverso Chrome DevTools Protocol. 48 combinazioni di sei formati, mano, guida a un dito e dimensione tasti. Verificati accelerazione, sterzo, freno, annullamento, pausa e rilascio. Il nome della via viene abbreviato in base alla larghezza misurata.
- **Camera** su 240 inversioni a 60 Hz. Massimo salto di inclinazione per fotogramma da 36,8° a 5°. Su via Dogana Vecchia, Lungomare Trieste e Lungomare Tafuri nessuna ostruzione centrale fissa nelle 564 pose esaminate. Possibili coperture temporanee col traffico.
- **Consegne** con `node test/consegna.mjs`, e prove a tempo reale all’Arechi e al Ghirelli con due cartoni. I controlli automatici di proiezione non misurano quanto gli spettatori riconoscano una persona o una reazione.
- **Storia** con `node test/storia.mjs` e `node test/clienti.mjs --esteso`. La prova di rotazione simula i successi per verificare la persistenza dopo aver guidato ciascun giro. Una consegna completata non implica che l’obiettivo facoltativo sia stato raggiunto.

## Controlli dopo il primo parere

Nel giro di **Una scatola di latta** l’obiettivo è adesso mettere insieme 10 € di mance. I soldi del turno e i bonus non contano come mance. In **Al buio in sala** la seconda sosta è più avanti su via De Renzi. Il tempo dell’ultima tratta era troppo stretto per una guida prudente. Nell’elenco **Clienti fissi** ogni zona ha una piccola illustrazione. Le condizioni del cielo ruotano indipendentemente dal tipo di servizio.

- Su `151151d` la seconda prova di 30 minuti ha registrato 17 giri e altre due consegne, nessun errore. P95 7,2 ms, P99 7,3–7,4 ms, heap JS fra 53,6 e 69,3 MiB. Negli ultimi cinque giri verticali 383–387 geometrie. Sono intervalli fra frame del PC di prova. Il limite di refresh e gli altri processi impediscono di attribuire piccole variazioni a una modifica specifica.
- **Comandi e avvisi** in Chrome. Verifica delle intersezioni del testo iniziale con comandi, tachimetro, minimappa e navigazione su 16 dimensioni e 8 combinazioni. Individuati e corretti i conflitti con tachimetro e minimappa, anche a 480 × 320 con tasti grandi e acceleratore a sinistra.
- **Prove guidate**. Con lo scooter potenziato e l’assestamento dopo la frenata, due stop su due in «Un cambio di binario» a 390 × 760 e 568 × 320. In «L’angolo del forno», sullo stesso percorso, il pilota frenava fino a 3,8 m/s e non guadagnava pieghe. Alzando il minimo pianificato in curva a 6 m/s ha ottenuto entrambe le pieghe in 79,37 s. La regola di 18 km/h è ora indicata alla scelta del turno. «Una scatola di latta» completata con 10,90 € di mance su un netto di 21,63 €.
- **Confronto riproducibile** con `node tools/repliche.mjs 3`. I quattro casi usano il centro della strada o lo sterzo preventivo e lo scooter di serie o al massimo, su 58 percorsi per seme. Ogni riga riporta anche gli esiti delle singole tappe. Si ripetono percorso e seme iniziale. Il traffico incontrato cambia in funzione della traiettoria e dei tempi. I guadagni escludono l’acquisto dei pezzi.

## Registro delle revisioni

Ogni parere parte da una cartella isolata con scala, immagini, filmati, sorgenti e simulazioni. I revisori non ricevono cronologia, risultati precedenti o indicazioni su difetti sospetti. Le prove sono automatiche. NV indica un giudizio non verificabile con i dati visti. Senza prove umane comuni non calcoliamo un totale.

### Primo campione · 151151d

| Parametro | Gemini Neon | Claude Sonnet 5.6 |
|---|---:|---:|
| Divertimento | NV | NV |
| Design | 6,5 | NV |
| Varietà | 6 | 5 |
| Direzione artistica | 5,5 | 6 |
| Comandi | NV | NV |
| Interfaccia | 5,5 | 5,5 |
| Salerno | 6,5 | 5 |
| Prestazioni | 6,5 su PC | NV |
| Progressione | 5,5 | 6 |
| Tutorial | 6 | NV |

Sonnet ha consultato circa 50 immagini e non ha visto i due video. Per il design mancava soprattutto un confronto a percorso costante. Neon ha esaminato anche i filmati. Entrambi hanno notato il volto deluso di Lia all’89% di qualità.

| Riscontro | Gravità | Intervento e verifica interna |
|---|---|---|
| Neon, primo suggerimento sopra il tachimetro | Alta | Avviso sul lato dei pedali, ricontrollato con entrambe le mani. |
| Sonnet, incasso poco leggibile e regia ripetuta | Media | Testo pieno al primo fotogramma, dialoghi in orizzontale, tre angoli di ripresa e verifica delle prese. |
| Entrambi, contrasto fra reazione e battuta | Media | Espressione legata al singolo scambio. Rimane la presa frontale con movimento ridotto. |
| Neon, utilità degli acquisti | Media | Isolati guida e potenziamenti. Le quattro campagne originali avevano percorsi diversi. Resta da misurare il valore percepito degli acquisti. |
| Sonnet, segnaposto troncato e chiave senza contesto | Bassa | Disco contenuto nel campo visivo, biglietto Torino–Salerno sul banco del primo capitolo. |
| Neon e Sonnet, molo e oggetti troppo vicini | Bassa–media | Distanza minima campionata del furgone dal bordo carreggiata da 24 cm a 1,12 m. Vetrate e parapetti per la Stazione Marittima, portale dell’Annunziata e retro del semaforo. |
| Neon, pulsanti e avvisi ridondanti | Bassa | Etichette Zone e Opzioni, meno richieste durante svolta e sosta. |

### Ulteriori correzioni sul secondo campione

- **Traffico**. Le buche prendono le ruote, le auto lasciano sfilare lo scooter prima di aggirare un ostacolo. Su 99 turni per ciascuno dei due piloti gli urti sono passati da 447 a 323 e da 253 a 194 a parità di percorsi. In `node test/traffico.mjs --incarichi` gli incontri distanti meno di 70 m sono passati da 69 a 22 e da 29 a 13. Il confronto riguarda la revisione del traffico, con le tappe già aggiornate.
- **Coppa**. Dopo il cambio del traffico il pilota centrale vinceva a Casa Manzo senza schivare. Rivista la disposizione di veicoli e ostacoli sul medesimo percorso. Nel test esteso su 12 frequenze il pilota centrale arriva a una pizza calda, quello che sterza per schivare a tre. Ne occorrono due.
- **Città**. Pavimentazione di 109 tratti e 43 superfici pedonali da dati OpenStreetMap, con riferimenti in `dist/lastricato.js`. Migliorati gli angoli fra strade, i passaggi in Piazza Grasso, il sostegno della ferrovia in via Limongelli e la borsa della persona soccorsa. Su 31.017 vani campionati le soglie sollevate oltre 10 cm scendono da 152 a zero. Restano 17 vani parzialmente interrati sulle pendenze maggiori e insegne ripetute presso l’Annunziata.
- **Risorse grafiche**. In tre viste su Smaldone e Limongelli il numero di chiamate di disegno resta 58, 58 e 60. I triangoli aumentano rispettivamente dello 0,58%, del 2,23% e del 2,69%. Prova locale Chrome a 390 × 760.
- **Nomi delle vie**. Su 1.053 nomi, con la larghezza misurata sul carattere caricato, nessun taglio sui sei formati. Le cinque coppie abbreviate allo stesso modo a 320 px differiscono per maiuscole o titolo «Generale».
