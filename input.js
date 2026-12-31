// Touch is optional on pen displays. Never mix a pen stroke with a gesture.
const fingers=new Map()
let fingerInk=matchMedia('(pointer:coarse)').matches,baseline=null,gesture=null,penUntil=0
try{
 const preference=localStorage.getItem('inkpad:finger')
 if(preference!==null)fingerInk=preference==='on'
}catch{}
function toggleFinger(){
 fingerInk=!fingerInk
 try{localStorage.setItem('inkpad:finger',fingerInk?'on':'off')}catch{}
 notify(fingerInk?'单指使用工具，双指移动或缩放':'仅用笔或鼠标书写，双指移动或缩放')
}
function span(){
 const [a,b]=fingers.values()
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(8,Math.hypot(a[0]-b[0],a[1]-b[1]))]
}
function rollbackFinger(){
 if(!baseline)return
 ;({paths,sel,past,future,x,y,zoom}=baseline)
 baseline=null
 if(drag)releaseDrag()
}
function startInput(e){
 if(!loaded||gesture)return
 if(e.pointerType==='pen'){
  penUntil=performance.now()+750
  if(baseline){rollbackFinger();fingers.clear()}
 }
 if(e.pointerType==='touch'){
  if((drag&&!baseline)||performance.now()<penUntil||fingers.size>=2)return
  if(!fingers.size&&e.isPrimary===false)return
  c.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size===2){
   rollbackFinger()
   const [a,b,d]=span()
   gesture={a,b,d,x,y,zoom}
   drag={mode:'pinch'}
   c.style.transformOrigin='0 0'
   return
  }
  if(!fingerInk&&tool!=='pan')return
  baseline={paths,sel:new Set(sel),past:past.slice(),future,x,y,zoom}
 }
 if(!drag)beginStroke(e)
}
function trackInput(e){
 if(e.pointerType==='pen')penUntil=performance.now()+750
 if(e.pointerType==='touch'){
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(gesture){
   const [a,b,d]=span(),m=gesture
   zoom=Math.min(32,Math.max(.01,m.zoom*d/m.d))
   const f=zoom/m.zoom
   x=a+(m.x-m.a)*f;y=b+(m.y-m.b)*f
   c.style.transform='translate('+(x-m.x*f)+'px,'+(y-m.y*f)+'px) scale('+f+')'
   return
  }
 }
 if(!gesture)move(e)
}
function finishGesture(){
 gesture=null;baseline=null;fingers.clear();c.style.transform=''
 releaseDrag()
}
function endInput(e){
 if(e.pointerType==='pen')penUntil=performance.now()+750
 if(fingers.delete(e.pointerId)){
  if(gesture){finishGesture();return}
  baseline=null
 }
 if(drag?.id!==e.pointerId)return
 if(!e.type||e.type==='pointerup')endStroke(e)
 else releaseDrag()
}
c.onpointerdown=startInput
c.onpointermove=trackInput
c.onpointerup=c.onpointercancel=c.onlostpointercapture=endInput


// Some touch hosts suppress the first compatibility click after dragging.
// Resolve toolbar taps on touchend and cancel the duplicate native click.
let tap=null
bar.addEventListener('touchstart',e=>{
 const b=e.target.closest('button'),t=e.touches[0]
 tap=b&&e.touches.length===1?{b,x:t.clientX,y:t.clientY,id:t.identifier}:null
},{passive:true})
bar.addEventListener('touchcancel',()=>{tap=null})
bar.addEventListener('touchend',e=>{
 const a=tap,t=e.changedTouches[0];tap=null
 if(!a||e.touches.length||a.id!==t.identifier||!e.cancelable)return
 e.preventDefault()
 if(Math.hypot(a.x-t.clientX,a.y-t.clientY)>10||!a.b.contains(document.elementFromPoint(t.clientX,t.clientY)))return
 a.b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,shiftKey:e.shiftKey}))
},{passive:false})
