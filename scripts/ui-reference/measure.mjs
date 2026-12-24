import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const out = process.argv[2] || 'ui-measure-output';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 for(const width of [390,430]) {
  const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-US',serviceWorkers:'block'});
  const blocked=new Set();
  await context.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin==='http://127.0.0.1:4173'&&!u.pathname.startsWith('/api/')&&['GET','HEAD'].includes(route.request().method()))return route.continue();blocked.add(u.origin+u.pathname);return route.abort();});
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/me',{waitUntil:'domcontentloaded',timeout:60000});
  await page.getByText(/click to login/i).first().waitFor({timeout:20000});
  await page.evaluate(()=>document.fonts.ready);
  const result=await page.evaluate(()=>({url:location.pathname,viewport:{width:innerWidth,height:innerHeight},elements:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'}).slice(0,2500).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName,role:e.getAttribute('role'),label:e.getAttribute('aria-label'),text:e.children.length===0?e.textContent.trim().slice(0,160):undefined,rect:{x:r.x,y:r.y,width:r.width,height:r.height},styles:Object.fromEntries(['display','position','fontFamily','fontSize','fontWeight','lineHeight','color','backgroundColor','borderRadius','borderWidth','padding','margin','gap','flexDirection','alignItems','justifyContent','boxShadow'].map(k=>[k,s[k]]))}})}));
  await page.screenshot({path:`${out}/mine-${width}.png`,fullPage:true,animations:'disabled'});
  await writeFile(`${out}/mine-${width}.json`,JSON.stringify({...result,state:'guest-offline-fixture',blockedRequests:[...blocked],visualVerified:false},null,2));
  await context.close();
 }
}finally{await browser.close()}
