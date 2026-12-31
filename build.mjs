import fs from 'node:fs'
const info=JSON.parse(fs.readFileSync('plugin-info.json','utf8'))
const expand=s=>s.replace(/@@(title|author|version|description)@@/g,(_,key)=>info[key])
fs.mkdirSync('dist/server',{recursive:true})
const scripts=['memory','lasso','geometry','controls','sent','input','panel']
const board=expand(fs.readFileSync('board.html','utf8')
 .replace('/*CSS*/',()=>fs.readFileSync('extra.css','utf8'))
 .replace('/*EXTRA*/',()=>scripts.map(name=>fs.readFileSync(name+'.js','utf8')).join('\n')))
fs.writeFileSync('dist/server/index.js','const board='+JSON.stringify(board)+';\n'+expand(fs.readFileSync('worker.mjs','utf8')))

// The downloadable page has no host bridge, even when embedded by a third party.
const standalone=board
 .replace(/\/\*HOST_START\*\/[^]*?\/\*HOST_END\*\//,'const ready=false;let busy=false;')
 .replace(/\/\*MESSAGE_START\*\/[^]*?\/\*MESSAGE_END\*\//,'')
 .replaceAll('parent===window','true').replaceAll('parent!==window','false')
 .replaceAll(info.description,'书写、圈选并复制图片，或保存 PNG。在更多菜单中可以导出笔迹备份。')
 .replace("send:['发送选区或全部 · Ctrl+Enter','M12 20V4 M5 11l7-7 7 7']", "send:['复制或保存图片','M9 9H21V21H9ZM15 6V3H3V15H6']")
 .replace("send:'发送'", "send:'复制或保存图片'")
 .replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data: blob:; base-uri \'none\'; form-action \'none\'">')
if(/postMessage|ui\/message|ui\/initialize/.test(standalone))throw Error('Unexpected host bridge')
fs.mkdirSync('docs',{recursive:true})
fs.writeFileSync('index.html',standalone)
