import {storyLanguages,type StoryLanguage,type Novel} from './catalogue';
import {validId} from '../story/storyTypes';
export type ChatStory=Novel&{genre:string;tags:string[];views:number;episodes:number;updated:string;completed:boolean};
const TTL=2*60*60_000, LIMIT=40;
const cache=new Map<StoryLanguage,{at:number;items:ChatStory[]}>(), flights=new Map<StoryLanguage,Promise<ChatStory[]>>(), attempts=new Map<StoryLanguage,number>();
export function cachedChat(lang:StoryLanguage){return cache.get(lang)?.items??null;}
export function loadChat(lang:StoryLanguage):Promise<ChatStory[]>{
 const old=cache.get(lang);if(old&&Date.now()-old.at<TTL)return Promise.resolve(old.items);const pending=flights.get(lang);if(pending)return pending;
 if(Date.now()-(attempts.get(lang)??0)<60000)return old?Promise.resolve(old.items):Promise.reject(Error('COOLDOWN'));attempts.set(lang,Date.now());
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),20000);
 const task=(async()=>{try{const r=await fetch('https://shadow-backend-kucw.onrender.com/api/public/stories?story_type=chat_story&sort=updated&limit='+LIMIT+'&view=chat_story_home&language='+encodeURIComponent(storyLanguages[lang]),{signal:c.signal,credentials:'omit',headers:{Accept:'application/json'}});if(!r.ok)throw Error('CHAT_HTTP');const d=await r.json();if(d?.ok!==true||!Array.isArray(d.stories)||c.signal.aborted)throw Error('INVALID_CHAT');const seen=new Set<string>();const items:ChatStory[]=d.stories.slice(0,LIMIT).flatMap((x:any)=>{if(!x||!validId(x.id)||seen.has(x.id)||x.story_type!=='chat_story'||x.is_adult!==false||typeof x.title!=='string')return [];seen.add(x.id);let cover:string|null=null;try{const u=new URL(x.cover_url);if(u.protocol==='https:'&&!u.username&&!u.password)cover=u.href;}catch{}return [{id:x.id,title:x.title,cover,author:'',genre:String(x.main_genre??''),tags:Array.isArray(x.tags)?x.tags.filter((v:unknown)=>typeof v==='string'):[],views:Math.max(0,Number(x.total_views)||0),episodes:Math.max(0,Number(x.total_episodes)||0),updated:String(x.updated_at??x.created_at??''),completed:String(x.story_status).toLowerCase()==='completed'}];});cache.set(lang,{at:Date.now(),items});return items;}catch(e){if(old)return old.items;throw e;}finally{clearTimeout(timer);flights.delete(lang);}})();flights.set(lang,task);return task;
}
