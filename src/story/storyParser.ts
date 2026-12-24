import {validId,type StoryBundle} from './storyTypes';
const str=(v:unknown)=>typeof v==='string'?v:'';
const num=(v:unknown)=>Math.max(0,Number.isFinite(Number(v))?Number(v):0);
function image(value:unknown):string|null{
 if(typeof value!=='string')return null;
 try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:null;}catch{return null;}
}
/** Public story detail + public episode list; retain the Backend's entitlement flags. */
export function parseStoryBundle(detail:any,list:any,id:string):StoryBundle{
 const s=detail?.story;
 if(detail?.ok!==true||list?.ok!==true||!s||s.id!==id||s.is_adult!==false||list.story_is_adult!==false||!Array.isArray(list.episodes))throw new Error('INVALID_RESPONSE');
 const seen=new Set<string>();
 const episodes=list.episodes.filter((e:any)=>{
  if(!e||!validId(e.id)||e.story_id!==id||e.is_adult!==false||e.status!=='published'||seen.has(e.id))return false;
  seen.add(e.id);return true;
 }).map((e:any)=>({id:e.id,number:num(e.episode_number),title:str(e.title),cover:image(e.cover_url),locked:e.is_locked!==false,publishedAt:str(e.published_at),comments:num(e.total_comments)}));
 const slides:string[]=(Array.isArray(s.slides)?s.slides:[])
  .filter((x:any)=>x?.is_active!==false).map((x:any)=>image(x?.image_url))
  .filter((x:unknown):x is string=>typeof x==='string').slice(0,5);
 return {story:{id,title:str(s.title),cover:image(s.cover_url),slides,
  genre:str(s.main_genre),description:str(s.description),
  tags:(Array.isArray(s.tags)?s.tags:[]).filter((x:unknown)=>typeof x==='string').slice(0,6),
  status:str(s.story_status),author:str(s.author_page?.page_name),
  views:num(s.total_views),likes:num(s.total_likes),rank:num(s.rank_by_views),
  rating:num(s.rating_average??s.rating)},episodes};
}
