import {deviceKeyValid,type LoginResult,type Challenge} from './authTypes';
const BASE='https://shadow-backend-kucw.onrender.com/api/users';
async function request(path:string,body:object,key:string,signal:AbortSignal):Promise<LoginResult>{
 if(!deviceKeyValid(key))throw Error('DEVICE_KEY_REQUIRED');
 const c=new AbortController();const cancel=()=>c.abort();signal.addEventListener('abort',cancel);if(signal.aborted)c.abort();const timer=setTimeout(cancel,30000);
 try{const r=await fetch(BASE+path,{method:'POST',credentials:'omit',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify(body),signal:c.signal});const d=await r.json();if(!r.ok||d?.ok!==true)throw Error(typeof d?.code==='string'&&/^[A-Z0-9_]{1,80}$/.test(d.code)?d.code:'LOGIN_FAILED');if(c.signal.aborted)throw Error('CANCELLED');
 if(d.deviceKey!==key)throw Error('DEVICE_MISMATCH');
 if(d.verification_required===true){if(typeof d.challenge_id!=='string'||(!d.email_required&&!d.pin_required))throw Error('INVALID_CHALLENGE');return {kind:'challenge',challenge:{id:d.challenge_id,deviceKey:key,emailRequired:d.email_required===true,pinRequired:d.pin_required===true}};}
 if(typeof d.token!=='string'||!d.token||typeof d.user?.id!=='string'||!d.user.id)throw Error('INVALID_SESSION');return {kind:'account',account:{accountId:d.user.id,token:d.token,name:String(d.user.name??''),username:String(d.user.username??'')}};
 }finally{clearTimeout(timer);signal.removeEventListener('abort',cancel);}
}
export function login(identifier:string,password:string,deviceKey:string,signal:AbortSignal){if(!identifier.trim()||!password)throw Error('REQUIRED_FIELDS');return request('/login',{identifier:identifier.trim(),password,deviceKey},deviceKey,signal);}
export function verify(challenge:Challenge,code:string,pin:string,signal:AbortSignal){if(challenge.emailRequired&&!/^\d{6}$/.test(code)||challenge.pinRequired&&!/^(\d{4}|\d{6})$/.test(pin))throw Error('INVALID_CODE');return request('/login/verify',{challenge_id:challenge.id,deviceKey:challenge.deviceKey,code:challenge.emailRequired?code:'',pin:challenge.pinRequired?pin:''},challenge.deviceKey,signal);}
