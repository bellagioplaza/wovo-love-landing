import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, resolve, sep } from 'node:path'
const root=resolve('dist'), port=Number(process.argv[2]??5189)
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.jpg':'image/jpeg','.woff2':'font/woff2','.png':'image/png','.txt':'text/plain; charset=utf-8'}
const headers=Object.fromEntries(readFileSync(join(root,'_headers'),'utf8').split(/\r?\n/).filter(line=>line.startsWith('  ')).map(line=>{const i=line.indexOf(':');return [line.slice(0,i).trim(),line.slice(i+1).trim()]}))
createServer((req,res)=>{
 let p
 try{p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname))}catch{res.writeHead(400).end();return}
 if(p!==root&&!p.startsWith(root+sep)){res.writeHead(403).end();return}
 if(existsSync(p)&&statSync(p).isDirectory())p=join(p,'index.html')
 if(!existsSync(p)||!statSync(p).isFile()){res.writeHead(404,headers).end('Page not found');return}
 res.writeHead(200,{...headers,'Content-Type':types[extname(p)]??'application/octet-stream'})
 res.end(readFileSync(p))
}).listen(port,'127.0.0.1',()=>console.log('Private preview listening on http://127.0.0.1:'+port))
