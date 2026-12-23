import {storyLanguages,type StoryLanguage,type Novel} from './catalogue';
import {validId} from '../story/storyTypes';
const TTL=15*60_000;
export const MANGA_LIMIT=9;
const cache=new Map<StoryLanguage,{at:number;items:Novel[]}>();
export function cachedManga(lang:StoryLanguage){const entry=cache.get(lang);return entry&&Date.now()-entry.at<TTL?entry.items:null;}
export async function loadManga(lang:StoryLanguage,signal:AbortSignal){
 const saved=cachedManga(lang);if(saved)return saved;
 const r=await fetch('https://shadow-backend-kucw.onrender.com/api/public/stories?story_type=manga&sort=latest&limit='+MANGA_LIMIT+'&language='+encodeURIComponent(storyLanguages[lang]),{signal,credentials:'omit',headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('MANGA_HTTP');const d=await r.json();if(d?.ok!==true||!Array.isArray(d.stories))throw Error('INVALID_MANGA');
 const seen=new Set<string>();const items:Novel[]=d.stories.slice(0,MANGA_LIMIT).flatMap((x:any)=>{if(!x||!validId(x.id)||seen.has(x.id)||x.story_type!=='manga'||x.is_adult!==false||typeof x.title!=='string')return [];seen.add(x.id);let cover:string|null=null;try{const u=new URL(x.cover_url);if(u.protocol==='https:'&&!u.username&&!u.password)cover=u.href;}catch{}return [{id:x.id,title:x.title,cover,author:typeof x.author_page?.page_name==='string'?x.author_page.page_name:''}];});
 if(!signal.aborted)cache.set(lang,{at:Date.now(),items});return items;
}
