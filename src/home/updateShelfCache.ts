const BASE='https://shadow-backend-kucw.onrender.com/api/public/';
export function updateCache<T>(ttl:number){
 const cache=new Map<string,{at:number;items:T[]}>(); const attempts=new Map<string,number>(); const pending=new Map<string,Promise<T[]>>();
 return {read(key:string){const v=cache.get(key);return v&&Date.now()-v.at<ttl?v.items:null;},load(key:string,path:string,parse:(data:unknown)=>T[]):Promise<T[]>{
 const v=cache.get(key);if(v&&Date.now()-v.at<ttl)return Promise.resolve(v.items);const existing=pending.get(key);if(existing)return existing;
 if(Date.now()-(attempts.get(key)??0)<60000)return Promise.reject(new Error('COOLDOWN'));attempts.set(key,Date.now());
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
 const task=(async()=>{try{const response=await fetch(BASE+path,{signal:controller.signal,credentials:'omit',headers:{Accept:'application/json'}});if(!response.ok)throw new Error('HTTP_'+response.status);const items=parse(await response.json());if(controller.signal.aborted)throw new Error('TIMEOUT');cache.set(key,{at:Date.now(),items});return items;}finally{clearTimeout(timer);pending.delete(key);}})();pending.set(key,task);return task;
 }};
}
export function safeCover(value:unknown):string|null{if(typeof value!=='string')return null;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function rows(data:unknown):Record<string,unknown>[]{const d=data as {ok?:unknown;stories?:unknown};if(!d||d.ok!==true||!Array.isArray(d.stories))throw new Error('INVALID_RESPONSE');return d.stories.filter((r):r is Record<string,unknown>=>!!r&&typeof r==='object');}
export const day=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,10);
