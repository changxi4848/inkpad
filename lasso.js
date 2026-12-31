let selectionMode='touch'
try{if(localStorage.getItem('inkpad:lasso')==='whole')selectionMode='whole'}catch{}
let lassoShape='rect'
const freeIcon=icons.lasso[1]
function setLassoShape(shape,saveChoice=true){
 lassoShape=shape
 icons.lasso[1]=shape==='rect'?'M3 5H21V19H3Z':freeIcon
 $('#lasso path').setAttribute('d',icons.lasso[1])
 syncOrb();if(saveChoice)try{localStorage.setItem('inkpad:shape',shape)}catch{notify('本次有效')}
}
try{if(localStorage.getItem('inkpad:shape')==='free')lassoShape='free'}catch{}
setLassoShape(lassoShape,false)
function setSelectionMode(mode){
 selectionMode=mode
 try{localStorage.setItem('inkpad:lasso',mode)}catch{notify('本次有效')}
}
function dist2(p,a,b){
 const u=b[0]-a[0],v=b[1]-a[1],x=p[0]-a[0],y=p[1]-a[1]
 const t=Math.min(1,Math.max(0,(x*u+y*v)/(u*u+v*v||1)))
 return (x-t*u)**2+(y-t*v)**2
}
function cross(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
function intersects(a,b,c,d,r,whole){
 if(Math.max(a[0],b[0])+r<Math.min(c[0],d[0])||Math.min(a[0],b[0])-r>Math.max(c[0],d[0])||
 Math.max(a[1],b[1])+r<Math.min(c[1],d[1])||Math.min(a[1],b[1])-r>Math.max(c[1],d[1]))return false
 if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return true
 const ds=Math.min(dist2(a,c,d),dist2(b,c,d),dist2(c,a,b),dist2(d,a,b))
 return whole?ds<r*r:ds<=r*r
}
function lassoHit(s,poly,whole){
 const pts=s.pts
 if(inside(pts[0],poly)!==whole)return !whole
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[i+1]||a
  for(let j=0,k=poly.length-1;j<poly.length;k=j++){
   if(intersects(a,b,poly[k],poly[j],s.w/2,whole))return !whole
  }
 }
 return whole
}
const cachedBox=new WeakMap()
function strokeBounds(s){
 if(!cachedBox.has(s)){
  const [l,t,a,b]=box([s]),r=s.w/2
  cachedBox.set(s,[l+r,t+r,l+a-r,t+b-r])
 }
 return cachedBox.get(s)
}
function previewLasso(m){
 const next=m.op==='replace'?new Set():new Set(m.selected)
 if(m.pts.length>2){
  const [left,top,w,h]=box([{pts:m.pts,w:0}])
  if(m.shape==='rect'&&(w*zoom<=1||h*zoom<=1))return next
  for(const s of paths){
   if(m.op==='subtract'&&!next.has(s))continue
   const [l,t,r,b]=strokeBounds(s)
   if(l>left+w||r<left||t>top+h||b<top)continue
   const rect=m.shape==='rect',full=rect&&l>=left&&r<=left+w&&t>=top&&b<=top+h
   if(full||(!(rect&&selectionMode==='whole')&&lassoHit(s,m.pts,selectionMode==='whole'))){
    if(m.op==='subtract')next.delete(s);else next.add(s)
   }
  }
 }
 return next
}

let selectModifier='replace'
function showTip(shape,op='replace'){
 if(!hover)return
 const key=shape+op
 if(tipCursor.dataset.mode!==key){
  tipCursor.dataset.mode=key
  const path=shape==='rect'?'M2 10H18M10 2V18 M15 15h12v9H15z':shape==='free'?'M2 10H12M7 5V15 M10 10C15 1 32 8 25 16C21 20 9 16 13 14Q17 12 18 23':'M3 10h14M10 3v14 M3 10l3-3M3 10l3 3M17 10l-3-3M17 10l-3 3M10 3L7 6M10 3l3 3M10 17l-3-3M10 17l3-3'
  const badge=op==='replace'?'':'<circle cx="26" cy="24" r="7" fill="'+(op==='add'?'#216698':'#bc4431')+'" stroke="white"/><path d="M22 24h8'+(op==='add'?'M26 20v8':'')+'" stroke="white" stroke-width="2"/>'
  tipCursor.innerHTML='<svg viewBox="0 0 34 34"><path d="'+path+'" stroke="white" stroke-width="4"/><path d="'+path+'" stroke="#163d34" stroke-width="1.6"/>'+badge+'</svg>'
 }
 tipCursor.hidden=false
 tipCursor.style.transform='translate3d('+(hover[0]-(shape==='free'?7:10)+(shape==='move'?14:0))+'px,'+(hover[1]-10+(shape==='move'?14:0))+'px,0)'
}
function overSelection(a,b){
 if(!sel.size)return false
 const [l,t,w,h]=box(chosen())
 return a>=l&&a<=l+w&&b>=t&&b<=t+h
}
function syncModifier(e){
 const op=e.ctrlKey||e.metaKey?'subtract':e.shiftKey?'add':'replace'
 if(op!==selectModifier){selectModifier=op;if(!drag&&tool==='lasso')cursor()}
}
addEventListener('keydown',syncModifier,true)
addEventListener('keyup',syncModifier,true)
addEventListener('blur',()=>syncModifier({}))
