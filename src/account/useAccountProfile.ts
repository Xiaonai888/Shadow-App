import {useEffect,useState,useRef,useCallback} from 'react';
import type {Account} from '../auth/authTypes';
import type {Profile} from './accountTypes';
import {fetchAccountProfile} from './accountApi';
export function useAccountProfile(account:Account|null){
 const [state,setState]=useState<{owner:Account|null;data:Profile|null;error:boolean;loading:boolean}>({owner:null,data:null,error:false,loading:false});
 const active=useRef<AbortController|null>(null),last=useRef(0),success=useRef(0);
 const load=useCallback(async(force=false)=>{
  if(!account||active.current||Date.now()-last.current<15000||(!force&&Date.now()-success.current<120000))return;
  const c=new AbortController();active.current=c;last.current=Date.now();
  setState(s=>({owner:account,data:s.owner===account?s.data:null,error:false,loading:true}));
  const timer=setTimeout(()=>c.abort(),20000);
  try{const data=await fetchAccountProfile(account,c.signal);if(!c.signal.aborted){success.current=Date.now();setState({owner:account,data,error:false,loading:false});}}
  catch{if(active.current===c)setState(s=>({...s,error:true,loading:false}));}
  finally{clearTimeout(timer);if(active.current===c){active.current=null;setState(s=>({...s,loading:false}));}}
 },[account]);
 useEffect(()=>{last.current=0;success.current=0;setState({owner:account,data:null,error:false,loading:!!account});void load();return()=>{const c=active.current;active.current=null;c?.abort();};},[account,load]);
 const current=state.owner===account?state:{data:null,error:false,loading:!!account};
 return {...current,refresh:()=>load(true),ensure:()=>load(false)};
}
