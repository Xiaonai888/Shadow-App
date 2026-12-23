import type {Account} from '../auth/authTypes';
import {parseProfile} from './accountTypes';
export async function fetchAccountProfile(account:Account,signal:AbortSignal){
 const c=new AbortController(),abort=()=>c.abort();signal.addEventListener('abort',abort);if(signal.aborted)abort();const timer=setTimeout(abort,20000);
 try{const r=await fetch('https://shadow-backend-kucw.onrender.com/api/users/me/summary',{headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json'},signal:c.signal});if(!r.ok)throw Error(r.status===401||r.status===403?'UNAUTHORIZED':'PROFILE_FAILED');const d=await r.json();if(c.signal.aborted)throw Error('CANCELLED');return parseProfile(d,account.accountId);}finally{clearTimeout(timer);signal.removeEventListener('abort',abort);}
}
