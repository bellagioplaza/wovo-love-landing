import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
// Default: private-review build in dist (noindex, preview banner, no-store). `--public` writes dist-public for the
// approved public release; it refuses while any page still carries draft policy text or the pending-mailbox notice.
const pub = process.argv.includes('--public')
const out = pub ? 'dist-public' : 'dist'
const files=['index.html','styles.css','site.js','assets','safety','support','privacy','terms','community-guidelines','account-deletion','availability','robots.txt','_headers']
const pages=['','safety','support','privacy','terms','community-guidelines','account-deletion','availability']
if(pub){
  const pending=pages.filter(p=>/Draft for company and counsel review|Dedicated monitoring and verification of the support, safety and privacy channels are pending/.test(readFileSync(join(p,'index.html'),'utf8')))
  if(pending.length){console.error('Refusing public build: approved text still pending on '+pending.map(p=>p||'home').join(', '));process.exit(1)}
  rmSync(out,{recursive:true,force:true})
}
mkdirSync(out,{recursive:true})
for(const file of files) cpSync(file,join(out,file),{recursive:true,force:true})
let headerLines = readFileSync('_headers', 'utf8').split(/\r?\n/).filter(line => line.startsWith('  '))
if(pub){
  headerLines = headerLines.filter(l=>!/X-Robots-Tag/.test(l)).map(l=>/Cache-Control/.test(l)?'  Cache-Control: public, max-age=300':l)
  writeFileSync(join(out,'_headers'),'/*\n'+headerLines.join('\n')+'\n')
  for(const p of pages){
    const f=join(out,p,'index.html')
    writeFileSync(f,readFileSync(f,'utf8').replace('<meta name="robots" content="noindex,nofollow">','<meta name="robots" content="index,follow">').replace('<span>Private review preview &middot; public release pending</span>',''))
  }
  writeFileSync(join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: https://www.wovo.love/sitemap.xml\n')
  writeFileSync(join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>`  <url><loc>https://www.wovo.love/${p?p+'/':''}</loc></url>`).join('\n')+'\n</urlset>\n')
}
const headerRules = headerLines.map(line => {
  const colon = line.indexOf(':')
  return '  Header always set ' + line.slice(0, colon).trim() + ' "' + line.slice(colon + 1).trim() + '"'
})
writeFileSync(join(out,'.htaccess'), [pub ? '# Public release headers.' : '# Private review headers; configure hosting access separately.', 'DirectoryIndex index.html', '<IfModule mod_headers.c>', ...headerRules, '</IfModule>', ''].join('\n'))
const count=(d)=>readdirSync(d).reduce((n,f)=>n+(statSync(join(d,f)).isDirectory()?count(join(d,f)):1),0)
console.log(`Built ${pub?'PUBLIC':'private-review'} static site (8 pages, ${count(out)} files) in ${out}.`)
