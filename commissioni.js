import {zones} from './corsa.js'
import {fromKitchen} from './itinerari.js'
import {loadStack} from './maxi.js'
import {cast} from './copione.js'
import {crossroads} from './diario.js'

// The coordinates locate the pickup neighbourhood. Doors are selected on
// directed roads, not at a building centroid or inside a pedestrian area.
const kitchens={
 Lungomare:[0,219,-740],Roma:[1,-333,-917],Duomo:[1,-22,-1099],Verdi:[1,-639,-1021],
 Crescent:[0,-568,-844],Porto:[0,-648,-475],Martucci:[1,-650,-1341],Tasso:[1,673,-1184],
 Vestuti:[5,859,-1072],Stazione:[0,1017,-538],Fratte:[5,1347,-1511],Irno:[5,1296,-1407],
 Ghirelli:[5,1359,-1973],Pinocchio:[5,1278,-1731],Manzo:[6,2206,-929],Belvedere:[6,2576,-1269],
 Torrione:[2,1196,-273],Marconi:[2,2345,387],Carnale:[2,1653,-88],Pastena:[3,2775,713],
 Carrara:[3,2852,542],Monterisi:[3,3359,772],Mercatello:[3,3602,1387],Parco:[3,3913,1197],
 Arbostella:[4,4518,1952],Arechi:[4,5258,2799],Marina:[4,5274,3047],Cinema:[4,5084,2450]
}
// A chapter has three errands and a closing shift. The last customer
// carries part of the story even if the optional target was missed.
const book=[
 [
 ['Il grembiule di Lia','Lungomare','hot','','','Lia','Dopo il turno vieni al Nettuno. La brioche col gelato la offro io.'],
 ['Gli scatoloni','Roma','close','table','','Rino','Ho ritrovato il grembiule di tua sorella. Vera ci teneva le matite.'],
 ['Cotto e mangiato','Crescent','order','','dusk','Vera','Passi da papà? Digli che dopo le prove scendo io ad aiutarlo.'],
 ['La serranda','Duomo','clean','','dusk','Lia','A Fratte c’è un furgone in vendita. Mimì prende il vostro forno in cambio.']
 ],[
 ['Un cerchio da sedici','Fratte','close','','','Mimì','Di cerchi ne ho due. Uno è più rotondo dell’altro.'],
 ['Cambio alla cassa','Irno','hot','double','','Lia','Mimì ha trovato il libretto. Dice che il primo proprietario lo conosci.'],
 ['La tinta giusta','Ghirelli','curve','','','Vera','Il rosso lo riconosco. È quello delle nostre sedie.'],
 ['Una teglia al molo','Porto','hot','table','dusk','Gio','Te la riporto lavata, promesso. Ci scrivo il mio nome sotto.']
 ],[
 ['Prove sul mare','Carnale','order','double','dusk','Vera','Ti ho messo due biglietti nella tasca del giubbotto.'],
 ['Fuori dal bar','Marconi','chain','','','Gio','Prima di imbarcarmi passo sempre al Marconi. Domani ti va un caffè?'],
 ['La pausa breve','Torrione','fast','table','','Lia','La prossima volta vieni a sederti anche tu.'],
 ['Niente graffi','Carrara','stack','maxi','','Vera','Ho scattato una foto alle lettere sul furgone. Le riconosci?']
 ],[
 ['Banco ricambi','Pinocchio','clean','','rain','Mimì','Il pezzo è suo. A Fratte lo tenevano ancora in magazzino.'],
 ['Il doppio fondo','Irno','hot','double','','Gio','Sotto la tovaglia ho trovato delle foto. Tuo padre coi capelli!'],
 ['Il pranzo dei meccanici','Fratte','stack','maxi','','Mimì','Il motore è partito al primo colpo. Fuori dall’officina mi è morto di nuovo.'],
 ['Le due iniziali','Ghirelli','close2','','dusk','Rino','La M l’ho incisa io. Lui non sapeva scrivere sulla lamiera.']
 ],[
 ['Senza fretta','Manzo','gentle','','','Rino','Se scaldi il vaso col motore, ti ritrovi il sedile pieno di pasta.'],
 ['Prima dell’acquazzone','Belvedere','hot','double','rain','Vera','Dalla finestra si vede il porto solo a metà.'],
 ['Sul tornante','Tasso','curve','','','Mimì','Dopo il primo tornante senti che profumo? È il finocchietto.'],
 ['Il vaso buono','Manzo','clean2','maxi','dusk','Rino','Ha fatto le bolle. Domani alle quattro aspetto una foto.']
 ],[
 ['La batteria','Mercatello','close2','','rain','Mimì','Tieni la torcia. Quella a manovella. Le pile le ha finite mio nipote.'],
 ['Torce sul prato','Parco','order','table','rain','Gio','Il piccolo crede che sia un campeggio. Gli lascio la torcia.'],
 ['Scorte di farina','Monterisi','stack','maxi','rain','Lia','Ho portato i sacchi di farina al piano di sopra. Sotto entra acqua.'],
 ['Cambio al Ruggi','Arechi','hot','night','rain','Gio','Al Ruggi le hanno tagliate in sei. È uscito uno spicchio pure per me.']
 ],[
 ['La prima fila','Lungomare','chain','','','Vera','Dopo le prove ci vediamo all’angolo con via Velia. Porta anche papà.'],
 ['Tavoli da piegare','Crescent','close2','table','','Gio','Siamo arrivati con sei sedie. Ora ne conto trentasette.'],
 ['Giù dalla collina','Martucci','curve','','','Rino','Vengo a piedi. Lasciami il posto vicino al muro.'],
 ['Un metro di pizza','Stazione','stack2','maxi','dusk','Mimì','Ho rimesso i sedili. Anche il tuo, stavolta davanti.']
 ],[
 ['Gli arrivi','Stazione','fast','double','','Lia','Treno in anticipo. Quando ricapita?'],
 ['La comitiva','Vestuti','hot3','table','rain','Vera','Quello col cappotto è qui da stamattina. Aspetta te.'],
 ['Un cambio di binario','Torrione','close2','double','','Gio','Con una valigia così piccola io andrei fino a Vietri.'],
 ['A motore basso','Stazione','gentle','','dusk','Rino','Ho preso due caffè. Se hai tempo, siediti un minuto.']
 ],[
 ['Il primo assaggio','Pastena','order2','double','','Rino','Troppo sale. Un altro pezzetto, per essere sicuri.'],
 ['L’angolo del forno','Carrara','curve2','','dusk','Mimì','Ho girato il mattone. Ora controlla il bordo a destra.'],
 ['La brace','Mercatello','hot3','maxi','','Lia','Hai tenuto da parte i pezzi bruciati? Sono i miei preferiti.'],
 ['La prova del padre','Marconi','quality','','','Rino','Il bordo scrocchia proprio come quello che facevo io. Me ne lasci un pezzo?']
 ],[
 ['Al fischio finale','Arechi','fast','table','dusk','Gio','Da fuori l’Arechi ho sentito il boato prima che segnassero alla radio.'],
 ['Terzo tempo','Arbostella','chain3','double','','Lia','Cinque persone, mi avevano detto. Sono venuti pure quelli della panchina.'],
 ['La fila al botteghino','Cinema','stack2','maxi','dusk','Vera','Abbiamo finito i numeri. Sto dando i tappi delle bottiglie.'],
 ['La prova all’alba','Porto','hot3','','','Gio','Se apri qui, porto la vecchia campana della nave.']
 ],[
 ['Carta carbone','Roma','close3','','rain','Vera','Vedi le ruote quadrate? Le facevi pure sul diario di scuola.'],
 ['L’autobus delle sei','Tasso','order2','double','','Gio','Ti ricordi? Eri sempre quello che cantava davanti.'],
 ['Una scatola di latta','Duomo','tips','','','Rino','Ci tenevo il resto. Ora mettici le mance, prima che finiscano in lavatrice.'],
 ['Duecento lire','Verdi','clean2','table','dusk','Rino','Rosso, con quattro buchi. Mi mancava dalla camicia buona.']
 ],[
 ['L’ultima mano','Fratte','quality','maxi','','Mimì','Vera ha fatto la prova su un cartone. Sul furgone la vuole gialla.'],
 ['Una corsa per Lia','Irno','chain3','double','rain','Lia','Ti ridò la prima mancia. L’avevi lasciata sul bancone.'],
 ['A porte aperte','Ghirelli','close3','','dusk','Vera','Ho fatto una copia delle chiavi. Una per ciascuno.'],
 ['Consegna le chiavi','Pinocchio','hot','home','dusk','Mimì','Ho lasciato il pieno. Per il viaggio di ritorno guidi tu.']
 ]
]
const alternative={
 1:['La compagnia del Verdi','Verdi','close','table','dusk','Vera','La teglia è in portineria al Verdi. Vuota, figurati.'],
 5:['Al buio in sala','Martucci','clean2','maxi','rain','Vera','Abbiamo provato a memoria e mangiato con la luce dei telefoni.'],
 9:['Un banco in platea','Verdi','order2','maxi','dusk','Vera','Finito il bis ci siamo divisi la pizza sul muretto della Villa.']
}

