# Le sei e dieci

Lia propone il primo giro quando chiude il forno di famiglia. Da quel momento il giocatore può alternare gli incarichi della storia, i turni normali e le esplorazioni. I risparmi e il mezzo sono condivisi.

## Come funziona

Ci sono dodici capitoli, ciascuno con tre incarichi di quartiere e un finale. Dopo due incarichi a scelta si apre il finale. Se il giocatore lo completa senza raggiungere l’obiettivo, può fare il terzo incarico oppure migliorare il risultato del finale. Si può tornare anche a un capitolo già concluso. Il percorso più breve richiede 36 turni.

Tre scelte cambiano il turno decisivo del relativo capitolo. Il compagno scelto almeno due volte determina quale dei due finali si apre. Le scene si rivedono da **Storia → Rivedi scene** e dalle Opzioni del menu principale. La riproduzione non modifica le scelte. Le battute sono sottotitolate, senza doppiaggio. La famiglia, la sua pizzeria e le vicende del furgone sono inventate. Nelle conversazioni si citano anche locali e luoghi reali di Salerno. L’incontro facoltativo con De Luca è una parodia scritta per il gioco.

Mimì chiede 620 € per il furgone con il forno, ritirando in permuta quello della vecchia pizzeria. Lia copre 5 € per ogni obiettivo conquistato per la prima volta, compresi quelli del primo capitolo. Gli incarichi pagano anche se manca l’obiettivo. Le attività al banco sono facoltative e modificano il tempo per sosta. Firmato il contratto, si può lavorare dal proprio furgone, con un euro in più per ogni pizza calda. In giro libero ci si può fermare accanto al banco e toccare la fetta di pizza.

## Salerno nella storia

