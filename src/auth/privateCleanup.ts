import {sessionLifecycle} from './sessionLifecycle';
type Cleanup=()=>void;
const callbacks=new Set<Cleanup>();
export function registerPrivateCleanup(fn:Cleanup){callbacks.add(fn);return ()=>{callbacks.delete(fn);};}
// Call synchronously on logout or account replacement, before exposing a new account.
export function clearPrivateRuntime(){sessionLifecycle.rotate();let failed=0;for(const fn of [...callbacks]){try{fn();}catch{failed++;}}return failed;}
