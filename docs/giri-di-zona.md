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

### Secondo campione · b3b038d

Il materiale comprende 235 schermate, due filmati, 18 serie, quattro corse in tempo reale, quattro simulazioni di campagna e i confronti sugli stessi percorsi. Claude Sonnet 5.6 si è interrotto per limite d’uso prima di restituire un parere. Nessun voto attribuito a Claude.

| Guida simulata | Ricambi | Incarichi completati | Obiettivi raggiunti | Urti | Pizze calde |
|---|---|---:|---:|---:|---:|
| Centrale | Serie | 174 | 109 | 406 | 275 |
| Centrale | Massimi | 174 | 124 | 374 | 387 |
| Sterzo preventivo | Serie | 174 | 134 | 214 | 363 |
| Sterzo preventivo | Massimi | 174 | 136 | 214 | 420 |

Con il pilota che schiva, i ricambi fanno arrivare calde altre 57 pizze. Cambiano poco il numero di obiettivi centrati. I risultati riguardano il percorso proposto, il pagamento della sosta e la politica di frenata descritta in `tools/repliche.mjs`.

In altre 120 prove per ciascuno dei cinque incarichi rimasti senza stelle nel confronto base, la stella è risultata ottenibile in tutti e cinque. Abbiamo combinato velocità di crociera di 13, 15, 17,5, 19 e 21 m/s con due velocità minime pianificate in curva di 3,8 e 6 m/s. Stessi tre semi, due livelli di ricambi e due scelte di sterzo. Successi in **A motore basso** 5/120, **Il primo assaggio** 57/120, **L’angolo del forno** 60/120, **La brace** 24/120 e **La prova all’alba** 29/120. I due incarichi centrali dipendono molto dalla velocità di uscita dagli incroci. Non sono percentuali attese per persone reali.

Gemini Neon ha consultato i due filmati per fotogrammi, una selezione delle 18 serie, i dati e parte del codice. Design 6 (3, 3, 3, 3), varietà 6, direzione artistica 6 (3, 3, 3, 3), interfaccia 5,5, identità geografica 6,5, tutorial 5,5. Divertimento, comandi, prestazioni su mobile e ritorno NV.

| Gravità | Riscontro | Intervento e verifica |
|---|---|---|
| Alta | Nella seconda corsa a Pastena il pilota si ferma a 15 m dal cliente con la gomma già sgonfia dal turno precedente | Avviso anche in movimento alla ripartenza, riparazione al riepilogo o in officina a 1,50 € per intervento. In corsa si tiene il freno da fermi per 2,5 s e si perdono in totale 8 s. Prove a 30, 60 e 90 Hz, incluse interruzione e precedenza. Il sovrapprezzo in tempo non fa saltare la fase del semaforo. |
| Media | Portale del semaforo davanti al navigatore | Dissolvenza locale quando si interpone tra camera e pilota. Ricontrollate le due inquadrature. |
| Media | I ricambi cambiano poco gli esiti delle missioni | Soglia delle buche da 30 a 42 km/h in base al livello delle gomme. Scartata la variante con più spunto perché aumentava gli urti. Resta da misurare il valore percepito degli acquisti. |
| Bassa | Crediti vicini allo sterzo e poco spazio al turbo | Crediti centrati in verticale e comandi distanziati. |
| Bassa | Tracolla che attraversa il pedone soccorso | Rivista la posa con lo zaino. |
| Bassa | Ruolo poco chiaro dello Sprint nella schermata iniziale | Etichetta «Sprint di oggi» e correzione degli spazi sui formati più bassi. Comprensione da verificare con nuovi giocatori. |

### Ulteriori prove prima del terzo campione

