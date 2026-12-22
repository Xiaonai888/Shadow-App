import type {ReaderSession} from './progressTypes';
import type {EpisodeRead} from './episodeTypes';
import {writeReadingProgress} from './progressWriteApi';
// One gate per mounted authorized reader. No polling, automatic retry or view counting.
export function createProgressWriteGate(session:ReaderSession,episode:EpisodeRead,now=Date.now){
 const started=now();let highest=0,lastSent=0,lastAttempt=0,busy=false,closed=false;
 return {observe(percent:number){if(!closed&&Number.isFinite(percent))highest=Math.max(highest,Math.min(100,Math.max(0,Math.floor(percent))));},close(){closed=true;},async flush(){if(closed||busy||now()-started<15000||highest<5||highest<=lastSent|| (lastAttempt!==0&&now()-lastAttempt<60000))return false;busy=true;lastAttempt=now();const value=highest;try{const ok=await writeReadingProgress(session,episode,value);if(ok)lastSent=value;return ok;}finally{busy=false;}}};
}
