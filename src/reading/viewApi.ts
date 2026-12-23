import * as Crypto from 'expo-crypto';
import type {Account} from '../auth/authTypes';
import type {EpisodeRead} from './episodeTypes';
import {validId} from '../story/storyTypes';
import {sessionLifecycle} from '../auth/sessionLifecycle';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import {createViewEvidenceLedger} from './viewEvidenceLedger';
import {classifyViewResponse} from './viewResponse';
const evidence=createViewEvidenceLedger();
registerPrivateCleanup(()=>evidence.clear());
export async function sendQualifiedView(account:Account,episode:EpisodeRead){
 if(!validId(account.accountId)||!validId(episode.storyId)||!validId(episode.episodeId)||!account.token)return;
 const eventId=Crypto.randomUUID(),now=Date.now();
 const pending=evidence.find(account.accountId,episode.storyId,episode.episodeId);
 const lease=sessionLifecycle.snapshot();const request=sessionRequest();
 const remember=()=>{if(sessionLifecycle.current(lease.generation))evidence.remember({scope:account.accountId,storyId:episode.storyId,episodeId:episode.episodeId,eventId,at:now});};
 try{request.assertCurrent();const r=await fetch(`https://shadow-backend-kucw.onrender.com/api/public/stories/${episode.storyId}/episodes/${episode.episodeId}/view`,{method:'POST',headers:{Authorization:`Bearer ${account.token}`,'Content-Type':'application/json'},body:JSON.stringify({mode:'qualified',view_event_id:eventId,...(pending?{recovery_evidence:{event_id:pending.eventId,mode:'qualified'}}:{})}),signal:request.signal});const d=await r.json().catch(()=>null);request.assertCurrent();const result=classifyViewResponse(r.status,d);if(pending&&result.ack===pending.eventId)evidence.ack(account.accountId,pending.eventId);if(result.uncertain)remember();}catch{remember();}finally{request.dispose();}
}
