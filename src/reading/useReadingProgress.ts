import {useEffect,useState,useRef} from 'react';
import {AppState} from 'react-native';
import {loadReadingProgress} from './progressApi';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import type {ReaderSession,ProgressStoryType,ReadingProgress} from './progressTypes';
type Snapshot={session:ReaderSession;type:ProgressStoryType;items:ReadingProgress[];status:'loading'|'ready'|'error'};
export function useReadingProgress(session:ReaderSession|null,type:ProgressStoryType,enabled:boolean,refreshRevision=0){
 const [snapshot,setSnapshot]=useState<Snapshot|null>(null);
 const last=useRef<{account:string;type:ProgressStoryType;at:number}|null>(null);
 const accountId=session?.accountId,token=session?.token;
 useEffect(()=>{
 if(!enabled||!accountId||!token){setSnapshot(null);last.current=null;return;}
 const activeSession={accountId,token};let alive=true;let flight:AbortController|null=null;let timer:ReturnType<typeof setTimeout>|undefined;
 const stop=()=>{alive=false;flight?.abort();clearTimeout(timer);last.current=null;};
 const unregister=registerPrivateCleanup(()=>{stop();setSnapshot(null);});
 async function refresh(force=false){
 if(!alive||flight)return;
 const previous=last.current;
 if(!force&&previous?.account===accountId&&previous.type===type&&Date.now()-previous.at<5000)return;
 last.current={account:accountId!,type,at:Date.now()};
 const controller=new AbortController();flight=controller;
 timer=setTimeout(()=>controller.abort(),20000);
 setSnapshot({session:activeSession,type,items:[],status:'loading'});
 try{const items=await loadReadingProgress(activeSession,type,controller.signal);if(alive&&!controller.signal.aborted)setSnapshot({session:activeSession,type,items,status:'ready'});else if(alive)setSnapshot({session:activeSession,type,items:[],status:'error'});}
 catch{if(alive)setSnapshot({session:activeSession,type,items:[],status:'error'});}
 finally{clearTimeout(timer);flight=null;}
 }
 void refresh(true);
 const subscription=AppState.addEventListener('change',state=>{if(state==='active')void refresh();});
 return()=>{stop();unregister();subscription.remove();};
 },[accountId,token,type,enabled,refreshRevision]);
 if(!enabled||!session||!snapshot||snapshot.session.accountId!==accountId||snapshot.session.token!==token||snapshot.type!==type)return {items:[] as ReadingProgress[],status:'idle' as const};
 return {items:snapshot.items,status:snapshot.status};
}
