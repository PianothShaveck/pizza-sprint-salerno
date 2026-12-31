// Freeze the budget when the order is collected. Taking a different
// junction or asking the GPS for a waypoint never changes the deadline.
const lesson=r=>r.intro!==false&&r.zone===0&&!r.done
const maxOrientation=20

// Allow for continuing straight past one turn in a district shift.
// A two-way street permits a standing U-turn. For a one-way exit, follow
// the existing GPS links and measure actual metres to the customer's door.
function missedTurn(r,pace,margin){
 if(!r.goal||!r.route?.length||r.daily||r.duo||r.zone>=7)return 0
 const stock=21,minimum=stock*margin,maximum=stock*(margin+maxOrientation)
 let remaining=0,longest=0
 for(let i=r.route.length-1;i>0;i--){
  const approach=r.route[i-1],wanted=r.route[i]
  remaining+=wanted.l
  if(remaining<16)continue // already in the GPS arrival zone
  let exit=wanted,alignment=Math.cos(wanted.dir-approach.dir)
  for(const other of approach.b.out){
   const dot=Math.cos(other.dir-approach.dir)
   if(dot>alignment){exit=other;alignment=dot}
  }
  if(exit===wanted||exit.rev||alignment<Math.cos(Math.PI/6))continue
  let extra=exit.l-remaining,node=exit.b
  while(node!==r.goal&&node.to&&extra<=maximum){
   extra+=node.to.l
   node=node.to.b
  }
  // Skip small loops covered by the normal margin and excursions that
  // even a stock scooter at top speed cannot fit into the extra time.
  if(node===r.goal&&extra>minimum&&extra<=maximum)longest=Math.max(longest,extra)
 }
 return Math.min(maxOrientation,Math.max(0,Math.ceil(longest/pace-margin)))
}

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
 const pace=replay?14.1:13.5,margin=replay?10:11
 const road=r.initial/pace+Math.min(18,r.turns)*(replay?1.55:1.75)+narrow/85
 // Both addresses must be reachable before the same deadline, even
 // if the rider visits the more distant one first.
 const driving=r.duo?.alt?r.duo.firstDrive:road
 const allowance=margin+(r.done===0?1:0)+(r.meet===r.done?4:0)
 // The first Centro route is entirely one-way. A missed turn by the
 // pier adds a 436 m loop before the rider can enter Via dei Mercanti.
 const orientation=r.zone===1&&!r.roundIndex&&!r.done?maxOrientation:missedTurn(r,pace,margin)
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
