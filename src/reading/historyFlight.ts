export function createHistoryFlight<T>(){
 const flights=new Map<string,Promise<T>>();
 return {run(key:string,load:()=>Promise<T>){const old=flights.get(key);if(old)return old;const next=Promise.resolve().then(load);flights.set(key,next);const done=()=>{if(flights.get(key)===next)flights.delete(key);};void next.then(done,done);return next;},clear(){flights.clear();}};
}
