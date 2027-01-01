// Freeze the budget when the order is collected. Taking a different
// junction or asking the GPS for a waypoint never changes the deadline.
const lesson=r=>r.intro!==false&&r.zone===0&&!r.done
const maxOrientation=20,stockSpeed=21

// Follow the same legal links as the navigator. Stop as soon as the
// loop is too long for the allowance being evaluated.
function loop(exit,goal,remaining,maximum){
 let extra=exit.l-remaining,node=exit.b,turns=0
 while(node!==goal&&node.to&&extra<=maximum){
  if(Math.cos(node.to.dir-exit.dir)<.81)turns++
  exit=node.to;extra+=exit.l;node=exit.b
 }
 return node===goal&&extra<=maximum?{extra,turns}:null
}

// Allow for continuing straight past one turn in a district shift.
// A two-way street permits a standing U-turn. For a one-way exit, follow
// the existing GPS links and measure actual metres to the customer's door.
function missedTurn(r,pace,margin){
 if(!r.goal||!r.route?.length||r.daily||r.duo||r.zone>=7)return 0
 const minimum=stockSpeed*margin,maximum=stockSpeed*(margin+maxOrientation)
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
  // Skip small loops covered by the normal margin and excursions that
  // even a stock scooter at top speed cannot fit into the extra time.
  const detour=loop(exit,r.goal,remaining,maximum)
  if(detour&&detour.extra>minimum)longest=Math.max(longest,detour.extra)
 }
 return Math.min(maxOrientation,Math.max(0,Math.ceil(longest/pace-margin)))
}

// Short one-way loops already fit in the original margin. Keep the
// part actually needed to make it back, including bends on the return.
// A null result means every wrong exit allows a U-turn.
function spareTime(r,pace,margin){
 let remaining=0,spare=null
 for(let i=r.route.length-1;i>0;i--){
  const wanted=r.route[i]
  remaining+=wanted.l
  for(const exit of wanted.a.out){
   if(exit===wanted||exit.rev)continue
   if(!r.goal)return 0
   spare??=margin
   if(remaining<16)continue
   const detour=loop(exit,r.goal,remaining,stockSpeed*margin)
   if(!detour||detour.extra<=0)continue
   spare=Math.min(spare,margin-detour.extra/pace-detour.turns)
   if(spare<=0)return 0
  }
 }
 return spare===null?null:Math.floor(spare)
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
 const turns=Math.min(18,r.turns)
 const road=r.initial/pace+turns*(replay?1.55:1.75)+narrow/85
 // Both addresses must be reachable before the same deadline, even
 // if the rider visits the more distant one first.
 const driving=r.duo?.alt?r.duo.firstDrive:road
 const allowance=margin+(r.done===0?1:0)+(r.meet===r.done?4:0)
 // The first Centro route is entirely one-way. A missed turn by the
 // pier adds a 436 m loop before the rider can enter Via dei Mercanti.
 const centro=r.zone===1&&!r.roundIndex
 const orientation=centro&&!r.done?maxOrientation:missedTurn(r,pace,margin)
 const quoted=Math.ceil(driving+allowance+orientation)
 if(centro||orientation||r.duo||r.daily)return quoted
 // Trim only time left over on short district legs. Allow a 36 km/h
 // cruise, four seconds to launch and stop, a second per turn, time
 // to line up with a parking bay and the full alley allowance.
 const cruise=Math.ceil(r.initial/10+4+turns+(r.meet===r.done?2:0)+narrow/85)
 const trim=Math.floor(quoted*.15)
 const standard=!r.goal||!r.done||r.zone>=7?quoted:Math.min(quoted,Math.max(cruise,quoted-trim))
 if(!replay||r.bundle||r.intro||!route.length)return standard
 // Allow four seconds to start and stop, and one per two metres of
 // elevation change for climbing or braking on the descent. Where a
 // wrong exit is irreversible keep the full cornering time and one
 // second to choose the exit. Elsewhere allow a 54 km/h cruise.
 const goal=route.at(-1).b
 const height=goal&&r.ground&&Number.isFinite(r.y)?Math.abs(r.ground(goal.x,goal.z)-r.y):0
 const spare=spareTime(r,pace,margin)
 const drivingTime=spare===null?r.initial/15+turns+narrow/85:road+1
 const brisk=Math.ceil(drivingTime+4+(r.meet===r.done?2:0)+height/2)
 if(spare===null)return Math.min(standard,brisk)
 const cut=Math.min(trim,spare)
 return Math.min(standard,Math.max(brisk,quoted-cut))
}

// Only a fast collision needs recovery time. A kerb graze, a pothole
// and a near-stationary contact already cost speed and pizza quality.
export function impactDelay(r,value){
 if(r.free||lesson(r)||r.v<7||value<11)return 0
 const delay=(value>=19?3:value>=14?2:1)+(r.v>=17?1:0)
 // A pile-up already costs speed, heat and money. Keep the extra
 // seconds deducted from a running deadline within 10% of its budget.
 const remaining=Math.floor(r.limit/10)-(r.impactSeconds||0)
 return Math.min(delay,Math.max(0,remaining))
}

export function cooling(r,time){
 const elapsed=100*(1-time/r.limit)
 if(lesson(r))return Math.max(0,elapsed-42)
 // Keep the original curve for timed records and multi-box runs.
 // A regular order crosses the hot-tip threshold at nearly the same
 // point, but approaching it no longer multiplies the rate in one tick.
 const warm=.24*Math.max(0,elapsed-32)
 if(r.daily||r.cup||r.exam||r.bundle||r.stock)return warm+1.5*Math.max(0,elapsed-70)
 return warm+.021*Math.max(0,elapsed-57)**2
}

export function walkingTime(metres){
 return Math.round(.65*(6+Math.min(9,Math.sqrt(metres)*.5)))
}
