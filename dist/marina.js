// Via Allende. The gate follows the mapped path to the breakwater.
// Moorings, vessels, planting and the shape of the canopy are illustrative.
const {hypot,cos,sin,atan2,PI}=Math
const plaster=0xfffbeb,sky=0x218fa2,deep=0x154668,glass=0x307491,steel=0x506273
const liveries=[0xf1efde,0x243f61,0xe9f3f5,0xf5ebca,0x227788]
const flags=[0xe55d37,0xf9bd35,0x048eab]
// The harbour service buildings previously inherited tall residential
// facades, complete with balconies and shops on the breakwater.
export const marinaServices=[1266436787,1266436793,1266436800,1266436824,739438468,1266436816,1266436799,1266436791,1266436802,221897682,221897688,221897726]
export const marina={id:'marina',x:5078,z:2972,radius:693,draw:harbour}

function harbour({frame,b,Y}){
 const gateway=frame(5272.4,3099,-2.323,19),{box,xyz}=gateway,y=Y(5272.4,3099)
 for(const s of [-1,1]){
  box(s*8,y-2,0,.49,9.12,1.43,plaster)
  box(s*8,y-.9,0,.73,1.56,1.7,steel)
  box(s*9.38,y-1,-1.34,.31,8.85,.56,sky)
  b.tri(xyz(s*7.75,y+4.22,.16),xyz(s*4.86,y+6.01,.16),xyz(s*7.76,y+6.01,.16),plaster)
 }
 // Shallow white wing over the entrance, with a blue recessed fascia.
 box(0,y+5.88,0,18.42,1.72,1.49,deep)
 box(0,y+5.82,.74,18.78,.11,.34,sky)
 for(let j=-6;j<=6;j++){
  const h=u=>y+7.61+u*u*.0085
  const x=j*1.52-0.76,X=x+1.52
  for(const z of [-1.9,1.9])b.quad(xyz(x,h(x),z),xyz(X,h(X),z),xyz(X,h(X)+.35,z),xyz(x,h(x)+.35,z),plaster)
  b.quad(xyz(x,h(x),-1.9),xyz(X,h(X),-1.9),xyz(X,h(X),1.9),xyz(x,h(x),1.9),plaster)
 }
 gateway.sign(0,y+5.94,.76,17.92,1.61,0,c=>{
  c.fillStyle='#153e60';c.fillRect(0,0,512,128)
  c.fillStyle='#fff9ea';c.textAlign='center';c.font='bold 92px Georgia, serif'
  c.fillText("MARINA D’ARECHI",255,98,468)
 })
 box(-.9,y-1,-2.1,2.42,3.8,5.45,plaster)
 box(-.9,y+1.19,-2.1,2.48,1.32,5.51,glass)
 box(-.9,y+2.72,-2.1,3.38,.29,6.12,sky)
 for(const u of [-4.6,3.47]){
  box(u,y+.83,1.4,5.2,.19,.16,plaster)
  for(let i=0;i<5;i++)box(u-2+i,y+.83,1.4,.51,.2,.17,0xe35341)
 }
 // The access strip is pedestrian scenery, outside the scooter network.
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const u=(12+i*7.7)*side,[x,,z]=xyz(u,0,3.2),h=Y(x,z)
  b.pole(x,h-.16,z,.085,10.2,plaster,.056,x,z,5)
  b.quad(xyz(u,h+9.91,3.2),xyz(u+1.34,h+9.54,3.2),xyz(u+1.27,h+5.4,3.2),xyz(u,h+5.13,3.2),flags[i%3])
 }
 // Pontoons from the OSM paths. Keep the two lanes between them open.
 let n=0
 function pontoon(x,z,X,Z,step=11.6){
  const a=atan2(Z-z,X-x),length=hypot(X-x,Z-z)
  b.box((x+X)/2,1.01,(z+Z)/2,length,.62,2.8,0xb6ab99,a)
  for(let d=9;d<length-7;d+=step){
   for(const side of [-1,1]){
    if(++n%7===0)continue
    const u=d*cos(a)-side*10*sin(a),v=d*sin(a)+side*10*cos(a)
    launch(b,frame(x+u,z+v,a+side*PI/2,15),n)
   }
  }
 }
 pontoon(5044.1,3293,4975.3,3224.6)
 pontoon(5100.7,3235.6,5032.9,3166.8)
 pontoon(5072,3262.6,5004.8,3195.3)
 pontoon(4980.9,3057.8,4838.7,3202.4,12.3)
 pontoon(4838.7,3202.4,4768.7,3132.7)
 pontoon(4664.6,2857.1,4588.6,2779.9)
 // Low pontoons visible from the seaward lane, across the inner basin.
 for(const x of [4829,4904,4979,5054]){
  b.box(x,1.03,x-1995,95,.5,2.1,0xc0ad98,PI/4)
 }
 for(let k=0;k<19;k++){
  const x=4807+15*k,z=x-2008
  if(k===2||k===9||k===10||k===14)continue
  launch(b,frame(x,z,2.36,15),++n)
 }
}

