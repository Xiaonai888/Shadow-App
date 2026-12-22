import {storyLanguages,type StoryLanguage,type Novel} from './catalogue';
import {updateCache,safeCover,rows} from './updateShelfCache';
export type WeeklyStory=Novel&{updateCount:number};
const cache=updateCache<WeeklyStory>(30*60000);
export const cachedWeekly=(lang:StoryLanguage)=>cache.read(lang);
export function loadWeekly(lang:StoryLanguage){return cache.load(lang,'weekly-updates?limit=12&language='+encodeURIComponent(storyLanguages[lang]),data=>{const seen=new Set<string>();const out:WeeklyStory[]=[];for(const r of rows(data)){if(out.length===12)break;const count=Number(r.weekly_update_count);if(!Number.isFinite(count)||count<=0||r.is_adult!==false||typeof r.id!=='string'||typeof r.title!=='string'||seen.has(r.id))continue;seen.add(r.id);out.push({id:r.id,title:r.title,cover:safeCover(r.landscape_thumbnail_url)||safeCover(r.cover_url),author:'',updateCount:count});}return out;});}
