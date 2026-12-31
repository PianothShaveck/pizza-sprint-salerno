# Pizza Sprint Salerno · verifica della sessione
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
