/**
 * Read-only author dashboard contract, verified against:
 * Web: src/pages/Author/AuthorInsightsPage.jsx (28e1a8518d48ccf1bf20c464fe2c096d1b395609)
 * Backend: src/controllers/authorDashboard.controller.js (eab5c946f770e4b5feaa14817038aec76ae915c2)
 * Existing owner/period validation and fields are preserved.
 */
export const periods = ['today','7d','28d','30d'] as const;
export type Period = typeof periods[number];
export const overviewKeys = ['stories','episodes','followers','posts','story_views','monthly_gifts'] as const;
export const totalKeys = ['page_views','story_reads','interactions','new_followers','comments'] as const;
export type DashboardDay = {date:string;reads:number};
export type DashboardTopStory = {id:string;title:string;cover:string|null;views:number;likes:number};
export type Dashboard = {
 period:Period;from:string;to:string;
 overview:Record<typeof overviewKeys[number],number>;
 totals:Record<typeof totalKeys[number],number>;
 analytics:DashboardDay[];
 topStories:DashboardTopStory[];
 engagement:{likes:number;comments:number};
};
function obj(x:unknown):Record<string,unknown>{
 if(!x||typeof x!=='object'||Array.isArray(x))throw Error('INVALID_DASHBOARD');
 return x as Record<string,unknown>;
}
function count(x:unknown):number{
 const n=Number(x);
 return Number.isFinite(n)&&n>=0?Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n)):0;
}
function counts<K extends string>(x:unknown,keys:readonly K[]):Record<K,number>{
 const o=obj(x),out={} as Record<K,number>;
 for(const k of keys){
  const v=o[k];
  if(typeof v!=='number'||!Number.isFinite(v)||v<0)throw Error('INVALID_COUNT');
  out[k]=v;
 }
 return out;
}
function imageUrl(value:unknown):string|null{
 if(typeof value!=='string')return null;
 const v=value.trim().slice(0,2048);
 return /^https:\/\/[^\s/?#]+(?:[^\s]*)$/i.test(v)?v:null;
}
function parseSeries(x:unknown):DashboardDay[]{
 if(!Array.isArray(x)||x.length>30)throw Error('INVALID_ANALYTICS_SERIES');
 const dates=new Set<string>();
 return x.map(item=>{
  const row=obj(item),date=row.stat_date,reads=row.story_reads;
  if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||dates.has(date))throw Error('INVALID_ANALYTICS_DAY');
  if(typeof reads!=='number'||!Number.isFinite(reads)||reads<0)throw Error('INVALID_ANALYTICS_READS');
  dates.add(date);
  return {date,reads:count(reads)};
 });
}
function parseTopStories(x:unknown):DashboardTopStory[]{
 if(!Array.isArray(x)||x.length>5)throw Error('INVALID_TOP_STORIES');
 const used=new Set<string>();
 const out:DashboardTopStory[]=[];
 for(const item of x){
  const row=obj(item),id=row.id;
  if(typeof id!=='string'||!/^[0-9a-f-]{8,64}$/i.test(id)||used.has(id))continue;
  used.add(id);
  out.push({
   id,title:typeof row.title==='string'?row.title.trim().slice(0,240):'',
   cover:imageUrl(row.cover_url),views:count(row.total_views),likes:count(row.total_likes),
  });
 }
 return out;
}
export function parseDashboard(x:unknown,owner:string,period:Period):Dashboard{
 const o=obj(x);
 if(o.ok!==true||obj(o.author_page).user_id!==owner||o.period!==period)throw Error('INVALID_OWNER_OR_PERIOD');
 const from=o.date_from,to=o.date_to;
 if(typeof from!=='string'||typeof to!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to)throw Error('INVALID_RANGE');
 const overview=obj(o.overview);
 return {
  period,from,to,overview:counts(o.overview,overviewKeys),totals:counts(o.period_totals,totalKeys),
  analytics:parseSeries(o.analytics),topStories:parseTopStories(o.top_stories),
  engagement:{likes:count(overview.story_likes),comments:count(overview.story_comments)},
 };
}
