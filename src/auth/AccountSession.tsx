import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import type {Account} from './authTypes';
import {createSecureSession} from './secureSession';
import {validateSession} from './sessionValidation';
const storage=createSecureSession(SecureStore,()=>Crypto.getRandomBytesAsync(32));
type Model={account:Account|null;ready:boolean;error:string;activate:(a:Account)=>Promise<void>;clear:()=>Promise<void>;getDeviceKey:()=>Promise<string>};
const Context=createContext<Model|null>(null);
export function AccountProvider({children}:React.PropsWithChildren){
 const [account,setAccount]=useState<Account|null>(null),[ready,setReady]=useState(false),[error,setError]=useState('');const busy=useRef(false);
 useEffect(()=>{let live=true;(async()=>{try{const saved=await storage.restore();if(saved){const status=await validateSession(saved);if(!live)return;if(status==='valid')setAccount(saved);else if(status==='invalid')await storage.clear();else setError('SESSION_VALIDATION_UNAVAILABLE');}}catch{if(live)setError('SECURE_STORAGE_UNAVAILABLE');}finally{if(live)setReady(true);}})();return()=>{live=false};},[]);
 async function activate(a:Account){if(!ready||busy.current)throw Error('ACCOUNT_BUSY');busy.current=true;try{await storage.save(a);setAccount(a);setError('');}catch{setError('SECURE_STORAGE_SAVE_FAILED');throw Error('SECURE_STORAGE_SAVE_FAILED');}finally{busy.current=false;}}
 async function clear(){if(busy.current)throw Error('ACCOUNT_BUSY');busy.current=true;try{await storage.clear();setAccount(null);setError('');}catch{setError('SECURE_STORAGE_CLEAR_FAILED');throw Error('SECURE_STORAGE_CLEAR_FAILED');}finally{busy.current=false;}}
 return <Context.Provider value={{account,ready,error,activate,clear,getDeviceKey:storage.deviceKey}}>{children}</Context.Provider>;
}
export function useAccount(){const value=useContext(Context);if(!value)throw Error('ACCOUNT_PROVIDER_REQUIRED');return value;}
