# Pizza Sprint · Salerno

Gioco 3D di consegne di pizza in scooter, giocabile su browser mobile e desktop.
Questa esportazione contiene il sorgente completo della versione 2 pubblicata,
corrispondente al commit `60732c6994ab4bf6dac1444517736c0e6824b7b1`.

## Avvio in locale

Non occorrono servizi esterni, chiavi API o una fase di compilazione.
Dalla radice del progetto, con Python 3:

```bash
python -m http.server 8000 --directory dist
```

Su Windows si può usare `py -m http.server 8000 --directory dist`.
Aprire http://localhost:8000/ nel browser. Su telefono collegato alla stessa
rete Wi-Fi, usare l'indirizzo IP locale del computer al posto di localhost.
Per il corretto caricamento dei moduli e della mappa serve HTTP: aprire
direttamente index.html dal file system non è sufficiente.

## Struttura

| File | Funzione |
|---|---|
| dist/index.html, style.css | Interfaccia responsive |
| dist/gioco.js | Ciclo di gioco, input, tutorial, menu, progressione e salvataggi |
| dist/corsa.js | Guida libera, fisica, rete stradale, GPS, traffico, collisioni, turni ed economia |
| dist/scena.js | Camera e orchestrazione della scena Three.js |
| dist/citta.js, forme.js, monumenti.js | Terreno, palazzi, strade, vegetazione e monumenti |
| dist/veicoli.js, parcheggio.js, imprevisti.js | Modelli 3D e animazioni |
| dist/cpu.js | Renderer software di riserva |
| dist/ui.js | Radar, mappa, icone ed effetti sonori |
| dist/salerno.json | Rete stradale, confine comunale, edifici, aree, punti di interesse e parcheggi |
| dist/relief.json | Modello altimetrico ricampionato |
| dist/three.module.js e file .woff2 | Libreria Three.js e font già inclusi |
| test/ | Test automatici della logica di gioco e driver di collaudo |
| tools/map/ | Script opzionali di elaborazione dei dati geografici |

I file in `dist/` sono i sorgenti direttamente eseguiti dal browser.
I progressi del giocatore sono salvati in localStorage e sono specifici
dell'origine web utilizzata. Non c'è un server applicativo.

## Test

Con Node.js 22 o successivo, dalla radice:

```bash
npm test
```

I test eseguono turni, consegne, deviazioni, frenate, sterzo, sorpassi,
potenziamenti e incontri con parcheggiatori. Non richiedono un browser
o pacchetti npm aggiuntivi. La verifica grafica e le prestazioni su
dispositivi fisici richiedono un collaudo separato.

## Pubblicazione su GitHub

Il progetto è indipendente dall'hosting privato originario.
Su un hosting statico pubblicare il contenuto di `dist/`.
Per GitHub Pages è possibile usare un workflow che carica `dist/` come
artifact Pages oppure copiare quel contenuto sulla branch di pubblicazione.
Non occorre modificare gli import relativi.

## Dati e licenze

- Mappa basata su OpenStreetMap, estratto Geofabrik del 29 dicembre 2026.
  © OpenStreetMap contributors. Il file `dist/salerno.json` è una base
  dati adattata, distribuita sotto [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
  [Attribuzione OpenStreetMap](https://www.openstreetmap.org/copyright).
- Rilievo ricampionato e filtrato da Tarquini S., I. Isola, M. Favalli,
  A. Battistini, G. Dotta (2023), TINITALY 1.1, INGV,
  [DOI 10.13127/tinitaly/1.1](https://doi.org/10.13127/tinitaly/1.1),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Le licenze di Three.js e dei font sono incluse in `dist/*-LICENSE.txt`.
  Mantenere i crediti e le attribuzioni quando si distribuisce il gioco.
- Gli ordini, gli incidenti, i clienti e gli incontri sono fittizi.
  Gli edifici sono stilizzati. Il gioco non deve essere usato per navigare
  o come fonte sulla viabilità reale.
