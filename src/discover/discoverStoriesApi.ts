/** Public, bounded Discover book shelves. Web: DiscoverTrendingStoriesSection,
 * DiscoverNewUpdatedStoriesSection, DiscoverCompletedStoriesSection.
 * Backend: GET /api/public/stories. No private data or speculative ranking. */
import {validId} from '../story/storyTypes';
import {storyLanguages,type StoryLanguage} from '../home/catalogue';
export type DiscoverShelf='trending'|'updated'|'completed';
export type DiscoverBook={id:string;title:string;cover:string|null;author:string;views:number;episodes:number;status:string};
const BASE='https://shadow-backend-kucw.onrender.com/api/public/stories';
const POLICY:Record<DiscoverShelf,{sort:string;ttl:number;extra:string}>={
 trending:{sort:'trending',ttl:60*60*1000,extra:''},
 updated:{sort:'updated',ttl:2*60*60*1000,extra:''},
 completed:{sort:'popular',ttl:6*60*60*1000,extra:'&story_status=Completed'},
};
const cache=new Map<string,{expires:number;items:DiscoverBook[]}>();
function imageUrl(value:unknown):string|null{if(typeof value!=='string')return null;const v=value.trim();return /^https:\/\/[^\s/?#]+(?:[^\s]*)$/i.test(v)?v:null;}
function count(value:unknown){const n=Number(value);return Number.isFinite(n)&&n>=0?Math.floor(n):0;}
function parse(value:unknown,shelf:DiscoverShelf):DiscoverBook[]{
 if(!value||typeof value!=='object'||(value as any).ok!==true||!Array.isArray((value as any).stories))throw Error('INVALID_DISCOVER_RESPONSE');
 const seen=new Set<string>();const out:DiscoverBook[]=[];
 for(const item of (value as any).stories.slice(0,10)){
  if(!item||!validId(item.id)||seen.has(item.id)||item.is_adult===true)continue;
  if(shelf==='completed'&&!((item.is_completed===true)||['completed','complete','ended','end'].includes(String(item.story_status||'').trim().toLowerCase())))continue;
  seen.add(item.id);
  out.push({id:item.id,title:typeof item.title==='string'?item.title:'',cover:imageUrl(item.cover_url),author:typeof item.author_page?.page_name==='string'?item.author_page.page_name:'',views:count(item.total_views),episodes:count(item.total_episodes),status:typeof item.story_status==='string'?item.story_status:''});
 }
 return out;
}
export async function fetchDiscoverShelf(shelf:DiscoverShelf,language:StoryLanguage,signal:AbortSignal,force=false){
 const key=`${shelf}:${language}`;const hit=cache.get(key);if(!force&&hit&&hit.expires>Date.now())return hit.items;
 const policy=POLICY[shelf];const timeout=new AbortController();const abort=()=>timeout.abort();signal.addEventListener('abort',abort);if(signal.aborted)abort();const timer=setTimeout(abort,20000);
 try{
  const url=`${BASE}?limit=10&sort=${policy.sort}&view=compact${policy.extra}&language=${encodeURIComponent(storyLanguages[language])}`;
  const response=await fetch(url,{headers:{Accept:'application/json'},credentials:'omit',signal:timeout.signal});
  if(!response.ok)throw Error(`DISCOVER_HTTP_${response.status}`);
  const items=parse(await response.json(),shelf);
  if(timeout.signal.aborted)throw Error('DISCOVER_ABORTED');
  cache.delete(key);cache.set(key,{expires:Date.now()+policy.ttl,items});while(cache.size>15){const first=cache.keys().next().value;if(first)cache.delete(first);else break;}
  return items;
 }finally{clearTimeout(timer);signal.removeEventListener('abort',abort);}
}
