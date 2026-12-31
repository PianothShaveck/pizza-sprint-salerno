# Pizza Sprint Salerno 3.2 · Prove e revisioni

31 dicembre 2026 · Base `7dc5d24` · Gioco `23ec512` · [Guida alla versione](GUIDA-3.2.md)

La segnalazione più utile era una ripartenza mancata agli incroci. Sul raccordo fra via Adolfo Cilento e Lungomare Trieste il contatto laterale poteva annullare la velocità a ogni fotogramma. Ora la spinta segue il bordo e il giocatore può ancora scegliere la svolta. Separatamente, al verde lo scooter poteva raggiungere l’auto davanti prima che questa accelerasse. Abbiamo corretto anche la gestione della coda.

**Giro libero** parte dalla home. Mappa, ricerca, teletrasporto e cronometro personale sono facoltativi. Il giocatore può togliere traffico e persone separatamente. La città ha 15 gruppi locali, dialoghi con passaparola, quattro facciate riconoscibili e sei scorci fotografici. Nei turni, oltre alla nuova gestione di sosta e mance, ci sono ordini con un solo tempo, servizi di emergenza, un turno serale, una parodia occasionale e una coppa con sette tempi personali.

## Verifiche ripetibili

La suite Node 22 ha superato **52 script**. I comandi per le prove estese sono nel [README](README.md). Le quantità seguenti descrivono condizioni controllate.

- **Incroci.** In 1.189 accessi quasi perpendicolari per cinque posizioni laterali, nessun blocco negli ultimi 60 passi a 60 Hz. In Chrome, avvicinamento preparato, arresto con il freno touch e ripartenza di 16,3 m in circa 2 s senza urto. Altri 768 avvii in coda a 32 semafori senza tamponamenti.
- **Rientro.** Verificati 696 capolinea stradali e 8.635 collegamenti a senso unico. L’assistenza agisce sul tratto percorribile e lascia liberi i bivi. Non rappresenta una barriera amministrativa disegnata sulla città.
- **Sosta.** Su 126 incontri senza pattuglia, su sette quartieri, nove itinerari e due stili di guida, pagare rendeva di più 54 volte, salire al piano 64. In altri 8 casi a piedi si sforava il tempo. La scelta gratuita con pattuglia richiede tre secondi. Una simulazione in Chrome ha verificato l’intera sequenza di segnalazione, consegna, risposta al cliente e ripartenza.
- **Ritmo.** Su 35 turni da tre fermate, 39,2 km, le nuove distanze tra spicchi producono 99 slalom distribuiti su 72 tratte, contro 60 su 53. Con lo stesso pilota e le stesse strade, i campioni sopra 36 km/h e a oltre 70 m dal cliente senza slalom, svolta indicata, pericolo segnalato, scia o semaforo passano da 16.213 a 14.487 su 52.769. Questo indicatore misura segnali disponibili, non la noia.
- **Coppa.** In ciascuna zona le tre destinazioni differiscono dal giro iniziale. Il pilota che mira all’obiettivo lo raggiunge in 147 prove su 147, tra 12 frequenze, configurazioni e assistenza differente. Il pilota che segue il centro strada manca tutti e sette gli obiettivi. In Chrome il Lungomare ha registrato 1 min 22,9 s e un solo addebito. Con due stelle e portafoglio vuoto è stata provata anche l’iscrizione gratuita.
- **Carriera.** Partendo con tutte le cartoline, 18 turni vinti su 19 per comprare ricambi e sei kit, 311,05 € totali. Da zero, 18 su 20, nove cartoline e cinque kit. Le prove non comprano ingressi in Coppa. Non sono stime del tempo richiesto a un principiante.
- **Fotografie.** Sei soggetti in quattro formati e due livelli di dettaglio. In Chrome abbiamo trascinato la vista con input touch emulato, scattato, verificato i JPEG e ritrovato 6/6 dopo la ricarica. Il gioco controlla se la geometria è in vista. Preparare direttamente gli arrivi permette di verificare le animazioni dei clienti, ma non conta come aver guidato fino alla porta.

## Sessioni in Chrome

Chrome desktop con viewport e tocco emulati. Guida con input da script, tap e trascinamenti tramite protocollo DevTools e selezioni di menu anche via DOM. Nessun telefono fisico, nessun test di gradimento con persone. P95 e P99 misurano il tempo fra fotogrammi durante la guida, escluse le scene di sosta e consegna. Il rallentamento CPU non riproduce una GPU mobile.

| Prova | Campioni | P95 | P99 | Oltre 33,4 ms |
|---|---:|---:|---:|---:|
| Centro, WebGL, CPU ×4, 390×844 | 8.878 | 11,3 ms | 15,8 ms | 8 |
| Centro, renderer software, 390×844 | 2.936 | 33,8 ms | 38,5 ms | 165 |
| Turno di notte, WebGL, 375×812 | 29.693 | 7,3 ms | 7,6 ms | 4 |
| Coppa Lungomare, WebGL, 390×844 | 11.873 | 7,4 ms | 7,7 ms | 4 |

