# Confronto in cieco · 31 dicembre 2026

**Giada** rappresenta il primo Giro libero, commit `cb0700b`, che aveva ottenuto il voto editoriale più alto del [registro](SESSIONE-3.2.md), 7,13. **Ambra** rappresenta la versione pubblicata `23ec512`, valutata 6,07. I giudizi storici usavano materiali diversi. Qui si riparte da zero con la [stessa griglia](SCALA.md) e due letture indipendenti richieste per versione.

Ogni conversazione riceve una sola cartella anonima, senza storico né voti. Contiene i sorgenti del gioco, cinque immagini d'archivio per gli stessi scenari del giro libero (menu, GPS, guida, saluto, via Trento), pilota, script e misure. Gli scatti illustrano le sessioni corrispondenti e possono precedere le ultime modifiche. I numeri di guida e il codice sono dei due commit esatti. Non è un confronto su telefoni reali.

## Prova ripetuta a parità di percorso

| Misura | Giada | Ambra |
|---|---:|---:|
| Turni completati | 35/35 | 35/35 |
| Distanza in metri | 39.194,73 | 39.194,73 |
| Tratte con slalom | 53/105 | 72/105 |
| Sequenze di slalom | 60 | 99 |
| Campioni veloci con linea attiva | 9.067/52.769 | 13.156/52.769 |
| Campioni veloci privi dei segnali misurati | 16.213/52.769 | 14.487/52.769 |

Per replicare, eseguire lo stesso [script](test/ritmo.mjs) di `23ec512` accanto a `test/driver.mjs` nelle due copie, omettendo gli assert finali che stabiliscono i requisiti della versione nuova. Il pilota usa le stesse scelte su sette zone e cinque itinerari. Si passa dal 30,72% al 27,45% senza segnali rilevati. La frazione con linea attiva di Ambra è 24,93%, sotto la soglia del 25%. Un campione senza quei segnali può richiedere comunque una frenata o una curva. Il risultato indica più occasioni di slalom. Non misura direttamente il piacere di guidare.

Il confronto dei file conferma che pilota e script di misura sono identici fra le copie. I controlli a una mano sono già disponibili in Giada. In Ambra le nuove opzioni `leftHand` e `bigKeys` in `carriera.js` consentono di invertire il lato dei pedali e di ingrandire i tasti. L'uso di `guardPedals` in `gioco.js` protegge dalla selezione involontaria alla sosta. Sono differenze verificabili indipendentemente dal voto. Il comfort resta da provare con utenti.

## Riscontro della scala

Neon ha concluso la lettura di Giada. Le altre tre letture integrali sono state interrotte allo scadere della finestra di revisione. Manca quindi una misura della dispersione fra repliche. Il conteggio di Neon confondeva il numero di tratte con i campioni attivi. I valori esatti sono 53/105 e 9.067/52.769, entrambi sotto soglia. Il voto rimane invariato.

| Asse | Giada · Neon | Ambra · verifica interna |
|---|---:|---:|
| Divertimento | 6 | 7 |
| Design | 7,5 | 8 |
| Estetica | 6,5 | 6,5 |
| Comandi | 5,5 | 8 |
| Salerno | 7 | 8 |
| Prestazioni | 6 | 6 |
| Progressione | 5,5 | 5,5 |
| Tutorial | 7 | 7 |
| Ponderata | 6,405 | 7,135 |

La verifica interna applica gli stessi criteri. L’aumento deriva soprattutto da slalom, pattuglia e comandi. I record singoli non equivalgono a una classifica. Mancano dati fisici per le prestazioni. Il confronto non dimostra né un calo né un miglioramento del gradimento reale.
