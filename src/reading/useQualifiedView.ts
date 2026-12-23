import {useEffect,useRef} from 'react';
import {AppState} from 'react-native';
import type {Account} from '../auth/authTypes';
import type {EpisodeRead} from './episodeTypes';
import {sendQualifiedView} from './viewApi';
// Conservative native rule: qualified only; no fast view, no automatic retry.
const attempts=new Map<string,number>();
export function useQualifiedView(account:Account|null,episode:EpisodeRead|null){
 const progress=useRef(0);
 useEffect(()=>{progress.current=0;if(!account||!episode||!episode.content.trim())return;
 const key=JSON.stringify([account.accountId,episode.storyId,episode.episodeId]);let seconds=0;
 const timer=setInterval(()=>{if(AppState.currentState!=='active')return;seconds++;const short=episode.content.length<3000;if(seconds<(short?10:20)||progress.current<(short?60:20))return;
 clearInterval(timer);const now=Date.now();for(const [k,t] of attempts)if(now-t>=86400000)attempts.delete(k);if(attempts.has(key)||attempts.size>=2000)return;attempts.set(key,now);void sendQualifiedView(account,episode).catch(()=>{});
 },1000);return()=>clearInterval(timer);
 },[account,episode]);
 return (value:number)=>{if(AppState.currentState==='active'&&Number.isFinite(value))progress.current=Math.max(progress.current,Math.min(100,Math.max(0,value)));};
}
