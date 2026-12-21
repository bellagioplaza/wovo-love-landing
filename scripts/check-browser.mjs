import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { strict as assert } from 'node:assert'
const require = createRequire(resolve(process.env.WOVO_BROWSER_TOOL_ROOT || '.', 'package.json'))
const { chromium } = require('@playwright/test')
const { default: AxeBuilder } = require('@axe-core/playwright')
const port=String(process.env.WOVO_WEB_TEST_PORT ?? '5189')
const origin='http://127.0.0.1:'+port
const server=spawn(process.execPath,['scripts/serve.mjs',port],{stdio:['ignore','inherit','inherit'],windowsHide:true})
let browser
try {
 for(let n=0;n<40;n++){
  try{const r=await fetch(origin);if(r.ok)break}catch{}
  if(n===39)throw Error('preview server did not start')
  await delay(250)
 }
 browser=await chromium.launch({channel:process.env.WOVO_BROWSER_CHANNEL || 'chrome',headless:true})
 mkdirSync('test-results',{recursive:true})
 const pages=['/','/safety/','/support/','/privacy/','/terms/','/community-guidelines/','/account-deletion/','/availability/']
 let count=0
 for(const width of [1440,768,390,320]){
   const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<721,reducedMotion:'reduce'})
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
     if(path==='/') {
       if(width===390) await page.screenshot({path:'test-results/home-mobile-fold.png'})
       const tabs=page.getByRole('tab')
       assert.equal(await tabs.count(),4)
       await tabs.nth(0).focus()
       await page.keyboard.press('ArrowDown')
       assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true')
       await page.keyboard.press('End')
       assert.equal(await tabs.nth(3).getAttribute('aria-selected'),'true')
       if(width<721) await tabs.nth(2).tap(); else await tabs.nth(2).click()
       assert.equal(await tabs.nth(2).getAttribute('aria-selected'),'true')
       assert.equal(await page.getByRole('tabpanel').count(),1)
       const check=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
       assert.deepEqual(check.violations.map(v=>v.id),[])
       await page.locator('#journey').screenshot({path:'test-results/journey-'+width+'.png'})
       if(width<=720){
         const menu=page.getByRole('button',{name:/Menu/})
         await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true')
         await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false')
       }
       await tabs.nth(0).click()
       assert.equal(await page.locator('.product-preview').first().evaluate(e=>getComputedStyle(e).transform),'none')
     }
     if(path==='/account-deletion/')assert.match(await page.getByRole('link',{name:'Request deletion assistance'}).getAttribute('href'),/^mailto:/)
     await page.close()
     count++
   }
   await context.close()
 }
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}})
 const fallback=await nojs.newPage();await fallback.goto(origin+'/')
 assert.equal(await fallback.locator('.journey-panel:visible').count(),4)
 assert.equal(await fallback.getByRole('navigation',{name:'Main navigation'}).isVisible(),true)
 await nojs.close()
 const normal=await browser.newContext({viewport:{width:1440,height:900}})
 await normal.addInitScript(()=>{window.__layoutShifts=0;new PerformanceObserver(list=>{for(const entry of list.getEntries()) if(!entry.hadRecentInput)window.__layoutShifts+=entry.value}).observe({type:'layout-shift',buffered:true})})
 const performance=await normal.newPage();await performance.goto(origin+'/');await performance.evaluate(()=>document.fonts.ready);await performance.waitForTimeout(600)
 const metrics=await performance.evaluate(()=>({cls:window.__layoutShifts,bytes:performance.getEntriesByType('resource').reduce((sum,e)=>sum+e.transferSize,0),heroLoaded:document.querySelector('.hero-image img').complete}))
 assert.ok(metrics.cls<0.1&&metrics.heroLoaded);assert.ok(metrics.bytes<900000)
 console.log('Local performance',JSON.stringify(metrics))
 await performance.screenshot({path:'test-results/home-cinematic-1440.png',fullPage:true})
 await normal.close()
 console.log('PASS '+count+' desktop and responsive page checks, WCAG 2.2 AA axe, no external requests, link and layout checks.')
} finally {
 if(browser)await browser.close()
 server.kill()
}
