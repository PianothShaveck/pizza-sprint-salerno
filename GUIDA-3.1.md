# Pizza Sprint Salerno 3.1 · guida, prove e revisioni

Sessione aggiuntiva del 31 dicembre 2026, dalle 02:51:08 alle 03:51:08 CET. Base pubblicata `28ae818`. [Protocollo, fonti e prima sessione](REVISIONI.md).

## Cosa cambia alla guida

- In curva puoi dosare lo sterzo col pollice. Frenare mentre imposti una svolta aumenta la rotazione dello scooter. Il bordo turchese sul freno indica che stai caricando la staccata. Se la curva riesce, sul gas compare una freccia per lo slancio in uscita. Anche un sorpasso in scia dà una breve accelerazione. Il GPS non interviene sulla traiettoria.
- Gli spicchi invitano a cambiare corsia lungo una strada percorsa anche liberamente. Puoi ignorarli. Tre di fila caricano il turbo e valgono 1 € durante il turno. La prima prova sul Lungomare si chiude con tre tocchi di sterzo mentre tieni il gas. Anche il primo e il secondo spicchio danno ciascuno il 12% di carica.
- Il segno di frenata considera velocità, fondo, pendenza e freni. La previsione assume una traiettoria rettilinea e una pendenza costante. Le svolte, le variazioni di pendenza e gli urti cambiano il risultato.
- Alla partenza la Doppia permette di confrontare le due distanze e i premi. Fermarsi davanti all'altro cliente lo serve per primo. Sfiorare l'indirizzo in curva non cambia l'ordine. Un urto grave toglie secondi anche al premio della Doppia. Il cronometro dello Sprint giornaliero misura la durata effettiva di gara, separatamente dalla scadenza della pizza.
- La barra sopra il conteggio delle pizze indica la stabilità del carico Maxi. Se si accorcia, raddrizza lo scooter. Un urto lieve fa oscillare la pila e puoi ancora salvarla. Il noleggio si paga alla prima partenza, incluso il turbo. Durante lo scambio del cartone un tocco sul gas salta l’animazione e lascia il cronometro fermo. Tenendo il gas premuto per 240 ms riparti direttamente.
- L'inquadratura segue le mani all'ingresso in curva. Nei vicoli la distanza effettiva dai muri regola l'ampiezza del campo visivo. In orizzontale il navigatore lascia libero il punto di fuga. Suono del motore, vento e gomme rispondono a gas, frenata e scia.

## Misure

Test automatici con Node 22 e Chrome desktop su Windows. Gli input di prova usano lo stesso acceleratore, freno e sterzo del gioco. Le prove con viewport e tocchi simulati non misurano il comportamento termico o tattile di un telefono fisico.

| Prova | Risultato osservato |
|---|---|
| Lungomare, 320 × 568, tocchi simulati, primo ritiro | 333,96 m, 17,60 s, 2 sorpassi, 3 spicchi, zero urti, P gratuita, 100% e 9,92 €. Dopo l'acquisto del motore restano 5,42 €. |
| Centro storico, 390 × 844, DPR 1,75, CPU di Chrome rallentata 4× durante la corsa | 939 m, 8 strade, 3 consegne, scelta al piano, 1 urto, 3 stelle. Tra 9.791 intervalli di guida, p95 8,1 ms, p99 9,7 ms, tre oltre 33,4 ms. Tempo CPU di rendering p95 3,2 ms. Heap JS approssimativo 102–103 MB. Menu e scambio esclusi. |
| 35 turni per stile, 105 tratte, stesso percorso e seme per coppia | Guida centrale 16,18 € e 3,66 urti medi, 5 turni da tre stelle. Guida preventiva 21,67 € e 2,20 urti, 10 turni da tre stelle. Tutti e 70 i turni completati. |
| Rendering software, 844 × 390, WebGL disabilitato, Lungomare | Simulazione finale prima dell’ultimo ritocco alla pausa, 905 m su 6 strade, 3 consegne, parcheggiatore pagato, 4 urti e 13,62 €. Su 3.168 intervalli, p95 29,4 ms, p99 33,4 ms e 31 oltre 33,4 ms. Media di 45,4 fps, nessun errore JavaScript. |
| Rientri su sensi unici, seme 827 | 110 arrivi in tempo su 166 deviazioni percorse contro 74 senza la riserva. Sulle 59 svolte mancate verso la strada più dritta, 45 invece di 27. I giri lunghi rimangono rischiosi. |
| Guida e interfaccia | 108 frenate da 10, 21 o 28 m/s, errore massimo 0,52 m a pendenza costante. 11 frequenze per lo slalom. 12 formati verificati per la disposizione iniziale dei pulsanti. 656 fotogrammi dello scambio, 16 clienti. |
| Robustezza | Perdita e ripristino forzati di WebGL con pausa conservata. Nessun input bloccato dopo perdita di focus. Simulati 90 aggiornamenti alternati da tre schede. Le scritture letteralmente simultanee restano un limite di localStorage. |

