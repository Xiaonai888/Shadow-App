// Web Search.jsx and searchSubmitRetry.js: explicit submit, one verified correction.
import {storyLanguages} from '../home/catalogue';
import {compact,type SearchScope,type SearchResult} from './searchTypes';
import {parseSearch} from './searchParser';
const cache=new Map<string,{at:number;value:SearchResult}>();
export async function searchStories(scope:SearchScope,keyword:string,submitted:boolean,signal:AbortSignal):Promise<SearchResult>{
 const q=keyword.trim();if(q.length>120||/[\p{Cc}]/u.test(q))throw new Error('INVALID_QUERY');
 const url=new URL('https://shadow-backend-kucw.onrender.com/api/public/stories');const p=url.searchParams;p.set('limit','10');p.set('sort',scope.sort);p.set('view','search_card');p.set('language',storyLanguages[scope.language]);if(scope.type)p.set('story_type',scope.type);if(q)p.set('search',q);
 const key=url.toString();const hit=cache.get(key);if(!submitted&&hit&&Date.now()-hit.at<(q?120000:1800000))return hit.value;
 if(q&&submitted)p.set('search_submit','1');
 const get=async()=>{const r=await fetch(url.toString(),{signal,credentials:'omit',headers:{Accept:'application/json'}});if(!r.ok)throw new Error('HTTP_'+r.status);return r.json();};
 const data=await get();let value:SearchResult={items:parseSearch(data),correction:null};const c=data.search_correction_candidate;
 if(submitted&&q&&!signal.aborted&&data.stories.length===0&&data.pagination?.has_more!==true&&typeof c==='string'&&c.trim()&&c.length<=120&&!/[\p{Cc}]/u.test(c)&&compact(c)!==compact(q)){
  p.delete('search_submit');p.set('search',c);p.set('search_learn_from',q);
  try{const items=parseSearch(await get());if(!signal.aborted&&items.some(x=>compact(x.title)===compact(c)))value={items,correction:c};}catch{/* original results retained */}
 }
 if(signal.aborted)throw new Error('ABORTED');cache.set(key,{at:Date.now(),value});while(cache.size>24)cache.delete(cache.keys().next().value!);return value;
}
