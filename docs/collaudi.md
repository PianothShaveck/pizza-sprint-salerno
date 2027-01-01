# Dopo l’ultimo ricambio

**Officina → Collaudi** apre quattro serie da sette percorsi. Scegli un reparto in cui hai già il ricambio base al livello 3. Gli acquisti e le cartoline del vecchio profilo restano validi. Serve lo stesso browser con i dati del sito conservati.

<img src="collaudi.png" width="245" alt="Officina con le prove del motore e il primo livello di Ripresa disponibile"> <img src="fantasma.png" width="245" alt="Inseguimento della propria traccia sul Lungomare al tramonto">

Una prova richiede tre consegne e un obiettivo di guida. Se lo raggiungi ottieni ◆. Se ci riesci entro il tempo indicato ottieni ◆◆ in totale. Ripetere la stessa prova può migliorare il tempo e il grado. Per arrivare a 10 punti in un reparto servono almeno cinque percorsi diversi. Ogni prova conserva il miglior tempo valido e, se il browser ha spazio, il fantasma da inseguire. Puoi nasconderlo in pausa. Nei Collaudi il parcheggiatore non interviene.

| Reparto | Progetto | Liv. 1 · 2 ◆ · 32 € | Liv. 2 · 6 ◆ · 49 € | Liv. 3 · 10 ◆ · 74 € |
|---|---|---|---|---|
| Motore | Ripresa dopo un sorpasso | 0,5 s | 0,8 s | 1,1 s |
| Freni | Dinamo, turbo recuperato frenando da 72 a 36 km/h | 10% | 20% | 30% |
| Gomme | Mescola, tenuta asciutto / pioggia | +4 / +7% | +8 / +14% | +12 / +21% |
| Box | Guscio, danni del primo urto per pizza | −25% | −50% | −75% |

I livelli si comprano in ordine e i punti restano. Tutti i livelli costano in totale 620 €. I pezzi funzionano sugli altri modelli e nei turni ordinari. Sprint di serie resta a pari condizioni. Superare le 28 prove lascia il 25% di carica dopo il primo turbo del turno. Con 28 ori la riserva sale al 50%. Si somma al Recupero della Maiolica.

Per esplorare, apri **Giro libero → Luoghi** e scegli una categoria. Le [44 aggiunte alla città](luoghi.md) si trovano anche con la ricerca per nome. L’album mantiene le sue 14 cartoline.

## Cosa hanno visto i revisori

Due letture indipendenti per modello sul campione iniziale dopo i nuovi luoghi (`c011f38`). Due ulteriori letture di Gemini Neon sul campione con i Collaudi (`37d0566`). Ogni lettura partiva da una cartella anonima, con la stessa scala a mezzi punti, senza punteggi o suggerimenti precedenti. Il materiale comprendeva il primo turno, 12 viste, schermate dei menu, simulazioni e codice. La lettura delle registrazioni è stata parziale. Sonnet ha usato schermate e dati, Neon anche fotogrammi. Gli approfondimenti successivi hanno lasciato fermi i voti.

| Ambito osservabile | Sonnet iniziale A / B | Neon iniziale A / B | Neon con Collaudi C / D |
|---|---|---|---|
| Design | 5,5 / 5,5 | 6,5 / 6,5 | 6,5 / 7 |
| Varietà | 5 / 4,5 | 5,5 / 5,5 | 5,5 / 5,5 |
| Direzione artistica | 6 / 6 | 5,5 / 6 | 6 / 6 |
| Interfaccia | 5,5 / 5,5 | 5 / 5 | 5 / 5,5 |
| Identità geografica | 6 / NV | 6,5 / 6 | 6 / 6,5 |

Nessuno scarto di Neon supera la variabilità tra le letture. Sonnet ha esaurito la quota Antigravity durante il lavoro e manca la sua seconda coppia. Nessun voto complessivo. Divertimento, comandi tattili, prestazioni mobili, ritorno nel tempo e apprendimento richiedono persone, dispositivi o sessioni assenti dal campione. Le ultime correzioni successive alle schede sono descritte separatamente.

