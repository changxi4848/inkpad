const resource={uri:'ui://inkpad/board-v12.html',name:'@@title@@',mimeType:'text/html;profile=mcp-app'}
const icons=['light','dark'].map(theme=>{
 const color=theme==='dark'?'#f2f4ee':'#202421'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="'+color+'" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/><path d="M7 13l1-4 7-7a1.5 1.5 0 0 1 2 0l1 1a1.5 1.5 0 0 1 0 2l-7 7zM13 4l3 3"/></svg>'
 return {src:'data:image/svg+xml;base64,'+btoa(svg),mimeType:'image/svg+xml',theme,sizes:['20x20']}
})
const tool={icons,name:'open_inkpad',title:'@@title@@',description:'@@description@@ 作者 @@author@@。',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,openWorldHint:false},_meta:{ui:{resourceUri:resource.uri},'openai/ui':{entrypoints:[{type:'thread'}]}}}
const capabilities={tools:{},resources:{}}
function run(method,p){
 const result=dispatch(method,p)
 if(['server/discover','tools/list','resources/list','resources/templates/list','resources/read'].includes(method)){
  return {...result,ttlMs:0,cacheScope:'private'}
 }
 return result
}
function dispatch(method,p){
 switch(method){
 case 'server/discover': return {supportedVersions:['2026-07-28'],capabilities,serverInfo:{name:'inkpad',version:'@@version@@',title:'@@title@@'}}
 case 'initialize':return {protocolVersion:p.protocolVersion,capabilities,serverInfo:{name:'inkpad',version:'@@version@@',title:'@@title@@'}}
 case 'ping':return {}
 case 'tools/list':return {tools:[tool]}
 case 'tools/call':return p.name===tool.name?{content:[{type:'text',text:'@@title@@'}],_meta:{'openai/outputTemplate':resource.uri}}:{isError:true,content:[{type:'text',text:'未知工具'}]}
 case 'resources/list':return {resources:[resource]}
 case 'resources/templates/list':return {resourceTemplates:[]}
 case 'resources/read':if([resource.uri,'ui://inkpad/board-v11.html','ui://inkpad/board-v10.html','ui://inkpad/board-v9.html','ui://inkpad/board-v8.html','ui://inkpad/board-v7.html','ui://inkpad/board-v6.html','ui://inkpad/board-v5.html','ui://inkpad/board-v4.html','ui://inkpad/board-v3.html','ui://inkpad/board-v1.html','ui://inkpad/board-v2.html'].includes(p.uri))return {contents:[{...resource,uri:p.uri,text:board}]};throw {code:-32602,message:'Unknown resource'}
 default:throw {code:-32601,message:'Unknown method'}
 }
}
export default {async fetch(req){
 const path=new URL(req.url).pathname
 if(path==='/'&&req.method==='GET')return new Response(board,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"frame-ancestors 'none'"}})
 if(path!=='/mcp')return new Response(null,{status:404})
 if(req.method!=='POST')return new Response(null,{status:405})
 let id=null
 try{
  const call=await req.json()
  if(call.id===undefined)return new Response(null,{status:202})
  id=call.id
  return Response.json({jsonrpc:'2.0',id,result:run(call.method,call.params||{})})
 }catch(e){return Response.json({jsonrpc:'2.0',id,error:e.code<0?e:{code:-32700,message:'Invalid JSON'}})}
}}
