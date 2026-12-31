import {itinerary} from './itinerari.js'
import {sequences,shortlist} from './percorsi.js'

const previews=new WeakMap()

// The addresses are fixed for the duration of a contract. Shuffle their
// lettering so that tapping A-B-C isn't a reliable way to solve the map.
export function menu(net,zone,index=0){
 if(!previews.has(net))previews.set(net,[])
 const list=previews.get(net)
 if(list[zone]?.index===index)return list[zone]
 const source=itinerary(net,zone,index+1)
 const doors=[...source.slice(1),...itinerary(net,zone,index+11).slice(1),...itinerary(net,zone,index+20).slice(1)]
 if((zone+index)%2)doors.reverse()
 const pool=shortlist(net,[source[0],...doors])
 const stops=pool?.stops??source
 const choices=pool?.choices??sequences(net,stops)
 if(!choices.length)return null
 const [best,second=best]=choices
 // Offer the express tip at a different door if the extra journey stays
 // achievable. No route changes the common cutoff, even mid-delivery.
 const alternative=choices.find(c=>c.order[0]!==best.order[0]&&c.seconds<=best.seconds*1.24)
 const urgent=(alternative||best).order[0]
 const limit=Math.ceil(Math.max(best.seconds*1.12,Math.min(second.seconds,best.seconds*1.32)))
 return list[zone]={choices,limit,urgent,stops,zone,index}
}

export function book(plan,choice){
 if(!plan?.choices.includes(choice))return null
 const {zone,index,limit,urgent,stops}=plan
 return {zone,index,limit,urgent,order:choice.order.slice(),
  stops:[stops[0],...choice.order.map(i=>stops[i])]}
}
