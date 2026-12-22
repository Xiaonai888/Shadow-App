// Existing authenticated GET only. No storage, writes or view events.
import type {ReaderSession,ProgressStoryType} from './progressTypes';
import {parseProgress} from './progressParser';
export async function loadReadingProgress(session:ReaderSession,type:ProgressStoryType,signal:AbortSignal){
 if(!session.accountId||!session.token)throw new Error('AUTH_REQUIRED');
 const response=await fetch('https://shadow-backend-kucw.onrender.com/api/reading-progress?limit='+(type?30:12),{headers:{Authorization:'Bearer '+session.token,Accept:'application/json'},credentials:'omit',cache:'no-store',signal});
 if(!response.ok)throw new Error('HTTP_'+response.status);
 const items=parseProgress(await response.json(),type);
 if(signal.aborted)throw new Error('ABORTED');return items;
}
