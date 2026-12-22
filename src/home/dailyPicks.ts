/**
 * Port of Web DailyPicksSection.jsx @ 6be22354 and homeDailyPicksData.js @ d6a12125.
 * The Web's two 24-item sources, six-card selection, two-hour deterministic rotation,
 * and previous-cycle avoidance are retained. Only anonymous safe public rows are used.
 */
import {storyLanguages, type StoryLanguage} from './catalogue';
import {
  cachedRecommendations,fetchPublicRecommendations,normalizeRecommendationType,
  publicImage,RECOMMENDATION_API,recommendationScope,requestRecommendationRows,
  sanitizePublicStories,type PublicStory,type RecommendationType,
} from './recommendationCache';
export type DailyPick = {id:string;title:string;image:string|null;genre:string;heat:string;isAdult:false};
const TWO_HOURS = 2 * 60 * 60_000;
const SEVEN_DAYS = 7 * 24 * 60 * 60_000;
export function dailyRotation(now = Date.now()): number {return Math.floor(now / TWO_HOURS);}
export function cachedDailyPicks(language: StoryLanguage, type: RecommendationType = ''): DailyPick[] | null {
  const raw = cachedRecommendations(recommendationScope('daily',language,type));
  return raw ? selectDailyPicks(raw,dailyRotation()) : null;
}
export async function loadDailyPicks(language:StoryLanguage,storyType:RecommendationType = ''):Promise<DailyPick[]> {
  const type = normalizeRecommendationType(storyType);
  const key = recommendationScope('daily',language,type);
  const raw = await requestRecommendationRows(key,async signal => {
    const suffix = `&language=${encodeURIComponent(storyLanguages[language])}` + (type ? `&story_type=${type}` : '');
    const urls = [
      `${RECOMMENDATION_API}/api/public/stories?limit=24&sort=discover_more${suffix}`,
      `${RECOMMENDATION_API}/api/public/stories?limit=24&sort=episode_updated${suffix}`,
    ];
    const responses = await Promise.all(urls.map(url => fetchPublicRecommendations(url,signal)));
    return sanitizePublicStories(responses.flatMap(data => (data as {stories?:unknown}).stories instanceof Array ? (data as {stories:unknown[]}).stories : []),type,48);
  });
  return selectDailyPicks(raw,dailyRotation());
}
function time(value: unknown):number {const n = new Date(typeof value==='string'?value:0).getTime();return Number.isFinite(n)?n:0;}
function done(row:PublicStory):boolean {return row.is_completed === true || ['completed','complete','end','ended','finished'].includes(String(row.story_status||'').trim().toLowerCase());}
function activity(row:PublicStory):number {return time(row.last_episode_published_at) || time(row.updated_at) || time(row.created_at);}
function valid(row:PublicStory,now:number):boolean {
  const episodeTime = time(row.last_episode_published_at);
  return !!(publicImage(row.landscape_thumbnail_url)||publicImage(row.cover_url)) && Number(row.total_episodes||0)>=1 && (done(row)||(episodeTime>0&&episodeTime<=now&&now-episodeTime<=SEVEN_DAYS));
}
function random(seed:number):()=>number {let n=seed%2147483647;if(n<=0)n+=2147483646;return()=>{n=n*16807%2147483647;return(n-1)/2147483646;};}
function shuffle<T>(rows:T[],seed:number):T[]{const out=[...rows];const rnd=random(seed);for(let i=out.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function choose(pool:PublicStory[],seed:number,exclude:Set<string>,now:number):PublicStory[]{
  const available=pool.filter(s=>!exclude.has(s.id)&&valid(s,now));
  const used=new Set<string>(); const result:PublicStory[]=[];
  function add(rows:PublicStory[],count:number){for(const row of rows){if(result.length>=6||count<=0)break;if(used.has(row.id))continue;used.add(row.id);result.push(row);count--;}}
  add(shuffle([...available].sort((a,b)=>time(b.created_at)-time(a.created_at)).slice(0,24),seed+11),2);
  add(shuffle(available.filter(s=>Number(s.total_views||0)<=250).sort((a,b)=>Number(a.total_views||0)-Number(b.total_views||0)||activity(b)-activity(a)).slice(0,24),seed+22),2);
  add(shuffle(available.filter(s=>!done(s)).sort((a,b)=>activity(b)-activity(a)).slice(0,24),seed+33),1);
  add(shuffle(available.filter(done).sort((a,b)=>Number(a.total_views||0)-Number(b.total_views||0)).slice(0,24),seed+44),1);
  if(result.length<6)add(shuffle(available,seed+55),6-result.length);
  return result;
}
function compact(value:unknown):string {const n=Number(value||0);if(!Number.isFinite(n))return '0';if(n>=1_000_000)return(n/1_000_000).toFixed(n>=10_000_000?0:1)+'M';if(n>=1000)return(n/1000).toFixed(n>=10_000?0:1)+'k';return String(n);}
export function selectDailyPicks(pool:PublicStory[],seed=dailyRotation(),now=Date.now()):DailyPick[]{
  const unique=new Map(pool.map(s=>[s.id,s]));const rows=[...unique.values()];
  const previous=choose(rows,seed-1,new Set(),now);const selected=choose(rows,seed,new Set(previous.map(s=>s.id)),now);
  if(selected.length<6){for(const row of choose(rows,seed,new Set(),now)){if(selected.length>=6)break;if(!selected.some(s=>s.id===row.id))selected.push(row);}}
  const shift=selected.length>1?Math.abs(seed)%selected.length:0;
  return [...selected.slice(shift),...selected.slice(0,shift)].slice(0,6).map(s=>({id:s.id,title:s.title,image:publicImage(s.landscape_thumbnail_url)||publicImage(s.cover_url),genre:String(s.main_genre||''),heat:compact(s.total_likes),isAdult:false}));
}
