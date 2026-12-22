import {useEffect,useState,useRef} from 'react';
import {searchStories} from './searchApi';
import type {SearchScope,SearchResult} from './searchTypes';
let recent:string[]=[];
export function useStorySearch(scope:SearchScope){const [query,setQuery]=useState('');const [history,setHistory]=useState(recent);const [request,setRequest]=useState({q:'',revision:0,submitted:false});const [result,setResult]=useState<SearchResult>({items:[],correction:null});const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');const last=useRef(0);const ticket=useRef(0);
 function submit(value:string){const q=value.trim();if(!q||q.length>120||Date.now()-last.current<1000)return;last.current=Date.now();setQuery(q);recent=[q,...recent.filter(x=>x!==q)].slice(0,10);setHistory(recent);setRequest(r=>({q,revision:r.revision+1,submitted:true}));}
 function clear(){setQuery('');setRequest(r=>({q:'',revision:r.revision+1,submitted:false}));}
 function clearHistory(){recent=[];setHistory([]);}
 useEffect(()=>{let live=true;const c=new AbortController();const timer=setTimeout(()=>c.abort(),20000);const submitted=request.submitted&&ticket.current!==request.revision;ticket.current=request.revision;setStatus('loading');setResult({items:[],correction:null});searchStories(scope,request.q,submitted,c.signal).then(v=>{if(live){setResult(v);setStatus('ready');}}).catch(()=>{if(live)setStatus('error');});return()=>{live=false;clearTimeout(timer);c.abort();};},[scope.language,scope.sort,scope.type,request]);
 return {query,setQuery,history,submit,clear,clearHistory,result,status,retry:()=>setRequest(r=>({...r,revision:r.revision+1,submitted:false}))};}
