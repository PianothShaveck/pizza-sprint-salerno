# Verifiche dopo le revisioni di Sonnet e Neon

## Interventi del 1º gennaio 2027

Questa è una verifica interna delle modifiche successive ai due pareri. I voti delle revisioni precedenti si riferiscono alle rispettive versioni.

- **Consegne.** Cinque reazioni alla qualità e alla puntualità. Controllati i contatti fra mani e cartoni anche per la seconda persona. Su 252 indirizzi di rivincita, quelli a oltre 20 m da una facciata OSM scendono da 88 a 21, misurando la distanza arrotondata al metro. A Fratte da 19 a 1. La distanza dalla sagoma è un’approssimazione dell’accesso. Gli incontri all’aperto hanno il simbolo di una persona. Ora si sceglie «A piedi» anche dove non ci sono piani da salire.
- **Preavviso.** A Piazza San Francesco il margine passa da 1,73 a 2,15 s sull’asciutto e 2,25 s con pioggia. In 1.102 passaggi simulati in curva i contatti con preavviso sotto il secondo scendono da 41 a zero. Restano 34 avvisi con oltre 1,5 m di margine laterale. Nei 245 turni di diagnosi gli urti con buche e cantieri sotto il secondo di preavviso passano da 20 su 306 a 6 su 302. Minimo 0,73 s. Ripetere con `node test/strada.mjs --misure` e `node test/diagnosi.mjs`.
- **Traffico e ambiente.** Avvisi delle buche a bordo strada, frenata per il rientro davanti alle barriere, monete più piccole da vicino. A Pastena rivisti gli spazi attorno al Galilei–Di Palo, le aiuole, gli accessi e la sosta. Su 42 tentativi con i medesimi semi, la proiezione degli ingombri ha segnalato prima 47 possibili sovrapposizioni con cartelli e una con un cantiere, poi zero. In entrambi i campioni 39 turni completati e 119 pizze. Ripetere con `node tools/ingombri.mjs`. Campionamento a 10 Hz entro 64 m, senza verifica dei pixel.
- **Interfaccia.** Al Molo Manfredi provato l’annullamento del banco in Chrome, conservando posizione e inquadratura. Verificata anche la partenza effettiva. Riposizionati il segnaposto di Torrione e il tachimetro orizzontale. Nascosti i comandi inattivi durante il soccorso e il fermo.
- **Regia.** Il prezzo appare dopo il colloquio con Mimì. Rivisti l’insegna finale, il furgone, gli oggetti in primo piano e gli attori. Controllati 67 fotogrammi a 360 × 720 e 667 × 375, con i due finali. Nel secondo capitolo provati in Chrome gli arrivi da Vera al Verdi e da Gio al porto. Il primo tentativo al porto si è concluso con un arresto dopo la fuga. Il pilota con frenata di soccorso ha completato il giro in una seconda prova.
- **Sessione lunga.** Su una versione intermedia, Chrome desktop con viewport mobile, 30 minuti reali ripetendo lo stesso percorso in Centro storico. 17 turni completi e due consegne del successivo, nessun errore JS rilevato. In guida P95 fra 7,4 e 7,7 ms, P99 fra 7,7 e 8,0 ms nei giri completi. Memoria JS campionata 52–78 MiB. A fine giro in verticale, 305 geometrie al primo, 370 al sesto e 380 al diciassettesimo. Manca una prova termica su telefono e non è esclusa una crescita su tempi più lunghi.

## Priorità rimaste

1. Verificare su telefono fisico la visibilità lungo via Dogana Vecchia, il Lungomare e davanti al Grand Hotel. Misurare quanto dura un’eventuale occlusione con e senza traffico. Ripetere il circuito lungo sulla versione pubblicata.
2. Far provare a chi non conosce il gioco la prima inversione, le sei situazioni con poco preavviso e la frenata di soccorso. Misurare anche quanti avvisi arrivano quando la traiettoria è già sicura.
3. Verificare a testo coperto se si riconoscono i clienti, il cast e i diversi esiti. Controllare i 21 indirizzi distanti e la leggibilità delle consegne all’aperto.
4. Confrontare la scelta spontanea fra ripetere il finale e fare il terzo turno. Le quattro campagne automatiche arrivano tutte all’acquisto. Restano da misurare la difficoltà e il desiderio di riprovare con persone reali.

## Dove riprodurre i sei preavvisi brevi

Versione pubblicata `5da981c`. In `test/diagnosi.mjs` filtrare gli urti con chiave `buca` o `lavori` e `lead < 1`. I metri sono quelli del contachilometri del turno. B e C percorrono lo stesso tratto ai Bastioni con due configurazioni diverse.

| Via | Evento | Zona | Turno n | Seme | Pilota | Metri | Preavviso |
|---|---|---|---|---|---|---:|---:|
| Lungomare Cristoforo Colombo | Buca | 3 | 0 | 1960 | D | 730 | 0,73 s |
| Via Sandro Pertini | Cantiere | 0 | 4 | 831 | E | 1124 | 0,75 s |
| Via Casa Manzo | Buca | 6 | 3 | 830 | D | 259 | 0,83 s |
| Via Bastioni | Buca | 0 | 3 | 830 | B e C | 942 | 0,87 s |
| Via Fratelli Magnone | Cantiere | 5 | 4 | 831 | A | 837 | 0,90 s |

