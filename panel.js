const papers=[['豆绿','#eff5e9'],['象牙','#fbf5e5'],['雾蓝','#e8f0f8'],['浅灰','#edeff1'],['素白','#ffffff'],['淡紫','#f1edf9']]
let paper=0,receipt=null
function usePaper(i){
 paper=i;document.body.style.backgroundColor=papers[i][1]
}
function prefs(){
 return {figure,tool,color,width,paper,autoFold,lassoShape,selectionMode,keys:{...keys}}
}
function saveDefault(){
 try{localStorage.setItem('inkpad:defaults',JSON.stringify(prefs()));notify('已存为本机默认设置')}
 catch{notify('本机存储不可用，设置未保存')}
}
function applyDefault(){
 try{
  const s=JSON.parse(localStorage.getItem('inkpad:defaults'))
  if(!s)return
  if(['pen','line','pan','erase','lasso'].includes(s.tool))tool=s.tool
  if(s.figure)pickFigure(s.figure)
  if(colors.includes(s.color))color=s.color
  if(s.width>=1&&s.width<=12)width=s.width
  if(papers[s.paper])usePaper(s.paper)
  autoFold=!!s.autoFold
  setLassoShape(s.lassoShape==='free'?'free':'rect',false)
  selectionMode=s.selectionMode==='whole'?'whole':'touch'
  if(!localStorage.getItem(keyPref))for(const k in defaults)if(typeof s.keys?.[k]==='string')keys[k]=s.keys[k]
  foldBar(autoFold);hints();render()
 }catch{}
}
function showSent(img,bounds,id){
 if(id!==docId)return
 receipt={img,bounds}
 flash(bounds)
}
function forgetSent(){receipt=null;$('#receipt img').removeAttribute('src')}
function toggleReceipt(){
 if(!receipt)return
 const d=$('#receipt'),img=receipt.img
 d.querySelector('img').src=img.toDataURL()
 d.showModal()
}

$('#receipt').onclick=()=>{$('#receipt').close();c.focus()}
function popup(k){
 if(autoFold)foldBar(false)
 if(!menu.hidden&&menu.dataset.key===k){menu.hidden=true;return}
 menu.dataset.key=k;menu.replaceChildren();menu.hidden=false;menu.scrollTop=0
 function group(name,n=2){
  const el=document.createElement('section')
  el.style.setProperty('--cols',n)
  if(name){
   const t=document.createElement('strong');t.textContent=name;el.append(t)
  }
  menu.append(el);return el
 }
 function add(el,t,fn,active=false){
  const b=document.createElement('button')
  b.textContent=t;b.classList.toggle('on',active)
  b.onclick=()=>{closePanel();fn()}
  el.append(b);return b
 }
 function zoomRow(){
  const z=group('',3)
  add(z,'−',()=>scale(1/1.08)).title='缩小'
  add(z,Math.round(zoom*100)+'%',fit).title='适应全部笔迹'
  add(z,'＋',()=>scale(1.08)).title='放大'
 }
 if(k==='about'){
  menu.innerHTML='<article><h3>@@title@@ <small>v@@version@@</small></h3><small>作者　@@author@@</small><p>@@description@@</p><p>钢笔按住 Shift 画直线。按图形快捷键选择上次使用的图形，再按一次展开菜单。</p><small>笔迹保存在本机。清除应用数据前，请先导出备份。</small></article>'
  const links=group('')
  add(links,'返回',()=>popup('more'))
  add(links,'快捷键',shortcuts)
 }else if(k==='shapes'){
  const el=group('',7)
  for(const [id,[title,path]] of Object.entries(figures)){
   const b=add(el,'',()=>{pickFigure(id);action('line')},id===figure)
   b.setAttribute('aria-label',title);b.title=title+(keys['shape_'+id]?' · '+keyName(keys['shape_'+id]):'')
   b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
  }
 }else if(k==='selection'){
  const shape=group('选取方式'),hit=group('选中规则')
  add(shape,'方框',()=>setLassoShape('rect'),lassoShape==='rect')
  add(shape,'自由套索',()=>setLassoShape('free'),lassoShape==='free')
  add(hit,'碰到即选',()=>setSelectionMode('touch'),selectionMode==='touch')
  add(hit,'整笔框住才选',()=>setSelectionMode('whole'),selectionMode==='whole')
  const tip=document.createElement('small');tip.textContent='Shift 加选　·　'+(appleKeys?'⌘':'Ctrl')+' 减选';menu.append(tip)
 }else if(k==='eraser'){
  const el=group('橡皮擦')
  add(el,'取消',()=>{});add(el,'清空画板',clearAll).className='danger'
 }else if(k==='zoom'){zoomRow();add(group('',1),'适应全部笔迹',fit)}
 else if(k==='ink'){
  const palette=group('笔色',4),sizes=group('笔宽',5)
  for(const a of colors){
   const b=add(palette,'',()=>{color=a;action(tool==='line'?'line':'pen')},color===a)
   b.title=colorNames[colors.indexOf(a)];b.setAttribute('aria-label',b.title);b.innerHTML='<i style="background:'+a+'"></i>'
  }
  for(const n of [1,2,3,5,8]){
   const b=add(sizes,'',()=>{width=n;action(tool==='line'?'line':'pen')},n===width)
   b.title=n+' px';b.setAttribute('aria-label',b.title);b.innerHTML='<span class="sample" style="--n:'+n+'px;color:'+color+'"></span>'
  }
 }else{
  const hidden=[...bar.children].filter(b=>b.hidden)
  if(hidden.length){const row=group('',Math.min(5,hidden.length));for(const b of hidden)row.append(button(b.id))}
  zoomRow()
  const tools=group('画板')
  add(tools,'复制图片',()=>exportImage('copy'))
  add(tools,'保存 PNG',()=>exportImage('save'))
  add(tools,'本机草稿',drafts)
  add(tools,'上次发送',toggleReceipt).disabled=!receipt
  const sw=group('底色 · '+papers[paper][0],6)
  papers.forEach(([name,hex],i)=>{
   const b=add(sw,'',()=>usePaper(i),i===paper)
   b.title=name;b.setAttribute('aria-label',name);b.innerHTML='<i style="background:'+hex+'">'+(i===paper?'✓':'')+'</i>'
  })
  if(navigator.maxTouchPoints||matchMedia('(any-pointer:coarse)').matches){
   const touch=group('触控 · 双指移动和缩放',parent===window?1:2)
   add(touch,fingerInk?'手指书写：开':'手指书写：关',toggleFinger,fingerInk)
   if(parent!==window)add(touch,'放入对话框',()=>exportImage('draft'))
  }
  const prefs=group('偏好')
  add(prefs,'快捷键',shortcuts)
  const mode=add(prefs,autoFold?'动态收起':'常驻工具栏',()=>{
   autoFold=!autoFold
   try{localStorage.setItem('inkpad:toolbar',autoFold?'auto':'pinned')}catch{}
   foldBar(autoFold)
  })
  mode.className='foldMode';mode.title=autoFold?'切换为常驻':'切换为动态收起'
  const def=add(prefs,'存为默认设置',saveDefault);def.title='记住工具、笔色、笔宽、底色、套索、工具栏和快捷键'
  add(prefs,'清空',clearAll).className='danger'
  add(group('',1),'关于 · @@title@@',()=>popup('about'))
 }
}
applyDefault()

initMemory()
