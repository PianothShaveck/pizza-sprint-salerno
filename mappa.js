// Track touches in CSS pixels. Whenever a finger comes or goes, preserve the
// map point under the new midpoint, without turning a pinch into a waypoint.
export const mapScale=s=>Math.min(6,Math.max(.038,s))

export function mapGestures(canvas,paint,tap){
 const fingers=new Map()
 let base=null,view=canvas.view,dragging=false,frame=0
 const position=e=>({x:e.clientX,y:e.clientY})
 function measure(){
  const [a,b]=fingers.values()
  if(!b)return {...a,span:0}
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function anchor(){
  const rect=canvas.getBoundingClientRect()
  const p=measure(),u=canvas.width/rect.width,v=canvas.height/rect.height
  const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2
  base={...p,u,v,cx,cy,scale:view.scale,
   wx:view.x+(p.x-cx)*u/view.scale,wz:view.z+(p.y-cy)*v/view.scale}
 }
 function flush(){
  if(!frame)return
  cancelAnimationFrame(frame);frame=0
  if(canvas.isConnected)paint(view)
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||fingers.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,position(e))
  dragging=fingers.size>1
  anchor()
 }
 canvas.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,position(e))
  const p=measure()
  if(!dragging&&Math.hypot(p.x-base.x,p.y-base.y)<6)return
  dragging=true
  const scale=base.span?mapScale(base.scale*p.span/base.span):base.scale
  view={scale,x:base.wx-(p.x-base.cx)*base.u/scale,z:base.wz-(p.y-base.cy)*base.v/scale}
  if(!frame)frame=requestAnimationFrame(flush)
 }
 function release(e){
  if(!fingers.delete(e.pointerId))return
  if(fingers.size){anchor();return}
  flush()
  if(e.type==='pointerup'&&!dragging&&Math.hypot(e.clientX-base.x,e.clientY-base.y)<6)tap(e)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
 return ()=>{if(frame)cancelAnimationFrame(frame);frame=0;fingers.clear()}
}
