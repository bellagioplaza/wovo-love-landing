import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const files=['index.html','styles.css','site.js','assets','safety','support','privacy','terms','community-guidelines','account-deletion','availability','robots.txt','_headers']
mkdirSync('dist',{recursive:true})
for(const file of files) cpSync(file,join('dist',file),{recursive:true,force:true})
const headerRules = readFileSync('_headers', 'utf8').split(/\r?\n/).filter(line => line.startsWith('  ')).map(line => {
  const colon = line.indexOf(':')
  return '  Header always set ' + line.slice(0, colon).trim() + ' "' + line.slice(colon + 1).trim() + '"'
})
writeFileSync('dist/.htaccess', ['# Private review headers; configure hosting access separately.', 'DirectoryIndex index.html', '<IfModule mod_headers.c>', ...headerRules, '</IfModule>', ''].join('\n'))
console.log('Built private-review static site (8 pages).')
