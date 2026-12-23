import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import {validId} from '../story/storyTypes';
export type OwnedStory={id:string;title:string;type:string;status:string;episodes:number};
let cache:{owner:string;token:string;at:number;items:OwnedStory[]}|null=null;
registerPrivateCleanup(()=>{cache=null;});
export async function loadMyStories(account:Account,signal:AbortSignal,force=false){
 if(!account.token)throw Error('LOGIN_REQUIRED');
 if(!force&&cache?.owner===account.accountId&&cache.token===account.token&&Date.now()-cache.at<180000)return cache.items;
 const request=sessionRequest(signal);
 try{request.assertCurrent();const r=await fetch('https://shadow-backend-kucw.onrender.com/api/stories/my?view=summary',{headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json'},signal:request.signal});request.assertCurrent();if(!r.ok)throw Error('FETCH_FAILED');const d=await r.json();request.assertCurrent();if(d.ok!==true||!Array.isArray(d.stories))throw Error('INVALID_RESPONSE');
 const items:OwnedStory[]=d.stories.flatMap((s:any)=>s&&validId(s.id)&&typeof s.title==='string'&&['novel','manga','chat_story'].includes(s.story_type)?[{id:s.id,title:s.title,type:s.story_type,status:String(s.status||''),episodes:Math.max(0,Number(s.total_episodes)||0)}]:[]);cache={owner:account.accountId,token:account.token,at:Date.now(),items};return items;
 }finally{request.dispose();}
}
