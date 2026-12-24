/** Shadow Reel social contracts verified against Shadow-Backend main (2026-12-24).
 * GET/PUT /api/fast/videos/:id/likes[/me], GET/POST /api/fast/videos/:id/comments,
 * GET/POST/DELETE /api/saved-posts. No view reporting without qualified player watch data.
 */
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';

const API='https://shadow-backend-kucw.onrender.com/api';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const CACHE_MS=45_000;
export type Engagement={liked:boolean;likeCount:number;saved:boolean;saveCount:number};
export type ReelComment={id:string;body:string;name:string;createdAt:string;deleted:boolean};
export type CommentsPage={comments:ReelComment[];count:number;next:number;more:boolean};
const cache=new Map<string,{expires:number;data:Engagement}>();
registerPrivateCleanup(()=>cache.clear());
export const validReelId=(id:string)=>UUID.test(id);
function number(v:unknown):number{const n=Number(v);return Number.isSafeInteger(n)&&n>=0?n:0;}
function obj(v:unknown):Record<string,unknown>{return v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};}
async function request(path:string,opts:{method?:'GET'|'POST'|'PUT'|'DELETE';account?:Account|null;body?:unknown;signal?:AbortSignal}={}){
 const lease=sessionRequest(opts.signal,16000);
 try{
  const headers:Record<string,string>={Accept:'application/json'};
  if(opts.account?.token)headers.Authorization=`Bearer ${opts.account.token}`;
  if(opts.body!==undefined)headers['Content-Type']='application/json';
  const res=await fetch(API+path,{method:opts.method||'GET',headers,signal:lease.signal,credentials:'omit',...(opts.body!==undefined?{body:JSON.stringify(opts.body)}:{})});
  const data=obj(await res.json().catch(()=>({})));
  lease.assertCurrent();
  if(!res.ok||data.ok!==true)throw Error(typeof data.message==='string'?data.message:`HTTP_${res.status}`);
  return data;
 }finally{lease.dispose();}
}
function key(id:string,account:Account|null){return `${account?.accountId||'guest'}:${id}`;}
export async function readReelEngagement(id:string,account:Account|null,signal?:AbortSignal,force=false):Promise<Engagement>{
 if(!validReelId(id))throw Error('INVALID_REEL_ID');
 const k=key(id,account),hit=cache.get(k);
 if(!force&&hit&&hit.expires>Date.now())return hit.data;
 const root=`/fast/videos/${id}`;
 const [like,saves,saved]=await Promise.all([
  request(root+(account?'/likes/me':'/likes'),{account,signal}),
  request(root+'/saves',{signal}),
  account?request(`/saved-posts/status?source_type=fast_video&source_id=${encodeURIComponent(id)}`,{account,signal}):Promise.resolve({saved:false}),
 ]);
 if(signal?.aborted)throw Error('CANCELLED');
 const data={liked:like.liked===true,likeCount:number(like.like_count),saved:saved.saved===true,saveCount:number(saves.save_count)};
 cache.delete(k);cache.set(k,{expires:Date.now()+CACHE_MS,data});
 while(cache.size>60){const first=cache.keys().next().value;if(first===undefined)break;cache.delete(first);}
 return data;
}
export async function changeLike(id:string,account:Account,liked:boolean):Promise<{liked:boolean;count:number}>{
 if(!validReelId(id))throw Error('INVALID_REEL_ID');
 const data=await request(`/fast/videos/${id}/likes/me`,{method:'PUT',account,body:{liked}});
 cache.delete(key(id,account));
 return {liked:data.liked===true,count:number(data.like_count)};
}
export async function changeSave(id:string,account:Account,saved:boolean):Promise<void>{
 if(!validReelId(id))throw Error('INVALID_REEL_ID');
 if(saved){
  const data=await request('/saved-posts',{method:'POST',account,body:{source_type:'fast_video',source_id:id,source_url:`/fast?reel=${encodeURIComponent(id)}`,snapshot_data:{}}});
  if(data.saved!==true)throw Error('SAVE_NOT_CONFIRMED');
 }else{
  const data=await request(`/saved-posts/source?source_type=fast_video&source_id=${encodeURIComponent(id)}`,{method:'DELETE',account});
  if(data.saved!==false)throw Error('UNSAVE_NOT_CONFIRMED');
 }
 cache.delete(key(id,account));
}
export async function listReelComments(id:string,offset:number,account:Account|null,signal?:AbortSignal):Promise<CommentsPage>{
 if(!validReelId(id)||!Number.isSafeInteger(offset)||offset<0||offset>5000)throw Error('INVALID_COMMENT_PAGE');
 const data=await request(`/fast/videos/${id}/comments?limit=10&offset=${offset}&sort=newest`,{account,signal});
 if(!Array.isArray(data.comments))throw Error('INVALID_COMMENT_RESPONSE');
 const rows:ReelComment[]=[];
 for(const val of data.comments.slice(0,10)){
  const c=obj(val),user=obj(c.user);
  if(typeof c.id!=='string'||!UUID.test(c.id))continue;
  rows.push({id:c.id,body:typeof c.body==='string'?c.body.slice(0,1000):'',name:typeof user.name==='string'?user.name.slice(0,80):'Reader',createdAt:typeof c.created_at==='string'?c.created_at:'',deleted:c.is_deleted===true});
 }
 const pagination=obj(data.pagination),next=number(pagination.next_offset)||offset+rows.length;
 return {comments:rows,count:number(data.comment_count),next,more:pagination.has_more===true&&next>offset};
}
export async function createReelComment(id:string,account:Account,body:string):Promise<number>{
 if(!validReelId(id))throw Error('INVALID_REEL_ID');
 const clean=body.trim();if(!clean||clean.length>1000)throw Error('INVALID_COMMENT_BODY');
 const data=await request(`/fast/videos/${id}/comments`,{method:'POST',account,body:{body:clean}});
 if(!obj(data.comment).id)throw Error('COMMENT_NOT_CONFIRMED');
 return number(data.comment_count);
}
