# Giri di zona e verifiche su strada

## Cosa cambia per chi gioca

- Dopo il finale, in **Storia → Clienti fissi**, sette inviti portano alla Concordia, al Duomo, alla Carnale, al Parco del Mercatello, all’Arechi, al Ghirelli e a Casa Manzo. Completa l’obiettivo per ottenere nuovi turni da quella zona. Il bonus del forno passa da 1 a 2 € per pizza calda in quei giri. I salvataggi col furgone accedono direttamente agli inviti.
- Nella Doppia puoi cambiare l’ordine delle ultime due consegne. Sei incarichi della storia offrivano percorsi incompatibili con i sensi unici. Ora le due sequenze sono praticabili in tutti e dieci gli incarichi e in 72 percorsi dopo il finale.
- Se ti fermi corto rispetto al cerchio dei 6 m hai un breve margine per dare gas e avanzare. La sosta normale resta automatica. Il margine non si applica al posto gratuito, alle prove cronometrate, agli ordini doppi e alla notte.
- Cambiano i volti dei clienti e le reazioni alla consegna. L’inquadratura delle tavolate tiene conto del dialogo anche in orizzontale. In salita lo scooter segue meglio il fondo stradale. Rivisti anche il rientro della visuale alta, le inversioni e il contatto col fianco delle auto.

## Come leggere le prove

Chrome desktop su Windows in modalità headless con dimensioni mobili simulate, senza dati termici da smartphone. Gli input di guida sono automatizzati. Le prove misurano il comportamento del gioco e dei comandi. Non misurano il divertimento delle persone.

- **Riferimento iniziale** su `1d2c658`. Centro storico, seme 828, ripetizioni per 30 minuti reali con un passaggio in orizzontale ogni cinque turni. 17 turni completi e altre due pizze, nessun errore JavaScript. Nei turni completi P95 tra 7,4 e 7,7 ms, P99 tra 7,7 e 8,1 ms. Heap JS a fine giro tra 51,4 e 76,8 MiB. Gli intervalli fra frame escludono le soste di dialogo. Altre prove hanno usato lo stesso PC durante parte della misura.
- **Input touch** attraverso Chrome DevTools Protocol. 48 combinazioni di sei formati, mano, guida a un dito e dimensione tasti. Verificati accelerazione, sterzo, freno, annullamento, pausa e rilascio. Il nome della via viene abbreviato in base alla larghezza misurata.
- **Camera** su 240 inversioni a 60 Hz. Massimo salto di inclinazione per fotogramma da 36,8° a 5°. Su via Dogana Vecchia, Lungomare Trieste e Lungomare Tafuri nessuna ostruzione centrale fissa nelle 564 pose esaminate. Possibili coperture temporanee col traffico.
- **Consegne** con `node test/consegna.mjs`, e prove a tempo reale all’Arechi e al Ghirelli con due cartoni. I controlli automatici di proiezione non misurano quanto gli spettatori riconoscano una persona o una reazione.
- **Storia** con `node test/storia.mjs` e `node test/clienti.mjs --esteso`. La prova di rotazione simula i successi per verificare la persistenza dopo aver guidato ciascun giro. Una consegna completata non implica che l’obiettivo facoltativo sia stato raggiunto.
