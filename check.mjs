import app from './dist/server/index.js'
import assert from 'node:assert/strict'
async function rpc(method,params={}){return (await (await app.fetch(new Request('https://example.org/mcp',{method:'POST',body:JSON.stringify({method,params,id:1,jsonrpc:'2.0'})}))).json()).result}
assert((await rpc('server/discover')).capabilities.tools)
const [tool]=(await rpc('tools/list')).tools
assert.equal(tool._meta['openai/ui'].entrypoints[0].type,'thread')
const result=await rpc('tools/call',{name:tool.name,arguments:{}})
const [html]=(await rpc('resources/read',{uri:result._meta['openai/outputTemplate']})).contents
assert(html.text.includes('ui/message')&&html.text.includes("target:'active',send:mode==='send'")&&!html.text.includes('fetch('))
console.log('PASS')

for(const method of ['server/discover','tools/list','resources/list','resources/templates/list','resources/read']){
 const response=await rpc(method,method==='resources/read'?{uri:html.uri}:{})
 assert.equal(response.ttlMs,0)
 assert.equal(response.cacheScope,'private')
}
console.log('MCP cache contract PASS')
assert.equal(tool.icons.length,2)
for (const i of tool.icons) assert(atob(i.src.split(',')[1]).includes('<svg'))
const legacy=await rpc('resources/read',{uri:'ui://inkpad/board-v1.html'})
assert.equal(legacy.contents[0].text,html.text)
assert(html.text.includes('indexedDB.open')&&html.text.includes('showSent(img,sentBounds,sentDoc)')&&html.text.includes('flash(bounds)'))
console.log('Icon and resource compatibility PASS')

const info=JSON.parse((await import('node:fs')).readFileSync('plugin-info.json','utf8'))
assert.equal(tool.title,info.title)
assert(html.text.includes(info.author)&&!html.text.includes('@@'))
for(const method of ['initialize','server/discover'])assert.equal((await rpc(method)).serverInfo.version,info.version)
assert.equal((await rpc('resources/read',{uri:'ui://inkpad/board-v11.html'})).contents[0].text,html.text)

const standalone=(await import('node:fs')).readFileSync('index.html','utf8')
assert(!/postMessage|ui\/message|ui\/initialize|fetch\(/.test(standalone))
for(const [,source] of standalone.matchAll(/<script>([^]*?)<\/script>/g))new Function(source)
console.log('Standalone build PASS')
