/** Shadow Web: FastReelsPage.jsx. Backend: GET /api/fast/videos?limit=8&offset=N.
 * Guest-safe public published/free YouTube URLs only. No paid/private media.
 */
export type Reel = {
  id:string;youtubeId:string;title:string;description:string;thumbnail:string;
  creator:string;creatorUsername:string;views:number;
};
export type ReelPage = {items:Reel[];next:number;more:boolean};
const ROOT='https://shadow-backend-kucw.onrender.com/api/fast/videos';
const LIMIT=8;
const TTL_MS=5*60*1000;
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const ID=/^[A-Za-z0-9_-]{11}$/;
const cache=new Map<number,{expires:number;value:ReelPage}>();
function value(v:unknown,max=220):string{return typeof v==='string'?v.trim().slice(0,max):'';}
function count(v:unknown){const n=Number(v);return Number.isFinite(n)&&n>=0?Math.min(n,Number.MAX_SAFE_INTEGER):0;}
export function youtubeId(v:unknown):string|null{
  if(typeof v!=='string'||v.length>2048)return null;
  try {
    const u=new URL(v.trim());
    if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
    const host=u.hostname.toLowerCase();
    const parts=u.pathname.split('/').filter(Boolean);
    let id='';
    if((host==='youtu.be'||host==='www.youtu.be')&&parts.length===1)id=parts[0];
    else if(['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(host)){
      if(parts.length===1&&parts[0]==='watch')id=u.searchParams.get('v')||'';
      else if(parts.length===2&&['shorts','embed','live'].includes(parts[0]))id=parts[1];
    }
    return ID.test(id)?id:null;
  } catch {return null;}
}
function safeImage(v:unknown):string{
  const s=value(v,2048);
  try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?s:'';}catch{return '';}
}
export function parseReelFeed(payload:unknown,offset:number):ReelPage{
  if(!payload||typeof payload!=='object'||Array.isArray(payload))throw Error('INVALID_FAST_RESPONSE');
  const d=payload as Record<string,unknown>;
  if(d.ok!==true||!Array.isArray(d.videos)||d.videos.length>LIMIT)throw Error('INVALID_FAST_RESPONSE');
  const seen=new Set<string>();
  const items:Reel[]=[];
  for(const row of d.videos){
    if(!row||typeof row!=='object'||Array.isArray(row))continue;
    const v=row as Record<string,unknown>;const id=value(v.id,80);const y=youtubeId(v.video_url);
    if(!UUID.test(id)||!y||seen.has(id))continue;
    seen.add(id);
    const creator=v.creator&&typeof v.creator==='object'&&!Array.isArray(v.creator)?v.creator as Record<string,unknown>:{};
    items.push({id,youtubeId:y,title:value(v.title)||'Reel',description:value(v.description,600),thumbnail:safeImage(v.thumbnail_url)||`https://img.youtube.com/vi/${y}/hqdefault.jpg`,creator:value(creator.page_name)||value(creator.page_username),creatorUsername:value(creator.page_username),views:count(v.view_count)});
  }
  const pagination=d.pagination&&typeof d.pagination==='object'&&!Array.isArray(d.pagination)?d.pagination as Record<string,unknown>:{};
  const n=Number(pagination.next_offset);const next=Number.isSafeInteger(n)&&n>offset?n:offset+d.videos.length;
  return {items,next,more:pagination.has_more===true&&next>offset&&next<5000};
}
export async function loadReels(offset:number,signal:AbortSignal,force=false):Promise<ReelPage>{
  if(!Number.isSafeInteger(offset)||offset<0||offset>5000)throw Error('INVALID_FAST_OFFSET');
  if(signal.aborted)throw Error('CANCELLED');
  const cached=cache.get(offset);
  if(!force&&cached&&cached.expires>Date.now())return cached.value;
  const url=`${ROOT}?limit=${LIMIT}&offset=${offset}`;
  const res=await fetch(url,{method:'GET',signal,headers:{Accept:'application/json'},credentials:'omit'});
  if(!res.ok)throw Error(`FAST_HTTP_${res.status}`);
  const result=parseReelFeed(await res.json(),offset);
  if(signal.aborted)throw Error('CANCELLED');
  cache.delete(offset);cache.set(offset,{expires:Date.now()+TTL_MS,value:result});
  while(cache.size>12){const first=cache.keys().next().value;if(first===undefined)break;cache.delete(first);}
  return result;
}
