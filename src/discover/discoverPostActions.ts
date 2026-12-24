import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import type {DiscoverFeedPost} from './discoverFeedApi';
const ROOT='https://shadow-backend-kucw.onrender.com/api';
export async function postRequest(account:Account,post:DiscoverFeedPost,path:string,signal:AbortSignal,body?:object){
 if(!account.token||post.isEcho||!/^[0-9a-f-]{36}$/i.test(post.id))throw Error('UNSUPPORTED_POST');
 const lease=sessionRequest(signal,15000);
 try{lease.assertCurrent();const res=await fetch(ROOT+path,{method:body?'POST':'GET',headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},credentials:'omit',signal:lease.signal,...(body?{body:JSON.stringify(body)}:{})});const data=await res.json();lease.assertCurrent();if(!res.ok||data.ok!==true)throw Error(`POST_HTTP_${res.status}`);return data;}finally{lease.dispose();}
}
export function reactPost(a:Account,p:DiscoverFeedPost,s:AbortSignal){return postRequest(a,p,p.kind==='author_post'?`/authors/me/posts/${p.id}/react`:`/reader-posts/${p.id}/reaction`,s,{reaction_type:'love'});}
export function readComments(a:Account,p:DiscoverFeedPost,s:AbortSignal,page=1){return postRequest(a,p,(p.kind==='author_post'?`/authors/page/posts/${p.id}/comments`:`/reader-posts/${p.id}/comments`)+`?limit=10&reply_limit=1&page=${page}`,s);}
export function sendComment(a:Account,p:DiscoverFeedPost,s:AbortSignal,text:string){return postRequest(a,p,p.kind==='author_post'?`/authors/me/posts/${p.id}/comments`:`/reader-posts/${p.id}/comments`,s,{text:text.trim()});}
export function echoPost(a:Account,p:DiscoverFeedPost,s:AbortSignal,text:string){return postRequest(a,p,'/echo-v2',s,{source_type:p.kind,source_id:p.id,echo_text:text.trim(),destination:'feed',audience:'public',selected_reader_ids:[]});}
