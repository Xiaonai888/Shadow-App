import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
/** Retains Batch 31 call signature; fourth argument adds verified finalized R2 URLs. */
export async function publishReaderText(account:Account,content:string,signal:AbortSignal,images:string[]=[]){
 const text=content.trim();
 if(text.length>10000||(!text&&!images.length))throw Error('INVALID_POST_CONTENT');
 if(images.length>5||new Set(images).size!==images.length||images.some(s=>typeof s!=='string'||s.length>2200||!/^https:\/\/[^\s/?#]+\//.test(s)))throw Error('INVALID_POST_IMAGES');
 if(!account?.token)throw Error('LOGIN_REQUIRED');
 const lease=sessionRequest(signal,25000);
 try{
  lease.assertCurrent();
  const r=await fetch('https://shadow-backend-kucw.onrender.com/api/reader-posts/me',{
   method:'POST',headers:{Authorization:`Bearer ${account.token}`,'Content-Type':'application/json',Accept:'application/json'},
   body:JSON.stringify({content:text,image_urls:images,visibility:'public',comments_permission:'everyone',story_sharing:false}),
   signal:lease.signal,credentials:'omit',
  });
  const d=await r.json().catch(()=>null);lease.assertCurrent();
  // Backend status 207 can mean saved despite post-tag sync warning; never retry blindly.
  if(d?.post_saved===true)return 'partial' as const;
  if(!r.ok||d?.ok!==true)throw Error('PUBLISH_UNCONFIRMED');
  return 'saved' as const;
 }finally{lease.dispose();}
}
