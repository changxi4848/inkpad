const figures={
 line:['直线','M4 20L20 4'],
 dash:['虚线','M4 20L7 17M10 14L14 10M17 7L20 4'],
 arrow:['箭头','M4 20L20 4M10 4H20V14'],
 rect:['矩形','M3 5H21V19H3Z'],
 circle:['圆形','M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0'],
 first:['第一象限','M5 3V19H21M2 6L5 3L8 6M18 16L21 19L18 22'],
 four:['四象限','M12 2V22M2 12H22M9 5L12 2L15 5M19 9L22 12L19 15']
}
let figure='line'
function pickFigure(id){
 if(!Object.hasOwn(figures,id))return
 figure=id;icons.line[1]=figures[id][1]
 $('#line path').setAttribute('d',icons.line[1])
 $('#line').title=figures[id][0]+' · '+keyName(keys.line)+' · 再点选择图形'
 $('#line').setAttribute('aria-label',$('#line').title)
 syncOrb()
}
function shapePoints(type,p,q,snap,w){
 let [a,b]=p,dx=q[0]-a,dy=q[1]-b
 const len=Math.hypot(dx,dy)
 if(snap&&['line','arrow','dash'].includes(type)){
  const angle=Math.round(Math.atan2(dy,dx)*4/Math.PI)*Math.PI/4
  dx=len*Math.cos(angle);dy=len*Math.sin(angle)
 }
 if(type==='circle'||snap&&type==='rect'){
  const n=Math.max(Math.abs(dx),Math.abs(dy))
  dx=(dx<0?-1:1)*n;dy=(dy<0?-1:1)*n
 }
 const u=a+dx,v=b+dy
 if(type==='rect')return [p,[u,b],[u,v],[a,v],p]
 if(type==='circle'){
  const r=Math.abs(dx)/2,N=Math.max(48,Math.min(720,Math.ceil(4*Math.sqrt(r*zoom))))
  return Array.from({length:N+1},(_,i)=>[a+dx/2+r*Math.cos(2*Math.PI*i/N),b+dy/2+r*Math.sin(2*Math.PI*i/N)])
 }
 function head(x,y,ux,uy,n){
  const h=Math.min(n*.32,Math.max(10/zoom,4*w))
  return [[x,y],[x-h*ux-h*.48*uy,y-h*uy+h*.48*ux],[x,y],[x-h*ux+h*.48*uy,y-h*uy-h*.48*ux],[x,y]]
 }
 if(type==='arrow'&&len)return [p,...head(u,v,dx/len,dy/len,len)]
 if(type==='first'||type==='four'){
  const l=Math.min(a,u),r=Math.max(a,u),t=Math.min(b,v),bottom=Math.max(b,v)
  const cx=type==='first'?l:(l+r)/2,cy=type==='first'?bottom:(t+bottom)/2
  return [[cx,bottom],...head(cx,t,0,-1,cy-t),[cx,cy],[l,cy],...head(r,cy,1,0,r-cx)]
 }
 return [p,[u,v]]
}
function rotationPoint(){
 const [a,,b]=handles()
 const cx=(a[0]+b[0])/2
 if(a[1]*zoom+y>94)return [cx,a[1]-27/zoom]
 if(b[1]*zoom+y<innerHeight-40)return [cx,b[1]+27/zoom]
 return [b[0]+27/zoom,(a[1]+b[1])/2]
}
function drawRotation(ctx,points){
 const [u,v]=rotationPoint(),r=9/zoom
 ctx.save()
 ctx.beginPath();ctx.moveTo(Math.min(points[2][0],Math.max(points[0][0],u)),Math.min(points[2][1],Math.max(points[0][1],v)));ctx.lineTo(u,v);ctx.stroke()
 ctx.beginPath();ctx.arc(u,v,r,0,Math.PI*2);ctx.fill();ctx.stroke()
 ctx.translate(u,v);ctx.scale(1/zoom,1/zoom);ctx.lineWidth=1.4
 ctx.beginPath();ctx.arc(0,0,4.4,.4,5.65);ctx.lineTo(.4,-2.4);ctx.moveTo(3.55,-2.6);ctx.lineTo(3.6,-5.6);ctx.stroke()
 ctx.restore()
}
