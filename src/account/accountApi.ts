import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {parseProfile} from './accountTypes';
export async function fetchAccountProfile(account:Account,signal:AbortSignal){
 const request=sessionRequest(signal);
 try{request.assertCurrent();const r=await fetch('https://shadow-backend-kucw.onrender.com/api/users/me/summary',{headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json'},signal:request.signal});request.assertCurrent();if(!r.ok)throw Error(r.status===401||r.status===403?'UNAUTHORIZED':'PROFILE_FAILED');const d=await r.json();request.assertCurrent();return parseProfile(d,account.accountId);}finally{request.dispose();}
}
