// Capture a real 390/430 x 844 browser viewport. Read-only local Web fixture.
// Deliberately separate from measure.mjs so measured full-page screenshots stay unchanged.
import { chromium } from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';

const output=resolve(process.argv[2]||'ui-visual-output');
const origin='http://127.0.0.1:4173';
const allowed=(u)=>
 (u.origin==='https://cdn.tailwindcss.com'&&u.pathname==='/')||
 (u.origin==='https://cdnjs.cloudflare.com'&&u.pathname.startsWith('/ajax/libs/font-awesome/6.4.0/'))||
 (u.origin==='https://unpkg.com'&&u.pathname.startsWith('/swiper@12.1.2/'))||
 (u.origin==='https://fonts.googleapis.com'&&u.pathname==='/css2')||
 (u.origin==='https://fonts.gstatic.com'&&u.pathname.startsWith('/s/'));
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
let invalid=false;
const results=[];
try {
 for(const width of [390,430]){
  const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-US',serviceWorkers:'block'});
  const errors=new Set(),blocked=new Set();
  await context.route('**/*',route=>{
   const req=route.request(),u=new URL(req.url());
   if(['GET','HEAD'].includes(req.method()) && ((u.origin===origin&&!/^\/api(?:\/|$)/.test(u.pathname))||allowed(u)))return route.continue();
   blocked.add(u.origin+u.pathname);return route.abort();
  });
  const page=await context.newPage();
  page.on('requestfailed',req=>{const u=new URL(req.url());if(allowed(u))errors.add(u.origin+u.pathname);});
  page.on('response',res=>{const u=new URL(res.url());if(allowed(u)&&res.status()>=400)errors.add(u.origin+u.pathname);});
  try{
   await page.goto(origin+'/me',{waitUntil:'load',timeout:60000});
   await page.getByText(/click to login/i).first().waitFor({timeout:20000});
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForFunction(()=>{
    const a=document.querySelector('[aria-label="Support"]'),b=document.querySelector('[aria-label="Settings"]');
    if(!a||!b)return false;
    const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
    return x.x>innerWidth/2&&y.x>x.x&&Math.abs(x.y-y.y)<12;
   },null,{timeout:20000});
   const actual=await page.evaluate(()=>({width:innerWidth,height:innerHeight,pathname:location.pathname}));
   if(actual.width!==width||actual.height!==844||errors.size)throw Error(`Unexpected viewport or missing stylesheet/font: ${JSON.stringify(actual)}; ${[...errors].join(',')}`);
   await page.screenshot({path:`${output}/mine-${width}-viewport.png`,fullPage:false,animations:'disabled'});
   results.push({width,height:844,status:'captured',web:actual,failedStyleAssets:[],blockedRequests:[...blocked].length});
  }catch(error){invalid=true;results.push({width,status:'invalid',reason:String(error).slice(0,350),failedStyleAssets:[...errors]});}
  finally{await context.close();}
 }
}finally{await browser.close();}
await writeFile(`${output}/viewport-capture.json`,JSON.stringify({schemaVersion:1,fixture:'guest-offline',webViewportCaptured:!invalid,results,visualParityVerified:false},null,2));
if(invalid)process.exitCode=1;
