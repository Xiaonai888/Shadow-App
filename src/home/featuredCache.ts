const BASE='https://shadow-backend-kucw.onrender.com/api/';
export function featuredCache<T>(ttl:number){
 const cache=new Map<string,{at:number;items:T[]}>(), pending=new Map<string,Promise<T[]>>(), attempts=new Map<string,number>();
 function read(key:string){const v=cache.get(key);return v&&Date.now()-v.at<ttl?v.items:null;}
 function load(key:string,path:string,parse:(data:unknown)=>T[]):Promise<T[]>{const saved=read(key);if(saved)return Promise.resolve(saved);const active=pending.get(key);if(active)return active;if(Date.now()-(attempts.get(key)??0)<60000)return Promise.reject(Error('COOLDOWN'));attempts.set(key,Date.now());const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);const task=Promise.resolve().then(async()=>{try{const r=await fetch(BASE+path,{credentials:'omit',signal:controller.signal,headers:{Accept:'application/json'}});if(!r.ok)throw Error('HTTP_'+r.status);const items=parse(await r.json());if(controller.signal.aborted)throw Error('TIMEOUT');cache.set(key,{at:Date.now(),items});return items;}finally{clearTimeout(timer);pending.delete(key);}});pending.set(key,task);return task;}
 return {read,load};
}
