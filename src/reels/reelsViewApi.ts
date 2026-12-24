/** Authenticated Reel view V2. At most one fast call per reel/account/30min.
 * Qualified reporting requires verified player position and duration, not synthetic timers.
 */
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';

const API='https://shadow-backend-kucw.onrender.com/api/fast/videos';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const COOLDOWN_MS=30*60*1000;
const CACHE_CAP=100;
const reported=new Map<string,number>();
const pending=new Set<string>();
registerPrivateCleanup(()=>{reported.clear();pending.clear();});
export type ViewReceipt={counted:boolean;viewCount:number;reason:string;requiresQualified:boolean};

export function parseViewReceipt(value:unknown):ViewReceipt{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('VIEW_INVALID_RESPONSE');
 const data=value as Record<string,unknown>;
 const count=Number(data.view_count);
 if(data.ok!==true||typeof data.counted!=='boolean'||!Number.isSafeInteger(count)||count<0)throw Error('VIEW_INVALID_RESPONSE');
 return {counted:data.counted,viewCount:count,reason:typeof data.reason==='string'?data.reason.slice(0,80):'',requiresQualified:data.requires_qualified_view===true};
}
/** Server can reject repeated views. Never retry automatically, particularly on 429. */
export async function reportFastReelView(reelId:string,account:Account,signal?:AbortSignal,mode:'fast'|'qualified'='fast',watch?:{seconds:number;duration:number}):Promise<ViewReceipt|null>{
 if(!UUID.test(reelId)||!account?.token||!UUID.test(account.accountId))return null;
 if(mode==='qualified'){
  if(!watch||!Number.isFinite(watch.seconds)||!Number.isFinite(watch.duration)||watch.duration<=0||watch.duration>43200||watch.seconds<=0||watch.seconds>watch.duration+1)return null;
 }
 const key=`${account.accountId}:${reelId}:${mode}`;
 const now=Date.now();if(pending.has(key)||(reported.get(key)||0)>now-COOLDOWN_MS)return null;
 pending.add(key);
 const request=sessionRequest(signal,12000);
 try{
  request.assertCurrent();
  const body=mode==='fast'?{mode:'fast'}:{mode:'qualified',watched_seconds:watch!.seconds,video_duration_seconds:watch!.duration};
  const response=await fetch(`${API}/${reelId}/view/v2`,{method:'POST',signal:request.signal,credentials:'omit',headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify(body)});
  request.assertCurrent();
  if(!response.ok)throw Error(`REEL_VIEW_HTTP_${response.status}`);
  const result=parseViewReceipt(await response.json());
  request.assertCurrent();
  reported.set(key,Date.now());
  while(reported.size>CACHE_CAP){const first=reported.keys().next().value;if(first===undefined)break;reported.delete(first);}
  return result;
 }finally{pending.delete(key);request.dispose();}
}
