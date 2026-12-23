import {useEffect,useState} from 'react';
import {cachedStory,loadStory} from '../story/storyApi';
import type {StoryBundle} from '../story/storyTypes';
// Public metadata only. The episode endpoint still checks every access request.
export function useEpisodeNeighbors(storyId:string,episodeId:string,enabled:boolean){
 const [saved,setSaved]=useState<{id:string;data:StoryBundle}|null>(null);
 useEffect(()=>{if(!enabled)return;let live=true;const hit=cachedStory(storyId);if(hit)setSaved({id:storyId,data:hit});else loadStory(storyId).then(data=>{if(live)setSaved({id:storyId,data});},()=>{});return()=>{live=false};},[storyId,enabled]);
 const data=enabled?(saved?.id===storyId?saved.data:cachedStory(storyId)):null;
 const items=(data?.episodes??[]).filter(e=>e.number>0).slice().sort((a,b)=>a.number-b.number);
 const i=items.findIndex(e=>e.id===episodeId);
 return {previous:i>0?items[i-1]:null,next:i>=0&&i+1<items.length?items[i+1]:null};
}
