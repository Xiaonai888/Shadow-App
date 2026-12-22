import {useEffect,useState} from 'react';
import type {Account} from '../auth/authTypes';
import type {EpisodeResult} from './episodeTypes';
import {readEpisode} from './episodeApi';
type State=EpisodeResult|{kind:'loading'|'error'};
export function useEpisodeRead(account:Account|null,storyId:string,episodeId:string){
 const [revision,setRevision]=useState(0);const [saved,setSaved]=useState<{account:Account|null;storyId:string;episodeId:string;revision:number;state:State}|null>(null);
 useEffect(()=>{const c=new AbortController();const put=(state:State)=>{if(!c.signal.aborted)setSaved({account,storyId,episodeId,revision,state});};readEpisode(account,storyId,episodeId,c.signal).then(put,()=>put({kind:'error'}));return()=>c.abort();},[account,storyId,episodeId,revision]);
 const state:State=saved&&saved.account===account&&saved.storyId===storyId&&saved.episodeId===episodeId&&saved.revision===revision?saved.state:{kind:'loading'};
 return {state,retry:()=>setRevision(x=>x+1)};
}
