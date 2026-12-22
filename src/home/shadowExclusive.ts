import {storyLanguages,type StoryLanguage} from './catalogue';
import {safeCover,rows} from './updateShelfCache';
import {featuredCache} from './featuredCache';
export type ExclusiveStory={id:string;title:string;cover:string|null;genre:string;episodeCount:number};
const cache=featuredCache<ExclusiveStory>(30*60000);
export const cachedExclusive=(lang:StoryLanguage)=>cache.read(lang);
export function loadExclusive(lang:StoryLanguage){return cache.load(lang,'public/shadow-exclusive/stories?limit=6&section=featured&sort=updated&language='+encodeURIComponent(storyLanguages[lang]),data=>{const seen=new Set<string>();const out:ExclusiveStory[]=[];for(const r of rows(data)){if(out.length>=6)break;if(r.is_adult!==false||typeof r.id!=='string'||!r.id||typeof r.title!=='string'||seen.has(r.id))continue;seen.add(r.id);const count=Number(r.total_episodes);out.push({id:r.id,title:r.title,cover:safeCover(r.cover_url),genre:typeof r.main_genre==='string'?r.main_genre:'',episodeCount:Number.isFinite(count)?Math.max(0,count):0});}return out;});}
