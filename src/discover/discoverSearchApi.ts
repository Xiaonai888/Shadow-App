/** Web DiscoverSearchPage -> GET /api/discover-search (Shadow-Backend).
 * Server performs keyword matching, adult visibility, bounded result filtering and caching.
 * Never search Supabase directly from the device.
 */
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import type {StoryLanguage} from '../home/catalogue';

export const DISCOVER_SEARCH_TYPES=['all','readers','pages','stories','pdfs','posts'] as const;
export type DiscoverSearchType=typeof DISCOVER_SEARCH_TYPES[number];
export const DISCOVER_SEARCH_SECTIONS=['readers','pages','stories','pdfs','posts','other_language_stories'] as const;
export type DiscoverSearchSection=typeof DISCOVER_SEARCH_SECTIONS[number];
export type DiscoverSearchItem={
 id:string;searchType:'reader'|'page'|'story'|'pdf'|'post';
 title:string;description:string;image:string;username:string;owner:string;
 language:string;followers:number;views:number;episodes:number;
 postSource:string;
};
export type DiscoverSearchData={sections:Record<DiscoverSearchSection,DiscoverSearchItem[]>;query:string;};
const BASE='https://shadow-backend-kucw.onrender.com/api/discover-search';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const CACHE_TIME=45_000;
const CACHE_MAX=12;
const cache=new Map<string,{at:number;value:DiscoverSearchData}>();
registerPrivateCleanup(()=>cache.clear());
function record(v:unknown):Record<string,unknown>{return v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};}
function text(v:unknown,max=180){return typeof v==='string'?v.trim().slice(0,max):'';}
function nonNegative(v:unknown){const n=Number(v);return Number.isSafeInteger(n)&&n>=0?n:0;}
function image(v:unknown){const s=text(v,2048);try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?s:'';}catch{return '';}}
function cleanRow(raw:unknown):DiscoverSearchItem|null{
 const row=record(raw),id=text(row.id,80),kind=text(row.search_type,20);
 if(!UUID.test(id)||!['reader','page','story','pdf','post'].includes(kind))return null;
 const author=record(row.author_page),owner=record(row.owner);
 const title=kind==='reader'?text(row.name)||text(row.username):kind==='page'?text(row.page_name)||text(row.page_username):kind==='post'?text(row.content,300)||'Post':text(row.title)||'Untitled';
 const username=kind==='page'?text(row.page_username,80):kind==='reader'?text(row.username,80):text(author.page_username,80);
 return {
  id,searchType:kind as DiscoverSearchItem['searchType'],title,description:text(row.description||row.bio||row.content,300),
  image:image(row.cover_url||row.avatar_url||(Array.isArray(row.image_urls)?row.image_urls[0]:'')),
  username,owner:text(row.author_name||author.page_name||owner.name||owner.page_name),
  language:text(row.story_language,40),followers:nonNegative(row.total_followers),
  views:nonNegative(row.total_views),episodes:nonNegative(row.total_episodes),postSource:text(row.post_source,30),
 };
}
export function parseDiscoverSearch(raw:unknown):DiscoverSearchData{
 const payload=record(raw),sections=record(payload.sections);
 if(payload.ok!==true||!payload.sections||typeof payload.sections!=='object'||Array.isArray(payload.sections))throw Error('DISCOVER_SEARCH_INVALID_RESPONSE');
 const output={} as Record<DiscoverSearchSection,DiscoverSearchItem[]>;
 for(const section of DISCOVER_SEARCH_SECTIONS){
  const values=sections[section];
  if(!Array.isArray(values))throw Error('DISCOVER_SEARCH_INVALID_SECTION');
  const ids=new Set<string>();output[section]=[];
  for(const value of values.slice(0,30)){
   const row=cleanRow(value);if(!row||ids.has(row.id))continue;
   ids.add(row.id);output[section].push(row);
  }
 }
 return {query:text(payload.query,120),sections:output};
}
/** 1 request per typed query/tab, 420ms debounce owned by the screen. */
export async function searchDiscover(query:string,tab:DiscoverSearchType,language:StoryLanguage,account:Account|null,signal:AbortSignal):Promise<DiscoverSearchData>{
 const keyword=query.trim().slice(0,120);
 if(!keyword)throw Error('EMPTY_SEARCH');
 if(!DISCOVER_SEARCH_TYPES.includes(tab))throw Error('INVALID_SEARCH_TYPE');
 const key=JSON.stringify([account?.accountId||'guest',keyword,tab,language]);
 const hit=cache.get(key);
 if(hit&&Date.now()-hit.at<CACHE_TIME)return hit.value;
 const params=new URLSearchParams({q:keyword,type:tab,language,limit:tab==='all'?'20':'30'});
 const lease=sessionRequest(signal,16000);
 try{
  lease.assertCurrent();
  const response=await fetch(`${BASE}?${params}`,{
   headers:{Accept:'application/json',...(account?.token?{Authorization:`Bearer ${account.token}`}:{})},
   method:'GET',signal:lease.signal,credentials:'omit',
  });
  lease.assertCurrent();
  if(!response.ok)throw Error(`DISCOVER_SEARCH_HTTP_${response.status}`);
  const result=parseDiscoverSearch(await response.json());
  lease.assertCurrent();
  cache.delete(key);cache.set(key,{at:Date.now(),value:result});
  while(cache.size>CACHE_MAX){const oldest=cache.keys().next().value;if(!oldest)break;cache.delete(oldest);}
  return result;
 }finally{lease.dispose();}
}
