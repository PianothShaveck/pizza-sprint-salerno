# Elaborazione geografica opzionale

Per giocare e sviluppare il gioco, usare direttamente i JSON già inclusi in
`dist/`. Non è necessario scaricare altri dati geografici.

Questi script sono ricavati dagli strumenti di preparazione originali,
resi utilizzabili con percorsi relativi. Sono destinati a future revisioni
dei dati, e non fanno parte del runtime.

## Strade, edifici e parcheggi

1. Installare i pacchetti di `requirements.txt` in un ambiente Python.
2. Procurarsi l'estratto Italy South di Geofabrik
   (https://download.geofabrik.de/europe/italy.html) e salvarlo come
   `sud.pbf` in questa directory.
3. Da questa directory eseguire, nell'ordine:

   ```bash
   python data.py
   python compile.py
   python checksclip.py
   python indicip.py
   ```

   Il risultato finale è `conparcheggi.json`. Dopo averlo controllato,
   copiare il file in `../../dist/salerno.json`.

Le coordinate locali sono x ≈ (longitudine − 14.76) × 84450 e
z ≈ (40.67 − latitudine) × 111050, in metri. Il grafo navigabile contiene
la maggiore componente fortemente connessa della rete accessibile;
esclude le autostrade e gli accessi privati.

## Altimetria

Dal dataset TINITALY 1.1 (https://doi.org/10.13127/tinitaly/1.1)
ottenere le due tile GeoTIFF `w45010_s10` e `w45095_s10`, ed estrarle
nelle rispettive sottodirectory di `terrain/`. Entrare in `terrain/` ed
eseguire `python convert.py`, che produce `../relief.json`.
Validare il risultato prima di sostituire `dist/relief.json`.

Gli estratti geografici originali di grandi dimensioni non sono inclusi.
L'esportazione include esattamente i JSON usati dal gioco pubblicato.
Una rigenerazione con estratti più recenti o versioni diverse delle
dipendenze può cambiare la topologia, i percorsi e l'aspetto della mappa.
Gli strumenti di preparazione non sono stati ricollaudati integralmente
per questa esportazione. Per le licenze consultare il README principale.
