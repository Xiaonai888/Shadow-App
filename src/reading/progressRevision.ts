let revision=0;
const listeners=new Set<()=>void>();
export function readingRevision(){return revision;}
export function notifyReadingProgress(){revision++;for(const fn of [...listeners]){try{fn();}catch{}}}
export function subscribeReadingProgress(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn);};}
