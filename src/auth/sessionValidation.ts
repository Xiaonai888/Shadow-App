import type {Account} from './authTypes';
export async function validateSession(account:Account):Promise<'valid'|'invalid'|'unavailable'>{
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
 try{const r=await fetch('https://shadow-backend-kucw.onrender.com/api/users/me',{headers:{Authorization:`Bearer ${account.token}`},signal:controller.signal});if([401,403,404].includes(r.status))return 'invalid';if(!r.ok)return 'unavailable';const d=await r.json();return d.ok===true&&d.user?.id===account.accountId?'valid':'invalid';}catch{return 'unavailable';}finally{clearTimeout(timer);}
}
