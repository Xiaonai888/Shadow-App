import type {OwnedStory} from './myStoriesApi';
export const storyTypes=['all','novel','manga','chat_story'] as const;
export const storyStatuses=['all','published','draft','scheduled','reviewing'] as const;
export const storySorts=['updated','views','episodes','az'] as const;
export function filterAuthorStories(items:OwnedStory[],type:string,status:string,query:string,sort:string){const q=query.trim().toLocaleLowerCase();return items.filter(s=>(type==='all'||s.type===type)&&(status==='all'||s.status===status)&&s.title.toLocaleLowerCase().includes(q)).sort((a,b)=>sort==='views'?b.views-a.views:sort==='episodes'?b.episodes-a.episodes:sort==='az'?a.title.localeCompare(b.title):(Date.parse(b.updatedAt)||0)-(Date.parse(a.updatedAt)||0));}
