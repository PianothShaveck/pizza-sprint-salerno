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

// A reserved stop (story finale, night shift, etc.) can postpone a guest
// but cannot consume one. The delivery receipt commits the next interval.
export function cameo(deliveries,lastGuest=0){
 if(!Number.isSafeInteger(deliveries)||deliveries<0)return -1
 const next=Math.max(0,(lastGuest?lastGuest+32:8)-deliveries)
 return next<3?next:-1
}
// Original parody. The premise comes from this box, not the previous leg.
export function lineFor(bill,count,order,damage=0){
 if(damage>=14&&damage>100-bill.quality-damage)return ['Mi spiega chi ha scavato il Trincerone nella mia pizza?',
  ['Una buca…','Mi dia la via. La buca la chiudiamo. Il cartone pure.'],
  ['Ho frenato','E il condimento, in piena autonomia, ha proseguito.']]
 if(bill.quality<85)return ['Giovanotto, io avevo ordinato una pizza calda. Le risulta?',
  ['È tiepida…','Tiepida è la mia solidarietà. Questa è una mattonella di Vietri.'],
  ['C’era traffico','E lei per consegnare una pizza ha fatto la processione di San Matteo?']]
 if(order==='Calzone')return ['Questo sarebbe un calzone? A me pare il plastico del Crescent.',
  ['È il ripieno','Il ripieno? Per questa cubatura ci vuole il piano regolatore.'],
  ['Lo apro io?','Fermo! Prima inauguriamo la piazza.']]
 if(count%3===1)return ['Abbiamo un fatto gravissimo. Lei è arrivato in anticipo.',
  ['Mi scusi','Mi ha tolto il piacere di protestare. Una scorrettezza inaudita.'],
  ['È un problema?','Per me no. Per gli altri, da domani, sì.']]
 if(count%3===2)return ['Un momento. Quest’opera di straordinaria bellezza va inaugurata.',
  ['Taglio il nastro?','Lei taglia la pizza. Il nastro lo taglio io. Non facciamo confusione.'],
  ['Facciamo la foto?','Si sposti un poco. Lei mi copre l’opera e l’opera mi copre la cravatta.']]
 return ['Prima di aprire il cartone, un’operazione di trasparenza. Quante fette?',
  ['Quattro','Due a me. Le altre due al sottoscritto, in qualità di privato cittadino.'],
  ['Sei','Sei? Le avevo chiesto una pizza, non un piano di lottizzazione!']]
}
