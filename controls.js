const appleKeys=/Mac|iPhone|iPad|iPod/i.test(navigator.userAgentData?.platform||navigator.platform||'')
function keyName(v){return appleKeys?v.replaceAll('Ctrl+','⌘').replaceAll('Alt+','⌥'):v}
const labels={pen:'画笔',line:'图形工具',erase:'橡皮',lasso:'套索',pan:'移动',ink:'颜色与笔宽',prevColor:'上一颜色',nextColor:'下一颜色',more:'更多工具',undo:'撤销',redo:'重做',send:'发送',zin:'放大',zout:'缩小',fit:'适应全部',thin:'减细',thick:'加粗',all:'全选',copy:'复制选区',cut:'剪切选区',paste:'粘贴笔迹',remove:'删除选区',cancel:'取消选择',hold:'按住移动'}
const defaults={pen:'P',line:'L',erase:'E',lasso:'Q',pan:'H',ink:'I',prevColor:',',nextColor:'.',more:'M',undo:'Ctrl+Z',redo:'Ctrl+Y',send:'Ctrl+Enter',zin:'+',zout:'-',fit:'0',thin:'[',thick:']',all:'Ctrl+A',copy:'Ctrl+C',cut:'Ctrl+X',paste:'Ctrl+V',remove:'Delete',cancel:'Escape',hold:'Space'}
for(const [id,[name]] of Object.entries(figures)){
 labels['shape_'+id]=name
 defaults['shape_'+id]=''
}
let keys={...defaults},listening=null,holdCode=''
try{const saved=JSON.parse(localStorage.getItem(keyPref));if(saved){
 for(const k in defaults)if(typeof saved[k]==='string')keys[k]=saved[k]
 for(const k of ['prevColor','nextColor'])if(!saved[k]&&Object.keys(keys).some(id=>id!==k&&keys[id]===keys[k]))keys[k]=['Alt+'+defaults[k],'Shift+F7','Shift+F8'].find(v=>!Object.values(keys).includes(v))||'未设置'
}}catch{}
const sendButton=$('#send')
function draftHint(active){
 const draft=parent!==window&&active
 if(parent===window)sendButton.title=(navigator.clipboard?.write&&window.ClipboardItem?'复制图片':'保存 PNG')+' · '+keyName(keys.send)
 else sendButton.title=draft?'放入对话框，暂不发送':'直接发送 · '+keyName(keys.send)+' · Shift 点击放入草稿'
 sendButton.setAttribute('aria-label',sendButton.title)
 sendButton.classList.toggle('draft',draft)
 const path=sendButton.querySelector('path')
 const icon=draft?'M8 5H5v16h14V5h-3M9 3h6v4H9zM9 12h6M9 16h4':icons.send[1]
 path.setAttribute('d',icon)
}
function syncDraft(e){
 if(e.shiftKey!==sendButton.classList.contains('draft')&&parent!==window)draftHint(e.shiftKey)
}
for(const event of ['keydown','keyup','pointerover','pointerdown'])addEventListener(event,syncDraft,true)
addEventListener('blur',()=>draftHint(false))
function hints(){
 for(const k in icons){
 const b=$('#'+k);b.title=labels[k]+' · '+keyName(keys[k])+(k==='erase'?' · 再点打开清空菜单':k==='lasso'?' · 再点选择模式':'');if(k==='pen')b.title+=' · 按住 Shift 画直线'
 b.setAttribute('aria-label',b.title)
 }
 pickFigure(figure)
 draftHint(sendButton.classList.contains('draft'))
}
function row(t,v,fn){
 const d=document.createElement('div');d.className='row'
 const span=document.createElement('span');span.textContent=t
 const b=document.createElement('button');b.textContent=v;b.onclick=()=>fn(b)
 d.append(span,b);menu.append(d)
}
function closePanel(){menu.hidden=true;listening=null;c.focus()}
function writeKeys(){
 hints();try{localStorage.setItem(keyPref,JSON.stringify(keys))}catch{notify('快捷键仅本次有效')}
}
function shortcuts(){
 let pos=menu.dataset.key==='keys'?menu.scrollTop:0
 menu.dataset.key='keys';menu.hidden=false;listening=null
 menu.innerHTML='<h3>快捷键</h3><small>点右侧录入，Esc 取消。图形快捷键可按退格清除。钢笔按住 Shift 画直线，框选时 Shift 加选、'+(appleKeys?'⌘':'Ctrl')+' 减选。</small>'
 row('恢复默认设置','重置',()=>{keys={...defaults};writeKeys();shortcuts()})
 for(const k in labels){
  if(k==='shape_line')menu.insertAdjacentHTML('beforeend','<h3 class="keyGroup">图形直达</h3><small>按 '+keyName(keys.line)+' 使用上次图形，再按展开。以下可单独设置。</small>')
  row(labels[k],keyName(keys[k])||'未设置',b=>{
  if(listening)shortcuts()
  listening=k
  const target=menu.querySelectorAll('button')[1+Object.keys(labels).indexOf(k)]
  target.textContent='请按键…';target.className='wait';target.focus()
 })
 }
 row('','完成',closePanel);menu.scrollTop=pos
}
function chord(e){
 let v=e.key
 if(['Shift','Meta','Alt','Control','Process','Unidentified','Dead'].includes(v))return ''
 if(v===' ')v='Space'
 if(v==='=')v='+'
 if(v.length===1)v=v.toUpperCase()
 return (e.ctrlKey||e.metaKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.shiftKey&&v!=='+'?'Shift+':'')+v
}
document.addEventListener('keydown',e=>{
 if(menu.hidden||menu.dataset.key!=='keys'||e.isComposing)return
 if(!listening){if(e.key==='Escape'){e.preventDefault();closePanel()}return}
 e.stopPropagation();e.preventDefault()
 if(e.repeat)return
 const v=chord(e)
 if(!v)return
 if(v==='Escape'){shortcuts();return}
 if(v==='Backspace'&&listening.startsWith('shape_')){
  keys[listening]='';writeKeys();shortcuts();return
 }
 const clash=Object.keys(keys).find(k=>k!==listening&&keys[k]===v)
 if(clash)return notify('已用于「'+labels[clash]+'」')
 if(['Ctrl+R','Ctrl+W','Ctrl+T','Ctrl+N','Alt+F4','Ctrl+L'].includes(v))return notify('这是系统保留键')
 keys[listening]=v;writeKeys();shortcuts()
},true)
c.onkeydown=e=>{
 if(e.isComposing||drag||!loaded)return
 const v=chord(e)
 if(!v)return
 let k=Object.keys(keys).find(id=>keys[id]===v)
 if(!k&&v==='Ctrl+Shift+Z'&&keys.redo==='Ctrl+Y')k='redo'
 if(!k&&v==='Backspace'&&keys.remove==='Delete')k='remove'
 if(!k)return
 e.preventDefault();e.stopPropagation()
 if(e.repeat&&!['zin','zout','thin','thick'].includes(k))return
 if(k==='prevColor'||k==='nextColor'){
  const i=(colors.indexOf(color)+(k==='prevColor'?-1:1)+colors.length)%colors.length
  color=colors[i];menu.hidden=true;render();notify(colorNames[i]);return
 }
 if(k==='line')return $('#line').click()
 if(k.startsWith('shape_')){pickFigure(k.slice(6));return action('line')}
 if(k in icons)return action(k)
 if(k==='zin'||k==='zout')return scale(1.08**(k==='zin'?1:-1))
 if(k==='fit'){fit();notify((zoom*100).toFixed(1)+'%');return}
 if(k==='all'){sel=new Set(paths);tool='lasso'}
 if((k==='copy'||k==='cut')&&sel.size){exportImage('copy',k==='cut')}
 if(k==='paste'&&clip.length){
 save();clip=clip.map(p=>shift(p,14/zoom,14/zoom));paths=paths.concat(clip);sel=new Set(clip);tool='lasso'
 }
 if(k==='hold'){space=true;holdCode=e.code}
 if(k==='cancel'){sel.clear();menu.hidden=true}
 if(k==='remove')removeSelection()
 if(k==='thin'||k==='thick')width=Math.max(1,Math.min(12,width+(k==='thin'?-1:1)))
 render();checkpoint()
}
c.onkeyup=e=>{if(space&&e.code===holdCode){space=false;render()}}
c.onblur=()=>{space=false;render()}
document.addEventListener('pointerdown',e=>{
 document.body.dataset.pointer=e.pointerType
 if(e.target.closest('button')&&e.pointerType==='pen'){e.preventDefault();rubber.hidden=true}
},true)
function flash(bounds){
 const [l,t,w,h]=bounds,n=document.createElement('div')
 n.className='flash'
 Object.assign(n.style,{left:(l*zoom+x-12)+'px',top:(t*zoom+y-12)+'px',width:(w*zoom+24)+'px',height:(h*zoom+24)+'px'})
 document.body.append(n);setTimeout(()=>n.remove(),1200)
}
hints()
