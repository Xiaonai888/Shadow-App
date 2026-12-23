import {useCallback,useEffect,useRef,useState} from 'react';
export function usePageRefresh(load:()=>Promise<unknown>){
 const [refreshing,setRefreshing]=useState(false);
 const running=useRef(false),mounted=useRef(true),last=useRef(0);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 const refresh=useCallback(async()=>{
  if(running.current||Date.now()-last.current<15000)return;
  running.current=true;last.current=Date.now();setRefreshing(true);
  try{await load();}catch{/* Page owns its error state. */}finally{running.current=false;if(mounted.current)setRefreshing(false);}
 },[load]);
 return {refreshing,refresh};
}