- Storia da profilo vuoto su Chrome desktop con cinque formati simulati tra cui due orizzontali. In 1.800 s, 18 turni interi e la prima pizza del diciannovesimo, 55 pizze in totale nel corso di sei capitoli. Nessun errore JavaScript rilevato. Le sequenze sono avanzate automaticamente. Il pilota frena ai pericoli, ripara le gomme, sceglie di pagare e nelle prove di piega entra in curva ad almeno 6 m/s. Sui turni completi P95 di 7,2 ms e P99 tra 7,3 e 7,6 ms, heap JS fra 59,1 e 85,7 MiB. Il campione è stato avviato durante lo sviluppo e precede gli ultimi interventi sulle facciate e sulla riparazione.
- Le geometrie registrate dal renderer nella storia salivano da 341 a 753 al cambio di percorso. In un controllo separato, sette ripetizioni delle stesse sette partenze con cambio di quartiere, il numero di geometrie e texture a ogni partenza è rimasto costante dal secondo ciclo. Il controllo riguarda le partenze e non esclude perdite su percorsi più lunghi.
- **Gomma**. Il riavvio immediato permetteva di recuperare gli 8 s. Ora chi lascia la partita perde la riparazione finché la tappa è aperta. Provati riavvio prima e dopo la prima consegna, pagamento ripetuto e persistenza per singolo scooter. In una prova con 1,13 s residui e una camminata da 5 s il test premeva «A piedi» nonostante fosse disabilitato. Verificati il rifiuto senza addebiti e la successiva consegna pagando.
- **Leggibilità**. Tolto il doppione della qualità durante lo scambio e nascosto il conto alla rovescia della tappa terminata. Restano i cronometri di gara e degli ordini a tempo condiviso. Prove a 320 × 568, 568 × 320, 480 × 320 e 360 × 720. Ripetuti anche i 48 casi di comandi touch senza errori.
- **Paesaggio**. Intonaci differenziati anche fra sagome con identificativi consecutivi, portoni rivolti verso la strada su case basse e tetti a falde. Verificati gli scorci da via Nicola Petrosino verso via Irno. I nomi sulle vetrine generiche si ripetono meno nei 18 metri vicini all’interno dello stesso settore.

### Quanto conviene pagare

Con `node tools/soste.mjs`, 12 itinerari per ognuna delle sette zone, ripetuti con i componenti di serie e al massimo. Al primo incontro si confrontano i ricavi netti proposti al giocatore. Alla camminata si sottrae il rischio mostrato moltiplicato per 1,50 €, ipotizzando di ricorrere all’officina in caso di danno. Nessuna pattuglia e nessuna gomma ereditata. Non si converte in denaro il tempo perso riparando durante il turno.

| Ricambi | Posto blu | Solo pagamento possibile | Conviene pagare | Conviene camminare |
|---|---:|---:|---:|---:|
| Serie | 0 | 6 | 52 | 26 |
| Massimi | 1 | 3 | 56 | 24 |

Il pilota di questo confronto segue il centro della carreggiata. Con lo sterzo puntato appositamente sugli stalli, `node test/sosta.mjs --esteso` ha raggiunto 130 soste gratuite. Questi risultati descrivono due strategie di guida, senza stime sulla frequenza con cui un giocatore vedrà lo stallo.

### Scuola Gennaro Barra

