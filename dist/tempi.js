// Freeze the budget when the order is collected. Taking a different
// junction or asking the GPS for a waypoint never changes the deadline.
const lesson=r=>r.intro!==false&&r.zone===0&&!r.done
export function deliveryLimit(r){
 if(r.free)return Infinity
 if(lesson(r))return Math.round(27+r.initial/9.3+Math.min(18,r.turns)*2.7)
 // In Sprint, roundIndex selects the menu from the day's seed. It
 // doesn't mean that a rider has already completed this route.
 const replay=!r.daily&&r.roundIndex>0
 // Past a narrow stretch the player may have to follow traffic for
 // several seconds before finding a safe place to pass.
 let narrow=0
 const route=r.route||[],first=route[0]
 for(const e of route)if(e.w<5.4)narrow+=e.l
 if(first?.w<5.4)narrow-=first===r.e?r.s:r.e.l-r.s
 const road=r.initial/(replay?14.1:13.5)+Math.min(18,r.turns)*(replay?1.55:1.75)+narrow/85
 // Two addresses can be visited in either order. The estimate already
 // used to price this leg includes the longer of the two approaches.
 const driving=r.duo?.alt?(r.duo.firstLimit-24)*.67:road
 const allowance=(replay?10:11)+(r.done===0?1:0)+(r.meet===r.done?4:0)
 // The first Centro route is entirely one-way. A missed turn by the
 // pier adds a 436 m loop before the rider can enter Via dei Mercanti.
 const orientation=r.zone===1&&!r.roundIndex&&!r.done?20:0
 return Math.ceil(driving+allowance+orientation)
}

// Only a fast collision needs recovery time. A kerb graze, a pothole
// and a near-stationary contact already cost speed and pizza quality.
export function impactDelay(r,value){
 if(r.free||lesson(r)||r.v<7||value<11)return 0
 return (value>=19?3:value>=14?2:1)+(r.v>=17?1:0)
}

export function cooling(r,time){
 const elapsed=100*(1-time/r.limit)
 if(lesson(r))return Math.max(0,elapsed-42)
 // Mild cooling starts on the way, then speeds up in the final third.
 // A quick, clean ride still qualifies for the 85% hot tip.
 return .24*Math.max(0,elapsed-32)+1.5*Math.max(0,elapsed-70)
}

export function walkingTime(metres){
 return Math.round(6+Math.min(9,Math.sqrt(metres)*.5))
}
