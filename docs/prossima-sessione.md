# Prossima sessione · partire dai riscontri di Claude Sonnet 5.6

Prima riprodurre le criticità ancora aperte di Sonnet. Il riferimento iniziale è la versione `b858448` in Chrome a 390 × 760. Le immagini incluse sono catture del gioco. Le coordinate X e Z in metri si riferiscono al mondo di gioco e al campione telemetrico più vicino. La via mostrata dal navigatore può indicare la prossima svolta.

## Ordine di lavoro

1. **Consegne e persone, rilievi 3 e 5.** Nello stesso quartiere ripetere tre turni e alternare esiti caldi, freddi e in ritardo. I clienti hanno ancora un gesto e una composizione molto simili. Provare una regia differente in funzione dello spazio, dell’esito e del rapporto con il destinatario. Verificare che un osservatore distingua il cast dai clienti comuni e riconosca la reazione a testo coperto. Controllare anche la leggibilità del soccorso in curva e nelle due direzioni di attraversamento. Mantenere i controlli di contatto in `test/consegna.mjs`.
2. **Pericoli e tempo di reazione, rilievo 7.** Misurare il primo avviso visibile, i secondi disponibili e la frenata richiesta, includendo curve, pioggia e messaggi concorrenti. A [Piazza San Francesco](riscontri/preavviso.png) il fotogramma a 19 m citato da Sonnet era successivo all’inizio dell’avviso. Con attraversamento 785, seme stradale 0, gas tenuto e 60 passi al secondo, il primo conflitto è comparso a 32,36 m, 1,73 s prima del contatto. Il margine reale per un principiante resta da misurare. Ripetere su buche e cantieri e confrontare il primo tentativo con il secondo.
3. **Visuale e ingombro, rilievi 8 e 11.** Percorrere [Via Dogana Vecchia](riscontri/v1-6.png) a X −321, Z −1077 e [Lungomare Trieste](riscontri/v0-3.png) a X −352, Z −905. Filmare i 30 m prima e dopo, con un altro scooter vicino e senza traffico. I fotogrammi mostrano poco spazio, da soli non dimostrano un’occlusione prolungata. Verificare anche la ruota coperta dal tachimetro in orizzontale, i nomi delle vie a 320 px e le schermate di fine turno.
4. **Strade spoglie e bonus in primo piano, rilievo 9 e scheda estetica.** Ripartire da [Via Vito Lembo](riscontri/v2-12.png) a X 3413, Z 1050 e [Via Filippo Smaldone](riscontri/v2-14.png) a X 3525, Z 920. Verificare i bordi stradali e la continuità del quartiere confrontando le fonti geografiche. Controllare quanto la moneta 3D in `imprevisti.js` nasconde pedoni e ostacoli. È distinta dalla scritta che compare dopo averla raccolta, già ridotta.
5. **Valore del finale e del tempo limite, rilievo 6.** Confrontare due percorsi dallo stesso salvataggio, riprovando il finale oppure facendo il terzo turno. Registrare guadagno, tempo, sconti e scelta spontanea. Confrontare il giro lungo del Ruggi e quello breve della sala prove nel capitolo 6. Nella versione esaminata da Sonnet nessun turno è scaduto. Dopo aver contato anche il tempo di riparazione, uno dei 171 tentativi simulati è scaduto. Prima di ridurre i tempi verificare con principianti e senza potenziamenti.
6. **Sessioni lunghe, rilievo 12.** Ripetere il medesimo circuito per 30 minuti. A ogni passaggio misurare geometrie, texture, memoria e intervalli dei fotogrammi dopo il riscaldamento. La crescita da 92 a 410 geometrie in quattro quartieri diversi non dimostra una perdita. Verificare su telefono fisico, anche ruotandolo e tornando da un’altra app.

## Già affrontato, da controllare per regressioni

- **1 e 2** · Lo scontrino separa netto e saldo. Il recupero di un urto è visibile a scontrino chiuso.
- **3 e 5** · Sei clienti distinguibili dal cast. Il pedone si sposta, perde l’equilibrio, si china e saluta dopo il soccorso.
- **4** · Epilogo su due colonne a 660 × 340 con azioni interamente visibili.
- **6, 8 e 10** · Alternativa al recupero del finale esplicitata. Abbreviazioni per i toponimi. Pulsante di avanzamento con destinazione.

Per i dettagli sulle prove e sui limiti del campione vedere il [registro della sessione](le-sei-e-dieci.md).

## Dopo le priorità di Sonnet

Riprodurre la perdita della posizione al Molo Manfredi aprendo «Al banco» e annullando con ×. Seguire poi le [verifiche della revisione finale di Neon](le-sei-e-dieci.md#revisione-finale-di-gemini-neon--3a00d05) sulla continuità dei capitoli, sulle inquadrature e sulla mappa dei turni.
