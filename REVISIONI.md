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
