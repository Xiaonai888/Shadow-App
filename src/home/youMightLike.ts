/**
 * Web sources: YouMightLikeSection.jsx @ 65e9d6b4,
 * distributionApi.js @ 13742043, ranking.js @ 875186be,
 * readerMemory.js and seenList.js. Endpoint is anonymous read-only.
 * Native personalized interest/seen persistence is intentionally NOT emulated:
 * use optional verified profile/seen snapshots only after the qualified-read and
 * exposure pipeline exists. No pretend impressions, views or account writes.
 */
import {storyLanguages,type StoryLanguage} from './catalogue';
import {
  cachedRecommendations,fetchPublicRecommendations,normalizeRecommendationType,publicImage,
  RECOMMENDATION_API,recommendationScope,requestRecommendationRows,sanitizePublicStories,
  type PublicStory,type RecommendationType,
} from './recommendationCache';
export type YouMightLikeStory = {id:string;title:string;cover:string|null;genre:string;firstTag:string;totalViews:number;totalLikes:number;storyStatus:string};
export type ReaderInterest = Record<string,{score:number;at:number;decayedAt?:number}>;
export type ReaderSeen = Record<string,{at:number;events:string[]}>;
const HOUR = 60*60_000;
const DAY = 24*HOUR;
export function recommendationRotation(now=Date.now()):number{return Math.floor(now/HOUR);}
export function cachedYouMightLike(language:StoryLanguage,type:RecommendationType=''):YouMightLikeStory[]|null {
  const raw=cachedRecommendations(recommendationScope('distribution',language,type));
  return raw?rankYouMightLike(raw):null;
}
export async function loadYouMightLike(language:StoryLanguage,type:RecommendationType=''):Promise<YouMightLikeStory[]> {
  const storyType=normalizeRecommendationType(type);
  const rows=await requestRecommendationRows(recommendationScope('distribution',language,storyType),async signal=>{
    const query=`language=${encodeURIComponent(storyLanguages[language])}&limit=72&story_type=${storyType||'all'}`;
    const body=await fetchPublicRecommendations(`${RECOMMENDATION_API}/api/public/stories/distribution-pool?${query}`,signal);
    return sanitizePublicStories((body as {stories?:unknown}).stories,storyType,72);
  });
  return rankYouMightLike(rows,{storyType});
}
function hash(value:string):number{let h=2166136261;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rand(seed:string):()=>number{let s=hash(seed);return()=>{s+=0x6d2b79f5;let n=s;n=Math.imul(n^(n>>>15),n|1);n^=n+Math.imul(n^(n>>>7),n|61);return((n^(n>>>14))>>>0)/4294967296;};}
function shuffle<T>(items:T[],seed:string):T[]{const out=[...items],random=rand(seed);for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function timestamp(value:unknown):number{const time=new Date(typeof value==='string'?value:0).getTime();return Number.isFinite(time)?time:0;}
function features(s:PublicStory):string[]{return [...new Set([s.main_genre,...(Array.isArray(s.tags)?s.tags:[]),s.story_type].filter((x):x is string=>typeof x==='string'&&!!x.trim()).map(x=>x.trim().toLowerCase().slice(0,80)))].slice(0,12);}
function affinity(s:PublicStory,profile:ReaderInterest,now:number):number{
  const keys=features(s);return keys.length?keys.reduce((sum,key)=>{const v=profile[key];if(!v||!Number.isFinite(v.score)||!Number.isFinite(v.at)||now-v.at>=90*DAY)return sum;return sum+v.score*Math.pow(0.5,Math.max(0,now-(v.decayedAt??v.at))/(30*DAY));},0)/keys.length:0;
}
function seenPenalty(id:string,seen:ReaderSeen,now:number):number{
  const item=seen[id];if(!item||!Number.isFinite(item.at)||now-item.at>=7*DAY)return 0;
  const count=Array.isArray(item.events)?item.events.length:0;
  return count>=3?Infinity:count*2;
}
function normalize(s:PublicStory):YouMightLikeStory {
  const genre=String(s.main_genre||'').trim();const firstTag=(Array.isArray(s.tags)?s.tags:[]).find(t=>typeof t==='string'&&!!t.trim()&&t.trim().toLowerCase()!==genre.toLowerCase())||'';
  return {id:s.id,title:s.title,cover:publicImage(s.cover_url),genre,firstTag,totalViews:Number(s.total_views||0),totalLikes:Number(s.total_likes||0),storyStatus:String(s.story_status||'')};
}
export function rankYouMightLike(pool:PublicStory[],options:{storyType?:RecommendationType;profile?:ReaderInterest;seen?:ReaderSeen;rotation?:number;now?:number}={}):YouMightLikeStory[]{
  const {storyType='',profile={},seen={},rotation=recommendationRotation(),now=Date.now()}=options;
  const unique=new Map<string,PublicStory>();for(const s of pool.slice(0,1000)){if(s.is_adult===false&&(!storyType||s.story_type===storyType)&&!unique.has(s.id))unique.set(s.id,s);}
  const rows=[...unique.values()];if(!rows.length)return [];
  // No reader-state snapshot: mirror Web's documented 4/3/2/2/1 hourly fallback
  // instead of claiming a personalized ranking derived from missing native storage.
  if(!Object.keys(profile).length&&!Object.keys(seen).length){
    if(rows.length<=12)return shuffle(rows,`${rotation}-${storyType}-small`).map(normalize);
    const sort=(field:'created_at'|'updated_at')=>[...rows].sort((a,b)=>timestamp(b[field])-timestamp(a[field])).slice(0,24);
    const popular=[...rows].sort((a,b)=>Number(b.total_likes||0)-Number(a.total_likes||0)||Number(b.total_views||0)-Number(a.total_views||0)||timestamp(b.updated_at)-timestamp(a.updated_at)).slice(0,24);
    const hidden=[...rows].sort((a,b)=>Number(a.total_views||0)-Number(b.total_views||0)||Number(b.total_likes||0)-Number(a.total_likes||0)).slice(0,24);
    const selected:PublicStory[]=[];const ids=new Set<string>();
    const add=(set:PublicStory[],count:number,label:string)=>{for(const row of shuffle(set.filter(s=>!ids.has(s.id)),`${rotation}-${storyType}-${label}`).slice(0,count)){if(ids.has(row.id))continue;ids.add(row.id);selected.push(row);}};
    add(sort('updated_at'),4,'updated');add(popular,3,'popular');add(sort('created_at'),2,'new');add(hidden,2,'hidden');add(rows.filter(s=>String(s.story_status||'').trim().toLowerCase()==='completed'),1,'completed');
    if(selected.length<12)add(rows,12-selected.length,'fallback');
    return shuffle(selected.slice(0,12),`${rotation}-${storyType}-final`).map(normalize);
  }
  const scored=rows.map(s=>({s,score:affinity(s,profile,now)-seenPenalty(s.id,seen,now)})).filter(x=>Number.isFinite(x.score)).sort((a,b)=>b.score-a.score||a.s.id.localeCompare(b.s.id));
  return scored.slice(0,12).map(x=>normalize(x.s));
}
