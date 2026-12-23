import {createProgressState} from './progressState';
export function createProgressCommit(write:(percent:number)=>Promise<boolean>,onSaved:()=>void,now=Date.now){
 const state=createProgressState(now);
 return {observe:state.observe,close:state.close,async flush(){const value=state.begin();if(value===null)return false;let ok=false;try{ok=await write(value);if(ok&&!state.isClosed()){onSaved();return true;}return false;}catch{return false;}finally{state.finish(ok);}}};
}
