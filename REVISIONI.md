# Pizza Sprint Salerno · verifica della sessione

Le prove e i giudizi della versione 3.2 sono nel [registro della sessione](SESSIONE-3.2.md).

La valutazione supplementare e le correzioni successive sono nel [resoconto della versione 3.1](GUIDA-3.1.md).

31 dicembre 2026, 00:34:53–02:34:53 CET. Base locale `1d75822` (esportazione della v2).

## Protocollo
I voti sono giudizi editoriali. Le misure di guida vengono da prove riproducibili, non da giocatori umani. Per ogni asse, 0 indica fallimento sistematico della funzione. I riferimenti a 5 e 10 servono a interpolare il giudizio. Una prova mancante va indicata e non equivale al voto zero.

| Asse | Peso | 5 | 10 | Controllo |
|---|---:|---|---|---|
| Divertimento | 25 | La consegna funziona, si può restare passivi per tratti lunghi | Azioni interessanti sin dai primi secondi, rischio leggibile, precisione gratificante e ripartenza immediata | Primi 30 s, tratte a gas fisso, sequenze di sorpassi e schivate, tempi morti |
| Design e varietà | 20 | Tre fermate con poche variazioni | Scelte che cambiano guida e ricavo, più soluzioni valide, incontri equi | Stesso itinerario con stili diversi, deviazione deliberata, difficoltà e costi delle richieste |
| Estetica | 15 | Scena coerente, effetti o priorità visive incostanti | Ostacoli distinguibili a velocità piena, silhouette, luce e animazioni convincenti | Fotogrammi in verticale e orizzontale, strada, arrivo e tramonto |
| Comandi e UX | 12 | Si guida ma restano tocchi ambigui e avvisi concorrenti | Due pollici indipendenti, leggibilità anche a 320 px, sterzo libero e inversione intuitiva | Trascinamento fra pedali, cancellazione e perdita focus, incroci |
| Identità locale | 8 | Mappa fedele, pochi riferimenti in corsa | Quartieri riconoscibili senza toponimi, riferimenti reali visibili, viabilità coerente | Confronto rete e scena, visuali costa, centro e collina |
| Prestazioni | 10 | Nessun blocco ma scatti e cali nei tratti densi | P95 sotto 16,7 ms su dispositivi target, memoria stabile, recupero grafico | Stesso viewport e percorso, P95/P99, frame oltre 33 ms, fallback |
| Progressione | 6 | Migliorie acquistabili, breve orizzonte | Cambiamenti percepibili e obiettivi persistenti di abilità ed esplorazione senza grind | Economia su più semi, acquisti, ricarica e record |
| Tutorial | 4 | Regole spiegate ma solo in parte contestuali | Partenza, schivata, svolta e arresto appresi guidando, ripetibili e saltabili | Profilo nuovo, prima consegna, ripetizione da altre modalità |

## R0 · Neon, 00:39 CET

Antigravity ha restituito il modello `gemini-4-neon-high`. Prima lettura statica di sorgenti, dati e test. Nessun playtest attribuito a Neon. La griglia incorpora i suoi riferimenti, con i pesi originali. Nel medesimo ordine della tabella, voti 4,8 / 4,5 / 5,5 / 5,2 / 6,5 / 5,0 / 3,8 / 4,5. Media ponderata **4,98/10**.

| Gravità | Rilievo e riscontro iniziale |
|---|---|
| Critica | Guida passiva, sorpassi lontani, comandi concorrenti. Riprodotti premi a 74 e 113 m su strade diverse. Uno spostamento di 11 px sul gas esclude lo sterzo dell'altro pollice. |
| Critica | Stessi imprevisti e stessi ordini nei quartieri. Il pilota con pulsanti ha centrato 28 bonus tempo su 28 senza turbo. |
| Critica | Suoni elementari e scarso riscontro sonoro della guida. |
| Alta | Sosta disegnata a 2,75 m, valida a 13,7. Attesa fissa di 2,4 s, cliente rigido. Auto superate immuni agli urti. |
| Alta | Parcheggio opaco, attesa accettata anche a tempo scaduto. Neon privilegia il pagamento per le stelle. Nel simulatore a piedi rende più euro in 21 casi su 28, a costo di qualità. |
| Alta | Integrità e obiettivi invisibili, inversione nascosta, percorso didattico invasivo e non adatto alla tastiera. |
| Alta | Stelle senza ricompense, mancia casuale, progressione di circa sei turni. Esplorazione senza mete. |
| Alta | Tramonto piatto, animazioni e ombre carenti, sparizione netta degli edifici lontani. Caricamento simulato e costo degli aggiornamenti della città da misurare. |
| Media | Monumenti passivi, quartieri indistinti in corsa, selezione mappa incoerente. |

