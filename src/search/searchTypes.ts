import type {StoryLanguage} from '../home/catalogue';
export const searchSorts=['weekly_top','popular','new'] as const;
export type SearchSort=typeof searchSorts[number];
export type SearchScope={language:StoryLanguage;sort:SearchSort;type?:'novel'|'manga'|'chat_story'};
export type SearchStory={id:string;title:string;cover:string|null;author:string;views:number;likes:number};
export type SearchResult={items:SearchStory[];correction:string|null};
export const compact=(v:string)=>v.normalize('NFKC').replace(/[\s\u200B-\u200D\u2060\uFEFF]/gu,'').toLowerCase();
