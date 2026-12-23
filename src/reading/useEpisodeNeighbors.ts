import {useEffect,useState} from 'react';
import {cachedStory,loadStory} from '../story/storyApi';
import type {StoryBundle} from '../story/storyTypes';
import {episodeNeighbors} from './episodeOrder';
export function useEpisodeNeighbors(storyId:string,episodeId:string,enabled:boolean){
 const [saved,setSaved]=useState<{id:string;data:StoryBundle}|null>(null);
 useEffect(()=>{if(!enabled)return;let live=true;const hit=cachedStory(storyId);if(hit)setSaved({id:storyId,data:hit});else loadStory(storyId).then(data=>{if(live)setSaved({id:storyId,data});},()=>{});return()=>{live=false};},[storyId,enabled]);
 const data=enabled?(saved?.id===storyId?saved.data:cachedStory(storyId)):null;
 return episodeNeighbors(data?.episodes??[],episodeId);
}
