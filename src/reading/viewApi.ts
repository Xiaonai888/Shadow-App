import * as Crypto from 'expo-crypto';
import type {Account} from '../auth/authTypes';
import type {EpisodeRead} from './episodeTypes';
import {validId} from '../story/storyTypes';
type Evidence={scope:string;storyId:string;episodeId:string;eventId:string;at:number};
let evidence:Evidence[]=[];
export async function sendQualifiedView(account:Account,episode:EpisodeRead){
 if(!validId(account.accountId)||!validId(episode.storyId)||!validId(episode.episodeId)||!account.token)return;
 const eventId=Crypto.randomUUID();const now=Date.now();evidence=evidence.filter(x=>now-x.at<86400000&&now>=x.at).slice(-20);
 const pending=evidence.find(x=>x.scope===account.accountId&&x.storyId===episode.storyId&&x.episodeId===episode.episodeId);
 const remember=()=>{evidence=[...evidence,{scope:account.accountId,storyId:episode.storyId,episodeId:episode.episodeId,eventId,at:now}].slice(-20);};
 const c=new AbortController();const timer=setTimeout(()=>c.abort(),20000);
 try{const r=await fetch(`https://shadow-backend-kucw.onrender.com/api/public/stories/${episode.storyId}/episodes/${episode.episodeId}/view`,{method:'POST',headers:{Authorization:`Bearer ${account.token}`,'Content-Type':'application/json'},body:JSON.stringify({mode:'qualified',view_event_id:eventId,...(pending?{recovery_evidence:{event_id:pending.eventId,mode:'qualified'}}:{})}),signal:c.signal});const d=await r.json().catch(()=>null);if(pending&&d?.recovery_evidence_ack===pending.eventId)evidence=evidence.filter(x=>x.eventId!==pending.eventId);if(r.status>=500||(r.ok&&typeof d?.view?.counted!=='boolean'))remember();}catch{remember();}finally{clearTimeout(timer);}
}