Il PC di prova ha uno schermo da 144 Hz. I valori p95 e p99 indicano i tempi entro i quali ricadono rispettivamente il 95% e il 99% degli intervalli. La prima misura in centro è su una versione intermedia della 3.1. La prova finale è riportata nella sezione sulla pubblicazione. Il confronto dei 70 turni usa la simulazione pubblicata. Sono due serie di 35 turni con piloti automatici esperti che sanno anche frenare e affrontare gli incroci. I tempi fra fotogrammi vengono da requestAnimationFrame. I risultati con il pilota di prova non stimano la soddisfazione né il tasso di successo delle persone.

## Valutazioni esterne

Ogni giudizio viene da una conversazione Antigravity nuova, con copia separata del gioco, criteri senza voti, materiale di prova e nessun registro precedente. Pesi e riferimenti sono nel [protocollo](REVISIONI.md). Le medie qui sotto sono ricalcolate sui singoli voti. I revisori non hanno ricevuto tutti le stesse evidenze e non hanno effettuato un playtest umano.

| Revisore e copia | Divertimento | Design | Estetica | Touch | Salerno | Prestazioni | Progressione | Tutorial | Media |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Neon · Cedrata, base | 5,8 | 6,2 | 6,8 | 5,5 | 7,8 | 6 | 6,5 | 6 | 6,22 |
| Sonnet · Cedrata | 6 | 6,5 | 6,5 | 6,5 | 8 | 7 | 5,5 | 7 | 6,51 |
| Neon · Menta | 6 | 7 | 6,5 | 5 | 8 | 6,5 | 6,5 | 6 | 6,40 |
| Sonnet · Menta | 7 | 7 | 8 | 6 | 8 | 5 | 6 | 6 | 6,81 |
| Neon · Cannella | 6,5 | 7,2 | 6,8 | 6 | 8,3 | 5,5 | 6,8 | 6,5 | 6,69 |
| Sonnet · Cannella | 6 | 6,5 | 7,5 | 6 | 7,5 | 5 | 6 | 5 | 6,31 |
| Neon · Albicocca | 6,5 | 6 | 7 | 6 | 8 | 6 | 6,5 | 7 | 6,51 |
| Neon · Bergamotto | 6,8 | 7 | 7,2 | 6,5 | 8,5 | 6 | 6,3 | 6,5 | 6,88 |
| Sonnet · Bergamotto | 7 | 7 | 8 | 6,5 | 7,5 | 6,5 | 6,5 | 6 | 7,01 |
| Neon · Limone | 7 | 7,5 | 6,5 | 6 | 8 | 6,5 | 7,5 | 7 | 6,97 |

Antigravity ha restituito Gemini 4 Neon High e Claude Sonnet 5.5 Medium. In particolare, per Bergamotto Sonnet ha esaminato due schermate su 41 e parti dei log. Non ha visto il filmato né eseguito codice. I suoi voti su tutorial e tenuta nel tempo sono molto incerti. Neon ha riferito di avere esaminato anche filmato e sorgenti. Le stime a venti minuti restano ipotesi.

## Registro sintetico

| Copia e gravità | Critica | Intervento e verifica successiva |
|---|---|---|
| Cedrata · alta, Neon | Il freno perde efficacia dopo un urto, fermarsi al rosso costa tempo e la Doppia cambia cliente senza una scelta chiara. | Freno attivo anche nello stordimento, attesa riconosciuta soltanto al semaforo, confronto dei due itinerari e cambio alla sosta. A Torrione verificati 5,81 s di attesa protetta e 35 centesimi di premio. |
| Cedrata · alta, Sonnet | Una svolta errata su un senso unico può costare l’intera consegna. Gesti del turbo involontari e ordini ripetibili per accumulare soldi. | Riserva limitata per il rientro, verificata con le deviazioni della tabella. Separati i gesti. Resta possibile conservare il guadagno di un cliente servito e ricominciare il turno. |
| Menta · alta, Neon e Sonnet | Sterzo perso sul bordo dei tasti, frenate involontarie, partenze dopo un tocco, visuale coperta e contatti con i muri. | Sterzo progressivo, pedali distinti, correzione di camera e collisioni. Cannella ha individuato altri tre casi limite, incluso un secondo dito che poteva frenare nella modalità a una mano. Corretti e provati a 320, 390 e 844 px. |
| Cannella · alta, Neon | Un urto non toglie tempo al premio condiviso. Scia difficile da sfruttare, guida troppo passiva, record Sprint influenzato dai bonus. | Uniformate le penalità, separato il tempo di gara, introdotte spinta e traiettorie facoltative. Le scie del pilota preventivo passano da 15 a 28 su 105 tratte. Ridotti di 1–2 s i tempi su tratti brevi. Un taglio uniforme del 15% faceva perdere anche arrivi a velocità moderata. |
| Cannella · alta, Sonnet | Possibile perdita del contesto WebGL e salvataggi divergenti fra schede. | Ripristino grafico forzato con ripresa della guida in Chrome, fusione dei progressi e verifica di saldo e prezzo al momento dell’acquisto. Resta il caso di due scritture nello stesso istante. |
| Albicocca · alta, Neon | Salire al piano conviene quasi sempre. La Maxi non compensa la velocità dei mezzi avanzati. Il tocco di ripartenza è ambiguo. | L’attesa può far perdere il premio caldo e quello di puntualità. Pagare conviene in 8.217 casi su 65.421, prima erano 2.124. Altri 11.124 casi non consentono di arrivare in tempo a piedi. Protezione della pila legata a mezzo e ricambi. Dopo 105 ms di pressione allo scambio il tempo era fermo, dopo 515 ms lo scooter era a 3,56 m/s. |
| Bergamotto · alta, Neon | Resta una prevalenza dell’opzione a piedi. Staccata e stabilità del carico sono poco leggibili. In pausa, su schermi piccoli, Riprendi finisce sotto la piega. | Barra di stabilità sopra il conteggio pizze, bordo turchese sui pedali e suggerimento in curva. Pedali e frecce larghi almeno 48 px a 320 px. Verificato il pulsante Riprendi in quattro formati e controllati gli ingombri in 22 combinazioni. Il vantaggio economico di salire resta nell’87,4% dei confronti possibili. |
| Bergamotto · alta, entrambi | Mancano prove finali omogenee, telefono fisico, sessioni umane e verifica delle prestazioni senza WebGL. | Nuove corse registrate, controllo del sito e avvio offline. Restano da misurare il comportamento termico, la precisione con pollici reali e la voglia di continuare dopo più turni. |
| Limone · alta, Neon | Le righe di testo scorrono sotto Riprendi e si intravedono sotto il fondo del pannello. Tasti vicini ai crediti, suggerimenti Maxi poco evidenti e ampio margine per i piloti esperti. | Fondo della pausa reso opaco fino al bordo. Verificato con il foglio di stile corretto caricato in Chrome su quattro formati. Ultima correzione CSS non rivista da Neon. Restano da provare i tocchi vicino ai crediti e il carico Maxi con giocatori reali. |

