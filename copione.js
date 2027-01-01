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
  intro:'Torni a Salerno per aiutare papà a chiudere la pizzeria.',
  shots:[
   ['wide','Rino','Piano con la serranda, che s’incastra. A mezzogiorno devo ridare le chiavi.'],
   ['key','Tu','Mi hai fatto tornare da Torino per tenerti la scala?'],
   ['left','Rino','Per darti la paga che ti devo da due anni. E per salutarti come si deve.'],
   ['right','Tu','Papà, ho lasciato il lavoro a Torino. Pensavo di riaprire qui.'],
   ['bike','Lia','Ti va di fare consegne per me? Ti lascio lo scooter davanti alla Villa.'],
   ['ticket','Lia','Guarda cosa ho trovato sotto la cassa. “Una bianca, ore 6 e 10”. Manca la via.']
  ]},
 {title:'Il rosso sotto la polvere',place:'Fratte',set:'shop',time:'day',
  intro:'Mimì ha un furgoncino con il forno. Gli mancano un compratore e due gomme.',
  shots:[
   ['truck','Mimì','Non alzare il tergicristallo. È l’unica cosa che tiene il vetro.'],
   ['left','Tu','Se prendi in cambio il forno che smontiamo, quanto ti devo ancora?'],
   ['oven','Mimì','Il forno di Rino lo conosco. Con quello, mi devi ancora seicentoventi euro.'],
   ['right','Lia','Per ogni stella che prendi ci metto cinque euro io. Anche per quelle di ieri.'],
   ['wide','Tu','Proviamo a far assaggiare la bianca? Conosco due comitive sempre affamate.']
  ],choice:['Chi chiami per primo?','Gio, alla banchina','Vera, alle prove']},
 {title:'Quello che resta',place:'Torrione',set:'pier',time:'dusk',
  intro:'La prima risposta arriva con una teglia vuota.',
  shots:[
   ['wide','Lia',['Al porto le bianche sono finite prima del cambio turno.','Al Verdi hanno diviso l’ultima bianca fra gli attrezzisti.']],
   ['left','Gio','Tuo padre la tagliava in quattro, tutta storta. Il pezzo grosso a chi faceva la notte.'],
   ['ticket','Tu','Questo biglietto è tuo?'],
   ['right','Gio','In lire? A quell’epoca al porto ci andavo a pescare con mio nonno.'],
   ['bike','Lia','Tua sorella ti aspetta a Fratte. Vuole farti vedere il furgone da vicino.']
  ]},
 {title:'Due nomi',place:'Fratte',set:'shop',time:'rain',
  intro:'Sul fianco del furgone affiorano due iniziali.',
  shots:[
   ['truck','Vera','R e M. Rino e Mimì. Ma questo è il furgone di papà!'],
   ['left','Mimì','Metà suo e metà mio. Lo guidava lui. Io scendevo a spingere.'],
   ['right','Tu','E perché poi te lo sei tenuto tu?'],
   ['oven','Mimì','Quando sei nato, tuo padre mi ha ceduto la sua metà per aprire la pizzeria.'],
   ['key','Vera','Il motorino di avviamento è andato. Chiedo in officina. Tu pensa ai pranzi.']
  ]},
 {title:'Lievito madre',place:'Casa Manzo',set:'terrace',time:'day',
  intro:'Dalla vecchia bottega Rino ha salvato un barattolo.',
  shots:[
   ['wide','Rino','Ti ricordi la nostra salernitana? Il bordo ben cotto, che scrocchia appena.'],
   ['jar','Tu','Il lievito! Pensavo l’avessi buttato quando sei passato alla napoletana.'],
   ['left','Rino','A Vera piace il cornicione morbido. Per te tenevo sempre due panetti a parte.'],
   ['right','Tu','Li voglio fare tutti e due, gli impasti. Da stanotte il lievito lo rinfresco io.'],
   ['bike','Rino','Questa la voglio vedere.']
  ]},
 {title:'Salta la luce',place:'Mercatello',set:'rail',time:'rain',
  intro:'Salta la luce a Mercatello. Sul banco di Lia restano dodici pizze calde.',
  shots:[
   ['wide','Lia','Dodici pizze pronte e mezzo quartiere al buio. Chi ha già cenato?'],
   ['right','Vera','Al Martucci proviamo fino a tardi. Ci siamo divisi un pacchetto di taralli.'],
   ['left','Gio','Mia moglie attacca al Ruggi. Se le porti lì, le divide con chi smonta.'],
   ['jar','Tu','Il lievito sta bene. Ho messo il vaso sotto il giubbotto.'],
   ['bike','Lia','Tre cartoni per volta. Da chi cominciamo?']
  ],choice:['Chi servi per primo?','Gio, al Ruggi','Vera, al Martucci']},
 {title:'Il tavolo lungo',place:'Lungomare',set:'pier',time:'dawn',
  intro:'La mattina dopo, qualcuno ha apparecchiato sui muretti.',
  shots:[
   ['wide','Tu','Pensavo di trovare due persone. Quanti siete?'],
   ['left','Gio',['Quelli del Ruggi hanno portato i tavoli. Mia moglie ancora deve staccare.','Ho portato le sedie da casa. Se mia moglie chiede, qui non mi avete visto.']],
   ['right','Vera',['Ho preso le graffe al Nettuno. Una l’ho messa da parte per lei.','I ragazzi del Martucci hanno fatto una colletta per il parabrezza.']],
   ['key','Mimì','Vetro nuovo. Adesso il tergicristallo lo puoi alzare.'],
   ['truck','Tu','Possiamo fare un giro? Solo fino alla curva.']
  ]},
 {title:'Il biglietto di sola andata',place:'Stazione Centrale',set:'terrace',time:'dusk',
  intro:'Rino ti aspetta dove due anni fa è partito il tuo treno.',
  shots:[
   ['wide','Rino','Lia mi ha raccontato del furgone. A me quando lo dicevi?'],
   ['right','Tu','L’ultima volta che ti ho parlato di cambiare qualcosa mi hai indicato la porta.'],
   ['left','Rino','E tu hai preso il treno. Hai lasciato pure il grembiule nel lavandino.'],
   ['ticket','Tu','A Torino mi mancava il forno. Non mi mancava chiederti il permesso.'],
   ['key','Rino','Il forno puoi darlo a Mimì. Tieni, questa apre il retro del furgone.']
  ]},
 {title:'Troppa legna',place:'Pastena',set:'terrace',time:'dusk',
  intro:'Mimì ti lascia provare il forno del furgone. La prima pizza esce nera.',
  shots:[
   ['oven','Vera','È carbone. Se la picchi sul banco suona come un tamburo.'],
   ['left','Tu','Il fondo è troppo caldo. La prossima la tengo vicino alla bocca.'],
   ['jar','Rino','Guarda sotto il sedile. Conservavo due mattoni per schermare la fiamma.'],
   ['right','Vera','Papà, vuoi salire?'],
   ['truck','Rino','Oggi resto di qua. Voglio vedere quanto mi fate aspettare.']
  ]},
 {title:'La prima fermata',place:'Stadio Arechi',set:'stadium',time:'day',
  intro:'Restano due inviti per la prova generale. Decide chi hai aiutato più spesso.',
  shots:[
   ['wide','Gio','Se ci sei alle sei, al molo ti teniamo il posto. Poi si lavora.'],
   ['right','Vera','Al Verdi esci dalla porta di servizio e il pubblico è già a cena. Noi ancora lì.'],
   ['left','Lia','Tre giri di prova. Se ne fai due con Gio apri al porto, con Vera apri al Verdi.'],
   ['bike','Tu','Allora per l’ultima prova scelgo io.']
  ],choice:['Dove fai la prova?','Al molo con Gio','Al teatro con Vera']},
 {title:'Una bianca',place:'Via Roma',set:'terrace',time:'dawn',
  intro:'Dietro lo scontrino in lire c’è un disegno a matita.',
  shots:[
   ['ticket','Lia','Guarda sul retro. Cos’è quel rettangolo con quattro gambe?'],
   ['right','Tu','Un autobus. Lo disegnavo così alle elementari.'],
   ['left','Rino','Alle sei e dieci partiva il tuo pullman per la gita a Paestum.'],
   ['wide','Rino','Avevi paura che mi dimenticassi la merenda. Mi hai fatto battere lo scontrino.'],
   ['ticket','Tu','Pagata?'],
   ['left','Rino','Con duecento lire e un bottone. Il bottone ce l’ho ancora.']
  ]},
 {title:'Il resto',place:'Fratte',set:'shop',time:'dusk',
  intro:'Dopo l’ultimo giro potrai firmare per il furgone.',
  shots:[
   ['truck','Mimì','Il fianco l’ho riverniciato. Hai deciso il nome?'],
   ['right','Tu','Le sei e dieci. Lo scriviamo storto, come i tagli di papà.'],
   ['left','Vera',['Gio ha già fatto il primo ordine per la banchina.','Ho tenuto libero il piazzale vicino al teatro.']],
   ['key','Lia','Ho segnato tutte le quote. Controlla il conto prima di firmare.'],
   ['bike','Tu','Un ultimo giro con lo scooter, Lia. Dopo ti riporto le chiavi.']
  ]}
]
export const endings=[
 {title:'La prima infornata',place:'Stazione Marittima',set:'pier',time:'dawn',
  intro:'Ore 6.09. Rino è in fondo alla fila.',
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
   ['left','Rino','Al botteghino ho chiesto un posto in prima fila. Ho provato a pagare col bottone.'],
   ['right','Vera','Papà, il biglietto te l’avevo lasciato a nome tuo.'],
   ['ticket','Tu','Allora siamo pari. Una bianca, tagliata storta.']
  ]}
]
export function script(id,s){
 const scene=chapters[id]||endings[id-chapters.length]
 if(!scene)return null
 const decision=id===11?s.choices.filter(n=>n===2).length>=2:s.choices[id<5?0:1]===2
 return {...scene,shots:scene.shots.map(([camera,who,line])=>[camera,who,Array.isArray(line)?line[Number(decision)]:line])}
}