Il primo turno WebGL sul Lungomare con il pilota di prova nel browser a 390 × 844 CSS px, partenza seme 827, ha coperto 905 m con 6 urti, 4 sorpassi e 16,12 €. Su 10.816 intervalli di rendering in marcia, 139,3 fps medi, P95 7,4 ms e 26 oltre 33,4 ms. Si tratta di un PC ad alta frequenza, con finestra simulata. I numeri non misurano il comportamento su telefono.

## R1 · Neon, 00:48 CET
Nuovo thread con accesso alla griglia, alla prima critica, alle schermate prima/dopo e ai dati delle prove. Valutazione di avanzamento con contesto, quindi esposta all'influenza dei punteggi precedenti. Voti 5,8 / 5,9 / 6,3 / 6,8 / 6,9 / 5,8 / 4,3 / 6,0. Media **6,02/10**.

- Risolti per il revisore il conflitto fra i pollici, le collisioni disattivate dopo il sorpasso e il raggio di sosta incoerente. Ha verificato fotogrammi e logica a 320 × 568 e 667 × 375, scambio di 1,15 s saltato col gas e stato delle richieste visibile.
- **Critica** la convenienza della camminata in 23 casi su 28. Aggiunto un premio di 1,25 € da 85% di qualità, incluso nella mancia e mostrato nell'anteprima. Stesso trattamento visivo delle due opzioni. Dopo la taratura, la camminata rende di più in 14 campagne su 28, 17 rivincite su 28 e 23 partenze da pizzeria su 39.
- **Alte** la sterzata eccessiva a bassa velocità, le schivate larghe ignorate, la prima strada passiva e la barra ferma al 4%. Corretto l'impulso in funzione della velocità angolare e dell'assistenza. Premiata anche la schivata anticipata sulla traiettoria di collisione. Introdotta una seconda barriera sfalsata, caricamento per fasi e indicazioni touch su schermi stretti.
- **Media** la posizione degli attori. Provata una visuale laterale verso il marciapiede. Rimangono da verificare occlusioni in strade strette e la leggibilità dei pedoni.
- Prova nel browser con eventi PointerEvent sintetici e cattura del puntatore simulata, 390 × 844. Gas, primo tocco a sinistra a 51 m, secondo a destra dopo 97 m, turbo e scorrimento sul freno. Due schivate, un sorpasso, serie da tre, nessun urto e consegna al 100%. Prova distinta dal pilota automatico.

Dalla valutazione successiva ogni giudizio qualitativo parte in un thread nuovo con una copia del gioco, immagini, prove e criteri privi dei voti. Il confronto con le critiche precedenti avviene solo dopo la consegna del giudizio indipendente.

## R2 · Timo, Neon, 00:57 CET

Prima lettura indipendente in un nuovo thread Antigravity con il modello Gemini 4 Neon High. Pacchetto isolato con la build, 6 schermate e un filmato da 24,6 secondi, sorgenti e test. Nessun giudizio precedente. Neon ha eseguito 7 suite Node e simulato l'economia. I voti in ordine di griglia sono 6 / 5,8 / 6,5 / 6,8 / 8 / 5,5 / 4,5 / 6. Media ponderata **6,151**.