## Riscontro sulla versione pubblicata

[Gioca su GitHub Pages](https://pianothshaveck.github.io/pizza-sprint-salerno/). Codice del gioco `02928f7`, pubblicazione `f01ab0a`. Le prove complete di guida si riferiscono a `dbbdaf3`. Dopo queste prove sono cambiati soltanto lo stile della pausa e il relativo indice offline.

- Da GitHub Pages con profilo nuovo e touch simulato a 320 × 568, 334,03 m sul Lungomare in 17,60 s. Due sorpassi, tre spicchi, nessun incidente, 9,92 € alla prima sosta.
- Installazione facoltativa da Pages con 59 risorse. Bloccate la rete e la cache HTTP di Chrome, riaperto il gioco tramite service worker e concluso il turno in Centro storico. Tre consegne, 939,38 m, 8 strade, due urti, 18,61 €, nessun errore JavaScript. A 390 × 844 con CPU rallentata 4× e WebGL, p95 8,1 ms, p99 9,4 ms su 9.824 intervalli e quattro oltre 33,4 ms. Rimossa la copia dal profilo di prova.
- Ultima verifica del 31 dicembre alle 03:50 CET su `02928f7`. Superati tutti i 30 script di test. GitHub Pages ha servito la home e tutti i 60 file di gioco identici alla cartella `dist` (6.743.078 byte prima della compressione), con tipo MIME corretto per i moduli JavaScript.
- Per ripetere i controlli si vedano [i comandi del progetto](README.md#verifica-e-pubblicazione). Per il turno offline, installare dalle Opzioni, disattivare la rete, ricaricare il gioco e selezionare Centro storico dalla mappa. La simulazione automatica usava il seme 827. Traffico e incontri possono cambiare.

## Cosa verificare nella prossima partita

1. **Due pollici su telefoni reali.** Ripetere la prima corsa a freddo, in verticale e in orizzontale, su Android di fascia bassa e Safari iOS. Contare pressioni sbagliate, frenate tardive e occasioni in cui la mano copre un pericolo. Riprovare dopo 20 minuti tenendo traccia di fluidità, consumi e temperatura.
2. **Apprendimento.** Chiedere di portare una pizza calda senza spiegare la guida. Al secondo giro osservare se il giocatore scopre la scia, la staccata, la P e il carico Maxi. La prima tratta resta quasi rettilinea. Il primo tocco per saltare lo scambio può sembrare un mancato input. In orizzontale il pannello del parcheggiatore copre parte dello scooter.
3. **Economia e ripetizione.** Misurare quali rinunce a una mancia preservano davvero una stella o un record. Il campione delle scelte a piedi esplora condizioni possibili, senza stimarne la frequenza in partita. Provare sessioni lunghe con chi ha già sbloccato l’officina, variando il formato delle tre consegne e la componente sonora.
4. **Robustezza.** Verificare quota esaurita sul dispositivo reale, aggiornamento offline con più finestre, e resa nei vicoli senza accelerazione grafica. Una memoria locale indisponibile può lasciare acquisti e noleggi solo nella sessione in corso.