## Critiche, interventi e verifiche

| Critica | Intervento e riscontro |
|---|---|
| Alta · Neon, esiti diversi al cambiare dei fotogrammi | Simulazione a 60 passi al secondo con accumulo della frazione residua. Neon ha verificato l’uguaglianza dei tre tabulati a comandi equivalenti. Anche la Coppa conserva i risultati tra 24 e 240 Hz nelle dodici frequenze provate. |
| Alta · Neon, sosta verde fuori dall’obiettivo, troppe indicazioni in frenata | La barra a terra considera sia la piazzola sia il raggio richiesto. Il primo incontro del tutorial è rinviato. Restano da verificare comprensione e ingombro sui telefoni piccoli. |
| Alta · Sonnet e Neon, danni difficili da interpretare e scarso recupero | Il gioco mostra la qualità persa. Passare su una buca a 30 km/h o meno preserva la pizza. Soddisfare una richiesta può compensare un urto lieve nel calcolo delle stelle. La penalità diretta in secondi per gli urti è limitata al 10% del tempo assegnato, arrotondato per difetto. A Pastena una consegna da 23 s perdeva 6 s, ora ne perde al massimo 2. |
| Alta · Neon, riserva e ricambi arrivavano dopo gli ori | Ridotto da 740 a 620 € il costo dei 12 livelli. Aggiornati i tempi oro tenendo accessibile la prima prova di ciascun reparto. Recupero e riserva ora si sommano. |
| Media · Neon, comandi asimmetrici, Pizzerie cambiava la partenza, saldo nascosto | Sterzo simmetrico e prove al bordo su sei disposizioni. La chiusura della mappa ripristina la scelta. Saldo visibile anche in orizzontale, uscita dai Collaudi coerente tra le schede. |
| Media · entrambi, ripetizione e scoperta delle funzioni | Filtro per categoria e distanze, etichette nella schermata iniziale. Il nucleo degli eventi stradali si ripete ancora. Da verificare quanto pesi dopo più turni. |

## Riscontri tecnici

Chrome desktop senza finestra, touch emulato, 390 × 844, DPR 1,25. Nel primo turno automatico di 68,7 s del campione con Collaudi, tre consegne, tre urti, due stelle e 17,37 €. Intervalli tra fotogrammi P95 7,5 ms e P99 7,8 ms su 9.781 campioni, nessun errore registrato. Nel campione iniziale tre consegne, tre urti, una stella e 17,32 €, P95 7,5 ms e P99 8,5 ms. Una registrazione per versione non dimostra un aumento delle prestazioni. Mancano dati su telefono fisico, sessioni lunghe e consumo della batteria.

Su 49 combinazioni di itinerari e traffico per stile, il pilota che rallenta solo per le buche passa da 3,29 a 1,41 urti medi e da 1,49 a 2,10 stelle. Quello che cerca di schivare passa da 1,76 a 2 urti e da 20,06 a 19,50 € medi. Da approfondire questa regressione. Tutte le 245 corse per versione terminano le tre consegne. Confronto sul fondo stradale del gioco a passi di 1/60 s con lo stesso script `test/diagnosi.mjs`.


### Sei carriere simulate

Ogni profilo parte con 96 consegne, zero euro, ricambi base al massimo e specialità del mezzo attiva. Il pilota segue il GPS, compra appena può e ricarica il salvataggio prima della prova successiva. Prova tutti i percorsi a 21 m/s, poi ripete a 24 m/s quelli senza oro e a 17,5 m/s quelli ancora senza punti. Il tempo somma i secondi di gara, inclusi i tentativi falliti. Il risultato dipende dalla strategia. Un giocatore può scegliere altri percorsi, usare il turbo o disporre di denaro già accumulato.

| Mezzo | Corse fino all’ultimo acquisto | Corse totali | Ori su 28 | Tempo simulato |
|---|---:|---:|---:|---:|
| Pomodoro | 43 | 46 | 28 | 56 min 43 s |
| Limone | 43 | 47 | 27 | 58 min 19 s |
| Golfo | 35 | 46 | 28 | 56 min 45 s |
| Granata | 49 | 52 | 24 | 65 min 08 s |
| Maiolica | 40 | 47 | 26 | 58 min 06 s |
| Luci d’Artista | 28 | 36 | 27 | 43 min 42 s |

