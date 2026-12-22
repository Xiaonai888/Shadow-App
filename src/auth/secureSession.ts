import type {Account} from './authTypes';
import {createDeviceIdentity} from './deviceIdentity';
export interface SecureStorage {getItemAsync(key:string):Promise<string|null>;setItemAsync(key:string,value:string):Promise<void>;deleteItemAsync(key:string):Promise<void>}
const SESSION='shadow.reader.session.v1', DEVICE='shadow.reader.device.v1';
export function createSecureSession(storage:SecureStorage,randomBytes:()=>Promise<Uint8Array>){
 const deviceKey=createDeviceIdentity({read:()=>storage.getItemAsync(DEVICE),write:key=>storage.setItemAsync(DEVICE,key),randomBytes});
 let queue:Promise<unknown>=Promise.resolve();
 function serial<T>(fn:()=>Promise<T>):Promise<T>{const next=queue.then(fn,fn);queue=next.catch(()=>{});return next;}
 return {deviceKey,save:(account:Account)=>serial(()=>storage.setItemAsync(SESSION,JSON.stringify(account))),clear:()=>serial(()=>storage.deleteItemAsync(SESSION)),restore:()=>serial(async():Promise<Account|null>=>{const raw=await storage.getItemAsync(SESSION);if(!raw)return null;try{const a=JSON.parse(raw);if(typeof a.accountId==='string'&&typeof a.token==='string'&&a.token&&typeof a.name==='string'&&typeof a.username==='string')return {accountId:a.accountId,token:a.token,name:a.name,username:a.username};}catch{}await storage.deleteItemAsync(SESSION);return null;})};
}
