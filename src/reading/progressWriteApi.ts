import type {ReaderSession} from './progressTypes';
import type {EpisodeRead} from './episodeTypes';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function writeReadingProgress(session:ReaderSession,episode:EpisodeRead,percent:number):Promise<boolean>{
 if(!session.token||!uuid.test(session.accountId)||!uuid.test(episode.storyId)||!uuid.test(episode.episodeId)||!Number.isFinite(percent)||percent<=0||percent>100)return false;
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
 try{const r=await fetch('https://shadow-backend-kucw.onrender.com/api/reading-progress',{method:'POST',headers:{Authorization:`Bearer ${session.token}`,'Content-Type':'application/json','X-Shadow-Reading-Progress-Source':'native_reader'},body:JSON.stringify({story_id:episode.storyId,episode_id:episode.episodeId,reading_percent:Math.floor(percent)}),signal:controller.signal});if(!r.ok)return false;const d=await r.json();return d.ok===true&&d.progress?.story_id===episode.storyId&&d.progress?.episode_id===episode.episodeId;}catch{return false;}finally{clearTimeout(timer);}
}