const goals={
 hot:['2 pizze calde · ≥85%','stopsHot',2],hot3:['3 pizze calde · ≥85%','stopsHot',3],
 clean:['Una tratta senza danni','clean',1],clean2:['2 tratte senza danni','clean',2],
 curve:['Una piega ≥18 km/h','curves',1],curve2:['2 pieghe ≥18 km/h','curves',2],
 chain:['Serie ×2','bestChain',2],chain3:['Serie ×3','bestChain',3],
 tips:['10 € di mance','tips',1000],
 order:['Una richiesta del cliente','jobsWon',1],order2:['2 richieste dei clienti','jobsWon',2],
 close:['Uno stop entro 6 m','stopsClose',1],close2:['2 stop entro 6 m','stopsClose',2],close3:['3 stop entro 6 m','stopsClose',3],
 stack:['Una Maxi intatta','maxiSafe',1],stack2:['2 Maxi intatte','maxiSafe',2],
 quality:['Media almeno 85%','pts',255],gentle:['Senza turbo né urti','gentle',1],
 fast:['Entro il tempo indicato','seconds',1]
}
export const kinds={table:'Ultima sosta doppia',maxi:'Maxi in prestito',double:'Doppia · scegli l’ordine',night:'Fino al Ruggi',home:'Ritorno in officina'}
export function commission(s,i,j){
 const fork=crossroads.indexOf(i)
 const row=j===3&&s.choices[fork]===2?alternative[i]:book[i][j]
 const [name,start,goal,kind,sky,who,line]=row
 const [zone,x,z]=kitchens[start]
 const [label,stat,target]=goals[goal]
 const seconds=i===2?82:i===7?105:68
 return {i,j,zone,x,z,name,start,goal,kind,sky,stat,target,seconds,
  allowance:i<2?5:i<4?3:0,
  label:kind==='double'&&goal==='order2'?'Prima richiesta e Doppia':goal==='fast'?'Concludi entro '+seconds+' s':label,
  contact:{name:who,line,variant:cast[who].id},index:4*i+j+1}
}
export function objective(job,r){
 const {stat,target,seconds}=job
 const value=stat==='gentle'?Number(!r.turbos&&!r.crashes):stat==='seconds'?Number(r.seconds<=seconds):r[stat]
 const progress=stat==='tips'?(value/100).toFixed(2).replace('.',',')+' €':
  stat==='gentle'?value?'✓':'×':stat==='seconds'?Math.ceil(r.seconds)+' s':
  stat==='pts'?Math.floor(value/Math.max(1,r.done))+'%':Math.min(value,target)+'/'+target
 return {won:value>=target,progress}
}
// Share the already visible request slot. Separate elapsed time from
// the countdown for this address and never imply a zero grade before
// the first delivery. Once lost, a delicate run cannot be recovered.
export function goalDisplay(job,r){
 const {won,progress}=objective(job,r)
 if(job.stat==='seconds')return {label:'Tempo giro',value:Math.ceil(r.seconds)+' / '+job.seconds+' s',state:won?'active':'lost'}
 if(job.stat==='gentle'&&!won){
  const reason=r.turbos&&r.crashes?'Turbo e urti':r.turbos?'Turbo usato':r.crashes===1?'Un urto':r.crashes+' urti'
  return {label:'Obiettivo perso',value:reason,state:'lost'}
 }
 return {label:job.label,value:job.stat==='pts'&&!r.done?'—':progress,
  state:won&&job.stat!=='gentle'?'won':'active'}
}
// At the parking decision the walk already has a known duration and
// grade. Warn only if this choice alone rules out the stated objective.
export function parkingOutcome(job,r,{pay,walk,report}){
 if(!job?.stat||!walk)return ''
 const left=3-r.done-pay.boxes
 const action=report?'Segnalando':'A piedi'
 switch(job.stat){
  case 'seconds':
   if(r.seconds<=job.seconds&&r.seconds+walk.delay>job.seconds)return action+' superi '+job.seconds+' s'
   break
  case 'pts':
   if(r.pts+left*100+pay.quality*pay.boxes>=job.target&&r.pts+left*100+walk.quality*walk.boxes<job.target)
    return action+' la media scende sotto l’85%'
   break
  case 'stopsHot':
   if(pay.hot&&!walk.hot&&r.stopsHot+left<job.target&&r.stopsHot+left+pay.boxes>=job.target)
    return action+' perdi l’obiettivo di calore'
   break
  case 'tips':
   if(left===0&&r.tips+pay.tip>=job.target&&r.tips+walk.tip<job.target)
    return action+' non arrivi a 10 € di mance'
   break
  case 'jobsWon':{
   const remaining=left-Number((!!r.table||job.kind==='double')&&left===2)
   if(pay.extra&&!walk.extra&&r.jobsWon+remaining===job.target-1)
    return action+' perdi l’ultima richiesta utile'
  }
 }
 return ''
}
export function kitchenShift(s){
 const [zone,x,z]=kitchens[s.owned===1?'Porto':'Verdi']
 const index=s.shifts+57
 return {zone,x,z,index,own:true,name:'Le sei e dieci',sky:['','dusk','','rain'][index%4],
  kind:['table','','double','maxi'][index%4],label:'+1 € per pizza calda'}
}
// The last customer of an invitation becomes a local pickup on later nights.
// The first trip has a fixed approach, so a failed run can be learned.
const invitations=[
 ['Prima dell’imbarco','Concordia','hot','','dusk','Gio',
  'Passamele da qui. Stavolta ho contato anche quello che tiene la cima.',
  [[219.4,-778.4],[-27.4,-875.8],[355.7,-683.5],[857.5,-436.9]]],
 ['Le prove del coro','Duomo','clean2','','','Vera',
  'Li senti? Finché non viene bene quell’attacco, qui non si cena.',
  [[-721.3,-932.5],[-324.5,-908.2],[-258.4,-1045.2],[-22.4,-1098.7]]],
 ['Sotto la Carnale','Torrione','close2','','','Lia',
  'Me ne tengo una fetta. Il resto lo porto ai ragazzi che tirano su le barche.',
  [[2352.9,392.2],[2140.5,89.6],[1922.7,100.5],[1653.3,-88.3]]],
 ['Festa al parco','Mercatello','stack2','maxi','dusk','Rino',
  'Ti ricordi quando bastava una Maxi per tutti? Adesso vengono anche i figli.',
  [[3022.6,639.5],[3362.5,1007.3],[3758.3,1140.9],[3904,1216.4]]],
 ['Il pullman dei tifosi','Arechi','fast','table','','Gio',
  'Ci hanno aspettato. Ora vedi se riesci a farli stare zitti per una fetta.',
  [[4463.3,2225.9],[5184.7,2382.6],[5257.5,2799.9]]],
 ['Dietro le quinte','Ghirelli','gentle','table','rain','Vera',
  'Piove anche dietro il palco. Appoggiale sul pianoforte, qui è asciutto.',
  [[1511.9,-1487.8],[1387.3,-1593.9],[1348.5,-1969.8]]],
 ['La cena in terrazza','Casa Manzo','order2','','dusk','Mimì',
  'Ho spento la luce in terrazza. Vieni a vedere che effetto fanno le navi di notte.',
  [[1853.3,-436.4],[1958.6,-694.9],[2225.6,-978.7],[2576.2,-1269.8]]]
]
export function localShift(s,zone){
 if(!s.owned||!Number.isInteger(zone)||!invitations[zone])return null
 const [title,place,first,service,weather,who,line,route]=invitations[zone]
 const visits=s.regulars[zone],regular=visits>0
 const index=1000+zone+visits*7
 const [x,z]=route.at(-1)
 const kind=regular?['','maxi','double','table'][(visits+zone)%4]:service
 // A four-service rotation must not lock one service to one kind of
 // weather forever. Keep the conditions fixed until the job is won.
 const sky=regular?['','dusk','','rain',''][(zone+visits)%5]:weather
 const cycle=Math.floor((visits-1)/4)
 const goal=regular?kind==='table'?['hot','quality','close2'][cycle%3]:
  kind==='double'?'close2':kind==='maxi'?['stack2','quality','stack2'][cycle%3]:
  ['quality','clean2','order2','tips','hot'][cycle%5]:first
 const [label,stat,target]=goals[goal],seconds=100
 return {index,zone,x,z,own:true,local:true,regular,visits,kind,sky,goal,stat,target,seconds,
  name:regular?'Giro · '+place:title,start:place,
  label:goal==='fast'?'Concludi entro '+seconds+' s':label,
  contact:regular?null:{name:who,line,variant:cast[who].id}}
}
export function closeKitchen(s,job,r){
 if(!s.owned||!job.own||r.done!==3)return null
 s.shifts++
 if(!job.local)return null
 const won=objective(job,r).won,first=won&&!s.regulars[job.zone]
 if(won)s.regulars[job.zone]=Math.max(s.regulars[job.zone],job.visits+1)
 return {first,won}
}
// For these closing shifts the place in the dialogue is the destination.
// Only the customers are pinned. The rider still decides how to get there.
// A tavolata has two addresses, the second takes both remaining boxes.
const appointments={
 8:{
  Porto:[[26,-855.2],[-670.5,-986.1],[-648.4,-475.4]],
  Verdi:[[240.8,-731.2],[-263.6,-914.5],[-638.8,-1021]]
 },
 20:{Manzo:[[3147.2,-1235.8],[2782.9,-1312.3],[2493.9,-1185.2],[2206,-928.7]]},
 24:{
  Arechi:[[5185.6,2625.8],[5645,2331.7],[5886.3,2497.8],[5776.4,2239.6]],
  Martucci:[[484.7,-1128.2],[72.4,-1331],[-377.2,-1288.3],[-651.5,-1343.3]]
 },
 32:{Stazione:[[1305.8,-640],[1146.4,-481.1],[736.7,-592.2],[1016.9,-537.8]]},
 36:{Marconi:[[3400.2,1166.3],[3123.3,779.5],[2712.2,584.8],[2352.9,392.2]]},
 40:{
  Porto:[[-568.2,-844.1],[-370.9,-903.8],[-476.6,-1000.5],[-648.4,-475.4]],
  Verdi:[[251.9,-1307.2],[-53.6,-1176.3],[-348.7,-1053.4],[-638.8,-1021]]
 }
}
// Both orders of the last two stops must be viable on one-way streets.
// These seeds were checked against twoDoors. Selecting a known route
// avoids running repeated city-wide shortest-path searches on the phone.
const doubleRoutes=[
 [2200,2226,2278,2291,2304,2499,2525,2642], // Concordia
 [2201,2214,2279,2305,2513,2526,2552,2617], // Duomo
 [2202,2228,2306,2358,2397,2410,2475,2540], // Carnale
 [2203,2229,2255,2294,2398,2476,2489,2502], // Mercatello
 [2204,2230,2243,2256,2269,2477,2542,2555], // Arechi
 [2218,2257,2270,2283,2296,2309,2322,2413], // Ghirelli
 [2206,2258,2271,2284,2362,2388,2401,2440], // Casa Manzo
 [2456,2495,2508,2534,2547,2651,2664,2716], // Porto
 [2366,2444,2522,2561,2600,2626,2691,2704]  // Verdi
]
function doubleSeed(job){
 if(!job.own)return ({6:32,14:40,18:31,31:44,33:46,42:55})[job.index]??job.index
 const list=doubleRoutes[job.local?job.zone:job.x===kitchens.Porto[1]?7:8]
 return list[Math.floor((job.local?job.visits:job.index)/4)%list.length]
}
export function routeFor(net,job){
 if(job.local&&!job.regular)return invitations[job.zone][7].map(net.near)
 const appointment=appointments[job.index]?.[job.start]
 if(appointment)return appointment.map(net.near)
 if(job.kind==='home')return [[1278,-1731],[1359,-1973],[1296,-1407],[1347,-1511]].map(net.near)
 if(job.index===1)return zones[0].slice(1).map(net.near)
 const seed=job.kind==='double'?doubleSeed(job):job.index
 return fromKitchen(net.near([job.x,job.z]),0x610d+seed*997,seed)
}
export function startCommission(r,job,stops,lesson,guestStop=-1){
 r.roundIndex=job.index
 r.offerDouble=job.kind==='double'
 r.tableOrder=job.kind==='table'
 r.intro=job.index===1&&lesson
 r.guestStop=r.intro||job.kind==='night'||job.kind==='home'||r.tableOrder?-1:guestStop
 r.patrolShift=job.kind==='night'||job.index%5===0
 r.storyJob=job
 r.reset(job.zone,false,null,stops)
 if(job.kind==='maxi')loadStack(r)
}


// A regular will notice the box in front of them. A poor delivery still
// pays according to the same receipt and never erases a chapter.
const cold={
 Rino:'Passamela. Vedi qui? È scivolato tutto da una parte. Si recupera.',
 Vera:'Ho già girato la scatola. Puoi chiamarla una pizza a mezzaluna.',
 Gio:'Ne ho viste di onde. Ma questa che mare ha preso?',
 Mimì:'Stavolta ci vuole il cric pure per la pizza.',
 Lia:'Alla prossima curva piegati tu. La pizza lasciala dritta.'
}
export function answer(who,bill,r){
 if(r.road?.helped)return 'Ho saputo che ti sei fermato a dare una mano. Hai fatto bene.'
 if(bill.quality<45)return cold[who.name]||who.line
 return who.line
}
