import { cpSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
const files=['index.html','styles.css','assets','safety','support','privacy','terms','community-guidelines','account-deletion','availability','robots.txt','_headers']
mkdirSync('dist',{recursive:true})
for(const file of files) cpSync(file,join('dist',file),{recursive:true,force:true})
console.log('Built private-review static site (8 pages).')