Nella prova serale il pilota ha completato 3,22 km in 209,8 secondi, con sette urti e una stella. La prova di riferimento Node con il kit Termico, turbo e mezzo potenziato raggiunge tre stelle, 280/300 di qualità e un urto. Rimane una sfida impegnativa.

Una sessione intermedia di 20 min 39 s con profilo vuoto e cambi di orientamento ha concluso 13 turni, 39 consegne e 13 saldi coerenti. La serie precede la Coppa e la tariffa finale dell’officina. Il contatore degli input sovrascriveva le chiamate di disegno di quella serie. Lo abbiamo separato nel banco di prova e scartato quel dato. Le misure di guida restano utilizzabili.

Sul sito pubblico abbiamo ripetuto i controlli in dieci formati con tasti grandi e acceleratore a sinistra. A 320×568 due contatti simultanei hanno permesso di tenere il gas e sterzare. Con un solo contatto sono riusciti anche il trascinamento laterale, lo scatto e la frenata fino a zero. La perdita del contesto WebGL provocata in Chrome ha aperto la pausa. Dopo il ripristino il pilota ha raggiunto 10,39 m/s senza errori JavaScript. Questo verifica la risposta agli input emulati, mentre il comfort e la precisione con le dita restano da misurare.

## Registro delle critiche indipendenti

