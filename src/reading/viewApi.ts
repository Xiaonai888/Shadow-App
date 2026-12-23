import * as Crypto from 'expo-crypto';
import type {Account} from '../auth/authTypes';
import type {EpisodeRead} from './episodeTypes';
import {validId} from '../story/storyTypes';
import {sessionLifecycle} from '../auth/sessionLifecycle';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';
type Evidence={scope:string;storyId:string;episodeId:string;eventId:string;at:number};
let evidence:Evidence[]=[];
registerPrivateCleanup(()=>{evidence=[];});
export async function sendQualifiedView(account:Account,episode:EpisodeRead){
 if(!validId(account.accountId)||!validId(episode.storyId)||!validId(episode.episodeId)||!account.token)return;
 const eventId=Crypto.randomUUID(),now=Date.now();evidence=evidence.filter(x=>now-x.at<86400000&&now>=x.at).slice(-20);
 const pending=evidence.find(x=>x.scope===account.accountId&&x.storyId===episode.storyId&&x.episodeId===episode.episodeId);
 const lease=sessionLifecycle.snapshot();const request=sessionRequest();
 const remember=()=>{if(sessionLifecycle.current(lease.generation))evidence=[...evidence,{scope:account.accountId,storyId:episode.storyId,episodeId:episode.episodeId,eventId,at:now}].slice(-20);};
 try{request.assertCurrent();const r=await fetch(`https://shadow-backend-kucw.onrender.com/api/public/stories/${episode.storyId}/episodes/${episode.episodeId}/view`,{method:'POST',headers:{Authorization:`Bearer ${account.token}`,'Content-Type':'application/json'},body:JSON.stringify({mode:'qualified',view_event_id:eventId,...(pending?{recovery_evidence:{event_id:pending.eventId,mode:'qualified'}}:{})}),signal:request.signal});const d=await r.json().catch(()=>null);request.assertCurrent();if(pending&&d?.recovery_evidence_ack===pending.eventId)evidence=evidence.filter(x=>x.eventId!==pending.eventId);if(r.status>=500||(r.ok&&typeof d?.view?.counted!=='boolean'))remember();}catch{remember();}finally{request.dispose();}
}
