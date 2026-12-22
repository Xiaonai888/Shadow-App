import {storyLanguages,type StoryLanguage,type Novel} from './catalogue';
import {updateCache,safeCover,rows,day} from './updateShelfCache';
export type TodayStory=Novel&{genre:string;badge:'new'|'up'|'end'|null};
const cache=updateCache<TodayStory>(15*60000);
export const cachedToday=(lang:StoryLanguage)=>cache.read(lang+day());
export function loadToday(lang:StoryLanguage){const date=day();return cache.load(lang+date,'story-updates?days=1&limit_per_day=100&story_type=novel&language='+encodeURIComponent(storyLanguages[lang]),data=>{
 const list=rows(data);if((data as {today?:unknown}).today!==date||day()!==date)throw new Error('INVALID_RESPONSE');const seen=new Set<string>();const out:TodayStory[]=[];
 for(const r of list.filter(r=>r.update_date===date&&Number(r.daily_update_count)>0).sort((a,b)=>(Date.parse(String(b.last_episode_published_at))||0)-(Date.parse(String(a.last_episode_published_at))||0))){if(out.length===6)break;if(r.is_adult!==false||typeof r.id!=='string'||typeof r.title!=='string'||seen.has(r.id))continue;seen.add(r.id);const genre=String(r.main_genre??'');const tag=Array.isArray(r.tags)?r.tags.find(t=>typeof t==='string'&&t.trim()&&t.toLowerCase()!==genre.toLowerCase()):null;const n=Number(r.total_episodes);out.push({id:r.id,title:r.title,cover:safeCover(r.cover_url),author:'',genre:[genre,tag].filter(Boolean).join(' / '),badge:r.is_completed===true||String(r.story_status).toLowerCase()==='completed'?'end':n===1?'new':n>=2?'up':null});}return out;
 });}
