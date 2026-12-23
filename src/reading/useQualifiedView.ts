import {useEffect,useRef} from 'react';
import {AppState} from 'react-native';
import type {Account} from '../auth/authTypes';
import type {EpisodeRead} from './episodeTypes';
import {sendQualifiedView} from './viewApi';
import {qualifiesView} from './viewPolicy';
import {createViewAttemptLedger} from './viewAttemptLedger';
const attempts=createViewAttemptLedger();
export function useQualifiedView(account:Account|null,episode:EpisodeRead|null){
 const progress=useRef(0);
 useEffect(()=>{progress.current=0;if(!account||!episode||!episode.content.trim())return;
 let seconds=0;
 const timer=setInterval(()=>{if(AppState.currentState!=='active')return;seconds++;if(!qualifiesView(episode.content.length,seconds,progress.current))return;
 clearInterval(timer);if(attempts.claim(account.accountId,episode.storyId,episode.episodeId))void sendQualifiedView(account,episode).catch(()=>{});
 },1000);return()=>clearInterval(timer);
 },[account,episode]);
 return (value:number)=>{if(AppState.currentState==='active'&&Number.isFinite(value))progress.current=Math.max(progress.current,Math.min(100,Math.max(0,value)));};
}
