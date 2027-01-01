// Original fiction. The people and the mobile bakery do not represent
// businesses or people at the real locations used for the rides.
export const cast={
 Tu:{id:4,color:'#ffe293'},Rino:{id:2,color:'#ffbf88'},
 Vera:{id:5,color:'#77ffeb'},Mimì:{id:14,color:'#aedcff'},
 Lia:{id:9,color:'#ffb6db'},Gio:{id:0,color:'#ffe193'}
}
// [camera, speaker, dialogue]. Cuts move between rooms, people and props.
// A pair of lines is resolved from the crew chosen earlier in this act.
export const chapters=[
 {title:'La chiave storta',place:'Centro storico',set:'shop',time:'dawn',
  intro:'Il fitto è scaduto. Oggi smontano il forno di famiglia.',
  shots:[
   ['wide','Rino','È scaduto il fitto. Oggi smontano il forno. Piano con la serranda, che s’incastra.'],
   ['key','Tu','Mi hai fatto tornare da Torino per tenerti la scala?'],
   ['left','Rino','Per darti la paga dell’ultima settimana. Te la devo da due anni.'],
   ['right','Tu','E domani dove impasto?'],
   ['bike','Lia','Mi manca un fattorino sul lungomare. Prendi il mio scooter. Le mance sono tue.'],
   ['ticket','Lia','Ah, nel cassetto c’era questo. “Una bianca, ore 6 e 10”. Manca la via.']
  ]},
 {title:'Il rosso sotto la polvere',place:'Fratte',set:'shop',time:'day',
  intro:'Mimì ha un furgoncino con il forno. Gli mancano un compratore e due gomme.',
  shots:[
   ['truck','Mimì','Non alzare il tergicristallo. È l’unica cosa che tiene il vetro.'],
   ['left','Tu','Ci sta un forno vero, qui dentro?'],
   ['oven','Mimì','Dodici pizze alla volta. Seicentoventi euro, nello stato in cui si trova.'],
   ['right','Lia','Per ogni stella ti scalo cinque euro dal prezzo. Contano pure quelle di ieri.'],
   ['wide','Tu','Prima voglio sapere chi mangerebbe una pizza alle sei di mattina.']
  ],choice:['Chi chiami per primo?','Gio, alla banchina','Vera, alle prove']},
 {title:'Quello che resta',place:'Torrione',set:'pier',time:'dusk',
  intro:'La prima risposta arriva con una teglia vuota.',
  shots:[
   ['wide','Lia',['Al porto le bianche sono finite prima del cambio turno.','I ragazzi hanno mangiato sulle scale del teatro. Guardali.']],
   ['left','Gio','Tuo padre tagliava la pizza storta. Il pezzo grande finiva sempre a chi aveva più fame.'],
   ['ticket','Tu','Questo biglietto è tuo?'],
   ['right','Gio','La mia nave parte alle sei. Alle sei e dieci ho già il mal di mare.'],
   ['bike','Lia','Vera ha trovato una scritta sotto la vernice rossa. Vieni a vedere.']
  ]},
 {title:'Due nomi',place:'Fratte',set:'shop',time:'rain',
  intro:'Sul fianco del furgone affiorano due iniziali.',
  shots:[
   ['truck','Vera','R e M. Rino e Mimì. Quel coso era di papà.'],
   ['left','Mimì','Metà suo e metà mio. Lo guidava lui. Io scendevo a spingere.'],
   ['right','Tu','Perché lo avete venduto?'],
   ['oven','Mimì','Quando sei nato serviva una cucina col bagno. E un posto per il lettino.'],
   ['key','Vera','Il motorino di avviamento è andato. Chiedo in officina. Tu pensa ai pranzi.']
  ]},
 {title:'Lievito madre',place:'Casa Manzo',set:'terrace',time:'day',
  intro:'Dalla vecchia bottega è rimasto fuori un vaso.',
  shots:[
   ['wide','Rino','Tieni dritto quel barattolo. Ha più anni di te.'],
   ['jar','Tu','Il lievito! Avevi detto che era morto.'],
   ['left','Rino','Avevo detto che me ne ero stancato. Alle quattro si sveglia pure a Natale.'],
   ['right','Tu','Lo rinfresco io. Tu domani dormi.'],
   ['bike','Rino','Questa la voglio vedere.']
  ]},
 {title:'Salta la luce',place:'Mercatello',set:'rail',time:'rain',
  intro:'La pioggia spegne il quartiere. Nel forno di Lia ci sono ancora dodici pizze.',
  shots:[
   ['wide','Lia','Il banco frigo si è spento. Quelle già cotte reggono ancora un giro.'],
   ['right','Vera','Gli strumenti sono all’asciutto. Noi aspettiamo in sala, nessuno ha cenato.'],
   ['left','Gio','Qui al cambio turno sono rimaste le macchinette. Senza corrente, figurati.'],
   ['jar','Tu','Il lievito sta bene. Ho messo il vaso sotto il giubbotto.'],
   ['bike','Lia','Ho un solo baule caldo. A chi portiamo la prima infornata?']
  ],choice:['Il primo giro è tuo','Al turno di notte','Alla sala prove']},
 {title:'Il tavolo lungo',place:'Lungomare',set:'pier',time:'dawn',
  intro:'La mattina dopo, qualcuno ha apparecchiato sui muretti.',
  shots:[
   ['wide','Tu','Pensavo di trovare due persone. Quanti siete?'],
   ['left','Gio',['I ragazzi del turno di notte hanno portato i tavoli.','Per poco non mi perdevo la cena. Ho rimediato le sedie.']],
   ['right','Vera',['Noi abbiamo portato il caffè. E due sedie per chi ha finito adesso.','I ragazzi delle prove hanno fatto una colletta per il parabrezza.']],
   ['key','Mimì','Adesso il tergicristallo lo puoi alzare.'],
   ['truck','Tu','Possiamo fare un giro? Solo fino alla curva.']
  ]},
 {title:'Il biglietto di sola andata',place:'Stazione Centrale',set:'terrace',time:'dusk',
  intro:'Rino ti aspetta dove due anni fa è partito il tuo treno.',
  shots:[
   ['wide','Rino','Lia mi ha raccontato del furgone. A me quando lo dicevi?'],
   ['right','Tu','L’ultima volta che ti ho parlato di cambiare qualcosa mi hai indicato la porta.'],
   ['left','Rino','E tu hai preso il treno. Hai lasciato pure il grembiule nel lavandino.'],
   ['ticket','Tu','A Torino mi mancava il forno. Non mi mancava chiederti il permesso.'],
   ['key','Rino','Allora tieni. Questa apre lo sportello sul retro. Ce l’avevo ancora.']
  ]},
 {title:'Troppa legna',place:'Pastena',set:'terrace',time:'dusk',
  intro:'Mimì ti presta le chiavi per una prova. La prima pizza esce nera.',
  shots:[
   ['oven','Vera','È carbone. Se la picchi sul banco suona come un tamburo.'],
   ['left','Tu','La platea scalda più in fondo. Mi servono due minuti.'],
   ['jar','Rino','Ti servono due mattoni. Guarda sotto il sedile.'],
   ['right','Vera','Papà, vuoi salire?'],
   ['truck','Rino','Oggi resto di qua. Voglio vedere quanto mi fate aspettare.']
  ]},
 {title:'La prima fermata',place:'Stadio Arechi',set:'stadium',time:'day',
  intro:'Restano due inviti per la prova generale. Il posto fisso lo decide la squadra.',
  shots:[
   ['wide','Gio','Se ci sei alle sei, al molo ti teniamo il posto. Poi si lavora.'],
   ['right','Vera','A noi serviresti dopo lo spettacolo. Quando si chiude resta solo il distributore.'],
   ['left','Lia','Guarda chi ha dato una mano finora. Il primo banco lo apriamo insieme a loro.'],
   ['bike','Tu','Va bene. Ma stasera scelgo io dove fare la prova.']
  ],choice:['Dove fai la prova?','Al molo con Gio','Al teatro con Vera']},
 {title:'Una bianca',place:'Via Roma',set:'terrace',time:'dawn',
  intro:'Dietro l’ultimo scontrino c’è un disegno a matita.',
  shots:[
   ['ticket','Lia','Guarda sul retro. Cos’è quel rettangolo con quattro gambe?'],
   ['right','Tu','Un autobus. Lo disegnavo così alle elementari.'],
   ['left','Rino','Alle sei e dieci partiva il tuo pullman per la gita a Paestum.'],
   ['wide','Rino','Avevi paura che mi dimenticassi la merenda. Mi hai fatto battere lo scontrino.'],
   ['ticket','Tu','Pagata?'],
   ['left','Rino','Con duecento lire e un bottone. Il bottone ce l’ho ancora.']
  ]},
 {title:'Il resto',place:'Fratte',set:'shop',time:'dusk',
  intro:'Un ultimo giro e Mimì toglierà il cartello dal parabrezza.',
  shots:[
   ['truck','Mimì','La scritta sul fianco la lascio a te. Hai deciso il nome?'],
   ['right','Tu','Le sei e dieci. Lo scriviamo storto, come i tagli di papà.'],
   ['left','Vera',['Gio ha già fatto il primo ordine per la banchina.','Ho tenuto libero il piazzale vicino al teatro.']],
   ['key','Lia','Ho segnato tutte le quote. Controlla il conto prima di firmare.'],
   ['bike','Tu','Prima finisco le consegne. Questa volta ti riporto le chiavi di persona.']
  ]}
]
export const endings=[
 {title:'Pane per il primo traghetto',place:'Stazione Marittima',set:'pier',time:'dawn',
  intro:'Ore 6.09. Gio è in fondo alla fila.',
  shots:[
   ['truck','Gio','Dalla nave si vede l’insegna! Chi ha scelto quel giallo?'],
   ['right','Vera','Io. Così ci trovi anche col mare grosso.'],
   ['oven','Tu','Una bianca per il signore col cappotto. È già pagata.'],
   ['left','Rino','Un pezzo grande, per favore. Oggi parto.'],
   ['ticket','Tu','E il resto?'],
   ['wide','Rino','Tieniti il bottone. Ci vediamo lunedì.']
  ]},
 {title:'Dopo il sipario',place:'Teatro Verdi',set:'stage',time:'dusk',
  intro:'Finito lo spettacolo, il pubblico trova ancora una luce accesa.',
  shots:[
   ['wide','Vera','Al bis sono rimasti seduti tutti. Il profumo è arrivato in platea.'],
   ['truck','Gio','L’ultima nave è partita. Ne è rimasta una anche per me?'],
   ['oven','Tu','Ho tenuto l’ultima per il signore in prima fila.'],
   ['left','Rino','Non avevo i soldi del biglietto. Ho dato un bottone alla ragazza all’ingresso.'],
   ['right','Vera','L’ho fatto entrare lo stesso.'],
   ['ticket','Tu','Allora siamo pari. Una bianca, tagliata storta.']
  ]}
]
export function script(id,s){
 const scene=chapters[id]||endings[id-chapters.length]
 if(!scene)return null
 const decision=id===11?s.choices.filter(n=>n===2).length>=2:s.choices[id<5?0:1]===2
 return {...scene,shots:scene.shots.map(([camera,who,line])=>[camera,who,Array.isArray(line)?line[Number(decision)]:line])}
}
