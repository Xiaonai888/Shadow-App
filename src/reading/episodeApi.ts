import {validId} from '../story/storyTypes';
import type {Account} from '../auth/authTypes';
import type {EpisodeResult} from './episodeTypes';
import {parseEpisode} from './episodeParser';
export async function readEpisode(account:Account|null,storyId:string,episodeId:string,signal:AbortSignal):Promise<EpisodeResult>{
 if(!account?.token||!validId(account.accountId))return {kind:'login'};
 if(!validId(storyId)||!validId(episodeId))return {kind:'unavailable'};
 const controller=new AbortController();const cancel=()=>controller.abort();
 signal.addEventListener('abort',cancel);if(signal.aborted)cancel();
 const timer=setTimeout(cancel,20000);
 try{const r=await fetch(`https://shadow-backend-kucw.onrender.com/api/public/stories/${storyId}/episodes/${episodeId}`,{headers:{Accept:'application/json',Authorization:`Bearer ${account.token}`},credentials:'omit',signal:controller.signal});
 if(r.status===401)return {kind:'login'};if(r.status===423)return {kind:'locked'};if(r.status===403||r.status===404)return {kind:'unavailable'};if(!r.ok)throw new Error('EPISODE_REQUEST_FAILED');
 return parseEpisode(await r.json(),storyId,episodeId);
 }finally{clearTimeout(timer);signal.removeEventListener('abort',cancel);}
}
