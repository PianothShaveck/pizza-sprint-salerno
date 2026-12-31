// Fictional customers on public roads around the mapped sites. Keep the
// stops outside the buildings and within the drivable component.
export function nightOrders(net){
 return [[5141.7,2560.1],[5667.8,2367.5],[6573.7,2391.6],[7732.5,2176.1]].map(net.near)
}
const night=[
 ['Ruggi · Infermiera','Marinara','Una fetta ora e una quando finisco il turno.','Mi sa che la riscaldiamo in reparto.'],
 ['Pattuglia · San Leonardo','Diavola','Ci siamo dati il cambio giusto in tempo!','Se aspettavo un po’, smontavo dal turno.'],
 ['Fuorni · Agente di turno','Bufalina','La dividiamo con i colleghi del carcere.','Arrivata! Tengo la fetta più calda per il collega.']
]
export function nightClient(i){
 const [name,order]=night[i]
 return {name,order,variant:16+i,night:true}
}
export const nightLine=(i,hot)=>night[i][hot?2:3]
export function nightJob(r){
 if(r.done===0)return {kind:'express',label:'Calda ≥85%',prize:250,help:'Consegna almeno all’85% di qualità.'}
 if(r.done===1)return {kind:'precision',label:'Stop entro 6 m',prize:250,target:6,help:'Ferma lo scooter nel cerchio interno.'}
 return {kind:'clean',label:'Senza urti',prize:300,help:'Evita gli urti fino a Fuorni.'}
}

// No roll on restart. The cameo is the same until the delivery registers.
// Count eligible arrivals, including subsequent launches on a new day.
export function cameo(deliveries){
 if(!Number.isSafeInteger(deliveries)||deliveries<3)return -1
 const next=(8-deliveries%33+33)%33
 return next<3?next:-1
}
export function lineFor(bill,count){
 if(bill.quality<50)return ['Questa è una pizza o la mappa del traffico?',
  ['C’erano lavori','I lavori sono finiti. Sul cornicione.'],
  ['È un calzone…','Allora abbiamo inventato il calzone a fisarmonica.']]
 if(bill.quality<85)return ['Senta, ma la mozzarella è venuta a piedi?',
  ['Col traghetto','Ecco perché sa di mare!'],
  ['Col regionale','Quindi, tutto sommato, siamo in anticipo.']]
 return count%2?['Una questione delicata. Quante foglie di basilico?',
  ['Due','Una per me. L’altra la inauguriamo domattina.'],
  ['Le ho contate','Benissimo. La nomino assessore al basilico.']]:
  ['Lei pretende che io divida questo capolavoro?',
   ['Otto fette','Perfetto. Otto fette per una persona.'],
   ['La tenga intera','Una decisione finalmente unanime!']]
}
