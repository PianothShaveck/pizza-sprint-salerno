// A short, optional racing line. Follow the street under the wheels, not
// the route to a customer. Never consume a random draw from traffic.
const {abs,cos,hypot,min}=Math
const close=(p,q,d)=>abs(p.x-q.x)<d&&abs(p.z-q.z)<d&&(p.x-q.x)**2+(p.z-q.z)**2<d*d

function layout(r,ahead,start,spacing,side,lesson){
 let edge=r.e,base=-r.s
 const marks=[]
 for(let i=0;i<3;i++){
  const position=lesson?[72,132,174][i]:start+i*spacing
  for(let steps=0;position>base+edge.l;steps++){
   base+=edge.l
   const next=ahead(edge)
   if(steps>24||!next||next.w<5.4||cos(next.dir-r.e.dir)<.946)return null
   edge=next
  }
  const lane=lesson?[-1.58,.74,2.38][i]:side*(i===1?-1:1)*min(1.7,edge.w*.239)
  const s=position-base
  const p={x:edge.a.x+s*edge.dx-lane*edge.dz,z:edge.a.z+s*edge.dz+lane*edge.dx,
   kind:'slice',dir:edge.dir,hit:false}
  if(!lesson){
   if(r.goal&&close(r.goal,p,42)||r.duo?.alt&&close(r.duo.alt,p,42))return null
   if(r.net.lights?.reserved(p))return null
   if(r.events.some(q=>close(q,p,q.kind==='bonus'||q.kind==='turbo'?9:14)))return null
   // Occupied tarmac is never an invitation to dodge across traffic.
   if(r.cars.some(c=>close(c,p,8)))return null
  }
  marks.push(p)
 }
 return marks
}

export function prepareLine(r,ahead,first,lesson){
 if(first){r.line=null;r.lineAfter=r.odometer}
 if(r.line||r.odometer<r.lineAfter||r.wrong||r.e.w<5.4||cos(r.heading-r.e.dir)<.9)return
 if(lesson&&!first||!lesson&&r.range<141)return
 const side=(r.e.a.i+r.done+r.roundIndex)%2?-1:1
 for(const start of [50,73,95]){
  const marks=layout(r,ahead,start,32,side,lesson)
  if(!marks)continue
  for(const p of marks)p.id=++r.serial
  r.line={marks,next:0,at:r.odometer,limit:lesson?199:start+90}
  return
 }
}

export function rideLine(r){
 const line=r.line
 if(!line)return
 const p=line.marks[line.next]
 if(!p||r.odometer-line.at>line.limit||r.blockedCredits){
  r.line=null
  r.lineAfter=r.odometer+(p?35:100)
  return
 }
 const x=p.x-r.x,z=p.z-r.z
 if(x*x+z*z<1.46){
  p.hit=true
  const count=++line.next,full=count===3
  const amount=full&&!r.free?100:0
  if(full){
   r.bag+=amount;r.charge=1;r.trios++;
   if(!r.cool&&r.chain)r.chainTime=Math.max(r.chainTime,r.chainLimit)
  }else r.charge=Math.min(1,r.charge+.12)
  r.emit('collect',{kind:'slice',count,amount,chain:r.chain})
 }else if(hypot(x,z)<13&&x*Math.sin(p.dir)-z*cos(p.dir)<-2.4){
  r.line=null;r.lineAfter=r.odometer+50
 }
}
