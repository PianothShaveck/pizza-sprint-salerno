import {STOP_RADIUS} from './ordini.js'

// Use the physical distance when a custom GPS pin is active. The routed
// distance can still refer to the pin or the other door of a double.
export function missedStop(ride){
 const alt=ride.done===1&&ride.duo?.alt
 const near=Math.min(ride.range,alt?Math.hypot(alt.x-ride.x,alt.z-ride.z):Infinity)
 if(!Number.isFinite(near))return ''
 if(near<=STOP_RADIUS)return ride.v>=1.6?'Frena fino a fermarti nel cerchio':'Sosta incompleta nel cerchio'
 if(near<60||ride.waypoint||alt)return 'Cliente a '+metric(near)
 return 'Alla consegna · '+metric(Number.isFinite(ride.left)&&ride.left>=near?ride.left:near)
}

const lines={
 film:'M3 3h18v18H3zM7 3v18M17 3v18M3 8h4m10 0h4M3 16h4m10 0h4M7 12h10',
 check:'M4 13l5 5L20 6',
 trophy:'M6 3H18V8C18 17 6 17 6 8ZM6 5H2Q2 12 7 11M18 5H22Q22 12 17 11M12 15V19M7 21H17M10 19H14',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 chat:'M20 17H10l-6 4v-5q-2-1-2-3V7q0-4 4-4h12q4 0 4 4v7q0 2-2 3ZM7 10h.2M12 10h.2M17 10h.2',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM17 7l-3 7-7 3 3-7ZM10 10l4 4',
 teleport:'M6 17c-5 1-5 4 6 4s11-3 6-4M12 17V2m-5 5 5-5 5 5M4 13V9m16 4V9',
 crowd:'M14 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM4 20v-2a7 5 0 0 1 14 0v2H4M18 5a3 3 0 0 1 0 6m1 3q4 1 3 6',
 car:'M3 17V11L6 5H18L21 11V17H3ZM3 11H21M6 14H8M16 14H18M5 18V20M19 18V20',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6',
 slice:'M3 6Q12 0 21 6L12 22ZM5 9Q12 5 19 9M10 11h.5M14 13h.5',
 picture:'M3 4h18v16H3ZM3 16l5-5 4 4 4-6 5 7M7 8h.1',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 music:'M9 18V5l12-2v13M9 10l12-2M9 18a3 3 0 1 1-3-3h3M21 16a3 3 0 1 1-3-3h3',
 spanner:'M20 5l-4 4-2-2 4-4a6 6 0 0 0-7.9 7.5L3 17.6a2.4 2.4 0 0 0 3.4 3.4l7.2-7.2A6 6 0 0 0 20 5Z',
 box:'M3 7l9-5 9 5v11l-9 4-9-4ZM3 7l9 5 9-5M12 12v10M8 5l9 5v4',
 enlarge:'M4 10V4h6M4 4l5 5m5 11h6v-6m0 6-5-5M4 15v5h5m6-16h5v5',
 gesture:'M4 10l-2 2 2 2M2 12h5m13-2 2 2-2 2m2-2h-5M10 15V4a2 2 0 0 1 4 0v9l3 2v3l-2 4H9l-3-4a2 2 0 0 1 3-2l1 1',
 wheel:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM9 3l2 2m4 14 2 1m3-13-2 2M5 15l-2 2',
 brake:'M18 5a9.5 9.5 0 1 0 1.8 12M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 6v.1M6 12v.1M12 18v.1M19 6h3v9h-3z',
 engine:'M3 18a10 10 0 1 1 18 0ZM12 14l5-6M5 13h1m1-5 1 1m4-4v1',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5 20 20M4 20l1.5-1.5m13-13L20 4',
 sunset:'M2 16h20M6 20h12M6 16a6 6 0 0 1 12 0M12 2v3M2 7l2 2M22 7l-2 2',
 moon:'M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z',
 
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 pin:'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6',
 fullscreen:'M9 4H4v5M15 4h5v5M4 15v5h5m6 0h5v-5',
 minimize:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
 rain:'M6 14H5a4 4 0 1 1 1-8 6 6 0 0 1 11 1 4 4 0 1 1 1 7h-1M8 16l-2 4m7-5-3 7m8-6-2 4',
 swap:'M4 7h15l-4-4m4 4-4 4M20 17H5l4-4m-4 4 4 4',
 clock:'M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 9v4l3 2M10 2h4M18 7l2-2',
 cam:'M3 8a2 2 0 0 1 2-2h3l2-3h4l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 settings:'M9.6 2h4.8l.6 2.6 2.2 1.2 2.6-.7 2.1 3.8-1.9 1.9v2.4l1.9 1.9-2.1 3.8-2.6-.7-2.2 1.2-.6 2.6H9.6L9 19.4l-2.2-1.2-2.6.7-2.1-3.8L4 13.2v-2.4L2.1 8.9l2.1-3.8 2.6.7L9 4.6ZM15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0',
 close:'M5 5l14 14m0-14L5 19',
 home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
 left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7',
 uturn:'M20 20v-9a7 7 0 0 0-14 0v6m-4-4 4 4 4-4',
 straight:'M12 21V3M5 10l7-7 7 7',
 turnR:'M6 21v-9q0-4 4-4h11m-5-5 5 5-5 5',turnL:'M18 21v-9q0-4-4-4H3m5-5L3 8l5 5',
 restart:'M4 10a8.5 8.5 0 1 1 .8 6M4 4v6h6',
 gps:'M21 3 3 10l8 3 3 8Z',
 off:'M4 12h16',on:'M3 12l6 6L21 6',help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 9a3 3 0 1 1 5 2c-2 1-2 1-2 3M12 17v.1',
 play:'M6 3 21 12 6 21Z',pause:'M6 4h3.5v16H6zM14.5 4H18v16h-3.5z'
}
export function icon(name){
 let fill=['play','pause','bolt'].includes(name),width=['left','right'].includes(name)?4.5:fill?1.7:['straight','turnR','turnL'].includes(name)?3.1:2.1;
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+lines[name]+'"/></svg>'
}
export function prepIcons(){document.querySelectorAll('[data-i]').forEach(n=>n.innerHTML=icon(n.dataset.i))}
export const euro=n=>(n/100).toFixed(2).replace('.',',')+' €',metric=n=>n<1000?Math.ceil(n)+' m':(n/1000).toFixed(1).replace('.',',')+' km';
// Keep the anchor at the actual start, even when a new shift changes it.
// Place the number at the closest readable position on land. Units here
// are canvas pixels (the chapter map renders at 2x CSS resolution).
export function districtLabels(starts,w,h,land){
 const placed=[]
 for(const p of starts){
  let best,cost=Infinity
  for(let radius=0;radius<=132;radius+=6){
   for(let i=0;i<(radius?16:1);i++){
    const a=i*Math.PI/8,x=p.x+radius*Math.sin(a),z=p.z-radius*Math.cos(a)
    if(x<24||z<24||x>w-24||z>h-24)continue
    const gap=placed.reduce((g,q)=>Math.min(g,Math.hypot(x-q.x,z-q.z)),Infinity)
    const value=radius+Math.max(0,51-gap)*7
    if(value>=cost||!land(x,z))continue
    const edges=Number(!land(x+14,z))+Number(!land(x-14,z))+Number(!land(x,z+14))+Number(!land(x,z-14))
    if(value+edges*11<cost){best={x,z};cost=value+edges*11}
   }
   if(cost<=radius)break
  }
  placed.push(best||p)
 }
 return placed
}
export function drawMap(canvas,d,r,opt={}){
 let mini=!!opt.mini,atlas=!!opt.atlas,ctx=canvas.getContext('2d');
 let w=canvas.width,h=canvas.height,scale=mini?1.12:atlas?Math.min(w/8100,h/8900):Math.min(w,h)/Math.max(800,Math.min(4000,r.left*1.32));
 if(!mini&&!atlas&&!r.goal)scale=Math.min(w,h)/690;
 let x=atlas?2860:r.x,z=atlas?-120:r.z,angle=mini?-r.heading:0;
 if(atlas&&opt.full){x=3726.5;z=-703;scale=Math.min(w/12400,h/11800)}else if(atlas){x=2120;z=-250;scale=Math.min(w/7400,h/7200)}
 if(atlas&&opt.view){
  ({x,z,scale}=opt.view);canvas.view={x,z,scale}
 }else if(atlas&&!opt.full&&opt.points?.length){
  const xs=opt.points.map(p=>p.x),zs=opt.points.map(p=>p.z)
  x=(Math.min(...xs)+Math.max(...xs))/2;z=(Math.min(...zs)+Math.max(...zs))/2
  scale=Math.min(Math.max(1,w-116)/(Math.max(...xs)-Math.min(...xs)||1),Math.max(1,h-110)/(Math.max(...zs)-Math.min(...zs)||1))
 }
 if(!mini&&!atlas){
  let x0=r.x,x1=r.x,z0=r.z,z1=r.z;
  if(!opt.view&&(r.goal||r.waypoint))for(let {b} of r.route){x0=Math.min(x0,b.x);x1=Math.max(x1,b.x);z0=Math.min(z0,b.z);z1=Math.max(z1,b.z)}
  const other=r.duo?.alt;
  if(other){x0=Math.min(x0,other.x);x1=Math.max(x1,other.x);z0=Math.min(z0,other.z);z1=Math.max(z1,other.z)}
  x=(x0+x1)/2;z=(z0+z1)/2;
  scale=Math.min(w/Math.max(450,(x1-x0)*1.3+110),h/Math.max(330,(z1-z0)*1.38+95));
  if(opt.view){x=opt.view.x;z=opt.view.z;scale=opt.view.scale}
  canvas.view={x,z,scale};
  canvas.project=(u,v)=>[x+(u-.5)*w/scale,z+(v-.5)*h/scale]
 }
 const m=1/scale,k=mini?2:2;
 ctx.resetTransform();ctx.fillStyle='#336076';ctx.fillRect(0,0,w,h);ctx.translate(w*.5,h*(mini?.63:.5));ctx.rotate(angle);ctx.scale(scale,scale);ctx.translate(-x,-z);ctx.lineJoin='round';ctx.lineCap='round';
 if(!d.outline){
  const p=d.boundary,path=d.outline=new Path2D();
  path.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)path.lineTo(p[i],p[i+1]);
  path.closePath()
 }
 if(!d.sea){
  const sea=d.sea=new Path2D();sea.moveTo(d.coast[0],d.coast[1]);for(let i=2;i<d.coast.length;i+=2)sea.lineTo(d.coast[i],d.coast[i+1]);sea.lineTo(22000,28000);sea.lineTo(-17000,28000);sea.lineTo(-17000,4200);sea.closePath()
 }
 ctx.fillStyle='#203f50';ctx.fill(d.outline);ctx.strokeStyle='#65a786';ctx.lineWidth=1.5*m;ctx.stroke(d.outline);
 ctx.fillStyle='#187c9f';ctx.fill(d.sea);
 ctx.save();if(!mini)ctx.clip(d.outline);
 let list=mini?opt.near:null;
 let layers=[new Path2D(),new Path2D()];
 if(!mini&&d._layers)layers=d._layers;
 else{
  // Show the connected riding network only, excluding private entrances,
  // motorways and the sections outside the municipal boundary.
  if(mini){
   for(let e of list){
    let l=layers[e.r[3]];l.moveTo(e.a.x,e.a.z);l.lineTo(e.b.x,e.b.z)
   }
  }else{
   for(let [a,b,i] of d.edges){
    let l=layers[d.roads[i][3]];l.moveTo(...d.points[a]);l.lineTo(...d.points[b])
   }
   d._layers=layers
  }
 }
 for(let i=0;i<2;i++){ctx.strokeStyle=i?'#b8c5c6':'#718c97';ctx.lineWidth=(mini?i?9:5:atlas?i?2.45:1:i?5:2.9)*m;ctx.stroke(layers[i])}
 ctx.restore();
 if((r.goal||r.waypoint)&&!atlas&&opt.gps!==false){
  ctx.beginPath();ctx.moveTo(r.x,r.z);for(let e of r.route)ctx.lineTo(e.b.x,e.b.z);
  ctx.strokeStyle='#123855';ctx.lineWidth=13*m;ctx.stroke();ctx.strokeStyle='#38ffe0';ctx.lineWidth=7*m;ctx.stroke();
 }
 const dot=(p,radius,col)=>{
  ctx.beginPath();ctx.arc(p.x,p.z,radius*m,0,7);ctx.lineWidth=3*m;ctx.strokeStyle='#11233b';ctx.stroke();ctx.fillStyle=col;ctx.fill()
 }
 if(!atlas&&r.road){
  const patrol=r.road.chase?.car
  // Keep nearby hazards just outside the rider arrow on the small dial.
  const alertPoint=p=>{
   const dx=p.x-r.x,dz=p.z-r.z,scale=mini?Math.max(1,38*m/(Math.hypot(dx,dz)||1)):1
   return {x:r.x+dx*scale,z:r.z+dz*scale}
  }
  if(patrol){const p=alertPoint(patrol);dot(p,mini?15:9,'#fff');dot(p,mini?10:6,'#287eff')}
  if(r.road.warning?.conflict)dot(alertPoint(r.road.warning),mini?10:6,'#ffb32f')
 }
 if(!atlas&&r.sideOrder&&!r.sideOrder.missed&&!r.sideOrder.mark.hit&&!r.hold){
  const {fork,mark,edges}=r.sideOrder
  ctx.save()
  if(!r.sideOrder.slow&&opt.gps!==false&&!r.waypoint){
   ctx.beginPath();ctx.moveTo(fork.x,fork.z)
   for(const e of edges){
    if(e===mark.e){ctx.lineTo(mark.x,mark.z);break}
    ctx.lineTo(e.b.x,e.b.z)
   }
   ctx.lineWidth=7*m;ctx.strokeStyle='#ffcb37';ctx.stroke()
  }
  dot(mark,mini?17:18,'#ffcb37')
  ctx.translate(mark.x,mark.z);ctx.rotate(-angle);ctx.scale(m,m)
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font=(mini?27:29)+'px Bar';ctx.fillStyle='#102842';ctx.fillText('€',0,1)
  ctx.restore()
 }
 if(!atlas){
  for(let q of r.events)if(!q.hit&&q.kind!=='dosso'&&q.kind!=='bonus'&&q.kind!=='turbo')dot(q,mini?4.6:5,'#ff8154');
  if(!mini)for(let c of r.cars)dot(c,4.2,'#eff3fc');
  if(r.waypoint)dot(r.waypoint,11,'#e9a1ff')
 }
 if(opt.sights&&(!atlas||opt.tour)){
  for(const p of opt.sights){
   if(opt.found?.[p.id]||Math.abs(p.x-x)>w*m||Math.abs(p.z-z)>h*m)continue;
   ctx.save();ctx.translate(p.x,p.z);ctx.rotate(-angle);ctx.scale(m,m);
   const size=mini?8:11;
   ctx.fillStyle='#ffedb9';ctx.strokeStyle='#143754';ctx.lineWidth=2;
   ctx.fillRect(-size,-size*.72,size*2,size*1.44);ctx.strokeRect(-size,-size*.72,size*2,size*1.44);
   ctx.fillStyle='#069f96';ctx.beginPath();ctx.moveTo(-size+2,size*.5);ctx.lineTo(1,-size*.3);ctx.lineTo(size-2,size*.5);ctx.fill();
   ctx.restore()
  }
 }
 if(r.duo?.alt&&!atlas){
  dot(r.duo.alt,mini?10:17,'#ffcb3e');
  if(!mini){
   ctx.save();ctx.translate(r.duo.alt.x,r.duo.alt.z);
   ctx.font=(24*m)+'px Bar';ctx.fillStyle='#19273e';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('2',0,0);ctx.restore()
  }
 }
 if(r.goal&&!atlas){
  ctx.beginPath();ctx.arc(r.goal.x,r.goal.z,m*11,0,7);ctx.lineWidth=m*4;ctx.strokeStyle='#fff9dc';ctx.stroke();ctx.fillStyle='#ff5a37';ctx.fill()
 }
 if(!mini&&(!atlas||opt.tour))labelMap(ctx,d,r,x,z,w,h,m,opt);
 if(atlas){
  const pins=opt.points;
  if(!opt.full&&pins.length){
   const starts=pins.map(p=>({x:w/2+(p.x-x)/m,z:h/2+(p.z-z)/m}))
   const land=(u,v)=>ctx.isPointInPath(d.outline,u,v)&&!ctx.isPointInPath(d.sea,u,v)
   canvas.hits=districtLabels(starts,w,h,land).map(p=>({x:x+(p.x-w/2)*m,z:z+(p.z-h/2)*m}))
  }
  pins.forEach((p,i)=>{
   if(opt.full)return;
   let current=opt.id===i;
   const label=canvas.hits[i]
   if(Math.hypot(p.x-label.x,p.z-label.z)>22*m){
    ctx.beginPath();ctx.moveTo(p.x,p.z);ctx.lineTo(label.x,label.z);ctx.strokeStyle='#fffd';ctx.lineWidth=3*m;ctx.stroke()
    dot(p,4,'#fff')
   }
   p=label
   ctx.beginPath();ctx.arc(p.x,p.z,m*(current?23:19),0,7);
   ctx.fillStyle=current?'#ffcd3c':'#f6ebe2';ctx.fill();ctx.strokeStyle='#112641';ctx.lineWidth=4*m;ctx.stroke();
   ctx.font=(m*(current?31:26))+'px Bar';ctx.fillStyle='#16253d';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),p.x,p.z)
  });
  if(opt.places){
   ctx.fillStyle='#ffcb56';ctx.lineWidth=1.5*m;
   for(let [,p] of opt.places){
    ctx.beginPath();ctx.arc(p.x,p.z,m*6.25,0,7);ctx.fill();ctx.stroke()
   }
  }
  if(opt.origin&&!opt.tour){
   ctx.beginPath();ctx.arc(opt.origin.x,opt.origin.z,m*14,0,7);ctx.fillStyle='#37f4da';ctx.fill();ctx.lineWidth=4*m;ctx.stroke()
  }
  canvas.project=(u,v)=>[x+(u-.5)*w*m,z+(v-.5)*h*m]
 }else{
  if(mini&&r.goal&&opt.gps===false){
   let a=Math.atan2(r.goal.z-r.z,r.goal.x-r.x);
   const cx=r.x+Math.sin(r.heading)*h*.13*m,cz=r.z-Math.cos(r.heading)*h*.13*m;
   a=Math.atan2(r.goal.z-cz,r.goal.x-cx);
   if(Math.hypot(r.goal.x-cx,r.goal.z-cz)>120*m)dot({x:cx+Math.cos(a)*121*m,z:cz+Math.sin(a)*121*m},10,'#ff5a37')
  }
  ctx.translate(r.x,r.z);ctx.rotate(r.heading);ctx.scale(m*k,m*k);
  ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(9,8);ctx.lineTo(0,4);ctx.lineTo(-9,8);ctx.closePath();
  ctx.lineWidth=5;ctx.strokeStyle='#12263e';ctx.stroke();ctx.fillStyle='#ffcd3c';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#fff9d8';ctx.stroke()
 }
}
// Sparse, screen-sized labels on the paused map. Avoid covering junction
// markers or adding street names to the much smaller driving radar.
function labelMap(ctx,d,r,x,z,w,h,m,opt){
 if(m>3.1)return;
 let used=[],names=new Set;
 const spot=(p)=>[(p.x-x)/m+w/2,(p.z-z)/m+h/2];
 if(opt.tour){
  used.push([w-104,104,104,104])
  for(const p of opt.posts){
   const [u,v]=spot(p);used.push([u,v-32,26,22])
  }
 }
 for(let p of [r,r.goal,r.waypoint,r.duo?.alt,opt.pin])if(p)used.push([...spot(p),34,34]);
 ctx.save();ctx.resetTransform();ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='20px Nun, sans-serif';ctx.lineWidth=6;ctx.strokeStyle='#132a3c';
 const mark=(a,b,t,angle=0,monument=false)=>{
  if(names.has(t))return;
  let ca=Math.cos(angle),sa=Math.sin(angle);
  const half=ctx.measureText(t).width*.5+5,dx=Math.abs(half*ca)+12,dy=Math.abs(half*sa)+12;
  if(a<dx||b<dy||a>w-dx||b>h-dy||used.some(([u,v,f,g])=>Math.abs(u-a)<dx+f&&Math.abs(v-b)<dy+g+5))return;
  used.push([a,b,dx,dy]);names.add(t);
  ctx.save();ctx.translate(a,b);ctx.rotate(angle);
  ctx.fillStyle=monument?'#ffdc7f':'#e0e9f4';
  ctx.strokeText(t,0,0);ctx.fillText(t,0,0);ctx.restore()
 };
 for(let [X,Z,t] of [[-645,-977,'Teatro Verdi'],[-530,-948,'Villa Comunale'],[-579,-766,'Crescent'],[-676,-485,'Stazione Marittima'],[-21,-1106,'Duomo'],[-433,-1605,'Castello di Arechi'],[1701,-139,'Forte La Carnale'],[5375,2695,'Stadio Arechi']]){
  mark(...spot({x:X,z:Z}),t,0,true)
 }
 const links=r.net.nearby({x,z},Math.ceil(Math.max(w,h)*m/200)+1);
 let candidates=[];
 for(let e of links){
  if(e.rev&&e.a.i>e.b.i||!e.r[0])continue;
  const [a,b]=spot({x:(e.a.x+e.b.x)/2,z:(e.a.z+e.b.z)/2});
  if(a<0||b<0||a>w||b>h)continue;
  let angle=Math.atan2(e.dz,e.dx);
  if(angle>Math.PI/2)angle-=Math.PI;
  if(angle< -Math.PI/2)angle+=Math.PI;
  candidates.push([e.l+e.r[3]*135,a,b,angle,e.r[0]])
 }
 candidates.sort((a,b)=>b[0]-a[0]);
 for(let [,a,b,t,name] of candidates){
  mark(a+Math.sin(t)*23,b-Math.cos(t)*23,name,t);
  if(names.size>=7)break
 }
 ctx.restore()
}