| Gravità | Osservazione di Neon | Intervento e prova |
|---|---|---|
| Alta | Pagare conviene in 19 casi su 35. Camminare scala solo secondi. | Posto libero blu raggiungibile guidando e frenando. Due prove con tocchi CDP, una con sosta gratuita e una con pagamento. Rimane il calcolo statico se si manca lo spazio blu. |
| Alta | Strada ripetitiva, auto quasi uguali, percorsi fissi, semafori e pedoni passivi. | Scooter, furgoni, code, precedenze e frecce. La prova in via Giuseppe Scola ha rivelato un invito eccessivo all'inversione. Il GPS ora privilegia un breve rientro in avanti se possibile. |
| Alta | Officina esauribile dopo circa sei turni. | Sei scooter con compromessi e sblocchi a stelle o cartoline. Controllati acquisto, spesa e persistenza. Da rivalutare la durata. |
| Medio-alta | Compenetrazione di passante e cartone alla consegna. | Esclusi i passanti vicini, ritoccate posa e ripresa. Nuovo video sottoposto a esame. |
| Media | Freno ambiguo, turbo lontano, aiuto invasivo, premi poco leggibili. | Nuovo simbolo, scorrimento verso l'alto sul gas, aiuto che si ritira all'azione, contrasti e particelle. |
| Media | Mancano misure browser, orizzontale, 320 px e prove lontano dal lungomare. | Eseguiti tre turni nel browser su PC con pilota automatico. Restano da verificare telefoni fisici. |

Prova WebGL Chrome con DPR simulato 1,25. Intervalli tra render in marcia, esclusi incontri e consegne. Sono incluse le catture di schermate. Il pilota segue una traiettoria di riferimento, ignora i pericoli e può quindi totalizzare molti urti. Le misure si riferiscono alla build in lavorazione durante R2.

| Scenario | CSS px | Consegne | Urti | Campioni | P95 / P99 ms | Oltre 33,4 ms |
|---|---|---|---|---|---|---|
| Centro storico | 390 × 844 | 3 | 4 | 10.023 | 7,4 / 8,0 | 8 |
| Pastena, tramonto e deviazione | 844 × 390 | 3 | 9 | 15.936 | 7,4 / 8,1 | 11 |
| Casa Manzo, guida GPS disattivata | 320 × 568 | 3 | 8 | 18.044 | 7,3 / 7,8 | 12 |

## R3 · Basilico, Neon, 01:18 CET

Giudizio indipendente su 21 immagini, filmato di 21,6 secondi con gesture multi-touch simulate da Chrome, misure dei tre turni, sorgenti e test. Nessun accesso richiesto a confronti o giudizi storici. Neon ha assegnato **5,775** di media ponderata (5,5 / 5 / 6 / 6 / 7,5 / 6,5 / 4,5 / 6,5). La discesa rispetto a Timo è un giudizio nuovo su materiale in parte differente. Non misura direttamente una regressione.

Dopo la consegna dei voti, una verifica tecnica separata di Neon ha confrontato Timo e Basilico. Ha confermato il superamento delle compenetrazioni di passante e cartone, la varietà del traffico e la fisica distinta dei mezzi, ma ha trovato problemi residui sui gesti e sul denaro. Gli interventi seguenti sono da riesaminare.

| Gravità | Critica e riscontro | Risposta |
|---|---|---|
| Alta | 4 secondi di rettilineo poco attivo. I sorpassi più rischiosi pagano solo 5 centesimi extra. | Furgoncino del mercato con portellone mobile, precedenze facoltative e premio al semaforo. In prova scia e catene. |
| Alta | Tre tappe ripetute. | Rivincite per quartiere, Sprint di oggi e registrazione del proprio miglior tempo locale con 3 pizze calde. Su 70 rivincite e 38 sfide nella prova estesa del generatore, tutti i turni sono stati completati dal pilota. |
| Alta | Pagare domina ancora in 15 incontri su 21. Stallo assente in 7 su 21. | La consegna al piano conserva almeno il 90% della mancia indicata all'arrivo. Su 54.405 scelte fattibili provate dal test, il cammino frutta da 0,50 a 2 € in più. Il parcheggio libero resta preferibile e richiede spazio reale. |
| Alta | Comando di ripresa tagliato a 320 × 568, HUD affollato. | Pannello GPS adattato allo spazio disponibile, 9 viewport controllate con e senza tappa. A 320 px il bordo del pulsante termina 17 px sopra quello del pannello. Posticipati gli avvisi di raccolta in velocità. |
| Medio-alta | Valuta senza sbocchi finiti i ricambi, mezzi troppo simili. | Sprint ricorrente, varianti di carrozzeria in sviluppo. Resta il problema della valuta a officina completa. |
| Media | Il cartone fluttua, artefatti su pendenze, Duomo, arredi. | Ripresa dalle mani del fattorino, arredi distanziati, basamenti e carreggiata corretta. Test su 81.505 campioni di pendenza trasversale, media assoluta dal 10,40% all'1,71%. |
| Media | Scatti e costo del caricamento. | Misurati anche 3 clienti su renderer software forzato a 320 × 568, 4.034 campioni, 56,3 fps, P95 24,1 ms, P99 28,6 ms, 11 intervalli sopra 33,4 ms. Rimane il collaudo su dispositivo fisico. |
| Media | Dopo uno swipe fallito o un cambio di pedale non si riattiva il turbo. | Riarmo al ritorno sul pedale, aggiornamento della posizione di partenza e test per carica insufficiente, sterzo e frenata. |
| Medio-bassa | Tutorial GPS in velocità, rallentamenti, P blu non spiegata. | Istruzione GPS da fermi, rallentamenti ridotti e rimossi all'input, prova di sosta esplicita. |

