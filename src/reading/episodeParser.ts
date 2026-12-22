import type {EpisodeResult} from './episodeTypes';
import {validId} from '../story/storyTypes';
export function parseEpisode(data:unknown,storyId:string,episodeId:string):EpisodeResult {
 const d=data as Record<string,any>|null;
 if(!d||d.ok!==true||d.locked!==false) return {kind:'unavailable'};
 const s=d.story,e=d.episode;
 if(!validId(storyId)||!validId(episodeId)||s?.id!==storyId||e?.id!==episodeId||e.story_id!==storyId||s.is_adult!==false||e.is_adult!==false||s.status!=='published'||e.status!=='published'||e.is_locked!==false) return {kind:'unavailable'};
 if(s.story_type!=='novel'||typeof e.content!=='string') return {kind:'unsupported'};
 // Initial native reader supports plain text only. Never silently discard rich images or formatting.
 if(/<\/?[a-z][^>]*>/i.test(e.content)||/^\s*[\[{]/.test(e.content)) return {kind:'unsupported'};
 if(!e.content.trim()||typeof e.title!=='string'||typeof s.title!=='string') return {kind:'unavailable'};
 const note=typeof e.author_note==='string'&&!/<\/?[a-z][^>]*>/i.test(e.author_note)?e.author_note:'';
 return {kind:'ready',episode:{storyId,episodeId,storyTitle:s.title,title:e.title,content:e.content,authorNote:note}};
}
