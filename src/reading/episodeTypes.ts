export type EpisodeRead = {storyId:string;episodeId:string;storyTitle:string;title:string;content:string;authorNote:string};
export type EpisodeResult = {kind:'ready';episode:EpisodeRead}|{kind:'login'|'locked'|'unsupported'|'unavailable'};