Il modello del Lungomare Trieste usa il perimetro di OpenStreetMap. Per il piano chiaro, le cornici, le finestre, il balcone e le bandiere è stata usata come riferimento visivo la [fotografia pubblicata da Irno24](https://www.irno24.it/salerno-davanti-scuola-barra-una-targa-per-i-morti-di-covid). Le geometrie sono originali e semplificate. Il numero e la disposizione di alcuni elementi sono adattati alle dimensioni della mappa. La foto non è inclusa nel gioco.

### Partire con una gomma sgonfia

Con `node tools/gomme.mjs`, 6 itinerari per ognuna delle sette zone. Stessi semi e stesso pilota con sterzo preventivo, scooter di serie, pagamento al parcheggiatore se presente. Si osserva solo la prima tratta di ogni turno. I tentativi non sono sessioni umane.

| Strategia | Consegnate su 42 | Calde all’arrivo |
|---|---:|---:|
| Si prosegue con il danno | 33 | 8 |
| Freno da fermi alla partenza, −8 s | 41 | 11 |
| Officina prima della partenza, −1,50 € | 42 | 28 |

La gomma resta utilizzabile a velocità ridotta. La sosta in strada dà una possibilità di completare il turno anche a chi è senza credito. L’officina protegge il tempo disponibile per tenere calda la pizza. Le diverse velocità cambiano anche il traffico incontrato.

### Terzo campione · 54dc15f

Le quattro corse a 390 × 760 si sono chiuse con 12 consegne, nessun errore JavaScript e P95 fra 7,2 e 7,4 ms su PC. In due prove era in corso anche un altro pilota in una finestra separata. Dopo il danno nel centro storico il pilota ha lasciato la gomma sgonfia. Nella corsa successiva a Pastena ha completato la prima tappa al 46% e le tre consegne in 145,7 s. I tempi dipendono anche dal traffico e dai comandi impartiti tra un aggiornamento e il successivo.

Nelle quattro simulazioni di campagna, rispettivamente 43, 43, 41 e 43 incarichi completati, con 26, 23, 26 e 18 obiettivi centrati. I quattro profili hanno acquistato il forno dopo 60–63 minuti di guida simulata, esclusi menu e scene. Le combinazioni di ricambi, scelta al banco e ordine degli incarichi sono diverse fra i profili.

**Preavvisi** con `node test/diagnosi.mjs --misure` e la variante `--misto`. Su 245 turni asciutti a 60 Hz ne sono riusciti 243. I 198 contatti con buche o cantieri hanno avuto almeno 1,15 s di preavviso. Su altre 245 prove a 30 Hz alternando pioggia e asciutto, 245 completamenti e 226 contatti con minimo 1,03 s. Fra gli avvisi totali, compresi quelli senza contatto, 15 e 18 sono rimasti visibili meno di 250 ms. Resta da controllare quanto siano utili questi avvisi brevi.

### Terza revisione indipendente

Gemini Neon ha visto fotogrammi dei due filmati, una selezione delle 19 serie e delle quattro corse, i dati di guida e di campagna, i confronti a parità di percorso e parti del codice. Il materiale è stato esaminato in una nuova conversazione senza comunicare problemi noti né voti precedenti. I voti si riferiscono a `54dc15f`. Le correzioni successive sono state ricontrollate internamente.

| Parametro | Neon | Limite della prova |
|---|---:|---|
| Divertimento | NV | Mancano giocatori umani e audio nei filmati |
| Design | 7,5 | D1–D4 pari a 4, 4, 3, 4. Le simulazioni confrontano due stili di guida |
| Varietà | 6,5 | Resta riconoscibile lo schema dei tre ordini e della sosta |
| Direzione artistica | 6 | A1–A4 pari a 3, 3, 3, 3. Espressioni rigide e fondali spogli in periferia |
| Comandi | NV | Nessuna prova fisica con i pollici |
| Interfaccia | 6 | Percorsi nei menu osservati, facilità di scoperta da verificare |
| Salerno | 7 | Giudizio sulle zone campionate, senza riscontro di residenti |
| Prestazioni | NV | Le misure riguardano il PC |
| Progressione | 6,5 | Solo struttura e simulazioni. Mancano dati sul ritorno spontaneo |
| Tutorial | 6,5 | Nessuna prova con principianti |

Nessuna media complessiva. Fra secondo e terzo campione variano le evidenze disponibili e l’interpretazione della scala. Non si può attribuire la variazione dei voti alle sole modifiche del gioco.

Con i ricambi di serie, sui medesimi 174 percorsi e semi, lo sterzo preventivo porta gli obiettivi riusciti da 109 a 134, gli urti da 406 a 214 e le pizze calde da 275 a 363. Con lo sterzo preventivo e tutti i ricambi, 137 obiettivi riusciti, 214 urti e 421 pizze calde. La differenza fra i due tipi di guida è più marcata di quella fra le due configurazioni per gli obiettivi. Da verificare se la spesa per i potenziamenti valga la pena per chi sa già guidare.

| Gravità | Riscontro | Intervento e verifica interna |
|---|---|---|
| Media | Istruzione di rientro ancora presente all’urto con i lavori sul Lungomare | La barriera del tutorial è a 1,17 m a sinistra dell’asse. La prova a 60 Hz con tocco sinistro a 55 m e destro a 110 m evita i due ostacoli. Toccando a 134 m si urta la barriera. Ora l’avviso specifica «Lavori», tiene conto del lato di passaggio e si ritira quando resta troppo poco spazio. |
| Bassa–media | Due pulsanti per aprire Zone | La zona attiva è nel pulsante Consegne. Provati 11 formati e il rientro alla schermata iniziale da Pastena. |
| Bassa | Titolo dei ricambi tagliato a 568 × 320 | Aumentata la separazione fra sezioni e sfumato il bordo di scorrimento. Controllati il primo riquadro e l’ultimo acquisto. |
| Bassa | Offerte del parcheggiatore poco leggibili in entrata | Fondo opaco dal primo fotogramma, movimento accorciato. Confrontati ingresso e posa finale sullo scooter rosso. |
| Trascurabile | Attribuzione visibile nella vetrina dello scooter | Nascosta nella sola vetrina senza città. Rimane nei dialoghi in cui lo sfondo usa OpenStreetMap. |

- In Chrome a 390 × 760, con tocchi simulati e guida in tempo reale, la prima consegna del tutorial è arrivata al 100%, con due schivate e zero urti. Il test di regressione in `test/sosta.mjs` aziona le frecce in risposta agli avvisi a 30, 45, 60 e 90 Hz e controlla anche il caso in cui non si sterza.
- Per ridurre i volti ripetuti, il gioco considera l’indirizzo e ricorda gli ultimi otto clienti comuni della sessione. Le anteprime non consumano un incontro. Il cast e gli ospiti hanno assegnazioni proprie.
- Il riepilogo distingue il saldo dal costo della riparazione e, alla consegna, il successo della richiesta del cliente dall’obiettivo di storia. A 7,95 s residui il freno non avvia la riparazione e non può far scadere la tappa per pagare il danno. Ricontrollate 48 combinazioni di mano, comandi e orientamento.

**Verifiche aperte**. Valutare il prezzo del forno con giocatori che investono in officina e con chi risparmia. Le quattro campagne automatiche non giustificano da sole un rincaro. Verificare su smartphone economici il comportamento nei tratti più densi e la leggibilità dei preavvisi più brevi. Restano da migliorare la naturalezza dei volti, la varietà delle soste e le aree meno costruite fuori dal centro.

### Pubblicazione · 1 gennaio 2027

Revisione del gioco `4b0f22a`, pubblicata su [GitHub Pages](https://pianothshaveck.github.io/pizza-sprint-salerno/) con `7e6a196`. Superati tutti i 66 gruppi di test. Completata la distribuzione, `node tools/verifica-pages.mjs` ha confrontato la pagina iniziale e 122 file, identici alla cartella di rilascio.

Tre controlli su Chrome desktop a 360 × 720, con profili di prova isolati e il sito pubblico.

- Apertura della storia, prologo completo e partenza di **Il grembiule di Lia** a salvataggio vuoto.
- Gomma danneggiata a Pastena. Il tocco sul freno costa 8 s. Riavviando prima della consegna il danno rimane. La riparazione da riepilogo porta il saldo da 4,50 € a 3 € e lascia invariata la seconda gomma danneggiata su un altro scooter.
- Profilo preparato con 41 consegne. Incontro con De Luca, selezione di «È un problema?», risposta, ripresa in orizzontale e salvataggio dell’incontro alla consegna 42. Nessun errore JavaScript rilevato. La prova verifica il dialogo, non la probabilità di scoprirlo spontaneamente.
