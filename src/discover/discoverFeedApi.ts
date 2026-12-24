/** Shadow Discover authenticated feed. Routes verified against Shadow-Backend:
 * GET /api/reader-posts/feed?limit=10
 * GET /api/authors/discover/posts/feed?limit=10&cursor=...
 * Both are requireUser. No persistence, no tracking, no speculative writes.
 */
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';

const ROOT='https://shadow-backend-kucw.onrender.com/api';
const TTL=5*60*1000;
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export type PostKind='author_post'|'reader_post';
export type DiscoverFeedPost={
 id:string;kind:PostKind;content:string;images:string[];ownerName:string;ownerUsername:string;
 avatar:string|null;createdAt:string;likes:number;comments:number;echoes:number;
 followed:boolean;isOwner:boolean;priority:number;isEcho:boolean;postType:string;myReaction?:string|null;
};
export type DiscoverFeedPage={posts:DiscoverFeedPost[];nextCursor:string|null;hasMore:boolean};
type CacheEntry={expires:number;reader:DiscoverFeedPost[];author:DiscoverFeedPage};
const cache=new Map<string,CacheEntry>();
registerPrivateCleanup(()=>cache.clear());
const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
const safeText=(v:unknown,max=100)=>typeof v==='string'?v.trim().slice(0,max):'';
const number=(v:unknown)=>{const n=Number(v);return Number.isSafeInteger(n)&&n>=0?n:0;};
const safeImage=(v:unknown)=>typeof v==='string'&&/^https:\/\/[^\s/]+\//i.test(v)?v.slice(0,2048):null;
const safeUsername=(v:unknown)=>{const s=safeText(v,70).toLowerCase().replace(/^@/,'');return /^[a-z0-9_]{1,60}$/.test(s)?s:'';};
function normalize(value:unknown,kind:PostKind):DiscoverFeedPost|null{
 const raw=obj(value),id=safeText(raw.id,50);if(!UUID.test(id))return null;
 const owner=obj(kind==='author_post'?raw.author_page:raw.user);
 const name=kind==='author_post'?(owner.page_name||'Author'):(owner.name||owner.username||'Reader');
 const images=Array.isArray(raw.image_urls)?raw.image_urls.slice(0,5).map(safeImage).filter((s):s is string=>Boolean(s)):[];
 const avatar=safeImage(owner.avatar_url);
 return {
  id,kind,content:safeText(raw.content,6000),images,
  ownerName:safeText(name,110)||'Shadow',ownerUsername:safeUsername(kind==='author_post'?owner.page_username:owner.username),
  avatar,createdAt:safeText(raw.publish_at||raw.created_at||raw.updated_at,60),
  likes:number(raw.like_count),comments:number(raw.comment_count),echoes:number(raw.echo_count),
  followed:raw.is_following===true||owner.is_following===true,
  isOwner:raw.is_owner===true||owner.is_owner===true,
  priority:number(raw.feed_priority),isEcho:raw.is_echo===true,
  postType:safeText(raw.post_type,32),myReaction:safeText(raw.my_reaction,32)||null,
 };
}
function normalizeList(v:unknown,kind:PostKind,max:number){
 const seen=new Set<string>(),items:DiscoverFeedPost[]=[];
 if(!Array.isArray(v))throw Error('DISCOVER_FEED_INVALID_POSTS');
 for(const item of v.slice(0,max)){
  const post=normalize(item,kind);if(!post||seen.has(post.id))continue;
  seen.add(post.id);items.push(post);
 }
 return items;
}
async function get(path:string,account:Account,signal:AbortSignal):Promise<Record<string,unknown>>{
 if(!account.token||!UUID.test(account.accountId))throw Error('DISCOVER_LOGIN_REQUIRED');
 const lease=sessionRequest(signal,18000);
 try{
  lease.assertCurrent();
  const response=await fetch(`${ROOT}${path}`,{method:'GET',headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json'},credentials:'omit',signal:lease.signal});
  const data=obj(await response.json().catch(()=>({})));
  lease.assertCurrent();
  if(!response.ok||data.ok!==true)throw Error(`DISCOVER_FEED_HTTP_${response.status}`);
  return data;
 }finally{lease.dispose();}
}
export async function loadDiscoverReaderPosts(account:Account,signal:AbortSignal):Promise<DiscoverFeedPost[]>{
 const data=await get('/reader-posts/feed?limit=10',account,signal);
 return normalizeList(data.posts,'reader_post',10);
}
export async function loadDiscoverAuthorPosts(account:Account,signal:AbortSignal,cursor=''):Promise<DiscoverFeedPage>{
 if(cursor.length>1024)throw Error('DISCOVER_BAD_CURSOR');
 const path='/authors/discover/posts/feed?limit=10'+(cursor?`&cursor=${encodeURIComponent(cursor)}`:'');
 const data=await get(path,account,signal);
 const posts=normalizeList(data.posts,'author_post',10);
 const next=typeof data.next_cursor==='string'&&data.next_cursor.length<=1024?data.next_cursor:null;
 return {posts,nextCursor:data.has_more===true&&next?next:null,hasMore:data.has_more===true&&Boolean(next)};
}
export function getDiscoverFeedCache(account:Account):CacheEntry|null{
 const entry=cache.get(account.accountId);
 if(!entry)return null;
 if(entry.expires<=Date.now()){cache.delete(account.accountId);return null;}
 return entry;
}
export function saveDiscoverFeedCache(account:Account,reader:DiscoverFeedPost[],author:DiscoverFeedPage){
 cache.delete(account.accountId);
 cache.set(account.accountId,{expires:Date.now()+TTL,reader:reader.slice(0,10),author:{...author,posts:author.posts.slice(0,60)}});
 while(cache.size>2){const first=cache.keys().next().value;if(first)cache.delete(first);else break;}
}