## R4 · Origano, Neon, 01:37 CET

Esame indipendente di 30 viste, una registrazione senza audio, misure, test e sonde sul codice. Media ponderata **5,925** (5,5 / 6 / 6 / 6,5 / 7 / 6 / 4,5 / 6). Voti nell'ordine degli assi della griglia.

| Gravità | Problema segnalato | Intervento e verifica successiva |
|---|---|---|
| Critica | In apertura 4 s a gas fisso. Tre stelle anche dopo tre urti. | Primo sorpasso e scelta delle traiettorie spostati in avanti. Massimo un urto, almeno una richiesta riuscita e media 91% per la terza stella. R5 apprezza la partenza, restano troppo permissivi i turni successivi. |
| Alta | P blu assente in 5 incontri su 21. Andare a piedi penalizza quasi sempre la pizza calda. | Controllate le impronte degli edifici e gli ingressi adiacenti. Una soluzione geometrica in 38.369 ingressi esaminati, 130 soste riuscite su 130 prove dinamiche. R5 contesta il costo in qualità ancora poco chiaro. |
| Alta | 149 € chiudono il ciclo di acquisti, mezzi simili. | Sei scocche e sei specialità guadagnate guidando. R5 conferma che la progressione finisce presto e chiede differenze dinamiche più nette. |
| Alta | Avvisi sovrapposti allo scooter, comandi troppo lunghi. | Lezione e avviso alternativi, nomi delle strade abbreviati solo se lunghi. R5 trova una collisione con la serie e un avviso dietro lo sterzo. |
| Medio-alta | Consegne rigide, quattro clienti ripetuti. | Sedici persone, passaggio saltabile anche all'ultima porta. R5 vede ancora pose ed espressioni innaturali. |
| Alta | Lavoro sincrono di caricamento dei settori entro 8 m. | Lavoro frazionato anche quando si attraversa il confine del settore. I tempi per fetta sono obiettivi e possono essere superati da un'operazione indivisibile. Mancano telefoni fisici. |
| Media | Architettura e contorno urbano spogli. | Duomo, portici, gradinate del Crescent, stadio e castello rivisti. Le foto di R5 anticipano parte degli interventi. |

## R5 · Zafferano, Neon, 01:54 CET

Revisione alla cieca di 29 immagini, video con l'audio del gioco, misure, codice e prove Node. **6,633** (6,5 / 6,8 / 6,4 / 6,5 / 8 / 6,6 / 5,6 / 6,8). La registrazione con gesti touch simulati mostra una consegna gratis da 8,42 €, due sorpassi e nessun urto. Il recensore ritiene efficace la partenza ma teme un calo di tensione dopo cinque minuti.

