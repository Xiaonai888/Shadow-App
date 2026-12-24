import {useEffect,useRef,useState} from 'react';
import type {Account} from '../auth/authTypes';
import {loadMyStories,type OwnedStory} from './myStoriesApi';

type State={owner:string;token:string;items:OwnedStory[];loading:boolean;error:boolean};
// One request per mounted screen; 3-minute API cache and 60-second manual refresh cooldown.
export function useOwnedStories(account:Account){
  const [state,setState]=useState<State|null>(null);
  const [revision,setRevision]=useState(0);
  const forceNext=useRef(false);
  const lastRefresh=useRef(0);
  useEffect(()=>{
    const controller=new AbortController();
    const force=forceNext.current;forceNext.current=false;
    setState(old=>({owner:account.accountId,token:account.token,items:old?.owner===account.accountId&&old.token===account.token?old.items:[],loading:true,error:false}));
    loadMyStories(account,controller.signal,force).then(items=>{
      if(!controller.signal.aborted)setState({owner:account.accountId,token:account.token,items,loading:false,error:false});
    }).catch(()=>{
      if(!controller.signal.aborted)setState(old=>({owner:account.accountId,token:account.token,items:old?.owner===account.accountId&&old.token===account.token?old.items:[],loading:false,error:true}));
    });
    return()=>controller.abort();
  },[account.accountId,account.token,revision]);
  const current:Pick<State,'items'|'loading'|'error'>=state?.owner===account.accountId&&state.token===account.token?state:{items:[],loading:true,error:false};
  return {...current,refresh(){
    if(current.loading||Date.now()-lastRefresh.current<60000)return;
    lastRefresh.current=Date.now();forceNext.current=true;setRevision(x=>x+1);
  }};
}
