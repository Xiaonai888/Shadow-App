/** Public Follow routes are from Shadow-Backend src/routes/authors.routes.js.
 * Following list is PRIVATE; do not share or persist across account sessions.
 */
import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';

const API='https://shadow-backend-kucw.onrender.com/api/authors';
const USERNAME=/^[a-z0-9_]{1,60}$/;
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export type FollowedAuthor={userId:string;username:string;name:string};
export type FollowedAuthors={authors:FollowedAuthor[];truncated:boolean};
function safeUsername(name:unknown):string{
 const value=typeof name==='string'?name.trim().replace(/^@+/,'').toLowerCase():'';
 return USERNAME.test(value)?value:'';
}
async function requestJSON(url:string,account:Account,signal:AbortSignal,method:'GET'|'POST'|'DELETE'){
 if(!account.token)throw Error('LOGIN_REQUIRED');
 const lease=sessionRequest(signal,20000);
 try{
  lease.assertCurrent();
  const response=await fetch(url,{method,signal:lease.signal,headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json',...(method!=='GET'?{'Content-Type':'application/json'}:{})},...(method==='POST'?{body:'{}'}:{})});
  lease.assertCurrent();
  if(response.status===401||response.status===403)throw Error('LOGIN_REQUIRED');
  if(!response.ok)throw Error(`FOLLOW_HTTP_${response.status}`);
  const payload:unknown=await response.json();
  lease.assertCurrent();
  if(!payload||typeof payload!=='object'||(payload as {ok?:unknown}).ok!==true)throw Error('FOLLOW_INVALID_RESPONSE');
  return payload as Record<string,unknown>;
 }finally{lease.dispose();}
}
/** Max 10 pages, each 50. No full-list fetch on every Reel / tab render. */
export async function fetchFollowedAuthors(account:Account,signal:AbortSignal):Promise<FollowedAuthors>{
 const seen=new Set<string>();const authors:FollowedAuthor[]=[];
 for(let page=1;page<=10;page++){
  const data=await requestJSON(`${API}/following?limit=50&page=${page}`,account,signal,'GET');
  if(!Array.isArray(data.author_pages))throw Error('FOLLOW_INVALID_RESPONSE');
  for(const author of data.author_pages){
   if(!author||typeof author!=='object')continue;
   const item=author as Record<string,unknown>,username=safeUsername(item.page_username);
   const userId=typeof item.user_id==='string'?item.user_id:'';
   if(!username||!UUID.test(userId)||seen.has(username))continue;
   seen.add(username);authors.push({username,userId,name:typeof item.page_name==='string'?item.page_name.slice(0,100):username});
  }
  if(data.has_next!==true)return {authors,truncated:false};
 }
 return {authors,truncated:true};
}
/** Idempotent server follow; never optimistically mark success before response. */
export async function changeAuthorFollow(account:Account,username:string,follow:boolean,signal:AbortSignal){
 const name=safeUsername(username);
 if(!name)throw Error('INVALID_AUTHOR_USERNAME');
 const data=await requestJSON(`${API}/page/${encodeURIComponent(name)}/follow`,account,signal,follow?'POST':'DELETE');
 if(data.is_following!==follow)throw Error('FOLLOW_STATE_MISMATCH');
 return data;
}
export function validAuthorUsername(username:unknown){return Boolean(safeUsername(username));}
