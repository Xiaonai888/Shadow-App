import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
export async function publishReaderText(account:Account,content:string,signal:AbortSignal){
 const text=content.trim();if(!text||text.length>1000)throw Error('INVALID_TEXT');
 const lease=sessionRequest(signal,20000);
 try{lease.assertCurrent();const r=await fetch('https://shadow-backend-kucw.onrender.com/api/reader-posts/me',{method:'POST',headers:{Authorization:`Bearer ${account.token}`,'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({content:text,image_urls:[],visibility:'public',comments_permission:'everyone',story_sharing:false}),signal:lease.signal,credentials:'omit'});const d=await r.json();lease.assertCurrent();if(d.post_saved===true)return 'partial';if(!r.ok||d.ok!==true)throw Error('PUBLISH_UNCONFIRMED');return 'saved';}finally{lease.dispose();}
}
