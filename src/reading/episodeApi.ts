import {validId} from '../story/storyTypes';
import type {Account} from '../auth/authTypes';
import type {EpisodeResult} from './episodeTypes';
import {parseEpisode} from './episodeParser';
import {sessionRequest} from '../auth/sessionRequest';
export async function readEpisode(account:Account|null,storyId:string,episodeId:string,signal:AbortSignal):Promise<EpisodeResult>{
 if(!account?.token||!validId(account.accountId))return {kind:'login'};
 if(!validId(storyId)||!validId(episodeId))return {kind:'unavailable'};
 const request=sessionRequest(signal);
 try{request.assertCurrent();const r=await fetch(`https://shadow-backend-kucw.onrender.com/api/public/stories/${storyId}/episodes/${episodeId}`,{headers:{Accept:'application/json',Authorization:`Bearer ${account.token}`},credentials:'omit',signal:request.signal});request.assertCurrent();
 if(r.status===401)return {kind:'login'};if(r.status===423)return {kind:'locked'};if(r.status===403||r.status===404)return {kind:'unavailable'};if(!r.ok)throw Error('EPISODE_REQUEST_FAILED');const data=await r.json();request.assertCurrent();return parseEpisode(data,storyId,episodeId);
 }finally{request.dispose();}
}