La pubblicazione è stata controllata con `node tools/verifica-pages.mjs` (home e 119 file). In Chrome desktop sul sito pubblico sono stati provati il prologo da zero, la partenza alla Villa e una consegna a De Luca con 41 pizze pregresse. Dopo la risposta, il salvataggio segnava la 42ª pizza e il gioco è tornato alla guida.

## Archivio dei riscontri iniziali

Prima riprodurre le criticità ancora aperte di Sonnet. Il riferimento iniziale è la versione `b858448` in Chrome a 390 × 760. Le immagini incluse sono catture del gioco. Le coordinate X e Z in metri si riferiscono al mondo di gioco e al campione telemetrico più vicino. La via mostrata dal navigatore può indicare la prossima svolta.

### Ordine di lavoro iniziale

1. **Consegne e persone, rilievi 3 e 5.** Nello stesso quartiere ripetere tre turni e alternare esiti caldi, freddi e in ritardo. I clienti hanno ancora un gesto e una composizione molto simili. Provare una regia differente in funzione dello spazio, dell’esito e del rapporto con il destinatario. Verificare che un osservatore distingua il cast dai clienti comuni e riconosca la reazione a testo coperto. Controllare anche la leggibilità del soccorso in curva e nelle due direzioni di attraversamento. Mantenere i controlli di contatto in `test/consegna.mjs`.
2. **Pericoli e tempo di reazione, rilievo 7.** Misurare il primo avviso visibile, i secondi disponibili e la frenata richiesta, includendo curve, pioggia e messaggi concorrenti. A [Piazza San Francesco](riscontri/preavviso.png) il fotogramma a 19 m citato da Sonnet era successivo all’inizio dell’avviso. Con attraversamento 785, seme stradale 0, gas tenuto e 60 passi al secondo, il primo conflitto è comparso a 32,36 m, 1,73 s prima del contatto. Il margine reale per un principiante resta da misurare. Ripetere su buche e cantieri e confrontare il primo tentativo con il secondo.
3. **Visuale e ingombro, rilievi 8 e 11.** Percorrere [Via Dogana Vecchia](riscontri/v1-6.png) a X −321, Z −1077 e [Lungomare Trieste](riscontri/v0-3.png) a X −352, Z −905. Filmare i 30 m prima e dopo, con un altro scooter vicino e senza traffico. I fotogrammi mostrano poco spazio, da soli non dimostrano un’occlusione prolungata. Verificare anche la ruota coperta dal tachimetro in orizzontale, i nomi delle vie a 320 px e le schermate di fine turno.
4. **Strade spoglie e bonus in primo piano, rilievo 9 e scheda estetica.** Ripartire da [Via Vito Lembo](riscontri/v2-12.png) a X 3413, Z 1050 e [Via Filippo Smaldone](riscontri/v2-14.png) a X 3525, Z 920. Verificare i bordi stradali e la continuità del quartiere confrontando le fonti geografiche. Controllare quanto la moneta 3D in `imprevisti.js` nasconde pedoni e ostacoli. È distinta dalla scritta che compare dopo averla raccolta, già ridotta.
5. **Valore del finale e del tempo limite, rilievo 6.** Confrontare due percorsi dallo stesso salvataggio, riprovando il finale oppure facendo il terzo turno. Registrare guadagno, tempo, sconti e scelta spontanea. Confrontare il giro lungo del Ruggi e quello breve della sala prove nel capitolo 6. Nella versione esaminata da Sonnet nessun turno è scaduto. Dopo aver contato anche il tempo di riparazione, uno dei 171 tentativi simulati è scaduto. Prima di ridurre i tempi verificare con principianti e senza potenziamenti.
6. **Sessioni lunghe, rilievo 12.** Ripetere il medesimo circuito per 30 minuti. A ogni passaggio misurare geometrie, texture, memoria e intervalli dei fotogrammi dopo il riscaldamento. La crescita da 92 a 410 geometrie in quattro quartieri diversi non dimostra una perdita. Verificare su telefono fisico, anche ruotandolo e tornando da un’altra app.

### Già affrontato prima della sessione

- **1 e 2** · Lo scontrino separa netto e saldo. Il recupero di un urto è visibile a scontrino chiuso.
- **3 e 5** · Sei clienti distinguibili dal cast. Il pedone si sposta, perde l’equilibrio, si china e saluta dopo il soccorso.
- **4** · Epilogo su due colonne a 660 × 340 con azioni interamente visibili.
- **6, 8 e 10** · Alternativa al recupero del finale esplicitata. Abbreviazioni per i toponimi. Pulsante di avanzamento con destinazione.

Per i dettagli sulle prove e sui limiti del campione vedere il [registro della sessione](le-sei-e-dieci.md).

### Segnalazioni iniziali di Neon

Riprodurre la perdita della posizione al Molo Manfredi aprendo «Al banco» e annullando con ×. Seguire poi le [verifiche della revisione finale di Neon](le-sei-e-dieci.md#revisione-finale-di-gemini-neon--3a00d05) sulla continuità dei capitoli, sulle inquadrature e sulla mappa dei turni.
