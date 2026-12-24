import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const out=process.argv[2]||'ui-measure-output';
await mkdir(out,{recursive:true});
const origin='http://127.0.0.1:4173';
const allowed=u=> (u.origin==='https://cdn.tailwindcss.com'&&u.pathname==='/') || (u.origin==='https://cdnjs.cloudflare.com'&&u.pathname.startsWith('/ajax/libs/font-awesome/6.4.0/')) || (u.origin==='https://unpkg.com'&&u.pathname.startsWith('/swiper@12.1.2/')) || (u.origin==='https://fonts.googleapis.com'&&u.pathname==='/css2') || (u.origin==='https://fonts.gstatic.com'&&u.pathname.startsWith('/s/'));
const browser=await chromium.launch({headless:true});
try {
 for(const width of [390,430]) {
  const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-US',serviceWorkers:'block'});
  const blocked=new Set(),failed=new Set();
  await context.route('**/*',route=>{const u=new URL(route.request().url());if(['GET','HEAD'].includes(route.request().method())&&((u.origin===origin&&!/^\/api(?:\/|$)/.test(u.pathname))||allowed(u)))return route.continue();blocked.add(u.origin+u.pathname);return route.abort();});
  const page=await context.newPage();
  page.on('requestfailed',r=>{const u=new URL(r.url());if(allowed(u))failed.add(u.origin+u.pathname);});
  page.on('response',r=>{const u=new URL(r.url());if(allowed(u)&&r.status()>=400)failed.add(u.origin+u.pathname);});
  await page.goto(origin+'/me',{waitUntil:'load',timeout:60000});
  await page.getByText(/click to login/i).first().waitFor({timeout:20000});
  let layoutError=null;
  try {await page.waitForFunction(()=>{const a=document.querySelector('[aria-label="Support"]'),b=document.querySelector('[aria-label="Settings"]');if(!a||!b)return false;const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return x.x>innerWidth/2&&y.x>x.x&&Math.abs(x.y-y.y)<12;},{},{timeout:20000});}catch{layoutError='Mine header layout not ready: expected right-aligned Support and Settings';}
  await page.evaluate(()=>document.fonts.ready);
  const result=await page.evaluate(()=>({url:location.pathname,viewport:{width:innerWidth,height:innerHeight},elements:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'}).slice(0,2500).map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName,role:e.getAttribute('role'),label:e.getAttribute('aria-label'),text:e.children.length===0?e.textContent.trim().slice(0,160):undefined,rect:{x:r.x,y:r.y,width:r.width,height:r.height},styles:Object.fromEntries(['display','position','fontFamily','fontSize','fontWeight','lineHeight','color','backgroundColor','borderRadius','borderWidth','padding','margin','gap','flexDirection','alignItems','justifyContent','boxShadow'].map(k=>[k,s[k]]))}})}));
  await page.screenshot({path:`${out}/mine-${width}.png`,fullPage:true,animations:'disabled'});
  const valid=!layoutError&&!failed.size&&result.viewport.width===width;
  await writeFile(`${out}/mine-${width}.json`,JSON.stringify({...result,state:'guest-offline-fixture',blockedRequests:[...blocked],failedStyleAssets:[...failed],layoutError,measurementValid:valid,visualVerified:false},null,2));
  await context.close();
  if(!valid){console.error('Invalid UI measurement',width,layoutError,[...failed]);process.exitCode=1;}
 }
}finally{await browser.close()}
