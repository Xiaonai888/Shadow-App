/** Reader story detail: use public API fields only, never infer unlock rights. */
export type StoryDetail = {
 id:string;title:string;cover:string|null;slides:string[];genre:string;
 description:string;tags:string[];status:string;author:string;
 views:number;likes:number;rank:number;rating:number;
};
export type EpisodeItem = {id:string;number:number;title:string;cover:string|null;locked:boolean;publishedAt:string;comments:number};
export type StoryBundle = {story:StoryDetail;episodes:EpisodeItem[]};
export const validId=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v);