Tutti i profili superano le 28 prove. Su Luci d’Artista il dodicesimo acquisto avviene con 21 ori, prima dell’ultimo tentativo. Granata resta più lenta, soprattutto nelle prove dove la sua resistenza agli urti non aiuta a prendere l’oro. La difficoltà per chi usa solo due pollici e il desiderio di riprovare nei giorni successivi restano da verificare.

Con Pomodoro base al livello 3 e senza pezzi dei Collaudi, 9 ori a velocità di crociera di 21 m/s e 25 a 24 m/s. Combinando le due strategie ogni oro è raggiungibile. A 17,5 m/s una prova manca il terzo ordine caldo. I tabulati a 30, 60 e 120 Hz con la stessa politica coincidono. La prova automatica di riferimento accelera sulle consegne calde. La carriera e le prove usano il fondo stradale interpolato come il browser.

### Verifica successiva alla revisione finale

Neon ha segnalato il divario tra scooter, il denaro in eccesso a fine carriera e l’assenza di prove tattili reali. Con l’opzione `--ori` il pilota prosegue la carriera sulle sole prove rimaste, varia la velocità di crociera e usa il turbo su alcuni rettilinei. Con queste strategie ha ottenuto **28 ori con ciascuno dei sei mezzi**. Rispetto alla tabella sono serviti 2 tentativi aggiuntivi con Limone, 6 con Granata, 3 con Maiolica e 6 con Luci d’Artista. I percorsi sono quindi completabili. Il vantaggio di alcuni mezzi e l’utilità dei guadagni oltre l’ultimo acquisto restano problemi aperti.

Sul sito pubblicato da `5a1773a` la home e i 100 file distribuiti coincidono byte per byte con la copia locale. Al primo rilascio due moduli avevano restituito 404 durante il cambio versione. Dopo aver ripubblicato lo stesso contenuto, Chrome ha caricato otto luoghi in Giro libero, completato un Collaudo in 72,2 s con tre soste precise e riletto il fantasma. Su un profilo isolato il browser ha caricato tutte e 28 le tracce sintetiche dopo il riavvio della pagina (circa 304 kB di JSON). Su un altro profilo di prova ha memorizzato 99 risorse e percorso 32,7 m dopo una ricarica senza rete, senza errori registrati. I test usano Chrome desktop con touch emulato.

### Uscita durante l’ultima consegna

Neon ha segnalato un intervallo di 1,15 s fra il pagamento e il salvataggio del risultato. Per riprodurlo, termina un Collaudo valido e apri Pausa → Menu mentre il terzo cliente è ancora sullo schermo. Su Chrome il fantasma da 71,7 s rimaneva disponibile e il tempo del Collaudo tornava a zero. Ora il gioco assegna punti, stelle o Coppa insieme alla paga della terza consegna. A parità di comandi e di tempo, la stessa uscita conserva 71.700 ms nel profilo. Nel turno normale il contatore vittorie valeva uno sia durante l’animazione sia dopo il riepilogo. La scheda Collaudi appare al primo ricambio di livello 3 e il tutorial evita di suggerire il turbo a meno di 95 m da una svolta stretta.

### Ripetizione

Dalla radice del progetto con Node 22 o successivo, esegui `npm test` (53 script) e `node tools/offline.mjs --check`. Per ripetere una carriera usa `node test/stagione.mjs 5 0` con l’indice dello scooter da 0 a 5 e il saldo in centesimi. Per i tempi usa `node test/collaudi.mjs 60 21` con frequenza e velocità di crociera. Per la Coppa usa `node test/coppa.mjs --esteso`. La prova nel browser ha incluso un profilo preparato, l’acquisto, tre consegne, la rilettura della traccia, la disattivazione del fantasma e il ritorno a un turno normale.