Ogni incarico su Antigravity ha ricevuto una copia isolata dalla cronologia e dai giudizi precedenti. Le copie contenevano codice e, a seconda del passaggio, log, immagini e filmati. Le prove a disposizione sono cambiate. Il punteggio è editoriale e la variazione tra giudizi indipendenti è ampia. [Protocollo, pesi e riferimenti sulla scala 0–10](REVISIONI.md#protocollo).

| Gemini Neon | Divert. 25 | Design 20 | Estetica 15 | UX 12 | Salerno 8 | Prest. 10 | Progress. 6 | Tutorial 4 | Totale |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Base 3.1 | 7,2 | 6,6 | 7,5 | 6,3 | 8,2 | 7,0 | 7,0 | 7,3 | 7,07 |
| Primo giro | 7,5 | 7,5 | 7,0 | 6,5 | 8,0 | 6,0 | 7,0 | 6,5 | 7,13 |
| Prove lunghe | 6,0 | 6,5 | 6,8 | 6,5 | 7,8 | 6,0 | 5,2 | 6,2 | 6,38 |
| Cronometro | 6,5 | 6,5 | 7,0 | 6,5 | 8,0 | 6,0 | 5,5 | 7,0 | 6,61 |
| Tre al volo | 6,5 | 6,5 | 7,5 | 7,0 | 8,5 | 7,0 | 5,0 | 7,5 | 6,87 |
| Coppa e servizi | 6,5 | 7,0 | 6,5 | 6,5 | 8,0 | 6,0 | 5,5 | 7,0 | 6,63 |
| Prove serali | 4,5 | 5,5 | 5,0 | 5,5 | 6,5 | 5,0 | 4,5 | 6,0 | 5,17 |
| Versione pubblicata | 5,5 | 6,0 | 7,0 | 5,5 | 8,0 | 5,5 | 5,5 | 6,5 | 6,07 |

| Osservazione | Gravità | Intervento e riscontro |
|---|---|---|
| Base. Accesso nascosto al giro, confini bruschi, ripartenze e deviazioni difficili. | Alta | Pulsante iniziale, selezione del tratto, indicazione anticipata e prove di ripartenza. Il giudizio successivo trova solidi i controlli e il giro ancora troppo passivo. |
| Primo giro. Scene statiche, pochi scambi, pollici grandi e modalità a una mano. | Alta | Gruppi animati con memoria e passaparola, comandi invertibili e pulsanti grandi. Controlli geometrici su dieci formati da 320×568 a 1024×768. Resta da provare il comfort reale. |
| Prove lunghe. Vittorie troppo facili, troppe stelle dopo gli incidenti, Maxi poco vulnerabile e ricavi ripetibili. | Alta | Danni al supporto, incasso differito, soglia per due stelle ridotta a due urti, ordini con un tempo comune. Le simulazioni successive mostrano differenze di stelle, ma il pilota completa ancora molti turni. |
| Cronometro. Percorsi dimenticati, poca pressione a lungo termine e sosta a piedi quasi sempre conveniente. | Alta | Quattro percorsi con fantasma, rivincita, medaglie e storico Sprint. La sosta resta sbilanciata alla verifica successiva, poi due tarature danno il confronto su 126 arrivi. |
| Tre al volo. Alternative poco realistiche, danni che si propagano integralmente, abbandono redditizio. | Alta | Due ordini in evidenza, quattro su richiesta, carico inferiore protetto al 50%. Pagamento delle mance al terzo cliente. Persiste la possibilità di abbandonare dopo aver guadagnato la sola base. |
| Coppa e servizi. Richiesta coperta da una cartolina, prove troppo simili ai turni iniziali e officina breve. | Alta | Avviso piccolo nel posto dei bonus durante le consegne. Percorsi di Coppa distinti, record e tariffe finali riviste. Dialogo opzionale del cameo accorciato. L’ambulanza offre un premio, senza punizione per chi la ignora. |
| Prove serali. Vuoti fra eventi, costo cumulativo alto, periferia poco dettagliata e menu denso. | Critica per il ritmo | Altre distanze fra spicchi con gli stessi vincoli di sicurezza, sblocco gratuito della Coppa per abilità, ultimo livello dei ricambi da 12 a 10 volte il prezzo d’ingresso. La telemetria di durata omette le svolte, quindi gli intervalli fra premi non misurano il tempo senza sterzare. Periferia, densità dei menu e varietà restano da migliorare. |
| Conclusione. Neon rileva ancora tempi morti, una Coppa risolvibile presto nella prova Lungomare, troppe scelte simultanee e fotogrammi lenti con il renderer software. | Critica per la guida, alta per durata e prestazioni | Restano 33 tratte su 105 senza slalom, e nel 27,5% dei campioni veloci non compare nessuno dei segnali misurati. La prima Coppa permette di ottenere i tre spicchi già alla prima porta, pur richiedendo tutte le consegne. Sono le prime due priorità per la prossima iterazione. |

Il giudizio conclusivo di Neon è **6,07/10 contro 7,07/10 della base**. L’analisi approfondita del ritmo e della durata ha portato a un giudizio più severo. I test funzionali da soli non dimostrano un aumento del divertimento. Le prove con persone nuove al gioco e con telefoni economici restano prioritarie. Il test combinatorio della sosta su stati ipotetici favorisce spesso le scale. La distribuzione cambia nelle 126 prove guidate sulla mappa. Con la pattuglia la segnalazione conviene spesso e il costo principale è il tempo.

**Claude Sonnet** ha segnalato soprattutto facilità delle consegne, durata dell’economia e densità della selezione a 320 px. Alcune sue letture si basavano su una sola schermata o sui log. La vista delle sei sequenze è ora facoltativa. Il valore `throttle` nei rilevamenti di Chrome indicava il rallentamento CPU. La serie lunga registra separatamente i comandi e lo Sprint di serie sospende i potenziamenti solo per quella corsa. Nessuna di queste prove consente di stimare il ritorno spontaneo dei giocatori.

**Controllo supplementare di Neon.** Le 126 prove si fermano al primo incontro, che può capitare in una delle tre tappe. Nessuno dei due piloti centra la P blu in quel campione. Il test separato della P verifica la manovra. Manca una distribuzione delle scelte umane con pattuglia e dell'effetto sul resto del turno. Nella registrazione dal sito i 5,67 € di Segnala si dividono in 2,37 € subito e 3,30 € subordinati al completamento del turno. Il codice in `ordini.js` e `corsa.js` separa i due importi. Il dialogo dell’ospite mostra soltanto il primo, con rischio di equivoco. Il filmato usa il pilota automatico e due tocchi emulati con un profilo preparato.

Neon ha osservato anche il taglio dell’ultima voce scorrevole sopra Riprendi e la vicinanza tra attribuzione e gas a 320 px. La prova pubblica a due tocchi riguarda un rettilineo senza traffico. Restano da verificare le gesture di sistema, le schivate e il passaggio fra frenata, sosta e scelta su telefono.

La [scala con verifiche da mezzo punto](SCALA.md) e il [confronto in cieco](CONFRONTO.md) separano le misure replicabili dai voti editoriali storici.

## Riferimenti e pubblicazione

La mappa, il rilievo, i caratteri e Three.js conservano le [attribuzioni](README.md). Le facciate sono interpretazioni stilizzate in geometria originale. Per i riferimenti locali abbiamo usato le impronte OpenStreetMap, la scheda di [Mercatello in via Trento](https://www.mcdonalds.it/ristorante/campania/salerno/salerno-mercatello), [la stazione di Salerno](https://www.bimed.net/wp-content/uploads/2019/04/1.-Stazione-di-Salerno.pdf#page=1), [Grand Hotel Salerno](https://www.ognangolo.it/comuni/salerno/hotel-e-alloggi/grand-hotel-salerno/) e [Le Cotoniere](https://lecotoniere.it/chi-siamo/). Questi edifici non aggiungono obiettivi all’album. Altri riferimenti sono il [porto di Salerno](https://adsptirrenocentrale.it/adsp/porto-di-salerno/), il [Ruggi](https://mapcarta.com/W671759035) e la [casa circondariale di Salerno](https://www.giustizia.it/giustizia/it/dettaglio_scheda.page?s=MII180426). Il personaggio parodistico è modellato a partire dal riferimento fornito per il progetto. La fotografia originale è esclusa dal repository.

[GitHub Pages](https://pianothshaveck.github.io/pizza-sprint-salerno/) ha pubblicato il ramo `gh-pages`, commit `8b9b789`. Verificati la home e 84 file byte per byte, 6.981.065 byte complessivi. Nel profilo di prova, con 83 risorse in cache, Chrome ha ricaricato il gioco a rete disabilitata e percorso 32,7 m. Sono stati verificati anche la rimozione della copia offline e l’accesso gratuito alla Coppa su un profilo con due stelle.