| Gravità | Problema | Intervento da verificare |
|---|---|---|
| Alta | 35 turni su 35 conclusi dal pilota che segue la strada senza evitare gli ostacoli. | Timer per percorso e difficoltà, raffreddamento in due fasi e perdita di secondi negli impatti pesanti. Mantenuta la tolleranza della prima lezione. |
| Alta | Moltiplicatore coperto a 390 px, avviso di lavori dietro lo sterzo a 844 × 390. | Un unico spazio per gli avvisi, posizione dedicata alla serie. La scheda Comandi ora si apre per argomento. |
| Alta | Meccaniche dei mezzi poco distinte e officina esaurita in 15–17 turni. | Nuove tarature, due categorie di Sprint con record e fantasmi separati. Di serie usa Pomodoro senza ricambi, Open usa il mezzo del giocatore con ricambi e specialità. |
| Media | Confronto fra guadagno, attesa e danno alla qualità poco chiaro. | Ridotti i tempi a piedi, indicazione Calda/Tiepida ed effetto sul massimo di stelle quando cambia. |
| Media | Pose identiche, occhi e guanti poco naturali, impianti e colline spogli. | Gesti distinti che convergono alla presa del cartone, sguardo e reazione alla qualità. Lavoro sui dintorni dei monumenti. |
| Media | Carico iniziale e picchi desktop. | Verifica di durata sulla build intermedia. Le dimensioni decompresse e i tempi di simulazione sul PC non descrivono le prestazioni di un telefono. |
| Medio-bassa | Dopo lo scambio delle consegne il GPS mostrava la via corrente vicino alla distanza della destinazione. | La riga riporta la via del bersaglio. Zoom a due dita e prova di trascinamento senza tappe spurie. |

In seguito ai voti, una verifica tecnica separata è stata incaricata di confrontare le segnalazioni con il codice in lavorazione. Non partecipa alla media.

### Riscontro tecnico dopo R5

Un incarico distinto a Neon, privo di voti, ha controllato una copia del codice delle 01:59. Ha tenuto separati i fotogrammi della sessione iniziata alle 01:50. L'ispezione del CSS conferma lo spostamento degli avvisi a 320 e 844 px e individua un margine insufficiente a 375 px. L'anteprima del parcheggio chiarisce le alternative. Aggiunto anche il costo in secondi sul cronometro dello Sprint.

| Severità | Rilievo riprodotto | Risposta |
|---|---|---|
| Alta | Scadenza 140 m prima del cliente passando dall'Embarcadero. | Riserva di orientamento al primo cliente del Centro storico, 68 s sul percorso di prova. Il test iniziale passa senza modifiche. Sui 18 semi aggiuntivi, 18 arrivi. |
| Alta | Dopo un fotogramma da almeno 50 ms il fantasma poteva risultare salvato ma illeggibile. | Campione a t=0 anche dopo il passaggio al prossimo cliente. Controllo di salvataggio e rilettura con 100 ms iniziali mancanti in ciascuna tratta. |
| Alta | Cambiare scooter in pausa recuperava retroattivamente il calore della pizza. | L'officina resta disponibile prima di partire in consegna o tra due clienti da fermo. Nessun cambio durante lo Sprint. |
| Media | Il test di carriera si arrestava a 328,80 € di acquisti su 348,30 €. | Tarati raffreddamento e stelle, provata anche una carriera che visita le pizzerie. Con album completo, 18 vittorie su 19 e 348,30 € spesi. Partendo senza cartoline, 9 trovate, 12 ricambi e 5 kit nello stesso scenario. |
| Media | Record giornalieri e statistiche della pizzeria si sovrapponevano. | Sprint separato dai record economici e dalle stelle della pizzeria. Solo la classe Open concede progressi nelle specialità. |
| Residuo | Il pilota centrale completa regolarmente a 63 km/h. | Su 35 partenze per profilo, 4 turni da tre stelle contro 11 della guida preventiva, 15,68 € contro 20,96 €. Tra 21 itinerari a 43,2 km/h, rispettivamente 18 e 21 successi. Il pilota centrale sterza e frena per affrontare le curve. Non è una prova a gas bloccato. |

In condizioni simulate a 30 Hz, senza turbo, il Pomodoro di serie ottiene 11 record su 38 date distinguendo le buche anche nei vicoli. In Open, con ricambi al massimo e pilota preventivo standard, Pomodoro Termico ne registra 31 e Granata Assetto 32. I risultati dipendono dalla strategia del pilota. Non sono tassi di riuscita di persone reali.

## Prova continua in Chrome

