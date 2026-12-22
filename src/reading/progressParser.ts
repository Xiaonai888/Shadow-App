import type {ReadingProgress,ProgressStoryType} from './progressTypes';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function record(v:unknown):Record<string,unknown>{return v&&typeof v==='object'?v as Record<string,unknown>:{};}
function number(v:unknown,fallback:number){const n=Number(v);return Number.isFinite(n)?Math.max(1,Math.floor(n)):fallback;}
function image(v:unknown){if(typeof v!=='string')return null;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function parseProgress(body:unknown,type:ProgressStoryType=''):ReadingProgress[]{
 const b=record(body);if(b.ok!==true||!Array.isArray(b.items))throw new Error('INVALID_PROGRESS');
 const seen=new Set<string>();const result:ReadingProgress[]=[];
 for(const raw of b.items.slice(0,type?30:12)){
 const r=record(raw),s=record(r.story),e=record(r.episode);
 const storyId=String(r.story_id??''),episodeId=String(r.episode_id??'');
 const storyType=String(s.story_type??r.story_type??'').trim().toLowerCase();
 if(!uuid.test(storyId)||!uuid.test(episodeId)||e.story_id!==storyId||seen.has(storyId)||(type&&type!==storyType))continue;
 const current=number(e.episode_number??r.episode_number,1);
 const p=Number(r.reading_percent??0);
 seen.add(storyId);result.push({storyId,episodeId,storyType,title:typeof s.title==='string'?s.title:'',image:image(s.landscape_thumbnail_url)||image(s.cover_url),current,total:Math.max(current,number(r.total_episodes??s.total_episodes,1)),percent:Number.isFinite(p)?Math.min(100,Math.max(0,p)):0});
 if(result.length===12)break;
 }return result;
}
