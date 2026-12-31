function writeTransaction(database,name){
 try{return database.transaction(name,'readwrite',{durability:'strict'})}
 catch(e){if(e.name!=='TypeError')throw e;return database.transaction(name,'readwrite')}
}
const statusEl=$('#status'),prefix='inkpad:paper:',keyPref='inkpad:keys:1'
let db=null,docId='main',revision='',stamp=0,loaded=false,previous=paths,writing=0,volatile=false
const copies=new Map()
function info(t,w=false){statusEl.textContent=t;statusEl.classList.toggle('warn',w)}
function valid(a){return Array.isArray(a)&&a.every(p=>p&&Number.isFinite(p.w)&&p.w>0&&/^#[0-9a-f]{6}$/i.test(p.col)&&Array.isArray(p.pts)&&p.pts.length&&p.pts.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)))}
function remember(r){if(r?.id&&valid(r.paths)&&(!copies.has(r.id)||copies.get(r.id).stamp<r.stamp))copies.set(r.id,r)}
function localPapers(){
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(prefix))try{remember(JSON.parse(localStorage[k]))}catch{}}}catch{}
}
function current(r){
 if(typeof forgetSent==="function")forgetSent()
 docId=r.id;revision=r.rev;stamp=r.stamp;paths=r.paths;previous=paths;past=[];future=[];sel.clear()
 if(valid(r.before)&&r.before.length)past.push(r.before)
 if(r.view&&r.view.every(Number.isFinite)&&r.view[2]>0)[x,y,zoom]=r.view
 resize()
}
function newest(){return [...copies.values()].sort((a,b)=>b.stamp-a.stamp)}
function initMemory(){
 localPapers()
 let finished=false
 function finish(){
  if(finished)return
  finished=true
  const r=newest()[0]
  if(r)current(r)
  loaded=true
  let ok=false
  try{localStorage.setItem('inkpad:test','1');localStorage.removeItem('inkpad:test');ok=true}catch{}
  if(!ok&&!db)info('存储不可用，请导出备份',true)
  else info(r?'已恢复 · '+paths.length+' 笔':'本机自动保存')
 }
 const timeout=setTimeout(()=>{if(!finished){docId=uid();finish();info('读取超时，请检查更多 › 本机草稿',true)}},3000)
 try{
  const open=indexedDB.open('inkpad-papers',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('papers',{keyPath:'id'})
  open.onerror=finish
  open.onsuccess=()=>{
   db=open.result
   const req=db.transaction('papers').objectStore('papers').getAll()
   req.onsuccess=()=>{for(const r of req.result)remember(r);clearTimeout(timeout);finish()}
   req.onerror=finish
  }
 }catch{finish()}
}
function uid(){return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function checkpoint(force=false){
 if(!loaded||(!force&&previous===paths))return
 if(force&&!drag&&previous===paths&&!volatile&&revision)return
 const deleted=previous.length>paths.length
 let before=deleted?previous:copies.get(docId)?.before
 let other=copies.get(docId)
 try{let s=localStorage.getItem(prefix+docId);if(s){let r=JSON.parse(s);if(!other||r.stamp>other.stamp)other=r}}catch{}
 if(other&&other.rev!==revision){
  docId=uid();notify('另一面板已修改，已另存草稿')
 }
 stamp=Math.max(Date.now(),stamp+1,(newest()[0]?.stamp||0)+1)
 revision=uid()
 const r={id:docId,rev:revision,stamp,paths,view:[x,y,zoom],before}
 copies.set(docId,r);previous=paths
 let local=false
 try{localStorage.setItem(prefix+docId,JSON.stringify(r));local=true}catch{}
 volatile=!local
 function failed(){if(revision===r.rev)info(local?'已保存 · 仅一份本机副本':'保存失败，请马上导出备份',true)}
 if(!db){failed();return}
 try{
  const tx=writeTransaction(db,'papers')
  tx.onabort=failed
  tx.oncomplete=()=>{if(revision===r.rev){volatile=false;info(local?'已保存至本机':'已保存 · 仅数据库副本',!local)}}
  tx.objectStore('papers').put(r)
  if(!local)info('保存中…')
 }catch{failed()}
}
function clearAll(){
 if(!loaded||!paths.length||drag)return
 forgetSent();save();paths=[];sel.clear();x=y=0;zoom=1;render();checkpoint();notify('已清空 · 可撤销')
}
function exportDraft(){
 const blob=new Blob([JSON.stringify({inkpad:1,paths,view:[x,y,zoom]})],{type:'application/json'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='@@title@@-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function importDraft(){
 const f=document.createElement('input');f.type='file';f.accept='.json'
 f.onchange=async()=>{try{
  const r=JSON.parse(await f.files[0].text())
  if(r.inkpad!==1||!valid(r.paths)||drag)throw Error()
  current({id:uid(),rev:'',stamp:0,paths:r.paths});fit();checkpoint(true);notify('已导入为新稿')
 }catch{notify('无法导入，请选择手写板备份')}}
 f.click()
}
function drafts(){
 localPapers();menu.hidden=false;menu.dataset.key='drafts'
 menu.innerHTML='<h3>本机草稿</h3><small>仅限当前本地存储，换设备请导出并导入 JSON。</small>'
 row('备份笔迹','导出 JSON',exportDraft);row('恢复为新稿','导入 JSON',importDraft)
 row('空白画板','新建',()=>{current({id:uid(),rev:'',stamp:0,paths:[],view:[0,0,1]});checkpoint(true);closePanel()})
 for(const r of newest())row(new Date(r.stamp).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' · '+r.paths.length+' 笔',r.id===docId?'当前':'打开',()=>{current(r);closePanel();info('已恢复 · '+paths.length+' 笔')})
 row('','完成',closePanel)
}
addEventListener('storage',e=>{if(e.key?.startsWith(prefix)&&e.newValue)try{remember(JSON.parse(e.newValue))}catch{}})
addEventListener('pagehide',()=>checkpoint(true))
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint(true)})
