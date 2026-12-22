import {storyLanguages,type StoryLanguage} from './catalogue';
export type ShelfStory={id:string;title:string;cover:string|null;genre:string;badge:'new'|'up'|null};
export type StoryType='novel'|'manga'|'chat_story'|'all';
const TTL=6*60*60_000, COOLDOWN=60_000;
const cache=new Map<string,{at:number;items:ShelfStory[]}>(), attempts=new Map<string,number>(), flights=new Map<string,Promise<ShelfStory[]>>();
export function safeCover(value:unknown):string|null{if(typeof value!=='string')return null;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function normalizeRows(data:unknown,type:StoryType,limit:number,mode:'new'|'ranking'|'completed'):ShelfStory[]{
 if(!data||typeof data!=='object')throw Error('INVALID_RESPONSE');const d=data as {ok?:unknown;stories?:unknown};if(d.ok!==true||!Array.isArray(d.stories))throw Error('INVALID_RESPONSE');
 const seen=new Set<string>(), out:ShelfStory[]=[];
 for(const row of d.stories.slice(0,24)){if(out.length>=limit)break;if(!row||row.is_adult!==false||typeof row.id!=='string'||!row.id||typeof row.title!=='string'||seen.has(row.id)||!['novel','manga','chat_story'].includes(row.story_type)||(type!=='all'&&row.story_type!==type))continue;
 const completed=String(row.story_status??'').trim().toLowerCase()==='completed', episodes=Number(row.total_episodes||0);
 if(mode==='new'&&(completed||row.is_completed===true||!Number.isFinite(episodes)||episodes<1))continue;if(mode==='completed'&&!completed)continue;
 seen.add(row.id);out.push({id:row.id,title:row.title,cover:safeCover(row.cover_url)||safeCover(row.coverUrl)||safeCover(row.image_url),genre:typeof row.main_genre==='string'?row.main_genre:typeof row.genre==='string'?row.genre:'',badge:mode==='new'?(episodes===1?'new':'up'):null});}
 return out;
}
export function shelfKey(lang:StoryLanguage,type:StoryType,query:string){return `${lang}:${type}:${query}`;}
export function cachedShelf(key:string){const e=cache.get(key);return e&&Date.now()-e.at<TTL?e.items:null;}
export function loadShelf(lang:StoryLanguage,type:StoryType,query:string,limit:number,mode:'new'|'ranking'|'completed'):Promise<ShelfStory[]>{
 const key=shelfKey(lang,type,query), saved=cachedShelf(key);if(saved)return Promise.resolve(saved);const active=flights.get(key);if(active)return active;
 const now=Date.now();if(now-(attempts.get(key)??0)<COOLDOWN)return Promise.reject(Error('COOLDOWN'));attempts.set(key,now);
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),20_000);
 const task=(async()=>{try{const res=await fetch('https://shadow-backend-kucw.onrender.com/api/public/stories?'+query+'&language='+encodeURIComponent(storyLanguages[lang])+(type==='all'?'':'&story_type='+encodeURIComponent(type)),{headers:{Accept:'application/json'},credentials:'omit',signal:controller.signal});if(!res.ok)throw Error('HTTP_'+res.status);const items=normalizeRows(await res.json(),type,limit,mode);if(controller.signal.aborted)throw Error('TIMEOUT');cache.set(key,{at:Date.now(),items});return items;}catch(e){if(controller.signal.aborted)throw Error('TIMEOUT');throw e;}finally{clearTimeout(timer);flights.delete(key);}})();flights.set(key,task);return task;
}
