import {useEffect,useRef,useState} from 'react';
import type {Account} from '../auth/authTypes';
import type {Dashboard,Period} from './authorDashboardTypes';
import {fetchDashboard} from './authorDashboardApi';
type State={owner:Account;period:Period;data:Dashboard|null;loading:boolean;error:boolean};
export function useAuthorDashboard(account:Account,period:Period){const [state,setState]=useState<State|null>(null);const [revision,setRevision]=useState(0);const last=useRef(0);const force=useRef(false);
 useEffect(()=>{const c=new AbortController();const reload=force.current;force.current=false;setState({owner:account,period,data:null,loading:true,error:false});fetchDashboard(account,period,c.signal,reload).then(data=>{if(!c.signal.aborted)setState({owner:account,period,data,loading:false,error:false});}).catch(()=>{if(!c.signal.aborted)setState({owner:account,period,data:null,loading:false,error:true});});return()=>c.abort();},[account,period,revision]);
 const current=state?.owner===account&&state.period===period?state:{data:null,loading:true,error:false};return {...current,refresh(){if(current.loading||Date.now()-last.current<30000)return;last.current=Date.now();force.current=true;setRevision(v=>v+1);}};
}
