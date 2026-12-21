import { strict as assert } from 'node:assert'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
const pages=['','safety','support','privacy','terms','community-guidelines','account-deletion','availability']
for(const page of pages){
 const text=readFileSync(join('dist',page,'index.html'),'utf8')
 assert.match(text,/<title>[^<]+<\/title>/)
 assert.match(text,/<meta name="description" content="[^"]+">/)
 assert.match(text,/<meta name="robots" content="noindex,nofollow">/)
 assert.doesNotMatch(text,/aria-hidden="true">\?<|<span>\? 2026|preview \? public/,'avoid corrupted symbols')
 assert.equal((text.match(/<h1>/g)||[]).length,1)
 assert.equal((text.match(/<script defer src="\/site\.js"><\/script>/g)||[]).length,1)
 assert.doesNotMatch(text.replace(/<script defer src="\/site\.js"><\/script>/g,''),/<script|<form|src="https?:|href="https?:\/\/(?!www\.wovo\.love\/)/i)
 assert.ok(text.includes('<link rel="canonical" href="https://www.wovo.love/'+(page?page+'/':'')+'">'),page+' canonical URL')
 for(const match of text.matchAll(/srcset="([^"]+)"/g)) for(const candidate of match[1].split(',')) {
   const asset=candidate.trim().split(/\s+/)[0];assert.ok(asset.startsWith('/')&&existsSync(resolve('dist','.'+asset)),page+' srcset '+asset)
 }
 for(const m of text.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
   const url=new URL(m[1],'https://www.wovo.love')
   let target=resolve('dist','.'+url.pathname)
   assert.ok(existsSync(target),page+': '+m[1])
   if(statSync(target).isDirectory())target=join(target,'index.html')
   assert.ok(existsSync(target),page+': '+m[1])
   if(url.hash)assert.ok(readFileSync(target,'utf8').includes('id="'+url.hash.slice(1)+'"'))
 }
}
for(const page of ['privacy','terms','community-guidelines'])assert.match(readFileSync(join('dist',page,'index.html'),'utf8'),/Draft for company and counsel review/)
assert.match(readFileSync('dist/account-deletion/index.html','utf8'),/Request deletion assistance/)
assert.match(readFileSync('dist/safety/index.html','utf8'),/href="\/support\/#account-or-safety-help"/)
const support=readFileSync('dist/support/index.html','utf8')
assert.match(support,/mailto:safety@wovo\.love\?subject=WOVO%20safety%20or%20account%20assistance/)
assert.match(support,/mailto:support@wovo\.love\?subject=WOVO%20Love%20inquiry/)
assert.match(readFileSync('dist/account-deletion/index.html','utf8'),/mailto:support@wovo\.love\?subject=WOVO%20account%20deletion%20assistance/)
for(const page of pages)assert.doesNotMatch(readFileSync(join('dist',page,'index.html'),'utf8'),/bellagioplaza/,page+': legacy prototype inbox')
assert.match(support,/If you do not have an account/)
assert.match(support,/Dedicated monitoring and verification/)
assert.match(readFileSync('dist/robots.txt','utf8'),/Disallow: \/\s*$/)
assert.match(readFileSync('dist/_headers','utf8'),/Content-Security-Policy: default-src 'none'/)
console.log('PASS eight pages, routes, local assets, metadata, draft policy gates and account-deletion assistance link.')