Un'unica sessione desktop in Chrome headless, con pilotaggio automatico, cambi di orientamento, acquisti e salvataggio mantenuto tra un turno e l'altro. Eseguita sulla build intermedia caricata alle 01:50 CET, prima della nuova taratura dei tempi. Durata in gioco e nei menu circa 21 minuti. Completati 16 turni, 48 consegne, 17,37 km, 25 urti e nessun errore JavaScript osservato.

Su 165.086 intervalli tra render in marcia, esclusi gli incontri e gli scambi del cartone, 220 hanno superato 33,4 ms (0,13%). Le catture sono incluse nel costo. DPR simulato 1,25. Su 15 turni su 16 il P95 va da 7,2 a 7,5 ms e il P99 da 7,4 a 8,3 ms. **Anomalia a Fratte** nel sesto turno, 844 × 390, seme 832, 5.957 campioni, P95 7,4 ms ma P99 175 ms e 109 intervalli oltre 33,4 ms. La causa non è stata isolata. La seconda visita, con percorso e viewport differenti, mostra P99 7,5 ms. Le geometrie WebGL passano da 230 a 463, con un massimo di 470. Le texture rimangono tra 23 e 41. Servono prove di durata su telefoni reali.

La verifica di impaginazione ha controllato le intersezioni dei rettangoli di comandi, cronometro, radar, istruzioni e serie con due stati forzati su 11 dimensioni da 320 × 568 a 1280 × 720, incluse 568 × 320 e 844 × 390. Nessuna intersezione fra gli elementi controllati. Lo zoom con due dita simulato via Chrome ha cambiato la scala da 1,04 a 2,14 senza impostare una tappa.

Ripetizione a Fratte con seme 832, 844 × 390, Golfo e potenziamenti [2,1,1,1] in una nuova sessione. Su 7.631 intervalli P95 7,2 ms, P99 7,5 ms, 7 oltre 33,4 ms. Tre consegne, 3 urti, 17,27 €. Il picco della prova lunga non si è riprodotto e resta da spiegare.

## R6 · Chinotto, valutazione indipendente

Neon tramite Antigravity, 6,5 / 7,2 / 6,5 / 7,4 / 8,3 / 6,0 / 6,2 / 7,6. Media ponderata **6,87/10**.

| Gravità | Critica | Intervento e verifica |
|---|---|---|
| Alta | Primo rettilineo poco attivo | Aggiunta moneta laterale a 239 m prima del portellone e della P. Tocchi simulati in Chrome, 2 sorpassi, 0 urti, 17,48 s e 8,42 €. La ripetitività rimane. |
| Alta | Sprint, Maxi e meteo difficili da trovare | Accesso a Sprint dalla home, Maxi in Turni. Avanzando di quartiere vengono proposti tramonto e pioggia. Verificati i passaggi nel menu forzando il fine turno e la possibilità di cambiare manualmente le condizioni. |
| Medio-alta | Consegna rigida e salto duplicato | Rivisti occhi, suole e pulsante di salto. Restano da migliorare le braccia e l'inquadratura. |
| Medio-alta | Salto del prezzo al secondo livello | Moltiplicatori da 1/5/11 a 1/3,5/8. Ricambi 186,25 € e kit 95 €. Nel test con album completo acquisti terminati in 16 turni, 15 vinti e 17,32 € rimasti. Con album inizialmente vuoto 9 scoperte, 14 vittorie su 15 e 258,75 € spesi. |
| Media | Densità dei comandi | Correzioni a 320 e 375 px. Controllati anche i singoli pulsanti con test delle aree cliccabili in 22 combinazioni. Il margine minimo tra elementi della home con 1.374 € è 25,89 px CSS su otto larghezze. |
| Media | Peso e fluidità mobile | Verifiche offline locali ripetute con cache HTTP disattivata e rete assente. 57 risorse salvate, guida oltre 33 m. Nessun dispositivo fisico disponibile. |
| Medio-bassa | Colline spoglie, un solo brano musicale | Aperto. |

Il confronto degli scooter sulla versione ritarata copre 84 turni vinti su 84, con e senza potenziamenti, e 36 prime consegne a tre frequenze. Due prove Sprint Open in Chrome con Granata hanno registrato 10 e 9 urti e solo 2 pizze calde su 3. La verifica che attendeva un record non è passata. Il gioco ha correttamente escluso entrambi i tempi.

