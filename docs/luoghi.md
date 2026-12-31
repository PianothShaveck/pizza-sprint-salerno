# Salerno dalla strada

Apri **Giro libero**, tocca la lente e scrivi parte del nome. **Parti** ti porta su una strada percorribile vicino al luogo scelto. Durante il giro puoi usare **Teletrasporto** o arrivarci guidando con **Tappa GPS**. Se scegli la partenza o il teletrasporto, da fermo la visuale si orienta verso il luogo. Appena dai gas torna a seguire lo scooter. Con il movimento ridotto resta orientata sulla strada.

<img src="cinema.png" width="230" alt="The Space visto da viale Antonio Bandiera"> <img src="mercatello.png" width="230" alt="Ingresso del parco da via Fiume"> <img src="fratte.png" width="230" alt="La Sacra Famiglia a Fratte">

Schermate di Chrome con schermo simulato da 390 × 760 pixel.

## La metropolitana

Cerca **metro** in Giro libero per selezionare Stazione Centrale, Torrione, Pastena, Mercatello, Arbostella o Stadio Arechi. Per vedere l'ingresso di via Vito Fornari, cerca **Metro Mercatello**. Sul lato opposto della ferrovia c'è l'accesso verso il parco.

<img src="metro-mercatello.png" width="230" alt="Ingresso della metro da via Vito Fornari con treni sul rilevato"> <img src="metro-arbostella.png" width="230" alt="La fermata dietro il Parco Arbostella">

I treni si fermano alle banchine, si incrociano a Mercatello e invertono la marcia ai capolinea. In Giro libero puoi nasconderli disattivando il traffico. Puoi vedere le stazioni dalla strada durante le consegne e in esplorazione. Gli ingressi sono scenografici e non si sale sui treni.

Il percorso segue i binari di OpenStreetMap. Le quote dei rilevati, i binari paralleli, gli arredi e i tempi dei treni sono ricostruzioni per il gioco. Per le fermate abbiamo consultato [Salerno Mobilità](https://www.salernomobilita.it/index.php/metropolitana-di-salerno/) e per gli accessi le foto di [Le Strade Ferrate](https://www.lestradeferrate.it/62arechi/62mercatello.htm). Le foto di riferimento non sono incluse nel gioco.

## Altri 30 luoghi

| Dove guardare | Cosa cercare |
|---|---|
| Mercatello, Arbostella e zona dello stadio | Parco del Mercatello, Parco Arbostella, The Space Cinema |
| Centro e lungomare | Palazzo Sant’Agostino, Palazzo Natella, Camera di Commercio, Palazzo delle Poste, Palazzo Santoro, Sala Pasolini, Vigili del Fuoco |
| Carmine e stazione | Liceo Torquato Tasso, Teatro delle Arti, Chiesa del Carmine, Chiesa del Sacro Cuore |
| Valle dell’Irno e Fratte | Stazione Salerno Irno, Teatro Ghirelli, fornace ex Salid, Chiesa della Sacra Famiglia, Ospedale Giovanni da Procida |
| Torrione e Pastena | Piscina Simone Vitale, Villa Carrara |
| Salerno est e zona industriale | Torre Angellara, Novotel Salerno Est Arechi, Torre del Cuore, PalaTulimieri, Siniscalchi, Lidl, Burger King, Leroy Merlin, Pastificio Antonio Amato |

La ricerca include anche quattro edifici già personalizzati, il McDonald’s di Mercatello, la Stazione Centrale, il Grand Hotel Salerno e Le Cotoniere. Lo Stadio Arechi ha già una cartolina. I nuovi luoghi sono scenografia e non aggiungono collezionabili.

## Come sono stati realizzati

I modelli sono interpretazioni stilizzate. Le piante, i nomi e alcuni particolari dei parchi derivano da [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Le altezze, i colori, gli arredi, le vetrine e le insegne sono approssimati. Gli ingressi nei parchi sono scenografici. I sentieri pedonali restano fuori dalla rete dello scooter.

Fra i riferimenti per la modellazione figurano la [serra del Mercatello](https://www.comune.salerno.it/luogo/parco-del-mercatello), le [calotte della Sacra Famiglia](https://censimentoarchitetturecontemporanee.cultura.gov.it/scheda-opera?id=2990), il [loggiato di Villa Carrara](https://salernoturistica.it/monumenti/villa-carrara.htm), la [fornace nel Parco dell’Irno](https://salernoturistica.it/monumenti/parcoirno.htm) e la [Torre Angellara](https://www.agenziademanio.it/export/sites/demanio/download/schedeapprofondimento/torre_angellara.pdf). Il gioco costruisce modelli e insegne localmente, senza richieste a servizi cartografici.

Per aggiungere altri edifici, usa gli identificativi della mappa in [architetture.js](../dist/architetture.js) e scegli in [indirizzi.js](../dist/indirizzi.js) un punto di arrivo sulla strada e uno da inquadrare. Il controllo `node test/geografia.mjs` verifica i punti selezionabili, gli ingombri sulla carreggiata e il rilascio delle geometrie distanti.

Quando rigeneri la mappa, verifica anche gli indici dei tracciati in [metro.js](../dist/metro.js) e le posizioni in [fermate.js](../dist/fermate.js). Il test geografico controlla la continuità del percorso, gli attraversamenti, le fermate e la separazione dei convogli a Mercatello.
