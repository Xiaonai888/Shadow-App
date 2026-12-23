import {sessionLifecycle} from './sessionLifecycle';
// Bind a private request to both its screen and the active session lifetime.
export function sessionRequest(parent?:AbortSignal,timeoutMs=20000){
 const lease=sessionLifecycle.snapshot(),controller=new AbortController();
 const abort=()=>controller.abort();
 const signals=parent?[parent,lease.signal]:[lease.signal];
 for(const signal of signals){signal.addEventListener('abort',abort);if(signal.aborted)abort();}
 const timer=setTimeout(abort,timeoutMs);
 return {signal:controller.signal,assertCurrent(){if(controller.signal.aborted||!sessionLifecycle.current(lease.generation))throw Error('CANCELLED');},dispose(){clearTimeout(timer);for(const signal of signals)signal.removeEventListener('abort',abort);}};
}
