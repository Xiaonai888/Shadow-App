import {validId,type StoryBundle} from './storyTypes';
import {parseStoryBundle} from './storyParser';
const base='https://shadow-backend-kucw.onrender.com/api/public/stories/';
const cache=new Map<string,{value:StoryBundle;expires:number}>(),pending=new Map<string,Promise<StoryBundle>>(),retry=new Map<string,number>();
export function cachedStory(id:string){const x=cache.get(id);return x&&x.expires>Date.now()?x.value:null;}
export async function loadStory(id:string):Promise<StoryBundle>{
 if(!validId(id))throw new Error('INVALID_ID');const hit=cachedStory(id);if(hit)return hit;const active=pending.get(id);if(active)return active;if((retry.get(id)??0)>Date.now())throw new Error('COOLDOWN');if(pending.size>=4)throw new Error('BUSY');
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),20000);
 const get=async(path:string)=>{const r=await fetch(base+path,{signal:c.signal,headers:{Accept:'application/json'}});if(!r.ok)throw new Error('HTTP_'+r.status);return r.json();};
 const job=(async()=>{try{const d=await get(id);if(d?.ok!==true||d?.story?.id!==id||d.story.is_adult!==false)throw new Error('INVALID_RESPONSE');const value=parseStoryBundle(d,await get(id+'/episodes'),id);cache.set(id,{value,expires:Date.now()+120000});while(cache.size>20)cache.delete(cache.keys().next().value!);return value;}catch(e){retry.set(id,Date.now()+60000);while(retry.size>40)retry.delete(retry.keys().next().value!);throw e;}finally{clearTimeout(timer);pending.delete(id);}})();pending.set(id,job);return job;
}
