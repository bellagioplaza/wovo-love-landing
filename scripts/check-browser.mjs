import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { strict as assert } from 'node:assert'
const require = createRequire(resolve(process.env.WOVO_BROWSER_TOOL_ROOT || '.', 'package.json'))
const { chromium } = require('@playwright/test')
const { default: AxeBuilder } = require('@axe-core/playwright')
const origin='http://127.0.0.1:5188'
const server=spawn(process.execPath,['scripts/serve.mjs','5188'],{stdio:['ignore','inherit','inherit'],windowsHide:true})
let browser
try {
 for(let n=0;n<40;n++){
  try{const r=await fetch(origin);if(r.ok)break}catch{}
  if(n===39)throw Error('preview server did not start')
  await delay(250)
 }
 browser=await chromium.launch({channel:'chrome',headless:true})
 mkdirSync('test-results',{recursive:true})
 const pages=['/','/safety/','/support/','/privacy/','/terms/','/community-guidelines/','/account-deletion/','/availability/']
 let count=0
 for(const width of [1440,390,320]){
   const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'})
   for(const path of pages){
     const page=await context.newPage()
     const errors=[]
     page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
     page.on('request',r=>{if(!r.url().startsWith(origin+'/'))errors.push('External '+r.url())})
     const response=await page.goto(origin+path)
     assert.equal(response.status(),200)
     assert.match(response.headers()['content-security-policy'],/default-src 'none'/)
     assert.equal(response.headers()['x-robots-tag'],'noindex, nofollow')
     await page.evaluate(()=>document.fonts.ready)
     assert.equal(await page.locator('h1').count(),1)
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' horizontal overflow '+width)
     const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
     assert.deepEqual(axe.violations.map(x=>({id:x.id,nodes:x.nodes.map(y=>y.target)})),[],path+' '+width+' axe')
     assert.deepEqual(errors,[],path+' '+width+' console/network')
     if(path==='/'||path==='/account-deletion/')await page.screenshot({path:'test-results/'+(path==='/'?'home':'deletion')+'-'+width+'.png',fullPage:true})
     if(path==='/account-deletion/')assert.match(await page.getByRole('link',{name:'Request deletion assistance'}).getAttribute('href'),/^mailto:/)
     await page.close()
     count++
   }
   await context.close()
 }
 console.log('PASS '+count+' desktop and responsive page checks, WCAG 2.2 AA axe, no external requests, link and layout checks.')
} finally {
 if(browser)await browser.close()
 server.kill()
}