Lia lascia lo scooter alla Villa Comunale. Dopo il turno propone una brioche col gelato al [Nettuno](https://www.barnettuno.it/). Sul lungomare i ragazzi si danno appuntamento all’angolo con via Velia. Le preferenze di Rino e Vera raccontano due impasti che convivono in città, come in [questa testimonianza sulla pizza salernitana](https://www.lucianopignataro.it/a/pizzeria-andrea-paolella-salerno/125943/). Le quattro fette disuguali, con la più grande a chi fa la notte, sono un ricordo di famiglia. Al banco il taglio varia fra quattro e sei spicchi.

Nei capitoli 2, 5, 6, 8, 9 e 10 la tappa conclusiva è agganciata alla strada vicino al luogo indicato. Per esempio, nella storia la scelta del Ruggi finisce all’ospedale, quella del Martucci al conservatorio. La sfida separata «Turno di notte» continua fino a Fuorni.

De Luca può ordinare una pizza in Consegne e alle fermate della Storia senza un destinatario fisso. Il primo incontro è disponibile dalla nona pizza, i successivi a distanza di almeno 33 pizze. Una fermata riservata rimanda l’incontro. Nei vecchi salvataggi senza un contatore dedicato la prima occasione utile può essere immediata. Il Giro libero non prevede consegne. Le battute sono inventate e variano con l’ordine, la qualità, i danni e il numero di pizze consegnate.

## Strada e officina

- Andare a piedi senza pagare il parcheggiatore comporta un rischio di gomma sgonfia del 25%, ridotto di cinque punti per livello di pneumatici. L’interfaccia indica il rischio prima della scelta. Segnalare l’abusivo alla pattuglia libera la sosta nel successivo turno idoneo della zona.
- Due buche a velocità di almeno 54 km/h a distanza ravvicinata possono sgonfiare una ruota. Con pneumatici di livello due o tre servono tre colpi. La gomma sgonfia resta legata allo scooter. Per gonfiarla basta fermarsi e tenere premuto il freno per 2,5 secondi. Anche da fermi il cronometro scala il tempo effettivo della riparazione.
- Il rosso interrompe la serie e può costare 2,50 €. La probabilità sale dal 35% al 70% e poi al 100% nel turno. Con pattuglia attiva è del 100%. Il gioco concede un margine al cambio di luce.
- Dopo un investimento il giocatore può frenare e fermarsi per soccorrere il pedone. La fuga avvia un inseguimento sul percorso seguito. La cattura interrompe il turno e costa fino a 5 €. In giro libero il denaro resta intatto e si può ripartire da Fuorni.
- La personalizzazione salva i colori e la bandiera per ciascun modello. Si sbloccano altre bandiere dopo il terzo, il settimo e il decimo capitolo.

## Salvataggio

Il salvataggio rimane nel browser. **Solo la storia** rimuove capitoli, scelte, scene, bandiere della storia e forno. Conserva il saldo attuale senza rimborsare l’eventuale acquisto. **Tutti i progressi** azzera anche denaro, mezzi, collezioni, cronometri, fantasmi e record locali. Entrambe le opzioni richiedono conferma e conservano le preferenze e l’installazione offline. Una scheda con uno stato precedente al reset non può riscrivere il profilo.

## Misure

La simulazione ripetibile si avvia con `node tools/campagna.mjs`. Quattro profili iniziano senza denaro, scelgono ordini e percorsi diversi, ricaricano il salvataggio dopo ogni turno e frenano per riparare una gomma. I profili con acquisti usano un esito di quattro secondi al banco. Gli altri saltano la preparazione.

| Mezzo e sosta | Turni | Minuti di guida | Km | Obiettivi | Saldo prima della firma | Prezzo |
|---|---:|---:|---:|---:|---:|---:|
| Serie, paga | 45 | 62,9 | 54,7 | 26 | 762,55 € | 490 € |
| Potenziato, paga | 41 | 57,1 | 51,0 | 23 | 569,74 € | 505 € |
| Serie, a piedi se possibile | 44 | 64,6 | 53,7 | 24 | 751,19 € | 500 € |
| Potenziato, a piedi se possibile | 43 | 61,4 | 52,1 | 19 | 605,75 € | 525 € |

Dopo la revisione del 1º gennaio 2027, tutti e quattro i profili arrivano alla firma senza ripetere turni. Il pilota conosce già il percorso e frena in caso di pericolo. Sono tempi di simulazione senza filmati, preparazione e menu. Cambiano anche gli ordini e le sequenze di traffico. I dati non isolano l’effetto di un singolo acquisto e non misurano il divertimento o la durata per un giocatore reale.

Nella prima versione sottoposta a revisione, quattro turni completi in Chrome desktop headless con WebGL, viewport 390 × 760 e scala pixel 1, hanno prodotto 41.658 intervalli di rendering in guida. Il 95° percentile dei quattro turni varia tra 7,6 e 7,7 ms, il 99° tra 7,9 e 8,2 ms. Sono esclusi i dialoghi e le soste di consegna. L’avvio, il prologo e l’accesso alla guida sono stati provati anche disattivando WebGL. Manca una prova termica e di precisione dei comandi su telefono fisico.

## Revisione del gioco

Gemini Neon e Claude Sonnet 5.6 hanno ricevuto separatamente la stessa versione `b858448`, la scala del progetto e il campione di gioco, senza suggerimenti sui difetti o sui voti. Entrambi hanno esaminato immagini, dati e parti dei sorgenti. Neon ha anche campionato i due filmati. Sonnet ha letto soltanto i metadati dei filmati. Nessuno dei due ha giocato su un telefono.

| Parametro osservabile | Neon | Sonnet |
|---|---:|---:|
| Design e profondità | 7 | NV |
| Varietà | 5,5 | 5 |
| Direzione artistica | 6 | 6 |
| Identità geografica | 6,5 | 5 |

Per Sonnet mancavano prove appaiate per stimare quanto premia l’abilità. Mancano dati sufficienti per un giudizio complessivo. Entrambi hanno lasciato senza voto divertimento, comandi, navigazione, prestazioni mobili, progressione e tutorial. I voti descrivono il campione prima delle correzioni.

| Gravità e riscontro | Intervento e verifica |
|---|---|
| Alta · Sonnet, incasso confuso con saldo | Il resoconto distingue il netto di questo turno dal saldo. Secondo turno osservato con 12,59 € di ricavo e 30,21 € in tasca. Dopo l’acquisto, migliorare un incarico assegna la stella senza promettere altri sconti. |
| Alta · Sonnet, stelle in apparente contraddizione con gli urti | Il perdono compare anche a scontrino chiuso. Confermato con tre urti, uno perdonato e due stelle. |
| Alta · Sonnet, volti del cast riusati per altri clienti | Cambiati capelli, abiti, accessori e saluti per sei clienti. Verificate le mani durante il passaggio del cartone su 2.788 fotogrammi di prova. |
| Media · Entrambi, comandi dell’epilogo fuori schermo | Acquisto e gestione del forno ora su due colonne in orizzontale. Verificati senza scorrere a 660 × 340. |
| Media · Sonnet, attraversamento e soccorso | Il pedone si scosta dalla ruota e si piega prima del saluto. Ripetuti contatto, soccorso e fuga sullo stesso attraversamento. |
| Media · Neon, continuità visiva delle scene | Verificati il disegno sul retro dello scontrino, lo spazio esterno al forno, l’insegna in officina e l’estensione della facciata al Teatro Verdi. Corretto anche il singolare nel turno del forno. |
| Media · Entrambi, avanzamento senza obiettivi | Il finale va comunque consegnato. Esplicitata l’alternativa tra ritentare per lo sconto e fare un turno in più. Resta da verificare se i giocatori trovano utile migliorare i singoli incarichi. |
| Bassa · Sonnet, prossima zona, nomi delle strade e dimensioni dei bonus | Resa esplicita l’azione per avanzare. Abbreviati altri toponimi e ridotti i bonus a schermo. I nomi particolarmente lunghi possono ancora finire con i puntini. |

### Controllo dell’effetto della guida

Dopo la prima revisione, `node test/confronto-guida.mjs` ha ripetuto 70 itinerari con cinque strategie a parità di seme e dotazione. A uguale velocità obiettivo, la guida base ha prodotto in media 15,62 € e 2,76 urti, quella con correzioni preventive 19,00 € e 1,81 urti. Tutti i 350 turni sono terminati con tre consegne. È un confronto tra piloti automatici. Per valutare la difficoltà del tempo limite servono anche tentativi di principianti.

### Questioni aperte

Verificare su telefono la leggibilità dei preavvisi in velocità, le sovrapposizioni in orizzontale e la stabilità durante sessioni lunghe. Restano tratti poco caratterizzati in periferia, ostacoli che coprono la visuale nei vicoli e una certa ripetitività della consegna. Per distinguere l’effetto della storia dall’effetto novità occorre osservare il ritorno spontaneo dei giocatori in giorni diversi.

### Secondo esame

Una nuova valutazione indipendente di Neon sulle correzioni intermedie ha assegnato 7 al design, 6 alla varietà, 6 alla direzione artistica, 5,5 alla navigazione e 6 all’identità geografica. Gli altri cinque parametri restano senza voto. Le immagini campionate e la disponibilità delle prove differiscono, quindi mezzo punto di scarto non dimostra un cambiamento per il giocatore.

La revisione puntuale di Neon ha portato a questi interventi.

- L’obiettivo della storia compare alla partenza anche durante il tutorial. Gli avvisi di pericolo e le scelte interattive mantengono la precedenza durante la corsa.
- Il pulsante di conferma dell’impasto si abilita dopo due settori riusciti, quando è possibile ottenere un bonus. Resta disponibile **Parti subito**.
- A gomma sgonfia si illumina il freno. In Chrome, la riparazione da fermo ha portato il tempo disponibile da 76 a 73,5 secondi. Poi è tornato attivo il suggerimento sul gas.
- Il controllo della posizione degli ostacoli riserva sei metri intorno ai 935 attraversamenti privi di semaforo, inclusi quelli senza pedoni animati. Una posizione riservata resta vuota senza generare un ostacolo sostitutivo. Il test copre 56 partenze e 112 aggiornamenti in sette quartieri.

La [lista per la prossima sessione](prossima-sessione.md) parte dalle osservazioni di Sonnet. Restano da verificare anche la posizione delle soste in aree poco edificate, la transizione fra giro libero e banco del forno e l’equilibrio dei due itinerari del sesto capitolo.

## Revisione finale di Gemini Neon · 3a00d05

Esame qualitativo di codice, schermate e prove raccolte in Chrome con dimensioni simulate. Neon ha distinto le catture dell’integrazione da quelle delle corse precedenti. Nessun voto complessivo e nessuna prova su telefono fisico.

Nelle immagini dell’integrazione Neon conferma l’obiettivo visibile durante il tutorial, il pulsante «Stendi · 0/6» disabilitato all’apertura, la dicitura «Al piano» coerente e il tempo che continua a scorrere mentre il freno evidenziato guida la riparazione della gomma.

### Rilievi aperti al momento della revisione di Neon

Gli interventi successivi e le verifiche ancora da fare sono nel [registro del 1º gennaio](prossima-sessione.md).

- **Alta · Giro libero.** Al Molo Manfredi, dopo l’acquisto del furgone, aprire «Al banco» e chiudere con × riporta alla Storia. Il codice conferma che `takeJob()` chiama `backHome()` prima della partenza e che la chiusura del banco apre la Storia. Si perde la posizione della corsa in corso. Verificare che l’annullamento ripristini posizione, inquadratura e destinazione e che solo «Parti» avvii il turno.
- **Alta · Continuità della storia.** Il primo capitolo espone già il prezzo di 620 € e lo sconto prima della spiegazione di Mimì. Nel finale l’insegna anticipa la scelta del nome. Rivedere inoltre gli oggetti in primo piano, il fronte del biglietto e il furgone che scompare fra inquadrature. Provare sia la prima visione sia la replica con un nome diverso.
- **Media · Regia.** Nel capitolo 7 il tavolo interseca il furgone. Nel 9 controllare fioriere e taglio dei volti in verticale. Riferimenti della revisione in `serie-03`, fotogrammi 35, 42, 44 e 45.
- **Media · Mappa e visuale.** In «Salerno → Turni» il segnaposto 3 di Torrione appare in mare. Controllare separatamente il posizionamento grafico e le coordinate. Riprodurre anche l’ingombro davanti al Grand Hotel Salerno, il tachimetro sulla ruota in orizzontale e i comandi ancora visibili durante il soccorso.
- **Da riprodurre sulla versione finale.** In catture precedenti si vedono veicoli sovrapposti agli ostacoli e una consegna «Al piano» in un prato a Fratte. Misurare su telefono anche la difficoltà della prima inversione al Molo Manfredi e delle curve in Centro storico, a Fratte e a Casa Manzo.
