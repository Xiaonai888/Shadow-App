import type {Account} from '../auth/authTypes';
import {sessionRequest} from '../auth/sessionRequest';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import {parseDashboard,type Dashboard,type Period} from './authorDashboardTypes';
const cache=new Map<Period,{owner:Account;expires:number;data:Dashboard}>();
registerPrivateCleanup(()=>cache.clear());
export async function fetchDashboard(account:Account,period:Period,signal:AbortSignal,force=false):Promise<Dashboard>{
 const req=sessionRequest(signal);try{req.assertCurrent();const hit=cache.get(period);if(!force&&hit?.owner===account&&hit.expires>Date.now())return hit.data;
 const res=await fetch('https://shadow-backend-kucw.onrender.com/api/authors/me/dashboard?period='+encodeURIComponent(period),{headers:{Authorization:`Bearer ${account.token}`,Accept:'application/json'},signal:req.signal});req.assertCurrent();if(!res.ok)throw Error('DASHBOARD_HTTP');const body:unknown=await res.json();req.assertCurrent();const data=parseDashboard(body,account.accountId,period);cache.set(period,{owner:account,expires:Date.now()+180000,data});return data;
 }finally{req.dispose();}
}
