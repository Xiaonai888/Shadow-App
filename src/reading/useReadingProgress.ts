import {useEffect,useState,useSyncExternalStore} from 'react';
import {AppState} from 'react-native';
import {readHistory} from './historyRuntime';
import {readingRevision,subscribeReadingProgress} from './progressRevision';
import {registerPrivateCleanup} from '../auth/privateCleanup';
import type {ReaderSession,ProgressStoryType,ReadingProgress} from './progressTypes';
type Snapshot={session:ReaderSession;type:ProgressStoryType;items:ReadingProgress[];status:'loading'|'ready'|'error'};
export function useReadingProgress(session:ReaderSession|null,type:ProgressStoryType,enabled:boolean,refreshRevision=0){
 const revision=useSyncExternalStore(subscribeReadingProgress,readingRevision,readingRevision);
 const [snapshot,setSnapshot]=useState<Snapshot|null>(null);
 const accountId=session?.accountId,token=session?.token;
 useEffect(()=>{if(!enabled||!accountId||!token){setSnapshot(null);return;}
 const activeSession={accountId,token};let alive=true,busy=false,last=0;
 const stop=()=>{alive=false;};const unregister=registerPrivateCleanup(()=>{stop();setSnapshot(null);});
 async function refresh(){if(!alive||busy||Date.now()-last<5000)return;busy=true;last=Date.now();
 setSnapshot(old=>old?.session.accountId===accountId&&old.session.token===token&&old.type===type?old:{session:activeSession,type,items:[],status:'loading'});
 try{const items=await readHistory(activeSession,type);if(alive)setSnapshot({session:activeSession,type,items,status:'ready'});}catch{if(alive)setSnapshot({session:activeSession,type,items:[],status:'error'});}finally{busy=false;}}
 void refresh();const subscription=AppState.addEventListener('change',state=>{if(state==='active')void refresh();});
 return()=>{stop();unregister();subscription.remove();};
 },[accountId,token,type,enabled,refreshRevision,revision]);
 if(!enabled||!session||!snapshot||snapshot.session.accountId!==accountId||snapshot.session.token!==token||snapshot.type!==type)return {items:[] as ReadingProgress[],status:'idle' as const};
 return {items:snapshot.items,status:snapshot.status};
}