## R7 · Mandarino, valutazione indipendente

Neon tramite Antigravity, 6,0 / 6,5 / 6,0 / 6,2 / 7,8 / 5,5 / 5,8 / 6,0. Media ponderata **6,21/10**. Pacchetto isolato con sorgenti, prove, 42 immagini e filmato con audio. La variazione rispetto a R6 mostra l'incertezza del giudizio editoriale. Nessun voto precedente era presente nel materiale per il revisore.

| Gravità | Critica | Intervento o problema aperto |
|---|---|---|
| Alta | Nessuna curva nei primi 340 m sul Lungomare, 422 m a Torrione e 550 m a Pastena. Margini temporali generosi. | Aperto. Testare con principianti una partenza che porti al primo bivio entro 120 m e misurare gli abbandoni. I tratti rettilinei non richiedono di seguire il GPS. |
| Alta | Troppi avvisi. A 74 km/h un fotogramma mostra il comando di frenata a 19 m. | Aggiunto un preavviso sonoro e visivo in base a velocità e decelerazione. Durante le indicazioni didattiche e le frenate si nascondono serie e richiesta, salvo la scelta della doppia consegna. L'avviso di frenata si spegne alla pressione del pedale. |
| Alta | Braccia rigide, strade storiche troppo larghe, periferie spoglie, suoni ripetitivi. | Aperti. Priorità al passaggio continuo del cartone e ai profili di strada dei vicoli. |
| Medio-alta | Confine tra impulso laterale e svolta. | Aperto. Confrontare con giocatori nuovi lo sterzo assistito e il trascinamento. |
| Alta | Mancano prove mobili e misure del renderer software nel pacchetto. | Ripetuto un turno online senza WebGL. I tempi di un telefono restano da misurare. |
| Media | Officina esauribile dopo circa 15 turni. | Confermato dall'esperimento R6 con cartoline già raccolte. Restano da testare obiettivi legati alla guida avanzata. |
| Media | Istruzioni lunghe in movimento. | Ridotte le frasi per slalom, turbo, P, sterzo e frenata. |

Verifica su Chrome locale della modifica con tocchi simulati e attese di reazione, su profilo nuovo. Il segnale per lasciare il gas appare a 43,04 m e 75,6 km/h. Dopo 1,24 s appare quello di frenata, a 18,99 m e 59,6 km/h. Consegna a 17,56 s, 2 sorpassi, 0 urti, P gratuita, qualità 100%, 8,42 €. Acquisto del motore da 4,50 € verificato nel salvataggio. Ripetuti anche i 22 controlli di impaginazione e il gesto di zoom.

## R8 · Corallo, critica conclusiva indipendente

Una nuova sessione Antigravity con Gemini Neon High ha esaminato la build `548b442`, la griglia, il video di 21 secondi con audio e le immagini della frenata. Dei materiali complementari, le 19 immagini ambientali e le misure di guida più lunghe sono state identificate come provenienti dalla stessa simulazione con avvisi precedenti. Il revisore ha dichiarato di non aver guidato su un telefono.

| Asse | Peso | Inizio | Finale |
|---|---:|---:|---:|
| Divertimento | 25% | 4,8 | 5,5 |
| Design e varietà | 20% | 4,5 | 6,5 |
| Estetica | 15% | 5,5 | 6,5 |
| Comandi e UX | 12% | 5,2 | 6,0 |
| Identità locale | 8% | 6,5 | 8,0 |
| Prestazioni | 10% | 5,0 | 6,5 |
| Progressione | 6% | 3,8 | 6,0 |
| Tutorial | 4% | 4,5 | 6,0 |
| **Media ponderata** | **100%** | **4,98** | **6,26** |

Il giudizio conclusivo rileva curiosità iniziale e motivi per esplorare i primi quartieri. A venti minuti vede un rischio di abbandono. È una previsione del revisore. Non sono disponibili misure di ritenzione di giocatori reali.

