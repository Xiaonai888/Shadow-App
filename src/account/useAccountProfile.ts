import {useEffect,useState,useRef} from 'react';
import type {Account} from '../auth/authTypes';
import type {Profile} from './accountTypes';
import {fetchAccountProfile} from './accountApi';
// Cache is scoped to this mounted account screen and discarded on unmount.
export function useAccountProfile(account:Account|null){
 const [state,setState]=useState<{owner:Account|null;data:Profile|null;error:boolean;loading:boolean}>({owner:null,data:null,error:false,loading:false});
 const [revision,setRevision]=useState(0);const last=useRef(0);
 useEffect(()=>{last.current=Date.now();if(!account){setState({owner:null,data:null,error:false,loading:false});return;}const c=new AbortController();setState({owner:account,data:null,error:false,loading:true});fetchAccountProfile(account,c.signal).then(data=>{if(!c.signal.aborted)setState({owner:account,data,error:false,loading:false});}).catch(()=>{if(!c.signal.aborted)setState({owner:account,data:null,error:true,loading:false});});return()=>c.abort();},[account,revision]);
 const current=state.owner===account?state:{data:null,error:false,loading:!!account};
 return {...current,refresh:()=>{if(!account||current.loading||Date.now()-last.current<15000)return;last.current=Date.now();setRevision(x=>x+1);}};
}