function launch(b,f,n){
 // Seen across the basin. Eliminate hidden bottom faces and use
 // crossed sheets for the slender spars, all in the same static mesh.
 const {xyz}=f,y=1.18
 function box(u,v,w,L,H,D,col){
  const pt=(s,t,h=0)=>xyz(u+s*L/2,v+h*H,w+t*D/2)
  if(L<.2){
   b.quad(pt(-1,-1),pt(1,1),pt(1,1,1),pt(-1,-1,1),col)
   b.quad(pt(-1,1),pt(1,-1),pt(1,-1,1),pt(-1,1,1),col)
   return
  }
  for(const s of [-1,1]){
   b.quad(pt(-1,s),pt(1,s),pt(1,s,1),pt(-1,s,1),col)
   if(H>.36)b.quad(pt(s,-1),pt(s,1),pt(s,1,1),pt(s,-1,1),col)
  }
  b.quad(pt(-1,-1,1),pt(-1,1,1),pt(1,1,1),pt(1,-1,1),col)
 }
 const motor=n%4===0,h=motor?2.36:1.55,deck=y+h
 const paint=liveries[n%liveries.length]
 box(-1.3,y-.39,0,10.3,h+.39,4.2,paint)
 box(-1.25,deck-.24,0,10.5,.27,4.28,plaster)
 for(const s of [-1,1]){
  b.quad(xyz(3.83,y-.33,s*2.08),xyz(3.83,deck,s*2.08),xyz(7.5,deck,0),xyz(5.62,y-.33,0),paint)
  b.tri(xyz(3.82,deck,0),xyz(3.82,deck,s*2.09),xyz(7.5,deck,0),plaster)
 }
 box(-.25,deck,0,5.7,motor?1.54:.7,3.65,glass)
 box(-.25,deck+(motor?1.54:.7),0,6.14,.28,3.86,plaster)
 if(motor){
  box(-2.01,deck+1.76,0,3.75,1.09,3.05,deep)
  box(-2.2,deck+2.84,0,4.22,.2,3.38,plaster)
 }else{
  const tip=deck+15+n%6
  box(.1,deck,0,.16,tip-deck,.16,steel)
  box(-2.55,deck+2.64,0,5.33,.47,.49,deep)
  b.tri(xyz(.1,tip,0),xyz(.1,tip-.86,0),xyz(-1.45,tip-.58,.52),flags[n%3])
  for(const u of [-5.7,6.52])b.quad(xyz(.09,tip-.3,0),xyz(.17,tip-.3,0),xyz(u+.08,deck,0),xyz(u,deck,0),steel)
 }
}

// Shared axis of the strip between via Allende and the basin.
// Break the frontage at the service access and at the landing.
const strips=[[0,74],[91,145],[152,238],[263,316]]
const startX=4906.4,startZ=2667.7,angle=.788,dx=cos(angle),dz=sin(angle)
export function planting(place){
 for(const [a,b] of strips){
  for(let u=a+6;u<b;u+=10.4){
   const id=Math.floor(u/10),v=11.6+id%3
   place(startX+u*dx-v*dz,startZ+u*dz+v*dx,angle,20)
   if(id%3===0)continue
   const gap=id%4===0?37:16.5
   place(startX+u*dx-gap*dz,startZ+u*dz+gap*dx,angle,id%4===1?1:0)
  }
 }
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const u=(12+i*11)*side
  place(5272.4-.683*u-6,3099-.73*u+5.6,.818,i%2?1:0)
 }
}
export function frontageGround(c,x,z,width){
 if(x>5350||x+width<4740||z>3230||z+width<2650)return
 c.save();c.translate(startX,startZ);c.rotate(angle)
 c.fillStyle='#b9b696';c.fillRect(0,7,315,86)
 c.fillStyle='#bfc0b6';c.fillRect(0,60,249,21)
 for(const [u,end] of strips){
  const w=end-u
  c.fillStyle='#99ad65';c.fillRect(u,7,w,14)
  c.fillStyle='#789055';c.fillRect(u,14,w,6)
  c.fillStyle='#dad2b7';c.fillRect(u,20,w,7)
  c.fillStyle='#90996c';c.fillRect(u,29,w,29)
  c.fillStyle='#e7d2a6';c.fillRect(u+w*.37,7,2.4,56)
 }
 c.restore()
 c.save();c.translate(5272.4,3099);c.rotate(-2.323)
 c.fillStyle='#98a375';c.fillRect(-53,-38,106,58)
 c.fillStyle='#e2d4b8';c.fillRect(-12,-54,24,76)
 c.fillStyle='#888b88';c.fillRect(-8.1,-54,16.2,76)
 c.fillStyle='#eae2c8';c.fillRect(-1.6,-40,1.42,45)
 c.restore()
}
export function seafrontRail(b,Y,x,z,a,full){
 const c=cos(a),s=sin(a)
 const pos=(u,h,v=0)=>[x+u*c-v*s,Y(x+u*c-v*s,z+u*s+v*c)+h,z+u*s+v*c]
 for(const u of [-4.7,0,4.7])b.box(...pos(u,-.19),.19,1.47,.19,plaster,a)
 for(const h of [.31,1.04]){
  b.quad(pos(-4.77,h),pos(4.77,h),pos(4.77,h+.14),pos(-4.77,h+.14),deep)
 }
 for(const u of [-2.4,1.6,3]){
  b.ball(...pos(u,.57,.97),1.81,.94,1.62,u<0?0x4a804b:0x769a4b,5)
  if(full)for(let k=-1;k<=1;k++)b.ball(...pos(u+k*.38,1.1-k*k*.12,.34),.27,.23,.22,u<0?0xb73467:0xf9dfaa,4)
 }
}
