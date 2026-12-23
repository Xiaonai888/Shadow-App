import {storyLanguages, type Novel, type StoryLanguage} from './catalogue';
export type TrendingStory = Novel & {genre: string};
const API = 'https://shadow-backend-kucw.onrender.com/api/public/stories';
const TTL = 15 * 60_000, COOLDOWN = 60_000;
const cache = new Map<StoryLanguage,{day:string;at:number;items:TrendingStory[]}>();
const attempts = new Map<StoryLanguage,number>();
export function rotationDay(){return new Date(Date.now()+7*3600000).toISOString().slice(0,10);}
function cover(value:unknown){if(typeof value!=='string')return null;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function cachedTrending(lang:StoryLanguage){const entry=cache.get(lang);return entry&&entry.day===rotationDay()&&Date.now()-entry.at<TTL?entry.items:null;}
export async function loadTrending(lang:StoryLanguage,signal:AbortSignal,force=false):Promise<TrendingStory[]>{
 const saved=cachedTrending(lang);if(saved&&!force)return saved;
 const now=Date.now();if(now-(attempts.get(lang)??0)<COOLDOWN){if(saved)return saved;throw new Error('COOLDOWN');}
 attempts.set(lang,now);const day=rotationDay();
 const res=await fetch(API+'?limit=9&sort=trending_daily&story_type=novel&language='+encodeURIComponent(storyLanguages[lang]),{headers:{Accept:'application/json'},credentials:'omit',signal});
 if(!res.ok)throw new Error('HTTP_'+res.status);const data=await res.json();
 if(data?.ok!==true||!Array.isArray(data.stories)||data.rotation_day!==day||rotationDay()!==day)throw new Error('INVALID_RESPONSE');
 const seen=new Set<string>();const items:TrendingStory[]=[];
 for(const item of data.stories){if(items.length>=9)break;if(!item||item.is_adult!==false||item.story_type!=='novel'||typeof item.id!=='string'||typeof item.title!=='string'||seen.has(item.id))continue;const language=String(item.story_language??'').trim().toLowerCase();if(language!==lang&&language!==storyLanguages[lang].toLowerCase())continue;seen.add(item.id);items.push({id:item.id,title:item.title,cover:cover(item.cover_url)||cover(item.landscape_thumbnail_url),author:'',genre:typeof item.main_genre==='string'?item.main_genre:''});}
 if(signal.aborted)throw new Error('TIMEOUT');cache.set(lang,{day,at:Date.now(),items});return items;
}