| Gravità | Riscontro e priorità successive |
|---|---|
| Alta | Guida assistita ancora lineare. Provare una curva più precoce, risposte agli urti più fisiche e una consegna continua senza fermare la camera. |
| Alta | La scelta fra euro e secondi dal parcheggiatore si riduce spesso a un calcolo. Confrontare alternative in movimento, anticipare le doppie e variare il traffico nei mercati. |
| Alta | Troppi elementi simultanei e tasto di fine turno ambiguo. Corretto dopo il voto il solo testo di avanzamento con “Avanti”, icona delle condizioni e nome accessibile del quartiere. La densità in orizzontale rimane da ridurre. |
| Medio-alta | Motore sintetico e singolo brano, pali dietro il cliente e periferie spoglie. Controllare le occlusioni in fase di consegna e ampliare il paesaggio sonoro. |
| Medio-alta | Memoria e tempi da misurare su Android di fascia media e iPhone, anche dopo il riscaldamento. |
| Media | Troppe istruzioni nei primi 18 secondi, poche per le meccaniche successive. Distribuire gli aiuti alla prima occasione utile. Verificare obiettivi di maestria a officina completa. |

La correzione testuale finale e lo script di verifica del sito in `a9b7225` sono successivi al voto. Nessuna modifica alla simulazione tra le due versioni.

## Pubblicazione e prove su GitHub Pages

[Gioco](https://pianothshaveck.github.io/pizza-sprint-salerno/) · Sorgenti e test su `main`, copia esatta di `dist/` su `gh-pages` (commit `6bc1a37`). GitHub segnala la pubblicazione completata. Verificati la home e tutti i 58 file pubblici, inclusi licenze e service worker, con due strumenti indipendenti. Corrispondenza byte per byte, 6.696.434 byte dopo la decompressione. Scaricandoli **tutti** con curl, trasferiti 2.724.703 byte di contenuto. Non è una misura del traffico della sola prima schermata. L'avvio pubblico è stato provato anche con eventi touch su Gioca e gas.

Turni online in Chrome headless su PC con pilota automatico, DPR 1,25, semi 827–829. Campioni degli intervalli tra render in marcia, esclusi incontri e consegne. I turni WebGL hanno mantenuto lo stesso salvataggio, con passaggio a Limone per Torrione. La prova software aveva un profilo di gioco nuovo. Nessun errore JavaScript osservato nei quattro turni. Durante parte della prova erano attivi altri controlli di rilascio, perciò i valori non sono un benchmark isolato.

| Prova | Schermo CSS | Consegne | Urti | Ricavo | Campioni | P95 / P99 ms | Oltre 33,4 ms |
|---|---|---:|---:|---:|---:|---:|---:|
| Lungomare, WebGL | 390 × 844 | 3 | 1 | 20,67 € | 9.778 | 7,3 / 7,6 | 6 |
| Centro storico, WebGL | 320 × 568 | 3 | 4 | 16,91 € | 10.000 | 7,3 / 7,6 | 6 |
| Torrione al tramonto, WebGL | 844 × 390 | 3 | 2 | 18,99 € | 10.407 | 7,3 / 7,6 | 6 |
| Lungomare, software | 320 × 568 | 3 | 1 | 19,87 € | 3.804 | 23,7 / 26,9 | 7 |

Prova software su `6fcf740`, WebGL su `548b442`. Su `a9b7225` sono passati tutti i 23 script di test del progetto. Sul sito sono stati simulati anche due fine turno per verificare il pulsante “Avanti”, le etichette accessibili “Centro storico, tramonto” e “Torrione, pioggia”, la partenza alle condizioni previste e il ritorno al menu.

**Offline da verificare su Pages.** Due tentativi sul sito hanno restituito “Riprova”. Il service worker risultava registrato, ma non compariva la cache del gioco. Nel profilo si vedeva soltanto una cache di AdGuard. Il nesso causale non è dimostrato. Con gli stessi file su localhost la revisione `b6a23f9cea303a81` ha salvato 57 risorse. Disattivando rete e cache HTTP, il riavvio è riuscito con 52 richieste servite dal worker e 33,46 m percorsi. Nessun errore JavaScript, due richieste esterne del filtro di rete fallite. Prossimo controllo su un altro dispositivo e un'altra rete. La prova pubblica online non richiede l'installazione offline.
